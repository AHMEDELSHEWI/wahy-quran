/* مختصر مكتوب عند الآية (طلبه ٢٦ ديسمبر ٢٠٢٦): «التدبر اللغوي» من كتب د. فاضل السامرائي ومقاطعه عند اللفظ، و«تدبر» م. فاضل سليمان من مقاطعه ودروسه عند الآية.
   data/samarrai.json وdata/soliman.json: c المختصرات، A مواضعها، v المقاطع، V مواضعها.
   c للسامرائي: [العنوان، المختصر، رقم الكتاب، رقم صورة الصفحة] أو [العنوان، المختصر، معرّف المقطع، الثانية]؛ A: «سورة:آية» ← [[رقم المختصر، [[أول كلمة، آخر كلمة]…]، ١ إن كانت الآية فيه شاهدًا لا أصلًا]]
   v: [معرّف المقطع، مدته، عنوانه]؛ V: «سورة:آية» ← [[رقم المقطع، [الكلمات]، الثانية]]
   وdata/fidaa.json (طلبه ٢٧ ديسمبر ٢٠٢٦): مقاطع فداء الدين يحيى وحدها، v: [معرّف يوتيوب، مدته، عنوانه، رقمه في قناته في تيليجرام، ١ إن كان يعمل داخل الصفحة]؛ ولا يُضمَّن يوتيوب لأن فيه إعلانات.
   المختصر بعبارة البرنامج، وتحته صفحة الكتاب مصوّرة أو المقطع عند ثانيته في تطبيق يوتيوب، ولا يُنقل من الكتب ولا المقاطع نص ولا ملف. والآية بين ⁅ ⁆ برسم المصحف.
   بناء البيانات وفحصها: quran-corrector/lughawi/ (build.py وchk.py وfidaa.py). */
