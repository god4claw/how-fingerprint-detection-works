# §11. Стенд: эталон, контроль и три подмены в цифрах

<sub>[Главная](../../README.md) · [Часть 4](README.md) · [← §10](10-checklist.md) · [§12. Границы метода →](12-scope.md)</sub>

Все скриншоты и числа в разборе — из прогонов на **одной машине**: Windows 11, AMD Radeon iGPU, масштаб 125%, Chrome `158.0.8127.108`. Один и тот же браузер снимался пять раз: без подмены, в headless без подмены, в headless с JS-подменой «под macOS», в headless с аккуратной подменой «под Windows» через CDP и с мобильным профилем. Это важно: сравниваются не разные компьютеры, а разные утверждения о компьютере, и видно, что именно остаётся неподделанным.

Снято через CDP-скрипты из [experiments/stand-collect](../../experiments/stand-collect/README.md); сырые данные — в [`raw/`](../../experiments/stand-collect/raw/), сводка — в [`summary-main.md`](../../experiments/stand-collect/raw/summary-main.md) и [`summary-extra.md`](../../experiments/stand-collect/raw/summary-extra.md). Каждый стенд прогнан по 2–3 раза; значения ниже совпали во всех прогонах (список проверенных полей — в `stability` внутри JSON).

## Четыре колонки

| Параметр | **Эталон** | **Контроль: headless** | **Подмена «macOS»** (JS) | **Подмена «Windows»** (CDP+JS) |
|---|---|---|---|---|
| User-Agent | `Chrome/158.0.0.0` | `HeadlessChrome/158.0.0.0` | `Chrome/158.0.0.0` (Mac) | `Chrome/158.0.0.0` |
| UA-CH brands | `Chromium/158`, `Not.A/Brand/24`, `Google Chrome/158` | то же | то же | `Google Chrome/158`, `Chromium/158`, `Not_A Brand/24` |
| UA-CH platform / version | `Windows` / `10.0.0` | `Windows` / `10.0.0` | `Windows` / `10.0.0` | `Windows` / `10.0.0` |
| `navigator.platform` | `Win32` | `Win32` | `MacIntel` | `Win32` |
| `hardwareConcurrency` / `deviceMemory` | `16` / `16` | `16` / `16` | `12` / `8` | `16` / `16` |
| `screen` / `avail` | `1536×864` / `1536×824` | `800×600` / `800×600` | `1512×982` / `1512×945` | `1920×1080` / `1920×1040` |
| `inner` / `outer` / DPR | `1266×788` / `1280×882` / `1.25` | `1262×928` / `1280×1024` / `1` | `1262×928` / `1280×1024` / `2` | `1262×928` / `1280×1024` / `1` |
| Canvas (text) hash | `ddcd158a99352ee5` | `ddcd158a99352ee5` | `37ede432b89cc6f8` | `37ede432b89cc6f8` |
| WebGL `UNMASKED_RENDERER_WEBGL` | `ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001636) Direct3D11 …)` | то же | `ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro …)` | `ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 …)` |
| WebGL: расширений / хеш | `35` / `1204b29a537ecf07` | `35` / `1204b29a537ecf07` | `35` / `1204b29a537ecf07` | `35` / `1204b29a537ecf07` |
| WebGPU `adapter.info` | `amd` / `gcn-5` | `amd` / `gcn-5` | `amd` / `gcn-5` | `amd` / `gcn-5` |
| Аудио: хеш / `sampleRate` | `72aa2ce892470cdd` / `44100` | то же | то же | то же |
| Шрифтов найдено / хеш | `49` / `52d48c978eb5120f` | то же | то же | то же |
| Голоса `speechSynthesis` | `24` | `24` | `24` | `24` |
| Часовой пояс / локаль | `America/New_York` / `en-US` | то же | то же | то же |
| Переопределено нативных функций | `0` из 11 | `0` из 11 | `8` из 11 | `9` из 11 |
| CreepJS: headless | `0%` | — | `67%` | — |

«—» — для этих стендов CreepJS не снимался: контроль виден по остальным строкам, а CDP-подмене хватает следов патча.

Строки «то же» — не лень, а результат: **на этой машине headless сам по себе не меняет ни canvas, ни GPU, ни шрифты, ни аудио.** Он меняет User-Agent и размер экрана — и вместе с ними ломается арифметика экрана. Это первый вывод стенда, и он противоречит популярному «headless видно по canvas».

## Что именно видно

### 1. Подмена «под macOS» палится пятью независимыми способами

![Паспорт профиля: антипример с подменой под macOS — 5 проваленных проверок](../../screenshots/bad/passport.png)

