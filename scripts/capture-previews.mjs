#!/usr/bin/env node
/**
 * Captures authentic 9:16 mobile hero screenshots (396x704 @2x -> 792x1408 JPEG)
 * for all 29 live wedding routes in _site/w/<slug>/ into assets/web/previews/<slug>.jpg.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const rootDir = process.cwd();
const siteDir = path.join(rootDir, '_site');
const outDir = path.join(rootDir, 'assets/web/previews');
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const HTTP_PORT = 8791;
const CDP_PORT = 9239;

const SLUGS = [
  'mg-aurora', 'mg-lineart', 'mg-bauhaus', 'mg-collage',
  'mg-celboil', 'mg-liquid', 'mg-pixel', 'mg-paperclip',
  'cinematic', 'minimal', 'nature', 'romantic', 'vintage',
  'card06', 'card07a', 'card07b', 'card09',
  'card11a', 'card11b', 'card11c', 'card11d', 'card11e',
  'card13', 'card14', 'card14-dark', 'card15', 'card16', 'card17',
  'josh-mina'
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    const prefix = '/wedding-invitation-template';
    const rel = urlPath.startsWith(prefix) ? urlPath.slice(prefix.length) : urlPath;
    let target = path.join(siteDir, rel.replace(/^\/+/, ''));
    if (!target.startsWith(siteDir)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, 'index.html');
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      res.writeHead(404);
      return res.end('Not found: ' + rel);
    }
    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
  });
  return new Promise((resolve) => server.listen(HTTP_PORT, '127.0.0.1', () => resolve(server)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForCdpTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const resp = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const targets = await resp.json();
      const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* retrying */ }
    await sleep(150);
  }
  throw new Error('Timed out waiting for headless Chrome CDP');
}

function connectCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    ws.addEventListener('open', () => {
      const send = (method, params = {}) => new Promise((res, rej) => {
        const id = ++seq;
        pending.set(id, { res, rej });
        ws.send(JSON.stringify({ id, method, params }));
      });
      resolve({ ws, send });
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });
    ws.addEventListener('error', reject);
  });
}

async function evalJs(cdp, expression) {
  const r = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true
  });
  return r && r.result ? r.result.value : undefined;
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const server = await startStaticServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-shot-'));
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=396,704',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'about:blank'
  ], { stdio: 'ignore' });

  try {
    const wsUrl = await waitForCdpTarget();
    const cdp = await connectCdp(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 396,
      height: 704,
      deviceScaleFactor: 2,
      mobile: true
    });

    for (const slug of SLUGS) {
      const targetUrl = `http://127.0.0.1:${HTTP_PORT}/wedding-invitation-template/w/${slug}/?preview_shot=1`;
      await cdp.send('Page.navigate', { url: targetUrl });

      // Wait until page complete, fonts ready, and all visible images loaded
      for (let t = 0; t < 40; t++) {
        await sleep(150);
        const ready = await evalJs(cdp, `(async () => {
          if (document.readyState !== 'complete') return false;
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          const imgs = Array.from(document.querySelectorAll('img')).filter(img => {
            const st = getComputedStyle(img);
            return st.display !== 'none' && img.getAttribute('src');
          });
          return imgs.every(img => img.complete && img.naturalWidth > 0);
        })()`);
        if (ready) break;
      }

      // Settle animations instantly and hide chrome pills so card/hero fills cleanly
      await evalJs(cdp, `(() => {
        const s = document.createElement('style');
        s.textContent = '*,*::before,*::after{animation-delay:0s!important;animation-duration:0.001s!important;transition-duration:0.001s!important;}';
        document.head.appendChild(s);
        document.body.classList.add('is-preview-shot');
        document.querySelectorAll('.ccms-demo-bar,#ecms-bottom-bar,#demo-switcher-pill,.scroll-hint,#app-navbar').forEach(el => {
          el.style.display = 'none';
        });
        window.scrollTo(0, 0);
        window.dispatchEvent(new Event('resize'));
      })()`);
      await sleep(350);

      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 84,
        fromSurface: true
      });
      const outPath = path.join(outDir, `${slug}.jpg`);
      fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
      console.log(`Captured ${slug}.jpg (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    }
    cdp.ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
