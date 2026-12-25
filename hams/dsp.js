// Whisper made from a voiced recitation: the voicing is taken out and the spectrum kept. A made-up whisper, not a real one.
'use strict';
const SR = 16000, N = 512, H = 80, W = 400, B = N / 2 + 1;
const cos = new Float64Array(N), sin = new Float64Array(N); for (let i = 0; i < N; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); }
const rev = new Uint16Array(N); { const b = Math.log2(N); for (let i = 0; i < N; i++) { let r = 0; for (let j = 0; j < b; j++) r |= ((i >> j) & 1) << (b - 1 - j); rev[i] = r; } }
function fft(re, im, inv) { for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const c = cos[k * st], q = inv ? sin[k * st] : -sin[k * st], a = i + k, b = a + h, xr = re[b] * c - im[b] * q, xi = re[b] * q + im[b] * c; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  if (inv) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; } }
const win = new Float32Array(W); for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W);
function rng(seed) { let s = (seed * 2654435761 + 12345) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function gauss(r) { let q = null; return () => { if (q != null) { const z = q; q = null; return z; } const u = Math.sqrt(-2 * Math.log(r() + 1e-12)), v = 2 * Math.PI * r(); q = u * Math.sin(v); return u * Math.cos(v); }; }
// how voiced each 5 ms frame is (0..1): the height of the pitch peak in the autocorrelation
function voicing(x) { const nf = Math.floor(x.length / H), v = new Float32Array(nf), e = new Float32Array(nf), F = 640;
  const re = new Float64Array(N), LO = 40, HI = 250;
  // low-passed and decimated by 2 for speed
  const y = new Float32Array(x.length >> 1); { let a = 0; for (let i = 0; i < y.length; i++) { y[i] = (x[2 * i] + x[2 * i + 1]) / 2; } }
  const F2 = F >> 1, l0 = LO >> 1, l1 = HI >> 1;
  for (let t = 0; t < nf; t++) { const c = (t * H) >> 1, a = Math.max(0, Math.min(y.length - F2 - l1, c - (F2 >> 1))); let s0 = 1e-9; for (let i = 0; i < F2; i++) s0 += y[a + i] * y[a + i]; e[t] = Math.sqrt(s0 / F2); if (t & 1) continue; let best = 0; for (let l = l0; l <= l1; l++) { let s = 0, q = 1e-9; for (let i = 0; i < F2; i += 2) { s += y[a + i] * y[a + i + l]; q += y[a + i + l] * y[a + i + l]; } const n = 2 * s / Math.sqrt(s0 * 2 * q); if (n > best) best = n; } v[t] = Math.max(0, Math.min(1, (best - 0.35) / 0.3)); }
  for (let t = 1; t < nf; t += 2) v[t] = (v[t - 1] + (t + 1 < nf ? v[t + 1] : v[t - 1])) / 2;
  const mx = Math.max(...e); for (let t = 0; t < nf; t++) if (e[t] < mx * 0.003) v[t] = 0;
  return { v, e, nf }; }
// o: drop = dB taken from voiced sounds against unvoiced ones; tilt: low part lost; warp: F1 and F2 a little higher
function whisper(x, seed, o) { o = Object.assign({ drop: 14, low: 18, warp: 1.12, smooth: 400, tilt: 3, top: 6 }, o || {}); const { v } = voicing(x), g = gauss(rng(seed + 1)), L = x.length, y = new Float32Array(L), w = new Float32Array(L) , re = new Float64Array(N), im = new Float64Array(N), lg = new Float64Array(N), li = new Float64Array(N), nz = new Float32Array(L + W); for (let i = 0; i < nz.length; i++) nz[i] = g();
  const G = new Float64Array(B); for (let k = 0; k < B; k++) { const f = k * SR / N; G[k] = -o.low / (1 + Math.pow(f / 700, 2)) + Math.min(o.top, Math.max(0, o.tilt * Math.log2(Math.max(f, 1) / 1500))) - o.drop; }
  const src = new Float64Array(B); for (let k = 0; k < B; k++) { const f = k * SR / N, z = f < 2500 ? 1 / o.warp : 1 / o.warp + (1 - 1 / o.warp) * Math.min(1, (f - 2500) / 2500); src[k] = k * z; }
  const env = new Float64Array(B), en2 = new Float64Array(B), hw = Math.max(1, Math.round(o.smooth / 2 / (SR / N)));
  for (let t = 0; t * H < L; t++) { const o0 = t * H - (W >> 1), vv = v[Math.min(v.length - 1, t)] || 0; const mix = (sgn, buf, gain) => { };
    // unvoiced part: the sound itself; voiced part: noise with the sound's envelope
    re.fill(0); im.fill(0); for (let i = 0; i < W; i++) { const j = o0 + i; re[i] = j >= 0 && j < L ? x[j] * win[i] : 0; } 
    if (vv <= 0) { for (let i = 0; i < W; i++) { const j = o0 + i; if (j >= 0 && j < L) { y[j] += re[i] * win[i]; w[j] += win[i] * win[i]; } } continue; }
    const keep = Float64Array.from(re.subarray(0, W)); fft(re, im); for (let k = 0; k < N; k++) { lg[k] = Math.log(re[k] * re[k] + im[k] * im[k] + 1e-12); li[k] = 0; } fft(lg, li, true); for (let k = 0; k < N; k++) { const q = Math.min(k, N - k); lg[k] *= q < 36 ? 1 : q < 48 ? (48 - q) / 12 : 0; li[k] = 0; } fft(lg, li); for (let k = 0; k < B; k++) env[k] = Math.exp(lg[k] / 2);
    for (let k = 0; k < B; k++) { let s = 0, n = 0; for (let d = -hw; d <= hw; d++) { const j = Math.abs(k + d); if (j >= B) continue; const q = 1 - Math.abs(d) / (hw + 1); s += q * env[j]; n += q; } en2[k] = s / n; }
    re.fill(0); im.fill(0); for (let i = 0; i < W; i++) { const j = o0 + i; re[i] = nz[Math.max(0, j)] * win[i]; } fft(re, im);
    // the envelope of a windowed periodic sound and of windowed noise are brought to the same energy
    let e0 = 0, e1 = 0; for (let k = 0; k < B; k++) { e0 += env[k] * env[k]; const q = Math.min(B - 1, src[k]), a = Math.floor(q), f = q - a, E = en2[a] * (1 - f) + (en2[a + 1] || en2[a]) * f; lg[k] = E; const p = (re[k] * re[k] + im[k] * im[k]); e1 += E * E * p; } const nrm = Math.sqrt(e0 / (e1 + 1e-20));
    for (let k = 0; k < B; k++) { const z = lg[k] * nrm * Math.pow(10, G[k] / 20) ; re[k] *= z; im[k] *= z; if (k && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; } } im[0] = im[N / 2] = 0; fft(re, im, true);
    for (let i = 0; i < W; i++) { const j = o0 + i; if (j < 0 || j >= L) continue; y[j] += (Math.sqrt(vv) * re[i] * 1 + (vv < 1 ? (1 - vv) * keep[i] : 0)) * win[i]; w[j] += win[i] * win[i]; } }
  for (let i = 0; i < L; i++) y[i] /= Math.max(w[i], 0.3); return y; }
module.exports = { SR, whisper, voicing, fft, rng, gauss, N, H, W, B, win };
