# Источники

Ссылки сгруппированы по темам. В тексте источники указаны в конце каждой главы; здесь — полный список.

## Инструменты и тесты

- [BrowserLeaks](https://browserleaks.com/): [/canvas](https://browserleaks.com/canvas) · [/webgl](https://browserleaks.com/webgl) · [/fonts](https://browserleaks.com/fonts) · [/js](https://browserleaks.com/js) · [/client-hints](https://browserleaks.com/client-hints) · [/webgpu](https://browserleaks.com/webgpu) · [/css](https://browserleaks.com/css)
- [CreepJS](https://abrahamjuliot.github.io/creepjs/) — открытый тест на «lies» и headless-эвристики; [исходники](https://github.com/abrahamjuliot/creepjs).
- [EFF Cover Your Tracks](https://coveryourtracks.eff.org/) — проверка уникальности отпечатка с объяснением методики.
- [AmIUnique](https://amiunique.org/) — продольное исследование отпечатков (Inria).
- [Pixelscan](https://pixelscan.net/) — чек-лист согласованности профиля (коммерческий сканер).
- [whoer.net](https://whoer.net/) — заголовки, язык, часовой пояс; глубину поверхностей не показывает.
- [Эксперименты](../experiments/README.md) — воспроизводимые измерения: пять стендов, сырые JSON, скрипты.

## Спецификации и документация API

- Client Hints: [WICG UA-CH](https://wicg.github.io/ua-client-hints/), [Chrome for Developers: User-Agent Client Hints](https://developer.chrome.com/docs/privacy-security/user-agent-client-hints/), [MDN `navigator.userAgentData`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/userAgentData).
- `navigator`: [MDN Navigator](https://developer.mozilla.org/en-US/docs/Web/API/Navigator), [`hardwareConcurrency`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/hardwareConcurrency), [`deviceMemory`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory), [`webdriver`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/webdriver).
- Canvas: [MDN Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API), [`toDataURL()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL), [`getImageData()`](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData), [`measureText()`](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/measureText), [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas).
- WebGL: [MDN WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API), [`WEBGL_debug_renderer_info`](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info), [`getSupportedExtensions()`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/getSupportedExtensions), [Khronos: ANGLE](https://github.com/google/angle).
- WebGPU: [W3C WebGPU](https://www.w3.org/TR/webgpu/), [MDN `GPUAdapterInfo`](https://developer.mozilla.org/en-US/docs/Web/API/GPUAdapterInfo), [`GPUAdapter`](https://developer.mozilla.org/en-US/docs/Web/API/GPUAdapter), [Chrome: WebGPU](https://developer.chrome.com/docs/web-platform/webgpu).
- Web Audio: [W3C Web Audio API](https://www.w3.org/TR/webaudio/), [MDN `OfflineAudioContext`](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext), [MDN `DynamicsCompressorNode`](https://developer.mozilla.org/en-US/docs/Web/API/DynamicsCompressorNode).
- Шрифты: [MDN `FontFaceSet.check()`](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/check), [MDN Local Font Access](https://developer.mozilla.org/en-US/docs/Web/API/Local_Font_Access_API), [Chrome: Local Font Access API](https://developer.chrome.com/docs/capabilities/web-apis/local-fonts).
- Экран и ввод: [MDN Screen](https://developer.mozilla.org/en-US/docs/Web/API/Screen), [MDN `devicePixelRatio`](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio), [MDN Media Queries: hover/pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover), [MDN `enumerateDevices()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/enumerateDevices).
- `Function.prototype.toString`: [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/toString) — семантика `[native code]`.
- WebDriver: [W3C WebDriver](https://www.w3.org/TR/webdriver2/), [`navigator.webdriver`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/webdriver).
- Хранилища: [MDN Storage Access API](https://developer.mozilla.org/en-US/docs/Web/API/Storage_Access_API), [WebKit ITP](https://webkit.org/blog/7675/intelligent-tracking-prevention/), [Chrome: Privacy Sandbox](https://privacysandbox.com/).
- CDP: [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/), [Emulation.setUserAgentOverride](https://chromedevtools.github.io/devtools-protocol/tot/Emulation/#method-setUserAgentOverride), [Emulation.setDeviceMetricsOverride](https://chromedevtools.github.io/devtools-protocol/tot/Emulation/#method-setDeviceMetricsOverride).

## Исследования

- P. Eckersley, «How Unique Is Your Web Browser?» (EFF, PETS 2010) — [browser-uniqueness.pdf](https://coveryourtracks.eff.org/static/browser-uniqueness.pdf): 83.6% наблюдавшихся браузеров с уникальным отпечатком, ≈18.1 бита энтропии у простого отпечатка.
- K. Mowery, H. Shacham, «Pixel Perfect: Fingerprinting Canvas in HTML5» (W2SP 2012) — [canvas.pdf](https://hovav.net/ucsd/dist/canvas.pdf): восстановление текста и пиксельные различия canvas.
- D. Fifield, S. Egelman, «Fingerprinting Web Users Through Font Metrics» (FC 2015) — [fontfp.pdf](https://www.bamsoftware.com/papers/fontfp.pdf): метрики шрифтов как самостоятельный канал.
- AmIUnique (Inria) — [amiunique.org](https://amiunique.org/): как меняется отпечаток во времени.
- Brave, «Fingerprinting defenses 2.0» — [brave.com](https://brave.com/privacy-updates/4-fingerprinting-defenses-2.0/): farbling и его границы.
- Mozilla, «Resist Fingerprinting» — [support.mozilla.org](https://support.mozilla.org/en-US/kb/resist-fingerprinting).
- Cloudflare, Bot Score — [developers.cloudflare.com](https://developers.cloudflare.com/bots/concepts/bot-score/): вендор описывает агрегацию сигналов без весов.

## Вендоры и данные

- [Fingerprint (FingerprintJS)](https://github.com/fingerprintjs/fingerprintjs) — открытая библиотека идентификации браузера; [fingerprint.com](https://fingerprint.com/).
- [SEON](https://seon.io/), [Sift](https://sift.com/), [LexisNexis ThreatMetrix](https://risk.lexisnexis.com/products/threatmetrix) — антифрод-вендоры, которые продают device ID и риск-скоринг.
- [DataDome](https://datadome.co/) — bot protection по поведению и отпечатку.

## Версии и даты

Проверено 2026-12-06. Здесь важны версии: отпечаток, снятый в декабре 2026-го, в следующем релизе Chrome будет другим.

| Что | Состояние на 2026-12-06 |
|---|---|
| Chrome в стендах | `158.0.8127.108` (Windows 11, AMD Radeon iGPU) |
| CreepJS | headless-эвристики на дату снятия; версия страницы не фиксируется |
| BrowserLeaks | снимки сделаны декабрь 2026 |
| Стенд `stand-collect` | 5 стендов, 2–3 прогона на стенд; сырые JSON в [experiments/stand-collect/raw](../experiments/stand-collect/raw/) |
| Шрифты | 75 кандидатов на входе, 49 найдено на Windows-машине |
| ОС и масштаб | Windows 11, `1536×864`, `devicePixelRatio 1.25` |

Зачем это в разборе: значения вроде `UNMASKED_RENDERER_WEBGL` или `devicePixelRatio` — не константы, а свойства конкретной версии и конфигурации. Если вы ссылаетесь на цифры из этого текста, фиксируйте дату и версию браузера.

## Лицензия

- [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), полный текст — в [LICENSE](../LICENSE).

---

<sub>[← Оглавление](README.md) · [На главную](../README.md)</sub>
