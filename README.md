# 多版型商業婚禮網站系統（Google Sheets CMS ＋ GitHub Pages）

專為婚禮顧問、接案設計師、攝影師打造：**零伺服端費用、100% Google 試算表後台驅動**的多版型商業婚禮網站系統。
一套共用的 **6 分頁 Google 試算表母版**，可自由搭配 **6 種截然不同的婚禮視覺版型**，並自動產出專屬短網址（`/w/<slug>/`）與獨立 LINE 分享縮圖！

---

## 6 款可商用婚禮版型線上預覽目錄

| 版型代碼 | 風格說明 | 線上預覽網址 |
| :--- | :--- | :--- |
| **`scrapbook`** | 酒紅手工紙 × 米白羊皮紙復古手寫拼貼＋花飾郵票＋29 桌互動座位圖 | <https://acebd12345.github.io/wedding-invitation-template/w/josh-mina/> |
| **`cinematic`** | 全螢幕婚紗電影風＋倒數計時＋故事＋橫向相簿燈箱＋雙語切換＋互動座位圖 | <https://acebd12345.github.io/wedding-invitation-template/w/cinematic-demo/> |
| **`minimal`** | 極簡雜誌留白風（同一套架構切換主題） | <https://acebd12345.github.io/wedding-invitation-template/w/cinematic-demo/?theme=minimal> |
| **`nature`** | 自然植物森系風 | <https://acebd12345.github.io/wedding-invitation-template/w/cinematic-demo/?theme=nature> |
| **`romantic`** | 浪漫柔霧粉金風 | <https://acebd12345.github.io/wedding-invitation-template/w/cinematic-demo/?theme=romantic> |
| **`vintage`** | 復古底片暖調風 | <https://acebd12345.github.io/wedding-invitation-template/w/cinematic-demo/?theme=vintage> |

*(公版示範首頁：<https://acebd12345.github.io/wedding-invitation-template/>)*

---

## 商業接案核心架構

1. **新人免貼 Apps Script（母版試算表「建立副本」即用）**：
   - 使用 [templates/wedding-cms-template.xlsx](templates/wedding-cms-template.xlsx) 匯入 Google Drive 成為工作室專屬「Google 試算表母版」。
   - 每接一對新人，只需要在 Google Drive 按右鍵 **建立副本**、共用編輯權限給新人填資料，全程零技術門檻。
2. **專屬短網址＋獨立 LINE 分享縮圖＋防快取機制**：
   - 每位客戶自動生成 `/w/<slug>/` 專屬網址（完全隱藏 Google Sheet ID）。
   - 部署腳本會自動擷取該對新人的 `site_title`、`wedding_date`、`venue_name` 與 `photo_hero` 寫入靜態 `og:*` 預覽標籤，確保 LINE 群組分享各對新人呈現專屬照片與標題，並自動加上版本雜湊避免舊快取延遲。
3. **名單隱私保護 ＆ 收款上下架控制**：
   - 預設 `snapshot` 快照模式將試算表打包為靜態 `data.json`，瀏覽器原始碼不曝光 Google Sheet ID。
   - 在 [clients.json](clients.json) 設定 `status: "paused"` 或 `expiresAt`，可隨時暫停未結清尾款或已結束的頁面。

---

## 3 分鐘交付新客戶作業流程

1. **建立客戶試算表**（事前只需上傳一次 [wedding-cms-template.xlsx](templates/wedding-cms-template.xlsx) 至 Google Drive 另存為母版）：
   - 對母版按「建立副本」，將「編輯者」權限給新人填寫，並將一般存取權設為「知道連結的使用者皆可檢視」。
2. **登記客戶與挑選版型**：
   ```bash
   node scripts/new-client.mjs kevin-alice "Kevin & Alice" "貼上試算表網址或ID" cinematic snapshot
   ```
   *(版型可填 `scrapbook` / `cinematic` / `minimal` / `nature` / `romantic` / `vintage`)*
3. **推送自動上線**：
   ```bash
   git add clients.json && git commit -m "Add client kevin-alice" && git push
   ```
   GitHub Actions 約 30 秒完成建置與部署：
   `https://acebd12345.github.io/wedding-invitation-template/w/kevin-alice/`
4. **婚前名單更新一鍵同步**：
   - 進 GitHub **Actions → Deploy Wedding Sites to GitHub Pages → Run workflow**，即自動重拉全部活躍客戶的最新試算表並部署。

---

## 檔案結構說明

| 路徑 | 用途 |
| :--- | :--- |
| [templates/wedding-cms-template.xlsx](templates/wedding-cms-template.xlsx) | 統一 6 分頁母版試算表（同時支援復古拼貼＋5 款全螢幕婚紗版型） |
| [templates/editorial/](templates/editorial/) | 5 款全螢幕婚紗主題（`cinematic` / `minimal` / `nature` / `romantic` / `vintage`、倒數、相簿燈箱、RSVP、雙語、BGM 與互動座位表） |
| [index.html](index.html) / [styles.css](styles.css) / [app.js](app.js) | 酒紅手工紙復古拼貼主版型（`scrapbook`） |
| [clients.json](clients.json) | 多客戶名冊（控制 `slug`、`template`、`sheetId`、`mode`、`status`、`expiresAt`） |
| [scripts/build-clients.mjs](scripts/build-clients.mjs) | 多版型建置器（產出 `_site/`、自動抓試算表快照、OG 標籤與防快取 `?v=` 雜湊） |
| [scripts/new-client.mjs](scripts/new-client.mjs) | CLI 客戶登記小工具 |
| [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) | GitHub Actions 自動建置與 Pages 部署工作流 |
| [assets/web/](assets/web/) & [fonts/](fonts/) | 最佳化去背花卉、8 款紙張底紋與商用合規 `WeddingHandTC` 手寫字型切片 |
| [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt) | 商用授權聲明與 SIL Open Font License 1.1 原文 |