(function () {
'use strict';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = t => { t = Math.max(0, Math.round(t)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, '0'); return AR(h ? h + ':' + String(m).padStart(2, '0') + ':' + s : m + ':' + s); };
const tx = s => esc(s).replace(/⁅([^⁆]*)⁆/g, '<span class="lgq">﴿$1﴾</span>');
const WHO = { S: { f: 'data/samarrai.json?v=2', t: 'التدبر اللغوي، د. فاضل السامرائي', n: 'د. فاضل السامرائي', src: 'مختصر بعبارة البرنامج من كتب الدكتور ومقاطعه، ولم يراجعه شيخ.' }, F: { f: 'data/soliman.json?v=1', t: 'تدبر م. فاضل سليمان', n: 'م. فاضل سليمان', src: 'مختصر بعبارة البرنامج من مقاطع المهندس ودروسه، ولم يراجعه شيخ.' }, D: { f: 'data/fidaa.json?v=1', t: 'تدبر فداء الدين يحيى', n: 'فداء الدين يحيى', src: 'اختير موضع المقطع من عنوانه.' } };
const J = {}, LD = {}, load = w => LD[w] || (LD[w] = fetch(WHO[w].f).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => J[w] = j).catch(e => { delete LD[w]; return null; }));
const CSS = '.lgb>b{display:block;color:#1f5f35;margin-bottom:4px}.lgb .lgh{font-size:19px;font-weight:600;line-height:1.7;color:#1f5f35}.lgb .lgt{font-size:18px;line-height:1.95;color:var(--ink,#1d2b22);margin:2px 0 8px}.lgb .lgq{font-family:"KFGQPC Local","Amiri Quran Local",serif;font-weight:400;font-size:1.12em;color:#12452a}'
  + '.lgb .play{display:block;font:inherit;font-size:17px;width:100%;min-height:46px;box-sizing:border-box;text-align:center;text-decoration:none;padding:9px 12px;border-radius:12px;border:1px solid #b9d3c3;background:#eef6f1;color:#12452a;margin:4px 0 8px}.lgb .mv{font:inherit;font-size:15px;min-height:44px;padding:7px 12px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28;margin:0 0 6px;margin-inline-end:6px}'
  + '.lgb .ml{display:block;box-sizing:border-box;font:inherit;font-size:17px;line-height:1.6;width:100%;text-align:start;text-decoration:none;padding:8px 10px;border-radius:12px;border:1px solid #cfe3d6;background:#f7fbf8;color:#1d3b28;margin:6px 0 0}.lgb .mn{display:flex;gap:10px;align-items:center;justify-content:center;margin-top:10px}.lgb .lgn{font-size:13.5px;line-height:1.7;margin-top:4px}'
  + '.lgb .wg{font:inherit;font-size:13px;line-height:1.3;min-height:0;min-width:0;margin:0;padding:5px 0;border-radius:8px;overflow:hidden;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28;white-space:nowrap}.lgb .lgk{display:inline-block;box-sizing:border-box;text-decoration:none;line-height:1.9}.lgb .lgv{margin-top:8px}.lgb .lgc+.lgc{border-top:1px solid #e3ebe5;padding-top:8px;margin-top:6px}.lgb summary{cursor:pointer;color:var(--green,#0F6B4A);font-size:16px;margin:4px 0}';
const style = () => { if (document.getElementById('lgCss')) return; const s = document.createElement('style'); s.id = 'lgCss'; s.textContent = CSS; document.head.appendChild(s); };
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const btn = (h, f, c) => { const b = el('button', c || 'mv', h); b.type = 'button'; b.onclick = e => { e.stopPropagation(); f(b); }; return b; };
const yt = (id, s, h, c) => { const a = el('a', c || 'play', h); a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id) + (s ? '&t=' + Math.round(s) + 's' : ''); return a; };
const TG = 'https://t.me/fedaadeen/';
/* مقطع من قناته: داخل الصفحة إن أمكن، وإلا ففي تيليجرام أو يوتيوب، وكله بلا إعلان يُعرض هنا */
function vid(v) { const d = el('div', 'lgc', '<div class="lgh">' + tx(v[2]) + (v[1] ? ' <span class="small">(' + mmss(v[1]) + ')</span>' : '') + '</div>'), o = d.appendChild(el('div'));
  const tg = (c, h) => { const a = el('a', c, h); a.target = '_blank'; a.rel = 'noopener'; a.href = TG + (+v[3]); return a; };
  if (v[4]) o.appendChild(btn('▶ شاهده هنا', () => { for (const q of document.querySelectorAll('audio,video')) q.pause(); o.innerHTML = '<div class="small" role="status">جارٍ فتح المقطع…</div><iframe title="' + esc(v[2]) + '" src="' + TG + (+v[3]) + '?embed=1&userpic=false" style="display:block;width:100%;height:min(560px,70vh);border:0;border-radius:10px;background:#fff;margin:4px 0 6px" allowfullscreen></iframe>'; o.querySelector('iframe').onload = () => { const m = o.querySelector('.small'); if (m) m.remove(); }; o.appendChild(tg('mv lgk', 'افتحه في تيليجرام')); }, 'play'));
  else if (v[3]) o.appendChild(tg('play', '▶ شاهده في تيليجرام')); if (v[0]) o.appendChild(yt(v[0], 0, v[3] ? 'أو في يوتيوب' : '▶ شاهده في يوتيوب', v[3] ? 'mv lgk' : 'play')); return d; }
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : AR(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many);

/* صفحة الكتاب المصوّرة في قارئ البرنامج */
let W = null, B = null; const pg = (b, k) => { let d = 0; for (const [f, x] of b[2]) if (k >= f) d = x; return k + d; };
function win() { if (W) return W; const P = window.PageTurn; return W = P.win('lghW', { title: () => B ? '«' + B.b[0] + '»' : '', label: k => B && pg(B.b, k) > 0 ? 'صفحة ' + AR(pg(B.b, k)) : '', min: () => 0, max: () => B && B.q ? B.q.n - 1 : 0, near: 3, file: () => B && B.q, left0: (k, f) => { if (B && B.q) P.pix.leave(B.q, k, f); },
  el: (k, now) => { const c = B; if (!c.q) return Promise.reject(new Error('page')); return P.pix.el(c.q, k, { now, need: () => P.pix.need(W && W.V), alt: '«' + c.b[0] + '»، صفحة ' + AR(pg(c.b, k)) }); } }); }
