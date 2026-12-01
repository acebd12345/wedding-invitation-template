# 復古手寫風婚禮電子喜帖 ＆ 29 桌互動座位查詢網站

**100% 由 Google 試算表驅動**、可免費託管於 **GitHub Pages** 的復古婚禮網站範本（預設展示 Josh & Mina · 2026-12-12 台北萬豪酒店 5F 萬豪一廳 29 桌直線紅毯配置）。

- **線上示範網站（GitHub Pages）**：<https://acebd12345.github.io/wedding-invitation-template/>
- **設計特色**：酒紅手工紙 × 米白羊皮紙無縫底紋，全站統一 **`Allison`** 英文手寫體、**`WeddingHandTC`**（依 unicode-range 切片的繁體中文手寫體）與互動座位區 **`LXGW WenKai TC`**。
- **零後端維運成本**：從文案、日期飯店、Google Maps／日曆連結、三張合照網址、底紋款式、時間流程、亮點清單、區塊開關到 29 桌賓客名單，全部都能直接在 Google 試算表修改即時生效。

---

## 檔案結構說明

| 路徑 | 用途 |
| :--- | :--- |
| [index.html](index.html) | GitHub Pages 主網頁（含 Open Graph 社群分享預覽標籤） |
| [styles.css](styles.css) | 獨立響應式 CSS（零外部框架，手機／桌機 1:1 還原拼貼與排版） |
| [app.js](app.js) | Google Sheets 6 分頁即時 CSV 讀取、Google Drive 照片轉換、座位搜尋與 29 桌互動平面圖 |
| [config.js](config.js) | 靜態設定檔（Fork 後可填入預設 `SHEET_ID`） |
| [assets/web/](assets/web/) | 最佳化網頁圖檔（8 款透明去背花卉郵票 WebP、8 款布料紙張底紋、主題合照） |
| [fonts/](fonts/) | `WeddingHandTC` 依常用字頻切分的 unicode-range WOFF 字體與 CSS |
| [gas/Code.gs](gas/Code.gs) | Google Apps Script 擴充工具（一鍵建立 6 張工作表範本、產生專屬網址、檢查桌號，或當成備用 GAS Web App） |
| [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt) | 字型商用授權說明與 SIL Open Font License 1.1 原文 |

---

## 3 分鐘套用您自己的 Google 試算表

### 方式 A：免寫程式直接使用公版（透過 `?sheet=` 參數）
1. 在 Google Drive 建立一個新 **Google 試算表**。
2. 點選上方選單：**擴充功能 → Apps Script**，將 [gas/Code.gs](gas/Code.gs) 的內容完整貼入 `Code.gs` 並儲存。
3. 回到試算表重新整理頁面，上方會出現 **「婚禮網站管理」** 選單，點擊：
   **婚禮網站管理 → 初始化 6 張全站工作表（含範本與 29 桌定義）**（依畫面指示完成一次授權）。
4. 點選試算表右上角 **「共用」→ 一般存取權改為「知道連結的使用者皆可檢視」**。
5. 點選 **婚禮網站管理 → 產生我的專屬婚禮網站網址**，即可取得格式如下的專屬網址並直接分享給賓客：
   ```text
   https://acebd12345.github.io/wedding-invitation-template/?sheet=您的試算表ID
   ```

### 方式 B：Fork 本倉庫建立完全獨立的個人網址
1. 將本倉庫 `acebd12345/wedding-invitation-template` Fork 到您的 GitHub 帳號。
2. 編輯 [config.js](config.js)，將您的 Google 試算表 ID 填入 `SHEET_ID: '您的試算表ID'`。
3. 至倉庫 **Settings → Pages** 開啟 `main` 分支部署，賓客開啟乾淨首頁網址即可讀取您的試算表（無須 `?sheet=` 參數）。

---

## 6 張 Google 試算表完整控管說明

| 工作表名稱 | 欄位 | 可控管項目 |
| :--- | :--- | :--- |
| **`網站設定`** | `設定項目` \| `設定值` \| `用途說明` | 網站標題、導覽列、新人名字與稱謂、日期/飯店/地址/電話、Google 地圖與日曆連結、三張拍立得照片網址、`burgundy_texture`（`burgundy-1`~`4`）／`cream_texture`（`cream-1`~`4`）、各區標題與結尾金句，以及 `show_highlights_section`／`show_seating_section`／`show_floorplan_map`／`show_tablemates`／`show_traffic_section` 顯示開關 |
| **`婚禮流程`** | `中文標題` \| `英文副標` \| `時間` \| `花卉圖示` | 動態增減婚禮流程（2～4 欄自適應），`花卉圖示` 可填 `crimson`／`golden`／`cream` 或公開 `https://` 圖片網址 |
| **`婚禮亮點`** | `標題` \| `說明文字` \| `對應設施代碼` \| `按鈕文字` | 動態增減 QA／活動亮點；若留空 `對應設施代碼` 或關閉地圖，將自動隱藏「查看位置」按鈕 |
| **`場地設施`** | `設施代碼` \| `標題` \| `詳細說明` | 自訂點擊 SVG 平面圖各區域（`claw`、`photobooth`、`kids`、`bar`、`reception`、`backdrop`）展開的介紹說明 |
| **`桌次定義`** | `桌號` \| `預設分組` \| `區域說明` \| `座位數` | 對應 29 桌定義（含 `主桌`、奇數桌 `1~29` 不含 27、偶數桌 `2~30` 不含 4）與位置指引覆寫 |
| **`賓客名單`** | `姓名` \| `桌號` \| `分組關係` \| `備註` | 即時姓名／桌號查詢與飲食／兒童座椅備註；可使用「檢查賓客名單與桌號」防呆驗證 |

### 更換自己的家庭照／婚紗照（Google Drive）
1. 將照片上傳至 Google Drive，右鍵 **共用 → 知道連結的使用者皆可檢視**。
2. 複製分享連結貼入 **`網站設定`** 的 `photo_hero`、`photo_scrapbook_left`、`photo_scrapbook_right`（前端會自動轉換為高畫質縮圖，載入失敗時自動退回預設圖不破圖）。

---

## 授權與商用說明（SIL OFL 1.1）
- 本專案程式碼採用開放重用設計，個人婚禮或商業婚顧專案皆可使用；交付商業客戶時請將示範合照替換為客戶實拍照片，並維持 Google Fonts 與字型授權相容。
- 本網站使用之字型 **`Allison`**、**`LXGW WenKai TC`** 與 **`WeddingHandTC`**（衍生自開源繁體手寫字型 *ChenYuluoyan 2.0 Thin*，已依 SIL OFL 1.1 Reserved Font Name 條款更名並保留授權文件於 [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt)）皆採用 **SIL Open Font License 1.1**，可免費商用與網頁嵌入。
