/*
 * compare.mjs — сводит сырые пробы нескольких стендов в одну markdown-таблицу.
 *   node compare.mjs raw/good.json raw/spoofed.json raw/headless.json
 * Пишет summary.md рядом с первым файлом и печатает таблицу в stdout.
 */
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
const outIdx = rawArgs.indexOf('--out');
const outArg = outIdx >= 0 ? rawArgs[outIdx + 1] : null;
const files = rawArgs.filter((a, i) => a !== '--out' && i !== outIdx + 1);
if (files.length < 2) {
  console.error('usage: node compare.mjs raw/a.json raw/b.json [...]');
  process.exit(2);
}
const stands = files.map((f) => {
  const data = JSON.parse(fs.readFileSync(f, 'utf8'));
  const value = (data.runs.find((r) => r.value) || {}).value || {};
  return { name: data.stand, file: f, value, stability: data.stability, browser: data.browser, config: data.config };
});

const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const brief = (v, n = 80) => {
  if (v === undefined || v === null) return '—';
  if (typeof v === 'object') v = JSON.stringify(v);
  v = String(v);
  return v.length > n ? v.slice(0, n - 1) + '…' : v.replace(/\n/g, ' ');
};

const ROWS = [
  ['UA', 'nav.userAgent', 120],
  ['UA-CH brands', 'nav.userAgentData.brands', 100],
  ['UA-CH platform / version', (v) => `${brief(get(v, 'nav.userAgentData.platform'), 20)} / ${brief(get(v, 'nav.userAgentData.hev.platformVersion'), 20)}`, 60],
  ['UA-CH arch / bitness / wow64', (v) => `${brief(get(v, 'nav.userAgentData.hev.architecture'), 10)} / ${brief(get(v, 'nav.userAgentData.hev.bitness'), 5)} / ${brief(get(v, 'nav.userAgentData.hev.wow64'), 8)}`, 40],
  ['JS platform', 'nav.platform', 30],
  ['hardwareConcurrency / deviceMemory', (v) => `${brief(get(v, 'nav.hardwareConcurrency'), 10)} / ${brief(get(v, 'nav.deviceMemory'), 10)}`, 25],
  ['languages', (v) => brief(get(v, 'nav.languages'), 40), 45],
  ['screen', (v) => `${get(v, 'screen.width')}×${get(v, 'screen.height')} (avail ${get(v, 'screen.availWidth')}×${get(v, 'screen.availHeight')})`, 45],
  ['inner / outer / dpr', (v) => `${get(v, 'screen.innerWidth')}×${get(v, 'screen.innerHeight')} / ${get(v, 'screen.outerWidth')}×${get(v, 'screen.outerHeight')} / ${get(v, 'screen.devicePixelRatio')}`, 45],
  ['color-gamut / dynamic-range', (v) => `${brief(get(v, 'screen.colorGamut'), 20)} / ${brief(get(v, 'screen.dynamicRange'), 12)}`, 40],
  ['canvas text hash', 'canvas.text.hash', 20],
  ['canvas geometry hash', 'canvas.geometry.hash', 20],
  ['canvas emoji hash', 'canvas.emoji.hash', 20],
  ['canvas measureText Arial 14', 'canvas.sizes.arial14', 60],
  ['WebGL vendor', 'webgl1.unmaskedVendor', 70],
  ['WebGL renderer', 'webgl1.unmaskedRenderer', 110],
  ['WebGL version / GLSL', (v) => `${brief(get(v, 'webgl1.version'), 30)} / ${brief(get(v, 'webgl1.shadingLanguageVersion'), 30)}`, 70],
  ['WebGL MAX_TEXTURE_SIZE / MAX_VIEWPORT_DIMS', (v) => `${brief(get(v, 'webgl1.params.MAX_TEXTURE_SIZE'), 12)} / ${brief(get(v, 'webgl1.params.MAX_VIEWPORT_DIMS'), 20)}`, 40],
  ['WebGL extensions: count / hash', (v) => `${get(v, 'webgl1.extensionCount')} / ${get(v, 'webgl1.extensionsHash')}`, 30],
  ['WebGL2 MAX_3D_TEXTURE_SIZE / MAX_SAMPLES', (v) => `${brief(get(v, 'webgl2.params.MAX_3D_TEXTURE_SIZE'), 10)} / ${brief(get(v, 'webgl2.params.MAX_SAMPLES'), 10)}`, 30],
  ['WebGPU adapter info', 'nav.webgpu.info', 120],
  ['WebGPU features / limits.maxTexture2D', (v) => `${get(v, 'nav.webgpu.featuresCount')} / ${brief(get(v, 'nav.webgpu.limits.maxTextureDimension2D'), 12)}`, 30],
  ['audio offline hash / sampleRate', (v) => `${brief(get(v, 'audio.hash'), 20)} / ${get(v, 'audio.sampleRate')}`, 40],
  ['AudioContext maxChannelCount / baseLatency', (v) => `${brief(get(v, 'audioLive.maxChannelCount'), 8)} / ${brief(get(v, 'audioLive.baseLatency'), 10)}`, 30],
  ['fonts detected (count)', 'fonts.detectedCount', 10],
  ['fonts hash', 'fonts.measuredHash', 20],
  ['Intl timezone / locale', (v) => `${brief(get(v, 'intl.timeZone'), 30)} / ${brief(get(v, 'intl.locale'), 20)}`, 55],
  ['speechSynthesis voices (count)', 'nav.speechVoices.count', 10],
  ['mediaDevices (count / labeled)', (v) => `${get(v, 'nav.mediaDevices.count')} / ${get(v, 'nav.mediaDevices.labeled')}`, 20],
  ['permissions.geolocation', 'permissions.geolocation', 20],
  ['webdriver', 'nav.webdriver', 10],
  ['toDataURL native?', 'patch.native.toDataURL', 8],
  ['userAgent getter native?', 'patch.native.userAgentGetter', 8],
  ['platform getter native?', 'patch.native.platformGetter', 8],
  ['screen.width getter native?', 'patch.native.screenWidthGetter', 8],
  ['WebGL getParameter native?', 'patch.native.getParameter', 8],
  ['window.chrome keys', (v) => brief(get(v, 'patch.chromeKeys'), 40), 45],
];

const header = ['Параметр', ...stands.map((s) => s.name)];
const lines = [];
lines.push('| ' + header.join(' | ') + ' |');
lines.push('|' + header.map(() => '---').join('|') + '|');
for (const [label, pathOrFn, max] of ROWS) {
  const cells = stands.map((s) => {
    const raw = typeof pathOrFn === 'function' ? pathOrFn(s.value) : get(s.value, pathOrFn);
    return brief(raw, max || 60).replace(/\|/g, '\\|');
  });
  lines.push(`| **${label}** | ${cells.join(' | ')} |`);
}

const md = lines.join('\n');
const out = outArg ? path.resolve(outArg) : path.join(path.dirname(files[0]), 'summary.md');
const meta = stands.map((s) => `- **${s.name}**: ${s.browser.product}; ${s.config.spoof ? 'spoof=' + s.config.spoof : 'без подмены'}; ua=${s.config.ua || 'native'}; mobile=${s.config.mobile}; runs=${s.config.runs}`).join('\n');
fs.writeFileSync(out, `# Сводка стендов\n\n${meta}\n\n${md}\n`);
console.log(md);
console.log(`\nwritten ${out}`);