async function book(b, k) { const my = B = { b, q: null }, w = win(); w.text('جارٍ فتح الصفحة…'); try { my.q = await window.PageTurn.pix.info(b[1]); } catch (e) { if (B === my && w.Z.open) w.text('لم تُفتح صفحة الكتاب الآن. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.'); return; } if (B === my && w.Z.open) w.open(Math.min(k, my.q.n - 1)); }

/* مختصر واحد ومصدره */
function card(w, i) { const c = J[w].c[i], d = el('div', 'lgc', '<div class="lgh">' + tx(c[0]) + '</div><div class="lgt">' + tx(c[1]) + '</div>');
  if (typeof c[2] === 'string') d.appendChild(yt(c[2], c[3], '▶ شاهده في يوتيوب' + (c[3] ? '، من ' + mmss(c[3]) : ''))); else { const b = J[w].b[c[2]]; d.appendChild(btn('«' + esc(b[0]) + '»، ص ' + AR(pg(b, c[3])), () => book(b, c[3]), 'play')); }
  return d; }
const clip = (w, x) => { const v = J[w].v[x[0]]; return yt(v[0], x[2], '▶ ' + tx(v[2]) + ' <span class="small">(' + (x[2] ? 'من ' + mmss(x[2]) : mmss(v[1])) + ')</span>', 'ml'); };
/* قائمة لا تزيد على الشاشة: خمسة خمسة */
function pager(o, L, row, back, per) { per = per || 5; const go = f => { o.innerHTML = ''; if (back) o.appendChild(back()); for (const x of L.slice(f, f + per)) o.appendChild(row(x, () => go(f)));
  if (L.length > per) { const n = el('div', 'mn'); if (f) n.appendChild(btn('السابقة', () => go(f - per))); n.appendChild(el('span', 'small', AR(f / per + 1) + ' من ' + AR(Math.ceil(L.length / per)))); if (f + per < L.length) n.appendChild(btn('التالية', () => go(f + per))); o.appendChild(n); } }; go(0); }
/* ما في اللفظ أولًا، ثم ما أصله هذه الآية، ثم ما استُشهد فيه بها */
function rank(L, wi) { const hit = x => wi >= 0 && x[1].some(r => wi >= r[0] && wi <= r[1]), P = x => (hit(x) ? 0 : 2) + (x[2] === 1 && x.length === 3 ? 1 : 0), W0 = x => x[1].length ? x[1][0][0] : 99; return L.map((x, i) => [x, i]).sort((a, b) => P(a[0]) - P(b[0]) || W0(a[0]) - W0(b[0]) || a[1] - b[1]).map(x => x[0]); }
function body(w, a, wi) { const j = J[w], k = a.s + ':' + a.a, L = rank(j.A[k] || [], wi), hit = x => wi >= 0 && x[1].some(r => wi >= r[0] && wi <= r[1]), V = (j.V[k] || []).slice().sort((x, y) => hit(y) - hit(x)); if (!L.length && !V.length) return null; if (w === 'D') { const d = el('div'); pager(d, V, x => vid(j.v[x[0]]), null, 3); return d; }
  const d = el('div'), o = el('div'); d.appendChild(o);
  if (L.length) { o.appendChild(card(w, L[0][0]));
    if (L.length > 1) d.appendChild(btn('وله في هذه الآية ' + (w === 'S' ? count(L.length - 1, 'لفتة أخرى', 'لفتتان أخريان', 'لفتات أخرى', 'لفتة أخرى') : count(L.length - 1, 'تدبر آخر', 'تدبران آخران', 'تدبرات أخرى', 'تدبرًا آخر')), b => { b.remove(); const R = L.slice(1); if (R.length === 1) { o.appendChild(card(w, R[0][0])); return; } pager(o, L, (x, back) => btn(tx(j.c[x[0]][0]), () => { o.innerHTML = ''; o.appendChild(card(w, x[0])); o.appendChild(btn('‹ بقية ما في الآية', back)); }, 'ml')); })); }
  if (V.length) { const z = el('div', L.length ? 'lgv' : ''), show = () => pager(z, V, x => clip(w, x)); if (!L.length) show(); else z.appendChild(btn((w === 'S' ? 'مقاطعه عن هذه الآية' : 'حلقته عن هذه الآية') + (V.length > 1 ? ' (' + AR(V.length) + ')' : ''), show)); d.appendChild(z); }
  return d; }
