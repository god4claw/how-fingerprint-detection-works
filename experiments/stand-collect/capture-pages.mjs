/*
 * capture-pages.mjs РІР‚вЂќ РЎРѓР Р…Р С‘Р СР В°Р ВµРЎвЂљ РЎРѓРЎвЂљРЎР‚Р В°Р Р…Р С‘РЎвЂ РЎвЂ№-РЎРѓР С”Р В°Р Р…Р ВµРЎР‚РЎвЂ№ Р Р† Р В·Р В°Р Т‘Р В°Р Р…Р Р…Р С•Р С РЎРѓРЎвЂљР ВµР Р…Р Т‘Р Вµ Р С‘ РЎР‚Р ВµР В¶Р ВµРЎвЂљ
 * Р Т‘Р В»Р С‘Р Р…Р Р…РЎС“РЎР‹ РЎРѓРЎвЂљРЎР‚Р В°Р Р…Р С‘РЎвЂ РЎС“ Р Т‘Р С• Р Р…РЎС“Р В¶Р Р…Р С•Р С–Р С• Р В±Р В»Р С•Р С”Р В° Р С—Р С• DOM-Р С”Р С•Р С•РЎР‚Р Т‘Р С‘Р Р…Р В°РЎвЂљР В°Р С.
 *
 *   node capture-pages.mjs --port 9444 --stand good --out C:\...\_fpwork\shots\good
 *   node capture-pages.mjs --port 9445 --stand bad --spoof spoof-macos.js --out ...\bad
 */
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(opt('port', 9444));
const STAND = opt('stand', 'stand');
const OUT = path.resolve(opt('out', `shots/${STAND}`));
const SPOOF = opt('spoof', '');
const ONLY = opt('only', '');

const UAS = {
  windows: {
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
    meta: {
      brands: [{ brand: 'Google Chrome', version: '158' }, { brand: 'Chromium', version: '158' }, { brand: 'Not_A Brand', version: '24' }],
      fullVersionList: [
        { brand: 'Google Chrome', version: '158.0.8127.108' },
        { brand: 'Chromium', version: '158.0.8127.108' },
        { brand: 'Not_A Brand', version: '24.0.0.0' },
      ],
      fullVersion: '158.0.8127.108', platform: 'Windows', platformVersion: '10.0.0',
      architecture: 'x86', model: '', mobile: false, bitness: '64', wow64: false,
    },
  },
};

const PAGES = [
  { name: 'canvas', url: 'https://browserleaks.com/canvas', wait: 8000, selectors: ['#canvas-data', '#canvas-file'], maxHeight: 700 },
  { name: 'webgl', url: 'https://browserleaks.com/webgl', wait: 9000, selectors: ['#gl1-status', '#gl-report-hash', '#gl-image-hash', '#VENDOR', '#RENDERER', '#UNMASKED_VENDOR_WEBGL', '#UNMASKED_RENDERER_WEBGL'], maxHeight: 1000 },
  { name: 'fonts', url: 'https://browserleaks.com/fonts', wait: 8000, selectors: ['#fonts-metrics-report'], maxHeight: 980 },
  { name: 'js', url: 'https://browserleaks.com/js', wait: 8000, selectors: ['#content'], maxHeight: 1000 },
  { name: 'clienthints', url: 'https://browserleaks.com/client-hints', wait: 8000, selectors: ['#content'], maxHeight: 1100 },
  { name: 'creepjs', url: 'https://abrahamjuliot.github.io/creepjs/', wait: 14000, selectors: [], maxHeight: 1400 },
  { name: 'webgpu', url: 'https://browserleaks.com/webgpu', wait: 9000, selectors: ['#content'], maxHeight: 900 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
    setTimeout(() => { if (state.pending.has(id)) { state.pending.delete(id); rej(new Error('timeout: ' + method)); } }, 90000);
  });
}

const version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
const browser = await connect(version.webSocketDebuggerUrl);
const spoofSrc = SPOOF ? fs.readFileSync(path.resolve(SPOOF), 'utf8') : null;
fs.mkdirSync(OUT, { recursive: true });
console.log(`browser: ${version.Browser} stand=${STAND}`);

const report = [];
for (const page of PAGES) {
  if (ONLY && !ONLY.split(',').includes(page.name)) continue;
  const { targetId } = await send(browser, 'Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send(browser, 'Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(browser, m, p, sessionId);
  let loaded = false;
  browser.listeners.add((m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') loaded = true; });
  try {
    await s('Page.enable');
    await s('Runtime.enable');
    if (spoofSrc) await s('Page.addScriptToEvaluateOnNewDocument', { source: spoofSrc });
    if (STAND === 'spoofed-win') {
      const ua = UAS.windows;
      await s('Emulation.setUserAgentOverride', { userAgent: ua.ua, acceptLanguage: 'en-US,en;q=0.9', platform: 'Win32', userAgentMetadata: ua.meta });
    }
    await s('Page.navigate', { url: page.url });
    const t0 = Date.now();
    while (!loaded && Date.now() - t0 < 45000) await sleep(200);
    await sleep(1500);
    await s('Runtime.evaluate', {
      expression: `(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,600));return h;})()`,
      awaitPromise: true,
    }).catch(() => {});
    await sleep(page.wait);

    const geom = await s('Runtime.evaluate', {
      expression: `(() => {
        const sel = ${JSON.stringify(page.selectors)};
        const width = document.documentElement.clientWidth;
        let tops = [], bottoms = [];
        for (const q of sel) { const el = document.querySelector(q); if (el) { const r = el.getBoundingClientRect(); tops.push(r.top + window.scrollY); bottoms.push(r.bottom + window.scrollY); } }
        const top = tops.length ? Math.min(...tops) : 0;
        const bottom = bottoms.length ? Math.max(...bottoms) : Math.min(document.documentElement.scrollHeight, ${page.maxHeight});
        return { width, top: Math.max(0, top - 24), bottomRight: bottom, scrollY, title: document.title, found: tops.length };
      })()`,
      returnByValue: true,
    }).then((r) => r.result.value).catch(() => ({}));

    const height = Math.min(page.maxHeight, Math.max(300, geom.bottomRight - geom.top + 24));
    const clip = { x: 0, y: geom.top, width: geom.width || 1280, height, scale: 1 };
    const { data } = await s('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true, clip });
    const file = path.join(OUT, page.name + '.png');
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    report.push({ page: page.name, url: page.url, file, clip, found: geom.found, title: geom.title });
    console.log(`ok ${page.name} ${(fs.statSync(file).size / 1024).toFixed(0)}KB clip=${JSON.stringify(clip)} "${geom.title}"`);
  } catch (e) {
    console.error(`fail ${page.name}: ${e.message}`);
    report.push({ page: page.name, error: e.message });
  } finally {
    await send(browser, 'Target.closeTarget', { targetId }).catch(() => {});
  }
}
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log('done');
process.exit(0);
