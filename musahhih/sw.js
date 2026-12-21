/* مُصحِّح التلاوة — keeps the program on the phone so it opens and corrects without internet. */
const STATIC = 'static-v1';   // files whose address carries ?v=: a change always changes the address, so they are kept across versions
const SHELL = 'shell-v354', PAGES = 'pages-v1', MEDIA = 'media-v1';
<<<<<<< HEAD
const CORE = ['./', 'index.html', 'mawsua.html', 'data/saadi-pages.json?v=1', 'engine.js?v=31', 'riwaya.js?v=17', 'mqcut.js?v=3', 'data/farsh.json?v=2', 'mutashabih.js?v=1', 'adawat.js?v=10', 'tadabbur.js?v=3', 'dawabit.js?v=2', 'data/dawabit.json?v=2','gharib.js?v=1', 'wordrules.js?v=3', 'tafsir.js?v=5', 'cutter.js?v=58', 'ada.js?v=5', 'durus.js?v=10','himma.js?v=18','scan1405.js?v=49', 'wordmap.js?v=13','riwpage.js?v=9','mushafs.js?v=17','data/mushafs.json?v=3','data/meta.json?v=1', 'data/talks.json?v=3', 'data/suwaid.json?v=2', 'data/saber.json?v=1', 'data/stops.json?v=1', 'data/library.json?v=5', 'data/hafs.json?v=2', 'data/extra.json?v=1', 'data/layout1405.json?v=1', 'data/markers.json?v=1', 'data/banners.json?v=1', 'morph.js?v=4', 'fawaid.js?v=5', 'ui2.js?v=4', 'data/mutun/shatibiyya.json?v=2', 'data/mutun/durrah.json?v=2', 'data/mutun/tayyiba.json?v=2', 'data/mutun/jazariyya.json?v=2', 'data/mutun/tuhfa.json?v=2', 'infer-worker.js',
=======
const CORE = ['./', 'index.html', 'mawsua.html', 'data/saadi-pages.json?v=1', 'engine.js?v=31', 'riwaya.js?v=17', 'mqcut.js?v=3', 'data/farsh.json?v=2', 'mutashabih.js?v=1', 'adawat.js?v=10', 'tadabbur.js?v=3', 'dawabit.js?v=2', 'data/dawabit.json?v=2','gharib.js?v=1', 'wordrules.js?v=3', 'tafsir.js?v=5', 'cutter.js?v=58', 'ada.js?v=5', 'durus.js?v=10','himma.js?v=18','scan1405.js?v=49', 'wordmap.js?v=13','riwpage.js?v=9','mushafs.js?v=16','data/mushafs.json?v=3','data/meta.json?v=1', 'data/talks.json?v=3', 'data/suwaid.json?v=2', 'data/saber.json?v=1', 'data/stops.json?v=1', 'data/library.json?v=5', 'data/hafs.json?v=2', 'data/extra.json?v=1', 'data/layout1405.json?v=1', 'data/markers.json?v=1', 'data/banners.json?v=1', 'morph.js?v=4', 'fawaid.js?v=5', 'ui2.js?v=4', 'data/mutun/shatibiyya.json?v=2', 'data/mutun/durrah.json?v=2', 'data/mutun/tayyiba.json?v=2', 'data/mutun/jazariyya.json?v=2', 'data/mutun/tuhfa.json?v=2', 'infer-worker.js',
>>>>>>> 32bfa18 (musahhih: fix the page not showing (a note had cut the frame code short))
  'ort/ort.wasm.min.js?v=1311', 'ort/ort-wasm-simd-threaded.mjs?v=1311', 'ort/ort-wasm-simd-threaded.wasm?v=1311', 'fonts/amiri-quran.woff2'];
// every file is fetched fresh from the site (never from the browser's own HTTP cache), so a new version never keeps an old file
// a versioned file already on the phone is not downloaded again (the 15 MB engine and the 7 MB mushaf text came down on every update before)
const isV = u => /[?&]v=/.test(u.search);
self.addEventListener('install', e => { e.waitUntil(Promise.all([caches.open(SHELL), caches.open(STATIC)]).then(([sh, st]) => Promise.all(CORE.map(async u => {
  const url = new URL(u, self.registration.scope); if (isV(url) && await st.match(url.href)) return;
  try { const r = await fetch(new Request(url.href, { cache: 'reload' })); if (r.status === 200) await (isV(url) ? putV(st, url.href, r) : sh.put(url.href, r)); } catch (e) {}
}))).then(() => self.skipWaiting())); });
// one copy per file: an older version of the same file is removed when a newer one is kept
async function putV(c, href, r) { const p = new URL(href).pathname; for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === p && ku.href !== href) await c.delete(k); } return c.put(href, r); }
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const isPage = u => /\/(musahhih\/pages|assets\/mushaf_pages)\/\d+\.(png|jpg)$/.test(u.pathname);
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
}
// the program's files: from the phone at once. Every change of the program changes SHELL above, so a new version brings a new
// cache filled with the new files; an old file is never shown with a new version. A file missing offline falls back to any saved copy.
async function shellFirst(req) {
  const v = isV(new URL(req.url)), c = await caches.open(v ? STATIC : SHELL), hit = await c.match(req.url); if (hit) return hit;
  try { const r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.status === 200) { const k = r.clone(); v ? putV(c, req.url, k) : c.put(req.url, k); } return r; }
  catch (e) { const old = await caches.match(req, { ignoreSearch: true }); if (old) return old; throw e; }
}
// the page itself: the newest copy when the network answers within 3 seconds, otherwise the saved copy (a weak signal never holds the opening)
async function pageFirst(req) {
  const c = await caches.open(SHELL), net = networkFirst(req, SHELL);
  const saved = await c.match(req) || await c.match(req, { ignoreSearch: true });
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 3000))]);
}
async function networkFirst(req, name) {
  const c = await caches.open(name);
  try { const r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) { c.put(req, r.clone()); return r; }
    const old = await c.match(req) || await c.match(req, { ignoreSearch: true }); return old || r; }   // a failed or half-published update never replaces a working copy
  catch (e) { const hit = await c.match(req) || await c.match(req, { ignoreSearch: true }); if (hit) return hit; throw e; }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname.includes('/__lib/')) return;   // a saved library book: the Android app serves it from the phone itself
    if (isPage(u)) { e.respondWith(cacheFirst(req, PAGES)); return; }
    // pages of the user's own copy of the mushaf, made on this device from their PDF; never on the internet
    if (u.pathname.includes('/musahhih/own/')) { e.respondWith(caches.open('own-v1').then(c => c.match(req, { ignoreSearch: true })).then(r => r || new Response('', { status: 404 }))); return; }
    if (req.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname)) { e.respondWith(pageFirst(req)); return; }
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
