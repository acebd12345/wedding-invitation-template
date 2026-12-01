/**
 * Josh & Mina Wedding Template — Google Apps Script Backend & Sheet CMS Helper
 * 2026-12-12 · Taipei Marriott Hotel 5F Grand Ballroom I (29 tables)
 */

const SHEET_SETTINGS = '網站設定';
const SHEET_SCHEDULE = '婚禮流程';
const SHEET_HIGHLIGHTS = '婚禮亮點';
const SHEET_FACILITIES = '場地設施';
const SHEET_TABLES = '桌次定義';
const SHEET_GUESTS = '賓客名單';

const GITHUB_PAGES_BASE = 'https://acebd12345.github.io/wedding-invitation-template/';
const CACHE_KEY = 'WEDDING_DATA_V2';
const CACHE_TTL = 60; // seconds

/** 29-table Grand Ballroom I definition (Straight Red Carpet, omitting 4 & 27) */
const DEFAULT_TABLES = [
  { id: '主桌', group: '主婚人與新人', area: '中央主舞台前', seats: 12 },

  // Right of Red Carpet (Odd: 1,3,5,7 / 9,11,13,15 / 17,19,21 / 23,25,29)
  { id: '1',  group: '女方至親',       area: '紅毯右側第 1 排前段', seats: 10 },
  { id: '3',  group: '女方親戚',       area: '紅毯右側第 1 排前段', seats: 10 },
  { id: '5',  group: '男方親友',       area: '紅毯右側第 1 排中段', seats: 10 },
  { id: '7',  group: '女方長輩',       area: '紅毯右側第 1 排後段', seats: 10 },
  { id: '9',  group: '女方設計圈好友', area: '紅毯右側第 2 排前段', seats: 10 },
  { id: '11', group: '伴郎伴娘親友',   area: '紅毯右側第 2 排前段', seats: 10 },
  { id: '13', group: '女方高中姊妹',   area: '紅毯右側第 2 排中段', seats: 10 },
  { id: '15', group: '男方同事',       area: '紅毯右側第 2 排後段', seats: 10 },
  { id: '17', group: '海外歸國親友',   area: '紅毯右側第 3 排前段', seats: 10 },
  { id: '19', group: '男方部門同事',   area: '紅毯右側第 3 排中段', seats: 10 },
  { id: '21', group: '共同好友',       area: '紅毯右側第 3 排後段', seats: 10 },
  { id: '23', group: '攝影與工作夥伴', area: '紅毯右側靠牆前段',   seats: 10 },
  { id: '25', group: '女方前同事',     area: '紅毯右側靠牆中段',   seats: 10 },
  { id: '29', group: '親子好友桌',     area: '紅毯右側靠牆近遊戲區', seats: 10 },

  // Left of Red Carpet (Even: 2,6,8,10 / 12,14,16,18 / 20,22,24 / 26,28,30)
  { id: '2',  group: '男方至親',       area: '紅毯左側第 1 排前段', seats: 10 },
  { id: '6',  group: '女方閨蜜',       area: '紅毯左側第 1 排前段', seats: 10 },
  { id: '8',  group: '男方親戚',       area: '紅毯左側第 1 排中段', seats: 10 },
  { id: '10', group: '長輩親友',       area: '紅毯左側第 1 排後段', seats: 10 },
  { id: '12', group: '男方大學好友',   area: '紅毯左側第 2 排前段', seats: 10 },
  { id: '14', group: '女方大學同學',   area: '紅毯左側第 2 排前段', seats: 10 },
  { id: '16', group: '男方高中好友',   area: '紅毯左側第 2 排中段', seats: 10 },
  { id: '18', group: '女方公司同事',   area: '紅毯左側第 2 排後段', seats: 10 },
  { id: '20', group: '男方研究所好友', area: '紅毯左側第 3 排前段', seats: 10 },
  { id: '22', group: '社團好友',       area: '紅毯左側第 3 排中段', seats: 10 },
  { id: '24', group: '親友團',         area: '紅毯左側第 3 排後段', seats: 10 },
  { id: '26', group: '男方親戚二桌',   area: '紅毯左側靠牆前段',   seats: 10 },
  { id: '28', group: '同學好友桌',     area: '紅毯左側靠牆中段',   seats: 10 },
  { id: '30', group: '親子同樂桌',     area: '紅毯左側靠牆後段',   seats: 10 }
];

