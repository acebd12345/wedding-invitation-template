#!/usr/bin/env node
/**
 * Build static showcase + per-client routes (/w/<slug>/) into _site/
 * Zero external npm dependencies (requires Node.js 18+).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, '_site');
const strictFetch = process.env.STRICT_SHEET_FETCH === '1';

function escapeAttr(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractSheetId(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  const m = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (m) return m[1];
  return /^[a-zA-Z0-9-_]{20,}$/.test(val) ? val : '';
}

function normalizeImageUrl(rawUrl, fallbackUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return fallbackUrl;
  const driveFile = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFile) return `https://drive.google.com/thumbnail?id=${driveFile[1]}&sz=w1200`;
  const driveId = url.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*[?&]?id=([a-zA-Z0-9_-]+)/);
  if (driveId) return `https://drive.google.com/thumbnail?id=${driveId[1]}&sz=w1200`;
  return /^https:\/\//i.test(url) ? url : fallbackUrl;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;
  const input = String(text || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < input.length && input[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\r') {
      if (i + 1 < input.length && input[i + 1] === '\n') i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else if (ch === '\n') {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

async function fetchSheetTabCsv(sheetId, tabName) {
  const url =
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}` +
    `/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`${tabName}: HTTP ${resp.status}`);
  const text = await resp.text();
  if (/^\s*</i.test(text)) throw new Error(`${tabName}: Sheet is not publicly shared`);
  return parseCsv(text);
}

async function fetchClientSnapshot(sheetId) {
  const tabs = ['網站設定', '婚禮流程', '婚禮亮點', '場地設施', '桌次定義', '賓客名單'];
  const settled = await Promise.allSettled(tabs.map(t => fetchSheetTabCsv(sheetId, t)));
  const anyOk = settled.some(r => r.status === 'fulfilled');
  if (!anyOk) {
    const firstErr = settled[0].status === 'rejected' ? settled[0].reason?.message : 'Unknown error';
    throw new Error(firstErr);
  }

  const payload = { generatedAt: new Date().toISOString() };

  if (settled[0].status === 'fulfilled' && settled[0].value.length > 1) {
    const settings = {};
    for (const row of settled[0].value.slice(1)) {
      const k = String(row[0] || '').trim();
      if (k) settings[k] = row[1] !== undefined ? String(row[1]).trim() : '';
    }
    payload.settings = settings;
  }

  if (settled[1].status === 'fulfilled' && settled[1].value.length > 1) {
    const schedule = settled[1].value.slice(1)
      .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
      .map(r => ({
        zh: String(r[0] || '').trim(),
        en: String(r[1] || '').trim(),
        time: String(r[2] || '').trim(),
        icon: String(r[3] || '').trim()
      }));
    if (schedule.length > 0) payload.schedule = schedule;
  }

  if (settled[2].status === 'fulfilled' && settled[2].value.length > 1) {
    const highlights = settled[2].value.slice(1)
      .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
      .map(r => ({
        title: String(r[0] || '').trim(),
        desc: String(r[1] || '').trim(),
        facilityId: String(r[2] || '').trim(),
        btnText: String(r[3] || '').trim()
      }));
    if (highlights.length > 0) payload.highlights = highlights;
  }

  if (settled[3].status === 'fulfilled' && settled[3].value.length > 1) {
    const facilities = {};
    for (const r of settled[3].value.slice(1)) {
      const code = String(r[0] || '').trim();
      const title = String(r[1] || '').trim();
      if (code && title) facilities[code] = { title, desc: String(r[2] || '').trim() };
    }
    if (Object.keys(facilities).length > 0) payload.facilities = facilities;
  }

  if (settled[4].status === 'fulfilled' && settled[4].value.length > 1) {
    const tables = [];
    for (const r of settled[4].value.slice(1)) {
      const id = String(r[0] || '').trim();
      if (id) {
        tables.push({
          id,
          group: String(r[1] || '').trim(),
          area: String(r[2] || '').trim(),
          seats: Number(r[3]) || 10
        });
      }
    }
    if (tables.length > 0) payload.tables = tables;
  }

  if (settled[5].status === 'fulfilled' && settled[5].value.length > 1) {
    const guests = [];
    for (const r of settled[5].value.slice(1)) {
      const name = String(r[0] || '').trim();
      const table = String(r[1] || '').trim();
      if (name && table) {
        guests.push({
          name,
          table,
          group: String(r[2] || '').trim(),
          note: String(r[3] || '').trim()
        });
      }
    }
    payload.guests = guests;
  }

  return payload;
}

function buildPausedHtml({ coupleName, studioBrand, reason }) {
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeAttr(coupleName || 'Wedding Invitation')} · ${escapeAttr(reason)}</title>
  <link rel="stylesheet" href="../../fonts/wedding-hand.css" />
  <link rel="stylesheet" href="../../styles.css" />
</head>
<body class="wedding-cream" style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;color:#730F0F;">
  <main style="max-width:440px;width:100%;background:#FCF8F1;border:1px solid rgba(115,15,15,0.25);padding:36px 24px;text-align:center;box-shadow:0 12px 32px rgba(58,11,11,0.12);">
    <img src="../../assets/web/flower-crimson-daisy.webp" alt="" style="width:52px;height:52px;margin:0 auto 14px;" />
    <h1 class="font-serif-tc" style="margin:0;font-size:24px;font-weight:400;">${escapeAttr(coupleName || '婚禮頁面')}</h1>
    <p style="margin:12px 0 0;font-size:14px;line-height:1.75;color:rgba(115,15,15,0.85);">
      此婚禮專屬頁面目前${escapeAttr(reason)}，如有疑問請洽詢新人或婚禮規劃團隊。
    </p>
    <p style="margin:22px 0 0;font-size:11px;letter-spacing:0.18em;opacity:0.6;text-transform:uppercase;">
      ${escapeAttr(studioBrand || '')}
    </p>
  </main>
</body>
</html>
`;
}

function buildClientHtml({ templateHtml, client, baseUrl, resolvedMeta, configObj }) {
  let html = templateHtml;

  // Rewrite relative paths for /w/<slug>/
  html = html.replace(/href="\.\/fonts\/wedding-hand\.css"/g, 'href="../../fonts/wedding-hand.css"');
  html = html.replace(/href="\.\/styles\.css"/g, 'href="../../styles.css"');
  html = html.replace(/src="\.\/assets\/web\//g, 'src="../../assets/web/');
  html = html.replace(/src="\.\/app\.js"/g, 'src="../../app.js"');

  const configInline = `<script>window.WEDDING_CONFIG = ${JSON.stringify(configObj).replace(/</g, '\\u003c')};</script>`;
  html = html.replace('<script src="./config.js"></script>', configInline);

  const pageUrl = `${baseUrl}/w/${client.slug}/`;
  const titleAttr = escapeAttr(resolvedMeta.ogTitle);
  const descAttr = escapeAttr(resolvedMeta.ogDescription);
  const imgAttr = escapeAttr(resolvedMeta.ogImage);

  html = html.replace(/<title>.*?<\/title>/s, `<title>${titleAttr}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${descAttr}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${titleAttr}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${descAttr}" />`);
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${imgAttr}" />\n  <meta property="og:url" content="${escapeAttr(pageUrl)}" />`
  );

  return html;
}

async function main() {
  const registry = JSON.parse(fs.readFileSync(path.join(rootDir, 'clients.json'), 'utf8'));
  const baseUrl = String(registry.baseUrl || 'https://acebd12345.github.io/wedding-invitation-template').replace(/\/+$/, '');
  const defaultOgImage = `${baseUrl}/assets/web/hero-family-portrait.jpg`;
  const templateHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Copy root showcase files
  for (const file of ['index.html', 'styles.css', 'app.js', 'config.js']) {
    fs.copyFileSync(path.join(rootDir, file), path.join(outDir, file));
  }
  for (const dir of ['assets/web', 'fonts', 'LICENSES']) {
    fs.cpSync(path.join(rootDir, dir), path.join(outDir, dir), { recursive: true });
  }

  const today = new Date().toISOString().slice(0, 10);
  const summary = [];

  for (const client of registry.clients || []) {
    const slug = String(client.slug || '').trim();
    if (!slug) continue;

    const clientDir = path.join(outDir, 'w', slug);
    fs.mkdirSync(clientDir, { recursive: true });

    const isExpired = Boolean(client.expiresAt && client.expiresAt < today);
    const isPaused = client.status !== 'active' || isExpired;

    if (isPaused) {
      const reason = isExpired ? '已屆期關閉' : '暫停開放';
      fs.writeFileSync(
        path.join(clientDir, 'index.html'),
        buildPausedHtml({ coupleName: client.coupleName, studioBrand: registry.studioBrand, reason }),
        'utf8'
      );
      summary.push({ slug, mode: client.mode || 'snapshot', status: isExpired ? 'expired' : 'paused', guests: 0, url: `${baseUrl}/w/${slug}/` });
      continue;
    }

    const mode = client.mode === 'live' ? 'live' : 'snapshot';
    const sheetId = extractSheetId(client.sheetId);
    let snapshotData = { clientSlug: slug, generatedAt: new Date().toISOString() };
    let sheetSettings = {};
    let guestsCount = '(demo)';

    if (sheetId) {
      try {
        const fetched = await fetchClientSnapshot(sheetId);
        sheetSettings = fetched.settings || {};
        if (mode === 'snapshot') {
          snapshotData = Object.assign({ clientSlug: slug }, fetched);
          guestsCount = Array.isArray(fetched.guests) ? fetched.guests.length : 0;
        } else {
          guestsCount = 'live';
        }
      } catch (err) {
        const msg = `[${slug}] 無法讀取 Google Sheet (${sheetId}): ${err.message}`;
        if (strictFetch) throw new Error(msg);
        console.warn('WARN:', msg, '-> 退回預設示範資料');
      }
    }

    if (mode === 'snapshot') {
      fs.writeFileSync(path.join(clientDir, 'data.json'), JSON.stringify(snapshotData, null, 2), 'utf8');
    }

    const derivedDesc = [sheetSettings.wedding_date, sheetSettings.venue_name, sheetSettings.venue_hall]
      .filter(Boolean)
      .join(' · ');

    const resolvedMeta = {
      ogTitle: client.ogTitle || sheetSettings.site_title || `${client.coupleName || 'Wedding'} Invitation`,
      ogDescription: client.ogDescription || derivedDesc || '線上喜帖與互動座位查詢',
      ogImage: normalizeImageUrl(client.ogImage || sheetSettings.photo_hero, defaultOgImage)
    };

    const configObj = {
      ASSET_BASE: '../../assets/web/',
      CLIENT_SLUG: slug,
      SHEET_ID: mode === 'live' ? sheetId : '',
      DATA_URL: mode === 'snapshot' ? './data.json' : ''
    };

    const clientHtml = buildClientHtml({
      templateHtml,
      client,
      baseUrl,
      resolvedMeta,
      configObj
    });

    fs.writeFileSync(path.join(clientDir, 'index.html'), clientHtml, 'utf8');
    summary.push({ slug, mode, status: 'active', guests: guestsCount, url: `${baseUrl}/w/${slug}/` });
  }

  console.log('\nBuild completed into _site/:');
  console.table(summary);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
