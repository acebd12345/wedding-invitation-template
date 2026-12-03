/**
 * Reusable Wedding Invitation & Interactive 29-Table Seating Chart
 * 100% Google Sheets-driven static app (GitHub Pages compatible)
 */
(function () {
  'use strict';

  // ==================== 1. DEFAULT DATASET (FALLBACK DEMO) ====================
  const DEFAULT_SETTINGS = {
    site_title: 'Julian & Claire Wedding Invitation',
    nav_brand: 'J & C',
    nav_invite: '喜帖',
    nav_schedule: '流程',
    nav_highlights: '亮點',
    nav_seating: '找座位',
    nav_traffic: '交通',

    hero_eyebrow: 'Wedding Invitation',
    couple_title: 'Julian and Claire',
    hero_left_label: 'Bride',
    hero_right_label: 'Bridegroom',
    hero_bottom_label: 'Autumn Luncheon',
    hero_tagline: 'October 16, 2027 · Taipei',
    hero_cta_text: '查詢座位與平面圖',

    monogram: 'JC',
    wedding_date: '2027年 10月16日',
    venue_name: '沐光花園酒店',
    venue_hall: '三樓 晴空廳',
    venue_address: '台北市信義區松仁路888號',
    venue_phone: '(02) 2700-0000',
    map_url: 'https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%8C%97%E5%B8%82%E4%BF%A1%E7%BE%A9%E5%8D%80',
    calendar_url: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Julian+%26+Claire+%E5%A9%9A%E7%A6%AE%E5%8D%88%E5%AE%B4&dates=20271016T113000/20271016T150000&ctz=Asia/Taipei&location=%E5%8F%B0%E5%8C%97%E5%B8%82%E4%BF%A1%E7%BE%A9%E5%8D%80%E6%9D%BE%E4%BB%81%E8%B7%AF888%E8%99%9F',
    map_btn_text: '地圖導航',
    calendar_btn_text: '加入日曆',

    photo_hero: '',
    photo_scrapbook_left: '',
    photo_scrapbook_right: '',
    burgundy_texture: 'burgundy-4',
    cream_texture: 'cream-3',

    schedule_heading: 'About the Wedding',
    faq_heading: 'Frequently\nAsked Qs',

    seating_heading: 'Seating Chart',
    seating_subtitle: '晴空廳 29 桌直線紅毯座位查詢 ＆ 互動平面圖（示範用虛擬名單，非真實個資）',
    seating_map_title: '晴空廳 · 直線紅毯 29 桌（不含 4 號、27 號）',
    seating_footer_hint: '點擊任一圓桌可檢視親友名單；點擊區塊可查看設施位置',
    seating_footer_summary: '共 29 桌（主桌＋左 14 桌＋右 14 桌）',

    show_highlights_section: 'TRUE',
    show_seating_section: 'TRUE',
    show_floorplan_map: 'TRUE',
    show_tablemates: 'TRUE',
    show_traffic_section: 'TRUE',

    traffic_heading: '交通與停車指引',
    traffic_subtitle: '沐光花園酒店 Lumiere Garden Hotel · 3F 晴空廳',
    traffic_mrt_title: '搭乘捷運',
    traffic_mrt_desc: '捷運象山站 1 號出口出站，沿松仁路步行約 6 分鐘即可抵達沐光花園酒店（示範場地）。',
    traffic_car_title: '自行開車與停車',
    traffic_car_desc: '館內地下室備有貴賓平面車位（松仁路側入口），請將停車磁扣攜帶至 3F 接待桌消磁折抵。',

    closing_quote: 'Just having you here is the best.',
    closing_meta: 'Julian & Claire · 2027.10.16'
  };

  const DEFAULT_SCHEDULE = [
    { zh: '迎賓茶敘', en: 'Welcome Reception', time: '11:30', icon: 'crimson' },
    { zh: '賓客入席', en: 'Guest seating', time: '12:00', icon: 'golden' },
    { zh: '午宴開席', en: 'Let the luncheon begin', time: '12:30', icon: 'cream' }
  ];

  const DEFAULT_HIGHLIGHTS = [
    {
      title: '歡樂夾娃娃機',
      desc: '不限次數，免費投幣。夾完為止\n請跟工作人員索取代幣',
      facilityId: 'claw',
      btnText: '查看位置'
    },
    {
      title: '回憶拍貼機',
      desc: '實現無限自拍自由，將手機照片上傳到拍貼機\n即可無限制列印照片唷！',
      facilityId: 'photobooth',
      btnText: '查看位置'
    },
    {
      title: '放電遊戲區',
      desc: '給前來參加的小寶貝一個放電的小場所\n有陪玩姊姊協助安全照看，讓爸媽可以享受餐點',
      facilityId: 'kids',
      btnText: '查看位置'
    }
  ];

  const DEFAULT_FACILITIES = {
    claw: {
      title: '歡樂夾娃娃機（前廳左上、送客門旁）',
      desc: '進入主廳前左手邊即可看見！不限次數免費投幣，夾完為止；請向現場工作人員索取代幣。'
    },
    photobooth: {
      title: '回憶拍貼機（前廳右下方）',
      desc: '進入前廳往右前方走到底！手機照片上傳拍貼機即可無限列印，歡迎 11:30 迎賓茶敘時搶先開拍。'
    },
    kids: {
      title: '放電遊戲區（主廳右後方 · 7.20m × 3.45m）',
      desc: '位於紅毯右側後方區域，有陪玩姊姊協助安全照看，讓爸媽可以安心享用佳餚。'
    },
    bar: {
      title: '迎賓酒會吧檯 & 小點（前廳右上方）',
      desc: '11:30 準時開放，提供迎賓飲品與精緻小點心。'
    },
    reception: {
      title: '男女方接待桌（前廳最左側）',
      desc: '由電梯廳進入晴空廳後左手邊即是接待桌，辦理簽到、領取喜餅與停車折抵。'
    },
    backdrop: {
      title: '拍照背板區（前廳正中央下方）',
      desc: '婚宴前與送客時段的夢幻打卡區，歡迎先與親友合照留念！'
    }
  };

  // Faithfully mapped from Grand Ballroom I (Straight Red Carpet, 29 tables: NO 4, NO 27)
  const TABLE_COORDS = [
    { id: '主桌', label: '主桌', x: 300, y: 114, r: 24, side: 'center', row: 0, defaultGroup: '主婚人與新人' },

    // Left of Red Carpet: 14 Even Tables (2,6,8,10 / 12,14,16,18 / 20,22,24 / 26,28,30)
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

    // Right of Red Carpet: 14 Odd Tables (1,3,5,7 / 9,11,13,15 / 17,19,21 / 23,25,29)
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
    {
      "name": "周建國",
      "table": "主桌",
      "group": "主婚人與新人",
      "note": ""
    },
    {
      "name": "林淑芬",
      "table": "主桌",
      "group": "主婚人與新人",
      "note": ""
    },
    {
      "name": "陳志明",
      "table": "主桌",
      "group": "主婚人與新人",
      "note": ""
    },
    {
      "name": "張秀梅",
      "table": "主桌",
      "group": "主婚人與新人",
      "note": ""
    },
    {
      "name": "Julian",
      "table": "主桌",
      "group": "主婚人與新人",
      "note": "新郎"
    },
    {
      "name": "Claire",
      "table": "主桌",
      "group": "主婚人與新人",
      "note": "新娘"
    },
    {
      "name": "林美玲",
      "table": "1",
      "group": "女方至親",
      "note": "素食"
    },
    {
      "name": "林宗翰",
      "table": "1",
      "group": "女方至親",
      "note": ""
    },
    {
      "name": "陳文豪",
      "table": "1",
      "group": "女方至親",
      "note": ""
    },
    {
      "name": "吳佳穎",
      "table": "3",
      "group": "女方親戚",
      "note": "兒童座椅 x1"
    },
    {
      "name": "陳怡靜",
      "table": "3",
      "group": "女方親戚",
      "note": ""
    },
    {
      "name": "蔡明憲",
      "table": "3",
      "group": "女方親戚",
      "note": ""
    },
    {
      "name": "周志遠",
      "table": "5",
      "group": "男方親友",
      "note": ""
    },
    {
      "name": "周佩珊",
      "table": "5",
      "group": "男方親友",
      "note": "不吃牛"
    },
    {
      "name": "何俊緯",
      "table": "5",
      "group": "男方親友",
      "note": ""
    },
    {
      "name": "陳阿嬤",
      "table": "7",
      "group": "女方長輩",
      "note": "素食"
    },
    {
      "name": "林伯父",
      "table": "7",
      "group": "女方長輩",
      "note": ""
    },
    {
      "name": "林伯母",
      "table": "7",
      "group": "女方長輩",
      "note": ""
    },
    {
      "name": "蘇郁雯",
      "table": "9",
      "group": "女方設計圈好友",
      "note": ""
    },
    {
      "name": "柯宇翔",
      "table": "9",
      "group": "女方設計圈好友",
      "note": ""
    },
    {
      "name": "江語晴",
      "table": "9",
      "group": "女方設計圈好友",
      "note": "蛋奶素"
    },
    {
      "name": "趙子豪",
      "table": "11",
      "group": "伴郎伴娘親友",
      "note": ""
    },
    {
      "name": "紀品妍",
      "table": "11",
      "group": "伴郎伴娘親友",
      "note": ""
    },
    {
      "name": "徐振宇",
      "table": "11",
      "group": "伴郎伴娘親友",
      "note": ""
    },
    {
      "name": "莊舒婷",
      "table": "13",
      "group": "女方高中姊妹",
      "note": ""
    },
    {
      "name": "沈雅琪",
      "table": "13",
      "group": "女方高中姊妹",
      "note": ""
    },
    {
      "name": "鍾依潔",
      "table": "13",
      "group": "女方高中姊妹",
      "note": "不吃海鮮"
    },
    {
      "name": "陳冠宇",
      "table": "15",
      "group": "男方同事",
      "note": ""
    },
    {
      "name": "高怡君",
      "table": "15",
      "group": "男方同事",
      "note": "蛋奶素"
    },
    {
      "name": "謝孟哲",
      "table": "15",
      "group": "男方同事",
      "note": ""
    },
    {
      "name": "張家銘",
      "table": "17",
      "group": "海外歸國親友",
      "note": ""
    },
    {
      "name": "廖欣霓",
      "table": "17",
      "group": "海外歸國親友",
      "note": ""
    },
    {
      "name": "温凱翔",
      "table": "17",
      "group": "海外歸國親友",
      "note": ""
    },
    {
      "name": "羅偉倫",
      "table": "19",
      "group": "男方部門同事",
      "note": ""
    },
    {
      "name": "施宛蓉",
      "table": "19",
      "group": "男方部門同事",
      "note": "不吃牛"
    },
    {
      "name": "方彥廷",
      "table": "19",
      "group": "男方部門同事",
      "note": ""
    },
    {
      "name": "丁冠廷",
      "table": "21",
      "group": "共同好友",
      "note": ""
    },
    {
      "name": "梁心瑜",
      "table": "21",
      "group": "共同好友",
      "note": ""
    },
    {
      "name": "游宗霖",
      "table": "21",
      "group": "共同好友",
      "note": ""
    },
    {
      "name": "洪健翔",
      "table": "23",
      "group": "攝影與工作夥伴",
      "note": ""
    },
    {
      "name": "唐采薇",
      "table": "23",
      "group": "攝影與工作夥伴",
      "note": ""
    },
    {
      "name": "宋韋成",
      "table": "23",
      "group": "攝影與工作夥伴",
      "note": ""
    },
    {
      "name": "郭奕廷",
      "table": "25",
      "group": "女方前同事",
      "note": ""
    },
    {
      "name": "潘芷芸",
      "table": "25",
      "group": "女方前同事",
      "note": "素食"
    },
    {
      "name": "戴宥辰",
      "table": "25",
      "group": "女方前同事",
      "note": ""
    },
    {
      "name": "盧品妤",
      "table": "29",
      "group": "親子好友桌",
      "note": "兒童餐 x1"
    },
    {
      "name": "蕭志豪",
      "table": "29",
      "group": "親子好友桌",
      "note": "兒童座椅 x1"
    },
    {
      "name": "顏佩妮",
      "table": "29",
      "group": "親子好友桌",
      "note": "兒童餐 x1"
    },
    {
      "name": "黃詩涵",
      "table": "2",
      "group": "男方至親",
      "note": ""
    },
    {
      "name": "周柏諺",
      "table": "2",
      "group": "男方至親",
      "note": ""
    },
    {
      "name": "周雅筑",
      "table": "2",
      "group": "男方至親",
      "note": ""
    },
    {
      "name": "張雅婷",
      "table": "6",
      "group": "女方閨蜜",
      "note": ""
    },
    {
      "name": "許安琪",
      "table": "6",
      "group": "女方閨蜜",
      "note": ""
    },
    {
      "name": "魏詩穎",
      "table": "6",
      "group": "女方閨蜜",
      "note": "不吃海鮮"
    },
    {
      "name": "劉子豪",
      "table": "8",
      "group": "男方親戚",
      "note": ""
    },
    {
      "name": "劉美華",
      "table": "8",
      "group": "男方親戚",
      "note": ""
    },
    {
      "name": "孫國強",
      "table": "8",
      "group": "男方親戚",
      "note": ""
    },
    {
      "name": "周爺爺",
      "table": "10",
      "group": "長輩親友",
      "note": "素食"
    },
    {
      "name": "周奶奶",
      "table": "10",
      "group": "長輩親友",
      "note": "素食"
    },
    {
      "name": "吳叔公",
      "table": "10",
      "group": "長輩親友",
      "note": ""
    },
    {
      "name": "王小明",
      "table": "12",
      "group": "男方大學好友",
      "note": ""
    },
    {
      "name": "李柏均",
      "table": "12",
      "group": "男方大學好友",
      "note": ""
    },
    {
      "name": "蔡承翰",
      "table": "12",
      "group": "男方大學好友",
      "note": "不吃牛"
    },
    {
      "name": "楊雅筑",
      "table": "14",
      "group": "女方大學同學",
      "note": ""
    },
    {
      "name": "鄭凱文",
      "table": "14",
      "group": "女方大學同學",
      "note": ""
    },
    {
      "name": "朱晏如",
      "table": "14",
      "group": "女方大學同學",
      "note": ""
    },
    {
      "name": "呂哲瑋",
      "table": "16",
      "group": "男方高中好友",
      "note": ""
    },
    {
      "name": "馮柏睿",
      "table": "16",
      "group": "男方高中好友",
      "note": ""
    },
    {
      "name": "程立群",
      "table": "16",
      "group": "男方高中好友",
      "note": ""
    },
    {
      "name": "曾子軒",
      "table": "18",
      "group": "女方公司同事",
      "note": ""
    },
    {
      "name": "胡瑋婷",
      "table": "18",
      "group": "女方公司同事",
      "note": ""
    },
    {
      "name": "白家豪",
      "table": "18",
      "group": "女方公司同事",
      "note": "蛋奶素"
    },
    {
      "name": "傅俊傑",
      "table": "20",
      "group": "男方研究所好友",
      "note": ""
    },
    {
      "name": "董政宇",
      "table": "20",
      "group": "男方研究所好友",
      "note": ""
    },
    {
      "name": "范姜琳",
      "table": "20",
      "group": "男方研究所好友",
      "note": ""
    },
    {
      "name": "賴思穎",
      "table": "22",
      "group": "社團好友",
      "note": ""
    },
    {
      "name": "藍士傑",
      "table": "22",
      "group": "社團好友",
      "note": ""
    },
    {
      "name": "韓佳臻",
      "table": "22",
      "group": "社團好友",
      "note": ""
    },
    {
      "name": "彭建宏",
      "table": "24",
      "group": "親友團",
      "note": ""
    },
    {
      "name": "嚴婉君",
      "table": "24",
      "group": "親友團",
      "note": ""
    },
    {
      "name": "田育誠",
      "table": "24",
      "group": "親友團",
      "note": ""
    },
    {
      "name": "周文彬",
      "table": "26",
      "group": "男方親戚二桌",
      "note": ""
    },
    {
      "name": "許麗華",
      "table": "26",
      "group": "男方親戚二桌",
      "note": "不吃牛"
    },
    {
      "name": "邱冠霖",
      "table": "26",
      "group": "男方親戚二桌",
      "note": ""
    },
    {
      "name": "林宥嘉",
      "table": "28",
      "group": "同學好友桌",
      "note": ""
    },
    {
      "name": "卓佳蓉",
      "table": "28",
      "group": "同學好友桌",
      "note": ""
    },
    {
      "name": "姜奕安",
      "table": "28",
      "group": "同學好友桌",
      "note": ""
    },
    {
      "name": "葉曉薇",
      "table": "30",
      "group": "親子同樂桌",
      "note": "兒童餐 x1"
    },
    {
      "name": "簡宏恩",
      "table": "30",
      "group": "親子同樂桌",
      "note": "兒童座椅 x1"
    },
    {
      "name": "余欣潔",
      "table": "30",
      "group": "親子同樂桌",
      "note": ""
    }
  ];

  const CFG = (typeof window !== 'undefined' && window.WEDDING_CONFIG) ? window.WEDDING_CONFIG : {};
  const ASSET_BASE = String(CFG.ASSET_BASE || './assets/web/').replace(/\/?$/, '/');

  const FLOWER_ICON_MAP = {
    crimson: ASSET_BASE + 'flower-crimson-daisy.webp',
    golden: ASSET_BASE + 'flower-golden-blossom.webp',
    cream: ASSET_BASE + 'flower-cream-blossom.webp'
  };

  // ==================== 2. APP STATE ====================
  let tableConfig = TABLE_COORDS.map(t => Object.assign({}, t));
  let guests = DEFAULT_GUESTS.map(g => Object.assign({}, g));
  let facilityInfo = Object.assign({}, DEFAULT_FACILITIES);
  let selectedTableId = null;
  let currentSearchQuery = '';
  let showTablemates = true;
  let showFloorplanMap = true;

  // ==================== 3. HELPERS ====================
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function nl2brEscaped(str) {
    return escapeHtml(str).replace(/\r?\n/g, '<br />');
  }

  function safeHref(url, fallbackUrl) {
    const u = String(url || '').trim();
    return /^https:\/\//i.test(u) ? u : fallbackUrl;
  }

  function parseBool(val, defaultVal) {
    if (val === undefined || val === null || String(val).trim() === '') return defaultVal;
    const s = String(val).trim().toUpperCase();
    if (s === 'FALSE' || s === '0' || s === 'NO' || s === 'N' || s === '否' || s === '關閉') {
      return false;
    }
    return true;
  }

  function normalizeImageUrl(rawUrl, fallbackUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return fallbackUrl || '';
    if (/^(\.\/|\.\.\/)+assets\//i.test(url)) return url;
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(url)) return url;

    const driveFile = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveFile) {
      return 'https://drive.google.com/thumbnail?id=' + driveFile[1] + '&sz=w1200';
    }
    const driveId = url.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*[?&]?id=([a-zA-Z0-9_-]+)/);
    if (driveId) {
      return 'https://drive.google.com/thumbnail?id=' + driveId[1] + '&sz=w1200';
    }
    return /^https:\/\//i.test(url) ? url : (fallbackUrl || '');
  }

  function resolveTextureUrl(val, fallbackPath) {
    const s = String(val || '').trim();
    if (!s) return fallbackPath;
    if (/^(burgundy|cream)-[1-4]$/i.test(s)) {
      return ASSET_BASE + s.toLowerCase() + '.jpg';
    }
    return normalizeImageUrl(s, fallbackPath);
  }

  function extractSheetId(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    const match = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match) return match[1];
    return /^[a-zA-Z0-9-_]{20,}$/.test(val) ? val : '';
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function showStatusNotice(msg) {
    const el = document.getElementById('sheet-status-toast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window.__sheetToastTimer);
    window.__sheetToastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 6500);
  }

  function setText(id, val) {
    if (val === undefined || val === null) return;
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  }

  // RFC 4180 CSV parser (handles quoted strings, "" escapes, \r\n, embedded \n)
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
    const url = 'https://docs.google.com/spreadsheets/d/' +
      encodeURIComponent(sheetId) +
      '/gviz/tq?tqx=out:csv&sheet=' +
      encodeURIComponent(tabName);
    const resp = await fetch(url, { mode: 'cors', cache: 'no-store' });
    if (!resp.ok) {
      throw new Error('HTTP ' + resp.status);
    }
    const text = await resp.text();
    // Guard against HTML login page redirect when sheet is not public
    if (/^\s*</i.test(text)) {
      throw new Error('Sheet not publicly readable');
    }
    return parseCsv(text);
  }

  // ==================== 4. DYNAMIC RENDERERS ====================
  function applySettings(rawSettings) {
    const s = Object.assign({}, DEFAULT_SETTINGS, rawSettings || {});
    if (s.site_title) document.title = s.site_title;

    const appEl = document.getElementById('wedding-app');
    if (appEl) {
      const bTex = new URL(resolveTextureUrl(s.burgundy_texture, ASSET_BASE + 'burgundy-4.jpg'), window.location.href).href;
      const cTex = new URL(resolveTextureUrl(s.cream_texture, ASSET_BASE + 'cream-3.jpg'), window.location.href).href;
      appEl.style.setProperty('--tex-burgundy', 'url("' + bTex + '")');
      appEl.style.setProperty('--tex-cream', 'url("' + cTex + '")');
    }

    setText('nav-brand', s.nav_brand);
    setText('nav-invite', s.nav_invite);
    setText('nav-schedule', s.nav_schedule);
    setText('nav-highlights', s.nav_highlights);
    setText('nav-seating', s.nav_seating);
    setText('nav-traffic', s.nav_traffic);

    setText('txt-hero-eyebrow', s.hero_eyebrow);
    setText('txt-couple-title', s.couple_title);
    setText('txt-hero-left', s.hero_left_label);
    setText('txt-hero-right', s.hero_right_label);
    setText('txt-hero-bottom', s.hero_bottom_label);
    setText('txt-hero-tagline', s.hero_tagline);
    setText('txt-hero-cta', s.hero_cta_text);

    setText('txt-monogram', s.monogram);
    setText('txt-wedding-date', s.wedding_date);
    setText('txt-venue-name', s.venue_name);
    setText('txt-venue-hall', s.venue_hall);
    setText('txt-venue-address', s.venue_address);
    setText('txt-venue-phone', s.venue_phone);
    setText('txt-map-btn', s.map_btn_text);
    setText('txt-cal-btn', s.calendar_btn_text);

    setText('txt-schedule-heading', s.schedule_heading);
    const faqHeadingEl = document.getElementById('txt-faq-heading');
    if (faqHeadingEl) faqHeadingEl.innerHTML = nl2brEscaped(s.faq_heading);

    setText('txt-seating-heading', s.seating_heading);
    setText('txt-seating-subtitle', s.seating_subtitle);
    setText('svg-map-title', s.seating_map_title);
    setText('txt-seating-footer-hint', s.seating_footer_hint);
    setText('txt-seating-footer-summary', s.seating_footer_summary);

    setText('txt-traffic-heading', s.traffic_heading);
    setText('txt-traffic-subtitle', s.traffic_subtitle);
    setText('txt-traffic-mrt-title', s.traffic_mrt_title);
    setText('txt-traffic-mrt-desc', s.traffic_mrt_desc);
    setText('txt-traffic-car-title', s.traffic_car_title);
    setText('txt-traffic-car-desc', s.traffic_car_desc);

    setText('txt-closing-quote', s.closing_quote);
    setText('txt-closing-meta', s.closing_meta);
    const closingMetaEl = document.getElementById('txt-closing-meta');
    if (CFG.SHOW_DEMO_SWITCHER !== false && closingMetaEl && closingMetaEl.parentElement && !document.getElementById('scrapbook-demo-footer-note')) {
      const note = document.createElement('p');
      note.id = 'scrapbook-demo-footer-note';
      note.style.cssText = 'margin:8px auto 0;font-size:11.5px;line-height:1.55;opacity:0.78;';
      note.textContent = '本頁為公開示範版型，內含之姓名、場地與賓客名單均為虛擬範例資料，非真實個資。';
      closingMetaEl.insertAdjacentElement('afterend', note);
    }

    const mapHref = safeHref(s.map_url, DEFAULT_SETTINGS.map_url);
    const calHref = safeHref(s.calendar_url, DEFAULT_SETTINGS.calendar_url);
    ['link-map-addr', 'link-map-btn'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = mapHref;
    });
    const calEl = document.getElementById('link-cal-btn');
    if (calEl) calEl.href = calHref;

    // Photos with automatic fallback to built-in portrait if remote image fails
    const defaultPhoto = ASSET_BASE + 'hero-family-portrait.jpg';
    const photoMap = {
      hero: normalizeImageUrl(s.photo_hero, defaultPhoto),
      scrapbook_left: normalizeImageUrl(s.photo_scrapbook_left, defaultPhoto),
      scrapbook_right: normalizeImageUrl(s.photo_scrapbook_right, defaultPhoto)
    };
    document.querySelectorAll('img[data-photo]').forEach(img => {
      const slot = img.getAttribute('data-photo');
      img.onerror = function () {
        if (!img.src.endsWith('/hero-family-portrait.jpg')) {
          img.src = defaultPhoto;
        }
      };
      if (photoMap[slot]) img.src = photoMap[slot];
    });

    // Visibility switches
    const showHighlights = parseBool(s.show_highlights_section, true);
    const showSeating = parseBool(s.show_seating_section, true);
    const showTraffic = parseBool(s.show_traffic_section, true);
    showFloorplanMap = parseBool(s.show_floorplan_map, true);
    showTablemates = parseBool(s.show_tablemates, true);

    toggleVisibility('sec-highlights', showHighlights);
    toggleVisibility('nav-highlights', showHighlights);
    toggleVisibility('sec-seating', showSeating);
    toggleVisibility('nav-seating', showSeating);
    toggleVisibility('btn-hero-cta', showSeating);
    toggleVisibility('sec-traffic', showTraffic);
    toggleVisibility('nav-traffic', showTraffic);
    toggleVisibility('map-scroll-box', showFloorplanMap);
    toggleVisibility('seating-footer-bar', showFloorplanMap);
    if (!showFloorplanMap) {
      toggleVisibility('facility-info-card', false);
    }
  }

  function toggleVisibility(id, visible) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !visible);
  }

  function renderSchedule(items) {
    const grid = document.getElementById('schedule-grid');
    if (!grid || !Array.isArray(items) || items.length === 0) return;

    const cols = Math.max(1, Math.min(4, items.length));
    grid.style.setProperty('--schedule-cols', String(cols));

    const fallbackIcons = ['crimson', 'golden', 'cream'];
    grid.innerHTML = items.map((item, idx) => {
      const rawIcon = String(item.icon || '').trim();
      const lower = rawIcon.toLowerCase();
      const imgSrc = FLOWER_ICON_MAP[lower] ||
        normalizeImageUrl(rawIcon, FLOWER_ICON_MAP[fallbackIcons[idx % 3]]);
      return (
        '<div class="w-schedule-item">' +
          '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(item.zh || '') + '" class="w-schedule-flower" />' +
          '<h3 class="w-schedule-zh font-serif-tc">' + escapeHtml(item.zh || '') + '</h3>' +
          '<p class="w-schedule-en font-script">' + escapeHtml(item.en || '') + '</p>' +
          '<p class="w-schedule-time font-serif-tc">' + escapeHtml(item.time || '') + '</p>' +
        '</div>'
      );
    }).join('');
  }

  function renderHighlights(items) {
    const container = document.getElementById('faq-list');
    if (!container || !Array.isArray(items) || items.length === 0) return;

    container.innerHTML = items.map(item => {
      const facId = String(item.facilityId || '').trim();
      const canJump = Boolean(facId && showFloorplanMap);
      const btnText = String(item.btnText || '查看位置').trim() || '查看位置';
      const btnHtml = canJump
        ? '<button type="button" onclick="jumpToFacility(\'' + escapeHtml(facId) + '\')" class="w-faq-link-btn font-serif-tc">' +
            '<span>' + escapeHtml(btnText) + '</span>' +
            '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" />' +
            '</svg>' +
          '</button>'
        : '';
      return (
        '<div>' +
          '<h3 class="w-faq-item-title font-serif-tc">' + escapeHtml(item.title || '') + '</h3>' +
          '<p class="w-faq-desc font-serif-tc">' + nl2brEscaped(item.desc || '') + '</p>' +
          btnHtml +
        '</div>'
      );
    }).join('');
  }

  // ==================== 5. SEATING & 29-TABLE SVG ====================
  function getTableConfig(tableId) {
    return tableConfig.find(t => t.id === String(tableId));
  }

  function getDirectionHint(tableId) {
    const t = getTableConfig(tableId);
    if (!t) return '';
    if (t.customArea) return t.customArea;
    if (t.id === '主桌') return '沿中央直線紅毯直走到底，位於主舞台正前方。';
    const sideText = t.side === 'left' ? '紅毯「左側」' : '紅毯「右側」';
    const depthText = t.row <= 2 ? '靠近舞台前段區域' : '靠近入口中後段區域';
    const colLabel = (t.x === 242 || t.x === 358)
      ? '第一排（緊鄰紅毯）'
      : ((t.x === 184 || t.x === 416)
        ? '第二排'
        : ((t.x === 126 || t.x === 474) ? '第三排' : '最外側靠牆排'));
    return '進入主廳後往' + sideText + colLabel + '，' + depthText + '。';
  }

  function getTableGroupName(tableId) {
    const match = guests.find(g => String(g.table) === String(tableId) && g.group && g.group.trim());
    if (match) return match.group;
    const cfg = getTableConfig(tableId);
    return cfg ? (cfg.customGroup || cfg.defaultGroup) : '';
  }

  function renderFloorPlanTables() {
    const layer = document.getElementById('svg-tables-layer');
    if (!layer) return;
    layer.innerHTML = '';

    tableConfig.forEach(t => {
      const isSelected = selectedTableId === t.id;
      const isMain = t.id === '主桌';
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('style', 'cursor:pointer;');
      g.setAttribute('data-table-id', t.id);
      g.addEventListener('click', () => {
        selectedTableId = t.id;
        currentSearchQuery = '';
        const input = document.getElementById('seat-search-input');
        const clearBtn = document.getElementById('seat-clear-btn');
        if (input) input.value = '';
        if (clearBtn) clearBtn.classList.add('hidden');
        renderFloorPlanTables();
        renderSeatResult();
      });

      if (isSelected) {
        const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        halo.setAttribute('cx', t.x);
        halo.setAttribute('cy', t.y);
        halo.setAttribute('r', t.r + 7);
        halo.setAttribute('fill', 'none');
        halo.setAttribute('stroke', '#C89D4C');
        halo.setAttribute('stroke-width', '3.5');
        halo.setAttribute('class', 'table-halo');
        g.appendChild(halo);
      }

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', t.x);
      circle.setAttribute('cy', t.y);
      circle.setAttribute('r', t.r);
      if (isSelected) {
        circle.setAttribute('fill', '#730F0F');
        circle.setAttribute('stroke', '#C89D4C');
        circle.setAttribute('stroke-width', '3');
        circle.setAttribute('filter', 'url(#glowGold)');
      } else if (isMain) {
        circle.setAttribute('fill', '#E2C488');
        circle.setAttribute('stroke', '#730F0F');
        circle.setAttribute('stroke-width', '2');
      } else {
        circle.setAttribute('fill', '#F0E4CE');
        circle.setAttribute('stroke', '#8C6D3F');
        circle.setAttribute('stroke-width', '1.3');
      }
      g.appendChild(circle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', t.x);
      text.setAttribute('y', t.y + (isMain ? 4.5 : 4));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', isMain ? '12' : '11.5');
      text.setAttribute('font-weight', '700');
      text.setAttribute('fill', isSelected ? '#F4EBDD' : '#450A0A');
      text.textContent = t.label;
      g.appendChild(text);

      layer.appendChild(g);
    });
  }

  function renderSeatResult() {
    const container = document.getElementById('seat-result-card');
    if (!container) return;
    const q = currentSearchQuery.trim().toLowerCase();

    if (q) {
      const matches = guests.filter(g =>
        g.name.toLowerCase().includes(q) ||
        g.group.toLowerCase().includes(q) ||
        String(g.table).toLowerCase() === q ||
        (g.table + '桌').toLowerCase() === q
      );

      if (matches.length === 0) {
        selectedTableId = null;
        renderFloorPlanTables();
        container.innerHTML =
          '<div class="w-band-not-found">' +
            '<strong>找不到「' + escapeHtml(currentSearchQuery) + '」的座位資料</strong>' +
            '<span>請確認姓名或桌號是否輸入正確，或直接點擊下方平面圖圓桌查看桌次資訊。</span>' +
          '</div>';
        return;
      }

      const primary = matches[0];
      selectedTableId = String(primary.table);
      renderFloorPlanTables();

      const tablemates = guests.filter(g => String(g.table) === String(primary.table));
      const tableLabel = primary.table === '主桌' ? '主桌' : '第 ' + escapeHtml(primary.table) + ' 桌';

      let otherMatchesHtml = '';
      if (matches.length > 1) {
        otherMatchesHtml =
          '<div class="w-other-matches">' +
            '<span>其他符合結果：</span>' +
            matches.map(m =>
              '<button type="button" class="w-other-match-btn" onclick="focusTableFromMatch(\'' + escapeHtml(m.table) + '\', \'' + escapeHtml(m.name) + '\')">' +
                escapeHtml(m.name) + '（' + (m.table === '主桌' ? '主桌' : escapeHtml(m.table) + '桌') + '）' +
              '</button>'
            ).join('') +
          '</div>';
      }

      container.innerHTML = renderTableCardHtml({
        headline: escapeHtml(primary.name) + ' 您好！您的座位在 ' + tableLabel,
        tableId: primary.table,
        groupName: primary.group || getTableGroupName(primary.table),
        note: primary.note,
        tablemates: tablemates,
        highlightName: primary.name,
        extraHtml: otherMatchesHtml
      });
      return;
    }

    if (selectedTableId) {
      const tablemates = guests.filter(g => String(g.table) === String(selectedTableId));
      const tableLabel = selectedTableId === '主桌' ? '主桌' : '第 ' + escapeHtml(selectedTableId) + ' 桌';
      container.innerHTML = renderTableCardHtml({
        headline: tableLabel + ' 座位資訊',
        tableId: selectedTableId,
        groupName: getTableGroupName(selectedTableId),
        note: '',
        tablemates: tablemates,
        highlightName: null,
        extraHtml: ''
      });
      return;
    }

    container.innerHTML = '';
  }

  function renderTableCardHtml(opts) {
    const headline = opts.headline;
    const tableId = opts.tableId;
    const groupName = opts.groupName;
    const note = opts.note;
    const tablemates = opts.tablemates || [];
    const highlightName = opts.highlightName;
    const extraHtml = opts.extraHtml || '';

    let matesHtml = '';
    if (showTablemates) {
      if (tablemates.length > 0) {
        matesHtml =
          '<div class="w-mates-wrap">' +
            '<div class="w-mates-label">同桌賓客（共 ' + tablemates.length + ' 位記錄）：</div>' +
            '<div class="w-mates-list">' +
              tablemates.map(m => {
                const isSelf = highlightName && m.name === highlightName;
                return '<span class="w-mate-chip' + (isSelf ? ' is-self' : '') + '">' +
                  escapeHtml(m.name) + (m.note ? ' · ' + escapeHtml(m.note) : '') +
                '</span>';
              }).join('') +
            '</div>' +
          '</div>';
      } else {
        matesHtml =
          '<div class="w-mates-wrap">' +
            '<div class="w-mates-label" style="font-weight:400;opacity:0.75;">此桌目前尚未建立賓客名單。</div>' +
          '</div>';
      }
    }

    return (
      '<div class="w-band-result">' +
        '<div class="w-band-head">' +
          '<div>' +
            '<div class="w-badge-row">' +
              '<span class="w-badge-table">' + (tableId === '主桌' ? '主桌' : escapeHtml(tableId) + ' 號桌') + '</span>' +
              '<span class="w-badge-group">' + escapeHtml(groupName || '親友桌') + '</span>' +
              (note ? '<span class="w-badge-note">備註：' + escapeHtml(note) + '</span>' : '') +
            '</div>' +
            '<h3 class="w-band-title">' + headline + '</h3>' +
            '<p class="w-band-hint"><strong>位置指引：</strong>' + escapeHtml(getDirectionHint(tableId)) + '</p>' +
          '</div>' +
          '<button type="button" onclick="clearSeatSelection()" class="w-band-close">清除</button>' +
        '</div>' +
        matesHtml +
        extraHtml +
      '</div>'
    );
  }

  function focusTableFromMatch(tableId, name) {
    currentSearchQuery = name;
    const input = document.getElementById('seat-search-input');
    const clearBtn = document.getElementById('seat-clear-btn');
    if (input) input.value = name;
    if (clearBtn) clearBtn.classList.remove('hidden');
    selectedTableId = String(tableId);
    renderSeatResult();
  }

  function clearSeatSelection() {
    selectedTableId = null;
    currentSearchQuery = '';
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
        node.style.opacity = '1';
        node.style.filter = '';
      } else if (node.getAttribute('data-facility') === fac) {
        node.style.opacity = '1';
        node.style.filter = 'url(#glowGold)';
      } else {
        node.style.opacity = '0.32';
        node.style.filter = '';
      }
    });

    const infoCard = document.getElementById('facility-info-card');
    if (!infoCard) return;
    if (fac === 'all' || !facilityInfo[fac]) {
      infoCard.classList.add('hidden');
    } else {
      document.getElementById('facility-info-title').textContent = facilityInfo[fac].title;
      document.getElementById('facility-info-desc').textContent = facilityInfo[fac].desc;
      infoCard.classList.remove('hidden');
    }
  }

  function jumpToFacility(fac) {
    selectFacility(fac);
    scrollToSection('sec-seating');
  }

  // Expose handlers referenced by inline onclick attributes
  window.scrollToSection = scrollToSection;
  window.focusTableFromMatch = focusTableFromMatch;
  window.clearSeatSelection = clearSeatSelection;
  window.selectFacility = selectFacility;
  window.jumpToFacility = jumpToFacility;

  // ==================== 6. GOOGLE SHEETS LOADER ====================
  async function loadFromGoogleSheet(sheetId) {
    const tabs = ['網站設定', '婚禮流程', '婚禮亮點', '場地設施', '桌次定義', '賓客名單'];
    const settled = await Promise.allSettled(
      tabs.map(tab => fetchSheetTabCsv(sheetId, tab))
    );

    const anySucceeded = settled.some(r => r.status === 'fulfilled');
    if (!anySucceeded) {
      showStatusNotice('無法讀取指定 Google 試算表：請確認試算表共用權限已設為「知道連結的使用者皆可檢視」，目前顯示預設內容。');
      return;
    }

    let settingsMerged = Object.assign({}, DEFAULT_SETTINGS);
    let scheduleItems = DEFAULT_SCHEDULE.slice();
    let highlightItems = DEFAULT_HIGHLIGHTS.slice();

    // Tab 0: 網站設定
    if (settled[0].status === 'fulfilled' && settled[0].value.length > 1) {
      const rows = settled[0].value;
      for (let i = 1; i < rows.length; i++) {
        const key = String(rows[i][0] || '').trim();
        if (key) {
          settingsMerged[key] = rows[i][1] !== undefined ? String(rows[i][1]).trim() : '';
        }
      }
    }

    // Tab 1: 婚禮流程
    if (settled[1].status === 'fulfilled' && settled[1].value.length > 1) {
      const parsed = settled[1].value.slice(1)
        .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
        .map(r => ({
          zh: String(r[0] || '').trim(),
          en: String(r[1] || '').trim(),
          time: String(r[2] || '').trim(),
          icon: String(r[3] || '').trim()
        }));
      if (parsed.length > 0) scheduleItems = parsed;
    }

    // Tab 2: 婚禮亮點
    if (settled[2].status === 'fulfilled' && settled[2].value.length > 1) {
      const parsed = settled[2].value.slice(1)
        .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
        .map(r => ({
          title: String(r[0] || '').trim(),
          desc: String(r[1] || '').trim(),
          facilityId: String(r[2] || '').trim(),
          btnText: String(r[3] || '').trim()
        }));
      if (parsed.length > 0) highlightItems = parsed;
    }

    // Tab 3: 場地設施
    if (settled[3].status === 'fulfilled' && settled[3].value.length > 1) {
      const nextFacilities = Object.assign({}, DEFAULT_FACILITIES);
      settled[3].value.slice(1).forEach(r => {
        const code = String(r[0] || '').trim();
        const title = String(r[1] || '').trim();
        if (code && title) {
          nextFacilities[code] = {
            title: title,
            desc: String(r[2] || '').trim()
          };
        }
      });
      facilityInfo = nextFacilities;
    }

    // Tab 4: 桌次定義
    if (settled[4].status === 'fulfilled' && settled[4].value.length > 1) {
      const customById = {};
      settled[4].value.slice(1).forEach(r => {
        const id = String(r[0] || '').trim();
        if (id) {
          customById[id] = {
            group: String(r[1] || '').trim(),
            area: String(r[2] || '').trim()
          };
        }
      });
      tableConfig = TABLE_COORDS.map(base => {
        const over = customById[base.id];
        return over
          ? Object.assign({}, base, {
              customGroup: over.group || base.defaultGroup,
              customArea: over.area || ''
            })
          : Object.assign({}, base);
      });
    }

    // Tab 5: 賓客名單
    if (settled[5].status === 'fulfilled' && settled[5].value.length > 1) {
      const nextGuests = [];
      settled[5].value.slice(1).forEach(r => {
        const name = String(r[0] || '').trim();
        const table = String(r[1] || '').trim();
        if (name && table) {
          nextGuests.push({
            name: name,
            table: table,
            group: String(r[2] || '').trim(),
            note: String(r[3] || '').trim()
          });
        }
      });
      guests = nextGuests;
    }

    applySettings(settingsMerged);
    renderSchedule(scheduleItems);
    renderHighlights(highlightItems);
    renderFloorPlanTables();
    renderSeatResult();
  }

  function applyJsonPayload(data) {
    if (!data || typeof data !== 'object') return;
    if (data.facilities) {
      facilityInfo = Object.assign({}, DEFAULT_FACILITIES, data.facilities);
    }
    if (Array.isArray(data.tables)) {
      const customById = {};
      data.tables.forEach(t => { if (t && t.id) customById[String(t.id)] = t; });
      tableConfig = TABLE_COORDS.map(base => {
        const over = customById[base.id];
        return over
          ? Object.assign({}, base, { customGroup: over.group || base.defaultGroup, customArea: over.area || '' })
          : Object.assign({}, base);
      });
    }
    if (Array.isArray(data.guests)) guests = data.guests;
    if (data.settings) applySettings(data.settings);
    if (Array.isArray(data.schedule) && data.schedule.length > 0) renderSchedule(data.schedule);
    if (Array.isArray(data.highlights) && data.highlights.length > 0) renderHighlights(data.highlights);
    renderFloorPlanTables();
    renderSeatResult();
  }

  async function loadFromDataUrl(dataUrl) {
    try {
      const resp = await fetch(dataUrl, { cache: 'no-store' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      applyJsonPayload(data);
    } catch (err) {
      showStatusNotice('無法載入預設快照資料，目前顯示範本內容。');
    }
  }

  async function loadFromGasApi(apiUrl) {
    try {
      const resp = await fetch(apiUrl, { cache: 'no-store' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      applyJsonPayload(data);
    } catch (err) {
      showStatusNotice('無法連線至 Google Apps Script API，目前顯示預設內容。');
    }
  }

  // ==================== 7. BOOTSTRAP ====================
  document.addEventListener('DOMContentLoaded', () => {
    // Instant first paint with built-in sample data (zero blank screen)
    applySettings(DEFAULT_SETTINGS);
    renderSchedule(DEFAULT_SCHEDULE);
    renderHighlights(DEFAULT_HIGHLIGHTS);
    renderFloorPlanTables();

    const paramsTop = new URLSearchParams(window.location.search);
    const demoSwitcher = document.getElementById('demo-switcher-pill');
    if (demoSwitcher && CFG.SHOW_DEMO_SWITCHER === true && paramsTop.get('preview_shot') !== '1') {
      demoSwitcher.classList.remove('hidden');
    }

    // Wire anchor links & search events
    document.querySelectorAll('.nav-anchor').forEach(link => {
      link.addEventListener('click', e => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#')) {
          e.preventDefault();
          scrollToSection(href.slice(1));
        }
      });
    });

    const searchInput = document.getElementById('seat-search-input');
    const searchBtn = document.getElementById('seat-search-btn');
    const clearBtn = document.getElementById('seat-clear-btn');

    const runSearch = () => {
      currentSearchQuery = searchInput ? searchInput.value : '';
      if (clearBtn) clearBtn.classList.toggle('hidden', !currentSearchQuery.trim());
      renderSeatResult();
    };

    if (searchInput) {
      searchInput.addEventListener('input', runSearch);
      searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          runSearch();
        }
      });
    }
    if (searchBtn) searchBtn.addEventListener('click', runSearch);
    if (clearBtn) clearBtn.addEventListener('click', clearSeatSelection);

    // Resolve live Google Sheet, snapshot JSON, or optional GAS API endpoint
    const params = new URLSearchParams(window.location.search);
    const dataUrl = String(CFG.DATA_URL || '').trim();
    const apiUrl = String(params.get('api') || CFG.GAS_API_URL || '').trim();
    const sheetId = extractSheetId(params.get('sheet') || CFG.SHEET_ID || '');

    if (sheetId) {
      loadFromGoogleSheet(sheetId);
    } else if (dataUrl) {
      loadFromDataUrl(dataUrl);
    } else if (/^https:\/\//i.test(apiUrl)) {
      loadFromGasApi(apiUrl);
    }

    // Live Wedding Studio postMessage bridge
    window.addEventListener('message', ev => {
      if (ev.origin !== window.location.origin && window.location.protocol !== 'file:') return;
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'WEDDING_STUDIO_PREVIEW' && msg.payload) {
        applyJsonPayload(msg.payload);
      }
    });
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'WEDDING_PREVIEW_READY', slug: CFG.CLIENT_SLUG || 'scrapbook' }, '*');
      }
    } catch (err) { /* ignore */ }
  });
})();
