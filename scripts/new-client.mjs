#!/usr/bin/env node
/**
 * Add or update a client entry in clients.json.
 * Usage:
 *   node scripts/new-client.mjs <slug> "<coupleName>" "<sheetIdOrUrl>" [template] [snapshot|live]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const clientsPath = path.join(rootDir, 'clients.json');

const VALID_TEMPLATES = new Set([
  'scrapbook',
  'mg-aurora', 'mg-lineart', 'mg-bauhaus', 'mg-collage',
  'mg-celboil', 'mg-liquid', 'mg-pixel', 'mg-paperclip',
  'cinematic', 'minimal', 'nature', 'romantic', 'vintage',
  'card06', 'card07a', 'card07b', 'card09',
  'card11a', 'card11b', 'card11c', 'card11d', 'card11e',
  'card13', 'card14', 'card14-dark', 'card15', 'card16', 'card17'
]);
const [, , rawSlug, coupleName, rawSheet = '', arg4 = 'scrapbook', arg5 = 'snapshot'] = process.argv;

if (!rawSlug || !coupleName) {
  console.error('用法：node scripts/new-client.mjs <slug> "<新人名稱>" "<試算表ID或網址>" [版型] [snapshot|live]');
  console.error('可用版型（共 29 款）：');
  console.error('  動態風：mg-aurora | mg-lineart | mg-bauhaus | mg-collage | mg-celboil | mg-liquid | mg-pixel | mg-paperclip');
  console.error('  拼貼風：scrapbook（預設）');
  console.error('  編輯誌：cinematic | minimal | nature | romantic | vintage');
  console.error('  互動卡：card06 | card07a | card07b | card09 | card11a | card11b | card11c | card11d | card11e | card13 | card14 | card14-dark | card15 | card16 | card17');
  console.error('範例：node scripts/new-client.mjs kevin-alice "Kevin & Alice" "https://docs.google.com/spreadsheets/d/1AbCd.../edit" card11b snapshot');
  process.exit(1);
}

const slug = rawSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');
if (!slug) {
  console.error('錯誤：無效的 slug。請使用英數字與連字號，例如 kevin-alice');
  process.exit(1);
}

function extractSheetId(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  const m = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return m ? m[1] : val;
}

// Allow skipping template arg cleanly: new-client.mjs slug "Name" "sheet" live
let template = VALID_TEMPLATES.has(arg4) ? arg4 : 'scrapbook';
let mode = (arg4 === 'live' || arg5 === 'live') ? 'live' : 'snapshot';

const sheetId = extractSheetId(rawSheet);
const registry = JSON.parse(fs.readFileSync(clientsPath, 'utf8'));
const existingIdx = registry.clients.findIndex(c => c.slug === slug);

const entry = {
  slug,
  coupleName: coupleName.trim(),
  template,
  sheetId,
  mode,
  status: 'active',
  expiresAt: '',
  ogTitle: `${coupleName.trim()} Wedding Invitation`,
  ogDescription: '誠摯邀請您共襄盛舉｜線上婚禮喜帖與座位查詢',
  ogImage: ''
};

if (existingIdx >= 0) {
  registry.clients[existingIdx] = Object.assign({}, registry.clients[existingIdx], entry);
  console.log(`已更新客戶：${slug}（版型：${template} / 模式：${mode}）`);
} else {
  registry.clients.push(entry);
  console.log(`已新增客戶：${slug}（版型：${template} / 模式：${mode}）`);
}

fs.writeFileSync(clientsPath, JSON.stringify(registry, null, 2) + '\n', 'utf8');
const baseUrl = String(registry.baseUrl || '').replace(/\/+$/, '');
console.log(`\n專屬網址：${baseUrl}/w/${slug}/`);
console.log('下一步：執行 `git add clients.json && git commit -m "Add client ' + slug + '" && git push` 即可自動部署上線！');
