// مُصحِّح التلاوة — «وقفات وتدبر» لكل آية، على نحو أقسام تطبيق «تدارس القرآن»: وقفات تدبرية، وبلاغة ولطائف، وأحكام، وموضوعات.
// المصدر: بيانات «الموسوعة القرآنية» (Quranpedia، quranpedia.net، مركز أصول) في ملفها الرسمي notes.json.gz، وهي تبيح استعمالها
// داخل التطبيقات (ونذكرها مع ذلك، ونربط كل وقفة بصفحتها هناك). يُنزَّل الملف أول مرة على الجهاز ويُحفظ فيه، فيعمل بعد ذلك دون إنترنت.
// لا يُخزَّن شيء من نصوصها في هذا المستودع. وكل وقفة تُعرض باسم كاتبها أو كتابها كما في المصدر.
// وقسم «وجدان العلي» مصدره data/wijdan.json: مقتطفات من كلماته المنشورة في «كلم الطيب» ومقاطع دروسه في «الطريق إلى الله» وأرشيف
// الإنترنت (مشغّل بلا إعلانات)، ولا تُربط كلمة أو مقطع بآية إلا إذا ذكرها هو بنصها أو كانت عنوان المقطع. والمقاطع تُشغَّل من مواقعها ولا تُنسخ هنا.
window.Tadabbur = (() => {
  'use strict';
  const URL_ = 'https://quranpedia.net/dumps/notes.json.gz', CACHE = 'tadabbur-v1';
  const C = () => window.MushafCtx;
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  // أسماء الأقسام كما تُعرض، وترتيبها
  const WC = 99, CAT = { 99: 'وجدان العلي', 21: 'وقفات تدبرية', 12: 'البلاغة واللطائف', 8: 'الأحكام والآداب', 20: 'الموضوعات', 17: 'القصص', 15: 'الأمثال', 10: 'المناسبات', 11: 'أسباب النزول', 6: 'المشكل', 13: 'الأساليب', 16: 'المبهمات' };
  const ORDER = [99, 21, 12, 8, 17, 15, 10, 11, 20, 6, 13, 16];
  let IDX = null, KEYS = null, LOADING = null, VERSION = '', TOTAL = 0;

  async function raw(onp) {
    let res = null;
    try { const c = await caches.open(CACHE); res = await c.match(URL_); if (!res) { const r = await fetch(URL_); if (!r.ok) throw new Error('http ' + r.status); await c.put(URL_, r.clone()); res = r; } }
    catch (e) { if (!res) { const r = await fetch(URL_); if (!r.ok) throw e; res = r; } }
    if (onp) onp('جارٍ فتح الوقفات…');
    const buf = await res.arrayBuffer(), u = new Uint8Array(buf); if (u[0] !== 0x1f || u[1] !== 0x8b) return new TextDecoder().decode(buf);
    if (typeof DecompressionStream === 'undefined') throw new Error('old');
    try { return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
    catch (e) { try { await (await caches.open(CACHE)).delete(URL_); } catch (x) {} throw e; }
  }
  // حروف العرض المتصلة (ﻟﻮ) إلى حروفها العادية، وتنظيف المسافات
  const clean = s => String(s || '').replace(/[\uFB50-\uFDFF\uFE70-\uFEFF]+/g, m => m.normalize('NFKC')).replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  const norm = s => String(s || '').normalize('NFKC').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function load(onp) {
    if (IDX) return Promise.resolve(IDX); if (LOADING) return LOADING;
    LOADING = raw(onp).then(t => { const j = JSON.parse(t); VERSION = (j.license && j.license.version) || ''; const m = new Map(); let n = 0;
      for (const e of j.data || []) { const seen = new Set(), L = [];
        for (const x of e.notes || []) { const txt = clean(x.ar_note); if (!txt) continue; const key = norm(txt).slice(0, 160); if (seen.has(key)) continue; seen.add(key);
          const cat = x.category && x.category.id || 0, au = clean(x.author || ''), bk = x.book && (x.book.name || x.book.title) || '';
          L.push({ id: x.id, t: txt, au: /^بدون مصدر$/.test(au) ? '' : au, bk: clean(bk), c: cat, img: x.images || [], yt: x.youtube || [], web: x.websites || [] }); n++; }
        // المتقاربة في كلماتها (نفس الوقفة بصياغتين) تُعرض مرة واحدة
        const sets = L.map(x => new Set(norm(x.t).split(' ').filter(w => w.length > 1)));
        for (let i = L.length - 1; i > 0; i--) for (let j = 0; j < i; j++) { if (L[j].c !== L[i].c) continue; const A = sets[i], B = sets[j]; let k = 0; for (const w of A) if (B.has(w)) k++; if (A.size && k / Math.min(A.size, B.size) >= 0.8) { L.splice(i, 1); sets.splice(i, 1); n--; break; } }
        // من له اسم أو كتاب أولًا
        L.sort((p, q) => (!!(q.au || q.bk)) - (!!(p.au || p.bk)));
        if (L.length) m.set(e.surah + ':' + e.ayah, L); }
      IDX = m; TOTAL = n; return m; }).catch(e => { LOADING = null; throw e; });
    return LOADING;
  }
  // كلمات الشيخ وجدان العلي ومقاطعه: «سورة:آية» ← عناصرها، المقاطع أولًا
  let WJ = new Map(), WLOAD = null;
  function wload() { return WLOAD || (WLOAD = fetch('data/wijdan.json?v=5').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { const m = new Map(), add = (x, o) => { for (const k of x.k) { if (!m.has(k)) m.set(k, []); m.get(k).push(o); } };
      for (const v of j.v) add(v, { id: 'wv' + v.i, c: WC, v, t: '«' + v.n + '»', au: 'وجدان العلي', bk: '', web: v.p });
      for (const t of j.t) add(t, { id: 'wt' + t.i, c: WC, w: 1, t: t.t, au: 'وجدان العلي', bk: '', web: 'https://kalemtayeb.com/hekam/' + t.s });
      WJ = m; return m; }).catch(e => { WLOAD = null; return WJ; })); }
  const wijdan = async (s, a) => (await wload()).get(s + ':' + a) || [];
  const all = k => (WJ.get(k) || []).concat(IDX && IDX.get(k) || []);
  const ready = () => !!IDX;
  async function forAyah(s, a) { const m = await load(); return m.get(s + ':' + a) || []; }
  const count = (s, a) => IDX ? all(s + ':' + a).length : null;

  // ---------- العرض ----------
  const CSS = `
.tdb .ay{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:26px;line-height:2;color:var(--ink);background:#f7fbf8;border:1px solid #dbeadf;border-radius:12px;padding:8px 12px;margin:4px 0 10px}
.tdb .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
.tdb .chips button{font:inherit;font-size:15px;padding:6px 12px;border-radius:20px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35}
.tdb .chips button[aria-pressed=true]{background:var(--green);color:#fff;border-color:var(--green)}
.tdb .card{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 10px;background:#fff}
.tdb .card .tx{font-size:18px;line-height:1.95;white-space:pre-wrap;color:var(--ink)}
.tdb .card .by{font-size:14px;color:var(--soft);margin-top:6px}
.tdb .card .acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tdb .card .acts button,.tdb .card .acts a{font:inherit;font-size:14px;padding:5px 10px;border-radius:10px;border:1px solid #d6e3da;background:#fff;color:#1d3b28;text-decoration:none}
.tdb .card .acts .on{background:#fff6d8;border-color:#e6cf7a}
.tdb .card img:not([data-r]){max-width:100%;border-radius:10px;margin-top:8px}
.tdb .card video{display:block;width:100%;max-height:62vh;border-radius:10px;background:#f4faf6}
.tdb .card .vt{font-size:20px;font-weight:600;color:#1f5f35;line-height:1.7}
.tdb .card .play{font:inherit;font-size:17px;padding:10px 16px;border-radius:12px;border:0;background:var(--green);color:#fff;margin-top:8px}
.tdb .pgc{border:0;padding:0}
.wjb>div,.tdb .card{scroll-margin-top:10px}
.wjb .vt{font-size:19px;font-weight:600;color:#1f5f35;line-height:1.7}
.wjb .play{font:inherit;font-size:18px;width:100%;min-height:48px;box-sizing:border-box;text-align:center;padding:10px 16px;border-radius:12px;border:0;background:var(--green);color:#fff;margin:4px 0 8px}
.wjb video{display:block;width:100%;max-height:56vh;border-radius:10px;background:#f4faf6;margin:4px 0 8px}
.wjb .wtx{white-space:pre-wrap}
.tdb .wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:4px;margin-top:6px}
.tdb .wgrid button{font:inherit;font-size:14px;min-height:0;padding:3px 1px;border-radius:9px;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28;white-space:nowrap;overflow:hidden}
.tdb .row .play{font-size:16px;padding:8px 14px;border-radius:12px;border:0;background:var(--green);color:#fff}
.tdb .wsur{margin:0 0 8px;line-height:2.3}
.tdb .wsur button{font:inherit;font-size:15px;min-width:38px;padding:4px 9px;margin:2px;border-radius:10px;border:1px solid #cfe3d6;background:#fff;color:#1d3b28}
.tdb .wsur button.vid{background:#eaf5ee;border-color:#8cc2a0}
.tdb .src{font-size:13px;color:var(--soft);margin-top:14px;line-height:1.8}
.tdb .mine textarea{font:inherit;font-size:17px;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px}
.tdb .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.tdb .row input[type=search]{font:inherit;font-size:17px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;flex:1 1 200px}
.tdb .pl{border-bottom:1px solid var(--line);padding:9px 2px;cursor:pointer;display:flex;justify-content:space-between;gap:8px}
.tdb .pl b{font-weight:600}
.tdb .pgx .pl{padding:3px 2px;min-height:38px;align-items:center}.tdb .two .pgx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 14px}.tdb details>div{padding:0 10px 6px}.tdb .two2{flex-wrap:nowrap}.tdb .tri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.tdb .tri .sec{margin:0}.tdb .two2 .sec,.tdb .tri .sec{flex:1 1 0;padding:5px 8px;font-size:15px;line-height:1.4}
.tdb mark{background:#fff2c2;color:inherit;border-radius:4px}`;
  let styled = false;
  function style() { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); try { window.Adawat && Adawat.style && Adawat.style(); } catch (e) {} }
  function dialog() { style(); let d = document.getElementById('tdbD');
    if (!d) { d = document.createElement('dialog'); d.id = 'tdbD'; d.className = 'idx wd adw tdb'; d.setAttribute('aria-label', 'وقفات وتدبر');
      d.innerHTML = '<div class="top"><b>وقفات وتدبر</b><button class="x">إغلاق</button></div><div class="bd"></div>';
      d.querySelector('.x').onclick = () => d.close(); document.body.appendChild(d); d.addEventListener('click', onClick); d.addEventListener('close', () => { keepMine(); for (const v of d.querySelectorAll('video')) stop(v); }); }
    return d; }
  function show(d) { try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute('open', ''); } d.querySelector('.bd').scrollTop = 0; }
  const NUM = n => n === 1 ? 'وقفة واحدة' : n === 2 ? 'وقفتان' : AR(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' وقفات' : ' وقفة'), AYN = n => AR(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' آيات' : ' آية');
  const failBox = e => '<div class="anote">' + (e && e.message === 'old' ? 'يحتاج هذا القسم إلى تحديث ' + (window.MusahhihLib ? 'Android System WebView من المتجر' : 'المتصفح') + '.' : 'تعذّر تنزيل الوقفات الآن. تأكد من الاتصال بالإنترنت.<br><button type="button" class="sec" style="margin-top:8px" data-t="again">أعد المحاولة</button>') + '</div>';
  const name = s => (C() && C().D().names[s - 1]) || '';
  // the ayah's number is the open mushaf's own, with Hafs's beside it where they differ (index.html, AYN); two of Hafs's ayat may be one ayah in it
  const num = a => C().num ? C().num(a) : a.a, place = (s, a) => C().place ? C().place({ s, a }) : 'سورة ' + name(s) + '، الآية ' + AR(a);
  const FAV = 'mus.tadFav';
  const favs = () => LS.get(FAV, []);
  const isFav = id => favs().some(f => f.id === id);
  function byLine(x) { const p = []; if (x.au) p.push(x.au); if (x.bk && x.bk !== x.au) p.push('من كتاب «' + x.bk + '»'); return p.length ? '— ' + p.join('، ') : '— لم يُذكر قائلها في المصدر'; }
  function media(x) { let h = '';
    for (const i of x.img || []) { const u = typeof i === 'string' ? i : (i && (i.url || i.src || i.link)); if (typeof u === 'string' && /^https:\/\//.test(u)) h += '<img loading="lazy" alt="" src="' + esc(u) + '">'; }
    // the source gives a clip as an address or as a record whose own number stands beside the address
    const yid = v => typeof v !== 'string' ? '' : /^[\w-]{11}$/.test(v) ? v : (v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || '';
    for (const y of x.yt || []) { const id = typeof y === 'string' ? yid(y) : y && typeof y === 'object' ? Object.values(y).map(yid).find(Boolean) : ''; if (id) h += '<div class="acts"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + id + '">▶ مقطع مرئي لهذه الوقفة</a></div>'; }
    return h; }
  // مقطع لا يوجد إلا في يوتيوب: رابط يفتح تطبيق يوتيوب عند ثانيته، ولا يُشغَّل داخل البرنامج أبدًا (لا إعلانات فيه)
  const ytBtn = v => '<a class="play" style="display:inline-block;text-decoration:none" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.y) + (v.s ? '&t=' + v.s + 's' : '') + '">▶ شاهد المقطع في يوتيوب</a>';
  function wcard(x, k) { const acts = '<div class="acts"><button type="button" data-t="fav"' + (isFav(x.id) ? ' class="on">★ محفوظة' : '>☆ احفظها') + '</button>';
    if (x.v) return '<div class="card" data-id="' + esc(x.id) + '" data-k="' + k + '"><div class="vt">' + esc(x.v.n) + '</div><div class="by">— وجدان العلي' + (x.v.r ? '، من «' + esc(x.v.r) + '»' : '') + '</div><div class="vbox">' + (x.v.y ? ytBtn(x.v) : '<button type="button" class="play" data-t="play">▶ شاهد المقطع' + dur(x.v) + '</button>') + '</div>'
      + acts + (x.v.y ? '' : '<a target="_blank" rel="noopener" href="' + esc(x.web) + '">صفحته في المصدر</a>') + '</div></div>';
    return '<div class="card" data-id="' + esc(x.id) + '" data-k="' + k + '"><div class="tx">' + esc(x.t) + '</div><div class="by">— وجدان العلي</div>' + acts + '<button type="button" data-t="copy">نسخ</button><button type="button" data-t="img">مشاركة صورة</button>'
      + '<a target="_blank" rel="noopener" href="' + esc(x.web) + '">' + (/^…|…$/.test(x.t) ? 'بقية كلامه في المصدر' : 'صفحتها في المصدر') + '</a></div></div>'; }
  // يُشغَّل المقطع في مكانه بضغطة واحدة: من أرشيف الإنترنت مباشرة (u)، فإن تعذّر فمن «الطريق إلى الله» (b)، فإن تعذّرا قيل ذلك صراحة
  function stop(v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }
  function play(box, x, at) { for (const o of document.querySelectorAll('.vbox video')) o.pause();
    box.innerHTML = '<div class="small" role="status">جارٍ فتح المقطع…</div><video controls playsinline autoplay preload="auto"></video>'; const v = box.querySelector('video'), m = box.querySelector('.small'), S = [x.v.u, x.v.b].filter(Boolean);
    let n = -1, ok = false, tm = 0; const next = () => { clearTimeout(tm); if (!v.isConnected || ok) return; if (++n >= S.length) { v.remove();
      box.innerHTML = '<div class="anote">تعذّر فتح المقطع الآن. تأكد من الاتصال بالإنترنت، ثم أعد المحاولة.</div>'; const r = document.createElement('button'); r.type = 'button'; r.className = 'play'; r.textContent = '↻ أعد المحاولة'; r.onclick = e => { e.stopPropagation(); play(box, x, at); }; box.appendChild(r); return; }
      v.src = S[n]; const p = v.play(); if (p && p.catch) p.catch(() => {}); if (n < S.length - 1) tm = setTimeout(() => { if (!v.readyState) next(); }, 20000); };
    v.addEventListener('loadeddata', () => { ok = true; clearTimeout(tm); m.remove(); });
    v.addEventListener('error', () => { if (v.getAttribute('src')) { at = v.currentTime || at; ok = false; next(); } });
    v.addEventListener('loadedmetadata', () => { if (at > 1) v.currentTime = at; box.parentElement.scrollIntoView({ block: 'start' }); });   // انقطع الاتصال في أثنائه: يُكمل من حيث وقف
    // أُغلقت النافذة أو تغيّرت الكلمة أو القسم: يسكت المقطع
    v.addEventListener('timeupdate', () => { if (v.paused || document.fullscreenElement) return; if (!v.isConnected) { v.pause(); v.removeAttribute('src'); v.load(); } else if (!v.getClientRects().length) v.pause(); });
    next(); }
  const dur = v => v.d ? ' (' + AR(v.d) + ')' : '';
  // ما يظهر في لوحة الكلمة: مقاطعه أولًا، كل مقطع يعمل في مكانه بضغطة، وكلماته تحتها
  function wijBox(L, a) { style(); const V = L.filter(x => x.v), W = L.filter(x => x.w), d = document.createElement('div'); d.className = 'tfbox wjb';
    d.innerHTML = '<b>وجدان العلي</b>';
    for (const x of V) { const c = document.createElement('div'); c.innerHTML = '<div class="vt">' + esc(x.v.n) + '</div>' + (V.length > 1 && x.v.r ? '<div class="small">' + esc(x.v.r) + '</div>' : '') + '<div class="vbox">' + (x.v.y ? ytBtn(x.v) : '<button type="button" class="play">▶ شاهد المقطع' + dur(x.v) + '</button>') + '</div>';
      const b = c.querySelector('button.play'); if (b) b.onclick = e => { e.stopPropagation(); play(c.querySelector('.vbox'), x); }; d.appendChild(c); }
    if (W.length) { const t = document.createElement('div'); t.className = 'wtx'; t.textContent = W[0].t; d.appendChild(t); }
    if (W.length > 1 || W.length && /^…|…$/.test(W[0].t)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.textContent = W.length > 1 ? 'كل كلماته عن هذه الآية (' + AR(W.length) + ')' : 'افتحها في «وقفات وتدبر»'; b.onclick = () => open(a, WC); d.appendChild(b); }
    return d; }
  function card(x, k) { if (x.c === WC) return wcard(x, k); const t = esc(x.t);
    return '<div class="card" data-id="' + x.id + '" data-k="' + k + '"><div class="tx">' + t + '</div>' + media(x) + '<div class="by">' + esc(byLine(x)) + '</div>'
      + '<div class="acts"><button type="button" data-t="fav"' + (isFav(x.id) ? ' class="on">★ محفوظة' : '>☆ احفظها') + '</button><button type="button" data-t="copy">نسخ</button><button type="button" data-t="img">مشاركة صورة</button>'
      + (tbook(x) ? '<button type="button" data-t="tpg" data-b="' + tbook(x) + '">تفسيره للآية مصوّرًا</button>' : '')
      + '<a target="_blank" rel="noopener" href="https://quranpedia.net/note/' + x.id + '">صفحتها في المصدر</a></div></div>'; }
  // الكتب المطبوعة التي تؤخذ منها وقفات: تُعرض صفحة الكتاب نفسها عند الآية بحواشيها، والنص المكتوب تحتها لمن أراد نسخه أو حفظه
  const NB = [['fath', /فتح الرحمن/], ['kashf', /كشف المعاني/], ['asrar', /[أا]سرار التكرار/]];
  // ما نُقل من تفسير مصوّر في البرنامج: زرّ يفتح صورة صفحته المطبوعة عند الآية نفسها، والوقفة المكتوبة تبقى فوقها
  const TB = [['ar-tafsir-as-saadi', /السعدي/], ['adwa-al-bayan', /أضواء البيان|الشنقيطي/], ['tafsir-ibn-uthaymeen', /ابن عثيمين/], ['ar-tafsir-ibn-kathir', /ابن كثير/], ['ar-tafseer-al-qurtubi', /القرطبي/], ['ar-tafsir-al-tabari', /الطبري/], ['ar-tafsir-al-baghawi', /البغوي/], ['tafsir-ibn-al-jawzi', /ابن الجوزي/], ['tafsir-ibn-al-qayyim', /ابن القيم/], ['tafsir-al-adawi', /مصطفى (?:بن )?العدوي/]];
  const tbook = x => { if (!window.TafScan) return ''; const w = (x.au || '') + ' ' + (x.bk || ''), b = TB.find(n => n[1].test(w)); return b && TafScan.has(b[0]) ? b[0] : ''; };
  const book = x => { if (!window.TafScan || x.c === WC) return ''; const w = (x.au || '') + ' ' + (x.bk || ''), b = NB.find(n => n[1].test(w)); return b && TafScan.has('nt-' + b[0]) ? b[0] : ''; };
  function cardsOf(L, k) { const done = new Set(); return L.map(x => { const b = book(x); if (!b) return card(x, k); if (done.has(b)) return ''; done.add(b);
    return '<div class="card pgc" data-nt="' + b + '" data-pk="' + k + '"><div class="pgs"></div></div><div class="pgt" hidden>' + L.filter(y => book(y) === b).map(y => card(y, k)).join('') + '</div>'; }).join(''); }
  function pages(root) { for (const c of root.querySelectorAll('.pgc')) { const [s, a] = c.dataset.pk.split(':').map(Number), box = c.querySelector('.pgs'), t = c.nextElementSibling;
    TafScan.fill(box, 'nt-' + c.dataset.nt, s, a).then(r => { if (!c.isConnected) return; if (!r) { c.remove(); t.hidden = false; return; }   // لا موضع لها في فهرس الكتاب: يبقى نصها
      const b = document.createElement('div'); b.className = 'acts'; b.innerHTML = '<button type="button" data-t="typed">النص المكتوب</button>'; c.appendChild(b); if (r.part) t.hidden = false; }); } }
  let CUR = null; // {a, cat, shown}
  const tadarusLink = () => /android/i.test(navigator.userAgent) ? 'https://play.google.com/store/apps/details?id=com.tadarose_quran' : 'https://apps.apple.com/app/id1409992825';
  const wfoot = () => '<div class="src">كلمات وجدان العلي منقولة من موقع «كلم الطيب»، ومقاطعه من «الطريق إلى الله» وأرشيف الإنترنت بلا إعلانات، وما لا يوجد إلا في يوتيوب يُفتح في تطبيقه. وتحتاج المقاطع إلى الإنترنت. ولا يُذكر عند الآية إلا ما ذكرها هو فيه أو كانت عنوان المقطع.</div>';
  const verAr = v => { const m = String(v).match(/^(\d{4})-(\d\d?)-(\d\d?)/); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }) : AR(esc(v)); };
  function foot() { return IDX ? '<div class="src">المصدر: «الموسوعة القرآنية» من مركز أصول، بياناتها ' + (VERSION ? 'بتاريخ ' + verAr(VERSION) + '، ' : '') + 'وفيها ' + AR(TOTAL) + ' وقفة وفائدة لكتّابٍ وكتبٍ مذكورة عند كل وقفة. وتعمل هنا دون إنترنت بعد أول تنزيل.'
    + '<br>ولتطبيق «تدارس القرآن» وقفاتٌ أخرى يكتبها قرّاؤه ولا يتيح نسخها، فيمكنك فتحه من هنا: <a target="_blank" rel="noopener" style="color:#17603a" href="' + tadarusLink() + '">تطبيق تدارس القرآن</a>.</div>' : ''; }
  function setMine(a, v) { try { if (window.Adawat && Adawat.setNote) Adawat.setNote(a, v); else { const M = LS.get('mus.marks', {}), k = a.s + ':' + a.a; M[k] = Object.assign(M[k] || { t: Date.now() }, { note: v.trim(), t: Date.now() }); LS.set('mus.marks', M); } } catch (er) {} }
  function keepMine() { const t = document.getElementById('tdbMine'), a = t && C().idx()[t.dataset.ak]; if (a && t.value.trim() !== ((LS.get('mus.marks', {})[t.dataset.ak] || {}).note || '').trim()) setMine(a, t.value); }
  function mine(a) { const M = LS.get('mus.marks', {}), o = M[a.s + ':' + a.a] || {};
    return '<div class="mine"><h3 style="color:var(--green);margin:14px 0 6px">تدبّري لهذه الآية</h3><textarea rows="3" id="tdbMine" data-ak="' + a.s + ':' + a.a + '" placeholder="اكتب ما وقفت عنده في هذه الآية…">' + esc(o.note || '') + '</textarea>'
      + '<div class="row"><button class="sec" type="button" data-t="mine">احفظ تدبّري</button><span class="small" id="tdbMineOk"></span></div><div class="small">يُحفظ على جهازك، ويظهر أيضًا في «العلامات والملاحظات» وفي الموسوعة.</div></div>'; }
  function render() { keepMine(); const d = dialog(), b = d.querySelector('.bd'), a = CUR.a, L = all(a.s + ':' + a.a);
    const cats = ORDER.filter(c => L.some(x => x.c === c)).concat([...new Set(L.map(x => x.c))].filter(c => !ORDER.includes(c)));
    if (CUR.cat == null || !cats.includes(CUR.cat)) CUR.cat = cats[0];
    const sel = L.filter(x => x.c === CUR.cat), N = Math.min(sel.length, CUR.shown);
    let h = '<div class="small">' + esc(place(a.s, a.a)) + '</div><div class="ay">' + esc(a.u) + (C().bism && C().bism(a) ? '' : ' ﴿' + AR(num(a)) + '﴾') + '</div>';
    if (!L.length) h += !IDX ? '' : '<div class="anote">لا وقفات لهذه الآية في المصدر بعد. ويمكنك أن تكتب تدبّرك أنت أدناه.</div>';
    else h += '<div class="chips">' + cats.map(c => '<button type="button" data-cat="' + c + '" aria-pressed="' + (c === CUR.cat) + '">' + esc(CAT[c] || 'أخرى') + ' (' + AR(L.filter(x => x.c === c).length) + ')</button>').join('') + '</div>'
      + cardsOf(sel.slice(0, N), a.s + ':' + a.a) + (N < sel.length ? '<div class="row"><button class="sec" type="button" data-t="more">اعرض المزيد (' + AR(sel.length - N) + ')</button></div>' : '');
    if (!IDX) h += CUR.fail ? failBox(CUR.fail).replace('تنزيل الوقفات', 'تنزيل بقية الوقفات') : '<div class="small" id="tdbLd">جارٍ تنزيل بقية الوقفات أول مرة (نحو ١٠ ميغابايت)، ثم تبقى على جهازك…</div>';
    h += mine(a) + '<div class="row"><button class="sec" type="button" data-t="prev">الآية السابقة</button><button class="sec" type="button" data-t="next">الآية التالية</button></div>' + (CUR.cat === WC ? wfoot() : foot());
    b.innerHTML = h; pages(b); if (window.Maani) { const m = document.createElement('div'); b.querySelector('.ay').after(m); Maani.fill(m, a, -1, true); } if (window.Lughawi) { const m = document.createElement('div'); (b.querySelector('.chips') || b.querySelector('.anote') || b.querySelector('.ay').nextSibling).before(m); Lughawi.fill(m, a, -1, true); } }
  async function open(a, cat) { if (!a) return; keepMine(); const d = dialog(), b = d.querySelector('.bd'); CUR = { a, cat: cat == null ? null : cat, shown: 15 }; d.querySelector('.top b').textContent = 'وقفات وتدبر'; const me = CUR; await wload(); if (CUR !== me) return;
    /* كلمات وجدان العلي على الجهاز، فتظهر فورًا وتُنزَّل بقية الوقفات وراءها، ولا يُعاد الرسم فوق مقطع يعمل أو تدبّر يُكتب */
    if (!IDX && WJ.has(a.s + ':' + a.a)) { render(); show(d); const again = () => { if (CUR !== me || !d.open || d.querySelector('video') || document.activeElement && document.activeElement.id === 'tdbMine') return; const y = b.scrollTop; render(); b.scrollTop = y; }; load().then(again, e => { me.fail = e || 1; again(); }); return; }
    if (!IDX) { b.innerHTML = '<div class="small" id="tdbLd">جارٍ تنزيل الوقفات أول مرة (نحو ١٠ ميغابايت)، ثم تبقى على جهازك وتعمل دون إنترنت…</div>'; show(d);
      try { await load(t => { const x = document.getElementById('tdbLd'); if (x) x.textContent = t; }); } catch (e) { if (CUR === me) b.innerHTML = failBox(e) + mine(a); return; }
      if (CUR !== me || !d.open) return; }   /* أُغلقت النافذة في أثناء التنزيل: لا تُفتح من نفسها */
    render(); show(d); }
  function step(dir) { const c = C(), ay = c.ayat(), i = ay.indexOf(CUR.a) + dir; if (i < 0 || i >= ay.length || ay[i].s === 0) return; try { c.select(ay[i], true); } catch (e) {} if (!IDX) { open(ay[i], CUR.cat); return; } CUR = { a: ay[i], cat: CUR.cat, shown: 15 }; render(); dialog().querySelector('.bd').scrollTop = 0; }
  // صفحة كاملة: آيات الصفحة بعدد وقفاتها، والبحث في الوقفات كلها، والمحفوظة
  /* السور كلها في شاشة واحدة بلا تمرير، ثم آيات السورة المختارة أو المقاطع المرئية مكانها */
  function openWijdan(sel) { keepMine(); const d = dialog(), b = d.querySelector('.bd'); CUR = null; d.querySelector('.top b').textContent = 'تدبرات وجدان العلي';
    const K = [...WJ].map(([k, L]) => { const [s, a] = k.split(':').map(Number); return { k, s, a, v: L.some(x => x.v) }; }).sort((p, q) => p.s - q.s || p.a - q.a), V = K.filter(x => x.v);
    const ay = (x, nm) => '<button type="button" data-wk="' + x.k + '"' + (x.v ? ' class="vid">▶ ' : '>') + (nm ? esc(name(x.s)) + ' ' : '') + (C().bism && C().bism(x) ? 'البسملة' : AR(num(x))) + '</button>';
    let h;
    if (sel) h = '<div class="row"><button class="rjb" type="button" data-t="wij">رجوع</button><b style="color:#1f5f35">' + (sel === 'v' ? 'الآيات التي لها مقطع مرئي' : 'سورة ' + esc(name(+sel)) + '، اختر الآية') + '</b></div><div class="wsur">' + (sel === 'v' ? V.map(x => ay(x, 1)) : K.filter(x => x.s === +sel).map(x => ay(x))).join('') + '</div>';
    else h = '<div class="row"><button class="play" type="button" style="font:inherit" data-ws="v">▶ المقاطع المرئية (' + AR(V.length) + ')</button><span class="small">أو اختر السورة (' + AYN(K.length) + ')</span></div><div class="wgrid">'
      + [...new Set(K.map(x => x.s))].map(s => '<button type="button" data-ws="' + s + '">' + esc(name(s)) + '</button>').join('') + '</div>';
    b.innerHTML = h + (sel ? wfoot() : ''); show(d); }
  const part = (id, t, on) => '<details class="durS" name="tdbP" id="' + id + '"' + (on ? ' open' : '') + '><summary>' + t + '</summary><div></div></details>';
  async function openPage() { keepMine(); let bad = null; const d = dialog(), b = d.querySelector('.bd'), c = C(); d.querySelector('.top b').textContent = 'وقفات وتدبر'; CUR = null; await wload();
    if (!IDX) { b.innerHTML = '<div class="small" id="tdbLd">جارٍ تنزيل الوقفات أول مرة (نحو ١٠ ميغابايت)، ثم تبقى على جهازك وتعمل دون إنترنت…</div>'; show(d);
      try { await load(t => { const x = document.getElementById('tdbLd'); if (x) x.textContent = t; }); } catch (e) { bad = e || 1; } if (CUR || !d.open || !document.getElementById('tdbLd')) return; }
    const p = c.page(), A = c.ayahsOfPage(p).filter(a => a.s > 0);
    let h = (bad ? failBox(bad) : '<div class="row"><input type="search" id="tdbQ" placeholder="ابحث في الوقفات، مثل: الصبر" aria-label="ابحث في الوقفات كلها"><button class="sec" type="button" data-t="find">ابحث</button></div><div id="tdbR"></div>') + '<div id="tdbL"><div class="row two2">' + (WJ.size ? '<button class="sec" type="button" data-t="wij">تدبرات وجدان العلي ومقاطعه (' + AYN(WJ.size) + ')</button>' : '')
      + (window.Munim ? '<button class="sec" type="button" data-t="mun">دروس د. أحمد عبد المنعم</button>' : '') + (window.Lughawi ? '</div><div class="row tri"><button class="sec" type="button" data-t="lgS">التدبر اللغوي للسامرائي</button><button class="sec" type="button" data-t="lgF">تدبر م. فاضل سليمان</button><button class="sec" type="button" data-t="lgA">تدبر الشيخ سيد العفاني</button><button class="sec" type="button" data-t="lgD">مقاطع فداء الدين يحيى</button><button class="sec" type="button" data-t="lgM">برنامج «مفاتيح القرآن»</button><button class="sec" type="button" data-t="lgE">دروس الشيخ أحمد عصام</button>' : '') + '</div>'
      + part('tdbA', 'آيات الصفحة ' + AR(p) + (A.length > 8 ? '، وعدد وقفات كل آية' : ''), 1);
    /* كل قائمة في شاشة واحدة: الآيات الكثيرة في عمودين، وما زاد فبزر «التالية» */
    const two = A.length > 8, sn = !two || new Set(A.map(a => a.s)).size > 1;
    const rowA = a => { const n = all(a.s + ':' + a.a).length, W = a.u.split(' '); let i = 0, l = 0; while (i < W.length && (l += Adawat.bare(W[i])) <= (two ? sn ? 9 : 14 : 24)) i++; i = i || 1;
      return '<div role="button" class="pl" data-k="' + a.s + ':' + a.a + '"><span><b>' + (sn ? esc(name(a.s)) + ' ' : '') + (C().bism && C().bism(a) ? '' : AR(num(a))) + '</b> <span class="small">' + esc(W.slice(0, i).join(' ')) + (i < W.length ? '…' : '') + '</span></span><span class="small">' + (two ? n || IDX ? AR(n) : '' : n ? NUM(n) : IDX ? 'لا وقفات' : '') + '</span></div>'; };
    const rowF = f => '<div role="button" class="pl" data-k="' + f.k + '" data-fid="' + f.id + '"><span>' + esc(f.t) + '</span><span class="small">' + esc((C().idx()[f.k] ? name(C().idx()[f.k].s) + ' ' + AR(num(C().idx()[f.k])) : f.k)) + '</span></div>';
    const F = favs().reverse(); if (F.length) h += part('tdbF', 'وقفاتك المحفوظة (' + AR(F.length) + ')');
    b.innerHTML = h + (two ? '' : foot()) + '</div>'; show(d);
    const lay = (id, L, row, cls) => { const x = b.querySelector('#' + id); if (!x) return; const R = x.querySelector('div'); R.className = cls || ''; x.ontoggle = () => { R.innerHTML = ''; if (!x.open) return; for (const o of b.querySelectorAll('details')) if (o !== x) o.open = false; b.refit = x._rf = Adawat.pager(d, R, L, row); }; if (x.open) x.ontoggle(); };
    lay('tdbA', A, rowA, two ? 'two' : ''); lay('tdbF', F, rowF);
    const q = b.querySelector('#tdbQ'); if (q) q.onkeydown = e => { if (e.key === 'Enter') find(q.value); }; }
  /* القائمة المفتوحة تُقاس من جديد كلما زاد فوقها سطر أو زال */
  function relay() { const x = document.querySelector('#tdbL details[open]'); if (x && x._rf) { x.closest('.bd').refit = x._rf; x._rf(); } }
  function find(q) { const r = document.getElementById('tdbR'), rest = document.getElementById('tdbL'), d = dialog(); if (!r) return; const nq = norm(q); r.innerHTML = ''; rest.hidden = false; if (nq.length < 2) { relay(); return; } const W = nq.split(' ');
    if (!KEYS) KEYS = [...new Set([...IDX.keys(), ...WJ.keys()])].sort((p, q) => { const [a, b] = p.split(':').map(Number), [c, d] = q.split(':').map(Number); return a - c || b - d; });
    const out = [], seen = new Set(); let cnt = 0;
    for (const k of KEYS) for (const x of all(k)) { const n = x._n || (x._n = norm(x.t)); if (!W.every(w => n.includes(w))) continue; const h = n.slice(0, 120); if (seen.has(h)) continue; seen.add(h); cnt++; out.push([k, x]); }
    const I = C().idx(); if (!out.length) { r.innerHTML = '<div class="small" style="margin:6px 0">لم أجد وقفة فيها: ' + esc(q) + '</div>'; relay(); return; }
    rest.hidden = true; r.innerHTML = '<div class="row"><button class="rjb" type="button" data-t="unf">رجوع</button><span class="small" style="flex:1">' + NUM(cnt) + ' فيها «' + esc(q) + '»، بترتيب المصحف</span></div>'; try { document.activeElement.blur(); } catch (e) {}
    d.querySelector('.bd').refit = Adawat.pager(d, r, out, ([k, x]) => { const a = I[k]; return '<div role="button" class="pl" data-k="' + k + '"><span>' + esc(x.t.length > 140 ? x.t.slice(0, 140).replace(/\s+\S*$/, '') + '…' : x.t) + '</span><span class="small">' + (a ? esc(name(a.s) + ' ' + AR(num(a))) : k) + '</span></div>'; }); }
  async function shareCard(x, a) { const cv = await AyahShare.note(x.t, a, byLine(x)); cv.toBlob(bl => { if (bl) window.GiveFile(bl, 'waqfa-' + a.s + '-' + a.a + '.png', place(a.s, a.a)); }, 'image/png'); }
  function findNote(k, id) { return all(k).find(x => x.id === id); }
  function onClick(e) { const b = e.target.closest('[data-cat],[data-t],[data-wk],[data-ws],.pl'); if (!b) return;
    if (b.dataset.ws) { openWijdan(b.dataset.ws); return; }
    if (b.dataset.wk) { const a = C().idx()[b.dataset.wk]; if (!a) return; try { C().select(a, true); } catch (er) {} open(a, WC); return; }
    if (b.dataset.cat) { CUR.cat = +b.dataset.cat; CUR.shown = 15; render(); return; }
    if (b.classList.contains('pl')) { const a = C().idx()[b.dataset.k]; if (!a) return; try { C().select(a, true); } catch (er) {} open(a); return; }
    const t = b.dataset.t;
    if (t === 'more') { CUR.shown += 30; render(); return; }
    if (t === 'prev' || t === 'next') { step(t === 'next' ? 1 : -1); return; }
    if (t === 'unf') { document.getElementById('tdbR').innerHTML = ''; document.getElementById('tdbL').hidden = false; relay(); return; }
    if (t === 'wij') { openWijdan(); return; } if (t === 'mun') { Munim.list(); return; } if (t === 'lgS' || t === 'lgF' || t === 'lgA' || t === 'lgD' || t === 'lgM' || t === 'lgE') { Lughawi.list(t[2]); return; }
    if (t === 'tpg') { const c = b.closest('.card'), o = c.querySelector('.tpgb'); if (o) { o.remove(); b.textContent = 'تفسيره للآية مصوّرًا'; return; }
      const d = document.createElement('div'), [s, y] = c.dataset.k.split(':').map(Number); d.className = 'tpgb'; c.appendChild(d); b.textContent = 'أخفِ الصورة';
      TafScan.fill(d, b.dataset.b, s, y).then(r => { if (!r && d.isConnected && !d.textContent.trim()) d.innerHTML = '<div class="small">لا موضع مستقلًّا لهذه الآية في صفحات الكتاب.</div>'; }); return; }
    if (t === 'typed') { const y = b.closest('.pgc').nextElementSibling; y.hidden = !y.hidden; b.textContent = y.hidden ? 'النص المكتوب' : 'أخفِ النص المكتوب'; return; }
    if (t === 'find') { const q = document.getElementById('tdbQ'); find(q ? q.value : ''); return; }
    if (t === 'again') { if (CUR) open(CUR.a, CUR.cat); else openPage(); return; }
    if (t === 'mine') { const v = (document.getElementById('tdbMine') || {}).value || ''; setMine(CUR.a, v); const ok = document.getElementById('tdbMineOk'); if (ok) ok.textContent = v.trim() ? 'حُفظ.' : 'حُذف.'; return; }
    const cd = b.closest('.card'); if (!cd) return; const k = cd.dataset.k, id = /^\d+$/.test(cd.dataset.id) ? +cd.dataset.id : cd.dataset.id, x = findNote(k, id), a = C().idx()[k]; if (!x || !a) return;
    if (t === 'play') { play(b.closest('.vbox'), x); return; }
    if (t === 'fav') { let F = favs(); if (F.some(f => f.id === id)) F = F.filter(f => f.id !== id); else F.push({ id, k, t: x.t.length > 120 ? x.t.slice(0, 120).replace(/\s+\S*$/, '') + '…' : x.t, ts: Date.now() }); LS.set(FAV, F); b.outerHTML = '<button type="button" data-t="fav"' + (isFav(id) ? ' class="on">★ محفوظة' : '>☆ احفظها') + '</button>'; return; }
    if (t === 'copy') { const txt = x.t + '\n' + byLine(x) + '\n﴿' + a.u + '﴾ [' + place(a.s, a.a) + ']'; const no = () => { b.textContent = 'تعذَّر النسخ'; }; try { navigator.clipboard.writeText(txt).then(() => { b.textContent = 'نُسخت ✓'; }, no); } catch (er) { no(); } return; }
    if (t === 'img') shareCard(x, a); }
  return { load, ready, forAyah, wijdan, wijBox, count, open, openPage, openWijdan: () => wload().then(() => openWijdan()) };
})();
document.addEventListener('click', e => { const b = e.target.closest('#tdbBtn'); if (!b || !window.MushafCtx || !MushafCtx.ayat) return; Tadabbur.openPage(); });
