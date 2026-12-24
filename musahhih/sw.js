/* مُصحِّح التلاوة — keeps the program on the phone so it opens and corrects without internet. */
const STATIC = 'static-v1';   // files whose address carries ?v=: a change always changes the address, so they are kept across versions
const SHELL = 'shell-v872', PAGES = 'pages-v1', MEDIA = 'media-v1';
const CORE = ['./', 'index.html', 'data/m5/names.bin?v=32', 'data/m5/head.svg?v=32', 'mawsua.html', 'data/saadi-pages.json?v=1', 'engine.js?v=36', 'riwaya.js?v=22', 'awjuh.js?v=1', 'data/farsh-as.json?v=1', 'mqcut.js?v=4', 'data/farsh.json?v=4', 'mutashabih.js?v=4', 'surahkeys.js?v=3', 'data/surahkeys.json?v=1', 'recit.js?v=2', 'adawat.js?v=18', 'ornament.js?v=2', 'share.js?v=4', 'data/share/qcf.json?v=2', 'fonts/bsml.woff2?v=2', 'tadabbur.js?v=15', 'data/wijdan.json?v=5', 'munim.js?v=6', 'data/munim.json?v=6', 'asbab.js?v=8', 'data/asbab-idx.json?v=4', 'pageturn.js?v=2', 'tarifi.js?v=4', 'data/tarifi-idx.json?v=1', 'wqf.js?v=9', 'data/wqf.json?v=5', 'dawabit.js?v=8', 'data/dawabit.json?v=2','gharib-fix.js?v=13', 'gharib.js?v=7', 'wordrules.js?v=3', 'data/sharh-taqrib.json?v=2', 'data/sharh-tayyiba.json?v=3', 'data/sharh-durrah.json?v=3', 'data/qurtubi-idx.json?v=6', 'data/jalalayn-idx.json?v=1', 'data/wasit-idx.json?v=2', 'data/adwa-idx.json?v=6', 'data/ibnqayyim-idx.json?v=4', 'data/uthaymin-vols.json?v=1', 'data/uthaymin-idx.json?v=5', 'data/zad-idx.json?v=2', 'data/sharh-jazariyya.json?v=2', 'data/sharh-tuhfa.json?v=1', 'data/sharh-sakhawi.json?v=2', 'bridges.js?v=8', 'myfiles.js?v=2', 'huffaz.js?v=5', 'tafsir.js?v=12', 'tafscan.js?v=110', 'ihalat.js?v=8', 'data/ihalat-adwa.json?v=3', 'data/ihalat-zad.json?v=5', 'data/ihalat-qurtubi.json?v=2', 'data/ibnkathir-idx.json?v=3', 'data/baghawi-idx.json?v=2', 'data/tabari-idx.json?v=5', 'cutter.js?v=86', 'ada.js?v=6', 'durus.js?v=22','himma.js?v=23','scan1405.js?v=49', 'wordmap.js?v=51','hidemap.js?v=31','riwpage.js?v=20','mushafs.js?v=34','ulama.js?v=5', 'bayoumi.js?v=2','data/mushafs.json?v=6','data/meta.json?v=1', 'data/talks.json?v=7', 'data/suwaid.json?v=2', 'data/saber.json?v=1', 'data/stops.json?v=1', 'data/library.json?v=8', 'data/hafs.json?v=3', 'data/extra.json?v=1', 'data/layout1405.json?v=1', 'data/markers.json?v=1', 'data/banners.json?v=1', 'morph.js?v=4', 'fawaid.js?v=18','jam.js?v=55','data/jam.json?v=13', 'waqf.js?v=9','data/waqf.json?v=7', 'data/jamk.json?v=7', 'pubreadings.js?v=1', 'data/jambooks.json?v=7', 'data/boxes-taj.json?v=2', 'data/layouttaj.json?v=1', 'ui2.js?v=38', 'fill.js?v=20', 'shafii.js?v=4', 'data/shatibiyya-times.json?v=1', 'data/mutun/shatibiyya.json?v=3', 'data/mutun/durrah.json?v=3', 'data/mutun/tayyiba.json?v=3', 'data/mutun/jazariyya.json?v=3', 'data/mutun/tuhfa.json?v=3', 'infer-worker.js',
  'ort/ort.wasm.min.js?v=1311', 'ort/ort-wasm-simd-threaded.mjs?v=1311', 'ort/ort-wasm-simd-threaded.wasm?v=1311', 'fonts/amiri-quran.woff2'];
