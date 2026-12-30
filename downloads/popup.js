const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const searchWrap = document.getElementById('searchWrap');
const menuEl = document.getElementById('contextMenu');

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function fileName(path, url) {
  const name = (path || '').split(/[\\/]/).pop();
  if (name) return name;
  try { return decodeURIComponent(new URL(url).pathname.split('/').pop()) || '未命名檔案'; }
  catch (e) { return '未命名檔案'; }
}
function fmtBytes(n) {
  if (!n && n !== 0) return '';
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
  return (n / 1073741824).toFixed(2) + ' GB';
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

function downloadRow(item) {
  const row = el('div', 'dl-item' + (item.state === 'in_progress' ? ' downloading' : '') + (item.state === 'interrupted' || item.exists === false ? ' cancelled' : ''));
  row.title = item.filename;
  const img = el('img', 'file-icon'); img.alt = '';
  img.src = 'icons/file.png';
  img.onerror = () => { img.src = 'icons/file.png'; };
  chrome.downloads.getFileIcon(item.id, { size: 32 })
    .then(icon => { if (icon) img.src = icon; }).catch(() => {});
  const iconWrap = el('div', 'dl-icon-wrap');
  iconWrap.appendChild(img);
  row.appendChild(iconWrap);

  const main = el('div', 'dl-main');
  main.appendChild(el('div', 'dl-name', fileName(item.filename, item.finalUrl || item.url)));
  const status = el('div', 'dl-status');
  const meta = el('div', 'dl-meta');
  const ext = (fileName(item.filename, item.finalUrl || item.url).split('.').pop() || '').toLowerCase();
  const chip = el('span', 'ext-chip', ext && ext.length <= 5 ? ext : 'file');
  const kinds = { video: ['mp4','mkv','webm','mov','avi'], archive: ['zip','rar','7z','tar','gz'],
    image: ['png','jpg','jpeg','gif','webp','svg'], doc: ['pdf','txt','doc','docx','xls','xlsx','md'],
    exe: ['exe','msi','bat'], audio: ['mp3','wav','flac','ogg'] };
  for (const [k, list] of Object.entries(kinds)) if (list.includes(ext)) chip.classList.add(k);
  meta.appendChild(chip);

  const removed = item.exists === false;
  if (item.state === 'in_progress') {
    const pct = item.totalBytes > 0 ? Math.floor(item.bytesReceived / item.totalBytes * 100) : 0;
    status.textContent = (item.paused ? '已暫停' : '下載中') + ' · ' + fmtBytes(item.bytesReceived) +
      (item.totalBytes > 0 ? ' / ' + fmtBytes(item.totalBytes) + '（' + pct + '%）' : '');
    const bar = el('div', 'dl-progress');
    const fill = el('div'); fill.style.width = pct + '%';
    bar.appendChild(fill);
    meta.appendChild(status); main.appendChild(meta); main.appendChild(bar);
  } else if (item.state === 'interrupted') {
    status.textContent = '已取消';
    meta.appendChild(status); main.appendChild(meta);
  } else if (removed) {
    status.textContent = '已取消';
    meta.appendChild(status); main.appendChild(meta);
  } else {
    const a = el('a', null, '開啟檔案'); a.href = '#';
    a.onclick = (e) => { e.preventDefault(); e.stopPropagation(); chrome.downloads.open(item.id); };
    status.appendChild(a);
    meta.appendChild(status); main.appendChild(meta);
  }
  row.appendChild(main);

  const actions = el('div', 'dl-actions');
  if (item.state === 'in_progress') {
    const pauseBtn = el('button', null, item.paused ? '繼續' : '暫停');
    pauseBtn.onclick = async (e) => {
      e.stopPropagation();
      if (item.paused) await chrome.downloads.resume(item.id);
      else await chrome.downloads.pause(item.id);
      render();
    };
    const cancelBtn = el('button', null, '取消');
    cancelBtn.onclick = async (e) => { e.stopPropagation(); await chrome.downloads.cancel(item.id); render(); };
    actions.appendChild(pauseBtn); actions.appendChild(cancelBtn);
  } else if (item.state === 'interrupted' || item.exists === false) {
    const retryBtn = el('button', 'retry-btn', '重新下載');
    retryBtn.onclick = async (e) => {
      e.stopPropagation();
      try { await chrome.downloads.download({ url: item.finalUrl || item.url }); } catch (_) {}
      render();
    };
    actions.appendChild(retryBtn);
  }
  row.appendChild(actions);

  const hover = el('div', 'hover-actions');
  const folderBtn = el('button'); folderBtn.title = '開啟資料夾並選取檔案';
  folderBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
  folderBtn.onclick = (e) => { e.stopPropagation(); chrome.downloads.show(item.id); };
  const trashBtn = el('button', 'danger'); trashBtn.title = '刪除檔案並從清單中移除';
  trashBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m3 0-1 13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 7m4 4v6m4-6v6"/></svg>';
  trashBtn.onclick = (e) => {
    e.stopPropagation();
    row.classList.add('leaving');
    setTimeout(() => row.remove(), 190);
    (async () => {
      try { await chrome.downloads.removeFile(item.id); } catch (_) {}
      try { await chrome.downloads.erase({ id: item.id }); } catch (_) {}
    })();
  };
  hover.appendChild(folderBtn); hover.appendChild(trashBtn);
  row.appendChild(hover);

  row.onclick = () => {
    if (item.state === 'complete' && !removed) chrome.downloads.open(item.id);
  };
  row.oncontextmenu = (e) => {
    e.preventDefault();
    const items = [];
    if (item.state === 'complete' && !removed) {
      items.push(['開啟檔案', () => chrome.downloads.open(item.id)]);
      items.push(['在資料夾中顯示', () => chrome.downloads.show(item.id)]);
    }
    items.push(['複製下載連結', () => navigator.clipboard.writeText(item.finalUrl || item.url)]);
    items.push(['刪除檔案並從清單中移除', async () => { try { await chrome.downloads.removeFile(item.id); } catch (_) {} try { await chrome.downloads.erase({ id: item.id }); } catch (_) {} render(); }]);
    items.push(['只從清單中移除', async () => { try { await chrome.downloads.erase({ id: item.id }); } catch (_) {} render(); }]);
    showMenu(e.clientX, e.clientY, items);
  };
  return row;
}

async function render() {
  const q = searchEl.value.trim().toLowerCase();
  const items = await chrome.downloads.search({ orderBy: ['-startTime'], limit: 50 });
  const filtered = q ? items.filter(i => fileName(i.filename, i.finalUrl || i.url).toLowerCase().includes(q)) : items;
  listEl.innerHTML = '';
  if (!filtered.length) {
    listEl.appendChild(el('div', 'empty', q ? '找不到符合的下載' : '尚無下載項目'));
    return;
  }
  for (const item of filtered) listEl.appendChild(downloadRow(item));
}

document.getElementById('folderBtn').onclick = () => chrome.downloads.showDefaultFolder();
document.getElementById('searchBtn').onclick = () => {
  searchWrap.hidden = !searchWrap.hidden;
  if (!searchWrap.hidden) searchEl.focus();
  else { searchEl.value = ''; render(); }
};
searchEl.addEventListener('input', render);
document.getElementById('menuBtn').onclick = (e) => {
  e.stopPropagation();
  const r = e.currentTarget.getBoundingClientRect();
  showMenu(r.left - 150, r.bottom + 4, [
    ['開啟下載頁面', () => { chrome.tabs.create({ url: 'brave://downloads' }); window.close(); }],
    ['清除所有下載歷程記錄', async () => { await chrome.downloads.erase({}); render(); }],
    ['下載設定', () => { chrome.tabs.create({ url: 'brave://settings/downloads' }); window.close(); }],
  ]);
};

document.getElementById('moreBtn').onclick = () => { chrome.tabs.create({ url: 'brave://downloads' }); window.close(); };
chrome.downloads.onChanged.addListener(render);
chrome.downloads.onCreated.addListener(render);
render();
// 下載中即時更新進度（onChanged 不會隨 bytesReceived 連續觸發）
setInterval(async () => {
  try {
    const active = await chrome.downloads.search({ state: 'in_progress' });
    if (active.length && !document.querySelector('.context-menu:not([hidden])')) {
      const main = document.querySelector('main');
      const top = main ? main.scrollTop : 0;
      await render();
      if (main) main.scrollTop = top;
    }
  } catch (_) {}
}, 700);
