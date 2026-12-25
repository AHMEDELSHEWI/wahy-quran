// words another rawi reads with a letter of madd more or less than Hafs («وذريتنا», «ملك», «يخدعون»): read by him, judged as Hafs; and Hafs readers at the same places
'use strict'; globalThis.addEventListener = globalThis.addEventListener || (() => {});
const F0 = globalThis.fetch; globalThis.fetch = (u, o) => F0(u, { signal: AbortSignal.timeout(120000), ...o });
const L = require('../engine-lab/lib'), { fs, D, idx, SR } = L, zlib = require('zlib'), [sh, of] = process.argv.slice(2).map(Number);
const A = JSON.parse(fs.readFileSync(__dirname + '/alif.json')), R = JSON.parse(fs.readFileSync(L.M + '/data/jam.json')).R, T0 = Date.now();
const SET = ['tb:17:warsh', 'tb:19:qalun', 'tb:24:bazzi', 'tb:27:duri_abi_amr', 'tb:33:shuba', 'mx:180:duri_kisai', 'mx:95:rawh'], CT = ['tb:32:hafs', 'ea:Husary_64kbps', 'ea:Minshawy_Murattal_128kbps'];
const IT = []; for (const k of [...new Set(A.map(x => x[0]))]) { for (const s of SET) { const b = 1 << R.indexOf(s.split(':').pop()); if (A.some(x => x[0] === k && (x[4] & b))) IT.push([s, k]); } for (const s of CT) IT.push([s, k]); }
(async () => { const E = L.prep(L.engine(L.M + '/engine.js')), run = await L.model('int8'); const f = fs.createWriteStream(process.env.OUT + '/a-' + sh + '.jsonl.gz'), z = zlib.createGzip({ level: 9 }); z.pipe(f); const w = o => z.write(JSON.stringify(o) + '\n');
  const key = x => x[0] + ' ' + x[1].split(':')[0], K = [...new Set(IT.map(key))].sort(), mine = IT.filter(x => K.indexOf(key(x)) % of === sh);
  for (const [src, k] of mine) { if (Date.now() - T0 > 25 * 60000) { w({ note: 'budget' }); break; } try { const [s, a] = k.split(':'), it = (await L.setItems(E, src + ':' + s + '.' + a + '-' + a, 0, () => true))[0]; if (!it) continue; const x0 = await it.load(); if (x0.length > 60 * SR) { w({ skip: k, src }); continue; }
      for (const c of ['clean', 'rev250+fan12']) { const x = L.condition(x0, c, +a), o = await E.inferLong(x, run), v = await E.secondHearing(it.ay, 0, x, o, run, D.vocab); w({ src, k, c, q: v && +(v.quality || 0).toFixed(2), E: v && v.map(e => [e.sev[0], e.kind, e.uth, e.exp, e.got ?? e.predLen, e.g ?? null, e.weight ?? null, e.once ? 1 : 0]), v: L.pack(o) }); } } catch (e) { w({ err: src + ' ' + k + ' ' + String(e).slice(0, 120) }); } }
  z.end(); await new Promise(r => f.on('finish', r)); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
