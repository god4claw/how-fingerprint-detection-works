# §6. Экран, окно и ввод: арифметика, которая не сходится

<sub>[Главная](../../README.md) · [Часть 2](README.md) · [← §5](05-fonts.md) · [§7. JS-движок →](../3-browser/07-js-engine.md)</sub>

Экран и окно — самая «жёсткая» часть отпечатка. Canvas можно перерисовать, шрифты — измерить по-разному, а размеры окна задаёт оконный менеджер, а не JavaScript. Страница видит не ваш монитор, а то, как браузер о нём отчитался, — и почти любая подмена оставляет здесь след.

Причина — в связях. Антифрод смотрит не на `screen.width` сам по себе, а на **отношения** между `screen`, `devicePixelRatio`, `innerWidth`, `outerWidth`, `visualViewport` и медиазапросами.

## Что снимают

Без разрешений доступны `screen.width/height`, `availWidth/availHeight`, `colorDepth`, `pixelDepth`, `screen.orientation`, `devicePixelRatio`, `innerWidth/Height`, `outerWidth/Height`, `screenX/Y`, `visualViewport` и медиазапросы `matchMedia()`: `color-gamut`, `dynamic-range`, `prefers-*`, `hover`, `pointer`.

К этому добавляется ввод и окружение: `maxTouchPoints`, `ontouchstart`, `getGamepads()`, `mediaDevices.enumerateDevices()` и `speechSynthesis.getVoices()`. Battery Status API в Chrome больше не отдаёт данных — этот канал закрыт.

`availWidth/availHeight` — экран минус постоянные элементы ОС, например панель задач Windows ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Screen)). Одно это отношение уже говорит о платформе.

## Арифметика согласованности

**`screen.width × devicePixelRatio`.** `devicePixelRatio` — отношение физических пикселей к CSS-пикселям ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio)). На Windows при масштабе 125 или 150% он дробный, а `screen.width` в CSS-пикселях меньше физического разрешения. Подмена `screen` под разрешение большого монитора без соответствующего `dpr` ломает произведение.

**`outer` против `screen`.** Окно целиком, вместе с рамкой и панелями, обычно не больше экрана: `outer ≤ screen`. Окно «больше монитора» — типичный признак headless или эмуляции.

**`inner` против `outer`.** Viewport меньше окна на высоту интерфейса браузера; в полноэкранном режиме они равны. Подмена одной пары выдаёт вторую.

**`availHeight` против `height`.** При видимой панели задач `availHeight` меньше. Равенство — не приговор (панель может быть скрыта), но в связке с другими признаками работает.

**Ориентация.** `screen.orientation` должен соответствовать соотношению сторон: `portrait`, если высота больше ширины. Мобильный профиль в десктопном окне часто оставляет `landscape-primary` при «портретном» экране.

| Отношение | Норма | Что означает нарушение |
|---|---|---|
| `screen.width × devicePixelRatio` | физическое разрешение дисплея | подмена одного без другого |
| `outer` против `screen` | окно не больше экрана | окно «больше монитора» |
| `inner` против `outer` | inner меньше на интерфейс браузера | подменена только одна пара |
| `availHeight` против `height` | avail меньше при видимой панели задач | «Windows без панели» или подмена |
| `orientation` против width/height | portrait при height > width | мобильный профиль в десктопном окне |
| `hover`/`pointer` против `maxTouchPoints` | тач → coarse, мышь → fine | мобильный UA без тача |
| `color-gamut`/`dynamic-range` | p3 и high у флагманских экранов | топовый профиль на srgb-мониторе |

## Ввод и окружение

`hover` и `pointer` описывают основной способ ввода: `fine` и `hover` для мыши, `coarse` и `none` для тача. `maxTouchPoints` и `ontouchstart` говорят то же с другой стороны; гибридные ноутбуки с тачскрином ломают простые правила, поэтому смотрят на комбинацию.

`enumerateDevices()` отдаёт камеры, микрофоны и аудиовыходы; метки появляются только после разрешения ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/enumerateDevices)). У ноутбука обычно есть камера и микрофон, у серверной виртуалки — нет или есть виртуальные.

