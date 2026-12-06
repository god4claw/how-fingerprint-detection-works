# Скриншоты

Все снимки сделаны для этого разбора: часть — в BrowserLeaks и CreepJS, часть — на локальной странице-«паспорте» из [experiments/stand-collect](../experiments/stand-collect/). Их задача — показать, как значения выглядят на экране, а не опубликовать чьи-то данные.

Снято: декабрь 2026, Chrome `158.0.8127.108`, одна и та же машина (Windows 11, AMD Radeon iGPU, масштаб 125%). Версии и даты — в [docs/references.md](../docs/references.md#версии-и-даты).

## Структура

```
screenshots/
  good/         эталон: обычный Chrome, без подмен
    passport.png      локальный «паспорт профиля»: все поверхности и 9 простых проверок
    canvas.png        BrowserLeaks /canvas: signature и «uniqueness»
    webgl.png         BrowserLeaks /webgl: WebGL 2, WebKit-строки и debug renderer info
    clienthints.png   BrowserLeaks /client-hints: заголовки и JS-значения
    creepjs.png       CreepJS: headless-детект, worker, GPU
  bad/          антипример: JS-подмена «под macOS», headless Chromium той же машины
    passport.png      5 проваленных проверок из 9
    canvas.png        signature другой (шум в getImageData)
    webgl.png         подменённый Apple M3 при реальном AMD
    clienthints.png   HTTP User-Agent = HeadlessChrome при UA-CH Windows
    creepjs.png       67% headless, worker отдаёт HeadlessChrome
  mobile/       пример «мобильного» профиля на десктопе
    passport.png      390×844 и iPhone-UA при десктопном окне и windows-шрифтах
  spoofed/      аккуратная подмена «под Windows» через CDP + JS
    passport.png      остались переопределённые функции и расхождение WebGL/WebGPU
  headless/     контрольный прогон без подмены (тот же headless-браузер)
    clienthints.png   HTTP User-Agent = HeadlessChrome при обычных Client Hints
```

## Эталон (good)

- **Кто:** реальный Chrome 158 на Windows 11, без расширений, свежий профиль.
- **Экран:** `1536×864`, масштаб 125% (`devicePixelRatio 1.25`), окно `1280×882`.
- **Железо:** AMD Radeon iGPU (`ANGLE (AMD, AMD Radeon(TM) Graphics ... Direct3D11 ...)`), WebGPU `amd/gcn-5`.
- **Что снято:** «паспорт» (все поверхности + проверки), `/canvas`, `/webgl`, `/client-hints`, CreepJS.
- **Зачем:** показать, как выглядит **согласованная** конфигурация: UA ↔ UA-CH ↔ шрифты ↔ GPU ↔ WebGPU ↔ экран сходятся, а CreepJS не находит headless.

## Антипример (bad)

- **Кто:** тот же Chrome 158, но headless (`--headless=new`), плюс `spoof-macos.js`: JS-подмена UA, `platform`, экрана, DPR и `UNMASKED_RENDERER_WEBGL` под MacBook.
- **Что сломано:** HTTP-заголовки говорят `HeadlessChrome`, Client Hints — Windows/Chromium, шрифты — windows-набор, голоса — Microsoft, WebGPU — `amd/gcn-5`, у восьми нативных функций `toString` не нативный.
- **Зачем:** показать **класс** подмены «как у расширения/анти-детекта»: значения совпадают с легендой, а окружение — нет.

## Мобильный профиль (mobile)

- **Кто:** тот же headless Chrome + `spoof-mobile.js`: iPhone-UA, `platform: iPhone`, `devicePixelRatio 3`, экран `390×844`, `maxTouchPoints 5`.
- **Что осталось:** `screen 390×844`, но окно `1262×928` CSS-пикселей, `hover: hover`, `pointer: fine`, windows-шрифты, AMD GPU, 24 windows-голоса, UA-CH `platform: Windows`.
- **Зачем:** показать, что мобильный профиль — это стек, а не строка User-Agent ([§15](../docs/5-gaps/15-mobile.md)).

## Аккуратная подмена (spoofed)

- **Кто:** headless Chrome + CDP-подмена UA и `Sec-CH-UA*` + `spoof.js` (Windows, NVIDIA RTX 3080 в WebGL, шум canvas).
- **Что осталось:** девять переопределённых функций, WebGPU `amd/gcn-5` против нарисованной NVIDIA, canvas-хеш, который совпадает у всех профилей этого скрипта.
- **Зачем:** показать, что даже согласованная с виду подмена оставляет следы — их меньше, но они другого класса ([§7](../docs/3-browser/07-js-engine.md), [§13](../docs/4-checks/13-tuning.md)).

## Что и как замазано

- Ничего не замазано, кроме одного места: в CreepJS-снимках вырезан блок WebRTC с локальным/публичным IP — он не нужен для разбора и не должен попадать в публикацию.
- Часовой пояс (`America/New_York`) и локаль (`en-US`) оставлены: это нужно для разбора согласованности с сетью и не является адресом.
- Хеши, FP ID и прочие идентификаторы — эфемерные значения одного прогона, не персональные данные.

## Как это снято

- Скриншоты BrowserLeaks и CreepJS: headless/headful Chrome 158, CDP-скрипт [`capture-pages.mjs`](../experiments/stand-collect/capture-pages.mjs), кроп по DOM-координатам блока.
- «Паспорт профиля»: локальная страница [`passport.html`](../experiments/stand-collect/passport.html), снимает те же поверхности через `probe.js`; снимок — [`passport.mjs`](../experiments/stand-collect/passport.mjs).
- Сырые снимки и логи прогонов в репозиторий не входят; воспроизводимые данные — в [`raw/`](../experiments/stand-collect/raw/).
- BrowserLeaks © 2011–2026, CreepJS © abrahamjuliot. Снимки приведены как иллюстрация к разбору; при переиспользовании сохраняйте ссылку на первоисточник.

---

<sub>[← Оглавление разбора](../docs/README.md) · [На главную](../README.md)</sub>
