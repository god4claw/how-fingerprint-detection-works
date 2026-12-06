# §3. WebGL и WebGPU: рендерер, параметры, расширения

<sub>[Главная](../../README.md) · [Часть 2](README.md) · [← §2](02-canvas.md) · [§4. Аудио →](04-audio.md)</sub>

Canvas показывает, что получилось; WebGL — чем это нарисовано. Контекст отдаёт сайту имя GPU, набор лимитов, список расширений и точность шейдеров; WebGPU добавляет второй, независимый отчёт о том же железе. Вместе это одна из самых энтропийных поверхностей после шрифтов — и одна из самых неудобных для подмены.

## Как это устроено: WebGL 1 и 2

`canvas.getContext('webgl')` или `'webgl2'` возвращает контекст. Из него читается:

- `VERSION` и `SHADING_LANGUAGE_VERSION` — версии рантайма и GLSL;
- `VENDOR` и `RENDERER` — в маскированном виде (`WebKit` / `WebKit WebGL` — старый вид; в свежих Chromium маскированное значение может выглядеть как `Google Inc. (AMD)`), а настоящие значения — через расширение `WEBGL_debug_renderer_info`: `UNMASKED_VENDOR_WEBGL` и `UNMASKED_RENDERER_WEBGL`;
- `getSupportedExtensions()` — несколько десятков имён;
- лимиты: `MAX_TEXTURE_SIZE`, `MAX_VIEWPORT_DIMS`, `MAX_RENDERBUFFER_SIZE`, `MAX_VERTEX_ATTRIBS`, `MAX_TEXTURE_IMAGE_UNITS`, `MAX_CUBE_MAP_TEXTURE_SIZE`, а в WebGL2 ещё `MAX_3D_TEXTURE_SIZE`, `MAX_ARRAY_TEXTURE_LAYERS`, `MAX_SAMPLES`, `MAX_COLOR_ATTACHMENTS`, `MAX_DRAW_BUFFERS`;
- `getShaderPrecisionFormat()` — диапазон и точность `highp`/`mediump` в вершинном и фрагментном шейдере;
- атрибуты контекста: `antialias`, `depth`, `stencil`, `alpha`, `premultipliedAlpha`, `preserveDrawingBuffer`, `powerPreference`.

## Строка рендерера: паспорт железа

Типичная строка из Chromium: `ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0, D3D11)`. Разбор: обёртка ANGLE (слой трансляции GL в системный графический API), вендор, устройство и бэкенд. Главное здесь — **бэкенд**, потому что он привязан к ОС: D3D11 — Windows, Metal — macOS, OpenGL — Linux и Android.

Дальше читается модель. `RTX 3080` — не «какой-то GPU», а конкретная карта: по ней видно класс машины, а иногда и то, десктоп это или ноутбук. Программные рендереры — отдельный сюжет: SwiftShader в Chromium, llvmpipe в Mesa, WARP в Direct3D. Они появляются, когда аппаратного ускорения нет или его отключили: виртуалка без GPU, headless-браузер с `--disable-gpu`, сервер.

> [!IMPORTANT]
>
> Строка рендерера — паспорт железа, а не косметика. Переопределённый `UNMASKED_RENDERER_WEBGL` — это одно значение; рядом живут три независимых свидетеля, которые тот же геттер не используют: лимиты, список расширений и WebGPU.

## Лимиты, расширения, точность

Лимиты зависят от GPU, драйвера и бэкенда, но грубы: у большинства десктопных карт одного поколения `MAX_TEXTURE_SIZE` совпадает, а часть значений Chromium дополнительно подрезает ради безопасности. Сами по себе лимиты различают слабо — зато они **обязаны совпадать** с тем, что заявлено в строке.

Список расширений чувствительнее: он собирается из возможностей драйвера и платформы, и у двух разных бэкендов совпадать не обязан. `getShaderPrecisionFormat()` добавляет ещё один независимый факт — поддерживает ли железо полную точность во фрагментном шейдере; на мобильных GPU это иначе, чем на десктопных.

Итог: строка рендерера — самая энтропийная часть, лимиты — самая грубая, расширения и точность — посередине.

## WebGPU: второй, независимый отчёт

`navigator.gpu.requestAdapter()` возвращает адаптер или `null`. У адаптера есть `info` (`vendor`, `architecture`, `device`, `description`), `features`, `limits` и размеры подгрупп; у `navigator.gpu` — `wgslLanguageFeatures`.

