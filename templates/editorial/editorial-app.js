/**
 * Editorial Full-Bleed Multi-Theme Engine (cinematic / minimal / nature / romantic / vintage)
 * Shares the unified 6-tab Google Sheets CMS & 29-table interactive seating chart.
 */
(function () {
  'use strict';

  const VALID_THEMES = new Set(['cinematic', 'minimal', 'nature', 'romantic', 'vintage']);
  const CFG = (typeof window !== 'undefined' && window.WEDDING_CONFIG) ? window.WEDDING_CONFIG : {};
  const ASSET_BASE = String(CFG.ASSET_BASE || '../../assets/web/').replace(/\/?$/, '/');
  const THEME_BASE = String(CFG.THEME_BASE || '../../templates/editorial/themes/').replace(/\/?$/, '/');
  const CACHE_BUST = String(CFG.CACHE_BUST || '').trim();

  const DEFAULT_SETTINGS = {
    site_title: 'Alex & Emma Wedding Invitation',
    template: 'cinematic',
    hero_eyebrow: 'Wedding Invitation',
    couple_title: 'Alex & Emma',
    couple_title_zh: 'Alex & Emma',
    couple_title_en: 'Alex & Emma',
    wedding_date: '2026年 12月12日',
    wedding_datetime: '2026-12-12T17:30:00+08:00',
    venue_name: '台北萬豪酒店',
    venue_hall: '萬豪5樓萬豪一廳',
    venue_address: '台北市中山區樂群二路199號',
    traffic_mrt_desc: '文湖線「劍南路站」3 號出口出站步行約 8 分鐘 / 飯店附設地下停車場',
    map_url: 'https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%8C%97%E8%90%AC%E8%B1%AA%E9%85%92%E5%BA%97',
    photo_hero: '',
    hero_video_url: '',
    gallery_photos: '',
    story_zh: '那年秋末午後的一場偶遇，成了我們生命中最溫柔的座標。從分享日常微光到攜手規劃未來，感謝一路相伴的親友，誠摯邀請您共同見證我們的新篇章。',
    story_en: 'A quiet autumn afternoon grew into the gentlest anchor of our lives. Thank you for walking alongside us—we warmly invite you to celebrate this next chapter together.',
    dress_code_zh: '正式 / 半正式禮服',
    dress_code_en: 'Formal / Semi-formal',
    rsvp_formspree_id: '',
    rsvp_max_guests: '4',
    show_highlights_section: 'TRUE',
    show_rsvp_section: 'TRUE',
    show_seating_section: 'TRUE',
    show_floorplan_map: 'TRUE',
    show_tablemates: 'TRUE',
    seating_map_title: 'Grand Ballroom I · 直線紅毯 29 桌（不含 4 號、27 號）',
    seating_footer_hint: '點擊任一圓桌可檢視親友名單；點擊區塊可查看設施位置',
    seating_footer_summary: '共 29 桌（主桌＋左 14 桌＋右 14 桌）',
    bgm_url: '',
    closing_meta: 'Alex & Emma · 2026.12.12'
  };

  const DEFAULT_SCHEDULE = [
    { zh: '迎賓酒會', en: 'Welcome Reception', time: '17:30' },
    { zh: '賓客入席', en: 'Guest Seating', time: '18:00' },
    { zh: '宴會開始', en: 'Banquet', time: '18:30' }
  ];

  const DEFAULT_HIGHLIGHTS = [
    {
      title: '歡樂夾娃娃機',
      titleEn: 'Claw Machine',
      desc: '不限次數免費投幣，夾完為止；歡迎向工作人員索取代幣同樂。',
      descEn: 'Unlimited free tokens until prizes run out—grab yours from our staff.',
      facilityId: 'claw',
      btnText: '查看場地位置',
      btnTextEn: 'View on Map'
    },
    {
      title: '回憶拍貼機',
      titleEn: 'Photo Booth',
      desc: '手機挑選喜愛的照片上傳，即可免費無限列印婚禮專屬紀念四格照。',
      descEn: 'Upload snapshots straight from your phone for unlimited wedding prints.',
      facilityId: 'photobooth',
      btnText: '查看場地位置',
      btnTextEn: 'View on Map'
    },
    {
      title: '放電遊戲區',
      titleEn: 'Kids Play Area',
      desc: '於主廳右後方規劃寬敞兒童遊戲空間，安排陪玩姊姊協助安全照看。',
      descEn: 'Dedicated play corner in the hall with friendly attendants on duty.',
      facilityId: 'kids',
      btnText: '查看場地位置',
      btnTextEn: 'View on Map'
    }
  ];

  const DEFAULT_FACILITIES = {
    claw: { title: '歡樂夾娃娃機（前廳左上、送客門旁）', desc: '不限次數免費投幣，夾完為止；請向工作人員索取代幣。' },
    photobooth: { title: '回憶拍貼機（前廳右下方）', desc: '手機照片上傳即可無限列印，歡迎迎賓酒會時開拍。' },
    kids: { title: '放電遊戲區（主廳右後方 · 7.20m × 3.45m）', desc: '位於紅毯右側後方區域，有陪玩姊姊協助安全照看。' },
    bar: { title: '迎賓酒會吧檯 & 小點（前廳右上方）', desc: '17:30 準時開放，提供迎賓飲品與精緻點心。' },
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

  const DEFAULT_GUESTS = [{"name": "周建國", "table": "主桌", "group": "主婚人與新人", "note": ""}, {"name": "林淑芬", "table": "主桌", "group": "主婚人與新人", "note": ""}, {"name": "陳志明", "table": "主桌", "group": "主婚人與新人", "note": ""}, {"name": "張秀梅", "table": "主桌", "group": "主婚人與新人", "note": ""}, {"name": "Josh", "table": "主桌", "group": "主婚人與新人", "note": "新郎"}, {"name": "Mina", "table": "主桌", "group": "主婚人與新人", "note": "新娘"}, {"name": "林美玲", "table": "1", "group": "女方至親", "note": "素食"}, {"name": "林宗翰", "table": "1", "group": "女方至親", "note": ""}, {"name": "陳文豪", "table": "1", "group": "女方至親", "note": ""}, {"name": "吳佳穎", "table": "3", "group": "女方親戚", "note": "兒童座椅 x1"}, {"name": "陳怡靜", "table": "3", "group": "女方親戚", "note": ""}, {"name": "蔡明憲", "table": "3", "group": "女方親戚", "note": ""}, {"name": "周志遠", "table": "5", "group": "男方親友", "note": ""}, {"name": "周佩珊", "table": "5", "group": "男方親友", "note": "不吃牛"}, {"name": "何俊緯", "table": "5", "group": "男方親友", "note": ""}, {"name": "陳阿嬤", "table": "7", "group": "女方長輩", "note": "素食"}, {"name": "林伯父", "table": "7", "group": "女方長輩", "note": ""}, {"name": "林伯母", "table": "7", "group": "女方長輩", "note": ""}, {"name": "蘇郁雯", "table": "9", "group": "女方設計圈好友", "note": ""}, {"name": "柯宇翔", "table": "9", "group": "女方設計圈好友", "note": ""}, {"name": "江語晴", "table": "9", "group": "女方設計圈好友", "note": "蛋奶素"}, {"name": "趙子豪", "table": "11", "group": "伴郎伴娘親友", "note": ""}, {"name": "紀品妍", "table": "11", "group": "伴郎伴娘親友", "note": ""}, {"name": "徐振宇", "table": "11", "group": "伴郎伴娘親友", "note": ""}, {"name": "莊舒婷", "table": "13", "group": "女方高中姊妹", "note": ""}, {"name": "沈雅琪", "table": "13", "group": "女方高中姊妹", "note": ""}, {"name": "鍾依潔", "table": "13", "group": "女方高中姊妹", "note": "不吃海鮮"}, {"name": "陳冠宇", "table": "15", "group": "男方同事", "note": ""}, {"name": "高怡君", "table": "15", "group": "男方同事", "note": "蛋奶素"}, {"name": "謝孟哲", "table": "15", "group": "男方同事", "note": ""}, {"name": "張家銘", "table": "17", "group": "海外歸國親友", "note": ""}, {"name": "廖欣霓", "table": "17", "group": "海外歸國親友", "note": ""}, {"name": "温凱翔", "table": "17", "group": "海外歸國親友", "note": ""}, {"name": "羅偉倫", "table": "19", "group": "男方部門同事", "note": ""}, {"name": "施宛蓉", "table": "19", "group": "男方部門同事", "note": "不吃牛"}, {"name": "方彥廷", "table": "19", "group": "男方部門同事", "note": ""}, {"name": "丁冠廷", "table": "21", "group": "共同好友", "note": ""}, {"name": "梁心瑜", "table": "21", "group": "共同好友", "note": ""}, {"name": "游宗霖", "table": "21", "group": "共同好友", "note": ""}, {"name": "洪健翔", "table": "23", "group": "攝影與工作夥伴", "note": ""}, {"name": "唐采薇", "table": "23", "group": "攝影與工作夥伴", "note": ""}, {"name": "宋韋成", "table": "23", "group": "攝影與工作夥伴", "note": ""}, {"name": "郭奕廷", "table": "25", "group": "女方前同事", "note": ""}, {"name": "潘芷芸", "table": "25", "group": "女方前同事", "note": "素食"}, {"name": "戴宥辰", "table": "25", "group": "女方前同事", "note": ""}, {"name": "盧品妤", "table": "29", "group": "親子好友桌", "note": "兒童餐 x1"}, {"name": "蕭志豪", "table": "29", "group": "親子好友桌", "note": "兒童座椅 x1"}, {"name": "顏佩妮", "table": "29", "group": "親子好友桌", "note": "兒童餐 x1"}, {"name": "黃詩涵", "table": "2", "group": "男方至親", "note": ""}, {"name": "周柏諺", "table": "2", "group": "男方至親", "note": ""}, {"name": "周雅筑", "table": "2", "group": "男方至親", "note": ""}, {"name": "張雅婷", "table": "6", "group": "女方閨蜜", "note": ""}, {"name": "許安琪", "table": "6", "group": "女方閨蜜", "note": ""}, {"name": "魏詩穎", "table": "6", "group": "女方閨蜜", "note": "不吃海鮮"}, {"name": "劉子豪", "table": "8", "group": "男方親戚", "note": ""}, {"name": "劉美華", "table": "8", "group": "男方親戚", "note": ""}, {"name": "孫國強", "table": "8", "group": "男方親戚", "note": ""}, {"name": "周爺爺", "table": "10", "group": "長輩親友", "note": "素食"}, {"name": "周奶奶", "table": "10", "group": "長輩親友", "note": "素食"}, {"name": "吳叔公", "table": "10", "group": "長輩親友", "note": ""}, {"name": "王小明", "table": "12", "group": "男方大學好友", "note": ""}, {"name": "李柏均", "table": "12", "group": "男方大學好友", "note": ""}, {"name": "蔡承翰", "table": "12", "group": "男方大學好友", "note": "不吃牛"}, {"name": "楊雅筑", "table": "14", "group": "女方大學同學", "note": ""}, {"name": "鄭凱文", "table": "14", "group": "女方大學同學", "note": ""}, {"name": "朱晏如", "table": "14", "group": "女方大學同學", "note": ""}, {"name": "呂哲瑋", "table": "16", "group": "男方高中好友", "note": ""}, {"name": "馮柏睿", "table": "16", "group": "男方高中好友", "note": ""}, {"name": "程立群", "table": "16", "group": "男方高中好友", "note": ""}, {"name": "曾子軒", "table": "18", "group": "女方公司同事", "note": ""}, {"name": "胡瑋婷", "table": "18", "group": "女方公司同事", "note": ""}, {"name": "白家豪", "table": "18", "group": "女方公司同事", "note": "蛋奶素"}, {"name": "傅俊傑", "table": "20", "group": "男方研究所好友", "note": ""}, {"name": "董政宇", "table": "20", "group": "男方研究所好友", "note": ""}, {"name": "范姜琳", "table": "20", "group": "男方研究所好友", "note": ""}, {"name": "賴思穎", "table": "22", "group": "社團好友", "note": ""}, {"name": "藍士傑", "table": "22", "group": "社團好友", "note": ""}, {"name": "韓佳臻", "table": "22", "group": "社團好友", "note": ""}, {"name": "彭建宏", "table": "24", "group": "親友團", "note": ""}, {"name": "嚴婉君", "table": "24", "group": "親友團", "note": ""}, {"name": "田育誠", "table": "24", "group": "親友團", "note": ""}, {"name": "周文彬", "table": "26", "group": "男方親戚二桌", "note": ""}, {"name": "許麗華", "table": "26", "group": "男方親戚二桌", "note": "不吃牛"}, {"name": "邱冠霖", "table": "26", "group": "男方親戚二桌", "note": ""}, {"name": "林宥嘉", "table": "28", "group": "同學好友桌", "note": ""}, {"name": "卓佳蓉", "table": "28", "group": "同學好友桌", "note": ""}, {"name": "姜奕安", "table": "28", "group": "同學好友桌", "note": ""}, {"name": "葉曉薇", "table": "30", "group": "親子同樂桌", "note": "兒童餐 x1"}, {"name": "簡宏恩", "table": "30", "group": "親子同樂桌", "note": "兒童座椅 x1"}, {"name": "余欣潔", "table": "30", "group": "親子同樂桌", "note": ""}];

  const I18N = {
    zh: {
      story_eyebrow: '第 一 章',
      story: '我們的故事',
      details_eyebrow: '當  日',
      details: '婚禮當日',
      time: '時間',
      location: '地點',
      dressCode: '著裝',
      addToCalendar: '加入行事曆',
      openMaps: '開啟地圖導航',
      highlights_eyebrow: '亮  點',
      highlights: '婚禮亮點',
      viewOnMap: '查看場地位置',
      gallery_eyebrow: '記  錄',
      gallery: '時光片段',
      seating_eyebrow: '座  位',
      seating: '座位查詢',
      rsvp_eyebrow: '回  覆',
      rsvp: '出席回覆',
      name: '姓名',
      guests: '人數',
      note: '備註 / 飲食偏好',
      send: '送出回覆',
      success: '回覆成功，感謝您的祝福！',
      error: '送出失敗，請稍後重試。',
      rsvpDemo: '目前為範本展示模式，正式上線請於 Google 試算表填入 rsvp_formspree_id。',
      stickyCta: '查詢座位 →',
      countdownDays: '天',
      countdownHours: '時',
      countdownMin: '分',
      countdownSec: '秒',
      eternity: '歡喜大喜之日！',
      langSwitch: 'EN'
    },
    en: {
      story_eyebrow: 'CHAPTER ONE',
      story: 'Our Story',
      details_eyebrow: 'THE DAY',
      details: 'The Day',
      time: 'Time',
      location: 'Location',
      dressCode: 'Dress Code',
      addToCalendar: 'Add to Calendar',
      openMaps: 'Open in Maps',
      highlights_eyebrow: 'HIGHLIGHTS',
      highlights: 'Event Highlights',
      viewOnMap: 'View on Map',
      gallery_eyebrow: 'MOMENTS',
      gallery: 'Moments',
      seating_eyebrow: 'SEATING',
      seating: 'Find Your Seat',
      rsvp_eyebrow: 'REPLY',
      rsvp: 'RSVP',
      name: 'Name',
      guests: 'Guests',
      note: 'Note / Dietary',
      send: 'Submit',
      success: 'Submitted. Thank you!',
      error: 'Submission failed. Please retry.',
      rsvpDemo: 'Demo preview mode: set rsvp_formspree_id in Google Sheets to enable live submissions.',
      stickyCta: 'Find Seat →',
      countdownDays: 'days',
      countdownHours: 'hrs',
      countdownMin: 'min',
      countdownSec: 'sec',
      eternity: 'Today is the day!',
      langSwitch: '中文'
    }
  };

  let state = {
    lang: 'zh',
    settings: Object.assign({}, DEFAULT_SETTINGS),
    schedule: DEFAULT_SCHEDULE.slice(),
    highlights: DEFAULT_HIGHLIGHTS.slice(),
    facilities: Object.assign({}, DEFAULT_FACILITIES),
    tables: TABLE_COORDS.map(t => Object.assign({}, t)),
    guests: DEFAULT_GUESTS.map(g => Object.assign({}, g)),
    selectedTableId: null,
    searchQuery: '',
    showTablemates: true,
    showFloorplanMap: true,
    countdownTimer: null
  };

  // ==================== HELPERS ====================
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseBool(val, defaultVal) {
    if (val === undefined || val === null || String(val).trim() === '') return defaultVal;
    const s = String(val).trim().toUpperCase();
    return !(s === 'FALSE' || s === '0' || s === 'NO' || s === 'N' || s === '否' || s === '關閉');
  }

  function normalizeImageUrl(rawUrl, fallbackUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return fallbackUrl || '';
    if (/^(\.\/|\.\.\/)+assets\//i.test(url)) return url;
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
    const el = document.getElementById('statusToast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window.__editorialToast);
    window.__editorialToast = setTimeout(() => el.classList.add('hidden'), 5000);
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

  // ==================== THEME & BINDING ====================
  function resolveTheme() {
    const urlTheme = new URLSearchParams(window.location.search).get('theme');
    const candidate = urlTheme || CFG.THEME || state.settings.template || 'cinematic';
    return VALID_THEMES.has(candidate) ? candidate : 'cinematic';
  }

  function applyTheme(theme) {
    const link = document.getElementById('theme-stylesheet');
    if (link) {
      link.href = THEME_BASE + theme + '.css' + (CACHE_BUST ? '?v=' + CACHE_BUST : '');
    }
    document.body.dataset.theme = theme;
    document.querySelectorAll('[data-switch-theme]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-switch-theme') === theme);
    });
  }

  function bindAll() {
    const s = state.settings;
    const lang = state.lang;
    const defaultHero = ASSET_BASE + 'hero-family-portrait.jpg';

    applyTheme(resolveTheme());
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    if (s.site_title) document.title = s.site_title;

    const coupleLabel = (lang === 'zh' ? (s.couple_title_zh || s.couple_title) : (s.couple_title_en || s.couple_title)) || 'Alex & Emma';
    document.querySelectorAll('[data-bind="couple"]').forEach(el => { el.textContent = coupleLabel; });
    document.querySelectorAll('[data-bind="heroEyebrow"]').forEach(el => { el.textContent = s.hero_eyebrow || 'Wedding Invitation'; });
    document.querySelectorAll('[data-bind="dateDisplay"]').forEach(el => { el.textContent = s.wedding_date || ''; });
    document.querySelectorAll('[data-bind="story"]').forEach(el => {
      el.textContent = (lang === 'zh' ? s.story_zh : s.story_en) || s.story_zh || '';
    });
    document.querySelectorAll('[data-bind="venueName"]').forEach(el => {
      el.textContent = [s.venue_name, s.venue_hall].filter(Boolean).join(' · ');
    });
    document.querySelectorAll('[data-bind="venueAddress"]').forEach(el => { el.textContent = s.venue_address || ''; });
    document.querySelectorAll('[data-bind="venueTransport"]').forEach(el => { el.textContent = s.traffic_mrt_desc || ''; });
    document.querySelectorAll('[data-bind="dressCode"]').forEach(el => {
      el.textContent = (lang === 'zh' ? s.dress_code_zh : s.dress_code_en) || s.dress_code_zh || '';
    });
    document.querySelectorAll('[data-bind="footer"]').forEach(el => {
      el.textContent = s.closing_meta || coupleLabel;
    });

    // Hero photo or video
    const heroImg = document.querySelector('[data-bind="heroImage"]');
    const heroVid = document.querySelector('[data-bind="heroVideo"]');
    const vidUrl = /^https:\/\//i.test(String(s.hero_video_url || '').trim()) ? s.hero_video_url.trim() : '';
    if (vidUrl && heroVid) {
      heroVid.src = vidUrl;
      heroVid.hidden = false;
      if (heroImg) heroImg.hidden = true;
    } else if (heroImg) {
      heroImg.hidden = false;
      heroImg.onerror = () => { if (!heroImg.src.endsWith('/hero-family-portrait.jpg')) heroImg.src = defaultHero; };
      heroImg.src = normalizeImageUrl(s.photo_hero, defaultHero);
      if (heroVid) heroVid.hidden = true;
    }

    // i18n labels
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (t(k)) el.textContent = t(k);
    });

    const langBtn = document.getElementById('langToggle');
    if (langBtn) langBtn.textContent = t('langSwitch');

    // Schedule list
    const schedEl = document.querySelector('[data-bind="schedule"]');
    if (schedEl) {
      schedEl.innerHTML = state.schedule.map(item =>
        '<li><strong>' + escapeHtml(item.time || '') + '</strong><span>' + escapeHtml((lang === 'zh' ? item.zh : (item.en || item.zh)) || '') + '</span></li>'
      ).join('');
    }

    // Highlights grid
    const highlightsEl = document.querySelector('[data-bind="highlights"]');
    if (highlightsEl) {
      highlightsEl.innerHTML = state.highlights.map(item => {
        const title = (lang === 'zh' ? item.title : (item.titleEn || item.title)) || '';
        const desc = (lang === 'zh' ? item.desc : (item.descEn || item.desc)) || '';
        const btnLabel = (lang === 'zh' ? (item.btnText || t('viewOnMap')) : (item.btnTextEn || t('viewOnMap'))) || t('viewOnMap');
        const facId = String(item.facilityId || '').trim();
        const btnHtml = facId
          ? '<button type="button" class="ghost-btn highlight-btn" onclick="jumpToFacility(\'' + escapeHtml(facId) + '\')">' +
              '<span>' + escapeHtml(btnLabel) + '</span><span aria-hidden="true">→</span></button>'
          : '';
        return (
          '<article class="highlight-card">' +
            '<div>' +
              '<h3 class="highlight-title">' + escapeHtml(title) + '</h3>' +
              '<p class="highlight-desc">' + escapeHtml(desc) + '</p>' +
            '</div>' +
            btnHtml +
          '</article>'
        );
      }).join('');
    }

    // Gallery rail (fallback to 5 cohesive editorial wedding photos when gallery_photos is blank)
    const galleryEl = document.querySelector('[data-bind="gallery"]');
    if (galleryEl) {
      const rawGallery = String(s.gallery_photos || '').split(/[\n,]+/).map(x => normalizeImageUrl(x, '')).filter(Boolean);
      const photos = rawGallery.length > 0 ? rawGallery : [
        ASSET_BASE + 'gallery-1.jpg',
        ASSET_BASE + 'gallery-2.jpg',
        ASSET_BASE + 'gallery-3.jpg',
        ASSET_BASE + 'gallery-4.jpg',
        defaultHero
      ];
      galleryEl.innerHTML = photos.map((src, idx) =>
        '<img src="' + escapeHtml(src) + '" alt="moment-' + (idx + 1) + '" loading="lazy" decoding="async" />'
      ).join('');
      galleryEl.querySelectorAll('img').forEach(img => {
        img.addEventListener('click', () => openLightbox(img.src, img.alt));
      });
    }

    // Section toggles & map link
    state.showFloorplanMap = parseBool(s.show_floorplan_map, true);
    state.showTablemates = parseBool(s.show_tablemates, true);
    const showHighlights = parseBool(s.show_highlights_section, true);
    const showSeating = parseBool(s.show_seating_section, true);
    const showRsvp = parseBool(s.show_rsvp_section, true);

    toggleHidden('highlights', !showHighlights);
    toggleHidden('seating', !showSeating);
    toggleHidden('rsvp', !showRsvp);
    toggleHidden('map-scroll-box', !state.showFloorplanMap);
    toggleHidden('seating-footer-bar', !state.showFloorplanMap);

    const svgTitle = document.getElementById('svg-map-title');
    if (svgTitle && s.seating_map_title) svgTitle.textContent = s.seating_map_title;
    const fHint = document.getElementById('txt-seating-footer-hint');
    if (fHint && s.seating_footer_hint) fHint.textContent = s.seating_footer_hint;
    const fSum = document.getElementById('txt-seating-footer-summary');
    if (fSum && s.seating_footer_summary) fSum.textContent = s.seating_footer_summary;

    const mapsBtn = document.getElementById('openMaps');
    if (mapsBtn) {
      const q = encodeURIComponent([s.venue_name, s.venue_address].filter(Boolean).join(' '));
      mapsBtn.href = /^https:\/\//i.test(String(s.map_url || '').trim())
        ? s.map_url.trim()
        : ('https://www.google.com/maps/search/?api=1&query=' + q);
    }

    const stickyCta = document.getElementById('stickyCta');
    if (stickyCta) {
      stickyCta.href = showSeating ? '#seating' : (showRsvp ? '#rsvp' : '#details');
      stickyCta.textContent = t('stickyCta');
    }

    // RSVP guests dropdown
    const guestsSel = document.getElementById('guestsSelect');
    if (guestsSel) {
      const maxG = Math.max(1, Math.min(10, Number(s.rsvp_max_guests) || 4));
      guestsSel.innerHTML = '';
      for (let i = 1; i <= maxG; i++) {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = i === maxG ? i + '+' : String(i);
        guestsSel.appendChild(opt);
      }
    }

    // BGM
    const bgmWrap = document.getElementById('musicControl');
    const audio = document.getElementById('bgm');
    if (bgmWrap && audio) {
      const bgmSrc = /^https:\/\//i.test(String(s.bgm_url || '').trim()) ? s.bgm_url.trim() : '';
      if (!bgmSrc) {
        bgmWrap.hidden = true;
      } else {
        bgmWrap.hidden = false;
        audio.src = bgmSrc;
      }
    }

    startCountdown();
    renderFloorPlanTables();
    renderSeatResult();
  }

  function toggleHidden(id, isHidden) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', isHidden);
  }

  function startCountdown() {
    const box = document.getElementById('countdown');
    if (!box) return;
    const target = new Date(state.settings.wedding_datetime || '2026-12-12T17:30:00+08:00').getTime();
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

  function openLightbox(src, alt) {
    const dlg = document.getElementById('photoLightbox');
    const img = document.getElementById('lightboxImg');
    if (!dlg || !img || typeof dlg.showModal !== 'function') {
      window.open(src, '_blank', 'noopener');
      return;
    }
    img.src = src;
    img.alt = alt || '';
    dlg.showModal();
  }

  // ==================== SEATING & SVG ====================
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
        if (clearBtn) clearBtn.classList.add('hidden');
        renderFloorPlanTables();
        renderSeatResult();
      });

      if (isSelected) {
        const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        halo.setAttribute('cx', tb.x); halo.setAttribute('cy', tb.y); halo.setAttribute('r', tb.r + 7);
        halo.setAttribute('fill', 'none'); halo.setAttribute('stroke', '#C89D4C'); halo.setAttribute('stroke-width', '3.5');
        halo.setAttribute('class', 'table-halo');
        g.appendChild(halo);
      }

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', tb.x); circle.setAttribute('cy', tb.y); circle.setAttribute('r', tb.r);
      if (isSelected) {
        circle.setAttribute('fill', '#730F0F'); circle.setAttribute('stroke', '#C89D4C');
        circle.setAttribute('stroke-width', '3'); circle.setAttribute('filter', 'url(#glowGold)');
      } else if (isMain) {
        circle.setAttribute('fill', '#E2C488'); circle.setAttribute('stroke', '#730F0F'); circle.setAttribute('stroke-width', '2');
      } else {
        circle.setAttribute('fill', '#F0E4CE'); circle.setAttribute('stroke', '#8C6D3F'); circle.setAttribute('stroke-width', '1.3');
      }
      g.appendChild(circle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', tb.x); text.setAttribute('y', tb.y + (isMain ? 4.5 : 4));
      text.setAttribute('text-anchor', 'middle'); text.setAttribute('font-size', isMain ? '12' : '11.5');
      text.setAttribute('font-weight', '700'); text.setAttribute('fill', isSelected ? '#F4EBDD' : '#450A0A');
      text.textContent = tb.label;
      g.appendChild(text);

      layer.appendChild(g);
    });
  }

  function renderSeatResult() {
    const container = document.getElementById('seat-result-card');
    if (!container) return;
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
          '<div class="seat-band-card">' +
            '<div class="seat-headline">找不到「' + escapeHtml(state.searchQuery) + '」的座位資料</div>' +
            '<p class="seat-hint">請確認姓名或桌號是否正確，或直接點擊下方圓桌查看名單。</p>' +
          '</div>';
        return;
      }

      const primary = matches[0];
      state.selectedTableId = String(primary.table);
      renderFloorPlanTables();
      const mates = state.guests.filter(g => String(g.table) === String(primary.table));
      const label = primary.table === '主桌' ? '主桌' : '第 ' + escapeHtml(primary.table) + ' 桌';
      const others = matches.length > 1
        ? '<div class="seat-other-matches"><span>其他符合結果：</span>' +
            matches.map(m =>
              '<button type="button" class="seat-match-link" onclick="focusTableFromMatch(\'' +
              escapeHtml(m.table) + '\', \'' + escapeHtml(m.name) + '\')">' +
              escapeHtml(m.name) + '（' + (m.table === '主桌' ? '主桌' : escapeHtml(m.table) + '桌') + '）</button>'
            ).join('') + '</div>'
        : '';

      container.innerHTML = buildSeatCard({
        headline: escapeHtml(primary.name) + ' 您好！您的座位在 ' + label,
        tableId: primary.table,
        groupName: primary.group || getTableGroupName(primary.table),
        note: primary.note,
        mates: mates,
        highlightName: primary.name,
        extraHtml: others
      });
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
        mates: mates,
        highlightName: null,
        extraHtml: ''
      });
      return;
    }

    container.innerHTML = '';
  }

  function buildSeatCard(opts) {
    let matesHtml = '';
    if (state.showTablemates && opts.mates.length > 0) {
      matesHtml =
        '<div class="seat-mates">' +
          '<div class="seat-mates-label">同桌賓客（共 ' + opts.mates.length + ' 位記錄）：</div>' +
          '<div class="seat-mates-chips">' +
            opts.mates.map(m => {
              const isSelf = opts.highlightName && m.name === opts.highlightName;
              return '<span class="seat-chip' + (isSelf ? ' is-self' : '') + '">' +
                escapeHtml(m.name) + (m.note ? ' · ' + escapeHtml(m.note) : '') + '</span>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    return (
      '<div class="seat-band-card">' +
        '<div class="seat-band-top">' +
          '<div>' +
            '<div class="seat-badges">' +
              '<span class="seat-badge-primary">' + (opts.tableId === '主桌' ? '主桌' : escapeHtml(opts.tableId) + ' 號桌') + '</span>' +
              '<span class="seat-badge-group">' + escapeHtml(opts.groupName || '親友桌') + '</span>' +
              (opts.note ? '<span class="seat-badge-group">備註：' + escapeHtml(opts.note) + '</span>' : '') +
            '</div>' +
            '<div class="seat-headline">' + opts.headline + '</div>' +
            '<p class="seat-hint">位置指引：' + escapeHtml(getDirectionHint(opts.tableId)) + '</p>' +
          '</div>' +
          '<button type="button" onclick="clearSeatSelection()" class="seat-close-btn">清除</button>' +
        '</div>' +
        matesHtml +
        opts.extraHtml +
      '</div>'
    );
  }

  function focusTableFromMatch(tableId, name) {
    state.searchQuery = name;
    state.selectedTableId = String(tableId);
    const input = document.getElementById('seat-search-input');
    const clearBtn = document.getElementById('seat-clear-btn');
    if (input) input.value = name;
    if (clearBtn) clearBtn.classList.remove('hidden');
    renderSeatResult();
  }

  function clearSeatSelection() {
    state.selectedTableId = null;
    state.searchQuery = '';
    const input = document.getElementById('seat-search-input');
    const clearBtn = document.getElementById('seat-clear-btn');
    if (input) input.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    renderFloorPlanTables();
    renderSeatResult();
  }

  function selectFacility(fac) {
    document.querySelectorAll('.facility-node').forEach(node => {
      if (fac === 'all') {
        node.style.opacity = '1'; node.style.filter = '';
      } else if (node.getAttribute('data-facility') === fac) {
        node.style.opacity = '1'; node.style.filter = 'url(#glowGold)';
      } else {
        node.style.opacity = '0.32'; node.style.filter = '';
      }
    });
    const card = document.getElementById('facility-info-card');
    if (!card) return;
    if (fac === 'all' || !state.facilities[fac]) {
      card.classList.add('hidden');
    } else {
      document.getElementById('facility-info-title').textContent = state.facilities[fac].title;
      document.getElementById('facility-info-desc').textContent = state.facilities[fac].desc;
      card.classList.remove('hidden');
    }
  }

  function jumpToFacility(fac) {
    const seatingEl = document.getElementById('seating');
    if (seatingEl) seatingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    selectFacility(fac);
  }

  window.focusTableFromMatch = focusTableFromMatch;
  window.clearSeatSelection = clearSeatSelection;
  window.selectFacility = selectFacility;
  window.jumpToFacility = jumpToFacility;

  // ==================== DATA LOADERS (6-TAB CSV + SNAPSHOT JSON) ====================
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
      // Fall back quietly to defaults
    }
  }

  // ==================== INTERACTIONS & BOOTSTRAP ====================
  function wireUi() {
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
        const start = new Date(state.settings.wedding_datetime || '2026-12-12T17:30:00+08:00');
        const end = new Date(start.getTime() + 3.5 * 3600000);
        const fmt = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
        const summary = (state.settings.couple_title_en || state.settings.couple_title || 'Wedding') + ' — Wedding';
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

    // Native lightbox close
    const dlg = document.getElementById('photoLightbox');
    const dlgClose = document.getElementById('lightboxClose');
    if (dlgClose && dlg) dlgClose.addEventListener('click', () => dlg.close());
    if (dlg) dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

    // Music toggle
    const audio = document.getElementById('bgm');
    const musicBtn = document.getElementById('musicToggle');
    const musicVol = document.getElementById('musicVolume');
    if (audio && musicBtn) {
      musicBtn.addEventListener('click', () => {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
        musicBtn.textContent = audio.paused ? '♪' : '❚❚';
      });
    }
    if (audio && musicVol) {
      musicVol.addEventListener('input', () => { audio.volume = Number(musicVol.value); });
    }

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

    // Seating search
    const input = document.getElementById('seat-search-input');
    const btn = document.getElementById('seat-search-btn');
    const clearBtn = document.getElementById('seat-clear-btn');
    const runSearch = () => {
      state.searchQuery = input ? input.value : '';
      if (clearBtn) clearBtn.classList.toggle('hidden', !state.searchQuery.trim());
      renderSeatResult();
    };
    if (input) {
      input.addEventListener('input', runSearch);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
    }
    if (btn) btn.addEventListener('click', runSearch);
    if (clearBtn) clearBtn.addEventListener('click', clearSeatSelection);

    // Demo-only 6-style switcher (hidden for real clients unless SHOW_DEMO_SWITCHER === true)
    const demoBar = document.getElementById('demoStyleBar');
    const demoToggle = document.getElementById('demoStyleToggle');
    if (demoBar && CFG.SHOW_DEMO_SWITCHER === true) {
      demoBar.classList.remove('hidden');
      document.body.classList.add('has-demo-switcher');
      const activeTheme = resolveTheme();
      demoBar.querySelectorAll('[data-switch-theme]').forEach(pill => {
        const nextTheme = pill.getAttribute('data-switch-theme');
        pill.classList.toggle('is-active', nextTheme === activeTheme);
        pill.addEventListener('click', () => {
          if (!VALID_THEMES.has(nextTheme)) return;
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('theme', nextTheme);
          window.history.replaceState(null, '', nextUrl.toString());
          applyTheme(nextTheme);
          demoBar.classList.remove('is-open');
          if (demoToggle) demoToggle.setAttribute('aria-expanded', 'false');
        });
      });
      if (demoToggle) {
        demoToggle.addEventListener('click', () => {
          const isOpen = demoBar.classList.toggle('is-open');
          demoToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
      }
    }

    // Dot nav & reveal animations
    const dots = document.querySelectorAll('.dot');
    const sectionMap = new Map();
    dots.forEach(d => sectionMap.set(d.dataset.target, d));
    const sections = ['hero', 'story', 'details', 'highlights', 'gallery', 'seating', 'rsvp']
      .map(id => document.getElementById(id)).filter(Boolean);

    if ('IntersectionObserver' in window) {
      const dotObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.2) {
            dots.forEach(d => d.classList.remove('is-active'));
            const d = sectionMap.get(entry.target.id);
            if (d) d.classList.add('is-active');
          }
        });
      }, { threshold: [0.2, 0.5] });
      sections.forEach(sec => dotObs.observe(sec));

      const revealTargets = document.querySelectorAll('.section:not(#seating), .detail-block, .highlight-card');
      revealTargets.forEach(el => el.setAttribute('data-reveal', ''));
      const revObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.01, rootMargin: '0px 0px 100px 0px' });
      revealTargets.forEach(el => revObs.observe(el));

      const revealVisibleFallback = () => {
        revealTargets.forEach(el => {
          if (!el.classList.contains('is-revealed') && el.getBoundingClientRect().top < window.innerHeight + 120) {
            el.classList.add('is-revealed');
            revObs.unobserve(el);
          }
        });
      };
      setTimeout(revealVisibleFallback, 250);
      window.addEventListener('scroll', revealVisibleFallback, { passive: true });

      const langToggle = document.getElementById('langToggle');
      const hero = document.getElementById('hero');
      if (langToggle && hero) {
        const cObs = new IntersectionObserver(entries => {
          entries.forEach(entry => langToggle.classList.toggle('is-dark', !entry.isIntersecting));
        }, { threshold: 0.05 });
        cObs.observe(hero);
      }
    }

    const stickyCta = document.getElementById('stickyCta');
    const hero = document.getElementById('hero');
    const seatingEl = document.getElementById('seating');
    if (stickyCta && hero) {
      const updateCta = () => {
        const heroBottom = hero.getBoundingClientRect().bottom;
        const sRect = seatingEl ? seatingEl.getBoundingClientRect() : null;
        const inSeating = sRect && sRect.top < window.innerHeight * 0.5 && sRect.bottom > 0;
        stickyCta.classList.toggle('is-visible', heroBottom < 80 && !inSeating);
      };
      window.addEventListener('scroll', updateCta, { passive: true });
      window.addEventListener('resize', updateCta);
      updateCta();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindAll();
    wireUi();

    const params = new URLSearchParams(window.location.search);
    const dataUrl = String(CFG.DATA_URL || '').trim();
    const sheetId = extractSheetId(params.get('sheet') || CFG.SHEET_ID || '');
    const apiUrl = String(params.get('api') || CFG.GAS_API_URL || '').trim();

    if (sheetId) loadFromGoogleSheet(sheetId);
    else if (dataUrl) loadFromJsonUrl(dataUrl);
    else if (/^https:\/\//i.test(apiUrl)) loadFromJsonUrl(apiUrl);
  });
})();
