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
  const WC = 99;
  let IDX = null, LOADING = null;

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
  /* نقاط كُتبت في المصدر متصلة وبينها «*»: كل نقطة في سطر وحدها، والنجمتان حول كلمة للتوكيد تُحذفان (صورته ١ يناير ٢٠٢٧) */
  const star = s => s.includes('*') ? s.replace(/(\d)\s*\*\s*(?=\d)/g, '$1×').replace(/\(\*+\)/g, '').replace(/(^|[\s(«"،:])\*{1,3}([^\s*](?:[^*\n]{0,120}[^\s*])?)\*{1,3}(?=$|[\s)»"،:؛.!؟])/g, '$1$2').replace(/(^|[\s.،؛:!؟)»﴾\]}…])[ \t]*\*+[ \t]*(?=[^\s*])/g, (m, c) => c.trim() + '\n• ').replace(/\*+/g, '').replace(/[ \t]*\n\s*/g, '\n').trim().replace(/^• ([^•]*)$/, '$1') : s;
  const pts = s => { s = star(s); return s.includes('•') || (s.match(/(?:^|[\s).])- ?(?=\S)/g) || []).length < 3 ? s : s.replace(/(^|[\s).])[ \t]*- ?(?=\S)/g, (m, c) => (c.trim() ? c : '') + '\n• ').replace(/[ \t]*\n\s*/g, '\n').trim(); };   // والشرطة بين ثلاث نقاط فأكثر كذلك
  const norm = s => String(s || '').normalize('NFKC').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function load(onp) {
    if (IDX) return Promise.resolve(IDX); if (LOADING) return LOADING;
    LOADING = raw(onp).then(t => { const j = JSON.parse(t); const m = new Map();
      for (const e of j.data || []) { const seen = new Set(), L = [];
        for (const x of e.notes || []) { const txt = pts(clean(x.ar_note)); if (!txt) continue; const key = norm(txt).slice(0, 160); if (seen.has(key)) continue; seen.add(key);
          const cat = x.category && x.category.id || 0, au = clean(x.author || ''), bk = x.book && (x.book.name || x.book.title) || '';
          L.push({ id: x.id, t: txt, au: /^بدون مصدر$/.test(au) ? '' : au, bk: clean(bk), c: cat, img: x.images || [], yt: x.youtube || [], web: x.websites || [] }); }
        // المتقاربة في كلماتها (نفس الوقفة بصياغتين) تُعرض مرة واحدة
        const sets = L.map(x => new Set(norm(x.t).split(' ').filter(w => w.length > 1)));
        for (let i = L.length - 1; i > 0; i--) for (let j = 0; j < i; j++) { if (L[j].c !== L[i].c) continue; const A = sets[i], B = sets[j]; let k = 0; for (const w of A) if (B.has(w)) k++; if (A.size && k / Math.min(A.size, B.size) >= 0.8) { L.splice(i, 1); sets.splice(i, 1); break; } }
        // من له اسم أو كتاب أولًا
        L.sort((p, q) => (!!(q.au || q.bk)) - (!!(p.au || p.bk)));
        if (L.length) m.set(e.surah + ':' + e.ayah, L); }
      IDX = m; return m; }).catch(e => { LOADING = null; throw e; });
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
  // عدد وقفات الآية من المصادر كلها
  const tot = k => { const M = window.Munim && Munim.data; return all(k).length + (window.Lughawi ? Lughawi.cnt(k) : 0) + (M && M.A[k] ? M.A[k].length : 0); };
  const count = (s, a) => IDX ? tot(s + ':' + a) : null;

  // ---------- العرض ----------
  const CSS = `
.tdb .ay{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:26px;line-height:2;color:var(--ink);background:#f7fbf8;border:1px solid #dbeadf;border-radius:12px;padding:8px 12px;margin:4px 0 10px}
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
.tdb .card{scroll-margin-top:10px}
.tdb .wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:4px;margin-top:6px}
.tdb .wgrid button{font:inherit;font-size:14px;min-height:0;padding:3px 1px;border-radius:9px;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28;white-space:nowrap;overflow:hidden}
.tdb .row .play{font-size:16px;padding:8px 14px;border-radius:12px;border:0;background:var(--green);color:#fff}
.tdb .wsur{margin:0 0 8px;line-height:2.3}
.tdb .wsur button{font:inherit;font-size:15px;min-width:38px;padding:4px 9px;margin:2px;border-radius:10px;border:1px solid #cfe3d6;background:#fff;color:#1d3b28}
.tdb .wsur button.vid{background:#eaf5ee;border-color:#8cc2a0}
.tdb .src{font-size:13px;color:var(--soft);margin-top:6px;line-height:1.6;text-align:center}
.tdb .tdwp{display:flex;align-items:center;gap:10px;margin:2px 0 6px}.tdb .tdwp b{flex:1;color:#1f5f35;font-size:17px;font-weight:600}.tdb .tdwp .sec{padding:6px 12px;font-size:15px;min-height:40px}
.tdb .ay.ay2{font-size:22px;line-height:1.9;padding:2px 12px;margin:0 0 8px}.tdb .ay.ay2>div{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.tdb .ay.ay2.all>div{display:block}
.tst{font-family:inherit}.tst .tdwc{box-sizing:border-box;text-align:start;border:1px solid #dbe7df;border-radius:14px;padding:9px 13px 8px;margin:0 0 9px;background:#fff;color:var(--ink)}.tst .tdon{border-color:#8cc2a0;background:#f7fbf8}
.tst .tdwh{font-size:18px;font-weight:600;line-height:1.65;color:#1f5f35}.tst .tdwx{font-size:17.5px;line-height:1.85;white-space:pre-wrap;overflow-wrap:anywhere}.tst .tdst{text-align:center;margin:0 0 6px;min-height:1.6em}
.tst .tdwb{display:flex;gap:8px;align-items:center;font-size:13.5px;line-height:1.6;color:var(--soft);margin-top:3px}.tst .tdwb>span{flex:1;min-width:0}.tst .tdwb button{flex:none;font:inherit;font-size:13.5px;min-height:36px;min-width:0;margin:0;padding:2px 4px;border:0;background:none;color:#17603a}
.tst .tdwa{margin-top:4px}.tst .tdwa .play,.tst .tdwa .ml,.tst .tdwa .mv{display:block;box-sizing:border-box;width:100%;font:inherit;font-size:15.5px;line-height:1.5;text-align:center;text-decoration:none;min-height:42px;padding:8px 10px;margin:4px 0 0;border-radius:11px;border:1px solid #b9d3c3;background:#eef6f1;color:#12452a}.tst .tdwa .vt,.tst .tdwa .lgh,.tst .tdwa .lgt,.tst .tdwa .lgn{display:none}.tst .tdwa .mr,.tst .tdwa .tfbox{border:0;padding:0;margin:0;background:none}.tst .tdwa .acts{margin-top:4px}.tst .tdwa .acts:first-child>a[href*=youtube]{flex:1;text-align:center;min-height:42px;box-sizing:border-box;background:#eef6f1;border-color:#b9d3c3;color:#12452a;font-size:15.5px;line-height:1.5;padding:8px 10px}
.tst .lgq{font-family:"KFGQPC Local","Amiri Quran Local",serif;font-weight:400;font-size:1.12em;color:#12452a}
.tdb .tdwf{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:6px;position:sticky;bottom:0;margin:0 -4px;padding:6px 4px;background:#fff;border-top:1px solid var(--line)}.tdb .tdwf .sec{padding:6px 4px;font-size:15px;min-height:42px}
.tdb .mine textarea{font:inherit;font-size:17px;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px}
.tdb .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.tdb .row input[type=search]{font:inherit;font-size:17px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;flex:1 1 200px}
.tdb .pl{border-bottom:1px solid var(--line);padding:9px 2px;cursor:pointer;display:flex;justify-content:space-between;gap:8px}
.tdb .pl b{font-weight:600}.tdb .pl>.small{flex:none;max-width:40%}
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
  // the source gives a clip as an address or as a record whose own number stands beside the address
  const yid = v => typeof v !== 'string' ? '' : /^[\w-]{11}$/.test(v) ? v : (v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || '', yids = x => (x.yt || []).map(y => typeof y === 'string' ? yid(y) : y && typeof y === 'object' ? Object.values(y).map(yid).find(Boolean) : '').filter(Boolean);
  function media(x) { let h = '';
    for (const i of x.img || []) { const u = typeof i === 'string' ? i : (i && (i.url || i.src || i.link)); if (typeof u === 'string' && /^https:\/\//.test(u)) h += '<img loading="lazy" alt="" src="' + esc(u) + '">'; }
    for (const id of yids(x)) h += '<div class="acts"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + id + '">▶ شاهد مقطع هذه الوقفة</a></div>';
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
    v.addEventListener('loadedmetadata', () => { if (at > 1) v.currentTime = at; (box.closest('.card') || box.parentElement).scrollIntoView({ block: 'start' }); });   // انقطع الاتصال في أثنائه: يُكمل من حيث وقف
    // أُغلقت النافذة أو تغيّرت الكلمة أو القسم: يسكت المقطع
    v.addEventListener('timeupdate', () => { if (v.paused || document.fullscreenElement) return; if (!v.isConnected) { v.pause(); v.removeAttribute('src'); v.load(); } else if (!v.getClientRects().length) v.pause(); });
    next(); }
  const dur = v => v.d ? ' (' + AR(v.d) + ')' : '';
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
  let CUR = null; // {a}
  const wfoot = () => '<div class="src">كلمات وجدان العلي منقولة من موقع «كلم الطيب»، ومقاطعه من «الطريق إلى الله» وأرشيف الإنترنت بلا إعلانات، وما لا يوجد إلا في يوتيوب يُفتح في تطبيقه. وتحتاج المقاطع إلى الإنترنت. ولا يُذكر عند الآية إلا ما ذكرها هو فيه أو كانت عنوان المقطع.</div>';
  function setMine(a, v) { try { if (window.Adawat && Adawat.setNote) Adawat.setNote(a, v); else { const M = LS.get('mus.marks', {}), k = a.s + ':' + a.a; M[k] = Object.assign(M[k] || { t: Date.now() }, { note: v.trim(), t: Date.now() }); LS.set('mus.marks', M); } } catch (er) {} }
  function keepMine() { const t = document.getElementById('tdbMine'), a = t && C().idx()[t.dataset.ak]; if (a && t.value.trim() !== ((LS.get('mus.marks', {})[t.dataset.ak] || {}).note || '').trim()) setMine(a, t.value); }
  function mine(a) { const M = LS.get('mus.marks', {}), o = M[a.s + ':' + a.a] || {};
    return '<div class="mine"><h3 style="color:var(--green);margin:14px 0 6px">تدبّري لهذه الآية</h3><textarea rows="3" id="tdbMine" data-ak="' + a.s + ':' + a.a + '" placeholder="اكتب ما وقفت عنده في هذه الآية…">' + esc(o.note || '') + '</textarea>'
      + '<div class="row"><button class="sec" type="button" data-t="mine">احفظ تدبّري</button><span class="small" id="tdbMineOk"></span></div><div class="small">يُحفظ على جهازك، ويظهر أيضًا في «العلامات والملاحظات» وفي الموسوعة.</div></div>'; }
  /* ---------- وقفات الآية كلها في صف واحد (طلبه ٣١ ديسمبر ٢٠٢٦) ----------
     يختار القارئ الآية أو يلمس كلمة منها فتظهر وقفاتها وحدها، من أي شيخ أو كتاب، واسم صاحب كل وقفة تحتها. الأوفى والألصق بالآية أولًا، وما استُشهد فيه بالآية ولم يكن فيها آخرًا.
     وكلها ظاهرة من الأول بنصها كاملًا، وتحت كل وقفة رابط مقطعها أو صفحتها، فلا زر يُضغط ليظهر بعضها (طلبه ١ يناير ٢٠٢٧: «المفروض كلها تظهر من الأول بروابط فيديوهاتها من غير إعلانات مباشرة»). والترتيب واحد في الموضعين.
     وما لا يتعلق بآية ليس هنا، وموضعه «القراءات والكتب» ← «دروس المشايخ ومحاضراتهم في التدبر» (Lughawi.people).
     العنصر: id، who صاحبه، h عنوانه، t نصه، src مصدره، n طوله، k رتبته إن لم يكن له نص، p زيادة رتبته، cite استُشهد فيه بالآية، acts يعيد ما تحته من روابط ومقاطع، tl أدوات الوقفة (حفظ ونسخ ومشاركة) */
  const div = (c, h) => { const e = document.createElement('div'); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const bt = (t, f, c) => { const b = document.createElement('button'); b.type = 'button'; if (c) b.className = c; b.textContent = t; b.onclick = e => { e.stopPropagation(); f(); }; return b; };
  function notes(k) { const L = IDX && IDX.get(k) || [], done = new Set(), out = [];
    for (const x of L) { const b = book(x); if (b) { if (done.has(b)) continue; done.add(b); } const nm = x.au || x.bk;
      out.push({ id: x.id, who: nm || '', h: '', t: esc(x.t), n: x.t.length, src: x.au && x.bk && x.bk !== x.au ? '«' + esc(x.bk) + '»' : '', p: (nm ? 40 : -150) + (x.c === 21 ? 40 : x.c === 20 || x.c === 16 ? -150 : 0), key: k, tl: () => tools(x),
        acts: () => { const D = [div('', media(x))]; if (b) { const o = div(); o.append(bt('صفحة الكتاب مصوّرة', () => { o.innerHTML = cardsOf(L.filter(y => book(y) === b), k); pages(o); }, 'play')); D.push(o); } return D; } }); }
    return out; }
  const wj = (s, a) => wijdan(s, a).then(L => L.map(x => ({ id: x.id, who: 'وجدان العلي', h: x.v ? esc(x.v.n) : '', t: x.v ? '' : esc(x.t), n: x.v ? 0 : x.t.length, src: x.v && x.v.r ? '«' + esc(x.v.r) + '»' : '', k: 230, p: 40, key: s + ':' + a, tl: () => tools(x), acts: () => x.v ? [div('', '<div class="vbox">' + (x.v.y ? ytBtn(x.v) : '<button type="button" class="play" data-t="play">▶ شاهد المقطع' + dur(x.v) + '</button>') + '</div>')] : [] })));
  const tools = x => '<button type="button" data-t="fav"' + (isFav(x.id) ? ' class="on">★ محفوظة' : '>☆ احفظها') + '</button>' + (x.v ? '' : '<button type="button" data-t="copy">نسخ</button><button type="button" data-t="img">مشاركة صورة</button>') + (x.c !== WC && tbook(x) ? '<button type="button" data-t="tpg" data-b="' + tbook(x) + '">تفسيره للآية مصوّرًا</button>' : '')
    + (x.c === WC && x.v && x.v.y ? '' : '<a target="_blank" rel="noopener" href="' + esc(x.c === WC ? x.web : 'https://quranpedia.net/note/' + x.id) + '">' + (x.c === WC && /^…|…$/.test(x.t) && !x.v ? 'بقية كلامه في المصدر' : 'صفحتها في المصدر') + '</a>');
  const qmean = async a => { const n = window.Maani ? await Maani.has(a) : 0; return n ? [{ id: 'mq', who: 'كتب توجيه القراءات', h: 'معاني القراءات في هذه الآية', t: '', n: 0, src: '', k: 180, acts: () => { const d = div(); setTimeout(() => Maani.fill(d, a, -1)); return [d]; } }] : []; };
  async function sources(a, word) { const k = a.s + ':' + a.a, S = [wj(a.s, a.a), load().then(() => notes(k))]; if (!word) S.push(qmean(a)); if (window.Munim) S.push(Munim.items(a.s, a.a)); for (const q of S) q.catch(() => {}); if (window.Lughawi) S.push(...await Lughawi.here(a)); return S; }
  /* الأولى ما تكلم في ألفاظ الآية ومعناها ولو قصر، ثم العام والوجداني. يُعرف ذلك بما في النص من كلمات الآية نفسها ومن ألفاظ البيان، لا بطوله */
  const root = w => { w = w.replace(/^(?:[وف]?(?:ال|لل)|[وفبلك](?=..))/, ''); return w.length > 3 ? w.replace(/ا/g, '') : w; }, SAY = /(?:^| )(?:معني|المعني|معناه|معناها|المراد|المقصود|يعني|اي|تفسير|دلاله|دلت|تدل|يدل|سبب|لماذا|لم|الفرق|قدم|تقديم|كرر|تكرار|اللام|الباء|لفظ|كلمه|قوله|الايه|جمله|اصل|حكم|جاء|جاءت|اي)(?= )/g;
  function base(x, W) { let v = -(x.cite ? 450 : 0) + (x.p || 0); if (!x.t) return v + (x.k || 150); const T = ' ' + norm((x.h + ' ' + x.t).replace(/<[^>]*>/g, ' ').slice(0, 1100)) + ' ', Q = new Set(T.split(' ').filter(Boolean).map(root)); let n = 0; for (const w of W) if (Q.has(w)) n++; if (Q.size - n < 9) v -= 160;
    return v + 240 * Math.min(1, n / Math.min(3, W.size || 1)) + 35 * Math.min(4, (T.match(SAY) || []).length) + Math.min(x.n, 260) * .45 - (x.n > 900 ? 60 : 0) - (/(?:^| )اللهم /.test(T) ? 90 : 0) - ((x.t.match(/!/g) || []).length > 2 ? 90 : 0) + (x.h ? 60 : 0); }
  /* ما تكرر بلفظه أو قريبًا منه من مصدرين يُعرض مرة واحدة، ويبقى ما له موضع معلوم */
  const bag = x => x._b || (x._b = new Set(norm((x.h + ' ' + x.t).replace(/<[^>]*>/g, ' ')).split(' ').filter(w => w.length > 2).map(root)));
  function near(x, y) { const A = bag(x), B = bag(y), m = Math.min(A.size, B.size); if (m < 5) return false; let k = 0; for (const w of A) if (B.has(w)) k++; return k / m >= (typeof x.id === 'number' && typeof y.id === 'number' ? .8 : k < 9 ? .85 : .66); }
  const uniq = (L, K, id) => { const R = [], z = x => id != null && String(x.id) === String(id) ? -1 : typeof x.id === 'number' ? 1 : 0; for (const x of L.slice().sort((p, q) => z(p) - z(q))) if (!x.t || z(x) < 0 || !K.concat(R).some(y => y.t && near(x, y))) R.push(x); return R; };
  function rank(L, a) { const W = new Set(norm(a.u).split(' ').map(root).filter(w => w.length > 1)), P = L.map((x, i) => [x, base(x, W) - i / 1000]), n = {}, R = []; while (P.length) { let b = 0, v = -1e9; P.forEach((q, i) => { const z = q[1] - Math.min(5, n[q[0].who] || 0) * 110; if (z > v) { v = z; b = i; } }); const x = P.splice(b, 1)[0][0]; n[x.who] = (n[x.who] || 0) + 1; R.push(x); } return R; }
  function cell(x, on) { const c = div('tdwc' + (x.key ? ' card' : '') + (on ? ' tdon' : ''), (x.h ? '<div class="tdwh">' + x.h + '</div>' : '') + (x.t ? '<div class="tdwx">' + x.t + '</div>' : '') + '<div class="tdwb"><span>' + esc(x.who || 'لم يُذكر قائلها') + (x.src ? '، ' + x.src : '') + '</span></div>');
    if (x.key) { c.dataset.id = x.id; c.dataset.k = x.key; const b = bt('حفظ ومشاركة', () => { const o = c.querySelector('.tdtl'); if (o) { o.remove(); b.setAttribute('aria-expanded', 'false'); return; } c.append(div('acts tdtl', x.tl())); b.setAttribute('aria-expanded', 'true'); }); b.setAttribute('aria-expanded', 'false'); c.lastChild.append(b); }
    const A = (x.acts ? x.acts() : []).filter(e => e && (e.childNodes.length || x.id === 'mq')); if (A.length) { const d = div('tdwa'); d.append(...A); c.append(d); } return c; }
  /* o.word: من نافذة الكلمة، ومعاني القراءات فوقه فيها؛ o.id: وقفة تظهر أولًا (من البحث أو المحفوظة). يُرسم أول الصف فورًا، ثم يلحق به الباقي دفعة بعد دفعة فلا تنتظر النافذة الآية الكثيرة الوقفات */
  async function stream(el, a, o) { o = o || {}; style(); const me = el._st = {}, alive = () => el._st === me && el.isConnected; el.classList.add('tst'); if (o.word) { el.classList.add('tdb'); el.onclick = onClick; }
    let L = [], got = [], left = 1, bad = 0, t0 = 0, n = 0, tm = 0, wait = true, touched = false; const want = o.id, is = x => want != null && String(x.id) === String(want);
    el.innerHTML = ''; const st = div('small tdst'), box = div(), ft = div(), ar = window.Lang && Lang.code !== 'ar' && document.createElement('details'); let na = 0;   /* in another language: what its writers left in Arabic alone stands after the rest, in one closed fold */ if (ar) { ar.hidden = true; ar.append(document.createElement('summary')); } const other = x => ar && !is(x) && (typeof x.id === 'number' || x.who === 'وجدان العلي' && x.t); st.setAttribute('role', 'status'); el.append(st, box, ...(ar ? [ar] : []), ft); const mark = () => { touched = true; }; document.addEventListener('pointerdown', mark, { capture: true, once: true });
    const say = () => { st.textContent = L.length ? NUM(L.length) : left > 0 ? 'جارٍ جمع وقفات الآية…' : ''; ft.innerHTML = ''; if (n < L.length) return;
      if (left > 0) { if (L.length) ft.append(div('small tdst', IDX ? 'جارٍ جمع البقية…' : 'تُنزَّل بقية الوقفات أول مرة…')); return; }
      if (bad || !L.length) ft.append(div('anote', bad ? 'تعذّر تنزيل بعض الوقفات الآن. تأكد من الاتصال بالإنترنت.' : 'لا وقفات لهذه الآية بعد.')); if (bad) ft.append(bt('أعد المحاولة', () => stream(el, a, o), 'sec'));
      if (L.length) ft.append(div('src', 'من «الموسوعة القرآنية» ودروس المشايخ وكتبهم. والمختصرات بعبارة البرنامج، ولم يراجعها شيخ، ومواضع المقاطع من عناوينها.')); };
    const paint = () => { clearTimeout(tm); if (!alive()) return; const f = document.createDocumentFragment(); for (let i = 0; i < 8 && n < L.length; i++, n++) try { const c = cell(L[n], is(L[n])); if (other(L[n])) { ar.append(c); na++; } else f.append(c); } catch (e) {} box.append(f); if (na) { ar.hidden = false; ar.firstChild.textContent = 'بالعربية فقط (' + AR(na) + ')'; } say(); if (n < L.length) tm = setTimeout(paint, 30); };
    const pump = () => { if (!alive() || wait && left > 0) return; if (!got.length) { if (t0 || !left) { t0 = t0 || Date.now(); say(); } return; }
      const fresh = !t0 || !touched && Date.now() - t0 < 2500; if (fresh) { n = 0; box.innerHTML = ''; while (ar && ar.childNodes.length > 1) ar.lastChild.remove(); na = 0; } const up = L.slice(0, n), R = rank(uniq(L.slice(n).concat(got), up, want), a), i = R.findIndex(is); if (i > 0) R.unshift(R.splice(i, 1)[0]); L = up.concat(R); got = []; t0 = t0 || Date.now(); paint(); };
    say(); setTimeout(() => { wait = false; pump(); }, 1200); let S; try { S = await sources(a, !!o.word); } catch (e) { S = []; bad++; } left = S.length; if (!left) pump();
    for (const q of S) q.then(R => { got.push(...R); }, () => { bad++; }).then(() => { left--; pump(); }); }
  function open(a, cat, id) { if (!a) return; keepMine(); CUR = { a }; const d = dialog(), b = d.querySelector('.bd'); d.querySelector('.top b').textContent = 'وقفات وتدبر'; for (const v of b.querySelectorAll('video,audio')) v.pause();
    b.innerHTML = '<div class="tdwp"><b>' + esc(place(a.s, a.a)) + '</b><button class="sec" type="button" data-t="pg">اختر آية أو ابحث</button></div><div class="ay ay2"><div>' + esc(a.u) + (C().bism && C().bism(a) ? '' : ' ﴿' + AR(num(a)) + '﴾') + '</div></div><div id="tdbS"></div>'
      + '<div class="tdwf"><button class="sec" type="button" data-t="prev">الآية السابقة</button><button class="sec" type="button" data-t="wr">' + ((LS.get('mus.marks', {})[a.s + ':' + a.a] || {}).note ? 'تدبّري المكتوب' : 'اكتب تدبّرك') + '</button><button class="sec" type="button" data-t="next">الآية التالية</button></div>';
    b.querySelector('.ay2').onclick = e => { e.currentTarget.classList.toggle('all'); }; show(d); d.scrollTop = 0; b.refit = null; return stream(b.querySelector('#tdbS'), a, { id }); }
  /* تدبّر القارئ نفسه */
  function write() { const s = document.getElementById('tdbS'), a = CUR.a; if (!s) return; s._st = null; s.innerHTML = mine(a); const d = dialog(); d.scrollTop = d.querySelector('.bd').scrollTop = 0; const r = s.querySelector('.row'); r.prepend(bt('رجوع إلى الوقفات', () => open(a), 'sec')); s.querySelector('textarea').focus({ preventScroll: true }); }
  function step(dir) { const c = C(), ay = c.ayat(), i = ay.indexOf(CUR.a) + dir; if (i < 0 || i >= ay.length || ay[i].s === 0) return; try { c.select(ay[i], true); } catch (e) {} open(ay[i]); }
  // صفحة كاملة: آيات الصفحة بعدد وقفاتها، والبحث في الوقفات كلها، والمحفوظة
  /* السور كلها في شاشة واحدة بلا تمرير، ثم آيات السورة المختارة أو المقاطع المرئية مكانها */
  function openWijdan(sel) { keepMine(); const d = dialog(), b = d.querySelector('.bd'); CUR = PGV = b.refit = null; d.querySelector('.top b').textContent = 'تدبرات وجدان العلي';
    const K = [...WJ].map(([k, L]) => { const [s, a] = k.split(':').map(Number); return { k, s, a, v: L.some(x => x.v) }; }).sort((p, q) => p.s - q.s || p.a - q.a), V = K.filter(x => x.v);
    const ay = (x, nm) => '<button type="button" data-wk="' + x.k + '"' + (x.v ? ' class="vid">▶ ' : '>') + (nm ? esc(name(x.s)) + ' ' : '') + (C().bism && C().bism(x) ? 'البسملة' : AR(num(x))) + '</button>';
    let h;
    if (sel) h = '<div class="row"><button class="rjb" type="button" data-t="wij">رجوع</button><b style="color:#1f5f35">' + (sel === 'v' ? 'الآيات التي لها مقطع مرئي' : 'سورة ' + esc(name(+sel)) + '، اختر الآية') + '</b></div><div class="wsur">' + (sel === 'v' ? V.map(x => ay(x, 1)) : K.filter(x => x.s === +sel).map(x => ay(x))).join('') + '</div>';
    else h = '<div class="row"><button class="play" type="button" style="font:inherit" data-ws="v">▶ المقاطع المرئية (' + AR(V.length) + ')</button><span class="small">أو اختر السورة (' + AYN(K.length) + ')</span></div><div class="wgrid">'
      + [...new Set(K.map(x => x.s))].map(s => '<button type="button" data-ws="' + s + '">' + esc(name(s)) + '</button>').join('') + '</div>';
    b.innerHTML = h + (sel ? wfoot() : ''); show(d); }
  /* اختيار الآية: آيات الصفحة وعدد وقفات كل آية، والبحث فيها كلها. الآيات الكثيرة في عمودين، وما زاد فبزر «التالية». */
  async function openPage(fav) { keepMine(); const d = dialog(), b = d.querySelector('.bd'), c = C(); d.querySelector('.top b').textContent = 'وقفات وتدبر'; CUR = null; const me = PGV = {};
    const p = c.page(), A = c.ayahsOfPage(p).filter(a => a.s > 0), F = favs().reverse(), two = A.length > 8, sn = !two || new Set(A.map(a => a.s)).size > 1;
    const rowA = a => { const n = tot(a.s + ':' + a.a), W = a.u.split(' '); let i = 0, l = 0; while (i < W.length && (l += Adawat.bare(W[i])) <= (two ? sn ? 9 : 14 : 24)) i++; i = i || 1;
      return '<div role="button" class="pl" data-k="' + a.s + ':' + a.a + '"><span><b>' + (sn ? esc(name(a.s)) + ' ' : '') + (C().bism && C().bism(a) ? '' : AR(num(a))) + '</b> <span class="small">' + esc(W.slice(0, i).join(' ')) + (i < W.length ? '…' : '') + '</span></span><span class="small">' + (n ? two ? AR(n) : NUM(n) : '') + '</span></div>'; };
    const rowF = f => '<div role="button" class="pl" data-k="' + f.k + '" data-fid="' + esc(f.id) + '"><span>' + esc(f.t) + '</span><span class="small">' + esc((C().idx()[f.k] ? name(C().idx()[f.k].s) + ' ' + AR(num(C().idx()[f.k])) : f.k)) + '</span></div>';
    b.innerHTML = (fav ? '<div class="tdwp"><b>وقفاتك المحفوظة</b><button class="sec" type="button" data-t="pg">آيات الصفحة</button></div>' : '<div class="row"><input type="search" id="tdbQ" placeholder="ابحث في الوقفات، مثل: الصبر" aria-label="ابحث في الوقفات كلها"><button class="sec" type="button" data-t="find">ابحث</button></div>') + '<div id="tdbR"></div><div id="tdbL">' + (fav ? '' : '<div class="tdwp"><b>اختر الآية</b>' + (F.length ? '<button class="sec" type="button" data-t="favs">المحفوظة (' + AR(F.length) + ')</button>' : '') + '</div>') + '<div id="tdbA"' + (two && !fav ? ' class="two"' : '') + '></div></div>'; show(d);
    const q = b.querySelector('#tdbQ'); if (q) q.onkeydown = e => { if (e.key === 'Enter') find(q.value); };
    const lay = () => { const R = b.querySelector('#tdbA'); if (PGV !== me || !d.open || !R || b.querySelector('#tdbL').hidden) return; R.innerHTML = ''; b.refit = me.rf = Adawat.pager(d, R, fav ? F : A, fav ? rowF : rowA); }; lay(); if (fav) return;
    await Promise.all([wload(), window.Munim && Munim.load(), window.Lughawi && Lughawi.idx()]); if (PGV === me && b.refit === me.rf) me.rf && me.rf(); load().then(() => { if (PGV === me && b.refit === me.rf) me.rf && me.rf(); }, () => {}); }
  function relay() { const b = dialog().querySelector('.bd'); if (PGV && PGV.rf) { b.refit = PGV.rf; PGV.rf(); } }
  let PGV = null, TX = null;
  async function find(q) { const r = document.getElementById('tdbR'), rest = document.getElementById('tdbL'), d = dialog(); if (!r) return; const nq = norm(q); r.innerHTML = ''; rest.hidden = false; if (nq.length < 2) { relay(); return; } const W = nq.split(' '), me = PGV;
    if (!IDX || !TX) { rest.hidden = true; r.innerHTML = '<div class="small" role="status">' + (IDX ? 'جارٍ البحث…' : 'جارٍ تنزيل الوقفات أول مرة…') + '</div>'; let bad = null; try { await load(); } catch (e) { bad = e; } const M = new Map(); for (const [k, id, t] of window.Lughawi ? await Lughawi.texts() : []) (M.get(k) || M.set(k, []).get(k)).push({ id, t }); if (M.size) TX = M; else TX = null; if (PGV !== me || !r.isConnected) return; if (!TX) { if (!IDX) { r.innerHTML = failBox(bad); return; } TX = new Map(); } r.innerHTML = ''; rest.hidden = false; }
    const KEYS = [...new Set([...(IDX ? IDX.keys() : []), ...WJ.keys(), ...TX.keys()])].sort((p, q) => { const [a, b] = p.split(':').map(Number), [c, d] = q.split(':').map(Number); return a - c || b - d; });
    const out = [], seen = new Set(); let cnt = 0;
    for (const k of KEYS) for (const x of all(k).concat(TX.get(k) || [])) { const n = x._n || (x._n = norm(x.t)); if (!W.every(w => n.includes(w))) continue; const h = n.slice(0, 120); if (seen.has(h)) continue; seen.add(h); cnt++; out.push([k, x]); }
    const I = C().idx(); if (!out.length) { r.innerHTML = '<div class="small" style="margin:6px 0">لم أجد وقفة فيها: ' + esc(q) + '</div>'; relay(); return; }
    rest.hidden = true; r.innerHTML = '<div class="row"><button class="rjb" type="button" data-t="unf">رجوع</button><span class="small" style="flex:1">' + NUM(cnt) + ' فيها «' + esc(q) + '»، بترتيب المصحف</span></div>'; try { document.activeElement.blur(); } catch (e) {}
    d.querySelector('.bd').refit = Adawat.pager(d, r, out, ([k, x]) => { const a = I[k]; return '<div role="button" class="pl" data-k="' + k + '" data-fid="' + esc(x.id) + '"><span>' + esc(x.t.length > 140 ? x.t.slice(0, 140).replace(/\s+\S*$/, '') + '…' : x.t) + '</span><span class="small">' + (a ? esc(name(a.s) + ' ' + AR(num(a))) : k) + '</span></div>'; }); }
  async function shareCard(x, a) { const cv = await AyahShare.note(x.t, a, byLine(x)); cv.toBlob(bl => { if (bl) window.GiveFile(bl, 'waqfa-' + a.s + '-' + a.a + '.png', place(a.s, a.a)); }, 'image/png'); }
  function findNote(k, id) { return all(k).find(x => x.id === id); }
  async function onClick(e) { const b = e.target.closest('[data-t],[data-wk],[data-ws],.pl'); if (!b) return;
    if (b.dataset.ws) { openWijdan(b.dataset.ws); return; }
    if (b.dataset.wk) { const a = C().idx()[b.dataset.wk]; if (!a) return; try { C().select(a, true); } catch (er) {} open(a); return; }
    if (b.classList.contains('pl')) { const a = C().idx()[b.dataset.k]; if (!a) return; try { C().select(a, true); } catch (er) {} open(a, null, b.dataset.fid); return; }
    const t = b.dataset.t;
    if (t === 'pg') { openPage(); return; } if (t === 'favs') { openPage(true); return; } if (t === 'wr') { write(); return; }
    if (t === 'prev' || t === 'next') { step(t === 'next' ? 1 : -1); return; }
    if (t === 'unf') { document.getElementById('tdbR').innerHTML = ''; document.getElementById('tdbL').hidden = false; relay(); return; }
    if (t === 'wij') { openWijdan(); return; }
    if (t === 'tpg') { const c = b.closest('.card'), o = c.querySelector('.tpgb'); if (o) { o.remove(); b.textContent = 'تفسيره للآية مصوّرًا'; return; }
      const d = document.createElement('div'), [s, y] = c.dataset.k.split(':').map(Number); d.className = 'tpgb'; c.appendChild(d); b.textContent = 'أخفِ الصورة';
      TafScan.fill(d, b.dataset.b, s, y).then(r => { if (!r && d.isConnected && !d.textContent.trim()) d.innerHTML = '<div class="small">لا موضع مستقلًّا لهذه الآية في صفحات الكتاب.</div>'; }); return; }
    if (t === 'typed') { const y = b.closest('.pgc').nextElementSibling; y.hidden = !y.hidden; b.textContent = y.hidden ? 'النص المكتوب' : 'أخفِ النص المكتوب'; return; }
    if (t === 'find') { const q = document.getElementById('tdbQ'); find(q ? q.value : ''); return; }
    if (t === 'again') { if (CUR) open(CUR.a); else openPage(); return; }
    if (t === 'mine') { const v = (document.getElementById('tdbMine') || {}).value || ''; setMine(CUR.a, v); const ok = document.getElementById('tdbMineOk'); if (ok) ok.textContent = v.trim() ? 'حُفظ.' : 'حُذف.'; return; }
    const cd = b.closest('.card'); if (!cd) return; const k = cd.dataset.k, id = /^\d+$/.test(cd.dataset.id) ? +cd.dataset.id : cd.dataset.id, x = findNote(k, id), a = C().idx()[k]; if (!x || !a) return;
    if (t === 'play') { play(b.closest('.vbox'), x); return; }
    if (t === 'fav') { let F = favs(); if (F.some(f => f.id === id)) F = F.filter(f => f.id !== id); else F.push({ id, k, t: x.t.length > 120 ? x.t.slice(0, 120).replace(/\s+\S*$/, '') + '…' : x.t, ts: Date.now() }); LS.set(FAV, F); b.outerHTML = '<button type="button" data-t="fav"' + (isFav(id) ? ' class="on">★ محفوظة' : '>☆ احفظها') + '</button>'; return; }
    if (t === 'copy') { const no = () => { b.textContent = 'تعذَّر النسخ'; }; let u; try { u = window.AyahShare && MushafCtx.riw && MushafCtx.riw() !== 'hafs' ? await AyahShare.here(a) : '﴿' + a.u + '﴾ [' + place(a.s, a.a) + ']'; } catch (er) { no(); return; }   // الآية بلفظ الرواية المفتوحة واسمها
      const txt = x.t + '\n' + byLine(x) + '\n' + u; try { navigator.clipboard.writeText(txt).then(() => { b.textContent = 'نُسخت ✓'; }, no); } catch (er) { no(); } return; }
    if (t === 'img') shareCard(x, a); }
  return { load, ready, wijdan, count, stream, open, openPage: () => openPage(), openWijdan: () => wload().then(() => openWijdan()) };
})();
document.addEventListener('click', e => { const b = e.target.closest('#tdbBtn'); if (!b || !window.MushafCtx || !MushafCtx.ayat) return; Tadabbur.openPage(); });