const DEFAULT_SETTINGS_LIST = [
  { key: 'site_title',              value: 'Josh & Mina Wedding Invitation',  desc: '瀏覽器分頁標題' },
  { key: 'nav_brand',               value: 'J & M',                           desc: '上方導覽列左上角縮寫' },
  { key: 'nav_invite',              value: '喜帖',                            desc: '導覽列第 1 個連結名稱' },
  { key: 'nav_schedule',            value: '流程',                            desc: '導覽列第 2 個連結名稱' },
  { key: 'nav_highlights',          value: '亮點',                            desc: '導覽列第 3 個連結名稱' },
  { key: 'nav_seating',             value: '找座位',                          desc: '導覽列第 4 個連結名稱' },
  { key: 'nav_traffic',             value: '交通',                            desc: '導覽列第 5 個連結名稱' },

  { key: 'hero_eyebrow',            value: 'Wedding Invitation',              desc: '首屏最上方英文字標題' },
  { key: 'couple_title',            value: 'Josh and Mina',                   desc: '首屏新人大標題（建議英文）' },
  { key: 'hero_left_label',         value: 'Bride',                           desc: '首屏照片左側稱謂' },
  { key: 'hero_right_label',        value: 'Bridegroom',                      desc: '首屏照片右側稱謂' },
  { key: 'hero_bottom_label',       value: 'Page Boy',                        desc: '首屏照片下方稱謂' },
  { key: 'hero_tagline',            value: 'Two years later, we still do!',   desc: '首屏底部標語' },
  { key: 'hero_cta_text',           value: '查詢座位與平面圖',                desc: '首屏往下跳轉按鈕文字' },

  { key: 'monogram',                value: 'JM',                              desc: '喜帖拼貼左側酒紅小卡字母' },
  { key: 'wedding_date',            value: '2026年 12月12日',                  desc: '婚禮日期顯示文字' },
  { key: 'venue_name',              value: '台北萬豪酒店',                    desc: '婚宴飯店名稱' },
  { key: 'venue_hall',              value: '萬豪5樓萬豪一廳',                 desc: '樓層與廳別' },
  { key: 'venue_address',           value: '台北市中山區樂群二路199號',        desc: '飯店地址（點擊會跳轉 map_url）' },
  { key: 'venue_phone',             value: '(02) 8502-9999',                 desc: '飯店電話（純文字顯示）' },
  { key: 'map_url',                 value: 'https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%8C%97%E8%90%AC%E8%B1%AA%E9%85%92%E5%BA%97', desc: 'Google Maps 導航網址' },
  { key: 'calendar_url',            value: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Josh+%26+Mina+%E5%A9%9A%E7%A6%AE%E5%AE%B4%E5%AE%A2&dates=20261212T173000/20261212T213000&ctz=Asia/Taipei&location=%E5%8F%B0%E5%8C%97%E5%B8%82%E4%B8%AD%E5%B1%B1%E5%8D%80%E6%A8%82%E7%BE%A4%E4%BA%8C%E8%B7%AF199%E8%99%9F', desc: '加入 Google 日曆連結' },
  { key: 'map_btn_text',            value: '地圖導航',                        desc: '地圖導航按鈕文字' },
  { key: 'calendar_btn_text',       value: '加入日曆',                        desc: '加入日曆按鈕文字' },

  { key: 'photo_hero',              value: '',                                desc: '首屏拍立得網址（留空顯示預設合照；支援 Google Drive 分享連結）' },
  { key: 'photo_scrapbook_left',    value: '',                                desc: '喜帖拼貼左上角照片網址' },
  { key: 'photo_scrapbook_right',   value: '',                                desc: '喜帖拼貼右下角照片網址' },
  { key: 'burgundy_texture',        value: 'burgundy-4',                      desc: '酒紅底紋（burgundy-1 ~ burgundy-4，預設 4 手工紙，或填 https 圖片網址）' },
  { key: 'cream_texture',           value: 'cream-3',                         desc: '米白底紋（cream-1 ~ cream-4，預設 3 羊皮紙，或填 https 圖片網址）' },

  { key: 'schedule_heading',        value: 'About the Wedding',               desc: '婚禮流程大標題' },
  { key: 'faq_heading',             value: 'Frequently\nAsked Qs',            desc: '亮點介紹大標題（可用換行）' },

  { key: 'seating_heading',         value: 'Seating Chart',                   desc: '座位區主標題' },
  { key: 'seating_subtitle',        value: '萬豪一廳 29 桌直線紅毯座位查詢 ＆ 互動平面圖', desc: '座位區副標題' },
  { key: 'seating_map_title',       value: 'Grand Ballroom I · 直線紅毯 29 桌（不含 4 號、27 號）', desc: '平面圖上方標示文字' },
  { key: 'seating_footer_hint',     value: '點擊任一圓桌可檢視親友名單；點擊區塊可查看設施位置', desc: '平面圖左下角提示' },
  { key: 'seating_footer_summary',  value: '共 29 桌（主桌＋左 14 桌＋右 14 桌）', desc: '平面圖右下角摘要' },

  { key: 'show_highlights_section', value: 'TRUE',                            desc: '是否顯示「婚禮亮點／QA」區塊（TRUE / FALSE）' },
  { key: 'show_seating_section',    value: 'TRUE',                            desc: '是否顯示整個「找座位」區塊（TRUE / FALSE）' },
  { key: 'show_floorplan_map',      value: 'TRUE',                            desc: '是否顯示萬豪一廳平面圖（TRUE / FALSE）' },
  { key: 'show_tablemates',         value: 'TRUE',                            desc: '查詢座位時是否顯示同桌親友（TRUE / FALSE）' },
  { key: 'show_traffic_section',    value: 'TRUE',                            desc: '是否顯示「交通與停車指引」區塊（TRUE / FALSE）' },

  { key: 'traffic_heading',         value: '交通與停車指引',                  desc: '交通區塊主標題' },
  { key: 'traffic_subtitle',        value: '台北萬豪酒店 Taipei Marriott Hotel · 5F 萬豪一廳', desc: '交通區塊副標題' },
  { key: 'traffic_mrt_title',       value: '搭乘捷運',                        desc: '捷運指引標題' },
  { key: 'traffic_mrt_desc',        value: '文湖線「劍南路站」3 號出口出站，沿敬業二路步行約 8 分鐘即可抵達台北萬豪酒店。', desc: '捷運指引說明' },
  { key: 'traffic_car_title',       value: '自行開車與停車',                  desc: '開車停車標題' },
  { key: 'traffic_car_desc',        value: '飯店備有地下停車場（樂群二路入口），請將停車磁扣攜帶至 5F 接待桌進行婚宴停車折抵。', desc: '開車停車說明' },

  { key: 'closing_quote',           value: 'Just having you here is the best.', desc: '頁尾感謝金句' },
  { key: 'closing_meta',            value: 'Josh & Mina · 2026.12.12',        desc: '頁尾署名與日期' },

  // 以下欄位專為 5 款全螢幕婚紗電影風版型（cinematic / minimal / nature / romantic / vintage）預留
  { key: 'template',                value: 'scrapbook',                       desc: '版型選擇：scrapbook（復古拼貼）或 cinematic / minimal / nature / romantic / vintage' },
  { key: 'wedding_datetime',        value: '2026-12-12T17:30:00+08:00',       desc: '婚禮精確時間（ISO 8601，用於倒數計時器與 .ics 日曆）' },
  { key: 'couple_title_zh',         value: 'Josh & Mina',                     desc: '中文模式顯示之新人姓名' },
  { key: 'couple_title_en',         value: 'Josh and Mina',                   desc: '英文模式顯示之新人姓名' },
  { key: 'story_zh',                value: '那年午後的一杯熱拿鐵，成了我們生命中最溫柔的座標，誠摯邀請您共同見證我們的新篇章。', desc: '中文版愛情故事段落' },
  { key: 'story_en',                value: 'That warm afternoon grew into the gentlest anchor of our lives. We warmly invite you to celebrate with us.', desc: '英文版愛情故事段落' },
  { key: 'dress_code_zh',           value: '正式 / 半正式禮服',               desc: '中文著裝建議' },
  { key: 'dress_code_en',           value: 'Formal / Semi-formal',            desc: '英文著裝建議' },
  { key: 'hero_video_url',          value: '',                                desc: '選填：全螢幕背景影片 https:// MP4 網址（留空則顯示 photo_hero）' },
  { key: 'gallery_photos',          value: '',                                desc: '婚紗相簿照片清單（多張網址請換行或用逗號分隔，支援 Google Drive 連結）' },
  { key: 'show_rsvp_section',       value: 'FALSE',                           desc: '是否顯示出席回覆表單（TRUE / FALSE）' },
  { key: 'rsvp_formspree_id',       value: '',                                desc: 'Formspree 表單代碼（啟用 RSVP 回覆收集用）' },
  { key: 'rsvp_max_guests',         value: '4',                               desc: 'RSVP 表單單次最多選擇人數' },
  { key: 'bgm_url',                 value: '',                                desc: '選填：背景音樂 MP3 公開網址（留空則隱藏播放鈕）' }
];

const DEFAULT_SCHEDULE_ROWS = [
  ['迎賓酒會', 'Welcome Reception', '17:30', 'crimson'],
  ['賓客入席', 'Guest seating', '18:00', 'golden'],
  ['宴會開始', 'Let the banquet begin', '18:30', 'cream']
];

const DEFAULT_HIGHLIGHTS_ROWS = [
  ['歡樂夾娃娃機', '不限次數，免費投幣。夾完為止\n請跟工作人員索取代幣', 'claw', '查看位置'],
  ['回憶拍貼機', '實現無限自拍自由，將手機照片上傳到拍貼機\n即可無限制列印照片唷！', 'photobooth', '查看位置'],
  ['放電遊戲區', '給前來參加的小寶貝一個放電的小場所\n有陪玩姊姊協助安全照看，讓爸媽可以享受餐點', 'kids', '查看位置']
];

const DEFAULT_FACILITIES_ROWS = [
  ['claw', '歡樂夾娃娃機（前廳左上、送客門旁）', '進入主廳前左手邊即可看見！不限次數免費投幣，夾完為止；請向現場工作人員索取代幣。'],
  ['photobooth', '回憶拍貼機（前廳右下方）', '進入前廳往右前方走到底！手機照片上傳拍貼機即可無限列印，歡迎 17:30 迎賓酒會時搶先開拍。'],
  ['kids', '放電遊戲區（主廳右後方 · 7.20m × 3.45m）', '位於紅毯右側後方區域，有陪玩姊姊協助安全照看，讓爸媽可以安心享用佳餚。'],
  ['bar', '迎賓酒會吧檯 & 小點（前廳右上方）', '17:30 準時開放，提供迎賓飲品與精緻小點心。'],
  ['reception', '男女方接待桌（前廳最左側）', '由電梯廳進入萬豪一廳後左手邊即是接待桌，辦理簽到、領取喜餅與停車折抵。'],
  ['backdrop', '拍照背板區（前廳正中央下方）', '婚宴前與送客時段的夢幻打卡區，歡迎先與親友合照留念！']
];

const SAMPLE_GUESTS = [
  ['周建國', '主桌', '主婚人與新人', ''],
  ['林淑芬', '主桌', '主婚人與新人', ''],
  ['陳志明', '主桌', '主婚人與新人', ''],
  ['張秀梅', '主桌', '主婚人與新人', ''],
  ['Josh',   '主桌', '主婚人與新人', '新郎'],
  ['Mina',   '主桌', '主婚人與新人', '新娘'],
  ['林美玲', '1',    '女方至親',     '素食'],
  ['吳佳穎', '3',    '女方親戚',     '兒童座椅 x1'],
  ['黃詩涵', '2',    '男方至親',     ''],
  ['張雅婷', '6',    '女方閨蜜',     ''],
  ['王小明', '12',   '男方大學好友', ''],
  ['陳冠宇', '15',   '男方同事',     ''],
  ['張家銘', '17',   '海外歸國親友', ''],
  ['盧品妤', '29',   '親子好友桌',   '兒童餐 x1']
];

/**
 * Web App HTTP GET entrypoint.
 * Supports `?format=json` as an optional JSON API in addition to full GAS HtmlService hosting.
 * @param {GoogleAppsScript.Events.DoGet} e
 */
function doGet(e) {
  const data = getWeddingData(false);
  if (e && e.parameter && e.parameter.format === 'json') {
    return ContentService
      .createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const template = HtmlService.createTemplateFromFile('Index');
  template.initialDataJson = JSON.stringify(data).replace(/</g, '\\u003c');
  template.pageTitle = (data.settings && data.settings.site_title) || 'Josh & Mina Wedding Invitation';

  return template
    .evaluate()
    .setTitle(template.pageTitle)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Include partial HTML template files inside Index.html.
 * @param {string} filename
 * @return {string}
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Convert Google Drive share links to direct thumbnail URLs and validate https:// URLs.
 * @param {string} rawUrl
 * @return {string}
 */
function normalizeImageUrl_(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';

  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch) {
    return 'https://drive.google.com/thumbnail?id=' + driveFileMatch[1] + '&sz=w1200';
  }

  const driveIdMatch = url.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*[?&]?id=([a-zA-Z0-9_-]+)/);
  if (driveIdMatch) {
    return 'https://drive.google.com/thumbnail?id=' + driveIdMatch[1] + '&sz=w1200';
  }

  return /^https:\/\//i.test(url) ? url : '';
}

/**
 * Build default settings object map from DEFAULT_SETTINGS_LIST.
 * @return {Object}
 */
function getDefaultSettingsMap_() {
  const map = {};
  DEFAULT_SETTINGS_LIST.forEach(item => {
    map[item.key] = item.value;
  });
  return map;
}

/**
 * Read all 6 tabs from Spreadsheet with 60s ScriptCache.
 * @param {boolean=} forceRefresh
 * @return {Object}
 */
function getWeddingData(forceRefresh) {
  const cache = CacheService.getScriptCache();
  if (!forceRefresh) {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (err) {
        // Rebuild cache if corrupted
      }
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getDefaultSettingsMap_();

  if (ss) {
    const settingSheet = ss.getSheetByName(SHEET_SETTINGS);
    if (settingSheet && settingSheet.getLastRow() > 1) {
      const rows = settingSheet.getRange(2, 1, settingSheet.getLastRow() - 1, 2).getValues();
      rows.forEach(row => {
        const key = String(row[0] || '').trim();
        if (key) {
          settings[key] = row[1] === undefined || row[1] === null ? '' : String(row[1]).trim();
        }
      });
    }
  }

  settings.show_tablemates = String(settings.show_tablemates).toUpperCase() !== 'FALSE';
  settings.photo_hero = normalizeImageUrl_(settings.photo_hero);
  settings.photo_scrapbook_left = normalizeImageUrl_(settings.photo_scrapbook_left);
  settings.photo_scrapbook_right = normalizeImageUrl_(settings.photo_scrapbook_right);

  let schedule = DEFAULT_SCHEDULE_ROWS.map(r => ({ zh: r[0], en: r[1], time: r[2], icon: r[3] }));
  if (ss) {
    const sSheet = ss.getSheetByName(SHEET_SCHEDULE);
    if (sSheet && sSheet.getLastRow() > 1) {
      const parsed = sSheet.getRange(2, 1, sSheet.getLastRow() - 1, 4).getValues()
        .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
        .map(r => ({
          zh: String(r[0] || '').trim(),
          en: String(r[1] || '').trim(),
          time: String(r[2] || '').trim(),
          icon: String(r[3] || '').trim()
        }));
      if (parsed.length > 0) schedule = parsed;
    }
  }

  let highlights = DEFAULT_HIGHLIGHTS_ROWS.map(r => ({ title: r[0], desc: r[1], facilityId: r[2], btnText: r[3] }));
  if (ss) {
    const hSheet = ss.getSheetByName(SHEET_HIGHLIGHTS);
    if (hSheet && hSheet.getLastRow() > 1) {
      const parsed = hSheet.getRange(2, 1, hSheet.getLastRow() - 1, 4).getValues()
        .filter(r => String(r[0] || '').trim() || String(r[1] || '').trim())
        .map(r => ({
          title: String(r[0] || '').trim(),
          desc: String(r[1] || '').trim(),
          facilityId: String(r[2] || '').trim(),
          btnText: String(r[3] || '').trim()
        }));
      if (parsed.length > 0) highlights = parsed;
    }
  }

  const facilities = {};
  DEFAULT_FACILITIES_ROWS.forEach(r => {
    facilities[r[0]] = { title: r[1], desc: r[2] };
  });
  if (ss) {
    const fSheet = ss.getSheetByName(SHEET_FACILITIES);
    if (fSheet && fSheet.getLastRow() > 1) {
      fSheet.getRange(2, 1, fSheet.getLastRow() - 1, 3).getValues().forEach(r => {
        const code = String(r[0] || '').trim();
        const title = String(r[1] || '').trim();
        if (code && title) {
          facilities[code] = { title: title, desc: String(r[2] || '').trim() };
        }
      });
    }
  }

  let tables = DEFAULT_TABLES.map(t => ({
    id: t.id,
    group: t.group,
    area: t.area,
    seats: t.seats
  }));
  if (ss) {
    const tableSheet = ss.getSheetByName(SHEET_TABLES);
    if (tableSheet && tableSheet.getLastRow() > 1) {
      const customMap = {};
      tableSheet.getRange(2, 1, tableSheet.getLastRow() - 1, 4).getValues().forEach(row => {
        const id = String(row[0] || '').trim();
        if (id) {
          customMap[id] = {
            id: id,
            group: String(row[1] || '').trim(),
            area: String(row[2] || '').trim(),
            seats: Number(row[3]) || 10
          };
        }
      });
      tables = tables.map(t => (customMap[t.id] ? Object.assign({}, t, customMap[t.id]) : t));
    }
  }

  const guests = [];
  if (ss) {
    const guestSheet = ss.getSheetByName(SHEET_GUESTS);
    if (guestSheet && guestSheet.getLastRow() > 1) {
      guestSheet.getRange(2, 1, guestSheet.getLastRow() - 1, 4).getValues().forEach(row => {
        const name = String(row[0] || '').trim();
        const table = String(row[1] || '').trim();
        if (name && table) {
          guests.push({
            name: name,
            table: table,
            group: String(row[2] || '').trim(),
            note: String(row[3] || '').trim()
          });
        }
      });
    }
  }

  const payload = {
    settings: settings,
    schedule: schedule,
    highlights: highlights,
    facilities: facilities,
    tables: tables,
    guests: guests,
    updatedAt: new Date().toISOString()
  };

  try {
    const serialized = JSON.stringify(payload);
    if (serialized.length < 95000) {
      cache.put(CACHE_KEY, serialized, CACHE_TTL);
    }
  } catch (err) {
    // Ignore cache overflow
  }

  return payload;
}

/**
 * Add custom Spreadsheet admin menu on open.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('婚禮網站管理')
    .addItem('初始化 6 張全站工作表（含範本與 29 桌定義）', 'setupWeddingSheets')
    .addItem('產生我的專屬婚禮網站網址', 'showSiteUrlDialog')
    .addItem('檢查賓客名單與桌號', 'validateWeddingData')
    .addItem('清除網站快取（立即生效）', 'clearWeddingCache')
    .addToUi();
}

/**
 * Invalidate cache immediately when the Spreadsheet is edited.
 */
function onEdit() {
  CacheService.getScriptCache().remove(CACHE_KEY);
}

/**
 * Style header row with wedding burgundy theme.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {string[]} headers
 * @param {number[]} widths
 */
function formatSheetHeader_(sheet, headers, widths) {
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setBackground('#730F0F')
    .setFontColor('#F4EBDD')
    .setFontWeight('bold')
    .setHorizontalAlignment('left');
  sheet.setFrozenRows(1);
  widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
}

/**
 * Helper to create a tab if absent and populate starter rows if empty.
 */
function ensureTab_(ss, name, headers, widths, rows) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    formatSheetHeader_(sheet, headers, widths);
    if (rows && rows.length > 0) {
      sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    }
  }
  return sheet;
}

