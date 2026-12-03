/**
 * Shared Editorial CMS & Theme-Adaptive 29-Table Floor Plan Engine
 * Powers the 5 redesigned Collection 2 templates:
 *   cinematic / minimal / nature / romantic / vintage
 */
(function () {
  'use strict';

  const EDITORIAL_THEMES = [
    { slug: 'cinematic', label: '日光寬銀幕' },
    { slug: 'minimal', label: '極簡相框' },
    { slug: 'nature', label: '霧面花園' },
    { slug: 'romantic', label: '柔焦絲緞' },
    { slug: 'vintage', label: '古典香檳金' }
  ];
  const MOTION_THEMES = [
    { slug: 'mg-aurora', label: '彌散極光玻璃' },
    { slug: 'mg-lineart', label: '一筆畫細線誌' },
    { slug: 'mg-bauhaus', label: '包浩斯幾何海報' },
    { slug: 'mg-collage', label: '雜誌剪貼拼貼' },
    { slug: 'mg-celboil', label: '逐格手繪插畫' },
    { slug: 'mg-liquid', label: '液態波浪流光' },
    { slug: 'mg-pixel', label: '8-bit 像素冒險' },
    { slug: 'mg-paperclip', label: '貼紙圖鑑指南' }
  ];
  const VALID_SET = new Set([...EDITORIAL_THEMES, ...MOTION_THEMES].map(x => x.slug));

  const CFG = (typeof window !== 'undefined' && window.WEDDING_CONFIG) ? window.WEDDING_CONFIG : {};

  // Support legacy ?theme=<name> deep links on cinematic-demo cleanly
  (function handleLegacyThemeQuery() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qt = String(params.get('theme') || '').trim().toLowerCase();
      if (CFG.CLIENT_SLUG === 'cinematic-demo' && VALID_SET.has(qt) && qt !== 'cinematic') {
        window.location.replace('../' + qt + '/');
      }
    } catch (err) { /* ignore */ }
  })();

  const ASSET_BASE = String(CFG.ASSET_BASE || '../../assets/web/').replace(/\/?$/, '/');

  const DEFAULT_SETTINGS = {
    site_title: '周晟安 ＆ 白清枚婚禮邀請｜Cheng-An & Qing-Mei',
    couple_title: 'Cheng-An & Qing-Mei',
    couple_title_zh: '周晟安 ＆ 白清枚',
    couple_title_en: 'Cheng-An & Qing-Mei',
    wedding_date: '2027 年 10 月 16 日（六）',
    wedding_datetime: '2027-10-16T12:00:00+08:00',
    venue_name: '沐光花園酒店',
    venue_hall: '三樓 晴空廳',
    venue_address: '台北市信義區松仁路 888 號（示範場地）',
    traffic_mrt_desc: '捷運象山站 1 號出口步行約 6 分鐘；館內地下室備有貴賓平面車位，離場前請至三樓接待桌消磁折抵（示範資訊）。',
    map_url: 'https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%8C%97%E5%B8%82%E4%BF%A1%E7%BE%A9%E5%8D%80',
    photo_hero: '',
    hero_video_url: '',
    gallery_photos: '',
    story_zh: '認識第七年，我們決定在明年秋天請大家吃頓午飯。沒有準備繁瑣的儀式，主要是想把平時照顧我們的長輩、還有好久沒見的朋友聚在一起，好好聊聊天、喝杯酒。十月十六日中午，我們在沐光花園酒店三樓等大家。',
    story_en: 'Seven years in, we are gathering our favorite people for an autumn luncheon in Taipei. Nothing overly formal—just good food, warm company, and a toast together on October 16, 2027.',
    dress_code_zh: '米白、香檳、淺卡其或深灰正裝',
    dress_code_en: 'Ivory, champagne, taupe, or charcoal attire',
    rsvp_formspree_id: '',
    rsvp_max_guests: '4',
    show_highlights_section: 'TRUE',
    show_rsvp_section: 'TRUE',
    show_wishes_section: 'TRUE',
    show_seating_section: 'TRUE',
    show_floorplan_map: 'TRUE',
    show_tablemates: 'TRUE',
    seating_map_title: '晴空廳 · 直線紅毯 29 桌（不含 4 號、27 號）',
    seating_footer_hint: '點選圓桌可查看同桌名單，點選區塊可查看設施說明',
    seating_footer_summary: '共 29 桌（主桌＋左 14 桌＋右 14 桌）',
    bgm_url: '',
    closing_meta: '2027 年 10 月 16 日 · 沐光花園酒店'
  };

  const DEFAULT_SCHEDULE = [
    { zh: '迎賓茶敘', en: 'Welcome Drinks', time: '11:30' },
    { zh: '親友入席', en: 'Guest Seating', time: '12:00' },
    { zh: '午宴開席', en: 'Luncheon Service', time: '12:30' },
    { zh: '送客合影', en: 'Farewell Photos', time: '14:30' }
  ];

  const DEFAULT_HIGHLIGHTS = [
    {
      title: '迎賓娃娃機',
      titleEn: 'Claw Machine',
      desc: '送客門旁邊擺了娃娃機，現場工作人員備有免費代幣，迎賓時可以先去試試手氣。',
      descEn: 'Free tokens available at reception by the exit doors during cocktail hour.',
      facilityId: 'claw',
      btnText: '在平面圖標示位置',
      btnTextEn: 'Locate on map'
    },
    {
      title: '即拍即印拍貼機',
      titleEn: 'Photo Booth',
      desc: '前廳右側設有拍貼機，除了現場合照，也能直接挑選手機裡的照片上傳列印帶走。',
      descEn: 'Snap portraits on-site or print favorites straight from your phone.',
      facilityId: 'photobooth',
      btnText: '在平面圖標示位置',
      btnTextEn: 'Locate on map'
    },
    {
      title: '兒童遊戲角',
      titleEn: 'Kids Play Corner',
      desc: '主廳右後方鋪設了軟墊遊戲區，現場有陪玩姊姊協助照看，帶小朋友來的爸媽可以安心用餐。',
      descEn: 'Soft-mat play area in the hall staffed with friendly attendants.',
      facilityId: 'kids',
      btnText: '在平面圖標示位置',
      btnTextEn: 'Locate on map'
    }
  ];

  const DEFAULT_FACILITIES = {
    claw: { title: '迎賓娃娃機（前廳左上、送客門旁）', desc: '現場工作人員備有免費代幣，迎賓酒會時即可開夾。' },
    photobooth: { title: '即拍即印拍貼機（前廳右下方）', desc: '支援現場合照與手機選圖上傳免費列印。' },
    kids: { title: '兒童遊戲角（主廳右後方）', desc: '軟墊安全空間，有陪玩姊姊協助照看小朋友。' },
    bar: { title: '迎賓酒會吧檯與茶點（前廳右上方）', desc: '11:30 準時開放，備有無酒精特調、氣泡酒與輕食小點。' },
    reception: { title: '男女方接待桌（前廳左側）', desc: '辦理禮金簽到、領取喜餅與停車折抵消磁。' },
    backdrop: { title: '拍照背板區（前廳正中下方）', desc: '婚宴開場前與送客時段歡迎自由合影留念。' }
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
  ];

  const DEFAULT_WISHES = [
    { name: '封硯 ＆ 桑鹿', text: '祝晟安跟清枚新婚快樂，10/16 晴空廳不見不散！', time: '2027-10-01' },
    { name: '段休冥 ＆ 鹿鳴于', text: '從江城一路走到紅毯，當天一定準時到場舉杯祝賀！', time: '2027-10-03' },
    { name: '容遇太奶奶', text: '祝兩位琴瑟和鳴、歲歲安穩喜樂。', time: '2027-10-05' }
  ];

  const I18N = {
    zh: {
      addToCalendar: '加入行事曆',
      openMaps: 'Google 地圖路線',
      viewOnMap: '在平面圖標示位置',
      nameLabel: '姓名',
      guestsLabel: '出席人數',
      noteLabel: '備註或飲食需求',
      sendBtn: '送出回覆',
      success: '已收到您的出席回覆，當天見。',
      error: '送出失敗，請稍後再試。',
      rsvpDemo: '目前為展示範例模式，上線時於試算表填入 rsvp_formspree_id 即可收件。',
      countdownDays: '天',
      countdownHours: '時',
      countdownMin: '分',
      countdownSec: '秒',
      eternity: '就在今天',
      langSwitch: 'EN'
    },
    en: {
      addToCalendar: 'Add to Calendar',
      openMaps: 'Directions',
      viewOnMap: 'Locate on map',
      nameLabel: 'Full Name',
      guestsLabel: 'Party Size',
      noteLabel: 'Dietary Notes',
      sendBtn: 'Confirm Attendance',
      success: 'Thank you, your RSVP is recorded.',
      error: 'Unable to send right now. Please try again.',
      rsvpDemo: 'Preview mode active. Add rsvp_formspree_id in Google Sheets to collect live RSVPs.',
      countdownDays: 'days',
      countdownHours: 'hrs',
      countdownMin: 'min',
      countdownSec: 'sec',
      eternity: 'Today',
      langSwitch: '中文'
    }
  };

  const state = {
    lang: 'zh',
    settings: Object.assign({}, DEFAULT_SETTINGS),
    schedule: DEFAULT_SCHEDULE.slice(),
    highlights: DEFAULT_HIGHLIGHTS.slice(),
    facilities: Object.assign({}, DEFAULT_FACILITIES),
    tables: TABLE_COORDS.map(tb => Object.assign({}, tb)),
    guests: DEFAULT_GUESTS.slice(),
    wishes: DEFAULT_WISHES.slice(),
    selectedTableId: null,
    searchQuery: '',
    countdownTimer: null,
    mapExpanded: false,
    slideTimer: null,
    rsvpAttending: true,
    rsvpGuests: 1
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

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || '';
  }

  function showToast(msg) {
    let el = document.getElementById('statusToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'statusToast';
      el.className = 'ecms-toast ecms-hidden';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('ecms-hidden');
    clearTimeout(window.__ecmsToast);
    window.__ecmsToast = setTimeout(() => el.classList.add('ecms-hidden'), 5000);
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

  // ==================== CONTENT HYDRATION ====================
  function bindAll() {
    const s = state.settings;
    const lang = state.lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    if (s.site_title) document.title = s.site_title;

    const coupleZh = s.couple_title_zh || s.couple_title || '周晟安 ＆ 白清枚';
    const coupleEn = s.couple_title_en || s.couple_title || 'Cheng-An & Qing-Mei';
    const coupleCurrent = lang === 'zh' ? coupleZh : coupleEn;

    document.querySelectorAll('[data-bind="couple"]').forEach(el => { el.textContent = coupleEn; });
    document.querySelectorAll('[data-bind="coupleZh"]').forEach(el => { el.textContent = coupleZh; });
    document.querySelectorAll('[data-bind="coupleEn"]').forEach(el => { el.textContent = coupleEn; });
    document.querySelectorAll('[data-bind="coupleCurrent"]').forEach(el => { el.textContent = coupleCurrent; });
    document.querySelectorAll('[data-bind="dateDisplay"]').forEach(el => { el.textContent = s.wedding_date || ''; });
    document.querySelectorAll('[data-bind="story"]').forEach(el => {
      el.textContent = (lang === 'zh' ? s.story_zh : s.story_en) || s.story_zh || '';
    });
    document.querySelectorAll('[data-bind="venueName"]').forEach(el => { el.textContent = s.venue_name || ''; });
    document.querySelectorAll('[data-bind="venueHall"]').forEach(el => { el.textContent = s.venue_hall || ''; });
    document.querySelectorAll('[data-bind="venueFull"]').forEach(el => {
      el.textContent = [s.venue_name, s.venue_hall].filter(Boolean).join(' · ');
    });
    document.querySelectorAll('[data-bind="venueAddress"]').forEach(el => { el.textContent = s.venue_address || ''; });
    document.querySelectorAll('[data-bind="venueTransport"]').forEach(el => { el.textContent = s.traffic_mrt_desc || ''; });
    document.querySelectorAll('[data-bind="dressCode"]').forEach(el => {
      el.textContent = (lang === 'zh' ? s.dress_code_zh : s.dress_code_en) || s.dress_code_zh || '';
    });
    document.querySelectorAll('[data-bind="footer"]').forEach(el => {
      el.textContent = s.closing_meta || coupleCurrent;
      if (CFG.SHOW_DEMO_SWITCHER === true && el.parentElement && !el.parentElement.querySelector('.ecms-demo-footer-note')) {
        const note = document.createElement('p');
        note.className = 'ecms-demo-footer-note';
        note.textContent = '本頁為公開示範版型，內含之姓名、場地、賓客名單與留言均為虛擬範例資料，非真實個資。';
        el.insertAdjacentElement('afterend', note);
      }
    });

    // Optional photo overrides when Sheet supplies custom URLs
    const customHero = normalizeImageUrl(s.photo_hero, '');
    const customGallery = String(s.gallery_photos || '').split(/[\n,]+/).map(x => normalizeImageUrl(x, '')).filter(Boolean);
    const defaultSlots = [
      ASSET_BASE + 'editorial-cinema.jpg',
      ASSET_BASE + 'editorial-studio.jpg',
      ASSET_BASE + 'gallery-1.jpg',
      ASSET_BASE + 'gallery-2.jpg',
      ASSET_BASE + 'gallery-3.jpg',
      ASSET_BASE + 'gallery-4.jpg'
    ];
    if (customHero || customGallery.length > 0) {
      document.querySelectorAll('[data-photo-slot]').forEach(img => {
        const idx = Number(img.getAttribute('data-photo-slot')) || 0;
        if (idx === 0 && customHero) img.src = customHero;
        else if (customGallery[idx - 1]) img.src = customGallery[idx - 1];
        else if (customHero && idx === 1) img.src = customHero;
        else img.src = defaultSlots[idx % defaultSlots.length];
      });
    }

    // Hero video option
    const heroVid = document.querySelector('[data-bind="heroVideo"]');
    const vidUrl = /^https:\/\//i.test(String(s.hero_video_url || '').trim()) ? s.hero_video_url.trim() : '';
    if (heroVid && vidUrl) {
      heroVid.src = vidUrl;
      heroVid.hidden = false;
    }

    // Schedule list / rows
    document.querySelectorAll('[data-bind="schedule"]').forEach(schedEl => {
      const mode = schedEl.getAttribute('data-schedule-mode') || 'list';
      if (mode === 'cards') {
        schedEl.innerHTML = state.schedule.map(item =>
          '<article class="sched-card">' +
            '<p class="sched-time">' + escapeHtml(item.time || '') + '</p>' +
            '<h3 class="sched-name">' + escapeHtml((lang === 'zh' ? item.zh : (item.en || item.zh)) || '') + '</h3>' +
            '<p class="sched-sub">' + escapeHtml(lang === 'zh' ? (item.en || '') : (item.zh || '')) + '</p>' +
          '</article>'
        ).join('');
      } else if (mode === 'leaders') {
        schedEl.innerHTML = state.schedule.map(item =>
          '<li class="menu-row">' +
            '<span class="menu-time">' + escapeHtml(item.time || '') + '</span>' +
            '<span class="menu-name">' + escapeHtml((lang === 'zh' ? item.zh : (item.en || item.zh)) || '') + '</span>' +
            '<span class="menu-dots" aria-hidden="true"></span>' +
            '<span class="menu-note">' + escapeHtml(lang === 'zh' ? (item.en || '') : (item.zh || '')) + '</span>' +
          '</li>'
        ).join('');
      } else {
        schedEl.innerHTML = state.schedule.map(item =>
          '<li><strong>' + escapeHtml(item.time || '') + '</strong><span>' +
          escapeHtml((lang === 'zh' ? item.zh : (item.en || item.zh)) || '') + '</span></li>'
        ).join('');
      }
    });

    // Highlights / venue amenities cards
    document.querySelectorAll('[data-bind="highlights"]').forEach(hlEl => {
      hlEl.innerHTML = state.highlights.map(item => {
        const title = (lang === 'zh' ? item.title : (item.titleEn || item.title)) || '';
        const desc = (lang === 'zh' ? item.desc : (item.descEn || item.desc)) || '';
        const btnText = (lang === 'zh' ? (item.btnText || t('viewOnMap')) : (item.btnTextEn || t('viewOnMap'))) || t('viewOnMap');
        const facId = String(item.facilityId || '').trim();
        return (
          '<article class="highlight-card">' +
            '<div>' +
              '<h3 class="highlight-title">' + escapeHtml(title) + '</h3>' +
              '<p class="highlight-desc">' + escapeHtml(desc) + '</p>' +
            '</div>' +
            (facId ? '<button type="button" class="highlight-btn" data-jump-fac="' + escapeHtml(facId) + '">' + escapeHtml(btnText) + '</button>' : '') +
          '</article>'
        );
      }).join('');
      hlEl.querySelectorAll('[data-jump-fac]').forEach(btn => {
        btn.addEventListener('click', () => {
          setMapExpanded(true);
          const seatingSec = document.getElementById('seating');
          if (seatingSec) seatingSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          selectFacility(btn.getAttribute('data-jump-fac'));
        });
      });
    });

    // Render calendar, mobile gallery, seating visibility & tap RSVP
    renderWeddingCalendar();
    initMobileGallery();
    syncMobileRsvpMax();

    // i18n labels
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const val = t(el.getAttribute('data-i18n'));
      if (val) el.textContent = val;
    });

    const langBtn = document.getElementById('langToggle');
    if (langBtn) langBtn.textContent = t('langSwitch');

    // Maps link
    document.querySelectorAll('#openMaps, [data-bind="openMaps"]').forEach(a => {
      const q = encodeURIComponent([s.venue_name, s.venue_address].filter(Boolean).join(' '));
      a.href = /^https:\/\//i.test(String(s.map_url || '').trim())
        ? s.map_url.trim()
        : ('https://www.google.com/maps/search/?api=1&query=' + q);
    });

    // RSVP guests dropdown
    const guestsSel = document.getElementById('guestsSelect');
    if (guestsSel) {
      const maxG = Math.max(1, Math.min(10, Number(s.rsvp_max_guests) || 4));
      guestsSel.innerHTML = '';
      for (let i = 1; i <= maxG; i++) {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = i === maxG ? (i + ' 位以上') : (i + ' 位');
        guestsSel.appendChild(opt);
      }
    }

    // Visibility toggles
    const hlSec = document.getElementById('highlights');
    if (hlSec) hlSec.classList.toggle('ecms-hidden', !parseBool(s.show_highlights_section, true));
    const seatSec = document.getElementById('seating');
    if (seatSec) seatSec.classList.toggle('ecms-hidden', !parseBool(s.show_seating_section, true));
    const rsvpSec = document.getElementById('rsvp');
    if (rsvpSec) rsvpSec.classList.toggle('ecms-hidden', !parseBool(s.show_rsvp_section, true));
    const wishSec = document.getElementById('wishes');
    if (wishSec) wishSec.classList.toggle('ecms-hidden', !parseBool(s.show_wishes_section, true));
    renderWishesList();
    const toggleRow = document.getElementById('editorial-map-toggle-row');
    const toggleBtn = document.getElementById('editorial-toggle-map');
    const mapBox = document.getElementById('map-scroll-box');
    const footBar = document.getElementById('seating-footer-bar');
    const showMap = parseBool(s.show_floorplan_map, true);
    const mapVisible = showMap && state.mapExpanded;
    if (toggleRow) toggleRow.classList.toggle('ecms-hidden', !showMap);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', mapVisible ? 'true' : 'false');
      toggleBtn.textContent = mapVisible ? '收起 29 桌平面圖' : '展開 29 桌平面圖';
    }
    if (mapBox) mapBox.classList.toggle('ecms-hidden', !mapVisible);
    if (footBar) footBar.classList.toggle('ecms-hidden', !mapVisible);

    const svgTitle = document.getElementById('svg-map-title');
    if (svgTitle && s.seating_map_title) svgTitle.textContent = s.seating_map_title;
    const fHint = document.getElementById('txt-seating-footer-hint');
    if (fHint && s.seating_footer_hint) fHint.textContent = s.seating_footer_hint;
    const fSum = document.getElementById('txt-seating-footer-summary');
    if (fSum && s.seating_footer_summary) fSum.textContent = s.seating_footer_summary;

    startCountdown();
    renderFloorPlanTables();
    renderSeatResult();
  }

  function startCountdown() {
    const box = document.getElementById('countdown');
    if (!box) return;
    const target = new Date(state.settings.wedding_datetime || '2027-10-16T12:00:00+08:00').getTime();
    if (Number.isNaN(target)) { box.innerHTML = ''; return; }

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        box.innerHTML = '<p class="countdown-done">' + escapeHtml(t('eternity')) + '</p>';
        if (state.countdownTimer) clearInterval(state.countdownTimer);
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const sec = Math.floor((diff % 60000) / 1000);
      const pad = n => String(n).padStart(2, '0');
      box.innerHTML =
        '<span class="cd-unit"><b>' + pad(d) + '</b><small>' + escapeHtml(t('countdownDays')) + '</small></span>' +
        '<span class="cd-unit"><b>' + pad(h) + '</b><small>' + escapeHtml(t('countdownHours')) + '</small></span>' +
        '<span class="cd-unit"><b>' + pad(m) + '</b><small>' + escapeHtml(t('countdownMin')) + '</small></span>' +
        '<span class="cd-unit"><b>' + pad(sec) + '</b><small>' + escapeHtml(t('countdownSec')) + '</small></span>';
    };
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    tick();
    state.countdownTimer = setInterval(tick, 1000);
  }

  function initHeroSlideshow() {
    if (state.slideTimer) clearInterval(state.slideTimer);
    const wraps = document.querySelectorAll('[data-hero-slideshow]');
    if (!wraps.length) return;
    const isPreviewShot = new URLSearchParams(window.location.search).get('preview_shot') === '1';
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    wraps.forEach(wrap => {
      const slides = Array.from(wrap.querySelectorAll('.slide'));
      if (slides.length <= 1) return;
      let idx = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      if (reduceMotion || isPreviewShot) return;
      state.slideTimer = setInterval(() => {
        const cur = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
        const nxt = (cur + 1) % slides.length;
        slides[cur].classList.remove('is-active');
        slides[nxt].classList.add('is-active');
      }, 4800);
    });
  }

  function renderWeddingCalendar() {
    const hosts = document.querySelectorAll('[data-wedding-calendar]');
    if (!hosts.length) return;
    const dt = new Date(state.settings.wedding_datetime || '2027-10-16T12:00:00+08:00');
    const year = Number.isNaN(dt.getTime()) ? 2027 : dt.getFullYear();
    const monthIdx = Number.isNaN(dt.getTime()) ? 9 : dt.getMonth();
    const targetDay = Number.isNaN(dt.getTime()) ? 16 : dt.getDate();
    const firstDow = new Date(year, monthIdx, 1).getDay();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const monthStr = String(monthIdx + 1).padStart(2, '0');
    const dows = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    let cells = dows.map(d => '<span class="ecms-cal-dow">' + d + '</span>').join('');
    for (let i = 0; i < firstDow; i++) {
      cells += '<span class="ecms-cal-day is-empty" aria-hidden="true"></span>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cls = d === targetDay ? 'ecms-cal-day is-wedding' : 'ecms-cal-day';
      const aria = d === targetDay ? ' aria-current="date"' : '';
      cells += '<span class="' + cls + '"' + aria + '>' + d + '</span>';
    }
    const label = state.lang === 'zh' ? '午宴日 · 12:00 入席' : 'Luncheon · 12:00';
    hosts.forEach(host => {
      host.innerHTML =
        '<div class="ecms-cal-card">' +
          '<div class="ecms-cal-top">' +
            '<span class="ecms-cal-ym">' + year + ' · ' + monthStr + '</span>' +
            '<span class="ecms-cal-badge">' + label + '</span>' +
          '</div>' +
          '<div class="ecms-cal-grid">' + cells + '</div>' +
          '<div id="countdown" class="ecms-countdown-row"></div>' +
        '</div>';
    });
  }

  function initMobileGallery() {
    document.querySelectorAll('[data-mobile-gallery]').forEach(gallery => {
      const track = gallery.querySelector('.ecms-carousel-track');
      const counter = gallery.querySelector('[data-gallery-counter]');
      const slides = track ? Array.from(track.querySelectorAll('.ecms-carousel-slide')) : [];
      if (!track || !counter || !slides.length) return;
      const updateCounter = () => {
        const w = slides[0].offsetWidth + 12;
        const idx = w > 0 ? Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / w))) : 0;
        counter.textContent = (idx + 1) + ' / ' + slides.length;
      };
      updateCounter();
      if (!track.dataset.boundCounter) {
        track.dataset.boundCounter = '1';
        track.addEventListener('scroll', updateCounter, { passive: true });
      }
    });
  }

  function syncMobileRsvpMax() {
    const stepVal = document.getElementById('rsvpGuestCountDisplay');
    const stepInput = document.getElementById('rsvpGuestInput');
    const maxG = Math.max(1, Math.min(10, Number(state.settings.rsvp_max_guests) || 4));
    if (state.rsvpGuests > maxG) state.rsvpGuests = maxG;
    if (stepVal) stepVal.textContent = state.rsvpGuests === maxG ? (state.rsvpGuests + ' 位以上') : (state.rsvpGuests + ' 位');
    if (stepInput) stepInput.value = state.rsvpAttending ? String(state.rsvpGuests) : '0';
  }

  function setMapExpanded(expanded) {
    state.mapExpanded = Boolean(expanded);
    const s = state.settings;
    const toggleBtn = document.getElementById('editorial-toggle-map');
    const mapBox = document.getElementById('map-scroll-box');
    const footBar = document.getElementById('seating-footer-bar');
    const showMap = parseBool(s.show_floorplan_map, true);
    const mapVisible = showMap && state.mapExpanded;
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', mapVisible ? 'true' : 'false');
      toggleBtn.textContent = mapVisible ? '收起 29 桌平面圖' : '展開 29 桌平面圖';
    }
    if (mapBox) mapBox.classList.toggle('ecms-hidden', !mapVisible);
    if (footBar) footBar.classList.toggle('ecms-hidden', !mapVisible);
  }

  function mountSeatingWidget() {
    const host = document.querySelector('[data-editorial-seating]');
    if (!host || host.querySelector('.ecms-seating-shell')) return;
    const demoSeatNote = CFG.SHOW_DEMO_SWITCHER === true
      ? '<p class="ecms-demo-note">※ 示範用虛擬名單：以下座位與姓名皆為虛構範例資料，僅供查詢展示，非真實個人資料。</p>'
      : '';
    host.innerHTML =
      '<div class="ecms-seating-shell">' +
        demoSeatNote +
        '<div class="ecms-search-bar">' +
          '<div class="ecms-input-wrap">' +
            '<input id="seat-search-input" type="text" placeholder="請輸入賓客姓名或桌號…" autocomplete="off" aria-label="搜尋賓客姓名或桌號" />' +
            '<button id="seat-clear-btn" type="button" class="ecms-clear-btn ecms-hidden" aria-label="清除搜尋">✕</button>' +
          '</div>' +
          '<button id="seat-search-btn" type="button" class="ecms-search-btn">查詢座位</button>' +
        '</div>' +
        '<div id="seat-result-card" aria-live="polite"></div>' +
        '<div id="facility-info-card" class="ecms-band-card is-facility ecms-hidden">' +
          '<div>' +
            '<div id="facility-info-title" class="ecms-headline"></div>' +
            '<p id="facility-info-desc" class="ecms-hint"></p>' +
          '</div>' +
          '<button type="button" id="fac-close-btn" class="ecms-close-btn">關閉</button>' +
        '</div>' +
        '<div id="editorial-map-toggle-row" class="ecms-map-toggle-row">' +
          '<button type="button" id="editorial-toggle-map" class="ecms-toggle-map-btn" aria-expanded="false">展開 29 桌平面圖</button>' +
        '</div>' +
        '<div id="map-scroll-box" class="ecms-map-wrap ecms-hidden">' +
          '<div class="ecms-map-inner">' +
            '<svg id="floorplan-svg" viewBox="0 0 600 660" role="img" aria-label="宴會廳 29 桌直線紅毯互動平面圖">' +
              '<text id="svg-map-title" x="300" y="15" text-anchor="middle" fill="var(--fp-stroke)" font-size="11" font-weight="600" letter-spacing="1">' +
                escapeHtml(state.settings.seating_map_title) +
              '</text>' +
              '<rect x="30" y="24" width="540" height="421" rx="6" fill="var(--fp-canvas)" stroke="var(--fp-stroke)" stroke-width="1.8" />' +
              '<rect x="30" y="445" width="540" height="192" rx="6" fill="var(--fp-foyer)" stroke="var(--fp-stroke)" stroke-width="1.4" stroke-dasharray="5 3" />' +
              '<line x1="30" y1="445" x2="108" y2="445" stroke="var(--fp-stroke)" stroke-width="2.6" />' +
              '<line x1="162" y1="445" x2="270" y2="445" stroke="var(--fp-stroke)" stroke-width="2.6" />' +
              '<line x1="330" y1="445" x2="570" y2="445" stroke="var(--fp-stroke)" stroke-width="2.6" />' +
              '<g><rect x="110" y="435" width="50" height="20" rx="2" fill="var(--fp-exit-bg)" stroke="var(--fp-exit-stroke)" stroke-width="1" />' +
              '<text x="135" y="448" text-anchor="middle" fill="var(--fp-exit-text)" font-size="9.5" font-weight="700">送客出口</text></g>' +
              '<rect x="215" y="34" width="170" height="44" rx="2" fill="var(--fp-stage)" stroke="var(--fp-stroke)" stroke-width="1.2" />' +
              '<text x="300" y="55" text-anchor="middle" fill="var(--fp-stage-text)" font-size="13" font-weight="600">主舞台 Stage</text>' +
              '<text x="300" y="70" text-anchor="middle" fill="var(--fp-stage-text)" opacity="0.78" font-size="9.5">7.32m × 3.66m</text>' +
              '<circle cx="192" cy="64" r="8" fill="var(--fp-main)" stroke="var(--fp-main-stroke)" stroke-width="1.4" />' +
              '<text x="164" y="67" text-anchor="end" fill="var(--fp-stroke)" font-size="10" font-weight="600">香檳塔</text>' +
              '<rect x="282" y="146" width="36" height="306" rx="2" fill="var(--fp-aisle)" opacity="0.92" />' +
              '<text x="300" y="295" text-anchor="middle" fill="var(--fp-aisle-text)" font-size="11" font-weight="600" writing-mode="tb">直線紅毯</text>' +
              '<g><path d="M300 486 L300 456 M293 464 L300 455 L307 464" stroke="var(--fp-stroke)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />' +
              '<text x="300" y="499" text-anchor="middle" fill="var(--fp-stroke)" font-size="10" font-weight="700">宴會廳入口</text></g>' +
              '<g class="ecms-fac-node" data-facility="kids">' +
                '<rect x="404" y="380" width="156" height="54" rx="4" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" stroke-dasharray="4 2" />' +
                '<text x="482" y="403" text-anchor="middle" fill="var(--fp-fac-text)" font-size="12" font-weight="700">兒童遊戲區</text>' +
                '<text x="482" y="420" text-anchor="middle" fill="var(--fp-fac-text)" opacity="0.82" font-size="9.5">7.20m × 3.45m · 陪玩照看</text>' +
              '</g>' +
              '<g class="ecms-fac-node" data-facility="reception">' +
                '<rect x="40" y="502" width="54" height="82" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="67" y="538" text-anchor="middle" fill="var(--fp-fac-text)" font-size="10.5" font-weight="700">男女方</text>' +
                '<text x="67" y="554" text-anchor="middle" fill="var(--fp-fac-text)" font-size="10.5" font-weight="700">接待桌</text>' +
              '</g>' +
              '<g><path d="M116 648 L116 618 M110 626 L116 617 L122 626" stroke="var(--fp-stroke)" stroke-width="2" fill="none" stroke-linecap="round" />' +
              '<text x="142" y="630" text-anchor="start" fill="var(--fp-stroke)" font-size="10" font-weight="600">梯廳入口</text></g>' +
              '<g class="ecms-fac-node" data-facility="claw">' +
                '<rect x="166" y="458" width="84" height="36" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="208" y="480" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11" font-weight="700">娃娃機台</text>' +
              '</g>' +
              '<g><rect x="196" y="504" width="66" height="32" rx="3" fill="var(--fp-table)" stroke="var(--fp-table-stroke)" stroke-width="1.2" />' +
              '<text x="229" y="524" text-anchor="middle" fill="var(--fp-table-text)" font-size="10" font-weight="600">座位看板</text></g>' +
              '<g class="ecms-fac-node" data-facility="backdrop">' +
                '<rect x="242" y="588" width="118" height="38" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="301" y="611" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11" font-weight="700">拍照背板區</text>' +
              '</g>' +
              '<g class="ecms-fac-node" data-facility="bar">' +
                '<rect x="356" y="458" width="96" height="36" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="404" y="480" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11" font-weight="700">酒會吧檯</text>' +
                '<rect x="466" y="464" width="88" height="44" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.2" />' +
                '<text x="510" y="490" text-anchor="middle" fill="var(--fp-fac-text)" font-size="10.5" font-weight="700">迎賓小點</text>' +
              '</g>' +
              '<g class="ecms-fac-node" data-facility="photobooth">' +
                '<rect x="396" y="566" width="114" height="46" rx="3" fill="var(--fp-fac-bg)" stroke="var(--fp-fac-stroke)" stroke-width="1.4" />' +
                '<text x="453" y="593" text-anchor="middle" fill="var(--fp-fac-text)" font-size="11.5" font-weight="700">拍貼區</text>' +
              '</g>' +
              '<g id="svg-tables-layer"></g>' +
            '</svg>' +
          '</div>' +
        '</div>' +
        '<div id="seating-footer-bar" class="ecms-seating-footer ecms-hidden">' +
          '<span id="txt-seating-footer-hint">' + escapeHtml(state.settings.seating_footer_hint) + '</span>' +
          '<span id="txt-seating-footer-summary">' + escapeHtml(state.settings.seating_footer_summary) + '</span>' +
        '</div>' +
      '</div>';

    const input = document.getElementById('seat-search-input');
    const searchBtn = document.getElementById('seat-search-btn');
    const clearBtn = document.getElementById('seat-clear-btn');
    const toggleMapBtn = document.getElementById('editorial-toggle-map');
    if (toggleMapBtn) {
      toggleMapBtn.addEventListener('click', () => setMapExpanded(!state.mapExpanded));
    }
    const runSearch = () => {
      state.searchQuery = input ? input.value : '';
      if (clearBtn) clearBtn.classList.toggle('ecms-hidden', !state.searchQuery.trim());
      renderSeatResult();
    };
    if (input) {
      input.addEventListener('input', runSearch);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
    }
    if (searchBtn) searchBtn.addEventListener('click', runSearch);
    if (clearBtn) clearBtn.addEventListener('click', clearSeatSelection);

    const facClose = document.getElementById('fac-close-btn');
    if (facClose) facClose.addEventListener('click', () => selectFacility('all'));
    host.querySelectorAll('.ecms-fac-node').forEach(node => {
      node.addEventListener('click', () => selectFacility(node.getAttribute('data-facility')));
    });
  }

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

  function renderFloorPlanTables() {
    const layer = document.getElementById('svg-tables-layer');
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
        const input = document.getElementById('seat-search-input');
        const clearBtn = document.getElementById('seat-clear-btn');
        if (input) input.value = '';
        if (clearBtn) clearBtn.classList.add('ecms-hidden');
        renderFloorPlanTables();
        renderSeatResult();
      });

      if (isSelected) {
        const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        halo.setAttribute('cx', tb.x); halo.setAttribute('cy', tb.y); halo.setAttribute('r', tb.r + 7);
        halo.setAttribute('fill', 'none'); halo.setAttribute('stroke', 'var(--fp-active-ring)'); halo.setAttribute('stroke-width', '3');
        halo.setAttribute('class', 'ecms-halo');
        g.appendChild(halo);
      }

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', tb.x); circle.setAttribute('cy', tb.y); circle.setAttribute('r', tb.r);
      if (isSelected) {
        circle.setAttribute('fill', 'var(--fp-active)'); circle.setAttribute('stroke', 'var(--fp-active-ring)');
        circle.setAttribute('stroke-width', '2.6');
      } else if (isMain) {
        circle.setAttribute('fill', 'var(--fp-main)'); circle.setAttribute('stroke', 'var(--fp-main-stroke)'); circle.setAttribute('stroke-width', '1.8');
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
    const container = document.getElementById('seat-result-card');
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
          '<div class="ecms-band-card">' +
            '<div class="ecms-headline">找不到「' + escapeHtml(state.searchQuery) + '」的座位資料</div>' +
            '<p class="ecms-hint">請確認姓名或桌號是否正確，或直接點選下方平面圖圓桌查看名單。</p>' +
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
        ? '<div class="ecms-other-matches"><span>其他符合結果：</span>' +
            matches.map(m =>
              '<button type="button" class="ecms-match-link" data-match-table="' + escapeHtml(m.table) + '" data-match-name="' + escapeHtml(m.name) + '">' +
              escapeHtml(m.name) + '（' + (m.table === '主桌' ? '主桌' : escapeHtml(m.table) + '桌') + '）</button>'
            ).join('') + '</div>'
        : '';

      container.innerHTML = buildSeatCard({
        headline: escapeHtml(primary.name) + ' 您好，您的座位在 ' + label,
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
        const input = document.getElementById('seat-search-input');
        if (input) input.value = state.searchQuery;
        renderSeatResult();
      });
    });
  }

  function buildSeatCard(opts) {
    const matesHtml = opts.mates.length > 0
      ? '<div class="ecms-mates">' +
          '<div class="ecms-mates-label">同桌賓客（共 ' + opts.mates.length + ' 位記錄）：</div>' +
          '<div class="ecms-mates-chips">' +
            opts.mates.map(m => {
              const isSelf = opts.highlightName && m.name === opts.highlightName;
              return '<span class="ecms-chip' + (isSelf ? ' is-self' : '') + '">' +
                escapeHtml(m.name) + (m.note ? ' · ' + escapeHtml(m.note) : '') + '</span>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    return (
      '<div class="ecms-band-card">' +
        '<div class="ecms-band-top">' +
          '<div>' +
            '<div class="ecms-badges">' +
              '<span class="ecms-badge-primary">' + (opts.tableId === '主桌' ? '主桌' : escapeHtml(opts.tableId) + ' 號桌') + '</span>' +
              '<span class="ecms-badge-group">' + escapeHtml(opts.groupName || '親友桌') + '</span>' +
              (opts.note ? '<span class="ecms-badge-group">備註：' + escapeHtml(opts.note) + '</span>' : '') +
            '</div>' +
            '<div class="ecms-headline">' + opts.headline + '</div>' +
            '<p class="ecms-hint">位置指引：' + escapeHtml(getDirectionHint(opts.tableId)) + '</p>' +
          '</div>' +
          '<button type="button" data-clear-seat class="ecms-close-btn">清除</button>' +
        '</div>' +
        matesHtml +
        opts.extraHtml +
      '</div>'
    );
  }

  function clearSeatSelection() {
    state.selectedTableId = null;
    state.searchQuery = '';
    const input = document.getElementById('seat-search-input');
    const clearBtn = document.getElementById('seat-clear-btn');
    if (input) input.value = '';
    if (clearBtn) clearBtn.classList.add('ecms-hidden');
    renderFloorPlanTables();
    renderSeatResult();
  }

  function selectFacility(fac) {
    document.querySelectorAll('.ecms-fac-node').forEach(node => {
      if (fac === 'all') node.style.opacity = '1';
      else if (node.getAttribute('data-facility') === fac) node.style.opacity = '1';
      else node.style.opacity = '0.3';
    });
    const card = document.getElementById('facility-info-card');
    if (!card) return;
    if (fac === 'all' || !state.facilities[fac]) {
      card.classList.add('ecms-hidden');
    } else {
      document.getElementById('facility-info-title').textContent = state.facilities[fac].title;
      document.getElementById('facility-info-desc').textContent = state.facilities[fac].desc;
      card.classList.remove('ecms-hidden');
    }
  }

  // ==================== LIGHTBOX, CALENDAR, RSVP, DEMO SWITCHER ====================
  function wireInteractions() {
    // Language toggle
    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        state.lang = state.lang === 'zh' ? 'en' : 'zh';
        bindAll();
      });
    }

    // Native .ics calendar download
    const calBtn = document.getElementById('addToCalendar');
    if (calBtn) {
      calBtn.addEventListener('click', () => {
        const start = new Date(state.settings.wedding_datetime || '2027-10-16T12:00:00+08:00');
        const end = new Date(start.getTime() + 3.5 * 3600000);
        const fmt = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
        const summary = (state.settings.couple_title_en || state.settings.couple_title || 'Wedding') + ' Wedding';
        const loc = [state.settings.venue_name, state.settings.venue_address].filter(Boolean).join(' ');
        const ics = [
          'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WeddingStudio//ZH-TW//EN',
          'BEGIN:VEVENT', 'UID:' + start.getTime() + '@wedding',
          'DTSTAMP:' + fmt(new Date()), 'DTSTART:' + fmt(start), 'DTEND:' + fmt(end),
          'SUMMARY:' + summary, 'LOCATION:' + loc, 'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'wedding.ics';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

    // Lightbox for gallery images
    let dlg = document.getElementById('photoLightbox');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'photoLightbox';
      dlg.className = 'ecms-lightbox';
      dlg.setAttribute('aria-label', '照片放大檢視');
      dlg.innerHTML =
        '<div class="ecms-lightbox-frame">' +
          '<button type="button" id="lightboxClose" class="ecms-lightbox-close" aria-label="關閉">✕</button>' +
          '<img id="lightboxImg" src="" alt="" />' +
        '</div>';
      document.body.appendChild(dlg);
    }
    const dlgImg = document.getElementById('lightboxImg');
    const dlgClose = document.getElementById('lightboxClose');
    if (dlgClose) dlgClose.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

    document.querySelectorAll('[data-lightbox]').forEach(img => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', () => {
        if (!dlgImg || typeof dlg.showModal !== 'function') return;
        dlgImg.src = img.src;
        dlgImg.alt = img.alt || '';
        dlg.showModal();
      });
    });

    // Mobile 1-Thumb Tap RSVP mounting
    const rsvpHost = document.querySelector('[data-mobile-rsvp]');
    if (rsvpHost && !rsvpHost.querySelector('#rsvpForm')) {
      rsvpHost.innerHTML =
        '<div class="ecms-rsvp-card">' +
          '<form id="rsvpForm" class="ecms-rsvp-form">' +
            '<div class="ecms-seg-row" role="group" aria-label="出席意願">' +
              '<button type="button" class="ecms-seg-btn is-active" data-attend="yes">準時出席</button>' +
              '<button type="button" class="ecms-seg-btn" data-attend="no">禮到人不到</button>' +
            '</div>' +
            '<input type="hidden" id="rsvpAttendInput" name="attendance" value="準時出席" />' +
            '<input type="hidden" id="rsvpGuestInput" name="guests" value="1" />' +
            '<div class="ecms-field">' +
              '<label for="rsvpNameInput">您的姓名</label>' +
              '<input id="rsvpNameInput" name="name" type="text" required placeholder="請輸入賓客姓名" autocomplete="name" />' +
            '</div>' +
            '<div class="ecms-field" id="rsvpStepperWrap">' +
              '<label>同行人數（含本人）</label>' +
              '<div class="ecms-stepper">' +
                '<button type="button" class="ecms-step-btn" id="rsvpStepMinus" aria-label="減少人數">−</button>' +
                '<span class="ecms-step-val" id="rsvpGuestCountDisplay">1 位</span>' +
                '<button type="button" class="ecms-step-btn" id="rsvpStepPlus" aria-label="增加人數">＋</button>' +
              '</div>' +
            '</div>' +
            '<div class="ecms-field" id="rsvpDietWrap">' +
              '<label>飲食備註（可點選或輸入）</label>' +
              '<div class="ecms-diet-chips" style="margin-bottom:8px;">' +
                '<button type="button" class="ecms-diet-chip" data-diet="全素">全素</button>' +
                '<button type="button" class="ecms-diet-chip" data-diet="蛋奶素">蛋奶素</button>' +
                '<button type="button" class="ecms-diet-chip" data-diet="兒童餐">兒童餐</button>' +
                '<button type="button" class="ecms-diet-chip" data-diet="不吃牛">不吃牛</button>' +
              '</div>' +
              '<input id="rsvpNotesInput" name="notes" type="text" placeholder="過敏食材或兒童座椅需求" />' +
            '</div>' +
            '<button type="submit" class="ecms-rsvp-submit" data-i18n="sendBtn">送出回覆</button>' +
          '</form>' +
        '</div>';

      const attendInput = document.getElementById('rsvpAttendInput');
      const stepperWrap = document.getElementById('rsvpStepperWrap');
      const dietWrap = document.getElementById('rsvpDietWrap');
      rsvpHost.querySelectorAll('[data-attend]').forEach(btn => {
        btn.addEventListener('click', () => {
          const isYes = btn.getAttribute('data-attend') === 'yes';
          state.rsvpAttending = isYes;
          rsvpHost.querySelectorAll('[data-attend]').forEach(b => b.classList.toggle('is-active', b === btn));
          if (attendInput) attendInput.value = isYes ? '準時出席' : '禮到人不到';
          if (stepperWrap) stepperWrap.classList.toggle('ecms-hidden', !isYes);
          if (dietWrap) dietWrap.classList.toggle('ecms-hidden', !isYes);
          syncMobileRsvpMax();
        });
      });

      const minusBtn = document.getElementById('rsvpStepMinus');
      const plusBtn = document.getElementById('rsvpStepPlus');
      if (minusBtn) minusBtn.addEventListener('click', () => {
        if (state.rsvpGuests > 1) state.rsvpGuests -= 1;
        syncMobileRsvpMax();
      });
      if (plusBtn) plusBtn.addEventListener('click', () => {
        const maxG = Math.max(1, Math.min(10, Number(state.settings.rsvp_max_guests) || 4));
        if (state.rsvpGuests < maxG) state.rsvpGuests += 1;
        syncMobileRsvpMax();
      });

      const notesInput = document.getElementById('rsvpNotesInput');
      rsvpHost.querySelectorAll('[data-diet]').forEach(chip => {
        chip.addEventListener('click', () => {
          const isActive = chip.classList.toggle('is-active');
          const picked = Array.from(rsvpHost.querySelectorAll('[data-diet].is-active')).map(c => c.getAttribute('data-diet'));
          if (notesInput) {
            notesInput.value = picked.join('、');
          } else if (isActive) {
            chip.classList.add('is-active');
          }
        });
      });
      syncMobileRsvpMax();
    }

    // Hero slideshow start
    initHeroSlideshow();

    // RSVP form
    const rsvpForm = document.getElementById('rsvpForm');
    if (rsvpForm) {
      rsvpForm.addEventListener('submit', async e => {
        e.preventDefault();
        const formId = String(state.settings.rsvp_formspree_id || '').trim();
        if (!formId || formId === 'YOUR_FORM_ID') {
          showToast(t('rsvpDemo'));
          return;
        }
        try {
          const resp = await fetch('https://formspree.io/f/' + encodeURIComponent(formId), {
            method: 'POST',
            body: new FormData(rsvpForm),
            headers: { Accept: 'application/json' }
          });
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          showToast(t('success'));
          rsvpForm.reset();
        } catch (err) {
          showToast(t('error'));
        }
      });
    }

    // Bottom Scroll-Activated Action Bar (strictly hidden on Hero screen & during preview_shot)
    const isPreviewShot = new URLSearchParams(window.location.search).get('preview_shot') === '1';
    if (!isPreviewShot && !document.getElementById('ecms-bottom-bar')) {
      const curTheme = String(CFG.THEME || document.body.getAttribute('data-theme') || '').trim();
      const drawerThemes = curTheme.startsWith('mg-') ? MOTION_THEMES : EDITORIAL_THEMES;
      const showDemo = CFG.SHOW_DEMO_SWITCHER === true;
      const bar = document.createElement('nav');
      bar.id = 'ecms-bottom-bar';
      bar.className = 'ecms-bottom-bar';
      bar.setAttribute('aria-label', '快捷導覽');
      bar.innerHTML =
        (showDemo
          ? '<div class="ecms-demo-drawer">' +
              '<a class="ecms-demo-pill" href="../../catalog/">全部 28 款</a>' +
              drawerThemes.map(item =>
                '<a class="ecms-demo-pill' + (item.slug === curTheme ? ' is-active' : '') + '" href="../' + item.slug + '/">' +
                  escapeHtml(item.label) +
                '</a>'
              ).join('') +
            '</div>'
          : '') +
        '<div class="ecms-bottom-pill">' +
          '<a class="ecms-bot-link" href="#seating">查座位</a>' +
          '<a class="ecms-bot-link is-primary" href="#rsvp">出席回覆</a>' +
          (showDemo
            ? '<button type="button" class="ecms-demo-toggle" id="ecms-demo-toggle" aria-expanded="false">換版型</button>'
            : '') +
        '</div>';
      document.body.appendChild(bar);

      const toggle = document.getElementById('ecms-demo-toggle');
      if (toggle) {
        toggle.addEventListener('click', () => {
          const open = bar.classList.toggle('is-open');
          toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }

      const heroEl = document.querySelector('.m-hero');
      const syncBottomBar = () => {
        const threshold = heroEl ? Math.max(240, heroEl.offsetHeight * 0.55) : 320;
        bar.classList.toggle('is-visible', window.scrollY > threshold);
      };
      syncBottomBar();
      window.addEventListener('scroll', syncBottomBar, { passive: true });
    }
  }

  function renderWishesList() {
    const listEl = document.getElementById('ecms-wishes-list');
    if (!listEl) return;
    listEl.innerHTML = state.wishes.map(w =>
      '<article class="ecms-wish-item">' +
        '<div class="ecms-wish-top">' +
          '<span class="ecms-wish-author">' + escapeHtml(w.name || '親友') + '</span>' +
          '<span class="ecms-wish-date">' + escapeHtml(w.time || '') + '</span>' +
        '</div>' +
        '<p class="ecms-wish-text">' + escapeHtml(w.text || '') + '</p>' +
      '</article>'
    ).join('');
  }

  function mountWishesWidget() {
    const isPreviewShot = new URLSearchParams(window.location.search).get('preview_shot') === '1';
    if (isPreviewShot) return;
    const rsvpSec = document.getElementById('rsvp');
    if (!rsvpSec || document.getElementById('wishes')) return;

    const storageKey = 'ecms_wishes_' + (CFG.CLIENT_SLUG || 'demo');
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        state.wishes = saved;
      }
    } catch (err) { /* ignore */ }

    const sec = document.createElement('section');
    sec.id = 'wishes';
    sec.className = 'm-sec';
    const demoWishesNote = CFG.SHOW_DEMO_SWITCHER === true
      ? '<p class="ecms-demo-note">※ 示範用虛擬留言：預設祝福皆為範例文字；測試留言僅暫存於您的個人瀏覽器，不會公開上傳。</p>'
      : '';
    sec.innerHTML =
      '<div class="m-sec-head">' +
        '<span class="m-kicker">GUESTBOOK WISHES</span>' +
        '<h2 class="m-title">親友祝福留言</h2>' +
      '</div>' +
      '<div class="ecms-wishes-card">' +
        demoWishesNote +
        '<div id="ecms-wishes-list" class="ecms-wishes-list"></div>' +
        '<form id="ecmsWishForm" class="ecms-wish-form">' +
          '<input id="ecmsWishName" type="text" required placeholder="您的稱呼（例：大學同學 小明）" maxlength="32" />' +
          '<textarea id="ecmsWishText" required placeholder="留下一句給新人的祝福..." maxlength="200"></textarea>' +
          '<button type="submit" class="ecms-wish-submit">送出祝福</button>' +
        '</form>' +
      '</div>';

    rsvpSec.insertAdjacentElement('afterend', sec);
    renderWishesList();

    const form = document.getElementById('ecmsWishForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const nameEl = document.getElementById('ecmsWishName');
        const textEl = document.getElementById('ecmsWishText');
        const name = nameEl ? nameEl.value.trim() : '';
        const text = textEl ? textEl.value.trim() : '';
        if (!name || !text) return;
        const today = new Date().toISOString().slice(0, 10);
        state.wishes.unshift({ name, text, time: today });
        try {
          localStorage.setItem(storageKey, JSON.stringify(state.wishes.slice(0, 30)));
        } catch (err) { /* ignore */ }
        renderWishesList();
        form.reset();
        showToast('已送出您的祝福留言！');
      });
    }
  }

  // ==================== DATA LOADERS ====================
  function applyPayload(data) {
    if (!data || typeof data !== 'object') return;
    if (data.settings) state.settings = Object.assign({}, DEFAULT_SETTINGS, data.settings);
    if (Array.isArray(data.schedule) && data.schedule.length > 0) state.schedule = data.schedule;
    if (Array.isArray(data.highlights) && data.highlights.length > 0) state.highlights = data.highlights;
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
    if (Array.isArray(data.wishes)) {
      let hasUserWishes = false;
      try {
        const saved = JSON.parse(localStorage.getItem('ecms_wishes_' + (CFG.CLIENT_SLUG || 'demo')) || '[]');
        hasUserWishes = Array.isArray(saved) && saved.length > 0;
      } catch (err) { /* ignore */ }
      if (!hasUserWishes || data._fromStudio) state.wishes = data.wishes;
      renderWishesList();
    }
    bindAll();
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
    if (settled[2].status === 'fulfilled' && settled[2].value.length > 1) {
      payload.highlights = settled[2].value.slice(1)
        .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
        .map(r => ({
          title: String(r[0] || '').trim(),
          desc: String(r[1] || '').trim(),
          facilityId: String(r[2] || '').trim(),
          btnText: String(r[3] || '').trim()
        }));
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
      // Quietly keep defaults
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountSeatingWidget();
    mountWishesWidget();
    bindAll();
    wireInteractions();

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
        window.parent.postMessage({ type: 'WEDDING_PREVIEW_READY', slug: CFG.CLIENT_SLUG || 'editorial' }, '*');
      }
    } catch (err) { /* ignore */ }
  });
})();
