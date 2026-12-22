// MiDocs Extension - penulis ke folder pilihan pengguna (File System Access API)
const $ = id => document.getElementById(id);
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('midocs-saver', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function getHandle() { const db = await idb(); return new Promise(res => { const t = db.transaction('kv').objectStore('kv').get('root'); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); }
async function setHandle(h) { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite').objectStore('kv').put(h, 'root'); t.onsuccess = () => res(); t.onerror = () => rej(t.error); }); }
function b64ToBytes(b64) { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

let root = null, perm = 'none';
const open = new Map();

function paint() {
  $('name').textContent = root ? root.name : '(belum dipilih)';
  $('state').className = perm === 'granted' ? 'ok' : 'warn';
  $('state').textContent = !root ? 'Klik "Pilih folder…" lalu pilih folder tujuan, mis. D:\\Gambar.' : perm === 'granted' ? 'Siap menyimpan. Subfolder (mis. MiDocs/judul) dibuat otomatis di dalamnya.' : 'Perlu izin akses. Klik tombol di bawah.';
  $('allow').hidden = !(root && perm !== 'granted');
}
async function refresh() {
  root = await getHandle();
  perm = root ? await root.queryPermission({ mode: 'readwrite' }) : 'none';
  paint();
}
$('pick').onclick = async () => {
  try {
    const h = await window.showDirectoryPicker({ mode: 'readwrite' });
    await setHandle(h); root = h;
    perm = await h.requestPermission({ mode: 'readwrite' });
  } catch (e) { /* dibatalkan */ }
  paint();
};
$('allow').onclick = async () => { try { perm = await root.requestPermission({ mode: 'readwrite' }); } catch (e) {} paint(); };

async function dirFor(parts) { let d = root; for (const p of parts) d = await d.getDirectoryHandle(p, { create: true }); return d; }
async function uniqueName(dir, name) {
  const dot = name.lastIndexOf('.'), base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : '';
  let n = name, i = 1;
  for (;;) { try { await dir.getFileHandle(n); n = `${base} (${i++})${ext}`; } catch (e) { return n; } }
}
async function write(m) {
  if (!root) throw new Error('belum ada folder dipilih');
  if (perm !== 'granted') { perm = await root.queryPermission({ mode: 'readwrite' }); paint(); if (perm !== 'granted') throw new Error('izin folder belum diberikan'); }
  let st = open.get(m.path);
  if (m.first) {
    const parts = m.path.split('/'), name = parts.pop(), dir = await dirFor(parts);
    const fh = await dir.getFileHandle(await uniqueName(dir, name), { create: true });
    st = { w: await fh.createWritable() }; open.set(m.path, st);
  }
  if (!st) throw new Error('urutan penulisan salah');
  await st.w.write(b64ToBytes(m.b64));
  if (m.last) { await st.w.close(); open.delete(m.path); }
  return { ok: true };
}
chrome.runtime.onMessage.addListener((m, sender, send) => {
  if (!m) return;
  if (m.type === 'saverPing') {
    (async () => { if (root) { try { perm = await root.queryPermission({ mode: 'readwrite' }); } catch (e) {} paint(); } send({ ok: true, perm, name: root ? root.name : '' }); })();
    return true;
  }
  if (m.type === 'saverWrite') { write(m).then(send, e => send({ ok: false, error: String((e && e.message) || e) })); return true; }
});
refresh();
