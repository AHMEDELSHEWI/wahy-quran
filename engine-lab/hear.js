// writes the model's output for whole recordings, so that the judging rules can be studied apart from the model
'use strict';
const L = require('./lib'), { fs } = L, zlib = require('zlib');
(async () => { const cfg = JSON.parse(fs.readFileSync(__dirname + '/config.json')).hear, [sh, of] = process.argv.slice(2).map(Number); if (!cfg) return;
  const E = L.prep(L.engine(L.M + '/engine.js')), runs = {}; for (const k of cfg.models) runs[k] = await L.model(k); const out = zlib.createGzip({ level: 9 }), f = fs.createWriteStream(process.env.OUT + '/hear-' + sh + '.jsonl.gz'); out.pipe(f); let n = 0; const t0 = Date.now();
  if (sh === 0) { try { const j = await (await fetch('https://huggingface.co/api/datasets/RetaSy/quranic_audio_dataset')).json(); out.write(JSON.stringify({ note: 'retasy', card: j.cardData, tags: j.tags, gated: j.gated }) + '\n'); } catch (e) {} }
  for (const [s, cnt, conds, views] of cfg.sets) { let items; try { items = await L.setItems(E, s, cnt, i => i % of === sh); } catch (e) { out.write(JSON.stringify({ err: s + ' ' + e.message }) + '\n'); continue; }
    for (const it of items) { let x; try { x = await it.load(); } catch (e) { out.write(JSON.stringify({ err: it.key + ' ' + e.message }) + '\n'); continue; } if (x.length > 28 * L.SR || x.length < 0.7 * L.SR) continue;
      for (const c of conds) { const y = L.condition(x, c, n++); const v = {}; for (const w of views) { const [k, z] = w.split('@'); runs[k].riw = it.riw === 'warsh' ? 1 : 0; v[w] = L.pack(await E.inferLong(L.condition(y, z, 1), runs[k])); }
        out.write(JSON.stringify({ set: s, key: it.key, a: it.ay ? it.ay.s + ':' + it.ay.a : null, sura: it.sura, riw: it.riw, g0: it.g0, truth: it.truth, half: it.half, info: it.info, raw: it.raw, c, sec: +(x.length / L.SR).toFixed(2), v }) + '\n'); } } }
  out.end(); await new Promise(r => f.on('finish', r)); console.log('done', n, Math.round((Date.now() - t0) / 1000) + 's'); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
