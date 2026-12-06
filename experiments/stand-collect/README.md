# stand-collect: стенд для снятия отпечатка

Набор скриптов на Node.js без зависимостей: подключается к Chrome по CDP, снимает браузерные поверхности, складывает сырой JSON, строит сводные таблицы и снимает скриншоты страниц-сканеров.

Всё, что описано в [§11](../../docs/4-checks/11-stands.md), получено здесь. Одна машина, один браузер (Chrome `158.0.8127.108`), разные утверждения о ней.

Спуферы здесь — измерительные инструменты, а не рекомендация: их задача — показать, что остаётся неподделанным, а не сделать профиль невидимым.

## Файлы

| Файл | Что делает |
|---|---|
| [`probe.js`](probe.js) | само снятие: один async-IIFE, возвращает объект со всеми поверхностями (запускается в контексте страницы) |
| [`passport.html`](passport.html) | локальная страница «паспорт профиля»: рисует `probe.js` человекочитаемо и считает простые проверки согласованности |
| [`collect.mjs`](collect.mjs) | CDP-драйвер: поднимает локальный http-сервер, открывает страницу, снимает N прогонов, считает стабильность, пишет `raw/<stand>.json` |
| [`passport.mjs`](passport.mjs) | снимает скриншот «паспорта» для стенда (с подменой/UA, если заданы) |
| [`capture-pages.mjs`](capture-pages.mjs) | снимает BrowserLeaks/CreepJS, кропая страницу по DOM-координатам нужного блока |
| [`compare.mjs`](compare.mjs) | сводит несколько `raw/*.json` в markdown-таблицу (`summary.md`) |
| [`spoof.js`](spoof.js) | подмена «под Windows»: UA/platform/экран/DPR/hardwareConcurrency, шум canvas, строка WebGL NVIDIA |
| [`spoof-macos.js`](spoof-macos.js) | подмена «под macOS»: UA Mac, `platform: MacIntel`, экран 1512×982@2, Apple M3, шум `getImageData` |
| [`spoof-mobile.js`](spoof-mobile.js) | подмена «под iPhone»: мобильный UA, `platform: iPhone`, экран 390×844@3, Apple A17, тач |
| [`raw/`](raw/) | сырые JSON всех стендов и сводные таблицы |

## Как воспроизвести

Нужен Chrome (в разборе — 158) и Node.js 22+ (в скриптах используется глобальный `WebSocket`). Запускаем два браузера с отдельными профилями и открытым CDP-портом:

```powershell
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$work = "$env:TEMP\fp-stand"
Start-Process $chrome -ArgumentList @(
  '--remote-debugging-port=9444', "--user-data-dir=$work\good",
  '--no-first-run', '--no-default-browser-check', '--window-size=1280,1024', 'about:blank')
Start-Process $chrome -ArgumentList @(
  '--headless=new', '--remote-debugging-port=9445', "--user-data-dir=$work\bad",
  '--no-first-run', '--no-default-browser-check', '--window-size=1280,1024', 'about:blank')
```

Дальше из этого каталога:

```powershell
# 1. Снять поверхности
node collect.mjs --port 9444 --name good --runs 3 --out raw/good.json
node collect.mjs --port 9445 --name headless --runs 2 --out raw/headless.json
node collect.mjs --port 9445 --name spoofed --runs 2 --spoof spoof.js --ua windows --out raw/spoofed.json
node collect.mjs --port 9445 --name macos  --runs 2 --spoof spoof-macos.js  --out raw/macos.json
node collect.mjs --port 9445 --name mobile --runs 2 --spoof spoof-mobile.js --out raw/mobile.json

# 2. Свести в таблицы
node compare.mjs raw/good.json raw/headless.json raw/spoofed.json --out raw/summary-main.md
node compare.mjs raw/good.json raw/macos.json raw/mobile.json --out raw/summary-extra.md

# 3. Снять «паспорт» и страницы-сканеры
node passport.mjs --port 9444 --stand good --out shots/passport-good.png
node passport.mjs --port 9445 --stand bad --spoof spoof-macos.js --out shots/passport-bad.png
node capture-pages.mjs --port 9444 --stand good --out shots/good
node capture-pages.mjs --port 9445 --stand bad --spoof spoof-macos.js --out shots/bad
```

`collect.mjs` сам поднимает локальный http-сервер на `127.0.0.1` и отдаёт с него пустую страницу: `localhost` — secure context, иначе `navigator.gpu` и часть API просто не появятся.

## Что снимает `probe.js`

| Блок | Поля |
|---|---|
| Navigator | `userAgent`, `platform`, `vendor`, `hardwareConcurrency`, `deviceMemory`, `maxTouchPoints`, `webdriver`, `plugins`, `languages`, `userActivation`, `connection` |
| Client Hints | `userAgentData.brands`, `getHighEntropyValues([...])`: `platformVersion`, `architecture`, `bitness`, `model`, `wow64`, `fullVersionList` |
| Экран | `screen.*`, `avail*`, `colorDepth`, `devicePixelRatio`, `inner/outer`, `screenX/Y`, `visualViewport`, медиазапросы |
| Canvas 2D | три независимых хеша (`text`, `geometry`, `emoji`), `measureText`, длины dataURL |
| WebGL | `VERSION`, `VENDOR/RENDERER`, `UNMASKED_*` через `WEBGL_debug_renderer_info`, параметры, список расширений + хеш |
| WebGPU | `adapter.info`, `limits`, `features`, `wgslLanguageFeatures` |
| Аудио | `OfflineAudioContext` (осциллятор + компрессор) → хеш Float32-буфера; `AudioContext` (`sampleRate`, `baseLatency`, `maxChannelCount`) |
| Шрифты | 75 кандидатов, измерение `measureText` с фильтром метрических алиасов, хеш набора; `document.fonts.check()` — как заведомо ненадёжный второй способ |
| Окружение | `Intl` (часовой пояс, локаль, форматы), голоса `speechSynthesis`, `mediaDevices`, `storage.estimate`, права |
| Следы подмены | `Function.prototype.toString` для 11 нативных функций, `window.chrome`, `cdc`-ключи, `Error.stack`, `eval.toString().length`, `Notification.permission` |

## Почему такой набор

- **Стабильность проверяется, а не предполагается:** каждый стенд прогоняется 2–3 раза, `collect.mjs` сам считает, какие поля совпали (`stability`).
- **Одна машина:** сравнение показывает, что остаётся неподделанным при подмене, но не даёт распределения по популяции.
- **Учебные спуферы:** `spoof*.js` намеренно простые. Их задача — показать класс артефактов, а не сойти за коммерческий анти-детект.
- **Шрифты:** 49 из 75 — это не «все шрифты Windows», а результат нашего ограниченного списка и фильтра алиасов (Helvetica → Arial). Times New Roman на Windows неотличим от generic `serif` и поэтому не находится.
- **Headless:** на этой машине `--headless=new` использует реальный GPU и даёт тот же canvas-хеш, что и headful. Единственное, что выдаёт headless, — UA `HeadlessChrome` и размер экрана `800×600`.

## Ограничения

- Нет серверной части: TCP/TLS-отпечатки и заголовки снимаются отдельно (в разборе — через BrowserLeaks).
- Нет датасета: энтропию и редкость этим стендом не измерить.
- Всё завязано на версию Chrome и ОС: через полгода значения изменятся, поэтому версии фиксируются в `config` и `browser` внутри JSON.

---

<sub>[← Эксперименты](../README.md) · [Оглавление разбора](../../docs/README.md)</sub>
