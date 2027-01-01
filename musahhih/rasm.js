/* رسم الكلمة القرآنية وضبطها خارج صفحة المصحف (الموسوعة، لوحة الكلمة، النتيجة، الجمع، المتشابه، البحث، ...).
   طلب الشيخ أحمد ٢٥ ديسمبر ٢٠٢٦: «رسم الحروف خطأ في مواضع كثيرة جدا»، «والتشكيل مش واضح في مواضع كثيرة».
   السبب الأكبر: نص البرنامج (data/hafs.json) يكتب التنوين المتتابع تنوينًا بعده ميم صغيرة، وهو اصطلاح ترميز لا رسم، فكان الخط يرسم الميم حقًّا تحت
   نحو ٤٨٠٠ كلمة (مَّرَضٌ فَزَادَهُم)، ويرسم السكون دائرةً، وهي في المصحف علامة الحرف الذي لا يُنطق.
   العلاج: الكلمة تُعرض بترميز مجمع الملك فهد وبخطه الذي في البرنامج بلا تعديل فيه (fonts/README-KFGQPC.md). النص المحفوظ والبحث والمقابلة على حالها:
   الذي يتغير هو المعروض وحده، وما يُنسخ يرجع إلى نصه الأول. اختبار: quran-corrector/mawsua-rasm/test.js يقابل كل كلمات المصحف (٧٧٤٠٥) بنص المجمع. */
