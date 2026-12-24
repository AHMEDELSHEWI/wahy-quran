// Finds where every ayah starts and ends in whole-surah recordings that have no ayah times of their own: the program's own model hears the
// surah, its letters are laid against the letters of the riwaya's text, and the cut falls in the quietest place between two ayat.
// Only the times (milliseconds) are kept; the recordings are read from their public addresses, used once and removed.
'use strict';
globalThis.addEventListener = globalThis.addEventListener || (() => {});
const L = require('../engine-lab/lib'), { fs, D, SR, M } = L;
const rf = globalThis.fetch; globalThis.fetch = (u, o) => /^https?:/.test(u) ? rf(u, { signal: AbortSignal.timeout(900000), ...o }) : Promise.resolve(new Response(fs.readFileSync(M + '/' + String(u).split('?')[0])));
const [sh, of] = process.argv.slice(2).map(Number), cfg = JSON.parse(fs.readFileSync(__dirname + '/times.json'));
const URL_ = (src, s) => { const [k, v] = src.split('='); return k === 'tb' ? 'https://storage.cms.itqan.dev/media/uploads/assets/' + v + '/recitations/' + L.p3(s) + '.mp3' : 'https://cdn.mp3quran.net/audio/' + v + '/' + L.p3(s) + '.mp3'; };
const H = fs.readFileSync(__dirname + '/hear.js', 'utf8'), band = eval('(' + H.slice(H.indexOf('function band('), H.indexOf('(async () =>')) + ')');
(async () => { const E = L.prep(L.engine(M + '/engine.js')); globalThis.Engine = E; require(M + '/riwaya.js'); const RX = globalThis.RiwX; await RX.ready();
  const run = await L.model('int8'), f = fs.createWriteStream(process.env.OUT + '/t-' + sh + '.jsonl'), w = o => f.write(JSON.stringify(o) + '\n');
  const SZ = s => D.ayat.reduce((z, a) => z + (a.s === s ? a.p.length : 0), 0), Z = Array.from({ length: 115 }, (_, s) => s ? SZ(s) : 0), jobs = [];
  for (const j of cfg.jobs) for (const s of j.surahs || Array.from({ length: 114 }, (_, i) => i + 1)) if (!(j.not || []).includes(s)) jobs.push({ ...j, s });
  jobs.sort((a, b) => Z[b.s] - Z[a.s]); const load = Array(of).fill(0), mine = []; for (const j of jobs) { let k = 0; for (let i = 1; i < of; i++) if (load[i] < load[k]) k = i; load[k] += Z[j.s] + 400; if (k === sh) mine.push(j); }
  const T0 = Date.now(), PART = 600;
  for (const j of mine) { const tag = j.id + ':' + j.s; try { let file, e0; for (let q = 0; q < 3 && !file; q++) try { file = await L.dl(URL_(j.src, j.s), 'tmp-' + sh + '.mp3'); } catch (e) { e0 = e; await L.sleep(4000); } if (!file) throw e0;
      run.riw = j.riw === 'warsh' ? 1 : 0; const x = L.pcm(file); fs.unlinkSync(file); const t = [], c = [], F = 320, nf = Math.floor(x.length / F), R = new Float32Array(nf); for (let i = 0; i < nf; i++) { let q = 0; for (let z = i * F; z < i * F + F; z++) q += x[z] * x[z]; R[i] = Math.sqrt(q / F); }
      for (let o = 0; o < x.length; o += PART * SR) { const r = await E.inferLong(x.subarray(o, Math.min(x.length, o + PART * SR)), run), g = E.ctcGreedy(r.lp, r.T, r.V, D.vocab), b = o / SR; [...g.text].forEach((ch, i) => { c.push(ch); t.push(b + g.times[i] * 0.02 - 0.4); }); }
      for (const [k, v] of Object.entries(j.wajh || {})) RX.setWajh(j.riw, k, v); RX.apply(j.riw, D.ayat); RX.setKey(j.riw); const ay = D.ayat.filter(a => a.s === j.s), ref = [], own = []; ay.forEach((a, k) => { for (const ch of a.p.replace(/ /g, '')) { ref.push(ch); own.push(k); } });
      const { mt, cost } = band(ref, c, 900), st = ay.map(() => null), en = ay.map(() => null), hit = ay.map(() => 0), tot = ay.map(() => 0); ref.forEach((_, i) => { const k = own[i]; tot[k]++; if (mt[i] >= 0) { hit[k]++; const v = t[mt[i]]; if (st[k] == null) st[k] = v; en[k] = v; } });
      const quiet = (a, b) => { let i0 = Math.max(0, Math.floor(a / 0.02)), i1 = Math.min(nf - 1, Math.ceil(b / 0.02)), bi = i0, bv = 1e9; for (let i = i0; i <= i1; i++) { let v = 0; for (let z = -5; z <= 5; z++) v += R[Math.max(0, Math.min(nf - 1, i + z))]; if (v < bv) { bv = v; bi = i; } } return bi * 0.02; };
      const len = x.length / SR, T = ay.map((a, k) => { if (st[k] == null || hit[k] < 0.6 * tot[k]) return 0; const pe = k ? en[k - 1] : null, ns = k + 1 < ay.length ? st[k + 1] : null, c0 = pe != null && st[k] - pe < 6 ? quiet(pe + 0.1, st[k]) : Math.max(0, st[k] - 0.4), c1 = ns != null && ns - en[k] < 6 ? quiet(en[k] + 0.1, ns) : Math.min(len, en[k] + 1.2); return c1 - c0 < 0.5 ? 0 : [Math.round(c0 * 1000), Math.round(c1 * 1000)]; });
      w({ id: j.id, s: j.s, sec: Math.round(len), cost: +cost.toFixed(3), T, low: hit.map((h, k) => [ay[k].a, +(h / tot[k]).toFixed(2)]).filter(z => z[1] < 0.8) });
      RX.apply('hafs', D.ayat); for (const k of Object.keys(j.wajh || {})) RX.setWajh(j.riw, k, '');
    } catch (e) { w({ err: tag + ' ' + (e.stack || e).slice(0, 300) }); try { RX.apply('hafs', D.ayat); } catch (x) {} } if (Date.now() - T0 > cfg.budget * 60000) { w({ note: 'budget', left: mine.slice(mine.indexOf(j) + 1).map(z => z.id + ':' + z.s) }); break; } }
  f.end(); await new Promise(r => f.on('finish', r)); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
