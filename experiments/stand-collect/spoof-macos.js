/*
 * spoof-macos.js — подмена «под macOS» только на уровне JS (как это делают
 * расширения и userscript-антидетекты): UA, platform, screen, GPU-строка.
 * Client Hints, шрифты, WebGPU, аудио и остальное остаются настоящими.
 */
(() => {
  const define = (obj, prop, value) => {
    try { Object.defineProperty(obj, prop, { configurable: true, enumerable: true, get: () => value }); } catch (e) {}
  };

  const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
  define(Navigator.prototype, 'userAgent', UA);
  define(Navigator.prototype, 'appVersion', '5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36');
  define(Navigator.prototype, 'platform', 'MacIntel');
  define(Navigator.prototype, 'vendor', 'Apple Computer, Inc.');
  define(Navigator.prototype, 'oscpu', undefined);
  define(Navigator.prototype, 'hardwareConcurrency', 12);
  define(Navigator.prototype, 'deviceMemory', 8);
  define(Navigator.prototype, 'maxTouchPoints', 0);
  define(Navigator.prototype, 'languages', Object.freeze(['en-US', 'en']));
  define(Navigator.prototype, 'language', 'en-US');
  define(Navigator.prototype, 'webdriver', false);

  define(Screen.prototype, 'width', 1512);
  define(Screen.prototype, 'height', 982);
  define(Screen.prototype, 'availWidth', 1512);
  define(Screen.prototype, 'availHeight', 945);
  define(Screen.prototype, 'colorDepth', 30);
  define(Screen.prototype, 'pixelDepth', 30);
  define(window, 'devicePixelRatio', 2);

  const seededNoise = (i) => ((i * 2654435761) >>> 0) % 3 - 1;
  const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
  CanvasRenderingContext2D.prototype.getImageData = function (...args) {
    const data = origGetImageData.apply(this, args);
    for (let i = 0; i < data.data.length; i += 4) data.data[i] = Math.max(0, Math.min(255, data.data[i] + seededNoise(i)));
    return data;
  };

  const RENDERER = 'ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro, Unspecified Version)';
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
