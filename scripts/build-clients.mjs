#!/usr/bin/env node
/**
 * Build static showcase + multi-template client routes (/w/<slug>/) into _site/
 * Supports:
 *   - scrapbook (vintage handmade paper collage + 29-table seating chart)
 *   - cinematic / minimal / nature / romantic / vintage (full-bleed editorial + countdown + gallery + RSVP + 29-table seating)
 * Appends ?v=<buildHash> to CSS/JS assets so GitHub Pages bypasses stale 10-minute caches immediately.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, '_site');
const strictFetch = process.env.STRICT_SHEET_FETCH === '1';

const EDITORIAL_THEMES = new Set(['cinematic', 'minimal', 'nature', 'romantic', 'vintage']);
const MOTION_THEMES = new Set([
  'mg-aurora', 'mg-lineart', 'mg-bauhaus', 'mg-collage',
  'mg-celboil', 'mg-liquid', 'mg-pixel', 'mg-paperclip'
]);
const CARD_TEMPLATES = new Set([
  'card06', 'card07a', 'card07b', 'card09',
  'card11a', 'card11b', 'card11c', 'card11d', 'card11e',
  'card13', 'card14', 'card14-dark', 'card15', 'card16', 'card17'
]);

function computeBuildHash(files) {
  const hash = crypto.createHash('sha256');
  for (const rel of files) {
    const abs = path.join(rootDir, rel);
    if (fs.existsSync(abs)) {
      hash.update(fs.readFileSync(abs));
    }
  }
  return hash.digest('hex').slice(0, 8);
}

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
        if (i + 1 < input.length && input[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else cur += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur); cur = '';
    } else if (ch === '\r') {
      if (i + 1 < input.length && input[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
    } else if (ch === '\n') {
      row.push(cur); rows.push(row); row = []; cur = '';
    } else cur += ch;
  }
  if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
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
  if (!settled.some(r => r.status === 'fulfilled')) {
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

function buildPausedHtml({ coupleName, studioBrand, reason, buildHash }) {
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeAttr(coupleName || 'Wedding Invitation')} · ${escapeAttr(reason)}</title>
  <link rel="stylesheet" href="../../fonts/wedding-hand.css" />
  <link rel="stylesheet" href="../../styles.css?v=${buildHash}" />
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

function applyMetaTags(html, { pageUrl, resolvedMeta }) {
  const titleAttr = escapeAttr(resolvedMeta.ogTitle);
  const descAttr = escapeAttr(resolvedMeta.ogDescription);
  const imgAttr = escapeAttr(resolvedMeta.ogImage);

  let out = html;
  out = out.replace(/<title>.*?<\/title>/s, `<title>${titleAttr}</title>`);
  out = out.replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${descAttr}" />`);
  out = out.replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${titleAttr}" />`);
  out = out.replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${descAttr}" />`);
  out = out.replace(
    /<meta property="og:image" content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${imgAttr}" />\n  <meta property="og:url" content="${escapeAttr(pageUrl)}" />`
  );
  return out;
}

const HONGGUO_SUPPORT_CAST = [
  { name: '封硯', table: '1', group: '男方世交', note: '' },
  { name: '桑鹿', table: '1', group: '男方世交', note: '素食' },
  { name: '段休冥', table: '2', group: '男方至親', note: '' },
  { name: '鹿鳴于', table: '2', group: '男方至親', note: '' },
  { name: '宋知節', table: '3', group: '女方親友', note: '兒童座椅 x1' },
  { name: '時穗', table: '3', group: '女方親友', note: '' },
  { name: '傅景深', table: '5', group: '商界摯友', note: '' },
  { name: '溫知意', table: '5', group: '商界摯友', note: '素食' },
  { name: '顧景琛', table: '6', group: '女方閨蜜團', note: '' },
  { name: '沈清辭', table: '6', group: '女方閨蜜團', note: '' },
  { name: '陸霆驍', table: '7', group: '豪門長輩', note: '' },
  { name: '姜晚', table: '7', group: '豪門長輩', note: '素食' },
  { name: '裴時瑾', table: '9', group: '設計學院同窗', note: '' },
  { name: '阮星晚', table: '9', group: '設計學院同窗', note: '' },
  { name: '霍沉舟', table: '12', group: '男方好友', note: '' },
  { name: '喬安', table: '14', group: '女方同窗', note: '' },
  { name: '謝遲', table: '18', group: '集團特助桌', note: '' },
  { name: '姜枝', table: '29', group: '親子同樂桌', note: '兒童餐 x1' }
];

const HONGGUO_BACKUP_NAMES = ['許南音', '傅時宴', '溫舒意', '沈修瑾', '蘇晚', '蕭珩', '顧嬌'];

function buildDemoGuests(groom, bride) {
  const g = String(groom || '周晟安').trim();
  const b = String(bride || '白清枚').trim();
  const used = new Set([g, b]);
  let backupIdx = 0;
  const pickUnique = (name) => {
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
    while (backupIdx < HONGGUO_BACKUP_NAMES.length && used.has(HONGGUO_BACKUP_NAMES[backupIdx])) {
      backupIdx++;
    }
    const alt = HONGGUO_BACKUP_NAMES[backupIdx++] || `${name}（友）`;
    used.add(alt);
    return alt;
  };
  const out = [
    { name: '周老爺子', table: '主桌', group: '主婚人與新人', note: '' },
    { name: '容遇', table: '主桌', group: '主婚人與新人', note: '太奶奶' },
    { name: '白老夫人', table: '主桌', group: '主婚人與新人', note: '' },
    { name: '白景山', table: '主桌', group: '主婚人與新人', note: '' },
    { name: g, table: '主桌', group: '主婚人與新人', note: '新郎' },
    { name: b, table: '主桌', group: '主婚人與新人', note: '新娘' }
  ];
  for (const row of HONGGUO_SUPPORT_CAST) {
    out.push({
      name: pickUnique(row.name),
      table: row.table,
      group: row.group,
      note: row.note
    });
  }
  return out;
}

function buildDemoWishes(groom, bride) {
  return [
    { name: '封硯 ＆ 桑鹿', text: `祝${groom}與${bride}新婚快樂，10/16 晴空廳不見不散！`, time: '2027-10-01' },
    { name: '段休冥 ＆ 鹿鳴于', text: '從江城一路走到紅毯，當天一定準時到場舉杯祝賀！', time: '2027-10-03' },
    { name: '容遇太奶奶', text: '祝兩位琴瑟和鳴、歲歲安穩喜樂。', time: '2027-10-05' }
  ];
}

function applyStaticDemoNames(html, client, mode) {
  if (!client || !client.demoSettings || !Array.isArray(client.demoCouple) || client.demoCouple.length < 2) {
    return html;
  }
  const [groom, bride] = client.demoCouple;
  const coupleZh = client.demoSettings.couple_title_zh || client.coupleName || `${groom} ＆ ${bride}`;
  const coupleEn = client.demoSettings.couple_title_en || client.coupleEn || coupleZh;
  let out = html;
  if (mode === 'editorial') {
    out = out
      .replace(/林予安\s*＆\s*蘇語晴/g, escapeAttr(coupleZh))
      .replace(/Julian\s*&amp;\s*Claire/gi, escapeAttr(coupleEn))
      .replace(/Julian\s*&\s*Claire/gi, escapeAttr(coupleEn));
  } else if (mode === 'card') {
    out = out
      .replace(/JULIAN/g, escapeAttr(groom))
      .replace(/CLAIRE/g, escapeAttr(bride))
      .replace(/Julian\s*<span class="amp">&amp;<\/span>\s*Claire/gi, `${escapeAttr(groom)} <span class="amp">&amp;</span> ${escapeAttr(bride)}`)
      .replace(/Julian\s*&amp;\s*Claire/g, escapeAttr(coupleZh))
      .replace(/Julian\s*&\s*Claire/g, escapeAttr(coupleZh));
  } else if (mode === 'scrapbook') {
    out = out
      .replace(/Julian\+%26\+Claire/g, `${encodeURIComponent(groom)}+%26+${encodeURIComponent(bride)}`)
      .replace(/Julian and Claire/g, escapeAttr(coupleZh))
      .replace(/Julian\s*&amp;\s*Claire/g, escapeAttr(coupleZh))
      .replace(/Julian\s*&\s*Claire/g, escapeAttr(coupleZh));
  }
  return out;
}

function buildScrapbookHtml({ templateHtml, client, baseUrl, resolvedMeta, configObj, buildHash }) {
  let html = templateHtml;
  html = html.replace(/href="\.\/fonts\/wedding-hand\.css"/g, 'href="../../fonts/wedding-hand.css"');
  html = html.replace(/href="\.\/styles\.css"/g, `href="../../styles.css?v=${buildHash}"`);
  html = html.replace(/src="\.\/assets\/web\//g, 'src="../../assets/web/');
  html = html.replace(/src="\.\/app\.js"/g, `src="../../app.js?v=${buildHash}"`);

  const configInline = `<script>window.WEDDING_CONFIG = ${JSON.stringify(configObj).replace(/</g, '\\u003c')};</script>`;
  html = html.replace('<script src="./config.js"></script>', configInline);
  html = applyStaticDemoNames(html, client, 'scrapbook');

  return applyMetaTags(html, { pageUrl: `${baseUrl}/w/${client.slug}/`, resolvedMeta });
}

function buildEditorialHtml({ editorialHtml, client, baseUrl, resolvedMeta, configObj, buildHash }) {
  let html = editorialHtml;
  html = html.replace(
    'href="../../templates/editorial/editorial-cms.css"',
    `href="../../templates/editorial/editorial-cms.css?v=${buildHash}"`
  );
  html = html.replace(
    'src="../../templates/editorial/editorial-cms.js"',
    `src="../../templates/editorial/editorial-cms.js?v=${buildHash}"`
  );
  html = html.replace(
    'href="../../templates/motion/motion-interactions.css"',
    `href="../../templates/motion/motion-interactions.css?v=${buildHash}"`
  );
  html = html.replace(
    'src="../../templates/motion/motion-interactions.js"',
    `src="../../templates/motion/motion-interactions.js?v=${buildHash}"`
  );

  const configInline = `<script>window.WEDDING_CONFIG = ${JSON.stringify(configObj).replace(/</g, '\\u003c')};</script>`;
  html = html.replace('<script>window.WEDDING_CONFIG = {};</script>', configInline);
  html = applyStaticDemoNames(html, client, 'editorial');

  return applyMetaTags(html, { pageUrl: `${baseUrl}/w/${client.slug}/`, resolvedMeta });
}

function buildCardHtml({ cardHtml, client, baseUrl, resolvedMeta, configObj, buildHash }) {
  let html = cardHtml;
  html = html.replace(
    'href="../../templates/cards/card-cms.css"',
    `href="../../templates/cards/card-cms.css?v=${buildHash}"`
  );
  html = html.replace(
    'src="../../templates/cards/card-cms.js"',
    `src="../../templates/cards/card-cms.js?v=${buildHash}"`
  );

  const configInline = `<script>window.WEDDING_CONFIG = ${JSON.stringify(configObj).replace(/</g, '\\u003c')};</script>`;
  html = html.replace('<script>window.WEDDING_CONFIG = {};</script>', configInline);
  html = applyStaticDemoNames(html, client, 'card');

  return applyMetaTags(html, { pageUrl: `${baseUrl}/w/${client.slug}/`, resolvedMeta });
}

async function main() {
  const buildHash = computeBuildHash([
    'clients.json',
    'styles.css',
    'app.js',
    'catalog.html',
    'studio.html',
    'studio/studio.css',
    'studio/studio.js',
    'templates/editorial/editorial-cms.css',
    'templates/editorial/editorial-cms.js',
    'templates/editorial/cinematic.html',
    'templates/editorial/minimal.html',
    'templates/editorial/nature.html',
    'templates/editorial/romantic.html',
    'templates/editorial/vintage.html',
    'templates/motion/mg-aurora.html',
    'templates/motion/mg-lineart.html',
    'templates/motion/mg-bauhaus.html',
    'templates/motion/mg-collage.html',
    'templates/motion/mg-celboil.html',
    'templates/motion/mg-liquid.html',
    'templates/motion/mg-pixel.html',
    'templates/motion/mg-paperclip.html',
    'templates/motion/motion-interactions.css',
    'templates/motion/motion-interactions.js',
    'templates/cards/card-cms.css',
    'templates/cards/card-cms.js'
  ]);

  const registry = JSON.parse(fs.readFileSync(path.join(rootDir, 'clients.json'), 'utf8'));
  const baseUrl = String(registry.baseUrl || 'https://acebd12345.github.io/wedding-invitation-template').replace(/\/+$/, '');
  const defaultOgImage = `${baseUrl}/assets/web/hero-family-portrait.jpg`;

  const scrapbookTemplateHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const catalogHtml = fs.readFileSync(path.join(rootDir, 'catalog.html'), 'utf8');
  const studioHtml = fs.readFileSync(path.join(rootDir, 'studio.html'), 'utf8');

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Serve visual lookbook catalog at BOTH / (root storefront) and /catalog/
  const bustedCatalogHtml = catalogHtml.replace(
    /(assets\/web\/previews\/[a-z0-9-]+\.jpg)/g,
    `$1?v=${buildHash}`
  );
  const rootLookbookHtml = bustedCatalogHtml
    .replace(/\.\.\/w\//g, './w/')
    .replace(/\.\.\/studio\//g, './studio/')
    .replace(/\.\.\/assets\//g, './assets/');
  fs.writeFileSync(path.join(outDir, 'index.html'), rootLookbookHtml, 'utf8');

  fs.mkdirSync(path.join(outDir, 'catalog'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'catalog/index.html'), bustedCatalogHtml, 'utf8');

  // Build /studio/ interactive workspace
  const studioOutDir = path.join(outDir, 'studio');
  fs.mkdirSync(studioOutDir, { recursive: true });
  const bustedStudioHtml = studioHtml
    .replace(/\.\/studio\/studio\.css/g, `./studio.css?v=${buildHash}`)
    .replace(/\.\/studio\/studio\.js/g, `./studio.js?v=${buildHash}`);
  fs.writeFileSync(path.join(studioOutDir, 'index.html'), bustedStudioHtml, 'utf8');
  fs.copyFileSync(path.join(rootDir, 'studio/studio.css'), path.join(studioOutDir, 'studio.css'));
  fs.copyFileSync(path.join(rootDir, 'studio/studio.js'), path.join(studioOutDir, 'studio.js'));

  for (const file of ['styles.css', 'app.js', 'config.js']) {
    fs.copyFileSync(path.join(rootDir, file), path.join(outDir, file));
  }
  for (const dir of ['assets/web', 'fonts', 'LICENSES']) {
    fs.cpSync(path.join(rootDir, dir), path.join(outDir, dir), { recursive: true });
  }
  // Copy shared editorial CMS module (each template compiles from its dedicated HTML into /w/<slug>/)
  fs.mkdirSync(path.join(outDir, 'templates/editorial'), { recursive: true });
  fs.copyFileSync(path.join(rootDir, 'templates/editorial/editorial-cms.css'), path.join(outDir, 'templates/editorial/editorial-cms.css'));
  fs.copyFileSync(path.join(rootDir, 'templates/editorial/editorial-cms.js'), path.join(outDir, 'templates/editorial/editorial-cms.js'));

  // Copy shared motion interaction assets
  fs.mkdirSync(path.join(outDir, 'templates/motion'), { recursive: true });
  fs.copyFileSync(path.join(rootDir, 'templates/motion/motion-interactions.css'), path.join(outDir, 'templates/motion/motion-interactions.css'));
  fs.copyFileSync(path.join(rootDir, 'templates/motion/motion-interactions.js'), path.join(outDir, 'templates/motion/motion-interactions.js'));

  // Copy interactive card CMS assets (skip raw template HTML copies in _site/templates/cards/)
  fs.mkdirSync(path.join(outDir, 'templates/cards'), { recursive: true });
  fs.copyFileSync(path.join(rootDir, 'templates/cards/card-cms.css'), path.join(outDir, 'templates/cards/card-cms.css'));
  fs.copyFileSync(path.join(rootDir, 'templates/cards/card-cms.js'), path.join(outDir, 'templates/cards/card-cms.js'));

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
        buildPausedHtml({ coupleName: client.coupleName, studioBrand: registry.studioBrand, reason, buildHash }),
        'utf8'
      );
      summary.push({ slug, template: client.template || 'scrapbook', mode: client.mode || 'snapshot', status: isExpired ? 'expired' : 'paused', guests: 0, url: `${baseUrl}/w/${slug}/` });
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
    } else if (client.demoSettings && mode === 'snapshot') {
      const [demoGroom, demoBride] = Array.isArray(client.demoCouple) && client.demoCouple.length >= 2
        ? client.demoCouple
        : ['周晟安', '白清枚'];
      snapshotData.settings = Object.assign({}, client.demoSettings);
      snapshotData.guests = buildDemoGuests(demoGroom, demoBride);
      snapshotData.wishes = buildDemoWishes(demoGroom, demoBride);
    }

    const chosenTemplate = String(client.template || sheetSettings.template || 'scrapbook').trim().toLowerCase();
    const isEditorial = EDITORIAL_THEMES.has(chosenTemplate);
    const isMotion = MOTION_THEMES.has(chosenTemplate);
    const isCard = CARD_TEMPLATES.has(chosenTemplate);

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
      THEME_BASE: '../../templates/editorial/themes/',
      THEME: (isEditorial || isMotion || isCard) ? chosenTemplate : 'scrapbook',
      TEMPLATE_ID: chosenTemplate,
      SHOW_DEMO_SWITCHER: Boolean(client.showDemoSwitcher),
      CACHE_BUST: buildHash,
      CLIENT_SLUG: slug,
      SHEET_ID: mode === 'live' ? sheetId : '',
      DATA_URL: mode === 'snapshot' ? './data.json' : ''
    };

    let clientHtml;
    if (isEditorial || isMotion) {
      const tplDir = isMotion ? 'motion' : 'editorial';
      const editorialHtml = fs.readFileSync(path.join(rootDir, `templates/${tplDir}/${chosenTemplate}.html`), 'utf8');
      clientHtml = buildEditorialHtml({
        editorialHtml,
        client,
        baseUrl,
        resolvedMeta,
        configObj,
        buildHash
      });
    } else if (isCard) {
      const cardHtml = fs.readFileSync(path.join(rootDir, `templates/cards/${chosenTemplate}.html`), 'utf8');
      clientHtml = buildCardHtml({
        cardHtml,
        client,
        baseUrl,
        resolvedMeta,
        configObj,
        buildHash
      });
    } else {
      clientHtml = buildScrapbookHtml({
        templateHtml: scrapbookTemplateHtml,
        client,
        baseUrl,
        resolvedMeta,
        configObj,
        buildHash
      });
    }

    fs.writeFileSync(path.join(clientDir, 'index.html'), clientHtml, 'utf8');
    summary.push({ slug, template: chosenTemplate, mode, status: 'active', guests: guestsCount, url: `${baseUrl}/w/${slug}/` });
  }

  console.log(`\nBuild completed into _site/ (cache-bust v=${buildHash}):`);
  console.table(summary);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
