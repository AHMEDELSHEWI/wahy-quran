/* مُصحِّح التلاوة — keeps the program on the phone so it opens and corrects without internet. */
const STATIC = 'static-v1';   // files whose address carries ?v=: a change always changes the address, so they are kept across versions
// if he would notice the change, put one short sentence at the end of "news" in data/jadid.json too: it is shown to him once at opening (jadid.js)
const SHELL = 'shell-v1097', PAGES = 'pages-v1', MEDIA = 'media-v1';
const CORE = ['./', 'index.html', 'data/m5/names.bin?v=32', 'data/m5/head.svg?v=32', 'data/m5/open.svg?v=32', 'data/m5/signs.svg?v=32', 'mawsua.html', 'data/ia.json?v=4', 'manifest.webmanifest?v=3', 'icons/icon-32.png?v=2', 'icons/icon-48.png?v=2', 'icons/icon-192.png?v=2', 'icons/icon-512.png?v=2', 'icons/maskable-512.png?v=2', 'icons/apple-180.png?v=2', 'rmz.js?v=9', 'sharh.js?v=2', 'rasm.js?v=4', 'sura.js?v=7', 'data/riwtrim.json?v=1', 'data/sura-ilm.json?v=3', 'data/saadi-pages.json?v=2', 'data/mawdu.json?v=1', 'irab.js?v=11', 'mawdu.js?v=12', 'qisas.js?v=3', 'bookcut.js?v=1', 'mawsuaq.js?v=1', 'cutread.js?v=1', 'data/qisas.json?v=1', 'kharait.js?v=1', 'data/asma.json?v=1', 'data/amakin.json?v=1', 'nutq.js?v=12', 'engine.js?v=52', 'riwaya.js?v=45', 'natija.js?v=16', 'tries.js?v=1', 'awjuh.js?v=2', 'data/farsh-as.json?v=3', 'mqcut.js?v=4', 'data/farsh.json?v=9', 'data/farsh1.json?v=5', 'data/farsh2.json?v=3', 'data/incl.json?v=1', 'data/heads.bin?v=1', 'mutashabih.js?v=6', 'surahkeys.js?v=4', 'tathbit.js?v=4', 'data/tathbit.json?v=3', 'data/surahkeys.json?v=1', 'recit.js?v=4', 'tasjil.js?v=3', 'tilawa.js?v=3', 'masaha.js?v=2', 'phone.js?v=11', 'hams.js?v=4', 'jadid.js?v=5', 'data/jadid.json', 'fath.js?v=13', 'sual.js?v=18', 'adawat.js?v=40', 'ornament.js?v=2', 'share.js?v=8', 'data/share/qcf.json?v=2', 'data/share/signs.json?v=2', 'fonts/bsml.woff2?v=2', 'tadabbur.js?v=34', 'data/wijdan.json?v=5', 'munim.js?v=12', 'data/munim.json?v=7', 'lughawi.js?v=20', 'data/samarrai.json?v=3', 'data/soliman.json?v=2', 'data/fidaa.json?v=1', 'data/affani.json?v=7', 'data/salah.json?v=1', 'data/essam.json?v=1', 'data/mafatih.json?v=1', 'asbab.js?v=13', 'data/asbab-idx.json?v=8', 'own.js?v=1', 'pageturn.js?v=15', 'tarifi.js?v=7', 'data/tarifi-idx.json?v=1', 'wqf.js?v=11', 'data/wqf.json?v=5', 'dawabit.js?v=10', 'data/dawabit.json?v=3','gharib-fix.js?v=16', 'gharib.js?v=10', 'wordrules.js?v=6', 'data/sharh-taqrib.json?v=3', 'data/sharh-tayyiba.json?v=4', 'data/sharh-durrah.json?v=4', 'data/qurtubi-idx.json?v=8', 'data/jalalayn-idx.json?v=1', 'data/wasit-idx.json?v=3', 'data/adwa-idx.json?v=7', 'data/ibnqayyim-idx.json?v=4', 'data/uthaymin-vols.json?v=2', 'data/uthaymin-idx.json?v=5', 'data/zad-idx.json?v=2', 'data/sharh-jazariyya.json?v=2', 'data/sharh-tuhfa.json?v=1', 'data/sharh-sakhawi.json?v=2', 'bridges.js?v=14', 'myfiles.js?v=16', 'huffaz.js?v=9', 'tafsir.js?v=17', 'kutub.js?v=5', 'tafscan.js?v=126', 'ihalat.js?v=10', 'data/ihalat-adwa.json?v=3', 'data/ihalat-zad.json?v=5', 'data/ihalat-qurtubi.json?v=2', 'data/ibnkathir-idx.json?v=6', 'data/baghawi-idx.json?v=4', 'data/tabari-idx.json?v=6', 'cutter.js?v=87', 'ada.js?v=7', 'durus.js?v=30','himma.js?v=38','hasad.js?v=6','data/adad.json?v=2','wordmap.js?v=53', 'inkmap.js?v=3','hidemap.js?v=35','riwpage.js?v=30', 'taybayan.js?v=4', 'maraji.js?v=7', 'taytab.js?v=5', 'tayfast.js?v=1', 'vec1405.js?v=14', 'riw1405.js?v=35', 'data/riw1405/shuba.json?v=5', 'data/riw1405/gtxt.json?v=1', 'data/riw1405/qalun-qs.json?v=3', 'data/riw1405/qalun-ts.json?v=3', 'data/riw1405/qalun-ql.json?v=3', 'data/riw1405/qalun-tl.json?v=3', 'fonts/riw/duri_abi_amr.woff2?v=1', 'fonts/riw/shuba.woff2?v=1','mushafs.js?v=48','ulama.js?v=5', 'bayoumi.js?v=8','data/mushafs.json?v=7','data/meta.json?v=1', 'data/talks.json?v=10', 'data/shuruh.json?v=2', 'data/amer.json?v=1', 'data/suwaid.json?v=2', 'data/saber.json?v=1', 'data/stops.json?v=1', 'data/library.json?v=9', 'data/hafs-p.json?v=1', 'hafs.js?v=1', 'far.js?v=2', 'data/extra.json?v=1', 'data/layout1405.json?v=1', 'data/markers.json?v=1', 'data/banners.json?v=1', 'morph.js?v=12', 'bahth.js?v=3', 'fawaid.js?v=42', 'data/minshawi.json?v=1', 'mutun.js?v=8', 'data/mutun-en.json?v=1', 'data/mutun/khaqaniyya.json?v=7', 'data/mutun/salsabil.json?v=7', 'data/sharh-khaqaniyya.json?v=2','jam.js?v=78','data/jam.json?v=24', 'waqf.js?v=15', 'kull.js?v=5', 'data/kull.json?v=1','data/waqf.json?v=10', 'data/jamk.json?v=21', 'tfdb.js?v=2', 'markaz.js?v=6', 'pubreadings.js?v=2', 'maani.js?v=3', 'hamish.js?v=2', 'data/hamish/hafs.json?v=1', 'data/hamish/shuba.json?v=1', 'data/hamish/qalun-ts.json?v=1', 'data/hamish/qalun-tl.json?v=1', 'data/maani.json?v=2', 'data/jambooks.json?v=7', 'data/boxes-taj.json?v=2', 'data/layouttaj.json?v=1', 'ui2.js?v=89', 'fill.js?v=20', 'shafii.js?v=13', 'data/shatibiyya-times.json?v=1', 'data/mutun/shatibiyya.json?v=7', 'data/mutun/durrah.json?v=7', 'data/mutun/tayyiba.json?v=7', 'data/mutun/jazariyya.json?v=7', 'data/mutun/tuhfa.json?v=7', 'infer-worker.js?v=9',
  ...(Promise.withResolvers && URL.parse ? ['pdfjs/pdf.min.mjs?v=1', 'pdfjs/pdf.worker.min.mjs?v=1'] : ['pdfjs/legacy/pdf.min.mjs?v=1', 'pdfjs/legacy/pdf.worker.min.mjs?v=1']),   // the reader of PDF files: every saved mushaf and book is opened by it, without a connection too
  'ort/ort.wasm.min.js?v=1311', 'ort/ort-wasm-simd-threaded.mjs?v=1311', 'ort/ort-wasm-simd-threaded.wasm?v=1311', 'fonts/amiri-quran.woff2'];