- **UA ↔ UA-CH.** User-Agent говорит `Macintosh; Intel Mac OS X`, а `navigator.userAgentData.platform` — `Windows`, `platformVersion 10.0.0`, brands — `Chromium/Google Chrome`. Спуфер не патчит `navigator.userAgentData` — JS-объект остаётся нативным; а заголовки `Sec-CH-UA*` уходят из сетевого стека, и JS-подмена их не меняет в принципе.
- **WebGPU ↔ WebGL.** В WebGL нарисован `Apple M3 Pro` (`ANGLE Metal Renderer`), а WebGPU честно отдаёт `vendor: "amd", architecture: "gcn-5"`. Две разные подсистемы одного браузера рассказывают про разное железо.
- **Шрифты.** 49 найденных шрифтов — это windows-набор (`Segoe UI`, `Calibri`, `Cambria`, `Bahnschrift`, `Tahoma`…). На «MacBook» их быть не может, и из JS это не исправить.
- **Голоса.** `speechSynthesis.getVoices()` отдаёт 24 системных голоса Microsoft — на macOS их нет.
- **Следы патча.** У восьми проверенных нативных функций `Function.prototype.toString` не содержит `[native code]`: переопределены `userAgent`, `platform`, `hardwareConcurrency`, `languages`, `screen.width`, `screen.height`, `getImageData`, `getParameter`.

Плюс арифметика экрана: `screen.height 982`, а `outerHeight 1024` — окно выше экрана. Причина в том, что подменён только `screen`, а окно настоящего браузера осталось прежним; в headless-контроле та же арифметика ломается иначе (`screen 800×600` при окне `1280×1024`).

### 2. Аккуратная подмена оставляет следы другого класса

![Паспорт профиля: аккуратная подмена под Windows — расходятся WebGL и WebGPU](../../screenshots/spoofed/passport.png)

Здесь UA и Client Hints согласованы (`Chrome/158`, `Windows/10.0.0`), шум canvas стабилен, `hardwareConcurrency`/`deviceMemory` правдоподобны. Остаётся:

- **девять переопределённых функций** — включая `getParameter` и `toDataURL`;
- **WebGL говорит NVIDIA RTX 3080, WebGPU — `amd/gcn-5`**;
- **`window.chrome` получил лишний ключ `runtime`**, которого у чистого Chrome нет;
- **canvas-хеш `37ede432b89cc6f8` совпадает у всех трёх учебных спуферов** — включая мобильный. Один спуфер = один отпечаток на все «разные» профили ([§9](../3-browser/09-scoring.md)).

Это ровно тот случай, когда «профиль согласован» на глаз, но не согласован между API.

### 3. Headless видно не там, где его ищут

![Контроль: headless-браузер без подмены — те же canvas, GPU и шрифты, что в эталоне](../../screenshots/headless/clienthints.png)

В контроле без подмены:

- `User-Agent` содержит `HeadlessChrome/158` — прямое палево на ровном месте;
- `UA-CH brands` при этом говорят `Google Chrome/158`: **Client Hints не отражают headless**, и это ещё одна внутренняя несостыковка;
- `screen 800×600` при окне `1280×1024` — `innerWidth 1262` больше ширины экрана; арифметика, которая не сходится;
- всё остальное — как в эталоне: тот же хеш canvas `ddcd158a99352ee5`, тот же `AMD Radeon` (headless на этой машине использует реальный GPU), те же 49 шрифтов, тот же аудио-хеш, `navigator.webdriver: false` (без `--enable-automation`).

Вывод: headless-детект в 2026-м — это в первую очередь UA, размеры и артефакты автоматизации, а не «другое железо». Если ваш анти-детект «чинит» canvas, но оставляет `HeadlessChrome`, вы выиграли не тот бой.

### 4. Canvas: хеш меняется, уникальность — нет

![Canvas: эталон, signature](../../screenshots/good/canvas.png)
![Canvas: антипример, signature после шума в getImageData](../../screenshots/bad/canvas.png)

Шум `±1` в `getImageData` действительно меняет хеш (`ddcd…` → `37ed…`) и signature BrowserLeaks. Но страница при этом пишет «Uniqueness 100% (signature is unique to our database)» **на обоих снимках** — просто потому, что любая новая сигнатура уникальна для базы. Уникальность — не доказательство невидимости; она лишь означает, что сервер сможет связать этот профиль с будущими визитами ([§2](../2-surface/02-canvas.md)).

### 5. WebGL: строки легко подменить, окружение — нет

![WebGL: эталон, реальный AMD](../../screenshots/good/webgl.png)
![WebGL: антипример, нарисованный Apple M3](../../screenshots/bad/webgl.png)

