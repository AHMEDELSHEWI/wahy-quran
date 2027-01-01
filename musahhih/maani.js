/* معاني القراءات العشر في «التدبر» (قوله ٢٦ ديسمبر ٢٠٢٦: «اكتب معاني القراءات»، «مع الحفاظ على الروايات ورموزها وكل قراءة ورواية ومعناها»).
   عند كل كلمة اختُلف في فرشها: من يقرأ كيف برمزه، ومعنى كل قراءة، أو أن المعنى واحد.
   القراءة وقارئها من بيانات البرنامج نفسها (pubreadings.js) لحظة العرض، والمعنى من data/maani.json: عبارته للبرنامج لا للكتب، وتحته أسماء الكتب وصفحاتها.
   يوصل المعنى بالقراءة بصورتها لا بترتيبها: قراءة تغيّرت في البيانات بلا معنى مكتوب لها لا يظهر موضعها، فلا يقع معنى على غير قراءته.
   بناء البيانات وفحصها: quran-corrector/maani-qiraat/ (build.py وcheck.js). */
(function (G) {
'use strict';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IM = ['نافع', 'ابن كثير', 'أبو عمرو', 'ابن عامر', 'عاصم', 'حمزة', 'الكسائي', 'أبو جعفر', 'يعقوب', 'خلف العاشر'], IL = ['أ', 'د', 'ح', 'ك', 'ن', 'ف', 'ر', 'ث', 'ظ', ''];   // رموز «الطيبة»، كما في مفتاح جمع القراءات
const RW = ['قالون', 'ورش', 'البزي', 'قنبل', 'الدوري عن أبي عمرو', 'السوسي', 'هشام', 'ابن ذكوان', 'شعبة', 'حفص', 'خلف عن حمزة', 'خلاد', 'أبو الحارث', 'الدوري عن الكسائي', 'ابن وردان', 'ابن جماز', 'رويس', 'روح', 'إسحاق عن خلف العاشر', 'إدريس عن خلف العاشر'];
const RL = ['ب', 'ج', 'هـ', 'ز', 'ط', 'ي', 'ل', 'م', 'ص', 'ع', 'ض', 'ق', 'س', 'ت', 'خ', 'ذ', 'غ', 'ش', '', ''];
const nm = f => f.replace(/[\u0670\u0671]/g, '\u0627').replace(/[\u0640\u0653\u06D6-\u06ED\u08F0-\u08FF]/g, '').replace(/\s+/g, ' ').trim();
const formOf = r => r.form == null ? null : r.form + (r.nextForm ? ' ' + r.nextForm : '');
const people = m => { const o = []; for (let i = 0; i < 10; i++) { const b = m >> 2 * i & 3; if (b === 3) o.push([IM[i], IL[i]]); else if (b) o.push([RW[2 * i + b - 1], RL[2 * i + b - 1]]); } return o; };

/* مواضع الآية التي لها معنى مكتوب: [{w, word, when, same, j, src, groups:[{m, R:[القراءات]}]}] */
function of(J, P, s, a, whole) {
  const row = J.p[s + ':' + a]; if (!row) return []; const out = [], used = new Set(), res = P.pubReadings(s, a, {});
  for (const L of res.loci || []) {
    const RS = L.rest ? L.readings.concat(L.rest) : L.readings, C = [], far = u => u.r.length !== RS.length; let U = null, at = null, me = -1;
    for (let z = 0; z < row.length; z += 3) if (!used.has(z) && row[z] === L.w && J.k[row[z + 1]] === L.kind) C.push([J.u[row[z + 2]], z]);
    C.sort((x, y) => far(x[0]) - far(y[0]));
    for (const [u, z] of C) { const K = RS.map(r => { const f = formOf(r), k = f ? nm(f) : '=' + r.label, i = u.r.indexOf(k); return i >= 0 ? i : u.r.indexOf(k + '|' + (r.label || '')); });
      if (K.every(i => i >= 0) && new Set(K).size === K.length) { U = u; at = K; me = z; break; } }
    if (!U && C.length === 1 && !C[0][0].m) [U, me] = C[0];   // المعنى واحد في القراءات كلها، وإن اختلف لفظ وصفها في البيانات
    if (!U) continue; used.add(me);
    const groups = []; if (!U.m) groups.push({ m: U.x, R: RS });
    else { const by = {}; RS.forEach((r, i) => { const k = at[i], t = typeof U.m[k] === 'number' ? U.m[k] : k; if (!by[t]) groups.push(by[t] = { m: U.m[t], R: [] }); by[t].R.push(r); }); }
    out.push({ w: L.w, kind: L.kind, word: L.word, when: L.when, same: !U.m, j: U.j || '', src: U.s, f: U.f, groups });
  }
  // لا يُقال الشيء مرتين: وقفٌ معناه واحد كوصله، و«النبوّة» المذكورة في الفرش وفي باب النبي
  const waqf = x => (x.same || x.kind === 'nabi') && x.when.join() === 'عند الوقف عليها';
  return whole ? out : out.filter(x => !out.some(y => y !== x && y.w === x.w && (waqf(x) && (y.same || y.kind === x.kind) && !waqf(y) || x.kind === 'nabi' && y.kind === 'f')));
}
const dot = t => /[.؟!»]$/.test(t) ? t : t + '.';
const srcText = (J, s) => s.split(';').map(x => { const i = x.indexOf(' '), b = J.b[+x.slice(0, i)], p = x.slice(i + 1).split(','); const V = new Map(); for (const q of p) { const v = q.split('/'), k = v.length > 1 ? 'ج\u00A0' + AR(v[0]) + '\u00A0' : ''; V.set(k, (V.get(k) || []).concat(AR(v[v.length - 1]))); }
  return '«' + b[0] + '» ' + b[1] + ' ' + [...V].map(([k, L]) => k + 'ص\u00A0' + L.join('، ')).join('، '); }).join('؛ ');
function card(J, X, mine, words) {   // words: كلماته، إن تكرر بنصه في الآية (كلفظ النبي)
  const who = m => people(m).map(p => esc(p[0]) + (p[1] ? ' <b>(' + p[1] + ')</b>' : '')).join('، ');
  const rd = R => { const f = formOf(R), x = f && X.f && X.f[nm(f)] || f, n = [], twin = f && X.groups.some(g => g.R.some(q => q !== R && formOf(q) && nm(formOf(q)) === nm(f)));   // صورتان متفقتان في الرسم والضبط: يُذكر الفرق بلفظه
    if (R.mask) n.push(who(R.mask)); for (const q of R.khulf) { const c = people(q.mask).length; n.push(who(q.mask) + ' (' + esc(c > 1 ? q.note.replace('بخلف عنه', c > 2 ? 'بخلف عنهم' : 'بخلف عنهما') : q.note) + ')'); }
    return '<div class="mqrr"><span class="' + (x ? 'mqrw' : 'mqrl') + '">' + esc(x || R.label || 'الباقون') + '</span>' + (twin && R.label ? ' <span class="small">' + esc(R.label) + '</span>' : '') + (mine >= 0 && mine !== 9 && R.all >> mine & 1 ? ' <span class="mqrk">روايتك</span>' : '') + '<div class="mqrq">' + n.join('، و') + '</div></div>'; };
  const bare = !X.groups.some(g => g.R.some(r => r.form != null));   // قراءات وُصفت ولم تُرسم: تُذكر الكلمة فوقها
  return '<div class="tfbox mqrc">' + (bare ? '<div class="mqrw">' + (words || [X.word]).map(esc).join('، ') + '</div>' : '') + (X.when.length ? '<div class="small">' + esc(X.when.join('، ')) + '</div>' : '') + X.groups.map(g => '<div class="mqrg">' + g.R.map(rd).join('') + '<div class="mqrm">' + esc(dot(g.m)) + '</div></div>').join('') + (X.j ? '<div class="mqrj">' + esc(dot(X.j)) + '</div>' : '') + '<div class="small mqrs">' + esc(srcText(J, X.src)) + '</div></div>';
}
const CSS = `.mqrb{margin:0 0 14px}.mqrb .mqrc{background:#fff;border-color:#cfe3d6;margin:8px 0}.mqrb .mqrg+.mqrg{border-top:1px solid #e3ebe5;margin-top:10px;padding-top:8px}
.mqrb .mqrw{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:27px;line-height:1.75;color:#12452a}.mqrb .mqrl{font-weight:700;color:#12452a}
.mqrb .mqrq{font-size:15px;line-height:1.75;color:var(--soft)}.mqrb .mqrq b{color:var(--green)}.mqrb .mqrm{font-size:18px;line-height:1.85;color:var(--ink);margin-top:2px}.mqrb .mqrj{border-top:1px solid #e3ebe5;margin-top:8px;padding-top:6px;font-size:17px;line-height:1.85}
.mqrb .mqrs{font-size:13.5px;line-height:1.75;margin-top:8px}.mqrb .mqrk{display:inline-block;font-size:13px;line-height:1.5;padding:0 8px;border-radius:10px;background:#eef6f1;color:var(--green);vertical-align:middle}
.mqrb summary{cursor:pointer;color:var(--green);font-size:16px;margin:6px 0}.mqrb .mqrkey{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:15px;line-height:1.7}.mqrb .mqrkey b{color:var(--green)}`;
let styled = 0; const style = () => { if (styled++) return; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };
let J = null, JP = null, OPEN = '';   // OPEN: الآية التي فتح معانيها في «وقفات وتدبر»، فتبقى مفتوحة إذا أُعيد الرسم
const load = () => JP || (JP = Promise.all([fetch('data/maani.json?v=2').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }), G.__mus.pub()]).then(([j, P]) => (J = j, P)).catch(e => { JP = null; throw e; }));
const keyHTML = () => '<details><summary>رموز القراء ومصادر المعاني</summary><div class="mqrkey">' + IM.map((n, i) => '<span>' + (IL[i] ? '<b>' + IL[i] + '</b> ' : '') + n + '<br><span class="small">' + [0, 1].map(k => (RL[2 * i + k] ? '<b>' + RL[2 * i + k] + '</b> ' : '') + RW[2 * i + k].replace(/ عن .*$/, '')).join('، ') + '</span></span>').join('') + '</div><div class="small" style="margin-top:6px">الرموز رموز «الطيبة»، ولا رمز فيها لخلف العاشر. والمعاني مكتوبة بعبارة البرنامج من الكتب المذكورة تحت كل موضع، ولم يراجعها شيخ.</div></details>';
function html(L, wi, mine, fold) {
  const H = L.filter(x => x.w === wi), O = L.filter(x => x.w !== wi), cards = A => { const by = new Map(); for (const x of A) { const k = x.groups.some(g => g.R.some(r => r.form != null)) ? x : JSON.stringify([x.when, x.groups.map(g => [g.m, g.R.map(r => [r.label, r.all])])]), e = by.get(k); if (!e) by.set(k, { x, w: [x.word] }); else if (!e.w.includes(x.word)) e.w.push(x.word); }
    return [...by.values()].map(e => card(J, e.x, mine, e.w)).join(''); };
  const N = n => n === 1 ? 'كلمة واحدة' : n === 2 ? 'كلمتان' : AR(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' كلمات' : ' كلمة'), cnt = A => N(new Set(A.map(x => x.w)).size);
  if (fold) return '<details class="mqrb"><summary>معاني القراءات في هذه الآية (' + cnt(L) + ')</summary>' + cards(L) + keyHTML() + '</details>';
  const all = wi < 0 || L.length === 1 && !H.length;
  return '<div class="mqrb"><h3>معاني القراءات' + (H.length ? ' في هذه الكلمة' : ' في هذه الآية') + '</h3>' + (H.length ? cards(H) : '') + (O.length ? all ? cards(O) : '<details><summary>' + (H.length ? 'بقية كلمات الآية' : 'كلمات الآية') + ' (' + cnt(O) + ')</summary>' + cards(O) + '</details>' : '') + keyHTML() + '</div>';
}
/* يملأ el بمعاني قراءات الآية، والكلمة wi أولًا. لا يُكتب شيء إن لم يكن في الآية خلاف له معنى */
async function fill(el, a, wi, fold) {
  let P; try { P = await load(); } catch (e) { if (el.isConnected && !fold) el.innerHTML = '<div class="small">تعذّر تحميل معاني القراءات الآن.</div>'; return; }
  if (!el.isConnected) return; const L = of(J, P, a.s, a.a); if (!L.length) return; style();
  const k = G.MushafCtx && G.MushafCtx.riwKey ? G.MushafCtx.riwKey() : 'hafs'; el.innerHTML = html(L, wi == null ? -1 : wi, (P.env.jam.R || []).indexOf(k), fold);
  if (fold) { const d = el.firstElementChild, key = a.s + ':' + a.a; d.open = OPEN === key; d.addEventListener('toggle', e => { if (e.target === d) OPEN = d.open ? key : ''; }); }
}
/* هل في الآية خلاف له معنى: عدد كلماته */
const has = async a => { const P = await load(); return new Set(of(J, P, a.s, a.a).map(x => x.w)).size; };
const X = { fill, has, of, card, nm, people };
if (typeof module !== 'undefined' && module.exports) module.exports = X; else G.Maani = X;
})(typeof window !== 'undefined' ? window : globalThis);
