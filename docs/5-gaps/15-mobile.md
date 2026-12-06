# §15. Мобильные профили: почему десктоп не притворится телефоном

<sub>[Главная](../../README.md) · [Часть 5](README.md) · [← §14](14-webgpu-wasm.md) · [§16. Сеть и отпечаток →](16-network-bridge.md)</sub>

Мобильный профиль — самый дорогой товар на рынке анти-детекта: антифрод привык, что телефон ведёт себя иначе, и проверяет это дешёвыми способами. Подменить User-Agent на «iPhone» легко; подменить весь стек — нет.

Мобильность — не значение, а набор согласованных признаков. Достаточно одного несошедшегося, чтобы профиль мог стать флагом.

## Что значит «быть мобильным»

| Слой | Мобильные признаки | Что обычно ломается у десктопа |
|---|---|---|
| Ввод | `maxTouchPoints`, TouchEvent, `(pointer: coarse)`, `(hover: none)` | есть мышь и hover, нет тач-динамики ([§6](../2-surface/06-screen-input.md)) |
| Экран | `screen`, `devicePixelRatio`, `visualViewport`, `orientation` | арифметика десктопного окна ([§6](../2-surface/06-screen-input.md)) |
| Заявленное | мобильный UA, UA-CH, `navigator.platform` | iOS/WebKit не отдаёт UA-CH |
| Сенсоры | DeviceOrientation, DeviceMotion | на десктопе датчиков нет |
| Медиа | `mediaDevices`, кодеки | другая камера, микрофон, аудиовыходы |
| Сеть | ASN, RTT, TTL мобильного оператора | датацентр вместо сотовой сети ([§16](16-network-bridge.md)) |
| Поведение | тач-динамика, скролл, повороты экрана | тайминги и траектории пальца ([§8](../3-browser/08-behavior-storage.md)) |

## Две мобильные платформы — два набора проверок

| Слой | iOS Safari | Android Chrome |
|---|---|---|
| Движок | WebKit (в ЕС — с исключениями) | Chromium/Blink |
| UA-CH | нет `navigator.userAgentData` | есть, включая высокоэнтропийный `model` |
| UA | `iPhone`, `CPU iPhone OS`, `Mobile/…` | сокращённый UA плюс Client Hints |
| Специфичные API | `webkit*`-префиксы, `navigator.standalone` | стандартные API и Chromium-расширения |
| Хранилища | ITP ограничивает script-writable storage | обычные квоты и свои ограничения |
| Встроенные браузеры | WKWebView | Android WebView, Custom Tabs |

Первый жёсткий тест: **«iPhone» с работающим `userAgentData` — не iPhone**: в WebKit UA-CH нет. Обратное неверно: Android без `model` — не приговор, часть устройств отдаёт пустую строку. Но пустой `model` с мобильным UA и десктопными шрифтами — уже картина подмены.

`navigator.standalone` отличает iOS без всякого UA: свойство есть только в Safari на iOS и говорит, запущено ли приложение с домашнего экрана. На Android его нет.

## Геометрия и ввод: арифметика против физики

У распространённых моделей iPhone экран 390×844 CSS-пикселя при `devicePixelRatio` 3; у других моделей они другие, но принцип один: `innerWidth` и `outerWidth` близки к ширине экрана, `visualViewport` масштабируется при пинче, `screen.availHeight` учитывает панели. Подменён только `screen` — остальные числа выдают десктопное окно ([§6](../2-surface/06-screen-input.md)).

Тач — не только `maxTouchPoints > 0`: нужны реальные TouchEvent, `(pointer: coarse)`, `(hover: none)`, отсутствие `mousemove` до первого касания и мобильная динамика — инерция скролла, пинч, повороты. Эмулятор отдаёт события, но не поведение ([§8](../3-browser/08-behavior-storage.md)).

> [!WARNING]
> Мобильный UA без тач-событий и мобильной геометрии — не профиль, а флаг. Антифрод проверяет не «телефон ли это», а «может ли это быть телефоном», и ищет хотя бы одно невозможное сочетание.

