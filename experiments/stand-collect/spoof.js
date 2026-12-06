/*
 * spoof.js — грубая, но типичная подмена поверхностей «антидетект-плагином»:
 *   - UA/platform/hardwareConcurrency через defineProperty на прототипах;
 *   - canvas: детерминированный шум в toDataURL/getImageData;
 *   - WebGL: подмена UNMASKED_VENDOR/RENDERER;
 *   - screen и languages под Windows.
 * Это именно тот класс подмены, который разбирает статья: значения совпадают
 * с легендой, а всё остальное — нет.
 */
(() => {
  const define = (obj, prop, value) => {
    try {
      Object.defineProperty(obj, prop, { configurable: true, enumerable: true, get: () => value });
    } catch (e) { /* ignore */ }
  };

  // --- UA «Windows Chrome 157», хотя это headless Chromium ---
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
  define(Navigator.prototype, 'userAgent', UA);
  define(Navigator.prototype, 'appVersion', '5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36');
  define(Navigator.prototype, 'platform', 'Win32');
  define(Navigator.prototype, 'vendor', 'Google Inc.');
  define(Navigator.prototype, 'hardwareConcurrency', 16);
  define(Navigator.prototype, 'deviceMemory', 16);
  define(Navigator.prototype, 'maxTouchPoints', 0);
  define(Navigator.prototype, 'languages', Object.freeze(['en-US', 'en']));
  define(Navigator.prototype, 'language', 'en-US');
  define(Navigator.prototype, 'webdriver', false);

  // --- Screen 1920x1080, как у «реальной» машины ---
  define(Screen.prototype, 'width', 1920);
  define(Screen.prototype, 'height', 1080);
  define(Screen.prototype, 'availWidth', 1920);
  define(Screen.prototype, 'availHeight', 1040);
  define(Screen.prototype, 'colorDepth', 24);
  define(Screen.prototype, 'pixelDepth', 24);
  define(window, 'devicePixelRatio', 1);

  // --- Canvas: детерминированный ±1 шум (классика «антидетекта») ---
  const seededNoise = (i) => ((i * 2654435761) >>> 0) % 3 - 1;
  const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
  CanvasRenderingContext2D.prototype.getImageData = function (...args) {
    const data = origGetImageData.apply(this, args);
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] = Math.max(0, Math.min(255, data.data[i] + seededNoise(i)));
    }
    return data;
  };
  const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
  HTMLCanvasElement.prototype.toDataURL = function (...args) {
    // Перерисовываем через копию с шумом, чтобы хеш не совпадал с настоящей машиной.
    try {
      const copy = document.createElement('canvas');
      copy.width = this.width; copy.height = this.height;
      const c2 = copy.getContext('2d');
      c2.drawImage(this, 0, 0);
      const img = origGetImageData.call(c2, 0, 0, copy.width, copy.height);
      for (let i = 0; i < img.data.length; i += 4) {
        img.data[i] = Math.max(0, Math.min(255, img.data[i] + seededNoise(i)));
      }
      c2.putImageData(img, 0, 0);
      return origToDataURL.call(copy, ...args);
    } catch (e) {
      return origToDataURL.apply(this, args);
    }
  };

  // --- WebGL: подмена рендерера на NVIDIA ---
  const RENDERER = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0, D3D11)';
  const VENDOR = 'Google Inc. (NVIDIA)';
  const patchGL = (proto) => {
    if (!proto) return;
    const orig = proto.getParameter;
    proto.getParameter = function (p) {
      if (p === 0x9245) return VENDOR;      // UNMASKED_VENDOR_WEBGL
      if (p === 0x9246) return RENDERER;    // UNMASKED_RENDERER_WEBGL
      return orig.call(this, p);
    };
  };
  patchGL(window.WebGLRenderingContext && WebGLRenderingContext.prototype);
  patchGL(window.WebGL2RenderingContext && WebGL2RenderingContext.prototype);

  // --- Chrome object (в headless его может не быть в нужном виде) ---
  if (!window.chrome) window.chrome = { runtime: {} };
  if (!window.chrome.runtime) window.chrome.runtime = {};
  if (!window.chrome.app) window.chrome.app = { isInstalled: false, InstallState: { DISABLED: 'disabled', INSTALLED: 'installed', NOT_INSTALLED: 'not_installed' }, RunningState: { CANNOT_RUN: 'cannot_run', READY_TO_RUN: 'ready_to_run', RUNNING: 'running' } };
  if (!window.chrome.csi) window.chrome.csi = () => ({ onloadT: Date.now(), startE: Date.now(), pageT: 1000, tran: 15 });
})();
