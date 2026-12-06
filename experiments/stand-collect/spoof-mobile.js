/*
 * spoof-mobile.js — подмена «под iPhone» только на уровне JS: мобильный UA,
 * platform iPhone, тач, DPR 3, экран 390×844, Apple GPU. Всё остальное
 * (Client Hints, шрифты, WebGPU, media queries, аудио) остаётся десктопным.
 */
(() => {
  const define = (obj, prop, value) => {
    try { Object.defineProperty(obj, prop, { configurable: true, enumerable: true, get: () => value }); } catch (e) {}
  };

  const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
  define(Navigator.prototype, 'userAgent', UA);
  define(Navigator.prototype, 'appVersion', '5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1');
  define(Navigator.prototype, 'platform', 'iPhone');
  define(Navigator.prototype, 'vendor', 'Apple Computer, Inc.');
  define(Navigator.prototype, 'hardwareConcurrency', 6);
  define(Navigator.prototype, 'deviceMemory', 4);
  define(Navigator.prototype, 'maxTouchPoints', 5);
  define(Navigator.prototype, 'languages', Object.freeze(['en-US', 'en']));
  define(Navigator.prototype, 'language', 'en-US');
  define(Navigator.prototype, 'webdriver', false);

  define(Screen.prototype, 'width', 390);
  define(Screen.prototype, 'height', 844);
  define(Screen.prototype, 'availWidth', 390);
  define(Screen.prototype, 'availHeight', 844);
  define(Screen.prototype, 'colorDepth', 24);
  define(Screen.prototype, 'pixelDepth', 24);
  define(window, 'devicePixelRatio', 3);
  try { define(window, 'ontouchstart', null); } catch (e) {}

  const seededNoise = (i) => ((i * 2654435761) >>> 0) % 3 - 1;
  const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
  CanvasRenderingContext2D.prototype.getImageData = function (...args) {
    const data = origGetImageData.apply(this, args);
    for (let i = 0; i < data.data.length; i += 4) data.data[i] = Math.max(0, Math.min(255, data.data[i] + seededNoise(i)));
    return data;
  };

  const RENDERER = 'ANGLE (Apple, ANGLE Metal Renderer: Apple A17 Pro GPU, Unspecified Version)';
  const VENDOR = 'Google Inc. (Apple)';
  for (const proto of [window.WebGLRenderingContext && WebGLRenderingContext.prototype, window.WebGL2RenderingContext && WebGL2RenderingContext.prototype]) {
    if (!proto) continue;
    const orig = proto.getParameter;
    proto.getParameter = function (p) {
      if (p === 0x9245) return VENDOR;
      if (p === 0x9246) return RENDERER;
      return orig.call(this, p);
    };
  }
})();
