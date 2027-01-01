/* مُصحِّح التلاوة — مفتاح المتشابه من اسم السورة: حرف في اسم السورة يوافق حرفًا في اللفظ الذي يفرّق الموضع عن شبيهه
   (كالواو في «يوسف» و«وفوق كل ذي علم»). علامة للحفظ، لا بيانٌ لسبب ورود اللفظ. */
(function (root) {
  'use strict';
  const MARK = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/;
  const HZ = /[أإؤئءآ\u0654\u0655]/;
  let NAMES = null, NL = [], J = null, BY = null, P = null;
  // a letter with its harakat; a hamza that sits on a bare line (ـَٔ) is a letter of its own
  function clusters(w) {
    const C = [], S = [...String(w)];
    S.forEach((ch, i) => { let own = !MARK.test(ch);
      if (ch === '\u0640') { let j = i + 1; while (j < S.length && /[\u064B-\u0652]/.test(S[j])) j++; own = S[j] === '\u0654'; }
      if (own || !C.length) C.push(ch); else C[C.length - 1] += ch; });
    return C;
  }
  // the letter a cluster is read as: every hamza is one letter; alif (and the letters written for it) says nothing
  function letter(c) {
    const b = c[0]; if (HZ.test(c)) return 'ء';
    if (b === 'ٱ' || b === 'ا' || b === 'ى') return b === 'ى' && !/\u0670/.test(c) && /[\u064E-\u0652]/.test(c) ? 'ي' : '';
    if ((b === 'و' || b === 'ي') && /\u0670/.test(c) && !/[\u064E-\u0651]/.test(c)) return '';
    return b;
  }
  // letters of a word or a name, without the article; '' where a cluster takes no part
  function letters(w) {
    const C = clusters(w), L = C.map(letter), art = C.findIndex((c, i) => i < 3 && /^[ٱا]/.test(c) && !HZ.test(c) && C[i + 1] && C[i + 1][0] === 'ل');
    if (art >= 0 && (art === 0 || C[art][0] === 'ٱ') && C.length - art > 3) L[art + 1] = '';
    if (/^لل|^ولل|^فلل/.test(w.replace(new RegExp(MARK.source, 'g'), ''))) L[C.findIndex((c, i) => c[0] === 'ل' && C[i + 1] && C[i + 1][0] === 'ل') + 1] = '';
    if (/^آل /.test(w)) L[0] = L[1] = '';
    return L;
  }
  function setNames(n) { if (NAMES === n) return; NAMES = n; NL = n.map(letters); }
  const inName = (s, x) => NL[s - 1].includes(x);
  const RARE = 'ظغثخذضزشصطجقفكحعسبةدتهرءويمنل';   // the rarer letter is the easier one to hold on to
  // the words that follow (dir 1) or come before (dir -1) the shared stretch at every place it is found at
  // more = how many words past the differing word the two places share again (كذلك زين … ما كانوا يعملون): a place counts only when it has those too
  function group(g0, g1, dir, more) {
    const R = root.Mutashabih.raw(), M = new Map();
    for (const h of spots(g0, g1, dir, more || 0)) { const s = R.A[R.P[h]].s, g = dir > 0 ? h + g1 - g0 : h - 1, ok = g >= 0 && g < R.W.length && R.A[R.P[g]].s === s;
      const w = ok ? R.W[g] : '', k = w; if (!M.has(k)) M.set(k, { w, g, s: new Set() }); M.get(k).s.add(s); }
    return M;
  }
  function spots(g0, g1, dir, more) {
    const W = root.Mutashabih.raw().W, L = root.Mutashabih.places(g0, g1); if (!more) return L; const at = (h, j) => dir > 0 ? h + g1 - g0 + j : h - 1 - j;
    return L.filter(h => { for (let j = 1; j <= more; j++) if (W[at(h, j)] !== W[at(g0, j)]) return false; return true; });
  }
  const word = g => { const R = root.Mutashabih.raw(), i = R.P[g]; return R.A[i].u.split(' ')[g - R.first[i]]; };
  // letters that hold for this place against every other place of the same stretch: they are in the name of each surah that has this
  // wording and in no name of a surah that has another, and no other wording has them
  function tells(M, k) {
    const me = M.get(k); if (!me || !me.w) return []; const L = [...new Set(letters(word(me.g)).filter(Boolean))], others = [...M].filter(([x]) => x !== k).map(x => x[1]); if (!others.length) return [];
    const OL = others.map(o => o.w ? letters(word(o.g)) : []);
    return L.filter(x => [...me.s].every(s => inName(s, x)) && others.every((o, i) => ![...o.s].some(s => inName(s, x)) && !OL[i].includes(x)));
  }
  // the opposite way: the two wordings are one letter apart, and the surah whose name has that letter is the one whose wording lacks it
  function swaps(M) {
    if (M.size !== 2) return null; const [x, y] = [...M.values()]; if (!x.w || !y.w) return null;
    const [lo, sh] = x.w.length > y.w.length ? [x, y] : [y, x]; if (lo.w.length !== sh.w.length + 1) return null;
    let i = 0; while (i < sh.w.length && lo.w[i] === sh.w[i]) i++; if (lo.w.slice(i + 1) !== sh.w.slice(i)) return null;
    const a = letters(word(lo.g)), b = letters(word(sh.g)), extra = a.filter(Boolean).slice(); for (const c of b.filter(Boolean)) { const q = extra.indexOf(c); if (q >= 0) extra.splice(q, 1); }
    if (extra.length !== 1) return null; const c = extra[0];
    return [...sh.s].every(s => inName(s, c)) && ![...lo.s].some(s => inName(s, c)) ? { c, lo, sh, st: i === 0 ? 1 : 0 } : null;
  }
  // which of the letters to show for a surah's name and a word: two that stand side by side in both, else the clearest one
  function choose(s, w, L) {
    const A = NL[s - 1].filter(Boolean), B = letters(w).filter(Boolean);
    for (let i = 0; i + 1 < B.length; i++) if (L.includes(B[i]) && L.includes(B[i + 1]) && A.some((x, j) => x === B[i] && A[j + 1] === B[i + 1])) return [B[i], B[i + 1]];
    return L.slice().sort((x, y) => (B[0] === y) - (B[0] === x) || RARE.indexOf(x) - RARE.indexOf(y)).slice(0, 1);
  }

  // ---------- the books ----------
  // data/surahkeys.json: b = the books, k = [book, page, surah, ayah, word number, letters, 1 = the opposite way (the letter is in the name and left out of the wording)]
  function load() {
    if (!P) P = fetch('data/surahkeys.json?v=1').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(use).catch(e => { P = null; });
    return P;
  }
  function use(j) { J = j; BY = new Map(); for (const k of j.k) { const id = k[2] + ':' + k[3]; if (!BY.has(id)) BY.set(id, []); BY.get(id).push(k); } return j; }

  // ---------- the key of one pair ----------
  // sa, sb = the two places as Mutashabih.around gives them. Gives { here, there }, each null or { s, i, w, L, src, rev }: the letters L of the
  // surah's name that are marked in word w of ayah i; rev = 1: the letter is in the name and not in this wording, 2: in this wording and not in the name.
  function frame(sa, sb) {
    const R = root.Mutashabih.raw(), at = x => R.first[x.i] + x.w, G = [sa, sb].map(sd => { const sh = sd.list.filter(x => x.c === 'sh'); return sh.length ? [at(sh[0]), at(sh[sh.length - 1]) + 1] : null; });
    if (!G[0] || !G[1]) return null; const S = [sa, sb].map(sd => R.A[sd.list[0].i].s); if (S[0] === S[1]) return null;
    const n = [sa, sb].map(sd => ({ '-1': sd.list.findIndex(x => x.c === 'sh'), 1: sd.list.length - 1 - sd.list.map(x => x.c).lastIndexOf('sh') }));
    const more = d => { let j = 0; const g = (q, k) => d > 0 ? G[q][1] + k : G[q][0] - 1 - k, ok = (q, k) => { const x = g(q, k); return x >= 0 && x < R.W.length && R.A[R.P[x]].s === S[q]; };
      while (j < 6 && ok(0, j + 1) && ok(1, j + 1) && R.W[g(0, j + 1)] === R.W[g(1, j + 1)]) j++; return j; };
    const cell = (q, g) => ({ s: S[q], i: R.P[g], w: g - R.first[R.P[g]] });
    // the word k past the shared stretch tells nothing when the other place has the same word there, or one with the same letters
    const same = (q, d, k, L) => { const o = 1 - q, at = p => d > 0 ? G[p][1] + k : G[p][0] - 1 - k; if (k >= n[o][d]) return false; return R.W[at(o)] === R.W[at(q)] || !!L && L.every(c => letters(word(at(o))).includes(c)); };
    return { R, G, S, n, more, cell, same };
  }
  // for the builder of the data (not used by the program): the words of the first place that a book's letters may stand in
  function probe(sa, sb, L, b, rev) {
    const F = frame(sa, sb), out = []; if (!F) return out; const { R, G, S, n, more, cell, same } = F;
    for (const d of [1, -1]) for (let k = 0; k < n[0][d]; k++) { if (same(0, d, k, rev ? null : L)) continue; const at = q => d > 0 ? G[q][1] + k : G[q][0] - 1 - k, c = cell(0, at(0)), X = letters(word(at(0))); if (rev ? L.some(x => X.includes(x)) : !L.every(x => X.includes(x))) continue;
      const bb = [b[0], b[1], b[2], R.A[c.i].a, c.w, L.join('')], o = k < n[1][d] ? at(1) : -1;
      out.push(Object.assign(c, { d, k, ok: holds(bb, G[0], d, k, S[0], S[1], more(d)), other: o < 0 ? '' : word(o) })); }
    return out;
  }
  function pair(sa, sb) {
    const F = frame(sa, sb); if (!F) return null; const { R, G, S, n, more, cell, same } = F;
    for (const book of [1, 0]) for (const d of [1, -1]) {
      const out = [null, null];
      if (book) [0, 1].forEach(q => { for (let k = 0; k < n[q][d] && !out[q]; k++) { const g = d > 0 ? G[q][1] + k : G[q][0] - 1 - k, c = cell(q, g);
        for (const b of BY && BY.get(S[q] + ':' + R.A[c.i].a) || []) if (b[4] === c.w && !(b[6] ? 0 : same(q, d, k, [...b[5]])) && holds(b, G[q], d, k, S[q], S[1 - q], more(d))) { out[q] = Object.assign(c, { L: [...b[5]], src: b, rev: b[6] ? 1 : 0, st: b[6] ? 1 : 0 }); break; } } });
      if (book && !out[0] && !out[1]) continue;
      const M = group(G[0][0], G[0][1], d, more(d));
      [0, 1].forEach(q => { if (out[q] || !n[q][d]) return; const g = d > 0 ? G[q][1] : G[q][0] - 1, L = tells(M, R.W[g]); if (L.length) out[q] = Object.assign(cell(q, g), { L: choose(S[q], word(g), L), src: null, rev: 0 }); });
      // the letter beside the book's one, when it holds too (the book marks the hamza of الأنعام and of إنّ; the nun after it is the program's own)
      [0, 1].forEach(q => { const k = out[q], g = d > 0 ? G[q][1] : G[q][0] - 1; if (!k || !k.src || k.rev || k.L.length !== 1 || !n[q][d] || k.w !== g - R.first[R.P[g]] || k.i !== R.P[g]) return;
        const L = tells(M, R.W[g]), c = L.length ? choose(S[q], word(g), L) : []; if (c.length === 2 && c[0] === k.L[0]) { k.more = c[1]; k.L = c; } });
      if (!out[0] && !out[1]) { const x = swaps(M); if (x) [0, 1].forEach(q => { const g = d > 0 ? G[q][1] : G[q][0] - 1; if (n[q][d]) out[q] = Object.assign(cell(q, g), { L: [x.c], src: null, rev: R.W[g] === x.sh.w ? 1 : 2, st: x.st }); }); }
      if (out[0] && out[0].rev === 1 && !out[1] || out[1] && out[1].rev === 1 && !out[0]) { const q = out[0] ? 1 : 0, o = out[1 - q], g = d > 0 ? G[q][1] : G[q][0] - 1; if (n[q][d] && letters(word(g)).includes(o.L[0])) out[q] = Object.assign(cell(q, g), { L: o.L, src: o.src, rev: 2, st: 1 }); }
      if (out[0] || out[1]) return { here: out[0], there: out[1] };
    }
    return null;
  }
  // a book's key is shown only where it is true of every place of the shared stretch: no other surah whose name has the letters has another wording there
  function holds(b, g, d, k, s, so, more) {
    const L = [...b[5]], R = root.Mutashabih.raw(), has = x => L.every(c => inName(x, c)); if (has(so)) return false;
    let mine = null; const O = []; for (const h of spots(g[0], g[1], d, k ? 0 : more)) { const z = R.A[R.P[h]].s, q = d > 0 ? h + g[1] - g[0] + k : h - 1 - k, w = q >= 0 && q < R.W.length && R.A[R.P[q]].s === z ? R.W[q] : ''; if (z === s && R.A[R.P[q]] && R.A[R.P[q]].a === b[3] && q - R.first[R.P[q]] === b[4]) mine = w; O.push([z, w]); }
    return mine !== null && !O.some(([z, w]) => w !== mine && has(z));
  }

  // ---------- how it is written ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const CALL = { 'ء': 'الهمزة', 'ب': 'الباء', 'ت': 'التاء', 'ة': 'التاء المربوطة', 'ث': 'الثاء', 'ج': 'الجيم', 'ح': 'الحاء', 'خ': 'الخاء', 'د': 'الدال', 'ذ': 'الذال', 'ر': 'الراء', 'ز': 'الزاي', 'س': 'السين', 'ش': 'الشين', 'ص': 'الصاد', 'ض': 'الضاد', 'ط': 'الطاء', 'ظ': 'الظاء', 'ع': 'العين', 'غ': 'الغين', 'ف': 'الفاء', 'ق': 'القاف', 'ك': 'الكاف', 'ل': 'اللام', 'م': 'الميم', 'ن': 'النون', 'ه': 'الهاء', 'و': 'الواو', 'ي': 'الياء' };
  let styled = 0;
  function css() { if (styled || typeof document === 'undefined') return; styled = 1; const st = document.createElement('style');
    st.textContent = '.skl,.wq .skl{color:#1450c8!important;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.32em;text-decoration-skip-ink:none}.dwp.on .skl{color:#fff!important}.skn{font-size:14px;line-height:1.9;color:#333;margin:2px 2px 6px}.skn .small{color:#666}.skn .ghb{margin-inline-start:4px}'; document.head.appendChild(st); }
  // a word or a surah's name with the key's letters marked; the other letters keep their joining, for the mark is only a colour and a line
  function mark(t, L) {
    const C = clusters(t), on = marks(t, L); css(); return C.map((c, i) => (on.has(i) && !on.has(i - 1) ? '<span class="skl">' : '') + esc(c) + (on.has(i) && !on.has(i + 1) ? '</span>' : '')).join('');
  }
  // which letters of the word carry the mark, as numbers of its clusters
  function marks(t, L) {
    const X = letters(t), on = new Set(), full = X.map((x, i) => [x, i]).filter(x => x[0]);
    if (L.length === 2) for (let i = 0; i + 1 < full.length; i++) if (full[i][0] === L[0] && full[i + 1][0] === L[1]) { on.add(full[i][1]); on.add(full[i + 1][1]); break; }
    if (!on.size) for (const c of L) { const i = X.indexOf(c); if (i >= 0) on.add(i); }
    return on;
  }
  const nameHTML = (s, key) => key && key.rev !== 2 ? mark(NAMES[s - 1], key.L) : esc(NAMES[s - 1]);
  const wordHTML = (t, key) => key && key.rev !== 1 ? mark(t, key.L) : esc(t);
  const pdf = b => '<button type="button" class="ghb" data-skb="' + b[0] + ':' + b[1] + '">' + esc(J.b[b[0]].t) + '، صفحة الكتاب <bdi>pdf</bdi></button>';
  // the line under a pair, as short as it can be: whose letters, and whose key it is (a book's page, or the program's own proposal)
  function note(K) {
    const A = (Array.isArray(K) ? K : K ? [K.here, K.there] : []).filter(Boolean); if (!A.length) return ''; css();
    const c = k => k.L.filter(x => x !== k.more).map(x => CALL[x]).join(' و'), N = k => '«' + esc(NAMES[k.s - 1]) + '»', own = '<span class="small">مقترح من البرنامج</span>', G = [], seen = new Set();
    A.sort((x, y) => x.rev - y.rev).forEach(k => { const at = k.st ? ' أول' : '', t = k.rev === 1 ? c(k) + ' في اسم ' + N(k) + ' دون' + at + ' لفظها' : k.rev === 2 ? c(k) + ' في' + at + ' لفظ ' + N(k) + ' دون اسمها' : N(k) + ': ' + c(k), f = k.src ? pdf(k.src) : own;
      if (seen.has(t)) return; seen.add(t); const m = k.more ? '<span class="small">و' + CALL[k.more] + ' بعدها مقترحة من البرنامج</span>' : '', g = G.find(x => x.f === f); if (g) { g.t.push(t); g.m += m; } else G.push({ f, t: [t], m }); });
    return '<div class="skn">' + G.map(g => '<div>' + g.t.join('، ') + '. ' + g.f + (g.m ? ' ' + g.m : '') + '</div>').join('') + '</div>';
  }
  // the keys of a list of places [{ i, sd }] (sd = the words shown of ayah i): for each, the one key that holds against every place of another surah in the list, when its word is one of those shown
  function places(T) {
    const M = root.Mutashabih, A = M.raw().A; return T.map(x => { if (!x || !x.sd) return null; let key = null;
      for (const y of T) { if (!y) return null; if (A[y.i].s === A[x.i].s) continue; const r = M.find(x.i, -1, 400).find(r => r.other === y.i); if (!r) return null;
        const X = M.around(x.i, r.here[0], r.here[1], y.i, r.there[0], r.there[1], 3), K = pair(X.here, X.there), k = K && K.here; if (!k || !x.sd.list.some(w => w.i === k.i && w.w === k.w)) return null;
        if (key && (key.i !== k.i || key.w !== k.w || key.L.join() !== k.L.join() || key.rev !== k.rev)) return null; key = key && key.src ? key : k; }
      return key; });
  }
  const LEGEND = 'الحرف الأزرق مشترك بين اسم السورة ولفظها، علامةً للحفظ لا تفسيرًا.';
  if (typeof document !== 'undefined') document.addEventListener('click', e => { const z = e.target.closest && e.target.closest('[data-skb]'); if (!z || !J) return; e.stopPropagation(); e.preventDefault();
    const [b, p] = z.dataset.skb.split(':').map(Number), B = J.b[b], K = root.TafScan && root.TafScan.BOOKS; if (!K) return; const id = 'sk-' + b; if (!K[id]) K[id] = B.s; root.TafScan.zoom(id, p + B.s.off); }, true);
  root.SurahKeys = { clusters, letters, setNames, group, tells, swaps, choose, word, inName, load, use, pair, places, marks, probe, mark, nameHTML, wordHTML, note, LEGEND, CALL, cite: b => esc(J.b[b[0]].t) + '، ص ' + AR(b[1]), ready: () => !!J };
})(typeof window !== 'undefined' ? window : globalThis);
