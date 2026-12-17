/* مُصحِّح التلاوة — runs the listening model away from the page, so the screen and the microphone never wait for it. */
let S = null, melN = '', rN = '';
async function run(d, T, riw) {
  const f = {}; f[melN] = new ort.Tensor('float32', d, [1, 80, T]);
  if (rN) f[rN] = new ort.Tensor('int64', BigInt64Array.from([BigInt(riw | 0)]), [1]);
  const out = await S.run(f); return out[S.outputNames[0]];
}
self.onmessage = async e => {
  const m = e.data;
  if (m.t === 'load') {
    try {
      importScripts(m.ortUrl);
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = m.paths;
      S = await ort.InferenceSession.create(new Uint8Array(m.buf), { executionProviders: ['wasm'] });
      melN = S.inputNames.find(n => /mel/i.test(n)) || S.inputNames[0]; rN = S.inputNames.find(n => n !== melN) || '';
      const t0 = performance.now(); await run(new Float32Array(80 * 200), 200);
      postMessage({ t: 'ok', ms2s: performance.now() - t0 });
    } catch (err) { postMessage({ t: 'err', msg: String((err && err.message) || err) }); }
    return;
  }
  if (m.t === 'run') {
    try { const o = await run(m.data, m.T, m.riw); const d = new Float32Array(o.data); postMessage({ t: 'out', id: m.id, data: d, dims: o.dims }, [d.buffer]); }
    catch (err) { postMessage({ t: 'err', id: m.id, msg: String((err && err.message) || err) }); }
  }
};