const note = w => el('div', 'small lgn', WHO[w].src + (window.MushafCtx && MushafCtx.riwKey && MushafCtx.riwKey() !== 'hafs' && w !== 'D' ? ' والآيات فيه بلفظ رواية حفص.' : ''));
async function box(w, a, wi) { if (!await load(w)) return null; const b = body(w, a, wi == null ? -1 : wi); if (!b) return null; style(); const d = el('div', 'tfbox lgb', '<b>' + WHO[w].t + '</b>'); d.append(b); if (w === 'D' || (J[w].A[a.s + ':' + a.a] || []).length) d.appendChild(note(w)); return d; }
/* في «وقفات وتدبر»: مطويان فوق الوقفات */
async function fill(m, a, wi, fold) { for (const w of ['S', 'F', 'D']) { const at = m.appendChild(el('div')); box(w, a, wi).then(b => { if (!b || !m.isConnected) return; if (!fold) { at.appendChild(b); return; } const k = a.s + ':' + a.a, n = (J[w].A[k] || []).length || (J[w].V[k] || []).length, q = el('details', 'lgb', '<summary>' + WHO[w].t + ' (' + AR(n) + ')</summary>'); b.querySelector('b').remove(); q.appendChild(b); at.appendChild(q); }); } }

/* كل ما له: السور في شاشة واحدة، ثم عناوين السورة بترتيب آياتها */
const name = s => { try { return window.MushafCtx.D().names[s - 1]; } catch (e) { return AR(s); } }, num = (s, a) => window.MushafCtx && MushafCtx.num ? MushafCtx.num({ s, a }, 0) : a;
function dlg(w) { style(); let d = document.getElementById('lgD'); if (!d) { d = el('dialog', 'idx wd adw tdb lgb', '<div class="top"><b></b><button class="x">إغلاق</button></div><div class="bd"></div>'); d.id = 'lgD'; d.querySelector('.x').onclick = () => d.close(); document.body.appendChild(d); } d.querySelector('.top b').textContent = WHO[w].t; d.setAttribute('aria-label', WHO[w].t); return d; }
/* أزرار تملأ الشاشة ولا تزيد عليها، مهما كان عددها */
function grid(b, L, cols) { const g = b.appendChild(el('div', 'wgrid')), rows = Math.ceil(L.length / cols), h = Math.max(24, Math.min(40, Math.floor((innerHeight - 175) / rows) - 3)); g.style.cssText = 'display:grid;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));gap:3px;margin-top:4px'; for (const [t, f] of L) { const x = btn(t, f, 'wg'); x.style.height = h + 'px'; x.style.padding = '0'; g.appendChild(x); } }
const head = (b, t, back) => { const top = b.appendChild(el('div')); top.style.cssText = 'display:flex;align-items:center;gap:10px;margin-bottom:6px'; top.append(btn('رجوع', back, 'rjb'), el('b', '', t)); };
/* مقاطعه كلها: ما كان عند آية على ترتيب المصحف، ثم سائرها */
function clips(b, at) { const j = J.D, P = new Map(); for (const k of Object.keys(j.V)) for (const x of j.V[k]) { const [s, a] = k.split(':').map(Number); (P.get(x[0]) || P.set(x[0], []).get(x[0])).push([s, a]); } const ord = i => { const q = P.get(i).slice().sort((x, y) => x[0] - y[0] || x[1] - y[1])[0]; return q[0] * 1000 + q[1]; };
  const L = j.v.map((v, i) => i).filter(i => P.has(i) === at); if (at) L.sort((x, y) => ord(x) - ord(y)); const t = b.appendChild(el('div')); t.style.cssText = 'display:flex;gap:6px'; for (const [h, z] of [['عند الآيات', true], ['مقاطع أخرى', false]]) { const x = btn(h, () => { b.innerHTML = ''; clips(b, z); }); x.style.cssText = 'flex:1;margin:0' + (z === at ? ';background:#dff0e6;font-weight:600' : ''); x.setAttribute('aria-pressed', z === at); t.appendChild(x); }
  const o = b.appendChild(el('div')); pager(o, L, (i, back) => { const q = (P.get(i) || []); return btn(tx(j.v[i][2]) + (q.length ? ' <span class="small">' + q.map(([s, a]) => esc(name(s)) + ' ' + AR(num(s, a))).join('، و') + '</span>' : ''), () => { o.innerHTML = ''; o.appendChild(vid(j.v[i])); for (const [s, a] of q) o.appendChild(go2(s, a, q.length > 1 ? esc(name(s)) + ' ' : '')); o.appendChild(btn('‹ بقية المقاطع', back)); }, 'ml'); }, null, Math.max(5, Math.min(10, Math.floor((innerHeight - 230) / 54)))); if (at) b.appendChild(note('D')); }
