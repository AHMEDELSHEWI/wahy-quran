/* مُصحِّح التلاوة — «صحِّح تسجيلًا»: a recording is picked and nothing else is asked (his words Dec 25: «وليه مفيش اوتوماتيك معرفة وتصحيح»).
   The place is found from the recording itself, in the riwaya he has chosen, and the sound then goes through the same way as his live recitation
   (the same follower, the same judgement, the same result), only faster: nothing sounds and the page is not marked until it is done.
   Kept here: place() (where in the Quran a heard text is), session() (the file in the microphone's stead) and the panel in «الإعدادات».
   place() lays the heard sounds against the whole Quran: engine.js's own finder looks for four sounds alike in a row and gives up on a voice heard
   with many slips (his whispered Fatiha, Dec 25: found by this one with 141 against 23 for the next best place, and not at all by the other).
   Needs from index.html: live, TAY, LOC, handleStep, stopLive, SessRec.file and the rest of the page's own names. Tests: branch lab-tasjil. */
(function (W) {
  'use strict';
  const SR = 16000, wait = ms => new Promise(r => setTimeout(r, ms));
  // ---------- where in the Quran ----------
  // every place where a stretch of the heard sounds fits: like +2, unlike or missing -1. s0..s1 bound the part of the Quran that is looked in.
  // Gives [{pos, end, score, q0, q1}], the best first, places apart from one another. Chance alone reaches 16 to 19.
  async function align(LOC, q, s0, s1, low) {
    const S = LOC.sym, m = q.length, H = new Int16Array(m + 1), B = new Int32Array(m + 1), J = new Int16Array(m + 1), top = new Map(); let T = Date.now();
    for (let i = s0; i < s1; i++) { const c = S[i]; let dh = 0, db = i, dj = 0, bs = 0, bj = 0, bb = 0, bq = 0;
      for (let j = 1; j <= m; j++) { const uh = H[j], ub = B[j], uj = J[j], hit = q[j - 1] === c; let v, b, k;
        if (dh > 0) { v = dh + (hit ? 2 : -1); b = db; k = dj; } else { v = hit ? 2 : 0; b = i; k = j - 1; }
        if (uh - 1 > v) { v = uh - 1; b = ub; k = uj; } if (H[j - 1] - 1 > v) { v = H[j - 1] - 1; b = B[j - 1]; k = J[j - 1]; } if (v < 0) v = 0;
        dh = uh; db = ub; dj = uj; H[j] = v; B[j] = b; J[j] = k; if (v > bs) { bs = v; bj = j; bb = b; bq = k; } }
      if (bs >= low) { const t = top.get(bb); if (!t || bs > t.score) top.set(bb, { pos: bb, end: i, score: bs, q0: bq, q1: bj }); }
      if ((i & 1023) === 0 && Date.now() - T > 40) { await wait(0); T = Date.now(); } }   // the screen is never held
    const out = []; for (const t of [...top.values()].sort((a, b) => b.score - a.score || a.pos - b.pos)) { if (!out.some(o => Math.abs(o.pos - t.pos) < 30 && Math.abs(o.score - t.score) > 0 || (t.pos <= o.end && t.end >= o.pos))) out.push(t); if (out.length >= 60) break; }
    return out;
  }
  // q: the heard sounds (LOC.symbols); n: how many ayat the Quran has in LOC (after them stand the isti'adha and the basmala); prior: the ayah before him on the screen.
  // Answers {ai, g, q0, same: other ayat where the very same is read} or null
  async function place(LOC, q, n, prior, from) {
    if (q.length < 6) return null; const N = LOC.first[n], F = LOC.first, len = 160;
    const near = c => prior != null && Math.abs(LOC.ai[c.pos] - prior) <= 40, ok = (c, m) => c && (c.score >= 26 || (c.score >= 12 && c.score >= 1.6 * m) || (c.score >= 17 && near(c)));
    // the isti'adha and the basmala are not the place: where they end in what was heard
    const spec = []; if (F.length > n + 2) for (const k of [n, n + 1]) { const c = (await align(LOC, q.slice(0, 90), F[k], F[k + 1], 10))[0]; if (c && c.score >= 1.1 * (F[k + 1] - F[k])) spec.push(c); }
    const over = c => spec.reduce((n, s) => n + Math.max(0, Math.min(c.q1, s.q1) - Math.max(c.q0, s.q0)), 0), own = c => c.score - 2 * over(c), last = to => Math.max(0, ...spec.filter(s => s.q1 <= to + 4).map(s => s.q1));
    const look = async (a, b, low) => { const z = q.slice(a, b), L = await align(LOC, z, from == null ? 0 : F[from], N, low || 12); for (const c of L) { c.q0 += a; c.q1 += a; } return L; };
    let L = await look(0, Math.min(q.length, len)), at = 0, m = Math.min(q.length, len);
    if (spec.length) { const e = Math.max(...spec.map(s => s.q1)), R = q.length - e >= 4 ? await look(e, Math.min(q.length, e + len), 6) : [], mr = Math.min(q.length - e, len);
      const h = R.filter(c => R[0].score - c.score <= 4 && LOC.start[LOC.ai[c.pos]] && LOC.gi[c.pos] <= 2 && c.score >= 1.1 * mr)[0], c = h || (ok(R[0], mr) ? R[0] : null);   // after them a surah begins: little is needed to know which
      if (c && (!L[0] || own(L[0]) < c.score && !(LOC.ai[L[0].pos] === 0 && L[0].end > F[1] + 8))) { L = h ? [h, ...R.filter(c => c !== h && c.score === h.score)] : R; at = e; m = mr; L.sure = 1; }
      else if (!L[0] || own(L[0]) < 12) { const b = q.length - e < 12 && L.find(c => LOC.ai[c.pos] === 0); return b ? { ai: 0, g: 0, q0: Math.max(0, b.q0 - LOC.gi[b.pos]), same: [], score: b.score } : null; } }
    if (L.length > 1 && L[0].score - L[1].score <= 3 && q.length > at + len) { const R = await look(at, Math.min(q.length, at + 3 * len)); if (R.length && R[0].score > L[0].score) { L = R; m = Math.min(q.length - at, 3 * len); } }   // alike for long: more of the recording tells them apart
    if (!L.sure && !ok(L[0], m - last(L[0] ? L[0].q0 : 0)) && from == null) return null; if (!L[0]) return null;
    const far = c => { const d = LOC.ai[c.pos] - prior; return d < 0 ? 40 - d : d; };   // on the open page or after it before what stands above it
    // the same words in several places: the one nearest to the page he has open, else the first in the mushaf
    let T = L.filter(c => L[0].score - c.score <= 3 && Math.abs(c.q0 - L[0].q0) < 12), c = T.filter(near).sort((x, y) => far(x) - far(y))[0];
    T = L.filter(z => z.score === (c || L[0]).score && Math.abs(z.q0 - (c || L[0]).q0) < 3); if (!c) c = T.sort((x, y) => x.pos - y.pos)[0];
    // something else of the Quran was read before it: he is followed from there
    const e = last(c.q0); if (c.q0 - e >= 13) { const R = await look(e, c.q0), b = R.find(z => own(z) >= 26); if (b) { c = b; T = [b]; } }
    let ai = LOC.ai[c.pos], g = LOC.gi[c.pos], q0 = c.q0; const left = F[ai + 1] - c.pos;
    // people begin at the head of an ayah: a few sounds that also fit the end of the one before (what is left of the basmala, a slip) do not move him there
    if (g > 0 && ai > 0 && ai + 1 < n && left <= 30) { const z = q.slice(last(c.q0), Math.min(q.length, last(c.q0) + len)), h = (await align(LOC, z, F[ai + 1], Math.min(N, F[ai + 1] + 2 * len), 12))[0]; if (h && h.pos - F[ai + 1] <= 4 && h.score >= Math.min(c.score, 2 * len) - 10) { g = h.pos - F[++ai]; q0 = last(c.q0) + h.q0; } }
    // and the ayah before it, heard too badly to count by itself, is taken when what was read there fits nothing else better than it
    if (g === 0 && ai > 0 && LOC.sura[ai - 1] === LOC.sura[ai]) { const e = last(q0), w = q0 - e; if (w >= 5) { const k = Math.max(0, ai - 2), h = (await align(LOC, q.slice(e, q0), F[LOC.sura[k] === LOC.sura[ai] ? k : k + 1], F[ai], 5))[0]; if (h && h.score >= 0.7 * w && F[ai] - h.end <= 4 && LOC.gi[h.pos] <= 3) { ai = LOC.ai[h.pos]; g = LOC.gi[h.pos]; q0 = e + h.q0; } } }
    if (g > 0 && g <= 5 && q0 - last(q0) >= Math.min(g, 2)) { q0 = Math.max(last(q0), q0 - g); g = 0; }   // a sound or two of the ayah's head was heard as something else
    return { ai, g, q0, score: c.score, same: T.filter(z => z !== c).map(z => LOC.ai[z.pos]) };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { align, place }; return; }
  const X = W.TSJX, { Riw, SessRec, SCR, AR, AYN, CW, esc, EMSG, dataIn, getStops, modelStart, stopLive, pageOf, ayahsOfPage, go, idbHas, idbGet, idbPut, runModel, ear2, drawPre, clearMarks, handleStep } = X;   // the page's own things (the end of index.html): X.name for those that change

  // ---------- the file, a stretch at a time ----------
  // a whole surah may last two hours: opened at once it would take more memory than a phone gives (460 MB and more), so m4a and mp3 are read from the
  // device and opened 40 seconds at a time. Each stretch begins a little before its place and is laid on the end of the one before, so no join is heard.
  const $ = id => document.getElementById(id), OPEN = 40, u32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0, u16 = (b, o) => (b[o] << 8) | b[o + 1], str = (b, o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  async function pcm(buf) { let d; try { d = await new OfflineAudioContext(1, 1, SR).decodeAudioData(buf.slice(0)); } catch (e) { const A = new (W.AudioContext || W.webkitAudioContext)(); try { d = await A.decodeAudioData(buf); } finally { A.close && A.close(); } }
    let x = d.getChannelData(0); if (d.numberOfChannels > 1) { const b = d.getChannelData(1), y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) y[i] = (x[i] + b[i]) / 2; x = y; }
    if (d.sampleRate !== SR) { const oc = new OfflineAudioContext(1, Math.ceil(d.duration * SR), SR), b = oc.createBuffer(1, x.length, d.sampleRate), s = oc.createBufferSource(); b.copyToChannel(x, 0); s.buffer = b; s.connect(oc.destination); s.start(); x = (await oc.startRendering()).getChannelData(0); }
    return x; }
  // m4a, mp4, 3gp with AAC inside: where every frame of the sound lies. null: something else, opened whole
  async function mp4(file, rd) { let o = 0, moov = null; const h0 = await rd(0, 12); if (str(h0, 4) !== 'ftyp') return null;
    while (o + 8 <= file.size) { const h = await rd(o, o + 16); let n = u32(h, 0); const k = str(h, 4); if (n === 1) n = u32(h, 8) * 4294967296 + u32(h, 12); else if (n === 0) n = file.size - o; if (n < 8) return null; if (k === 'moov') { moov = await rd(o, o + n); break; } if (k === 'moof') return null; o += n; }
    if (!moov) return null; const kids = (a, z) => { const L = []; while (a + 8 <= z) { const n = u32(moov, a); if (n < 8 || a + n > z) break; L.push([str(moov, a + 4), a + 8, a + n]); a += n; } return L; }, sub = (b, ...P) => { for (const k of P) { b = b && kids(b[1], b[2]).find(x => x[0] === k); } return b; };
    for (const tk of kids(8, moov.length).filter(x => x[0] === 'trak')) { const md = sub(tk, 'mdia'), hd = sub(md, 'hdlr'); if (!hd || str(moov, hd[1] + 8) !== 'soun') continue;
      const mh = sub(md, 'mdhd'), ts = u32(moov, mh[1] + (moov[mh[1]] === 1 ? 20 : 12)), st = sub(md, 'minf', 'stbl'), sd = sub(st, 'stsd'), tt = sub(st, 'stts'), sc = sub(st, 'stsc'), sz = sub(st, 'stsz'), co = sub(st, 'stco'), c8 = sub(st, 'co64'); if (!sd || !tt || !sc || !sz || !(co || c8) || str(moov, sd[1] + 12) !== 'mp4a') return null;
      let c = -1; for (let i = sd[1] + 16; i < sd[2] - 6; i++) if (moov[i] === 5) { let k = i + 1, n = 0; while (moov[k] & 128) { n = (n << 7) | (moov[k++] & 127); } n = (n << 7) | moov[k++]; if (n >= 2 && n <= 64 && k + n <= sd[2] && str(moov, sd[1] + 12) === 'mp4a' && moov[k] >> 3 && [2, 5, 29].includes(moov[k] >> 3)) { c = k; break; } } if (c < 0) return null;
      const fr = ((moov[c] & 7) << 1) | (moov[c + 1] >> 7), ch = (moov[c + 1] >> 3) & 15; if (fr > 12 || !ch) return null; const n = u32(moov, sz[1] + 8), one = u32(moov, sz[1] + 4), fsec = u32(moov, tt[1] + 12) / ts; if (!n || !(fsec > 0.005 && fsec < 0.2)) return null;
      const off = new Float64Array(n), len = new Uint32Array(n), nc = u32(moov, (co || c8)[1] + 4), ns = u32(moov, sc[1] + 4); let i = 0, r = 0; for (let k = 0; k < nc && i < n; k++) { while (r + 1 < ns && u32(moov, sc[1] + 8 + 12 * (r + 1)) <= k + 1) r++; let p = co ? u32(moov, co[1] + 8 + 4 * k) : u32(moov, c8[1] + 8 + 8 * k) * 4294967296 + u32(moov, c8[1] + 12 + 8 * k); for (let q = u32(moov, sc[1] + 12 + 12 * r); q > 0 && i < n; q--, i++) { len[i] = one || u32(moov, sz[1] + 12 + 4 * i); off[i] = p; p += len[i]; } }
      return { n: i, fsec, off, len, lead: 3, wrap: k => { const z = len[k] + 7; return [0xFF, 0xF1, 0x40 | (fr << 2) | (ch >> 2), ((ch & 3) << 6) | (z >> 11), (z >> 3) & 255, ((z & 7) << 5) | 31, 0xFC]; } }; }
    return null; }
  // mp3: every frame says how long it is; the whole file is gone over once
  async function mp3(file, rd) { const h = await rd(0, 10); let o = h[0] === 73 && h[1] === 68 && h[2] === 51 ? 10 + ((h[6] & 127) << 21 | (h[7] & 127) << 14 | (h[8] & 127) << 7 | (h[9] & 127)) : 0; const V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], R = [44100, 48000, 32000], off = [], len = [], B = 1 << 22; let b = new Uint8Array(0), at = 0, bad = 0, rate = 0, spf = 0;
    while (o + 4 <= file.size) { if (o < at || o + 4 > at + b.length) { at = o; b = await rd(o, Math.min(file.size, o + B)); if (b.length < 4) break; } const i = o - at, v = (b[i + 1] >> 3) & 3, br = b[i + 2] >> 4, sr = (b[i + 2] >> 2) & 3; if (b[i] !== 0xFF || (b[i + 1] & 0xE6) !== 0xE2 || v === 1 || br === 0 || br === 15 || sr === 3 || (rate && R[sr] / (v === 3 ? 1 : v === 2 ? 2 : 4) !== rate)) { if (!off.length && ++bad > 65536) return null; if (off.length) bad++; o++; continue; }
      rate = R[sr] / (v === 3 ? 1 : v === 2 ? 2 : 4); spf = v === 3 ? 1152 : 576; const z = Math.floor(spf / 8 * (v === 3 ? V1 : V2)[br] * 1000 / rate) + ((b[i + 2] >> 1) & 1); off.push(o); len.push(z); o += z; }
    return off.length > 20 && bad < file.size / 4 ? { n: off.length, fsec: spf / rate, off, len, lead: 10, wrap: null } : null; }
  // the sound from second t on: fill(n) sees to it that n samples lie in b (fewer: the file has ended), skip(n) lets go of them; at = the second b begins at
  async function source(file, t) { const rd = async (a, z) => new Uint8Array(await file.slice(a, Math.min(z, file.size)).arrayBuffer()); let P = null; try { P = await mp4(file, rd) || await mp3(file, rd); } catch (e) { console.warn(e); }
    let gain = 0; const loud = x => { let pk = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > pk) pk = v; } if (!gain && pk > 0.003) gain = pk < 0.5 ? 0.8 / pk : 1; const g = Math.min(gain || 1, pk > 0 ? 0.98 / pk : 1); const y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) y[i] = x[i] * g; return y; };
    let whole = null, i = 0, tail = null, wait1 = null; if (!P) { whole = await pcm(await file.arrayBuffer()); }
    const dur = P ? P.n * P.fsec : whole.length / SR; t = Math.max(0, Math.min(t || 0, dur)); i = P ? Math.floor(t / P.fsec) : Math.round(t * SR);
    const piece = async () => { if (whole) { if (i >= whole.length) return null; const x = whole.subarray(i, i += OPEN * SR); return loud(x); }
      if (i >= P.n) return null; const j = Math.min(P.n, i + Math.ceil(OPEN / P.fsec)), a = Math.max(0, i - P.lead), H = P.wrap ? 7 : 0; let n = 0; for (let k = a; k < j; k++) n += P.len[k] + H; const buf = new Uint8Array(n); let o = 0;
      for (let k = a; k < j;) { let z = k + 1; while (z < j && P.off[z] === P.off[z - 1] + P.len[z - 1]) z++; const r = await rd(P.off[k], P.off[z - 1] + P.len[z - 1]); for (let m = k, q = 0; m < z; m++) { if (H) { buf.set(P.wrap(m), o); o += 7; } buf.set(r.subarray(q, q + P.len[m]), o); o += P.len[m]; q += P.len[m]; } k = z; }
      let x; try { x = await pcm(buf.buffer); } catch (e) { console.warn('piece', a, e); x = new Float32Array(Math.round((j - a) * P.fsec * SR)); }   // a stretch that cannot be opened is silence, not the end
      let cut = Math.round((i - a) * P.fsec * SR); if (tail && a < i) { let e = 0; for (const v of tail) e += v * v; const m = tail.length; if (e > 1e-4 * m * 0.01) { let best = 0.6, bl = 0; for (let l = -1400; l <= 1400; l++) { const s = cut + l - m; if (s < 0 || s + m > x.length) continue; let c = 0, f = 0; for (let q = 0; q < m; q += 2) { c += tail[q] * x[s + q]; f += x[s + q] * x[s + q]; } const r = c / Math.sqrt((e / 2) * f + 1e-12); if (r > best) { best = r; bl = l; } } cut += bl; } }
      x = x.subarray(Math.max(0, cut)); tail = x.slice(-1600); i = j; return loud(x); };
    const S = { dur, whole: !P, b: new Float32Array(0), at: P ? i * P.fsec : i / SR, end: false,
      ahead() { if (!wait1 && !S.end) wait1 = piece().then(x => { wait1 = null; if (!x) { S.end = true; return; } const y = new Float32Array(S.b.length + x.length); y.set(S.b); y.set(x, S.b.length); S.b = y; }, e => { wait1 = null; S.end = true; throw e; }); return wait1; },
      async fill(n) { while (S.b.length < n && !S.end) await S.ahead(); return S.b.length; }, skip(n) { n = Math.min(n, S.b.length); S.b = S.b.slice(n); S.at += n / SR; } };
    return S; }

  // ---------- finding him in it ----------
  let busy = false, ASK = null;   // ASK: the recording whose place is being asked for
  const hear = async (x, way) => { const o = await Engine.inferLong(x, (d, T) => runModel(d, T, way)), t = Engine.ctcGreedy(o.lp, o.T, o.V, X.D.vocab), G = Engine.chunk(t.text), at = []; let k = 0; for (const g of G) { at.push(Math.max(0, t.times[k] * 0.02 - 0.4)); k += g.length; } return { q: X.LOC.symbols(G), at }; };
  async function spot(x, prior, from) { let heard = 0, best = null; for (const way of ['voice', 'ear']) { const h = await hear(x, way); heard = Math.max(heard, h.q.length); const p = await place(X.LOC, h.q, X.ayat.length, prior, from); if (p && (!best || p.score > best.score)) best = { ...p, t: h.at[p.q0] || 0 }; if (best && best.score >= 40) break; } return { ...best, heard }; }   // «ear»: the second engine, for a whisper and a low voice (hams.js)
  // the source is left standing a little before the first word read
  async function locate(S, prior, from) { let heard = 0; for (let n = 0; n < 25; n++) { const m = await S.fill(60 * SR); if (m < 0.6 * SR) break; const p = await spot(S.b.subarray(0, 60 * SR), prior, from); heard = Math.max(heard, p.heard); if (p.ai != null) { S.skip(Math.max(0, Math.round((p.t - 0.3) * SR))); return p; } if (S.end && m <= 60 * SR) break; S.skip(45 * SR); say('أبحث عن موضع التلاوة…'); } return { heard }; }

  async function engine() { const PH = W.Phone; for (;;) { if (X.session || X.worker) return true; if (PH.mode() === 'light') { await PH.before(); return false; } if (!(await PH.fetchOk(idbHas)) || !(await PH.fellOk())) return false; say('أجهّز محرّك السماع…'); await modelStart(); if (X.session || X.worker) return true; say(''); if (!(await PH.failed(X.NETFAIL))) return false; } }
  const nm = a => 'سورة ' + X.D.names[a.s - 1];

  // file: a recording just picked; pick: the first ayah he chose himself (only when it could not be found); job: one left unfinished when the program was closed
  async function start(file, pick, job) { if (busy) return; busy = true; let ask = ''; const T = $('toolsD');
    try { if (X.live) await stopLive(); hush('mic'); if (T && T.open) T.close(); say('أستمع إلى تسجيلك…'); if (!(await engine())) return; X.STARTING = true; say('أستمع إلى تسجيلك…');
      if (job && job.riw !== Riw.cur()) Riw.set(job.riw); await Promise.race([Promise.all([getStops(), RiwX.need()]), wait(8000)]); if (!X.LOC) { X.TAY = X.ayat.concat(X.EXTRA); X.LOC = new Engine.Locator(X.TAY); }
      let S = null; try { S = await source(file, job ? job.t : 0); await S.fill(SR); } catch (e) { console.warn(e); } if (!S || S.b.length < 0.6 * SR) { if (!job) ask = 'لم أستطع قراءة هذا الملف. اختر تسجيلًا صوتيًّا.'; forget(); return; }
      const prior = job ? job.ai : X.ayat.indexOf(X.sel && pageOf(X.sel) === X.page ? X.sel : ayahsOfPage(X.page).find(a => a.s > 0)); let p = await locate(S, pick != null ? pick : prior, pick);
      if (p.ai == null) { if (pick != null) { S = await source(file, 0); await S.fill(SR); p = { ai: pick, g: 0, same: [] }; } else if (!job) { ask = p.heard < 6 ? 'لم أسمع تلاوة واضحة في هذا التسجيل.' : 'لم أعرف موضع هذه التلاوة. اختر أول آية فيها.'; ASK = p.heard < 6 ? null : file; return; } else p = null; }
      ASK = null; await run(file, S, p, job); }
    catch (e) { console.warn(e); ask = 'لم يكتمل التصحيح: ' + EMSG(e) + '.'; }
    finally { X.STARTING = false; busy = false; say(''); if (ask) { draw(ask); UI2.setting('tsjP'); } else draw(); } }

  // what is done of a long recording stays if the program is closed: the file, the place reached and the marks found are kept until it is finished
  const KF = 'tsjFile', KJ = 'tsjJob', forget = async () => { await idbPut(KJ, 0); await idbPut(KF, 0); }, plain = E => E.map(e => ({ ...e }));

  // the file in the microphone's stead: the same session as startLive0 makes, fed a second at a time as fast as the phone hears it
  // (measured on his whispered Fatiha, Dec 25: a second at a time all seven ayat were followed, four at a time only two)
  async function run(file, S, p, job) { const a = p ? X.TAY[p.ai] : X.ayat[job.ai], two = X.EXTRA.length === 2, tr = new Engine.Tracker({ ayat: X.TAY, vocab: X.D.vocab, run: runModel, locator: X.LOC, prior: p ? p.ai : job.ai, isti: two ? X.ayat.length : -1, basm: two ? X.ayat.length + 1 : -1, patience: 3 });   // no one is there to say that he meant another passage: three whole ayat of it are the answer
    const Z = tr.stream, t0 = S.at, all = Math.max(1, S.dur - t0), long = S.dur > 90, sid = X.SESS = Date.now();
    const L = X.live = { file: S.dur, sid, stream: { getTracks: () => [] }, ac: { close() {} }, proc: null, tr, fd: { left: 0, get back() { return 0; }, seen() {}, push() {} }, quiet: true, told: {}, done: {}, looks: 0, busy: true, timer: 0, stopping: false, lags: [] };
    X.HOLD = null; X.LIVEPG = 0; X.PRE = {}; drawPre(); clearMarks(true); if (W.Hams) Hams.begin(); if (X.worker) X.worker.postMessage({ t: 'fresh' }); SessRec.file(file, S.dur); if (RiwX.tahrirReset) RiwX.tahrirReset(); SCR.on(); if (long && Phone.strong()) ear2();
    const J = { riw: Riw.cur(), dur: S.dur, t: t0, ai: p ? p.ai : job.ai, done: job ? job.done : [], at: Date.now() }; let kept = 0, keepT = 0; for (const [k, E, upto] of J.done) { const x = X.idx[k]; if (x) { X.lastErrs[k] = E; const c = ++X.CARDN; X.SHOWN[c] = { k, errs: E }; Nat.put(x, E, c, upto == null ? undefined : upto, null); } }
    if (long && !job) kept = idbPut(KF, file).then(ok => ok && idbPut(KJ, J)); const keep = force => { if (!long || L.end || (!force && Date.now() - keepT < 4000)) return; keepT = Date.now(); kept = Promise.resolve(kept).then(ok => job || ok !== false ? idbPut(KJ, { ...J, done: J.done.slice() }) : false); };
    X.sel = a; go(pageOf(a), ''); if (p) { tr.trackFrom(p.ai, p.g, Math.round(0.1 * SR)); tr.ent.sure = !(p.same && p.same.length); }
    const T0 = performance.now(); let fed = 0, over = 0, gone = 0, idle = 0;
    const tell = () => { const h = tr.ai >= 0 && tr.ai < X.ayat.length ? X.ayat[tr.ai] : a, d = Math.max(0.01, Math.min(1, (fed / SR - L.looks) / all)), el = (performance.now() - T0) / 1000, rest = el > 4 ? el / d * (1 - d) : 0; say(dataIn() ? nm(h) + ' ' + AR(AYN(h)) + (rest > 25 ? '، بقي ' + (rest < 75 ? 'نحو دقيقة' : CW(Math.round(rest / 60), '', 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة')) : '') : 'أنتظر الاتصال لأصحّح ما قرأته…', d, L); };
    const tick = setInterval(tell, 400); tell();
    try { while (!L.enough && !L.stopping) { if (!over) { if (S.b.length < 15 * SR) S.ahead(); const n = Math.min(STEP * SR, await S.fill(STEP * SR)); if (n > 0) { tr.push(S.b.subarray(0, n)); S.skip(n); fed += n; } if (S.end && !S.b.length) { tr.push(new Float32Array(1.5 * SR)); over = 1; } }
        const c0 = tr.ai + ':' + tr.c + ':' + tr.f0, r = await tr.step(false); handleStep(r); await X.TELLQ;
        for (const e of r.events) if (e.t === 'ayah' && X.TAY[e.ai].s > 0) { const k = X.TAY[e.ai].s + ':' + X.TAY[e.ai].a, t = t0 + Math.max(0, (tr.mode === 'track' ? tr.ayS : Z.end - SR) / SR - 0.5), ai = Math.min(X.ayat.length - 1, tr.ai); X.LOOKQ.then(() => { if (!X.lastErrs[k]) return; J.done = J.done.filter(x => x[0] !== k); J.done.push([k, plain(X.lastErrs[k])]); J.t = t; J.ai = ai; keep(); }); }
        while (L.looks > 45 && !L.enough && !L.stopping) await wait(60);
        // his place was lost and the follower has not found it again for a while: it is looked for here, as at the beginning
        if (tr.mode !== 'search' || tr.home && tr.home.out) gone = Z.end; else if (Z.end - gone > 12 * SR || (over && Z.end - gone > 2 * SR)) { const f = Math.max(Z.base, gone - 2 * SR), z = new Float32Array(Z.end - f); for (let i = 0; i < z.length; i++) z[i] = Z.sample(f + i); const h = await spot(z, tr.prior); gone = Z.end; if (h.ai != null) { tr.gone = null; tr.cand = null; tr.trackFrom(h.ai, h.g, Math.max(Z.base, f + Math.round((h.t - 0.15) * SR))); L.found = (L.found || 0) + 1; } }
        if (over) { if (r.events.some(e => e.t === 'ayah') || tr.ai + ':' + tr.c + ':' + tr.f0 !== c0) idle = 0; else if (++idle > 1) break; } }
      while (L.looks > 0.1 && !L.enough && !L.stopping) await wait(60); }
    finally { const fin = L.enough || !L.stopping; clearInterval(tick); L.end = 1; L.busy = false; say(''); W.TSJ = { sec: S.dur, ms: performance.now() - T0, found: L.found || 0, whole: S.whole }; await stopLive(); await kept; if (fin) await forget(); }
    const tw = p ? [...new Set(p.same)] : []; if (tw.length && W.Adawat && Adawat.toast) Adawat.toast('النص نفسه في ' + tw.slice(0, 2).map(i => nm(X.ayat[i]) + ' ' + AR(AYN(X.ayat[i]))).join('، و') + (tw.length > 2 ? ' وغيرهما' : '') + '.'); }
  const STEP = +new URLSearchParams(location.search).get('tsjstep') || 1;   // for the lab

  // ---------- the line at the bottom while it works: how far it has got, and the result so far at a touch ----------
  let BAR = null; function say(text, done, L) { if (!BAR) { if (!text) return; BAR = document.createElement('div'); BAR.id = 'tsjW'; BAR.setAttribute('role', 'status'); BAR.innerHTML = '<div class="tx"><span></span><i><u></u></i></div>'; document.body.append(BAR); } if (!text) { BAR.hidden = true; document.body.classList.toggle('tsjon', !BAR.hidden); BAR.querySelectorAll('button').forEach(b => b.remove()); return; }
    BAR.hidden = false; document.body.classList.toggle('tsjon', !BAR.hidden); BAR.querySelector('span').textContent = text; const i = BAR.querySelector('i'); i.style.display = done == null ? 'none' : ''; if (done != null) BAR.querySelector('u').style.width = Math.round(done * 100) + '%';
    if (L) { if (!BAR.querySelector('.e')) btn('e', 'يكفي', () => { L.enough = true; }); if (Nat.size() && !BAR.querySelector('.r')) btn('r', 'النتيجة', () => Nat.open()); } }
  const btn = (c, t, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.onclick = e => { e.stopPropagation(); f(); }; BAR.append(b); };
  // at opening: a recording the program was closed on
  async function left() { const J = await idbGet(KJ); if (!J || !J.t || busy || X.live) return; const f = await idbGet(KF); if (!f || !f.size || Date.now() - J.at > 7 * 864e5) { forget(); return; } if (busy || X.live) return; const m = Math.max(1, Math.round((J.dur - J.t) / 60)); say('بقي من تسجيلك ' + CW(m, '', 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة') + ' لم تُصحَّح.'); btn('r', 'أكمِل', () => { say(''); start(f, null, J); }); btn('e', 'لا', () => { say(''); forget(); }); }

  // ---------- the panel ----------
  function draw(msg) { const P = $('tsjP'); if (!P || !X.D) return; const ask = msg && ASK, B = P.querySelector('.tsj'), r = Riw.SN[Riw.cur()] || '';
    B.innerHTML = '<label class="tsjB">' + Rmz.svg('fixrec', null, 64) + '<b>اختر تسجيلك</b><input type="file" id="audio" accept="audio/*,video/*"></label>'
      + (msg ? '<div class="tsjM" role="alert">' + esc(msg) + '</div>' : '<div class="tsjN">آية أو سورة كاملة، وأعرف الموضع وحدي.</div>')
      + (ask ? '<div class="tsjA"><select id="tsjS" aria-label="السورة">' + X.D.names.map((n, i) => '<option value="' + (i + 1) + '">' + AR(i + 1) + ' ' + esc(n) + '</option>').join('') + '</select><select id="tsjV" aria-label="الآية"></select><button class="main" id="tsjG">صحِّح</button></div>' : '')
      + '<button type="button" class="tsjR" id="tsjRw" aria-label="الرواية: ' + esc(r) + '. اضغط لتغييرها">' + Rmz.svg('riwaya', null, 24) + '<span>رواية ' + esc(r) + '</span></button>';
    $('audio').onchange = e => { const f = e.target.files[0]; if (f) start(f); }; $('tsjRw').onclick = () => { $('toolsD').close(); $('mbM').click(); };
    if (ask) { const s = $('tsjS'), v = $('tsjV'), fill = () => { v.innerHTML = X.ayat.filter(a => a.s === +s.value).map(a => '<option value="' + X.ayat.indexOf(a) + '">' + AR(AYN(a)) + '</option>').join(''); }, a0 = ayahsOfPage(X.page).find(a => a.s > 0); if (a0) s.value = a0.s; fill(); if (a0) v.value = X.ayat.indexOf(a0); s.onchange = fill; $('tsjG').onclick = () => start(ASK, +v.value); } }
  { const F = 'env(safe-area-inset-bottom,0px)', st = document.createElement('style'); st.textContent = '.tsj{display:flex;flex-direction:column;align-items:center;gap:14px;padding:10px 4px 6px;text-align:center}.tsjB{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(100%,320px);box-sizing:border-box;padding:22px 16px;border-radius:24px;background:#fdedf4;border:2px solid #f0b6cf;cursor:pointer;position:relative}.tsjB:active{background:#fadfeb}.tsjB b{font-size:23px;color:#8f1a53;line-height:1.5}.tsjB input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;font-size:0}.tsjB:focus-within{outline:3px solid #b4236a;outline-offset:2px}.tsjN,.tsjM{font-size:18px;line-height:1.7;color:#33463b}.tsjM{color:#a3271f;font-weight:700}.tsjR{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:4px 18px;border-radius:999px;border:1px solid #d9caf6;background:#f1ebfc;color:#4f2d90;font:inherit;font-size:18px;font-weight:700}.tsjA{display:flex;gap:8px;width:100%;justify-content:center}.tsjA select{min-height:48px;font:inherit;font-size:18px;border-radius:12px;border:1px solid #cfe3d6;background:#fff;color:#1d2b24;padding:2px 8px;min-width:0;flex:1 1 40%}.tsjA #tsjV{flex:0 1 24%}.tsjA .main{min-height:48px;font-size:18px;padding:2px 18px}'
    + '#tsjW{position:fixed;left:0;right:0;bottom:var(--bbh,0px);height:44px;padding:0 10px;z-index:62;box-sizing:border-box;background:#fff;color:#17402b;display:flex;align-items:center;gap:8px;font-size:16.5px;font-weight:600;line-height:1.3}#tsjW[hidden]{display:none}body.calm>#tsjW{bottom:0;height:calc(44px + ' + F + ');padding-bottom:' + F + '}#tsjW .tx{flex:1;min-width:0}#tsjW .tx span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tsjW i{display:block;height:5px;border-radius:3px;background:#e3ebe5;overflow:hidden;margin-top:3px}#tsjW u{display:block;height:100%;width:0;background:#b4236a;border-radius:3px}#tsjW button{flex:none;height:38px;min-height:0;margin:0;padding:0 12px;border-radius:19px;font:inherit;font-weight:700;white-space:nowrap;border:0}#tsjW .r{background:#1f5f35;color:#fff}#tsjW .e{background:none;color:#44564b;padding:0 6px}body.tsjon>#jdW,body.tsjon>#micSay{display:none!important}'; document.head.append(st); }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#moreBtn') && !busy) draw(); }, true);
  setTimeout(function f(n) { if (!X.D || !X.ayat.length || !W.UI2) { if ((n || 0) < 60) setTimeout(f, 1000, (n || 0) + 1); return; } draw(); left(); }, 3500);
  W.Tasjil = { start, draw, place, align, source, busy: () => busy };
})(typeof window !== 'undefined' ? window : globalThis);
