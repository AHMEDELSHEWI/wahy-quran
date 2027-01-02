window.__DL=(...a)=>{ window.__D.push(a.join(' ')); };
window.__D=[];
/* مُصحِّح التلاوة — engine (mel features, CTC decode, error explanation). Port of quran-transcript explain_error core (MIT). */
(function (root) {
  'use strict';
  const SR = 16000, NFFT = 400, HOP = 160, NMEL = 80;
  // ---------- log-mel (Whisper / faster-whisper style) ----------
  function hzToMel(f) { const fsp = 200 / 3; if (f < 1000) return f / fsp; return 15 + Math.log(f / 1000) / (Math.log(6.4) / 27); }
  function melToHz(m) { const fsp = 200 / 3; if (m < 15) return m * fsp; return 1000 * Math.exp((Math.log(6.4) / 27) * (m - 15)); }
  let _filters = null, _win = null;
  function melFilters() {
    if (_filters) return _filters;
    const nb = NFFT / 2 + 1, fft = new Float64Array(nb);
    for (let i = 0; i < nb; i++) fft[i] = i * SR / NFFT;
    const mmin = hzToMel(0), mmax = hzToMel(SR / 2), pts = new Float64Array(NMEL + 2);
    for (let i = 0; i < NMEL + 2; i++) pts[i] = melToHz(mmin + (mmax - mmin) * i / (NMEL + 1));
    const W = new Float32Array(NMEL * nb);
    for (let m = 0; m < NMEL; m++) {
      const lo = pts[m], c = pts[m + 1], hi = pts[m + 2], en = 2 / (hi - lo);
      for (let k = 0; k < nb; k++) {
        const l = (fft[k] - lo) / (c - lo), r = (hi - fft[k]) / (hi - c);
        W[m * nb + k] = Math.max(0, Math.min(l, r)) * en;
      }
    }
    return (_filters = W);
  }
  function tables() {
    if (_win) return;
    _win = new Float32Array(NFFT); for (let n = 0; n < NFFT; n++) _win[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / NFFT);
  }
  // the power of the 201 bands of one 400-sample frame. The 400 real samples are taken as 200 complex ones, turned by a transform of
  // 5, 5, 4 and 2, and put apart again: the same values as summing every band sample by sample (which cost a weak phone more than a tenth
  // of its time), differing only in the last digits of the arithmetic.
  const power = (() => { const N = NFFT / 2, RAD = [5, 5, 4, 2]; let S = null, are, aim, bre, bim, ucs, usn;
    const init = () => { are = new Float64Array(N); aim = new Float64Array(N); bre = new Float64Array(N); bim = new Float64Array(N); S = []; let n = N, s = 1;
      for (const r of RAD) { const m = n / r, wr = new Float64Array(m * r), wi = new Float64Array(m * r); for (let p = 0; p < m; p++) for (let q = 0; q < r; q++) { const a = -2 * Math.PI * p * q / n; wr[p * r + q] = Math.cos(a); wi[p * r + q] = Math.sin(a); } S.push([r, m, s, wr, wi]); n = m; s *= r; }
      ucs = new Float64Array(N + 1); usn = new Float64Array(N + 1); for (let k = 0; k <= N; k++) { ucs[k] = Math.cos(2 * Math.PI * k / NFFT); usn[k] = -Math.sin(2 * Math.PI * k / NFFT); } };
    const C1 = Math.cos(2 * Math.PI / 5), C2 = Math.cos(4 * Math.PI / 5), S1 = Math.sin(2 * Math.PI / 5), S2 = Math.sin(4 * Math.PI / 5);
    return (fr, pw) => { if (!S) init(); let xr = are, xi = aim, yr = bre, yi = bim; for (let i = 0; i < N; i++) { xr[i] = fr[2 * i]; xi[i] = fr[2 * i + 1]; }
      for (const [r, m, s, wr, wi] of S) { for (let p = 0; p < m; p++) for (let q = 0; q < s; q++) { const i0 = q + s * p, sm = s * m, o = q + s * r * p, w = p * r;
          const put = (j, a, b) => { yr[o + s * j] = a * wr[w + j] - b * wi[w + j]; yi[o + s * j] = a * wi[w + j] + b * wr[w + j]; };
          const a0 = xr[i0], b0 = xi[i0], a1 = xr[i0 + sm], b1 = xi[i0 + sm];
          if (r === 2) { put(0, a0 + a1, b0 + b1); put(1, a0 - a1, b0 - b1); continue; }
          const a2 = xr[i0 + 2 * sm], b2 = xi[i0 + 2 * sm], a3 = xr[i0 + 3 * sm], b3 = xi[i0 + 3 * sm];
          if (r === 4) { const p0 = a0 + a2, q0 = b0 + b2, p1 = a0 - a2, q1 = b0 - b2, p2 = a1 + a3, q2 = b1 + b3, p3 = a1 - a3, q3 = b1 - b3; put(0, p0 + p2, q0 + q2); put(1, p1 + q3, q1 - p3); put(2, p0 - p2, q0 - q2); put(3, p1 - q3, q1 + p3); continue; }
          const a4 = xr[i0 + 4 * sm], b4 = xi[i0 + 4 * sm], pa = a1 + a4, pb = b1 + b4, ma = a1 - a4, mb = b1 - b4, qa = a2 + a3, qb = b2 + b3, na = a2 - a3, nb = b2 - b3;
          const ra = a0 + C1 * pa + C2 * qa, rb = b0 + C1 * pb + C2 * qb, ta = a0 + C2 * pa + C1 * qa, tb = b0 + C2 * pb + C1 * qb, ua = S1 * mb + S2 * nb, ub = S1 * ma + S2 * na, va = S2 * mb - S1 * nb, vb = S2 * ma - S1 * na;
          put(0, a0 + pa + qa, b0 + pb + qb); put(1, ra + ua, rb - ub); put(2, ta + va, tb - vb); put(3, ta - va, tb + vb); put(4, ra - ua, rb + ub); }
        let t = xr; xr = yr; yr = t; t = xi; xi = yi; yi = t; }
      for (let k = 0; k <= N; k++) { const i = k % N, j = (N - k) % N, er = (xr[i] + xr[j]) / 2, ei = (xi[i] - xi[j]) / 2, or = (xi[i] + xi[j]) / 2, oi = (xr[j] - xr[i]) / 2, re = er + or * ucs[k] - oi * usn[k], im = ei + or * usn[k] + oi * ucs[k]; pw[k] = re * re + im * im; } }; })();
  // each of the 80 sums reads only the few bands under it
  let _span = null; const spans = W => { if (_span) return _span; const nb = NFFT / 2 + 1; _span = new Uint8Array(NMEL * 2); for (let m = 0; m < NMEL; m++) { let a = 0, b = nb; while (a < nb && !W[m * nb + a]) a++; while (b > a && !W[m * nb + b - 1]) b--; _span[2 * m] = a; _span[2 * m + 1] = b; } return _span; };
  function logMel(x) {
    tables(); const W = melFilters(), Z = spans(W), nb = NFFT / 2 + 1, pad = NFFT / 2;
    const L = x.length, P = new Float32Array(L + 2 * pad);
    for (let i = 0; i < P.length; i++) { let j = i - pad; if (j < 0) j = -j; if (j >= L) j = 2 * (L - 1) - j; P[i] = x[Math.max(0, Math.min(L - 1, j))]; }
    const nFrames = 1 + Math.floor((P.length - NFFT) / HOP) - 1; // drop last frame
    const out = new Float32Array(NMEL * nFrames), fr = new Float32Array(NFFT), pw = new Float32Array(nb);
    let mx = -Infinity;
    for (let t = 0; t < nFrames; t++) {
      const o = t * HOP;
      for (let n = 0; n < NFFT; n++) fr[n] = P[o + n] * _win[n];
      power(fr, pw);
      for (let m = 0; m < NMEL; m++) {
        let s = 0; const b = m * nb;
        for (let k = Z[2 * m]; k < Z[2 * m + 1]; k++) s += W[b + k] * pw[k];
        const v = Math.log10(Math.max(s, 1e-10)); out[m * nFrames + t] = v; if (v > mx) mx = v;
      }
    }
    for (let i = 0; i < out.length; i++) out[i] = (Math.max(out[i], mx - 8) + 4) / 4;
    return { data: out, T: nFrames };
  }
  function prepareInput(audio16k) {
    const lead = Math.round(0.4 * SR), a = new Float32Array(audio16k.length + 2 * lead);
    a.set(audio16k, lead);
    const mel = logMel(a);
    let T = Math.min(3000, Math.floor(mel.T / 2) * 2);
    const d = new Float32Array(NMEL * T);
    for (let m = 0; m < NMEL; m++) d.set(mel.data.subarray(m * mel.T, m * mel.T + T), m * T);
    return { data: d, T, seconds: a.length / SR, lead: 0.4 };
  }
  // ---------- CTC greedy ----------
  function ctcGreedy(lp, Tout, V, vocab) {
    let s = '', probs = [], times = [], prev = -1, run = [];
    for (let t = 0; t < Tout; t++) {
      let bi = 0, bv = -Infinity; const o = t * V;
      for (let i = 0; i < V; i++) if (lp[o + i] > bv) { bv = lp[o + i]; bi = i; }
      if (bi !== 0 && bi !== prev) { s += vocab[bi - 1]; probs.push(Math.exp(bv)); times.push(t); }
      else if (bi !== 0 && bi === prev) { probs[probs.length - 1] = Math.min(probs[probs.length - 1], Math.exp(bv)); }
      prev = bi;
    }
    if (CHUNK) { const K = []; CHUNK.lastIndex = 0; for (const m of s.matchAll(CHUNK)) for (let i = 0; i < m[0].length; i++) K.push(m.index + i); if (K.length < s.length) return { text: K.map(i => s[i]).join(''), probs: K.map(i => probs[i]), times: K.map(i => times[i]) }; }
    return { text: s, probs, times };
  }
  // ---------- explanation ----------
  let CHUNK = null, HARAKAT = '', RESID = '';
  let STOPS = {};   // "s:a" -> word indices followed by a stop sign in the Madinah mushaf (from quran-madina-html, Waqf GPL)
  function setStops(x) { STOPS = x || {}; }
  function setAlphabet(chunkRe, harakat, resid) { CHUNK = new RegExp(chunkRe, 'gu'); HARAKAT = harakat; RESID = resid; }
  function chunk(s) { CHUNK.lastIndex = 0; return s.match(CHUNK) || []; }
  // Levenshtein opcodes (equal/replace/insert/delete) on arrays, mimicking python-Levenshtein ordering
  function opcodes(a, b, heads) {
    const n = a.length, m = b.length, D = [];
    for (let i = 0; i <= n; i++) { D.push(new Int32Array(m + 1)); D[i][0] = i; }
    for (let j = 0; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    const ops = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && D[i][j] === D[i - 1][j - 1]) { ops.push(['equal', i - 1, j - 1]); i--; j--; }
      else if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + 1) { ops.push(['replace', i - 1, j - 1]); i--; j--; }
      else if (j > 0 && D[i][j] === D[i][j - 1] + 1) { ops.push(['insert', i, j - 1]); j--; }
      else { ops.push(['delete', i - 1, j]); i--; }
    }
    ops.reverse();
    // a run of sounds left out can lie in several places when its end sounds like the end of what stands before it («ٱللَّهِ بِإِذْنِهِۦ»): it is laid so that it
    // begins at the head of a word (heads), else half of it fell on the word before, which was read rightly. A run that lies wholly in the word before stays there: a tanween not said at a stop («شَىْءٍ ۚ إِنَّهُۥ»)
    if (heads) for (let x = 0; x < ops.length; x++) { if (ops[x][0] !== 'delete') continue; let y = x; while (y + 1 < ops.length && ops[y + 1][0] === 'delete') y++;
      const n1 = y - x + 1, i0 = ops[x][1], j0 = ops[x][2]; let s = 0, ok = 0; if (n1 > 1 && !heads.has(i0)) while (s < Math.min(12, n1 - 1) && y + s + 1 < ops.length && ops[y + s + 1][0] === 'equal' && a[i0 + s] === a[i0 + n1 + s]) { s++; if (heads.has(i0 + s)) { ok = s; break; } }
      if (ok) { const L = []; for (let q = 0; q < ok; q++) L.push(['equal', i0 + q, j0 + q]); for (let q = 0; q < n1; q++) L.push(['delete', i0 + ok + q, j0 + ok]); ops.splice(x, n1 + ok, ...L); }
      x = y + ok; }
    return ops;
  }
  // words left out: the letters alone may lay what is left of the text over the words in many ways («قَرَأْتَ» left standing with the letters of «ٱلْقُرْءَانَ»), and words read rightly turn red.
  // Where whole words taken out leave the text as it was heard, vowels and all, it is laid so
  function relay(ops, ref, pred, heads) {
    const V = x => { const c = x.slice(-1); return HARAKAT.includes(c) ? c : ''; }, diff = (r, p) => r[0] !== p[0] ? 1 : V(r) !== V(p) ? 0.5 : 0, bad = o => o[0] !== 'equal' || diff(ref[o[1]], pred[o[2]]) > 0, n = ref.length;
    let x = 0; while (x < ops.length && ops[x][0] === 'insert') x++;   // what was heard before the ayah began
    for (; x < ops.length; x++) { if (!bad(ops[x])) continue; let y = x, d = 0, z = 0; for (let q = x; q < ops.length && q - y <= 6; q++) if (bad(ops[q])) { y = q; z++; if (ops[q][0] === 'delete') d++; } if (d < 2 && !(ops[x][1] < 3 && z > 2)) { x = y; continue; }
      let a = x, b = y + 1; for (let c = 0; a > 0; a--) { if (ops[a][0] !== 'insert' && heads.has(ops[a][1]) && ++c > 1 || ops[a - 1][0] === 'insert') break; } const lead = ops.slice(0, a).every(o => o[0] === 'insert' && o[1] === 0) && ops[a][1] === 0 ? Math.max(a, 5) : 0; if (lead) a = 0;   // the end of the ayah before, still in the sound, costs nothing
      const i0 = lead ? 0 : ops[a][1], j0 = lead ? 0 : ops[a][2], i1 = b < ops.length ? ops[b][1] : n, j1 = b < ops.length ? ops[b][2] : pred.length; if (i1 - i0 > 90 || j1 - j0 > 90) { x = y; continue; }
      const W = []; for (let i = i0; i < i1; i++) if (heads.has(i)) W.push(i); W.push(i1);
      let cost = 0; { const del = new Set(); let run = false; for (let q = a; q < b; q++) if (ops[q][0] === 'delete') del.add(ops[q][1]); else if (ops[q][0] === 'insert') cost += lead && ops[q][1] === 0 ? 0.05 : 1; else cost += diff(ref[ops[q][1]], pred[ops[q][2]]); for (let i = i0; i < W[0]; i++) if (del.has(i)) cost++; for (let q = 0; q + 1 < W.length; q++) { let c = 0; for (let i = W[q]; i < W[q + 1]; i++) if (del.has(i)) c++; if (c === W[q + 1] - W[q]) { if (!run) cost++; run = true; } else { cost += c; run = false; } } }
      let best = null; cost -= lead ? 1 : 0.4; const P = pred.slice(j0, j1), m = P.length;   // a plain slip or two is no word left out: the other laying must be clearly the better one
      for (let f = 0; f < W.length - 1; f++) for (let t = f + 1; t < W.length; t++) { const k = W[t] - W[f], L = i1 - i0 - k; if (k < 2 || Math.max(L - m, m - lead - L) + 1 >= cost) continue; const R = []; for (let i = i0; i < i1; i++) if (i < W[f] || i >= W[t]) R.push(i);
        const D = [Float32Array.from({ length: m + 1 }, (z, j) => lead ? Math.max(0, j - lead) + 0.05 * Math.min(j, lead) : j)]; for (let i = 1; i <= L; i++) { const c = new Float32Array(m + 1), u = D[i - 1]; c[0] = i; for (let j = 1; j <= m; j++) c[j] = Math.min(u[j - 1] + diff(ref[R[i - 1]], P[j - 1]), u[j] + 1, c[j - 1] + 1); D.push(c); }
        if (D[L][m] + 1 + 0.01 * k < cost) { cost = D[L][m] + 1 + 0.01 * k; best = { D, R, h: W[f], k }; } }
      if (!best) { x = y; continue; }
      const L = []; { const { D, R, h, k } = best; let i = R.length, j = m, put = false; const gone = () => { if (!put) { put = true; for (let q = k - 1; q >= 0; q--) L.push(['delete', h + q, j0 + j]); } }, end = h + k;
        if (end === i1) gone(); while (i > 0 || j > 0) { if (!put && (i === 0 || R[i - 1] < h)) gone(); const c = D[i][j], eq = (x, y) => Math.abs(x - y) < 1e-4; if (i > 0 && j > 0 && eq(c, D[i - 1][j - 1] + diff(ref[R[i - 1]], P[j - 1]))) { L.push([ref[R[i - 1]][0] === P[j - 1][0] ? 'equal' : 'replace', R[i - 1], j0 + j - 1]); i--; j--; } else if (i > 0 && eq(c, D[i - 1][j] + 1)) { L.push(['delete', R[i - 1], j0 + j]); i--; } else { L.push(['insert', i ? R[i - 1] + 1 : i0, j0 + j - 1]); j--; } } gone(); }
      L.reverse(); ops.splice(a, b - a, ...L); x = a + L.length - 1; }
    return ops;
  }
  // rule kinds: madd | leen | ghunnah | full (idgham kamel / tashdeed) | match | desc
  const KIND = { 1: 'madd', 2: 'madd', 3: 'madd', 4: 'madd', 5: 'madd', 6: 'leen', 7: 'madd', 41: 'madd', 42: 'leen', 13: 'match', 14: 'ghunnah', 15: 'ghunnah', 16: 'ghunnah', 17: 'match', 18: 'ghunnah', 19: 'ghunnah', 20: 'ghunnah', 21: 'ghunnah', 22: 'full', 25: 'full', 28: 'match', 29: 'match' };
  // allowed madd counts for Hafs from al-Shatibiyya (golden first)
  const ALLOWED = { 1: [2], 2: [6], 3: [2], 4: [4, 5], 5: [4, 5, 6], 6: [2, 4, 6], 7: [2, 4, 6], 41: [2], 42: [4, 6] };   // 42: Warsh's leen before a hamza in the same word (شيء، سوء)
  // the chosen riwaya's lengths (riwaya.js): {4: munfasil, 5: muttasil, 41: Warsh's badal}
  let OVR = {}; function setMadd(o) { OVR = o || {}; }
  let ADAPT = true; function setAdapt(v) { ADAPT = !!v; }
  // places where the sheikhs corrected callers for this kind of mistake (Saber Abdel Hakam, Libyan Mazamir...): there a sound the
  // model only half supports is shown as "check" instead of passing silently (the app supplies the lookup)
  let PIT = null; function setPit(f) { PIT = typeof f === 'function' ? f : null; }
  const allowedOf = (t, gl) => OVR[t] || ALLOWED[t] || [gl];
  const NOON_M = 'ں', MEEM_M = '۾';
  function countRule(kind, ref, pred) {
    if (kind === 'madd') return pred.length;
    if (kind === 'leen') return pred.length + 1;
    if (kind === 'ghunnah') {
      const pl = pred[pred.length - 1] !== pred[0] ? pred.length - 1 : pred.length;
      return ('يو' + NOON_M + MEEM_M).includes(ref[0]) ? (pl + 1) / 2 : pl / 2;
    }
    if (kind === 'full') { let n = 1; for (const c of pred.slice(1)) if (!RESID.includes(c)) n++; return n; }
    return 0;
  }
  function tashkeelName(c) { return c === 'َ' ? 'فتحة' : c === 'ُ' ? 'ضمة' : c === 'ِ' ? 'كسرة' : 'سكون'; }
  function explain(ay, predText, predProbs) {
    const ref = chunk(ay.p), pred = chunk(predText), rules = ay.r, map = ay.m, errs = [];
    // per-pred-group confidence
    const gConf = []; let pi = 0;
    for (const g of pred) { let mn = 1; for (let k = 0; k < [...g].length; k++) { const p = predProbs ? predProbs[pi + k] : 1; if (p < mn) mn = p; } pi += [...g].length; gConf.push(mn); }
    const heads = new Set(); { let s = 0; ref.forEach((g, i) => { if (!i || (ay.u || '').slice(map[s - 1], map[s]).indexOf(' ') >= 0) heads.add(i); s += g.length; }); }
    const al = relay(opcodes(ref.map(g => g[0]), pred.map(g => g[0]), heads), ref, pred, heads);
    // the ayah's last sound is the first of its kind after the sound before it, not a later one of the next ayah that he joined to it («تُوعَدُونَ | نَحْنُ» 41:30, «رَّحِيمٌ | مَّا» 5:74)
    { let x = al.length - 1; while (x >= 0 && al[x][0] === 'insert') x--; const L = al[x]; if (x > 0 && L[0] === 'equal' && L[1] === ref.length - 1 && pred[L[2]] !== ref[L[1]]) { let y = x; while (y > 0 && al[y - 1][0] === 'insert') y--; for (let q = y; q < x; q++) if (pred[al[q][2]][0] === ref[L[1]][0]) { for (let z = x; z > q; z--) al[z] = ['insert', ref.length, al[z][2]]; al[q] = ['equal', ref.length - 1, al[q][2]]; break; } } }
    let rs = 0, re = 0;
    const startOf = []; { let s = 0; for (const g of ref) { startOf.push(s); s += g.length; } startOf.push(s); }
    // every error remembers its group (g), and what was heard there (hg): the second check weighs the two readings against each other
    let last0 = 0, lastG = null, fwd = -1, hurt = false; const tag = (E, from, G) => { if (G) for (let i = from; i < E.length; i++) { E[i].g = G.ri; E[i].hg = G.p; E[i].op = G.op; } };
    for (const [op, ri, pj] of al) {
      const r = ref[ri] || '', p = pred[pj] || '', conf = gConf[pj] ?? 1;
      let uth;
      if (op !== 'insert') { const a = startOf[ri], b = startOf[ri + 1]; uth = [map[a], map[b - 1] + 1]; }
      else { const back0 = hurt && ri > 0 && heads.has(ri) && ri < ref.length; const a = Math.min(startOf[ri], ay.p.length - 1); let back = fwd !== ri && a > 0 && map[a - 1] > 0 && map[a - 1] < map[a] && !HARAKAT.includes(p[p.length - 1]) && ay.u.slice(map[a - 1], map[a]).indexOf(' ') >= 0 && !(p[0] === 'ل' && ay.u[ay.u.lastIndexOf(' ', map[a]) + 1] === 'ٱ'); if (back0 && a > 0) { back = true; } if (!back) fwd = ri; uth = back ? [map[a - 1], map[a - 1]] : [map[a], map[a]]; }
      if (op !== 'insert') hurt = op !== 'equal' || HARAKAT.includes(r.slice(-1)) && HARAKAT.includes(p.slice(-1)) && r.slice(-1) !== p.slice(-1);
      const n0 = errs.length; tag(errs, last0, lastG); last0 = n0; lastG = { ri, p, op };
      const R = op !== 'insert' ? (rules[ri] || []) : [];
      const named = R.filter(x => KIND[x[0]]);
      if (op === 'insert') { errs.push({ uth, kind: 'insert', exp: '', got: p, conf }); continue; }
      if (op === 'delete') { errs.push({ uth, kind: 'delete', exp: r, got: '', rules: R, conf: 1 }); continue; }
      if (op === 'replace') { errs.push({ uth, kind: named.length ? 'tajweed' : 'letter', exp: r, got: p, rules: R, conf }); continue; }
      if (r === p) { const x = R.find(z => z[0] === 4), al4 = x && allowedOf(4, x[1]); if (x && /^[اۥۦ]+$/.test(r) && Math.max(...al4) < r.length) errs.push({ uth, kind: 'madd', exp: r, got: p, rules: [x], expLen: al4, predLen: p.length, sev: 'yellow', long: 1, conf }); continue; }
      const rl = r[r.length - 1], pl = p[p.length - 1];
      const hErr = (HARAKAT.includes(rl) && rl !== pl);
      if (R.length) { const n1 = errs.length;
        for (const [t, gl] of named) {
          const k = KIND[t];
          if (k === 'match') { errs.push({ uth, kind: 'tajweed', exp: r, got: p, rules: [[t, gl]], conf }); continue; }
          const v = countRule(k, r, p);
          if (k === 'madd' || k === 'leen') {
            const al2 = allowedOf(t, gl);
            const atStop = (t === 6 || t === 7) && v >= al2[0] && v <= al2[al2.length - 1];   // a stop's madd may take any length from 2 to 6
            if (!al2.includes(v) && !atStop) { const d = Math.min(...al2.map(a => Math.abs(a - v))); errs.push({ uth, kind: 'madd', exp: r, got: p, rules: [[t, gl]], expLen: al2, predLen: v, sev: d >= 2 ? 'red' : 'yellow', conf }); }
          } else if (v !== gl) {
            errs.push({ uth, kind: k === 'ghunnah' ? 'ghunnah' : 'shadda', exp: r, got: p, rules: [[t, gl]], expLen: [gl], predLen: v, sev: (k === 'ghunnah' ? (v <= 0.5 ? 'red' : 'yellow') : (v > gl ? 'yellow' : 'red')), conf });
          }
        }
        if (hErr || (errs.length === n1 && HARAKAT.includes(pl) && !HARAKAT.includes(rl) && !RESID.includes(rl))) errs.push({ uth, kind: 'haraka', exp: r, got: p, expH: tashkeelName(rl), gotH: tashkeelName(pl), conf });
      } else if (hErr || (HARAKAT.includes(pl) && !HARAKAT.includes(rl))) {
        errs.push({ uth, kind: 'haraka', exp: r, got: p, expH: tashkeelName(rl), gotH: tashkeelName(pl), conf });
      } else if (HARAKAT.includes(rl) && p.length === r.length + 1 && p[0] === p[1]) {
        errs.push({ uth, kind: 'letter', exp: r, got: p, conf, addSh: 1 });
      } else if (RESID.includes(rl)) {
        // special marks (imala, sakt...) not judged yet
      } else {
        errs.push({ uth, kind: 'letter', exp: r, got: p, conf });
      }
    }
    tag(errs, last0, lastG);
    // the silah of the plural meem left out («عليهمْ» for «عليهمُۥ»): one mistake, though the damma and its waw are two sounds
    for (let i = errs.length - 1; i > 0; i--) { const d = errs[i], h = errs[i - 1];
      if (d.kind === 'delete' && h.kind === 'haraka' && /^[\u06E5\u0648]+$/.test(d.exp) && /^\u0645+\u064F$/.test(h.exp) && /^\u0645+[^\u064E\u0650]?$/.test(h.got) && h.g === d.g - 1) { h.uth = [h.uth[0], d.uth[1]]; h.sila = 1; errs.splice(i, 1); } }
    for (const e of errs) { if (!e.sev) e.sev = e.conf < 0.5 ? 'yellow' : 'red'; else if (e.conf < 0.5 && e.sev === 'red') e.sev = 'yellow'; }
    return errs;
  }

  // ---------- live streaming ----------
  // Incremental log-mel over S = 0.4s zeros + audio. Raw log10 frames are cached; tail frames
  // (end of speech + 0.4s zeros) are recomputed at every inference.
  function frameLog(P, o, W, fr, pw) {
    const nb = NFFT / 2 + 1, col = new Float32Array(NMEL);
    for (let n = 0; n < NFFT; n++) fr[n] = P(o + n) * _win[n];
    power(fr, pw); const Z = spans(W);
    for (let m = 0; m < NMEL; m++) { let s = 0; const b = m * nb; for (let k = Z[2 * m]; k < Z[2 * m + 1]; k++) s += W[b + k] * pw[k]; col[m] = Math.log10(Math.max(s, 1e-10)); }
    return col;
  }
  class LiveMel {
    constructor() { tables(); this.W = melFilters(); this.lead = Math.round(0.4 * SR); this.buf = new Float32Array(SR * 32); this.len = this.lead; this.frames = []; this.fr = new Float32Array(NFFT); this.pw = new Float32Array(NFFT / 2 + 1); }
    get seconds() { return (this.len - this.lead) / SR; }
    push(x) {
      if (this.len + x.length > this.buf.length) x = x.subarray(0, this.buf.length - this.len);
      this.buf.set(x, this.len); this.len += x.length;
      const pad = NFFT / 2, S = this.buf, L = this.len;
      const P = i => { let j = i - pad; if (j < 0) j = -j; return j < L ? S[j] : 0; };
      while ((this.frames.length) * HOP + NFFT - pad <= L) this.frames.push(frameLog(P, this.frames.length * HOP, this.W, this.fr, this.pw));
    }
    input() {
      const pad = NFFT / 2, S = this.buf, L = this.len, Ltot = L + this.lead;
      const P = i => { let j = i - pad; if (j < 0) j = -j; if (j >= Ltot) j = 2 * (Ltot - 1) - j; return j < L ? S[j] : 0; };
      const all = this.frames.slice(), n = Math.floor(Ltot / HOP); // same frame count as offline (last dropped)
      for (let t = all.length; t < n; t++) all.push(frameLog(P, t * HOP, this.W, this.fr, this.pw));
      let T = Math.min(3000, Math.floor(all.length / 2) * 2), mx = -Infinity;
      for (let t = 0; t < all.length; t++) for (let m = 0; m < NMEL; m++) if (all[t][m] > mx) mx = all[t][m];
      const d = new Float32Array(NMEL * T);
      for (let t = 0; t < T; t++) for (let m = 0; m < NMEL; m++) d[m * T + t] = (Math.max(all[t][m], mx - 8) + 4) / 4;
      return { data: d, T };
    }
    rms(lastSec) { const n = Math.min(this.len - this.lead, Math.round(lastSec * SR)); let s = 0; for (let i = this.len - n; i < this.len; i++) s += this.buf[i] * this.buf[i]; return n > 0 ? Math.sqrt(s / n) : 0; }
  }
  // how far into the ayah the reciter has reached: ref prefix (in groups) closest to what was heard
  function cutPoint(refFirst, predFirst) {
    const n = refFirst.length, m = predFirst.length; let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
    for (let j = 0; j <= m; j++) prev[j] = j;
    let best = m, bk = 0;
    for (let i = 1; i <= n; i++) {
      cur[0] = i;
      for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (refFirst[i - 1] === predFirst[j - 1] ? 0 : 1));
      if (cur[m] <= best) { best = cur[m]; bk = i; }
      [prev, cur] = [cur, prev];
    }
    return { k: bk, dist: best };
  }
  function sliceAyah(ay, k) {
    const g = chunk(ay.p); let L = 0; for (let i = 0; i < k; i++) L += g[i].length;
    return { s: ay.s, a: ay.a, u: ay.u, p: ay.p.slice(0, L), m: ay.m.slice(0, L), r: ay.r.slice(0, k), ...(ay.alts ? { alts: ay.alts.filter(x => x.b <= k) } : {}), ...(ay.tj ? { tj: { S: ay.tj.S.filter(x => x.i < k), pl: ay.tj.pl.filter(i => i < k) } } : {}) };
  }
  // live explanation: judge only what has been read, and hold back the last groups (still being spoken)
  function explainLive(ay, predText, probs, final, net) {
    const ref = chunk(ay.p), pred = chunk(predText);
    if (!pred.length) return { errs: [], k: 0, total: ref.length, upto: 0 };
    const { k } = cutPoint(ref.map(x => x[0]), pred.map(x => x[0]));
    if (!k) return { errs: [], k: 0, total: ref.length, upto: 0 };
    const part = sliceAyah(ay, k);
    let errs = explain(part, predText, probs);
    if (net) errs = verify(part, errs, net.lp, net.T, net.V, net.vocab);
    let upto = part.m.length ? part.m[part.m.length - 1] + 1 : 0;
    if (!final) {
      const hold = sliceAyah(ay, Math.max(0, k - 1)); let lim = hold.m.length ? hold.m[hold.m.length - 1] + 1 : 0;
      const sp = ay.u.lastIndexOf(' ', lim - 1); lim = sp < 0 ? 0 : sp;   // only words already finished
      errs = errs.filter(e => e.uth[1] <= lim && !(e.kind === 'insert' && e.uth[0] >= lim));
      upto = lim;
    }
    return { errs, k, total: ref.length, upto };
  }

  // ---------- second check: CTC forced alignment of the expected text ----------
  // Aligns the expected phoneme string to the model's frame log-probs (Viterbi), then measures,
  // for every expected symbol, how much of the non-blank probability went to it (0..1).
  // local = true: the recording may hold other speech before and after the ayah (a live window), so those
  // frames may be left out ("garbage" at a small cost each) instead of being forced onto the first or last words.
  function forcedAlign(lp, T, V, ids, local) {
    const L = ids.length, S = 2 * L + 1, NEG = -1e30, PEN = 1.0;
    const lab = s => (s & 1) ? ids[s >> 1] : 0;
    const gar = t => { let m = NEG; const o = t * V; for (let v = 0; v < V; v++) if (lp[o + v] > m) m = lp[o + v]; return m - PEN; };
    // states: 0 = before (garbage), 1..S = the CTC states, S+1 = after (garbage); without local only 1..S are used
    const N = S + 2;
    let prev = new Float64Array(N).fill(NEG), cur = new Float64Array(N);
    const bp = new Int8Array(T * N);
    prev[1] = lp[0]; if (S > 1) prev[2] = lp[lab(1)]; if (local) prev[0] = gar(0);
    for (let t = 1; t < T; t++) {
      const o = t * V;
      for (let x = 0; x < N; x++) {
        let best = NEG, b = 0;
        if (x === 0) { if (local) { best = prev[0]; cur[0] = best + gar(t); bp[t * N] = 0; } else cur[0] = NEG; continue; }
        if (x === N - 1) {
          if (!local) { cur[x] = NEG; continue; }
          best = prev[x]; b = 0; if (prev[x - 1] > best) { best = prev[x - 1]; b = 1; } if (S > 1 && prev[x - 2] > best) { best = prev[x - 2]; b = 2; }
          cur[x] = best + gar(t); bp[t * N + x] = b; continue;
        }
        const s = x - 1;
        best = prev[x];
        if (s > 0 && prev[x - 1] > best) { best = prev[x - 1]; b = 1; }
        if (s > 1 && (s & 1) && lab(s) !== lab(s - 2) && prev[x - 2] > best) { best = prev[x - 2]; b = 2; }
        if (local && (s === 0 || s === 1) && prev[0] > best) { best = prev[0]; b = s + 1; }   // leave the garbage before
        cur[x] = best + lp[o + lab(s)]; bp[t * N + x] = b;
      }
      [prev, cur] = [cur, prev];
    }
    let x = S > 1 && prev[S - 1] > prev[S] ? S - 1 : S;
    if (local && prev[N - 1] > prev[x]) x = N - 1;
    const path = new Int32Array(T);
    for (let t = T - 1; t >= 0; t--) { path[t] = x - 1; if (t) x -= bp[t * N + x]; }
    const first = new Int32Array(L).fill(-1), last = new Int32Array(L).fill(-1), conf = new Float32Array(L);
    const sum = new Float64Array(L), cnt = new Int32Array(L);
    for (let t = 0; t < T; t++) {
      const st = path[t]; if (st < 0 || st >= S || !(st & 1)) continue; const k = st >> 1, o = t * V;
      if (first[k] < 0) first[k] = t; last[k] = t;
      const pb = Math.exp(lp[o]), pr = Math.exp(lp[o + ids[k]]);
      sum[k] += pr / Math.max(1e-6, 1 - pb); cnt[k]++;
    }
    for (let k = 0; k < L; k++) conf[k] = cnt[k] ? sum[k] / cnt[k] : 0;
    return { first, last, conf };
  }
  // total log-probability (forward algorithm over all alignments) that the frames fa..fb carry exactly these sounds
  function ctcScore(lp, V, fa, fb, ids) {
    const L = ids.length, S = 2 * L + 1, NEG = -1e30; let p = new Float64Array(S).fill(NEG), c = new Float64Array(S);
    const add = (a, b) => a < b ? (a < NEG / 2 ? b : b + Math.log1p(Math.exp(a - b))) : (b < NEG / 2 ? a : a + Math.log1p(Math.exp(b - a)));
    if (fb <= fa) return NEG;
    p[0] = lp[fa * V]; if (S > 1) p[1] = lp[fa * V + ids[0]];
    for (let t = fa + 1; t < fb; t++) { const o = t * V;
      for (let s = 0; s < S; s++) { let v = p[s]; if (s > 0) v = add(v, p[s - 1]); if (s > 1 && (s & 1) && ids[s >> 1] !== ids[(s >> 1) - 1]) v = add(v, p[s - 2]);
        c[s] = v < NEG / 2 ? NEG : v + lp[o + ((s & 1) ? ids[s >> 1] : 0)]; }
      [p, c] = [c, p]; }
    return S > 1 ? add(p[S - 1], p[S - 2]) : p[0];
  }
  // how much better the sound fits what was heard than what should have been said (log-likelihood ratio over the group and its two neighbours)
  // where the groups lie by what was heard, not by the expected sounds laid on the whole: a long sound that is not in the text («النشاءة») pushes the expected ones out of their place
  function heardAt(ay, groups, lp, T, V, vocab) { const d = ctcGreedy(lp, T, V, vocab), P = chunk(d.text), al = alignPrefix(groups.map(g => g[0]), P.map(g => g[0]), true, 0, true), cs = [0]; for (const x of P) cs.push(cs[cs.length - 1] + x.length);
    const ok = k => k < al.k && al.pairs[k] >= 0 && P[al.pairs[k]] === groups[k]; return { last: k => ok(k) ? d.times[cs[al.pairs[k] + 1] - 1] : -1, on: k => ok(k) ? d.times[cs[al.pairs[k]]] : -1 }; }
  function weighAt(L, H, tm, lp, V, T, vocab) { const G = tm.groups, n = G.length, lo = L[0].g, hi = L[L.length - 1].g; let a = Math.max(0, lo - 1), b = Math.min(n - 1, hi + 1); while (a > 0 && H.last(a) < 0) a--; while (b < n - 1 && H.on(b) < 0) b++; const fa = H.last(a), fb = H.on(b); if (fa < 0 || fb < 0 || fb - fa < 3 || lo - a > 4 || b - hi > 4 || a >= lo || b <= hi) return null;
    const ref = G.slice(a + 1, b), alt = ref.slice(); for (const x of L.slice().sort((p, q) => q.g - p.g || (p.op === 'insert' ? 1 : -1))) { const i = x.g - a - 1; if (x.op === 'insert') alt.splice(i, 0, x.hg || ''); else if (x.op === 'delete') alt.splice(i, 1); else alt[i] = x.hg || ''; }
    const id = x => [...x.join('')].map(c => vocab.indexOf(c) + 1), A = id(ref), B = id(alt); if (A.some(x => x < 1) || B.some(x => x < 1) || !B.length || !A.length) return null; return ctcScore(lp, V, fa + 1, fb, B) - ctcScore(lp, V, fa + 1, fb, A); }
  function weigh(e, tm, lp, V, T, vocab) {
    if (e.g == null || !tm) return null; const G = tm.groups, n = G.length, ins = e.op === 'insert';
    const a = Math.max(0, e.g - 2), b = Math.min(n, e.g + (ins ? 2 : 3));
    let fa = 0; for (let k = a - 1; k >= 0; k--) { let l = -1; for (let i = tm.gStart[k]; i < tm.gStart[k + 1]; i++) l = Math.max(l, tm.A.last[i]); if (l >= 0) { fa = l + 1; break; } }
    let fb = T; for (let k = b; k < n; k++) { const o = tm.onset(k); if (o >= 0) { fb = o; break; } }
    if (fb - fa < 3) return null;
    const ref = G.slice(a, b), alt = ref.slice(), i = e.g - a; if (ins) alt.splice(i, 0, e.hg || ''); else if (e.op === 'delete') alt.splice(i, 1); else alt[i] = e.hg || '';
    const id = x => [...x.join('')].map(c => vocab.indexOf(c) + 1), A = id(ref), B = id(alt); if (A.some(x => x < 1) || B.some(x => x < 1) || !A.length || !B.length) return null;
    return ctcScore(lp, V, fa, fb, B) - ctcScore(lp, V, fa, fb, A);
  }
  // the same for two neighbouring changes taken together
  function weigh2(e, f, tm, lp, V, T, vocab) {
    if (!tm || e.g == null || f.g == null) return null; const G = tm.groups, n = G.length, lo = Math.min(e.g, f.g), hi = Math.max(e.g, f.g), a = Math.max(0, lo - 2), b = Math.min(n, hi + 3);
    let fa = 0; for (let k = a - 1; k >= 0; k--) { let l = -1; for (let i = tm.gStart[k]; i < tm.gStart[k + 1]; i++) l = Math.max(l, tm.A.last[i]); if (l >= 0) { fa = l + 1; break; } }
    let fb = T; for (let k = b; k < n; k++) { const o = tm.onset(k); if (o >= 0) { fb = o; break; } }
    if (fb - fa < 3) return null; const ref = G.slice(a, b), alt = ref.slice();
    const put = x => { const i = x.g - a; if (x.op === 'insert') alt.splice(i, 0, x.hg || ''); else if (x.op === 'delete') alt.splice(i, 1); else alt[i] = x.hg || ''; };
    const L = [e, f].sort((x, y) => y.g - x.g || (x.op === 'insert' ? 1 : -1)); L.forEach(put);
    const id = x => [...x.join('')].map(c => vocab.indexOf(c) + 1), A = id(ref), B = id(alt); if (A.some(x => x < 1) || B.some(x => x < 1) || !A.length || !B.length) return null;
    return ctcScore(lp, V, fa, fb, B) - ctcScore(lp, V, fa, fb, A); }
  // keep an error only if the expected sound is really unlikely where it should be
  // timing of every sound group, and the reader's own pace (frames per haraka)
  function timing(ay, lp, T, V, vocab, local) {
    const ids = [...ay.p].map(c => vocab.indexOf(c) + 1);
    if (ids.some(x => x < 1) || !T) return null;
    const A = forcedAlign(lp, T, V, ids, local), groups = chunk(ay.p);
    if (local) { let e = -1; for (let i = 0; i < A.last.length; i++) e = Math.max(e, A.last[i]); if (e >= 0) T = Math.min(T, e + 3); }
    const gStart = []; { let i = 0; for (const g of groups) { gStart.push(i); i += g.length; } gStart.push(i); }
    const onset = k => { for (let i = gStart[k]; i < gStart[k + 1]; i++) if (A.first[i] >= 0) return A.first[i]; return -1; };
    const dur = k => { const a = onset(k); let b = -1; for (let j = k + 1; j < groups.length && b < 0; j++) b = onset(j); if (b < 0) b = T; return a < 0 ? 0 : b - a; };
    // where the reader stopped for breath inside the ayah: a word-final group followed by a long run of silence
    // (the model outputs 'blank' there). At such a stop the last letter is read with sukun, tanween drops,
    // the madd before it may be held 2 to 6, and the next word starts afresh (hamzat al-wasl is said).
    // Only where the mushaf has a stop sign (ۖ ۗ ۚ ۛ ۘ) does a short silence count; elsewhere a long one is needed,
    // and never after a long madd (the model is silent through much of a held vowel).
    const pause = new Set(), brief = new Set(), map = ay.m, LB = Math.log(0.9), marks = STOPS[ay.s + ':' + ay.a] || [];
    const rough = (() => { const v = []; groups.forEach((g, k) => { if (k < groups.length - 1 && (ay.r[k] || []).some(x => x[0] === 1)) { const d = dur(k) / 2; if (d > 0) v.push(d); } }); v.sort((x, y) => x - y); return v.length ? Math.min(16, v[(v.length - 1) >> 1]) : 10; })();
    const lastF = k => { let l = -1; for (let i = gStart[k]; i < gStart[k + 1]; i++) l = Math.max(l, A.last[i]); return l; };
    for (let k = 0; k < groups.length - 1; k++) {
      const ua = map[gStart[k]], ub = map[gStart[k + 1]];
      if (!(ub > ua) || ay.u.slice(ua, ub).indexOf(' ') < 0) continue;      // not the end of a word
      let w = 0; for (let i = 0; i < ua; i++) if (ay.u[i] === ' ') w++;
      const marked = marks.includes(w);
      const rk = ay.r[k] || [], held = rk.some(x => (x[0] >= 1 && x[0] <= 7) || x[0] === 41), gh = rk.some(x => TIMED_GH.includes(x[0])); if (!marked && held && !rk.some(x => x[0] === 1 || x[0] === 4)) continue;
      let a = onset(k); let b = -1; for (let j = k + 1; j < groups.length && b < 0; j++) if (onset(j) >= 0) b = Math.max(onset(j), lastF(j));
      if (a < 0 || b < 0) continue;
      let said = 0, nasal = false; if (!marked) { let pv = -1, same = 0, lc = ''; for (let t = a; t < b; t++) { let bi = 0, bv = -Infinity; for (let v = 0; v < V; v++) if (lp[t * V + v] > bv) { bv = lp[t * V + v]; bi = v; } if (bi && bi !== pv) { const c = vocab[bi - 1]; if (/[اۥۦ]/.test(c)) said++; if (/[ں۾]/.test(c)) nasal = true; same = c === lc ? same + 1 : 1; lc = c; if (same >= 3 && !/[اۥۦ]/.test(c)) nasal = true; } pv = bi; } }
      let run = 0, best = 0; for (let t = a; t < b; t++) { if (lp[t * V] > LB) { if (++run > best) best = run; } else run = 0; }
      if (best >= (marked ? 15 : held ? (said <= 2 ? Math.max(24, Math.round(3 * rough)) : 1e9) : Math.min(45, nasal ? Math.max(30, Math.round(5 * rough)) : Math.max(20, Math.round(3 * rough))))) pause.add(k);                            // 15 frames = 0.3 s
      else if (!held && k && !/[اۥۦںں۾]$/.test(groups[k - 1]) && lp[A.first[gStart[k]] * V + ids[gStart[k]]] < -4 && (() => { let r = 0, m = 0; for (let t = lastF(k - 1); t < a; t++) { if (lp[t * V] > LB) { if (++r > m) m = r; } else r = 0; } return m >= (marked ? 15 : 45); })()) pause.add(k);   // «هُو | ٱلْحَىُّ»: the last letter changed by the stop, so it was laid after the silence
      else if (!marked && !held) { if (k && /^[نں۾]/.test(groups[k])) for (let t = a - 1; t > lastF(k - 1) && lp[t * V] > LB; t--) best++;   // the noon of a tanween not said: the silence begins where the sound before it ended
        if (best >= Math.max(15, 1.8 * rough)) brief.add(k); }   // a breath too short to be sure of: see verify
    }
    // pace: frames per haraka, from natural madd groups (2 harakat) and short vowels in this ayah
    const per = [];
    groups.forEach((g, k) => { if (k === groups.length - 1 || pause.has(k) || pause.has(k + 1)) return; const r = (ay.r[k] || []).find(x => x[0] === 1); if (r) per.push(dur(k) / 2); });
    if (per.length < 2) groups.forEach((g, k) => { if (k < groups.length - 1 && !pause.has(k) && 'َُِ'.includes(g[g.length - 1]) && g.length === 2) per.push(dur(k)); });
    per.sort((a, b) => a - b); const pace = !per.length ? 0 : per.length === 2 && per[1] > 14 && per[1] > 1.8 * per[0] ? per[0] : per[per.length >> 1];   // of two madds one may have taken a silence into it: his pace is the other's («لَا يَصْلَىٰهَآ» 92:15)
    // the same length without the silence at its end (a short breath before the next word must not count as madd)
    const durT = k => { const a = onset(k); if (a < 0) return 0; const e = a + dur(k); let z = e - 1; while (z > a && lp[z * V] > LB) z--; return z - a + 1; };
    // silence just before a group: frames where the model hears nothing, ending where the group starts (Hamza's sakt)
    const gap = k => { const b = onset(k); if (b < 0) return -1; let a = -1; for (let j = k - 1; j >= 0 && a < 0; j--) a = onset(j); if (a < 0) a = Math.max(0, b - 60);
      let n = 0; for (let t = b - 1; t > a && lp[t * V] > LB; t--) n++; return n; };
    return { A, groups, gStart, onset, dur, durT, pace, ids, pause, brief, gap, rough, m: ay.m, r: ay.r };
  }
  // groups whose length is judged by time: long madds and two-count ghunnahs
  const CAL = { m4: { scale: 0.6, red: 3.6, yellow: 4.5 }, m6: { scale: 0.52, red: 6.5, yellow: 8 }, gh: { scale: 0.42, red: 1.9, yellow: 2.5 } };
  // the shortest a right ghunnah was held (frames of 20 ms) against the reader's pace: a slow reader does not stretch it as much as his
  // vowels. Set on 159 learners written down by hand and on nine reciters (listen lab, Dec 23): of 123 short noon/meem ghunnahs 19 were seen before, 43 now.
  const ghMin = (g, p) => /^۾/.test(g) ? 2.5 * p : /^ں/.test(g) ? (p > 8 ? 24 + 1.2 * (p - 8) : 3 * p) : (p > 8 ? 28.8 + (p - 8) : 3.6 * p);
  // nor does he stretch his long maddat as much: al-Husary at 14 frames to the count holds the six of Warsh for 8.4 of his counts, Saber at 9 for 12.
  // The counts of a reader slower than 8 frames are weighed by this before they meet the limits
  const slowly = p => p > 8 ? p / (8 + 0.4 * (p - 8)) : 1;
  const TIMED_MADD = [2, 3, 4, 5, 41, 42], TIMED_GH = [14, 15, 16, 18, 19, 20, 21];
  function timedLengths(ay, tm, natural) {
    const out = []; if (!tm || !(tm.pace > 0)) return out;
    tm.groups.forEach((g, k) => {
      const R = (tm.r || ay.r)[k] || [], last = k === tm.groups.length - 1 || !!(tm.pause && tm.pause.has(k));
      const m = R.find(x => TIMED_MADD.includes(x[0]) || (natural && x[0] === 1)), h = R.find(x => TIMED_GH.includes(x[0]) && x[1] === 2);
      if (!m && !h) return; if (tm.onset(k) < 0) return;
      const est = tm.dur(k) / tm.pace;
      if (m) out.push({ k, kind: 'madd', rule: m, allowed: allowedOf(m[0], m[1]), est, last });
      else out.push({ k, kind: 'ghunnah', rule: h, allowed: [2], est, last });
    });
    return out;
  }
  // a stop inside the ayah (see timing): what is right when stopping is not an error
  const isBase = c => /[\u0621-\u063A\u0641-\u064A\u0671]/.test(c);
  function lastLetters(u, a, b, n) { let i = b; for (let c = 0; i > a && c < n; ) { i--; if (isBase(u[i])) c++; } return i; }
  function firstLetters(u, a, b, n) { let i = a; for (let c = 0; i < b && c < n; i++) if (isBase(u[i])) c++; while (i < b && !isBase(u[i])) i++; return i; }
  // the words left out whole, as stretches: [first, last word]. When the time between what stands before and after holds them, he may have said them and the sound was lost: such a stretch is left out of the answer
  function goneRuns(ay, errs, tm) {
    const G = tm.groups, n = G.length, del = new Set(); for (const e of errs) if (e.op === 'delete' && e.g != null) del.add(e.g); if (del.size < 2) return null;
    const W = []; { let w = 0, c = 0; for (let i = 0; i < n; i++) { const x = ay.m[tm.gStart[i]]; for (; c < x; c++) if (ay.u[c] === ' ') w++; W.push(w); } }
    const R = []; for (let i = 0; i < n;) { let j = i, d = 0; while (j < n && W[j] === W[i]) { if (del.has(j)) d++; j++; } if (d === j - i || (j - i >= 4 && d === j - i - 1)) { const L = R[R.length - 1]; if (L && L.g1 === i) { L.g1 = j; L.b = W[i]; } else R.push({ a: W[i], b: W[i], g0: i, g1: j }); } i = j; }
    if (!R.length) return null; const live = []; for (let i = 0; i < n; i++) if (!del.has(i) && tm.onset(i) >= 0) live.push(i); if (live.length < 4) return null;
    const mean = (tm.onset(live[live.length - 1]) + tm.dur(live[live.length - 1]) - tm.onset(live[0])) / live.length;
    return { W, L: R.filter(r => { let p = -1, q = -1; for (const i of live) { if (i < r.g0) p = i; else if (i >= r.g1 && q < 0) q = i; } if (p < 0 || q < 0) return true; const gap = tm.onset(q) - tm.onset(p) - Math.min(tm.dur(p), 3 * mean); return gap < 60 || gap < 0.6 * mean * (r.g1 - r.g0); }) };
  }
  // the long vowel a word ends in, which is dropped before a hamzat al-wasl and comes back when he stops on it
  const droppedMadd = w => { const x = w.replace(/[\u06D6-\u06DC\u06DE\u06E9]/g, ''); return /\u064F\u0648\u0652?(\u0627\u06DF?)?$/.test(x) ? 'ۥ' : /\u0650[\u0649\u064A]\u0652?$/.test(x) ? 'ۦ' : /\u064E[\u0627\u0649\u0670\u0640]*[\u0627\u0649\u0670]$/.test(x) ? 'ا' : ''; };
  // «أَنَا۠», «ٱلظُّنُونَا۠»: an alif said only when stopping; «هُوَ», «قُضِىَ»: the resting waw or ya is then a long vowel
  const stopMadd = w => { const x = w.replace(/[\u06D6-\u06DC\u06DE\u06E9]/g, ''); return /\u0627\u06E0$/.test(x) ? 'ا' : /\u064F\u0648\u064E$/.test(x) ? 'ۥ' : /\u0650[\u0649\u064A\u06E7]\u064E$/.test(x) ? 'ۦ' : ''; };
  function stopZones(ay, tm, cut) {
    const Z = [], u = ay.u, map = ay.m, seen = new Set(), gone = tm && tm.gone;
    const zone = (p, soft) => {
      const ws = u.lastIndexOf(' ', p) + 1; let we = u.indexOf(' ', p); if (we < 0) we = u.length; if (seen.has(we)) return; seen.add(we); const wq = /\u0627\u06DF[\u06D6-\u06DC\u06DE\u06E9]*$/.test(u.slice(ws, we)) ? u.lastIndexOf('\u0627', we) : we;   // the alif that is written and never said («ثَمُودَا۟», «قَالُوا۟») is no letter of the stop
      let ns = we + 1; if (gone) { const w = u.slice(0, we).split(' ').length - 1, r = gone.L.find(x => x.a === w + 1); if (r) { let c = 0; ns = 0; while (c <= r.b && ns < u.length) if (u[ns++] === ' ') c++; } } let ne = u.indexOf(' ', ns); if (ne < 0) ne = u.length;
      Z.push({ end: [lastLetters(u, ws, wq, 2), we + 1], fin: (() => { const t = u.slice(ws, we).search(/[\u064B-\u064D\u08F0-\u08F2]/); let i = t < 0 ? we : ws + t; for (;;) { i = lastLetters(u, ws, i, 1); if (i <= ws || !/[اىٱ]/.test(u[i])) return i; } })(), start: [ns, firstLetters(u, ns, ne, 2)], soft, wasl: u[ns] === 'ٱ', back: u[ns] === 'ٱ' && droppedMadd(u.slice(ws, we)) || stopMadd(u.slice(ws, we)), like: (i => isBase(u[i]) ? u[i] : '')(lastLetters(u, ws, wq, 1)), fath: /[ًࣰ]/.test(u.slice(ws, we)), one: firstLetters(u, ns, ne, 1) });
    };
    if (tm && tm.pause) for (const k of tm.pause) zone(map[tm.gStart[k]], false); if (cut != null) zone(cut, false);
    if (gone) for (const r of gone.L) if (r.g1 === tm.groups.length && r.g0 > 0) zone(map[tm.gStart[r.g0 - 1]], false);   // he left out the end of the ayah: the word before it is the one he stopped on
    // where the mushaf has a stop sign, stopping is right even when the breath was too short to be seen in the sound:
    // there only the plain forms of a stop are let pass (sukun on the last letter, tanween said as alif or dropped)
    const marks = STOPS[ay.s + ':' + ay.a] || []; if (marks.length) { let w = 0, st = 0;
      for (let i = 0; i <= u.length; i++) if (i === u.length || u[i] === ' ') { if (marks.includes(w) && i < u.length) zone(i - 1, true); w++; st = i + 1; } }
    return Z;
  }
  function dropStopForms(ay, errs, tm, cut) {
    const Z = stopZones(ay, tm, cut); if (!Z.length) return errs;
    const hit = (e, r) => e.kind === 'insert' ? (e.uth[0] >= r[0] && e.uth[0] <= r[1]) : (e.uth[0] < r[1] && e.uth[1] > r[0]);
    return errs.filter(e => {
      if (!e.uth || e.gone) return true;
      // a stop changes what follows the last letter, and a beginning what precedes the first: a madd added or left out inside the word («جِمَـٰلَاتٌ» 77:33, «زَاكِيَةً» 18:74) is a slip there as anywhere
      const mad = (e.kind === 'insert' && LONGV.test(e.got || '') && !(e.got[0] !== 'ا' && /[ويئؤ]/.test(ay.u.slice(Math.max(0, e.uth[0] - 3), e.uth[0] + 1)))) || (e.kind === 'delete' && LONGV.test(e.exp || ''));
      for (const z of Z) {
        if (e.kind === 'insert' && z.back && e.uth[0] >= z.end[0] && e.uth[0] <= z.end[1] && LONGV.test(e.got || '') && e.got[0] === z.back) return false;   // «قَالُوا۟ | ٱلْـَٔـٰنَ»: the madd that the joining had dropped is said again at the stop, as «نسوا الله» for all (al-Nashr 2/141)
        if (z.wasl && /^ءء[َُِ]$/.test(e.got || '') && /^ء/.test(e.exp || '') && hit(e, z.end)) return false;   // «شَآءْ | ٱللَّهُ»: the resting hamza and the hamza of the wasl
        if ((e.addSh || e.kind === 'shadda' && e.predLen > (e.expLen || [2])[0]) && hit(e, z.start) && e.uth[0] < z.one && (z.like === (e.exp || '')[0] || z.like === 'ة' && /^ه/.test(e.exp || ''))) return false;   // «قَالَ | لَمْ»: the resting lam and the lam after it are written together
        if (mad && (e.kind === 'insert' ? e.uth[0] <= z.fin && e.uth[0] >= z.end[0] || e.uth[0] > z.start[0] && e.uth[0] <= z.start[1] : e.uth[1] <= z.fin && e.uth[0] >= z.end[0])) return true;
        if (hit(e, z.end)) {
          if (/^[يو]$/.test(e.exp || '') && /^([يو])\1+$/.test(e.got || '') && e.got[0] === e.exp) return false;   // leen held at the stop: 2, 4 or 6
          if (/^و[َُِ]$/.test(e.exp || '') && /^ۥ+$/.test(e.got || '') || /^ي[َُِ]$/.test(e.exp || '') && /^ۦ+$/.test(e.got || '')) return false;   // هُوَ، هِيَ at the stop
          if (z.wasl && /^[وين][َُِ]?$/.test(e.exp || '') && /^ء[َُِ]$/.test(e.got || '')) return false;   // هُوَ | ٱلْحَىُّ: said هُو، then the hamza of the wasl
          if (e.kind === 'haraka') { if (e.gotH === 'سكون') return false; continue; }   // sukun at the stop (a different vowel is still wrong)
          if (e.op !== 'delete' && /^[ں۾نمويلر][ںنم۾ويلرَُِ]*$/.test(e.exp || '') && /^[نم]$/.test(e.got || '')) return false;   // noon or meem said plainly at the stop
          if (z.soft) { if (e.kind === 'insert' && z.fath && /^ا+$/.test(e.got || '')) return false;
            if ((e.kind === 'letter' || e.kind === 'tajweed' || e.kind === 'delete') && /^[نںتهاىً-ࣰْ-ࣲ]*[نںتهاى][ً-ࣰْ-ࣲ]*$/.test((e.exp || '') + (e.got || ''))) return false; continue; }
          if (e.kind === 'letter' || e.kind === 'tajweed') { const x = (e.exp || '') + (e.got || ''); if (/[نںتهاى]/.test(x) || z.wasl && /^[وي]/.test(e.exp || '') && /^ء/.test(e.got || '')) return false; continue; }  // tanween, ta marbuta
          return false;                                                       // madd held at the stop, dropped tanween noon, idgham into the next word
        }
        if ((e.kind === 'shadda' || e.kind === 'ghunnah') && e.uth[0] >= z.one) continue;   // only the first letter can owe its shadda to the word before («مِن رَّبِّهِمْ»); that of «ٱلَّذِى» or «إِنَّ» is its own
        if (hit(e, z.start) && (z.soft ? (z.wasl && ['insert', 'haraka'].includes(e.kind)) || e.kind === 'ghunnah' || (e.kind === 'shadda' && e.predLen < (e.expLen || [2])[0]) : ['insert', 'ghunnah', 'shadda', 'tajweed', 'haraka'].includes(e.kind))) return false;  // starting afresh: hamzat al-wasl, no idgham from before
      }
      return true;
    });
  }
  // joining one ayah to the next (wasl): the last letter takes the vowel written on it (or its tanween),
  // and the next ayah starts without its hamzat al-wasl, often with the previous ayah's last sound running into it.
  const WRIT = { 'َ': 'فتحة', 'ً': 'فتحة', 'ࣰ': 'فتحة', 'ُ': 'ضمة', 'ٌ': 'ضمة', 'ࣱ': 'ضمة', 'ِ': 'كسرة', 'ٍ': 'كسرة', 'ࣲ': 'كسرة' };
  function writtenVowel(u, i) { while (i < u.length && !isBase(u[i])) i++; for (let j = i + 1; j < u.length && !isBase(u[j]) && u[j] !== ' '; j++) if (WRIT[u[j]]) return WRIT[u[j]]; return null; }
  function joinForms(ay, errs) {
    const u = (ay.u || '').replace(/\s+$/, ''); if (!u || !(ay.s > 0)) return errs;
    const we = u.length, ws = u.lastIndexOf(' ') + 1, end = [lastLetters(u, ws, we, 2), we + 1];
    let fe = u.indexOf(' '); if (fe < 0) fe = u.length; const wasl = u[0] === 'ٱ', start = [0, firstLetters(u, 0, fe, wasl ? 3 : 1)];
    const hit = (e, r) => e.kind === 'insert' ? (e.uth[0] >= r[0] && e.uth[0] <= r[1]) : (e.uth[0] < r[1] && e.uth[1] > r[0]);
    return errs.filter(e => {
      if (!e.uth || e.gone) return true;
      if (hit(e, end)) {
        if (e.kind === 'haraka') { const w = writtenVowel(u, e.uth[0]); if (w && e.gotH === w) return false; if ((e.exp || '').length === 1 && /^(.)\1[َُِ]$/.test(e.got || '') && e.got[0] === e.exp) return false; return true; }   // «مَالِيَهْ هَلَكَ» joined with idgham
        if (e.kind === 'insert') return false;                                   // the vowel, tanween noon or silah said in joining
        if (/[ًࣰ]ۢ?[اى]$/.test(u) && ((e.kind === 'madd' && !e.byTime && e.predLen > 2) || (e.kind === 'shadda' && e.predLen > (e.expLen || [2])[0]))) return false;
        if (e.kind === 'letter' || e.kind === 'tajweed') { const x = (e.exp || '') + (e.got || ''); if (/[نںتهاىۥۦ]/.test(x)) return false;
          if (/^([قطبجد])\1?ڇ$/.test(e.exp || '') && (e.got || '')[0] === e.exp[0]) { const v = e.got.slice(-1), w = writtenVowel(u, e.uth[0]); if (HARAKAT.includes(v) && w && tashkeelName(v) === w) return false; } }
        return true;
      }
      if (hit(e, start)) {
        if (e.addSh || (e.kind === 'delete' && e.uth[0] === 0 && /^[يرملون]/.test(e.exp || ''))) return false;
        if (['insert', 'ghunnah', 'shadda', 'tajweed'].includes(e.kind) && !(/^(ghunnah|shadda)$/.test(e.kind) && e.uth[0] >= firstLetters(u, 0, fe, 1))) return false;   // the previous ayah's last sound, or its idgham, running in; the shadda of a second letter is the word's own
        if (e.kind === 'haraka' && e.gotH === 'سكون' && e.uth[0] < firstLetters(u, 0, fe, 1)) return false;   // no word starts with sukun: the vowel was only cut off with the sound before it
        if (wasl && ['haraka', 'letter', 'delete'].includes(e.kind) && /ء/.test((e.exp || '') + (e.got || '')) ) return false;   // hamzat al-wasl not said
        if (wasl && e.kind === 'haraka' && /[ءٱ]/.test(u.slice(e.uth[0], e.uth[1] + 1))) return false;
      }
      return true;
    });
  }
  // Bars [wrong, check] for the weight (in nats) of "this other sound was said" against "the right sound was said". Set on 159 learners
  // whose recitation was written down by hand (qdat_bench) and on five reference reciters: see engine-lab/ on the lab-work branch.
  const BAR = { let: [10, 7], haraka: [10, 7], del: [11, 7], ins: [8, 5], taj: [10, 6], shadda: [10, 7], ghunnah: [7, 4], madd: [10, 6] };
  function setBars(b) { for (const k in b) BAR[k] = b[k]; }
  const LONGV = /^(ا+|ۥ+|ۦ+)$/;   // a letter of madd
  // a shadda left out and nothing else («كَفَلَهَا» for «كَفَّلَهَا») weighs less than any other slip, since one letter stands for two; and it is hardly ever heard where it is not:
  // 5,500 shaddas of four khatmat of approved sheikhs, none marked (Dec 26), so its bar is lower
  const shOut = e => e.op !== 'insert' && e.op !== 'delete' && (e.exp || '').length > 1 && e.exp[0] === e.exp[1] && e.got === e.exp.slice(1) && !LONGV.test(e.exp);
  BAR.shout = [8, 7];
  const barOf = e => shOut(e) ? 'shout' : e.op === 'insert' ? 'ins' : e.op === 'delete' ? 'del' : BAR[e.kind] ? e.kind : e.kind === 'tajweed' ? 'taj' : 'let';
  // the reader went back and said some words again: the extra run of sounds is the ayah's own text, not something added to it
  function dropRepeats(ay, errs, groups) {
    const out = [], first = groups.map(g => g[0]).join(''), WG = []; { let s = 0; groups.forEach((g, i) => { if (!i || ay.u.slice(ay.m[s - 1], ay.m[s]).indexOf(' ') >= 0) WG.push(i); s += g.length; }); WG.push(groups.length); }
    const plain = x => x.replace(/ں+/g, 'ن').replace(/۾+/g, 'م').replace(/(.)\1+/g, '$1');
    // the word before or after said twice, however short («لَا لَا رَيْبَ»)
    const twice = (g, hg) => { for (let w = 0; w + 1 < WG.length; w++) { const a = WG[w], b = WG[w + 1]; if (g < a || g > b || b - a !== hg.length || b - a < 2) continue; const W = groups.slice(a, b).map(plain), H = groups.slice(a, g).map(plain).concat(hg.map(plain), groups.slice(g, b).map(plain)); if (W.concat(W).every((x, i) => x === H[i] || (i % W.length === W.length - 1 && x[0] === H[i][0]))) return true; } return false; };
    for (let i = 0; i < errs.length;) { if (errs[i].op !== 'insert') { out.push(errs[i++]); continue; }
      let j = i; while (j < errs.length && errs[j].op === 'insert' && errs[j].g - errs[i].g <= 1) j++;
      const run = errs.slice(i, j).map(e => (e.hg || '')[0] || '').join('');
      let hit = false; if (run.length >= 3) { const near = first.slice(Math.max(0, errs[i].g - run.length - 14), errs[i].g + run.length + 14); const cs = cutPoint([...near], [...run]); hit = near.includes(run); if (!hit && run.length >= 5) { let ok = 0; for (let k = 0; k + 3 <= run.length; k++) if (near.includes(run.substr(k, 3))) ok++; hit = ok >= 0.5 * (run.length - 2); } }
      if (!hit && run.length > 1) { const H = errs.slice(i, j).map(e => e.hg || ''), g = errs[i].g, n = H.length; hit = twice(g, H);   // the extra sounds may lie a little before or after, where what follows sounds alike («مَا لَا لَا»)
        for (let q = 0, L = H; !hit && q < n && g - q > 0 && plain(groups[g - q - 1]) === plain(L[n - 1]); q++) { L = [L[n - 1], ...L.slice(0, -1)]; hit = twice(g - q - 1, L); }
        for (let q = 0, L = H; !hit && q < n && g + q < groups.length && plain(groups[g + q]) === plain(L[0]); q++) { L = [...L.slice(1), L[0]]; hit = twice(g + q + 1, L); } }
      if (!hit) for (let k = i; k < j; k++) out.push(errs[k]); i = j; }
    return out;
  }
  // he stopped with sukun on a word that ends in a tanween, and went on after a breath too short to be called a silence («خِلَٰفٍ» 7:124, his words of Dec 29:
  // «لا تقارن مع الشيخ لأني وقفت بالسكون»). The noon is gone and the vowel with it (or the ta' marbuta is a ha', or the fath is an alif): two signs of a stop,
  // which nobody joins by. With some silence it is a stop as any other; with none it is only for checking. The noon dropped with its vowel said is a mistake as before.
  function sukunStops(ay, errs, tm, lp, V) {
    const { groups, gStart, A, onset } = tm, map = ay.m, u = ay.u, LB = Math.log(0.9);
    for (let k = 1; k < groups.length; k++) {
      const p = map[gStart[k]]; let q = p; while (q > 0 && u[q - 1] !== ' ') q--; if (k && map[gStart[k - 1]] >= q || !q) continue;   // k: the first group of a word
      let ws = u.lastIndexOf(' ', q - 2) + 1; const word = u.slice(ws, q - 1); if (!/[\u064B-\u064D\u08F0-\u08F2][^\u0621-\u064A]*[اى]?[^\u0621-\u064A]*$/.test(word)) continue;
      let j = k - 1; if (tm.pause.has(j) || tm.pause.has(j - 1) || tm.pause.has(k)) continue;
      const at = errs.filter(e => e.uth && e.uth[0] < q && e.uth[1] > ws && e.uth[0] >= lastLetters(u, ws, q - 1, /[اى][^\u0621-\u064A]*$/.test(word) ? 2 : 1)), next = errs.some(e => e.g === k && (e.kind === 'ghunnah' || e.kind === 'shadda') && e.predLen < (e.expLen || [2])[0]);
      const vowel = at.some(e => e.kind === 'haraka' && e.gotH === 'سكون' || /^ت/.test(e.exp || '') && !/^ت/.test(e.got || '') || /^(ه|اا)$/.test(e.got || '')), noon = next || at.some(e => /^([نںم۾]+[َُِ]?)$/.test(e.exp || '') && !/^[نںم۾]/.test(e.got || ''));
      const last1 = at.find(e => e.op === 'delete' && /^[^ا][َُِ]$/.test(e.exp || '')), twin = i => !!last1 && groups[i][0] === last1.exp[0];
      const both = twin(k) && groups[k][1] === groups[k][0] || last1 && last1.exp[0] === 'ن' && /^[نں]/.test(groups[j]) || noon && twin(k);   // «غَفُورْ | رَّحِيمٌ», «دَيْنْ | غَيْرَ», «شَىْءْ | أَوْ»: the resting letter is written as part of its like beside it
      if (!both && (!vowel || !noon)) continue;
      let a = -1; for (let i = j; i >= 0 && a < 0; i--) if (map[gStart[i]] < p && !errs.some(e => e.g === i && (e.op === 'delete' || /^نِ/.test(e.exp || '') && /^ء/.test(e.got || '')))) a = onset(i);   // the hamza of «ٱلَّتِى» laid on the noon of «عَدْنٍ»
      let b = onset(k); for (let i = gStart[k]; i < (gStart[k + 1] || A.last.length); i++) b = Math.max(b, A.last[i]); if (a < 0 || b <= a) continue;
      let run = 0, best = 0; for (let t = a; t < b; t++) if (lp[t * V] > LB) { if (++run > best) best = run; } else run = 0;
      (best >= 8 ? tm.pause : tm.brief).add(j);
    }
  }
  // He stopped on a word and went on after a breath (his words of Jan 1 2027: «عند الوقف على كلمة تختلف حركتها وتجويدها ... فلا تحسب خطأ»). What a stop changes is known: the last vowel rests, the tanween goes or is an alif,
  // the ta' is a ha', the silah goes, the dropped madd comes back, the madd before the last letter is lengthened; and the next word is begun afresh, with its hamza, and with no idgham from before. Two such signs together
  // are a stop, for nobody joins so; one alone is a stop where the silence after it is longer than any joined reading leaves: of 10,000 resting letters joined by 27 approved reciters, 20 were followed by more than twice the
  // length of a count (the rest under 1.9), and every stop by more than four. Less than that, and one sign alone, is judged as before.
  function stopSigns(ay, errs, tm, lp, V, rough) {
    const { groups, gStart, A, onset } = tm, map = ay.m, u = ay.u, LB = Math.log(0.9), by = new Map();
    for (const e of errs) if (e.g != null && e.uth) { if (!by.has(e.g)) by.set(e.g, []); by.get(e.g).push(e); } if (!by.size) return;
    const near = (a, b) => { const L = []; for (let g = a; g <= b; g++) if (by.has(g)) L.push(...by.get(g)); return L; };
    for (let k = 1; k < groups.length; k++) {
      const p = map[gStart[k]]; let q = p; while (q > 0 && u[q - 1] !== ' ') q--; if (map[gStart[k - 1]] >= q || !q) continue;   // k: the first group of a word
      q = u.indexOf(' ', map[gStart[k - 1]]) + 1;   // «قَوْمٌ أَن يَبْسُطُوٓا۟» in Warsh: nothing of «أَن» is a sound of its own
      const j = k - 1; if (tm.pause.has(j) || tm.pause.has(j - 1) && map[gStart[j]] >= q - 1) continue; const L = near(j - 2, k + 1); if (!L.length) continue;
      const ws = u.lastIndexOf(' ', q - 2) + 1, word = u.slice(ws, q - 1).replace(/[\u06D6-\u06DC\u06DE\u06E9]/g, ''), la = lastLetters(u, ws, q - 1, /[\u0627\u0649]\u06DF?$/.test(word) ? 2 : 1), next = u.slice(q, (u.indexOf(' ', q) + 1 || u.length + 1) - 1), wasl = next[0] === 'ٱ', back = wasl && droppedMadd(word) || stopMadd(word);
      const end = e => e.op !== 'insert' && e.uth[0] >= la && e.uth[0] < q - 1 && e.g <= j, sg = new Set(); let last = '';
      for (const e of L) { const x = e.exp || '', g = e.got || '';
        if (end(e)) { const v = HARAKAT.includes(x.slice(-1));
          if (v && g && g[0] === x[0] && !HARAKAT.includes(g.slice(-1)) || v && e.kind === 'haraka' && e.gotH === 'سكون') sg.add('vowel');
          if (x === 'وَ' && /^ۥ+$/.test(g) || x === 'يَ' && /^ۦ+$/.test(g)) { sg.add('vowel'); sg.add('madd'); }
          if (/^ت/.test(x) && /^ه$/.test(g)) { sg.add('ha'); sg.add('vowel'); } if (/^ء[َُِ]$/.test(x) && g === 'ه') sg.add('vowel'); if (wasl && /^[وي]َ$/.test(x) && /^ء[َُِ]$/.test(g)) { sg.add('vowel'); sg.add('hamza'); } if (wasl && /^ء/.test(x) && /^ءء[َُِ]$/.test(g)) { sg.add('vowel'); sg.add('hamza'); }
          if (e.op === 'delete' && /^[ۥۦ]+$/.test(x) && /([\u06E5\u06E6]\u0653?|\u0645\u0652?)$/.test(word)) sg.add('silah');   // of the ha', and of the plural meem
          if (/^[ںن۾]/.test(x) && /[\u064B-\u064D\u08F0-\u08F2]/.test(word) && (e.op === 'delete' || !/^[ںن۾م]/.test(g))) sg.add('noon');
          if (/^(ں+|۾+)$/.test(x) && /^[نم]$/.test(g)) sg.add('clear');
          if (e.kind === 'madd' && e.predLen <= 2 && (e.rules || []).some(r => r[0] === 4)) sg.add('short');   // the munfasil is a natural madd
          if (e.op === 'delete' && v && x.length <= 3) last = /\u0629/.test(word.slice(-3)) ? 'ه' : x[0]; }
        if (e.op === 'insert' && e.g >= j && e.g <= k) { if (back && LONGV.test(g) && g[0] === back) sg.add('madd'); if (/^ء[َُِ]$/.test(g) && e.g === k && (wasl || /^[\u0621-\u0626]/.test(next))) sg.add('hamza');   // begun afresh, its vowel no longer carried back (naql)
         if (/^ا+$/.test(g) && /[\u064B\u08F0]/.test(word)) sg.add('madd'); if (g === 'ه' && /\u0629/.test(word.slice(-3))) { sg.add('ha'); sg.add('vowel'); } if (g === 'ه' && e.g <= k && /(\u0647\u064F\u0648|\u0647\u0650[\u0649\u064A]|\u0647[\u064F\u0650]\u0646\u0651|[\u0649\u064A]\u0651|(^|\u064E)(\u0644|\u0628|\u0641)\u0650[\u0649\u064A]?\u0645|^\u0639\u064E\u0645\u0651|^\u0645\u0650\u0645\u0651)\u064E$/.test(word.replace(/(\u064E)(\u0651)/g, '$2$1'))) sg.add('sakt'); }
        if (e.g === k && e.op !== 'insert') { if (/^(ghunnah|shadda)$/.test(e.kind) && e.predLen < (e.expLen || [2])[0] && !wasl) sg.add('fresh'); if (wasl && /^ء/.test(g) && !/^ء/.test(x)) sg.add('hamza'); if (last && (e.addSh || e.kind === 'shadda' && e.predLen > (e.expLen || [2])[0]) && x[0] === last) sg.add('vowel'); }
        if ((e.g === j - 1 || e.g === j - 2 && /[\u064B-\u064D\u08F0-\u08F2]/.test(word)) && (e.kind === 'madd' && (e.expLen || [])[0] === 2 && e.predLen > 2 || /^[وي]$/.test(x) && /^([وي])\1+$/.test(g) && g[0] === x[0])) sg.add('long'); }
      if (!sg.size) continue;
      let a = -1, i = j; for (; i >= 0 && a < 0; i--) if (!(by.get(i) || []).some(e => e.op === 'delete' || /^ء/.test(e.got || '') && !/^ء/.test(e.exp || ''))) { a = onset(i); if (a >= 0) break; } let b = onset(k); for (let t = gStart[k]; t < (gStart[k + 1] || A.last.length); t++) b = Math.max(b, A.last[t]); if (a < 0 || b <= a) continue;
      let run = 0, best = 0; for (let t = a; t < b; t++) if (lp[t * V] > LB) { if (++run > best) best = run; } else run = 0;
      const held = i >= 0 && LONGV.test(groups[i]), T = held ? Math.max(18, 2.5 * rough) : Math.max(14, 2 * rough);
      if (best >= T || sg.size > 1 && best >= (held ? Math.max(12, 1.5 * rough) : 8)) tm.pause.add(j); else if (sg.size > 1) tm.brief.add(j);
    }
  }
  // keep an error only if the sound itself speaks for it
  function verify(ay, errs, lp, T, V, vocab, cut) {
    const tm = timing(ay, lp, T, V, vocab);
    if (!tm) return errs;
    const { A, groups, gStart, dur, pace } = tm, map = ay.m;
    const out = [];
    // words left out whole: they are one slip however many they are (run), and what joins the words on their two sides was never said as it is written
    { const g = tm.gone = goneRuns(ay, errs, tm); if (g) { const u = ay.u, at = []; { let a = 0; for (const w of u.split(' ')) { at.push([a, a + w.length]); a += w.length + 1; } } g.L.forEach((r, i) => { for (const e of errs) if (e.g >= r.g0 && e.g < r.g1 && e.op === 'delete') { e.gone = 1; e.run = i + 1; } });
        const J = []; for (const r of g.L) { if (r.g1 >= tm.groups.length) continue; const p = r.g0 ? at[r.a - 1] : null, q = at[r.b + 1]; if (p) J.push([lastLetters(u, p[0], p[1], 1), p[1] + 1]); if (q) J.push([q[0], firstLetters(u, q[0], q[1], 1)]); }
        if (J.length) errs = errs.filter(e => !e.uth || e.gone || e.kind === 'madd' || !J.some(([a, b]) => e.kind === 'insert' ? e.uth[0] >= a && e.uth[0] <= b : e.uth[0] < b && e.uth[1] > a)); } }
    // «الٓمٓ ٱللَّهُ» joined: its meem takes a fatha for all, and its madd is 6 or 2 (al-Nashr 1/351)
    const alm = ay.s === 3 && ay.a === 1 && errs.some(e => e.exp === 'م' && e.got === 'مَ'); if (alm) errs = errs.filter(e => !(e.exp === 'م' && e.got === 'مَ'));
    sukunStops(ay, errs, tm, lp, V); stopSigns(ay, errs, tm, lp, V, tm.rough);
    const errs0 = errs; errs = dropRepeats(ay, joinForms(ay, dropStopForms(ay, errs, tm, cut)), groups);
    // a breath of about 0.4 s where no stop is marked: a form of stopping heard there may be right, so check, not wrong
    if (tm.brief.size) { const keep = new Set(dropStopForms(ay, errs, { ...tm, pause: tm.brief }, null)); for (const e of errs) if (!keep.has(e) && (e.kind === 'haraka' ? e.gotH === 'سكون' : e.kind === 'insert' ? /^(ءَ|ه)$/.test(e.got) || /^ا+$/.test(e.got) && /[ًࣰ][^ ة]*[اى][^ ]*$|ا۠?$/.test(ay.u.slice(ay.u.lastIndexOf(' ', e.uth[0] - 1) + 1).split(' ')[0]) : e.kind === 'ghunnah' || e.kind === 'shadda' ? e.predLen < e.expLen[0] && ay.u[e.uth[0] - 1] === ' ' : e.kind === 'tajweed' && /^[نم]$/.test(e.got) ? /^[نں۾]/.test(e.exp) : /^([نں۾]+|ت[َُِ]?)$/.test(e.exp || '') && /[ةًࣰٌࣱٍࣲ]/.test(ay.u.slice(Math.max(0, e.uth[0] - 1), e.uth[1])))) e.brief = 1; }
    // what the rules of a rawi need to know of a stop inside the ayah (riwaya.js): he was heard to stop on this word; its ta' marbuta was heard as a ha', or not at all (ha); a hamza of it was not heard as one (hz)
    { const wend = i => { const e = ay.u.indexOf(' ', i); return e < 0 ? ay.u.length : e; }, st = new Set([...tm.pause].map(k => wend(map[gStart[k]]))), ha = new Set(), hz = tm.hz = new Set(); if (cut != null) { st.add(wend(cut)); tm.cut = cut; }
      for (const e of errs0) if (e.uth && ay.u[e.uth[0]] === 'ة' && /^ت/.test(e.exp || '') && !/^ت/.test(e.got || '')) ha.add(wend(e.uth[0])); else if (e.uth && /^ء/.test(e.exp || '') && !/^ء/.test(e.got || '')) hz.add(wend(e.uth[0]));
      if (ay.s === 18 && ay.a === 1) tm.nun = errs0.some(e => e.uth && e.uth[0] >= ay.u.length - 4 && /[نں]/.test(e.got || ''));   // «عِوَجًا قَيِّمًا» joined with its tanween: neither a stop nor Hafs's sakt
      for (const e of errs) if (e.uth) { const w = wend(Math.max(e.uth[0], e.uth[1] - 1)); if (st.has(w)) e.stop = 1; if (ha.has(w)) e.ha = 1; if (hz.has(w)) e.hz = 1; } }
    // how clearly the model hears this reader overall: a poorly heard ayah gets "check" rather than "wrong"
    let q = 1; if (ADAPT) { const G = tm.gone ? tm.gone.L.map(r => [gStart[r.g0], r.g1 < groups.length ? gStart[r.g1] : Infinity]) : [], v = Array.from(A.conf).filter((x, i) => x > 0 && !G.some(([a, b]) => i >= a && i < b)).sort((a, b) => a - b); q = v.length ? v[v.length >> 1] : 1; }
    const poor = ADAPT && q < 0.55;
    let HA = null;
    // what the letters say and the time does not bear out, or what the model is known to write for a right sound: check, not wrong. Set on 87,000 words of approved sheikhs against
    // slips planted in the same sound (g5, Dec 26; the figures are the false reds let go, and of the planted slips of that kind the part that is now shown for checking only)
    const gOf = i => groups.findIndex((g, j) => gStart[j] <= i && i < gStart[j + 1]), est1 = k => k < 0 || !(pace > 0) ? 0 : dur(k) / pace;
    const red4 = (e, idx, m4) => { const x = e.exp || '', g = e.got || ''; if (e.op === 'insert') { const n = errs.find(f => f !== e && f.g === e.g && f.op === 'replace'); return /^و/.test(g) && !!n && /^يي?ِ$/.test(n.exp) && /^ۦ/.test(n.got); }   // «سُيِّرَتْ» written «سُوِير…»
      if (/^[قطبجد]+ڇ$/.test(x) && g === x.slice(0, -1) + 'َ') return est1(gOf(idx[0])) >= 1.25;   // the echo of a qalqalah is longer than a short vowel: 39 of 51, and 36 % of the planted
      if (/^۾/.test(x) && /^مم/.test(g)) return true;                                            // lips closed on the hidden meem, with its ghunnah: many teachers read it so
      if (e.op === 'replace' && LONGV.test(g) && /^[ويغ]/.test(x)) return true;                  // «يَقُولُ» after a vowel, written as one long vowel (25)
      if (m4 < 14 && /^رر?ِ$/.test(x) && /^(لل?|د|ذ)ِ$/.test(g)) return true;                     // a thin ra' before kasra, al-Sufi's above all (14 of his 57 false reds)
      if (m4 < 15.5 && (/^و/.test(x) && /^ب/.test(g) || /^ث/.test(x) && /^ف/.test(g) && ay.s === 78 && ay.a === 14)) return true;   // «تَفَـٰوُتٍ» 67:3 and «ثَجَّاجًا» 78:14 with Sheikh Saber in every riwaya: no tongue says ba' for waw
      if (x === 'ع' && g === 'عَ' && /َ$/.test(groups[gOf(idx[0]) - 1] || '')) return est1(gOf(idx[0])) >= 1.4;   // «ٱلْأَعْلَىٰ», «ٱتَّبَعْتَنِى»: a resting ع that lasted, written as if it had the fatha before it
      if (e.op === 'delete' && /^(اا|ۥۥ|ۦۦ)$/.test(x)) { const k = gOf(idx[0]); return k > 0 && !/^ء/.test(groups[k - 1]) && est1(k - 1) + est1(k) >= 2.3; }   // the letter and its madd lasted well over a short vowel: it was held (27 of 38, and 4 %)
      if (e.kind === 'madd' && e.op !== 'delete' && x.length >= 4 && g.length < x.length) return est1(gOf(idx[0])) * slowly(pace) >= CAL.m4.yellow;   // long by its time
      return false; };
    // what the model writes for most approved sheikhs, or for a right sound as often as for a wrong one, tells nothing, not even «للمراجعة» (Jan 1: 95,000 words of 27 recordings): «كَسَبَتْ» with a sheen (35 of 40), «ٱلْغَيْظِ» stopped on with a daad (13 of 20), «يَرْبُوا۟» with a daad (11 of 20),
    // a long waw or ya' written as its own consonant («لَهُو» for «لَهُۥ»: one sound), and a faint fatha after a qalqalah (46 of these; of slips planted there 2 in 100 were as faint)
    const deaf = (e, m) => { const x = e.exp || '', g = e.got || ''; if (/^ب/.test(x) && /^ض/.test(g) || x === 'ۥۥ' && g === 'و' || x === 'ۦۦ' && g === 'ي') return true;
      if (/^س/.test(x) && /^ش/.test(g)) { const w = ay.u.slice(ay.u.lastIndexOf(' ', e.uth[0]) + 1).split(' ')[0]; return /كَسَب/.test(w); }
      if (x === 'ظِ' && g === 'ض' && /^[^\u0621-\u064A]*( |$)/.test(ay.u.slice(e.uth[0] + 1))) return true;
      return m < 9 && /^[قطبجد]+ڇ$/.test(x) && g === x.slice(0, -1) + 'َ'; };
    for (let ei = 0; ei < errs.length; ei++) { const e = errs[ei];
      if (e.kind === 'insert' && (e.uth[0] <= 0 || e.uth[0] >= ay.u.length - 1)) continue; // isti'adha, basmala or the next ayah
      const idx = []; for (let i = 0; i < map.length; i++) if (map[i] >= e.uth[0] && map[i] < e.uth[1]) idx.push(i);
      if (e.long) { const k = groups.findIndex((g, j) => gStart[j] <= idx[0] && idx[0] < gStart[j + 1]); if (k < 0 || k === groups.length - 1 || !(pace > 0) || (tm.pause && tm.pause.has(k))) continue; const est = dur(k) / pace; if (est < 5.5) continue; out.push({ ...e, sev: 'yellow', timed: Math.round((2 + (est - 2) / 2.37) * 2) / 2 }); continue; }
      const b = BAR[barOf(e)]; let m = weigh(e, tm, lp, V, T, vocab);
      if (m != null && m < b[1]) for (const f of [errs[ei - 1], errs[ei + 1]]) { if (!f || f.g == null || e.g == null || Math.abs(f.g - e.g) > 1 || (f.op === e.op && f.g === e.g)) continue; const m2 = weigh2(e, f, tm, lp, V, T, vocab); if (m2 != null && m2 >= b[0] + 2 && m2 > m) { m = m2; e.pair = 1; break; } }
      if (m != null && m < b[1] && LONGV.test(e.op === 'insert' ? e.hg || '' : e.op === 'delete' ? e.exp || '' : '') && errs0.filter(x => x.g != null && Math.abs(x.g - e.g) <= 3).length <= 2) { const L = [e]; for (const f of [errs[ei - 1], errs[ei + 1]]) if (f && f.g != null && e.g != null && Math.abs(f.g - e.g) <= 1 && f.op !== e.op) L.push(f); L.sort((x, y) => x.g - y.g); const m2 = weighAt(L, HA || (HA = heardAt(ay, groups, lp, T, V, vocab)), tm, lp, V, T, vocab); if (m2 != null && m2 > m) { m = m2; if (L.length > 1) e.pair = 1; } }
      if (m == null) { out.push({ ...e, sev: 'yellow', ...(e.gone && !poor ? { nil: 1 } : {}) }); continue; }
      // a letter cannot lose its vowel before a doubled or a resting letter: no tongue says it, so the model only failed to write the vowel
      if (e.kind === 'haraka' && e.g != null && (e.got || '').length === 1 && (e.exp || '').length === 2 && e.exp[0] === e.got) { const nx = groups[e.g + 1] || ''; if (nx && !e.sila && (nx.length === 1 || nx[1] === nx[0])) continue; }
      e.weight = Math.round(m * 10) / 10; e.check = Math.round(100 / (1 + Math.exp(Math.max(-9, Math.min(9, m))))) / 100;
      if (m < b[1]) { if (PIT && e.op !== 'insert' && m >= b[1] - 1.5) { let p = false; try { p = PIT(ay, e); } catch (x) {} if (p) out.push({ ...e, sev: 'yellow', pit: 1 }); } continue; }
      if (deaf(e, m)) continue;
      let red = m >= b[0] && !e.addSh && !e.brief && (!e.pair || m >= b[0] + 7);   // two neighbouring changes that only weigh enough together: with an echo or a fan the model makes such pairs up, so check, not wrong (listen lab, Dec 23)
      // the thaa that ends its word («ٱلْغَيْظِ ۖ» 67:8) is written by the model as a daad with most of the approved sheikhs who stop on it (Dec 25: 13 of 20 recordings): check, not wrong
      if (red && e.kind === 'letter' && /^ظ/.test(e.exp || '') && /^[ضر]/.test(e.got || '') && /^[^\u0621-\u064A]*( |$)/.test(ay.u.slice(e.uth[0] + 1))) red = false;
      if (red && red4(e, idx, m)) red = false;
      // a strong, whistled saad (al-Sufi's) is heard by the model as sheen; a learner rarely says sheen for saad or seen, so: check, not wrong
      if ((e.kind === 'tajweed' || e.kind === 'letter') && /[صس]/.test(e.exp || '') && /ش/.test(e.got || '') && !/ش/.test(e.exp || '')) red = false;
      if (e.kind === 'madd' && pace > 0 && idx.length) {
        const k = groups.findIndex((g, j) => gStart[j] <= idx[0] && idx[0] < gStart[j + 1]);
        if (k === groups.length - 1 && (e.expLen || []).length > 1) continue;   // the madd at a stop may be 2, 4 or 6: its length is not judged
        const raw = dur(k) / pace, est = raw <= 2 ? raw : 2 + (raw - 2) / 2.37; e.timed = Math.round(est * 2) / 2; if ((e.expLen || []).includes(Math.round(est)) || Math.abs(est - e.predLen) > 1.5) delete e.timed;
        if (est > Math.max(...(e.expLen || [0])) + 0.75 || e.predLen > Math.max(...(e.expLen || [0])) || (Math.min(...(e.expLen || [0])) >= 6 && est > 4.6)) red = false;    // held longer than needed: the end of the ayah or a breath can add to it, so never red
      }
      out.push({ ...e, sev: red ? 'red' : 'yellow' });
    }
    // «يضعّف» for «يضاعف», «معجّزين» for «معاجزين»: the alif left out and the next letter doubled, both heard well: each bears the other out
    for (const e of out) if (e.op === 'delete' && e.sev === 'yellow' && LONGV.test(e.exp || '')) { const f = out.find(x => x.addSh && x.g != null && x.g === e.g + 1 && x.weight >= 8); if (f) { e.sev = f.sev = 'red'; } }
    if (poor) for (const e of out) if (e.sev !== 'yellow' && !(e.kind === 'delete' && (e.exp || '').length >= 3)) e.sev = 'yellow';
    out.quality = q; out.tm = tm;
    // lengths the letters alone cannot show: a madd or a ghunnah held too short for this reader's pace
    if (pace > 0) {
      const start = []; { let s0 = 0; for (const g of groups) { start.push(s0); s0 += g.length; } }
      // four sounds in a row beside it that were given next to no time (a fiftieth of a second for a letter): the text slipped over the sound there, and no length can be read from it
      const thin = j => j >= 0 && j < groups.length && dur(j) <= 1.5 * groups[j].length, slipped = k => thin(k - 1) && thin(k - 2) && thin(k - 3) && thin(k - 4) || thin(k + 1) && thin(k + 2) && thin(k + 3) && thin(k + 4);
      for (const t of timedLengths(ay, tm)) {
        if (t.kind === 'ghunnah' && t.k && ay.u[map[start[t.k]] - 1] === ' ' && (tm.pause.has(t.k - 1) || tm.pause.has(t.k - 2) && !(ay.u.slice(map[start[t.k - 1]], map[start[t.k]]).trim().match(/[\u0621-\u064A]/)))) continue;   // begun afresh after a stop: nothing is merged into its first letter
        if (t.last || slipped(t.k) || tm.gone && tm.gone.L.some(r => t.k >= r.g0 - 2 && t.k <= r.g1 + 4)) continue;                                   // the last sound before a stop may be held as the reader likes
        const a = start[t.k], b = start[t.k] + groups[t.k].length, uth = [map[a], map[b - 1] + 1];
        if (out.some(e => e.uth && e.uth[0] < uth[1] && e.uth[1] > uth[0])) continue;
        const lo = Math.min(...t.allowed);
        // limits measured on correct and shortened recitations of al-Husary and al-Minshawi (bench.html, Dec 2026):
        // raw lengths run long, so each kind has its own scale to harakat and its own cut-off
        const C = t.kind === 'ghunnah' ? CAL.gh : lo >= 6 ? CAL.m6 : CAL.m4;
        if (!(t.kind === 'ghunnah' || lo >= 4)) continue; const est = t.kind === 'ghunnah' ? t.est : t.est * slowly(pace);
        if (t.kind === 'ghunnah' ? dur(t.k) < ghMin(groups[t.k], pace) : est < C.yellow) { const h = Math.round(est * (t.kind === 'ghunnah' ? 0.38 : C.scale) * 2) / 2;
          out.push({ uth, kind: t.kind, exp: groups[t.k], got: '', rules: [t.rule], expLen: t.allowed, predLen: Math.min(h, lo - 0.5), timed: Math.min(h, lo - 0.5), byTime: 1, sev: est < C.red ? 'red' : 'yellow', conf: 1 }); }
      }
    }
    // the opening letters (الم، الر، حم…): the model often hears their long madd short; say "check", never "wrong"
    if (MUQ.has(ay.s) && (ay.a === 1 || (ay.s === 42 && ay.a === 2))) { const w1 = ay.u.indexOf(' ') < 0 ? ay.u.length : ay.u.indexOf(' ');
      for (let i = out.length - 1; i >= 0; i--) { const e = out[i]; if (e.uth && e.uth[0] < w1 && (e.kind === 'madd' || (e.kind === 'delete' && /^[اۥۦ\u0653\u0670]+$/.test(e.exp || '')))) { if (e.byTime && !(alm && /^ۦ/.test(e.exp || ''))) e.sev = 'yellow'; else out.splice(i, 1); } else if (e.uth && e.uth[0] < w1 && e.kind === 'delete') e.sev = 'yellow'; } }
    return out;
  }
  // the count a teacher such as al-Husary, al-Minshawi or Ayman Suwaid gives this sound, whatever his tempo
  function canon(t) { if (t.kind === 'ghunnah') return 2; const r = t.rule[0]; return r === 2 ? 6 : (r === 4 || r === 5 || r === 42) ? 4 : 2; }
  function harakat(t) { const lo = Math.min(...t.allowed), C = t.kind === 'ghunnah' ? CAL.gh : lo >= 6 ? CAL.m6 : CAL.m4; return t.est * C.scale; }
  const MUQ = new Set([2, 3, 7, 10, 11, 12, 13, 14, 15, 19, 20, 26, 27, 28, 29, 30, 31, 32, 36, 38, 40, 41, 42, 43, 44, 45, 46, 50, 68]);

  // ---------- bounded-window streaming (v2) ----------
  // Keeps raw audio (absolute sample clock) and caches log-mel frames. The model is only run on a
  // short window (the word being read plus one word of context), so the cost per step stays small
  // however long the ayah is.
  class Stream {
    constructor() { tables(); this.W = melFilters(); this.pcm = new Float32Array(SR * 150); this.base = 0; this.len = 0; this.frames = new Map(); this.fr = new Float32Array(NFFT); this.pw = new Float32Array(NFFT / 2 + 1); }
    get end() { return this.base + this.len; }
    push(x) {
      if (this.len + x.length > this.pcm.length) this.drop(this.end + x.length - SR * 130);
      this.pcm.set(x, this.len); this.len += x.length;
    }
    drop(abs) { // forget audio before absolute sample abs
      const k = Math.max(0, Math.min(this.len, Math.floor(abs) - this.base)); if (!k) return;
      this.pcm.copyWithin(0, k, this.len); this.len -= k; this.base += k;
      for (const t of [...this.frames.keys()]) if (t * HOP - NFFT < this.base) this.frames.delete(t);
    }
    sample(i) { if (i < 0) i = -i; if (i < this.base) return 0; i -= this.base; return i < this.len ? this.pcm[i] : 0; }
    frame(t) {
      const c = this.frames.get(t); if (c) return c;
      const pad = NFFT / 2, col = frameLog(i => this.sample(i - pad), t * HOP, this.W, this.fr, this.pw);
      if (t * HOP + NFFT - pad <= this.end) this.frames.set(t, col);
      return col;
    }
    // model input for audio from absolute sample `from` to now, with 0.2 s of silence before and 0.4 s after
    window(from, to) {
      from = Math.max(this.base, Math.floor(from)); to = Math.min(this.end, to == null ? this.end : Math.floor(to));
      const LEAD = 20, t0 = Math.floor(from / HOP), t1 = Math.floor(to / HOP);
      const cols = [], sil = new Float32Array(NMEL).fill(-10);
      for (let i = 0; i < LEAD; i++) cols.push(sil);
      for (let t = t0; t < t1; t++) cols.push(this.frame(t));
      for (let i = 0; i < 40; i++) cols.push(sil);
      const T = Math.min(3000, Math.floor(cols.length / 2) * 2); let mx = -Infinity;
      for (let t = 0; t < T; t++) { const c = cols[t]; for (let m = 0; m < NMEL; m++) if (c[m] > mx) mx = c[m]; }
      const d = new Float32Array(NMEL * T);
      for (let t = 0; t < T; t++) { const c = cols[t]; for (let m = 0; m < NMEL; m++) d[m * T + t] = (Math.max(c[m], mx - 8) + 4) / 4; }
      return { data: d, T, t0, lead: LEAD, end: to };
    }
    level(a, b) { a = Math.max(this.base, Math.floor(a)) - this.base; b = Math.min(this.end, Math.floor(b)) - this.base; let s = 0; for (let i = a; i < b; i++) s += this.pcm[i] * this.pcm[i]; return b > a ? Math.sqrt(s / (b - a)) : 0; }
    rms(sec) { const n = Math.min(this.len, Math.round(sec * SR)); let s = 0; for (let i = this.len - n; i < this.len; i++) s += this.pcm[i] * this.pcm[i]; return n > 0 ? Math.sqrt(s / n) : 0; }
  }
  // alignment of a reference prefix to what was heard. Scores: match +1, mismatch -1, gap -1.
  // freePred: leading heard symbols may be skipped (left-over sound before the window's first word).
  // freeRef: the reference may start anywhere within its first freeRef symbols (used by the locator).
  function alignPrefix(ref, pred, freePred, freeRef, freeTail, anyEnd) {
    const n = ref.length, m = pred.length, W = m + 1, S = new Float32Array((n + 1) * W), B = new Uint8Array((n + 1) * W);
    for (let j = 0; j <= m; j++) { S[j] = freePred ? 0 : -j; B[j] = 2; }
    for (let i = 1; i <= n; i++) { S[i * W] = (freeRef && i <= freeRef) ? 0 : -i; B[i * W] = (freeRef && i <= freeRef) ? 3 : 1; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const o = i * W + j; let v = S[o - W - 1] + (ref[i - 1] === pred[j - 1] ? 1 : -1), b = 0;
      const up = S[o - W] - 1; if (up > v) { v = up; b = 1; }       // reference symbol not heard
      const lf = S[o - 1] - 1; if (lf > v) { v = lf; b = 2; }        // extra heard symbol
      S[o] = v; B[o] = b;
    }
    let bi = 0, bj = m, bv = -Infinity; for (let i = 0; i <= n; i++) { const v = S[i * W + m]; if (v > bv) { bv = v; bi = i; } }
    if (anyEnd) for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const v = S[i * W + j]; if (v > bv || (v === bv && i > bi)) { bv = v; bi = i; bj = j; } }   // what was heard after the best match is left over
    if (freeTail) for (let j = 0; j < m; j++) { const v = S[n * W + j]; if (v > bv) { bv = v; bi = n; bj = j; } }  // reference ended: later sounds belong to what follows
    const pairs = new Int32Array(Math.max(1, bi)).fill(-1); let i = bi, j = bj, matches = 0, refStart = 0;
    while (i > 0 || j > 0) {
      const b = (j === 0 && i > 0) ? B[i * W] : B[i * W + j];
      if (i > 0 && j > 0 && b === 0) { pairs[i - 1] = j - 1; if (ref[i - 1] === pred[j - 1]) matches++; i--; j--; }
      else if (i > 0 && (b === 1 || j === 0)) { if (b === 3) { refStart = i; break; } i--; }
      else if (b === 2 && i === 0 && freePred) { break; }
      else { j--; }
    }
    let predStart = m; for (let r = 0; r < bi; r++) if (pairs[r] >= 0) { predStart = pairs[r]; break; }
    return { k: bi, score: bv, matches, pairs, predStart, refStart, tail: m - bj };
  }
  // finds where in the Quran the heard symbols are (4-gram votes, then alignment)
  class Locator {
    constructor(ayat) {
      const codes = new Map(), code = c => { let v = codes.get(c); if (v == null) { v = codes.size + 1; codes.set(c, v); } return v; };
      const sym = [], ai = [], gi = []; this.first = new Int32Array(ayat.length + 1);
      ayat.forEach((a, k) => { this.first[k] = sym.length; chunk(a.p).forEach((g, j) => { sym.push(code(g[0])); ai.push(k); gi.push(j); }); });
      this.first[ayat.length] = sym.length;
      this.code = code; this.codes = codes; this.sym = Int32Array.from(sym); this.ai = Int32Array.from(ai); this.gi = Int32Array.from(gi);
      const idx = new Map(), s = this.sym;
      for (let p = 0; p + 4 <= s.length; p++) { const key = ((s[p] * 64 + s[p + 1]) * 64 + s[p + 2]) * 64 + s[p + 3]; let l = idx.get(key); if (!l) idx.set(key, l = []); l.push(p); }
      this.idx = idx; this.start = Uint8Array.from(ayat, a => a.a === 1 && a.s > 0 || a.s === 1 && a.a === 2 ? 1 : 0);   /* after the basmala al-Fatiha goes on from its second ayah */ this.sura = Uint8Array.from(ayat, a => Math.max(0, a.s));
    }
    symbols(groups) { return groups.map(g => this.codes.get(g[0]) || 0); }
    // q: heard symbols; prior: global ayah index to prefer when several places fit equally
    find(q, prior, opt) {
      if (q.length < (opt && opt.startsOnly ? 6 : 8)) return null; const SP = this.special || new Set();
      if (opt && opt.startsOnly) {   // after the isti'adha or basmala: the reciter starts a surah
        const C = [];
        for (let k = 0; k < this.start.length; k++) {
          if (!this.start[k]) continue; const s0 = this.first[k], s1 = Math.min(this.sym.length, s0 + Math.ceil(q.length * 1.4) + 8);
          const al = alignPrefix(this.sym.subarray(s0, s1), q, true, 0, true); const used = q.length - al.predStart - (al.tail || 0);
          const O = OPENS.has(this.sura[k]), hd = O ? (al.pairs[0] >= 0) + (al.pairs[1] >= 0) + (al.pairs[2] >= 0) : 0; if (al.k < 4 || used < 5 || (O ? hd < 2 : al.pairs[0] < 0 || al.pairs[1] < 0)) continue;   /* the first of the letters may be lost at the edge of what was listened to */ const norm = al.matches / Math.max(used, al.k);
          C.push({ ai: k, g: 0, predStart: al.predStart, norm, score: al.score, ambiguous: false, start: true });
        }
        C.sort((x, y) => y.score - x.score); const best = C[0], sec = C[1];
        if (best && best.norm >= 0.75) {
          if (!sec || best.score - sec.score >= 3) return best;
          // «الٓمٓ» opens six surahs: the one on the page he has before him
          if (prior != null && best.norm >= 0.8 && best.score >= 6) { const T = C.filter(c => best.score - c.score < (OPENS.has(this.sura[c.ai]) ? 5 : 3) && c.norm >= 0.7 && Math.abs(c.ai - prior) <= 40); T.sort((x, y) => Math.abs(x.ai - prior) - Math.abs(y.ai - prior)); if (T.length === 1 || T.length && Math.abs(T[0].ai - prior) <= 15 && Math.abs(T[1].ai - prior) > 2 * Math.abs(T[0].ai - prior) + 8) return T[0]; }
          if (q.length >= 20 && prior != null) { const tied = C.filter(c => best.score - c.score < 3).sort((x, y) => Math.abs(x.ai - prior) - Math.abs(y.ai - prior)); return tied[0]; }
          return null;   // several surahs begin alike: wait for more words
        }
      }
      const res = this.raw(q);
      if (!res.length) return null;
      const near = p => prior == null || SP.has(this.ai[p]) ? 0 : -Math.abs(this.ai[p] - prior);
      res.sort((x, y) => (y.score - x.score) || (near(y.pos) - near(x.pos)));
      const best = res[0], others = res.filter(r => Math.abs(r.pos - best.pos) > 12);
      if (best.used < 10 || best.norm < 0.55) return null;
      const second = others.length ? others[0].score : -Infinity;
      const ambiguous = best.score - second < 3;
      if (ambiguous && prior == null && !SP.has(this.ai[best.pos])) return null;
      if (ambiguous) { // several places fit: take the one nearest the page the reciter is on, if it is close
        const head = p => this.gi[p] <= 1 && prior != null && Math.abs(this.ai[p] - prior) <= 40 ? 1 : 0, tied = res.filter(r => best.score - r.score < 3).sort((x, y) => (head(y.pos) - head(x.pos)) || (near(y.pos) - near(x.pos)));   // people mostly begin at the head of an ayah
        const tp = tied.find(r => SP.has(this.ai[r.pos])) || tied[0];
        if (prior != null && !SP.has(this.ai[tp.pos]) && Math.abs(this.ai[tp.pos] - prior) > 40) return null;
        tied[0] = tp;
        return { ai: this.ai[tied[0].pos], g: this.gi[tied[0].pos], predStart: tied[0].predStart, norm: tied[0].norm, ambiguous: true, rival: tied.some(r => Math.abs(r.pos - tied[0].pos) > 12 && Math.abs(this.ai[r.pos] - this.ai[tied[0].pos]) <= 40) };
      }
      return { ai: this.ai[best.pos], g: this.gi[best.pos], predStart: best.predStart, norm: best.norm, ambiguous: false };
    }
    // does another place fit what was heard as well as the head of this ayah?
    rival(q, k) { const p = this.first[k], m = this.fit(q, p, Math.min(this.sym.length, p + Math.ceil(q.length * 1.6) + 12), 16); return q.length < 8 || !m || this.raw(q).some(r => Math.abs(r.pos - p) > 12 && r.score > m.score - 2); }
    // every place the heard symbols may be from, each with how well it fits
    raw(q) {
      const votes = new Map();
      for (let j = 0; j + 4 <= q.length; j++) {
        const l = this.idx.get(((q[j] * 64 + q[j + 1]) * 64 + q[j + 2]) * 64 + q[j + 3]); if (!l || l.length > 4000) continue;
        for (const p of l) { const s = (p - j) >> 2; votes.set(s, (votes.get(s) || 0) + 1); }
      }
      const cand = [...votes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
      const res = [];
      for (const [b] of cand) {
        const r = this.fit(q, Math.max(0, b * 4 - 8), Math.min(this.sym.length, b * 4 + Math.ceil(q.length * 1.6) + 12), 16); if (r) res.push(r);
      }
      return res;
    }
    // what was heard laid on the text from s0 to s1, beginning anywhere in its first `free` symbols
    fit(q, s0, s1, free) {
        const al = alignPrefix(this.sym.subarray(s0, s1), q, true, free);
        // start where the heard words really begin: the first of two matching symbols in a row
        let firstRef = -1; const sub = this.sym.subarray(s0, s1);
        for (let r = 0; r + 1 < al.k; r++) { const p0 = al.pairs[r], p1 = al.pairs[r + 1]; if (p0 >= 0 && p1 === p0 + 1 && sub[r] === q[p0] && sub[r + 1] === q[p1]) { firstRef = r; al.predStart = p0; break; } }
        if (firstRef < 0) return null;
        { const A0 = this.ai[s0 + firstRef], nh = this.first[A0 + 1] - s0; if (this.gi[s0 + firstRef] > 5 && nh - firstRef <= 5 && nh + 6 <= al.k) { let r = nh; while (r < al.k && al.pairs[r] < 0) r++; if (r <= nh + 1) { firstRef = nh; al.predStart = al.pairs[r]; } } }
        let core = 0, miss = 0; for (let r = firstRef; r < al.k; r++) { const p = al.pairs[r]; if (p >= 0 && sub[r] === q[p]) core++; else miss++; }
        const pos = s0 + firstRef, used = q.length - al.predStart, score = core - miss - Math.max(0, used - core - miss);
        return { pos, score, norm: score / Math.max(1, used), predStart: al.predStart, used, s0, k: al.k, pairs: al.pairs };
    }
    // the two ends of the surah that holds a place
    ends(p) { let a = this.ai[Math.min(p, this.sym.length - 1)], b = a; const s = this.sura[a]; while (a > 0 && this.sura[a - 1] === s) a--; while (b + 1 < this.sura.length && this.sura[b + 1] === s) b++; return [this.first[a], this.first[b + 1]]; }
    // do the two places look alike, so that a tongue passes from one to the other? The words before them, the words that come at each, or the passages
    // around them. Two places taken at random do so once in seventy (kin.js in the lab, 4000 pairs); «ما لكم من إله غيره» in 7:59 and 23:23, or 7:16 and 15:39, always
    // how unlike the words before f are to those before h (back to a at most, 60 sounds): of places that fit alike, the reader went to the nearest one
    unlike(h, f, a) { const S = this.sym, n = Math.min(60, h - a, h), z = Math.min(n + 8, f); let r = new Int32Array(z + 1); for (let j = 0; j <= z; j++) r[j] = j; for (let i = 1; i <= n; i++) { const q = new Int32Array(z + 1); q[0] = i; for (let j = 1; j <= z; j++) q[j] = Math.min(r[j - 1] + (S[h - i] === S[f - j] ? 0 : 1), r[j] + 1, q[j - 1] + 1); r = q; } let m = n; for (const v of r) m = Math.min(m, v); return m; }
    kin(h, f) {
      const S = this.sym, [h0, h1] = this.ends(h), [f0, f1] = this.ends(f);
      const diff = (a, b, c, d) => { let p = new Int32Array(d - c + 1), m = 1e9; for (let i = 1; i <= b - a; i++) { const q = new Int32Array(d - c + 1); q[0] = i; for (let j = 1; j <= d - c; j++) q[j] = Math.min(p[j - 1] + (S[a + i - 1] === S[c + j - 1] ? 0 : 1), p[j] + 1, q[j - 1] + 1); p = q; } for (const v of p) m = Math.min(m, v); return m; };
      for (const [n, t] of [[8, 1], [16, 5], [28, 11]]) if (h - n >= h0 && diff(h - n, h, Math.max(f0, f - n - 8), Math.min(f1, f + 5)) <= t) return true;
      if (h + 12 <= h1 && diff(h, h + 12, Math.max(f0, f - 3), Math.min(f1, f + 18)) <= 5) return true;
      const c = Math.max(f0, f - 90), d = Math.min(f1, f + 30); let p = new Int32Array(d - c + 1);
      for (let i = Math.max(h0, h - 90); i < Math.min(h1, h + 30); i++) { const q = new Int32Array(d - c + 1); for (let j = 1; j <= d - c; j++) { q[j] = Math.max(0, p[j - 1] + (S[i] === S[c + j - 1] ? 1 : -1), p[j] - 1, q[j - 1] - 1); if (q[j] >= 14) return true; } p = q; }
      return false;
    }
  }
  function subAyah(ay, g0, g1, G) {
    let a = 0, b = 0; for (let i = 0; i < g1; i++) { if (i < g0) a += G[i].length; b += G[i].length; }
    return { s: ay.s, a: ay.a, u: ay.u, p: ay.p.slice(a, b), m: ay.m.slice(a, b), r: ay.r.slice(g0, g1) };
  }
  // Follows the reciter word by word. A word is judged only after at least MARGIN of audio has been
  // heard after it, so a word that is still being spoken is never marked wrong.
  // the surahs that open with separate letters
  const OPENS = new Set([2, 3, 7, 10, 11, 12, 13, 14, 15, 19, 20, 26, 27, 28, 29, 30, 31, 32, 36, 38, 40, 41, 42, 43, 44, 45, 46, 50, 68]);
  const NEARL = ['صس', 'سش', 'سثز', 'زذ', 'ذدظ', 'ذث', 'ضظ', 'ضد', 'طت', 'طد', 'تد', 'تث', 'قك', 'قغ', 'غخ', 'خح', 'حه', 'حع', 'عء', 'هء', 'يتن', 'وف'];
  const plainSlip = e => { return e.kind === 'haraka' && !e.sila || (e.kind === 'delete' && /^(اا|ۥۥ|ۦۦ)$/.test(e.exp || '')) || (e.kind === 'insert' && /^(ا+|ۥ+|ۦ+)$/.test(e.got || '')) || (e.kind === 'letter' && e.op === 'replace' && !e.addSh && NEARL.some(x => x.includes((e.exp || '')[0]) && x.includes((e.got || '')[0]))); };
  // another vowel said at the word's end: no way of resting on it. Of a word he mended, any letter or vowel put for another is a slip; at the place where he broke off, only a vowel said in full
  const fullVowel = e => e.kind === 'haraka' && !e.sila && /[َُِ]$/.test(e.got || ''), mendKind = (e, end) => end ? fullVowel(e) : plainSlip(e) || e.kind === 'letter' && e.op === 'replace';
  class Tracker {
    constructor(o) {
      this.ayat = o.ayat; this.vocab = o.vocab; this.run = o.run; this.loc = o.locator || null; this.prior = o.prior ?? null;
      this.stream = new Stream(); this.mode = 'search'; this.ai = -1; this.c = 0; this.cc = 0; this.f0 = 0; this.bad = 0;
      this.errs = {}; this.fin = {}; this.was = new Set(); this.told = new Map(); this.toldT = new Map(); this.quick = o.quick === false ? null : { after: 2, rest: 6, ...(o.quick || {}) }; this.stall = 0; this.margin = o.margin || 25;
      this.isti = o.isti ?? -1; this.basm = o.basm ?? -1; this.basmFor = null; this.first = new Map();
      this.ayat.forEach((a, i) => { if (a.a === 1 && a.s > 0) this.first.set(a.s, i); });
      if (this.loc) this.loc.special = new Set([this.isti, this.basm].filter(x => x >= 0)); this.cache = new Map(); this.slow = 0; this.saidW = new Map(); this.saidAt = {}; this.held = []; this.wait = []; this.same = 0; this.left = null; this.doubt = 0; this.ayE = null; this.w0 = -1; this.saidT = -Infinity; this.saw = -1; this.basA = null;
      // The passage he is reciting (his words Dec 26: he slipped from al-A'raf into a look-alike of al-Mu'minun and the sheikh went on with him there).
      // ent: where this passage began and how much of it was read; home: where he left it, while he is away; open: the page he has before him;
      // patience: how many whole ayat elsewhere, after a slip, make a new passage. Before the microphone: none, he is called back. In a recording: three.
      this.open = this.prior; this.openTo = o.openTo ?? null; this.ent = null; this.read = 0; this.home = null; this.due = null; this.patience = o.patience ?? Infinity;
      this.far = 8; if (o.start != null) this.trackFrom(o.start, 0, 0);
    }
    push(x) { this.stream.push(x); }
    // The words he has truly said, for a hidden page (his rule Dec 24: a word is shown only after he has read it, never the ayah at once, never
    // the next one). It is apart from the place being followed and from the judging: a word counts when its own sounds were heard and are over.
    // Words passed over do not count, a word after a leap waits for a few more, and what is in doubt stays hidden.
    // tail: the ayah is over (or he stopped), so its last word needs no sound after it. Returns [[ayah index, word], …], each word once.
    said(al, ref, pred, I, t0, t1, endOut, absOf, tail) {
      const cc = this.cc, n = al.k, W = [], key = this.key(this.ai), old = this.ayE == null ? -Infinity : this.ayE - 0.06 * SR;
      let had = this.saidW.get(key); if (!had) this.saidW.set(key, had = new Set());
      // an ayah just begun: the first words he says may be another ayah's that he goes to («ٱلَّذِى خَلَقَ» on «إِنَّ ٱلَّذِينَ»). While few sounds were heard and some of them do not fit, nothing of it is shown
      if (cc === 0 && this.seq && !had.size && !tail) { let u = 0; for (let p = pred.length - 1; p >= 0 && absOf(t0(p)) >= old + 0.1 * SR; p--) u++; u = Math.max(n, u); if (al.matches < 10 && al.matches < 0.9 * u || al.matches < 16 && al.matches < 0.8 * u || al.matches < 5 && al.matches < u) return []; }
      for (let i = 0; i < n;) { const w = I.word[cc + i]; let j = i; while (j < n && I.word[cc + j] === w) j++;
        let a = cc + i, b = cc + j; while (a > 0 && I.word[a - 1] === w) a--; while (b < I.word.length && I.word[b] === w) b++;
        let hit = 0, put = 0, l = -1, li = -1, f = -1; for (let x = i; x < j; x++) { const p = al.pairs[x]; if (p < 0 || absOf(t0(p)) < old) continue; if (f < 0) f = p; put++; if (pred[p] === ref[x]) hit++; l = p; li = cc + x; }   // sounds left over from the ayah before are not this one's
        W.push({ w, n: b - a, hit, put, l, f, end: li >= b - (b - a > 3 ? 2 : 1), after: 0, run: hit, of: j - i }); i = j; }
      for (let i = W.length - 2; i >= 0; i--) { W[i].after = W[i + 1].hit + W[i + 1].after; if (W[i + 1].hit) { W[i].run += W[i + 1].run; W[i].of += W[i + 1].of; } }
      const out = [], T0 = this.saidT;
      for (const x of W) { if (!x.hit) continue; if (had.has(x.w)) { if (x.hit >= Math.ceil(x.n * 0.6)) this.saw = this.ai; continue; }
        const over = x.after >= 2, near = x.w === 0 || x.w === this.w0 || had.has(x.w - 1);
        if (!over && !(x.end && (tail || t1(x.l) <= endOut - 12)) && !(tail && x.hit >= x.n / 2)) continue;   // still being said
        if (x.hit < (x.n <= 2 ? (over && near ? 1 : x.n) : Math.ceil(x.n * 0.6)) && !(over && near && x.put >= x.n * 0.75 && x.hit >= x.n * 0.34)) continue;   // a word said with a slip was said all the same
        if (!near && !(x.run >= 7 && x.run >= 0.7 * x.of)) continue;           // words were passed over before it
        had.add(x.w); (this.saidAt[key] = this.saidAt[key] || {})[x.w] = absOf(t0(x.f)); this.saw = this.ai; this.saidT = Math.max(this.saidT, absOf(t1(x.l))); out.push([this.ai, x.w, x.hit]); }
      if (this.same && out.length) {                                           // «الذي خلق» opens this ayah and the one before: he may have gone back to read that one again
        if (!this.wait.length) this.sureW = T0; this.wait.push(...out.splice(0)); if (this.wait.some(x => x[1] >= this.same || x[1] === I.word[I.word.length - 1])) { out.push(...this.wait); this.wait = []; this.same = 0; } }
      if (!this.doubt) return out;                                             // the place itself is not sure yet: kept until enough was heard there
      this.held.push(...out); if (this.held.reduce((s, x) => s + x[2], 0) < this.doubt) return []; const h = this.held; this.held = []; this.doubt = 0; return h;
    }
    // he was found inside an ayah: were the words before that place said too? Its own sound just before is heard once more, against the ayah's head
    async saidBefore(ai, g, at) {
      const S = this.stream, I = this.info(ai), a0 = Math.max(S.base, this.ayE == null ? 0 : this.ayE, at - 11 * SR); if (at - a0 < 0.4 * SR) return [];
      const inp = S.window(a0, at + 0.7 * SR), r = await this.run(inp.data, inp.T, inp), dec = ctcGreedy(r.lp, r.T, r.V, this.vocab), PG = chunk(dec.text), cs = []; { let k = 0; for (const x of PG) { cs.push(k); k += x.length; } cs.push(k); }
      const pred = PG.map(x => x[0]), ref = I.G.slice(0, Math.min(I.G.length, g + 4)).map(x => x[0]), al = alignPrefix(ref, pred, true), cc = this.cc, w0 = this.w0; this.cc = 0; this.w0 = -1;
      const out = this.said(al, ref, pred, I, i => dec.times[cs[i]], i => dec.times[cs[i + 1] - 1], Math.floor((inp.end / HOP - inp.t0 + inp.lead) / 2), u => (inp.t0 - inp.lead + 2 * u) * HOP, false); this.cc = cc; this.w0 = w0; return out;
    }
    // he was found just after the separate letters that open a surah («الٓمٓصٓ»), or inside them: if they were read, he is followed from them
    async opening(ai, g, at) {
      const a = this.ayat[ai], S = this.stream; if (!OPENS.has(a.s) || a.a > (a.s === 42 ? 3 : 2) || (g === 0 && a.a === 1)) return null; let j = ai; while (j > 0 && this.ayat[j].a > 1 && this.info(j - 1).word[this.info(j - 1).G.length - 1] === 0) j--;
      const I = this.info(ai), J = this.info(j); if (j === ai && (a.a !== 1 || g > J.word.filter(w => w < 2).length)) return null; if (j < ai && I.word[g] > 1) return null;
      const a0 = Math.max(S.base, this.ayE == null ? 0 : this.ayE, at - 15 * SR); if (at - a0 < 0.3 * SR) return null;
      const inp = S.window(a0, Math.min(S.end, at + 0.9 * SR)), r = await this.run(inp.data, inp.T, inp), dec = ctcGreedy(r.lp, r.T, r.V, this.vocab), PG = chunk(dec.text), cs = []; { let k = 0; for (const x of PG) { cs.push(k); k += x.length; } }
      let ref = []; for (let i = j; i < ai; i++) ref = ref.concat(this.info(i).G); const n = j < ai ? ref.length : J.word.filter(w => w === 0).length; ref = ref.concat(I.G.slice(0, g + 5)).map(x => x[0]);
      const pred = PG.map(x => x[0]), al = alignPrefix(ref, pred, true); let m = 0, p0 = -1; for (let i = 0; i < Math.min(n, al.k); i++) { const p = al.pairs[i]; if (p >= 0 && pred[p] === ref[i]) { m++; if (p0 < 0) p0 = p; } }
      if (al.k < n || m < Math.max(n > 2 ? 2 : 1, n * 0.5)) return null;
      return { ai: j, from: Math.max(S.base, (inp.t0 - inp.lead + 2 * dec.times[cs[p0]]) * HOP - 0.2 * SR) };
    }
    // A slip that needs nothing more to be judged (another vowel, another letter, a word left out) is told as soon as it is heard, while he is
    // still at the next letters, not at the ayah's end (his words Dec 25: «صوت الخطأ بيتأخر جدا»). Lengths (madd, ghunnah) wait for the whole ayah:
    // they are measured by his own pace. What is told here is only a candidate: Engine.sure() hears it twice more before anything sounds or turns red.
    early(al, ref, pred, I, r, cs, dec, gT0, gT1, endOut, absOf, inp, k) {
      const Q = this.quick, n = al.k, cc = this.cc, out = [], hit = i => al.pairs[i] >= 0 && pred[al.pairs[i]] === ref[i], key = this.key(this.ai);
      const after = []; { let c = 0; for (let i = n - 1; i >= 0; i--) { after[i] = c; if (hit(i) && gT1(al.pairs[i]) <= endOut - Q.rest) c++; } } if (1) window.__DL("   EARLY",(endOut*.02).toFixed(1),"k",k,"n",n,"after",after[0],ref.slice(0,n).join(""),"<",pred.slice(al.predStart).join(""),al.pairs.slice(0,n).join()); if (!n || after[0] < Q.after) return out;
      let used = 0, m = 0; for (let i = 0; i < n; i++) if (al.pairs[i] >= 0) { used++; if (hit(i)) m++; } const holes = (() => { let c = 0, i = 0; while (i < n) { let j = i; while (j < n && al.pairs[j] < 0) j++; if (j - i >= 3 && i > 1 && j < n - 1 && hit(i - 1) && hit(j)) c += j - i; i = j + 1; } return c; })(); if (used < 4 || m < 0.7 * (n - holes) || holes > 30) return out;   // the place itself is not sure (words left out are a hole in a sure place)
      let lp = -1; for (let i = n - 1; i >= 0; i--) if (al.pairs[i] >= 0) { lp = al.pairs[i]; break; }
      const part = subAyah(I.ay, cc, k, I.G), pc = cs[al.predStart], pe = cs[lp + 1], text = [...dec.text].slice(pc, pe).join(''), fa = Math.max(0, gT0(al.predStart) - 5), fb = Math.min(r.T, gT1(lp) + 12);
      let E = explain(part, text, dec.probs.slice(pc, pe)); if (!E.length && !(I.ay.alts && I.ay.alts.some(x => x.why === 'farsh'))) return out; E = verify(part, E, r.lp.subarray(fa * r.V, fb * r.V), fb - fa, r.V, this.vocab, null);
      let told = this.told.get(key); if (!told) this.told.set(key, told = new Set());
      const H = cs.slice(al.predStart, lp + 1).map((c, i) => [...dec.text].slice(c, cs[al.predStart + i + 1]).join('')), from = q => { for (let i = q; i < n; i++) if (al.pairs[i] >= 0) return al.pairs[i] - al.predStart; return 0; },
        past = q => { for (let i = q - 1; i >= 0; i--) if (al.pairs[i] >= 0) return al.pairs[i] - al.predStart + 1; return 0; };   // with the sounds put in before that word: «قَالَ ٱلَّذِينَ» begun again is not «لِلَّذِينَ» with an alif before it (36:47, seven sheikhs of twenty)
      // a word left out, or another word said in its place, is told at once too (his words of Dec 28: «أكثرها مش شغال عند الخطأ»): before, only the end of the ayah told it, and in a long ayah
      // that is half a minute late. Asked for more than a slip of one sound: sounds rightly heard on both sides, and two more after it
      const big = new Map(), near = (a, b) => { let c = 0; for (let i = Math.max(0, a); i < Math.min(n, b); i++) if (hit(i)) c++; return c >= 2; }, wg = i => I.word[cc + i], L0 = E.tm && E.tm.gone ? E.tm.gone.L : [];
      const halfHeard = g => { let a = g, b = g; while (a > 0 && wg(a - 1) === wg(g)) a--; while (b < n && wg(b) === wg(g)) b++; return g - a >= (b - a) / 2; };   // the hole begins inside a word whose greater part was heard
      for (const q of L0) { const e = E.find(x => x.gone && x.sev === 'red' && x.g >= q.g0 && x.g < q.g1); if (!e || q.g1 - q.g0 < 3 || q.g1 - q.g0 > 30 || q.g1 >= n || !near(q.g1, q.g1 + 3) || q.a === q.b && halfHeard(q.g0)) continue;
        // the first words of an ayah he came to from the one before it: nothing stands before them, so more must be rightly heard after
        if (q.g0 >= 2 ? near(q.g0 - 3, q.g0) && after[q.g1 - 1] >= Q.after + 2 : q.g0 === 0 && cc === 0 && this.seq && !this.ayG0 && !this.at0 && !this.moved && after[q.g1 - 1] >= Q.after + 5) big.set(e, [q.g0, q.g1]); }
      { const W = new Map(); for (const e of E) if (e.sev === 'red' && e.g != null && !e.gone && !e.byTime) { const w = wg(Math.min(e.g, n - 1)); if (!W.has(w)) W.set(w, []); W.get(w).push(e); }
        for (const [w, L] of W) { let g0 = L[0].g, g1 = g0; while (g0 > 0 && wg(g0 - 1) === w) g0--; while (g1 < n && wg(g1) === w) g1++; let own = 0; for (let i = g0; i < g1; i++) if (hit(i)) own++; if (L.length >= 2 && L.some(x => x.op === 'replace') && own <= 0.5 * (g1 - g0) && g1 - g0 >= 3 && g1 < n && (g0 >= 2 ? near(g0 - 3, g0) : cc > 0 && after[g1 - 1] >= Q.after + 3) && near(g1, g1 + 3) && after[g1 - 1] >= Q.after + 2) { const e = L.find(x => x.op === 'replace'); e.other = 1; big.set(e, [g0, g1]); } } }
      // the letter was heard once already just before, and then a word of before: he stopped there and went back («سَوَآءٌ | فَأَنتُمْ فِيهِ سَوَآءٌ», 30:28, seven sheikhs of twenty)
      const twice = e => { const p = al.pairs[e.g], q = e.g > 0 ? al.pairs[e.g - 1] : -1; if (e.op === 'insert' || p < 0 || q < 0) return false; for (let x = q + 1; x < p; x++) if (pred[x] === ref[e.g]) return true; return false; };
      // he stopped after the word and began it again: he is mending it himself, and the end of the ayah judges what he settled on
      const redo = g => { let h = g; while (h > 0 && wg(h - 1) === wg(g)) h--; let p0 = h > 0 ? al.pairs[h - 1] : al.predStart; if (p0 < 0) p0 = al.predStart; const r = Math.min(4, n - h); if (r < 3) return false;
        for (let p = Math.max(al.predStart + 1, p0); p <= Math.min(pred.length - r, p0 + 20); p++) if (gT0(p) - gT1(p - 1) >= 18) { let j = 0; while (j < r && pred[p + j] === ref[h + j]) j++; if (j === r) return true; } return false; };
      // he stopped on the word, or just after it: nothing more has to be heard, the slip is told in his silence, and not after he has gone on (his words Jan 2 2027: «أول ما أغلط يرد عليّ مباشرة»). Judged as a word he rests on
      const ST = new Set(); if (lp === pred.length - 1 && k < I.G.length && I.word[k - 1] !== I.word[k] && endOut - gT1(lp) >= 22) { const cut = I.uE[k - 1] - 1; let L = E.filter(e => e.sev === 'red' && e.g != null && !e.gone && after[e.g] < Q.after && wg(Math.min(e.g, n - 1)) >= wg(n - 1) - 1 && this.plain(e) && (e.g < n - 1 || fullVowel(e)));
        if (L.length) { const V = verify(part, explain(part, text, dec.probs.slice(pc, pe)), r.lp.subarray(fa * r.V, fb * r.V), fb - fa, r.V, this.vocab, cut); L = V.filter(e => e.sev === 'red' && L.some(x => x.kind === e.kind && x.uth[0] === e.uth[0] && (x.got || '') === (e.got || ''))); for (const e of L) { const id = 's' + (cc + e.g), p = al.pairs[e.g], z = this.toldT.get(key + '/' + (cc + e.g)); if (!told.has(id) || p >= 0 && z != null && absOf(gT0(p)) > z + 1.2 * SR) { ST.add(e); E.push(e); } } } }
      // told once, a word is told again only when he has said it wrong again: another time, more than a second after the first
      const tT = this.toldT, when = e => { const p = al.pairs[e.g]; return p >= 0 ? absOf(gT0(p)) : null; }, over = (id, e) => { if (!told.has(id)) return false; const t = when(e), z = tT.get(key + '/' + (cc + e.g)); return !(t != null && z != null && t > z + 1.2 * SR); };
      // The word said as another rawi has it («شُرَكَآءَ» for «شِرْكًا», «أُمَّ» for «أُمِّ»: his slips in Shu'ba, Jan 2 2027, answered by nobody). The ayah's end holds the sound against both readings (altScores), and while he reads
      // it is held against them too: as soon as two sounds after the place are heard, or one when nothing is near the bar, or none when he has gone on to other sounds without a stop (the word said again) or rests on a word that differs inside it, or whose other last vowel he says in full («ٱبْنَ أُمَّ»: lastV)
      const went = lp < pred.length - 1 && gT0(lp + 1) - gT1(lp) < 14, rests = lp === pred.length - 1 && endOut - gT1(lp) >= 22, lastV = [...dec.text].slice(cs[lp], cs[lp + 1]).join('').slice(-1), OT = new Map(); if (I.ay.alts && I.ay.alts.length && E.tm) for (const x of altScores(I.ay, cc, E.tm, r.lp.subarray(fa * r.V, fb * r.V), fb - fa, r.V, this.vocab)) { if (ALT_NOW[x.why]&&x.m>-3) window.__DL('   ALT',(endOut*.02).toFixed(1),I.ay.s+':'+I.ay.a,'w'+x.w,x.why,'m',x.m,'gap',x.gap,'fin',x.fin,'after',n-(x.b2-cc)); if (!(x.m >= ALT_NOW[x.why]) || x.gap > ALT_GAP || x.why === 'farsh' && atSeam(I.ay, E.tm, x.a - cc, x.b2 - cc, x.alt)) continue; const i = x.a - cc, b = x.b2 - cc, sure = x.m >= 2 * ALT_MIN, fin = b >= n && k < I.G.length && I.word[k - 1] !== I.word[k] && (rests && V3.test(x.alt) && lastV === x.alt.slice(-1) || sure && (went || rests && !x.edge)); if (i < 1 || b >= n && !fin) continue;
        if (!fin) { const u = b + (sure ? 0 : 1); if (u >= n || E.tm.onset(u) < 0 || fa + E.tm.onset(u) > endOut - 6) continue; }
        const e = { uth: x.uth.slice(), kind: 'riwaya', exp: '', got: '', rules: [], sev: 'red', conf: 1, weight: x.m, hafsLeak: 1, alt: x.why, altOf: x.alt, at: x.at, g: Math.min(n - 1, i) }; if (fin) e.fin = went ? absOf(gT0(lp + 1)) - 0.03 * SR : Infinity; OT.set(e, [i, b]); }
      if (OT.size) { const on = (e, [a, b]) => e.g != null && e.g >= a - 1 && e.g <= b; E = E.filter(e => ![...OT.values()].some(z => on(e, z))); for (const e of OT.keys()) E.push(e); }   // one slip, told once as the reading it is
      if (1) window.__DL("   EEE",(endOut*.02).toFixed(1),E.filter(e=>e.g!=null).map(e=>[e.sev,e.kind,e.g,(e.exp||"")+">"+(e.got||""),e.weight,"af"+after[e.g],"pl"+this.plain(e),"hit"+[hit(e.g-2),hit(e.g-1),hit(e.g+1),hit(e.g+2)].map(x=>+x).join(""),"rd"+redo(e.g),"tw"+twice(e)].join(" ")).join(" ; ")); for (const e of E) { const bg = big.get(e) || OT.has(e) && OT.get(e), st = ST.has(e); if (e.sev !== 'red' || e.g == null || !bg && (!st && after[e.g] < Q.after || !(st && e.g >= n - 2) && !(hit(e.g + 1) || hit(e.g + 2)) || !(e.g < 1 || hit(e.g - 1) || e.g > 1 && hit(e.g - 2) || e.g === 1 && cc > 0 && after[1] >= 3 && hit(2) && hit(3)) || !this.plain(e))) continue; const g = cc + e.g; if (over(g, e) || redo(e.g) || twice(e) || g < (this.ayG0 || 0) + (this.ayG0 ? 2 : 0) || (this.at0 && g < this.at0 + 2) || (this.moved && e.g < 3) || (cc > 0 && e.g === 0 && !bg)) continue;
        let a = g; const w = Math.max(0, I.word[g] - 2); while (a > cc && I.word[a - 1] >= w) a--; const p0 = al.pairs[a - cc] >= 0 ? al.pairs[a - cc] : al.predStart, at = Math.max(this.stream.base, absOf(gT0(p0)) - 0.12 * SR);
        // he may have gone back: what follows a pause can be words of before, laid on words that look like them («وهم يحسبون» on «أنهم يحسنون», 18:104)
        { let b1 = g, b2 = g; while (b1 > 0 && I.word[b1 - 1] >= I.word[g] - 1) b1--; while (b2 > 0 && I.word[b2 - 1] >= I.word[g]) b2--; b1 = Math.max(b1, cc); b2 = Math.max(b2, cc); const x = this.elsewhere(H.slice(from(b1 - cc)), b1, cc + n), y = this.elsewhere(H.slice(past(b2 - cc)), b2, cc + n); const off = e.gone && bg ? bg[1] - bg[0] : 0; window.__DL("   ELSE",(endOut*.02).toFixed(1),e.kind,e.op,e.exp+">"+e.got,"x",x+"","y",y+"","H",H.slice(past(b2 - cc)).join(""),"al",al.pairs.slice(0,n).join(),pred.join("")); if (x[1] < x[0] - off || y[1] < y[0] - off - 1 || e.op === 'replace' && y[1] < y[0] && (y[1] === 0 || e.kind === 'letter')) continue; }   // what follows is, sound for sound, the head of another word he has read («فَلَا تُشْمِتْ» begun again after «ٱلْأَعْدَآءَ», beside «وَلَا تَجْعَلْنِى», 7:150): the next letters tell which
        told.add(st ? 's' + g : g); { const t = when(e); if (t != null) tT.set(key + '/' + g, t); } if (e.gone && bg) { const q = L0.find(q => q.g0 === bg[0]); goneWords(I.ay, e, q.a, q.b); if (halfHeard(q.g0)) e.half = 1; } const n0 = Math.round(Math.min(inp.end, e.fin || Infinity) - at), audio = new Float32Array(n0); for (let i = 0; i < n0; i++) audio[i] = this.stream.sample(Math.round(at) + i);
        out.push({ ai: this.ai, g, g0: a, g1: k, e, audio, at: Math.round(at), w: I.word[g], cut: st ? I.uE[k - 1] - 1 : undefined }); }
      return out;
    }
    // a word said wrong that he went back to by himself and has just said rightly (Engine.mended): told all the same, as a slip of his first time
    mends(dec, I, r, cs, gT0, gT1, absOf, k) {
      const n = I.G.length, key = this.key(this.ai), cw = I.word[this.cc]; let w0 = Math.max(0, cw - 3); for (let w = Math.max(0, cw - 7); w < cw; w++) if (this.toldT.has(key + '/w' + w) || I.word.some((x, i) => x === w && this.toldT.has(key + '/' + i))) { w0 = Math.min(w0, Math.max(0, w - 2)); break; } let h = I.word.indexOf(w0), e1 = Math.min(n, k + 2); if (h < 0) return []; while (e1 < n && I.word[e1] === I.word[e1 - 1]) e1++; if (e1 - h < 4) return [];
      const sub = subAyah(I.ay, h, e1, I.G), T = this.saidAt[key] || {}, out = []; let told = this.told.get(key); if (!told) this.told.set(key, told = new Set());
      const A = new Set(), when = new Map(), tT = this.toldT; for (let i = h; i < e1; i++) { const z = tT.get(key + '/' + i), w = I.word[i]; if (z != null) { A.add(w - w0); when.set(w, Math.max(z, when.get(w) || 0)); } } for (let w = w0; w <= I.word[e1 - 1]; w++) { const z = tT.get(key + '/w' + w); if (z != null) { A.add(w - w0); when.set(w, Math.max(z, when.get(w) || 0)); } }
      const L = mended(sub, dec, this.cc - h, true, A); if (!L.length) return out;
      for (const x of L) { const w = w0 + x.w, g = h + x.k0, kf = h + x.kf, kt = h + x.kt; const t0 = absOf(gT0(x.j0)), anew = when.has(w) && t0 > when.get(w) + 1.2 * SR; if (x.re && (!anew || x.last && r.T - gT1(x.j1) < 14)) continue; if (told.has('m' + w) && !anew || g < (this.ayG0 || 0) + (this.ayG0 ? 2 : 0) || this.at0 && g < this.at0 + 2) continue; let was = false; for (let i = g; i < h + x.k1; i++) if (told.has(i) || told.has('s' + i)) was = true; if (was && !anew) { if (!told.has('f' + w)) { told.add('f' + w); (this.fixed || (this.fixed = [])).push({ ai: this.ai, w }); } continue; }   // told already, and now he has said it right: the sheikh need not say it
        const m = mendSlip(sub, x, dec, r.lp, r.T, r.V, this.vocab, w), e = m && m.e, cut = m && m.cut; if (!e) continue;
        told.add('m' + w); told.delete('f' + w); tT.set(key + '/w' + w, t0); let g0 = kf, at = absOf(gT0(x.from)) - 0.12 * SR; if (x.from === x.j0) for (const b of [w - 2, w - 1]) if (b >= 0 && T[b] != null && T[b] < at && at - T[b] < 5 * SR && T[b] >= this.stream.base) { at = T[b] - 0.12 * SR; g0 = I.word.indexOf(b); break; }   // the words before it are heard with it
        at = Math.max(this.stream.base, at); const to = Math.min(this.stream.end, absOf(gT1(x.to)) + 0.4 * SR, x.to + 1 < cs.length - 1 ? absOf(gT0(x.to + 1)) - 0.03 * SR : Infinity), audio = new Float32Array(Math.max(0, Math.round(to - at))); if (audio.length < 0.3 * SR) continue; for (let i = 0; i < audio.length; i++) audio[i] = this.stream.sample(Math.round(at) + i);
        out.push({ ai: this.ai, g: kf + e.g, g0, g1: kt, e, audio, at: Math.round(at), w, cut: cut == null ? undefined : cut, mend: x.re ? undefined : 1, re: x.re || undefined }); }
      return out; }
    // words he passed over, or said others in their place: words of this ayah never shown, between words that were («وَلِلَّذِينَ كَفَرُوا۟» 67:6, his picture of Dec 28: the place stayed white and silent).
    // Seen when two words after them are shown (three, at the ayah's beginning) and eight sounds are read; Engine.sure() then hears the place twice more, and only if they are missing both times is he told.
    // early() alone was too narrow for this: with real sound the place has often moved on before the hole can be judged there (lab, Dec 31: 3 of 17 told at once)
    passed(I) {
      const S = this.stream, key = this.key(this.ai), h = this.saidW.get(key), T = this.saidAt[key] || {}; if (!h || h.size < 3 || this.moved) return null;
      const L = [...h].sort((a, b) => a - b), N = I.word.length, st = w => I.word.indexOf(w); let told = this.told.get(key); if (!told) this.told.set(key, told = new Set());
      for (let i = 0; i < L.length; i++) { const b = L[i], a = i ? L[i - 1] : -1, head = a < 0; if (b - a < 2 || b - a > 9) continue; if (head && (!this.seq || this.ayG0 || this.at0 || this.ayS == null)) continue; if (!head && T[a] == null) continue;
        const g = st(a + 1), g1 = st(b), g0 = head ? 0 : st(a); if (g < 0 || g1 - g < 2 || L.length - i < (head ? 3 : 2) || this.c - g1 < 8) continue; let was = false; for (let x = g; x < g1; x++) if (told.has(x)) was = true; if (was) continue;
        const a0 = Math.max(S.base, head ? this.ayS - 0.1 * SR : T[a] - 0.2 * SR), n = Math.round(S.end - a0); for (let x = g; x < g1; x++) told.add(x); if (n > 15 * SR || n < SR) continue;
        const audio = new Float32Array(n); for (let q = 0; q < n; q++) audio[q] = S.sample(Math.round(a0) + q);
        let m = 0; for (let q = 0; q < g; q++) m += I.G[q].length; const x = I.G[g], e = { op: 'delete', kind: 'delete', g: g - g0, uth: [I.ay.m[m], I.ay.m[m + x.length - 1] + 1], exp: x, got: '', rules: [], conf: 1, sev: 'red', gone: 1, run: 1 };
        return { ai: this.ai, g, g0, g1: Math.min(N, this.c), e: goneWords(I.ay, e, a + 1, b - 1), audio, w: a + 1 }; }
      return null;
    }
    // what was heard against its own place (from group a to b), and against the best other place in this ayah and the one before: how many sounds differ
    elsewhere(H, a, b) {
      const G = this.info(this.ai).G, n = H.length, far = [];
      const dist = (R, skip) => { let p = new Int32Array(R.length + 1), best = n; for (let i = 1; i <= n; i++) { const c = new Int32Array(R.length + 1); c[0] = i; for (let j = 1; j <= R.length; j++) c[j] = Math.min(p[j - 1] + (R[j - 1] === H[i - 1] ? 0 : 1), p[j] + 1, c[j - 1] + 1); p = c; } for (let j = 0; j <= R.length; j++) if (!skip(j)) best = Math.min(best, p[j]); return best; };
      let own = n; { const R = G.slice(a, b); let p = R.map((x, j) => j + 1); p.unshift(0); for (let i = 1; i <= n; i++) { const c = [i]; for (let j = 1; j <= R.length; j++) c[j] = Math.min(p[j - 1] + (R[j - 1] === H[i - 1] ? 0 : 1), p[j] + 1, c[j - 1] + 1); p = c; } own = p[R.length]; }
      far.push(dist(G, j => Math.abs(j - b) <= 4)); if (this.ai > 0 && this.ayat[this.ai - 1].s === this.ayat[this.ai].s) far.push(dist(this.info(this.ai - 1).G, () => false));
      return [own, Math.min(...far)];
    }
    // the kinds that can be told at once. Of the letters, only those a tongue does put one for the other: the rest were nearly all the model's own slips in a cut piece of sound (lab, Dec 25: 9 false of 9)
    plain(e) { return plainSlip(e); }
    letters(ai) { const a = this.ayat[ai]; return !!a && OPENS.has(a.s) && (a.a === 1 || a.s === 42 && a.a === 2) && this.info(ai).word.filter(w => w === 0).length >= 5; }
    // the place was left before it was sure: what was kept there was not said there
    unsaid() { this.hq = null; const L = [...this.held, ...this.wait]; if (L.length) this.left = L; for (const [ai, w] of L) { const h = this.saidW.get(this.key(ai)); if (h) h.delete(w); } if (this.held.length) this.saidT = Math.min(this.saidT, this.sure); if (this.wait.length) this.saidT = Math.min(this.saidT, this.sureW); this.held = []; this.wait = []; this.same = this.doubt = 0; }
    lost() { this.unsaid(); this.far = 8; const S = this.stream; this.mode = 'search'; this.gone = { ai: this.ai, ayS: this.ayS, ayG0: this.ayG0 || 0, c: this.c, cE: this.cE, cW: this.cW, saw: this.saw === this.ai, seq: this.seq }; this.f0 = Math.max(S.base, S.end - 6 * SR); }
    // set by the program itself (the test, the talqin, a picked recording): the place is certain, and it is the passage
    trackFrom(ai, g, from) { this.follow(ai, g, from); this.home = null; this.gone = null; this.ent = { ai, g, sure: true }; this.read = 0; }
    // he opened another page by hand: what he reads there is a new passage, not a slip
    opened(a0, a1) { this.open = a0; this.openTo = a1; const H = this.home, f = H && H.out; if (f && f.ai >= a0 - 1 && f.ai <= a1 + 1) H.go = true; this.hand = [a0, a1]; }
    // he bowed (fath.js, in prayer): the passage is over where he stands, and what comes next is looked for afresh. The basmala of the next rak'a is not the end of 59:22
    // he is to be followed at another place now (called back by the sheikh, or he bowed): what he has read of this ayah is judged, at the next step
    cut() { const S = this.stream, I = this.info(this.ai), b = this.ayS ?? S.base; if (this.mode !== 'track' || !(this.ayat[this.ai].s > 0) || !(this.c > 0) || this.c >= I.G.length || this.saw !== this.ai || b < S.base) return;
      const a0 = Math.max(S.base, b - 0.3 * SR), a1 = Math.min(S.end, (this.cE ?? S.end) + 0.3 * SR), audio = new Float32Array(Math.max(0, Math.round(a1 - a0))); for (let i = 0; i < audio.length; i++) audio[i] = S.sample(Math.round(a0) + i);
      (this.due || (this.due = [])).push({ t: 'part', ai: this.ai, audio, at: a0, g0: this.ayG0 || 0, read: { g1: this.c, mid: I.word[this.c - 1] === I.word[this.c] } }); }
    bow() { this.bowed = true; this.ent = this.home = null; }
    follow(ai, g, from) { this.unsaid(); this.far = 8; this.mode = "track"; this.ai = ai; this.c = this.cc = g; this.f0 = from; this.ayS = from; this.ayG0 = g; this.bad = 0; this.ayE = null; this.w0 = this.info(ai).word[g] || 0; this.cE = null; this.hop = null; this.seq = false; this.at0 = g; if (ai !== this.isti && ai !== this.basm) this.prior = ai; }
    // He left ayah w before its end and was found at f, whose sound begins at the sample at: what he did read of it is judged (before this it had no judgement at all). When he went on to
    // the ayat after it, all of it is judged, and the words he left out at its end are among his slips; else only as far as he had read
    quit(w, f, at, out) {
      const S = this.stream, a = this.ayat[w.ai]; this.hopL = null; if (w.done || !a || !(a.s > 0) || w.ai === this.isti || w.ai === this.basm) return; const I = this.info(w.ai), J = this.info(f.ai), n = I.G.length, ahead = this.ayat[f.ai].s === a.s && f.ai > w.ai && f.ai - w.ai <= 6, head = (J.word[f.g] || 0) <= 1, kk = this.key(w.ai);
      { let h = w.c - 1; while (h > 0 && I.word[h - 1] === I.word[w.c - 1]) h--; if (w.c > 0 && w.cW != null && (this.errs[kk] || []).some(e => e.uth && e.kind !== 'madd' && e.kind !== 'ghunnah' && e.uth[1] > I.uS[h] && e.uth[0] <= I.uE[w.c - 1]) || w.c > 0 && w.cW != null && w.cE != null && at < w.cE - 0.6 * SR && at >= w.cW - 0.6 * SR) { w.c = h; w.cE = Math.min(w.cW, at) - 0.02 * SR; } }   // the last word laid on this ayah was not said as it is there: it may be the first of the other place
      const read = w.c - w.ayG0, his = !(ahead && head && w.ayS != null && at - w.ayS < 0.04 * SR * read); let judged = false;   // no time for them before the next ayah began: they were its own first words («وَقَعَ ٱلْقَوْلُ عَلَيْهِم»)
      if (his && w.saw && w.cE != null && w.ayS != null && w.ayS >= S.base && at >= w.cE - 0.6 * SR && (ahead && head || w.seq || read >= 30) && (read >= 14 || read >= 0.5 * n && read >= 4)) { judged = true;
        const a0 = Math.max(S.base, w.ayS - 0.3 * SR), a1 = ahead && head ? Math.min(S.end, Math.max(w.cE, Math.min(at - 0.05 * SR, w.cE + 5 * SR))) : Math.min(S.end, w.cE + 0.3 * SR, Math.max(w.cE, at)), audio = new Float32Array(Math.max(0, a1 - a0)); for (let i = 0; i < audio.length; i++) audio[i] = S.sample(a0 + i);
        if (ahead && head) { out.events.push({ t: 'ayah', ai: w.ai, errs: this.errs[kk] || [], audio, at: a0, g0: w.ayG0, left: 1 }); this.told.delete(kk); this.fin[kk] = 1; } else out.events.push({ t: 'part', ai: w.ai, audio, at: a0, g0: w.ayG0, read: { g1: w.c, left: !w.stop } }); }
      if (ahead && head && (judged || w.seq || !his)) { const L = []; for (let i = judged || his && read >= 6 ? w.ai + 1 : w.ai; i < f.ai; i++) if (!this.fin[this.key(i)] && !this.was.has(i) && !(w.ai > 0 && this.ayat[i].p === this.ayat[w.ai - 1].p)) L.push(i);   /* one worded as the ayah just read may be the one he read */ if (L.length && L.length <= 5) this.hopL = L; } }
    // the reader went back a few words (or to the end of the ayah before) and reads them again: where did he start again?
    back(al, pred, I) {
      const cand = [], lim = Math.min(I.G.length, this.c + pred.length + 60);
      const add = (ai, J, lo, hi) => { for (let g = lo; g < hi; g++) if (g === 0 || J.word[g] !== J.word[g - 1]) cand.push([ai, g]); };
      const P = this.c < 25 && this.ai > 0 && this.ai !== this.isti && this.ai !== this.basm && this.ayat[this.ai - 1].s === this.ayat[this.ai].s ? this.info(this.ai - 1) : null;
      if (P) { if (P.G.length > 50) add(this.ai - 1, P, 0, 1); add(this.ai - 1, P, Math.max(0, P.G.length - 50), P.G.length); } add(this.ai, I, Math.max(0, this.c - 70), lim);   // further on is tried too: words left out are not words read again
      const cur = I.G.slice(0, lim).map(g => g[0]), prev = P ? P.G.map(g => g[0]) : null; let best = null;
      for (const [ai, g] of cand) { const ref = ai === this.ai ? cur.slice(g) : prev.slice(g).concat(cur), a = alignPrefix(ref, pred, true), used = pred.length - a.predStart;
        if (a.k < 5 || used < 7 || a.matches < 0.7 * Math.max(used, a.k) || a.pairs[0] < 0 || pred[a.pairs[0]] !== ref[0]) continue;
        if (!best || a.score >= best.score) best = { ai, g, score: a.score, p0: a.pairs[0] }; }
      // he went back further than the ayah before, to the head of one of the eight before it (78:20 again after 78:22); and an ayah still ahead that begins with the same words («إِنَّ فِى ذَٰلِكَ لَـَٔايَـٰتٍ», 15:75 and 15:77) makes him wait for more of them
      if (P) { const s0 = this.ayat[this.ai].s, m = pred.length + 6, head = j => { let R = []; for (let q = j; this.ayat[q] && this.ayat[q].s === s0 && R.length < m; q++) R = R.concat(this.info(q).G.slice(0, m - R.length).map(g => g[0])); const a = alignPrefix(R, pred, true); return a.k < 5 || a.pairs[0] < 0 || pred[a.pairs[0]] !== R[0] || a.matches < 7 || a.matches < 0.85 * Math.max(pred.length - a.predStart, a.k) ? null : a; };
        for (let j = this.ai - 2; j >= this.ai - 8 && this.ayat[j] && this.ayat[j].s === s0; j--) { const a = head(j); if (a && a.matches >= 10 && (!best || a.score >= best.score + 2)) best = { ai: j, g: 0, score: a.score, p0: a.pairs[0] }; }
        if (best && best.ai < this.ai && best.g === 0) for (let j = this.ai + 1; j <= this.ai + 3 && this.ayat[j] && this.ayat[j].s === s0; j++) { const a = head(j); if (a && a.score >= best.score - 1) return null; } }
      // the basmala he begins with (another rak'a, another surah) is not the end of the ayah before («هُوَ ٱلرَّحۡمَٰنُ ٱلرَّحِيمُ», 59:22)
      if (best && this.basm >= 0) { const b = alignPrefix(this.info(this.basm).G.slice(0, pred.length + 6).map(g => g[0]), pred, true); if (b.k >= 7 && b.score >= best.score + 2) return null; }
      return best && best.score >= al.score + 4 && (best.ai !== this.ai || best.g < this.c - 1) ? best : null;
    }
    // how many sounds open this ayah and another of its surah near it («ءِنَّمَا ٱلۡمُؤۡمِنُونَ», 28:62 and 28:74): after a leap nothing is shown until more than these was heard
    twinOpen(ai) { const a = this.ayat[ai], A = this.info(ai).G; let n = 0; if (!(a.s > 0)) return 0; for (let j = Math.max(0, ai - 290); j <= ai + 290; j++) { const b = this.ayat[j]; if (!b || b.s !== a.s || j === ai || b.p === a.p || b.p.slice(0, 5) !== a.p.slice(0, 5)) continue; const B = chunk(b.p.slice(0, 160)); let q = 0; while (q < A.length && q < B.length && A[q][0] === B[q][0]) q++; n = Math.max(n, q); } return n >= 6 ? Math.min(n + 5, A.length) : 0; }
    // how many sounds from here on are an ayah's before it too («يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟»): so far it may be that one he went back to
    opensAs(ai, g) { const s = this.ayat[ai].s, R = this.info(ai).G; let n = 0; for (let j = ai - 1; j >= ai - 15 && this.ayat[j] && this.ayat[j].s === s; j--) { const J = this.info(j).G; let q = 0; while (g + q < R.length && q < J.length && R[g + q][0] === J[q][0]) q++; n = Math.max(n, q); } return n >= 6 ? n : 0; }
    // he passed over an ayah or a few and reads one after them: its head is heard, and far better than this ayah. Short ayat above all: before, the next one was laid on the one he passed over, and judged so
    fore(al, pred) {
      if (this.ai < 0 || this.ai === this.isti || this.ai === this.basm) return null; let best = null, prev = 0; const s0 = this.ayat[this.ai].s, n = pred.length + 6, ok = j => this.ayat[j] && this.ayat[j].s === s0;
      const fit = j => { let R = []; for (let q = j; ok(q) && R.length < n; q++) R = R.concat(this.info(q).G.slice(0, n - R.length).map(g => g[0])); const a = alignPrefix(R, pred, true), used = pred.length - a.predStart; return a.k < 1 || a.pairs[0] < 0 || pred[a.pairs[0]] !== R[0] || a.matches < 7 || a.matches < 0.88 * Math.max(used, a.k) ? null : a; };
      // the end of his own ayah, and the next after it, may be what was heard: nothing was passed over then
      const mine = (() => { let R = this.info(this.ai).G.slice(this.cc, this.cc + n).map(g => g[0]); for (let q = this.ai + 1; ok(q) && R.length < n; q++) R = R.concat(this.info(q).G.slice(0, n - R.length).map(g => g[0])); return alignPrefix(R, pred, true).score; })();
      for (let j = this.ai + 1; j <= this.ai + 3 && ok(j); j++) { const a = fit(j); if (a && a.matches >= al.matches + 3 && a.score > mine && (!best || a.matches > best.m)) best = { ai: j, m: a.matches, p0: a.pairs[0] }; }
      if (best) for (let j = this.ai - 1; j >= this.ai - 12 && ok(j); j--) { const a = fit(j); if (a) prev = Math.max(prev, a.matches); }   // «قَالَتْ يَـٰٓأَيُّهَا ٱلْمَلَؤُا۟» again, or «قَالَ يَـٰٓأَيُّهَا ٱلْمَلَؤُا۟» after it? more words will tell
      return best && best.m >= prev + 3 ? best : null; }
    // he stopped inside an ayah and went back to one before it (up to eight): what he reads after the stop is laid on his own ayah, from any word of it, and on the next, and on the heads of those before.
    // Without this the words he had not reached yet were told as left out, or as said wrong, the moment he began again (43:37, 72:16)
    turned(al, pred, I, gT0, gT1) {
      if (this.ai < 1 || this.ai === this.isti || this.ai === this.basm || !(this.ayat[this.ai].s > 0)) return null; const s0 = this.ayat[this.ai].s, n = pred.length; let p = -1;
      for (let i = Math.max(1, al.predStart + 1); i <= n - 7; i++) if (gT0(i) - gT1(i - 1) >= 18) p = i;
      if (p < 0) return null; let q = -1; for (let i = 0; i < al.k; i++) if (al.pairs[i] >= 0 && al.pairs[i] < p) q = i; if (this.cc + q + 1 >= I.G.length) return null;
      const tail = pred.slice(p), m = tail.length + 6, on = (ai, g) => { let R = this.info(ai).G.slice(g, g + m).map(x => x[0]); for (let j = ai + 1; R.length < m && this.ayat[j] && this.ayat[j].s === s0; j++) R = R.concat(this.info(j).G.slice(0, m - R.length).map(x => x[0])); return alignPrefix(R, tail, true); };
      let best = null; for (let j = this.ai - 1; j >= this.ai - 8 && this.ayat[j] && this.ayat[j].s === s0; j--) { const a = on(j, 0), u = tail.length - a.predStart; if (a.k < 1 || a.pairs[0] < 0 || a.matches < 7 || a.matches < 0.85 * Math.max(u, a.k)) continue; if (!best || a.score > best.score) best = { ai: j, score: a.score, p0: p + a.pairs[0], q }; }
      if (!best) return null; const J = this.info(this.ai); let mine = -99; for (let g = 0; g < J.G.length; g++) if (!g || J.word[g] !== J.word[g - 1]) mine = Math.max(mine, on(this.ai, g).score);
      for (let j = this.ai + 1; j <= this.ai + 3 && this.ayat[j] && this.ayat[j].s === s0; j++) mine = Math.max(mine, on(j, 0).score);
      return best && best.score >= mine + 3 ? best : null; }
    // the place is being left: up to where did his words follow it? (home.g: the first sound he did not say; home.t: when the last one he said was over)
    leave(al, ref, pred, total, T0, T1) {
      this.home = null; const E = this.ent; if (!E || !this.loc || this.ai === this.isti || this.ai === this.basm || !(this.ayat[this.ai] && this.ayat[this.ai].s > 0)) return;
      const a3 = alignPrefix(ref, pred, true, 0, false, true); let v = 0, m = 0, d = 0, lp = -1, q = a3.predStart - 1;
      for (let i = 0; i < a3.k; i++) { const p = a3.pairs[i]; if (p < 0) { v -= 2; continue; } v -= 2 * (p - q - 1); q = p; v += ref[i] === pred[p] ? 1 : -2; if (v > m) { m = v; d = i + 1; lp = p; } }
      const ok = m >= (this.cc ? 3 : 4); let ai = this.ai, g = ok ? this.cc + d : this.c, t = ok ? T1(lp) + 2 * HOP : this.c === 0 ? this.ayE : this.cT;
      if (g < total) { const I = this.info(ai), w = I.word; while (g > 0 && w[g - 1] === w[g]) g--;   // the word he broke off in is the word he did not say
        // «أولئك الذين» for «إلا الذين»: what came after a word he did not say, and is only a few sounds, was the other place's already
        if (ok && this.ai === ai) for (let i = this.cc; i < g;) { let j = i, h = 0; while (j < g && w[j] === w[i]) { const p = j - this.cc < a3.k ? a3.pairs[j - this.cc] : -1; if (p >= 0 && pred[p] === ref[j - this.cc]) h++; j++; } if (h < 0.5 * (j - i) && g - i <= 14) { g = i; if (i > this.cc && a3.pairs[i - 1 - this.cc] >= 0) t = T1(a3.pairs[i - 1 - this.cc]) + 2 * HOP; else if (i === 0) t = this.ayE; break; } i = j; } }
      if (g >= total) { ai++; g = 0; } const a = this.ayat[ai]; if (!a || !(a.s > 0) || (a.a === 1 && g === 0)) return;   // a surah was over: he may go where he likes
      const read = this.read + Math.max(0, g - this.c); if (!E.sure && read < 14) return;
      this.home = { ai, g, t, pos: this.loc.first[ai] + g, ent: this.loc.first[E.ai] + E.g, sure: E.sure, n: 0, asked: false };
    }
    // He left his passage (home), and this was heard since. Is he back, has he slipped into a place that looks like it, or did he choose another place?
    // true: wait, he is away or it is not known yet; a place: he is to be followed there; null: as before.
    away(f, q, T0, T1, out) {
      const H = this.home, L = this.loc, P = f && L.first[f.ai] + f.g, special = f && (f.ai === this.isti || f.ai === this.basm), S = this.stream, first = L.first, hA = H.ai;
      const page = f && !H.out && this.hand && f.ai >= this.hand[0] - 1 && f.ai <= this.hand[1] + 1 && !(H.ai >= this.hand[0] && H.ai <= this.hand[1]);
      if (special || page || (f && f.start)) { this.home = this.hand = null; return null; }   // the isti'adha, the basmala, a page he opened: he chose it
      if (H.out && H.go) { const m = this.move(H); if (m) return m; return null; }
      if (q.length < 6) return H.out ? true : null;
      const [z0, z1] = L.ends(H.pos), lo = Math.max(z0, first[Math.max(0, hA - 3)]), hi = Math.min(z1, Math.max(H.pos + 90, first[Math.min(this.ayat.length - 1, hA + 4)])), all = L.raw(q);
      const mine = L.fit(q, lo, hi, hi - lo), inHome = p => p >= lo && p < hi, far = all.filter(r => !inHome(r.pos)).sort((x, y) => y.score - x.score);
      if (!H.out) {
        const best = far[0]; if (!best || best.used < 10 || best.norm < 0.55 || (mine && best.score - mine.score < 4)) return f && !inHome(P) ? true : null;   // not surely elsewhere
        // words passed over, or some talk, and then the rest of his own ayah (or the next): what was heard since he left off is laid on that first, and it needs no other place
        if (H.t != null) { let j = 0; while (j < q.length && T0(j) < H.t - 0.01 * SR) j++; const q2 = q.slice(j), m2 = q2.length >= 8 ? L.fit(q2, H.pos, hi, hi - H.pos) : null;
          if (m2 && m2.used >= 8 && m2.norm >= 0.6 && (L.ai[m2.pos] === hA || L.gi[m2.pos] <= 3) && m2.score >= Math.max(-99, ...L.raw(q2).filter(r => !inHome(r.pos)).map(r => r.score)) - 1) return f && inHome(P) ? null : { ai: L.ai[m2.pos], g: L.gi[m2.pos], predStart: j + m2.predStart, norm: m2.norm, ambiguous: false, sure: true, home: true }; }
        // of the places that fit alike, the one whose words before are his own words
        const tied = far.filter(r => best.score - r.score < 3), at = r => { if (H.t == null) return r.pos; for (let i = r.pos - r.s0; i < r.k; i++) if (r.pairs[i] >= 0 && T0(r.pairs[i]) >= H.t - 0.01 * SR) return r.s0 + i; return r.pos; };
        const same = r => r.pos >= z0 && r.pos < z1, over = r => { if (H.t == null) return false; let n = 0, z = 0, o = 0; for (let i = r.pos - r.s0; i < r.k; i++) { const p = r.pairs[i]; o++; if (p < 0) continue; if (T0(p) >= H.t - 0.01 * SR) break; z = o; if (q[p] === L.sym[r.s0 + i]) n++; } return n >= 6 && n >= 0.75 * z; },   // the words heard there began while he was still in his own place: one breath, one tongue
           gap = r => { if (H.t == null) return 9; let j = r.predStart; while (j < q.length - 1 && T0(j) < H.t - 0.01 * SR) j++; let g = (T0(j) - H.t) / SR;
            for (let i = Math.min(q.length - 1, j + 3); i > 0 && T0(i) > H.t - 1.5 * SR; i--) g = Math.max(g, (T0(i) - T1(i - 1)) / SR); return g; };   // the silence before he went there; the first letters after it may have fitted his own passage too
        // a place of his own surah that he has recited in this session, or just before where he began: he reads it again, and that is never a slip
        const own = r => same(r) && this.mine(L.ai[at(r)], H); if (tied.some(own)) { if (!tied.every(own) && best.used < 20) return true; return f && same({ pos: P }) && this.mine(f.ai, H) ? null : true; }
        const slip = r => { const p = at(r), dA = L.ai[p] - hA; if (same(r)) { if (dA >= 0 && dA <= 3) return false; if (dA < 0 && (gap(r) >= 0.9 && L.gi[r.pos] <= 3 || !over(r) && dA >= -3)) return false; }   // words passed over, or an ayah read again
          if (gap(r) >= 0.9 && !over(r)) { const [a, b] = L.ends(p); if (p - a <= 8 || b - p <= 12) return false; }   // a surah begun after a pause
          if (!H.sure && H.pos - H.ent <= 90 && H.pos > H.ent && this.whole(H, p)) return false;                    // all he read is there too, and no page says otherwise: he was there from the beginning
          return L.kin(H.pos, p) || (gap(r) < 0.9 && r.used >= 16 && r.norm >= 0.7); };
        const S1 = tied.filter(slip); if (!S1.length) { return null; } const um = new Map(), U = r => { if (!um.has(r)) um.set(r, L.unlike(H.pos, at(r), H.ent)); return um.get(r); }; S1.sort((x, y) => (over(y) - over(x)) || (L.kin(H.pos, at(y)) - L.kin(H.pos, at(x))) || (same(y) - same(x)) || U(x) - U(y) || y.score - x.score); const r = S1[0], p = at(r);
        if (H.cand == null || Math.abs(p - H.cand) > 60) { H.cand = p; return true; }
        const last = q.length - 1; H.out = { ai: L.ai[p], pos: p, end: r.s0 + r.k, from: Math.max(S.base, H.t != null && over(r) ? H.t : T0(r.predStart) - 0.15 * SR), sure: tied.every(x => x === r || U(x) - U(r) >= 4), kin: L.kin(H.pos, p) || over(r), same: same(r), whole: 0, need: L.gi[p] <= 3 ? 1 : 2 }; H.t1 = T1(last); H.n = 0;
        this.f0 = Math.max(S.base, T0(Math.max(0, q.length - 5)) - 0.05 * SR); this.far = 8;
        // the word told is the first that differs: words that stand in both places, he said rightly
        const W = this.info(hA).word, X = this.info(H.out.ai).word; let g = H.g, y = L.gi[p]; while (y > 0 && X[y - 1] === X[y]) y--;
        for (let k = 1, z = g; k <= 3 && z < W.length; k++) { const w = W[z]; while (z < W.length && W[z] === w) z++; const n = z - g; if (z >= W.length || y < n || (y > n && X[y - n - 1] === X[y - n])) continue; let i = 0; while (i < n && L.sym[first[hA] + g + i] === L.sym[first[H.out.ai] + y - n + i]) i++; if (i === n) { g = z; break; } }   // the other place was first heard a word or two after they part
        for (;;) { let n = 0; while (g + n < W.length && W[g + n] === W[g] && y + n < X.length && X[y + n] === X[y] && L.sym[first[hA] + g + n] === L.sym[first[H.out.ai] + y + n]) n++; if (g + n >= W.length || y + n >= X.length || W[g + n] === W[g] || X[y + n] === X[y]) break; g += n; y += n; }
        out.events.push({ t: 'stray', ai: hA, g: H.g, w: W[g], to: H.out.ai, tw: X[y] || 0, sure: H.out.sure, kin: H.out.kin });
        if (H.g > 0 && this.ai === hA && this.saw === this.ai && (this.ayS ?? S.base) >= S.base && H.t != null) {   // what he read of his ayah before he left it is judged now
          const a0 = Math.max(S.base, this.ayS - 0.3 * SR), audio = new Float32Array(Math.max(0, Math.round(H.t + 0.12 * SR - a0))); for (let i = 0; i < audio.length; i++) audio[i] = S.sample(Math.round(a0) + i); const I = this.info(hA);
          if (H.g > (this.ayG0 || 0)) out.events.push({ t: 'part', ai: hA, audio, at: a0, g0: this.ayG0 || 0, read: { g1: H.g, mid: I.word[H.g - 1] === I.word[H.g], away: true } }); if (this.gone) this.gone.done = 1; }
        return true;
      }
      // he is away. Only what was heard since the last look counts: does it go on there, or is it his own passage again?
      const O = H.out;
      const on = L.fit(q, Math.max(0, O.end - 24), Math.min(L.sym.length, O.end + Math.ceil(q.length * 1.6) + 40), 60), els = on && (!far[0] || on.score >= far[0].score - 2) ? on : far[0];
      const m = mine ? mine.score : -99, e = els ? els.score : -99;
      if (mine && mine.norm >= 0.6 && mine.used >= (H.asked ? 6 : 8) && (m - e >= 3 || (H.asked && m >= e))) {
        const w = this.gone = this.gone || {}; w.ai = -1; H.back = true; return { ai: L.ai[mine.pos], g: L.gi[mine.pos], predStart: mine.predStart, norm: mine.norm, ambiguous: false, sure: true, home: true }; }
      if (els && els.norm >= 0.55 && els.used >= 8 && e - m >= 3) {
        const a0 = O.ai; if (els !== on) { O.pos = els.pos; O.same = els.pos >= z0 && els.pos < z1; O.from = Math.max(S.base, T0(els.predStart) - 0.15 * SR); O.whole = 0; O.need = L.gi[els.pos] <= 3 ? 1 : 2; } O.end = els.s0 + els.k; O.ai = L.ai[Math.min(L.sym.length - 1, O.end - 1)]; H.n += els.used; H.fresh = (H.fresh || 0) + els.used; if (O.ai !== a0) { O.sure = O.sure || !far.some(r => els.score - r.score < 3 && Math.abs(r.pos - els.pos) > 12); O.say = true; if (O.ai === a0 + 1 && els === on) O.whole++; }
        else if (O.say && els === on) { O.say = false; out.events.push({ t: 'strayAt', ai: hA, to: L.ai[O.pos], tw: this.info(L.ai[O.pos]).word[L.gi[O.pos]] || 0, sure: O.sure }); }   // only when he goes on there: the first words of his way back can sound like a third place
        // inside his own surah he is told and called back once; if he goes on there all the same (two ayat, or some words after the call), he is followed and judged from its beginning
        if (O.whole >= (O.kin ? this.patience : Math.min(O.need, this.patience)) || this.settled(H)) return this.move(H);
        this.f0 = Math.max(S.base, T0(Math.max(0, q.length - 5)) - 0.05 * SR); if (S.end - S.base > (O.same ? 180 : 60) * SR && this.patience === Infinity) S.drop(S.end - 12 * SR); return true; }
      if (q.length > 40) this.f0 = T0(q.length - 20);
      return true;
    }
    // has he recited this ayah in this session, or does it stand between where his passage began (or a few ayat before it) and where he is?
    mine(ai, H) { const h = this.saidW.get(this.key(ai)); return this.was.has(ai) || !!h && h.size >= 3 || ai <= H.ai && ai >= this.loc.ai[H.ent] - 8; }
    settled(H, end) { const O = H.out; return !!O && O.same && (end ? H.n >= 20 : H.asked ? (H.fresh || 0) >= 24 : O.kin ? O.whole >= 2 && H.n >= 40 : H.n >= 24); }
    // he stops while he is in another place of his own surah, and has read enough there: it is followed, and judged like the rest
    finish() { const H = this.home; if (this.mode !== 'search' || !H || !H.out || H.go || !this.settled(H, true)) return false; H.go = true; return true; }
    // the place he is at becomes his passage, and what he read there is judged from its beginning
    move(H) { const L = this.loc, O = H.out, S = this.stream; this.home = null; let p = O.pos; if (O.from < S.base) return null; return { ai: L.ai[p], g: L.gi[p], predStart: 0, from: O.from, norm: 1, ambiguous: false, sure: true }; }
    // is all that he read of his passage, from where it began, also before the other place?
    whole(H, p) { const S = this.loc.sym, a = H.ent, n = H.pos - a, c = Math.max(0, p - n - 12), d = Math.min(S.length, p + 4); let r = new Int32Array(d - c + 1); for (let i = 1; i <= n; i++) { const q = new Int32Array(d - c + 1); q[0] = i; for (let j = 1; j <= d - c; j++) q[j] = Math.min(r[j - 1] + (S[a + i - 1] === S[c + j - 1] ? 0 : 1), r[j] + 1, q[j - 1] + 1); r = q; } let m = n; for (const v of r) m = Math.min(m, v); return m <= n * 0.12; }
    // how many words two ayat open with alike (one letter of difference is a difference)
    alike(a, b) { const A = this.info(a), B = this.info(b); let i = 0; while (i < A.G.length && i < B.G.length && A.G[i][0] === B.G[i][0]) i++; return i >= B.G.length ? B.word[B.G.length - 1] + 1 : B.word[i] + (i > 1 && B.word[i - 2] === B.word[i] ? 1 : 0); }
    unwait() { this.wait = []; this.same = 0; }
    info(ai) {
      let v = this.cache.get(ai); if (v) return v;
      const ay = this.ayat[ai], G = chunk(ay.p), st = [0]; G.forEach(g => st.push(st[st.length - 1] + g.length));
      const word = G.map((g, i) => { const ch = ay.m[st[i]]; let w = 0; for (let x = 0; x < ch; x++) if (ay.u[x] === ' ') w++; return w; });
      const uS = G.map((g, i) => ay.m[st[i]]), uE = G.map((g, i) => ay.m[st[i + 1] - 1] + 1);
      v = { ay, G, st, word, uS, uE }; this.cache.set(ai, v); if (this.cache.size > 40) this.cache.delete(this.cache.keys().next().value);
      return v;
    }
    key(ai) { const a = this.ayat[ai]; return a.s + ':' + a.a; }
    // one inference step; final = the reciter stopped, judge everything that was heard
    async step(final) {
      const S = this.stream, out = { mode: this.mode, events: [] };
      if (this.due) { out.events.push(...this.due); this.due = null; }
      if (this.bowed) { this.bowed = false; if (this.mode === 'track' && this.ai !== this.isti && this.ai !== this.basm) { this.cut(); if (this.due) out.events.push(...this.due); this.due = null;
        this.unsaid(); this.mode = out.mode = 'search'; this.f0 = S.end; this.cand = this.gone = this.hop = this.ent = this.home = null; this.expectStart = false; return out; } }
      const from = this.mode === 'search' ? Math.max(this.f0, S.end - this.far * SR) : this.f0;
      if (S.end - from < 0.6 * SR) return out;
      const letters = this.mode !== 'search' && this.c === 0 && this.letters(this.ai);   // «الٓمٓصٓ» alone may last twelve seconds and more: one word, heard whole
      const inp = S.window(from, this.mode === 'search' ? S.end : from + (letters && (S.end - from) > 14 * SR ? 19 : (S.end - from) > 14 * SR ? 14 : (S.end - from) > 8 * SR ? 10 : 6) * SR), t0 = performance.now();
      const r = await this.run(inp.data, inp.T, inp);
      out.ms = performance.now() - t0; out.lag = (S.end - inp.end) / SR; out.audioEnd = inp.end / SR; out.winSec = (inp.end - from) / SR;
      this.slow = out.lag > 1.5 ? this.slow + 1 : 0; out.slow = this.slow >= 3;
      const dec = ctcGreedy(r.lp, r.T, r.V, this.vocab), PG = [], cs = [], endOut = Math.floor((inp.end / HOP - inp.t0 + inp.lead) / 2);
      { let k = 0; for (const g of chunk(dec.text)) { let s = 0; for (let i = 1; i < g.length; i++) if (g[i] === g[i - 1] && !/[اۥۦـں۾]/.test(g[i]) && dec.times[k + i] - dec.times[k + i - 1] >= 18) { PG.push(g.slice(s, i)); cs.push(k + s); s = i; } PG.push(g.slice(s)); cs.push(k + s); k += g.length; } cs.push(k); }
      const gT0 = i => dec.times[cs[i]], gT1 = i => dec.times[cs[i + 1] - 1];
      const absOf = u => (inp.t0 - inp.lead + 2 * u) * HOP;           // model output frame -> absolute sample
      out.heard = dec.text;
      if (this.mode === 'search') {
        if (!this.loc) return out;
        const q = this.loc.symbols(PG); let f = this.loc.find(q, this.prior, { startsOnly: this.expectStart });
        if (this.expectStart === 2 && f && f.start && this.loc.rival(q, f.ai)) f = null;   // no basmala was heard: he may as well be in the middle of a surah, and nothing is shown until the sounds tell
        if (this.home && !this.expectStart) { const z = this.away(f, q, i => absOf(gT0(i)), i => absOf(gT1(i)), out); if (z === true) return out; if (z) f = z; }
        // letters held six counts each («الٓمٓصٓ») fill eight seconds by themselves: with few sounds heard, more of the time before is listened to,
        // else the opening of the surah had left the window before its place was known, and stayed hidden (his report Dec 24)
        this.far = this.far > 8 ? (PG.length > 44 ? 8 : 15) : S.end - from >= 7 * SR && PG.length < 28 ? 15 : 8;
        if (!f) { this.cand = null; if (PG.length > 40) this.f0 = absOf(gT0(PG.length - 20)); return out; }
        // the last word of the ayah he had finished is no part of the new place: heard as the end of another ayah («خُبۡرٗا» as «صَبۡرٗا» of 18:82), he is at the head of the one after it
        if (this.ayE != null && !f.home && f.g > 0) { let j = f.predStart; while (j < PG.length && absOf(gT0(j)) < this.ayE - 0.05 * SR) j++; const n = j - f.predStart, p = this.loc.first[f.ai] + f.g + n; for (let d = 0; n > 0 && d < 3; d++) for (const x of [p - d, p + d]) if (this.loc.gi[x] === 0 && this.loc.ai[x] === f.ai + 1) { f = { ...f, ai: f.ai + 1, g: 0, predStart: Math.min(j, PG.length - 1) }; d = 3; break; } }
        const gpos = this.loc.first[f.ai] + f.g;
        if (!f.start && !f.sure && (this.cand == null || gpos - this.cand < -3 || gpos - this.cand > 60)) { this.cand = gpos; out.events.push({ t: 'maybe', ai: f.ai }); return out; }
        this.cand = null; this.home = null;
        if (f.ai === 0 && this.basm >= 0 && this.prior != null && this.prior > 6) f.ai = this.basm;      // basmala of another surah
        if (f.ai === this.basm && this.prior != null && this.prior <= 6) f.ai = 0;                       // al-Fatiha's first ayah
        this.basmFor = null; this.expectStart = false; const p0 = this.prior;
        this.follow(f.ai, f.g, f.from != null ? f.from : Math.max(this.stream.base, absOf(gT0(f.predStart)) - 0.15 * SR));
        if (!f.home) { this.ent = f.ai === this.isti || f.ai === this.basm ? null : { ai: f.ai, g: f.g, sure: p0 != null && this.open != null && (Math.abs(f.ai - this.open) <= 15 || f.ai >= this.open && f.ai <= (this.openTo ?? -1)) }; this.read = 0; }
        const from0 = f.from != null ? f.from : absOf(gT0(f.predStart));
        // the same ayah, further on: its sound is still kept from its beginning, so the second judgement covers all of it
        const pre = f.ai === this.isti || f.ai === this.basm, w = this.gone || !pre && this.kept || null; this.gone = null; this.kept = pre && w && w.c > w.ayG0 && w.ayS != null && S.end - w.ayS < 90 * SR ? w : null; if (w) this.ayE = this.saidT; let hd = null;   // a sound that was a word before is not a word here too
        if (w && w.ai === f.ai && w.ayS >= S.base) { this.ayS = w.ayS; this.ayG0 = w.ayG0; }   // words passed over on the way are left out, and are judged so
        else if (w && !this.kept) this.quit(w, f, from0, out); const hop = w && !this.kept && w.ai !== f.ai && this.hopL ? { to: f.ai, g: f.g, L: this.hopL } : null; this.hop = hop;
        this.sure = this.saidT; this.doubt = f.start || f.ai === p0 ? 0 : f.rival ? 16 : this.gone || p0 == null || Math.abs(f.ai - p0) > 15 ? 14 : 0; if (f.ai !== p0 && f.g === 0 && !pre && !f.start) this.doubt = Math.max(this.doubt, this.twinOpen(f.ai));   // how much must be heard here before its words are shown
        // the basmala he read before «ٱلْحَمْدُ لِلَّهِ» was the first ayah of al-Fatiha, not one between two surahs (the khatma: after al-Nas he goes back to the Opening): it is counted and shown as such
        { const B = this.basA; this.basA = null; if (B && f.ai === 1 && this.info(1).word[f.g] <= 1 && this.basm >= 0) { const I = this.info(0), n = I.word[I.G.length - 1] + 1, k0 = this.key(0), h = new Set(); this.saidW.set(k0, h); this.fin[k0] = 1; this.errs[k0] = B.errs;
            out.said = []; for (let x = 0; x < n; x++) { h.add(x); out.said.push([0, x, 1]); } out.events.push({ t: 'ayah', ai: 0, errs: B.errs, audio: B.audio, g0: 0 }); } }
        out.events.push({ t: 'located', ai: f.ai, g: f.g, ambiguous: f.ambiguous, home: f.home }); out.mode = 'track';
        if (f.ai !== this.isti && f.ai !== this.basm) hd = await this.opening(f.ai, f.g, from0);
        if (hd) { const d = this.doubt, y = this.ayE, su = this.sure; this.follow(hd.ai, 0, hd.from); this.doubt = d; this.ayE = y; this.sure = su; this.left = null; this.hop = hop && hd.ai > hop.L[hop.L.length - 1] ? { ...hop, to: hd.ai, g: 0 } : null; return out; }
        if (f.g > 0 && f.ai !== this.isti && f.ai !== this.basm) { const b = await this.saidBefore(f.ai, f.g, from0); if (b.length) out.said = (out.said || []).concat(b); }
        // the words heard were the other ayah's that opens alike («خلق الإنسان من صلصال», taken at first for «خلق الإنسان»)
        if (this.left && w && f.g > 0) { const I = this.info(f.ai), key = this.key(f.ai), h = this.saidW.get(key) || new Set(), n = this.left.every(x => x[0] === this.left[0][0]) ? this.alike(this.left[0][0], f.ai) : 0; this.saidW.set(key, h);
          if (n && I.word[f.g] <= n + 1) { const b = this.left.filter(x => x[1] < n && !h.has(x[1])).map(x => (h.add(x[1]), [f.ai, x[1], x[2]])); if (this.doubt) this.held.push(...b); else if (b.length) out.said = (out.said || []).concat(b); } } this.left = null;
        return out;
      }
      let I = this.info(this.ai); const total = I.G.length, c0 = this.c;
      const lim = Math.min(total, this.cc + PG.length * 2 + 8);
      const ref = I.G.slice(this.cc, lim).map(g => g[0]), pred = PG.map(g => g[0]);
      const al = alignPrefix(ref, pred, true, 0, lim === total);
      let k = this.cc + al.k; const
        skipB = this.ai === this.basm && this.basmFor != null && this.c === 0 && PG.length >= 8 && al.k <= 2, used = PG.length - al.predStart - (al.tail || 0);
      const quality = used ? al.matches / Math.max(used, al.k - (this.c - this.cc)) : 1;
      // a surah ended, and what follows is not the basmala: the next surah's own beginning, or (after al-Fatiha above all) the beginning of another, looked for from its first sound
      if (this.ai === this.basm && this.basmFor != null && this.basmFor >= 0 && !final && PG.length >= 6 && al.matches < 0.5 * Math.min(PG.length, total)) { let R = []; for (let q = this.basmFor; this.ayat[q] && this.ayat[q].s === this.ayat[this.basmFor].s && R.length < PG.length + 6; q++) R = R.concat(this.info(q).G.slice(0, PG.length + 6 - R.length).map(g => g[0]));
        const a = alignPrefix(R, pred, true), fits = a.matches >= 5 && a.matches >= 0.7 * Math.max(a.k, PG.length - a.predStart) && a.matches >= al.matches + 2;
        if (fits || PG.length >= 8) { out.events.push({ t: 'nobasmala' }); if (fits) { this.ai = this.basmFor; this.c = this.cc = 0; } else { this.mode = 'search'; this.expectStart = this.ayat[this.basmFor].s === 2 ? 2 : false; this.cand = null; out.mode = 'search'; } this.basmFor = null; if (this.ayS != null) this.f0 = Math.max(S.base, this.ayS); return out; } }
      if (skipB) { out.events.push({ t: 'nobasmala' }); if (this.basmFor >= 0) { this.ai = this.basmFor; this.c = this.cc = 0; } else { this.mode = 'search'; this.expectStart = false; this.cand = null; this.f0 += 0.4 * SR; out.mode = 'search'; } this.basmFor = null; return out; }
      const fit = al.matches / Math.max(1, used, al.k); let said = used < 7 || fit >= 0.5 ? this.said(al, ref, pred, I, gT0, gT1, endOut, absOf, final) : [];
      if (said.length) out.said = said; const again = !final && al.k > 3 && k <= this.c && fit >= 0.6;   // again: still reading words that were judged before
      if (!final && !again && PG.length >= 7 && (k <= this.c + 1 || (used >= 8 && fit < 0.6))) { const bk = this.back(al, pred, I);
        if (bk) { const f = Math.max(S.base, absOf(gT0(bk.p0)) - 0.12 * SR); this.bad = this.stall = 0; if (bk.ai === this.ai) { this.cc = bk.g; this.f0 = f; } else { this.follow(bk.ai, bk.g, f); if (bk.g === 0) { this.sure = this.saidT; this.doubt = this.twinOpen(bk.ai); } out.events.push({ t: 'located', ai: bk.ai, g: bk.g, again: 1 }); } out.again = 1; return out; } }
      if (!final && PG.length >= 8) { const tu = this.turned(al, pred, I, gT0, gT1);
        if (tu) { const at = absOf(gT0(tu.p0)); this.lost(); const w = this.gone; w.c = Math.min(w.c, this.cc + tu.q + 1); while (w.c > 0 && w.c < total && I.word[w.c - 1] === I.word[w.c]) w.c--; out.events.push({ t: 'lost', gone: w }); this.gone = null; this.home = null; this.follow(tu.ai, 0, Math.max(S.base, at - 0.12 * SR)); this.left = null;
          w.stop = 1; this.quit(w, { ai: tu.ai, g: 0 }, at, out);   /* he stopped there: all he read before the stop is this ayah's, so none of it waits for a second reading */ out.events.push({ t: 'located', ai: tu.ai, g: 0, again: 1 }); out.again = 1; return out; } }
      if (!final && !again && PG.length >= 7 && (k <= this.c + 1 || (used >= 7 && fit < 0.8))) { const fw = this.fore(al, pred);
        if (fw) { const at = absOf(gT0(fw.p0)); this.lost(); const w = this.gone; out.events.push({ t: 'lost', gone: w }); this.gone = null; this.home = null; this.follow(fw.ai, 0, Math.max(S.base, at - 0.12 * SR)); this.ayE = Math.max(this.saidT, w.cE ?? -Infinity); if (!(this.ayE > 0) || this.ayE > at) this.ayE = at - 0.02 * SR; this.sure = this.saidT; this.doubt = Math.max(14, this.twinOpen(fw.ai)); this.left = null;
          this.quit(w, { ai: fw.ai, g: 0 }, at, out); if (this.hopL) this.hop = { to: fw.ai, g: 0, L: this.hopL }; out.events.push({ t: 'located', ai: fw.ai, g: 0 }); out.again = 1; return out; } }
      if (!final && k <= this.c && (PG.length ? endOut - gT1(PG.length - 1) >= 125 : this.cc === this.c && inp.end - this.f0 > 2.5 * SR)) { this.bad = this.stall = 0; this.f0 = inp.end - 1.2 * SR; this.cc = this.c; this.moved = true; if (this.c === 0 && k === 0 && this.ayS != null) this.ayS = Math.max(this.ayS, this.f0);   /* he rests before the ayah: it begins when he does, and its sound is still kept when he rests for minutes */ return out; }
      if (again) { out.again = 1; this.bad = this.stall = 0; let w = -1; for (let i = al.k - 1; i > 0; i--) { const pi = al.pairs[i]; if (pi >= 0 && gT1(pi) <= endOut - this.margin && pred[pi] === ref[i] && I.word[this.cc + i] !== I.word[this.cc + i - 1]) { w = i; break; } }
        if (w > 0) { this.f0 = Math.max(S.base, absOf(gT0(al.pairs[w])) - 0.12 * SR); this.cc += w; } else if (inp.end - this.f0 > 5 * SR && inp.end < S.end - HOP) { this.f0 = inp.end - 1.5 * SR; this.cc = this.c; }   // a long rest: wait for the next word, not for the old one
        return out; }
      if (used >= 8 && quality < 0.35) { if (++this.bad >= 3) { this.leave(al, ref, pred, total, i => absOf(gT0(i)), i => absOf(gT1(i))); this.lost(); out.events.push({ t: 'lost' }); out.mode = 'search'; } return out; }
      this.bad = 0;
      if (PG.length >= 10 && k <= this.c + 1 && k < total && !final) { if (++this.stall >= (lim === total && total - this.c <= 14 ? 6 : 3)) { this.stall = 0; this.leave(al, ref, pred, total, i => absOf(gT0(i)), i => absOf(gT1(i))); this.lost(); out.events.push({ t: 'lost' }); out.mode = 'search'; return out; } }
      else this.stall = 0;
      // end frame of each matched reference group (deleted groups inherit the previous one)
      const endF = []; let last = -1;
      for (let i = 0; i < al.k; i++) { const p = al.pairs[i]; if (p >= 0) last = gT1(p); endF.push(last); }
      const headF = al.matches >= (this.moved ? 4 : 7) ? al.pairs.findIndex(x => x >= 0) : 0; for (let i = 0; i < headF; i++) endF[i] = gT0(al.pairs[headF]);
      let lastPred = -1; for (let i = al.k - 1; i >= 0; i--) if (al.pairs[i] >= 0) { lastPred = al.pairs[i]; break; }
      let trailing = PG.length - 1 - lastPred;                       // heard groups after the last matched one
      const silent = inp.end >= S.end - HOP && S.rms(0.7) < 0.012;
      const settled = lastPred >= 0 && gT1(lastPred) <= endOut - this.margin;
      const hush = lastPred >= 0 && trailing === 0 && endOut - gT1(lastPred) >= 40;   // a fan or a street hides the silence: 0.8 s with no letter heard is a stop too
      let ayahDone = k >= total && (final || ((silent || hush) && settled) || (trailing >= 3 && settled));
      const al2 = k < total && lim === total && total - k <= 14 ? alignPrefix(ref, pred, true, 0, false, true) : null;
      if (al2 && al2.k > 0) {   // a slip in the last word must not keep the ayah open: the reader stopped, or went on to the next ayah
        const lw = I.word[total - 1], k2 = this.cc + al2.k, rem = total - k2, got = w => { let n = 0, h = 0; for (let i = 0; i < total - this.cc && this.cc + i < total; i++) if (I.word[this.cc + i] === w) { n++; if (i < al2.k && al2.pairs[i] >= 0 && ref[i] === pred[al2.pairs[i]]) h++; } return n ? h / n : 0; };
        let e2 = -1; for (let i = al2.k - 1; i >= 0; i--) if (al2.pairs[i] >= 0) { e2 = al2.pairs[i]; break; }
        const over = PG.length - 1 - e2;
        const inLast = I.word[k2 - 1] === lw, before = lw === 0 ? got(0) >= 0.5 : I.word[this.cc] === lw || got(lw - 1) >= 0.7, some = inLast && got(lw) >= 0.5 && before, missed = !inLast && I.word[k2 - 1] === lw - 1 && I.word[k2] === lw && before && over >= Math.max(2, rem / 2);
        // no new letter for a while is a stop, but not while his voice goes on: he is holding the madd of the last word («ٱلضَّآلِّينَ»), whose other letters are still to come
        // (in the middle of that madd his voice fades and is still a voice: 0.39 of its strength in the six counts of «ٱلضَّآلِّينَ», Saber, Warsh)
        const mid = inLast && rem > 0 && e2 === PG.length - 1 && /[اۥۦ]/.test(I.G[k2 - 1][0]);
        const rest = endOut - gT1(PG.length - 1), held = rest < 300 && (() => { const h = 0.5 * SR; let m = 0; for (let e = inp.end; e > Math.max(from, inp.end - 6 * SR); e -= h) m = Math.max(m, S.level(e - h, e)); return S.level(inp.end - h, inp.end) > (mid ? 0.2 : 0.4) * m; })();
        const still = (silent && rest >= this.margin) || (rest >= 70 && !held); let to = -1;
        // he rests before the last word to remember it: a breath or a sound broken off is not that word. Until most of it was tried the ayah stays open, however long he
        // rests: no word is shown before he reads it, and a rest is no slip (g2, Dec 26: «حسير» of 67:4 shown and red while he was silent)
        const tried = (() => { let e = al2.predStart - 1, len = 0; for (let i = 0; i < total - this.cc; i++) { if (I.word[this.cc + i] === lw) len++; else if (i < al2.k && al2.pairs[i] >= 0) e = al2.pairs[i]; } return PG.length - 1 - e >= Math.ceil(0.6 * len) || got(lw) >= 0.6; })();
        // he stopped before the last word and went back: what is heard after the stop is words of this ayah said again, not its last word said wrong
        const again2 = !final && over >= 3 && got(lw) < 0.5 && I.G.slice(0, k2).map(g => g[0]).join('').includes(pred.slice(e2 + 1, e2 + 7).join(''));
        if (again2) to = -1; else if (((inLast && before) || missed) && (still || final) && tried && over <= rem + 2) to = Math.min(PG.length - 1, e2 + rem);
        else if (((inLast && before) || missed) && over >= 5 && this.ayat[this.ai + 1]) {   // the next ayah has begun, or after a surah's end the basmala, or the next surah without it
          for (const nx of this.ayat[this.ai + 1].s === I.ay.s ? [this.ai + 1] : [this.basm, this.ai + 1]) if (to < 0 && this.ayat[nx] && nx >= 0 && this.ai !== this.basm && this.ai !== this.isti) { const a = alignPrefix(this.info(nx).G.slice(0, over + 4).map(g => g[0]), pred.slice(e2 + 1), true); if (a.matches >= 5 && a.matches >= 0.7 * Math.max(a.k, over - a.predStart)) to = e2 + a.predStart; } }
        else if (some && over >= rem + 6) to = Math.min(PG.length - 1, e2 + rem);
        if (to >= al2.predStart && k2 >= this.c) { said = this.said(al2, ref, pred, I, gT0, gT1, endOut, absOf, true); if (said.length) out.said = (out.said || []).concat(said); ayahDone = true; al.predStart = al2.predStart; k = total; lastPred = to; trailing = PG.length - 1 - lastPred; }
      }
      // a doubled letter held at the end of an ayah («ٱلسَّامِرِىّْ», 20:85) is written as two, far apart when he reads slowly: the second is his too, not the next ayah's
      if (ayahDone && k >= total && lastPred >= 0 && trailing > 0 && /^(.)\1$/.test(I.G[total - 1]) && PG[lastPred] === I.G[total - 1][0] && PG[lastPred + 1][0] === PG[lastPred]) { lastPred++; trailing--; }
      if (ayahDone && !final && k >= total && al.matches >= 0.6 * al.k && !(this.saidW.get(this.key(this.ai)) || new Set()).size) { said = this.said(al, ref, pred, I, gT0, gT1, endOut, absOf, true); if (said.length) out.said = (out.said || []).concat(said); }   // an ayah of two or three words, whole before its place was sure
      // the last word left out and the next ayah begun: its first sounds are not the last word said wrong, they belong to that ayah (else its head was eaten, and red in its turn)
      if (ayahDone && lastPred >= 0 && this.ayat[this.ai + 1] && this.ayat[this.ai + 1].s === I.ay.s) { const A = al2 && al2.k > 0 && al.predStart === al2.predStart ? al2 : al, lw = I.word[total - 1]; let own = 0, len = 0, e = -1; for (let i = 0; i < total - this.cc; i++) { const p = i < A.k ? A.pairs[i] : -1, h = p >= 0 && pred[p] === ref[i]; if (I.word[this.cc + i] === lw) { len++; if (h) own++; } else if (h) e = p; }
        const n = lastPred - e; if (e >= 0 && n >= 2 && own < 0.5 * len) { const tail = pred.slice(e + 1), a = alignPrefix(this.info(this.ai + 1).G.slice(0, tail.length + 4).map(g => g[0]), tail, false); if (a.pairs[0] >= 0 && a.matches > own && a.matches >= Math.max(2, 0.6 * tail.length)) { lastPred = e; trailing = PG.length - 1 - e; } } }
      if (!final && this.quick && this.ai !== this.isti && this.ai !== this.basm) { const q = this.early(al, ref, pred, I, r, cs, dec, gT0, gT1, endOut, absOf, inp, k);
        // the ayah he began may be another one, while none of its words is shown yet: a slip heard in it waits until one is
        if (this.seq && !ayahDone && !(this.saidW.get(this.key(this.ai)) || new Set()).size) this.hq = (this.hq || []).concat(q); else { if (this.hq) q.unshift(...this.hq.filter(x => x.ai === this.ai)); this.hq = null; const hd = ayahDone ? null : this.passed(I); if (hd) q.push(hd); q.push(...this.mends(dec, I, r, cs, gT0, gT1, absOf, k)); if (this.fixed) { out.fixed = this.fixed; this.fixed = null; } if (q.length) out.quick = q; } }
      let ge = this.c;
      if (final || ayahDone) ge = k;
      else {
        let i = this.c - this.cc;
        while (i < al.k - 1 && endF[i] >= 0 && endF[i] <= endOut - this.margin) i++;
        ge = this.cc + i;
        while (ge > this.c && ge < total && I.word[ge - 1] === I.word[ge]) ge--;   // whole words only
      }
      const still1 = trailing === 0 ? silent || hush : trailing > 0 && trailing <= 2 && endOut - gT1(PG.length - 1) >= (silent ? this.margin : 70);   // a breath or a broken sound after the word, then silence: he rests all the same
      let rested = false; if (!final && !ayahDone && settled && still1 && k > ge && k < total && (I.word[k - 1] !== I.word[k] || I.word[k] !== I.word[k + 1] && k - this.cc >= 3 && I.word[k - 3] === I.word[k])) {   /* the noon of a tanween is not said where one rests */ ge = k; rested = true; }
      let shG = this.c; { let i = this.c - this.cc, ok = i;
        while (i < al.k && endF[i] >= 0 && endF[i] <= endOut - 12) { i++; if (al.pairs[i - 1] >= 0) ok = i; }
        shG = this.cc + ok; }
      if (ge > this.c) {
        const part = subAyah(I.ay, this.cc, k, I.G);
        const pc = cs[al.predStart], pe = lastPred >= 0 ? cs[lastPred + 1] : cs[PG.length], text = [...dec.text].slice(pc, pe).join(''), probs = dec.probs.slice(pc, pe);
        let errs = explain(part, text, probs);
        const fa = Math.max(0, gT0(al.predStart) - 5), fb = Math.min(r.T, (lastPred >= 0 ? gT1(lastPred) : r.T) + 12);
        errs = verify(part, errs, r.lp.subarray(fa * r.V, fb * r.V), fb - fa, r.V, this.vocab, final && k < total ? I.uE[k - 1] - 1 : null);
        if (final && k < total && I.word[k - 1] === I.word[k]) errs = errs.filter(e => !e.uth || e.uth[1] <= I.uS[k - 1]);   // cut inside a word (a call): its last sound was not finished
        if (rested) { const we = I.uE[ge - 1], ws = I.ay.u.lastIndexOf(' ', we - 1) + 1, ls = lastLetters(I.ay.u, ws, we, 2); errs = errs.filter(e => !e.uth || (e.kind === 'insert' ? e.uth[0] < ls : e.uth[1] <= ls)); }
        const a = I.uS[this.c], b = I.uE[ge - 1], ctxA = I.uS[this.cc], endU = I.uE[k - 1];
        errs = errs.filter(e => e.kind === 'insert' ? (e.uth[0] > Math.max(a, ctxA) && e.uth[0] < Math.min(b, I.uS[k - 1])) : (e.uth[0] >= a && e.uth[1] <= b));
        if (this.moved) { if (headF > 0) { const u0 = I.uS[Math.min(total - 1, this.cc + headF)]; errs = errs.filter(e => !e.uth || e.uth[0] >= u0); } this.moved = false; }
        this.read += ge - this.c; const kk = this.key(this.ai); if (this.fin[kk]) { delete this.fin[kk]; this.errs[kk] = []; } (this.errs[kk] = this.errs[kk] || []).push(...errs);
        out.events.push({ t: 'commit', ai: this.ai, from: this.c, to: ge, errs });
        { const e = endF[ge - 1 - this.cc]; if (e >= 0) this.cE = absOf(e + 1); }
        this.c = ge; { const i = ge - 1 - this.cc; if (i >= 0 && i < al.k && endF[i] >= 0) this.cT = absOf(endF[i] + 1); }
        // words judged now and not shown yet: after this nothing looks at them again before the ayah's end («ثُمَّ» of 67:4, «ءَأَمِنتُم» 67:16 with Warsh stayed hidden for half a minute while the words after them were shown)
        if (this.ai !== this.isti && this.ai !== this.basm) { const h = this.saidW.get(kk); let pv = al.predStart - 1; for (let i = 0; i < al.k && this.cc + i < ge;) { const w = I.word[this.cc + i]; let j = i, hit = 0, lp = -1; while (j < al.k && I.word[this.cc + j] === w) { const p = al.pairs[j]; if (p >= 0) { lp = p; if (pred[p] === ref[j]) hit++; } j++; }
            let nx = -1; for (let x = j; x < al.k && nx < 0; x++) if (al.pairs[x] >= 0) nx = al.pairs[x]; const n = j - i, heard = (nx < 0 ? lp + 1 : nx) - pv - 1; if (!(h && h.has(w)) && !(this.owe || []).some(x => x[0] === this.ai && x[1] === w) && hit && (hit >= 0.34 * n || heard >= 0.6 * n) && heard >= 0.5 * n) (this.owe = this.owe || []).push([this.ai, w, hit]); if (lp >= 0) pv = lp; i = j; } }
        let w0 = ge - 1; while (w0 > 0 && I.word[w0 - 1] === I.word[ge - 1]) w0--;   // context = the word just judged
        const cIdx = w0 - this.cc, p0 = cIdx >= 0 && cIdx < al.k ? al.pairs[cIdx] : -1;
        this.cW = p0 >= 0 ? absOf(gT0(p0)) : null; if (p0 >= 0 && ge < total) { this.cc = w0; this.f0 = Math.max(S.base, absOf(gT0(p0)) - 0.12 * SR); }
      }
      if (this.owe) { const h = this.saidW.get(this.key(this.ai)), mx = h && h.size ? Math.max(...h) : -1, L = this.owe.filter(x => x[0] === this.ai && x[1] < mx && !h.has(x[1])); this.owe = this.owe.filter(x => x[0] === this.ai && x[1] >= mx); if (L.length) { for (const x of L) h.add(x[1]); if (this.doubt) this.held.push(...L); else if (this.wait.length) this.wait.push(...L); else out.said = (out.said || []).concat(L); } }
      // ayat passed over: told once enough of the ayah he went on to was heard, so that the place is sure
      if (this.hop && this.hop.to === this.ai && this.c >= Math.min(total, this.hop.n || (this.hop.n = this.hop.g + 16 + this.opensAs(this.ai, this.hop.g)))) { if ((this.errs[this.key(this.ai)] || []).filter(e => e.sev === 'red').length < 3) out.events.push({ t: 'skip', ai: this.hop.L[0], L: this.hop.L, to: this.ai }); this.hop = null; }   // where he is misread, the place may be another: say nothing
      // what may be shown on a hidden page: words whose own sound was heard and ended a quarter second ago (judging waits longer, MARGIN)
      let sh = Math.max(this.c, shG);
      while (sh > this.c && sh < total && I.word[sh - 1] === I.word[sh]) sh--;
      out.upto = this.c > 0 ? I.uE[this.c - 1] : 0; out.shown = sh > 0 ? I.uE[sh - 1] : 0; out.reach = k > 0 ? I.uE[k - 1] : 0; out.ai = this.ai;
      if (this.c >= total) {
        if (this.wait.length) { const w = this.wait; this.wait = []; this.same = 0; if (this.doubt) this.held.push(...w); else out.said = (out.said || []).concat(w); }
        if ((this.held.length || this.doubt && this.c >= total) && (final || I.G.length >= this.doubt)) { if (this.held.length) out.said = (out.said || []).concat(this.held); this.held = []; this.doubt = 0; }   // a whole ayah was heard here: the place is sure, unless it is as short as «خلق الإنسان», whose words open another ayah too
        const kk = this.key(this.ai);
        // the ayah is over, and most of it was heard: a word of it that was passed over or not heard for sure is no longer a secret; it shows with its verdict
        if (this.ai !== this.isti && this.ai !== this.basm) { let h = this.saidW.get(kk); if (!h) this.saidW.set(kk, h = new Set()); const w0 = I.word[this.ayG0 || 0], nW = I.word[total - 1] + 1, L = []; let c = 0; for (let w = w0; w < nW; w++) if (h.has(w)) c++; else L.push(w);
          if (L.length && (c >= (nW - w0) / 2 || nW === 1 && Math.max(al.matches, al2 ? al2.matches : 0) >= Math.max(2, total * 0.4))) { const X = L.map(w => (h.add(w), [this.ai, w, 1])); if (this.doubt) this.held.push(...X); else out.said = (out.said || []).concat(X); } }
        const endAbs = lastPred >= 0 ? absOf(gT1(lastPred) + 1) : S.end;
        // the whole ayah's sound, kept before it is forgotten: for the second, whole-ayah judgement and for «اسمع نفسك»
        let audio = null, aT = 0; { const a0 = aT = Math.max(S.base, (this.ayS ?? S.base) - 0.3 * SR), a1 = Math.min(S.end, endAbs + 0.3 * SR, lastPred >= 0 && lastPred + 1 < PG.length && gT0(lastPred + 1) - gT1(lastPred) >= 15 ? Math.max(endAbs, absOf(gT0(lastPred + 1)) - 0.04 * SR) : S.end);
          if (a1 > a0 && (this.ayS ?? S.base) >= S.base) { audio = new Float32Array(a1 - a0); for (let i = 0; i < audio.length; i++) audio[i] = S.sample(a0 + i); } }
        out.events.push({ t: 'ayah', ai: this.ai, errs: this.errs[kk] || [], audio, at: aT, g0: this.ayG0 || 0, basmFor: this.ai === this.basm ? this.basmFor : undefined });
        this.told.delete(kk); this.fin[kk] = 1; this.was.add(this.ai);   // read again later in the session: its marks start afresh
        const from = Math.max(S.base, endAbs - 0.35 * SR); let nx = -1;
        if (this.ai === this.basm) { nx = this.basmFor ?? -1; this.basmFor = null; if (nx < 0) { this.expectStart = true; this.basA = { audio, errs: this.errs[kk] || [] }; } }
        else if (this.ai === this.isti && this.basm >= 0) { if (this.prior != null && this.prior <= 6) nx = 0; else { nx = this.basm; this.basmFor = -1; } }
        else if (this.ai + 1 < this.ayat.length && this.ayat[this.ai + 1].s > 0) {
          nx = this.ai + 1; const na = this.ayat[nx];
          if (na.a === 1 && na.s !== 1 && na.s !== 9 && this.basm >= 0) { this.basmFor = nx; nx = this.basm; }
        }
        if (nx >= 0) { this.unwait(); this.same = this.alike(this.ai, nx); for (let j = this.ai - 1; j >= nx - 11 && this.ayat[j] && this.ayat[j].s === this.ayat[nx].s; j--) if (this.was.has(j) && this.ayat[j].p !== this.ayat[nx].p) this.same = Math.max(this.same, this.alike(j, nx));   // (a refrain is the same words wherever he reads it)
          this.ai = nx; this.c = this.cc = 0; this.f0 = from; this.ayS = from; this.ayG0 = 0; this.cE = null; this.hop = null; this.seq = true; this.at0 = 0; this.ayE = endAbs; this.w0 = 0; if (nx !== this.basm) this.prior = nx; }
        else { this.mode = 'search'; this.f0 = Math.min(S.end, endAbs + 0.05 * SR); this.cand = null; out.events.push({ t: 'search' }); }
        S.drop(this.kept ? Math.min(this.f0, this.kept.ayS) - SR : this.f0 - SR);
      } else if (final && this.c > 0 && this.saw === this.ai && (this.ayS ?? S.base) >= S.base) {   // he stopped inside the ayah: its sound so far, for the same second judgement. With no word of it said, what was heard is only the end of the ayah before
        const a0 = Math.max(S.base, (this.ayS ?? S.base) - 0.3 * SR), audio = new Float32Array(Math.max(0, S.end - a0)); for (let i = 0; i < audio.length; i++) audio[i] = S.sample(a0 + i);
        out.events.push({ t: 'part', ai: this.ai, audio, at: a0, g0: this.ayG0 || 0, read: { g1: this.c, mid: I.word[this.c - 1] === I.word[this.c] } });
      } else if (S.end - this.f0 > (ge > c0 ? 40 : letters ? 21 : 12) * SR && inp.end - this.f0 > 8 * SR) { this.f0 = S.end - 9 * SR; this.cc = this.c; this.moved = true; }
      return out;
    }
  }
  // second judgement of a finished ayah, on its whole sound at once (the way bench.html measures the engine):
  // the reader's pace comes from the whole ayah, not from the last two words, and every word is judged with both neighbours heard.
  // g0 > 0: the reader was found in the middle of the ayah, so only the groups from g0 on are judged.
  function brokenOff(dec) {
    const C = [...dec.text], G = chunk(dec.text), st = []; let k = 0; for (const g of G) { st.push(k); k += g.length; } st.push(k); const cut = new Set();
    for (let i = 0; i + 1 < G.length; i++) if (!/^([اۥۦ])\1\1/.test(G[i]) && dec.times[st[i + 1]] - dec.times[st[i + 1] - 1] >= 25) for (let r = Math.min(3, i + 1, G.length - 1 - i); r > 0; r--) { let j = 0; while (j < r && G[i - r + 1 + j][0] === G[i + 1 + j][0]) j++; if (j === r) { for (let x = st[i - r + 1]; x < st[i + 1]; x++) cut.add(x); break; } }
    return cut.size ? { text: C.filter((c, i) => !cut.has(i)).join(''), probs: dec.probs.filter((p, i) => !cut.has(i)) } : null;
  }
  function recheck(ay, g0, lp, T, V, vocab, cut) {
    const G = chunk(ay.p), part = g0 > 0 ? subAyah(ay, g0, G.length, G) : ay;
    const dec = ctcGreedy(lp, T, V, vocab); if (dec.text.length < 3) return null;
    const lo = part.m.length ? part.m[0] : 0, hi = part.m.length ? part.m[part.m.length - 1] + 1 : ay.u.length;
    let v = verify(part, explain(part, dec.text, dec.probs), lp, T, V, vocab, cut);
    // he began a word, broke off to remember it, and said it whole: what he broke off is no letter added
    if (v.some(e => e.sev === 'red' && e.kind !== 'delete')) { const d = brokenOff(dec); if (d) { const w = verify(part, explain(part, d.text, d.probs), lp, T, V, vocab, cut), n = x => x.filter(e => e.sev === 'red').length; if (n(w) < n(v)) v = w; } }
    const f = v.filter(e => !e.uth || (e.kind === 'insert' ? (e.uth[0] > lo && e.uth[0] < hi - 1) : (e.uth[1] > lo)));
    if (g0 > 0 && lo > 0 && ay.u[lo - 1] !== ' ') { let we = ay.u.indexOf(' ', lo); if (we < 0) we = ay.u.length; for (let i = f.length - 1; i >= 0; i--) if (f[i].uth && f[i].uth[0] < we) f.splice(i, 1); }   // he was found in the middle of a word: that word is not judged
    const G0 = g0 > 0 && (lo === 0 || ay.u[lo - 1] === ' '); if (G0) { let we = ay.u.indexOf(' ', lo); if (we < 0) we = ay.u.length; const e1 = firstLetters(ay.u, lo, we, 1); for (let i = f.length - 1; i >= 0; i--) { const e = f[i]; if (e.uth && e.uth[0] < e1 && (e.kind === 'ghunnah' || (e.kind === 'shadda' && e.predLen < (e.expLen || [2])[0]))) f.splice(i, 1); } }
    f.quality = v.quality; f.tm = v.tm; if (ay.alts && ay.alts.length && f.tm) asOther(ay, f, altScores(ay, g0, f.tm, lp, T, V, vocab)); if (ay.tj && f.tm && lp.tj) f.tm.tj = qualities(ay, g0 || 0, f.tm, lp.tj, lp.tk, T); return f;
  }
  // How thin the ra, how thick the lam, how far the alif leans to the ya (riwaya.js, tj): the rule's mean over the sound itself. [{k, uth, s}], s above 0 = thin ra, thick lam, taqlil.
  // An alif is held against the reader's own plain alifs of that ayah (`ref`: for each kind of alif their mean and how many)
  const TJK = { taq: 0, ra: 1, lam: 2, taq0: 3, ima: 4 };
  function qualities(ay, g0, tm, Z, K, T) { const mean = (i, h) => { const on = tm.onset(i); if (on < 0) return null; const du = tm.dur(i); if (du > 240) return null; const f0 = Math.max(0, on - 2), f1 = Math.min(T, on + Math.max(2, Math.min(du, 9)) + 1); if (f1 <= f0) return null; let q = 0; for (let f = f0; f < f1; f++) q += Z[f * K + h]; return q / (f1 - f0); }, S = [];
    for (const x of ay.tj.S) { if (x.i < g0) continue; const s = mean(x.i - g0, TJK[x.k]); if (s != null) S.push({ k: x.k, uth: x.uth, h: x.h || 0, s: Math.round(s * 100) / 100 }); }
    const ref = {}; for (const k of ['taq', 'taq0', 'ima']) if (S.some(x => x.k === k)) { let q = 0, n = 0; for (const i of ay.tj.pl) { if (i < g0) continue; const s = mean(i - g0, TJK[k]); if (s != null) { q += s; n++; } } ref[k] = [n ? q / n : 0, n]; } return { S, ref }; }
  // The places where a rawi's sound and another reading of the same word part (riwaya.js, alts): how much better the sound fits the other reading than his own, over the
  // place and two sounds on each side. The model was taught on Hafs's reading alone and its first guess leans to it, so the two are held against each other and nothing else
  function altScores(ay, g0, tm, lp, T, V, vocab) { const G = tm.groups, n = G.length, id = s => { const o = []; for (const c of s) { const i = vocab.indexOf(c); if (i < 0) return null; o.push(i + 1); } return o; }, R = [];
    for (const x of ay.alts) { const a = x.a - (g0 || 0), b = x.b - (g0 || 0); if (a < 0 || b > n || a >= n) continue; let i = Math.max(0, a - 2), j = Math.min(n, b + 2); while (i > 0 && tm.onset(i) < 0) i--; while (j < n && tm.onset(j) < 0) j++;
      const fa = i ? Math.max(0, tm.onset(i) - 1) : 0, fb = j < n ? tm.onset(j) : T; if (fb - fa < 3 || fb - fa > 500) continue; const pre = G.slice(i, a).join(''), post = G.slice(b, j).join(''), p = id(pre + G.slice(a, b).join('') + post), sc = z => ctcScore(lp, V, fa, fb, z); if (!p || !p.length) continue;
      // x.own: the ways the engine writes his own sound, where `p` holds Hafs's (imala, the eased second hamza): then it is `p` that is the mistake
      const bare = x.own ? G.slice(a, b).join('') : x.alt.replace(/ /g, ''), q = x.own ? p : id(pre + bare + post); if (!q || !q.length) continue; let m; if (x.own) { m = -1e9; for (const y of x.own) { const z = id(pre + y.replace(/ /g, '') + post); if (z && z.length) m = Math.max(m, sc(z)); } if (m < -1e8) continue; m = sc(p) - m; } else { let w = sc(p);
        // his word differs from Hafs's in a letter and is leaned too («يُوحَىٰٓ» with imala, 16:43, beside «نُوحِىٓ»): what he says is his word as he leans it
        for (const y of ay.alts) if (y.own && y.why === 'imala' && y.a - (g0 || 0) >= i && y.b - (g0 || 0) <= j && y.a < x.b && y.b > x.a) for (const o of y.own) { const z = id(G.slice(i, y.a - (g0 || 0)).join('') + o.replace(/ /g, '') + G.slice(y.b - (g0 || 0), j).join('')); if (z && z.length) w = Math.max(w, sc(z)); }
        m = sc(q) - w; }
      let gap = 0, held = 0; if (m > 0) { const F = forcedAlign(lp.subarray(fa * V, fb * V), fb - fa, V, q), u = pre.length - 1, z = pre.length + bare.length; for (let k = Math.max(0, u) + 1; k <= z && k < q.length; k++) if (F.first[k] >= 0 && F.last[k - 1] >= 0) { const d = F.first[k] - F.last[k - 1]; if ('اۥۦ'.includes(vocab[q[k - 1] - 1]) || q[k] === q[k - 1]) held = Math.max(held, d); else gap = Math.max(gap, d); } }   // gap: the longest wait between two sounds there, in fiftieths of a second: he stopped, and what follows a stop is said afresh
      // what hangs on the next word (the silah of the meem, the naql, the last vowel, a merged noon) goes with a stop: there the wait is held against what joined readers leave (stopSigns)
      const edge = /^(silah|naql|haSila|ghunnaWY)$/.test(x.why) || x.why === 'farsh' && b > a && b < n && ay.u.slice(tm.m[tm.gStart[b - 1]], tm.m[tm.gStart[b]]).indexOf(' ') >= 0 && G.slice(a, b).join('').replace(/[َُِ]$/, '') === bare.replace(/[َُِ]$/, '');
      if (edge && gap >= Math.max(14, 2 * tm.rough)) gap = Math.max(gap, 99);
      R.push({ w: x.w, w2: x.w2, why: x.why, a: x.a, b2: x.b, alt: x.own ? bare : x.alt, own: x.own ? 1 : 0, min: x.min || 0, m: Math.round(m * 10) / 10, gap, held: tm.pace > 0 ? Math.round(held / tm.pace * 10) / 10 : 0, fin: x.fin || b >= n, edge: x.why === 'farsh' && b > a && (b >= n || tm.m && ay.u.slice(tm.m[tm.gStart[b - 1]], tm.m[tm.gStart[b]]).indexOf(' ') >= 0) && G.slice(a, b).join('').replace(/[َُِ]$/, '') === bare.replace(/[َُِ]$/, ''), uth: x.uth, at: x.at }); } return R; }
  // Twenty khatmat of approved sheikhs in sixteen riwayat (Dec 31), 2,696 such places read rightly: two came out above 6. The same places read as Hafs reads them: 94 to 100 in a hundred did.
  // After a stop the next word begins afresh, and a last sound is not said: there it proves nothing
  // while he reads, the silah of a pronoun («سَأَلْتُمُوهُۥ», Ibn Kathir) and a last letter merged into the next word («إِذ جَّآءَهَا») wait for the ayah's end: a stop, or the breath before it, takes them away. Another vowel on the last letter does not wait
  const V3 = /[َُِ]$/, atSeam = (ay, tm, a, b, alt) => { const u = ay.u, sp = g => u.slice(tm.m[tm.gStart[g]], g + 1 < tm.gStart.length ? tm.m[tm.gStart[g + 1]] : u.length).includes(' '), A = tm.groups.slice(a, b), B = alt.split(' ').filter(Boolean); let i = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++; const x = A.slice(i), y = B.slice(i); for (let g = a; g < b - 1; g++) if (sp(g)) return true; return b > a && (b >= tm.groups.length || sp(b - 1)) && x.length < 2 && y.length < 2 && !(x[0] && y[0] && V3.test(x[0]) && V3.test(y[0]) && x[0].replace(V3, '') === y[0].replace(V3, '')); };
  const ALT_MIN = 6, ALT_GAP = 30, ALT_NOW = { farsh: 8, ibdal: 6, naql: 12 }, ALT_AT = { imala: 12.5, tashil: 10, idkhal: 7, ghunnaWY: 11, kabir: 6, haTan: 8, waqfHamz: 8 };   // his own sound is written there in several ways, so the bar is higher (Dec 31: 13 khatmat; read rightly 1 in 100 passes it, read as Hafs 90 to 99)
  function asOther(ay, f, L) { f.tm.alts = L; const marks = STOPS[ay.s + ':' + ay.a] || [];   // at a stop sign a shorter wait is a stop: «كَسَبَتْۚ إِنَّ» 14:51 begun afresh with its hamza, 22 fiftieths after
    for (const x of L) if (x.m >= (x.min || ALT_AT[x.why] || ALT_MIN) && x.gap <= (x.why === 'naql' && marks.includes(x.w - 1) ? 20 : ALT_GAP) && (!x.fin || /^(imala|haTan|waqfHamz)$/.test(x.why))) f.push({ uth: x.uth.slice(), kind: 'riwaya', exp: '', got: '', rules: [], sev: 'red', conf: 1, weight: x.m, hafsLeak: 1, alt: x.why, altOf: x.alt, at: x.at }); if (f.length > 1) f.sort((p, q) => (p.uth ? p.uth[0] : 0) - (q.uth ? q.uth[0] : 0)); }
  // microphone sound at the device's own rate (44.1 or 48 kHz) to the model's 16 kHz, with a low-pass filter first:
  // taking every third sample without one folds the hiss of س ص ش ز ث ف (above 8 kHz) back into the hearing range.
  class Resampler {
    constructor(inRate, outRate = SR) { this.r = inRate / outRate; this.HW = Math.ceil(12 * this.r); this.fc = 7400 / inRate;
      this.buf = new Float32Array(this.HW); this.t = this.HW; }
    push(x) {
      if (this.r === 1) return Float32Array.from(x);
      const b = new Float32Array(this.buf.length + x.length); b.set(this.buf); b.set(x, this.buf.length);
      const HW = this.HW, fc = this.fc, out = [];
      while (this.t + HW < b.length) {
        const c = Math.floor(this.t); let s = 0, ws = 0;
        for (let k = c - HW + 1; k <= c + HW; k++) { const d = this.t - k, a = Math.abs(d) / HW; if (a >= 1) continue;
          const w = 0.42 + 0.5 * Math.cos(Math.PI * a) + 0.08 * Math.cos(2 * Math.PI * a), h = (d === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * d) / (Math.PI * d)) * w;
          s += b[k] * h; ws += h; }
        out.push(ws ? s / ws : 0); this.t += this.r;
      }
      const drop = Math.max(0, Math.floor(this.t) - HW); this.buf = b.slice(drop); this.t -= drop;
      return Float32Array.from(out);
    }
  }
  // Microphone sound taken on the browser's audio thread: while the screen is busy (a page turns, marks are drawn) the pieces wait
  // in line and none is lost. The old ScriptProcessor drops them, and a hole in a word is heard as a mistake. Falls back to it.
  async function capture(ac, src, onPiece) {
    if (ac.audioWorklet && typeof AudioWorkletNode !== 'undefined') try {
      const code = "registerProcessor('mus-cap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;}process(i){const c=i[0]&&i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===2048){this.port.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(2048);this.n=0;}}return true;}});";
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); try { await ac.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
      const n = new AudioWorkletNode(ac, 'mus-cap', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' }); n.port.onmessage = e => onPiece(e.data);
      src.connect(n); n.connect(ac.destination); return { kind: 'worklet', disconnect() { n.port.onmessage = null; n.disconnect(); } };
    } catch (e) { }
    const p = ac.createScriptProcessor(2048, 1, 1); p.onaudioprocess = ev => onPiece(ev.inputBuffer.getChannelData(0)); src.connect(p); p.connect(ac.destination); return { kind: 'script', disconnect() { p.onaudioprocess = null; p.disconnect(); } };
  }
  // the model hears at most 30 s at once: a longer ayah is heard in 28 s pieces that overlap by 4 s, and each
  // output frame is taken from the piece where it lies farthest from an edge (same frame clock as one whole pass)
  async function inferLong(audio, run) {
    const LEN = 28 * SR, STEP = 24 * SR;
    if (audio.length <= LEN) { const inp = prepareInput(audio); return run(inp.data, inp.T); }
    const parts = []; for (let s0 = 0; ; s0 += STEP) { const s1 = Math.min(audio.length, s0 + LEN); parts.push([s0, s1]); if (s1 >= audio.length) break; }
    const Tall = Math.floor((audio.length + 0.8 * SR) / (2 * HOP)); let out = null, V = 0;
    for (let i = 0; i < parts.length; i++) {
      const [s0, s1] = parts[i], inp = prepareInput(audio.subarray(s0, s1)), r = await run(inp.data, inp.T), off = s0 / (2 * HOP);
      if (!out) { V = r.V; out = new Float32Array(Tall * V); if (r.lp.tj) { out.tk = r.lp.tk; out.tj = new Float32Array(Tall * out.tk); } }
      const Q = r.lp.tj, k = out.tk; if (out.tj && !Q) out.tj = null;
      const lo = i === 0 ? 0 : Math.round((s0 + (LEN - STEP) / 2) / (2 * HOP)), hi = i === parts.length - 1 ? Tall : Math.round((parts[i + 1][0] + (LEN - STEP) / 2) / (2 * HOP));
      for (let g = lo; g < hi; g++) { const t = g - off; if (t < 0 || t >= r.T) continue; out.set(r.lp.subarray(t * V, t * V + V), g * V); if (out.tj) out.tj.set(Q.subarray(t * k, t * k + k), g * k); }
    }
    return { lp: out, T: Tall, V };
  }
  // The reader went back over some words, or over the whole ayah, to remember what comes next: that is no mistake. The sound is read as
  // passes over the text (a pass may begin again at the head of any word already reached), one reading is kept for every word (the
  // cleaner one, and the later when they are alike) and the kept pieces are joined, so the ayah is judged, timed and played back once.
  // Before this (his phone, Dec 24) the extra words were counted against him, and the words' times all fell on the last pass.
  function passes(part, dec, g0, jump) {
    const R = chunk(part.p), P = chunk(dec.text), n = R.length, m = P.length; if (jump ? n < 3 || m < 4 : n < 4 || m < n * 0.5 + 4) return null;
    const st = []; { let i = 0; for (const g of R) { st.push(i); i += g.length; } } const word = []; { let w = 0, last = part.m[0]; for (let i = 0; i < n; i++) { const c = part.m[st[i]]; for (let x = last; x < c; x++) if (part.u[x] === ' ') w++; if (c > last) last = c; word.push(w); } }
    const head = []; for (let i = 0; i < n; i++) if (!i || word[i] !== word[i - 1]) head.push(i);
    const W = n + 1, S = new Float32Array((m + 1) * W), B = new Uint8Array((m + 1) * W), F = new Int32Array(m + 1), JUMP = jump || 4, sim = (a, b) => a === b ? 1 : a[0] === b[0] ? 0.8 : -1;
    for (let i = 0; i <= n; i++) { S[i] = g0 > 0 ? -0.3 * Math.abs(i - g0) : -i; B[i] = 1; }   // found in the middle of the ayah (g0): he may have gone back before that place too
    for (let j = 1; j <= m; j++) { const o = j * W, q = o - W; let bv = -1e9, bi = 0;
      for (let i = 0; i <= n; i++) { let v = S[q + i] - (i === 0 ? 0.2 : 1), b = 2; if (i > 0) { const d = S[q + i - 1] + sim(R[i - 1], P[j - 1]); if (d >= v) { v = d; b = 0; } if (S[o + i - 1] - 1 > v) { v = S[o + i - 1] - 1; b = 1; } } S[o + i] = v; B[o + i] = b; }
      // a new pass: from the best place reached back to the head of a word not after it
      const suf = new Float32Array(n + 2).fill(-1e9), at = new Int32Array(n + 2); for (let i = n; i > 0; i--) { suf[i] = suf[i + 1]; at[i] = at[i + 1]; if (S[o + i] > suf[i]) { suf[i] = S[o + i]; at[i] = i; } }
      for (const h of head) { const v = suf[h + 1] - JUMP; if (v > S[o + h]) { S[o + h] = v; B[o + h] = 3; const k = o + h; JB.set(k, at[h + 1]); for (let i = h + 1; i <= n; i++) { const x = S[o + i - 1] - 1; if (x > S[o + i]) { S[o + i] = x; B[o + i] = 1; } else break; } } } }
    let i = 0, bv = -1e9; for (let x = 0; x <= n; x++) { const v = S[m * W + x] - (n - x) * 0.5; if (v >= bv) { bv = v; i = x; } }
    let j = m, cur = { a: 0, pairs: [] }; const out = [cur]; let end = i;
    while (j > 0 || i > 0) { const k = j * W + i, b = B[k]; if (j === 0) break;   if (b === 3) { cur.from = i; cur.to = end; cur.j0 = j; const f = JB.get(k); i = f; end = f; cur = { pairs: [] }; out.push(cur); continue; }
      if (b === 0) { cur.pairs.push([i - 1, j - 1]); i--; j--; } else if (b === 1) i--; else { if (i) cur.pairs.push([-1, j - 1]); j--; } }
    cur.from = i; cur.to = end; cur.j0 = j; JB.clear(); out.reverse(); if (out.length < 2) return null; let e = m; for (let x = out.length - 1; x >= 0; x--) { out[x].j1 = e; e = out[x].j0; out[x].pairs.reverse(); }
    return { R, P, word, passes: out };
  }
  const JB = new Map(), JUNK = new Set();   // JUNK: a long stretch of other words before this word (he read another ayah and came back): left out
  // the kept reading of every word, as pieces of the sound: [first second, last second]
  // He stopped, said something that is no part of the ayah (a word to someone beside him, a cough), stopped, and read on from where he was: that stretch is not judged against the ayah,
  // and only named for review. It must stand between two silences, and the ayah must read on without it
  const PRE = ['ءعۥذبلاهمنشيطانرجۦم', 'بسملاهرحمانرحۦم', 'ءعۥذبلاهمنشيطانرجۦمبسملاهرحمانرحۦم'];   // he may stop, say these and go on: nothing to remark
  function strays(part, dec, g0, mend) {
    const R = chunk(part.p), P = chunk(dec.text), m = P.length; if (m < 10 || R.length < 6) return null; const ps = []; { let i = 0; for (const g of P) { ps.push(i); i += g.length; } ps.push(i); }
    const T0 = j => dec.times[ps[j]] * 0.02 - 0.4, T1 = j => dec.times[ps[j + 1] - 1] * 0.02 - 0.4, C = [[0, m]]; for (let j = 1; j < m; j++) if (T0(j) - T1(j - 1) >= 0.33 && !/^([اۥۦ])\1\1/.test(P[j - 1])) {   /* a madd held long is no silence: «كَآفَّةً» was cut in two there, and words he only said again were told as «كلام زائد» */ C[C.length - 1][1] = j; C.push([j, m]); } if (C.length < (mend ? 2 : 3)) return null;
    const ref = R.slice(g0 || 0).map(g => g[0]), sym = P.map(g => g[0]), dist = H => { let p = Int32Array.from({ length: ref.length + 1 }, (z, j) => j); for (let i = 1; i <= H.length; i++) { const c = new Int32Array(ref.length + 1); c[0] = i; for (let j = 1; j <= ref.length; j++) c[j] = Math.min(p[j - 1] + (ref[j - 1] === H[i - 1] ? 0 : 1), p[j] + 1, c[j - 1] + 1); p = c; } return p[ref.length]; },
      own = H => { let p = new Int32Array(ref.length + 1); for (let i = 1; i <= H.length; i++) { const c = new Int32Array(ref.length + 1); c[0] = i; for (let j = 1; j <= ref.length; j++) c[j] = Math.min(p[j - 1] + (ref[j - 1] === H[i - 1] ? 0 : 1), p[j] + 1, c[j - 1] + 1); p = c; } return Math.min(...p); };   // how far the stretch is from the nearest words of the ayah: words said again are no stray
    let keep = C.slice(), base = dist(sym); if (base < 2) return null; const at = []; let quiet = 0;
    for (let q = 1; q < C.length - 1; q++) for (let t = Math.min(C.length - 1, q + 4); t > q; t--) { const a = C[q][0], b = C[t - 1][1], n = b - a; if (n < 2 || n < 4 && (T0(a) - T1(a - 1) < 0.5 || T0(b) - T1(b - 1) < 0.5)) break; if (own(sym.slice(a, b)) < 0.5 * n) continue; const K = keep.filter(x => x[0] < a || x[0] >= b), d = dist(K.flatMap(([x, y]) => sym.slice(x, y))); if (base - d >= 0.8 * n && d <= 0.25 * ref.length) { keep = K; base = d; if (!PRE.some(p => { const c = opcodes([...p], sym.slice(a, b)); let k = 0; for (const [op, i] of c) if (op === 'equal') k++; return k >= 0.7 * Math.max(p.length, n); })) at.push(a); else quiet = 1; q = t - 1; break; } }
    // he said another word, stopped, and said the right one at once: a slip he mended himself. What he said before the stop is named for review, and the ayah is judged without it
    // (with no stop between the two it cannot be told from a word added to the ayah, and stays a mistake)
    if (mend && !at.length && !quiet) for (let q = 0; q < C.length - 1; q++) { const [x, b] = C[q]; let g = null; for (let a = b - 4; a >= Math.max(x + 2, b - 20); a--) { const n = b - a; if (new Set(sym.slice(a, b).filter(c => !'اۥۦمنں۾ـ'.includes(c))).size < 2 || own(sym.slice(a, b)) < 0.4 * n) continue; const K = C.slice(0, q).concat([[x, a]], C.slice(q + 1)), d = dist(K.flatMap(([x, y]) => sym.slice(x, y))); if (base - d >= 0.8 * n && d <= 0.15 * ref.length && (!g || d < g.d)) g = { a, d, K }; }
      if (g) { keep = g.K; at.push(g.a); break; } }
    if (!at.length && !quiet) return null; const out = []; for (const x of keep) { const L = out[out.length - 1]; if (L && L[1] === x[0]) L[1] = x[1]; else out.push(x.slice()); }
    // the word he stopped after: the last one of the ayah that the kept sounds before it reach
    const al = opcodes(R.slice(g0 || 0).map(g => g[0]), keep.flatMap(([x, y]) => sym.slice(x, y))), word = []; { let w = 0, c = 0, i = 0; for (const g of R) { const z = part.m[i]; for (; c < z; c++) if (part.u[c] === ' ') w++; word.push(w); i += g.length; } }
    const W = at.map(a => { let n = 0; for (const [x, y] of keep) if (y <= a) n += y - x; let r = -1; for (const [op, i, j] of al) if (op === 'equal' && j < n) r = i; return r < 1 ? -1 : word[Math.min(R.length - 1, r + (g0 || 0))]; }).filter(w => w >= 0);   // before the ayah's first word (the takbir of a sajda) it is nothing to name
    const seg = out.map(([x, y], i) => [i ? Math.max(0, T0(x) - 0.3) : 0, i < out.length - 1 ? Math.min(T1(y - 1) + 0.3, T0(y) - 0.04) : dec.times[dec.times.length - 1] * 0.02 + 1.2]); seg.g0 = g0 || 0; seg.seams = []; seg.seams.talk = W; return seg; }
  function pickPasses(part, dec, g0) { const Z = strays(part, dec, g0); if (Z) return Z; const X = passes(part, dec, g0); if (!X) return strays(part, dec, g0, 1); const { R, P, word, passes: Q } = X, nw = word[word.length - 1] + 1, ps = []; { let i = 0; for (const g of P) { ps.push(i); i += g.length; } ps.push(i); }
    const T0 = j => dec.times[ps[j]] * 0.02 - 0.4, T1 = j => dec.times[ps[j + 1] - 1] * 0.02 - 0.4, cost = Q.map(() => new Float32Array(nw).fill(99)), a0 = Q.map(() => new Int32Array(nw).fill(-1)), a1 = Q.map(() => new Int32Array(nw).fill(-1)), size = new Int32Array(nw); word.forEach(w => size[w]++); JUNK.clear();
    Q.forEach((q, k) => { const c = new Float32Array(nw), seen = new Int32Array(nw); let w = -1, extra = 0; for (const [i, j] of q.pairs) { if (i < 0) { if (w >= 0) extra++; continue; } const x = word[i]; if (x !== w) { if (extra >= 14) JUNK.add(k * 4096 + x); else if (w >= 0) { c[w] += extra / 2; c[x] += extra / 2; } w = x; } else c[w] += extra; extra = 0;
        seen[x]++; c[x] += R[i] === P[j] ? 0 : R[i][0] === P[j][0] ? 0.4 : 1; if (a0[k][x] < 0) a0[k][x] = j; a1[k][x] = j; }
      for (let x = 0; x < nw; x++) if (seen[x]) cost[k][x] = c[x] + (size[x] - seen[x]); });
    // one reading per word: changing from one pass to another costs a little, a later pass is preferred when nothing tells them apart
    const N = Q.length, D = [], BK = []; for (let x = 0; x < nw; x++) { D.push([]); BK.push([]); for (let k = 0; k < N; k++) { const own = Math.min(99, cost[k][x]) + 0.02 * (N - 1 - k); let b = 0, v = 0; if (x) { v = 1e9; for (let p = 0; p < N; p++) { const z = D[x - 1][p] + (p === k ? 0 : 0.6); if (z < v) { v = z; b = p; } } } D[x][k] = v + own; BK[x][k] = b; } }
    let k = 0; for (let p = 1; p < N; p++) if (D[nw - 1][p] < D[nw - 1][k]) k = p; const pick = Array(nw); for (let x = nw - 1; x >= 0; x--) { pick[x] = k; k = BK[x][k]; }
    // «سَمِيعٌ عَلِيمٌ» said «عَلِيمٌ سَمِيعٌ» is no going back: each of the two words is then missing from the reading that holds the other
    for (let x = 0; x + 1 < nw; x++) if (pick[x + 1] < pick[x] && a0[pick[x + 1]][x + 1] >= 0 && a0[pick[x]][x] >= 0 && a0[pick[x + 1]][x] < 0 && a0[pick[x]][x + 1] < 0) return null;
    const seg = [], seams = []; let w0 = -1; for (let x = 0; x < nw; x++) { const p = pick[x]; if (a0[p][x] < 0) continue; const L = seg[seg.length - 1]; if (L && L.p === p && !JUNK.has(p * 4096 + x)) L.j1 = a1[p][x]; else { if (L) seams.push(x); seg.push({ p, j0: a0[p][x], j1: a1[p][x] }); } if (w0 < 0) w0 = x; }
    if (!seg.length) return null;
    // a word of another place put between two of the ayah's, in one breath, is an addition: only sounds like those of the words beside it, or sounds he stopped after, are a word begun again
    for (let q = 1; q < seg.length; q++) { const a = seg[q - 1].j1 + 1, b = seg[q].j0; if (b - a < 4 || b - a > 14 || T0(b) - T1(b - 1) > 0.3) continue; const x = seams[q - 1], i0 = word.indexOf(Math.max(0, x - 3)); let i1 = word.lastIndexOf(Math.min(nw - 1, x + 1)) + 1; const D = P.slice(a, b).map(g => g[0]).join(''), N = R.slice(i0, i1).map(g => g[0]).join(''); let ok = 0; for (let k = 0; k + 2 <= D.length; k++) if (N.includes(D.substr(k, 2))) ok++; if (ok < 0.34 * (D.length - 1)) return null; }
    const out = seg.map(s => { const pv = s.j0 > 0 ? T1(s.j0 - 1) : -9, nx = s.j1 + 1 < P.length ? T0(s.j1 + 1) : 1e9; return [Math.max(0, Math.max(T0(s.j0) - 0.2, (pv + T0(s.j0)) / 2)), Math.min(T1(s.j1) + 0.7, nx - 0.04)]; }); out.g0 = g0 > 0 ? word.indexOf(w0) : 0; out.seams = seams; return out; }
  // He said a word wrong, went back by himself and said it right (his words Jan 2 2027: «قلت مرة الأولانية ... وبعدين لما صححتها»): the reading kept for the ayah is the right one, and the slip was told by nobody.
  // Every word that was said whole in one pass and otherwise, sound for sound, than the rawi has it, and then rightly in a later pass: [{ w (from the part's first word), k0, k1 (its sounds in the part), j0, j1 (in what
  // was heard), p0 (the first sound of that pass), last (nothing was said after it before he went back), a, b: where its sound begins and ends, c: where the next sound begins }], seconds of dec's own clock.
  // These are only places to hear again: Engine.sure() or secondHearing() judges the sound itself
  function mended(part, dec, g0, sure, again) { const X = passes(part, dec, g0 || 0, 3); if (!X) return []; const { R, P, word, passes: Q } = X, ps = [], out = [], size = new Map(); { let i = 0; for (const g of P) { ps.push(i); i += g.length; } ps.push(i); } word.forEach(w => size.set(w, (size.get(w) || 0) + 1));
    const S = Q.map(q => { const W = new Map(); for (const [i, j] of q.pairs) { if (i < 0) continue; const w = word[i]; let o = W.get(w); if (!o) W.set(w, o = { n: 0, hit: 0, j0: j, j1: j, k0: i, k1: i }); o.n++; if (R[i] === P[j]) o.hit++; o.j1 = j; o.k1 = i; } for (const [w, o] of W) { o.all = o.n === size.get(w); o.same = o.all && o.hit === o.n && o.j1 - o.j0 === o.n - 1; } return W; });
    // again: words already told. Gone back to and said wrong once more (re), they are told once more, without waiting for a right one
    for (let k = 0; k < Q.length; k++) { const W = [...S[k].keys()].sort((a, b) => a - b); for (const w of W) { const o = S[k].get(w), re = k > 0 && again && again.has(w); if (k + 1 === Q.length && !re) continue; if (!o.all || o.same || o.hit < 0.34 * o.n || o.n > 1 && !o.hit) continue; let z = -1; for (let q = k + 1; q < Q.length; q++) { const y = S[q].get(w); if (y && y.same) { z = q; break; } } if (z < 0 && !re) continue;
      const pv = S[k].get(w - 1), ok = pv && pv.hit >= 0.6 * size.get(w - 1); let c = 0; for (const y of S[z < 0 ? k : z].values()) c += y.hit; if (!ok && S[k].size > 1 || c < 3 || !ok && o.n < 3 && !(sure && k === 0)) continue;   // the place must be sure on both sides
      const nw = S[k].get(w + 1) && S[k].get(w + 1).all && S[k].get(w + 1).j0 === o.j1 + 1 ? S[k].get(w + 1) : null, nx = o.j1 + 1 < P.length ? dec.times[ps[(nw ? nw.j1 : o.j1) + 1]] * 0.02 - 0.4 : 1e9; out.push({ w, k0: o.k0, k1: o.k1 + 1, j0: o.j0, j1: o.j1, p0: Math.min(...[...S[k].values()].map(y => y.j0)), last: !nw, from: (S[k].get(w - 2) || pv || o).j0, kf: (S[k].get(w - 2) || pv || o).k0, to: nw ? nw.j1 : o.j1, kt: (nw ? nw.k1 : o.k1) + 1, a: dec.times[ps[o.j0]] * 0.02 - 0.4, b: dec.times[ps[o.j1 + 1] - 1] * 0.02 - 0.4, c: nx, re: z < 0, k }); } } return out; }
  // the slip in one of those words, as the sounds of its own pass have it: { e, cut, a0, a1 (its frames) }, or null. w: the word in the whole ayah
  function mendSlip(sub, x, dec, lp, T, V, vocab, w) { const G = chunk(sub.p), P = chunk(dec.text), cs = [0], st = [0]; for (const g of P) cs.push(cs[cs.length - 1] + g.length); for (const g of G) st.push(st[st.length - 1] + g.length); const t0 = i => dec.times[cs[i]], t1 = i => dec.times[cs[i + 1] - 1], wd = c => { let n = 0; for (let i = 0; i < c; i++) if (sub.u[i] === ' ') n++; return n; };
    const cut = x.last && x.kt < G.length ? sub.m[st[x.kt] - 1] : null, pc = cs[x.from], pe = cs[x.to + 1], part = subAyah(sub, x.kf, x.kt, G), fa = Math.max(0, t0(x.from) - 5), fb = Math.min(T, t1(x.to) + 12, x.to + 1 < P.length ? t0(x.to + 1) : T);
    const e = verify(part, explain(part, [...dec.text].slice(pc, pe).join(''), dec.probs.slice(pc, pe)), lp.subarray(fa * V, fb * V), fb - fa, V, vocab, cut).find(z => z.sev === 'red' && z.g != null && z.uth && !z.gone && !z.byTime && wd(sub.m[st[x.kf + Math.min(z.g, x.kt - x.kf - 1)]]) === w && (x.j0 || z.g > 0) && mendKind(z, x.last && z.g >= x.kt - x.kf - 1)); return e ? { e, cut, a0: t0(x.from), a1: x.to + 1 < P.length ? t0(x.to + 1) : t1(x.to) + 20 } : null; }
  // the same at the ayah's end, for a phone that was behind, or a slip the tracker did not see: only what is heard twice more. Each slip carries w, and a and b, its seconds in the sound
  async function mendedSlips(part, dec, g0, audio, o, run, vocab) { const L = mended(part, dec, g0), out = [], n0 = part.m.length ? part.m[0] : 0; if (!L.length) return out; let w0 = 0; for (let i = 0; i < n0; i++) if (part.u[i] === ' ') w0++;
    for (const x of L.slice(0, 6)) { const w = w0 + x.w; if (out.some(e => e.w === w)) continue; const m = mendSlip(part, x, dec, o.lp, o.T, o.V, vocab, w); if (!m) continue; const s0 = Math.max(0, m.a0 * 0.02 - 0.52), s1 = Math.min(audio.length / SR, x.to < 0 ? 1e9 : m.a1 * 0.02 - 0.03); if (s1 - s0 < 0.3) continue;
      if (await sure(part, { g: x.kf + m.e.g, g0: x.kf, g1: x.kt, e: m.e, audio: audio.slice(Math.round(s0 * SR), Math.round(s1 * SR)), cut: m.cut }, run, vocab)) out.push(Object.assign(m.e, { w, a: x.a, b: x.b })); } return out; }
  // every time he said each word of the ayah, in the order he said it: word -> [{ a, b (seconds, cut as Engine.wordCut does), same: sound for sound as the rawi has it }]. null when he said nothing twice
  function saidTimes(part, dec, g0, x) { const X = passes(part, dec, g0 || 0, 3); if (!X) return null; const { R, P, word, passes: Q } = X, ps = [], M = new Map(), size = new Map(); { let i = 0; for (const g of P) { ps.push(i); i += g.length; } ps.push(i); } word.forEach(w => size.set(w, (size.get(w) || 0) + 1)); const n0 = part.m.length ? part.m[0] : 0; let w0 = 0; for (let i = 0; i < n0; i++) if (part.u[i] === ' ') w0++;
    const T = j => [dec.times[ps[j]] * 0.02 - 0.4, dec.times[ps[j + 1] - 1] * 0.02 - 0.4]; for (const q of Q) { const W = new Map(); for (const [i, j] of q.pairs) { if (i < 0) continue; const w = word[i]; let o = W.get(w); if (!o) W.set(w, o = { n: 0, hit: 0, j0: j, j1: j }); o.n++; if (R[i] === P[j]) o.hit++; o.j1 = j; }
      for (const [w, o] of W) { const z = size.get(w); if (o.n < z || o.hit < 0.34 * z) continue; const c = wordCut(x, [o.j0 ? T(o.j0 - 1) : null, [T(o.j0)[0], T(o.j1)[1]], o.j1 + 1 < P.length ? T(o.j1 + 1) : null], 1, 1); if (!c) continue; if (!M.has(w0 + w)) M.set(w0 + w, []); M.get(w0 + w).push({ a: c[0], b: c[1], same: o.hit === z && o.j1 - o.j0 === z - 1 }); } } return M; }
  function joinPieces(x, seg) { const f = 80, L = []; let n = 0; for (const [a, b] of seg) { const p = Math.max(0, Math.round(a * SR)), q = Math.min(x.length, Math.round(b * SR)); if (q - p < 400) continue; const y = x.slice(p, q); for (let i = 0; i < f; i++) { y[i] *= i / f; y[y.length - 1 - i] *= i / f; } L.push(y); n += y.length; } const z = new Float32Array(n); let o = 0; for (const y of L) { z.set(y, o); o += y.length; } return z; }
  // the ayah read once: the sound itself when nothing was said again (null), else the joined sound with what the model hears in it
  async function onePass(ay, g0, audio, o, run, vocab) { const seg = pickPasses(ay, ctcGreedy(o.lp, o.T, o.V, vocab), g0); if (!seg) return null;
    const z = joinPieces(audio, seg); if (z.length < 0.5 * SR) return null; return { audio: z, o: await inferLong(z, run), seg, g0: seg.g0, seams: seg.seams }; }
  // the judgement of a finished ayah from its sound. The answer carries the sound that was judged (audio) and the place it starts from (g0):
  // the words' times (tm) belong to that sound, and «قراءتك» plays from it.
  // read: { g1, mid } when he stopped inside the ayah: only the first g1 sounds were read (mid: the last word was cut in its middle).
  async function look(ay, g0, audio, run, vocab, slow, read) { let cut = null, part = ay, us = 0;
    if (read && read.g1 > 0) { part = sliceAyah(ay, read.g1); const m = part.m; if (!m.length || read.g1 <= (g0 || 0)) return null; us = ay.u.lastIndexOf(' ', m[m.length - 1]) + 1; let e = ay.u.indexOf(' ', us); if (e < 0) e = ay.u.length; cut = e - 1; }
    let o = await inferLong(audio, run), again = false; const raw = audio, o0 = o, g00 = g0 || 0, dec0 = ctcGreedy(o.lp, o.T, o.V, vocab); const P = await onePass(part, g0 || 0, audio, o, run, vocab); if (P) { audio = P.audio; o = P.o; g0 = P.g0; again = true; }
    let v = slow ? recheck(part, g0 || 0, o.lp, o.T, o.V, vocab, cut) : await secondHearing(part, g0 || 0, audio, o, run, vocab, cut); if (!v) return null;
    if (read && read.mid) { const f = v.filter(e => !e.uth || e.uth[1] <= us); f.quality = v.quality; f.tm = v.tm; v = f; }
    if (P) v = keepSeams(ay, v, P.seams);
    if (read && read.left) v = wentBack(ay, v, cut); else if (read && read.away) v = leftAt(ay, v, us, cut, g0 || 0);
    v.audio = audio; v.g0 = g0 || 0; v.again = again; v.times = wordTimes(part, g0 || 0, v.tm);
    v.raw = raw; v.seg = P ? P.seg : null; if (!slow) { v.mend = read && (read.left || read.away) ? [] : await mendedSlips(part, dec0, g00, raw, o0, run, vocab); v.said = saidTimes(part, dec0, g00, raw); } return v; }
  // he went back to another ayah: the last five words laid on this one may be that ayah's first (a look-alike), or a slip he goes back to mend. He reads them again, and they are judged then
  function wentBack(ay, v, cut) { const u = ay.u; let s = cut == null ? u.length : cut + 1; for (let n = 0; n < 5 && s > 0; n++) s = u.lastIndexOf(' ', s - 2) + 1; const f = v.filter(e => !e.uth || e.uth[1] <= s); f.quality = v.quality; f.tm = v.tm; return f; }
  // he left his passage for another place: the last words of what he read, where their letters are another's, were that place's already. He left at the first of
  // them (v.left, a word), and that is one mistake, not one for every letter. How he joined his last word to the next (madd, ghunnah, idgham) went by the other place's word.
  function leftAt(ay, v, us, cut, g0) { const u = ay.u, wrong = /^(letter|delete|tajweed|haraka)$/; let e1 = cut == null ? u.length : cut + 1, s = us, f = v.slice(), left = null; const from = ay.m && ay.m[g0] != null ? ay.m[g0] : 0;
    for (let n = 0; n < 4 && s >= from; n++) { f = f.filter(e => !(e.uth && e.uth[0] >= s && e.uth[1] >= e1 - 1 && /^(madd|tajweed|ghunnah|shadda|insert)$/.test(e.kind)));
      const b = f.filter(e => e.sev === 'red' && e.uth && e.uth[0] >= s && e.uth[0] < e1 && (wrong.test(e.kind) || e.kind === 'insert')); if (!b.some(e => wrong.test(e.kind)) && b.length < 2) break;
      if (s <= from) break; left = s ? u.slice(0, s).split(' ').length - 1 : 0; f = f.filter(e => !e.uth || e.uth[0] < s); e1 = s - 1; s = u.lastIndexOf(' ', e1 - 1) + 1; }
    f.quality = v.quality; f.tm = v.tm; if (left != null) f.left = left; return f; }
  // where two readings of his meet, the words were not said one after the other: what joins them (idgham, ikhfa, the last vowel) is not judged there.
  // And a run of extra sounds in one word is what was left of a word he began and began again
  function keepSeams(ay, v, seams) { if (seams.talk) { const f = v.slice(), T = ay.u.split(' '); f.quality = v.quality; f.tm = v.tm; for (const w of seams.talk) { const p = T.slice(0, w + 1).join(' ').length - 1; f.push({ uth: [p, p + 1], kind: 'insert', exp: '', got: '', rules: [], sev: 'yellow', conf: 1, talk: 1 }); } f.sort((x, y) => (x.uth ? x.uth[0] : 0) - (y.uth ? y.uth[0] : 0)); return f; }
    const W = []; { let a = 0; for (const w of ay.u.split(' ')) { W.push([a, a + w.length]); a += w.length + 1; } }
    const J = seams.filter(x => x > 0).map(x => [lastLetters(ay.u, W[x - 1][0], W[x - 1][1], 1), firstLetters(ay.u, W[x][0], W[x][1], 1)]), ins = new Map();
    for (const e of v) if (e.kind === 'insert' && e.uth) { const w = W.findIndex(z => e.uth[0] <= z[1]); ins.set(w, (ins.get(w) || 0) + 1); }
    const f = v.filter(e => { if (!e.uth) return true; if (e.kind === 'insert') return !(ins.get(W.findIndex(z => e.uth[0] <= z[1])) > 1) && !J.some(([a, b]) => e.uth[0] >= a && e.uth[0] <= b);
      return !(e.kind !== 'madd' && J.some(([a, b]) => e.uth[0] < b && e.uth[1] > a)); }); f.quality = v.quality; f.tm = v.tm; return f; }
  // where each word of the ayah lies in the judged sound: [[start, end] or null], in seconds
  function wordTimes(ay, g0, tm) { const out = Array(ay.u.split(' ').length).fill(null); if (!tm || !tm.groups) return out;
    const G = chunk(ay.p), part = g0 > 0 ? subAyah(ay, g0, G.length, G) : ay; if (part.r.length !== tm.groups.length) return out;
    const wi = c => { let n = 0; for (let i = 0; i < c; i++) if (ay.u[i] === ' ') n++; return n; };
    tm.groups.forEach((g, k) => { const on = tm.onset(k), w = wi(part.m[tm.gStart[k]]); if (on < 0) return; const t0 = Math.max(0, on * 0.02 - 0.4), t1 = Math.max(t0, (on + tm.dur(k)) * 0.02 - 0.4); if (!out[w]) out[w] = [t0, t1]; else out[w][1] = t1; }); return out; }
  // the same for words w to w+n-1 alone, in a long ayah: only the sound round the place where they should be is heard (the sheikh's word at a slip: hearing the whole of 7:150 first would make him late).
  // The place is known from how much of the ayah comes before them. null when they are not found there for sure: then the whole ayah is heard
  async function nearTimes(ay, w, n, x, run, vocab, half, hear) { const G = chunk(ay.p), st = [0]; for (const g of G) st.push(st[st.length - 1] + g.length); const W = []; { let c = 0, k = 0; for (let i = 0; i < G.length; i++) { const z = ay.m[st[i]]; for (; c < z; c++) if (ay.u[c] === ' ') k++; W.push(k); } }
    const nw = W[W.length - 1] + 1, a = Math.max(0, w - 3), b = Math.min(nw - 1, w + Math.max(1, n || 1) + 1), g0 = W.indexOf(a), g1 = W.lastIndexOf(b) + 1; if (g0 < 0 || g1 <= g0) return null; const D = x.length / SR, L = ay.p.length, s0 = Math.max(0, st[g0] / L * D - half), s1 = Math.min(D, st[g1] / L * D + half); if (s1 - s0 > 0.75 * D || s1 - s0 > 26) return null;
    const y = x.subarray(Math.round(s0 * SR), Math.round(s1 * SR)), o = hear ? await hear(y) : await inferLong(y, run), part = subAyah(ay, g0, g1, G), tm = timing(part, o.lp, o.T, o.V, vocab, true); if (!tm) return null; const nG = g1 - g0, f = Math.max(0, tm.onset(0)), l = tm.onset(nG - 1) + Math.max(1, tm.dur(nG - 1)); if (!(l > f)) return null;
    const P = chunk(ctcGreedy(o.lp.subarray(f * o.V, Math.min(o.T, l + 3) * o.V), Math.min(o.T, l + 3) - f, o.V, vocab).text), R = chunk(part.p); let hit = 0; for (const [op] of opcodes(R, P)) if (op === 'equal') hit++; if (hit < 0.75 * R.length) return null;
    const out = Array(ay.u.split(' ').length).fill(null); for (let k = 0; k < nG; k++) { const on = tm.onset(k); if (on < 0) continue; const t0 = s0 + Math.max(0, on * 0.02 - 0.4), t1 = Math.max(t0, s0 + (on + tm.dur(k)) * 0.02 - 0.4), q = W[g0 + k]; if (!out[q]) out[q] = [t0, t1]; else out[q][1] = t1; }
    if (a > 0) out[a] = null; return out[w] ? out : null; }   // (the edges of what was looked for are not sure)
  // the sound of words w0 to w1 alone, without a letter of the word before or after: [from, to] in seconds. The model names a letter a little after its
  // sound has begun, so each cut is moved to the weakest place of the voice just before the letter that follows; silence at either end is left out
  function wordCut(x, T, w0, w1, sr) { sr = sr || 16000; if (w1 == null || w1 < w0) w1 = w0; if (!T || !T[w0] || !T[w1]) return null; const F = Math.round(sr / 100), nf = Math.floor(x.length / F); if (nf < 8) return null; const R = new Float32Array(nf);
    let p = w0 - 1, n = w1 + 1; while (p >= 0 && !T[p]) p--; while (n < T.length && !T[n]) n++; const s = Math.round(T[w0][0] * 100), P = p >= 0 ? Math.round(T[p][0] * 100) : -1, N = n < T.length ? Math.round(T[n][0] * 100) : -1, lo = Math.max(0, s - 260), hi = Math.min(nf, (N < 0 ? nf : N) + 40);
    for (let i = lo; i < hi; i++) { let q = 0; for (let j = i * F; j < i * F + F; j++) q += x[j] * x[j]; R[i] = Math.sqrt(q / F); } const top = Array.from(R.subarray(lo, hi)).sort((a, b) => a - b), thr = 0.08 * (top[Math.floor(top.length * 0.9)] || 0), sm = i => (R[Math.max(lo, i - 1)] + 2 * R[i] + R[Math.min(hi - 1, i + 1)]) / 4;
    const low = (a, b, w) => { a = Math.max(lo, a); b = Math.min(hi - 1, b); let k = b, v = 1e9; for (let i = a; i <= b; i++) { const z = sm(i) * (1 + w * Math.abs(i - (b - CUT.mid))); if (z < v) { v = z; k = i; } } return k; };
    let a = P < 0 ? Math.max(0, s - 60) : low(Math.max(P + 8, s - CUT.back), s + CUT.fwd, CUT.w), b = N < 0 ? hi - 1 : low(Math.max(Math.round(T[w1][0] * 100) + 8, N - CUT.back), N + CUT.fwd, CUT.w); if (b <= a + 6) b = Math.min(nf - 1, a + 20);
    while (a < b - 10 && R[a] < thr) a++; while (b > a + 10 && R[b] < thr) b--; return [Math.max(0, a - (P < 0 || R[Math.max(0, a - 1)] < thr ? 5 : 0)) / 100, Math.min(nf, b + (R[Math.min(nf - 1, b + 1)] < thr ? 10 : 1)) / 100]; }
  // the longest silence, in seconds, after word w and before the next word he is heard saying; 9 when nothing is heard after it: did he stop on it, or join it?
  function restAfter(x, T, w, sr) { sr = sr || 16000; if (!T || !T[w]) return null; let n = w + 1; while (n < T.length && !T[n]) n++; if (n >= T.length) return 9; const F = Math.round(sr / 100), a = Math.max(0, Math.round(T[w][0] * 100)), b = Math.min(Math.floor(x.length / F), Math.round(T[n][0] * 100) + 10), R = [];
    for (let i = a; i < b; i++) { let q = 0; for (let j = i * F; j < i * F + F; j++) q += x[j] * x[j]; R.push(Math.sqrt(q / F)); } if (R.length < 5) return 0; const thr = 0.1 * R.slice().sort((p, q) => q - p)[Math.floor(R.length / 10)]; let run = 0, best = 0; for (const r of R) { run = r < thr ? run + 1 : 0; if (run > best) best = run; } return best / 100; }
  const CUT = { back: 12, fwd: -4, mid: 4, w: 0 };   // four sheikhs, 1,167 words cut and heard again (Dec 31): a letter of the next word heard after 28 % of them, mostly the model's own guess at the edge; before, with 0.2 and 0.35 s left on each side, after 92 %
  // a red mistake is heard twice more: the same sound a little slower and lower, then a little faster and higher. The model's own slips change with
  // it, the reader's do not. Only what is judged wrong all three times stays red; the rest becomes "check", listed after the reading and never coloured.
  // (his report Dec 24, an ijaza holder told he had mistakes by the hundreds; 159 learners: false red 2.4 → 1.4 in 100 words, with echo 3.2 → 1.7, with
  // more echo and noise 4.7 → 2.0; the letter slips no longer red are all still listed.) A long ayah, which used to be heard once only, is heard again
  // around each red place: from three words before it to three words after it.
  // the early candidate (Tracker.early) heard twice more, a little slower and a little faster: true only if the same sound is heard wrong each time
  // the words a to b left out, as one slip over all of them (as riwaya.js, whole())
  const goneWords = (ay, e, a, b) => { const W = []; { let i = 0; for (const w of ay.u.split(' ')) { W.push([i, i + w.length]); i += w.length + 1; } } e.uth = [W[a][0], W[Math.min(b, W.length - 1)][1]]; e.words = b - a + 1; e.rules = []; return e; };
  const confirms = (ay, q, v) => !!v && (v.some(x => samePlace(ay, q.e, x)) || !!q.e.fin && !!v.tm.alts && v.tm.alts.some(x => x.why === q.e.alt && x.uth[0] === q.e.uth[0] && x.alt === q.e.altOf && x.m >= ALT_NOW[x.why] && x.gap <= ALT_GAP));   // fin: nothing of the ayah was heard after the word yet
  // are the words of the hole missing in this hearing too? Each sound laid beside its own: hardly any of them heard, and the words before and after rightly heard.
  // → null: they are there, or the place is not clear; else the frame where the first sound after them is heard, and how many sounds are missing
  const missing = (ay, q, o, vocab) => { const G = chunk(ay.p), dec = ctcGreedy(o.lp, o.T, o.V, vocab), P = chunk(dec.text), cs = []; { let k = 0; for (const x of P) { cs.push(k); k += x.length; } }
    const wd = []; { let w = 0, c = 0, k = 0; for (const x of G) { for (; c < ay.m[k]; c++) if (ay.u[c] === ' ') w++; wd.push(w); k += x.length; } } let a = 0; for (let i = 0; i < q.e.uth[0]; i++) if (ay.u[i] === ' ') a++; const b = a + (q.e.words || 1) - 1, h0 = wd.indexOf(a), h1 = wd.lastIndexOf(b) + 1; if (h0 < q.g0 || h1 >= q.g1) return null;
    // laid on the ayah without them, then what is heard in their place against them
    const n = h1 - h0, B = h0 - q.g0, ref = G.slice(q.g0, h0).concat(G.slice(h1, q.g1 + 25)).map(x => x[0]), pred = P.map(x => x[0]), t = i => dec.times[cs[i]], al = alignPrefix(ref, pred, true), hit = i => i >= 0 && i < al.k && al.pairs[i] >= 0 && pred[al.pairs[i]] === ref[i], cnt = (x, y) => { let c = 0; for (let i = x; i < y; i++) if (hit(i)) c++; return c; };
    if (cnt(B, B + 8) < Math.min(6, Math.max(3, 0.75 * (q.g1 - h1))) || B && cnt(Math.max(0, B - 4), B) < Math.min(3, B)) return null; let f = B, l = B - 1; while (!hit(f)) f++; while (l >= 0 && !hit(l)) l--; if (f > B + 3) return null;
    const p0 = l >= 0 ? al.pairs[l] + 1 : 0; const seg = pred.slice(p0, al.pairs[f]), hole = G.slice(h0, h1).map(x => x[0]), M = seg.length, C = [new Array(M + 1).fill(0)]; for (let i = 0; i < n; i++) { const c = C[i], d = [0]; for (let k = 1; k <= M; k++) d[k] = Math.max(d[k - 1], c[k], c[k - 1] + (seg[k - 1] === hole[i] ? 1 : 0)); C.push(d); }
    // of those words, some at the ends may have been said and not shown yet: the hole is what is left
    const H = new Map(); { let i = n, k = M; while (i > 0 && k > 0) { if (hole[i - 1] !== seg[k - 1] || C[i][k] !== C[i - 1][k - 1] + 1) { if (C[i][k] === C[i][k - 1]) k--; else i--; } else { i--; k--; const w = wd[h0 + i]; H.set(w, (H.get(w) || 0) + 1); } } } const len = w => wd.lastIndexOf(w) - wd.indexOf(w) + 1, said = w => (H.get(w) || 0) >= Math.max(1, 0.6 * len(w)); let x = a, y = b, back = 0; while (y >= x && said(y)) { back += len(y); y--; } while (x <= y && said(x)) x++; if (y < x) return null;
    // «ٱجْعَل لِّىٓ ءَايَةًۭ ۚ قَالَ ءَايَتُكَ» with «لي آية» left out: what was heard fits the words before the hole and the hole itself alike, so which of them were left out is not known yet
    { const g = pred.slice(Math.max(0, al.pairs[f] - n - 2), al.pairs[f]); let c = new Array(g.length + 1).fill(0); for (const v of hole) { const d = [0]; for (let k = 1; k <= g.length; k++) d[k] = Math.max(d[k - 1], c[k], c[k - 1] + (g[k - 1] === v ? 1 : 0)); c = d; } if (n >= 4 && c[g.length] >= 0.7 * n) return null; }
    let m = 0, z = 0; for (let w = x; w <= y; w++) { m += len(w); z += H.get(w) || 0; } if (m < 2 || z > (m < 4 ? 0 : Math.max(1, 0.34 * m))) return null; return { at: t(al.pairs[f]) - 5 * (f - B + back), n: m, a: x, b: y }; };
  // While he reads, words left out are told by their first word alone: how far the hole reaches is sure only at the ayah's end («رُسُلٌ مِّن قَبْلِى بِٱلْبَيِّنَـٰتِ» read «بالبينات من قبلي بالبينات» had three words marked and one was wrong),
  // red is never taken back, and a hidden word is not opened before its time. mergeTold: what was told, laid into the ayah's own judgement
  const firstWord = (ay, e) => { if (!(e.words > 1)) return e; let p = e.uth[0]; if (e.half) p = ay.u.indexOf(' ', p) + 1; let q = ay.u.indexOf(' ', p); if (q < 0) q = ay.u.length; return { ...e, uth: [p, q], words: 1 }; };   // half: more than half of its first word was heard, so it is the one after
  const mergeTold = (errs, T) => { const at = (x, e) => x.uth && x.uth[0] < Math.max(e.uth[1], e.uth[0] + 1) && Math.max(x.uth[1], x.uth[0] + 1) > e.uth[0];
    for (const e of T) { let i = errs.findIndex(x => at(x, e) && x.kind === e.kind); if (i < 0 && (e.gone || e.other)) { i = errs.findIndex(x => at(x, e) && x.sev === 'red'); if (i < 0) i = errs.findIndex(x => at(x, e)); } if (i >= 0) { errs[i].sev = 'red'; errs[i].early = 1; delete errs[i].once; } else errs.push({ ...e, sev: 'red' }); } return errs; };
  const samePlace = (ay, e, x) => { if (x.sev !== 'red' || !x.uth) return false; if (!(e.gone || e.other)) return x.kind === e.kind && x.uth[0] === e.uth[0] && (x.got || '') === (e.got || ''); const wd = i => { let w = 0; for (let j = 0; j < i; j++) if (ay.u[j] === ' ') w++; return w; }; return wd(x.uth[0]) === wd(e.uth[0]) && (e.gone ? !!x.gone : x.op === 'replace'); };   // a word left out, or another in its place: the same word again
  // words said, and lost by the model, are a voice before the first word heard, with no breath between: then nothing is told. on(i): is there a voice in frame i
  // The model writes a sound up to half a second after it begins, and a sound takes a tenth of a second at least
  const headSaid = (at, n, on, gap, late) => { let vo = 0; for (let i = at - 1, hush = 0; i >= 0 && hush < gap; i--) if (on(i)) { vo++; hush = 0; } else hush++; /* what is before a breath is the end of the ayah before */ return vo >= late + 3.5 * n; };
  async function sure(ay, q, run, vocab) { const G = chunk(ay.p), part = q.g1 < G.length ? sliceAyah(ay, q.g1) : ay, e = q.e;
    let was = null; const one = async r => { const o = await inferLong(stretch(q.audio, r), run); if (!q.e.gone) { const v = recheck(part, q.g0, o.lp, o.T, o.V, vocab, q.cut ?? null); if (v) q.T = wordTimes(part, q.g0, v.tm).map(t => t && t.map(x => x * r)); const cf=confirms(ay, q, v); window.__DL('   SURE',r,q.mend?'MEND':'',q.e.kind,q.e.uth+'',q.e.exp+'>'+q.e.got,cf,(v||[]).filter(e=>e.uth).map(e=>[e.sev,e.kind,e.uth+'',e.exp+'>'+e.got,e.weight]).join(' ; '),'alts',((v&&v.tm.alts)||[]).filter(x=>x.why==='farsh').map(x=>x.w+':'+x.m+'/'+x.gap).join()); return cf; } const M = missing(ay, q, o, vocab); if (!M || was && was.a !== M.a) return false; was = M; if (M.a) return true;
      const N = 320, at = Math.round(M.at * r), lv = []; for (let i = 0; (i + 1) * N <= q.audio.length; i++) { let s = 0; for (let j = i * N; j < (i + 1) * N; j++) s += q.audio[j] * q.audio[j]; lv.push(Math.sqrt(s / N)); }
      const af = lv.slice(Math.max(0, at)).sort((a, b) => a - b), md = af[af.length >> 1] || 0; return !headSaid(Math.min(at, lv.length), M.n, i => lv[i] > 0.3 * md, 13, 22); };
    if (!await one(0.93)) return false; const w1 = was; if (!await one(1.08)) return false; if (was) { goneWords(ay, q.e, was.a, Math.min(was.b, w1.b)); q.e.half = 0; q.w = was.a; } return true; }
  function stretch(audio, r) { const n = Math.floor(audio.length / r), z = new Float32Array(n); for (let i = 0; i < n; i++) { const q = i * r, a = Math.floor(q), f = q - a; z[i] = audio[a] * (1 - f) + (audio[a + 1] || 0) * f; } return z; }
  async function hearAgain(ay, g0, audio, r, run, vocab, cut, v) {
    if (audio.length <= 25 * SR) { const o = await inferLong(stretch(audio, r), run); return recheck(ay, g0, o.lp, o.T, o.V, vocab, cut); }
    const W = []; { let a = 0; for (const w of ay.u.split(' ')) { W.push([a, a + w.length]); a += w.length + 1; } } const at = p => { let i = 0; while (i < W.length - 1 && p > W[i][1]) i++; return i; };
    const t = v.wt || (v.wt = wordTimes(ay, g0, v.tm)), have = t.map((x, i) => x ? i : -1).filter(i => i >= 0); if (have.length < 8) return null;
    const lo = have[0], hi = have[have.length - 1], R = []; for (const e of v) if (e.sev === 'red' && e.uth) { const a = Math.max(lo, at(e.uth[0]) - 3), b = Math.min(hi, at(e.uth[1] - 1) + 3), L = R[R.length - 1]; if (L && a <= L[1] + 1) L[1] = Math.max(L[1], b); else R.push([a, b]); }
    const G = chunk(ay.p), st = [0]; G.forEach(g => st.push(st[st.length - 1] + g.length)); const out = [];
    for (let [a, b] of R) { while (a > lo && !t[a]) a--; while (b < hi && !t[b]) b++; const x0 = a === lo ? 0 : Math.max(0, t[a][0] - 0.12), x1 = b === hi ? audio.length / SR : t[b][1] + 0.25, z = audio.slice(Math.round(x0 * SR), Math.round(x1 * SR)); if (z.length < SR) continue;
      let ga = a === lo ? g0 : G.findIndex((g, i) => ay.m[st[i]] >= W[a][0]), gb = b === W.length - 1 ? G.length : G.findIndex((g, i) => ay.m[st[i]] >= W[b][1]); if (gb < 0) gb = G.length; if (ga < 0 || gb - ga < 4) continue;
      const o = await inferLong(stretch(z, r), run), w = recheck(gb < G.length ? sliceAyah(ay, gb) : ay, ga, o.lp, o.T, o.V, vocab, b === W.length - 1 ? cut : W[b][1] - 1); if (w) out.push(...w); }
    return out; }
  async function secondHearing(ay, g0, audio, o, run, vocab, cut) {
    const v = recheck(ay, g0, o.lp, o.T, o.V, vocab, cut); if (!v) return v; const red = () => v.some(e => e.sev === 'red' && e.uth), long = audio.length > 25 * SR;
    for (const r of [0.93, 1.08]) { if (!red()) break; let w = null; try { w = await hearAgain(ay, g0, audio, r, run, vocab, cut, v); } catch (e) { w = null; } if (!w) continue;
      for (const e of v) if (e.sev === 'red' && e.uth && !w.some(x => x.uth && (x.sev === 'red' || (long && e.kind === 'madd')) && x.uth[0] <= e.uth[1] + 1 && x.uth[1] >= e.uth[0] - 1)) { e.sev = 'yellow'; e.once = 1; } }
    return v;
  }
  root.Engine = { VERSION: 55, sure, confirms, missing, headSaid, firstWord, mergeTold, stretch, hearAgain, passes, mended, mendedSlips, saidTimes, pickPasses, onePass, look, leftAt, wentBack, keepSeams, wordTimes, nearTimes, wordCut, restAfter, CUT, capture, secondHearing, setBars, BAR, weigh, ctcScore, inferLong, Resampler, recheck, setAdapt, setPit, joinForms, setMadd, allowedOf, timing, timedLengths, dropStopForms, stopZones, setStops, harakat, canon, Stream, Tracker, Locator, alignPrefix, subAyah, forcedAlign, verify, LiveMel, cutPoint, sliceAyah, explainLive, logMel, prepareInput, ctcGreedy, setAlphabet, chunk, opcodes, explain, KIND, ALLOWED };
})(typeof window !== 'undefined' ? window : globalThis);