Значения здесь нормализованы и выглядят как код, а не как маркетинговая строка: `amd` и `gcn-5` вместо «AMD Radeon». `description` часто пустой. Это не беднее, а другой формат: WebGPU не пересказывает строку рендерера, а берёт данные из другого места и в другом виде.

Два нюанса, важных на практике:

- **`adapter` может быть `null`.** Нет аппаратного адаптера, отключён fallback или страница не в secure context — и поверхность исчезает. Само отсутствие WebGPU тоже наблюдение: оно говорит о конфигурации, а не только о версии браузера.
- **Адаптеров может быть несколько.** На ноутбуке с двумя GPU `powerPreference: 'high-performance'` и `'low-performance'` способны дать разные адаптеры. Значит, один профиль может предъявить два разных отчёта о железе — и это тоже проверяемо.

## Согласованность

| Что сравнивается | Норма | Противоречие |
|---|---|---|
| Бэкенд ↔ ОС | D3D11 = Windows, Metal = macOS, OpenGL = Linux/Android | Metal при `Windows NT` в UA |
| Модель ↔ платформа | NVIDIA на Windows или Linux | NVIDIA на Apple Silicon |
| WebGL ↔ WebGPU | один вендор, совместимые поколения | WebGL: NVIDIA, WebGPU: `amd` |
| GPU ↔ экран | дискретная карта и крупный DPR | встроенная графика и 4K-профиль |
| GPU ↔ UA-CH | `architecture` и `bitness` согласуются с бэкендом | `arm` и D3D11 |

В нашем антипримере (§11) видно ровно это: WebGL отдаёт подменённую строку NVIDIA, а WebGPU честно сообщает `amd` / `gcn-5` — подмена была в JS-геттере, а WebGPU читает состояние браузера своим путём.

## Что видит антифрод

Рендерер, вендор, лимиты, расширения, точность шейдеров, WebGPU — это не один сигнал, а набор, из которого складывается «паспорт железа». По энтропии GPU-поверхность, как правило, уступает шрифтам, но не намного; зато подмене она поддаётся хуже, потому что свидетелей несколько.

## Где подмена ломается

1. **Переопределён только `UNMASKED_*`.** Лимиты, расширения и точность остаются от настоящего железа — три свидетеля против одного.
2. **WebGPU не тронут.** Он берёт данные своим путём, и расхождение с WebGL видно сразу.
3. **Лимиты не переписаны.** `MAX_VIEWPORT_DIMS` и `MAX_3D_TEXTURE_SIZE` не совпадают с тем, что должно быть у заявленной карты.
4. **Невозможная комбинация.** NVIDIA при Metal, D3D11 при Android или дискретная карта рядом со SwiftShader в соседнем вызове.
5. **Артефакты патча.** Переопределённый `getParameter` перестаёт быть `[native code]` — см. [§7](../3-browser/07-js-engine.md).
6. **Программный рендерер в «игровом» профиле.** SwiftShader или llvmpipe при заявленном дискретном GPU — это либо виртуалка, либо headless.

## Практический вывод

GPU-строку имеет смысл подменять только вместе со стеком — патчем движка, а не геттером в странице. Иначе остаются независимые свидетели: параметры, расширения и WebGPU. Даже полная подмена требует согласованности: бэкенд обязан совпадать с ОС, лимиты — с картой, а WebGPU — с WebGL.

---

### Источники

- W3C — [WebGPU](https://www.w3.org/TR/webgpu/): `GPUAdapter`, `GPUAdapterInfo` (`vendor`, `architecture`, `device`, `description`), `limits` и `features`.
- MDN — [`WEBGL_debug_renderer_info`](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info): `UNMASKED_VENDOR_WEBGL` и `UNMASKED_RENDERER_WEBGL`.
- MDN — [`WebGLRenderingContext.getParameter`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/getParameter): имена параметров и лимитов.
- BrowserLeaks — [/webgl](https://browserleaks.com/webgl) и [/webgpu](https://browserleaks.com/webgpu): как эти поверхности выглядят в публичном тесте.

---

<sub>[← §2](02-canvas.md) · [Оглавление](../README.md) · [§4. Аудио →](04-audio.md)</sub>
