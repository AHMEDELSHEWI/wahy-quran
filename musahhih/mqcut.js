// one ayah out of a whole-surah recording that has no ayah times on mp3quran.net (Sheikh Abdul Rashid Sufi's Khalaf an Hamza),
// guided by the same reciter's own Hafs recording, which has them: the Hafs times, stretched to this recording's length,
// say roughly where the ayah is; the listening model then finds its first and last sound exactly in that stretch.
// Each ayah found becomes a fixed point, so the next guess in the same surah is closer.
window.MqCut = (() => {
  const ANC = new Map();
  const sim = (x, y) => { x = x.slice(0, 400); y = y.slice(0, 400); const n = x.length, m = y.length; if (!n || !m) return 0; let pr = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) { const cu = [i]; for (let j = 1; j <= m; j++) cu[j] = Math.min(pr[j] + 1, cu[j - 1] + 1, pr[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); pr = cu; } return 1 - pr[m] / Math.max(n, m); };   // surah -> [[hafsTime, thisTime], ...]
  // deps: {timing(s,id), map(url), byteAt(m,t), rng(url,a,b), decode(buf), infer(x) -> {lp,T,V}, vocab}
  async function ayah(a, folder, guideId, guideFolder, deps) {
    const p3 = n => String(n).padStart(3, '0'), url = 'https://cdn.mp3quran.net/audio/' + folder + '/' + p3(a.s) + '.mp3';
    const gUrl = 'https://cdn.mp3quran.net/audio/' + guideFolder + '/' + p3(a.s) + '.mp3';
    const [T, mK, mH] = await Promise.all([deps.timing(a.s, guideId), deps.map(url), deps.map(gUrl)]);
    const L = Array.isArray(T) ? T : [], t = L.find(x => +x.ayah === a.a); if (!t) throw new Error('توقيت الآية غير متاح');
    const sec = v => (v != null ? v : 0) / 1000, st = sec(t.start_time != null ? t.start_time : t.startTime), en = sec(t.end_time != null ? t.end_time : t.endTime);
    const dK = mK.dur || 0, dH = mH.dur || Math.max(...L.map(x => sec(x.end_time != null ? x.end_time : x.endTime)));
    if (!(dK > 0 && dH > 0)) throw new Error('مدة التسجيل غير معروفة');
    let A = ANC.get(a.s); if (!A) { A = [[0, 0], [dH, dK]]; ANC.set(a.s, A); }
    const pred = h => { let i = 0; while (i < A.length - 2 && A[i + 1][0] <= h) i++; const [h0, k0] = A[i], [h1, k1] = A[i + 1]; return h1 > h0 ? k0 + (h - h0) * (k1 - k0) / (h1 - h0) : k0; };
    const near = h => Math.min(...A.map(p => Math.abs(p[0] - h)));
    const ps = pred(st), pe = pred(en), m = Math.min(25, 3 + 0.05 * Math.min(near(st), near(en)));
    let w0 = Math.max(0, ps - m), w1 = Math.min(dK, pe + m), x, F, f0 = -1, f1 = -1;
    const ids = [...a.p].map(c => deps.vocab.indexOf(c) + 1).filter(v => v > 0), K = Math.min(4, ids.length);
    const avg = (arr, i0, i1) => { let t = 0, n = 0; for (let i = i0; i < i1; i++) { t += arr[i]; n++; } return n ? t / n : 0; };
    // the guess can be off: when the ayah's first or last sound lies against the edge of the stretch, or is heard
    // only faintly there (squeezed in because the rest was cut off), or the whole ayah is heard faintly, widen and look again
    let best = null;
    for (let tryN = 0; tryN < 5; tryN++) {
      const u = await deps.rng(url, deps.byteAt(mK, w0), deps.byteAt(mK, w1)); x = await deps.decode(u.buffer.slice(0));
      const o = await deps.infer(x); F = Engine.forcedAlign(o.lp, o.T, o.V, ids, true);
      f0 = -1; f1 = -1; for (let i = 0; i < F.first.length; i++) if (F.first[i] >= 0) { f0 = F.first[i]; break; }
      for (let i = F.last.length - 1; i >= 0; i--) if (F.last[i] >= 0) { f1 = F.last[i]; break; }
      const len = x.length / 16000, tS = f0 * 0.02 - 0.4, tE = f1 * 0.02 - 0.4, all = avg(F.conf, 0, ids.length);
      // what the model hears between the two ends, against the ayah's text: a wrong place reads as something else
      const heard = f0 >= 0 && f1 > f0 ? Engine.ctcGreedy(o.lp.subarray(f0 * o.V, (f1 + 1) * o.V), f1 - f0 + 1, o.V, deps.vocab).text : '', sc = sim(heard, a.p);
      if (!best || sc > best.sc) best = { sc, x, f0, f1, w0, w1 };
      const cutS = w0 > 0 && (f0 < 0 || tS < 1 || avg(F.conf, 0, K) < 0.2), cutE = w1 < dK && (f1 < 0 || tE > len - 1 || avg(F.conf, ids.length - K, ids.length) < 0.2);
      const lost = (all < 0.3 || sc < 0.7) && (w0 > 0 || w1 < dK);
      if (!cutS && !cutE && !lost) break;
      if (cutS || lost) w0 = Math.max(0, w0 - (lost ? 20 : 12)); if (cutE || lost) w1 = Math.min(dK, w1 + (lost ? 20 : 12));
    }
    ({ x, f0, f1, w0, w1 } = best); if (best.sc < 0.6) throw new Error('لم يُعثَر على الآية في التسجيل');
    if (f0 < 0 || f1 <= f0) throw new Error('لم يُعثَر على الآية في التسجيل');
    const s0 = Math.max(0, f0 * 0.02 - 0.4 - 0.15), s1 = Math.min(x.length / 16000, f1 * 0.02 - 0.4 + 0.35);
    const ratio = (s1 - s0) / Math.max(0.5, (pe - ps));
    if (ratio < 0.45 || ratio > 2.4) throw new Error('لم يُعثَر على الآية في التسجيل');
    // fixed points for the next ayat of this surah
    A.push([st, w0 + s0], [en, w0 + s1]); A.sort((p, q) => p[0] - q[0]);
    for (let i = A.length - 1; i > 0; i--) if (A[i][1] < A[i - 1][1] || A[i][0] === A[i - 1][0]) A.splice(i, 1);
    return { url, x: x.slice(Math.round(s0 * 16000), Math.round(s1 * 16000)), off: w0 + s0, end: w0 + s1 };
  }
  return { ayah };
})();
