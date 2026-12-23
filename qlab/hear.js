// Hears whole surahs of sheikhs in every riwaya with the program's own model, cuts them into ayat, and writes the model's output
// for each ayah (and for the same ayah with one long madd cut short, or one word left out), so that the judging can be studied apart.
// Recordings are read from their own public addresses at run time, used once and removed.
'use strict';
globalThis.addEventListener = globalThis.addEventListener || (() => {});
const L = require('../engine-lab/lib'), { fs, D, idx, SR, M } = L, zlib = require('zlib'), path = require('path');
const rf = globalThis.fetch; globalThis.fetch = (u, o) => /^https?:/.test(u) ? rf(u, { signal: AbortSignal.timeout(600000), ...o }) : Promise.resolve(new Response(fs.readFileSync(M + '/' + String(u).split('?')[0])));
const [sh, of] = process.argv.slice(2).map(Number), cfg = JSON.parse(fs.readFileSync(__dirname + '/config.json'));
const URL_ = (src, s) => { const [k, v] = src.split('='); return k === 'tb' ? 'https://storage.cms.itqan.dev/media/uploads/assets/' + v + '/recitations/' + L.p3(s) + '.mp3' : 'https://cdn.mp3quran.net/audio/' + v + '/' + L.p3(s) + '.mp3'; };
// letters heard against letters written, along a band; gives for each written letter the heard one that matches it
function band(a, b, W) { const n = a.length, m = b.length, w = 2 * W + 1, bp = new Uint8Array((n + 1) * w); let p = new Int32Array(w).fill(1e9), c = new Int32Array(w); const off = i => Math.round(i * m / n) - W;
  for (let j = 0; j < w; j++) { const y = off(0) + j; if (y >= 0) { p[j] = 0; } }   // free start
  for (let i = 1; i <= n; i++) { const o = off(i), po = off(i - 1); c.fill(1e9); for (let j = 0; j < w; j++) { const y = o + j; if (y < 0 || y > m) continue; let v = 1e9, d = 0; const q = y - po; if (q >= 0 && q < w && p[q] + 1 < v) { v = p[q] + 1; d = 1; } if (y > 0 && q - 1 >= 0 && q - 1 < w) { const z = p[q - 1] + (a[i - 1] === b[y - 1] ? 0 : 1); if (z <= v) { v = z; d = 2; } } if (y > 0 && j > 0 && c[j - 1] + 1 < v) { v = c[j - 1] + 1; d = 3; } c[j] = v; bp[i * w + j] = d; } [p, c] = [c, p]; }
  let best = 0; for (let j = 0; j < w; j++) if (p[j] < p[best]) best = j; let i = n, y = off(n) + best; const mt = new Int32Array(n).fill(-1);
  while (i > 0) { const j = y - off(i), d = bp[i * w + j]; if (d === 2) { if (a[i - 1] === b[y - 1]) mt[i - 1] = y - 1; i--; y--; } else if (d === 1) i--; else if (d === 3) y--; else break; }
  return { mt, cost: p[best] / n }; }
