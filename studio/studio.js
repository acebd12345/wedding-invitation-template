/**
 * Atelier Muse Studio — Unified Wedding Invitation Editor + Guest/29-Table Manager + Live Day-Of Commander
 * Works 100% statically with zero backend cost; pushes instant live updates to any of the 29 templates via postMessage.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'wedding_studio_v1';

  const TEMPLATES = [
    { slug: 'mg-aurora', name: '彌散極光玻璃', cat: 'motion', coupleZh: '周晟安 ＆ 白清枚', coupleEn: 'Cheng-An & Qing-Mei' },
    { slug: 'mg-lineart', name: '一筆畫細線誌', cat: 'motion', coupleZh: '封硯 ＆ 桑鹿', coupleEn: 'Feng Yan & Sang Lu' },
    { slug: 'mg-bauhaus', name: '包浩斯幾何海報', cat: 'motion', coupleZh: '段休冥 ＆ 鹿鳴于', coupleEn: 'Xiu-Ming & Ming-Yu' },
    { slug: 'mg-collage', name: '雜誌剪貼拼貼', cat: 'motion', coupleZh: '宋知節 ＆ 時穗', coupleEn: 'Zhi-Jie & Shi Sui' },
    { slug: 'mg-celboil', name: '逐格手繪插畫', cat: 'motion', coupleZh: '謝遲 ＆ 姜枝', coupleEn: 'Xie Chi & Jiang Zhi' },
    { slug: 'mg-liquid', name: '液態波浪流光', cat: 'motion', coupleZh: '蕭珩 ＆ 顧嬌', coupleEn: 'Xiao Heng & Gu Jiao' },
    { slug: 'mg-pixel', name: '8-bit 像素冒險', cat: 'motion', coupleZh: '傅景深 ＆ 溫知意', coupleEn: 'Jing-Shen & Zhi-Yi' },
    { slug: 'mg-paperclip', name: '貼紙圖鑑指南', cat: 'motion', coupleZh: '顧景琛 ＆ 沈清辭', coupleEn: 'Jing-Chen & Qing-Ci' },
    { slug: 'cinematic', name: '日光寬銀幕', cat: 'editorial', coupleZh: '陸霆驍 ＆ 姜晚', coupleEn: 'Ting-Xiao & Jiang Wan' },
    { slug: 'minimal', name: '極簡相框', cat: 'editorial', coupleZh: '裴時瑾 ＆ 阮星晚', coupleEn: 'Shi-Jin & Xing-Wan' },
    { slug: 'nature', name: '霧面花園', cat: 'editorial', coupleZh: '霍沉舟 ＆ 喬安', coupleEn: 'Chen-Zhou & Qiao An' },
    { slug: 'romantic', name: '柔焦絲緞', cat: 'editorial', coupleZh: '傅時宴 ＆ 溫舒意', coupleEn: 'Shi-Yan & Shu-Yi' },
    { slug: 'vintage', name: '古典香檳金', cat: 'editorial', coupleZh: '沈修瑾 ＆ 蘇晚', coupleEn: 'Xiu-Jin & Su Wan' },
    { slug: 'card06', name: '六角蜂巢剪影', cat: 'cards', coupleZh: '傅霆修 ＆ 姜笙', coupleEn: 'Ting-Xiu & Jiang Sheng' },
    { slug: 'card07a', name: '水彩暈染漸層', cat: 'cards', coupleZh: '顧銘修 ＆ 溫南絮', coupleEn: 'Ming-Xiu & Nan-Xu' },
    { slug: 'card07b', name: '俐落對半留白', cat: 'cards', coupleZh: '陸衍舟 ＆ 蘇清歌', coupleEn: 'Yan-Zhou & Qing-Ge' },
    { slug: 'card09', name: '三連拍直條圖庫', cat: 'cards', coupleZh: '裴遠深 ＆ 喬念', coupleEn: 'Yuan-Shen & Qiao Nian' },
    { slug: 'card11a', name: '滑動相簿卡片', cat: 'cards', coupleZh: '霍少廷 ＆ 沈知夏', coupleEn: 'Shao-Ting & Zhi-Xia' },
    { slug: 'card11b', name: '黑膠側翼旋轉', cat: 'cards', coupleZh: '謝宴清 ＆ 許南音', coupleEn: 'Yan-Qing & Nan-Yin' },
    { slug: 'card11c', name: '穹頂半圓黑膠', cat: 'cards', coupleZh: '厲霆爵 ＆ 溫清歡', coupleEn: 'Ting-Jue & Qing-Huan' },
    { slug: 'card11d', name: '穹頂摩天輪相框', cat: 'cards', coupleZh: '顧淮安 ＆ 姜月初', coupleEn: 'Huai-An & Yue-Chu' },
    { slug: 'card11e', name: '側半環摩天輪', cat: 'cards', coupleZh: '陸清安 ＆ 阮清桐', coupleEn: 'Qing-An & Qing-Tong' },
    { slug: 'card13', name: '抽換拍立得卡片', cat: 'cards', coupleZh: '傅司宴 ＆ 喬安然', coupleEn: 'Si-Yan & An-Ran' },
    { slug: 'card14', name: '米白捲軸底片', cat: 'cards', coupleZh: '沈晏清 ＆ 蘇洛伊', coupleEn: 'Yan-Qing & Luo-Yi' },
    { slug: 'card14-dark', name: '深黑銀鹽暗房底片', cat: 'cards', coupleZh: '霍西洲 ＆ 姜穗寧', coupleEn: 'Xi-Zhou & Sui-Ning' },
    { slug: 'card15', name: '角框留白幻燈', cat: 'cards', coupleZh: '裴司衍 ＆ 宋晚星', coupleEn: 'Si-Yan & Wan-Xing' },
    { slug: 'card16', name: '雙欄捲軸寫真', cat: 'cards', coupleZh: '顧亦寒 ＆ 許知意', coupleEn: 'Yi-Han & Zhi-Yi' },
    { slug: 'card17', name: '對角斜切寫真', cat: 'cards', coupleZh: '傅硯辭 ＆ 沈初念', coupleEn: 'Yan-Ci & Chu-Nian' },
    { slug: 'scrapbook', name: '勃艮第手工紙拼貼', cat: 'scrapbook', route: 'josh-mina', coupleZh: '陸竟池 ＆ 宋知念', coupleEn: 'Jing-Chi & Zhi-Nian' }
  ];

  const VALID_TABLE_IDS = [
    '主桌', '1', '2', '3', '5', '6', '7', '8', '9', '10',
    '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
    '21', '22', '23', '24', '25', '26', '28', '29', '30'
  ];

  const RUNNER_PRESETS = [
    { id: 'prep1', title: '第一套妝髮與補妝', role: '新秘', min: 30, flow: 'banquet' },
    { id: 'rehearse', title: '紅毯彩排與音響測試', role: '主持', min: 25, flow: 'banquet' },
    { id: 'cocktail', title: '前廳迎賓酒會開放', role: '場控', min: 30, flow: 'banquet', inv: '迎賓茶敘', en: 'Welcome Drinks' },
    { id: 'seating', title: '賓客入場就座', role: '場控', min: 30, flow: 'banquet', inv: '親友入席', en: 'Guest Seating' },
    { id: 'mock1', title: '第一套類婚紗拍攝', role: '攝影', min: 15, flow: 'banquet' },
    { id: 'enter1', title: '第一次進場與舉杯致詞', role: '主持', min: 25, flow: 'banquet', inv: '午宴開席', en: 'Luncheon Service' },
    { id: 'dress2', title: '第二套禮服換裝', role: '新秘', min: 30, flow: 'banquet' },
    { id: 'enter2', title: '第二次進場與賓客互動', role: '主持', min: 20, flow: 'banquet' },
    { id: 'toast', title: '主婚人與新人逐桌敬酒', role: '總召', min: 25, flow: 'banquet' },
    { id: 'dress3', title: '第三套禮服換裝與類婚紗', role: '新秘', min: 30, flow: 'banquet' },
    { id: 'sendoff', title: '送客合影與發放喜餅', role: '攝影', min: 35, flow: 'banquet', inv: '送客合影', en: 'Farewell Photos' },
    { id: 'ceremony', title: '戶外草地證婚交換誓詞', role: '主持', min: 35, flow: 'ceremony' }
  ];

  const DEFAULT_PHOTO_THUMBS = [
    '../assets/web/editorial-studio.jpg',
    '../assets/web/gallery-2.jpg',
    '../assets/web/gallery-1.jpg',
    '../assets/web/gallery-3.jpg',
    '../assets/web/gallery-4.jpg'
  ];

  const PHOTO_LABELS = ['封面主圖（Slot 1）', '相簿照片 2', '相簿照片 3', '相簿照片 4', '相簿照片 5'];

  function createDefaultState() {
    return {
      template: 'mg-aurora',
      catFilter: 'all',
      settings: {
        couple_title_zh: '周晟安 ＆ 白清枚',
        couple_title_en: 'Cheng-An & Qing-Mei',
        date: '2027-10-16',
        time: '12:00',
        venue_name: '沐光花園酒店',
        venue_hall: '三樓 晴空廳',
        venue_address: '台北市信義區松仁路 888 號（示範場地）',
        traffic_mrt_desc: '捷運象山站 1 號出口步行約 6 分鐘；館內地下室備有貴賓平面車位，離場前請至三樓接待桌消磁折抵（示範資訊）。',
        dress_code_zh: '米白、香檳、淺卡其或深灰正裝',
        story_zh: '認識第七年，我們決定在明年秋天請大家吃頓午飯。沒有準備繁瑣的儀式，主要是想把平時照顧我們的長輩、還有好久沒見的朋友聚在一起，好好聊聊天、喝杯酒。十月十六日中午，我們在沐光花園酒店三樓等大家。',
        rsvp_formspree_id: '',
        show_highlights_section: true,
        show_seating_section: true,
        show_floorplan_map: true,
        show_rsvp_section: true,
        show_wishes_section: true
      },
      photos: ['', '', '', '', ''],
      invSchedule: [
        { time: '11:30', zh: '迎賓茶敘', en: 'Welcome Drinks' },
        { time: '12:00', zh: '親友入席', en: 'Guest Seating' },
        { time: '12:30', zh: '午宴開席', en: 'Luncheon Service' },
        { time: '14:30', zh: '送客合影', en: 'Farewell Photos' }
      ],
      guests: [
        { name: '周老爺子', table: '主桌', group: '主婚人與新人', note: '' },
        { name: '容遇', table: '主桌', group: '主婚人與新人', note: '太奶奶' },
        { name: '白老夫人', table: '主桌', group: '主婚人與新人', note: '' },
        { name: '白景山', table: '主桌', group: '主婚人與新人', note: '' },
        { name: '周晟安', table: '主桌', group: '主婚人與新人', note: '新郎' },
        { name: '白清枚', table: '主桌', group: '主婚人與新人', note: '新娘' },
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
      ],
      wishes: [
        { name: '封硯 ＆ 桑鹿', text: '祝晟安跟清枚新婚快樂，10/16 晴空廳不見不散！', time: '2027-10-01' },
        { name: '段休冥 ＆ 鹿鳴于', text: '從江城一路走到紅毯，當天一定準時到場舉杯祝賀！', time: '2027-10-03' },
        { name: '容遇太奶奶', text: '祝兩位琴瑟和鳴、歲歲安穩喜樂。', time: '2027-10-05' }
      ],
      runner: {
        session: 'lunch',
        flows: { ceremony: false, banquet: true },
        tableCount: 29,
        offsetMin: 0,
        steps: [
          { id: 's1', presetId: 'rehearse', title: '紅毯彩排與音響測試', role: '主持', min: 25, done: false },
          { id: 's2', presetId: 'cocktail', title: '前廳迎賓酒會開放', role: '場控', min: 30, done: false },
          { id: 's3', presetId: 'mock1', title: '第一套類婚紗拍攝', role: '攝影', min: 15, done: false },
          { id: 's4', presetId: 'enter1', title: '第一次進場與舉杯致詞', role: '主持', min: 30, done: false },
          { id: 's5', presetId: 'dress2', title: '第二套禮服換裝', role: '新秘', min: 30, done: false },
          { id: 's6', presetId: 'enter2', title: '第二次進場與賓客互動', role: '主持', min: 20, done: false },
          { id: 's7', presetId: 'toast', title: '主婚人與新人逐桌敬酒', role: '總召', min: 25, done: false },
          { id: 's8', presetId: 'sendoff', title: '送客合影與發放喜餅', role: '攝影', min: 35, done: false }
        ]
      }
    };
  }

  let state = loadState();
  let memoryPhotos = ['', '', '', '', ''];
  let guestSearchQuery = '';
  let lastSavedQuotaWarn = false;

  function loadState() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            template: TEMPLATES.some(t => t.slug === parsed.template) ? parsed.template : def.template,
            catFilter: parsed.catFilter || 'all',
            settings: Object.assign({}, def.settings, parsed.settings || {}),
            photos: Array.isArray(parsed.photos) && parsed.photos.length === 5 ? parsed.photos : def.photos,
            invSchedule: Array.isArray(parsed.invSchedule) && parsed.invSchedule.length > 0 ? parsed.invSchedule : def.invSchedule,
            guests: Array.isArray(parsed.guests) ? parsed.guests : def.guests,
            wishes: Array.isArray(parsed.wishes) ? parsed.wishes : def.wishes,
            runner: Object.assign({}, def.runner, parsed.runner || {})
          };
        }
      }
    } catch (err) { /* ignore */ }
    return def;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Fallback: strip inline base64 photos from persisted copy if localStorage quota exceeded
      try {
        const light = Object.assign({}, state, {
          photos: state.photos.map(p => (/^data:/i.test(p) ? '' : p))
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(light));
        if (!lastSavedQuotaWarn) {
          lastSavedQuotaWarn = true;
          showToast('照片檔案較大，目前於本次頁面即時預覽（未寫入瀏覽器長期快取）。');
        }
      } catch (e2) { /* ignore */ }
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('stToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('st-hidden');
    clearTimeout(window.__stToastTimer);
    window.__stToastTimer = setTimeout(() => el.classList.add('st-hidden'), 4200);
  }

  function formatDisplayDate(dateStr) {
    const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return '2027 年 10 月 16 日（六）';
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const dows = ['日', '一', '二', '三', '四', '五', '六'];
    return `${m[1]} 年 ${Number(m[2])} 月 ${Number(m[3])} 日（${dows[dt.getDay()]}）`;
  }

  function formatMinutes(totalMin) {
    const wrapped = ((totalMin % 1440) + 1440) % 1440;
    const hh = String(Math.floor(wrapped / 60)).padStart(2, '0');
    const mm = String(wrapped % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function getEffectivePhoto(idx) {
    return state.photos[idx] || memoryPhotos[idx] || '';
  }

  function getTemplateMeta(slug) {
    return TEMPLATES.find(t => t.slug === slug) || TEMPLATES[0];
  }

  function getRouteSlug(slug) {
    const meta = getTemplateMeta(slug);
    return meta.route || meta.slug;
  }

  // ==================== BUILD LIVE PAYLOAD FOR IFRAME ====================
  function buildPayload() {
    const s = state.settings;
    const dateStr = s.date || '2027-10-16';
    const timeStr = s.time || '12:00';
    const heroPhoto = getEffectivePhoto(0);
    const galleryPhotos = [1, 2, 3, 4].map(i => getEffectivePhoto(i)).filter(Boolean);

    return {
      _fromStudio: true,
      settings: {
        site_title: `${s.couple_title_zh || '周晟安 ＆ 白清枚'}婚禮邀請｜${s.couple_title_en || 'Cheng-An & Qing-Mei'}`,
        couple_title: s.couple_title_en || 'Cheng-An & Qing-Mei',
        couple_title_zh: s.couple_title_zh || '周晟安 ＆ 白清枚',
        couple_title_en: s.couple_title_en || 'Cheng-An & Qing-Mei',
        wedding_date: formatDisplayDate(dateStr),
        wedding_datetime: `${dateStr}T${timeStr}:00+08:00`,
        venue_name: s.venue_name || '',
        venue_hall: s.venue_hall || '',
        venue_address: s.venue_address || '',
        traffic_mrt_desc: s.traffic_mrt_desc || '',
        dress_code_zh: s.dress_code_zh || '',
        story_zh: s.story_zh || '',
        rsvp_formspree_id: s.rsvp_formspree_id || '',
        photo_hero: heroPhoto,
        gallery_photos: galleryPhotos.join(','),
        show_highlights_section: s.show_highlights_section ? 'TRUE' : 'FALSE',
        show_seating_section: s.show_seating_section ? 'TRUE' : 'FALSE',
        show_floorplan_map: s.show_floorplan_map ? 'TRUE' : 'FALSE',
        show_rsvp_section: s.show_rsvp_section ? 'TRUE' : 'FALSE',
        show_wishes_section: s.show_wishes_section ? 'TRUE' : 'FALSE',
        closing_meta: `${formatDisplayDate(dateStr).replace(/（.）/, '')} · ${s.venue_name || ''}`
      },
      schedule: state.invSchedule.map(item => ({
        time: item.time || '',
        zh: item.zh || '',
        en: item.en || ''
      })),
      guests: state.guests.map(g => ({
        name: g.name,
        table: g.table,
        group: g.group || '',
        note: g.note || ''
      })),
      wishes: state.wishes.slice()
    };
  }

  function pushToPreviewFrame() {
    const frame = document.getElementById('stPreviewFrame');
    if (!frame || !frame.contentWindow) return;
    try {
      frame.contentWindow.postMessage({
        type: 'WEDDING_STUDIO_PREVIEW',
        payload: buildPayload()
      }, '*');
    } catch (err) { /* ignore */ }
  }

  function switchTemplate(slug, reloadFrame) {
    const meta = getTemplateMeta(slug);
    state.template = meta.slug;
    saveState();
    renderTemplateGrid();
    updateClientSnippet();

    const routeUrl = `../w/${getRouteSlug(meta.slug)}/`;
    const titleEl = document.getElementById('stPreviewTitle');
    const liveLink = document.getElementById('stOpenLiveLink');
    const frame = document.getElementById('stPreviewFrame');
    if (titleEl) titleEl.textContent = `即時預覽 · ${meta.name}`;
    if (liveLink) liveLink.href = routeUrl;
    if (frame && (reloadFrame || frame.getAttribute('src') !== routeUrl)) {
      frame.setAttribute('src', routeUrl);
    }
  }

  // ==================== RENDERING: TAB 1 (EDITOR) ====================
  function renderTemplateGrid() {
    const grid = document.getElementById('stTemplateGrid');
    if (!grid) return;
    const filtered = state.catFilter === 'all'
      ? TEMPLATES
      : TEMPLATES.filter(t => t.cat === state.catFilter);

    grid.innerHTML = filtered.map(t => {
      const thumbSlug = getRouteSlug(t.slug);
      const selected = t.slug === state.template ? ' is-selected' : '';
      return (
        `<button type="button" class="st-tpl-item${selected}" data-pick-tpl="${escapeHtml(t.slug)}">` +
          `<span class="st-tpl-thumb"><img src="../assets/web/previews/${escapeHtml(thumbSlug)}.jpg" alt="${escapeHtml(t.name)}" loading="lazy" /></span>` +
          `<span class="st-tpl-name">${escapeHtml(t.name)}</span>` +
        `</button>`
      );
    }).join('');
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('讀取圖片失敗'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('不支援的圖片格式'));
        img.onload = () => {
          const maxW = 960;
          const scale = img.width > maxW ? (maxW / img.width) : 1;
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderPhotoSlots() {
    const host = document.getElementById('stPhotoSlots');
    if (!host) return;
    host.innerHTML = PHOTO_LABELS.map((label, idx) => {
      const activeSrc = getEffectivePhoto(idx) || DEFAULT_PHOTO_THUMBS[idx];
      const urlVal = /^https:\/\//i.test(getEffectivePhoto(idx)) ? getEffectivePhoto(idx) : '';
      return (
        `<div class="st-photo-slot" data-photo-drop="${idx}">` +
          `<span class="st-slot-label">${escapeHtml(label)}</span>` +
          `<div class="st-slot-preview"><img src="${escapeHtml(activeSrc)}" alt="${escapeHtml(label)}" /></div>` +
          `<div class="st-slot-actions">` +
            `<label class="st-btn st-btn-sm st-file-btn">` +
              `<span>上傳 / 拖曳</span>` +
              `<input type="file" accept="image/*" data-photo-file="${idx}" />` +
            `</label>` +
            `<button type="button" class="st-btn st-btn-sm st-btn-ghost" data-photo-clear="${idx}">還原</button>` +
          `</div>` +
          `<input type="url" class="st-slot-url" data-photo-url="${idx}" value="${escapeHtml(urlVal)}" placeholder="或貼上 https:// 圖片網址" />` +
        `</div>`
      );
    }).join('');
  }

  function renderInvSchedule() {
    const host = document.getElementById('stInvScheduleList');
    if (!host) return;
    host.innerHTML = state.invSchedule.map((item, idx) =>
      `<div class="st-inv-sched-row">` +
        `<input type="text" data-inv-sched="${idx}" data-field="time" value="${escapeHtml(item.time)}" placeholder="11:30" />` +
        `<input type="text" data-inv-sched="${idx}" data-field="zh" value="${escapeHtml(item.zh)}" placeholder="迎賓茶敘" />` +
        `<input type="text" data-inv-sched="${idx}" data-field="en" value="${escapeHtml(item.en)}" placeholder="Welcome Drinks" />` +
      `</div>`
    ).join('');
  }

  function hydrateEditorInputs() {
    const s = state.settings;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };

    setVal('stCoupleZh', s.couple_title_zh);
    setVal('stCoupleEn', s.couple_title_en);
    setVal('stDateInput', s.date);
    setVal('stTimeInput', s.time);
    setVal('stVenueName', s.venue_name);
    setVal('stVenueHall', s.venue_hall);
    setVal('stVenueAddress', s.venue_address);
    setVal('stTransport', s.traffic_mrt_desc);
    setVal('stDressCode', s.dress_code_zh);
    setVal('stFormspreeId', s.rsvp_formspree_id);
    setVal('stStoryZh', s.story_zh);

    setChk('togHighlights', s.show_highlights_section);
    setChk('togSeating', s.show_seating_section);
    setChk('togFloorplan', s.show_floorplan_map);
    setChk('togRsvp', s.show_rsvp_section);
    setChk('togWishes', s.show_wishes_section);

    renderPhotoSlots();
    renderInvSchedule();
  }

  // ==================== RENDERING: TAB 2 (GUESTS & WISHES) ====================
  function renderGuestSelectOptions() {
    const sel = document.getElementById('stNewGuestTable');
    if (!sel) return;
    sel.innerHTML = VALID_TABLE_IDS.map(id =>
      `<option value="${escapeHtml(id)}">${id === '主桌' ? '主桌' : id + ' 號桌'}</option>`
    ).join('');
  }

  function renderGuestsAndKpis() {
    const q = guestSearchQuery.trim().toLowerCase();
    const usedSet = new Set();
    let specialCount = 0;
    state.guests.forEach(g => {
      if (g.table) usedSet.add(String(g.table));
      if (g.note && /素|兒|嬰|過敏|輪椅/.test(g.note)) specialCount += 1;
    });

    const totalEl = document.getElementById('kpiTotalGuests');
    const tablesEl = document.getElementById('kpiTablesUsed');
    const specEl = document.getElementById('kpiSpecialNotes');
    const wishEl = document.getElementById('kpiWishesCount');
    if (totalEl) totalEl.textContent = String(state.guests.length);
    if (tablesEl) tablesEl.textContent = `${usedSet.size} / 29 桌`;
    if (specEl) specEl.textContent = String(specialCount);
    if (wishEl) wishEl.textContent = String(state.wishes.length);

    const tbody = document.getElementById('stGuestTableBody');
    if (tbody) {
      const rows = state.guests
        .map((g, idx) => ({ g, idx }))
        .filter(({ g }) => {
          if (!q) return true;
          return `${g.name} ${g.table} ${g.group} ${g.note}`.toLowerCase().includes(q);
        });

      tbody.innerHTML = rows.map(({ g, idx }) =>
        `<tr>` +
          `<td><strong>${escapeHtml(g.name)}</strong></td>` +
          `<td><span class="st-table-badge">${g.table === '主桌' ? '主桌' : escapeHtml(g.table) + ' 桌'}</span></td>` +
          `<td>${escapeHtml(g.group || '親友桌')}</td>` +
          `<td>${escapeHtml(g.note || '—')}</td>` +
          `<td><button type="button" class="st-del-btn" data-del-guest="${idx}">刪除</button></td>` +
        `</tr>`
      ).join('');
    }

    const wishList = document.getElementById('stWishesList');
    if (wishList) {
      wishList.innerHTML = state.wishes.map((w, idx) =>
        `<div class="st-studio-wish-item">` +
          `<div><strong>${escapeHtml(w.name)}</strong> <span style="font-size:12px;color:#6c6359;">(${escapeHtml(w.time || '')})</span><div style="font-size:13.5px;margin-top:2px;">${escapeHtml(w.text)}</div></div>` +
          `<button type="button" class="st-del-btn" data-del-wish="${idx}">移除</button>` +
        `</div>`
      ).join('');
    }
  }

  // ==================== RENDERING: TAB 3 (WEDDING RUNNER & TIMELINE) ====================
  function computeTimelineRows() {
    const r = state.runner;
    const baseStart = (r.session === 'dinner' ? 17 * 60 : 11 * 60) + (Number(r.offsetMin) || 0);
    let cursor = baseStart;
    return r.steps.map(step => {
      const dur = Math.max(5, Number(step.min) || 15);
      const startMin = cursor;
      const endMin = cursor + dur;
      cursor = endMin;
      return Object.assign({}, step, {
        dur,
        startStr: formatMinutes(startMin),
        endStr: formatMinutes(endMin)
      });
    });
  }

  function renderRunner() {
    const r = state.runner;
    document.querySelectorAll('[data-session]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-session') === r.session);
    });
    document.querySelectorAll('[data-flow]').forEach(chk => {
      const key = chk.getAttribute('data-flow');
      chk.checked = Boolean(r.flows && r.flows[key]);
    });
    const tblEl = document.getElementById('stRunnerTableCount');
    if (tblEl) tblEl.textContent = `${r.tableCount} 桌`;

    const rows = computeTimelineRows();
    const totalMin = rows.reduce((sum, x) => sum + x.dur, 0);
    const doneCount = rows.filter(x => x.done).length;

    const sumEl = document.getElementById('stRunnerDurationSummary');
    const progEl = document.getElementById('stRunnerProgress');
    const offEl = document.getElementById('stRunnerOffsetBadge');
    if (sumEl) sumEl.textContent = `總時長 ${totalMin} 分鐘（${rows.length ? rows[0].startStr + ' – ' + rows[rows.length - 1].endStr : '00:00'}）`;
    if (progEl) progEl.textContent = `已完成 ${doneCount} / ${rows.length} 項`;
    if (offEl) {
      const sign = r.offsetMin > 0 ? '+' : '';
      offEl.textContent = `時間偏移 ${sign}${r.offsetMin} 分`;
    }

    // Smart Wedding Warnings
    const warns = [];
    if (totalMin > 240) warns.push('目前宴客＋儀式總時長超過 240 分鐘，建議精簡部分活動避免賓客久候。');
    if (!rows.some(x => /類婚紗|拍攝/.test(x.title))) warns.push('目前未安排「類婚紗拍攝」，建議至少預留 15 分鐘給攝影師紀錄。');
    const sendOff = rows.find(x => /送客/.test(x.title));
    if (r.tableCount >= 25 && sendOff && sendOff.dur < 30) {
      warns.push(`預估 ${r.tableCount} 桌賓客較多，建議送客合影至少預留 30–35 分鐘。`);
    }
    const warnBox = document.getElementById('stRunnerWarnings');
    if (warnBox) {
      warnBox.innerHTML = warns.map(w => `<div class="st-warn-item">${escapeHtml(w)}</div>`).join('');
    }

    // Preset chips
    const presetHost = document.getElementById('stPresetChips');
    if (presetHost) {
      const activeIds = new Set(r.steps.map(x => x.presetId).filter(Boolean));
      presetHost.innerHTML = RUNNER_PRESETS.map(p => {
        const cls = activeIds.has(p.id) ? 'st-preset-chip is-added' : 'st-preset-chip';
        return `<button type="button" class="${cls}" data-add-preset="${escapeHtml(p.id)}">+ ${escapeHtml(p.title)} (${p.min}m)</button>`;
      }).join('');
    }

    // Timeline list
    const listEl = document.getElementById('stTimelineList');
    if (listEl) {
      const roles = ['總召', '主持', '攝影', '新秘', '場控'];
      listEl.innerHTML = rows.map((row, idx) =>
        `<div class="st-step-row${row.done ? ' is-done' : ''}">` +
          `<div style="display:flex;align-items:center;gap:8px;">` +
            `<input type="checkbox" data-step-done="${idx}" ${row.done ? 'checked' : ''} aria-label="標記完成" />` +
            `<span class="st-step-time">${escapeHtml(row.startStr)}–${escapeHtml(row.endStr)}</span>` +
          `</div>` +
          `<div class="st-step-fields">` +
            `<input type="text" data-step-title="${idx}" value="${escapeHtml(row.title)}" />` +
            `<select data-step-role="${idx}" aria-label="負責人員">` +
              roles.map(rl => `<option value="${rl}"${rl === row.role ? ' selected' : ''}>${rl}</option>`).join('') +
            `</select>` +
            `<input type="number" min="5" max="180" step="5" data-step-min="${idx}" value="${row.dur}" style="width:74px;" aria-label="分鐘數" />` +
            `<span class="st-step-btns">` +
              `<button type="button" class="st-btn st-btn-sm" data-step-move="-1" data-step-idx="${idx}" aria-label="上移">↑</button>` +
              `<button type="button" class="st-btn st-btn-sm" data-step-move="1" data-step-idx="${idx}" aria-label="下移">↓</button>` +
              `<button type="button" class="st-del-btn" data-step-del="${idx}" aria-label="刪除">×</button>` +
            `</span>` +
          `</div>` +
        `</div>`
      ).join('');
    }
  }

  function syncRunnerToInvitation() {
    const rows = computeTimelineRows();
    const pick = (regex, fbTime, fbZh, fbEn) => {
      const found = rows.find(x => regex.test(x.title));
      return {
        time: found ? found.startStr : fbTime,
        zh: fbZh,
        en: fbEn
      };
    };
    state.invSchedule = [
      pick(/迎賓|酒會/, state.runner.session === 'dinner' ? '17:30' : '11:30', '迎賓茶敘', 'Welcome Drinks'),
      pick(/入席|就座|證婚/, state.runner.session === 'dinner' ? '18:00' : '12:00', '親友入席', 'Guest Seating'),
      pick(/第一次進場|開席/, state.runner.session === 'dinner' ? '18:30' : '12:30', state.runner.session === 'dinner' ? '晚宴開席' : '午宴開席', state.runner.session === 'dinner' ? 'Dinner Service' : 'Luncheon Service'),
      pick(/送客/, state.runner.session === 'dinner' ? '20:30' : '14:30', '送客合影', 'Farewell Photos')
    ];
    saveState();
    renderInvSchedule();
    pushToPreviewFrame();
    showToast('已同步 4 大賓客入席與送客時段到喜帖預覽！');
  }

  // ==================== EXPORT / CLIENT DEPLOY HELPERS ====================
  function downloadCsv(filename, rows) {
    const esc = val => `"${String(val == null ? '' : val).replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + rows.map(r => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleCsvDownload(kind) {
    const s = state.settings;
    if (kind === 'settings') {
      const photoGalleryUrls = [1, 2, 3, 4].map(i => getEffectivePhoto(i)).filter(u => /^https:\/\//i.test(u)).join(',');
      const heroUrl = /^https:\/\//i.test(getEffectivePhoto(0)) ? getEffectivePhoto(0) : '';
      downloadCsv('網站設定.csv', [
        ['key', 'value'],
        ['site_title', `${s.couple_title_zh}婚禮邀請｜${s.couple_title_en}`],
        ['couple_title', s.couple_title_en],
        ['couple_title_zh', s.couple_title_zh],
        ['couple_title_en', s.couple_title_en],
        ['wedding_date', formatDisplayDate(s.date)],
        ['wedding_datetime', `${s.date}T${s.time || '12:00'}:00+08:00`],
        ['venue_name', s.venue_name],
        ['venue_hall', s.venue_hall],
        ['venue_address', s.venue_address],
        ['traffic_mrt_desc', s.traffic_mrt_desc],
        ['dress_code_zh', s.dress_code_zh],
        ['story_zh', s.story_zh],
        ['photo_hero', heroUrl],
        ['gallery_photos', photoGalleryUrls],
        ['rsvp_formspree_id', s.rsvp_formspree_id],
        ['show_highlights_section', s.show_highlights_section ? 'TRUE' : 'FALSE'],
        ['show_seating_section', s.show_seating_section ? 'TRUE' : 'FALSE'],
        ['show_floorplan_map', s.show_floorplan_map ? 'TRUE' : 'FALSE'],
        ['show_rsvp_section', s.show_rsvp_section ? 'TRUE' : 'FALSE'],
        ['show_wishes_section', s.show_wishes_section ? 'TRUE' : 'FALSE']
      ]);
      return;
    }
    if (kind === 'schedule') {
      downloadCsv('婚禮流程.csv', [
        ['中文名稱', '英文名稱', '時間', '備註'],
        ...state.invSchedule.map(x => [x.zh, x.en, x.time, ''])
      ]);
      return;
    }
    if (kind === 'guests') {
      downloadCsv('賓客名單.csv', [
        ['姓名', '桌號', '群組', '備註'],
        ...state.guests.map(g => [g.name, g.table, g.group, g.note])
      ]);
      return;
    }
    if (kind === 'runner') {
      const rows = computeTimelineRows();
      downloadCsv('當日工作流程.csv', [
        ['時間', '分鐘', '流程項目', '負責人員', '完成狀態'],
        ...rows.map(r => [`${r.startStr}-${r.endStr}`, r.dur, r.title, r.role, r.done ? '完成' : '待進行'])
      ]);
    }
  }

  function updateClientSnippet() {
    const slugEl = document.getElementById('stClientSlug');
    const urlEl = document.getElementById('stClientSheetUrl');
    const outEl = document.getElementById('stClientSnippet');
    if (!outEl) return;
    const rawSlug = slugEl ? slugEl.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') : 'kevin-alice';
    const slug = rawSlug || 'kevin-alice';
    const sheetUrl = (urlEl ? urlEl.value.trim() : '') || 'https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit';
    const coupleName = state.settings.couple_title_zh || state.settings.couple_title_en || '周晟安 ＆ 白清枚';
    const cli = `node scripts/new-client.mjs ${slug} "${coupleName}" "${sheetUrl}" ${state.template} snapshot`;
    const jsonPreview = JSON.stringify({
      slug,
      coupleName,
      template: state.template,
      sheetId: sheetUrl,
      mode: 'snapshot',
      status: 'active'
    }, null, 2);
    outEl.textContent = `# 1. 終端機一行新增客戶路由（建置後即產出 /w/${slug}/）：\n${cli}\n\n# 2. 對應 clients.json 設定預覽：\n${jsonPreview}`;
  }

  function printRunsheet() {
    const printEl = document.getElementById('print-runsheet');
    if (!printEl) return;
    const rows = computeTimelineRows();
    const s = state.settings;
    printEl.innerHTML =
      `<h1>${escapeHtml(s.couple_title_zh)} 婚禮當日指揮流程表</h1>` +
      `<p>${escapeHtml(formatDisplayDate(s.date))} · ${escapeHtml(s.venue_name)} ${escapeHtml(s.venue_hall)} · 預估 ${state.runner.tableCount} 桌</p>` +
      `<table>` +
        `<thead><tr><th>時段</th><th>分鐘</th><th>流程項目</th><th>主責人員</th><th>狀態</th></tr></thead>` +
        `<tbody>` +
          rows.map(r =>
            `<tr>` +
              `<td>${escapeHtml(r.startStr)}–${escapeHtml(r.endStr)}</td>` +
              `<td>${r.dur}m</td>` +
              `<td>${escapeHtml(r.title)}</td>` +
              `<td>${escapeHtml(r.role)}</td>` +
              `<td>${r.done ? '已完成' : '□'}</td>` +
            `</tr>`
          ).join('') +
        `</tbody>` +
      `</table>`;
    window.print();
  }

  // ==================== EVENTS & WIRING ====================
  function wireTabs() {
    document.querySelectorAll('.st-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        document.querySelectorAll('.st-tab').forEach(t => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('.st-panel').forEach(p => {
          p.classList.toggle('st-hidden', p.getAttribute('data-panel') !== target);
        });
      });
    });
  }

  function wireEditorEvents() {
    document.getElementById('stCatPills')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.catFilter = btn.getAttribute('data-cat');
      document.querySelectorAll('#stCatPills .st-pill').forEach(p => p.classList.toggle('is-active', p === btn));
      renderTemplateGrid();
    });

    document.getElementById('stTemplateGrid')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-pick-tpl]');
      if (!btn) return;
      switchTemplate(btn.getAttribute('data-pick-tpl'), true);
    });

    const inputMap = [
      ['stCoupleZh', 'couple_title_zh'],
      ['stCoupleEn', 'couple_title_en'],
      ['stDateInput', 'date'],
      ['stTimeInput', 'time'],
      ['stVenueName', 'venue_name'],
      ['stVenueHall', 'venue_hall'],
      ['stVenueAddress', 'venue_address'],
      ['stTransport', 'traffic_mrt_desc'],
      ['stDressCode', 'dress_code_zh'],
      ['stFormspreeId', 'rsvp_formspree_id'],
      ['stStoryZh', 'story_zh']
    ];
    inputMap.forEach(([id, key]) => {
      document.getElementById(id)?.addEventListener('input', e => {
        state.settings[key] = e.target.value;
        saveState();
        pushToPreviewFrame();
        if (key === 'couple_title_en') updateClientSnippet();
      });
    });

    const toggleMap = [
      ['togHighlights', 'show_highlights_section'],
      ['togSeating', 'show_seating_section'],
      ['togFloorplan', 'show_floorplan_map'],
      ['togRsvp', 'show_rsvp_section'],
      ['togWishes', 'show_wishes_section']
    ];
    toggleMap.forEach(([id, key]) => {
      document.getElementById(id)?.addEventListener('change', e => {
        state.settings[key] = e.target.checked;
        saveState();
        pushToPreviewFrame();
      });
    });

    // Photo uploader & URL input
    const photoHost = document.getElementById('stPhotoSlots');
    if (photoHost) {
      const handleFile = async (idx, file) => {
        if (!file || !file.type.startsWith('image/')) return;
        try {
          const dataUrl = await compressImageFile(file);
          memoryPhotos[idx] = dataUrl;
          state.photos[idx] = dataUrl;
          saveState();
          renderPhotoSlots();
          pushToPreviewFrame();
          showToast('已套用新照片到預覽畫面！');
        } catch (err) {
          showToast('無法讀取該照片，請換一張再試。');
        }
      };

      photoHost.addEventListener('change', e => {
        const idx = e.target.getAttribute('data-photo-file');
        if (idx !== null && e.target.files && e.target.files[0]) {
          handleFile(Number(idx), e.target.files[0]);
        }
      });

      photoHost.addEventListener('input', e => {
        const idx = e.target.getAttribute('data-photo-url');
        if (idx !== null) {
          const i = Number(idx);
          memoryPhotos[i] = e.target.value.trim();
          state.photos[i] = e.target.value.trim();
          saveState();
          pushToPreviewFrame();
        }
      });

      photoHost.addEventListener('click', e => {
        const idx = e.target.getAttribute('data-photo-clear');
        if (idx !== null) {
          const i = Number(idx);
          memoryPhotos[i] = '';
          state.photos[i] = '';
          saveState();
          renderPhotoSlots();
          pushToPreviewFrame();
        }
      });

      photoHost.addEventListener('dragover', e => {
        const slot = e.target.closest('[data-photo-drop]');
        if (!slot) return;
        e.preventDefault();
        slot.classList.add('is-drag');
      });
      photoHost.addEventListener('dragleave', e => {
        const slot = e.target.closest('[data-photo-drop]');
        if (slot) slot.classList.remove('is-drag');
      });
      photoHost.addEventListener('drop', e => {
        const slot = e.target.closest('[data-photo-drop]');
        if (!slot) return;
        e.preventDefault();
        slot.classList.remove('is-drag');
        const idx = Number(slot.getAttribute('data-photo-drop'));
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleFile(idx, file);
      });
    }

    document.getElementById('stInvScheduleList')?.addEventListener('input', e => {
      const idx = e.target.getAttribute('data-inv-sched');
      const field = e.target.getAttribute('data-field');
      if (idx === null || !field) return;
      state.invSchedule[Number(idx)][field] = e.target.value;
      saveState();
      pushToPreviewFrame();
    });

    document.getElementById('stPullScheduleBtn')?.addEventListener('click', syncRunnerToInvitation);
  }

  function wireGuestsEvents() {
    document.getElementById('stAddGuestForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('stNewGuestName').value.trim();
      const table = document.getElementById('stNewGuestTable').value || '1';
      const group = document.getElementById('stNewGuestGroup').value.trim() || '親友桌';
      const note = document.getElementById('stNewGuestNote').value.trim();
      if (!name) return;
      state.guests.unshift({ name, table, group, note });
      saveState();
      renderGuestsAndKpis();
      pushToPreviewFrame();
      e.target.reset();
      showToast(`已新增「${name}」至 ${table === '主桌' ? '主桌' : table + ' 號桌'}`);
    });

    document.getElementById('stGuestSearch')?.addEventListener('input', e => {
      guestSearchQuery = e.target.value;
      renderGuestsAndKpis();
    });

    document.getElementById('stGuestTableBody')?.addEventListener('click', e => {
      const idx = e.target.getAttribute('data-del-guest');
      if (idx === null) return;
      state.guests.splice(Number(idx), 1);
      saveState();
      renderGuestsAndKpis();
      pushToPreviewFrame();
    });

    document.getElementById('stBulkImportBtn')?.addEventListener('click', () => {
      const raw = document.getElementById('stBulkInput')?.value || '';
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      let added = 0;
      lines.forEach(line => {
        const parts = line.split(/[,\t]+/).map(x => x.trim());
        const name = parts[0];
        const rawTab = (parts[1] || '1').replace(/桌/g, '').trim();
        const table = VALID_TABLE_IDS.includes(rawTab) ? rawTab : '1';
        if (name) {
          state.guests.push({ name, table, group: parts[2] || '親友桌', note: parts[3] || '' });
          added += 1;
        }
      });
      if (added > 0) {
        saveState();
        renderGuestsAndKpis();
        pushToPreviewFrame();
        document.getElementById('stBulkInput').value = '';
        showToast(`已成功附加匯入 ${added} 位賓客！`);
      }
    });

    document.getElementById('stExportGuestsCsv')?.addEventListener('click', () => handleCsvDownload('guests'));

    document.getElementById('stWishAddForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('stStudioWishName').value.trim();
      const text = document.getElementById('stStudioWishText').value.trim();
      if (!name || !text) return;
      state.wishes.unshift({ name, text, time: new Date().toISOString().slice(0, 10) });
      saveState();
      renderGuestsAndKpis();
      pushToPreviewFrame();
      e.target.reset();
    });

    document.getElementById('stWishesList')?.addEventListener('click', e => {
      const idx = e.target.getAttribute('data-del-wish');
      if (idx === null) return;
      state.wishes.splice(Number(idx), 1);
      saveState();
      renderGuestsAndKpis();
      pushToPreviewFrame();
    });
  }

  function wireRunnerEvents() {
    document.querySelectorAll('[data-session]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.runner.session = btn.getAttribute('data-session');
        saveState();
        renderRunner();
      });
    });

    document.querySelectorAll('[data-flow]').forEach(chk => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-flow');
        state.runner.flows[key] = chk.checked;
        if (key === 'ceremony' && chk.checked && !state.runner.steps.some(x => x.presetId === 'ceremony')) {
          state.runner.steps.unshift({ id: 'c_' + Date.now(), presetId: 'ceremony', title: '戶外草地證婚交換誓詞', role: '主持', min: 35, done: false });
        } else if (key === 'ceremony' && !chk.checked) {
          state.runner.steps = state.runner.steps.filter(x => x.presetId !== 'ceremony');
        }
        saveState();
        renderRunner();
      });
    });

    document.getElementById('stTableMinus')?.addEventListener('click', () => {
      state.runner.tableCount = Math.max(5, state.runner.tableCount - 1);
      saveState();
      renderRunner();
    });
    document.getElementById('stTablePlus')?.addEventListener('click', () => {
      state.runner.tableCount = Math.min(50, state.runner.tableCount + 1);
      saveState();
      renderRunner();
    });

    document.querySelectorAll('[data-offset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-offset');
        if (val === 'reset') state.runner.offsetMin = 0;
        else state.runner.offsetMin = (state.runner.offsetMin || 0) + Number(val);
        saveState();
        renderRunner();
      });
    });

    document.getElementById('stPresetChips')?.addEventListener('click', e => {
      const pid = e.target.getAttribute('data-add-preset');
      if (!pid) return;
      const p = RUNNER_PRESETS.find(x => x.id === pid);
      if (!p) return;
      state.runner.steps.push({ id: 'p_' + Date.now(), presetId: p.id, title: p.title, role: p.role, min: p.min, done: false });
      saveState();
      renderRunner();
    });

    const listEl = document.getElementById('stTimelineList');
    if (listEl) {
      listEl.addEventListener('change', e => {
        const doneIdx = e.target.getAttribute('data-step-done');
        const roleIdx = e.target.getAttribute('data-step-role');
        if (doneIdx !== null) {
          state.runner.steps[Number(doneIdx)].done = e.target.checked;
          saveState();
          renderRunner();
        } else if (roleIdx !== null) {
          state.runner.steps[Number(roleIdx)].role = e.target.value;
          saveState();
        }
      });

      listEl.addEventListener('input', e => {
        const titleIdx = e.target.getAttribute('data-step-title');
        const minIdx = e.target.getAttribute('data-step-min');
        if (titleIdx !== null) {
          state.runner.steps[Number(titleIdx)].title = e.target.value;
          saveState();
        } else if (minIdx !== null) {
          state.runner.steps[Number(minIdx)].min = Math.max(5, Number(e.target.value) || 5);
          saveState();
          renderRunner();
        }
      });

      listEl.addEventListener('click', e => {
        const delIdx = e.target.getAttribute('data-step-del');
        const moveDir = e.target.getAttribute('data-step-move');
        if (delIdx !== null) {
          state.runner.steps.splice(Number(delIdx), 1);
          saveState();
          renderRunner();
        } else if (moveDir !== null) {
          const i = Number(e.target.getAttribute('data-step-idx'));
          const j = i + Number(moveDir);
          if (j >= 0 && j < state.runner.steps.length) {
            const tmp = state.runner.steps[i];
            state.runner.steps[i] = state.runner.steps[j];
            state.runner.steps[j] = tmp;
            saveState();
            renderRunner();
          }
        }
      });
    }

    document.getElementById('stAddStepBtn')?.addEventListener('click', () => {
      state.runner.steps.push({ id: 'c_' + Date.now(), presetId: '', title: '自訂流程環節', role: '總召', min: 15, done: false });
      saveState();
      renderRunner();
    });

    document.getElementById('stSyncScheduleBtn')?.addEventListener('click', syncRunnerToInvitation);
    document.getElementById('stExportRunnerCsv')?.addEventListener('click', () => handleCsvDownload('runner'));
    document.getElementById('stPrintRunsheetBtn')?.addEventListener('click', printRunsheet);
  }

  function wireExportAndPreviewEvents() {
    document.querySelectorAll('[data-dl]').forEach(btn => {
      btn.addEventListener('click', () => handleCsvDownload(btn.getAttribute('data-dl')));
    });

    document.getElementById('stExportJsonBtn')?.addEventListener('click', () => {
      const jsonStr = JSON.stringify(state, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wedding-studio-${state.settings.date || 'backup'}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    document.getElementById('stImportJsonInput')?.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !parsed.settings) throw new Error('格式錯誤');
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          state = loadState();
          hydrateEditorInputs();
          renderGuestsAndKpis();
          renderRunner();
          switchTemplate(state.template, true);
          showToast('已還原完整婚禮專案！');
        } catch (err) {
          showToast('JSON 檔案格式無效，未變更目前內容。');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('stClientSlug')?.addEventListener('input', updateClientSnippet);
    document.getElementById('stClientSheetUrl')?.addEventListener('input', updateClientSnippet);
    document.getElementById('stCopySnippetBtn')?.addEventListener('click', () => {
      const txt = document.getElementById('stClientSnippet')?.textContent || '';
      if (navigator.clipboard && txt) {
        navigator.clipboard.writeText(txt).then(() => showToast('已複製客戶開通指令！'));
      }
    });

    // Mobile preview modal toggle
    const pane = document.getElementById('stPreviewPane');
    document.getElementById('stMobilePreviewBtn')?.addEventListener('click', () => {
      if (pane) pane.classList.add('is-mobile-open');
    });
    document.getElementById('stClosePreviewBtn')?.addEventListener('click', () => {
      if (pane) pane.classList.remove('is-mobile-open');
    });

    document.getElementById('stReloadPreviewBtn')?.addEventListener('click', () => {
      switchTemplate(state.template, true);
      const frame = document.getElementById('stPreviewFrame');
      if (frame) frame.src = `../w/${getRouteSlug(state.template)}/?ts=${Date.now()}`;
    });

    document.getElementById('stResetBtn')?.addEventListener('click', () => {
      const keepTpl = state.template;
      localStorage.removeItem(STORAGE_KEY);
      memoryPhotos = ['', '', '', '', ''];
      state = createDefaultState();
      const tplMeta = getTemplateMeta(keepTpl);
      state.template = tplMeta.slug;
      if (tplMeta.coupleZh) state.settings.couple_title_zh = tplMeta.coupleZh;
      if (tplMeta.coupleEn) state.settings.couple_title_en = tplMeta.coupleEn;
      saveState();
      hydrateEditorInputs();
      renderGuestsAndKpis();
      renderRunner();
      switchTemplate(state.template, true);
      showToast('已還原為預設示範資料');
    });

    // Listen for iframe readiness
    window.addEventListener('message', ev => {
      if (ev.data && ev.data.type === 'WEDDING_PREVIEW_READY') {
        pushToPreviewFrame();
      }
    });
    document.getElementById('stPreviewFrame')?.addEventListener('load', () => {
      setTimeout(pushToPreviewFrame, 120);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    let hadSavedStorage = false;
    try {
      hadSavedStorage = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch (err) { /* ignore */ }
    const qt = String(new URLSearchParams(window.location.search).get('template') || '').trim().toLowerCase();
    if (TEMPLATES.some(t => t.slug === qt)) {
      state.template = qt;
      if (!hadSavedStorage) {
        const tplMeta = getTemplateMeta(qt);
        if (tplMeta.coupleZh) state.settings.couple_title_zh = tplMeta.coupleZh;
        if (tplMeta.coupleEn) state.settings.couple_title_en = tplMeta.coupleEn;
      }
      saveState();
    }

    renderGuestSelectOptions();
    hydrateEditorInputs();
    renderGuestsAndKpis();
    renderRunner();
    updateClientSnippet();
    wireTabs();
    wireEditorEvents();
    wireGuestsEvents();
    wireRunnerEvents();
    wireExportAndPreviewEvents();
    switchTemplate(state.template, true);
  });
})();
