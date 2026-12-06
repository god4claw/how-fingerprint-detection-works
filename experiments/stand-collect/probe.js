/*
 * probe.js — снимает браузерные поверхности, которые видит любая страница.
 * Возвращает один JSON-объект. Запускается в контексте страницы:
 *   Runtime.evaluate({ expression: <этот файл>, awaitPromise: true, returnByValue: true })
 * Ничего не отправляет по сети и не читает пользовательские данные: только публичные API.
 */
(async () => {
  const out = {};
  const t0 = performance.now();

  // FNV-1a 64 поверх байтов: короткий стабильный хеш для сравнения пикселей/сэмплов.
  const fnv = (bytes) => {
    let h = 0xcbf29ce484222325n;
    const p = 0x100000001b3n;
    const m = (1n << 64n) - 1n;
    for (let i = 0; i < bytes.length; i++) {
      h ^= BigInt(bytes[i]);
      h = (h * p) & m;
    }
    return h.toString(16).padStart(16, '0');
  };
  const fnvStr = (s) => fnv(new TextEncoder().encode(s));

  // ---------- Navigator ----------
  const n = navigator;
  out.nav = {
    userAgent: n.userAgent,
    appVersion: n.appVersion,
    appName: n.appName,
    appCodeName: n.appCodeName,
    product: n.product,
    productSub: n.productSub,
    vendor: n.vendor,
    vendorSub: n.vendorSub,
    platform: n.platform,
    oscpu: n.oscpu ?? null,
    language: n.language,
    languages: n.languages,
    hardwareConcurrency: n.hardwareConcurrency,
    deviceMemory: n.deviceMemory ?? null,
    maxTouchPoints: n.maxTouchPoints,
    webdriver: n.webdriver,
    cookieEnabled: n.cookieEnabled,
    doNotTrack: n.doNotTrack ?? null,
    pdfViewerEnabled: n.pdfViewerEnabled ?? null,
    plugins: n.plugins ? Array.from(n.plugins, (p) => p.name) : null,
    mimeTypes: n.mimeTypes ? n.mimeTypes.length : null,
    userActivation: n.userActivation ? {
      hasBeenActive: n.userActivation.hasBeenActive,
      isActive: n.userActivation.isActive,
    } : null,
    connection: n.connection ? {
      effectiveType: n.connection.effectiveType,
      rtt: n.connection.rtt,
      downlink: n.connection.downlink,
      saveData: n.connection.saveData,
    } : null,
    mediaDevices: null,
    speechVoices: null,
    webgpu: null,
    userAgentData: null,
  };

  if (n.userAgentData) {
    const basic = {
      brands: n.userAgentData.brands,
      mobile: n.userAgentData.mobile,
      platform: n.userAgentData.platform,
    };
    try {
      const hev = await n.userAgentData.getHighEntropyValues([
        'architecture', 'bitness', 'model', 'platformVersion', 'uaFullVersion',
        'fullVersionList', 'wow64', 'formFactors',
      ]);
      out.nav.userAgentData = { ...basic, hev };
    } catch (e) {
      out.nav.userAgentData = { ...basic, hevError: String(e) };
    }
  }

  // ---------- Screen / window ----------
  out.screen = {
    width: screen.width, height: screen.height,
    availWidth: screen.availWidth, availHeight: screen.availHeight,
    availLeft: screen.availLeft ?? null, availTop: screen.availTop ?? null,
    colorDepth: screen.colorDepth, pixelDepth: screen.pixelDepth,
    isExtended: screen.isExtended ?? null,
    orientationType: screen.orientation ? screen.orientation.type : null,
    orientationAngle: screen.orientation ? screen.orientation.angle : null,
    devicePixelRatio: devicePixelRatio,
    innerWidth, innerHeight, outerWidth, outerHeight,
    screenX, screenY,
    visualViewport: visualViewport ? {
      width: visualViewport.width, height: visualViewport.height, scale: visualViewport.scale,
    } : null,
    docClientWidth: document.documentElement.clientWidth,
    docClientHeight: document.documentElement.clientHeight,
    colorGamut: (() => {
      const tests = ['rec2020', 'p3', 'srgb'];
      return tests.filter((t) => matchMedia(`(color-gamut: ${t})`).matches);
    })(),
    dynamicRange: (() => {
      const tests = ['high', 'standard'];
      return tests.filter((t) => matchMedia(`(dynamic-range: ${t})`).matches);
    })(),
    prefersColorScheme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    forcedColors: matchMedia('(forced-colors: active)').matches,
    hover: matchMedia('(hover: hover)').matches,
    pointer: { fine: matchMedia('(pointer: fine)').matches, coarse: matchMedia('(pointer: coarse)').matches },
  };

  // ---------- Canvas 2D ----------
  const canvasHash = (draw) => {
    const c = document.createElement('canvas');
    c.width = 300; c.height = 150;
    const ctx = c.getContext('2d');
    draw(ctx, c);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const url = c.toDataURL();
    return { hash: fnv(data), urlLen: url.length, first: Array.from(data.slice(0, 12)) };
  };

  out.canvas = {
    text: canvasHash((ctx) => {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillText('Cwm fjordbank glyphs vext quiz, 😃', 2, 2);
      ctx.fillStyle = '#069';
      ctx.font = '18px "Times New Roman"';
      ctx.fillText('Cwm fjordbank glyphs vext quiz, 😃', 4, 18);
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
      ctx.font = '16px "Segoe UI"';
      ctx.fillText('Cwm fjordbank glyphs vext quiz, 😃', 6, 40);
    }),
    geometry: canvasHash((ctx) => {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(255, 0, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(80, 75, 70, 0, Math.PI * 2, true);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 255, 128, 0.9)';
      ctx.beginPath();
      ctx.arc(130, 75, 70, 0, Math.PI * 2, true);
      ctx.fill();
      const g = ctx.createLinearGradient(0, 0, 300, 150);
      g.addColorStop(0, '#123456');
      g.addColorStop(1, '#fedcba');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 300, 30);
    }),
    emoji: canvasHash((ctx) => {
      ctx.font = '40px "Segoe UI Emoji"';
      ctx.fillText('😃😈👨‍👩‍👧‍👦🇷🇺', 2, 10);
    }),
    sizes: (() => {
      const c = document.createElement('canvas');
      const ctx = c.getContext('2d');
      const measure = (font, text) => { ctx.font = font; const m = ctx.measureText(text); return [m.width, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent]; };
      return {
        arial14: measure('14px Arial', 'mmmmmmmmmmlli'),
        serif16: measure('16px serif', 'Hello'),
        segui: measure('16px "Segoe UI"', 'Hello'),
      };
    })(),
  };

  // ---------- WebGL ----------
  const readGL = (kind, params, extNames) => {
    const c = document.createElement('canvas');
    const gl = c.getContext(kind);
    if (!gl) return null;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const vals = {};
    for (const [name, p] of Object.entries(params)) {
      try { vals[name] = gl.getParameter(p); } catch (e) { vals[name] = 'err'; }
    }
    const exts = gl.getSupportedExtensions() || [];
    return {
      version: gl.getParameter(gl.VERSION),
      shadingLanguageVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      vendor: gl.getParameter(gl.VENDOR),
      renderer: gl.getParameter(gl.RENDERER),
      unmaskedVendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : null,
      unmaskedRenderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null,
      params: vals,
      extensionCount: exts.length,
      extensions: exts,
      extensionsHash: fnvStr(exts.join('|')),
      missingExt: extNames.filter((e) => !exts.includes(e)).length,
    };
  };

  const GL1_PARAMS = {
    MAX_TEXTURE_SIZE: 0x0d33, MAX_VIEWPORT_DIMS: 0x0d3a, MAX_RENDERBUFFER_SIZE: 0x84e8,
    MAX_VERTEX_ATTRIBS: 0x8869, MAX_VERTEX_UNIFORM_VECTORS: 0x8dfb,
    MAX_FRAGMENT_UNIFORM_VECTORS: 0x8dfd, MAX_VARYING_VECTORS: 0x8dfc,
    MAX_COMBINED_TEXTURE_IMAGE_UNITS: 0x8b4d, MAX_TEXTURE_IMAGE_UNITS: 0x8872,
    MAX_CUBE_MAP_TEXTURE_SIZE: 0x851c, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 0x8b4c,
    ALIASED_LINE_WIDTH_RANGE: 0x846e, ALIASED_POINT_SIZE_RANGE: 0x846d,
  };
  const GL2_PARAMS = {
    MAX_3D_TEXTURE_SIZE: 0x8073, MAX_ARRAY_TEXTURE_LAYERS: 0x88ff,
    MAX_ELEMENT_INDEX: 0x8d6b, MAX_TEXTURE_MAX_ANISOTROPY_EXT: 0x84ff,
    MAX_UNIFORM_BUFFER_BINDINGS: 0x8a2f, MAX_DRAW_BUFFERS: 0x8824,
    MAX_COLOR_ATTACHMENTS: 0x8cdf, MAX_SAMPLES: 0x8d57,
    MAX_VERTEX_UNIFORM_BLOCKS: 0x8a2b, MAX_FRAGMENT_UNIFORM_BLOCKS: 0x8a2d,
  };
  const GL_EXTENSIONS = [
    'WEBGL_debug_renderer_info', 'EXT_texture_filter_anisotropic', 'OES_texture_float',
    'WEBGL_compressed_texture_s3tc', 'WEBGL_compressed_texture_etc', 'WEBGL_debug_shaders',
    'WEBGL_lose_context', 'OES_standard_derivatives', 'EXT_color_buffer_float', 'KHR_parallel_shader_compile',
  ];
  out.webgl1 = readGL('webgl', GL1_PARAMS, GL_EXTENSIONS);
  out.webgl2 = readGL('webgl2', GL2_PARAMS, GL_EXTENSIONS);

  // ---------- WebGPU ----------
  try {
    if (n.gpu) {
      const adapter = await n.gpu.requestAdapter();
      if (adapter) {
        const info = adapter.info ? {
          vendor: adapter.info.vendor, architecture: adapter.info.architecture,
          device: adapter.info.device, description: adapter.info.description,
          subgroupMinSize: adapter.info.subgroupMinSize, subgroupMaxSize: adapter.info.subgroupMaxSize,
        } : null;
        const features = Array.from(adapter.features || []);
        const limits = adapter.limits ? {
          maxTextureDimension2D: adapter.limits.maxTextureDimension2D,
          maxBufferSize: adapter.limits.maxBufferSize,
          maxComputeWorkgroupsPerDimension: adapter.limits.maxComputeWorkgroupsPerDimension,
          maxStorageBuffersPerShaderStage: adapter.limits.maxStorageBuffersPerShaderStage,
        } : null;
        const device = await adapter.requestDevice();
        out.nav.webgpu = {
          available: true,
          info,
          featuresCount: features.length,
          sampleFeatures: features.slice(0, 8),
          limits,
          wgslLanguageFeatures: Array.from(n.gpu.wgslLanguageFeatures || []),
          device: !!device,
        };
      } else {
        out.nav.webgpu = { available: true, adapter: null };
      }
    } else {
      out.nav.webgpu = { available: false };
    }
  } catch (e) {
    out.nav.webgpu = { available: true, error: String(e) };
  }

  // ---------- Audio ----------
  try {
    const ctx = new OfflineAudioContext(1, 5000, 44100);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 10000;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -50; comp.knee.value = 40; comp.ratio.value = 12;
    comp.attack.value = 0; comp.release.value = 0.25;
    osc.connect(comp); comp.connect(ctx.destination);
    osc.start(0);
    const buf = await ctx.startRendering();
    const data = buf.getChannelData(0);
    const bytes = new Uint8Array(data.buffer.slice(0));
    out.audio = {
      sampleRate: ctx.sampleRate,
      length: data.length,
      hash: fnv(bytes),
      sum: data.slice(0, 2000).reduce((a, b) => a + b, 0),
      first: Array.from(data.slice(0, 8)),
    };
  } catch (e) {
    out.audio = { error: String(e) };
  }
  try {
    const ac = new AudioContext();
    out.audioLive = { sampleRate: ac.sampleRate, state: ac.state, maxChannelCount: ac.destination.maxChannelCount, baseLatency: ac.baseLatency, outputLatency: ac.outputLatency };
    await ac.close();
  } catch (e) {
    out.audioLive = { error: String(e) };
  }

  // ---------- Fonts ----------
  const FONT_LIST = [
    'Arial', 'Arial Black', 'Arial Narrow', 'Bahnschrift', 'Calibri', 'Cambria', 'Cambria Math',
    'Candara', 'Comic Sans MS', 'Consolas', 'Constantia', 'Corbel', 'Courier New', 'Ebrima',
    'Franklin Gothic Medium', 'Gabriola', 'Gadugi', 'Georgia', 'Impact', 'Ink Free',
    'Javanese Text', 'Leelawadee UI', 'Lucida Console', 'Lucida Sans Unicode', 'Malgun Gothic',
    'Marlett', 'Microsoft Himalaya', 'Microsoft JhengHei', 'Microsoft Sans Serif',
    'Microsoft YaHei', 'MingLiU', 'Mongolian Baiti', 'MS Gothic', 'MV Boli', 'Myanmar Text',
    'Nirmala UI', 'Palatino Linotype', 'Segoe Print', 'Segoe Script', 'Segoe UI',
    'Segoe UI Emoji', 'Segoe UI Historic', 'Segoe UI Symbol', 'SimSun', 'Sitka Text',
    'Sylfaen', 'Symbol', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Webdings',
    'Wingdings', 'Yu Gothic', 'DejaVu Sans', 'DejaVu Serif', 'Liberation Sans', 'Liberation Serif',
    'Ubuntu', 'Cantarell', 'Noto Sans', 'Roboto', 'Helvetica', 'Menlo', 'Monaco',
    'SF Pro Text', 'San Francisco', 'PingFang SC', 'Hiragino Sans', 'Cascadia Code',
    'Segoe Fluent Icons', 'Selawik', 'Twemoji Mozilla', 'Apple Color Emoji', 'Noto Color Emoji',
  ];
  const cvs = document.createElement('canvas');
  const cctx = cvs.getContext('2d');
  const TEXT = 'mmmmmmmmmmlli';
  const widthOf = (family) => {
    cctx.font = `40px "${family}", monospace`;
    const wFamily = cctx.measureText(TEXT).width;
    cctx.font = '40px monospace';
    const wMono = cctx.measureText(TEXT).width;
    cctx.font = '40px serif';
    const wSerif = cctx.measureText(TEXT).width;
    return [wFamily, wMono, wSerif];
  };
  const arialWidth = widthOf('Arial')[0];
  const detected = [];
  const checked = [];
  for (const f of FONT_LIST) {
    const [w, mono, serif] = widthOf(f);
    // Шрифт считаем установленным, если его метрика отличается от generic-семейств
    // и не совпадает с Arial (иначе это подстановка Helvetica/Arial Narrow → Arial).
    const substitutedByArial = f !== 'Arial' && Math.abs(w - arialWidth) < 0.01;
    const hit = w !== mono && w !== serif && !substitutedByArial;
    checked.push({ font: f, width: +w.toFixed(3), mono, serif, hit });
    if (hit) detected.push(f);
  }
  out.fonts = {
    detected,
    detectedCount: detected.length,
    totalChecked: FONT_LIST.length,
    // document.fonts.check() на практике возвращает true почти для всего —
    // оставляем как второй, заведомо ненадёжный способ.
    checkTrue: FONT_LIST.filter((f) => { try { return document.fonts.check(`16px "${f}"`); } catch { return false; } }),
    measuredHash: fnvStr(detected.join('|')),
    sample: checked.slice(0, 6),
  };

  // ---------- Intl / time ----------
  try {
    const ro = new Intl.DateTimeFormat().resolvedOptions();
    out.intl = {
      locale: ro.locale, calendar: ro.calendar, numberingSystem: ro.numberingSystem,
      timeZone: ro.timeZone, timeZoneOffset: new Date().getTimezoneOffset(),
      dateSample: new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeStyle: 'long' }).format(new Date('2026-06-15T12:00:00Z')),
      numberSample: (1234567.891).toLocaleString(undefined, { maximumFractionDigits: 3 }),
      currencySample: (1234.56).toLocaleString(undefined, { style: 'currency', currency: 'USD' }),
      plural: new Intl.PluralRules().select(2),
      collator: ['a', 'B', 'ä', 'z'].sort(new Intl.Collator(undefined).compare).join(''),
    };
  } catch (e) {
    out.intl = { error: String(e) };
  }

  // ---------- Automation / patch artifacts ----------
  const nativeToString = (fn) => { try { return Function.prototype.toString.call(fn); } catch { return null; } };
  const PROBES = {
    userAgentGetter: () => Object.getOwnPropertyDescriptor(Navigator.prototype, 'userAgent').get,
    platformGetter: () => Object.getOwnPropertyDescriptor(Navigator.prototype, 'platform').get,
    hardwareConcurrencyGetter: () => Object.getOwnPropertyDescriptor(Navigator.prototype, 'hardwareConcurrency').get,
    languagesGetter: () => Object.getOwnPropertyDescriptor(Navigator.prototype, 'languages').get,
    screenWidthGetter: () => Object.getOwnPropertyDescriptor(Screen.prototype, 'width').get,
    screenHeightGetter: () => Object.getOwnPropertyDescriptor(Screen.prototype, 'height').get,
    toDataURL: () => HTMLCanvasElement.prototype.toDataURL,
    getImageData: () => CanvasRenderingContext2D.prototype.getImageData,
    getParameter: () => WebGLRenderingContext.prototype.getParameter,
    getSupportedExtensions: () => WebGLRenderingContext.prototype.getSupportedExtensions,
    measureText: () => CanvasRenderingContext2D.prototype.measureText,
  };
  const native = {};
  const sources = {};
  for (const [name, get] of Object.entries(PROBES)) {
    try {
      const src = nativeToString(get());
      native[name] = !!src && /\[native code\]/.test(src);
      sources[name] = src ? src.replace(/\s+/g, ' ').slice(0, 90) : null;
    } catch (e) {
      native[name] = null;
      sources[name] = 'error: ' + String(e);
    }
  }
  out.patch = {
    native,
    sources,
    webdriver: n.webdriver,
    chromeKeys: window.chrome ? Object.keys(window.chrome) : null,
    cdcKeys: Object.keys(window).filter((k) => /^(\$?cdc_|_?phantom|_?selenium|__nightmare|_?fj)/i.test(k)),
    notificationPermission: typeof Notification !== 'undefined' ? Notification.permission : null,
    errorStack: (() => { try { return new Error('probe').stack.split('\n')[0]; } catch { return null; } })(),
    evalLength: eval.toString().length,
  };

  // ---------- Hardware / media / speech ----------
  try {
    const devs = await n.mediaDevices.enumerateDevices();
    out.nav.mediaDevices = {
      count: devs.length,
      kinds: devs.reduce((acc, d) => { acc[d.kind] = (acc[d.kind] || 0) + 1; return acc; }, {}),
      labeled: devs.filter((d) => d.label).length,
    };
  } catch (e) {
    out.nav.mediaDevices = { error: String(e) };
  }
  try {
    out.nav.speechVoices = await new Promise((resolve) => {
      const read = () => speechSynthesis.getVoices().map((v) => `${v.name}|${v.lang}|${v.localService}`);
      const first = read();
      if (first.length) return resolve({ count: first.length, sample: first.slice(0, 8), hash: fnvStr(first.join(';')) });
      speechSynthesis.addEventListener('voiceschanged', () => {
        const v = read();
        resolve({ count: v.length, sample: v.slice(0, 8), hash: fnvStr(v.join(';')) });
      }, { once: true });
      setTimeout(() => resolve({ count: read().length, sample: read().slice(0, 8), hash: fnvStr(read().join(';')), timeout: true }), 3000);
    });
  } catch (e) {
    out.nav.speechVoices = { error: String(e) };
  }
  try {
    const st = await n.storage.estimate();
    out.storage = { quota: st.quota, usage: st.usage, persisted: await n.storage.persisted() };
  } catch (e) {
    out.storage = { error: String(e) };
  }

  // ---------- Permission states ----------
  try {
    const names = ['geolocation', 'notifications', 'camera', 'microphone', 'clipboard-read', 'local-fonts'];
    const res = {};
    for (const name of names) res[name] = (await n.permissions.query({ name })).state;
    out.permissions = res;
  } catch (e) {
    out.permissions = { error: String(e) };
  }

  out.meta = { collectMs: +(performance.now() - t0).toFixed(1), href: location.href, secureContext: isSecureContext };
  return out;
})()
