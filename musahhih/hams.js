/* مُصحِّح التلاوة — القراءة همسًا أو بصوت خافت بين الناس (طلبه في ٢٥ ديسمبر ٢٠٢٦: «يا دوبك لو بهمس فقط يبدأ يسمعني على طول … ويطلع الاخطاء اللي فيه كمان»).
   There are two engines. The first hears the ordinary voice, and nothing about that has changed. The second (data/ear, taught here) hears a whisper, and a low voice
   among people. Now and then both are asked about the same sound: the second says how whispered it is, and where the two hear alike the sound is clear and the first
   is followed; in a whisper, or where noise parts them, the second is. A whisper has no voice in it: two letters that differ only by the voice (الجهر) sound alike in
   it, so a mistake that rests on that alone is not judged.
   Figures and how they were measured: quran-corrector/bench/hams-2026-12-25.md in the project's files; lab: branch lab-hams. */
(() => { 'use strict'; const W = typeof window === 'undefined' ? globalThis : window;
  // two answers to one sound: how whispered it is (wh), and in how many of the moments in which either hears a letter both hear the same one (like)
  function pair(o, h) { const V = o.V, T = Math.min(o.T, h.T), A = new Int16Array(T), B = new Int16Array(T); let n = 0, s = 0, m = 0, k = 0;
    for (let t = 0; t < T; t++) { let a = 0, b = 0; for (let v = 1; v < V; v++) { if (o.lp[t * V + v] > o.lp[t * V + a]) a = v; if (h.lp[t * V + v] > h.lp[t * V + b]) b = v; } A[t] = a; B[t] = b; }
    for (let t = 0; t < T; t++) { if (B[t] && h.wh) { n++; s += 1 / (1 + Math.exp(-h.wh[t])); } if (!B[t] && !A[t]) continue; k++; let hit = false; for (let d = -3; d <= 3 && !hit; d++) hit = (B[t] ? A[t + d] : B[t + d]) === (B[t] || A[t]); if (hit) m++; }
    return { n, wh: n ? s / n : 0, k, like: k ? m / k : 1 }; }
  // how far the sound stands above what is behind it, in dB: the loud moments against the quiet ones (d: 80 bands x T moments, as the engines are given it, 0.4 s of nothing at both ends)
  function above(d, T) { const e = []; for (let t = 42; t < T - 42; t += 2) { let s = 0; for (let m = 4; m < 60; m += 2) s += d[m * T + t]; e.push(s / 28); } e.sort((x, y) => x - y); return e.length < 20 ? 60 : 40 * (e[Math.floor(e.length * 0.92)] - e[Math.floor(e.length * 0.08)]); }
  // how much what is behind him changes from moment to moment, its loudness aside: people talking 3.3 to 6, a fan or the echo of a hall 1 to 2.8 (in the quietest third of the sound; null when it is too short to say)
  function stir(d, T) { const G = [], E = []; for (let t = 42; t + 50 <= T; t += 8) { const v = new Float64Array(14); let e = 0; for (let b = 0; b < 14; b++) { let s = 0; for (let m = 4 + b * 4; m < 8 + b * 4; m++) for (let k = 0; k < 8; k++) s += d[m * T + t + k]; v[b] = 40 * s / 32; e += v[b] / 14; } G.push(v); E.push(e); }
    if (G.length < 24) return null; const c = E.slice().sort((x, y) => x - y)[Math.floor(0.3 * (G.length - 1))]; let s = 0, n = 0; for (const e of E) if (e <= c) n++;
    for (let b = 0; b < 14; b++) { let m = 0, q = 0; for (let i = 0; i < G.length; i++) if (E[i] <= c) { const x = G[i][b] - E[i]; m += x; q += x * x; } s += Math.sqrt(Math.max(0, q / n - (m / n) ** 2)) / 14; } return s; }
  // which engine is asked next, and whose answer is followed (runs beside the engines: infer-worker.js)
  // He leaves the first engine for a whisper, or where the two part and the sound does not stand clear of what is behind it; a learner's slips also part them a
  // little (the second is quicker to hear the verse as it should be), so in a clear place much more is asked, and where only a fan or the echo of a hall is behind him
  const LOW = 0.88, CLEAR = 0.76, BACK = 0.05, STEADY = 2.8;
  function router() { let L = [], N = 0, n = 0; const st = { ear: false, wh: false, like: 1, p: 0, ab: 60, stir: 9 };
    return { st, fresh() { L = []; N = n = 0; Object.assign(st, { ear: false, wh: false, like: 1, p: 0, ab: 60, stir: 9 }); }, need: () => N < 80 || n++ % 5 === 0 ? 'both' : st.ear ? 'ear' : 'voice',
      pick(a, b, d, T) { if (a && b) { const p = pair(a, b); if (p.k > 3) { L.push([p.k, p.like * p.k, p.n, p.wh * p.n, above(d, T) * p.k, stir(d, T)]); let k = 0, l = 0, m = 0, w = 0, q = 0, f = 0, g = 0, i = L.length - 1; for (; i >= 0 && k < 300; i--) { k += L[i][0]; l += L[i][1]; m += L[i][2]; w += L[i][3]; q += L[i][4]; if (L[i][5] !== null) { f += L[i][5] * L[i][0]; g += L[i][0]; } } L = L.slice(i + 1); N = k;
            st.like = l / k; st.ab = q / k; st.stir = g ? f / g : 9; st.p = m ? w / m : 0; st.wh = st.p > (st.wh ? 0.4 : 0.6); const lim = (st.ab > 24 || st.stir < STEADY ? CLEAR : LOW) - (k < 120 ? 0.05 : 0) + (st.ear ? BACK : 0); st.ear = st.wh || st.like < lim; } }
        return st.ear ? b || a : a || b; } }; }
  if (typeof document === 'undefined' && !W.HAMS_ALL) { W.Hams = { pair, router, above, stir }; return; }

  const PAIRS = ['دت', 'ذث', 'زس', 'زص', 'غخ', 'عح', 'ضط', 'جش', 'ظث'], SAME = new Set(PAIRS.flatMap(p => [p, p[1] + p[0]]));
  let on = false, ear = false, told = false, t0 = 0, found = false, near = false;
  const begin = () => { on = ear = told = found = near = false; t0 = performance.now(); };
  const note = st => { if (st) { on = !!st.wh; ear = !!st.ear; } };
  const base = g => (g || '').replace(/[َُِۣ۪ڇؙۜ]/g, '')[0] || '';
  const blind = e => (e.kind === 'letter' || e.kind === 'tajweed') && e.exp && e.got && base(e.exp) !== base(e.got) && SAME.has(base(e.exp) + base(e.got));
  // A true whisper is faint: a letter drops out, a doubled one sounds single, a vowel is lost, though he said them all (his own recording, Dec 25 2026: two or three such marks in al-Fatiha, none of them a slip).
  // So red in a whisper is for what was heard as something else, one vowel for another or one letter for another, or for a word that was not heard at all; the rest is not judged
  const V = 'َُِ', vow = g => [...(g || '')].filter(c => V.includes(c)).pop() || '';
  const other = e => e.kind === 'haraka' ? !!(vow(e.exp) && vow(e.got) && vow(e.exp) !== vow(e.got)) : e.kind === 'letter' ? !!base(e.got) && !vow(base(e.got)) && base(e.exp) !== base(e.got) : false;
  function gone(a, errs) { const out = new Set(); if (!a || !a.u) return out; let i = 0; for (const w of a.u.split(' ')) { const j = i + w.length, L = []; for (let k = i; k < j; k++) if (/[ء-غف-يٱ]/.test(a.u[k])) L.push(k); const D = errs.filter(e => e.kind === 'delete' && e.uth && e.uth[0] < j && e.uth[1] > i), n = L.filter(k => D.some(e => e.uth[0] <= k && e.uth[1] > k)).length; if (L.length > 1 && n >= 0.75 * L.length) D.forEach(e => out.add(e)); i = j + 1; } return out; }
  const FAINT = new Set(['shadda', 'haraka', 'letter', 'delete', 'insert', 'tajweed']);   // lengths (madd, ghunnah) are heard in a whisper too: left as they are
  function adjust(errs, a) { if (!on || !errs || !errs.length) return errs; const g = gone(a, errs), out = errs.filter(e => !blind(e) && (!FAINT.has(e.kind) || other(e) || g.has(e))).map(e => e.sev === 'red' && other(e) && e.conf < 0.6 ? { ...e, sev: 'yellow' } : e); for (const k of Object.keys(errs)) if (!/^\d+$/.test(k)) out[k] = errs[k]; return out; }
  // where he is, when the ordinary search has not found it: a fast whisper loses vowels and light letters, so what was heard is laid beside the isti'adha, the basmala and the ayat of the page he has open,
  // and the place is taken only when it fits well and clearly better than every other one there
  const FOLD = { 'د': 'ت', 'ذ': 'ث', 'ز': 'س', 'غ': 'خ', 'ع': 'ح', 'ض': 'ط', 'ج': 'ش', 'ظ': 'ث', 'ص': 'س' }, LONG = /[اۥۦ]/;
  function lay(R, q) { // the heard sounds q against the start of R: matches, less what does not fit; up to four sounds before it may belong to nothing
    const n = R.length, m = q.length, W = m + 1, S = new Float32Array((n + 1) * W), B = new Uint8Array((n + 1) * W); for (let j = 1; j <= m; j++) { S[j] = j <= 4 ? 0 : S[j - 1] - 0.6; B[j] = 2; } let bi = 0, bs = -99;
    for (let i = 1; i <= n; i++) { const o = i * W, skip = LONG.test(R[i - 1]) ? 0.1 : 0.3; S[o] = S[o - W] - skip; B[o] = 1; for (let j = 1; j <= m; j++) { const eq = R[i - 1] === q[j - 1]; let v = S[o - W + j - 1] + (eq ? 1 : -0.7), b = 0; if (S[o - W + j] - skip > v) { v = S[o - W + j] - skip; b = 1; } if (S[o + j - 1] - 0.6 > v) { v = S[o + j - 1] - 0.6; b = 2; } S[o + j] = v; B[o + j] = b; } if (S[o + m] > bs) { bs = S[o + m]; bi = i; } }
    const P = []; let i = bi, j = m; while (i > 0 && j > 0) { const b = B[i * W + j]; if (b === 0) { if (R[i - 1] === q[j - 1]) P.push([i - 1, j - 1]); i--; j--; } else if (b === 1) i--; else j--; }
    return { s: bs, m: P.length, P }; }   // P: the sounds that fit, the last one first
  // the last place at which three sounds in a row fit, long vowels in the text aside: he is followed from there
  function anchor(R, P) { for (let x = 0; x + 2 < P.length; x++) { let ok = P[x][1] - P[x + 2][1] === 2; for (let i = P[x + 2][0]; ok && i < P[x][0]; i++) if (!LONG.test(R[i]) && !P.slice(x, x + 3).some(p => p[0] === i)) ok = false; if (ok) return P[x + 2]; } return null; }
  function nearby(LC, q, prior) { if (prior == null || q.length < 8) return null; if (!LC.inv) { LC.inv = []; for (const [c, v] of LC.codes) LC.inv[v] = FOLD[c] || c; } const Q = [...q].map(v => LC.inv[v] || '?').slice(-60), off = q.length - Q.length, C = [], len = Math.ceil(Q.length * 2) + 10;
    const N = LC.first.length - 1, sp = [...(LC.special || [])], at = [...sp], from = k => Array.from({ length: Math.min(len, LC.sym.length - LC.first[k]) }, (_, i) => LC.first[k] + i); for (let k = Math.max(0, prior - 1); k < Math.min(N, prior + 16); k++) if (!sp.includes(k)) at.push(k);
    for (const k of at) { let pos = from(k); if (sp.includes(k) && prior <= 6) pos = pos.concat(from(1)).slice(0, len); const R = pos.map(x => LC.inv[LC.sym[x]]), b = lay(R, Q), a = b.m < 8 ? null : anchor(R, b.P); C.push({ s: b.s, m: b.m, pos: a ? pos[a[0]] : -1, end: b.m ? pos[b.P[0][0]] : -1, at: a ? a[1] + off : 0 }); }
    C.sort((x, y) => y.s - x.s); const b = C[0], c = C.find(x => Math.abs(x.end - b.end) > 6); if (!b || b.pos < 0 || b.s < 6 || b.s < 0.5 * Q.length || (c && b.s - c.s < 2)) return null; return { ai: LC.ai[b.pos], g: LC.gi[b.pos], predStart: b.at, norm: b.s / Q.length, ambiguous: false, faint: true }; }
  // one short line, once in a sitting
  function say(show) { if (on && !told) { told = true; show('أسمع همسك وأصحّحه، إلا ما يخفى في الهمس، كالشدّة والفرق بين الدال والتاء.'); } }
  // letters are heard, yet no place in the mushaf fits them: what is around him is louder than he is
  function step(r, live, show) { if (!r) return; if (r.mode === 'track') { found = true; say(show); return; } if (found || near || !live) return;
    if (performance.now() - t0 > 14000 && (r.heard || '').length > 12) { near = true; show('ما حولك أعلى من صوتك. قرّب الهاتف من فمك.'); } }
  function hook() { if (W.RiwX && !RiwX.hams) { const f = RiwX.adjust; RiwX.hams = 1; RiwX.adjust = (a, errs, full) => adjust(f(a, errs, full), a); }   // the last word before a mistake is shown or sounded

    const P = W.Engine && Engine.Locator && Engine.Locator.prototype; if (P && !P.hams) { const f = P.find; P.hams = 1; P.find = function (q, prior, o) { return f.call(this, q, prior, o) || (on && !(o && o.startsOnly) ? nearby(this, q, prior) : null); }; } }
  hook();

  // ---------- the second engine: brought once in the background, kept on the device, given to whichever worker listens ----------
  const KEY = 'model-ear1', FILE = 'data/ear/ear-1.onnx'; let busy = false;
  const buf = async () => { const b = await MusEng.kept.get(KEY); return b && b.byteLength > 2e7 ? b : null; };
  async function give(w) { try { if (!w || (W.Phone && Phone.little())) return; const b = await buf(); if (b) w.postMessage({ t: 'ear', buf: b }, [b]); else bring(w); } catch (e) {} }
  async function bring(w) { if (busy || (W.Phone && (Phone.metered() || Phone.little() || Phone.tight()))) return; busy = true;
    try { await new Promise(r => setTimeout(r, 15000)); while (MusEng.info().live) await new Promise(r => setTimeout(r, 15000)); const r = await fetch(FILE); if (!r.ok) return; const n = +r.headers.get('content-length') || 0, b = await r.arrayBuffer(); if (b.byteLength < 2e7 || (n && !r.headers.get('content-encoding') && b.byteLength !== n)) return;
      if (!(await MusEng.kept.put(KEY, b))) return; while (MusEng.info().live) await new Promise(r => setTimeout(r, 5000)); try { w.postMessage({ t: 'ear', buf: b }, [b]); } catch (e) {} } catch (e) {} finally { busy = false; } }
  W.Hams = { pair, router, above, stir, hook, nearby, begin, note, adjust, step, give, on: () => on, ear: () => ear, KEY };
})();
