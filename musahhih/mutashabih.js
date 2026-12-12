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
  root.Mutashabih = { build, find, words, strip };
})(typeof window !== 'undefined' ? window : globalThis);
