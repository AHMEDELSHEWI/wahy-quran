/* مُصحِّح التلاوة — runs the listening model away from the page, so the screen and the microphone never wait for it. */
// The engine asks for its memory with room to grow to 4 GB. A phone whose browser is a 32-bit program (most cheap and old phones) has not that
// much room to give, and the engine never started there: the same memory is then asked for with a smaller ceiling. It needs far less than any of them.
let MEM = null; const CAP = +new URLSearchParams(location.search).get('cap') || 65536;   // cap= : a test of such a browser
{ const M = WebAssembly.Memory, N = function (d) { let err; for (const top of [65536, 16384, 8192, 4096, 3072]) { if (top > (d.maximum || top) || top < d.initial || top > CAP) continue;
    try { return MEM = new M(d.maximum ? Object.assign({}, d, { maximum: top }) : d); } catch (e) { err = e; } } throw err || new RangeError('memory'); };
  N.prototype = M.prototype; WebAssembly.Memory = N; }
const mem = () => { try { return MEM ? MEM.buffer.byteLength : 0; } catch (e) { return 0; } };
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
      S = await ort.InferenceSession.create(new Uint8Array(m.buf), { executionProviders: ['wasm'] }); m.buf = null;
      melN = S.inputNames.find(n => /mel/i.test(n)) || S.inputNames[0]; rN = S.inputNames.find(n => n !== melN) || '';
      await run(new Float32Array(80 * 200), 200); const t0 = performance.now(); await run(new Float32Array(80 * 200), 200); if (m.slow) while (performance.now() - t0 < m.slow * 2000) await new Promise(r => setTimeout(r, 5));   // the first run also sets the engine up: the second is what the phone can do
      postMessage({ t: 'ok', ms2s: performance.now() - t0, mem: mem() });
    } catch (err) { postMessage({ t: 'err', msg: String((err && err.message) || err) }); }
    return;
  }
  if (m.t === 'run') {
    try { const t0 = performance.now(), o = await run(m.data, m.T, m.riw); if (m.slow) while (performance.now() - t0 < m.slow * m.T * 10) await new Promise(r => setTimeout(r, 5));   /* ?slow=: a phone that slow */ const ms = performance.now() - t0; const d = new Float32Array(o.data); if (o.dispose) o.dispose(); postMessage({ t: 'out', id: m.id, data: d, dims: o.dims, ms, mem: mem() }, [d.buffer]); }
    catch (err) { postMessage({ t: 'err', id: m.id, msg: String((err && err.message) || err) }); }
  }
};
