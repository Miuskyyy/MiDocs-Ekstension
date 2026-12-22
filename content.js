// MiDocs Extension - content script (tanpa library luar)
(() => {
  if (/(^|\.)(facebook\.com|fb\.com|fb\.watch|messenger\.com|x\.com|twitter\.com|instagram\.com|tiktok\.com|snapchat\.com|youtube\.com|youtu\.be|pinterest\.[a-z.]+|pin\.it|whatsapp\.com|telegram\.org|t\.me|web\.telegram\.org|wechat\.com|weixin\.qq\.com|douyin\.com|linkedin\.com|reddit\.com|redd\.it)$/i.test(location.hostname)) return;
  // ================================================================== konstanta & util umum
  const IMG_EXT = /\.(jpe?g|png|webp|gif|avif|bmp)(?:[?#]|$)/i;
  const ATTR_NAME = /(src|url|orig|lazy|image|img|full|large|zoom|bg|background|poster)/i;
  const BIG_ATTR = ['data-large', 'data-full', 'data-zoom-image', 'data-original-src', 'data-large-file', 'data-orig-file'];
  const JUNK = /(sprite|favicon|emoji|avatar|logo|icon|blank|spacer|pixel|1x1|loading|placeholder|tracking|beacon|ads?[-_/.])/i;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const clip = (s, max) => s.length <= max ? s : s.slice(0, max - 61).trim() + ' … ' + s.slice(-58).trim();
  const sanitize = v => {
    const s = String(v).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/[\\/:*?"<>|~\u0000-\u001f\u007f]+/g, '_').replace(/\s+/g, ' ').trim().replace(/^\.+/, '');
    const x = (s.match(/\.(pdf|zip|jpe?g|png|gif|webp|avif|bmp|svg)$/i) || [''])[0];
    return clip(s.slice(0, s.length - x.length), 150) + x;
  };
  const LOGO = 'data:image/png;base64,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';
  const LOGO_LIGHT = 'data:image/png;base64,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';

  // ikon garis (SVG) menggantikan emoji
  const ICONS = {
    redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    min: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    pdf: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    long: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 7h4"/><path d="M10 12h4"/><path d="M10 17h4"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    rotl: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    rotr: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    scroll: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    pick: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>'
  };
  const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  const canvasIds = new WeakMap(); let canvasSeq = 0;
  const canvasUrl = c => { if (!canvasIds.has(c)) canvasIds.set(c, ++canvasSeq); return 'canvas:' + canvasIds.get(c); };
  const canvasEls = new Map();

  function* deepAll(root, cap = { n: 0 }) {
    for (const el of root.querySelectorAll('*')) {
      if (cap.n++ > 30000) return;
      if (el.id === '__mipdf_host') continue;
      yield el;
      if (el.shadowRoot) yield* deepAll(el.shadowRoot, cap);
    }
  }
  const looksImg = v => typeof v === 'string' && v.length < 2500 && !/\s/.test(v.trim()) && (IMG_EXT.test(v) || /^data:image\//i.test(v));
  const looksUrlish = v => typeof v === 'string' && v.length < 2500 && /^(https?:)?\/\/|^\//.test(v.trim()) && !/\s/.test(v.trim());
  function largestSrcset(s) {
    if (!s) return null;
    let best = null, bw = -1;
    s.split(/,\s+/).forEach(part => {
      const [u, d] = part.trim().split(/\s+/);
      const w = d ? parseFloat(d) : 1;
      if (u && w >= bw) { best = u; bw = w; }
    });
    return best;
  }

  // Satu fungsi pencari gambar, dipakai frame utama maupun frame anak
  function collectDoc(doc, add, o) {
    const base = doc.baseURI;
    const fromAttrs = el => {
      const out = [];
      for (const a of el.attributes) {
        if (a.name === 'src' || a.name === 'srcset' || a.name === 'alt' || a.name === 'class' || a.name === 'id') continue;
        if (!/^data-/.test(a.name) && !/^(poster)$/.test(a.name)) continue;
        if (/srcset/i.test(a.name)) { const u = largestSrcset(a.value); if (u && (looksImg(u) || looksUrlish(u))) out.push(u); }
        else if (looksImg(a.value) || (ATTR_NAME.test(a.name) && looksUrlish(a.value))) out.push(a.value.trim());
      }
      return out;
    };
    for (const el of deepAll(doc)) {
      const tag = el.tagName;
      if (tag === 'IMG') {
        const cur = el.currentSrc || el.src || '';
        const loaded = el.complete && el.naturalWidth > 0;
        const lazy = fromAttrs(el);
        const isPh = !cur || (cur.startsWith('data:') && cur.length < 3000) || (lazy.length > 0 && JUNK.test(cur));
        let u = cur, shown = cur;
        if (isPh && lazy.length) { u = lazy[0]; shown = lazy[0]; }
        if (o.hiRes) {
          const a = el.closest && el.closest('a');
          let big = null;
          for (const k of BIG_ATTR) { const v = el.getAttribute(k); if (v && !/\s/.test(v)) { big = v; break; } }
          if (!big && a && a.href && IMG_EXT.test(a.href)) big = a.href;
          if (!big) big = largestSrcset(el.getAttribute('srcset')) || largestSrcset(el.getAttribute('data-srcset'));
          if (big) u = big;
        }
        const r = o.remote ? { width: 0, height: 0 } : el.getBoundingClientRect();
        const known = loaded && u === cur;
        const an = el.closest && el.closest('a');
        const cx = !o.remote && r.width > 0 ? (r.left + r.width / 2) / Math.max(1, innerWidth) : null;
        add(u, { w: known ? el.naturalWidth : 0, h: known ? el.naturalHeight : 0, rw: r.width, rh: r.height, el, thumb: shown || u, kind: 'img', link: an && an.getAttribute('href') ? an.href : '', cx }, base);
      } else if (tag === 'CANVAS') {
        if (el.width < 60 || el.height < 60) continue;
        const u = canvasUrl(el); canvasEls.set(u, el);
        add(u, { w: el.width, h: el.height, rw: el.clientWidth, rh: el.clientHeight, el, thumb: null, kind: 'canvas' }, base);
      } else if (tag === 'NOSCRIPT') {
        const m = (el.textContent || '').matchAll(/<img[^>]+(?:src|data-src)=["']([^"']+)["']/gi);
        for (const x of m) add(x[1], { w: 0, h: 0, rw: 0, rh: 0, el, thumb: null, kind: 'script' }, base);
      } else if (tag !== 'SCRIPT' && tag !== 'STYLE' && tag !== 'HEAD' && tag !== 'HTML' && tag !== 'BODY') {
        const r = o.remote ? { width: 100, height: 100 } : el.getBoundingClientRect();
        const cs = o.remote ? '' : getComputedStyle(el).backgroundImage;
        if (cs && cs !== 'none' && r.width >= 40 && r.height >= 40) {
          for (const m of cs.matchAll(/url\((['"]?)(.*?)\1\)/g)) add(m[2], { w: 0, h: 0, rw: r.width, rh: r.height, el, thumb: null, kind: 'bg' }, base);
        }
        if (el.attributes.length > 1) for (const u of fromAttrs(el)) add(u, { w: 0, h: 0, rw: r.width, rh: r.height, el, thumb: null, kind: 'bg' }, base);
        const st = el.getAttribute('style');
        if (st && st.includes('url(')) for (const m of st.matchAll(/url\((['"]?)(.*?)\1\)/g)) add(m[2], { w: 0, h: 0, rw: r.width, rh: r.height, el, thumb: null, kind: 'bg' }, base);
      }
    }
  }
  // "Deteksi mendalam": gambar yang URL-nya ada di kode halaman (JSON/script/noscript) walau belum dimuat
  function deepScanHtml(doc, add) {
    const html = doc.documentElement.outerHTML.replace(/\\\//g, '/');
    const seen = new Set();
    const push = u => {
      u = u.replace(/\\u0026/g, '&').replace(/\\\//g, '/').replace(/&amp;/g, '&');
      if (seen.size > 700 || seen.has(u) || JUNK.test(u)) return;
      seen.add(u);
      add(u, { w: 0, h: 0, rw: 0, rh: 0, el: null, thumb: null, kind: 'script' }, doc.baseURI);
    };
    for (const m of html.matchAll(/(?:https?:)?(?:\\?\/){2}[^\s"'<>()\\]+(?:\\\/[^\s"'<>()\\]+)*?\.(?:jpe?g|png|webp|gif|avif)(?:\?[^\s"'<>()\\]*)?/gi)) push(m[0]);
    for (const m of html.matchAll(/["'](\/?(?:[\w%~@!$&+,;=:.-]+\/)*[\w%~@!$&+,;=:.-]+\.(?:jpe?g|png|webp|gif|avif)(?:\?[^"'\s<>]*)?)["']/gi)) push(m[1]);
  }

  // ================================================================== dimensi gambar dari header (tanpa unduh penuh)
  function jpegInfo(u) {
    let o = 2, orient = 1, w = 0, h = 0, comps = 0;
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    try {
      while (o + 4 < u.length) {
        if (u[o] !== 0xFF) { o++; continue; }
        const m = u[o + 1], len = dv.getUint16(o + 2);
        if (m === 0xFF) { o++; continue; }
        if (m === 0xE1 && dv.getUint32(o + 4) === 0x45786966) {
          try {
            const t = o + 10, le = dv.getUint16(t) === 0x4949, ifd = t + dv.getUint32(t + 4, le);
            for (let i = 0, n = dv.getUint16(ifd, le); i < n; i++) { const e = ifd + 2 + i * 12; if (dv.getUint16(e, le) === 0x0112) orient = dv.getUint16(e + 8, le); }
          } catch (e) {}
        }
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { h = dv.getUint16(o + 5); w = dv.getUint16(o + 7); comps = u[o + 9]; break; }
        if (m === 0xDA) break;
        o += 2 + len;
      }
    } catch (e) {}
    return w && h ? { w, h, comps, orient } : null;
  }
  function parseDims(u) {
    try {
      const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
      if (u[0] === 0xFF && u[1] === 0xD8) { const i = jpegInfo(u); return i ? (i.orient >= 5 ? { w: i.h, h: i.w } : { w: i.w, h: i.h }) : null; }
      if (u[0] === 0x89 && u[1] === 0x50) return { w: dv.getUint32(16), h: dv.getUint32(20) };
      if (u[0] === 0x47 && u[1] === 0x49) return { w: u[6] | u[7] << 8, h: u[8] | u[9] << 8 };
      if (u[0] === 0x42 && u[1] === 0x4D) return { w: dv.getInt32(18, true), h: Math.abs(dv.getInt32(22, true)) };
      if (u[0] === 0x52 && u[1] === 0x49 && u[8] === 0x57) {
        const t = String.fromCharCode(u[12], u[13], u[14], u[15]);
        if (t === 'VP8 ') return { w: (u[26] | u[27] << 8) & 0x3fff, h: (u[28] | u[29] << 8) & 0x3fff };
        if (t === 'VP8L') { const b = dv.getUint32(21, true); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
        if (t === 'VP8X') return { w: 1 + (u[24] | u[25] << 8 | u[26] << 16), h: 1 + (u[27] | u[28] << 8 | u[29] << 16) };
      }
    } catch (e) {}
    return null;
  }
  function sniff(u) {
    if (u[0] === 0xFF && u[1] === 0xD8) return { type: 'jpeg', ext: 'jpg' };
    if (u[0] === 0x89 && u[1] === 0x50) return { type: 'png', ext: 'png' };
    if (u[0] === 0x47 && u[1] === 0x49) return { type: 'gif', ext: 'gif' };
    if (u[0] === 0x52 && u[1] === 0x49 && u[8] === 0x57) return { type: 'webp', ext: 'webp' };
    if (u[0] === 0x42 && u[1] === 0x4D) return { type: 'bmp', ext: 'bmp' };
    if (u[4] === 0x66 && u[5] === 0x74 && u[6] === 0x79 && u[7] === 0x70) return { type: 'avif', ext: 'avif' };
    const head = new TextDecoder().decode(u.subarray(0, 200)).toLowerCase();
    if (head.includes('<svg')) return { type: 'svg', ext: 'svg' };
    return { type: 'other', ext: 'img' };
  }

  // ================================================================== frame anak (iframe lintas-domain)
  function childMode() {
    if (window.__miChild) return;
    window.__miChild = true;
    const send = () => {
      try {
        const found = new Map();
        collectDoc(document, (url, d, base) => {
          try { url = new URL(url, base).href; } catch (e) { return; }
          if (!/^https?:/i.test(url) || found.has(url) || d.kind === 'canvas') return;
          found.set(url, { url, w: d.w, h: d.h, rw: d.rw, rh: d.rh, thumb: d.thumb && /^https?:/i.test(d.thumb) ? d.thumb : null, kind: d.kind });
        }, { hiRes: true });
        if (found.size) chrome.runtime.sendMessage({ type: 'frameItems', items: [...found.values()].slice(0, 400) }).catch(() => {});
      } catch (e) {}
    };
    try { chrome.runtime.onMessage.addListener(m => { if (m && m.type === 'scanFrame') send(); }); } catch (e) {}
    if (document.readyState === 'complete') send(); else window.addEventListener('load', send);
  }
  if (window !== window.top) { childMode(); return; }
  if (window.__miPdfPicker) { window.__miPdfPicker.toggle(); return; }

  // ================================================================== state
  const S = {
    items: [], list: [], numByUrl: new Map(), thumbByUrl: new Map(), meta: new Map(), dims: new Map(), probeFail: new Set(),
    elUrl: new WeakMap(), sprites: new Set(), tiles: new Map(), frameItems: new Map(), remote: new Map(), replace: new Map(), anim: new Set(), curPageNum: 0, crawl: null, animNote: 0,
    canvasThumb: new Map(), gridKey: '', undo: [], redo: [], folderWarn: '', lastDlId: null, pages: 1, saver: null,
    selected: [], anchor: null, anchorOn: true, edits: new Map(),
    picker: false, scrolling: false, busy: false, cancel: false, probing: 0, editing: false, dragging: false, tab: 'pick',
    o: {
      lang: /^id/i.test(navigator.language || 'id') ? 'id' : 'en', mode: 'page', focus: 'main', minMain: 200, gifs: true, hiRes: true, deep: true, basket: false,
      wide: false, theme: 'auto', side: 'right', autoClose: false,
      format: 'pdf', useFolder: true, loc: 'downloads', folder: 'MiDocs', layout: 'title', subName: '', cleanTitle: true, namePattern: '[judul]_[nomor]', startNum: 1,
      crawlMax: 300, crawlSpeed: 'normal',
      page: 'fit', quality: 'orig', margin: 0, name: '', pngMode: 'jpeg', limitMB: 0, maxPages: 0,
      filter: 'none', autoTrim: false, tall: 'none', tallPx: 1600, trim: { t: 0, b: 0, l: 0, r: 0 }
    }
  };

  // ================================================================== UI
  const host = document.createElement('div');
  host.id = '__mipdf_host';
  host.setAttribute('popover', 'manual');
  host.style.cssText = 'all:initial;position:fixed;top:0;right:0;z-index:2147483647;margin:0;padding:0;border:0;background:none;overflow:visible;';
  const root = host.attachShadow({ mode: 'open' });
  const CHEV_D = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239aa4ba' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
  const CHEV_L = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%235a6579' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
  root.innerHTML = `
  <style>
    :host{all:initial}
    .panel{--bg:#12151c;--card:#1a1f2b;--line:#2b3244;--fg:#e8ebf2;--mut:#9aa4ba;--pri:#2463ff;--prih:#1d52d6;--ok:#22c55e;--warn:#f59e0b;--err:#f87171;--inp:#0d1017;--soft:#202636;--chev:${CHEV_D}}
    .panel.light{--bg:#f4f6fb;--card:#ffffff;--line:#d7deec;--fg:#151a26;--mut:#5a6579;--inp:#ffffff;--soft:#eaeef8;--chev:${CHEV_L}}
    *{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
    .ic{flex:none;display:block}
    .panel{width:360px;height:100vh;background:var(--bg);color:var(--fg);border-left:1px solid var(--line);display:flex;flex-direction:column;font-size:13px;line-height:1.35;box-shadow:-10px 0 34px rgba(0,0,0,.35)}
    .panel.left{border-left:0;border-right:1px solid var(--line);box-shadow:10px 0 34px rgba(0,0,0,.35)}
    .panel.wide{width:640px}
    .panel.mini{height:auto;width:230px;border-radius:0 0 0 14px}
    .panel.mini .tabs,.panel.mini .pane,.panel.mini .dock{display:none}
    button,select,input,summary{font:inherit;color:inherit}
    button{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:0 10px;height:32px;cursor:pointer;white-space:nowrap}
    button:hover{filter:brightness(1.12)}
    button.primary{background:var(--pri);border-color:var(--pri);color:#fff;font-weight:600}
    button.primary:hover{background:var(--prih);filter:none}
    button.on{background:#14532d;border-color:var(--ok);color:#fff}
    button.ghost{background:transparent;border-color:transparent}
    button.ghost:hover{background:var(--soft)}
    button.sq{width:30px;padding:0}
    button.small{height:28px;padding:0 10px;font-size:12px}
    button:disabled{opacity:.45;cursor:default;filter:none}
    header{display:flex;align-items:center;gap:4px;padding:6px 10px;border-bottom:1px solid var(--line);background:var(--card)}
    header .logo{height:22px;width:auto;display:block}
    header .sp{flex:1}
    .tabs{display:grid;grid-template-columns:1fr 1fr;background:var(--card);border-bottom:1px solid var(--line)}
    .tabs button{border:0;border-radius:0;background:transparent;height:36px;border-bottom:2px solid transparent;font-weight:600;color:var(--mut)}
    .tabs button.act{color:var(--fg);border-bottom-color:var(--pri)}
    *{scrollbar-width:thin;scrollbar-color:rgba(128,128,128,.45) transparent}
    @supports not (scrollbar-color:auto){::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(128,128,128,.45);border-radius:8px}::-webkit-scrollbar-button{display:none}}
    .pane{flex:1;overflow:auto;padding:10px;display:none;flex-direction:column;gap:10px}
    .pane.show{display:flex}
    .pane>*{flex:none}
    .muted{color:var(--mut);font-size:13px}
    .card2{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:8px}
    .card2>h4{margin:0;font-size:14px;display:flex;align-items:center;gap:8px}
    .g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .g2>*{min-width:0}
    .g3{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center}
    .seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:5px}
    .seg button{height:30px;background:transparent;border-color:transparent;font-weight:600;color:var(--mut)}
    .seg button.act{background:var(--pri);color:#fff}
    select,input[type=text],input[type=number]{background-color:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:10px;padding:0 12px;width:100%;height:32px}
    select{appearance:none;-webkit-appearance:none;background-image:var(--chev);background-repeat:no-repeat;background-position:right 14px center;padding-right:40px;cursor:pointer}
    input[type=range]{width:100%}
    label.f{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--mut);min-width:0}
    .chk{display:flex;gap:10px;align-items:flex-start;font-size:13px;cursor:pointer}
    .chk input{margin-top:3px;flex:none}
    .chk small{display:block;color:var(--mut)}
    details{border:1px solid var(--line);border-radius:14px;padding:4px 14px;background:var(--card)}
    summary{cursor:pointer;font-weight:600;height:30px;display:flex;align-items:center;list-style:none}
    summary::-webkit-details-marker{display:none}
    summary::after{content:'';margin-left:auto;width:16px;height:16px;background:var(--chev) center/16px no-repeat;transition:transform .15s}
    details[open]>summary::after{transform:rotate(180deg)}
    details .in{display:flex;flex-direction:column;gap:12px;padding:4px 0 14px}
    .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;user-select:none}
    .panel.wide .grid{grid-template-columns:repeat(3,1fr)}
    .card{position:relative;border:2px solid var(--line);border-radius:12px;overflow:hidden;background:var(--inp);cursor:pointer;aspect-ratio:3/4}
    .card:hover{border-color:#6b7690}
    .card.sel{border-color:var(--pri);box-shadow:0 0 0 2px rgba(36,99,255,.35)}
    .card img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}
    .card .dim{position:absolute;right:0;bottom:0;background:rgba(0,0,0,.72);color:#fff;font-size:11px;padding:2px 8px;border-radius:8px 0 0 0}
    .card .num{position:absolute;top:6px;right:6px;background:rgba(0,0,0,.78);color:#fff;border-radius:8px;font-size:12px;font-weight:700;padding:1px 8px}
    .card .ed{position:absolute;bottom:6px;left:6px;height:28px;padding:0 10px;gap:6px;font-size:12px;border-radius:9px;background:rgba(0,0,0,.8);border-color:transparent;color:#fff}
    .card.edited .ed{background:#b45309}
    .badge{position:absolute;top:6px;left:6px;background:var(--pri);color:#fff;border-radius:999px;min-width:24px;height:24px;display:none;align-items:center;justify-content:center;font-size:12px;font-weight:700;padding:0 7px}
    .card.sel .badge{display:flex}
    .empty{padding:26px 12px;text-align:center;color:var(--mut)}
    .pathbox{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;background:var(--inp);border:1px dashed var(--line);border-radius:10px;padding:10px 12px;word-break:break-all}
    .dock{border-top:1px solid var(--line);background:var(--card);padding:8px 10px;display:flex;flex-direction:column;gap:6px}
    .dockrow{display:grid;grid-template-columns:1fr 1.15fr;gap:10px}
    .bar{height:7px;background:var(--soft);border-radius:5px;overflow:hidden;display:none}
    .bar div{height:100%;width:0;background:var(--pri);transition:width .15s}
    .msg{font-size:13px;word-break:break-word}
    .msg:empty{display:none}
    .msg.err{color:var(--err)}.msg.ok{color:var(--ok)}.msg.warn{color:var(--warn)}
    .stat{font-size:13px;font-weight:700}
    .g4{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    #tags{position:fixed;left:0;top:0;width:0;height:0}
    .tag{position:fixed;background:var(--pri);color:#fff;font-size:13px;font-weight:700;padding:2px 9px;border-radius:9px;pointer-events:none}
    .modal{position:fixed;inset:0;background:rgba(0,0,0,.78);display:none;align-items:center;justify-content:center;padding:12px}
    .mbox{background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:14px;width:min(1180px,97vw);height:auto;max-height:97vh;display:flex;flex-direction:column;box-shadow:none}
    .mhead{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--line);gap:10px}
    .mmain{display:flex;gap:14px;padding:12px;overflow:auto}
    .stagewrap{flex:1;background:var(--inp);border:1px solid var(--line);border-radius:10px;padding:8px;display:flex;align-items:center;justify-content:center;min-width:280px;overflow:auto}
    .stage{position:relative;touch-action:none;user-select:none;cursor:crosshair}
    .stage canvas{display:block}
    #cropbox{position:absolute;border:2px solid #fff;box-shadow:0 0 0 9999px rgba(0,0,0,.6);cursor:move;display:none}
    #cropbox i{position:absolute;width:15px;height:15px;background:var(--pri);border:2px solid #fff;border-radius:4px}
    .side{width:270px;flex:none;display:flex;flex-direction:column;gap:12px}
    .hintbox{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:13px}
    input[type=number]{-moz-appearance:textfield}
    input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
    #gGrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .gc{position:relative;min-height:150px;border:2px solid var(--line);border-radius:8px;overflow:hidden;cursor:pointer}
    .gc.on{border-color:#2563eb;box-shadow:0 0 0 2px #2563eb}.gc img{width:100%;display:block}.gc b{position:absolute;top:4px;right:4px;background:#000b;color:#fff;border-radius:6px;padding:1px 7px}
    .rng{display:grid;grid-template-columns:1fr 64px auto 64px;gap:6px;align-items:center}
    #dlList{max-height:240px;overflow:auto;font-size:12px}
    .dlr{display:grid;grid-template-columns:36px 58px 1fr;gap:6px;padding:4px 0;border-bottom:1px solid var(--line);word-break:break-all}
    .dlr.gagal{color:var(--err)}.dlr.selesai b{color:var(--ok)}
    .pills{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
    .pills button{height:34px;padding:0}
    .pills button.act{background:var(--pri);border-color:var(--pri);color:#fff}
  </style>
  <div class="panel" id="panel">
    <header>
      <img class="logo" id="logo" src="${LOGO}" alt="MiDocs">
      <span class="sp"></span>
      <button class="ghost sq" id="undo" title="Batalkan langkah pilih terakhir (Ctrl+Z)" disabled>${ic('undo')}</button>
      <button class="ghost sq" id="redo" title="Ulangi langkah yang dibatalkan (Ctrl+Y)" disabled>${ic('redo')}</button>
      <button class="ghost sq" id="mini" title="Kecilkan panel">${ic('min')}</button>
      <button class="ghost sq" id="close" title="Tutup (pilihanmu tetap tersimpan)">${ic('close')}</button>
    </header>
    <div class="tabs">
      <button id="tabPick" class="act">${ic('pick')}<span>Pilih gambar</span></button>
      <button id="tabSet">${ic('sliders')}<span>Pengaturan</span></button>
    </div>

    <div class="pane show" id="paneP">
      <div class="seg" id="modeSeg">
        <button class="act" data-m="page">${ic('image')}<span>Halaman ini</span></button>
        <button data-m="list">${ic('layers')}<span>Daftar unduhan</span></button>
      </div>

      <div class="card2" id="focusCard"><label class="f">Fokus gambar<select id="focus"><option value="main">Konten utama</option><option value="others">Selain konten utama</option><option value="all">Semua gambar</option></select></label></div>

      <div class="card2" id="pickCard">
        <div class="stat" id="count">Mencari gambar…</div>
        <div class="rng" id="rngRow"><span id="rngLbl">Gambar</span><input type="number" id="from" min="1"><span>-</span><input type="number" id="to" min="1"></div>
        <div class="rng" id="gRng" style="display:none"><span id="galN">Gambar</span><input type="number" id="gFrom" min="1"><span>-</span><input type="number" id="gTo" min="1"></div>
        <div class="muted">Tip: tahan <b>Shift</b> lalu klik gambar untuk memilih banyak sekaligus.</div>
        <div id="galExtra" style="display:none;gap:8px"><div class="muted" id="galName"></div><button id="rescan2"><span>Scan ulang</span></button></div>
      </div>

      <details id="tools">
        <summary>Alat lainnya</summary>
        <div class="in">
          <div class="g2"><button class="small" id="selAll"><span>Pilih semua</span></button><button class="small" id="selNone"><span>Batal pilih semua</span></button></div>
          <div id="toolsOth" style="display:grid;gap:8px">
            <div class="g2"><button class="small" id="rev"><span>Balik urutan</span></button><button class="small" id="sort"><span>Urutkan nomor</span></button></div>
            <div class="g2"><button class="small" id="dedupe"><span>Hapus duplikat</span></button><button class="small" id="rescan">${ic('refresh', 15)}<span>Cari ulang</span></button></div>
          </div>
        </div>
      </details>

      <div id="gGrid"></div>

      <button id="picker" style="display:none"></button><div id="strip" style="display:none"></div>
      <div id="grid" class="grid"></div>

      <div class="card2" id="dlCard" style="display:none"><div class="muted" id="dlEmpty">Belum ada unduhan.</div><select id="dlFilter"><option value="">Semua status</option><option value="antri">Antri</option><option value="proses">Proses</option><option value="selesai">Selesai</option><option value="gagal">Gagal</option></select><div id="dlList"></div><button id="dlRetry" style="display:none"><span>Ulangi yang gagal</span></button></div>

      <div style="display:none"><div class="muted" id="crawlInfo"></div><div style="display:grid;gap:10px"><button class="primary" id="crawlGo">${ic('refresh')}<span>Ambil semua halaman</span></button><button id="crawlStop" style="display:none">${ic('stop')}<span>Hentikan</span></button></div>
        <details>
          <summary>Atur manual</summary>
          <div class="in">
            <label class="f">Alamat halaman, pakai {n} untuk nomor (kosong = otomatis)<input type="text" id="crawlTpl" placeholder="https://situs.com/galeri?page={n}"></label>
            <div class="g2"><label class="f">Dari halaman<input type="number" id="crawlFrom" min="0" value="1"></label><label class="f">Sampai halaman<input type="number" id="crawlTo" min="0" value="10"></label></div>
          </div>
        </details></div>
    </div>

    <div class="pane" id="paneS">
      <div class="card2">
        <h4>${ic('folder')}<span>Lokasi simpan</span></h4>
        <label class="f">Simpan di
          <select id="loc"><option value="downloads">Folder Downloads Chrome (otomatis)</option><option value="custom">Folder pilihan saya (mis. D:\\Gambar)</option></select>
        </label>
        <div id="customBox" style="display:none;gap:10px;flex-direction:column">
          <button id="pickFolder">${ic('folder')}<span>Pilih folder…</span></button>
          <div class="muted" id="locStatus"></div>
        </div>
        <label class="f">Nama folder utama<input type="text" id="folder" placeholder="MiDocs"></label>
        <label class="f">Susunan folder (foto &amp; gambar panjang; PDF/ZIP langsung di folder utama)
          <select id="layout"><option value="title">Judul halaman: MiDocs / Judul /</option><option value="site">Situs lalu judul: MiDocs / situs.com / Judul /</option><option value="flat">Tanpa subfolder: MiDocs /</option></select>
        </label>
        <label class="f">Nama folder judul (kosong = otomatis)<input type="text" id="subName" placeholder="mis. Judul"></label>
        <div class="g2">
          <label class="f">Nama file foto<select id="namePattern"><option value="[nomor]">001.jpg</option><option value="[judul]_[nomor]">Judul_001.jpg</option><option value="[judul] - [nomor]">Judul - 001.jpg</option></select></label>
          <label class="f">Mulai nomor dari<input type="number" id="startNum" min="0" value="1"></label>
        </div>
        <label class="chk"><input type="checkbox" id="cleanTitle" checked><span>Rapikan judul<small>Buang nama situs dan "Halaman 2" dari judul.</small></span></label>
        <label class="chk"><input type="checkbox" id="useFolder" checked><span>Simpan ke folder khusus<small>Matikan = langsung ke Downloads tanpa folder baru.</small></span></label>
        <div class="pathbox" id="pathPrev"></div>
      </div>

      <div class="card2">
        <h4>${ic('pdf')}<span>Hasil</span></h4>
        <div class="g2">
          <label class="f">Kualitas gambar<select id="quality"><option value="orig">Asli (paling jernih)</option><option value="med">Seimbang (2000 px)</option><option value="small">Hemat (1200 px)</option></select></label>
          <label class="f">Halaman PDF<select id="page"><option value="fit">Sesuai gambar</option><option value="a4">A4</option></select></label>
        </div>
        <div class="g2">
          <label class="f">Margin PDF<select id="margin"><option value="0">Tanpa margin</option><option value="14">5 mm</option><option value="28">10 mm</option></select></label>
          <label class="f">PNG / WebP<select id="pngMode"><option value="jpeg">Jadi JPEG (kecil)</option><option value="lossless">Tetap tajam</option></select></label>
        </div>
        <div class="g2">
          <label class="f">Batas ukuran PDF (MB)<input type="number" id="limitMB" min="0" value="0"></label>
          <label class="f">Pecah PDF tiap … hal.<input type="number" id="maxPages" min="0" value="0"></label>
        </div>
      </div>

      <div class="card2">
        <h4>${ic('layers')}<span>Pengambilan gambar</span></h4>
        <div class="g2">
          <label class="f">Kecepatan galeri<select id="crawlSpeed"><option value="slow">Pelan (aman)</option><option value="normal">Normal</option><option value="fast">Cepat</option></select></label>
          <label class="f">Maks. halaman<input type="number" id="crawlMax" min="1" value="300"></label>
        </div>
        <label class="f">Ukuran minimum gambar utama (px)<input type="number" id="minMain" min="0" value="200"></label>
        <label class="chk"><input type="checkbox" id="gifs" checked><span>Sertakan GIF animasi<small>Disimpan utuh di ZIP dan foto satu-satu.</small></span></label>
        <label class="chk"><input type="checkbox" id="deep" checked><span>Cari gambar yang belum tampil<small>Temukan gambar dari kode halaman tanpa menggulir.</small></span></label>
        <label class="chk"><input type="checkbox" id="hires" checked><span>Pakai versi paling jernih<small>Ambil ukuran terbesar jika situs menyediakan.</small></span></label>
        <label class="chk"><input type="checkbox" id="basket"><span>Ingat pilihan saat pindah halaman<small>Kumpulkan gambar dari beberapa halaman jadi satu hasil.</small></span></label>
      </div>

      <div class="card2">
        <h4>${ic('sliders')}<span>Tampilan &amp; perilaku</span></h4>
        <div class="g2">
          <label class="f">Bahasa<select id="langSel"><option value="id">Indonesia</option><option value="en">English</option></select></label>
          <label class="f">Tema<select id="themeSel"><option value="auto">Ikut sistem</option><option value="light">Terang</option><option value="dark">Gelap</option></select></label>
          <label class="f">Posisi panel<select id="sideSel"><option value="right">Kanan</option><option value="left">Kiri</option></select></label>
        </div>
        <label class="chk"><input type="checkbox" id="wideChk"><span>Panel lebar<small>Daftar gambar tampil 3 kolom.</small></span></label>
        <label class="chk"><input type="checkbox" id="autoClose"><span>Tutup panel setelah selesai mengunduh</span></label>
        <button id="resetAll"><span>Kembalikan semua pengaturan</span></button>
      </div>
    </div>

    <div class="dock">
      <div class="bar" id="bar"><div></div></div>
      <div class="msg" id="msg"></div>
      <div class="dockrow">
        <select id="fmt" title="Cara menyimpan">
          <option value="pdf">PDF (satu file)</option>
          <option value="folder">Foto satu-satu</option>
          <option value="zip">ZIP (gambar asli)</option>
          <option value="long">Satu gambar panjang</option>
        </select>
        <button class="primary" id="make" disabled>${ic('download')}<span id="makeTxt">Unduh</span></button>
      </div>
      <button id="cancel" style="display:none">${ic('stop')}<span>Batal</span></button>
    </div>
  </div>
  <div id="hl" style="position:fixed;pointer-events:none;border:3px solid #2463ff;background:rgba(36,99,255,.18);display:none;z-index:1;border-radius:3px"></div>
  <div id="tags"></div>
  <div class="modal" id="ed"><div class="panel mbox" id="edPanel" style="width:min(1180px,97vw);height:auto;border:1px solid var(--line)">
    <div class="mhead"><b id="edTitle">Edit gambar</b><div class="g2" style="min-width:300px"><button id="edCancel"><span>Batal</span></button><button class="primary" id="edOk">${ic('check')}<span>Simpan potongan</span></button></div></div>
    <div class="mmain">
      <div class="stagewrap"><div class="stage" id="stage"><canvas id="edCv"></canvas><div id="cropbox"></div></div></div>
      <div class="side">
        <div class="hintbox"><b>Cara memotong:</b> klik-tahan lalu geser di atas gambar untuk memilih area yang mau disimpan. Geser kotak untuk memindahkan, tarik titik biru untuk mengubah ukuran, lalu klik <b>Simpan potongan</b>.</div>
        <div><div class="muted" style="margin-bottom:6px">Bentuk potongan</div>
          <div class="pills" id="ratios"><button data-r="0" class="act">Bebas</button><button data-r="1">1:1</button><button data-r="0.75">3:4</button><button data-r="1.3333">4:3</button><button data-r="0.7071">A4</button><button data-r="1.7778">16:9</button></div></div>
        <div class="g2"><button id="rotL">${ic('rotl', 16)}<span>Putar kiri</span></button><button id="rotR">${ic('rotr', 16)}<span>Putar kanan</span></button></div>
        <button id="edReset"><span>Hapus potongan</span></button>
        <details><summary>Ukuran tepat (piksel)</summary><div class="in"><div class="g4">
          <label class="f">X<input type="number" id="ex" min="0"></label><label class="f">Y<input type="number" id="ey" min="0"></label>
          <label class="f">Lebar<input type="number" id="ew" min="1"></label><label class="f">Tinggi<input type="number" id="eh" min="1"></label></div></div></details>
        <div class="muted" id="edInfo"></div>
        <button id="edCopy" title="Terapkan potongan yang sama (proporsional) ke semua gambar terpilih"><span>Terapkan ke semua terpilih</span></button>
        <div class="msg" id="edMsg"></div>
      </div>
    </div>
  </div></div>`;
  document.documentElement.appendChild(host);
  try { host.showPopover(); } catch (e) {}
  const $ = id => root.getElementById(id);
  ['keydown', 'keyup', 'keypress'].forEach(t => host.addEventListener(t, e => e.stopPropagation()));
  function bumpTop() {
    // dialog modal membuat seisi halaman "inert"; panel pindah ke dalam dialog/elemen layar penuh agar tetap bisa dipakai
    try {
      const t = document.querySelector('dialog:modal') || (document.fullscreenElement && !/^(VIDEO|IMG|CANVAS|IFRAME)$/.test(document.fullscreenElement.tagName) ? document.fullscreenElement : null);
      const want = t || document.documentElement;
      if (host.parentNode !== want) want.appendChild(host);
      host.hidePopover(); host.showPopover();
    } catch (e) { try { host.showPopover(); } catch (e2) {} }
  }

  // ================================================================== pencarian & pengukuran
  const normUrl = (u, base) => { try { return new URL(u, base).href; } catch (e) { return null; } };
  function rescan() {
    const found = new Map();
    let seq = 0; const base0 = (S.curPageNum || 0) * 1e6;
    const add = (url, d, base) => {
      const orig = url;
      url = d.kind === 'canvas' ? url : normUrl(url, base);
      if (!url || S.sprites.has(url)) return;
      if (S.replace.has(url)) { d = { ...d, w: 0, h: 0, thumb: d.thumb || url }; url = S.replace.get(url); }
      if (!/^(https?:|blob:|canvas:)/i.test(url) && !(/^data:image\//i.test(url) && url.length > 400)) return;
      if (d.el) S.elUrl.set(d.el, url);
      const th = d.thumb && d.thumb !== url ? normUrl(d.thumb, base) : null;
      const cur = found.get(url);
      if (!cur) found.set(url, { url, thumb: th || url, w: d.w || 0, h: d.h || 0, rw: d.rw || 0, rh: d.rh || 0, el: d.el, kind: d.kind, link: d.link || '', cx: d.cx == null ? null : d.cx, ord: d.ord != null ? d.ord : (d.far ? 1e12 : base0) + seq++ });
      else {
        if ((d.w || 0) * (d.h || 0) > cur.w * cur.h) { cur.w = d.w; cur.h = d.h; }
        if (!cur.el && d.el) { cur.el = d.el; if (th) cur.thumb = th; }
        if (cur.kind === 'script' && d.kind !== 'script') cur.kind = d.kind;
      }
    };
    const o = { hiRes: S.o.hiRes };
    collectDoc(document, add, o);
    document.querySelectorAll('iframe').forEach(f => { try { if (f.contentDocument) collectDoc(f.contentDocument, add, o); } catch (e) {} });
    if (S.o.deep) { try { deepScanHtml(document, add); } catch (e) {} }
    for (const it of S.remote.values()) add(it.url, { w: 0, h: 0, rw: 0, rh: 0, el: null, thumb: it.thumb, kind: it.kind, link: it.link, ord: it.ord }, location.href);
    for (const fi of S.frameItems.values()) for (const it of fi) add(it.url, { w: it.w, h: it.h, rw: it.rw, rh: it.rh, el: null, thumb: it.thumb, kind: it.kind, far: true }, location.href);
    for (const u of S.selected) if (!found.has(u)) found.set(u, { url: u, thumb: (S.meta.get(u) || {}).thumb || u, w: 0, h: 0, rw: 0, rh: 0, el: null, kind: 'basket', ord: 2e12 + seq++ });
    for (const it of found.values()) {
      const dm = S.dims.get(it.url);
      if ((!it.w || !it.h) && dm) { it.w = dm.w; it.h = dm.h; }
      if (it.kind === 'canvas' && !S.canvasThumb.has(it.url)) makeCanvasThumb(it);
      if (it.kind === 'canvas') it.thumb = S.canvasThumb.get(it.url) || '';
      S.thumbByUrl.set(it.url, it.thumb);
    }
    S.items = [...found.values()];
    if (S.remote.size) S.items.sort((x, y) => x.ord - y.ord);
    queueProbes();
    render();
  }
  function makeCanvasThumb(it) {
    try {
      const c = canvasEls.get(it.url); if (!c) return;
      const k = Math.min(1, 240 / Math.max(c.width, c.height)), t = document.createElement('canvas');
      t.width = Math.max(1, Math.round(c.width * k)); t.height = Math.max(1, Math.round(c.height * k));
      t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
      S.canvasThumb.set(it.url, t.toDataURL('image/jpeg', 0.6));
    } catch (e) { S.canvasThumb.set(it.url, ''); }
  }
  const probeQueue = []; let probeRunning = 0, probeRenderTimer = null;
  function queueProbes() {
    for (const it of S.items) {
      if ((it.w && it.h) || S.dims.has(it.url) || S.probeFail.has(it.url) || it.kind === 'canvas' || it.queued) continue;
      it.queued = true; probeQueue.push(it.url);
    }
    pumpProbes();
  }
  async function pumpProbes() {
    while (probeRunning < 6 && probeQueue.length) {
      const url = probeQueue.shift(); probeRunning++; S.probing = probeQueue.length + probeRunning;
      probeDims(url).then(d => { if (d) S.dims.set(url, d); else S.probeFail.add(url); }).catch(() => S.probeFail.add(url))
        .finally(() => {
          probeRunning--; S.probing = probeQueue.length + probeRunning;
          const it = S.items.find(i => i.url === url); if (it) { it.queued = false; const dm = S.dims.get(url); if (dm) { it.w = dm.w; it.h = dm.h; } }
          clearTimeout(probeRenderTimer); probeRenderTimer = setTimeout(() => { if (!S.dragging && !S.editing) render(); }, 250);
          pumpProbes();
        });
    }
  }
  async function readHead(url) {
    if (/^(blob:|data:)/i.test(url)) { const r = await fetch(url); return new Uint8Array(await (await r.blob()).slice(0, 131072).arrayBuffer()); }
    try {
      const r = await fetch(url, { credentials: 'include', headers: { Range: 'bytes=0-131071' } });
      if (r.ok) {
        const rd = r.body.getReader(), chunks = []; let n = 0;
        while (n < 131072) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); n += value.length; }
        rd.cancel().catch(() => {});
        const out = new Uint8Array(Math.min(n, 131072)); let o = 0;
        for (const c of chunks) { const t = c.subarray(0, out.length - o); out.set(t, o); o += t.length; if (o >= out.length) break; }
        return out;
      }
    } catch (e) {}
    const res = await bg({ type: 'probe', url, referrer: location.href });
    if (res && res.ok) return b64ToBytes(res.b64);
    throw new Error('probe gagal');
  }
  const viaImg = url => new Promise(res => { const im = new Image(); const t = setTimeout(() => res(null), 15000); im.onload = () => { clearTimeout(t); res({ w: im.naturalWidth, h: im.naturalHeight }); }; im.onerror = () => { clearTimeout(t); res(null); }; im.src = url; });
  async function probeDims(url) {
    try { const head = await readHead(url); if (isAnimated(head, sniff(head))) S.anim.add(url); const d = parseDims(head); if (d && d.w && d.h) return d; } catch (e) {}
    try { const bmp = await createImageBitmap(new Blob([await getBytes(url)])); const d = { w: bmp.width, h: bmp.height }; bmp.close(); return d; } catch (e) { return viaImg(url); }
  }

  // Gambar utama = kelompok gambar berpiksel paling besar (pemisahan Otsu pada log luas)
  const JUNK_MAIN = /(logo|favicon|sprite|avatar|emoji|badge|icon[s]?[-_./])/i;
  function otsuSet(cands) {
    if (cands.length <= 3) return new Set(cands.map(i => i.url));
    const v = cands.map(i => ({ u: i.url, l: Math.log(i.w * i.h) })).sort((a, b) => a.l - b.l), n = v.length;
    let best = -1, at = 0;
    const pre = [0]; v.forEach((x, k) => pre.push(pre[k] + x.l));
    for (let k = 1; k < n; k++) {
      const m0 = pre[k] / k, m1 = (pre[n] - pre[k]) / (n - k), bt = (k / n) * ((n - k) / n) * (m1 - m0) ** 2;
      if (bt > best) { best = bt; at = k; }
    }
    const m0 = pre[at] / at, m1 = (pre[n] - pre[at]) / (n - at);
    if (Math.exp(m1 - m0) < 2.2) return new Set(cands.map(i => i.url));
    return new Set(v.slice(at).map(x => x.u));
  }
  // gambar utama biasanya ada di tengah halaman; ikon/sidebar di pinggir dibuang
  function centeredOnly(keep) {
    const withCx = S.items.filter(i => keep.has(i.url) && i.cx != null);
    const centered = withCx.filter(i => Math.abs(i.cx - 0.5) <= 0.28);
    if (centered.length < 2 || centered.length < withCx.length * 0.5) return keep;
    const areas = centered.map(i => i.w * i.h).sort((x, y) => x - y), med = areas[Math.floor(areas.length / 2)] || 0;
    const out = new Set(keep);
    for (const i of withCx) if (Math.abs(i.cx - 0.5) > 0.28 && i.w * i.h < med * 0.5) out.delete(i.url); // sidebar yang lebih kecil dari gambar utama
    return out;
  }
  function mainKeep() {
    const sel = new Set(S.selected), gallery = G.thumbs, minS = gallery ? 100 : (S.o.minMain || 0);
    const known = S.items.filter(i => i.w && i.h && Math.min(i.w, i.h) >= minS && !(JUNK_MAIN.test(i.url) && i.w * i.h < 400000));
    let keep = otsuSet(known);
    if (!gallery) keep = centeredOnly(keep);
    if (S.o.gifs) {
      for (const i of S.items) if ((/\.gif(?:[?#]|$)/i.test(i.url) || S.anim.has(i.url)) && i.w && i.h && Math.min(i.w, i.h) >= 200 && (!i.link || sameOrigin(i.link, location.href))) keep.add(i.url);
    }
    return keep;
  }
  function computeList() {
    const sel = new Set(S.selected), f = S.o.focus;
    let out;
    if (G.thumbs && f === 'main') return [];
    if (f === 'all') out = S.items.slice();
    else { const keep = mainKeep(); out = f === 'others' ? S.items.filter(i => !keep.has(i.url) || sel.has(i.url)) : S.items.filter(i => keep.has(i.url) || sel.has(i.url)); }
    // pada galeri, thumbnail konten utama diwakili daftar gambar penuh di atas
    return G.thumbs ? out.filter(i => !G.thumbOf.has(i.url) && !G.lazy.has(i.link)) : out;
  }

  // ================================================================== bytes, pesan ke background
  function b64ToBytes(b64) { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  async function bg(msg) {
    try {
      if (!chrome.runtime || !chrome.runtime.id) throw new Error('Extension context invalidated');
      return await chrome.runtime.sendMessage(msg);
    } catch (e) {
      if (/context invalidated/i.test(String(e && e.message)) || !(chrome.runtime && chrome.runtime.id)) throw new Error('Ekstensi baru di-reload. Muat ulang halaman ini lalu buka lagi.');
      throw e;
    }
  }
  async function getBytes(url) {
    if (url.startsWith('canvas:')) {
      const c = canvasEls.get(url);
      const blob = c && await new Promise(r => { try { c.toBlob(r, 'image/png'); } catch (e) { r(null); } });
      if (!blob) throw new Error('canvas tidak bisa dibaca (dilindungi)');
      return new Uint8Array(await blob.arrayBuffer());
    }
    try { const r = await fetch(url, { credentials: 'include' }); if (r.ok) return new Uint8Array(await r.arrayBuffer()); } catch (e) {}
    if (/^https?:/i.test(url)) {
      const res = await bg({ type: 'fetch', url, referrer: location.href });
      if (res && res.ok) {
        if (!res.big) return b64ToBytes(res.b64);
        const out = new Uint8Array(res.size); let off = 0;
        for (let i = 0; i < res.chunks; i++) { const r = await bg({ type: 'chunk', token: res.token, i }); const u = b64ToBytes(r.b64); out.set(u, off); off += u.length; }
        bg({ type: 'free', token: res.token }).catch(() => {});
        return out;
      }
    }
    const it = S.items.find(i => i.url === url);
    if (it && it.el && it.el.tagName === 'IMG') {
      try {
        const c = document.createElement('canvas'); c.width = it.el.naturalWidth; c.height = it.el.naturalHeight;
        c.getContext('2d').drawImage(it.el, 0, 0);
        const blob = await new Promise(r => c.toBlob(r, 'image/png'));
        if (blob) return new Uint8Array(await blob.arrayBuffer());
      } catch (e) {}
    }
    throw new Error(S.noPerm ? 'akses situs belum diizinkan: klik ikon ekstensi lalu pilih Izinkan' : 'tidak bisa mengambil gambar');
  }
  const bytesCache = new Map();
  async function cachedBytes(url) {
    if (bytesCache.has(url)) return bytesCache.get(url);
    const b = await getBytes(url);
    bytesCache.set(url, b);
    if (bytesCache.size > 6) bytesCache.delete(bytesCache.keys().next().value);
    return b;
  }

  // ================================================================== render panel
  function say(text, cls = '') { const m = $('msg'); m.textContent = text; m.className = 'msg ' + cls; }
  function render() {
    S.list = computeList();
    S.numByUrl = new Map(S.list.map((i, k) => [i.url, k + 1]));
    const key = S.list.map(i => i.url).join('\n');
    if (key !== S.gridKey) {
      S.gridKey = key;
      $('rngLbl').textContent = `Gambar 1–${S.list.length}`;
      if (!S.touched) { S.selected = []; S.list.forEach(i => setSel(i.url, true)); }
      $('from').value = 1; $('to').value = S.list.length;
      const thumbsOnly = !S.list.length && S.items.some(i => i.link);
      $('grid').innerHTML = S.list.length ? S.list.map((i, k) =>
        `<div class="card" data-u="${esc(i.url)}">${i.thumb ? `<img src="${esc(i.thumb)}" loading="lazy" referrerpolicy="no-referrer">` : '<div class="empty">(tanpa pratinjau)</div>'}<span class="badge"></span><span class="num">${k + 1}</span><button class="ed" data-e="1" title="Edit / potong gambar ini">${ic('pencil', 14)}<span>Edit</span></button><span class="dim">${i.w ? `${i.w}×${i.h}` : '…'}</span></div>`
      ).join('') : `<div class="empty" style="grid-column:1/-1">${S.probing ? 'Mengukur gambar…' : thumbsOnly ? 'Hanya ada gambar kecil (thumbnail). Coba mode <b>Galeri berhalaman</b> di atas.' : 'Belum ada gambar besar. Coba <b>Gulir halaman otomatis</b> di Alat lainnya, atau ubah Fokus gambar.'}</div>`;
    } else {
      root.querySelectorAll('#grid .card').forEach((c, k) => { const i = S.list[k]; const d = c.querySelector('.dim'); if (d && i) d.textContent = i.w ? `${i.w}×${i.h}` : '…'; });
    }
    paintSel();
  }
  const FMT_LABEL = { pdf: 'PDF', zip: 'ZIP', folder: 'foto', long: 'gambar panjang' };
  function paintSel() {
    const idx = new Map(S.selected.map((u, k) => [u, k]));
    root.querySelectorAll('#grid .card').forEach(c => {
      const k = idx.get(c.dataset.u), e = S.edits.get(c.dataset.u);
      c.classList.toggle('sel', k !== undefined);
      c.classList.toggle('edited', !!e);
      c.querySelector('.badge').textContent = k !== undefined ? k + 1 : '';
      c.querySelector('.ed span').textContent = e ? 'Diedit' : 'Edit';
      const im = c.querySelector('img');
      if (im) im.style.objectViewBox = e && !e.rot ? `inset(${e.fy * 100}% ${(1 - e.fx - e.fw) * 100}% ${(1 - e.fy - e.fh) * 100}% ${e.fx * 100}%)` : '';
    });
    const hidden = S.items.length - S.list.length, f = S.o.focus;
    if (!(G.thumbs && f !== 'others')) $('count').textContent = `${S.list.length} gambar ${f === 'main' ? 'utama' : f === 'others' ? 'lainnya' : 'ditemukan'} · ${S.selected.length} dipilih` + (f === 'main' && hidden > 0 ? ` · ${hidden} disembunyikan` : '') + (S.probing ? ` · mengukur ${S.probing}…` : '');
    const n = S.selected.length;
    $('make').disabled = S.busy || !n;
    $('makeTxt').textContent = n ? `Unduh ${n} gambar` : 'Pilih gambar dulu';
    $('undo').disabled = !S.undo.length; $('redo').disabled = !S.redo.length;
    if (typeof updatePath === 'function') updatePath();
    if (G.thumbs) { paintGal(); if (S.o.focus === 'all') paintPreview(); }
    drawTags(); schedulePersist();
  }

  // ================================================================== pemilihan
  function setSel(url, on) {
    const k = S.selected.indexOf(url);
    if (on && k < 0) { S.selected.push(url); S.meta.set(url, { title: document.title, pageUrl: location.href, thumb: S.thumbByUrl.get(url) || '' }); }
    else if (!on && k >= 0) S.selected.splice(k, 1);
  }
  const state = () => ({ s: S.selected.slice(), p: [...G.pick] });
  function snap() { S.undo.push(state()); S.redo.length = 0; if (S.undo.length > 50) S.undo.shift(); }
  function clickItem(url, shift) {
    S.touched = true;
    snap();
    const n = S.numByUrl.get(url);
    if (shift && S.anchor && S.numByUrl.has(S.anchor) && n) {
      const a = S.numByUrl.get(S.anchor), lo = Math.min(a, n), hi = Math.max(a, n);
      for (let i = lo; i <= hi; i++) setSel(S.list[i - 1].url, S.anchorOn);
    } else { const on = !S.selected.includes(url); setSel(url, on); S.anchor = url; S.anchorOn = on; }
    paintSel();
  }
  function selectRange() {
    const n = S.list.length; if (!n) return;
    let a = Math.min(n, Math.max(1, +$('from').value || 1)), b = Math.min(n, Math.max(1, +$('to').value || n));
    $('from').value = a; $('to').value = b; if (a > b) [a, b] = [b, a];
    snap(); S.selected = []; for (let i = a; i <= b; i++) setSel(S.list[i - 1].url, true);
    S.touched = true; paintSel();
  }
  ['from', 'to'].forEach(id => $(id).addEventListener('change', selectRange));
  $('grid').addEventListener('mousedown', e => { if (e.shiftKey) e.preventDefault(); });
  $('grid').addEventListener('click', e => {
    const c = e.target.closest('.card'); if (!c) return;
    if (e.target.closest('[data-e]')) { openEditor(c.dataset.u); return; }
    clickItem(c.dataset.u, e.shiftKey);
  });
  $('strip').addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) { snap(); S.selected.splice(+x.dataset.x, 1); paintSel(); } });
  $('strip').addEventListener('dblclick', e => { const c = e.target.closest('.chip'); if (c) openEditor(S.selected[+c.dataset.k]); });
  let dragK = null;
  $('strip').addEventListener('dragstart', e => { const c = e.target.closest('.chip'); if (c) { dragK = +c.dataset.k; S.dragging = true; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'x'); } });
  $('strip').addEventListener('dragend', () => { S.dragging = false; dragK = null; paintSel(); });
  $('strip').addEventListener('dragover', e => { const c = e.target.closest('.chip'); if (c && dragK !== null) { e.preventDefault(); c.classList.add('over'); } });
  $('strip').addEventListener('dragleave', e => { const c = e.target.closest('.chip'); if (c) c.classList.remove('over'); });
  $('strip').addEventListener('drop', e => {
    const c = e.target.closest('.chip'); if (!c || dragK === null) return;
    e.preventDefault();
    snap(); const [m] = S.selected.splice(dragK, 1); S.selected.splice(+c.dataset.k, 0, m); dragK = null; S.dragging = false; paintSel();
  });
  $('rev').onclick = () => { snap(); S.selected.reverse(); paintSel(); };
  $('sort').onclick = () => { snap(); S.selected.sort((a, b) => (S.numByUrl.get(a) || 1e9) - (S.numByUrl.get(b) || 1e9)); paintSel(); };
  $('dedupe').onclick = () => {
    snap(); const seen = new Set(), before = S.selected.length;
    S.selected = S.selected.filter(u => { const k = u.split(/[?#]/)[0]; if (seen.has(k)) return false; seen.add(k); return true; });
    paintSel(); say(`${before - S.selected.length} duplikat dibuang.`, 'ok');
  };
  $('rescan').onclick = () => { askFrames(); rescan(); };
  $('close').onclick = () => destroy();
  $('mini').onclick = () => { $('panel').classList.toggle('mini'); $('mini').innerHTML = ic($('panel').classList.contains('mini') ? 'plus' : 'min'); };
  function askFrames() { try { bg({ type: 'askFrames' }).catch(() => {}); } catch (e) {} }

  // ================================================================== pilih langsung di halaman + nomor di tiap gambar
  const PICKER_HTML = $('picker').innerHTML;
  const hl = $('hl');
  const inHost = e => e.composedPath().includes(host);
  function findItem(el) {
    let u = S.elUrl.get(el);
    if (!u) { rescan(); u = S.elUrl.get(el); }
    return u && S.items.find(i => i.url === u) ? { url: u, el } : null;
  }
  function imageAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el === host || host.contains(el)) continue;
      if (el.tagName === 'IMG' || el.tagName === 'CANVAS') return findItem(el);
      const bgi = getComputedStyle(el).backgroundImage;
      if (bgi && bgi !== 'none' && /url\(/.test(bgi)) return findItem(el);
    }
    return null;
  }
  function onMove(e) {
    if (!S.picker || inHost(e)) { hl.style.display = 'none'; return; }
    const it = imageAt(e.clientX, e.clientY);
    if (!it) { hl.style.display = 'none'; return; }
    const r = it.el.getBoundingClientRect();
    Object.assign(hl.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderColor: S.selected.includes(it.url) ? '#22c55e' : '#2463ff' });
  }
  function onBlock(e) {
    if (!S.picker || inHost(e)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.type === 'click') { const it = imageAt(e.clientX, e.clientY); if (it) clickItem(it.url, e.shiftKey); }
  }
  const BLOCK = ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'dblclick', 'auxclick', 'contextmenu', 'dragstart', 'selectstart'];
  BLOCK.forEach(t => window.addEventListener(t, onBlock, true));
  window.addEventListener('mousemove', onMove, true);
  let tagRaf = null;
  function drawTags() {
    const box = $('tags');
    if (!S.picker) { box.innerHTML = ''; return; }
    let h = '';
    for (const it of S.list) {
      if (!it.el || it.el.ownerDocument !== document || !it.el.getBoundingClientRect) continue;
      const r = it.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.width < 30 || r.height < 30) continue;
      const k = S.selected.indexOf(it.url);
      h += `<div class="tag ${k >= 0 ? 'on' : ''}" style="left:${Math.round(r.left + 6)}px;top:${Math.round(Math.max(r.top, 0) + 6)}px">#${S.numByUrl.get(it.url)}${k >= 0 ? ' · ' + (k + 1) : ''}</div>`;
    }
    box.innerHTML = h;
  }
  const onScrollTags = () => { if (S.picker) { cancelAnimationFrame(tagRaf); tagRaf = requestAnimationFrame(drawTags); } };
  window.addEventListener('scroll', onScrollTags, true);
  window.addEventListener('resize', onScrollTags);
  $('picker').onclick = () => {
    S.picker = !S.picker;
    $('picker').classList.toggle('on', S.picker);
    $('picker').innerHTML = S.picker ? '<b>Mode klik gambar aktif</b><br><span class="muted">Klik gambar di halaman (Shift+klik = rentang). Klik tombol ini lagi untuk selesai.</span>' : PICKER_HTML;
    if (!S.picker) hl.style.display = 'none';
    if (S.picker) { $('panel').classList.add('mini'); rescan(); }
    drawTags();
  };

  // ================================================================== decode & editor potong
  function loadImg(blob) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(blob), im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); res(im); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('format gambar tidak dikenali')); };
      im.src = url;
    });
  }
  async function decode(u8) {
    const kind = sniff(u8);
    if (kind.type === 'other') {
      const head = new TextDecoder().decode(u8.subarray(0, 300)).trim().toLowerCase();
      if (head.startsWith('<!doctype html') || head.startsWith('<html')) throw new Error('server mengirim halaman HTML, bukan gambar');
    }
    const dm = parseDims(u8), px = dm ? dm.w * dm.h : 0;
    if (px > 150e6) throw new Error(`gambar terlalu besar (${Math.round(px / 1e6)} MP) untuk diproses ulang; pakai Kualitas "Asli" tanpa edit`);
    let src;
    if (kind.type === 'svg') src = await loadImg(new Blob([u8], { type: 'image/svg+xml' }));
    else {
      try {
        if (px > 60e6) { const k = Math.sqrt(60e6 / px); src = await createImageBitmap(new Blob([u8]), { resizeWidth: Math.round(dm.w * k), resizeHeight: Math.round(dm.h * k), resizeQuality: 'medium' }); }
        else src = await createImageBitmap(new Blob([u8]));
      } catch (e) { src = await loadImg(new Blob([u8])); }
    }
    return { src, w: src.width || src.naturalWidth || 1000, h: src.height || src.naturalHeight || 1000, type: kind.type };
  }
  function rotated(src, sw, sh, rot) {
    const w = rot % 180 ? sh : sw, h = rot % 180 ? sw : sh;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.translate(w / 2, h / 2); x.rotate(rot * Math.PI / 180); x.drawImage(src, -sw / 2, -sh / 2);
    return c;
  }

  const ED = { url: null, src: null, sw: 0, sh: 0, rot: 0, cv: null, w: 0, h: 0, crop: null, scale: 1, ratio: 0, drag: null };
  const edOpen = () => $('ed').style.display === 'flex';
  async function openEditor(url) {
    S.editing = true;
    $('ed').style.display = 'flex';
    $('edTitle').textContent = `Edit gambar #${S.numByUrl.get(url) || ''}`;
    $('edMsg').textContent = 'Memuat gambar...'; $('edMsg').className = 'msg';
    try {
      const d = await decode(await cachedBytes(url));
      ED.url = url; ED.src = d.src; ED.sw = d.w; ED.sh = d.h;
    } catch (e) { $('edMsg').textContent = 'Gagal memuat: ' + e.message; $('edMsg').className = 'msg err'; return; }
    const e = S.edits.get(url);
    ED.rot = e ? e.rot : 0; ED.ratio = 0;
    root.querySelectorAll('#ratios button').forEach(b => b.classList.toggle('act', b.dataset.r === '0'));
    buildRot();
    ED.crop = e && (e.fw < 1 || e.fh < 1) ? { x: Math.round(e.fx * ED.w), y: Math.round(e.fy * ED.h), w: Math.round(e.fw * ED.w), h: Math.round(e.fh * ED.h) } : null;
    layoutEd(); $('edMsg').textContent = '';
  }
  function buildRot() {
    ED.cv = rotated(ED.src, ED.sw, ED.sh, ED.rot);
    ED.w = ED.cv.width; ED.h = ED.cv.height;
  }
  function normCrop() {
    const c = ED.crop; if (!c) return;
    c.x = clamp(Math.round(c.x), 0, ED.w - 1); c.y = clamp(Math.round(c.y), 0, ED.h - 1);
    c.w = clamp(Math.round(c.w), 1, ED.w - c.x); c.h = clamp(Math.round(c.h), 1, ED.h - c.y);
  }
  function layoutEd() {
    const maxW = Math.max(280, innerWidth * 0.97 - 340), maxH = Math.max(240, innerHeight * 0.97 - 130);
    const s = Math.min(maxW / ED.w, maxH / ED.h, 1.5);
    ED.scale = s;
    const cv = $('edCv'); cv.width = Math.max(1, Math.round(ED.w * s)); cv.height = Math.max(1, Math.round(ED.h * s));
    cv.getContext('2d').drawImage(ED.cv, 0, 0, cv.width, cv.height);
    $('edInfo').textContent = `Ukuran asli: ${ED.w} × ${ED.h} px`;
    syncCrop();
  }
  function syncCrop() {
    const c = ED.crop, s = ED.scale, b = $('cropbox');
    if (!c) { b.style.display = 'none'; $('ex').value = 0; $('ey').value = 0; $('ew').value = ED.w; $('eh').value = ED.h; return; }
    b.style.display = 'block';
    Object.assign(b.style, { left: c.x * s - 2 + 'px', top: c.y * s - 2 + 'px', width: c.w * s + 'px', height: c.h * s + 'px' });
    if (!b.firstChild) {
      const pos = { nw: [0, 0], n: [.5, 0], ne: [1, 0], e: [1, .5], se: [1, 1], s: [.5, 1], sw: [0, 1], w: [0, .5] };
      for (const [k, [px, py]] of Object.entries(pos)) {
        const i = document.createElement('i'); i.dataset.h = k;
        i.style.cssText = `left:calc(${px * 100}% - 9px);top:calc(${py * 100}% - 9px);cursor:${k}-resize`;
        b.appendChild(i);
      }
    }
    $('ex').value = c.x; $('ey').value = c.y; $('ew').value = c.w; $('eh').value = c.h;
    $('edInfo').textContent = `Ukuran asli: ${ED.w} × ${ED.h} px · Area potong: ${c.w} × ${c.h} px`;
  }
  function fitRatio(c, aRight, aBottom) {
    const R = ED.ratio, right = c.x + c.w, bottom = c.y + c.h;
    const maxW = aRight ? right : ED.w - c.x, maxH = aBottom ? bottom : ED.h - c.y;
    const w = Math.max(1, Math.round(Math.min(c.w, maxW, maxH * R))), h = Math.max(1, Math.round(w / R));
    return { x: aRight ? right - w : c.x, y: aBottom ? bottom - h : c.y, w, h };
  }
  function dragTo(hnd, st, dx, dy) {
    let { x, y } = st, r = st.x + st.w, b = st.y + st.h;
    if (hnd === 'move') { x = clamp(st.x + dx, 0, ED.w - st.w); y = clamp(st.y + dy, 0, ED.h - st.h); return { x, y, w: st.w, h: st.h }; }
    if (hnd.includes('w')) x = clamp(st.x + dx, 0, r - 1);
    if (hnd.includes('e')) r = clamp(r + dx, x + 1, ED.w);
    if (hnd.includes('n')) y = clamp(st.y + dy, 0, b - 1);
    if (hnd.includes('s')) b = clamp(b + dy, y + 1, ED.h);
    let c = { x, y, w: r - x, h: b - y };
    if (ED.ratio) { if (hnd === 'n' || hnd === 's') c.w = Math.round(c.h * ED.ratio); else c.h = Math.round(c.w / ED.ratio); c = fitRatio(c, hnd.includes('w'), hnd.includes('n')); }
    return c;
  }
  const stagePt = e => { const r = $('edCv').getBoundingClientRect(); return { x: clamp((e.clientX - r.left) / ED.scale, 0, ED.w), y: clamp((e.clientY - r.top) / ED.scale, 0, ED.h) }; };
  $('stage').addEventListener('pointerdown', e => {
    if (!ED.cv) return;
    $('stage').setPointerCapture(e.pointerId); e.preventDefault();
    const onHandle = e.target.closest('#cropbox');
    if (onHandle && ED.crop) ED.drag = { h: e.target.dataset.h || 'move', sx: e.clientX, sy: e.clientY, st: { ...ED.crop } };
    else { const p = stagePt(e); ED.drag = { h: 'new', p0: p, moved: false }; }
  });
  $('stage').addEventListener('pointermove', e => {
    if (!ED.drag) return;
    if (ED.drag.h === 'new') {
      const p = stagePt(e), p0 = ED.drag.p0;
      let c = { x: Math.min(p0.x, p.x), y: Math.min(p0.y, p.y), w: Math.abs(p.x - p0.x), h: Math.abs(p.y - p0.y) };
      if (c.w > 3 || c.h > 3) ED.drag.moved = true;
      if (ED.ratio && c.w > 0) { c.h = c.w / ED.ratio; c = fitRatio({ x: c.x, y: p.y < p0.y ? p0.y - c.h : c.y, w: c.w, h: c.h }, p.x < p0.x, p.y < p0.y); }
      ED.crop = c; normCrop(); syncCrop();
    } else {
      ED.crop = dragTo(ED.drag.h, ED.drag.st, (e.clientX - ED.drag.sx) / ED.scale, (e.clientY - ED.drag.sy) / ED.scale);
      normCrop(); syncCrop();
    }
  });
  const endDrag = () => {
    if (ED.drag && ED.drag.h === 'new' && (!ED.drag.moved || (ED.crop && (ED.crop.w < 6 || ED.crop.h < 6)))) { ED.crop = null; syncCrop(); }
    ED.drag = null;
  };
  $('stage').addEventListener('pointerup', endDrag); $('stage').addEventListener('pointercancel', endDrag);
  ['ex', 'ey', 'ew', 'eh'].forEach(id => $(id).addEventListener('change', () => {
    const v = Math.round(+$(id).value) || 0;
    if (!ED.crop) ED.crop = { x: 0, y: 0, w: ED.w, h: ED.h };
    const c = ED.crop;
    if (id === 'ex') c.x = v; else if (id === 'ey') c.y = v; else if (id === 'ew') { c.w = v; if (ED.ratio) c.h = Math.round(v / ED.ratio); } else { c.h = v; if (ED.ratio) c.w = Math.round(v * ED.ratio); }
    normCrop(); if (ED.ratio) ED.crop = fitRatio(ED.crop, false, false);
    syncCrop();
  }));
  root.querySelectorAll('#ratios button').forEach(b => b.onclick = () => {
    ED.ratio = +b.dataset.r;
    root.querySelectorAll('#ratios button').forEach(x => x.classList.toggle('act', x === b));
    if (ED.ratio && ED.crop) { ED.crop = fitRatio({ ...ED.crop, w: Math.min(ED.crop.w, Math.round(ED.crop.h * ED.ratio)) }, false, false); normCrop(); syncCrop(); }
  });
  const rotate = d => { ED.rot = (ED.rot + d + 360) % 360; buildRot(); ED.crop = null; layoutEd(); };
  $('rotL').onclick = () => rotate(-90); $('rotR').onclick = () => rotate(90);
  $('edReset').onclick = () => { ED.rot = 0; buildRot(); ED.crop = null; layoutEd(); };
  const currentEdit = () => {
    const c = ED.crop && !(ED.crop.x === 0 && ED.crop.y === 0 && ED.crop.w === ED.w && ED.crop.h === ED.h) ? ED.crop : null;
    if (!ED.rot && !c) return null;
    return { rot: ED.rot, fx: c ? c.x / ED.w : 0, fy: c ? c.y / ED.h : 0, fw: c ? c.w / ED.w : 1, fh: c ? c.h / ED.h : 1 };
  };
  function closeEditor() { $('ed').style.display = 'none'; S.editing = false; if (ED.src && ED.src.close) ED.src.close(); ED.src = null; ED.cv = null; ED.crop = null; $('cropbox').style.display = 'none'; }
  $('edOk').onclick = () => { const e = currentEdit(); if (e) S.edits.set(ED.url, e); else S.edits.delete(ED.url); closeEditor(); paintSel(); };
  $('edCancel').onclick = closeEditor;
  $('edCopy').onclick = () => {
    const e = currentEdit(); let n = 0;
    S.selected.forEach(u => { if (e) S.edits.set(u, { ...e }); else S.edits.delete(u); n++; });
    if (e) S.edits.set(ED.url, e); else S.edits.delete(ED.url);
    $('edMsg').textContent = `Diterapkan ke ${n} gambar terpilih (proporsional).`; $('edMsg').className = 'msg ok'; paintSel();
  };
  host.addEventListener('keydown', e => { if (!edOpen()) return; if (e.key === 'Escape') closeEditor(); });

  // ================================================================== pemrosesan gambar
  const QUAL = { orig: { max: 0, q: 0.92 }, med: { max: 2000, q: 0.85 }, small: { max: 1200, q: 0.75 } };
  const SHRINK = [{ max: 0, q: 0.85 }, { max: 2500, q: 0.8 }, { max: 2000, q: 0.7 }, { max: 1600, q: 0.6 }, { max: 1200, q: 0.5 }];
  const FILTERS = { none: 'none', gray: 'grayscale(1)', contrast: 'contrast(1.3)', scan: 'grayscale(1) contrast(1.4)' };
  const toBlob = (cv, type, q) => new Promise(r => cv.toBlob(r, type, q));
  const needRaster = url => { const o = S.o, t = o.trim; return S.edits.has(url) || t.t || t.b || t.l || t.r || o.autoTrim || o.filter !== 'none' || o.tall !== 'none' || o.quality !== 'orig'; };

  function autoTrimBox(cv) {
    const w = cv.width, h = cv.height, x = cv.getContext('2d', { willReadFrequently: true });
    const px = (a, b) => x.getImageData(a, b, 1, 1).data;
    const cs = [px(0, 0), px(w - 1, 0), px(0, h - 1), px(w - 1, h - 1)];
    const bg = [0, 1, 2].map(k => Math.round(cs.reduce((s, c) => s + c[k], 0) / 4));
    if (cs.some(c => [0, 1, 2].some(k => Math.abs(c[k] - bg[k]) > 40))) return { x: 0, y: 0, w, h };
    const tol = 24;
    const bgLine = d => { let bad = 0, n = 0; for (let i = 0; i < d.length; i += 8) { n++; if (Math.abs(d[i] - bg[0]) > tol || Math.abs(d[i + 1] - bg[1]) > tol || Math.abs(d[i + 2] - bg[2]) > tol) bad++; } return bad / n <= 0.004; };
    let t = 0, b = h - 1, l = 0, r = w - 1;
    while (t < h * 0.4 && bgLine(x.getImageData(0, t, w, 1).data)) t++;
    while (b > h * 0.6 && bgLine(x.getImageData(0, b, w, 1).data)) b--;
    while (l < w * 0.4 && bgLine(x.getImageData(l, 0, 1, h).data)) l++;
    while (r > w * 0.6 && bgLine(x.getImageData(r, 0, 1, h).data)) r--;
    const pad = 2; l = Math.max(0, l - pad); t = Math.max(0, t - pad); r = Math.min(w - 1, r + pad); b = Math.min(h - 1, b + pad);
    return { x: l, y: t, w: r - l + 1, h: b - t + 1 };
  }
  function tallSlices(cv) {
    const o = S.o; if (o.tall === 'none') return [cv];
    const sliceH = o.tall === 'a4' ? Math.round(cv.width * 1.4142) : Math.max(200, o.tallPx);
    if (cv.height <= sliceH * 1.15) return [cv];
    const n = Math.ceil(cv.height / sliceH), per = Math.ceil(cv.height / n), out = [];
    for (let i = 0; i < n; i++) {
      const y = i * per, hh = Math.min(per, cv.height - y); if (hh <= 0) break;
      const c = document.createElement('canvas'); c.width = cv.width; c.height = hh;
      c.getContext('2d').drawImage(cv, 0, y, cv.width, hh, 0, 0, cv.width, hh); out.push(c);
    }
    return out;
  }
  // gambar -> kanvas hasil akhir (rotasi, potong, skala, buang tepi, filter)
  async function toCanvas(u8, url, qopt) {
    const d = await decode(u8), q = qopt || QUAL[S.o.quality];
    const edit = S.edits.get(url), rot = edit ? edit.rot : 0;
    const rs = rot ? rotated(d.src, d.w, d.h, rot) : d.src;
    const rw = rot % 180 ? d.h : d.w, rh = rot % 180 ? d.w : d.h;
    let cx = 0, cy = 0, cw = rw, ch = rh;
    if (edit) { cx = Math.round(edit.fx * rw); cy = Math.round(edit.fy * rh); cw = Math.round(edit.fw * rw); ch = Math.round(edit.fh * rh); }
    else { const t = S.o.trim; if (t.t || t.b || t.l || t.r) { cx = Math.min(t.l, rw - 1); cy = Math.min(t.t, rh - 1); cw = rw - cx - t.r; ch = rh - cy - t.b; } }
    cx = clamp(cx, 0, rw - 1); cy = clamp(cy, 0, rh - 1); cw = clamp(cw, 1, rw - cx); ch = clamp(ch, 1, rh - cy);
    const k = q.max && Math.max(cw, ch) > q.max ? q.max / Math.max(cw, ch) : 1;
    const ow = Math.max(1, Math.round(cw * k)), oh = Math.max(1, Math.round(ch * k));
    let cv = document.createElement('canvas'); cv.width = ow; cv.height = oh;
    let x = cv.getContext('2d', { willReadFrequently: S.o.autoTrim }); x.fillStyle = '#fff'; x.fillRect(0, 0, ow, oh); x.drawImage(rs, cx, cy, cw, ch, 0, 0, ow, oh);
    if (d.src.close) d.src.close();
    let box = null;
    if (S.o.autoTrim && !edit) { const b = autoTrimBox(cv); if (b.w < ow || b.h < oh) box = b; }
    if (box || S.o.filter !== 'none') {
      const bw = box ? box.w : ow, bh = box ? box.h : oh, c2 = document.createElement('canvas'); c2.width = bw; c2.height = bh;
      const x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, bw, bh); x2.filter = FILTERS[S.o.filter] || 'none';
      x2.drawImage(cv, box ? box.x : 0, box ? box.y : 0, bw, bh, 0, 0, bw, bh); cv = c2;
    }
    return { cv, type: d.type, q };
  }
  async function flatePage(cv) {
    const w = cv.width, h = cv.height, id = cv.getContext('2d').getImageData(0, 0, w, h).data, rgb = new Uint8Array(w * h * 3);
    for (let i = 0, j = 0; i < id.length; i += 4) { rgb[j++] = id[i]; rgb[j++] = id[i + 1]; rgb[j++] = id[i + 2]; }
    const comp = new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
    return { kind: 'flate', data: comp, w, h, cs: 'DeviceRGB' };
  }
  // mode: 'pdf' -> halaman PDF, 'files' -> berkas gambar, 'canvas' -> kanvas mentah (untuk gambar panjang)
  function isAnimated(u8, sn) {
    if (sn.type === 'gif') return true;
    const head = new TextDecoder('latin1').decode(u8.subarray(0, 4096));
    if (sn.type === 'png') return head.includes('acTL');
    if (sn.type === 'webp') return head.slice(0, 80).includes('ANIM');
    return false;
  }
  const urlExt = u => { const m = String(u).match(/\.(jpe?g|png|gif|webp|avif|bmp|svg)(?:[?#]|$)/i); return m ? m[1].toLowerCase().replace('jpeg', 'jpg') : null; };
  async function processEntry(u8, url, mode, qopt) {
    const sn = sniff(u8);
    if (sn.ext === 'img') sn.ext = urlExt(url) || 'jpg';
    if (mode !== 'canvas' && isAnimated(u8, sn)) {
      if (mode === 'files' && !S.edits.has(url)) return [{ kind: 'file', data: u8, ext: sn.ext }]; // GIF/WebP/APNG animasi tetap utuh
      S.animNote++;
    }
    if (mode !== 'canvas' && !needRaster(url) && !qopt) {
      if (mode === 'files') return [{ kind: 'file', data: u8, ext: sn.ext }];
      if (sn.type === 'jpeg') { const i = jpegInfo(u8); if (i && i.orient === 1 && (i.comps === 1 || i.comps === 3)) return [{ kind: 'dct', data: u8, w: i.w, h: i.h, cs: i.comps === 1 ? 'DeviceGray' : 'DeviceRGB' }]; }
    }
    const { cv, type, q } = await toCanvas(u8, url, qopt);
    if (mode === 'canvas') return [{ kind: 'canvas', cv }];
    const lossless = S.o.pngMode === 'lossless' && type !== 'jpeg';
    const out = [];
    for (const s of tallSlices(cv)) {
      if (mode === 'pdf') {
        if (lossless && s.width * s.height <= 40e6) out.push(await flatePage(s));
        else { const b = await toBlob(s, 'image/jpeg', q.q); if (!b) throw new Error('gagal mengonversi'); out.push({ kind: 'dct', data: new Uint8Array(await b.arrayBuffer()), w: s.width, h: s.height, cs: 'DeviceRGB' }); }
      } else {
        const b = lossless ? await toBlob(s, 'image/png') : await toBlob(s, 'image/jpeg', q.q);
        if (!b) throw new Error('gagal mengonversi');
        out.push({ kind: 'file', data: new Uint8Array(await b.arrayBuffer()), ext: lossless ? 'png' : 'jpg' });
      }
    }
    return out;
  }

  // ================================================================== penulis PDF & ZIP
  const f2 = n => (Math.round(n * 100) / 100).toString();
  function layoutPage(p, o) {
    const m = o.margin;
    if (o.page === 'a4') {
      const land = p.w > p.h, pw = land ? 842 : 595, ph = land ? 595 : 842;
      const s = Math.min((pw - 2 * m) / p.w, (ph - 2 * m) / p.h), dw = p.w * s, dh = p.h * s;
      return { pw, ph, dw, dh, x: (pw - dw) / 2, y: (ph - dh) / 2 };
    }
    let s = 0.75; const big = Math.max(p.w, p.h) * s + 2 * m;
    if (big > 14000) s *= 14000 / big;
    const dw = p.w * s, dh = p.h * s;
    return { pw: dw + 2 * m, ph: dh + 2 * m, dw, dh, x: m, y: m };
  }
  function buildPdf(pages, o, title, marks) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0, next = 3;
    const push = b => { if (typeof b === 'string') b = enc.encode(b); parts.push(b); len += b.length; };
    const obj = (id, fn) => { offs[id] = len; push(`${id} 0 obj\n`); fn(); push('\nendobj\n'); };
    const newId = () => next++;
    const hex = s => 'FEFF' + [...s].map(ch => ch.charCodeAt(0).toString(16).padStart(4, '0')).join('');
    push('%PDF-1.4\n');
    const pageIds = [];
    pages.forEach(p => {
      const pg = newId(), ct = newId(), im = newId(); pageIds.push(pg);
      const L = layoutPage(p, o), content = `q ${f2(L.dw)} 0 0 ${f2(L.dh)} ${f2(L.x)} ${f2(L.y)} cm /Im0 Do Q`;
      obj(pg, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f2(L.pw)} ${f2(L.ph)}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
      obj(ct, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
      obj(im, () => {
        push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /${p.cs} /BitsPerComponent 8 /Filter /${p.kind === 'flate' ? 'FlateDecode' : 'DCTDecode'} /Length ${p.data.length} >>\nstream\n`);
        push(p.data); push('\nendstream');
      });
    });
    let outlines = null;
    if (marks && marks.length >= 2) {
      outlines = newId();
      const ids = marks.map(() => newId());
      obj(outlines, () => push(`<< /Type /Outlines /First ${ids[0]} 0 R /Last ${ids[ids.length - 1]} 0 R /Count ${ids.length} >>`));
      marks.forEach((m, i) => obj(ids[i], () => push(`<< /Title <${hex(m.title || 'Bagian ' + (i + 1))}> /Parent ${outlines} 0 R${i ? ` /Prev ${ids[i - 1]} 0 R` : ''}${i < ids.length - 1 ? ` /Next ${ids[i + 1]} 0 R` : ''} /Dest [${pageIds[m.page]} 0 R /Fit] >>`)));
    }
    obj(2, () => push(`<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map(i => `${i} 0 R`).join(' ')}] >>`));
    obj(1, () => push(`<< /Type /Catalog /Pages 2 0 R${outlines ? ` /Outlines ${outlines} 0 R /PageMode /UseOutlines` : ''} >>`));
    const info = newId();
    obj(info, () => push(`<< /Title <${hex(title)}> /Producer <${hex('MiDocs Extension')}> >>`));
    const total = next, xref = len;
    push(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let id = 1; id < total; id++) push(String(offs[id]).padStart(10, '0') + ' 00000 n \n');
    push(`trailer\n<< /Size ${total} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function buildZip(files) {
    const enc = new TextEncoder(), parts = [], cd = [];
    const d = new Date(), dd = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    let off = 0;
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, tt, true); lh.setUint16(12, dd, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, f.data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, tt, true); ch.setUint16(14, dd, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      cd.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + sz;
    }
    const cdLen = cd.reduce((s, b) => s + b.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdLen, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cd, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }

  // ================================================================== simpan (folder Downloads/<folder>/...)
  const pathPart = s => sanitize(s).replace(/^[\s.]+|[\s.]+$/g, '') || '_';
  const siteName = () => location.hostname.replace(/^www\./, '');
  // "Judul - NamaSitus" -> "Judul"
  function cleanTitle(t) {
    t = String(t || '').trim(); if (!t || !S.o.cleanTitle) return t;
    t = t.replace(/[\s\-–|:•·]*[(\[]?\b(?:page|halaman|hal\.?|p\.?)\s*\d+(?:\s*(?:of|\/|dari)\s*\d+)?[)\]]?/ig, '').trim() || t;
    const parts = t.split(/\s+[\-–—•·»:]\s+|\s*[|]\s*/).filter((p, i) => !isSite(p) && !(i && /read online|free|porn|hentai manga|comic porn/i.test(p)));
    return parts.join(' - ').trim() || t;
  }
  const norm = v => String(v || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const isSite = v => {
    const k = norm(v), h = norm(siteName().split('.').slice(0, -1).join('')), og = norm((document.querySelector('meta[property="og:site_name"]') || {}).content);
    return !k || k === og || (!!h && (k === h || (k.length > 3 && h.includes(k)) || (k.includes(h) && k.length < h.length + 6)));
  };
  const heading = () => {
    const t = document.title.toLowerCase(), text = e => e.textContent.replace(/\s+/g, ' ').trim();
    const gn = document.querySelector('#gn'); if (gn && text(gn)) return text(gn);
    const h = [...document.querySelectorAll('h1')].map(text).find(v => v.length > 1 && !isSite(v)) || [...document.querySelectorAll('h2')].map(text).find(v => v.length > 3 && !isSite(v) && t.includes(v.toLowerCase()));
    return h ? cleanTitle(h) : '';
  };
  const subName = () => sanitize(S.o.subName) || sanitize(heading() || cleanTitle(document.title)) || siteName();
  const baseName = () => sanitize(S.o.name) || subName();
  function dirParts() {
    if (!S.o.useFolder) return [];
    const root = pathPart(S.o.folder || 'MiDocs');
    if (S.o.layout === 'flat' || S.o.format === 'pdf' || S.o.format === 'zip') return [root];
    if (S.o.layout === 'site') return [root, pathPart(siteName()), pathPart(subName())];
    return [root, pathPart(subName())];
  }
  const imgName = (i, pad, j, parts, ext) => {
    const num = String(i + Math.max(0, Math.round(S.o.startNum) || 0)).padStart(pad, '0') + (parts > 1 ? '_' + (j + 1) : '');
    return S.o.namePattern.replace('[judul]', baseName()).replace('[nomor]', num) + '.' + ext;
  };
  function targetPath(name) { const d = dirParts(); return (d.length ? d.join('/') + '/' : '') + name; }
  const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', bmp: 'image/bmp', svg: 'image/svg+xml', pdf: 'application/pdf', zip: 'application/zip', txt: 'text/plain' };
  function bytesToB64(u) { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
  // Folder pilihan pengguna (mis. D:\Gambar) lewat jendela penyimpan MiDocs
  async function ensureSaverReady() {
    const t0 = Date.now(); let asked = false;
    while (Date.now() - t0 < 180000) {
      const st = await bg({ type: 'saverStatus', open: !asked }); asked = true;
      if (st && st.ok && st.perm === 'granted') { S.saver = st; return st; }
      say(st && st.perm === 'none' ? 'Pilih folder dulu di jendela kecil MiDocs yang terbuka (tombol "Pilih folder").' : 'Klik "Izinkan akses" di jendela kecil MiDocs yang terbuka.', 'warn');
      if (S.cancel) throw new Error('dibatalkan');
      await sleep(1200);
    }
    throw new Error('jendela penyimpan folder tidak merespons');
  }
  async function saveCustom(blob, rel) {
    await ensureSaverReady();
    const buf = new Uint8Array(await blob.arrayBuffer()), CH = 8 * 1048576;
    let off = 0, first = true;
    do {
      const last = off + CH >= buf.length;
      const r = await bg({ type: 'saverWrite', path: rel, b64: bytesToB64(buf.subarray(off, off + CH)), first, last });
      if (!r || !r.ok) throw new Error((r && r.error) || 'gagal menulis ke folder pilihan');
      first = false; off += CH;
    } while (off < buf.length);
    return 'custom';
  }
  // Simpan lewat chrome.downloads (folder dibuat otomatis) atau ke folder pilihan. Kalau gagal, alasannya dicatat.
  async function saveFile(blob, name) {
    const clean = pathPart(name), ext = (clean.split('.').pop() || '').toLowerCase();
    if (!blob.type || blob.type === 'application/octet-stream') blob = new Blob([blob], { type: MIME[ext] || 'application/octet-stream' });
    if (S.o.useFolder && S.o.loc === 'custom') return await saveCustom(blob, targetPath(clean));
    if (S.o.useFolder) {
      const url = URL.createObjectURL(blob);
      let err = '';
      try {
        const r = await bg({ type: 'download', url, filename: targetPath(clean) });
        if (r && r.ok) { S.lastDlId = r.id;
          const got = String(r.actual || '').split(/[\\/]/).pop(), want = clean.replace(/\.[^.]+$/, '').slice(0, 20);
          if (got && !got.startsWith(want)) S.renamed = got; setTimeout(() => URL.revokeObjectURL(url), 30000); return 'folder'; }
        err = (r && r.error) || 'tidak diketahui';
      } catch (e) { if (/di-reload/.test(e.message)) throw e; err = e.message; }
      S.folderWarn = err;
      URL.revokeObjectURL(url);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = clean; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
    return 'browser';
  }
  function updatePath() {
    const f = S.o.format, base = baseName(), n = S.selected.length || 0;
    const sample = { pdf: base + '.pdf', zip: base + '.zip', folder: imgName(0, 3, 0, 1, 'jpg') + '  …  ' + imgName(Math.max(n - 1, 1), 3, 0, 1, 'jpg'), long: base + '_1.jpg' }[f];
    const dir = dirParts();
    const rootName = S.o.loc === 'custom' ? ((S.saver && S.saver.name) || '(folder pilihan)') : 'Downloads';
    $('pathPrev').textContent = S.o.useFolder ? `${rootName} / ${dir.join(' / ')} / ${sample}` : `${rootName} / ${sample}`;
  }

  // ================================================================== ekspor
  $('cancel').onclick = () => { S.cancel = true; say('Membatalkan...'); };
  async function runExport(fill, urls) {
    const n = urls.length, fmt = S.o.format, base = baseName(), pad = Math.max(3, String(n).length);
    const mode = fmt === 'pdf' ? 'pdf' : fmt === 'long' ? 'canvas' : 'files';
    const jobs = new Array(n).fill(null), failed = [], saved = [];
    const start = i => { if (i < n && !jobs[i]) jobs[i] = jobBytes(urls[i]).then(b => ({ b }), e => ({ e })); };
    const fetchAt = async i => { for (let k = 0; k < 4; k++) start(i + k); const r = await jobs[i]; jobs[i] = null; if (r.e) throw r.e; mark(urls[i], 'selesai'); return r.b; };
    const no = i => { const d = G.dl.find(x => x.url === urls[i]); return d ? d.n - 1 : i; };
    const prog = (i, t) => { mark(urls[i], 'proses'); fill.style.width = (i / n * 95) + '%'; say(`${t} ${i + 1} dari ${n}...`); };
    const fail = (i, e) => (mark(urls[i], 'gagal', e.message), 1) && failed.push(`#${no(i) + 1}: ${e.message}`);
    const note = () => failed.length ? ` ${failed.length} gagal: ${failed.slice(0, 5).join(' | ')}` : '';
    S.folderWarn = ''; S.animNote = 0;
    const done = (what) => {
      fill.style.width = '100%';
      const warn = S.o.useFolder && S.folderWarn ? ` Peringatan: folder tidak bisa dibuat (${S.folderWarn}), jadi file disimpan biasa di Downloads.` : '';
      const anim = S.animNote ? ` Info: ${S.animNote} gambar animasi (GIF) hanya diambil frame pertamanya karena hasilnya bukan format GIF. Pilih "Foto satu-satu", atau ZIP untuk GIF utuh.` : '';
      say(`Selesai: ${what}.` + warn + anim + note(), warn || failed.length ? 'warn' : 'ok');
      if (S.o.autoClose && !warn && !failed.length) setTimeout(() => destroy(), 2000);
    };
    const where = () => S.o.useFolder ? `${S.o.loc === 'custom' ? ((S.saver && S.saver.name) || 'folder pilihan') : 'Downloads'}/${dirParts().join('/')}/` : 'folder Downloads';

    if (fmt === 'folder') {
      let files = 0;
      for (let i = 0; i < n && !S.cancel; i++) {
        prog(i, 'Menyimpan gambar');
        try {
          const es = await processEntry(await fetchAt(i), urls[i], 'files');
          for (let j = 0; j < es.length; j++) { await saveFile(new Blob([es[j].data]), imgName(no(i), pad, j, es.length, es[j].ext)); files++; }
        } catch (e) { fail(i, e); }
      }
      if (S.cancel) { say('Dibatalkan.', 'err'); return; }
      done(`${files} foto disimpan di ${where()}`);
      return;
    }

    if (fmt === 'zip') {
      let entries = [], bytes = 0, vol = 0, split = false, count = 0;
      const flush = async last => {
        if (!entries.length) return;
        vol++; if (!last) split = true;
        const nm = split || vol > 1 ? `${base}_part${vol}` : base;
        await saveFile(buildZip(entries), `${nm}.${fmt}`); saved.push(nm); entries = []; bytes = 0;
      };
      for (let i = 0; i < n && !S.cancel; i++) {
        prog(i, 'Mengemas gambar');
        try {
          const es = await processEntry(await fetchAt(i), urls[i], 'files');
          es.forEach((e, j) => { entries.push({ name: `${String(no(i) + 1).padStart(pad, '0')}${es.length > 1 ? '_' + (j + 1) : ''}.${e.ext}`, data: e.data }); bytes += e.data.length; count++; });
          if (bytes > 900e6) await flush(false);
        } catch (e) { fail(i, e); }
      }
      if (S.cancel) { say('Dibatalkan.', 'err'); return; }
      await flush(true);
      done(`${count} gambar dikemas ke ${saved.join(', ')}.${fmt} di ${where()}`);
      return;
    }

    if (fmt === 'long') {
      const known = urls.map(u => (S.dims.get(u) || {}).w).filter(Boolean);
      const freq = new Map(); known.forEach(w => freq.set(w, (freq.get(w) || 0) + 1));
      let W = known.length ? [...freq.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0] : 0;
      const MAXH = 16000; let chunk = [], chunkH = 0, idx = 0;
      const lossless = S.o.pngMode === 'lossless';
      const flushChunk = async () => {
        if (!chunk.length) return;
        const c = document.createElement('canvas'); c.width = W; c.height = chunkH;
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, chunkH);
        let y = 0; for (const p of chunk) { x.drawImage(p.cv, 0, p.sy, p.cv.width, p.sh, 0, y, W, p.dh); y += p.dh; }
        const b = await toBlob(c, lossless ? 'image/png' : 'image/jpeg', 0.92);
        idx++; await saveFile(b, `${base}_${idx}.${lossless ? 'png' : 'jpg'}`); saved.push(idx);
        chunk = []; chunkH = 0; c.width = c.height = 0;
      };
      for (let i = 0; i < n && !S.cancel; i++) {
        prog(i, 'Menggabung gambar');
        try {
          const [e] = await processEntry(await fetchAt(i), urls[i], 'canvas'); let cv = e.cv;
          if (!W) W = Math.min(cv.width, 2400);
          const k = W / cv.width; let remain = cv.height, sy = 0;
          while (remain > 0) {
            const room = MAXH - chunkH, srcH = Math.min(remain, Math.max(1, Math.floor(room / k)));
            const dh = Math.max(1, Math.round(srcH * k));
            if (dh > room && chunk.length) { await flushChunk(); continue; }
            chunk.push({ cv, sy, sh: srcH, dh }); chunkH += dh; sy += srcH; remain -= srcH;
            if (chunkH >= MAXH - 1) await flushChunk();
          }
          if (chunk.length && chunk[chunk.length - 1].cv !== cv) { /* tidak mungkin */ }
        } catch (e) { fail(i, e); }
      }
      if (S.cancel) { say('Dibatalkan.', 'err'); return; }
      await flushChunk();
      done(`${saved.length} gambar panjang disimpan di ${where()}`);
      return;
    }

    // ---- PDF (dengan pembagian volume, batas ukuran, bookmark)
    const maxPages = S.o.maxPages > 0 ? S.o.maxPages : 0, limit = S.o.limitMB > 0 ? S.o.limitMB * 1048576 : 0;
    let splitNames = maxPages > 0 && n > maxPages, vol = 0, pages = [], marks = [], srcs = [], bytes = 0, lastTitle = null;
    const buildVol = async () => {
      let useP = pages, note2 = '';
      let blob = buildPdf(useP, S.o, base, marks);
      if (limit && blob.size > limit) {
        let best = blob;
        for (const qopt of SHRINK) {
          if (S.cancel) break;
          say(`Memperkecil PDF (maks ${S.o.limitMB} MB)...`);
          const np = [];
          for (const s of srcs) { try { np.push(...await processEntry(s.u8, s.url, 'pdf', qopt)); } catch (e) { np.push(...pages.filter(() => false)); } }
          if (!np.length) break;
          const b2 = buildPdf(np, S.o, base, marks);
          if (b2.size < best.size) best = b2;
          if (b2.size <= limit) break;
        }
        blob = best; if (blob.size > limit) note2 = ` (masih ${(blob.size / 1048576).toFixed(1)} MB, melebihi batas)`;
      }
      vol++;
      const nm = splitNames ? `${base}_part${vol}` : base;
      await saveFile(blob, `${nm}.pdf`); saved.push(`${nm}.pdf ${(blob.size / 1048576).toFixed(2)} MB${note2}`);
      pages = []; marks = []; srcs = []; bytes = 0; lastTitle = null;
    };
    for (let i = 0; i < n && !S.cancel; i++) {
      prog(i, 'Memproses gambar');
      try {
        const u8 = await fetchAt(i);
        const es = await processEntry(u8, urls[i], 'pdf');
        const title = (S.meta.get(urls[i]) || {}).title || '';
        if (title !== lastTitle) { marks.push({ title, page: pages.length }); lastTitle = title; }
        pages.push(...es); if (limit) srcs.push({ u8, url: urls[i] });
        bytes += es.reduce((s, p) => s + p.data.length, 0);
        if ((maxPages && pages.length >= maxPages && i < n - 1) || bytes > 600e6) { if (bytes > 600e6) splitNames = true; await buildVol(); }
      } catch (e) { fail(i, e); }
    }
    if (S.cancel) { say('Dibatalkan.', 'err'); return; }
    if (!pages.length && !saved.length) { say('Semua gambar gagal diambil.' + note(), 'err'); return; }
    if (pages.length) await buildVol();
    done(`${saved.join(' · ')} di ${where()}`);
  }

  // ================================================================== galeri banyak halaman (ambil semua halaman di latar belakang)
  const PAGE_KEYS = ['page', 'p', 'paged', 'pg', 'pn', 'pageno', 'pagenum', 'offset', 'start'];
  const NEXT_TEXT = /^[^\p{L}\p{N}]*(?:next(?: page| chapter)?|selanjutnya|berikutnya|chapter selanjutnya|後頁|後一頁|下一頁|下一页|后页|lanjut(?:kan)?|older(?: posts)?)[^\p{L}\p{N}]*$|^\s*[›»>→]+\s*$/iu;
  const intOf = v => (v != null && /^\d{1,5}$/.test(v) ? +v : null);
  const sameOrigin = (u, b) => { try { return new URL(u, b).origin === location.origin; } catch (e) { return false; } };

  // Cari pola nomor halaman dari tautan paginasi: ?page=N, ?p=N, /page/N
  const PM = new Map(); // nomor halaman -> alamat
  function pager(doc, base) {
    const num = e => /^\d{1,4}$/.test(e.textContent.trim()) ? +e.textContent.trim() : 0;
    const found = new Map();
    for (const a of doc.querySelectorAll('a[href]')) {
      if (!num(a) || a.querySelector('img')) continue;
      let box = a.parentElement;
      for (let k = 0; box && k < 3; k++, box = box.parentElement) {
        const paged = /pag|ptt/i.test(box.className + ' ' + box.id);
        if (paged || [...box.querySelectorAll('a[href]')].filter(num).length > 1) {
          try { const u = new URL(a.getAttribute('href'), base); u.hash = ''; if (u.origin === location.origin) found.set(num(a), { url: u.href, box }); } catch (e) {}
          break;
        }
      }
    }
    if (!found.size) return found;
    const out = new Map([...found].map(([n, v]) => [n, v.url]));
    // nomor halaman yang sedang dibuka biasanya bukan tautan
    for (const { box } of found.values()) for (const e of box.querySelectorAll('span,b,strong,em,i')) if (num(e) && !e.closest('a') && !out.has(num(e))) out.set(num(e), base.split('#')[0]);
    return out;
  }
  function detectPages(doc, baseUrl) {
    const pg = pager(doc, baseUrl);
    if (pg.size) {
      pg.forEach((u, n) => PM.set(n, u));
      const here = [...pg].find(([, u]) => u === baseUrl.split('#')[0]), ns = [...pg.keys()];
      return { type: 'num', cur: here ? here[0] : 1, min: Math.min(...ns), max: Math.max(...ns), urlFor: n => PM.get(n) };
    }
    let cur; try { cur = new URL(baseUrl); } catch (e) { return null; }
    const byKey = new Map(), pathNums = new Set();
    const pm = cur.pathname.match(/^(.*\/(?:page|p)\/)(\d{1,5})(\/?)$/i);
    const pathBase = pm ? pm[1] : cur.pathname.replace(/\/$/, '') + '/page/';
    const pathRe = new RegExp('^' + pathBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\d{1,5})/?$', 'i');
    for (const a of doc.querySelectorAll('a[href]')) {
      let u; try { u = new URL(a.getAttribute('href'), baseUrl); } catch (e) { continue; }
      if (u.origin !== cur.origin) continue;
      if (u.pathname === cur.pathname) {
        for (const k of PAGE_KEYS) { const n = intOf(u.searchParams.get(k)); if (n !== null) { if (!byKey.has(k)) byKey.set(k, new Set()); byKey.get(k).add(n); } }
      }
      const m = u.pathname.match(pathRe); if (m) pathNums.add(+m[1]);
    }
    let best = null;
    for (const [k, set] of byKey) if (!best || set.size > best.set.size) best = { k, set };
    const sizeP = best ? best.set.size : 0;
    if (pathNums.size > sizeP) {
      const own = pm ? +pm[2] : null, min = Math.min(...pathNums), max = Math.max(...pathNums, own ?? 0);
      const c = own !== null ? own : Math.max(0, min - 1);
      return { type: 'num', cur: c, min: Math.min(c, min), max, urlFor: n => { const u = new URL(cur.href); u.pathname = pathBase + n + (pm ? pm[3] : ''); u.hash = ''; return u.href; } };
    }
    if (best && best.set.size) {
      const own = intOf(cur.searchParams.get(best.k)), min = Math.min(...best.set);
      const c = own !== null ? own : Math.max(0, min - 1), max = Math.max(...best.set, c);
      return { type: 'num', cur: c, min: Math.min(c, min), max, urlFor: n => { const u = new URL(cur.href); u.searchParams.set(best.k, n); u.hash = ''; return u.href; } };
    }
    return null;
  }
  function findNext(doc, baseUrl) {
    const el = doc.querySelector('link[rel~="next"], a[rel~="next"]');
    const tryHref = h => { if (!h || h.startsWith('#') || /^javascript:/i.test(h)) return null; try { const u = new URL(h, baseUrl); u.hash = ''; return u.href !== baseUrl && u.origin === location.origin ? u.href : null; } catch (e) { return null; } };
    if (el) { const u = tryHref(el.getAttribute('href')); if (u) return u; }
    for (const a of doc.querySelectorAll('a[href]')) {
      const txt = (a.textContent || '').trim(), meta = (a.getAttribute('aria-label') || '') + ' ' + (a.getAttribute('title') || '') + ' ' + (a.className || '');
      if (NEXT_TEXT.test(txt) || /(^|[\s_-])(next|selanjutnya|berikutnya)([\s_-]|$)/i.test(meta)) { const u = tryHref(a.getAttribute('href')); if (u) return u; }
    }
    return null;
  }
  async function fetchHtml(url) {
    try { const r = await fetch(url, { credentials: 'include' }); if (r.ok) return { text: await r.text(), url: r.url || url }; } catch (e) {}
    const res = await bg({ type: 'fetchText', url, referrer: location.href });
    if (res && res.ok) return { text: res.text, url: res.url || url };
    throw new Error((res && res.error) || 'halaman gagal dimuat');
  }
  function parsePage(text, url) {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const b = doc.createElement('base'); b.href = url; doc.head.insertBefore(b, doc.head.firstChild);
    return doc;
  }
  function collectRemote(doc, url, pageNo) {
    let i = 0, n = 0;
    const add = (u, d, base) => {
      if (d.kind === 'canvas') return;
      const nu = normUrl(u, base); if (!nu || !/^https?:/i.test(nu) || S.remote.has(nu)) return;
      S.remote.set(nu, { url: nu, thumb: d.thumb ? normUrl(d.thumb, base) : null, kind: d.kind, link: d.link || '', ord: pageNo * 1e6 + (i++) });
      n++;
    };
    collectDoc(doc, add, { hiRes: S.o.hiRes, remote: true });
    if (S.o.deep) { try { deepScanHtml(doc, add); } catch (e) {} }
    return n;
  }
  const waitProbes = async ms => { const t0 = Date.now(); await sleep(300); while ((S.probing || probeQueue.length) && Date.now() - t0 < ms) await sleep(300); };
  const speedCfg = () => ({ slow: [1, 700], normal: [2, 300], fast: [4, 100] }[S.o.crawlSpeed] || [2, 300]);

  function updateCrawlInfo() {
    const plan = detectPages(document, location.href), nx = findNext(document, location.href);
    $('crawlInfo').textContent = plan ? `Terdeteksi ${plan.max - plan.min + 1} halaman (nomor ${plan.min}–${plan.max}). Semua bisa diambil sekaligus tanpa membukanya satu per satu.`
      : nx ? 'Terdeteksi tombol "berikutnya". Halaman akan diikuti satu per satu di latar belakang.'
      : 'Pola halaman belum terdeteksi. Kalau galerinya punya banyak halaman, isi alamat manual di "Atur manual".';
  }

  async function crawlGallery() {
    if (S.crawl) return;
    readOpts(); saveOpts();
    S.crawl = { cancel: false };
    $('crawlGo').style.display = 'none'; $('crawlStop').style.display = ''; 
    const [conc, delay] = speedCfg(), cap = Math.max(1, Math.min(2000, S.o.crawlMax || 300));
    const tpl = $('crawlTpl').value.trim();
    let fetched = 0, failed = 0, pagesTotal = 1, mode = '', cancelled = false;
    const bar = $('bar'), fill = bar.firstElementChild; bar.style.display = 'block';
    const progress = () => { fill.style.width = Math.min(95, fetched / Math.max(pagesTotal, 1) * 95) + '%'; say(`Memuat halaman ${fetched} dari ±${pagesTotal}… ${S.remote.size} gambar terkumpul`); };
    const pageTask = async (url, no) => {
      const r = await fetchHtml(url);
      collectRemote(parsePage(r.text, r.url), r.url, no);
    };
    try {
      let plan = null, queue = [];
      if (tpl && tpl.includes('{n}')) {
        mode = 'num'; S.curPageNum = -1;
        const a = Math.max(0, parseInt($('crawlFrom').value, 10) || 0), b = Math.max(a, parseInt($('crawlTo').value, 10) || a);
        for (let n = a; n <= b && queue.length < cap; n++) queue.push({ n, url: tpl.replace('{n}', n) });
        pagesTotal = queue.length;
      } else {
        plan = detectPages(document, location.href);
        if (plan) {
          mode = 'num'; S.curPageNum = plan.cur;
          for (let n = plan.min; n <= plan.max && queue.length < cap; n++) if (n !== plan.cur) queue.push({ n, url: plan.urlFor(n) });
          pagesTotal = queue.length + 1;
        } else mode = 'next';
      }
      if (mode === 'num') {
        let seenMax = plan ? plan.max : 0, miss = 0;
        const worker = async () => {
          while (!S.crawl.cancel && fetched < cap) {
            const t = queue.shift(); if (!t || miss >= 3) break;
            try {
              const r = await fetchHtml(t.url), doc = parsePage(r.text, r.url);
              collectRemote(doc, r.url, t.n); miss = 0;
              if (plan) { const p2 = detectPages(doc, r.url); if (p2 && p2.max > seenMax) { for (let k = seenMax + 1; k <= p2.max && fetched + queue.length < cap; k++) queue.push({ n: k, url: plan.urlFor(k) }); seenMax = p2.max; pagesTotal = Math.max(pagesTotal, seenMax - plan.min + 1); } }
            } catch (e) { failed++; miss++; }
            fetched++; progress(); await sleep(delay);
          }
        };
        await Promise.all(Array.from({ length: conc }, worker));
      } else {
        // tidak ada nomor halaman: ikuti tombol "berikutnya"
        S.curPageNum = 0; const visited = new Set([location.href.split('#')[0]]);
        let url = findNext(document, location.href), no = 1, empty = 0;
        while (url && !visited.has(url) && !S.crawl.cancel && fetched < cap && empty < 2) {
          visited.add(url); pagesTotal = Math.max(pagesTotal, fetched + 2);
          try {
            const r = await fetchHtml(url), doc = parsePage(r.text, r.url), before = S.remote.size;
            collectRemote(doc, r.url, no++); empty = S.remote.size === before ? empty + 1 : 0;
            url = findNext(doc, r.url);
          } catch (e) { failed++; break; }
          fetched++; progress(); await sleep(delay);
        }
      }
      S.crawl.cancelled = S.crawl.cancel;
      rescan(); say('Mengukur ukuran gambar…'); await waitProbes(30000); rescan();
      snap(); S.selected = []; S.list.forEach(i => setSel(i.url, true)); paintSel();
      const pages = tpl ? fetched : fetched + 1; S.pages = pages; cancelled = !!S.crawl.cancelled;
      say(`${cancelled ? 'Dihentikan. ' : ''}Ditemukan ${S.list.length} gambar dari ${pages} halaman, semuanya sudah terpilih.${failed ? ` (${failed} halaman gagal dimuat, klik Ambil semua halaman untuk mengulang)` : ''}`, failed ? 'warn' : 'ok');
      fill.style.width = '100%';
    } catch (e) { say('Gagal mengambil halaman: ' + e.message, 'err'); }
    S.crawl = null; $('crawlGo').style.display = ''; $('crawlStop').style.display = 'none'; setTimeout(() => { bar.style.display = 'none'; }, 1500);
    updateGalStat();
  }
  $('crawlGo').onclick = crawlGallery;
  $('crawlStop').onclick = () => { if (S.crawl) { S.crawl.cancel = true; say('Menghentikan…'); } };

  const G = { touched: false, extra: [], sig: '', pick: new Set(), preview: false, url: location.href, orig: new Map(), thumbOf: new Map(), full: new Map(), note: new Map(), thumb: new Map(), links: [], total: 0, loading: null, dl: [], cache: new Map(), lazy: new Set() };
  // Tautan thumbnail pada satu halaman daftar, sesuai urutan
  function linkGroups(doc, url) {
    const abs = a => { try { const u = new URL(a.getAttribute('href'), url); u.hash = ''; return u.origin === location.origin && !IMG_EXT.test(u.pathname) ? u.href : null; } catch (e) { return null; } };
    const groups = new Map(), gdt = [...doc.querySelectorAll('#gdt a[href]')];
    for (const a of gdt.length ? gdt : doc.querySelectorAll('a[href]')) {
      const im = a.querySelector('img'), bg = a.querySelector('[style*="url("]'), link = abs(a);
      if (!(im || bg) || !link || a.closest('aside,nav,footer,[class*="sidebar"],[class*="relat"],[class*="recommend"]')) continue;
      const k = gdt.length ? 'gdt' : new URL(link).pathname.split('/')[1].replace(/\d+/g, '#') + '|' + ((a.parentElement.parentElement || a.parentElement).className || '');
      (groups.get(k) || groups.set(k, new Set()).get(k)).add(link);
      // bentuk thumbnail dipakai untuk mengenali gambar aslinya
      if (bg) G.thumb.set(link, { r: parseFloat(bg.style.width) / parseFloat(bg.style.height) || 0 });
      else { const v = im.getAttribute('data-original') || im.getAttribute('data-src') || im.getAttribute('src'); try { G.thumb.set(link, { src: new URL(v, url).href }); } catch (e) {} }
    }
    return groups;
  }
  function mainKey(pages) {
    const all = new Map();
    for (const g of pages) for (const [k, set] of g) { const t = all.get(k) || all.set(k, new Set()).get(k); set.forEach(l => t.add(l)); }
    // utamakan: jumlahnya sama dengan yang ditulis situs, lalu alamat halaman gambar (/s/, view)
    const st = statedTotal(), score = ([, set]) => set.size + (st && set.size === st ? 1e7 : 0) + (/\/(s|[\w-]*view[\w-]*)[\/-]/i.test([...set][0]) ? 1e5 : 0);
    return ([...all].sort((a, b) => score(b) - score(a))[0] || [])[0];
  }
  function listLinks(doc, url) {
    const g = linkGroups(doc, url), links = [...(g.get(mainKey([g])) || [])];
    return links.length >= 3 ? links : [];
  }
  const statedTotal = () => { const t = document.body.innerText || document.body.textContent, m = /Showing\s+[\d,]+\s*-\s*[\d,]+\s+of\s+([\d,]+)\s+images/i.exec(t) || /(?:頁數|页数|張數|张数)\s*[:：]\s*([\d,]+)/.exec(t); const p = m || /\bPages?\s*[:：]\s*([\d,]+)/i.exec(t) || /\b([\d,]+)\s+pages\b/i.exec(t); return p ? +p[1].replace(/,/g, '') : 0; };
  // /view/123/1, /view/123/2, ... : bila berurutan, sisanya bisa disusun sendiri
  function expandLinks(links, total) {
    const m = links.map(l => /^(.*\D)(\d+)(\/?(?:\.html?)?)$/.exec(l));
    if (!links.length || total <= links.length || m.some(x => !x || x[1] !== m[0][1] || x[3] !== m[0][3]) || !m.some(x => +x[2] === 1)) return links;
    return Array.from({ length: total }, (_, i) => m[0][1] + (i + 1) + m[0][3]);
  }
  async function revealAll() {
    for (let k = 0; k < 100; k++) {
      const btn = [...document.querySelectorAll('button,a,[role="button"]')].find(e => /^\s*(show all|load all|view all|show more|load more|lihat semua|muat semua|tampilkan semua)\s*$/i.test(e.textContent) && e.offsetParent && /^(#.*|javascript:.*)?$/i.test(e.getAttribute('href') || ''));
      if (!btn) return;
      const count = () => document.querySelectorAll('img').length, before = count();
      btn.click();
      for (let j = 0; j < 20 && count() === before; j++) await sleep(250);
      if (count() === before) return;
    }
  }
  function loadLinks() {
    if (!G.loading) G.loading = (async () => {
      const here = location.href.split('#')[0], [, delay] = speedCfg();
      const pages = new Map(), done = new Map(); // nomor -> alamat, alamat -> tautan gambar
      const addPages = (doc, url) => {
        const p = detectPages(doc, url);
        if (p) for (let n = p.min; n <= p.max && pages.size < 2000; n++) { const u = p.urlFor(n); if (u && !pages.has(n)) pages.set(n, u); }
      };
      addPages(document, here);
      done.set(here, linkGroups(document, here));
      for (let todo; (todo = [...pages].sort((x, y) => x[0] - y[0]).find(([, u]) => !done.has(u)));) {
        let r, err;
        for (let k = 0; k < 3 && !r; k++) { try { r = await fetchHtml(todo[1]); } catch (e) { err = e; await sleep(1000 * (k + 1)); } }
        if (!r) throw err;
        const doc = parsePage(r.text, r.url);
        done.set(todo[1], linkGroups(doc, r.url)); addPages(doc, r.url);
        const nx = findNext(doc, r.url); // jaga-jaga bila pager tidak menampilkan semua nomor
        if (nx && ![...pages.values()].includes(nx) && pages.size < 2000) pages.set(Math.max(0, ...pages.keys()) + 1, nx);
        await sleep(delay);
      }
      const order = [...pages].sort((x, y) => x[0] - y[0]).map(p => p[1]);
      if (!order.includes(here)) { // halaman yang dibuka tanpa nomor di pager
        const n = +((here.match(/(?:[?&](?:page|p)=|page[-_\/])(\d+)/i) || [])[1] || 0);
        order.splice(n, 0, here);
      }
      const key = mainKey([...done.values()]);
      const seen = new Set(order.flatMap(u => [...((done.get(u) || new Map()).get(key) || [])]));
      const st = statedTotal();
      let links = expandLinks([...seen], st);
      if (st > links.length) { await revealAll(); links = [...new Set([...links, ...(linkGroups(document, here).get(key) || [])])]; }
      G.links = links; G.lazy = new Set(links); setTotal(links.length);
      if (st && st !== G.links.length) say(`Situs menulis ${st} gambar, yang terbaca ${G.links.length}. Coba muat ulang halaman.`, 'warn');
    })().catch(e => { G.loading = null; throw e; });
    return G.loading;
  }
  function setTotal(n) {
    if (n !== G.total) { G.total = n; $('gFrom').value = n ? 1 : ''; $('gTo').value = n || ''; }
    paintGal();
  }
  function range() {
    const n = totalAll(), c = v => Math.min(n, Math.max(1, v));
    const a = c(+$('gFrom').value || 1), b = c(+$('gTo').value || n);
    return n ? [Math.min(a, b), Math.max(a, b)] : [0, -1];
  }
  const useOthers = () => !G.thumbs || S.o.focus === 'others', useMain = () => G.thumbs && S.o.focus !== 'others';
  function paintGal() {
    const m = useMain() ? chosen().length : 0, n = m + (useOthers() ? S.selected.length : 0);
    if (useMain()) $('count').textContent = G.total ? `${totalAll()} ${S.o.focus === 'all' ? 'gambar' : 'gambar utama'} · ${m} dipilih` : 'Menghitung gambar…';
    $('galN').textContent = G.total ? `Gambar 1–${totalAll()}` : 'Gambar';
    $('galName').textContent = 'Nama file: ' + baseName();
    $('undo').disabled = !S.undo.length; $('redo').disabled = !S.redo.length;
    if (S.o.mode === 'page') { $('make').disabled = S.busy || !n; $('makeTxt').textContent = n ? `Unduh ${n} gambar` : 'Pilih gambar dulu'; }
  }
  ['gFrom', 'gTo'].forEach(id => $(id).addEventListener('change', () => { G.touched = true; snap(); const [a, b] = range(); G.pick = new Set(Array.from({ length: b - a + 1 }, (_, i) => a + i)); paintPick(); }));
  function imageCands(doc) {
    doc.querySelectorAll('header,nav,aside,footer,[class*="side"],[class*="banner"],[class*="avatar"],[class*="comment"],[class*="relat"],[class*="recommend"],[class^="ad"],[id^="ad"]').forEach(e => { if (e !== doc.body && e !== doc.documentElement) e.remove(); });
    const c = new Set();
    collectDoc(doc, (u, d, base) => { const nu = normUrl(u, base); if (nu && /^https?:/i.test(nu) && !JUNK.test(nu)) c.add(nu); }, { hiRes: true, remote: true });
    return c;
  }
  // gambar yang muncul di lebih dari satu halaman gambar = iklan/hiasan situs
  function findAds() {
    return G.ads || (G.ads = (async () => {
      const seen = new Set(), ads = new Set();
      for (const l of G.links.slice(0, 3)) {
        try { const r = await fetchHtml(l); imageCands(parsePage(r.text, r.url)).forEach(u => (seen.has(u) ? ads : seen).add(u)); } catch (e) {}
      }
      return ads;
    })());
  }
  async function resolveFull(link) {
    const r = await fetchHtml(link), doc = parsePage(r.text, r.url), main = doc.querySelector('#img, #gimg, #picarea, img#image, img#main-image');
    const ms = main && (main.getAttribute('data-src') || main.getAttribute('src'));
    let best = ms ? new URL(ms, r.url).href : null;
    if (!best) {
      const c = imageCands(doc), ads = await findAds();
      const t = G.thumb.get(link) || {};
      if (!t.r && t.src) { const d = await probeDims(t.src).catch(() => null); if (d) t.r = d.w / d.h; }
      let score = 0;
      for (const u of [...c].slice(0, 20)) {
        if (u === t.src) continue;
        if (ads.has(u)) continue; // muncul di banyak halaman = iklan/hiasan situs
        const d = await probeDims(u).catch(() => null); if (!d || d.w * d.h < 90000) continue;
        const sc = d.w * d.h * (t.r && Math.abs(d.w / d.h / t.r - 1) < 0.08 ? 1000 : 1);
        if (sc > score) { best = u; score = sc; }
      }
    }
    const full = doc.querySelector('a[href*="fullimg"]');
    if (full) G.orig.set(link, new URL(full.getAttribute('href'), r.url).href);
    if (!best || /\/509s?\.gif/i.test(best)) throw new Error(best ? 'batas unduhan situs tercapai' : 'gambar penuh tidak ditemukan');
    return best;
  }
  const isImg = b => b && b.length > 12 && ((b[0] === 0xFF && b[1] === 0xD8) || (b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0x47 && b[1] === 0x49) || (b[0] === 0x52 && b[8] === 0x57) || (b[0] === 0x42 && b[1] === 0x4D) || (b[4] === 0x66 && b[5] === 0x74));
  async function bestBytes(url) {
    const link = G.lazy.has(url) ? url : G.thumbOf.get(url);
    if (!link) return getBytes(url);
    const shown = await resolveFull(link), orig = G.orig.get(link);
    if (orig) {
      try { const b = await getBytes(orig); if (isImg(b)) { G.note.delete(url); return b; } } catch (e) {}
      G.note.set(url, 'versi tampilan: file asli ditolak situs (perlu login/kuota)');
    }
    return getBytes(shown);
  }
  function resetIfMoved() {
    if (G.url === location.href) return false;
    G.url = location.href; G.links = []; G.lazy = new Set(); G.loading = null; G.ads = null; G.total = 0; G.dl = [];
    [G.orig, G.thumbOf, G.full, G.note, G.thumb, G.cache, PM].forEach(m => m.clear());
    G.touched = false; G.sig = ''; G.pick = new Set();
    S.remote.clear(); S.selected = []; S.touched = false;
    return true;
  }
  const wait = []; let running = 0, seenObs = null;
  function pump() {
    while (running < 3 && wait.length) {
      const c = wait.shift(), link = G.links[c.dataset.n - 1]; running++;
      (async () => { const u = G.full.get(link) || await resolveFull(link); G.full.set(link, u); c.querySelector('img').src = u; })()
        .catch(() => { c.title = 'Gagal dimuat'; }).finally(() => { running--; pump(); });
    }
  }
  function paintPick() { $('gGrid').querySelectorAll('.gc').forEach(c => c.classList.toggle('on', G.pick.has(+c.dataset.n))); paintGal(); }
  const totalAll = () => (G.links.length || G.total) + (S.o.focus === 'all' ? G.extra.length : 0);
  function defaultPick() {
    if (G.touched) return;
    G.pick = new Set(Array.from({ length: totalAll() }, (_, i) => i + 1));
    $('gFrom').value = totalAll() ? 1 : ''; $('gTo').value = totalAll() || '';
    $('gGrid').querySelectorAll('.gc').forEach(c => c.classList.toggle('on', G.pick.has(+c.dataset.n)));
    paintGal();
  }
  async function paintPreview() {
    const box = $('gGrid');
    if (!G.thumbs) return;
    try { await loadLinks(); } catch (e) { say('Gagal memuat preview: ' + e.message, 'err'); return; }
    G.extra = S.o.focus === 'all' ? S.list.map(i => i.url) : [];
    const sig = G.links.length + '|' + G.extra.length + '|' + G.extra[0];
    if (sig === G.sig) return;
    G.sig = sig;
    box.innerHTML = G.links.map((l, i) => `<div class="gc" data-n="${i + 1}"><img alt=""><b>${i + 1}</b></div>`).join('') +
      G.extra.map((u, k) => `<div class="gc ot" data-n="${G.links.length + k + 1}"><img alt="" src="${esc(u)}"><b>${G.links.length + k + 1}</b></div>`).join('');
    if (seenObs) seenObs.disconnect();
    wait.length = 0;
    seenObs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { seenObs.unobserve(e.target); wait.push(e.target); } }); pump(); }, { rootMargin: '300px' });
    box.querySelectorAll('.gc:not(.ot)').forEach(c => seenObs.observe(c));
    defaultPick(); paintPick();
  }
  const gm = () => G.thumbs && S.o.focus !== 'others';
  $('selAll').onclick = () => { snap(); S.touched = G.touched = true; if (gm()) { G.pick = new Set(Array.from({ length: totalAll() }, (_, i) => i + 1)); paintPick(); } else { S.selected = []; S.list.forEach(i => setSel(i.url, true)); paintSel(); } };
  $('selNone').onclick = () => { snap(); S.touched = G.touched = true; if (gm()) { G.pick = new Set(); paintPick(); } else { S.selected = []; paintSel(); } };
  let gAnchor = 0, gOn = true;
  $('gGrid').addEventListener('mousedown', e => { if (e.shiftKey) e.preventDefault(); });
  $('gGrid').onclick = e => {
    const c = e.target.closest('.gc'); if (!c) return; const n = +c.dataset.n;
    G.touched = true; snap();
    if (e.shiftKey && gAnchor) { for (let i = Math.min(gAnchor, n); i <= Math.max(gAnchor, n); i++) gOn ? G.pick.add(i) : G.pick.delete(i); }
    else { gOn = !G.pick.has(n); gOn ? G.pick.add(n) : G.pick.delete(n); gAnchor = n; }
    paintPick();
  };
  $('rescan2').onclick = async () => {
    if (S.busy) return;
    say('Memindai ulang…');
    await revealAll(); G.loading = null; G.total = 0; G.pick.clear(); G.touched = false; G.sig = ''; $('gGrid').innerHTML = '';
    try { await loadLinks(); say(`Terbaca ${G.links.length} gambar.`, 'ok'); paintPreview(); } catch (e) { say('Gagal memindai: ' + e.message, 'err'); }
  };
  // nomor yang akan diunduh
  function chosen() { return G.thumbs ? [...G.pick].sort((x, y) => x - y) : []; }
  async function jobBytes(url) {
    if (G.cache.has(url)) return G.cache.get(url);
    let err;
    for (let k = 0; k < 3 && !S.cancel; k++) {
      try {
        const b = await bestBytes(url);
        if (!isImg(b) && !/\.svg/i.test(url)) throw new Error('balasan situs bukan gambar');
        G.cache.set(url, b);
        return b;
      } catch (e) { err = e; await sleep(800 * (k + 1)); }
    }
    throw err || new Error('dibatalkan');
  }
  function mark(url, state, info) {
    const d = G.dl.find(x => x.url === url); if (!d) return;
    d.state = state; d.info = info || G.note.get(url) || ''; paintDl();
  }
  function paintDl() {
    const f = $('dlFilter').value;
    $('dlCard').style.display = S.o.mode === 'list' ? '' : 'none';
    $('dlEmpty').style.display = G.dl.length ? 'none' : '';
    $('dlList').innerHTML = G.dl.filter(d => !f || d.state === f).map(d => `<div class="dlr ${d.state}"><span>${d.n}</span><b>${d.state}</b><span>${esc(d.info || 'Gambar ' + d.n)}</span></div>`).join('');
    $('dlRetry').style.display = !S.busy && G.dl.some(d => d.state === 'gagal') ? '' : 'none';
  }
  $('dlFilter').onchange = paintDl;
  async function startDownload(retry) {
    if (S.busy) return;
    if (resetIfMoved()) { detect(); setMode('page'); say('Halaman sudah berganti. Cek jumlah dan nama, lalu klik Unduh lagi.', 'warn'); return; }
    S.renamed = '';
    readOpts(); saveOpts();
    S.busy = true; S.cancel = false; say(''); $('cancel').style.display = ''; $('make').disabled = true;
    const bar = $('bar'), fill = bar.firstElementChild; bar.style.display = 'block'; fill.style.width = '0';
    try {
      if (!retry) {
        const items = [];
        if (useMain()) { say('Menyiapkan daftar gambar…'); await loadLinks(); defaultPick(); chosen().forEach(n => items.push({ url: n <= G.links.length ? G.links[n - 1] : G.extra[n - G.links.length - 1], n })); }
        if (useOthers()) S.selected.forEach((url, k) => items.push({ url, n: (G.thumbs ? G.total : 0) + k + 1 }));
        G.cache.clear(); G.dl = items.map(d => ({ ...d, state: 'antri' }));
      }
      setMode('list');
      // foto satu-satu cukup mengulang yang gagal; PDF/ZIP disusun ulang (yang sudah terunduh dipakai lagi)
      const todo = G.dl.filter(d => !retry || S.o.format !== 'folder' || d.state === 'gagal');
      todo.forEach(d => { d.state = 'antri'; d.info = ''; });
      paintDl();
      await runExport(fill, todo.map(d => d.url));
    } catch (e) { say('Gagal: ' + e.message, 'err'); }
    S.busy = false; $('cancel').style.display = 'none'; setTimeout(() => { bar.style.display = 'none'; }, 1500);
    paintSel(); paintDl();
    bg({ type: 'notify', message: $('msg').textContent.slice(0, 200) }).catch(() => {});
    if (S.renamed) say(`Nama file diubah oleh Chrome/ekstensi lain menjadi “${S.renamed}”. Matikan ekstensi pengunduh lain (mis. eh helper), lalu unduh lagi.`, 'warn');
  }
  $('dlRetry').onclick = () => startDownload(true);
  $('make').onclick = () => startDownload(false);

  function updateGalStat() {}
  function detect() {
    resetIfMoved();
    G.thumbs = listLinks(document, location.href).length > 0;
    G.thumb.forEach((t, l) => { if (t.src) G.thumbOf.set(t.src, l); });
  }
  function layout() {
    const main = useMain(), oth = useOthers();
    ['pickCard', 'tools'].forEach(id => { $(id).style.display = ''; $('focusCard').style.display = ''; });
    $('rngRow').style.display = oth ? '' : 'none'; $('gRng').style.display = main ? '' : 'none';
    $('galExtra').style.display = G.thumbs ? 'grid' : 'none'; $('toolsOth').style.display = oth ? 'grid' : 'none';
    $('gGrid').style.display = main ? '' : 'none'; $('grid').style.display = oth ? '' : 'none';
    $('focusCard').querySelector('option[value="main"]').textContent = G.thumbs ? 'Konten utama (daftar penuh)' : 'Konten utama';
  }
  function setMode(m) {
    S.o.mode = m;
    root.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('act', b.dataset.m === m));
    const list = m === 'list';
    if (list) { ['focusCard', 'gGrid', 'pickCard', 'tools', 'grid'].forEach(id => { $(id).style.display = 'none'; }); paintDl(); return; }
    if (resetIfMoved()) detect();
    layout(); rescan(); paintDl(); paintPreview();
    if (G.thumbs) {
      const n = statedTotal(); if (n) setTotal(n); else paintGal();
      loadLinks().catch(e => say('Gagal menghitung: ' + e.message, 'err'));
    }
  }
  root.querySelectorAll('#modeSeg button').forEach(b => b.onclick = () => setMode(b.dataset.m));


  bg({ type: 'perm' }).then(r => { if (r && r.ok === false) { S.noPerm = true; say('Akses ke semua situs belum diizinkan, jadi gambar dari server lain bisa gagal diambil. Klik ikon ekstensi lagi lalu pilih Izinkan.', 'warn'); } }).catch(() => {});

  // ================================================================== bahasa (Indonesia / English)
  const EN = {"Pilih gambar":"Select images","Pengaturan":"Settings","Halaman ini":"This page","Daftar unduhan":"Download list","Fokus gambar":"Image focus","Konten utama":"Main content","Konten utama (daftar penuh)":"Main content (full list)","Selain konten utama":"Other than main content","Semua gambar":"All images","Scan ulang":"Rescan","Gambar":"Images","Belum ada unduhan.":"No downloads yet.","Semua status":"All statuses","Antri":"Queued","Proses":"Working","Selesai":"Done","Gagal":"Failed","Ulangi yang gagal":"Retry failed","antri":"queued","proses":"working","selesai":"done","gagal":"failed","Tip: tahan":"Tip: hold","lalu klik gambar untuk memilih banyak sekaligus.":"then click an image to select many at once.","Alat lainnya":"More tools","Pilih semua":"Select all","Batal pilih semua":"Deselect all","Balik urutan":"Reverse order","Urutkan nomor":"Sort by number","Hapus duplikat":"Remove duplicates","Cari ulang":"Search again","Lokasi simpan":"Save location","Simpan di":"Save to","Folder Downloads Chrome (otomatis)":"Chrome Downloads folder (automatic)","Folder pilihan saya (mis. D:\\Gambar)":"My own folder (e.g. D:\\Images)","Pilih folder…":"Choose folder…","Nama folder utama":"Main folder name","Susunan folder (foto & gambar panjang; PDF/ZIP langsung di folder utama)":"Folder layout (photos & long image; PDF/ZIP go straight in the main folder)","Judul halaman: MiDocs / Judul /":"Page title: MiDocs / Title /","Situs lalu judul: MiDocs / situs.com / Judul /":"Site then title: MiDocs / site.com / Title /","Tanpa subfolder: MiDocs /":"No subfolder: MiDocs /","Nama folder judul (kosong = otomatis)":"Title folder name (empty = automatic)","Nama file foto":"Photo file name","Mulai nomor dari":"Start numbering at","Rapikan judul":"Tidy title","Buang nama situs dan \"Halaman 2\" dari judul.":"Remove the site name and \"Page 2\" from the title.","Simpan ke folder khusus":"Save to a dedicated folder","Matikan = langsung ke Downloads tanpa folder baru.":"Off = straight to Downloads without a new folder.","Hasil":"Output","Kualitas gambar":"Image quality","Asli (paling jernih)":"Original (sharpest)","Seimbang (2000 px)":"Balanced (2000 px)","Hemat (1200 px)":"Small (1200 px)","Halaman PDF":"PDF page","Sesuai gambar":"Fit image","Margin PDF":"PDF margin","Tanpa margin":"No margin","PNG / WebP":"PNG / WebP","Jadi JPEG (kecil)":"To JPEG (small)","Tetap tajam":"Keep sharp","Batas ukuran PDF (MB)":"PDF size limit (MB)","Pecah PDF tiap … hal.":"Split PDF every … pages","Pengambilan gambar":"Image fetching","Kecepatan galeri":"Gallery speed","Pelan (aman)":"Slow (safe)","Normal":"Normal","Cepat":"Fast","Maks. halaman":"Max. pages","Ukuran minimum gambar utama (px)":"Minimum main image size (px)","Sertakan GIF animasi":"Include animated GIFs","Disimpan utuh di ZIP dan foto satu-satu.":"Kept intact in ZIP and single photos.","Cari gambar yang belum tampil":"Find images not shown yet","Temukan gambar dari kode halaman tanpa menggulir.":"Find images in the page code without scrolling.","Pakai versi paling jernih":"Use the sharpest version","Ambil ukuran terbesar jika situs menyediakan.":"Take the largest size if the site offers it.","Ingat pilihan saat pindah halaman":"Remember selection when changing page","Kumpulkan gambar dari beberapa halaman jadi satu hasil.":"Collect images from several pages into one result.","Tampilan & perilaku":"Appearance & behavior","Bahasa":"Language","Tema":"Theme","Ikut sistem":"Follow system","Terang":"Light","Gelap":"Dark","Posisi panel":"Panel position","Kanan":"Right","Kiri":"Left","Panel lebar":"Wide panel","Daftar gambar tampil 3 kolom.":"Image list shows 3 columns.","Tutup panel setelah selesai mengunduh":"Close panel after downloading","Kembalikan semua pengaturan":"Reset all settings","PDF (satu file)":"PDF (one file)","Foto satu-satu":"Single photos","ZIP (gambar asli)":"ZIP (original images)","Satu gambar panjang":"One long image","Pilih gambar dulu":"Select images first","Batal":"Cancel","Edit gambar":"Edit image","Simpan potongan":"Save crop","Cara memotong:":"How to crop:","Bentuk potongan":"Crop shape","Bebas":"Free","Putar kiri":"Rotate left","Putar kanan":"Rotate right","Hapus potongan":"Remove crop","Ukuran tepat (piksel)":"Exact size (pixels)","Lebar":"Width","Tinggi":"Height","Terapkan ke semua terpilih":"Apply to all selected","Batalkan langkah pilih terakhir (Ctrl+Z)":"Undo last selection step (Ctrl+Z)","Ulangi langkah yang dibatalkan (Ctrl+Y)":"Redo undone step (Ctrl+Y)","Kecilkan panel":"Minimize panel","Tutup (pilihanmu tetap tersimpan)":"Close (your selection is kept)","mis. Judul":"e.g. Title","Cara menyimpan":"How to save","Terapkan potongan yang sama (proporsional) ke semua gambar terpilih":"Apply the same crop (proportionally) to all selected images","Menghitung gambar…":"Counting images…","Unduh":"Download","Menyiapkan daftar gambar…":"Preparing image list…","Dibatalkan.":"Cancelled.","Membatalkan...":"Cancelling...","Memindai ulang…":"Rescanning…","Mengukur ukuran gambar…":"Measuring image sizes…","Pengaturan dikembalikan.":"Settings reset.","Semua gambar gagal diambil.":"All images failed to download.","Halaman sudah berganti. Cek jumlah dan nama, lalu klik Unduh lagi.":"The page changed. Check the count and name, then click Download again."};
  const FR = [[/Situs menulis (\d+) gambar, yang terbaca (\d+)\. Coba muat ulang halaman\./, 'The site lists $1 images but $2 were read. Try reloading the page.'], [/Nama file diubah oleh Chrome\/ekstensi lain menjadi “(.*)”\. Matikan ekstensi pengunduh lain \(mis\. eh helper\), lalu unduh lagi\./, 'Chrome or another extension renamed the file to “$1”. Turn off other download extensions (e.g. eh helper) and try again.'], [/Terbaca (\d+) gambar\./, 'Read $1 images.'], [/(\d+) duplikat dibuang\./, '$1 duplicates removed.'], [/Unduh (\d+) gambar/, 'Download $1 images'], [/Gambar (\d+)–(\d+)/, 'Images $1–$2'], [/^Gambar (\d+)$/, 'Image $1'], [/Nama file: /, 'File name: '], [/ gambar utama/, ' main images'], [/ gambar lainnya/, ' other images'], [/ gambar ditemukan/, ' images found'], [/ gambar · /, ' images · '], [/ dipilih/, ' selected'], [/ disembunyikan/, ' hidden'], [/mengukur/, 'measuring'], [/Akses ke semua situs belum diizinkan, jadi gambar dari server lain bisa gagal diambil\. Klik ikon ekstensi lagi lalu pilih Izinkan\./, 'Access to all sites has not been allowed, so images from other servers may fail. Click the extension icon again and choose Allow.'], [/akses situs belum diizinkan: klik ikon ekstensi lalu pilih Izinkan/, 'site access not allowed: click the extension icon and choose Allow'], [/Selesai: /, 'Done: '], [/Peringatan: /, 'Warning: '], [/ di Downloads\/MiDocs\//, ' in Downloads/MiDocs/'], [/ gagal: /, ' failed: '], [/Gagal memuat preview: /, 'Could not load preview: '], [/Gagal menghitung: /, 'Could not count: '], [/Gagal memindai: /, 'Could not scan: '], [/Gagal: /, 'Failed: '], [/Mengambil/, 'Fetching'], [/Memproses/, 'Processing'], [/Menyusun/, 'Building'], [/Menyimpan/, 'Saving'], [/Mengemas/, 'Packing'], [/Mengunduh/, 'Downloading'], [/ dari (\d+)/, ' of $1'], [/folder tidak bisa dibuat/, 'folder could not be created'], [/jadi file disimpan biasa di Downloads/, 'so the file was saved normally in Downloads']];
  const trEn = t => { const k = t.trim(); if (EN[k] !== undefined) return t.replace(k, EN[k]); let o = t; for (const [a, b] of FR) o = o.replace(a, b); return o; };
  const origTxt = new WeakMap(), doneTxt = new WeakMap(), origAttr = new WeakMap();
  function trNode(n) {
    if (S.o.lang !== 'en') { if (doneTxt.get(n) === n.data) { n.data = origTxt.get(n); doneTxt.delete(n); } return; }
    if (doneTxt.get(n) === n.data) return;
    const o = n.data, e = trEn(o); origTxt.set(n, o);
    if (e !== o) { doneTxt.set(n, e); n.data = e; } else doneTxt.delete(n);
  }
  function trEl(el) {
    for (const a of ['placeholder', 'title']) {
      const v = el.getAttribute && el.getAttribute(a); if (v == null) continue;
      const m = origAttr.get(el) || {}, cur = m[a];
      if (S.o.lang !== 'en') { if (cur && cur.en === v) { el.setAttribute(a, cur.id); delete m[a]; } continue; }
      if (cur && cur.en === v) continue;
      const e = trEn(v); if (e !== v) { m[a] = { id: v, en: e }; origAttr.set(el, m); el.setAttribute(a, e); }
    }
  }
  function trTree(node) {
    if (node.nodeType === 3) return trNode(node);
    if (node.nodeType === 11) return node.childNodes.forEach(trTree);
    if (node.nodeType !== 1 || /^(STYLE|SCRIPT)$/.test(node.tagName)) return;
    trEl(node); node.childNodes.forEach(trTree);
  }
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') trNode(m.target); else if (m.type === 'attributes') trEl(m.target); else m.addedNodes.forEach(trTree); }))
    .observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
  function applyLang() { trTree(root); }

  // ================================================================== opsi, penyimpanan, siklus hidup
  const DEFAULTS = JSON.parse(JSON.stringify(S.o));
  const IDS_CHK = { gifs: 'gifs', deep: 'deep', hiRes: 'hires', basket: 'basket', useFolder: 'useFolder', cleanTitle: 'cleanTitle', autoClose: 'autoClose', wide: 'wideChk' };
  const IDS_VAL = { format: 'fmt', focus: 'focus', loc: 'loc', folder: 'folder', layout: 'layout', subName: 'subName', namePattern: 'namePattern', startNum: 'startNum', crawlMax: 'crawlMax', crawlSpeed: 'crawlSpeed', minMain: 'minMain', page: 'page', quality: 'quality', margin: 'margin', pngMode: 'pngMode', limitMB: 'limitMB', maxPages: 'maxPages', theme: 'themeSel', lang: 'langSel', side: 'sideSel' };
  function readOpts() {
    const o = S.o;
    for (const [k, id] of Object.entries(IDS_CHK)) o[k] = $(id).checked;
    for (const [k, id] of Object.entries(IDS_VAL)) o[k] = $(id).value;
    o.margin = +o.margin || 0; o.folder = String(o.folder).trim() || 'MiDocs'; o.name = String(o.name).trim();
    o.limitMB = Math.max(0, +o.limitMB || 0); o.maxPages = Math.max(0, Math.round(+o.maxPages || 0));
    o.startNum = Math.max(0, Math.round(+o.startNum || 0)); o.crawlMax = Math.max(1, Math.round(+o.crawlMax || 300)); o.minMain = Math.max(0, Math.round(+o.minMain || 0));
  }
  function writeOpts() {
    const o = S.o;
    for (const [k, id] of Object.entries(IDS_CHK)) $(id).checked = !!o[k];
    for (const [k, id] of Object.entries(IDS_VAL)) $(id).value = o[k];
    $('customBox').style.display = o.loc === 'custom' ? 'flex' : 'none';
  }
  const GLOBAL_KEYS = ['v7', 'lang', 'gifs', 'crawlMax', 'crawlSpeed', 'minMain', 'format', 'loc', 'folder', 'useFolder', 'layout', 'cleanTitle', 'namePattern', 'startNum', 'theme', 'side', 'wide', 'autoClose', 'basket', 'deep', 'hiRes'];
  const SITE_KEYS = ['page', 'quality', 'margin', 'pngMode', 'limitMB', 'maxPages', 'focus'];
  const pick = (o, ks) => Object.fromEntries(ks.map(k => [k, o[k]]));
  function saveOpts() {
    try {
      chrome.storage.local.get('mipdf_sites', d => {
        const sites = (d && d.mipdf_sites) || {}; sites[location.hostname] = pick(S.o, SITE_KEYS);
        chrome.storage.local.set({ mipdf: pick(S.o, GLOBAL_KEYS), mipdf_sites: sites });
      });
    } catch (e) {}
  }
  let persistTimer = null;
  function persistNow() {
    try {
      const keep = S.selected.slice(0, 3000);
      const meta = keep.map(u => { const m = S.meta.get(u) || {}; return [u, { title: m.title || '', pageUrl: m.pageUrl || '', thumb: /^https?:/i.test(m.thumb || '') ? m.thumb : '' }]; });
      const edits = keep.filter(u => S.edits.has(u)).map(u => [u, S.edits.get(u)]);
      chrome.storage.local.set({ mipdf_basket: { url: location.href.split('#')[0], selected: keep, meta, edits } });
    } catch (e) {}
  }
  function schedulePersist() { clearTimeout(persistTimer); persistTimer = setTimeout(persistNow, 500); }

  // ---- tab, tema, sisi panel, undo
  function setTab(t) {
    S.tab = t;
    $('paneP').classList.toggle('show', t === 'pick'); $('paneS').classList.toggle('show', t === 'set');
    $('tabPick').classList.toggle('act', t === 'pick'); $('tabSet').classList.toggle('act', t === 'set');
    if (t === 'set') { updatePath(); pollSaver(); }
  }
  $('tabPick').onclick = () => setTab('pick'); $('tabSet').onclick = () => setTab('set');
  function applyTheme() {
    const light = S.o.theme === 'light' || (S.o.theme === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
    $('panel').classList.toggle('light', light); $('edPanel').classList.toggle('light', light); $('logo').src = light ? LOGO_LIGHT : LOGO;
    $('themeSel').value = S.o.theme;
  }
  function applySide() {
    const l = S.o.side === 'left';
    host.style.right = l ? 'auto' : '0'; host.style.left = l ? '0' : 'auto';
    $('panel').classList.toggle('left', l); $('panel').classList.toggle('wide', !!S.o.wide);
  }
  const restore = x => { S.selected = x.s; G.pick = new Set(x.p); paintSel(); paintPick(); };
  const undo = () => { if (S.undo.length) { S.redo.push(state()); restore(S.undo.pop()); } };
  const redo = () => { if (S.redo.length) { S.undo.push(state()); restore(S.redo.pop()); } };
  $('undo').onclick = undo; $('redo').onclick = redo;
  host.addEventListener('keydown', e => {
    if (edOpen()) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0].tagName || '')) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0].tagName || '')) { e.preventDefault(); redo(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') $('make').click();
  });

  // ---- folder pilihan pengguna (jendela penyimpan MiDocs)
  let saverTimer = null;
  async function pollSaver() {
    clearTimeout(saverTimer);
    if (S.tab !== 'set' || S.o.loc !== 'custom') return;
    try {
      const st = await bg({ type: 'saverStatus', open: false });
      if (st && st.ok) {
        S.saver = st;
        $('locStatus').textContent = st.perm === 'none' ? 'Belum ada folder dipilih.' : st.perm === 'granted' ? `Folder terpilih: ${st.name}` : `Folder terpilih: ${st.name} (perlu izin akses ulang saat mengunduh).`;
      } else $('locStatus').textContent = 'Belum ada folder dipilih. Klik "Pilih folder…".';
    } catch (e) { $('locStatus').textContent = e.message; }
    updatePath();
    saverTimer = setTimeout(pollSaver, 2000);
  }
  $('pickFolder').onclick = () => bg({ type: 'saverOpen' }).then(() => { $('locStatus').textContent = 'Pilih folder di jendela kecil MiDocs yang terbuka…'; pollSaver(); }).catch(e => say(e.message, 'err'));
  $('resetAll').onclick = () => {
    if (!confirm('Kembalikan semua pengaturan ke bawaan?')) return;
    Object.assign(S.o, JSON.parse(JSON.stringify(DEFAULTS)));
    try { chrome.storage.local.remove(['mipdf', 'mipdf_sites']); } catch (e) {}
    writeOpts(); applyTheme(); applySide(); setMode('page'); render(); say('Pengaturan dikembalikan.', 'ok');
  };

  // pengaturan: tiap perubahan disimpan
  Object.values(IDS_CHK).concat(Object.values(IDS_VAL)).forEach(id => $(id).addEventListener('change', () => {
    readOpts(); saveOpts();
    if (id === 'loc') { $('customBox').style.display = S.o.loc === 'custom' ? 'flex' : 'none'; pollSaver(); }
    if (id === 'themeSel') applyTheme();
    if (id === 'langSel') applyLang();
    if (id === 'sideSel' || id === 'wideChk') applySide();
    if (id === 'focus') layout();
    if (id === 'focus' || id === 'minMain' || id === 'gifs' || id === 'fmt') render();
    if (id === 'hires' || id === 'deep') rescan();
    updatePath();
  }));
  Object.values(IDS_VAL).forEach(id => { const el = $(id); if (el.tagName === 'INPUT') el.addEventListener('input', () => { readOpts(); updatePath(); }); });

  let mo = null, moTimer = null, topIv = null, dirty = false, lastTop = null;
  const onFrame = m => {
    if (m && m.type === 'frameItems' && Array.isArray(m.items)) { S.frameItems.set(m.frameId ?? m.items.length, m.items); clearTimeout(moTimer); moTimer = setTimeout(rescan, 600); }
  };
  function destroy() {
    persistNow(); clearTimeout(persistTimer);
    S.scrolling = false; clearInterval(topIv);
    BLOCK.forEach(t => window.removeEventListener(t, onBlock, true));
    window.removeEventListener('mousemove', onMove, true);
    window.removeEventListener('scroll', onScrollTags, true);
    window.removeEventListener('resize', onScrollTags);
    document.removeEventListener('fullscreenchange', bumpTop);
    try { chrome.runtime.onMessage.removeListener(onFrame); } catch (e) {}
    if (mo) mo.disconnect();
    host.remove();
    delete window.__miPdfPicker;
  }
  window.__miPdfPicker = { toggle: destroy };

  function start(saved) {
    const d = saved || {};
    Object.assign(S.o, d.mipdf || {}, (d.mipdf_sites || {})[location.hostname] || {});
    if (S.o.format === 'cbz') S.o.format = 'zip';
    if (!(d.mipdf || {}).v7) S.o.namePattern = '[judul]_[nomor]';
    S.o.v7 = true;
    if (S.o.folder === 'MiPDF') S.o.folder = 'MiDocs'; // nama lama
    S.o.mode = 'page';
    const b = d.mipdf_basket, here = location.href.split('#')[0];
    if (!(d.mipdf || {}).v7) saveOpts();
    if ((d.mipdf || {}).v7 && b && Array.isArray(b.selected) && (S.o.basket || b.url === here)) {
      S.selected = b.selected.slice(); S.touched = true;
      (b.meta || []).forEach(([u, m]) => S.meta.set(u, m));
      (b.edits || []).forEach(([u, e]) => S.edits.set(u, e));
    }
    if (!['main', 'others', 'all'].includes(S.o.focus)) S.o.focus = 'main';
    writeOpts(); readOpts(); applyLang(); applyTheme(); applySide(); setTab('pick'); detect(); setMode('page');
    rescan(); askFrames(); updateCrawlInfo();
  }
  try { chrome.runtime.onMessage.addListener(onFrame); } catch (e) {}
  try { chrome.storage.local.get(['mipdf', 'mipdf_sites', 'mipdf_basket'], start); } catch (e) { start(null); }
  if (!(chrome.storage && chrome.storage.local)) start(null);

  mo = new MutationObserver(recs => {
    if (S.busy || S.editing || S.dragging) return;
    const rel = recs.some(r => {
      if (host.contains(r.target) || r.target === host) return false;
      if (r.type === 'attributes') return r.target.tagName === 'IMG';
      return [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('img,picture,canvas,source,iframe') || n.querySelector?.('img,canvas,iframe')));
    });
    if (!rel) return;
    if ($('panel').classList.contains('mini') && !S.picker) { dirty = true; return; }
    clearTimeout(moTimer); moTimer = setTimeout(rescan, 1200);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', 'data-src', 'data-original', 'data-lazy-src'] });
  $('mini').addEventListener('click', () => { if (dirty && !$('panel').classList.contains('mini')) { dirty = false; rescan(); } });
  window.addEventListener('pagehide', persistNow);
  document.addEventListener('fullscreenchange', bumpTop);
  topIv = setInterval(() => { const t = document.querySelector('dialog[open]') || document.fullscreenElement; if (t !== lastTop) { lastTop = t; bumpTop(); } if (S.picker) drawTags(); }, 1500);
})();
