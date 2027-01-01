/* مُصحِّح التلاوة — «وِرد التلاوة»: the page is counted by his voice (his words Dec 28 2026: «تحسب في ورد التلاوة إذا قرأتها من المصحف بدون إخفاء …
   علشان بحسب التلاوة الفعلية مش مجرد تقليب الصفحات … لازم صوت سواء حدر او بسرعة أو ببطء او بأخطاء تجويد»).
   A light listening beside the corrector: it judges nothing, sounds nothing and marks nothing on the page; it only follows which words of the open mushaf were said.
   Kept here: Follow (the letters heard laid on the page), the rule by which a page counts (ruled), the listening itself, and what was heard of each day (mus.til).
   himma.js asks heard(a, b, …) for its wirds; the ordinary corrector gives its words through said() while the text is shown. Needs from index.html: TSJX.
   Tests: quran-corrector/wird/lab (branch lab-tilawa). */
(function (W) {
  'use strict';
  const SR = 16000, NM = 80;
  // ---------- which words of the page were said ----------
  // The letters the engine hears (their vowels and lengths aside) are laid on the text of the page he is on and the two pages about it. Nothing here judges
  // the reading: a letter said wrongly, a madd cut short or a word dropped in a fast reading only leaves a small hole, and holes are allowed for.
  // A stretch of what was heard counts when it fits the text far better than chance: talk, another passage or noise leaves nothing.
  const PAIR = ['صس', 'سث', 'زذ', 'ذظ', 'ضظ', 'ضد', 'طت', 'دت', 'قك', 'غخ', 'حه', 'عء', 'سز', 'ذث', 'صز'], NEAR = new Set(PAIR.flatMap(p => [p, p[1] + p[0]])), LONG = /[اۥۦ]/;
  class Follow {
    // o: {ayat, chunk, first} · first[p] = the first ayah (index) of page p, first[605] = the end
    constructor(o) { Object.assign(this, o); this.w = new Map(); this.R = null; this.at = -1; this.ref = null; this.last = null; }
    info(i) { let r = this.w.get(i); if (r) return r; const a = this.ayat[i], G = this.chunk(a.p), S = [], W = []; let k = 0, w = 0, u = 0; for (const g of G) { const m = a.m[k]; while (u < m) { if (a.u[u] === ' ') w++; u++; } S.push(g[0]); W.push(w); k += g.length; } const n = a.u.split(' ').length, N = new Uint16Array(n), H = new Uint8Array(S.length); for (const x of W) N[x]++; this.w.set(i, r = { S, W, n, N, H }); return r; }
    pageOf(i) { let a = 1, b = 604; while (a < b) { const m = (a + b + 1) >> 1; if (this.first[m] <= i) a = m; else b = m - 1; } return a; }
    // the text looked at: from the page before p to the page after it
    lay(p) { if (this.ref && this.ref.p === p) return this.ref; const a = this.first[Math.max(1, p - 1)], b = this.first[Math.min(605, p + 2)], S = [], I = [], J = []; for (let i = a; i < b; i++) { const x = this.info(i); for (let j = 0; j < x.S.length; j++) { S.push(x.S[j]); I.push(i); J.push(j); } } return this.ref = { p, S, I, J }; }
    find(i, j) { const L = this.ref; let a = 0, b = L.I.length - 1; while (a < b) { const m = (a + b) >> 1; if (L.I[m] < i || L.I[m] === i && L.J[m] < j) a = m + 1; else b = m; } return a; }
    // the best stretch of q on the text; near: a place just after what was said last is worth a little more than the same words elsewhere
    best(q, ptr) { const S = this.ref.S, n = S.length, m = q.length; let V = new Float32Array(m + 1), F = new Int32Array(m + 1), top = null; const B = new Uint8Array((n + 1) * (m + 1));
      for (let i = 1; i <= n; i++) { const V2 = new Float32Array(m + 1), F2 = new Int32Array(m + 1), c = S[i - 1], sk = LONG.test(c) ? 0.4 : 0.8; for (let j = 1; j <= m; j++) { const h = q[j - 1], d = h === c ? 1 : NEAR.has(h + c) ? 0.2 : -0.9; let v = V[j - 1] + d, b = 1, f = V[j - 1] > 0 ? F[j - 1] : i - 1; if (V[j] - sk > v) { v = V[j] - sk; b = 2; f = F[j]; } const sq = LONG.test(h) ? 0.4 : 0.8; if (V2[j - 1] - sq > v) { v = V2[j - 1] - sq; b = 3; f = F2[j - 1]; } if (v <= 0) { v = 0; b = 0; } V2[j] = v; F2[j] = f; B[i * (m + 1) + j] = b;
          if (v > 4) { const far = ptr < 0 ? 0 : Math.abs(f - ptr), s = v - (ptr < 0 ? 0 : Math.min(4, far * 0.02)); if (!top || s > top.s) top = { s, v, i, j, f, far }; } } V = V2; F = F2; }
      if (!top) return null; const P = []; let i = top.i, j = top.j, eq = 0; while (i > 0 && j > 0) { const b = B[i * (m + 1) + j]; if (!b) break; if (b === 1) { const h = q[j - 1], c = S[i - 1]; if (h === c) { P.push(i - 1); eq++; } else if (NEAR.has(h + c)) P.push(i - 1); i--; j--; } else if (b === 2) i--; else j--; }
      return { ...top, i0: i, j0: j, P, eq, len: Math.max(top.i - i, top.j - j) }; }
    // letters just heard, in order; page: the one open before him. fit() lays them and marks nothing; take() marks. m = letters that fit, span = letters of the text they stretch over
    fit(q, page) { const r = { P: [], last: this.last, m: 0, span: 0 }; if (!q.length) return r; const far0 = this.last && Math.abs(this.pageOf(this.last[0]) - page) > 1; if (!this.last || far0) { this.lay(page); r.last = null; } else this.lay(this.pageOf(this.last[0]));
      const go = (q, d) => { if (q.length < (r.last ? 4 : 8) || d > 6) return; const ptr = r.last ? this.find(r.last[0], r.last[1]) + 1 : -1, b = this.best(q, ptr); if (!b) return;
        const on = b.far <= 14 && ptr >= 0, need = on ? Math.min(6, Math.max(4.01, q.length * 0.35)) : 9.5; if (b.v < need || b.eq < b.len * (on ? 0.45 : 0.55)) return;
        for (const x of b.P) r.P.push([this.ref.I[x], this.ref.J[x]]); r.m += b.P.length; r.span += b.i - b.i0; const e = b.i - 1; if (b.j0 >= 8) go(q.slice(0, b.j0), d + 1); r.last = [this.ref.I[e], this.ref.J[e]]; if (q.length - b.j >= 4) go(q.slice(b.j), d + 1); };
      go(q, 0); return r; }
    take(r) { const T = new Set(); for (const [i, j] of r.P) { this.info(i).H[j] = 1; T.add(i); } if (r.m) this.last = r.last; return T; }
    hear(q, page) { return this.take(this.fit(q, page)); }
    // the words of an ayah that were said
    words(i) { const x = this.info(i), C = new Uint16Array(x.n), out = new Uint8Array(x.n); for (let j = 0; j < x.S.length; j++) if (x.H[j]) C[x.W[j]]++; for (let w = 0; w < x.n; w++) out[w] = x.N[w] ? C[w] >= Math.max(1, x.N[w] * 0.5) : 0; for (let w = 0; w < x.n; w++) if (!x.N[w]) out[w] = (w ? out[w - 1] : 0) || 0; return out; }
    set(i, bits) { const x = this.info(i); for (let j = 0; j < x.S.length; j++) if (bits[x.W[j]] === '1') x.H[j] = 1; }
  }
  // a page counts when three quarters of its words were heard and no stretch of it was passed over. Measured on sheikhs' pages in nine riwayat, slow to hadr:
  // a page read whole gives .87 and more, half a page .66 at most, another page .23 at most. gap = the longest run of words not heard
  const PART = 0.75, ruled = (n, k, gap) => n > 0 && k >= n * PART && gap <= Math.max(3, Math.round(n * 0.12));
  // the same sound drawn out in time (the pitch stays): in a very fast reading the engine drops letters that it hears when they come slower
  const wide = (d, T, st) => { const N = Math.min(3000, Math.floor(T * st / 2) * 2), o = new Float32Array(NM * N); for (let t = 0; t < N; t++) { const x = Math.min(T - 1, t / st), a = x | 0, b = Math.min(T - 1, a + 1), f = x - a; for (let m = 0; m < NM; m++) o[m * N + t] = d[m * T + a] * (1 - f) + d[m * T + b] * f; } return [o, N]; };
  // one window of sound heard and laid: S the sound, from and to in samples, run(d, T, way). Tries the slower hearing when much of the text he passed was not heard
  async function listen(E, S, from, to, cut, o) {
    const inp = S.window(Math.max(0, from - 0.7 * SR), to), sec = (Math.min(to, cut) - from) / SR; let best = null; const all = [];
    const one = async (st, way) => { const [d, T] = st === 1 ? [inp.data.slice(), inp.T] : wide(inp.data, inp.T, st), r = await o.run(d, T, way), g = E.ctcGreedy(r.lp, r.T, r.V, o.vocab), q = []; let k = 0; for (const x of E.chunk(g.text)) { const t = (inp.t0 - inp.lead + 2 * g.times[k] / st) * 160; k += x.length; if (t >= from && t < cut) q.push(x[0]); }
      const f = o.F.fit(q, o.page); f.st = st; f.way = way; f.q = q.length; all.push(f); if (!best || f.m > best.m) best = f; return f; };
    const f = await one(o.st, o.way), poor = f => f.m < 0.6 * f.q || f.m < 0.8 * f.span || f.m < 2.5 * sec;
    if (o.more && poor(f) && sec > 1.2 && !(o.rest > 0 && o.rest--)) { const m0 = f.m; for (const st of [1, 1.5, 2]) if (st !== o.st) { const g = await one(st, o.way); if (!poor(g)) break; } if (best.m < sec && o.ear) await one(1, o.way === 'ear' ? 'voice' : 'ear'); if (best.m <= m0 + 2) o.rest = 3; }   // nothing gained: the next windows are heard once
    for (const f of all) o.F.take({ ...f, last: best.last }); if (best.m > 8) { o.st = best.st; o.way = best.way; } if (o.st > 1 && best.m / sec < 5.5) o.st = 1; return { m: best.m, q: best.q, ai: [...new Set(all.flatMap(f => f.P.map(x => x[0])))] };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { Follow, ruled, wide, listen }; return; }

  // ---------- what was heard, kept by the day and the riwaya ----------
  // mus.til: { day: { riwaya: { ayah: '1101…' or 1 } } }, three days: a page begun today may be finished tomorrow by whoever is in a khatma
  const X = W.TSJX, $ = id => document.getElementById(id), KT = 'mus.til', DAY = 864e5, today = () => { const t = Date.now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / DAY); };
  const HM = () => typeof Himma !== 'undefined' ? Himma : null;   // himma.js names itself with const: it is not on window
  const AR = X.AR, num = a => AR(X.AYN(a)), n1 = i => X.ayat[i].u.split(' ').length, riw = () => X.Riw.cur() || 'hafs';
  let DB = null, svT = 0; const rd = () => { try { DB = JSON.parse(localStorage.getItem(KT)) || {}; } catch (e) { DB = {}; } }; rd();
  const save = () => { clearTimeout(svT); svT = 0; const D0 = today() - 2; for (const k in DB) if (+k < D0) delete DB[k]; const t = JSON.stringify(DB); try { W.Keep ? W.Keep.put(KT, t) : localStorage.setItem(KT, t); } catch (e) { } }, later = () => { if (!svT) svT = setTimeout(save, 4000); };
  addEventListener('storage', e => { if (e.key === KT) rd(); }); addEventListener('pagehide', () => { if (svT) save(); });
  const box = (d, r) => { const x = DB[d] || (DB[d] = {}); return x[r] || (x[r] = {}); };
  function put(i, w) { const B = box(today(), riw()), o = B[i]; if (o === 1) return; let s = '', all = 1; for (let k = 0; k < w.length; k++) { const v = w[k] || o && o[k] === '1' ? 1 : 0; s += v; if (!v) all = 0; } if (all) B[i] = 1; else if (s.includes('1') && s !== o) B[i] = s; else return; later(); }
  // the words of ayat a..b said since the day d0: {n, k, gap, miss: ayat of which less than half was heard}
  function heard(a, b, d0) { const r = riw(), L = []; for (let d = Math.max(d0 || 0, today() - 2); d <= today(); d++) if (DB[d] && DB[d][r]) L.push(DB[d][r]); let n = 0, k = 0, gap = 0, g = 0; const miss = [];
    for (let i = a; i <= b; i++) { const m = n1(i), V = L.map(B => B[i]).filter(Boolean); let c = 0; for (let w = 0; w < m; w++) { if (V.some(v => v === 1 || v[w] === '1')) { c++; g = 0; } else gap = Math.max(gap, ++g); } n += m; k += c; if (c < m / 2) miss.push(i); }
    return { n, k, gap, miss, ok: ruled(n, k, gap) }; }

  // the corrector heard these words while the text was shown (index.html, r.said), or a whole ayah (himma.js)
  const NEW = new Map(); let nwT = 0; const pour = () => { nwT = 0; const P = new Set(); for (const [i, S] of NEW) { const w = new Uint8Array(n1(i)); for (const x of S) if (x < w.length) w[x] = 1; put(i, w); P.add(X.pageOf(X.ayat[i])); } NEW.clear(); if (HM()) HM().tilHeard([...P]); };
  const shown = () => { try { return !W.MushafCtx.hidden(); } catch (e) { return true; } };
  function said(i, w) { if (i < 0 || i >= X.ayat.length || !shown()) return; let S = NEW.get(i); if (!S) NEW.set(i, S = new Set()); S.add(w); if (!nwT) nwT = setTimeout(pour, 1500); }
  function whole(i) { if (!shown()) return; for (let w = 0, n = n1(i); w < n; w++) said(i, w); }

  // ---------- the listening ----------
  let L = null, busy = false, lastPg = 0;
  const say = t => { const e = $('lst'); if (e) e.textContent = t; }, css = () => { if ($('tilCss')) return; const s = document.createElement('style'); s.id = 'tilCss'; const B = 'env(safe-area-inset-bottom,0px)'; s.textContent = '#tilB{position:fixed;z-index:22;left:8px;right:8px;bottom:calc(' + B + ' + 2px);height:40px;box-sizing:border-box;background:#fff;color:#1d3b28;display:flex;align-items:center;gap:8px;font-size:15.5px;font-weight:700;line-height:1.25;white-space:nowrap}#tilB[hidden]{display:none}body.live #tilB{left:56px}body.ui2:not(.calm) #tilB{bottom:var(--bbh,96px);left:8px;padding:0 8px;border-top:1px solid #dfe9e2}#tilB .tlM{flex:none;width:12px;height:12px;border-radius:50%;background:#c62828;box-shadow:0 0 0 0 rgba(198,40,40,.25);transition:box-shadow .12s}#tilB .tlB{flex:1;min-width:30px;height:8px;border-radius:4px;background:#e3ebe5;overflow:hidden}#tilB .tlB i{display:block;height:100%;background:#2e9e4a;border-radius:4px;transition:width .4s}#tilB button{flex:none;min-height:36px;padding:0 14px;border-radius:18px;border:0;background:#eef6f1;color:#17603a;font:inherit}#tilB button.x{padding:0 11px;background:none;color:#5a7363}#tilB button.tlE{background:#fdf0ee;color:#a3211a;margin-inline-start:auto}#tilB .tlT{overflow:hidden;text-overflow:ellipsis;min-width:0}'; document.head.append(s); };
  const bar = h => { let b = $('tilB'); if (!b) { if (!h) return null; css(); b = document.createElement('div'); b.id = 'tilB'; b.setAttribute('role', 'status'); b.hidden = true; document.body.append(b); } if (h !== undefined) { b.innerHTML = h; b.hidden = !h; } return b; };
  let word = '', wordT = 0; const tell = (t, ms) => { word = t; clearTimeout(wordT); wordT = setTimeout(() => { word = ''; draw(); }, ms || 4000); draw(); };
  const pct = p => { const A = X.ayahsOfPage(p).filter(a => a.s > 0), a = X.ayat.indexOf(A[0]), z = X.ayat.indexOf(A[A.length - 1]), G = HM() ? HM().tilSpan(p) : null; return G || { ...heard(a, z, L ? L.day : today()), a, z }; };
  function draw() { if (!L) return; const b = bar(); if (!b || !b.querySelector('.tlT')) bar('<span class="tlM" aria-hidden="true"></span><span class="tlT"></span><span class="tlB"><i></i></span><span class="tlP"></span><button type="button" class="tlE" data-okerr="1" data-owask="1" aria-label="أخطأتُ في كلمة">أخطأتُ</button>'); const B = bar(), c = pct(X.page), v = c.ok ? 100 : Math.min(99, Math.floor(100 * c.k / (c.n || 1)));
    B.querySelector('.tlT').textContent = word || (L.stopping ? 'أُكمل سماع ما قرأتَه…' : c.ok ? 'حُسبت الصفحة ' + AR(X.page) + ' ✓' : 'أسمع تلاوتك'); B.querySelector('.tlB').hidden = !!word || c.ok; B.querySelector('.tlB i').style.width = v + '%'; B.querySelector('.tlP').textContent = word || c.ok ? '' : AR(v) + '٪'; }
  const fab = on => { const f = $('fab'); f.innerHTML = on ? W.ICO.stop : W.ICO.mic; f.classList.toggle('on', on); f.setAttribute('aria-label', on ? 'أوقف سماع التلاوة' : 'ابدأ التسميع'); };

  async function engine() { const PH = W.Phone; for (;;) { if (PH.mode() === 'light') { const k = await W.Ask('وضع «تسميع بلا تصحيح» لا يسمع قراءتك، فلا تُحسب به التلاوة.', { yes: 'غيِّر الوضع', no: 'رجوع' }); if (k) PH.openModes(); return false; } if (X.session || X.worker) return true; if (!(await PH.fetchOk(X.idbHas)) || !(await PH.fellOk())) return false; say('أجهّز محرّك السماع…'); await X.modelStart(); if (X.session || X.worker) return true; say(''); if (!(await PH.failed(X.NETFAIL))) return false; } }
  // opens the microphone on the open page, the text shown
  async function start() { if (L || busy || X.live || X.STARTING) return false; busy = true; ONCE = true; offOffer(); let stream = null;
    try { document.querySelectorAll('dialog[open]').forEach(d => d.close()); W.hush('mic'); if (!shown()) $('hideBtn').click(); if (!(await engine())) return false; say('');
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }); } catch (e) { say(e && e.name === 'NotFoundError' ? 'لا يوجد ميكروفون متصل بهذا الجهاز.' : e && /^(NotReadable|Abort)Error$/.test(e.name) ? 'لم يُفتح الميكروفون، فقد يكون برنامج آخر يستعمله. أغلقه، ثم اضغط الزر مرة أخرى.' : 'لم يُفتح الميكروفون. اسمح للبرنامج باستخدامه من إعدادات الجهاز، ثم حاول مرة أخرى.'); return false; }
      const Ctx = W.AudioContext || W.webkitAudioContext; let ac; try { ac = new Ctx({ sampleRate: SR }); } catch (e) { ac = new Ctx(); }
      const first = [0]; for (let p = 1; p <= 604; p++) first[p] = X.D.pages[p] - 1; first[605] = X.ayat.length;
      const M = L = { stream, ac, S: new Engine.Stream(), q: [], n: 0, pos: 0, pg: [[0, X.page]], proc: null, stopping: false, seen: performance.now(), snd: performance.now(), riw: riw(), day: today(), turned: 0, got: new Set(), bad: 0,
        o: { F: new Follow({ ayat: X.ayat, chunk: Engine.chunk, first }), vocab: X.D.vocab, run: (d, T, way) => X.runModel(d, T, way), st: 1, way: 'voice', ear: true, more: true, page: X.page, rest: 0 } };
      const rs = new Engine.Resampler(ac.sampleRate), src = ac.createMediaStreamSource(stream), wake = () => { if (L === M && !document.hidden && ac.state !== 'running') try { ac.resume().catch(() => { }); } catch (e) { } }; ac.onstatechange = wake; document.addEventListener('visibilitychange', wake); M.wake = wake; wake();
      for (const k of stream.getAudioTracks()) k.onended = () => { if (L === M) stop('انقطع الميكروفون، فتوقّف سماع التلاوة.'); };
      if (W.Hams) Hams.begin(); if (X.worker) X.worker.postMessage({ t: 'fresh' });
      M.proc = await Engine.capture(ac, src, x => { const y = rs.push(x); if (L !== M || M.stopping || !y.length) return; let pk = 0; const k = new Int16Array(y.length); for (let i = 0; i < y.length; i++) { const v = Math.max(-1, Math.min(1, y[i])); k[i] = v * 32767; pk = Math.max(pk, Math.abs(v)); } if (pk > 0) M.snd = performance.now(); M.q.push([k, X.page]); M.n += k.length; const d = document.querySelector('#tilB .tlM'); if (d) d.style.boxShadow = '0 0 0 ' + Math.min(9, pk * 40).toFixed(0) + 'px rgba(198,40,40,.25)'; });
      if (L !== M) { M.proc.disconnect(); return false; }
      fab(true); X.SCR.on(); Himma.on(); bar(''); draw(); tell('اقرأ الصفحة بصوتك، فأنا أسمعك.', 5000); loop(M); return true;
    } catch (e) { console.warn(e); if (stream) stream.getTracks().forEach(t => t.stop()); L = null; say('خطأ أثناء الاستماع: لم يبدأ سماع التلاوة. حاول مرة أخرى.'); return false; } finally { busy = false; } }

  // the sound waits in line when the phone is slower than he is; none of it is dropped
  async function step(M, end) { const S = M.S, O = M.o; while (M.q.length && (S.end - M.pos) < 9 * SR) { const [k, p] = M.q.shift(), y = new Float32Array(k.length); for (let i = 0; i < y.length; i++) y[i] = k[i] / 32767; M.n -= k.length; if (M.pg[M.pg.length - 1][1] !== p) M.pg.push([S.end, p]); S.push(y); if (!end && ready(M)) break; }
    if (!ready(M) && !(end && !M.q.length && S.end > M.pos + 0.2 * SR)) return false; const last = end && !M.q.length; if (last) S.push(new Float32Array(0.4 * SR)); const to = S.end, cut = last ? 1e15 : to - 0.5 * SR; while (M.pg.length > 1 && M.pg[1][0] <= M.pos) M.pg.shift(); O.page = M.pg[0][1]; O.more = M.n < 20 * SR || !!end;
    if (S.level(M.pos, to) > 0.0006) { const r = await listen(Engine, S, M.pos, to, cut, O); if (r.m >= 6 || r.m >= 0.5 * r.q && r.m >= 4) { M.seen = performance.now(); took(M, r); } }
    M.pos = Math.min(to, cut); S.drop(M.pos - 2 * SR); return true; }
  // when a window is long enough: eight seconds, or three with a breath after them; near the end of the page three are enough, so that the page turns with him
  function ready(M) { const S = M.S, h = (S.end - M.pos) / SR; if (h >= 8) return true; if (h < 2.5) return false; const l = M.o.F.last; if (l && M.o.F.ref) { const e = M.o.F.first[X.page + 1] - 1; if (l[0] === e || l[0] === e - 1 && M.o.F.info(e).S.length < 40) return h >= 2.5; } return h >= 3 && S.level(S.end - 0.35 * SR, S.end) < 0.18 * S.level(M.pos, S.end); }
  function took(M, r) { const P = new Set(); for (const i of r.ai) { put(i, M.o.F.words(i)); P.add(X.pageOf(X.ayat[i])); } if (HM()) HM().tilHeard([...P]); for (const p of P) if (!M.got.has(p) && pct(p).ok) { M.got.add(p); if (p !== X.page) tell('حُسبت الصفحة ' + AR(p) + ' ✓'); }
    // the page turns when its last word is heard, and goes to him when he reads on in the next one
    const l = M.o.F.last, p = X.page; if (l && !M.stopping && !document.querySelector('dialog[open]')) { const q = X.pageOf(X.ayat[l[0]]), e = M.o.F.first[p + 1] - 1, x = M.o.F.info(l[0]); if (q === p + 1 && r.m >= 8 || l[0] === e && l[1] >= x.S.length - 5) { if (p < 604 && M.turned !== p) { const c = pct(p); M.turned = p; X.go(p + 1); if (!c.ok) left(p, c); } } } draw(); }
  const ayN = n => n === 1 ? 'آية واحدة' : n === 2 ? 'آيتين' : AR(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' آيات' : ' آية');
  const left = (p, c) => { const m = c.miss; tell(m.length === 1 ? 'لم أسمع الآية ' + num(X.ayat[m[0]]) + ' من الصفحة ' + AR(p) + '.' : m.length ? 'لم أسمع ' + ayN(m.length) + ' من الصفحة ' + AR(p) + '.' : 'سمعتُ ' + AR(Math.floor(100 * c.k / c.n)) + '٪ من الصفحة ' + AR(p) + '.', 7000); };
  async function loop(M) { while (L === M && !M.stopping) { let did = false; try { did = await step(M, false); } catch (e) { console.warn(e); if (++M.bad > 5 || !(X.worker || X.session)) { M.stopping = true; close(M, 'خطأ أثناء الاستماع: توقف محرك السماع. اضغط الزر ليبدأ من جديد.'); return; } M.pos = M.S.end; }
      if (L !== M || M.stopping) break; const t = performance.now(); if (riw() !== M.riw) { stop(); break; } if (t - M.seen > 180000) { stop('توقّف سماع التلاوة، فلم أسمع قراءة منذ ثلاث دقائق.'); break; } if (t - M.seen > 25000 && !word && t - (M.hint || 0) > 60000) { M.hint = t; tell('لا أسمع قراءة هذه الصفحة. اقترب من الهاتف.', 6000); }
      if (X.page !== lastPg) { lastPg = X.page; draw(); } if (!did) await new Promise(r => setTimeout(r, 200)); } M.idle = true; }
  async function stop(why) { const M = L; if (!M || M.stopping) return; M.stopping = true; try { M.proc && M.proc.disconnect(); M.stream.getTracks().forEach(t => t.stop()); M.ac.close(); } catch (e) { } word = ''; draw(); const f = $('fab'); f.classList.remove('on'); f.innerHTML = W.ICO.mic;
    for (let i = 0; i < 400 && !M.idle; i++) await new Promise(r => setTimeout(r, 50)); const t0 = performance.now(); try { while (await step(M, true)) if (performance.now() - t0 > 600000) break; } catch (e) { console.warn(e); } close(M, why); }
  function close(M, why) { try { M.proc && M.proc.disconnect(); M.stream.getTracks().forEach(t => t.stop()); if (M.ac.state !== 'closed') M.ac.close(); } catch (e) { } document.removeEventListener('visibilitychange', M.wake); save(); L = null; bar(''); if (W.OwnShut) W.OwnShut(); if (!X.live) { fab(false); X.SCR.off(); Himma.off(); } if (X.engFree) X.engFree(); const p = X.page, c = pct(p); say('');
    const t = Himma.tilSum ? Himma.tilSum() : ''; Himma.toast(why || (t || (c.ok ? 'حُسبت الصفحة ' + AR(p) + ' ✓' : !c.k ? 'لم أسمع شيئًا من الصفحة ' + AR(p) + '.' : 'سمعتُ ' + AR(Math.floor(100 * c.k / (c.n || 1))) + '٪ من الصفحة ' + AR(p) + '. أكملها لتُحسب.'))); }

  // a page of his wird read in silence: one line in the strip says that it is not counted, and one touch opens the listening
  let OFF = null, ONCE = false; const KO = 'mus.tilOff'; function offOffer() { if (OFF) { OFF = null; if (!L) bar(''); } }
  function offer(p) { if (ONCE || L || busy || X.live || X.STARTING || document.querySelector('dialog[open]') || !document.body.classList.contains('calm') || W.Phone.mode() === 'light') return; try { if (localStorage.getItem(KO) === String(today())) return; } catch (e) { } if (document.body.classList.contains('lsn')) return; for (const id of ['fthB', 'phW', 'mutbox', 'micSay', 'tsjW']) { const e = $(id); if (e && !e.hidden) return; }
    ONCE = true; OFF = p; setTimeout(offOffer, 9000);   // once each time the program is opened, and it leaves by itself: the slider's place is given back
    bar('<span class="tlT">تُحسب الصفحة إذا قرأتَها بصوتك</span><span style="flex:1"></span><button type="button" data-tl="go">اسمع تلاوتي</button><button type="button" class="x" data-tl="x" aria-label="إغلاق">✕</button>'); const b = bar(); b.onclick = e => { const x = e.target.closest('[data-tl]'); if (!x) return; if (x.dataset.tl === 'x') { try { localStorage.setItem(KO, String(today())); } catch (z) { } offOffer(); } else start(); }; }
  W.Tilawa = { start, stop, on: () => !!L, heard, said, whole, offer, page() { offOffer(); if (L) draw(); }, _: () => L };
})(typeof window === 'undefined' ? globalThis : window);