/**
 * Idempotently initialize all 6 Google Sheet CMS tabs.
 */
function setupWeddingSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureTab_(
    ss,
    SHEET_SETTINGS,
    ['設定項目', '設定值', '用途說明'],
    [220, 440, 380],
    DEFAULT_SETTINGS_LIST.map(s => [s.key, s.value, s.desc])
  );
  ensureTab_(
    ss,
    SHEET_SCHEDULE,
    ['中文標題', '英文副標', '時間', '花卉圖示'],
    [140, 220, 100, 140],
    DEFAULT_SCHEDULE_ROWS
  );
  ensureTab_(
    ss,
    SHEET_HIGHLIGHTS,
    ['標題', '說明文字', '對應設施代碼', '按鈕文字'],
    [180, 420, 150, 120],
    DEFAULT_HIGHLIGHTS_ROWS
  );
  ensureTab_(
    ss,
    SHEET_FACILITIES,
    ['設施代碼', '標題', '詳細說明'],
    [140, 280, 440],
    DEFAULT_FACILITIES_ROWS
  );
  ensureTab_(
    ss,
    SHEET_TABLES,
    ['桌號', '預設分組', '區域說明', '座位數'],
    [100, 180, 240, 90],
    DEFAULT_TABLES.map(t => [t.id, t.group, t.area, t.seats])
  );
  ensureTab_(
    ss,
    SHEET_GUESTS,
    ['姓名', '桌號', '分組關係', '備註'],
    [160, 100, 180, 220],
    SAMPLE_GUESTS
  );

  CacheService.getScriptCache().remove(CACHE_KEY);
  const sheetUrl = GITHUB_PAGES_BASE + '?sheet=' + encodeURIComponent(ss.getId());
  SpreadsheetApp.getUi().alert(
    '6 張工作表初始化完成！\n\n' +
    '接下來只需 2 步即可在 GitHub Pages 上線：\n' +
    '1. 右上角「共用」→ 將一般存取權改為「知道連結的使用者皆可檢視」。\n' +
    '2. 開啟您的專屬婚禮網站網址：\n' + sheetUrl
  );
}

