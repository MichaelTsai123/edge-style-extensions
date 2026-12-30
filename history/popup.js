const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const menuEl = document.getElementById('contextMenu');
let currentTab = 'all';
let searchTimer = null;

function faviconUrl(url) {
  return chrome.runtime.getURL('/_favicon/?pageUrl=' + encodeURIComponent(url) + '&size=32');
}
function fmtTime(ts) {
  const d = new Date(ts);
  let h = d.getHours();
  const period = h < 12 ? '上午' : '下午';
  h = h % 12; if (h === 0) h = 12;
  return period + h + ':' + String(d.getMinutes()).padStart(2, '0');
}
function dayLabel(ts) {
  const d = new Date(ts), now = new Date();
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86400000);
  const weekdays = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
  const dateStr = d.getFullYear() + '年' + (d.getMonth()+1) + '月' + d.getDate() + '日 ' + weekdays[d.getDay()];
  if (diff === 0) return '今天 - ' + dateStr;
  if (diff === 1) return '昨天 - ' + dateStr;
  return dateStr;
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function showMenu(x, y, items) {
  menuEl.innerHTML = '';
  for (const [label, fn] of items) {
    const b = el('button', null, label);
    b.onclick = () => { hideMenu(); fn(); };
    menuEl.appendChild(b);
  }
  menuEl.hidden = false;
  const w = menuEl.offsetWidth, h = menuEl.offsetHeight;
  menuEl.style.left = Math.min(x, innerWidth - w - 8) + 'px';
  menuEl.style.top = Math.min(y, innerHeight - h - 8) + 'px';
}
function hideMenu() { menuEl.hidden = true; }
document.addEventListener('click', (e) => { if (!menuEl.contains(e.target)) hideMenu(); });

function openUrl(url, newTab) {
  if (newTab) chrome.tabs.create({ url });
  else chrome.tabs.update({ url });
  window.close();
}

function historyItem(item) {
  const row = el('div', 'item');
  row.title = item.url;
  const img = el('img', 'favicon'); img.src = faviconUrl(item.url); img.alt = '';
  row.appendChild(img);
  row.appendChild(el('div', 'item-title', item.title || item.url));
  if (item.lastVisitTime) row.appendChild(el('div', 'item-time', fmtTime(item.lastVisitTime)));
  const hover = el('div', 'hover-actions');
  const trashBtn = el('button'); trashBtn.title = '從歷程記錄中移除';
  trashBtn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m3 0-1 13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 7m4 4v6m4-6v6"/></svg>';
  trashBtn.onclick = async (e) => {
    e.stopPropagation();
    row.classList.add('leaving');
    await chrome.history.deleteUrl({ url: item.url });
    setTimeout(render, 190);
  };
  hover.appendChild(trashBtn);
  row.appendChild(hover);
  row.onclick = (e) => openUrl(item.url, e.ctrlKey || e.metaKey);
  row.onauxclick = (e) => { if (e.button === 1) openUrl(item.url, true); };
  row.oncontextmenu = (e) => {
    e.preventDefault();
    showMenu(e.clientX, e.clientY, [
      ['開啟', () => openUrl(item.url, false)],
      ['在新分頁中開啟', () => openUrl(item.url, true)],
      ['複製連結', () => navigator.clipboard.writeText(item.url)],
      ['從歷程記錄中移除', async () => { await chrome.history.deleteUrl({ url: item.url }); render(); }],
    ]);
  };
  return row;
}

async function renderAll(query) {
  const items = await chrome.history.search({ text: query || '', maxResults: 200, startTime: 0 });
  items.sort((a, b) => b.lastVisitTime - a.lastVisitTime);
  listEl.innerHTML = '';
  if (!items.length) { listEl.appendChild(el('div', 'empty', query ? '找不到符合的歷程記錄' : '尚無歷程記錄')); return; }
  if (query) { items.forEach(i => listEl.appendChild(historyItem(i))); return; }
  const now = Date.now();
  const recent = items.filter(i => now - i.lastVisitTime < 3600000);
  const rest = items.filter(i => now - i.lastVisitTime >= 3600000);
  if (recent.length) {
    listEl.appendChild(el('div', 'group-title', '最近'));
    recent.forEach(i => listEl.appendChild(historyItem(i)));
  }
  let lastLabel = null;
  for (const i of rest) {
    const label = dayLabel(i.lastVisitTime);
    if (label !== lastLabel) { listEl.appendChild(el('div', 'group-title', label)); lastLabel = label; }
    listEl.appendChild(historyItem(i));
  }
}