(async () => { const E = L.prep(L.engine(M + '/engine.js')); globalThis.Engine = E; require(M + '/riwaya.js'); const RX = globalThis.RiwX; await RX.ready();
  const run = await L.model('int8'), out = zlib.createGzip({ level: 9 }), f = fs.createWriteStream(process.env.OUT + '/q-' + sh + '.jsonl.gz'); out.pipe(f); const w = o => out.write(JSON.stringify(o) + '\n');
  const jobs = []; for (const j of cfg.jobs) for (const s of j.surahs || []) jobs.push({ ...j, s }); for (const j of cfg.jobs) for (const s of Object.keys(j.only || {})) jobs.push({ ...j, s: +s, pick: new Set(j.only[s]) });
  const SZ = s => D.ayat.reduce((z, a) => z + (a.s === s ? a.p.length : 0), 0); jobs.sort((a, b) => SZ(b.s) - SZ(a.s)); const load = Array(of).fill(0), mine = []; for (const j of jobs) { let k = 0; for (let i = 1; i < of; i++) if (load[i] < load[k]) k = i; load[k] += SZ(j.s); if (k === sh) mine.push(j); }
  const T0 = Date.now();
  for (const j of mine) { const tag = j.id + ':' + j.s; try {
      const file = await L.dl(URL_(j.src, j.s), 'tmp-' + sh + '.mp3'); const x = L.pcm(file); fs.unlinkSync(file); run.riw = j.riw === 'warsh' ? 1 : 0;
      const dec = { t: [], c: [] }, step = 600 * SR; for (let o = 0; o < x.length; o += step) { const r = await E.inferLong(x.subarray(o, Math.min(x.length, o + step)), run), g = E.ctcGreedy(r.lp, r.T, r.V, D.vocab), base = o / SR; [...g.text].forEach((c, i) => { dec.c.push(c); dec.t.push(base + (g.times[i] * 0.02 - 0.4)); }); }
      RX.apply(j.riw, D.ayat); RX.setKey(j.riw); const ay = D.ayat.filter(a => a.s === j.s), ref = [], own = []; ay.forEach((a, k) => { for (const c of a.p.replace(/ /g, '')) { ref.push(c); own.push(k); } });
      const { mt, cost } = band(ref, dec.c, 900); const st = ay.map(() => null), en = ay.map(() => null), hit = ay.map(() => 0), tot = ay.map(() => 0); ref.forEach((c, i) => { const k = own[i]; tot[k]++; if (mt[i] >= 0) { hit[k]++; const t = dec.t[mt[i]]; if (st[k] == null) st[k] = t; en[k] = t; } });
      w({ surah: tag, sec: Math.round(x.length / SR), cost: +cost.toFixed(3), ayat: ay.length });
      // the quietest place between two ayat
      const F = 320, nf = Math.floor(x.length / F), R = new Float32Array(nf); for (let i = 0; i < nf; i++) { let q = 0; for (let z = i * F; z < i * F + F; z++) q += x[z] * x[z]; R[i] = Math.sqrt(q / F); }
      const quiet = (a, b) => { let i0 = Math.max(0, Math.floor(a / 0.02)), i1 = Math.min(nf - 1, Math.ceil(b / 0.02)), bi = i0, bv = 1e9; for (let i = i0; i <= i1; i++) { let v = 0; for (let z = -5; z <= 5; z++) v += R[Math.max(0, Math.min(nf - 1, i + z))]; if (v < bv) { bv = v; bi = i; } } return bi * 0.02; };
      for (let k = 0; k < ay.length; k++) { const a = ay[k]; if (j.pick && !j.pick.has(a.a)) continue; if (st[k] == null || hit[k] < 0.6 * tot[k]) { w({ miss: tag + ':' + a.a, hit: +(hit[k] / tot[k]).toFixed(2) }); continue; }
        const pe = k ? en[k - 1] : null, ns = k + 1 < ay.length ? st[k + 1] : null; const c0 = pe != null && st[k] - pe < 6 ? quiet(pe + 0.1, st[k]) : Math.max(0, st[k] - 0.4), c1 = ns != null && ns - en[k] < 6 ? quiet(en[k] + 0.1, ns) : Math.min(x.length / SR, en[k] + 1.2);
        if (c1 - c0 > (cfg.max || 55) || c1 - c0 < 0.8) { w({ skip: tag + ':' + a.a, sec: +(c1 - c0).toFixed(1) }); continue; }
        const y = x.slice(Math.round(c0 * SR), Math.round(c1 * SR)), o = await E.inferLong(y, run), base = { id: j.id, riw: j.riw, a: a.s + ':' + a.a, sec: +(c1 - c0).toFixed(1) }; w({ ...base, v: L.pack(o) });
        if (!j.alter) continue; const tm = E.timing(a, o.lp, o.T, o.V, D.vocab); if (!tm || !(tm.pace > 0)) continue; const rnd = L.condition && ((a.s * 7919 + a.a * 104729) % 1000) / 1000, fade = 160;
        const splice = (t0, t1) => { const p0 = Math.round((t0 * 0.02 - 0.4) * SR), p1 = Math.round((t1 * 0.02 - 0.4) * SR); if (p0 < 400 || p1 > y.length - 400 || p1 <= p0) return null; const z = new Float32Array(y.length - (p1 - p0)); z.set(y.subarray(0, p0)); z.set(y.subarray(p1), p0); for (let i = 0; i < fade; i++) { const q = p0 - fade + i, r = i / fade; z[q] = y[q] * (1 - r) + y[p1 - fade + i] * r; } return z; };
        const LG = []; tm.groups.forEach((g, gi) => { if (gi === tm.groups.length - 1 || tm.pause.has(gi) || tm.onset(gi) < 0) return; const r = (a.r[gi] || []).find(q => [2, 3, 4, 5, 41, 42].includes(q[0])); if (r && tm.dur(gi) / tm.pace > 4.5) LG.push([gi, r]); });
        if (LG.length) { const [gi, r] = LG[Math.floor(rnd * LG.length)], on = tm.onset(gi), du = tm.dur(gi), keep = 2.1 * tm.pace, z = splice(on + keep / 2, on + du - keep / 2); if (z) w({ ...base, alt: 'cut', g: gi, rule: r, est: +(du / tm.pace).toFixed(1), v: L.pack(await E.inferLong(z, run)) }); }
        const Wd = a.u.split(' ').length; if (Wd >= 5) { const wi = 1 + Math.floor(rnd * (Wd - 2)); let at = 0; for (let i = 0; i < wi; i++) at = a.u.indexOf(' ', at) + 1; const e = a.u.indexOf(' ', at); let g0 = -1, g1 = -1; tm.groups.forEach((g, gi) => { const u = a.m[tm.gStart[gi]]; if (u >= at && u < e && g0 < 0) g0 = gi; if (u > e && g1 < 0) g1 = gi; }); if (g0 > 0 && g1 > g0 && tm.onset(g0) > 0 && tm.onset(g1) > tm.onset(g0)) { const z = splice(tm.onset(g0) - 1, tm.onset(g1) - 1); if (z) w({ ...base, alt: 'drop', w: wi, v: L.pack(await E.inferLong(z, run)) }); } } }
      RX.apply('hafs', D.ayat);
    } catch (e) { w({ err: tag + ' ' + (e.stack || e).slice(0, 300) }); try { RX.apply('hafs', D.ayat); } catch (x) {} } if (Date.now() - T0 > (cfg.budget || 50) * 60000) { w({ note: 'budget', left: mine.length - mine.indexOf(j) - 1 }); break; } }
  out.end(); await new Promise(r => f.on('finish', r)); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