/**
 * Show the live GitHub Pages URL bound to this Spreadsheet ID.
 */
function showSiteUrlDialog() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const fullUrl = GITHUB_PAGES_BASE + '?sheet=' + encodeURIComponent(ss.getId());
  SpreadsheetApp.getUi().alert(
    '您的專屬婚禮網站網址（直接複製分享給賓客）：\n\n' +
    fullUrl +
    '\n\n※ 提醒：請務必確認本試算表右上角「共用」已設為「知道連結的使用者皆可檢視」，否則賓客網頁無法載入試算表內容。'
  );
}

/**
 * Validate 賓客名單 against the 29 valid Grand Ballroom I table IDs.
 */
function validateWeddingData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const guestSheet = ss.getSheetByName(SHEET_GUESTS);

  if (!guestSheet || guestSheet.getLastRow() <= 1) {
    ui.alert('「賓客名單」目前沒有資料，請先執行「初始化 6 張全站工作表」或填入賓客資料。');
    return;
  }

  const validIds = {};
  DEFAULT_TABLES.forEach(t => {
    validIds[t.id] = true;
  });

  const rows = guestSheet.getRange(2, 1, guestSheet.getLastRow() - 1, 4).getValues();
  const tableCounts = {};
  const issues = [];
  let validCount = 0;

  rows.forEach((row, idx) => {
    const rowNum = idx + 2;
    const name = String(row[0] || '').trim();
    const table = String(row[1] || '').trim();
    if (!name && !table) return;

    if (!name) {
      issues.push('第 ' + rowNum + ' 列：缺少賓客姓名');
      return;
    }
    if (!table) {
      issues.push('第 ' + rowNum + ' 列（' + name + '）：缺少桌號');
      return;
    }
    if (table === '4' || table === '27') {
      issues.push('第 ' + rowNum + ' 列（' + name + '）：萬豪一廳不含第 ' + table + ' 號桌');
      return;
    }
    if (!validIds[table]) {
      issues.push('第 ' + rowNum + ' 列（' + name + '）：無效桌號「' + table + '」');
      return;
    }

    validCount++;
    tableCounts[table] = (tableCounts[table] || 0) + 1;
  });

  Object.keys(tableCounts).forEach(tid => {
    if (tableCounts[tid] > 12) {
      issues.push('「' + (tid === '主桌' ? '主桌' : tid + ' 號桌') + '」目前編排 ' + tableCounts[tid] + ' 位，超過 12 人上限');
    }
  });

  if (issues.length === 0) {
    ui.alert('檢查通過！共 ' + validCount + ' 位賓客資料與桌號皆正確無誤。');
  } else {
    ui.alert('檢查發現 ' + issues.length + ' 項問題（有效賓客 ' + validCount + ' 位）：\n\n' + issues.slice(0, 15).join('\n'));
  }
}

/**
 * Clear script cache so Spreadsheet edits reflect immediately on next load.
 */
function clearWeddingCache() {
  CacheService.getScriptCache().remove(CACHE_KEY);
  SpreadsheetApp.getActiveSpreadsheet().toast('已清除婚禮網站快取，重新整理網頁即可看到最新資料。', '婚禮網站管理', 4);
}
