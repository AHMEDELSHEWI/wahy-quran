// what stands behind the reader: a hall (echo, a fan) or people? measures of the sound itself, condition by condition, beside how alike the two engines hear
'use strict'; const L = require('./cond'), { fs } = L; const [sh, of] = process.argv.slice(2).map(Number); require('../musahhih/hams.js'); const P = globalThis.Hams.pair, AB = globalThis.Hams.above;
const q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))]; }, sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
function feats(d, T) { const lo = 42, hi = T - 42, B = 14, G = []; if (hi - lo < 120) return null; // 14 groups of 4 bands, 80 ms means, in dB
  for (let t = lo; t + 8 <= hi; t += 8) { const v = []; for (let b = 0; b < B; b++) { let s = 0; for (let m = 4 + b * 4; m < 8 + b * 4; m++) for (let k = 0; k < 8; k++) s += d[m * T + t + k]; v.push(40 * s / 32); } G.push(v); }
  const e = G.map(v => v.reduce((x, y) => x + y, 0) / B), c = q(e, .3), low = G.filter((v, i) => e[i] <= c), f = {};
  f.shape = [...Array(B).keys()].reduce((s, b) => s + sd(low.map(v => v[b])), 0) / B;                                  // how much each group moves in the quiet moments
  f.tilt = [...Array(B).keys()].reduce((s, b) => s + sd(low.map(v => v[b] - v.reduce((x, y) => x + y, 0) / B)), 0) / B; // the same, loudness taken out
  f.floor = [...Array(B).keys()].reduce((s, b) => { const z = G.map(v => v[b]); return s + q(z, .2) - q(z, .03); }, 0) / B; // how flat the floor of each group is
  f.top = [...Array(4).keys()].reduce((s, i) => { const z = G.map(v => v[B - 1 - i]); return s + q(z, .4) - q(z, .05); }, 0) / 4;
  f.flux = (() => { let s = 0, n = 0; for (let i = 1; i < G.length; i++) if (e[i] <= c && e[i - 1] <= c) { s += G[i].reduce((x, y, b) => x + Math.abs(y - G[i - 1][b]), 0) / B; n++; } return n ? s / n : 0; })();
  f.fall = (() => { const z = []; for (let i = 2; i < e.length; i++) z.push(e[i - 2] - e[i]); return q(z, .9); })();       // how fast the sound falls after a letter
  f.rise = (() => { const z = []; for (let i = 2; i < e.length; i++) z.push(e[i] - e[i - 2]); return q(z, .9); })(); return f; }
(async () => { const E = L.prep(L.engine(L.M + '/engine.js')), R1 = await L.model('old'), R2 = await L.model('int8'), out = fs.createWriteStream(process.env.OUT + '/still-' + sh + '.jsonl'); let n = 0;
  const C = ['clean', 'rev250+fan12', 'at45+bab10', 'at45+bab5', 'at45+talk5', 'at45+talk10', 'at45+rec10', 'at45+rec5', 'at45+n10'];
  for (const [set, k] of [['ea:Ghamadi_40kbps', 16], ['ea:Muhammad_Jibreel_64kbps', 16], ['ea:Husary_64kbps', 16], ['qdat', 80]]) for (const it of await L.setItems(E, set, k, i => i % of === sh)) { n++; let x; try { x = await it.load(); } catch (e) { console.log(e.message); continue; }
    for (const c of C) { const y = L.condition(x, c, n), a = E.prepareInput(y.slice(0, 30 * 16000)); R1.riw = R2.riw = 0; const f = feats(a.data, a.T), ab = AB(a.data, a.T), o = await R1(a.data.slice(), a.T), h = await R2(a.data.slice(), a.T); out.write(JSON.stringify(Object.assign({ set, c, ab }, P(o, h), f)) + '\n'); } } out.end(() => process.exit(0)); })();
