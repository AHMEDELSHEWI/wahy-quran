/* مُصحِّح التلاوة — المتشابهات اللفظية: تُستخرج من نص المصحف نفسه (لا من كتاب). */
(function (root) {
  'use strict';
  let A = null, W = [], P = [], first = [], idx3 = null;
  const strip = w => w.replace(/[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/[ۥۦ]/g, '');
  function build(ayat) {
    A = ayat; W = []; P = []; first = [];
    ayat.forEach((a, i) => { first.push(W.length); a.u.split(' ').forEach((w, j) => { W.push(strip(w)); P.push(i); }); });
    first.push(W.length); idx3 = new Map();
    for (let g = 0; g + 2 < W.length; g++) { const k = W[g] + ' ' + W[g + 1] + ' ' + W[g + 2]; let l = idx3.get(k); if (!l) idx3.set(k, l = []); l.push(g); }
  }
  // places elsewhere that share at least 3 words in a row with this ayah (around word wi, or anywhere when wi < 0)
  function find(ai, wi, max) {
    if (!idx3) return [];
    const a0 = first[ai], a1 = first[ai + 1], from = wi >= 0 ? Math.max(a0, a0 + wi - 2) : a0, to = wi >= 0 ? Math.min(a1 - 3, a0 + wi) : a1 - 3;
    const best = new Map();
    for (let g = from; g <= to; g++) {
      const l = idx3.get(W[g] + ' ' + W[g + 1] + ' ' + W[g + 2]); if (!l || l.length > 300) continue;
      for (const h of l) {
        if (P[h] === ai) continue;
        let s = 0; while (g - s - 1 >= a0 && h - s - 1 >= first[P[h]] && W[g - s - 1] === W[h - s - 1]) s++;
        let e = 3; while (g + e < a1 && h + e < first[P[h] + 1] && W[g + e] === W[h + e]) e++;
        const run = { other: P[h], len: s + e, here: [g - s - a0, g + e - a0], there: [h - s - first[P[h]], h + e - first[P[h]]] };
        if (wi >= 0 && !(run.here[0] <= wi + 1 && run.here[1] >= wi)) continue;
        const o = best.get(run.other); if (!o || run.len > o.len) best.set(run.other, run);
      }
    }
    return [...best.values()].sort((x, y) => y.len - x.len || x.other - y.other).slice(0, max || 8);
  }
  function words(ai) { return A[ai].u.split(' '); }
  // his ask (Dec 22): at least three words before the similar part and three after it. Both places are walked word by word through
  // their surah, across as many ayat as it takes: words that still match stay part of the similar stretch ('sh'), then come n words
  // on each side ('df'). Only the start or the end of a surah gives fewer (start / end say so). from..to are word places in ayah ai.
  function around(ai, from, to, bi, bf, bt, n) {
    n = n || 3; const S = g => g < 0 || g >= W.length ? null : A[P[g]].s, sa = A[ai].s, sb = A[bi].s;
    let a0 = first[ai] + from, a1 = first[ai] + to, b0 = first[bi] + bf, b1 = first[bi] + bt;
    while (S(a0 - 1) === sa && S(b0 - 1) === sb && W[a0 - 1] === W[b0 - 1]) { a0--; b0--; }
    while (S(a1) === sa && S(b1) === sb && W[a1] === W[b1]) { a1++; b1++; }
    return { here: side(a0, a1, n), there: side(b0, b1, n) };
  }
  // every place of the mushaf that has these words in a row (global word numbers g0..g1-1), as the number of its first word
  function places(g0, g1) {
    const n = g1 - g0, l = n >= 3 && idx3 ? idx3.get(W[g0] + ' ' + W[g0 + 1] + ' ' + W[g0 + 2]) : null, out = [];
    for (const h of l || []) { let e = 3; while (e < n && W[h + e] === W[g0 + e]) e++; if (e >= n && A[P[h]].s === A[P[h + n - 1]].s) out.push(h); }
    return out;
  }
  const raw = () => ({ W, P, first, A });
  function side(g0, g1, n) {
    const s = A[P[g0]].s, list = []; let l = g0, r = g1;
    while (g0 - l < n && l > 0 && A[P[l - 1]].s === s) l--;
    while (r - g1 < n && r < W.length && A[P[r]].s === s) r++;
    for (let g = l; g < r; g++) list.push({ i: P[g], w: g - first[P[g]], c: g < g0 || g >= g1 ? 'df' : 'sh' });
    return { list, start: g0 - l < n, end: r - g1 < n };
  }
  // the same three words around a phrase of one ayah (its parts may be separated by «…»)
  function phrase(ai, ph, n) {
    const L = words(ai).map(strip); let from = -1, at = 0;
    for (const seg of String(ph).split('…')) { const Q = seg.trim().split(/\s+/).map(strip).filter(Boolean); if (!Q.length) continue;
      let j = at; while (j + Q.length <= L.length && !Q.every((x, q) => L[j + q] === x)) j++;
      if (j + Q.length > L.length) return null; if (from < 0) from = j; at = j + Q.length; }
    return from < 0 ? null : side(first[ai] + from, first[ai] + at, n || 3);
  }
  // one place as a line, in the order of the mushaf: word(item) writes a word, mark(number) an ayah mark after the ayah's last word,
  // dots stands for words left out; own = the ayah the line is about (its number is already in the heading above it)
  function line(sd, own, o) {
    const L = sd.list, out = []; if (!L.length) return '';
    if (sd.start) out.push(o.edge('أول السورة')); else if (L[0].w > 0) out.push(o.dots);
    const tie = o.tie || (s => s);   // an ayah mark never opens a line by itself: it stays with the word before it
    L.forEach((x, k) => { const m = o.mark(A[x.i].a), w = o.word(x), full = x.w === first[x.i + 1] - first[x.i] - 1;
      out.push(full ? tie(w + ' ' + m) : k < L.length - 1 ? w : tie(w + ' ' + o.dots + (x.i !== own ? ' ' + m : ''))); });
    if (sd.end) out.push(o.edge('آخر السورة'));
    return out.join(' ');
  }
  root.Mutashabih = { build, find, words, strip, around, phrase, line, places, raw };
})(typeof window !== 'undefined' ? window : globalThis);
