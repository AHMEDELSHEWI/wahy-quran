/* مُصحِّح التلاوة — engine (mel features, CTC decode, error explanation). Port of quran-transcript explain_error core (MIT). */
(function (root) {
  'use strict';
  const SR = 16000, NFFT = 400, HOP = 160, NMEL = 80;
  // ---------- log-mel (Whisper / faster-whisper style) ----------
  function hzToMel(f) { const fsp = 200 / 3; if (f < 1000) return f / fsp; return 15 + Math.log(f / 1000) / (Math.log(6.4) / 27); }
  function melToHz(m) { const fsp = 200 / 3; if (m < 15) return m * fsp; return 1000 * Math.exp((Math.log(6.4) / 27) * (m - 15)); }
  let _filters = null, _cos = null, _sin = null, _win = null;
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
    if (_cos) return;
    const nb = NFFT / 2 + 1;
    _cos = new Float32Array(nb * NFFT); _sin = new Float32Array(nb * NFFT); _win = new Float32Array(NFFT);
    for (let n = 0; n < NFFT; n++) _win[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / NFFT);
    for (let k = 0; k < nb; k++) for (let n = 0; n < NFFT; n++) {
      const a = 2 * Math.PI * k * n / NFFT; _cos[k * NFFT + n] = Math.cos(a); _sin[k * NFFT + n] = Math.sin(a);
    }
  }
  function logMel(x) {
    tables(); const W = melFilters(), nb = NFFT / 2 + 1, pad = NFFT / 2;
    const L = x.length, P = new Float32Array(L + 2 * pad);
    for (let i = 0; i < P.length; i++) { let j = i - pad; if (j < 0) j = -j; if (j >= L) j = 2 * (L - 1) - j; P[i] = x[Math.max(0, Math.min(L - 1, j))]; }
    const nFrames = 1 + Math.floor((P.length - NFFT) / HOP) - 1; // drop last frame
    const out = new Float32Array(NMEL * nFrames), fr = new Float32Array(NFFT), pw = new Float32Array(nb);
    let mx = -Infinity;
    for (let t = 0; t < nFrames; t++) {
      const o = t * HOP;
      for (let n = 0; n < NFFT; n++) fr[n] = P[o + n] * _win[n];
      for (let k = 0; k < nb; k++) {
        let re = 0, im = 0; const b = k * NFFT;
        for (let n = 0; n < NFFT; n++) { re += fr[n] * _cos[b + n]; im -= fr[n] * _sin[b + n]; }
        pw[k] = re * re + im * im;
      }
      for (let m = 0; m < NMEL; m++) {
        let s = 0; const b = m * nb;
        for (let k = 0; k < nb; k++) s += W[b + k] * pw[k];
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
    return { text: s, probs, times };
  }
  // ---------- explanation ----------
  let CHUNK = null, HARAKAT = '', RESID = '';
  function setAlphabet(chunkRe, harakat, resid) { CHUNK = new RegExp(chunkRe, 'gu'); HARAKAT = harakat; RESID = resid; }
  function chunk(s) { CHUNK.lastIndex = 0; return s.match(CHUNK) || []; }
  // Levenshtein opcodes (equal/replace/insert/delete) on arrays, mimicking python-Levenshtein ordering
  function opcodes(a, b) {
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
    return ops.reverse();
  }
  // rule kinds: madd | leen | ghunnah | full (idgham kamel / tashdeed) | match | desc
  const KIND = { 1: 'madd', 2: 'madd', 3: 'madd', 4: 'madd', 5: 'madd', 6: 'leen', 7: 'madd', 13: 'match', 14: 'ghunnah', 15: 'ghunnah', 16: 'ghunnah', 17: 'match', 18: 'ghunnah', 19: 'ghunnah', 20: 'ghunnah', 21: 'ghunnah', 22: 'full', 25: 'full', 28: 'match', 29: 'match' };
  // allowed madd counts for Hafs from al-Shatibiyya (golden first)
  const ALLOWED = { 1: [2], 2: [6], 3: [2], 4: [4, 5], 5: [4, 5, 6], 6: [2, 4, 6], 7: [2, 4, 6] };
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
    const al = opcodes(ref.map(g => g[0]), pred.map(g => g[0]));
    let rs = 0, re = 0;
    const startOf = []; { let s = 0; for (const g of ref) { startOf.push(s); s += g.length; } startOf.push(s); }
    for (const [op, ri, pj] of al) {
      const r = ref[ri] || '', p = pred[pj] || '', conf = gConf[pj] ?? 1;
      let uth;
      if (op !== 'insert') { const a = startOf[ri], b = startOf[ri + 1]; uth = [map[a], map[b - 1] + 1]; }
      else { const a = Math.min(startOf[ri], ay.p.length - 1); uth = [map[a], map[a]]; }
      const R = op !== 'insert' ? (rules[ri] || []) : [];
      const named = R.filter(x => KIND[x[0]]);
      if (op === 'insert') { errs.push({ uth, kind: 'insert', exp: '', got: p, conf }); continue; }
      if (op === 'delete') { errs.push({ uth, kind: 'delete', exp: r, got: '', rules: R, conf: 1 }); continue; }
      if (op === 'replace') { errs.push({ uth, kind: named.length ? 'tajweed' : 'letter', exp: r, got: p, rules: R, conf }); continue; }
      if (r === p) continue;
      const rl = r[r.length - 1], pl = p[p.length - 1];
      const hErr = (HARAKAT.includes(rl) && rl !== pl);
      if (R.length) {
        for (const [t, gl] of named) {
          const k = KIND[t];
          if (k === 'match') { errs.push({ uth, kind: 'tajweed', exp: r, got: p, rules: [[t, gl]], conf }); continue; }
          const v = countRule(k, r, p);
          if (k === 'madd' || k === 'leen') {
            const al2 = ALLOWED[t] || [gl];
            if (!al2.includes(v)) { const d = Math.min(...al2.map(a => Math.abs(a - v))); errs.push({ uth, kind: 'madd', exp: r, got: p, rules: [[t, gl]], expLen: al2, predLen: v, sev: d >= 2 ? 'red' : 'yellow', conf }); }
          } else if (v !== gl) {
            errs.push({ uth, kind: k === 'ghunnah' ? 'ghunnah' : 'shadda', exp: r, got: p, rules: [[t, gl]], expLen: [gl], predLen: v, sev: (k === 'ghunnah' && v > gl / 2 && v < gl) ? 'yellow' : (v > gl ? 'yellow' : 'red'), conf });
          }
        }
        if (hErr) errs.push({ uth, kind: 'haraka', exp: r, got: p, expH: tashkeelName(rl), gotH: tashkeelName(pl), conf });
      } else if (hErr || (HARAKAT.includes(pl) && !HARAKAT.includes(rl))) {
        errs.push({ uth, kind: 'haraka', exp: r, got: p, expH: tashkeelName(rl), gotH: tashkeelName(pl), conf });
      } else if (RESID.includes(rl)) {
        // special marks (imala, sakt...) not judged yet
      } else {
        errs.push({ uth, kind: 'letter', exp: r, got: p, conf });
      }
    }
    for (const e of errs) { if (!e.sev) e.sev = e.conf < 0.5 ? 'yellow' : 'red'; else if (e.conf < 0.5 && e.sev === 'red') e.sev = 'yellow'; }
    return errs;
  }

  // ---------- live streaming ----------
  // Incremental log-mel over S = 0.4s zeros + audio. Raw log10 frames are cached; tail frames
  // (end of speech + 0.4s zeros) are recomputed at every inference.
  function frameLog(P, o, W, fr, pw) {
    const nb = NFFT / 2 + 1, col = new Float32Array(NMEL);
    for (let n = 0; n < NFFT; n++) fr[n] = P(o + n) * _win[n];
    for (let k = 0; k < nb; k++) {
      let re = 0, im = 0; const b = k * NFFT;
      for (let n = 0; n < NFFT; n++) { re += fr[n] * _cos[b + n]; im -= fr[n] * _sin[b + n]; }
      pw[k] = re * re + im * im;
    }
    for (let m = 0; m < NMEL; m++) { let s = 0; const b = m * nb; for (let k = 0; k < nb; k++) s += W[b + k] * pw[k]; col[m] = Math.log10(Math.max(s, 1e-10)); }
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
    return { s: ay.s, a: ay.a, u: ay.u, p: ay.p.slice(0, L), m: ay.m.slice(0, L), r: ay.r.slice(0, k) };
  }
  // live explanation: judge only what has been read, and hold back the last groups (still being spoken)
  function explainLive(ay, predText, probs, final) {
    const ref = chunk(ay.p), pred = chunk(predText);
    if (!pred.length) return { errs: [], k: 0, total: ref.length, upto: 0 };
    const { k } = cutPoint(ref.map(x => x[0]), pred.map(x => x[0]));
    if (!k) return { errs: [], k: 0, total: ref.length, upto: 0 };
    const part = sliceAyah(ay, k);
    let errs = explain(part, predText, probs);
    let upto = part.m.length ? part.m[part.m.length - 1] + 1 : 0;
    if (!final) {
      const hold = sliceAyah(ay, Math.max(0, k - 2)); const lim = hold.m.length ? hold.m[hold.m.length - 1] + 1 : 0;
      errs = errs.filter(e => e.uth[1] <= lim && !(e.kind === 'insert' && e.uth[0] >= lim));
      upto = lim;
    }
    return { errs, k, total: ref.length, upto };
  }
  root.Engine = { LiveMel, cutPoint, sliceAyah, explainLive, logMel, prepareInput, ctcGreedy, setAlphabet, chunk, opcodes, explain, KIND, ALLOWED };
})(typeof window !== 'undefined' ? window : globalThis);