## Что не сходится у десктопного спуфа

- **Шрифты.** «iPhone» с Calibri и Segoe UI выдаёт себя мгновенно ([§5](../2-surface/05-fonts.md)).
- **GPU.** Бэкенд в строке WebGL: D3D11 — Windows, Metal — macOS, GL — Linux ([§3](../2-surface/03-webgl-webgpu.md)). У «iPhone» не бывает ANGLE/D3D11; WebGPU добавляет `vendor`/`architecture`, и профиль с мобильным UA и, например, `amd/gcn-5` рассыпается ([§14](14-webgpu-wasm.md)).
- **Голоса.** `speechSynthesis.getVoices()` отдаёт голоса ОС: на Windows это Microsoft, на iOS — Apple. Подмена UA их не меняет.
- **Медиа.** `enumerateDevices()` показывает камеры и микрофоны, WebCodecs — кодеки; у десктопа и телефона наборы разные ([§14](14-webgpu-wasm.md)).
- **Сенсоры.** DeviceOrientation и DeviceMotion на iOS требуют разрешения из жеста, на Android доступны в secure context; на десктопе их нет. «iPhone» без событий ориентации — вопрос закрыт.
- **UA-CH.** Платформа, `platformVersion` и `model` должны сходиться с UA и стеком; у Safari UA-CH нет вовсе ([§1](../2-surface/01-navigator-ua-ch.md)).
- **Сеть.** Мобильный профиль должен жить в мобильном ASN с мобильными RTT; десктопный прокси — другая проверка ([§16](16-network-bridge.md)).

## Стенд: mobile-спуф на десктопе

В [§11](../4-checks/11-stands.md) снят мобильный спуф на десктопе; чисел здесь не приводим. Картина типовая: часть значений задаётся, часть остаётся от реальной машины, и профиль рассыпается на нескольких противоречиях. **Заявленное подменяется легко, вычисленное и наблюдаемое — нет**: «мобильный» профиль выглядит правдоподобно в первых полях и невозможен в остальных.

## Экономика мобильных профилей

Для многих сервисов мобильный трафик — значимая часть аудитории, и мобильный антифрод, как правило, строже: там дорогие действия — оплата, регистрация, промокоды. Мобильные профили продаются отдельным продуктом, как правило, дороже десктопных, и требуют реальных устройств, облачных телефонов или мобильных прокси.

Соблазн «десктоп плюс мобильный UA» понятен: это дёшево. Поэтому такие профили проверяются первыми — тач, геометрия и UA-CH не требуют базы отпечатков.

## Практический вывод

Мобильный профиль — это весь стек: ОС, браузер, тач, сенсоры, медиа, шрифты, GPU, сеть. Без реального устройства или эмуляции уровня ОС он не сходится. Проверять сборку стоит по [§10](../4-checks/10-checklist.md) и [§11](../4-checks/11-stands.md): чек-лист и стенды покажут, какие слои не сошлись.

---

### Источники

- [Chrome for Developers: UA-CH](https://developer.chrome.com/docs/privacy-security/user-agent-client-hints/) — low/high-entropy hints, `Sec-CH-UA-Model`, `platformVersion`, GREASE.
- [MDN: `Navigator.userAgentData`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/userAgentData) — наличие только в Chromium и `getHighEntropyValues()`.
- [MDN: `Navigator.maxTouchPoints`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints) — тач как отдельное значение, не следствие UA.
- [WebKit: Intelligent Tracking Prevention 2.3](https://webkit.org/blog/9521/intelligent-tracking-prevention-2-3/) — ограничение срока жизни script-writable storage на iOS.
- [BrowserLeaks: Client Hints](https://browserleaks.com/client-hints) — что реально уходит в заголовках.

---

<sub>[← §14](14-webgpu-wasm.md) · [Оглавление](../README.md) · [§16. Сеть и отпечаток →](16-network-bridge.md)</sub>
