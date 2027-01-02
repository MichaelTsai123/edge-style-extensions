# Edge-Style History & Downloads for Brave / Chrome

**English** | [繁體中文](README.zh-TW.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Brave](https://img.shields.io/badge/Brave-supported-orange.svg)](https://brave.com)
[![Chrome](https://img.shields.io/badge/Chrome-supported-green.svg)](https://www.google.com/chrome/)

This project provides Edge-style flyout panels for Brave and Chrome. Brave has no history button for the toolbar at all, and its downloads button just opens a full page. These two tiny extensions bring the Edge experience back: a **History popup** and a **Downloads popup** that look and behave like Edge's, right from your toolbar — search, tabs, hover actions, live progress, and an animated download icon included.

<table>
  <tr>
    <td align="center" valign="top" width="50%"><img src="screenshots/history.png" width="360" alt="History popup"></td>
    <td align="center" valign="top" width="50%"><img src="screenshots/downloads.png" width="360" alt="Downloads popup"></td>
  </tr>
  <tr>
    <td align="center"><sub>History popup</sub></td>
    <td align="center"><sub>Downloads popup</sub></td>
  </tr>
</table>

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

