/* مُصحِّح التلاوة — القراءة همسًا أو بصوت خافت بين الناس (طلبه في ٢٥ ديسمبر ٢٠٢٦: «يا دوبك لو بهمس فقط يبدأ يسمعني على طول … ويطلع الاخطاء اللي فيه كمان»).
   The listening engine says, sound by sound, whether what it hears is whispered. A whisper has no voice in it: two letters that differ only by the
   voice (الجهر) sound alike in it, so a mistake that rests on that alone is not judged. Everything else is judged as usual.
   Figures and how they were measured: quran-corrector/bench/hams-2026-12-25.md in the project's files; lab: branch lab-hams. */
(() => { 'use strict'; const W = typeof window === 'undefined' ? globalThis : window;
  const PAIRS = ['دت', 'ذث', 'زس', 'زص', 'غخ', 'عح', 'ضط', 'جش', 'ظث'], SAME = new Set(PAIRS.flatMap(p => [p, p[1] + p[0]]));
  let L = [], on = false, told = false, t0 = 0, found = false, near = false;
  const begin = () => { L = []; on = false; told = false; found = false; near = false; t0 = performance.now(); };
  // one hearing of the engine: only the moments in which it hears a letter count
  function note(o) { const w = o && o.wh; if (!w || !o.lp) return; let n = 0, s = 0; for (let t = 0; t < o.T; t++) if (o.lp[t * o.V] < -0.7) { n++; s += 1 / (1 + Math.exp(-w[t])); } if (n < 4) return;
    L.push([n, s]); let N = 0, S = 0; for (let i = L.length - 1; i >= 0; i--) { N += L[i][0]; S += L[i][1]; if (N > 260) { L = L.slice(i); break; } } if (N < 30) return; const p = S / N; on = p > (on ? 0.4 : 0.65); }
  const base = g => (g || '').replace(/[َُِۣ۪ڇؙۜ]/g, '')[0] || '';
  const blind = e => (e.kind === 'letter' || e.kind === 'tajweed') && e.exp && e.got && base(e.exp) !== base(e.got) && SAME.has(base(e.exp) + base(e.got));
  function adjust(errs) { if (!on || !errs || !errs.length) return errs; const out = errs.filter(e => !blind(e)); out.tm = errs.tm; out.quality = errs.quality; return out; }
  // one short line, once in a sitting
  function say(show) { if (on && !told) { told = true; show('أسمع همسك وأصحّحه، إلا ما لا يفرّق بينه غير الجهر، كالدال والتاء.'); } }
  // two answers to one sound, of the first engine and of the one taught to whisper: how whispered it is, and in how many of the moments of a letter both hear the same
  function pair(o, h) { const V = o.V, T = Math.min(o.T, h.T), A = new Int16Array(T), B = new Int16Array(T); let n = 0, s = 0, m = 0, k = 0;
    for (let t = 0; t < T; t++) { let a = 0, b = 0; for (let v = 1; v < V; v++) { if (o.lp[t * V + v] > o.lp[t * V + a]) a = v; if (h.lp[t * V + v] > h.lp[t * V + b]) b = v; } A[t] = a; B[t] = b; }
    for (let t = 0; t < T; t++) { if (B[t]) { n++; s += 1 / (1 + Math.exp(-h.wh[t])); } if (!B[t] && !A[t]) continue; k++; let hit = 0; for (let d = -3; d <= 3 && !hit; d++) { const x = B[t] ? A[t + d] : B[t + d]; hit = x === (B[t] || A[t]); } m += hit; }
    return { n, wh: n ? s / n : 0, k, like: k ? m / k : 1 }; }
  // letters are heard, yet no place in the mushaf fits them: what is around him is louder than he is
  function step(r, live, show) { if (!r) return; if (r.mode === 'track') { found = true; say(show); return; } if (found || near || !live) return;
    if (performance.now() - t0 > 14000 && (r.heard || '').length > 12) { near = true; show('ما حولك أعلى من صوتك. قرّب الهاتف من فمك.'); } }
  W.Hams = { pair, begin, note, adjust, step, on: () => on };
})();
