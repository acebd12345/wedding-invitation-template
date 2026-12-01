/**
 * 婚禮網站公開設定檔（GitHub Pages 靜態託管專用）
 *
 * 使用方式（二選一）：
 * 1. 公版網址參數模式（免改程式碼）：
 *    分享網址加上 `?sheet=<您的 Google 試算表 ID 或完整試算表網址>`，
 *    例如：https://acebd12345.github.io/wedding-invitation-template/?sheet=1AbCdEf...
 *
 * 2. 專屬網站預設模式（Fork 本倉庫後使用）：
 *    將下方的 SHEET_ID 改為您的試算表 ID，賓客直接開啟首頁即會讀取您的試算表。
 *
 * 注意：Google 試算表右上角「共用」必須設為「知道連結的使用者皆可檢視」。
 */
window.WEDDING_CONFIG = {
  // 留空時，開啟首頁會顯示示範婚禮內容（Julian & Claire 29 桌範例資料）
  SHEET_ID: '',

  // 選填：若同時部署了 Google Apps Script ?format=json API，也可填寫其 /exec 網址
  GAS_API_URL: '',

  // 本專案發布的 GitHub Pages 基底網址
  GITHUB_PAGES_BASE: 'https://acebd12345.github.io/wedding-invitation-template/'
};
