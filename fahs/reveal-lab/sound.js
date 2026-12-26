// a recitation put together from real recordings: which words are said and when is known, because each piece is cut from an ayah read alone
'use strict'; globalThis.addEventListener = globalThis.addEventListener || (() => {});
const L = require('/tmp/sl/engine-lab/lib'), J = require('/tmp/sl/engine-lab/judge'), { D, idx, SR } = L;
// where each word lies in the ayah read alone: [start, end] in samples
async function times(E, ay, x, run) { const o = await E.inferLong(x, run), tm = E.timing(ay, o.lp, o.T, o.V, D.vocab); if (!tm) return null; const W = J.words(ay), T = W.map(() => null);
  tm.groups.forEach((g, k) => { const w = J.wix(W, { uth: [ay.m[tm.gStart[k]]] }), on = tm.onset(k); if (on < 0) return; const a = Math.max(0, on * 320 - 6400), b = Math.max(a, (on + tm.dur(k)) * 320 - 6400); if (!T[w]) T[w] = [a, b]; else T[w][1] = b; });
  // the last word: until the sound falls silent
  return T.map(t => t && [Math.round(t[0]), Math.round(Math.min(x.length, t[1]))]); }
// steps: 's:a' the whole ayah | 's:a@i-j' its words i..j (from 1) | '~2' two seconds of silence
async function build(E, set, steps, run) { const parts = [], said = []; let n = 0; const add = x => { parts.push(x); n += x.length; }; const C = new Map(); add(new Float32Array(0.4 * SR));
  for (const st of steps) { if (st[0] === '~') { add(new Float32Array(Math.round(+st.slice(1) * SR))); continue; }
    const m = /^(\d+):(\d+)(?:@(\d+)-(\d+))?(?:%(.+))?$/.exec(st), from = m[5] || set, k = m[1] + ':' + m[2], ay = idx[k]; const ck = from + ' ' + k; if (!C.has(ck)) { const it = (await L.setItems(E, from + ':' + m[1] + '.' + m[2] + '-' + m[2], 0, () => true))[0], x = await it.load(); C.set(ck, { x, T: await times(E, ay, x, run) }); }
    const { x, T } = C.get(ck), nW = T.length, i = m[3] ? +m[3] - 1 : 0, j = m[4] ? Math.min(nW, +m[4]) - 1 : nW - 1; const a = i ? (T[i] || T.slice(i).find(Boolean))[0] : 0, b = j < nW - 1 ? (T[j] || [0, 0])[1] : x.length;
    for (let w = i; w <= j; w++) if (T[w]) said.push({ k, w, t0: (n + T[w][0] - a) / SR, t1: (n + Math.min(T[w][1], b) - a) / SR }); else said.push({ k, w, t0: null, t1: null });
    const y = x.slice(a, b), f = 160; if (i) for (let q = 0; q < f; q++) y[q] *= q / f; if (j < nW - 1) for (let q = 0; q < f; q++) y[y.length - 1 - q] *= q / f; add(y); if (j === nW - 1) add(new Float32Array(0.35 * SR)); }
  add(new Float32Array(1.5 * SR)); const all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } return { x: all, said, sec: n / SR }; }
// vis: [[time, key, word], …] in the order they came on the screen (gone = taken off again). What was shown before it was read, or never read?
function score(said, vis, gone) { const first = new Map(); for (const [t, k, w] of vis) { const q = k + ':' + w; if (!first.has(q)) first.set(q, t); } const r = { said: 0, shown: first.size, unread: [], early: [], missed: [], late: [] }, S = new Map(); for (const s of said) { const q = s.k + ':' + s.w; if (!S.has(q)) S.set(q, s); }
  for (const [q, t] of first) { const s = S.get(q); if (!s) r.unread.push(q); else if (s.t0 != null && t < s.t0 + 0.3 * (s.t1 - s.t0) - 0.1) r.early.push(q + ' ' + (t - s.t0).toFixed(1)); else if (s.t1 != null) r.late.push(+(t - s.t1).toFixed(2)); }
  for (const [q] of S) { r.said++; if (!first.has(q)) r.missed.push(q); } r.late.sort((a, b) => a - b); const z = p => r.late.length ? r.late[Math.min(r.late.length - 1, Math.floor(p * r.late.length))] : null; r.d50 = z(.5); r.d90 = z(.9); r.d99 = z(.99); r.gone = (gone || []).length; delete r.late; return r; }
module.exports = { L, J, build, score };
