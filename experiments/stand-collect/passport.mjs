/*
 * passport.mjs — локальная страница «паспорт профиля»: снимает те же поверхности,
 * что и probe.js, рисует их человекочитаемо и делает скриншот.
 *
 *   node passport.mjs --port 9444 --stand good --out C:\...\_fpwork\shots\passport-good.png
 *   node passport.mjs --port 9445 --stand bad --spoof spoof-macos.js --out ...\passport-bad.png
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(opt('port', 9444));
const STAND = opt('stand', 'stand');
const OUT = path.resolve(opt('out', 'passport.png'));
const SPOOF = opt('spoof', '');
const UA_MODE = opt('ua', '');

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const passportHtml = fs.readFileSync(path.join(HERE, 'passport.html'), 'utf8');
const probeSrc = fs.readFileSync(path.join(HERE, 'probe.js'), 'utf8');

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/probe.js')) {
    res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
    res.end(probeSrc);
  } else {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(passportHtml);
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_BASE = `http://127.0.0.1:${server.address().port}/`;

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
      } else for (const l of state.listeners) l(m);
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
console.log(`browser: ${version.Browser} stand=${STAND}`);

const { targetId } = await send(browser, 'Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send(browser, 'Target.attachToTarget', { targetId, flatten: true });
const s = (m, p) => send(browser, m, p, sessionId);
let loaded = false;
browser.listeners.add((m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') loaded = true; });

try {
  await s('Page.enable');
  await s('Runtime.enable');
  if (spoofSrc) await s('Page.addScriptToEvaluateOnNewDocument', { source: spoofSrc });
  if (UA_MODE) {
    const ua = UAS[UA_MODE];
    await s('Emulation.setUserAgentOverride', { userAgent: ua.ua, acceptLanguage: 'en-US,en;q=0.9', platform: 'Win32', userAgentMetadata: ua.meta });
  }
  await s('Page.navigate', { url: URL_BASE });
  const t0 = Date.now();
  while (!loaded && Date.now() - t0 < 30000) await sleep(150);
  // ждём, пока страница дорисует отчёт
  for (let i = 0; i < 40; i++) {
    const done = await s('Runtime.evaluate', { expression: `!!document.querySelector('#report table')`, returnByValue: true })
      .then((r) => r.result.value).catch(() => false);
    if (done) break;
    await sleep(250);
  }
  await sleep(800);

  const dims = await s('Runtime.evaluate', {
    expression: `({ w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight })`,
    returnByValue: true,
  }).then((r) => r.result.value);
  const height = Math.min(dims.h, 3000);
  const { data } = await s('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true, fromSurface: true,
    clip: { x: 0, y: 0, width: dims.w, height, scale: 1 },
  });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, Buffer.from(data, 'base64'));
  console.log(`saved ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB, ${dims.w}x${height})`);
} catch (e) {
  console.error('fail: ' + e.message);
  process.exitCode = 1;
} finally {
  await send(browser, 'Target.closeTarget', { targetId }).catch(() => {});
}
server.close();
process.exit(process.exitCode || 0);
