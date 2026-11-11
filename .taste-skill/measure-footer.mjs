// Measure the footer over http with an exact viewport (CDP), moments mounted.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = 'C:/Users/11/portifolio';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.resolve(path.join(ROOT, p));
    if (!f.startsWith(path.resolve(ROOT))) { res.writeHead(403).end(); return; }
    const body = fs.readFileSync(f);
    res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end('nope'); }
});
const port = await new Promise((res, rej) => {
  let p = 5400;
  const next = () => { if (p > 5499) return rej(new Error('no port')); server.once('error', () => { p++; next(); }); server.listen(p, '127.0.0.1', () => res(p)); };
  next();
});

const udir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-measure-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', '--disable-extensions', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${udir}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore', windowsHide: true });

let devtools = null;
for (let i = 0; i < 100 && !devtools; i++) {
  const f = path.join(udir, 'DevToolsActivePort');
  if (fs.existsSync(f)) { const t = fs.readFileSync(f, 'utf8').split('\n')[0].trim(); if (t) devtools = Number(t); }
  else await new Promise(r => setTimeout(r, 100));
}
if (!devtools) { console.error('no devtools port'); process.exit(1); }

const targets = await (await fetch(`http://127.0.0.1:${devtools}/json/list`)).json();
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } };
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });

const MEASURE = `(() => {
  const f = document.querySelector('footer.footer');
  const q = s => f.querySelector(s);
  const R = e => { const b = e.getBoundingClientRect(); return { t: Math.round(b.top + scrollY), h: Math.round(b.height), w: Math.round(b.width) }; };
  const CS = e => getComputedStyle(e);
  const h2 = q('h2'), wrap = q('.wrap');
  const lh = parseFloat(CS(h2).lineHeight);
  const need = R(q('.closing__cta')).h + parseFloat(CS(wrap).rowGap) + R(q('.closing__links')).h;
  return {
    vw: innerWidth, vh: innerHeight,
    footerH: R(f).h, padT: CS(f).paddingTop, padB: CS(f).paddingBottom, bar: CS(f).paddingBottom,
    wrapH: R(wrap).h, rows: CS(wrap).gridTemplateRows, gap: CS(wrap).rowGap,
    ctaH: R(q('.closing__cta')).h,
    h2: { h: R(h2).h, w: R(h2).w, fs: CS(h2).fontSize, lines: Math.round(R(h2).h / lh), maxW: CS(h2).maxWidth },
    leadH: R(q('.closing__cta p')).h,
    btnH: R(q('.btn--xl')).h,
    linksH: R(q('.closing__links')).h,
    colsH: R(q('.closing__links .grid')).h,
    legalH: R(q('.footer__legal')).h,
    need: Math.round(need), have: R(wrap).h
  };
})()`;

async function run(w, h) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  await send('Page.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
  const t0 = Date.now();
  for (;;) {
    const { result } = await send('Runtime.evaluate', { expression: `document.readyState==='complete' && document.documentElement.dataset.momentsReady !== undefined && document.fonts.status === 'loaded'`, returnByValue: true });
    if (result.value) break;
    if (Date.now() - t0 > 30000) { console.error('timeout waiting for page'); break; }
    await new Promise(r => setTimeout(r, 200));
  }
  await new Promise(r => setTimeout(r, 700));
  const { result } = await send('Runtime.evaluate', { expression: MEASURE, returnByValue: true });
  console.log(`=== ${w}x${h} ===`);
  console.log(JSON.stringify(result.value, null, 1));
}

try {
  await run(1440, 900);
  await run(390, 844);
} finally {
  try { ws.close(); } catch {}
  chrome.kill();
  server.close();
}