const go2 = (s, a, n) => btn('اذهب إلى الآية ' + (n || '') + AR(num(s, a)), () => { const z = MushafCtx.idx()[s + ':' + a]; document.getElementById('lgD').close(); const t = document.getElementById('tdbD'); if (t && t.open) t.close(); if (z) MushafCtx.select(z, true); });
async function list(w, s, y) { await load(w); const d = dlg(w), b = d.querySelector('.bd'), j = J[w]; b.innerHTML = '';
  if (!j) { b.appendChild(el('div', 'small', 'تعذّر تحميل القائمة الآن. تأكد من الاتصال بالإنترنت.')); b.appendChild(btn('أعد المحاولة', () => list(w, s, y))); }
  else if (w === 'D') clips(b, true);
  else { const by = new Map(), PER = Math.max(4, Math.min(9, Math.floor((innerHeight - 200) / 62))); for (const k of Object.keys(j.A)) { const [x, a] = k.split(':').map(Number); for (const r of j.A[k]) if (!(r[2] === 1)) (by.get(x) || by.set(x, []).get(x)).push([a, r[1].length ? r[1][0][0] : 99, r[0]]); }
    if (!s) { b.appendChild(el('div', 'small', 'اختر السورة')); grid(b, [...by.keys()].sort((p, q) => p - q).map(x => [esc(name(x)), () => list(w, x)]), innerWidth > 600 ? 9 : 6); }
    else { const seen = new Set(), all = by.get(s).sort((p, q) => p[0] - q[0] || p[1] - q[1]).filter(r => !seen.has(r[2]) && seen.add(r[2])), long = all.length > 3 * PER, L = y ? all.filter(r => r[0] === y) : all;
      head(b, 'سورة ' + esc(name(s)) + (y ? '، الآية ' + AR(num(s, y)) : long ? '، اختر الآية' : ''), () => y ? list(w, s) : list(w));
      if (long && !y) grid(b, [...new Set(all.map(r => r[0]))].map(a => [AR(num(s, a)), () => list(w, s, a)]), 8);
      else { const o = b.appendChild(el('div')); pager(o, L, ([a, , i], back) => btn((y ? '' : '<span class="small">' + AR(num(s, a)) + '</span> ') + tx(j.c[i][0]), () => { o.innerHTML = ''; o.appendChild(card(w, i)); o.appendChild(btn(y ? '‹ بقية ما في الآية' : '‹ بقية السورة', back)); o.appendChild(go2(s, a)); }, 'ml'), null, PER); } }
    b.appendChild(note(w)); }
  try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute('open', ''); } b.scrollTop = 0; d.scrollTop = 0; }
window.Lughawi = { box, fill, list, load, book, get data() { return J; } };
})();