// every file is fetched fresh from the site (never from the browser's own HTTP cache), so a new version never keeps an old file; and «no-store», so that the browser does not lay a second copy of it in that cache (24 MB and more on the phone, found Dec 31)
// a versioned file already on the phone is not downloaded again (the 15 MB engine and the 7 MB mushaf text came down on every update before)
const isV = u => /[?&]v=/.test(u.search);
// a network that wants its own sign-in page first, or a site under repair, answers any address with a page of words and «200»: laid down once as a sound, a page of the
// mushaf or a script, it stayed in that file's place for good. No file of the program but its .html pages is text/html
const wrong = (r, url) => /text\/html/i.test(r.headers.get('content-type') || '') && !/(\/|\.html)$/.test(new URL(url, self.registration.scope).pathname);
// A new version arrives whole or not at all (his report Dec 22: the sheet showed new styles with an old script on a slow line).
// The page and every versioned file it names are saved together in this version's caches before it takes over; if any of them
// cannot be fetched, this version is not installed and the old one keeps working whole, and the browser tries again later.
// The versions are read from index.html itself, so the page and its files always match even if the list below lags behind.
const refsOf = html => [...html.matchAll(/(?:src|href)="([^"\/:#][^"]*\?v=\d+)"/g)].map(m => m[1]);
// a full store must never keep a new version out (found Dec 22: every update ended «redundant» with QuotaExceededError while mushaf
// pages were being saved in the background): what an unfinished update left is cleared, then the pages saved last, farthest from
// where he reads, make room a few at a time; they are saved again later by themselves. With none of these left: the sheikhs' ayat heard
// once, then the sharp pages and the page fonts, which also come again when they are asked for. Never what he saved himself (the recitations
// of rec-v1, his own pages in own-v1), nor the fonts and the reader of his PDF files that are in MEDIA
const ROOM = [[PAGES, /./], [MEDIA, /^https:\/\/everyayah\.com\//], [STATIC, /\/(data\/m5|fonts\/qcf)\/b?\d+\./]];
// On a phone short of room or of memory (phone.js says which) the large files that are seldom opened, the engine's runtime first of all, are kept pressed as they
// were sent, and opened as they are read: about 18 MB less on the phone (his ask Dec 25 2026: «ليس فيها ذاكرة ... تخزين كفاية»). The mark stays, so the next versions are kept so too
// Since Dec 31 2026 (his ask: «تخلي الحاجات الاساسية خفيفة جدا جدا جدا») every file of the program that can be pressed is pressed there, the scripts and the page itself too: 11 MB instead of 19.
// Pictures, fonts and the mushaf pages (.bin) are pressed already
const PACK = '/__pack', BIG = /\/([^/?]+\.(mjs|json|svg|wasm|html|webmanifest)(\?|$)|$)/, canPack = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
const packed = async st => canPack && !!(await st.match(PACK));
async function press(r) { const t = r.headers.get('content-type') || '', b = await r.blob(); if (b.size < 1500) return new Response(b, { headers: { 'content-type': t } }); return new Response(await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob(), { headers: { 'content-type': t, 'x-gz': '1' } }); }
const opened = r => r && r.headers.get('x-gz') ? new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { status: 200, headers: { 'content-type': r.headers.get('content-type') || '' } }) : r;
async function pressAll() { const st = await caches.open(STATIC); if (!canPack) return; if (!(await st.match(PACK))) await st.put(PACK, new Response('1'));
  for (const c of [st, await caches.open(SHELL)]) for (const k of await c.keys()) { if (!BIG.test(k.url)) continue; const r = await c.match(k); if (!r || r.headers.get('x-gz')) continue; try { const p = await press(r); if (p.headers.get('x-gz')) await c.put(k, p); } catch (e) { return; } } }
self.addEventListener('message', e => { if (e.data && e.data.t === 'pack') e.waitUntil(pressAll()); });
async function putRoom(c, url, r) {
  for (let n = 0; ; n++) { try { await c.put(url, r.clone()); return; } catch (err) { if (!/quota|UnknownError/i.test(String(err && err.name) + err) || n > 40) throw err;   // a full store also shows as «UnknownError: Unexpected internal error» (seen Dec 23)
   
    if (!n) { await caches.delete('mus-prep-v1'); await caches.delete('own-v1');   // the pages of the 1405 scan, taken out of the program Dec 24
      for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL && !(await (await caches.open(k)).match(new URL('index.html', self.registration.scope).href))) await caches.delete(k); continue; }
    let left = 25; for (const [k, re] of ROOM) { if (!left || !(await caches.has(k))) continue; const p = await caches.open(k), L = (await p.keys()).filter(q => re.test(q.url)).slice(-left); for (const q of L) await p.delete(q); left -= L.length; }
    if (left === 25) { if (!FIRST || !(await noEngine())) throw err; } } }
}
// the first time, on a phone with room for the program or for the listening engine but not for both, the program comes first: it opens without a line, and the engine is asked for when there is room
let FIRST = false; const noEngine = () => new Promise(ok => { const q = indexedDB.open('musahhih'); q.onerror = () => ok(false); q.onupgradeneeded = () => q.transaction.abort(); q.onsuccess = () => { const db = q.result; try { const t = db.transaction('f', 'readwrite'), S = t.objectStore('f'), R = IDBKeyRange.bound('model', 'model~'); let n = 0; S.count(R).onsuccess = e => { n = e.target.result; if (n) S.delete(R); }; t.oncomplete = () => { db.close(); ok(n > 0); }; t.onerror = t.onabort = () => { db.close(); ok(false); }; } catch (e) { db.close(); ok(false); } }; });
self.addEventListener('install', e => { e.waitUntil((async () => { const add = []; try {
  // while the site is changing over, one of its servers can still answer with the version before: it was then installed over the newer one, the newer one over it
  // again, and the page reloaded into each in turn until it stopped answering (seen Dec 24, v956 and v957). A version older than one already saved whole is never installed
  for (const k of await caches.keys()) { const m = /^shell-v(\d+)$/.exec(k); if (m && +m[1] > +SHELL.slice(7) && await (await caches.open(k)).match(new URL('index.html', self.registration.scope).href)) throw new Error('older than ' + k); }
  const sh = await caches.open(SHELL), st = await caches.open(STATIC), base = self.registration.scope;
  // each file is read to its end as it arrives, and asked for again if the line breaks: answers left unread while the others came
  // were cut by the network («Cache.put() encountered a network error», every first install in the test browser, Dec 22)
  // While the site is changing over, a new address can still answer with the old file, and it was then kept under the new address (seen Dec 24: fawaid.js?v=42
  // held the text of v=24). All files of one publishing carry its time, so a file older than this sw.js is asked for again, for a minute at most
  // a browser does not say how full the phone is, so a first install is always pressed: with the files as they are it asked for 40 MB at once, and a nearly full phone never kept the program (Dec 31)
  let PK = await packed(st); const none = !(await caches.keys()).some(k => k.startsWith('shell-') && k !== SHELL); if (!PK && canPack) { let left = Infinity; try { const e = await navigator.storage.estimate(); left = e.quota - e.usage; } catch (err) {} if (none || (navigator.deviceMemory || 8) <= 2 || left < 6e8) { try { await st.put(PACK, new Response('1')); } catch (err) {} PK = true; } }
  // the very first time, the files that the page itself has just brought are taken from what the browser holds, not brought a second time over a slow line; one older than this version is asked for again
  const first = FIRST = none;
  let born = 0; const t0 = Date.now(); try { const r = await fetch(new Request(new URL('sw.js?s=' + SHELL, base).href, { cache: 'no-store' })), x = await r.text(); if (x.includes("'" + SHELL + "'")) born = Date.parse(r.headers.get('last-modified') || '') || 0; } catch (err) {}
  const get = async href => { for (let n = 0, again = 0, held = first && /[?&]v=\d+$/.test(href); ; n++) { try { const r = await fetch(/ort-wasm|hafs-p\.json/.test(href) || held ? href : new Request(href + (again ? (href.includes('?') ? '&' : '?') + 'b=' + again : ''), { cache: 'no-store' })); if (r.status !== 200 || wrong(r, href)) { const e = new Error(r.status + ' ' + href); e.http = 1; throw e; }
    if (born && !/ort-wasm|hafs-p\.json/.test(href)) { const lm = Date.parse(r.headers.get('last-modified') || ''); if (held) { held = false; if (!lm || lm < born - 45e3) { n = -1; continue; } } if (lm && lm < born - 45e3 && Date.now() - t0 < 6e4) { await new Promise(q => setTimeout(q, 4000)); again++; n = -1; continue; } }
    const b = await r.blob(), t = r.headers.get('content-type'); return new Response(b, { status: 200, headers: t ? { 'content-type': t } : {} }); }
    catch (err) { if (err.http || n > 2) { if (!err.http) throw new Error(err.name + ' ' + err.message + ' ' + href); throw err; } await new Promise(s => setTimeout(s, 1500 * (n + 1))); } } };
  // while a new version is being put on the site, sw.js can arrive new and index.html still old: the new version was then saved with the old page, and stayed so
  // (seen Dec 24, v911). The page is asked for at an address of this version's own, and again for half a minute while a file in it is older than in CORE
  const coreV = new Map(CORE.filter(u => /\?v=\d+$/.test(u)).map(u => u.split('?v='))), older = h => refsOf(h).some(u => { const [f, v] = u.split('?v='); return +v < +(coreV.get(f) || 0); });
  let page, html; for (let n = 0; n < 7; n++) { if (n) await new Promise(r => setTimeout(r, 5000)); page = await get(new URL('index.html?sw=' + SHELL + '-' + n, base).href); html = await page.clone().text(); if (!older(html)) break; }
  if (!refsOf(html).length) throw new Error('not the page');
  const fromPage = refsOf(html), paths = new Set(fromPage.map(u => u.split('?')[0]));
  const list = [...new Set(CORE.filter(u => !paths.has(u.split('?')[0]) && u !== 'index.html' && u !== './').concat(fromPage))];
  const got = [];
  // a versioned file is kept the moment it arrives, so an install cut short goes on from there the next time
  await Promise.all(list.map(async u => { const url = new URL(u, base).href, v = isV(new URL(url));
    if (v && await st.match(url)) return; let r = await get(url); if (PK && BIG.test(url)) r = await press(r);
    if (v) { await putRoom(st, url, r); add.push(url); } else got.push([url, r]); }));
  for (const [url, r] of got) await putRoom(isV(new URL(url)) ? st : sh, url, r);
  if (PK) page = await press(page); await putRoom(sh, new URL('index.html', base).href, page); if (!PK) await putRoom(sh, new URL('./', base).href, page);   // pageFirst looks for index.html first: where room is short one copy of the page is enough
  await self.skipWaiting();
  } catch (err) { try { await caches.delete(SHELL); } catch (_) {}   // a half-made cache is removed; the reason is kept for swcheck.html and for «تحديث البرنامج», in the room of this attempt's own files if there is no other
    for (let n = 0; n < 2; n++) try { const lg = await caches.open('sw-log'); await lg.put(new Request('/sw-log/' + SHELL), new Response(new Date().toISOString() + ' ' + SHELL + ' install failed: ' + (err && (err.name + ' ' + err.message) || err))); break; } catch (_) { try { const st = await caches.open(STATIC); for (const u of add) await st.delete(u); } catch (_) {} }
    throw err; }
})()); });
// old copies of a versioned file are removed only once the new version has taken over (the old version may still need them until then)
self.addEventListener('activate', e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL) await caches.delete(k);
  const sh = await caches.open(SHELL), st = await caches.open(STATIC), keep = new Map();
  const pg = await sh.match(new URL('index.html', self.registration.scope).href);
  const want = CORE.concat(pg ? refsOf(await opened(pg).text()) : []);
  for (const u of want) { const url = new URL(u, self.registration.scope); if (isV(url)) keep.set(url.pathname, url.href); }
  for (const k of await st.keys()) { const ku = new URL(k.url), w = keep.get(ku.pathname); if (w && w !== ku.href) await st.delete(k); }
  for (const u of ['data/hafs.json']) for (const k of await st.keys()) if (new URL(k.url).pathname === new URL(u, self.registration.scope).pathname) await st.delete(k);   // no longer used: its place was taken by hafs-p.json
  // the files fetched only when needed (gharib-*, nt-*, …) are not in the lists above: of each, only the newest copy stays
  const best = new Map(), num = x => +x.searchParams.get('v') || 0; for (const k of await st.keys()) { const x = new URL(k.url); if (!(best.get(x.pathname) >= num(x))) best.set(x.pathname, num(x)); }
  for (const k of await st.keys()) { const x = new URL(k.url); if (!keep.has(x.pathname) && num(x) < best.get(x.pathname)) await st.delete(k); }
  await caches.delete('sw-log');   // this version is in place: why an earlier try failed is no longer of use
  await self.clients.claim();
})()); });
const isPage = u => /\/(musahhih\/pages|assets\/mushaf_pages)\/\d+\.(png|jpg)$/.test(u.pathname);
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.status === 200 && !wrong(r, req.url)) c.put(req, r.clone()).catch(() => {}); return r;
}
// the program's files: from the phone at once. Every change of the program changes SHELL above, so a new version brings a new
// cache filled with the new files; an old file is never shown with a new version. A file missing offline falls back to any saved copy.
// connected, and nothing answers: after 30 seconds without a byte the file is given up, so that the window says so instead of «جارٍ التحميل» without end
async function ask(url) { const a = new AbortController(); let t = 0; const alive = () => { clearTimeout(t); t = setTimeout(() => a.abort(), 30000); }; alive(); let r; try { r = await fetch(url, { cache: 'no-store', credentials: 'same-origin', signal: a.signal }); } catch (e) { clearTimeout(t); throw e; }
  if (!r.body || typeof TransformStream === 'undefined') { clearTimeout(t); return r; }
  return new Response(r.body.pipeThrough(new TransformStream({ transform(x, c) { alive(); c.enqueue(x); }, flush() { clearTimeout(t); } })), { status: r.status, statusText: r.statusText, headers: r.headers }); }
