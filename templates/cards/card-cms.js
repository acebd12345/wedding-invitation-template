/**
 * Unified CMS + Interactive 29-Table Seating Add-on for Bespoke Card Wedding Websites
 * Supports: Live 6-tab Google Sheet (?sheet= or CFG.SHEET_ID), Build Snapshot (data.json),
 * Formspree RSVP submissions, Photo/Couple/Schedule/Vendor hydration, and Demo Switcher bar.
 */
(function () {
  'use strict';

  const CFG = (typeof window !== 'undefined' && window.WEDDING_CONFIG) ? window.WEDDING_CONFIG : {};
  const ASSET_BASE = String(CFG.ASSET_BASE || '../../assets/web/').replace(/\/?$/, '/');

  const CARD_CATALOG = [
    { slug: 'card06', title: 'Honeycomb Bees · 蜂巢蜜語' },
    { slug: 'card07a', title: 'Silk Gradient A · 白紗漸層' },
    { slug: 'card07b', title: 'Swap Split B · 交互換幕' },
    { slug: 'card09', title: 'Triptych Trio · 三聯畫框' },
    { slug: 'card11a', title: 'Vinyl Coverflow · 唱片封面流' },
    { slug: 'card11b', title: 'Vinyl Side · 黑膠轉盤' },
    { slug: 'card11c', title: 'Vinyl Dome · 穹頂黑膠' },
    { slug: 'card11d', title: 'Ferris Dome · 穹頂摩天輪' },
    { slug: 'card11e', title: 'Ferris Half · 側弦摩天輪' },
    { slug: 'card13', title: 'Polaroid Stack · 手寫拍立得' },
    { slug: 'card14', title: '35mm Filmstrip · 復古底片' },
    { slug: 'card14-dark', title: 'Darkroom Film · 暗房膠卷' },
    { slug: 'card15', title: 'Corner Frame · 角框幻燈' },
    { slug: 'card16', title: 'Split Curtain · 雙幕滑動' },
    { slug: 'card17', title: 'Diagonal Swap · 對角斜切' }
  ];

  const DEFAULT_FACILITIES = {
    claw: { title: '歡樂夾娃娃機（前廳左上、送客門旁）', desc: '不限次數免費投幣，夾完為止；請向工作人員索取代幣。' },
    photobooth: { title: '回憶拍貼機（前廳右下方）', desc: '手機照片上傳即可無限列印，歡迎迎賓酒會時開拍。' },
    kids: { title: '放電遊戲區（主廳右後方 · 7.20m × 3.45m）', desc: '位於紅毯右側後方區域，有陪玩姊姊協助安全照看。' },
    bar: { title: '迎賓酒會吧檯 & 小點（前廳右上方）', desc: '11:30 準時開放，提供迎賓飲品與精緻點心。' },
    reception: { title: '男女方接待桌（前廳最左側）', desc: '辦理簽到、領取喜餅與停車折抵。' },
    backdrop: { title: '拍照背板區（前廳正中央下方）', desc: '婚宴前與送客時段歡迎自由合影留念。' }
  };

  const TABLE_COORDS = [
    { id: '主桌', label: '主桌', x: 300, y: 114, r: 24, side: 'center', row: 0, defaultGroup: '主婚人與新人' },
    { id: '2',  label: '2',  x: 242, y: 170, r: 19, side: 'left', row: 1, defaultGroup: '男方至親' },
    { id: '6',  label: '6',  x: 242, y: 232, r: 19, side: 'left', row: 2, defaultGroup: '女方閨蜜' },
    { id: '8',  label: '8',  x: 242, y: 294, r: 19, side: 'left', row: 3, defaultGroup: '男方親戚' },
    { id: '10', label: '10', x: 242, y: 356, r: 19, side: 'left', row: 4, defaultGroup: '長輩親友' },
    { id: '12', label: '12', x: 184, y: 154, r: 19, side: 'left', row: 1, defaultGroup: '男方大學好友' },
    { id: '14', label: '14', x: 184, y: 216, r: 19, side: 'left', row: 2, defaultGroup: '女方大學同學' },
    { id: '16', label: '16', x: 184, y: 278, r: 19, side: 'left', row: 3, defaultGroup: '男方高中好友' },
    { id: '18', label: '18', x: 184, y: 340, r: 19, side: 'left', row: 4, defaultGroup: '女方公司同事' },
    { id: '20', label: '20', x: 126, y: 186, r: 19, side: 'left', row: 2, defaultGroup: '男方研究所好友' },
    { id: '22', label: '22', x: 126, y: 248, r: 19, side: 'left', row: 3, defaultGroup: '社團好友' },
    { id: '24', label: '24', x: 126, y: 310, r: 19, side: 'left', row: 4, defaultGroup: '親友團' },
    { id: '26', label: '26', x: 68,  y: 164, r: 19, side: 'left', row: 1, defaultGroup: '男方親戚二桌' },
    { id: '28', label: '28', x: 68,  y: 226, r: 19, side: 'left', row: 2, defaultGroup: '同學好友桌' },
    { id: '30', label: '30', x: 68,  y: 288, r: 19, side: 'left', row: 3, defaultGroup: '親子同樂桌' },
    { id: '1',  label: '1',  x: 358, y: 170, r: 19, side: 'right', row: 1, defaultGroup: '女方至親' },
    { id: '3',  label: '3',  x: 358, y: 232, r: 19, side: 'right', row: 2, defaultGroup: '女方親戚' },
    { id: '5',  label: '5',  x: 358, y: 294, r: 19, side: 'right', row: 3, defaultGroup: '男方親友' },
    { id: '7',  label: '7',  x: 358, y: 356, r: 19, side: 'right', row: 4, defaultGroup: '女方長輩' },
    { id: '9',  label: '9',  x: 416, y: 154, r: 19, side: 'right', row: 1, defaultGroup: '女方設計圈好友' },
    { id: '11', label: '11', x: 416, y: 216, r: 19, side: 'right', row: 2, defaultGroup: '伴郎伴娘親友' },
    { id: '13', label: '13', x: 416, y: 278, r: 19, side: 'right', row: 3, defaultGroup: '女方高中姊妹' },
    { id: '15', label: '15', x: 416, y: 340, r: 19, side: 'right', row: 4, defaultGroup: '男方同事' },
    { id: '17', label: '17', x: 474, y: 186, r: 19, side: 'right', row: 2, defaultGroup: '海外歸國親友' },
    { id: '19', label: '19', x: 474, y: 248, r: 19, side: 'right', row: 3, defaultGroup: '男方部門同事' },
    { id: '21', label: '21', x: 474, y: 310, r: 19, side: 'right', row: 4, defaultGroup: '共同好友' },
    { id: '23', label: '23', x: 532, y: 164, r: 19, side: 'right', row: 1, defaultGroup: '攝影與工作夥伴' },
    { id: '25', label: '25', x: 532, y: 226, r: 19, side: 'right', row: 2, defaultGroup: '女方前同事' },
    { id: '29', label: '29', x: 532, y: 288, r: 19, side: 'right', row: 3, defaultGroup: '親子好友桌' }
  ];

  const DEFAULT_GUESTS = [
    { name: '周老爺子', table: '主桌', group: '主婚人與新人', note: '' },
    { name: '容遇', table: '主桌', group: '主婚人與新人', note: '太奶奶' },
    { name: '白老夫人', table: '主桌', group: '主婚人與新人', note: '' },
    { name: '白景山', table: '主桌', group: '主婚人與新人', note: '' },
    { name: '傅硯辭', table: '主桌', group: '主婚人與新人', note: '新郎' },
    { name: '沈初念', table: '主桌', group: '主婚人與新人', note: '新娘' },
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
    { name: '姜晚', table: '7', group: '豪門長輩', note: '素食' }
  ];

  const state = {
    settings: {
      show_seating_section: 'TRUE',
      show_floorplan_map: 'TRUE',
      show_tablemates: 'TRUE',
      seating_map_title: '晴空廳 · 直線紅毯 29 桌（不含 4 號、27 號）',
      seating_footer_hint: '點擊任一圓桌可檢視親友名單；點擊區塊可查看設施位置',
      seating_footer_summary: '共 29 桌（主桌＋左 14 桌＋右 14 桌）'
    },
    facilities: Object.assign({}, DEFAULT_FACILITIES),
    tables: TABLE_COORDS.map(t => Object.assign({}, t)),
    guests: DEFAULT_GUESTS.slice(),
    selectedTableId: null,
    searchQuery: '',
    mapExpanded: false
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseBool(val, defVal) {
    if (val === undefined || val === null || String(val).trim() === '') return defVal;
    const s = String(val).trim().toUpperCase();
    return !(s === 'FALSE' || s === '0' || s === 'NO' || s === 'N' || s === '否' || s === '關閉');
  }

  function normalizeImageUrl(rawUrl, fallbackUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return fallbackUrl || '';
    if (/^(\.\/|\.\.\/)+assets\//i.test(url)) return url;
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(url)) return url;
    const driveFile = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveFile) return 'https://drive.google.com/thumbnail?id=' + driveFile[1] + '&sz=w1200';
    const driveId = url.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*[?&]?id=([a-zA-Z0-9_-]+)/);
    if (driveId) return 'https://drive.google.com/thumbnail?id=' + driveId[1] + '&sz=w1200';
    return /^https:\/\//i.test(url) ? url : (fallbackUrl || '');
  }

  function extractSheetId(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    const m = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (m) return m[1];
    return /^[a-zA-Z0-9-_]{20,}$/.test(val) ? val : '';
  }

  function showToast(msg) {
    let el = document.getElementById('ccms-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ccms-toast';
      el.className = 'ccms-toast ccms-hidden';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('ccms-hidden');
    clearTimeout(window.__ccmsToastTimer);
    window.__ccmsToastTimer = setTimeout(() => el.classList.add('ccms-hidden'), 5000);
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
    const url = 'https://docs.google.com/spreadsheets/d/' +
      encodeURIComponent(sheetId) + '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tabName);
    const resp = await fetch(url, { mode: 'cors', cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const text = await resp.text();
    if (/^\s*</i.test(text)) throw new Error('Sheet not public');
    return parseCsv(text);
  }

  // ==================== HYDRATE CARD FIELDS ====================
  function splitCoupleNames(rawCouple) {
    const s = String(rawCouple || '').trim();
    if (!s) return null;
    const m = s.split(/\s*(?:&|＆|\band\b|\+)\s*/i).filter(Boolean);
    if (m.length >= 2) return [m[0].trim(), m[1].trim()];
    return null;
  }

  function hydrateCardContent(data) {
    const s = state.settings;
    if (s.site_title) document.title = s.site_title;

    // Couple name hydration if sheet or demo preset customized
    const pair = splitCoupleNames(s.couple_title_zh || s.couple_title_en || s.couple_title);
    if (pair) {
      document.querySelectorAll('.subnames, .card-stage .names').forEach(el => {
        el.innerHTML = escapeHtml(pair[0]) + ' <span class="amp">&amp;</span> ' + escapeHtml(pair[1]);
      });
      document.querySelectorAll('.dh-name').forEach(el => {
        el.innerHTML = '<span>' + escapeHtml(pair[0]) + '</span><span class="dh-amp">&amp;</span><span>' + escapeHtml(pair[1]) + '</span>';
      });
      document.querySelectorAll('.hero-name').forEach(el => {
        el.innerHTML = '<span class="r">' + escapeHtml(pair[0]) + '</span><span class="amp">&amp;</span><span class="y">' + escapeHtml(pair[1]) + '</span>';
      });
      document.querySelectorAll('.card-stage .name').forEach(el => {
        if (el.querySelector('.slash')) {
          el.innerHTML = escapeHtml(pair[0].charAt(0)) + '<span class="slash">/</span>' + escapeHtml(pair[1].charAt(0));
        } else if (el.querySelector('.plus')) {
          el.innerHTML = escapeHtml(pair[0]) + '<span class="plus">+</span>' + escapeHtml(pair[1]);
        } else if (el.querySelector('.and')) {
          el.innerHTML = escapeHtml(pair[0]) + '<span class="and">&amp;</span>' + escapeHtml(pair[1]);
        } else if (el.querySelector('.amp')) {
          el.innerHTML = escapeHtml(pair[0]) + '<span class="amp">&amp;</span>' + escapeHtml(pair[1]);
        } else {
          el.textContent = pair[0] + ' & ' + pair[1];
        }
      });
      document.querySelectorAll('.intro-sign, .pola-cap, .back-corner').forEach(el => {
        el.textContent = pair[0] + ' & ' + pair[1];
      });
      document.querySelectorAll('.footer-sign').forEach(el => {
        el.innerHTML = escapeHtml(pair[0]) + ' <span class="amp">&amp;</span> ' + escapeHtml(pair[1]);
      });
    }

    if (CFG.SHOW_DEMO_SWITCHER === true && !document.querySelector('.ccms-demo-footer-note')) {
      const footerEl = document.querySelector('footer');
      if (footerEl) {
        const note = document.createElement('p');
        note.className = 'ccms-demo-footer-note';
        note.textContent = '本頁為公開示範版型，內含之姓名、場地與賓客名單均為虛擬範例資料，非真實個資。';
        footerEl.appendChild(note);
      }
    }

    // Story hydration
    if (s.story_zh) {
      const introBody = document.querySelector('.intro-body');
      if (introBody) {
        const paras = String(s.story_zh).split(/\n+/).map(x => x.trim()).filter(Boolean);
        if (paras.length > 0) {
          introBody.innerHTML = paras.map(p => '<p>' + escapeHtml(p) + '</p>').join('');
        }
      }
    }

    // Venue / date hydration when Sheet supplies values
    if (s.venue_name) {
      const venueText = [s.venue_name, s.venue_hall].filter(Boolean).join(' · ');
      document.querySelectorAll('.dh-venue').forEach(el => {
        el.textContent = (s.wedding_date ? s.wedding_date + ' · ' : '') + venueText;
      });
      document.querySelectorAll('.where').forEach(el => {
        el.textContent = venueText;
      });
    }

    // 5 photo slots hydration
    const rawGallery = String(s.gallery_photos || '').split(/[\n,]+/).map(x => normalizeImageUrl(x, '')).filter(Boolean);
    const heroPhoto = normalizeImageUrl(s.photo_hero, '');
    if (heroPhoto || rawGallery.length > 0) {
      const slots = [
        heroPhoto || ASSET_BASE + 'gallery-2.jpg',
        rawGallery[0] || heroPhoto || ASSET_BASE + 'gallery-1.jpg',
        rawGallery[1] || rawGallery[0] || ASSET_BASE + 'gallery-3.jpg',
        rawGallery[2] || rawGallery[1] || ASSET_BASE + 'gallery-4.jpg',
        rawGallery[3] || heroPhoto || ASSET_BASE + 'hero-family-portrait.jpg'
      ];
      document.querySelectorAll('[data-card-photo]').forEach(img => {
        const idx = Number(img.getAttribute('data-card-photo')) || 0;
        img.src = slots[idx % slots.length];
      });
    }

    // Schedule hydration if Sheet provides rows
    if (data && Array.isArray(data.schedule) && data.schedule.length > 0) {
      const schedGrid = document.querySelector('.schedule-grid');
      if (schedGrid) {
        const items = schedGrid.querySelectorAll('.ts-item');
        data.schedule.forEach((row, idx) => {
          const item = items[idx];
          if (!item) return;
          const timeEl = item.querySelector('.ts-time');
          const zhEl = item.querySelector('.ts-label');
          const enEl = item.querySelector('.ts-en');
          if (timeEl && row.time) timeEl.textContent = row.time;
          if (zhEl && row.zh) zhEl.textContent = row.zh;
          if (enEl && row.en) enEl.textContent = row.en;
        });
      }
    }

    // Optional Vendor overrides from Settings tab (vendor_photo_name, vendor_makeup_name, etc.)
    const vendorMap = [
      { idx: 0, n: 'vendor_photo_name', u: 'vendor_photo_url' },
      { idx: 1, n: 'vendor_makeup_name', u: 'vendor_makeup_url' },
      { idx: 2, n: 'vendor_mc_name', u: 'vendor_mc_url' },
      { idx: 3, n: 'vendor_gown_name', u: 'vendor_gown_url' },
      { idx: 4, n: 'vendor_floral_name', u: 'vendor_floral_url' },
      { idx: 5, n: 'vendor_other_name', u: 'vendor_other_url' }
    ];
    const vCells = document.querySelectorAll('.vendor-cell .v-name');
    vendorMap.forEach(vm => {
      const cell = vCells[vm.idx];
      const nameVal = String(s[vm.n] || '').trim();
      const urlVal = /^https:\/\//i.test(String(s[vm.u] || '').trim()) ? s[vm.u].trim() : '';
      if (!cell || !nameVal) return;
      cell.innerHTML = urlVal
        ? '<a href="' + escapeHtml(urlVal) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(nameVal) + '</a>'
        : '<span>' + escapeHtml(nameVal) + '</span>';
    });
  }

  // ==================== INTERACTIVE SEATING CHART ====================
  function getTableConfig(id) {
    return state.tables.find(tb => tb.id === String(id));
  }

  function getDirectionHint(id) {
    const tb = getTableConfig(id);
    if (!tb) return '';
    if (tb.customArea) return tb.customArea;
    if (tb.id === '主桌') return '沿中央直線紅毯直走到底，位於主舞台正前方。';
    const sideText = tb.side === 'left' ? '紅毯「左側」' : '紅毯「右側」';
    const depthText = tb.row <= 2 ? '靠近舞台前段區域' : '靠近入口中後段區域';
    const colLabel = (tb.x === 242 || tb.x === 358) ? '第一排（緊鄰紅毯）'
      : ((tb.x === 184 || tb.x === 416) ? '第二排' : ((tb.x === 126 || tb.x === 474) ? '第三排' : '最外側靠牆排'));
    return '進入主廳後往' + sideText + colLabel + '，' + depthText + '。';
  }

  function getTableGroupName(id) {
    const m = state.guests.find(g => String(g.table) === String(id) && g.group && g.group.trim());
    if (m) return m.group;
    const cfg = getTableConfig(id);
    return cfg ? (cfg.customGroup || cfg.defaultGroup) : '';
  }

  function injectSeatingSection() {
    if (document.getElementById('seating')) return;
    const rsvpSec = document.getElementById('rsvp');
    const sec = document.createElement('section');
    sec.id = 'seating';
    sec.className = 'ccms-seating-sec';
    const demoSeatNote = CFG.SHOW_DEMO_SWITCHER === true
      ? '<p class="ccms-demo-note">※ 示範用虛擬名單：以下座位與姓名皆為虛構範例資料，僅供查詢展示，非真實個人資料。</p>'
      : '';
    sec.innerHTML =
      '<div class="ccms-seating-inner">' +
        '<div class="sec-head">' +
          '<div class="sec-eyebrow">Interactive Floor Plan</div>' +
          '<h2 class="sec-title">Find Your <em>seat</em></h2>' +
          '<div class="sec-sub">— 座位查詢與 29 桌互動平面圖 —</div>' +
        '</div>' +
        '<div class="ccms-seating-sheet">' +
          demoSeatNote +
          '<div class="ccms-search-bar">' +
            '<div class="ccms-input-wrap">' +
              '<input id="ccms-search-input" type="text" placeholder="請輸入您的姓名或桌號" autocomplete="off" />' +
              '<button id="ccms-clear-btn" type="button" class="ccms-clear-btn ccms-hidden" aria-label="清除搜尋">✕</button>' +
            '</div>' +
            '<button id="ccms-search-btn" type="button" class="ccms-search-btn">查詢座位</button>' +
          '</div>' +
          '<div id="ccms-result-card"></div>' +
          '<div id="ccms-fac-card" class="ccms-band-card ccms-hidden">' +
            '<div class="ccms-band-top">' +
              '<div><div id="ccms-fac-title" class="ccms-headline"></div><p id="ccms-fac-desc" class="ccms-hint"></p></div>' +
              '<button type="button" id="ccms-fac-close" class="ccms-close-btn">關閉</button>' +
            '</div>' +
          '</div>' +
          '<div class="ccms-map-toggle-row" id="ccms-map-toggle-row">' +
            '<button type="button" id="ccms-toggle-map" class="ccms-toggle-map-btn" aria-expanded="false">展開 29 桌平面圖</button>' +
          '</div>' +
          '<div id="ccms-map-wrap" class="ccms-map-wrap ccms-hidden">' +
            '<div class="ccms-map-inner">' +
              '<svg id="ccms-floorplan-svg" viewBox="0 0 600 660" role="img" aria-label="宴會廳 29 桌直線紅毯互動平面圖">' +
                '<defs>' +
                  '<linearGradient id="ccmsCarpetGrad" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0%" stop-color="#8B1111" /><stop offset="100%" stop-color="#B91C1C" />' +
                  '</linearGradient>' +
                  '<filter id="ccmsGlowGold" x="-40%" y="-40%" width="180%" height="180%">' +
                    '<feGaussianBlur stdDeviation="3" result="blur" />' +
                    '<feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>' +
                  '</filter>' +
                '</defs>' +
                '<text id="ccms-map-title" x="300" y="15" text-anchor="middle" fill="var(--fp-stroke)" font-size="11" font-weight="600" letter-spacing="1">' +
                  escapeHtml(state.settings.seating_map_title) +
                '</text>' +
                '<rect x="30" y="24" width="540" height="421" rx="8" fill="var(--fp-canvas)" stroke="var(--fp-stroke)" stroke-width="2" />' +
                '<rect x="30" y="445" width="540" height="192" rx="8" fill="var(--fp-foyer)" stroke="var(--fp-stroke)" stroke-width="1.6" stroke-dasharray="5 3" />' +
                '<line x1="30" y1="445" x2="108" y2="445" stroke="var(--fp-stroke)" stroke-width="3" />' +
                '<line x1="162" y1="445" x2="270" y2="445" stroke="var(--fp-stroke)" stroke-width="3" />' +
                '<line x1="330" y1="445" x2="570" y2="445" stroke="var(--fp-stroke)" stroke-width="3" />' +
                '<g><rect x="110" y="435" width="50" height="20" rx="2" fill="var(--fp-exit-bg)" stroke="var(--fp-exit-stroke)" stroke-width="1" />' +
                '<text x="135" y="448" text-anchor="middle" fill="var(--fp-exit-text)" font-size="9.5" font-weight="700">送客出口</text></g>' +
                '<rect x="215" y="34" width="170" height="44" rx="3" fill="var(--fp-stage)" stroke="var(--fp-stroke)" stroke-width="1.5" />' +
                '<text x="300" y="55" text-anchor="middle" fill="var(--fp-stage-text)" font-size="13" font-weight="700">主舞台 Stage</text>' +
                '<text x="300" y="70" text-anchor="middle" fill="var(--fp-stage-text)" opacity="0.78" font-size="9.5">7.32m × 3.66m</text>' +
                '<circle cx="192" cy="64" r="8" fill="var(--fp-main)" stroke="var(--fp-main-stroke)" stroke-width="1.5" />' +
                '<text x="164" y="67" text-anchor="end" fill="var(--fp-stroke)" font-size="10" font-weight="600">香檳塔</text>' +
                '<rect x="282" y="146" width="36" height="306" rx="2" fill="var(--fp-aisle)" opacity="0.92" />' +
                '<text x="300" y="295" text-anchor="middle" fill="var(--fp-aisle-text)" font-size="11" font-weight="700" writing-mode="tb">直線紅毯</text>' +
                '<g><path d="M300 486 L300 456 M293 464 L300 455 L307 464" stroke="var(--fp-stroke)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />' +
                '<text x="300" y="499" text-anchor="middle" fill="var(--fp-stroke)" font-size="10" font-weight="700">宴會廳入口</text></g>' +
                '<g class="ccms-fac-node" style="cursor:pointer;" data-fac="kids"><rect x="404" y="380" width="156" height="54" rx="4" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" stroke-dasharray="4 2" />' +
                '<text x="482" y="403" text-anchor="middle" fill="var(--fp-fac-text)" font-size="12" font-weight="700">兒童遊戲區</text>' +
                '<text x="482" y="420" text-anchor="middle" fill="var(--fp-fac-text)" opacity="0.82" font-size="9.5">7.20m × 3.45m · 陪玩姊姊照看</text></g>' +
                '<g class="ccms-fac-node" style="cursor:pointer;" data-fac="reception"><rect x="40" y="502" width="54" height="82" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="67" y="538" text-anchor="middle" fill="var(--fp-fac-text)" font-size="10.5" font-weight="700">男女方</text>' +
                '<text x="67" y="554" text-anchor="middle" fill="var(--fp-fac-text)" font-size="10.5" font-weight="700">接待桌</text></g>' +
                '<g><path d="M116 648 L116 618 M110 626 L116 617 L122 626" stroke="var(--fp-stroke)" stroke-width="2" fill="none" stroke-linecap="round" />' +
                '<text x="142" y="630" text-anchor="start" fill="var(--fp-stroke)" font-size="10" font-weight="600">梯廳入口</text></g>' +
                '<g class="ccms-fac-node" style="cursor:pointer;" data-fac="claw"><rect x="166" y="458" width="84" height="36" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="208" y="480" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11" font-weight="700">娃娃機台</text></g>' +
                '<g><rect x="196" y="504" width="66" height="32" rx="3" fill="var(--fp-table)" stroke="var(--fp-table-stroke)" stroke-width="1.2" />' +
                '<text x="229" y="524" text-anchor="middle" fill="var(--fp-table-text)" font-size="10" font-weight="600">座位看板</text></g>' +
                '<g class="ccms-fac-node" style="cursor:pointer;" data-fac="backdrop"><rect x="242" y="588" width="118" height="38" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="301" y="611" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11" font-weight="700">拍照背板區</text></g>' +
                '<g class="ccms-fac-node" style="cursor:pointer;" data-fac="bar"><rect x="356" y="458" width="96" height="36" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="404" y="480" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11" font-weight="700">酒會吧檯</text>' +
                '<rect x="466" y="464" width="88" height="44" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.2" />' +
                '<text x="510" y="490" text-anchor="middle" fill="var(--fp-fac-text)" font-size="10.5" font-weight="700">迎賓小點</text></g>' +
                '<g class="ccms-fac-node" style="cursor:pointer;" data-fac="photobooth"><rect x="396" y="566" width="114" height="46" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="453" y="593" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11.5" font-weight="700">拍貼區</text></g>' +
                '<g id="ccms-tables-layer"></g>' +
              '</svg>' +
            '</div>' +
          '</div>' +
          '<div id="ccms-seating-footer" class="ccms-seating-footer">' +
            '<span id="ccms-footer-hint">' + escapeHtml(state.settings.seating_footer_hint) + '</span>' +
            '<span id="ccms-footer-summary">' + escapeHtml(state.settings.seating_footer_summary) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (rsvpSec && rsvpSec.parentNode) {
      rsvpSec.parentNode.insertBefore(sec, rsvpSec);
    } else {
      const main = document.querySelector('main.content') || document.body;
      main.appendChild(sec);
    }

    // Bind seating UI controls
    const input = document.getElementById('ccms-search-input');
    const btn = document.getElementById('ccms-search-btn');
    const clearBtn = document.getElementById('ccms-clear-btn');
    const runSearch = () => {
      state.searchQuery = input ? input.value : '';
      if (clearBtn) clearBtn.classList.toggle('ccms-hidden', !state.searchQuery.trim());
      renderSeatResult();
    };
    if (input) {
      input.addEventListener('input', runSearch);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
    }
    if (btn) btn.addEventListener('click', runSearch);
    if (clearBtn) clearBtn.addEventListener('click', clearSeatSelection);

    const facClose = document.getElementById('ccms-fac-close');
    if (facClose) facClose.addEventListener('click', () => selectFacility('all'));
    sec.querySelectorAll('.ccms-fac-node').forEach(node => {
      node.addEventListener('click', () => selectFacility(node.getAttribute('data-fac')));
    });
    const toggleBtn = document.getElementById('ccms-toggle-map');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => setMapExpanded(!state.mapExpanded));
    }
  }

  function setMapExpanded(expanded) {
    state.mapExpanded = Boolean(expanded);
    applySeatingVisibility();
  }

  function renderFloorPlanTables() {
    const layer = document.getElementById('ccms-tables-layer');
    if (!layer) return;
    layer.innerHTML = '';

    state.tables.forEach(tb => {
      const isSelected = state.selectedTableId === tb.id;
      const isMain = tb.id === '主桌';
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('style', 'cursor:pointer;');
      g.setAttribute('data-table-id', tb.id);
      g.addEventListener('click', () => {
        state.selectedTableId = tb.id;
        state.searchQuery = '';
        const input = document.getElementById('ccms-search-input');
        const clearBtn = document.getElementById('ccms-clear-btn');
        if (input) input.value = '';
        if (clearBtn) clearBtn.classList.add('ccms-hidden');
        renderFloorPlanTables();
        renderSeatResult();
      });

      if (isSelected) {
        const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        halo.setAttribute('cx', tb.x); halo.setAttribute('cy', tb.y); halo.setAttribute('r', tb.r + 7);
        halo.setAttribute('fill', 'none'); halo.setAttribute('stroke', 'var(--fp-active-ring)'); halo.setAttribute('stroke-width', '3.5');
        halo.setAttribute('class', 'ccms-halo');
        g.appendChild(halo);
      }

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', tb.x); circle.setAttribute('cy', tb.y); circle.setAttribute('r', tb.r);
      if (isSelected) {
        circle.setAttribute('fill', 'var(--fp-active)'); circle.setAttribute('stroke', 'var(--fp-active-ring)');
        circle.setAttribute('stroke-width', '3'); circle.setAttribute('filter', 'url(#ccmsGlowGold)');
      } else if (isMain) {
        circle.setAttribute('fill', 'var(--fp-main)'); circle.setAttribute('stroke', 'var(--fp-main-stroke)'); circle.setAttribute('stroke-width', '2');
      } else {
        circle.setAttribute('fill', 'var(--fp-table)'); circle.setAttribute('stroke', 'var(--fp-table-stroke)'); circle.setAttribute('stroke-width', '1.3');
      }
      g.appendChild(circle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', tb.x); text.setAttribute('y', tb.y + (isMain ? 4.5 : 4));
      text.setAttribute('text-anchor', 'middle'); text.setAttribute('font-size', isMain ? '12' : '11.5');
      text.setAttribute('font-weight', '700'); text.setAttribute('fill', isSelected ? 'var(--fp-active-text)' : 'var(--fp-table-text)');
      text.textContent = tb.label;
      g.appendChild(text);

      layer.appendChild(g);
    });
  }

  function renderSeatResult() {
    const container = document.getElementById('ccms-result-card');
    if (!container) return;
    const showTablemates = parseBool(state.settings.show_tablemates, true);
    const q = state.searchQuery.trim().toLowerCase();

    if (q) {
      const matches = state.guests.filter(g =>
        g.name.toLowerCase().includes(q) ||
        g.group.toLowerCase().includes(q) ||
        String(g.table).toLowerCase() === q ||
        (g.table + '桌').toLowerCase() === q
      );

      if (matches.length === 0) {
        state.selectedTableId = null;
        renderFloorPlanTables();
        container.innerHTML =
          '<div class="ccms-band-card">' +
            '<div class="ccms-headline">找不到「' + escapeHtml(state.searchQuery) + '」的座位資料</div>' +
            '<p class="ccms-hint">請確認姓名或桌號是否正確，或直接點擊下方圓桌查看名單。</p>' +
          '</div>';
        return;
      }

      const primary = matches[0];
      state.selectedTableId = String(primary.table);
      setMapExpanded(true);
      renderFloorPlanTables();
      const mates = state.guests.filter(g => String(g.table) === String(primary.table));
      const label = primary.table === '主桌' ? '主桌' : '第 ' + escapeHtml(primary.table) + ' 桌';
      const others = matches.length > 1
        ? '<div class="ccms-other-matches"><span>其他符合結果：</span>' +
            matches.map(m =>
              '<button type="button" class="ccms-match-link" data-match-table="' + escapeHtml(m.table) + '" data-match-name="' + escapeHtml(m.name) + '">' +
              escapeHtml(m.name) + '（' + (m.table === '主桌' ? '主桌' : escapeHtml(m.table) + '桌') + '）</button>'
            ).join('') + '</div>'
        : '';

      container.innerHTML = buildSeatCard({
        headline: escapeHtml(primary.name) + ' 您好！您的座位在 ' + label,
        tableId: primary.table,
        groupName: primary.group || getTableGroupName(primary.table),
        note: primary.note,
        mates: showTablemates ? mates : [],
        highlightName: primary.name,
        extraHtml: others
      });
      wireCardButtons(container);
      return;
    }

    if (state.selectedTableId) {
      const mates = state.guests.filter(g => String(g.table) === String(state.selectedTableId));
      const label = state.selectedTableId === '主桌' ? '主桌' : '第 ' + escapeHtml(state.selectedTableId) + ' 桌';
      container.innerHTML = buildSeatCard({
        headline: label + ' 座位資訊',
        tableId: state.selectedTableId,
        groupName: getTableGroupName(state.selectedTableId),
        note: '',
        mates: showTablemates ? mates : [],
        highlightName: null,
        extraHtml: ''
      });
      wireCardButtons(container);
      return;
    }

    container.innerHTML = '';
  }

  function wireCardButtons(container) {
    const clearBtn = container.querySelector('[data-clear-seat]');
    if (clearBtn) clearBtn.addEventListener('click', clearSeatSelection);
    container.querySelectorAll('[data-match-table]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedTableId = btn.getAttribute('data-match-table');
        state.searchQuery = btn.getAttribute('data-match-name') || '';
        const input = document.getElementById('ccms-search-input');
        if (input) input.value = state.searchQuery;
        renderSeatResult();
      });
    });
  }

  function buildSeatCard(opts) {
    const matesHtml = opts.mates.length > 0
      ? '<div class="ccms-mates">' +
          '<div class="ccms-mates-label">同桌賓客（共 ' + opts.mates.length + ' 位記錄）：</div>' +
          '<div class="ccms-mates-chips">' +
            opts.mates.map(m => {
              const isSelf = opts.highlightName && m.name === opts.highlightName;
              return '<span class="ccms-chip' + (isSelf ? ' is-self' : '') + '">' +
                escapeHtml(m.name) + (m.note ? ' · ' + escapeHtml(m.note) : '') + '</span>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    return (
      '<div class="ccms-band-card">' +
        '<div class="ccms-band-top">' +
          '<div>' +
            '<div class="ccms-badges">' +
              '<span class="ccms-badge-primary">' + (opts.tableId === '主桌' ? '主桌' : escapeHtml(opts.tableId) + ' 號桌') + '</span>' +
              '<span class="ccms-badge-group">' + escapeHtml(opts.groupName || '親友桌') + '</span>' +
              (opts.note ? '<span class="ccms-badge-group">備註：' + escapeHtml(opts.note) + '</span>' : '') +
            '</div>' +
            '<div class="ccms-headline">' + opts.headline + '</div>' +
            '<p class="ccms-hint">位置指引：' + escapeHtml(getDirectionHint(opts.tableId)) + '</p>' +
          '</div>' +
          '<button type="button" data-clear-seat class="ccms-close-btn">清除</button>' +
        '</div>' +
        matesHtml +
        opts.extraHtml +
      '</div>'
    );
  }

  function clearSeatSelection() {
    state.selectedTableId = null;
    state.searchQuery = '';
    const input = document.getElementById('ccms-search-input');
    const clearBtn = document.getElementById('ccms-clear-btn');
    if (input) input.value = '';
    if (clearBtn) clearBtn.classList.add('ccms-hidden');
    renderFloorPlanTables();
    renderSeatResult();
  }

  function selectFacility(fac) {
    document.querySelectorAll('.ccms-fac-node').forEach(node => {
      if (fac === 'all') {
        node.style.opacity = '1'; node.style.filter = '';
      } else if (node.getAttribute('data-fac') === fac) {
        node.style.opacity = '1'; node.style.filter = 'url(#ccmsGlowGold)';
      } else {
        node.style.opacity = '0.32'; node.style.filter = '';
      }
    });
    const card = document.getElementById('ccms-fac-card');
    if (!card) return;
    if (fac === 'all' || !state.facilities[fac]) {
      card.classList.add('ccms-hidden');
    } else {
      document.getElementById('ccms-fac-title').textContent = state.facilities[fac].title;
      document.getElementById('ccms-fac-desc').textContent = state.facilities[fac].desc;
      card.classList.remove('ccms-hidden');
    }
  }

  function applySeatingVisibility() {
    const sec = document.getElementById('seating');
    const toggleRow = document.getElementById('ccms-map-toggle-row');
    const toggleBtn = document.getElementById('ccms-toggle-map');
    const mapWrap = document.getElementById('ccms-map-wrap');
    const foot = document.getElementById('ccms-seating-footer');
    const showSeating = parseBool(state.settings.show_seating_section, true);
    const showMap = parseBool(state.settings.show_floorplan_map, true);
    const mapVisible = showMap && state.mapExpanded;
    if (sec) sec.classList.toggle('ccms-hidden', !showSeating);
    if (toggleRow) toggleRow.classList.toggle('ccms-hidden', !showMap);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', mapVisible ? 'true' : 'false');
      toggleBtn.textContent = mapVisible ? '收起 29 桌平面圖' : '展開 29 桌平面圖';
    }
    if (mapWrap) mapWrap.classList.toggle('ccms-hidden', !mapVisible);
    if (foot) foot.classList.toggle('ccms-hidden', !mapVisible);

    const tEl = document.getElementById('ccms-map-title');
    if (tEl && state.settings.seating_map_title) tEl.textContent = state.settings.seating_map_title;
    const hEl = document.getElementById('ccms-footer-hint');
    if (hEl && state.settings.seating_footer_hint) hEl.textContent = state.settings.seating_footer_hint;
    const sEl = document.getElementById('ccms-footer-summary');
    if (sEl && state.settings.seating_footer_summary) sEl.textContent = state.settings.seating_footer_summary;
  }

  // ==================== DEMO BAR & RSVP ====================
  function mountDemoSwitcher() {
    if (CFG.SHOW_DEMO_SWITCHER !== true) return;
    if (new URLSearchParams(window.location.search).get('preview_shot') === '1') return;
    const curSlug = String(CFG.TEMPLATE_ID || CFG.CLIENT_SLUG || '').trim();
    const idx = Math.max(0, CARD_CATALOG.findIndex(c => c.slug === curSlug));
    const cur = CARD_CATALOG[idx] || { slug: curSlug, title: curSlug };
    const prev = CARD_CATALOG[(idx - 1 + CARD_CATALOG.length) % CARD_CATALOG.length];
    const next = CARD_CATALOG[(idx + 1) % CARD_CATALOG.length];

    const bar = document.createElement('nav');
    bar.className = 'ccms-demo-bar';
    bar.setAttribute('aria-label', '版型展示切換');
    bar.innerHTML =
      '<a class="ccms-demo-link" href="../../catalog/">全部 28 款</a>' +
      '<span class="ccms-demo-sep"></span>' +
      '<a class="ccms-demo-link" href="../' + escapeHtml(prev.slug) + '/" aria-label="上一款">◀</a>' +
      '<span class="ccms-demo-label">' + escapeHtml(cur.title) + '</span>' +
      '<a class="ccms-demo-link" href="../' + escapeHtml(next.slug) + '/" aria-label="下一款">▶</a>';
    document.body.appendChild(bar);

    const visibleHero = Array.from(document.querySelectorAll('.hero, .hero-desktop, .hero-mobile')).find(el => el.offsetHeight > 0);
    const syncBar = () => {
      const heroH = visibleHero ? visibleHero.offsetHeight : 640;
      const threshold = Math.max(220, heroH * 0.5);
      bar.classList.toggle('is-visible', window.scrollY > threshold);
    };
    syncBar();
    window.addEventListener('scroll', syncBar, { passive: true });
    window.addEventListener('resize', syncBar, { passive: true });
  }

  function wireRsvpForm() {
    const form = document.getElementById('rsvpForm');
    if (!form) return;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const formId = String(state.settings.rsvp_formspree_id || '').trim();
      if (!formId || formId === 'YOUR_FORM_ID') {
        showToast('已進入展示模式！正式使用時於 Google 試算表填入 rsvp_formspree_id 即可收件。');
        return;
      }
      try {
        const resp = await fetch('https://formspree.io/f/' + encodeURIComponent(formId), {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        showToast('感謝您的回覆，我們婚禮當天見！');
        form.reset();
      } catch (err) {
        showToast('傳送失敗，請稍後再試一次。');
      }
    });
  }

  // ==================== DATA LOADERS ====================
  function applyPayload(data) {
    if (!data || typeof data !== 'object') return;
    if (data.settings) state.settings = Object.assign({}, state.settings, data.settings);
    if (data.facilities) state.facilities = Object.assign({}, DEFAULT_FACILITIES, data.facilities);
    if (Array.isArray(data.tables)) {
      const byId = {};
      data.tables.forEach(tb => { if (tb && tb.id) byId[String(tb.id)] = tb; });
      state.tables = TABLE_COORDS.map(base => byId[base.id]
        ? Object.assign({}, base, { customGroup: byId[base.id].group || base.defaultGroup, customArea: byId[base.id].area || '' })
        : Object.assign({}, base)
      );
    }
    if (Array.isArray(data.guests)) state.guests = data.guests;
    hydrateCardContent(data);
    applySeatingVisibility();
    renderFloorPlanTables();
    renderSeatResult();
  }

  async function loadFromGoogleSheet(sheetId) {
    const tabs = ['網站設定', '婚禮流程', '婚禮亮點', '場地設施', '桌次定義', '賓客名單'];
    const settled = await Promise.allSettled(tabs.map(tab => fetchSheetTabCsv(sheetId, tab)));
    if (!settled.some(r => r.status === 'fulfilled')) {
      showToast('無法讀取指定試算表，請確認權限為「知道連結的使用者皆可檢視」。');
      return;
    }
    const payload = {};
    if (settled[0].status === 'fulfilled' && settled[0].value.length > 1) {
      payload.settings = {};
      settled[0].value.slice(1).forEach(r => {
        const k = String(r[0] || '').trim();
        if (k) payload.settings[k] = r[1] !== undefined ? String(r[1]).trim() : '';
      });
    }
    if (settled[1].status === 'fulfilled' && settled[1].value.length > 1) {
      payload.schedule = settled[1].value.slice(1)
        .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
        .map(r => ({ zh: String(r[0] || '').trim(), en: String(r[1] || '').trim(), time: String(r[2] || '').trim() }));
    }
    if (settled[3].status === 'fulfilled' && settled[3].value.length > 1) {
      payload.facilities = {};
      settled[3].value.slice(1).forEach(r => {
        const code = String(r[0] || '').trim();
        const title = String(r[1] || '').trim();
        if (code && title) payload.facilities[code] = { title, desc: String(r[2] || '').trim() };
      });
    }
    if (settled[4].status === 'fulfilled' && settled[4].value.length > 1) {
      payload.tables = settled[4].value.slice(1).filter(r => String(r[0] || '').trim()).map(r => ({
        id: String(r[0] || '').trim(), group: String(r[1] || '').trim(), area: String(r[2] || '').trim()
      }));
    }
    if (settled[5].status === 'fulfilled' && settled[5].value.length > 1) {
      payload.guests = settled[5].value.slice(1)
        .filter(r => String(r[0] || '').trim() && String(r[1] || '').trim())
        .map(r => ({ name: String(r[0] || '').trim(), table: String(r[1] || '').trim(), group: String(r[2] || '').trim(), note: String(r[3] || '').trim() }));
    }
    applyPayload(payload);
  }

  async function loadFromJsonUrl(url) {
    try {
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      applyPayload(await resp.json());
    } catch (err) {
      // Quietly fall back to defaults
    }
  }

  function init() {
    // Auto dark-background detection fallback in case data-card-dark was omitted
    try {
      const bg = getComputedStyle(document.body).backgroundColor;
      const m = bg && bg.match(/\d+/g);
      if (m && m.length >= 3) {
        const lum = 0.299 * Number(m[0]) + 0.587 * Number(m[1]) + 0.114 * Number(m[2]);
        if (lum < 90) document.body.setAttribute('data-card-dark', 'true');
      }
    } catch (err) { /* ignore */ }

    injectSeatingSection();
    applySeatingVisibility();
    renderFloorPlanTables();
    wireRsvpForm();
    mountDemoSwitcher();

    const params = new URLSearchParams(window.location.search);
    const dataUrl = String(CFG.DATA_URL || '').trim();
    const sheetId = extractSheetId(params.get('sheet') || CFG.SHEET_ID || '');
    const apiUrl = String(params.get('api') || CFG.GAS_API_URL || '').trim();

    if (sheetId) loadFromGoogleSheet(sheetId);
    else if (dataUrl) loadFromJsonUrl(dataUrl);
    else if (/^https:\/\//i.test(apiUrl)) loadFromJsonUrl(apiUrl);

    // Live Wedding Studio postMessage bridge
    window.addEventListener('message', ev => {
      if (ev.origin !== window.location.origin && window.location.protocol !== 'file:') return;
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'WEDDING_STUDIO_PREVIEW' && msg.payload) {
        applyPayload(msg.payload);
      }
    });
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'WEDDING_PREVIEW_READY', slug: CFG.CLIENT_SLUG || 'card' }, '*');
      }
    } catch (err) { /* ignore */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