`speechSynthesis.getVoices()` — голоса, установленные в ОС: набор зависит от платформы и языковых пакетов, а `localService` отличает локальный голос от сетевого. `navigator.userActivation` показывает, взаимодействовал ли пользователь со страницей, — для автоматизации неудобный вопрос.

## Автоматизация

У headless-браузера геометрия по умолчанию не сходится: экран объявлен маленьким, а viewport — большим, потому что окно задаётся отдельным флагом. Отсюда `innerWidth` больше `screen.width`, а `outerHeight` больше `screen.height`. В стендах §11 это видно как прямое противоречие: окно не может быть больше экрана.

CDP умеет приводить геометрию в порядок: `Emulation.setDeviceMetricsOverride` задаёт экран, viewport и масштаб ([DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/tot/Emulation/#method-setDeviceMetricsOverride)). Но эмуляция геометрии не трогает остальные каналы: указатель, голоса ОС, аудио и шрифты остаются от хоста — см. [§3](03-webgl-webgpu.md), [§4](04-audio.md) и [§5](05-fonts.md).

## Что видит антифрод

Сначала — **арифметику**. «Телефон» с десктопным внутренним окном, `hover: hover`, `pointer: fine` и `landscape-primary` — набор значений, который на настоящем телефоне не встречается.

Потом — **согласованность слоёв**: `screen` и `dpr` должны биться с WebGL, шрифтами и аудио, а мобильный профиль — с тачем, голосами и списком устройств. О мобильных профилях — [§15](../5-gaps/15-mobile.md), о том, как сигналы складываются в скор, — [§9](../3-browser/09-scoring.md).

И наконец — **динамику**. Настоящее окно перетаскивают на второй монитор, разворачивают, зумят страницу; `devicePixelRatio` меняется вместе с зумом, `visualViewport.scale` — при пинч-зуме. Статичная подмена не реагирует и расходится с реальностью при первой манипуляции.

> [!WARNING]
> Экран и окно — та часть отпечатка, которую страница не может изменить у настоящего браузера. Размеры окна задаёт оконный менеджер, масштаб — настройки ОС. Поэтому любая несогласованность здесь — почти жёсткий флаг, а не мягкий сигнал.

## Где подмена ломается

**Подменили `screen`, но не `outerWidth`.** Окно остаётся прежним, отношение «окно ≤ экран» перестаёт сходиться; `availWidth/availHeight` забывают чаще всего.

**Подменили `dpr`, но не медиазапросы.** `matchMedia('(resolution: …)')`, масштаб и `visualViewport` отдают настоящие значения — расхождение видно без всякой арифметики.

**Сделали мобильный UA, но не тронули ввод.** `maxTouchPoints`, `ontouchstart`, `hover`, `pointer`, голоса и устройства остаются десктопными; мобильный профиль — это вся связка, см. [§15](../5-gaps/15-mobile.md).

**Подмена статична, а окно живое.** Окно можно перетащить, развернуть, отзумить; подменённые числа не последуют за ним. Детектору достаточно `resize`, чтобы увидеть расхождение.

**Практический вывод.** Если профиль не совпадает с реальной геометрией машины, подмена экрана почти наверняка сделает хуже: вы добавляете ложь, которую проверяют арифметикой. Надёжнее выбрать устройство с подходящим экраном, чем патчить `screen`. Чек-лист проверки — в [§10](../4-checks/10-checklist.md).

---

### Источники

- MDN — [Screen](https://developer.mozilla.org/en-US/docs/Web/API/Screen): `availHeight` как экран минус интерфейс ОС, `colorDepth`, `orientation`.
- MDN — [Window.devicePixelRatio](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio): физические и CSS-пиксели, влияние зума.
- MDN — [Window](https://developer.mozilla.org/en-US/docs/Web/API/Window): `innerWidth`, `outerWidth`, `screenX/Y` и viewport.
- Chrome DevTools Protocol — [Emulation.setDeviceMetricsOverride](https://chromedevtools.github.io/devtools-protocol/tot/Emulation/#method-setDeviceMetricsOverride): эмуляция экрана, viewport и масштаба.
- MDN — [MediaDevices.enumerateDevices()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/enumerateDevices): устройства ввода и метки после разрешения.

---

<sub>[← §5](05-fonts.md) · [Оглавление](../README.md) · [§7. JS-движок →](../3-browser/07-js-engine.md)</sub>
