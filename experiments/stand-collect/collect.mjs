/*
 * collect.mjs — снимает пробы с живого браузера через CDP.
 *
 * Использование:
 *   node collect.mjs --port 9444 --name good --runs 3
 *   node collect.mjs --port 9445 --name spoofed --runs 3 --spoof spoof.js --ua windows
 *
 * Никаких зависимостей: WebSocket есть в Node 22+, страница отдаётся локальным
 * http-сервером (localhost = secure context, нужен для WebGPU).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : def; };
const flag = (name) => argv.includes('--' + name);

const PORT = Number(opt('port', 9444));
const NAME = opt('name', 'stand');
const RUNS = Number(opt('runs', 3));
const OUT = path.resolve(opt('out', path.join('raw', NAME + '.json')));
const SPOOF = opt('spoof', '');
const MOBILE = flag('mobile');
const UA_MODE = opt('ua', '');

const UAS = {
  windows: {
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
    meta: {
      brands: [
        { brand: 'Google Chrome', version: '158' },
        { brand: 'Chromium', version: '158' },
        { brand: 'Not_A Brand', version: '24' },
      ],
      fullVersionList: [
        { brand: 'Google Chrome', version: '158.0.8127.108' },
        { brand: 'Chromium', version: '158.0.8127.108' },
        { brand: 'Not_A Brand', version: '24.0.0.0' },
      ],
      fullVersion: '158.0.8127.108',
      platform: 'Windows',
      platformVersion: '10.0.0',
      architecture: 'x86',
      model: '',
      mobile: false,
      bitness: '64',
      wow64: false,
    },
  },
  iphone18: {
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
    meta: {
      brands: [
        { brand: 'Not_A Brand', version: '24' },
        { brand: 'Chromium', version: '158' },
        { brand: 'Google Chrome', version: '158' },
      ],
      fullVersionList: [
        { brand: 'Not_A Brand', version: '24.0.0.0' },
        { brand: 'Chromium', version: '158.0.8127.108' },
        { brand: 'Google Chrome', version: '158.0.8127.108' },
      ],
      fullVersion: '158.0.8127.108',
      platform: 'iOS',
      platformVersion: '18.5.0',
      architecture: '',
      model: 'iPhone',
      mobile: true,
      bitness: '',
      wow64: false,
    },
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- локальная страница ----------
const PAGE = `<!doctype html><html><head><meta charset="utf-8"><title>fingerprint probe</title></head>
<body style="margin:0;font:14px monospace"><pre id="out">probe page</pre></body></html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(PAGE);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const PAGE_URL = `http://127.0.0.1:${server.address().port}/`;

// ---------- CDP ----------
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const state = { ws, id: 0, pending: new Map(), listeners: new Set() };
    ws.onopen = () => resolve(state);
    ws.onerror = () => reject(new Error('ws error: ' + url));
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && state.pending.has(m.id)) {
        const { res, rej } = state.pending.get(m.id);
        state.pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      } else {
        for (const l of state.listeners) l(m);
      }
    };
  });
}

function send(state, method, params = {}, sessionId) {
  const id = ++state.id;
  return new Promise((res, rej) => {
    state.pending.set(id, { res, rej });
    state.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    setTimeout(() => {
      if (state.pending.has(id)) { state.pending.delete(id); rej(new Error('timeout: ' + method)); }
    }, 60000);
  });
}

const version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
const browser = await connect(version.webSocketDebuggerUrl);
console.log(`browser: ${version.Browser} | ${version['User-Agent']}`);

const probeSrc = fs.readFileSync(path.resolve('probe.js'), 'utf8');
const spoofSrc = SPOOF ? fs.readFileSync(path.resolve(SPOOF), 'utf8') : null;
const ua = UA_MODE ? UAS[UA_MODE] : null;

const runs = [];
for (let i = 0; i < RUNS; i++) {
  const { targetId } = await send(browser, 'Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send(browser, 'Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(browser, m, p, sessionId);

  try {
    await s('Page.enable');
    await s('Runtime.enable');
    if (ua) {
      await s('Emulation.setUserAgentOverride', {
        userAgent: ua.ua,
        acceptLanguage: 'en-US,en;q=0.9',
        platform: ua.meta.platform === 'iOS' ? 'iPhone' : 'Win32',
        userAgentMetadata: ua.meta,
      });
    }
    if (MOBILE) {
      await s('Emulation.setDeviceMetricsOverride', {
        width: 390, height: 844, deviceScaleFactor: 3, mobile: true,
        screenWidth: 390, screenHeight: 844,
      });
      await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    }
    if (spoofSrc) await s('Page.addScriptToEvaluateOnNewDocument', { source: spoofSrc });

    await s('Page.navigate', { url: PAGE_URL });
    await sleep(600);

    const res = await s('Runtime.evaluate', { expression: probeSrc, awaitPromise: true, returnByValue: true, timeout: 60000 });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails).slice(0, 500));
    runs.push({ run: i + 1, at: new Date().toISOString(), value: res.result.value });
    console.log(`run ${i + 1}: ok canvas=${res.result.value?.canvas?.text?.hash} gl=${res.result.value?.webgl1?.unmaskedRenderer?.slice(0, 60)}`);
  } catch (e) {
    runs.push({ run: i + 1, error: e.message });
    console.error(`run ${i + 1}: ${e.message}`);
  } finally {
    await send(browser, 'Target.closeTarget', { targetId }).catch(() => {});
  }
}

// ---------- сводка стабильности ----------
const get = (obj, pathStr) => pathStr.split('.').reduce((a, k) => (a == null ? a : a[k]), obj);
const KEYS = [
  'nav.userAgent', 'nav.userAgentData.brands', 'nav.platform', 'nav.hardwareConcurrency', 'nav.deviceMemory',
  'nav.languages', 'nav.webdriver', 'nav.mediaDevices.count', 'nav.speechVoices.count',
  'screen.width', 'screen.height', 'screen.availHeight', 'screen.innerWidth', 'screen.outerWidth',
  'screen.devicePixelRatio', 'screen.colorGamut',
  'canvas.text.hash', 'canvas.geometry.hash', 'canvas.emoji.hash', 'canvas.sizes.arial14',
  'webgl1.unmaskedRenderer', 'webgl1.unmaskedVendor', 'webgl1.extensionCount', 'webgl1.extensionsHash',
  'webgl1.params.MAX_TEXTURE_SIZE', 'webgl2.params.MAX_3D_TEXTURE_SIZE',
  'nav.webgpu.info', 'nav.webgpu.featuresCount',
  'audio.hash', 'audio.sampleRate', 'audioLive.maxChannelCount', 'audioLive.baseLatency',
  'fonts.detectedCount', 'fonts.measuredHash',
  'intl.timeZone', 'intl.locale',
  'patch.native.toDataURL', 'patch.native.userAgentGetter', 'patch.native.screenWidthGetter',
  'patch.native.getParameter',
  'permissions.geolocation',
];

const stability = {};
for (const k of KEYS) {
  const vals = runs.map((r) => get(r.value, k));
  const first = JSON.stringify(vals[0]);
  stability[k] = { stable: vals.every((v) => JSON.stringify(v) === first), values: vals.length > 3 ? vals.slice(0, 3) : vals };
}

const report = {
  stand: NAME,
  when: new Date().toISOString(),
  browser: { product: version.Browser, userAgent: version['User-Agent'], protocol: version['Protocol-Version'] },
  config: { port: PORT, runs: RUNS, spoof: SPOOF || null, ua: UA_MODE || null, mobile: MOBILE },
  stability,
  runs,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log(`saved ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(1)} KB)`);

server.close();
process.exit(0);
