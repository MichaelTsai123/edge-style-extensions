// 下載中：工具列圖示動畫（進度環 + 箭頭上下跳動）+ 百分比徽章
let timer = null;
let frame = 0;

function drawIcon(progress, bounce) {
  const size = 64;
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const cx = size / 2, cy = size / 2;
  // 進度環底
  ctx.beginPath();
  ctx.arc(cx, cy, 27, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(160,160,160,0.35)';
  ctx.lineWidth = 6;
  ctx.stroke();
  // 進度環
  if (progress != null) {
    ctx.beginPath();
    ctx.arc(cx, cy, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(progress, 1));
    ctx.strokeStyle = '#4da3ff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  // 下載箭頭（上下跳動）
  const dy = bounce;
  ctx.strokeStyle = '#e8e8e8';
  ctx.fillStyle = '#e8e8e8';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, 16 + dy);
  ctx.lineTo(cx, 38 + dy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 11, 30 + dy);
  ctx.lineTo(cx, 44 + dy);
  ctx.lineTo(cx + 11, 30 + dy);
  ctx.closePath();
  ctx.fill();
  return ctx.getImageData(0, 0, size, size);
}

async function tick() {
  const items = await chrome.downloads.search({ state: 'in_progress' });
  const active = items.filter(i => !i.paused);
  if (!items.length) {
    stopAnimation();
    return;
  }
  let received = 0, total = 0;
  for (const i of items) {
    received += i.bytesReceived || 0;
    if (i.totalBytes > 0) total += i.totalBytes;
  }
  const progress = total > 0 ? received / total : null;
  frame = (frame + 1) % 12;
  const bounce = active.length ? Math.round(Math.sin(frame / 12 * Math.PI * 2) * 3) : 0;
  try {
    await chrome.action.setIcon({ imageData: { 64: drawIcon(progress, bounce) } });
  } catch (e) {}
  if (progress != null) {
    await chrome.action.setBadgeText({ text: Math.floor(progress * 100) + '' });
    await chrome.action.setBadgeBackgroundColor({ color: '#0f6cbd' });
  } else {
    await chrome.action.setBadgeText({ text: items.length + '' });
    await chrome.action.setBadgeBackgroundColor({ color: '#0f6cbd' });
  }
}

function startAnimation() {
  if (timer) return;
  tick();
  timer = setInterval(tick, 160);
}
async function stopAnimation() {
  if (timer) { clearInterval(timer); timer = null; }
  try {
    await chrome.action.setIcon({ path: { 16: 'icons/icon16.png', 32: 'icons/icon32.png', 48: 'icons/icon48.png', 128: 'icons/icon128.png' } });
    await chrome.action.setBadgeText({ text: '' });
  } catch (e) {}
}

chrome.downloads.onCreated.addListener(startAnimation);
chrome.downloads.onChanged.addListener(async (delta) => {
  if (delta.state && (delta.state.current === 'complete' || delta.state.current === 'interrupted')) {
    const items = await chrome.downloads.search({ state: 'in_progress' });
    if (!items.length) { stopAnimation(); return; }
  }
  startAnimation();
});
chrome.runtime.onStartup.addListener(async () => {
  const items = await chrome.downloads.search({ state: 'in_progress' });
  if (items.length) startAnimation();
});