// every file is fetched fresh from the site (never from the browser's own HTTP cache), so a new version never keeps an old file
// a versioned file already on the phone is not downloaded again (the 15 MB engine and the 7 MB mushaf text came down on every update before)
const isV = u => /[?&]v=/.test(u.search);
// A new version arrives whole or not at all (his report Dec 22: the sheet showed new styles with an old script on a slow line).
// The page and every versioned file it names are saved together in this version's caches before it takes over; if any of them
// cannot be fetched, this version is not installed and the old one keeps working whole, and the browser tries again later.
// The versions are read from index.html itself, so the page and its files always match even if the list below lags behind.
const refsOf = html => [...html.matchAll(/(?:src|href)="([^"\/:#][^"]*\?v=\d+)"/g)].map(m => m[1]);
// a full store must never keep a new version out (found Dec 22: every update ended «redundant» with QuotaExceededError while mushaf
// pages were being saved in the background): what an unfinished update left is cleared, then the pages saved last, farthest from
// where he reads, make room a few at a time; they are saved again later by themselves
async function putRoom(c, url, r) {
  for (let n = 0; ; n++) { try { await c.put(url, r.clone()); return; } catch (err) { if (!/quota|UnknownError/i.test(String(err && err.name) + err) || n > 40) throw err;   // a full store also shows as «UnknownError: Unexpected internal error» (seen Dec 23)
   
    if (!n) { for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL && !(await (await caches.open(k)).match(new URL('index.html', self.registration.scope).href))) await caches.delete(k); continue; }
    let left = 25; for (const k of [PAGES, 'mus-prep-v1']) { if (!left || !(await caches.has(k))) continue; const p = await caches.open(k), L = (await p.keys()).slice(-left); for (const q of L) await p.delete(q); left -= L.length; }
    if (left === 25) throw err; } }
}
self.addEventListener('install', e => { e.waitUntil((async () => { try {
  const sh = await caches.open(SHELL), st = await caches.open(STATIC), base = self.registration.scope;
  // each file is read to its end as it arrives, and asked for again if the line breaks: answers left unread while the others came
  // were cut by the network («Cache.put() encountered a network error», every first install in the test browser, Dec 22)
  const get = async href => { for (let n = 0; ; n++) { try { const r = await fetch(/ort-wasm|hafs\.json/.test(href) ? href : new Request(href, { cache: 'reload' })); if (r.status !== 200) { const e = new Error(r.status + ' ' + href); e.http = 1; throw e; }
    const b = await r.blob(), t = r.headers.get('content-type'); return new Response(b, { status: 200, headers: t ? { 'content-type': t } : {} }); }
    catch (err) { if (err.http || n > 2) { if (!err.http) throw new Error(err.name + ' ' + err.message + ' ' + href); throw err; } await new Promise(s => setTimeout(s, 1500 * (n + 1))); } } };
  const page = await get(new URL('index.html', base).href), html = await page.clone().text();
  const fromPage = refsOf(html), paths = new Set(fromPage.map(u => u.split('?')[0]));
  const list = [...new Set(CORE.filter(u => !paths.has(u.split('?')[0]) && u !== 'index.html' && u !== './').concat(fromPage))];
  const got = [];
  // a versioned file is kept the moment it arrives, so an install cut short goes on from there the next time
  await Promise.all(list.map(async u => { const url = new URL(u, base).href, v = isV(new URL(url));
    if (v && await st.match(url)) return; const r = await get(url);
    if (v) await putRoom(st, url, r); else got.push([url, r]); }));
  for (const [url, r] of got) await putRoom(isV(new URL(url)) ? st : sh, url, r);
  await putRoom(sh, new URL('index.html', base).href, page); await putRoom(sh, new URL('./', base).href, page);
  await self.skipWaiting();
  } catch (err) { try { const lg = await caches.open('sw-log'); await lg.put(new Request('/sw-log/' + SHELL), new Response(new Date().toISOString() + ' ' + SHELL + ' install failed: ' + (err && (err.name + ' ' + err.message) || err))); await caches.delete(SHELL); } catch (_) {} throw err; }   // the reason is kept for swcheck.html; a half-made cache is removed
})()); });
// old copies of a versioned file are removed only once the new version has taken over (the old version may still need them until then)
self.addEventListener('activate', e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL) await caches.delete(k);
  const sh = await caches.open(SHELL), st = await caches.open(STATIC), keep = new Map();
  const pg = await sh.match(new URL('index.html', self.registration.scope).href);
  const want = CORE.concat(pg ? refsOf(await pg.text()) : []);
  for (const u of want) { const url = new URL(u, self.registration.scope); if (isV(url)) keep.set(url.pathname, url.href); }
  for (const k of await st.keys()) { const ku = new URL(k.url), w = keep.get(ku.pathname); if (w && w !== ku.href) await st.delete(k); }
  // the files fetched only when needed (gharib-*, nt-*, …) are not in the lists above: of each, only the newest copy stays
  const best = new Map(), num = x => +x.searchParams.get('v') || 0; for (const k of await st.keys()) { const x = new URL(k.url); if (!(best.get(x.pathname) >= num(x))) best.set(x.pathname, num(x)); }
  for (const k of await st.keys()) { const x = new URL(k.url); if (!keep.has(x.pathname) && num(x) < best.get(x.pathname)) await st.delete(k); }
  await self.clients.claim();
})()); });
const isPage = u => /\/(musahhih\/pages|assets\/mushaf_pages)\/\d+\.(png|jpg)$/.test(u.pathname);
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
}
// the program's files: from the phone at once. Every change of the program changes SHELL above, so a new version brings a new
// cache filled with the new files; an old file is never shown with a new version. A file missing offline falls back to any saved copy.
async function shellFirst(req) {
  const v = isV(new URL(req.url)), c = await caches.open(v ? STATIC : SHELL), hit = await c.match(req.url); if (hit) return hit;
  try { const r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.status === 200) c.put(req.url, r.clone()); return r; }
  catch (e) { const old = await caches.match(req, { ignoreSearch: true }); if (old) return old; throw e; }
}
// the page itself: always this version's own saved copy, so it matches the scripts saved with it (a new version is fetched in the
// background by the browser and takes over whole); the network only on the very first visit, before anything is saved
async function pageFirst(req) {
  const c = await caches.open(SHELL), base = self.registration.scope;
  const saved = await c.match(new URL('index.html', base).href) || await c.match(new URL('./', base).href);
  return saved || networkFirst(req, SHELL);
}
// the encyclopedia is one of this version's own files: its saved copy is shown at once, whatever ayah its address names
async function otherPage(req) { const u = new URL(req.url), c = await caches.open(SHELL); return /mawsua\.html$/.test(u.pathname) && await c.match(u.origin + u.pathname) || networkFirst(req, SHELL); }
async function networkFirst(req, name) {
  const c = await caches.open(name);
  try { const r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) { c.put(req, r.clone()); return r; }
    const old = await c.match(req) || await c.match(req, { ignoreSearch: true }); return old || r; }   // a failed or half-published update never replaces a working copy
  catch (e) { const hit = await c.match(req) || await c.match(req, { ignoreSearch: true }); if (hit) return hit; throw e; }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  // a newer version is waiting to take over: this one answers no more background requests (the pages saved for offline, pictures,
  // sounds), so its last requests end and the new version takes over at once, instead of waiting behind saving that never stops
  if (self.registration.waiting && req.mode !== 'navigate' && new URL(req.url).origin !== location.origin) return;   // the program's own files still come from the device
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname.includes('/__lib/')) return;   // a saved library book: the Android app serves it from the phone itself
    if (isPage(u)) { e.respondWith(cacheFirst(req, PAGES)); return; }
    // pages of the user's own copy of the mushaf, made on this device from their PDF; never on the internet
    if (u.pathname.includes('/musahhih/own/')) { e.respondWith(caches.open('own-v1').then(c => c.match(req, { ignoreSearch: true })).then(r => r || new Response('', { status: 404 }))); return; }
    if (/\/(index\.html)?$/.test(u.pathname)) { e.respondWith(pageFirst(req)); return; }
    if (req.mode === 'navigate') { e.respondWith(otherPage(req)); return; }   // the program's other pages (the encyclopedia, the test pages) are themselves, never the main page in their place
    e.respondWith(shellFirst(req)); return;
  }
  // a reciter's ayah and tafsir text: kept once heard or read
  if (u.host === 'iiif.archive.org') { e.respondWith(cacheFirst(req, PAGES)); return; }   // pages of the 1405H print
  // the same pages from the archive's book reader (faster), and the pages of the other printed mushafs
  // the word reader asks for a page with CORS to read its pixels: never answered from a copy kept without it
  if (u.searchParams.has('wm')) return;
  if (u.host === 'archive.org' && u.pathname.startsWith('/download/') && /(_jp2\.zip\/|\/page\/n\d+_w\d+\.jpg$)/.test(u.pathname)) { e.respondWith(cacheFirst(req, PAGES)); return; }
  if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') { e.respondWith(cacheFirst(req, MEDIA)); return; }   // the Arabic fonts, kept for offline
  if (u.host === 'everyayah.com' || u.host === 'cdn.jsdelivr.net') { e.respondWith(cacheFirst(req, MEDIA)); return; }
});

// a wird reminder shown by the browser: open (or bring forward) the program at that wird
self.addEventListener('notificationclick', e => { e.notification.close(); const id = (e.notification.data || {}).wird || '';
  const url = new URL('./' + (id && /^[a-z0-9]{1,16}$/.test(id) ? '?wird=' + id : ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.navigate(url).then(w => (w || c).focus()); return self.clients.openWindow(url); })); });
