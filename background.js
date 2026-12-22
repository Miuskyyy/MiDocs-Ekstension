// MiDocs Extension - service worker
const BLOCK = /(^|\.)(facebook\.com|fb\.com|fb\.watch|messenger\.com|x\.com|twitter\.com|instagram\.com|tiktok\.com|snapchat\.com|youtube\.com|youtu\.be|pinterest\.[a-z.]+|pin\.it|whatsapp\.com|telegram\.org|t\.me|wechat\.com|weixin\.qq\.com|douyin\.com|linkedin\.com|reddit\.com|redd\.it)$/i;
const blocked = url => { try { return BLOCK.test(new URL(url).hostname); } catch (e) { return false; } };
function syncAction(tab) {
  if (!tab || tab.id == null) return;
  if (blocked(tab.url)) { chrome.action.disable(tab.id).catch(() => {}); chrome.action.setTitle({ tabId: tab.id, title: 'MiDocs tidak aktif di situs ini' }); }
  else { chrome.action.enable(tab.id).catch(() => {}); chrome.action.setTitle({ tabId: tab.id, title: 'MiDocs Extension: ambil gambar jadi PDF / folder' }); }
}
chrome.tabs.onUpdated.addListener((id, ch, tab) => { if (ch.url || ch.status) syncAction(tab); });
chrome.tabs.onActivated.addListener(i => chrome.tabs.get(i.tabId).then(syncAction).catch(() => {}));
chrome.runtime.onInstalled.addListener(() => chrome.tabs.query({}).then(t => t.forEach(syncAction)));
async function togglePanel(tabId) {
  try { const t = await chrome.tabs.get(tabId); if (blocked(t.url)) return; } catch (e) {}
  try {
    try { await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ['content.js'] }); }
    catch (e) { await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] }); }
    chrome.action.setBadgeText({ tabId, text: '' });
  } catch (e) {
    chrome.action.setBadgeBackgroundColor({ color: '#dc2626' });
    chrome.action.setBadgeText({ tabId, text: '!' });
  }
}
let denied = false;
chrome.action.onClicked.addListener(async tab => {
  if (!denied) { try { if (!(await chrome.permissions.request({ origins: ['<all_urls>'] }))) denied = true; } catch (e) {} }
  togglePanel(tab.id);
});

// Folder & nama file yang kita minta harus dipatuhi (juga bila ekstensi lain ikut campur)
const pendingNames = new Map();
chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  if (item.byExtensionId !== chrome.runtime.id) return;
  const want = pendingNames.get(item.url) || pendingNames.get(item.finalUrl);
  if (!want) return;
  suggest({ filename: want, conflictAction: 'uniquify' });
});

const bigStore = new Map();
function toB64(buf) {
  const u = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return btoa(s);
}

