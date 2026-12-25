// more conditions for the lab: a whisper, a low voice, people talking around, and what the microphone path does about them
'use strict'; const L = require('../engine-lab/lib'), { fs } = L, D = require('./dsp'), base = L.condition, SR = 16000;
const rd = f => { const b = fs.readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
let TK = null; const talk = i => { const d = L.CACHE + '/talk'; if (!TK) TK = fs.readdirSync(d).filter(f => /^t\d/.test(f)).sort(); return rd(d + '/' + TK[i % TK.length]); };
const level = x => { const r = [], F = 320; for (let i = 0; i + F <= x.length; i += F) { let q = 0; for (let j = i; j < i + F; j++) q += x[j] * x[j]; r.push(q / F); } r.sort((a, b) => a - b); const c = r.slice(r.length >> 1); return Math.sqrt(c.reduce((a, b) => a + b, 0) / Math.max(1, c.length)) || 1e-4; };
function around(kind, n, seed) { const r = D.rng(seed + 77), y = new Float32Array(n), K = kind === 'bab' ? 6 : 1; for (let k = 0; k < K; k++) { if (kind === 'rec') { const z = rd(L.CACHE + '/talk/rec.f32'), o = Math.floor(r() * z.length); for (let i = 0; i < n; i++) y[i] += z[(o + i) % z.length]; continue; } let i = 0; while (i < n) { const z = talk(Math.floor(r() * 997)), g = 1 / level(z), o = i ? 0 : Math.floor(r() * z.length * 0.6); for (let j = o; j < z.length && i < n; j++, i++) y[i] += z[j] * g; } } return y; }
const PROC = {}; L.PROC = PROC;
L.condition = (x, cond, seed) => { if (!cond || cond === 'clean') return x; let y = x, m, L0 = null; for (const c of cond.split('+')) {
    if (m = /^whis(\w*)$/.exec(c)) y = D.whisper(y, seed + 5, { '': {}, R: { drop: 1, low: 23, warp: 1.08, smooth: 250, tilt: 1.2, top: 3 }, S: { drop: 7, low: 23, warp: 1.12, smooth: 300, tilt: 1.2, top: 3 }, L: { drop: 8, low: 12, warp: 1.06 }, H: { drop: 20, low: 24, warp: 1.18 } }[m[1]]);
    else if (m = /^(talk|bab|rec)(-?\d+)$/.exec(c)) { const l = level(y), z = around(m[1], y.length, seed), g = l / level(z) / Math.pow(10, m[2] / 20); y = y.slice(0); for (let i = 0; i < y.length; i++) y[i] += g * z[i]; }
    else if (m = /^self(\d+)$/.exec(c)) { const g = D.gauss(D.rng(seed + 9)), a = Math.pow(10, -m[1] / 20); y = y.slice(0); for (let i = 0; i < y.length; i++) y[i] += a * g(); }
    else if (m = /^at(\d+)$/.exec(c)) { const g = Math.pow(10, -m[1] / 20) / level(y); y = y.map(v => v * g); }
    else if (m = /^P(\w+)$/.exec(c)) y = PROC[m[1]](y);
    else y = base(y, c, seed); } return y; };
L.levelOf = level; module.exports = L;
// ROUTE=1: both engines as the program uses them (musahhih/hams.js): the one of before is model-old, the taught one stands in the place of model-int8
if (process.env.ROUTE) { require('../musahhih/hams.js'); const one = L.model; L.model = async kind => { if (kind === 'old') return one(kind); const A = await one('old'), B = await one('int8'), R = globalThis.Hams.router(); const run = async (d, T) => { A.riw = B.riw = run.riw; const q = R.need(); let a = null, b = null; if (q !== 'voice') b = await B(d.slice(), T); if (q !== 'ear') a = await A(d.slice(), T); run.ears = (run.ears || 0) + (R.st.ear ? 1 : 0); run.n = (run.n || 0) + 1; return R.pick(a, b, d, T); }; run.riw = 0; run.fresh = () => R.fresh(); run.st = R.st; return run; }; }
