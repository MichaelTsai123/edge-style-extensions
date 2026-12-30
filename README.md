# Edge-Style History & Downloads for Brave / Chrome

**English** | [繁體中文](#繁體中文)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Brave](https://img.shields.io/badge/Brave-supported-orange.svg)](https://brave.com)
[![Chrome](https://img.shields.io/badge/Chrome-supported-green.svg)](https://www.google.com/chrome/)

This project provides Edge-style flyout panels for Brave and Chrome. Brave has no history button for the toolbar at all, and its downloads button just opens a full page. These two tiny extensions bring the Edge experience back: a **History popup** and a **Downloads popup** that look and behave like Edge's, right from your toolbar — search, tabs, hover actions, live progress, and an animated download icon included.

| History | Downloads |
|---|---|
| ![History popup](screenshots/history.png) | ![Downloads popup](screenshots/downloads.png) |

> Screenshots show the extensions in actual use, with personal information blurred.

## Table of contents

- [Features](#features)
- [Privacy](#privacy)
- [Permissions explained](#permissions-explained)
- [Install SOP](#install-sop)
- [Update SOP](#update-sop)
- [Uninstall](#uninstall)
- [Troubleshooting / FAQ](#troubleshooting--faq)
- [Known limitations](#known-limitations)
- [Project structure](#project-structure)
- [Development](#development)
- [License](#license)

## Features

### History

- **Edge-style flyout** — search box on top, three tabs: **All / Recently closed / Tabs from other devices**
- **Grouped list** — Recent (last hour) / Today / Yesterday / by date, with site icons and visit times, just like Edge
- **Live search** — results filter as you type
- **Hover to delete** — a trash button fades in on hover; the item slides out when removed
- **Right-click menu** — Open / Open in new tab / Copy link / Remove from history
- **Click behavior** — click opens in the current tab; Ctrl/Cmd-click or middle-click opens a new tab
- **Recently closed** — click a closed tab or window to restore it
- **Tabs from other devices** — lists synced sessions when browser sync is on
- **Header buttons** — clear browsing data, `...` menu, and a pin button that tries to open the side panel
- **Fast loading** — the list renders first, icons fill in asynchronously
- **Follows your theme** — light/dark follows the system, with fade-in animations and rounded cards

### Downloads

- **Edge-style download list** — file icons, file names, **Open file** links, **Cancelled** states
- **Live progress** — progress bar, downloaded/total size and percentage, with **Pause / Resume / Cancel** buttons
- **Animated toolbar icon** — while downloading, the icon becomes a progress ring with a bouncing arrow and a percentage badge; it resets when the download finishes
- **Hover actions** — **Show in folder** (opens the folder with the file selected) and **Delete file** (removes the file from disk and the entry from the list), fading in on hover like Edge
- **Right-click menu** — Open file / Show in folder / Copy download link / Delete file and remove from list / Remove from list only
- **Search** — toggle the search box from the header and filter downloads by name
- **Header buttons** — open the default download folder, search, and an Edge-style `...` menu: *Open downloads page / Clear all download history / Download settings*
- **"View more" button** at the bottom opens the full downloads page
- **Fast loading** — list first, file icons asynchronously; missing icons fall back to a generic document icon
- **Follows your theme** — light/dark follows the system, with fade-in animations and rounded cards

## Privacy

Everything runs **100% locally**. No analytics, no tracking, no network requests, no data collection of any kind. The extensions only read your history/downloads through the browser APIs to render the popups on your own machine.

## Permissions explained

| Permission | Used by | Why |
|---|---|---|
| `history` | History | Read and search your browsing history; delete single entries |
| `sessions` | History | List recently closed tabs and tabs from other devices |
| `favicon` | History | Show site icons next to history entries |
| `tabs` | Both | Open links / settings pages in a new tab |
| `downloads` | Downloads | List downloads, show progress, pause/resume/cancel, erase entries |
| `downloads.open` | Downloads | Open a downloaded file when you click it |

## Install SOP

These extensions are not on the Chrome Web Store yet, so they install in developer mode. It takes about two minutes.

### Step 1 — Download the code

Option A (ZIP): on this repository page, click **Code → Download ZIP**, then unzip it somewhere permanent (for example `Documents\edge-style-extensions`). **Do not delete this folder afterwards** — the browser loads the extensions from it.

Option B (git):

```bash
git clone https://github.com/MichaelTsai123/edge-style-extensions.git
```

### Step 2 — Open the extensions page

- Brave: go to `brave://extensions`
- Chrome: go to `chrome://extensions`

### Step 3 — Turn on Developer mode

Flip the **Developer mode** switch in the top-right corner.

### Step 4 — Load the History extension

Click **Load unpacked** and select the `history` folder inside the unzipped repository. A clock icon appears in your toolbar.

### Step 5 — Load the Downloads extension

Click **Load unpacked** again and select the `downloads` folder. A download-arrow icon appears in your toolbar.

### Step 6 — Pin the icons

If the icons are hidden in the puzzle-piece menu, click the puzzle icon and pin **History** and **Downloads** so they stay on the toolbar.

### Step 7 — Verify

- Click the clock icon: the history flyout opens with search and three tabs.
- Download any file: the arrow icon animates with a progress ring and percentage, and clicking it shows the live progress bar.

> **Multiple profiles?** Extensions are per-profile. Repeat steps 2–6 in each Brave/Chrome profile where you want them.

## Update SOP

When a new version is released:

### Option A — ZIP users

1. Download the new ZIP from this repository and unzip it.
2. Copy the new `history` and `downloads` folders **over** the old ones in the same location (replace all files). Keep the folder path unchanged so the extension IDs stay the same.
3. Open `brave://extensions` (or `chrome://extensions`).
4. Click the **Reload** (circular arrow) button on both extension cards.
5. Check the version number on each card matches the new release, then click the toolbar icons to verify.

### Option B — git users

```bash
cd edge-style-extensions
git pull
```

Then reload both extensions as in steps 3–5 above.

> **Note:** pressing F5 on the extensions page only refreshes the list — it does **not** update extension code. You must click each card's **Reload** button. Popup HTML/CSS changes appear the next time you open the popup; background/icon changes need the Reload button.

## Uninstall

Open `brave://extensions` (or `chrome://extensions`), click **Remove** on each card, then delete the unzipped folder if you no longer need it. Your history and downloads are untouched.

## Troubleshooting / FAQ

**The `...` menu does nothing.**
You are on an old version (≤ 0.3.0) with a menu bug. Update to the latest version and reload the extension.

**The history list is empty / downloads list only shows a few items.**
Each browser and each profile keeps its own history and download records. Items from Edge or another profile do not carry over; new activity in this profile will appear.

**"Tabs from other devices" is empty.**
That tab needs browser sync (Brave Sync / Chrome sync) enabled and signed in on another device.

**The download icon does not animate.**
Make sure you reloaded the Downloads extension after updating, and that the download is actually in progress (not paused). The animation runs from a background service worker that starts on download creation.

**Can the popup corners be rounded like Edge?**
No. The popup's outer frame is drawn by the browser; extensions only control the content inside. Edge's panels are native UI, so they can be rounded. Chromium extension popups are square for every extension.

**Can the toolbar icons be bigger?**
No. Chromium fixes toolbar icon size; there is no setting to enlarge only the extension row. Whole-UI scaling (`--force-device-scale-factor`) enlarges everything, including web pages.

**Does it work on Edge itself?**
It can be installed, but Edge already provides these panels natively.

**Is my data sent anywhere?**
No. There is no server, no analytics, and no network code in the extensions. The source code is available for review; the project consists of plain HTML, CSS, and JavaScript.

## Known limitations

- Popup outer corners stay square (browser-drawn frame).
- Toolbar icon size is fixed by the browser.
- "Tabs from other devices" requires sync.
- Developer-mode installs show a reminder in some browsers; this is normal for unpacked extensions.

## Project structure

```
edge-style-extensions/
├── history/          # History popup extension
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   └── icons/
├── downloads/        # Downloads popup extension
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   ├── background.js # toolbar icon animation
│   └── icons/
└── screenshots/
```

## Development

No build step, no dependencies — plain Manifest V3, HTML, CSS and JavaScript. Edit the files, then click **Reload** on the extension card to test. Issues and pull requests are welcome.


## License

[MIT](LICENSE)

---

## 繁體中文

本專案為 Brave 與 Chrome 提供 Edge 風格的歷程記錄與下載小窗。Brave 工具列根本沒有歷程記錄按鈕，下載按鈕點下去只會跳完整頁面。這兩個小插件把熟悉的體驗帶回來：工具列點下去，就是 Edge 風格的**歷程記錄**與**下載**彈窗——搜尋、分頁、hover 操作、即時進度，還有會動的下載圖示。

| 歷程記錄 | 下載 |
|---|---|
| ![歷程記錄小窗](screenshots/history.png) | ![下載小窗](screenshots/downloads.png) |

> 截圖為實際使用畫面，個人資訊已模糊處理。

### 目錄

- [功能](#功能)
- [隱私](#隱私)
- [權限說明](#權限說明)
- [安裝 SOP](#安裝-sop)
- [更新 SOP](#更新-sop)
- [移除方式](#移除方式)
- [疑難排解／常見問題](#疑難排解常見問題)
- [已知限制](#已知限制)
- [專案結構](#專案結構)
- [開發](#開發)
- [授權](#授權)

### 功能

#### 歷程記錄

- **Edge 風格小窗**：搜尋框在最上面，三個分頁——**全部／最近關閉的項目／來自其他裝置的分頁**
- **分組清單**：最近（1 小時內）／今天／昨天／依日期，含網站圖示與瀏覽時間，跟 Edge 一樣
- **即時搜尋**：輸入的同時過濾結果
- **hover 刪除**：滑鼠放上去垃圾桶淡入，刪除時項目往右滑出
- **右鍵選單**：開啟／在新分頁中開啟／複製連結／從歷程記錄中移除
- **點擊行為**：點一下在目前分頁開啟；Ctrl/Cmd+點或中鍵開新分頁
- **最近關閉的項目**：點一下即可還原關閉的分頁或視窗
- **來自其他裝置的分頁**：開啟瀏覽器同步時列出其他裝置的分頁
- **標題列按鈕**：清除瀏覽資料、`...` 選單、圖釘按鈕（嘗試開啟側邊欄）
- **快速載入**：清單先渲染、圖示非同步補上
- **跟隨主題**：深淺色跟隨系統，淡入淡出動畫、圓弧卡片

#### 下載

- **Edge 風格下載清單**：檔案圖示、檔名、「開啟檔案」連結、「已取消」狀態
- **即時進度**：進度條、已下載／總大小、百分比，可**暫停／繼續／取消**
- **工具列圖示會動**：下載中圖示變成進度環＋跳動箭頭＋百分比徽章，完成後自動恢復
- **hover 操作**：**開啟資料夾並選取檔案**與**刪除檔案**（連硬碟上的檔案一起刪）按鈕，滑鼠放上去淡入，跟 Edge 一樣
- **右鍵選單**：開啟檔案／在資料夾中顯示／複製下載連結／刪除檔案並從清單中移除／只從清單中移除
- **搜尋**：標題列切換搜尋框，依檔名過濾下載
- **標題列按鈕**：開啟預設下載資料夾、搜尋、Edge 風格 `...` 選單（開啟下載頁面／清除所有下載歷程記錄／下載設定）
- **底部「查看更多內容」**按鈕開啟完整下載頁面
- **快速載入**：清單先出、檔案圖示非同步補上；抓不到圖示時用預設文件圖，不會空白
- **跟隨主題**：深淺色跟隨系統，淡入淡出動畫、圓弧卡片

### 隱私

全部**在本機處理**。沒有分析、沒有追蹤、沒有網路請求、不收集任何資料。插件只透過瀏覽器 API 讀取你的歷程記錄／下載，在你的電腦上顯示小窗。

### 權限說明

| 權限 | 使用者 | 用途 |
|---|---|---|
| `history` | 歷程記錄 | 讀取與搜尋瀏覽記錄；刪除單筆項目 |
| `sessions` | 歷程記錄 | 列出最近關閉的分頁與其他裝置的分頁 |
| `favicon` | 歷程記錄 | 顯示網站圖示 |
| `tabs` | 兩者 | 在新分頁開啟連結／設定頁 |
| `downloads` | 下載 | 列出下載、顯示進度、暫停／繼續／取消、移除紀錄 |
| `downloads.open` | 下載 | 點按時開啟已下載的檔案 |

### 安裝 SOP

尚未上架 Chrome 線上應用程式商店，以開發人員模式安裝，約兩分鐘完成。

#### 步驟 1 — 下載程式碼

方式 A（ZIP）：在本倉庫頁面點 **Code → Download ZIP**，解壓到一個固定位置（例如 `文件\edge-style-extensions`）。**之後不要刪這個資料夾**——瀏覽器是從這裡載入插件的。

方式 B（git）：

```bash
git clone https://github.com/MichaelTsai123/edge-style-extensions.git
```

#### 步驟 2 — 開啟擴充功能頁

- Brave：前往 `brave://extensions`
- Chrome：前往 `chrome://extensions`

#### 步驟 3 — 打開開發人員模式

打開右上角的**開發人員模式**開關。

#### 步驟 4 — 載入歷程記錄插件

點**載入未封裝項目**，選解壓後倉庫裡的 `history` 資料夾，工具列會出現時鐘圖示。

#### 步驟 5 — 載入下載插件

再點一次**載入未封裝項目**，選 `downloads` 資料夾，工具列會出現下載箭頭圖示。

#### 步驟 6 — 釘選圖示

如果圖示藏在拼圖選單裡，點拼圖圖示，把**歷程記錄**和**下載**釘在工具列。

#### 步驟 7 — 驗證

- 點時鐘圖示：歷程記錄小窗開啟，有搜尋框和三個分頁。
- 隨便下載一個檔案：箭頭圖示出現進度環動畫與百分比，點開看得到即時進度條。

> **多個身分／個人檔案？** 擴充功能是每個個人檔案分開的，在每個需要的 Brave／Chrome 個人檔案重複步驟 2–6。

### 更新 SOP

有新版本時：

#### 方式 A — ZIP 使用者

1. 從本倉庫下載新版 ZIP 並解壓。
2. 把新的 `history`、`downloads` 資料夾**覆蓋**到舊位置（取代所有檔案）。資料夾路徑不要變，插件 ID 才會保持一致。
3. 開啟 `brave://extensions`（或 `chrome://extensions`）。
4. 點兩個插件卡片上的**重新載入**（圓形箭頭）按鈕。
5. 確認卡片上的版本號是新版，再點工具列圖示驗證。

#### 方式 B — git 使用者

```bash
cd edge-style-extensions
git pull
```

然後照上面步驟 3–5 重新載入兩個插件。

> **注意**：在擴充功能頁按 F5 只是重新整理清單，**不會**更新插件程式。一定要點每張卡片的**重新載入**按鈕。彈窗的 HTML/CSS 改動下次開啟彈窗就生效；背景程式／圖示改動需要按重新載入。

### 移除方式

開啟 `brave://extensions`（或 `chrome://extensions`），點每張卡片的**移除**，再刪掉解壓的資料夾即可。你的歷程記錄和下載檔案不受影響。

### 疑難排解／常見問題

**`...` 選單點了沒反應。**
你用的是舊版（≤ 0.3.0），選單有 bug。更新到最新版並重新載入插件。

**歷程記錄是空的／下載清單只有幾筆。**
每個瀏覽器、每個個人檔案的紀錄是分開的。Edge 或其他個人檔案的紀錄不會自己搬過來；之後在這個個人檔案的活動就會出現。

**「來自其他裝置的分頁」是空的。**
這個分頁需要開啟瀏覽器同步（Brave Sync／Chrome 同步），且另一台裝置有登入。

**下載圖示沒有動畫。**
確認更新後有重新載入下載插件，且下載真的在進行中（不是暫停）。動畫由背景 service worker 在下載建立時啟動。

**彈窗邊角能像 Edge 一樣圓弧嗎？**
不能。彈窗外框是瀏覽器畫的，插件只能控制裡面的內容。Edge 面板是原生介面所以能圓角；Chromium 擴充功能彈窗對所有插件都是方角。

**工具列圖示能放大嗎？**
不能。Chromium 固定工具列圖示大小，沒有只放大擴充功能那排的設定。整體縮放（`--force-device-scale-factor`）會連網頁一起放大。

**能在 Edge 本身用嗎？**
可以安裝，但 Edge 已內建這些原生面板。

**我的資料會被送出去嗎？**
不會。沒有伺服器、沒有分析、程式裡沒有任何網路請求。原始碼公開可查，由純 HTML、CSS 與 JavaScript 組成。

### 已知限制

- 彈窗外框邊角維持方角（瀏覽器繪製）。
- 工具列圖示大小由瀏覽器固定。
- 「來自其他裝置的分頁」需要同步。
- 開發人員模式安裝在部分瀏覽器會跳提醒，這是未封裝插件的正常現象。

### 專案結構

```
edge-style-extensions/
├── history/          # 歷程記錄插件
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   └── icons/
├── downloads/        # 下載插件
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   ├── background.js # 工具列圖示動畫
│   └── icons/
└── screenshots/
```

### 開發

沒有建置步驟、沒有相依套件——純 Manifest V3、HTML、CSS、JavaScript。改完檔案點插件卡片的**重新載入**即可測試。歡迎開 issue 和 pull request。


### 授權

[MIT](LICENSE)