async function shellFirst(req) {
  const v = isV(new URL(req.url)), c = await caches.open(v ? STATIC : SHELL), hit = await c.match(req.url); if (hit) return opened(hit);
  try { const r = await ask(req.url); if (wrong(r, req.url)) throw new TypeError('not this file'); if (r.status === 200) { const k = r.clone(); (async () => { try { await c.put(req.url, BIG.test(req.url) && await packed(await caches.open(STATIC)) ? await press(k) : k); } catch (e) {} })(); } return r; }
  catch (e) { const old = await caches.match(req, { ignoreSearch: true }); if (old) return opened(old); throw e; }
}
// the page itself: always this version's own saved copy, so it matches the scripts saved with it (a new version is fetched in the
// background by the browser and takes over whole); the network only on the very first visit, before anything is saved
async function pageFirst(req) {
  const c = await caches.open(SHELL), base = self.registration.scope;
  const saved = await c.match(new URL('index.html', base).href) || await c.match(new URL('./', base).href);
  return saved ? opened(saved) : networkFirst(req, SHELL);
}
// the encyclopedia is one of this version's own files: its saved copy is shown at once, whatever ayah its address names
async function otherPage(req) { const u = new URL(req.url), c = await caches.open(SHELL); return /mawsua\.html$/.test(u.pathname) && opened(await c.match(u.origin + u.pathname)) || networkFirst(req, SHELL); }
async function networkFirst(req, name) {
  const c = await caches.open(name);
  try { const r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) { const k = r.clone(); (async () => { try { if (/\?v=\d/.test(await k.clone().text())) await c.put(req, k); } catch (e) {} })(); return r; }   // only a page of the program is kept: the sign-in page of a network stayed as the program itself
    const old = await c.match(req) || await c.match(req, { ignoreSearch: true }); return opened(old) || r; }   // a failed or half-published update never replaces a working copy
  catch (e) { const hit = await c.match(req) || await c.match(req, { ignoreSearch: true }); if (hit) return opened(hit); throw e; }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  // a newer version is waiting to take over: this one answers no more background requests (the pages saved for offline, pictures,
  // sounds), so its last requests end and the new version takes over at once, instead of waiting behind saving that never stops
  if (self.registration.waiting && req.mode !== 'navigate' && new URL(req.url).origin !== location.origin) return;   // the program's own files still come from the device
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (/\.onnx(\.gz)?$/.test(u.pathname)) return;   // the listening engine is kept in the program's own store (IndexedDB), never here a second time
    if (u.pathname.includes('/__lib/')) return;   // a saved library book: the Android app serves it from the phone itself
    if (isPage(u)) { e.respondWith(cacheFirst(req, PAGES)); return; }
    if (/\/(index\.html)?$/.test(u.pathname)) { e.respondWith(pageFirst(req)); return; }
    if (req.mode === 'navigate') { e.respondWith(otherPage(req)); return; }   // the program's other pages (the encyclopedia, the test pages) are themselves, never the main page in their place
    e.respondWith(shellFirst(req)); return;
  }
  // a reciter's ayah and tafsir text: kept once heard or read
  if (u.host === 'iiif.archive.org') { e.respondWith(cacheFirst(req, PAGES)); return; }   // the front leaves of the 1405H volume, and pages of other mushafs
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