(function (G) {
  'use strict';
  const FAM = 'KFGQPC Local', HK = '\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2', DUAL = '\u064E-\u0651\u06E1';
  const NEED = /[\u064B-\u064D\u0652\u06DF\u06E3\u06EB\u0649]|\u0640[\u064E-\u0651]*\u0654|[\u0624\u0626]\u0650|\u0640\u0670|\u0639\u0650\u0648\u064E\u062C\u064E\u0627/;
  const ONCE = [[/\u0631\u064E(?:\u0652\u0670\u0654|\u0670\u0654\u0652|\u0670\u0652\u0654)/g, '\u0631\u064E\u0670\u0621\u06E1'],   // فَٱدَّٰرَٰءۡتُمۡ (البقرة ٧٢): ترتيب العلامات في النص المصدر مختل
    [/\u0635(?:\u064E\u06E3|\u06E3\u064E)/g, '\u0635\u064E\u06DC'], [/\u06EB/g, '\u06EC'],
    // سكتات حفص: السين الصغيرة التي في المصحف على «عِوَجَاۜ» و«مَّرۡقَدِنَاۜ» و«مَالِيَهۡۜ» و«مَنۡۜ رَاقٖ» و«بَلۡۜ رَانَ»، وليست في نص البرنامج. ومن لا يسكت من الرواة لفظه غير هذا اللفظ
    [/(\u0639\u0650\u0648\u064E\u062C\u064E\u0627|\u0645\u0651?\u064E\u0651?\u0631[\u0652\u06E1]\u0642\u064E\u062F\u0650\u0646\u064E\u0627)(?![\u0621-\u06ED])/g, '$1\u06DC'],
    [/(\u0645\u064E\u0627\u0644\u0650\u064A\u064E\u0647[\u0652\u06E1](?!\u06DC)|\u0645\u064E\u0646[\u0652\u06E1](?= \u0631\u064E\u0627\u0642)|\u0628\u064E\u0644[\u0652\u06E1](?= \u0631\u064E\u0627\u0646\u064E))/g, '$1\u06DC']];   // ٱلۡمُصَۜيۡطِرُونَ والإشمام في تَأۡمَ۬نَّا، كما يكتبهما المجمع لخطه
  // ترميز النص المفتوح إلى ترميز المجمع. الدالة تُطبَّق مرتين فلا يتغير الناتج، لأن النص المعروض قد يُنقل من موضع إلى موضع
  function uth(s) {
    s = String(s); if (!NEED.test(s)) return s;
    // سكونٌ على ألف أو واو بعد ضم أو ياء بعد كسر هو في ترميز المجمع دائرة الحرف الذي لا يُنطق: يبقى
    s = s.replace(/(\u0627|\u064F\u0651?\u0648|\u0650\u0651?[\u064A\u0649])\u0652/g, '$1\u06DF');
    if (/[\u06E1\u0656\u0657\u065E]/.test(s)) s = s.replace(/\u0652/g, '\u06DF');   // نصٌّ سبق تحويله أو جاء من المجمع
    const C = G.MushafCtx, hafs = !(C && C.riw && C.riw() !== 'hafs'); ONCE.forEach(([a, b], i) => { if (i < 3 || hafs) s = s.replace(a, b); });   // the saktat (the last two) are Hafs's alone
    s = s.replace(/\u064B\u06ED/g, '\u0657').replace(/\u064C\u06ED/g, '\u065E').replace(/\u064D\u06E2/g, '\u0656').replace(/\u064B\u06E2/g, '\u064E\u06E2').replace(/\u064C\u06E2/g, '\u064F\u06E2').replace(/\u064D\u06ED/g, '\u0650\u06ED')
      .replace(/\u0652/g, '\u06E1').replace(/\u06DF/g, '\u0652').replace(/\u0640(?=\u0670)/g, '')
      .replace(new RegExp('(\u0644[' + DUAL + ']*)\u0640(?:\u0654\u064E|\u064E\u0654)\u0627', 'g'), '$1\u0623\u0653')
      .replace(/\u0626(?=[\u0650\u0656][\u06D6-\u06DC\u06ED]*(?![\u0610-\u06FF]))/g, '\u064A\u0655').replace(/(\u0644\u064F)\u0624(?=\u0650(?![\u0610-\u06FF]))/g, '$1\u0648\u0655')
      .replace(/(\u0650\u0651?)?\u0649(?!\u0670)([\u064B-\u0652\u0656\u0657\u065E\u06E1])?/g, (m, k, v) => k || (v && v !== '\u0652') ? (k || '') + '\u064A' + (v || '') : m)
      .replace(/(\u0652)\u0649(?=\u0653)/g, '$1\u064A');   // وَجِاْيٓءَ
    return s; }

  // ---------- ما يُعرض بخط المصحف يُكتب بترميزه ----------
  const BACK = new Map(); let D = null;
  // a status line that is written again and again keeps its font: asking the browser for it each time made it work out the page's styles anew (6 of every 123 s of a recitation on a slow phone)
  const FAMS = new WeakMap(), fam = el => { const t = performance.now(), h = FAMS.get(el); if (h && t - h.t < 3000 && h.c === el.className && h.p === el.parentElement && h.s === el.getAttribute('style')) return h.f;
    const f = D.defaultView.getComputedStyle(el).fontFamily.replace(/^["']/, ''); FAMS.set(el, { t, f, c: el.className, p: el.parentElement, s: el.getAttribute('style') }); return f; }, OWN = /^(kf|kfgqpc|riw|r5|qcf|uthm)/i;   // OWN: خطوط المجمع الأخرى، ونصها بترميزها من أصله
  // الكلمة وسط كلام البرنامج بخطه العام: ميم التنوين هناك اصطلاح ترميز، فلا تُرسم تحته
  const ui = s => s.replace(/([\u064B-\u064D]\u0651?)[\u06E2\u06ED]/g, '$1');
  function text(n) { const v = n.data; if (!v || !NEED.test(v)) return; const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.tagName)) return;
    const f = fam(p), x = f.startsWith(FAM) ? uth(v) : OWN.test(f) ? v : ui(v); if (x === v) return; const A = v.split(/\s+/), B = x.split(/\s+/); if (A.length === B.length) A.forEach((w, i) => { if (w !== B[i] && !BACK.has(B[i])) BACK.set(B[i], w); }); n.data = x; }
  function tree(r) { if (r.nodeType === 3) return text(r); if (r.nodeType !== 1 || !NEED.test(r.textContent)) return; const L = [], W = D.createTreeWalker(r, 4); for (let n = W.nextNode(); n; n = W.nextNode()) if (NEED.test(n.data)) L.push(n); L.forEach(text); }
  function watch(doc) { D = doc; const go = () => { tree(D.body);
      new MutationObserver(L => { for (const m of L) if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(n => { if (n.isConnected) tree(n); }); }).observe(D.body, { childList: true, subtree: true, characterData: true }); };
    if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
    // المنسوخ من الشاشة يرجع إلى نصه الأول، فيُلصق ويُبحث عنه كما كان
    D.addEventListener('copy', e => { const s = String(D.getSelection() || ''); if (!s || !e.clipboardData || /^(INPUT|TEXTAREA)$/.test((D.activeElement || {}).tagName || '')) return; const b = back(s); if (b !== s) { e.clipboardData.setData('text/plain', b); e.preventDefault(); } }); }
  const back = s => String(s).replace(/[^\s«»﴿﴾()،؛:.…]+/g, w => BACK.get(w) || w);

  // ---------- كلمة مكتوبة بالإملاء المعتاد إلى رسمها في آيتها ----------
  const HARF = /[\u0621-\u064A\u0671]/, MK = new RegExp('[' + HK + ']');
  // حروف الكلمة بلا ألف ولا همزة ولا مدّ محذوف، ومع كل حرف حركاته
  function skel(w) { const C = []; for (const ch of String(w).normalize('NFC')) { if (ch === '\u0640') { C.push(['\u0621', '']); continue; } if (HARF.test(ch)) C.push([ch, '']); else if (MK.test(ch) && C.length) C[C.length - 1][1] += ch; }
    return C.filter(c => !/[\u0621-\u0627\u0671\u0649\u064A\u0648]/.test(c[0])).map(c => [c[0] === '\u0629' ? '\u062A' : c[0], c[1]]); }
  const key = w => skel(w).map(c => c[0]).join('').replace(/\u0644\u0644+/g, '\u0644'), VOW = /[\u064E-\u0650]/g;
  const flat = w => String(w).normalize('NFC').replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627').replace(/\u0670/g, '\u0627').replace(/\u06E5/g, '\u0648').replace(/\u06E6/g, '\u064A').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u062A').replace(/[^\u0621-\u064A]|\u0640/g, '');
  const dist = (a, b) => { const p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let d = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++) { const o = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = o; } } return p[b.length]; };
  // حركة في المكتوب تخالف حركة الحرف نفسه في المصحف (غير الحرف الأخير، فقد يُكتب موقوفًا عليه): الكلمة إذن لغير حفص، فتبقى كما كُتبت
  function clash(a, b) { const A = skel(a), B = skel(b); if (A.length !== B.length) return true; for (let i = 0; i < A.length; i++) { const x = (A[i][1].match(VOW) || [])[0], y = (B[i][1].match(VOW) || [])[0], sx = /[\u0652\u06E1]/.test(A[i][1]), sy = /[\u0652\u06E1]/.test(B[i][1]); if (i < A.length - 1 && (x && y && x !== y || x && sy || y && sx)) return true; if (/\u0651/.test(A[i][1]) && !/\u0651/.test(B[i][1]) || i && /\u0651/.test(B[i][1]) && !/\u0651/.test(A[i][1]) && A[i][1]) return true; } return false; }
  // W: كلمات [اللفظ، رقم الآية]. تعيد [رسم المصحف، موضع آخره]، أو null إن لم تكن الكلمة فيها. وبين الآيتين رقم الأولى
  const NUM = n => '\u06DD' + String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  function find(t, W, from) { const T = t.split(/\s+/).filter(x => HARF.test(x)); if (!T.length) return null; const q = T.map(key); let best = null;
    for (let i = 0; i + T.length <= W.length; i++) { let ok = true, d = i < (from || 0) ? .5 : 0; for (let j = 0; j < T.length && ok; j++) { const w = W[i + j]; if ((w[2] || (w[2] = key(w[0]))) !== q[j]) ok = false; else { const e = dist(flat(T[j]), flat(w[0])); if (e > 2 || q[j].length < 2 && e > 1 || clash(T[j], w[0])) ok = false; d += e; } } if (ok && (!best || d < best[1])) best = [i, d]; if (best && !best[1]) break; }
    if (!best) return null; const R = W.slice(best[0], best[0] + T.length); return [R.map((w, j) => w[0] + (R[j + 1] && R[j + 1][1] !== w[1] ? ' ' + NUM(w[1]) : '')).join(' '), best[0] + T.length]; }
  const wordsOf = a => a._rk || (a._rk = a.u.split(' ').map(w => [w, a.a]));
  const SEP = /(\s*(?:[،,؛\/*…–]|\.\.+|\s-\s)[\s*]*|[()])/;
  // w: كلمة ملف القراءات («الْحَيُّ الْقَيُّومُ»، «الٓمٓ ۝ ٱللَّهُ»)؛ at(k): الآية التي بعد الآية بمقدار k، من السورة نفسها، أو null.
  // المدخل الذي يجمع مواضع كثيرة يُتبَع في الآيات بعدها بالترتيب. الجزء الذي لا يوجد فيها، أو تخالف حركاته حركات حفص، يبقى كما كُتب
  function word(w, at) { w = String(w == null ? '' : w); const a = at(0); if (!a || !w) return w; const P = w.replace(/\s*\u06DD[\u0660-\u0669]*\s*/g, ' ').split(SEP), many = P.filter(p => HARF.test(p)).length; let k = 0, from = 0;
    return P.map((p, i) => { if (i % 2 || !HARF.test(p)) return p; const s = p.trim();
      for (let n = k; n <= (many > 1 ? k + 12 : 0); n++) { const x = at(n); if (!x) break; const y = at(n + 1), r = find(s, y ? wordsOf(x).concat(wordsOf(y)) : wordsOf(x), n === k ? from : 0); if (r) { k = n; from = r[1]; return p.replace(s, () => r[0]); } }
      if (!k) { const x = at(-1), r = x && find(s, wordsOf(x).concat(wordsOf(a)), 0); if (r) return p.replace(s, () => r[0]); }
      return clean(p); }).join('').replace(/\s+/g, ' ').trim(); }
  // ما يبقى كما كُتب وفيه ترميز المجمع يُرَدّ إلى ترميز النص المفتوح، فلا يُعرض السكون علامةَ حرف لا يُنطق، ولا التنوين ضمةً مقلوبة
  function clean(s) { s = String(s); if (!/[\u06E1\u0656\u0657\u065E]/.test(s)) return s; return s.replace(/\u0652/g, '\u06DF').replace(/\u06E1/g, '\u0652').replace(/\u0657/g, '\u064B\u06ED').replace(/\u065E/g, '\u064C\u06ED').replace(/\u0656/g, '\u064D\u06E2'); }

  // ---------- البيت المكتوب بلا تشكيل إلى نصه المضبوط في المتن ----------
  // ملف القراءات يكتب كثيرًا من شواهد الدرة بلا حركة، ورمز القارئ فيها بين قوسين: «والضم في الهاء (حـ)ـلا». الحركات تؤخذ من المتن نفسه
  // (data/mutun) إذا طابقت الحروفُ الحروفَ، ولا يُكتب منها شيء من غيره؛ وما لم يطابق يبقى كما كُتب. والرمز يُلوَّن في موضعه.
  const LET = /[\u0621-\u064A\u0671]/, one = c => /[\u0621-\u0627\u0671]/.test(c) ? '' : c === '\u0649' ? '\u064A' : c === '\u0629' ? '\u0647' : c, nk = w => [...w].filter(c => LET.test(c) && c !== '\u0640').map(one).join('');
  const poor = s => { const l = (String(s).match(/[\u0628-\u063A\u0641-\u064A]/g) || []).length, m = (String(s).match(/[\u064B-\u0652]/g) || []).length; return l > 3 && m < l * .3; };
  function index(M) { return M.map(m => { const W = []; let t = ''; m.chapters.forEach(c => c.b.forEach((b, n) => { if (typeof b[0] !== 'string') return; b.slice(0, 2).forEach((h, x) => String(h).split(/\s+/).filter(Boolean).forEach((w, i) => { W.push({ w, at: t.length, nl: i ? 0 : x ? 1 : 2 }); t += nk(w); })); })); W.push({ w: '', at: t.length, nl: 2 }); return { W, t }; }); }
  // تعيد [[كلمة، موضع الرمز من حروفها أو -1، أول شطر؟]…] أو null
  const lev = (a, b, k) => { let P = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const N = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { N[j] = Math.min(P[j] + 1, N[j - 1] + 1, P[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (N[j] < lo) lo = N[j]; } if (lo > k) return 99; P = N; } return P[b.length]; };
  // ما اختلف رسمه يسيرًا («حلا» و«حللا»): أقرب كلمات متصلة في المتن، بفرق حرف في كل تسعة، بشرط ألا يشبهها موضع آخر
  function near(q, I) { const k = Math.floor(q.length / 9); if (!k) return null; let best = 99, F = [], T = new Set(); for (const m of I) { for (let a = 0; a < m.W.length - 1; a++) { const p = m.W[a].at; if (m.t.substr(p, 3) !== q.slice(0, 3) && m.t.substr(p + 1, 3) !== q.slice(1, 4)) continue; for (let b = a + 1; b < m.W.length; b++) { const n = m.W[b].at - p; if (n < q.length - k) continue; if (n > q.length + k) break; const d = lev(q, m.t.substr(p, n), k); if (d > k || d > best) continue; const f = m.W.slice(a, b), t = f.map(x => nk(x.w)).join(''); if (d < best) { best = d; F = [f]; T = new Set([t]); } else if (!T.has(t)) { T.add(t); F.push(f); } } } if (F.length) break; } return F.length === 1 ? F[0] : null; }
  function verse(s, I) { const cut = String(s).split(/\(\s*(?:إلى قوله|الى|إلى)\s*:?\s*\)|\s\.\.+\s|\.\.\.|…/).map(x => x.trim()).filter(x => nk(x)); if (cut.length > 1) { const P = cut.map(x => verse(x, I)); if (P.some(x => !x)) return null; return P.reduce((A, x) => A.concat([['…', -1, 0]], x)); } s = String(s).replace(/\(\s+/g, '(').replace(/([^\s])\(/g, (m, c) => /[\u0640و]/.test(c) ? m : c + ' (');
    const Q = []; let q = ''; for (const w of String(s).split(/\s+/)) { let L = [], r = -1, inn = 0; for (const c of w) { if (c === '(') inn = 1; else if (c === ')') inn = 0; else if (LET.test(c) && c !== '\u0640') { if (inn && r < 0) r = L.length; L.push(c); } } if (!L.length) continue; const k = nk(L.join('')); Q.push({ at: q.length, r, L, k }); q += k; }
    if (Q.length < 2 || q.length < 5) return null; let got = null;
    for (const m of I) { const F = []; for (let p = m.t.indexOf(q); p >= 0; p = m.t.indexOf(q, p + 1)) { let a = m.W.findIndex(x => x.at + nk(x.w).length > p); if (a < 0) continue; let b = a; while (b < m.W.length - 1 && m.W[b].at < p + q.length) b++; if (m.W[a].at !== p || m.W[b].at !== p + q.length) continue; F.push(m.W.slice(a, b)); }
      const T = [...new Set(F.map(f => f.map(x => x.w).join(' ')))]; if (T.length === 1) { got = [F[0], m.W[0] && F[0][0].at]; break; } if (T.length > 1) return null; }
    if (!got) { const f = near(q, I); if (!f) return null; got = [f]; } const at0 = got[0][0].at;
    // الرمز أول حرف من كلمته (أو يلي واوها)، فيُلوَّن في أقرب كلمة من المتن تبدأ به، وإلا فلا يُلوَّن شيء
    const al = ch => /[\u0622\u0623\u0625\u0671]/.test(ch || '') ? '\u0627' : ch, X = got[0].map(x => { const l = [...x.w].filter(c => LET.test(c) && c !== '\u0640').map(al); return { l, at: x.at - at0, r: -1 }; });
    for (const y of Q) { if (y.r < 0) continue; const c = al(y.L[y.r]), p = y.at + nk(y.L.slice(0, y.r).join('')).length; let b = null, bd = 4; for (const x of X) for (const r of x.l[0] === '\u0648' || x.l[0] === '\u0641' ? [0, 1] : [0]) { if (x.l[r] !== c || x.r >= 0) continue; const d = Math.abs(x.at + r - p) + Math.abs(x.l.length - y.L.length) * .4 + (r === y.r ? 0 : .3); if (d < bd) { bd = d; b = [x, r]; } } if (b) b[0].r = b[1]; }
    return got[0].map((x, i) => [x.w, X[i].r, i ? x.nl : 0]); }
  const clus = w => { const C = []; for (const c of w) { if (C.length && !LET.test(c)) C[C.length - 1] += c; else C.push(c); } return C; };
  // hit(كلمة): أتُلوَّن الكلمة كلها (الكلمة التي فُتحت لوحتها)؟
  function verseHTML(V, esc, hit) { return V.map(([w, r, nl]) => { let n = -1; const h = clus(w).map(c => { if (LET.test(c[0]) && c[0] !== '\u0640') n++; return r >= 0 && n === r ? '<b class="rz">' + esc(c) + '</b>' : esc(c); }).join(''); return (nl === 1 ? '<br>' : nl === 2 ? '<br>' : ' ') + (hit && hit(w) ? '<mark>' + h + '</mark>' : h); }).join('').trim(); }
  let MT = null, MI = null; const matns = () => MT || (MT = Promise.all(['durrah', 'shatibiyya', 'tayyiba'].map(k => fetch('data/mutun/' + k + '.json?v=7').then(r => { if (!r.ok) throw new Error(k); return r.json(); }))).then(M => MI = index(M)).catch(e => { MT = null; throw e; }));
  // نص الشاهد للعرض (HTML): من المتن إن كان بلا تشكيل، وإلا كما هو. وإذا لم يكن المتن حاضرًا بعدُ كُتب كما هو ثم بُدِّل في موضعه حين يحضر.
  // word: الكلمة التي يشهد لها البيت، تُلوَّن فيه
  const plain = (s, esc, word) => String(s).split(/\s*(?:\.\.\.|…)\s*/).filter(Boolean).map(x => word && G.WordRules ? G.WordRules.mark(x, word, esc) : esc(x)).join('<br>');
  const full = (s, esc, word) => { const v = verse(s, MI); return v && verseHTML(v, esc, word && G.WordRules ? w => G.WordRules.mark(w, word, x => x).slice(0, 6) === '<mark>' : null); };
  function shahid(s, esc, word) { if (!poor(s)) return plain(s, esc, word); if (MI) return full(s, esc, word) || plain(s, esc, word);
    matns().then(() => G.document && G.document.querySelectorAll('[data-shd]').forEach(e => { const h = full(e.dataset.shd, esc, e.dataset.w); e.removeAttribute('data-shd'); if (h) e.innerHTML = h; }), () => 0);
    return '<span data-shd="' + esc(s) + '" data-w="' + esc(word || '') + '">' + plain(s, esc, word) + '</span>'; }

    // near(آية، كلمة): word وقد عُرفت الآية من آيات المصحف المحمَّلة في الصفحة
  const nearOf = (a, w) => { const C = G.MushafCtx, L = C && C.ayat && C.ayat(), i = L ? L.indexOf(C.idx()[a.s + ':' + a.a] || a) : -1; return word(w, k => { if (!k) return a; const x = i < 0 ? null : L[i + k]; return x && x.s === a.s ? x : null; }); };
  const R = { FAM, uth, ui, back, word, near: nearOf, find, clean, poor, index, verse, verseHTML, matns, shahid, key, clash, watch };
  G.Rasm = R; if (typeof module === 'object' && module.exports) module.exports = R; else if (G.document) watch(G.document);
})(typeof window !== 'undefined' ? window : globalThis);