let ruleId = 1000;
// Mengambil gambar dengan izin ekstensi (tanpa batas CORS) dan menyamar sebagai halaman asal (Referer)
async function withReferer(url, referrer, fn) {
  const id = ruleId++;
  let added = false;
  try {
    if (referrer && !/[*^|]/.test(url)) {
      try {
        await chrome.declarativeNetRequest.updateSessionRules({
          addRules: [{
            id, priority: 1,
            action: { type: 'modifyHeaders', requestHeaders: [{ header: 'referer', operation: 'set', value: referrer }] },
            condition: { urlFilter: url, resourceTypes: ['xmlhttprequest', 'other'], tabIds: [-1] }
          }]
        });
        added = true;
      } catch (e) { /* lanjut tanpa Referer */ }
    }
    return await fn();
  } finally {
    if (added) chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [id] }).catch(() => {});
  }
}
async function fetchBytes(url, referrer) {
  try {
    return await withReferer(url, referrer, async () => {
      const r = await fetch(url, { credentials: 'include' });
      if (!r.ok) return { ok: false, error: 'HTTP ' + r.status };
      const buf = await r.arrayBuffer();
      if (buf.byteLength > 24 * 1048576) {
        const token = Math.random().toString(36).slice(2), CH = 12 * 1048576;
        bigStore.set(token, buf); setTimeout(() => bigStore.delete(token), 10 * 60 * 1000);
        return { ok: true, big: true, token, size: buf.byteLength, chunks: Math.ceil(buf.byteLength / CH) };
      }
      return { ok: true, b64: toB64(buf) };
    });
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}
async function fetchText(url, referrer) {
  try {
    return await withReferer(url, referrer, async () => {
      const r = await fetch(url, { credentials: 'include' });
      if (!r.ok) return { ok: false, error: 'HTTP ' + r.status };
      return { ok: true, text: (await r.text()).slice(0, 8 * 1048576), url: r.url };
    });
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}
// Hanya 128 KB pertama (cukup untuk membaca ukuran gambar dari header)
async function probeBytes(url, referrer) {
  try {
    return await withReferer(url, referrer, async () => {
      const r = await fetch(url, { credentials: 'include', headers: { Range: 'bytes=0-131071' } });
      if (!r.ok) return { ok: false, error: 'HTTP ' + r.status };
      const rd = r.body.getReader(), chunks = []; let n = 0;
      while (n < 131072) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); n += value.length; }
      rd.cancel().catch(() => {});
      const out = new Uint8Array(Math.min(n, 131072)); let o = 0;
      for (const c of chunks) { const t = c.subarray(0, out.length - o); out.set(t, o); o += t.length; if (o >= out.length) break; }
      return { ok: true, b64: toB64(out.buffer) };
    });
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}
// Simpan ke Downloads/<folder>/... dan tunggu sampai selesai
function downloadFile(url, filename) {
  return new Promise(resolve => {
    pendingNames.set(url, filename);
    chrome.downloads.download({ url, filename, conflictAction: 'uniquify', saveAs: false }, id => {
      if (chrome.runtime.lastError || id === undefined) { pendingNames.delete(url); resolve({ ok: false, error: (chrome.runtime.lastError && chrome.runtime.lastError.message) || 'unknown' }); return; }
      const t = setTimeout(() => { chrome.downloads.onChanged.removeListener(fn); resolve({ ok: true, id }); }, 120000);
      const fn = d => {
        if (d.id !== id || !d.state) return;
        if (d.state.current === 'complete') { pendingNames.delete(url); clearTimeout(t); chrome.downloads.onChanged.removeListener(fn); chrome.downloads.search({ id }, r => resolve({ ok: true, id, actual: r && r[0] && r[0].filename })); }
        else if (d.state.current === 'interrupted') { pendingNames.delete(url); clearTimeout(t); chrome.downloads.onChanged.removeListener(fn); resolve({ ok: false, error: 'interrupted' }); }
      };
      chrome.downloads.onChanged.addListener(fn);
    });
  });
}

// ---- jendela penyimpan folder pilihan pengguna
async function pingSaver() { try { const r = await chrome.runtime.sendMessage({ type: 'saverPing' }); return r && r.ok ? r : null; } catch (e) { return null; } }
async function findSaverWindow() {
  const wins = await chrome.windows.getAll({ populate: true, windowTypes: ['popup'] });
  return wins.find(w => (w.tabs || []).some(t => (t.url || '').includes('saver.html'))) || null;
}
async function openSaver() {
  const w = await findSaverWindow();
  if (w) { await chrome.windows.update(w.id, { focused: true }); return; }
  await chrome.windows.create({ url: chrome.runtime.getURL('saver.html'), type: 'popup', width: 480, height: 420, focused: true });
}
async function saverStatus(open) {
  let r = await pingSaver();
  if (!r && open) {
    await openSaver();
    for (let i = 0; i < 25 && !r; i++) { await new Promise(res => setTimeout(res, 600)); r = await pingSaver(); }
  }
  return r ? { ok: true, perm: r.perm, name: r.name } : { ok: false };
}

chrome.runtime.onMessage.addListener((msg, sender, send) => {
  if (!msg) return;
  if (msg.type === 'saverStatus') { saverStatus(!!msg.open).then(send); return true; }
  if (msg.type === 'saverOpen') { openSaver().then(() => send({ ok: true })); return true; }
  if (msg.type === 'fetch') { fetchBytes(msg.url, msg.referrer).then(send); return true; }
  if (msg.type === 'fetchText') { fetchText(msg.url, msg.referrer).then(send); return true; }
  if (msg.type === 'perm') { chrome.permissions.contains({ origins: ['<all_urls>'] }).then(ok => send({ ok })); return true; }
  if (msg.type === 'probe') { probeBytes(msg.url, msg.referrer).then(send); return true; }
  if (msg.type === 'download') { downloadFile(msg.url, msg.filename).then(send); return true; }
  if (msg.type === 'chunk') {
    const buf = bigStore.get(msg.token), CH = 12 * 1048576;
    send(buf ? { ok: true, b64: toB64(buf.slice(msg.i * CH, (msg.i + 1) * CH)) } : { ok: false, error: 'expired' });
    return;
  }
  if (msg.type === 'free') { bigStore.delete(msg.token); send({ ok: true }); return; }
  if (msg.type === 'notify') { chrome.notifications.create({ type: 'basic', iconUrl: 'icons/icon128.png', title: 'MiDocs', message: msg.message || 'Unduhan selesai' }); send({ ok: true }); return; }
  if (msg.type === 'show') { try { chrome.downloads.show(msg.id); } catch (e) {} send({ ok: true }); return; }
  if (msg.type === 'showFolder') { try { chrome.downloads.showDefaultFolder(); } catch (e) {} send({ ok: true }); return; }
  if (msg.type === 'frameItems' && sender.tab) {
    chrome.tabs.sendMessage(sender.tab.id, { type: 'frameItems', frameId: sender.frameId, items: msg.items }, { frameId: 0 }).catch(() => {});
  }
  if (msg.type === 'askFrames' && sender.tab) {
    chrome.tabs.sendMessage(sender.tab.id, { type: 'scanFrame' }).catch(() => {});
    send({ ok: true });
  }
});