async function renderClosed(query) {
  listEl.innerHTML = '';
  let sessions = [];
  try { sessions = await chrome.sessions.getRecentlyClosed({ maxResults: 50 }); }
  catch (e) { listEl.appendChild(el('div', 'empty', '無法讀取最近關閉的項目')); return; }
  const rows = [];
  for (const s of sessions) {
    const tabs = s.window ? (s.window.tabs || []) : (s.tab ? [s.tab] : []);
    for (const t of tabs) rows.push({ session: s, tab: t });
  }
  const filtered = query ? rows.filter(r => (r.tab.title + r.tab.url).toLowerCase().includes(query.toLowerCase())) : rows;
  if (!filtered.length) { listEl.appendChild(el('div', 'empty', '沒有最近關閉的項目')); return; }
  for (const { session, tab } of filtered) {
    const row = el('div', 'item'); row.title = tab.url;
    const img = el('img', 'favicon'); img.src = tab.favIconUrl || faviconUrl(tab.url); img.alt = '';
    row.appendChild(img);
    row.appendChild(el('div', 'item-title', tab.title || tab.url));
    if (session.lastModified) row.appendChild(el('div', 'item-time', fmtTime(session.lastModified * 1000)));
    row.onclick = async () => { await chrome.sessions.restore(session.window ? session.window.sessionId : tab.sessionId); window.close(); };
    listEl.appendChild(row);
  }
}

async function renderDevices(query) {
  let devices = [];
  try { devices = await chrome.sessions.getDevices({ maxResults: 20 }); } catch (e) {}
  listEl.innerHTML = '';
  if (!devices.length) {
    listEl.appendChild(el('div', 'empty', '沒有來自其他裝置的分頁\n（需要開啟 Brave Sync 並在其他裝置登入同一條同步鏈）'));
    return;
  }
  for (const dev of devices) {
    listEl.appendChild(el('div', 'group-title', dev.deviceName));
    for (const s of dev.sessions) {
      const tabs = s.window ? (s.window.tabs || []) : (s.tab ? [s.tab] : []);
      for (const t of tabs) {
        if (query && !(t.title + t.url).toLowerCase().includes(query.toLowerCase())) continue;
        const row = el('div', 'item'); row.title = t.url;
        const img = el('img', 'favicon'); img.src = t.favIconUrl || faviconUrl(t.url); img.alt = '';
        row.appendChild(img);
        row.appendChild(el('div', 'item-title', t.title || t.url));
        row.onclick = (e) => openUrl(t.url, e.ctrlKey || e.metaKey);
        listEl.appendChild(row);
      }
    }
  }
}

function render() {
  const q = searchEl.value.trim();
  if (currentTab === 'all') renderAll(q);
  else if (currentTab === 'closed') renderClosed(q);
  else renderDevices(q);
}

document.querySelectorAll('.tab').forEach(t => {
  t.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    currentTab = t.dataset.tab;
    render();
  };
});
searchEl.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(render, 150); });

document.getElementById('clearBtn').onclick = () => {
  chrome.tabs.create({ url: 'brave://settings/clearBrowserData' });
  window.close();
};
document.getElementById('menuBtn').onclick = (e) => {
  e.stopPropagation();
  const r = e.currentTarget.getBoundingClientRect();
  showMenu(r.left - 140, r.bottom + 4, [
    ['開啟完整歷程記錄頁面', () => { chrome.tabs.create({ url: 'brave://history' }); window.close(); }],
    ['清除瀏覽資料', () => { chrome.tabs.create({ url: 'brave://settings/clearBrowserData' }); window.close(); }],
  ]);
};
document.getElementById('pinBtn').onclick = async () => {
  try {
    const win = await chrome.windows.getCurrent();
    await chrome.sidePanel.open({ windowId: win.id });
    window.close();
  } catch (e) {
    alert('這個瀏覽器不支援把歷程記錄釘選在側邊欄');
  }
};

render();
searchEl.focus();
