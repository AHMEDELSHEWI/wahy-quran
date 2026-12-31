/* مُصحِّح التلاوة — runs the listening model away from the page, so the screen and the microphone never wait for it. */
// The engine asks for its memory with room to grow to 4 GB. A phone whose browser is a 32-bit program (most cheap and old phones) has not that
// much room to give, and the engine never started there: the same memory is then asked for with a smaller ceiling. It needs far less than any of them.
let MEM = null; const CAP = +new URLSearchParams(location.search).get('cap') || 65536;   // cap= : a test of such a browser
{ const M = WebAssembly.Memory, N = function (d) { let err; for (const top of [65536, 16384, 8192, 4096, 3072]) { if (top > (d.maximum || top) || top < d.initial || top > CAP) continue;
    try { return MEM = new M(d.maximum ? Object.assign({}, d, { maximum: top }) : d); } catch (e) { err = e; } } throw err || new RangeError('memory'); };
  N.prototype = M.prototype; WebAssembly.Memory = N; }
const mem = () => { try { return MEM ? MEM.buffer.byteLength : 0; } catch (e) { return 0; } };
let S = null, melN = '', rN = '';
// the second engine, for a whisper and a low voice among people (hams.js says when it is followed)
let H = null, R = null; async function second(d, T, riw) { const m = H.inputNames.find(n => /mel/i.test(n)), f = { [m]: new ort.Tensor('float32', d, [1, 80, T]) }, r = H.inputNames.find(n => n !== m); if (r) f[r] = new ort.Tensor('int64', BigInt64Array.from([BigInt(riw | 0)]), [1]);
  const o = await H.run(f), x = o[H.outputNames[0]], w = o[H.outputNames[1]]; return { data: x.data, lp: x.data, dims: x.dims, T: x.dims[1], V: x.dims[2], wh: w && w.data }; }
async function answer(m) { TJ = null; if (!H || !R || !m.way || m.way === 'voice') return run(m.data, m.T, m.riw); if (m.way === 'ear') return second(m.data, m.T, m.riw);
  const q = R.need(); let a = null, b = null; if (q !== 'voice') b = await second(m.data, m.T, m.riw); if (q !== 'ear') { a = await run(m.data, m.T, m.riw); a = { data: a.data, lp: a.data, dims: a.dims, T: a.dims[1], V: a.dims[2], tj: TJ }; } return R.pick(a, b, m.data, m.T); }
// data/heads.bin: a small rule laid after the engine's own file (the two are read as one), which gives out for every moment how thin or thick a ra or a lam is and whether an
// alif is of taqlil ('tj'). Without it the engine opens and hears as before
let TJ = null; async function rule() { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 4000), r = await fetch('data/heads.bin?v=1', { signal: c.signal }), b = r.ok ? new Uint8Array(await r.arrayBuffer()) : null; clearTimeout(t); return b && b.length > 1000 && b[0] === 58 ? b : null; } catch (e) { return null; } }
async function open(buf) { const O = { executionProviders: ['wasm'] }, add = await rule(), n = buf.byteLength; if (add) { try { let z; if (buf.transfer) { buf = buf.transfer(n + add.length); z = new Uint8Array(buf); } else { z = new Uint8Array(n + add.length); z.set(new Uint8Array(buf)); } z.set(add, n); return await ort.InferenceSession.create(z, O); } catch (e) { } } return ort.InferenceSession.create(new Uint8Array(buf, 0, n), O); }
async function run(d, T, riw) {
  const f = {}; f[melN] = new ort.Tensor('float32', d, [1, 80, T]);
  if (rN) f[rN] = new ort.Tensor('int64', BigInt64Array.from([BigInt(riw | 0)]), [1]);
  const out = await S.run(f), o = out[S.outputNames[0]], q = out.tj; if (q) { TJ = { d: new Float32Array(q.data), k: q.dims[2] }; if (q.dispose) q.dispose(); } else TJ = null; return o;
}
self.onmessage = async e => {
  const m = e.data;
  if (m.t === 'load') {
    try {
      importScripts(m.ortUrl);
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = m.paths;
      { const b = m.buf; m.buf = null; S = await open(b); }
      melN = S.inputNames.find(n => /mel/i.test(n)) || S.inputNames[0]; rN = S.inputNames.find(n => n !== melN) || '';
      await run(new Float32Array(80 * 200), 200); const t0 = performance.now(); await run(new Float32Array(80 * 200), 200); if (m.slow) while (performance.now() - t0 < m.slow * 2000) await new Promise(r => setTimeout(r, 5));   // the first run also sets the engine up: the second is what the phone can do
      postMessage({ t: 'ok', ms2s: performance.now() - t0, mem: mem() });
    } catch (err) { postMessage({ t: 'err', msg: String((err && err.message) || err) }); }
    return;
  }
  if (m.t === 'fresh') { if (R) R.fresh(); return; }
  if (m.t === 'ear') { try { if (!S) return; importScripts('hams.js?v=3'); const h = await ort.InferenceSession.create(new Uint8Array(m.buf), { executionProviders: ['wasm'] }); m.buf = null; H = h; await second(new Float32Array(80 * 200), 200, 0); R = Hams.router(); postMessage({ t: 'ear', ok: true, mem: mem() }); } catch (err) { H = null; postMessage({ t: 'ear', ok: false, msg: String((err && err.message) || err) }); } return; }
  if (m.t === 'run') {
    try { const t0 = performance.now(), o = await answer(m); if (m.slow) while (performance.now() - t0 < m.slow * m.T * 10) await new Promise(r => setTimeout(r, 5));   /* ?slow=: a phone that slow */ const ms = performance.now() - t0; const d = new Float32Array(o.data); if (o.dispose) o.dispose(); const q = o.lp ? o.tj : TJ; postMessage({ t: 'out', id: m.id, data: d, tj: q ? q.d : null, tk: q ? q.k : 0, dims: Array.from(o.dims), ms, mem: mem(), st: m.way === 'live' && R ? { ear: R.st.ear, wh: R.st.wh, like: R.st.like, p: R.st.p } : null }, q ? [d.buffer, q.d.buffer] : [d.buffer]); }
    catch (err) { postMessage({ t: 'err', id: m.id, msg: String((err && err.message) || err) }); }
  }
};
