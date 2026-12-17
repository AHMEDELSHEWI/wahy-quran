// one ayah out of a whole-surah recording that has no ayah times on mp3quran.net (Sheikh Abdul Rashid Sufi's Khalaf an Hamza),
// guided by the same reciter's own Hafs recording, which has them: the Hafs times, stretched to this recording's length,
// say roughly where the ayah is; the listening model then finds its first and last sound exactly in that stretch.
// Each ayah found becomes a fixed point, so the next guess in the same surah is closer.
window.MqCut = (() => {
  const ANC = new Map();   // surah -> [[hafsTime, thisTime], ...]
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
    const w0 = Math.max(0, ps - m), w1 = Math.min(dK, pe + m);
    const u = await deps.rng(url, deps.byteAt(mK, w0), deps.byteAt(mK, w1)); const x = await deps.decode(u.buffer.slice(0));
    const o = await deps.infer(x), ids = [...a.p].map(c => deps.vocab.indexOf(c) + 1).filter(v => v > 0);
    const F = Engine.forcedAlign(o.lp, o.T, o.V, ids, true);
    let f0 = -1, f1 = -1; for (let i = 0; i < F.first.length; i++) if (F.first[i] >= 0) { f0 = F.first[i]; break; }
    for (let i = F.last.length - 1; i >= 0; i--) if (F.last[i] >= 0) { f1 = F.last[i]; break; }
    if (f0 < 0 || f1 <= f0) throw new Error('لم تُعثر على الآية في التسجيل');
    const s0 = Math.max(0, f0 * 0.02 - 0.4 - 0.15), s1 = Math.min(x.length / 16000, f1 * 0.02 - 0.4 + 0.35);
    const ratio = (s1 - s0) / Math.max(0.5, (pe - ps));
    if (ratio < 0.45 || ratio > 2.4) throw new Error('لم تُعثر على الآية في التسجيل');
    // fixed points for the next ayat of this surah
    A.push([st, w0 + s0], [en, w0 + s1]); A.sort((p, q) => p[0] - q[0]);
    for (let i = A.length - 1; i > 0; i--) if (A[i][1] < A[i - 1][1] || A[i][0] === A[i - 1][0]) A.splice(i, 1);
    return { url, x: x.slice(Math.round(s0 * 16000), Math.round(s1 * 16000)), off: w0 + s0, end: w0 + s1 };
  }
  return { ayah };
})();
