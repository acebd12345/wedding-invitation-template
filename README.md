# 復古手寫風婚禮電子喜帖 ＆ 29 桌互動座位查詢系統（商業接案代管版）

**零伺服端費用、100% Google 試算表後台驅動**的商業級婚禮網站系統。
專為婚禮顧問、接案設計師、攝影師打造：**新人只需要會填 Google 試算表，完全不用碰程式碼或 Apps Script**；您則可統一透過 GitHub Pages 交付乾淨的專屬短網址（`/w/<新人代號>/`）與獨立的 LINE 分享預覽圖。

- **公版示範首頁**：<https://acebd12345.github.io/wedding-invitation-template/>
- **專屬新人網址範例**：<https://acebd12345.github.io/wedding-invitation-template/w/josh-mina/>

---

## 商業接案核心架構（為什麼這版可以收費？）

1. **新人免貼 Apps Script（母版試算表「建立副本」即用）**：
   - 使用 [templates/wedding-cms-template.xlsx](templates/wedding-cms-template.xlsx) 匯入 Google Drive 成為工作室專屬「Google 試算表母版」。
   - 每接一對新人，只需要在 Google Drive 按右鍵 **建立副本**、共用編輯權限給新人填資料，全程零技術門檻。
2. **乾淨專屬短網址＋獨立 LINE 分享縮圖**：
   - 每位客戶自動生成 `.../w/<slug>/` 專屬網址（無難看的 `?sheet=...` 參數）。
   - 打包腳本會從該對新人的試算表讀取 `site_title`、`wedding_date`、`venue_name` 與 `photo_hero`，自動寫入靜態 `<meta property="og:...">`，確保貼到 LINE 群組時顯示**該對新人專屬的照片與標題**。
3. **保護賓客名單隱私 ＆ 上下架控制（`snapshot` 模式 + `clients.json`）**：
   - 預設採用 **`snapshot` 快照模式**：由 GitHub Actions 在建置時抓取試算表並產生靜態 `data.json`，瀏覽器原始碼與網址**完全看不到 Google Sheet ID**，大幅降低名單被爬蟲抓走的風險。
   - 若某位客戶尚未結清尾款或婚禮已結束，只要在 [clients.json](clients.json) 將 `status` 改為 `"paused"` 或設定 `expiresAt`，網站立即顯示優雅的「暫停開放／活動已結束」通知頁。

---

## 商業接案標準作業流程（交付 1 對新人只需 3 分鐘）

### 事前一次性準備（工作室只需做這一次）
1. 將 [templates/wedding-cms-template.xlsx](templates/wedding-cms-template.xlsx) 上傳至您的 Google Drive。
2. 打開檔案 → 上方選單 **檔案 → 另存為 Google 試算表**，命名為「【母版】婚禮網站 6 分頁 CMS」。

### 每次接新案交付步驟
1. **建立客戶專屬試算表**：
   - 在 Google Drive 對【母版】按右鍵 **建立副本** → 命名為「`Kevin & Alice 婚禮資料`」。
   - 右上角「共用」→ 把**「編輯者」權限給新人**填寫文案與名單，並將「一般存取權」設為 **知道連結的使用者皆可檢視**（供部署抓取用；上線後採用 `snapshot` 模式不會對外曝光 Sheet ID）。
2. **登記客戶到 `clients.json`**：
   ```bash
   node scripts/new-client.mjs kevin-alice "Kevin & Alice" "貼上試算表網址或ID" snapshot
   ```
   *(若沒有本機終端機，直接在 GitHub 網頁編輯 `clients.json` 新增一筆 JSON 物件也可以！)*
3. **推送自動上線（GitHub Actions 自動建置部署）**：
   ```bash
   git add clients.json && git commit -m "Add client kevin-alice" && git push
   ```
   GitHub Actions 會於約 30 秒內自動抓取試算表內容、產出專屬 OG 預覽標籤並部署完成：
   👉 **`https://acebd12345.github.io/wedding-invitation-template/w/kevin-alice/`**
4. **婚前賓客微調一鍵同步**：
   - 新人改完名單後，不用改任何程式碼，只要進 GitHub Repository → **Actions → Deploy Wedding Sites to GitHub Pages → 點「Run workflow」**，30 秒內就會重新從試算表拉取最新名單並覆寫上線。
   - 若客戶需要「填完試算表秒看不用按重新部署」，也可以將 `clients.json` 該客戶的 `"mode"` 設為 `"live"`。

---

## 6 張 Google 試算表欄位與可控管項目

| 分頁名稱 | 欄位結構 | 說明 |
| :--- | :--- | :--- |
| **`網站設定`** | `設定項目` \| `設定值` \| `用途說明` | 控制全站 49 項設定：頁籤標題、導覽列、新人姓名、婚宴日期/飯店/地址/電話、Google 地圖與日曆連結、三張拍立得照片、`burgundy_texture`（`burgundy-1`~`4`）／`cream_texture`（`cream-1`~`4`）紙張底紋，以及各區塊顯示開關（`TRUE` / `FALSE`） |
| **`婚禮流程`** | `中文標題` \| `英文副標` \| `時間` \| `花卉圖示` | 動態增減 2～4 欄時間軸；`花卉圖示` 填 `crimson`／`golden`／`cream` 或公開 `https://` 圖片網址 |
| **`婚禮亮點`** | `標題` \| `說明文字` \| `對應設施代碼` \| `按鈕文字` | 動態增減 FAQ／活動亮點；`對應設施代碼` 留空則隱藏「查看位置」按鈕 |
| **`場地設施`** | `設施代碼` \| `標題` \| `詳細說明` | 點擊平面圖設施區塊（`claw`、`photobooth`、`kids`、`bar`、`reception`、`backdrop`）時展開的說明文字 |
| **`桌次定義`** | `桌號` \| `預設分組` \| `區域說明` \| `座位數` | 對應 29 桌定義（含 `主桌`、奇數桌 `1~29` 不含 27、偶數桌 `2~30` 不含 4） |
| **`賓客名單`** | `姓名` \| `桌號` \| `分組關係` \| `備註` | 即時姓名／桌號查詢與飲食／兒童座椅備註 |

---

## 檔案結構說明

| 路徑 | 用途 |
| :--- | :--- |
| [templates/wedding-cms-template.xlsx](templates/wedding-cms-template.xlsx) | 含 6 分頁樣式與說明的母版 Excel（直接匯入 Google Drive 即用） |
| [clients.json](clients.json) | 商業客戶名冊（控制 `slug`、試算表、`snapshot`/`live` 模式、上架狀態與到期日） |
| [scripts/build-clients.mjs](scripts/build-clients.mjs) | 靜態建置腳本（讀取試算表快照＋生成 `_site/w/<slug>/index.html` 與獨立 OG 標籤） |
| [scripts/new-client.mjs](scripts/new-client.mjs) | 新增／更新客戶名冊 CLI 小工具 |
| [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) | GitHub Actions 自動建置與一鍵重拉試算表工作流 |
| [index.html](index.html) / [styles.css](styles.css) / [app.js](app.js) | 核心前端網站程式（共用同一套響應式排版、手寫字體與 29 桌座位引擎） |
| [assets/web/](assets/web/) & [fonts/](fonts/) | 最佳化去背花卉素材、8 款布料紙張底紋與 unicode-range 切片繁體手寫字型 `WeddingHandTC` |
| [gas/Code.gs](gas/Code.gs) | 選配的 Google Apps Script 輔助程式（如需在試算表內檢查錯填桌號 `4`/`27` 或自架 GAS） |
| [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt) | 商用授權聲明與 SIL OFL 1.1 字型授權原文 |