В эталоне `VENDOR/RENDERER` — это `WebKit`/`WebKit WebGL` (Chrome 158 маскирует обычные строки), а реальные значения видны только через `WEBGL_debug_renderer_info`: `Google Inc. (AMD)` и `ANGLE (AMD, AMD Radeon(TM) …)`. В антипримере debug-строка заменена на Apple M3, но **расширения (35) и хеш их списка `1204b29a537ecf07` остались от AMD**, `MAX_TEXTURE_SIZE 16384` — тоже, и WebGPU тоже. Строка врёт, три свидетеля — нет ([§3](../2-surface/03-webgl-webgpu.md)).

### 6. Мобильный профиль на десктопе

![Паспорт: мобильный профиль на десктопе](../../screenshots/mobile/passport.png)

`screen 390×844`, DPR `3`, `maxTouchPoints 5`, iPhone-UA — и при этом `innerWidth 1262`, `hover: hover`, `pointer: fine`, 49 windows-шрифтов, 24 windows-голоса, UA-CH `Windows`. Провалено 7 проверок из 9: те же пять, что в «macOS»-подмене, плюс арифметика экрана (`inner` более чем втрое больше `screen`) и бэкенд WebGL — нарисован Apple A17 при `UA: iOS`. WebGPU при этом честно отдаёт `amd/gcn-5` ([§15](../5-gaps/15-mobile.md)).

## Стабильность: числа не «плавают»

Каждый стенд прогнан 2–3 раза; поля из сводки (canvas-хеши, WebGL-строки, аудио-хеш, шрифты, экран, UA-CH, следы патча) **не менялись между прогонами**. Причина: все поверхности детерминированы в пределах одной машины и версии браузера — canvas растеризуется одинаково, аудио-граф считается на том же CPU, шрифты не меняются.

Это не значит, что отпечаток вечен. Он меняется при обновлении драйвера, браузера, установке шрифтов, смене масштаба или монитора — и это тоже сигнал: смена отпечатка у «того же» профиля в середине сессии выглядит как смена устройства.

## Чего стенд не доказывает

> [!WARNING]
> Это честный, но ограниченный эксперимент. Не делайте из него выводов, которых в нём нет.

- **Одна машина.** Сравнение показывает, что остаётся неподделанным, но ничего не говорит о распределении отпечатков в популяции: энтропию и редкость этим прогоном не измерить.
- **Наши спуферы — учебные.** `spoof.js`, `spoof-macos.js` и `spoof-mobile.js` написаны для разбора и специально не пытаются закрыть все пути. Коммерческий анти-детект устроен сложнее — но принцип тот же: чем больше путей закрыто, тем больше поверхность патча.
- **Список шрифтов ограничен** 75 кандидатами; «49 найдено» — это 49 из нашего списка, а не «все шрифты Windows». Плюс метод не видит шрифты, чьи метрики совпадают с generic-семейством (Times New Roman на Windows неотличим от `serif`, Consolas — от `monospace`), и требует фильтра метрических алиасов (Helvetica → Arial).
- **CreepJS — эвристика.** «67% headless» и «lies» — это проверки конкретного инструмента, а не вердикт вендора; в других версиях цифры будут другими.
- **Нет серверной части.** Заголовки, TCP/TLS и история визитов здесь не снимались; в реальном скоринге они дают не меньше, чем клиентские поверхности ([§16](../5-gaps/16-network-bridge.md)).
- **Версии.** Chrome `158.0.8127.108`, декабрь 2026. Через полгода половина конкретных строк устареет — проверяйте у себя и записывайте версии ([§10](10-checklist.md)).

> [!TIP]
> Хороший способ проверить стенд на себе: снять эталон, затем снять тот же профиль после каждого изменения (только UA, затем UA+canvas, затем UA+canvas+WebGL) и смотреть, какие проверки падают после каждого шага. Так видно цену каждого слоя подмены — и то, что дешевле не подменять, а выбрать честный профиль.

## Воспроизвести

Полный набор: [`experiments/stand-collect/`](../../experiments/stand-collect/README.md) — `collect.mjs` (снятие поверхностей), `passport.mjs` (локальная страница «паспорт»), `capture-pages.mjs` (снимки BrowserLeaks/CreepJS), `compare.mjs` (сводная таблица), `raw/` (сырые JSON всех стендов).

---

### Источники

- [BrowserLeaks](https://browserleaks.com/) — `/canvas`, `/webgl`, `/client-hints`; [CreepJS](https://abrahamjuliot.github.io/creepjs/) — headless/trust-эвристики.
- Chrome DevTools Protocol — [Emulation.setUserAgentOverride](https://chromedevtools.github.io/devtools-protocol/tot/Emulation/#method-setUserAgentOverride): так делалась «аккуратная» подмена UA и Client Hints; остальное — `spoof.js`.
- Скрипты и сырые данные — [experiments/stand-collect](../../experiments/stand-collect/README.md).

---

<sub>[← §10](10-checklist.md) · [Оглавление](../README.md) · [§12. Границы метода →](12-scope.md)</sub>
