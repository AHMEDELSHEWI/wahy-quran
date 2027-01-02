/* مشاركة الآيات: صورة بخط مصحف المدينة تحت إطار مزخرف فيه اسم السورة، أو نص.
   الآية من مصحف ١٤٠٥ المفتوح نفسه، بروايته ووجهه وعدّ آياته (riw1405.js يرسم الصفحة، وكلماتها هي التي هنا)، ولا تخرج برواية حفص مكان غيرها أبدًا:
   «ليه ؟ مش انا عملت نسخة من ١٤٠٥ من كل القراءات والروايات والطرق والأوجه» (٢ يناير ٢٠٢٧).
   لا يُكتب شيء تحت اسم السورة (طلبه في اليوم نفسه). واسم الرواية صغير في أسفل الصورة لغير حفص.
   الترجمة خانة يختارها القارئ في كل مرة («خليها خانة إضافية مش في كل المشاركة»): من QuranEnc.com كما نُشرت، بحواشيها واسمها ورقم إصدارها، ولا نغيّر فيها شيئًا.
   علامات الوقف في النص: علامات صفحات ١٤٠٥ نفسها (data/share/signs.json).
   الخطوط: fonts/README-KFGQPC.md. الزخرفة: ornament.js. الحروف: vec1405.js. */
window.AyahShare = (() => {
  'use strict';
  const V = '?v=2', W = 1600, AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.MushafCtx, name = s => C().D().names[s - 1] || '';
  const LS = { get(k, d) { try { return Object.assign({}, d, JSON.parse(localStorage.getItem(k) || '{}')); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const UI = '"Noto Naskh Arabic","Amiri Quran Local",serif', NUM = '"Amiri Quran Local","Noto Naskh Arabic",serif';
  // ---------- الخطوط والنصوص ----------
  const FT = {}, DT = {}, HAS = {};   // HAS: خطوط وصلت فعلًا
  // ما لم يصل في خمس عشرة ثانية لا يُنتظر، ويبقى تحميله جاريًا للمرة القادمة؛ وما لم يصل في دقيقتين يُقطع ليُطلب من جديد
  // وما تأخر مرة لا يُنتظر ثانية في النافذة نفسها، ولا يُنتظر بعده غيره إلا أربع ثوانٍ، فلا يطول الوقوف إذا انقطع الخط
  let SLOW = new Set(); const lim = (p, ms = 15000) => Promise.race([p, new Promise((_, no) => setTimeout(() => { SLOW.add(p); no(new Error('slow')); }, SLOW.has(p) ? 60 : SLOW.size ? Math.min(ms, 4000) : ms))]);
  const bring = async u => { const A = new AbortController(), t = setTimeout(() => A.abort(), 120000); try { const r = await fetch(u + V, { signal: A.signal }); if (!r.ok) throw new Error(u); return await r.arrayBuffer(); } finally { clearTimeout(t); } };
  const font = (fam, url) => lim(FT[fam] || (FT[fam] = bring(url).then(b => new FontFace(fam, b).load()).then(f => { document.fonts.add(f); HAS[fam] = 1; return fam; }).catch(e => { delete FT[fam]; throw e; })));
  const data = k => lim(DT[k] || (DT[k] = bring('data/share/' + k + '.json').then(b => JSON.parse(new TextDecoder().decode(b))).catch(e => { delete DT[k]; throw e; })));
  // أول أسماء السور في خط الأسماء، وبعد السورة السابعة والثلاثين فجوة في الترميز
  const NAME = s => String.fromCharCode(s <= 37 ? 0xFB8C + s : 0xFBD3 + s - 38), SURA = '\uFB8C', BASM = ['\uFB51', '\uFB52', '\uFB53'];
  // ---------- الآيات بعدّ الرواية وكلماتها ----------
  const QF = 'KFGQPC Local', HN = s => C().ayat().filter(a => a.s === s).length, wl = (s, a) => C().idx()[s + ':' + a].u.split(' ');
  // المصحف المفتوح: '' لمصحف حفص نفسه، وإلا فمفتاح الرواية والوجه بعد حضور كلماته وخطه. ولا يُبدل بحفص إن تعذَّر
  async function book(riw) { const R = window.Riw1405, has = !!(R && R.has(riw)); if (!has) { if (riw !== 'hafs') throw new Error('no ' + riw); return ''; } await lim(R.openCur(), 30000); return R.key(); }
  // مواضع أواخر الآيات: [آية، كلمة] بعدّ حفص؛ وآية البسملة في الفاتحة لا تُعدّ عند بعضهم، فتُكتب فوقها كسائر السور
  const ends = (key, s) => key && Riw1405.ends(s, HN(s)) || null, fat = (E, s) => s === 1 && E && E[0][0] === 2;
  const count = async (riw, s) => { const E = ends(await book(riw), s); return E ? E.length : HN(s); };
  // رقم الآية في عدّ الرواية: [أول، آخر]
  const inRiw = async (riw, s, a) => { const E = ends(await book(riw), s); if (!E) return [a, a]; const at = w => Math.min(E.length, 1 + E.filter(([b, v]) => b < a || b === a && v < w).length); return [at(0), at(wl(s, a).length - 1)]; };
  // النطاق بعدّ حفص: كل آية وما يدخل منها {a, w0, w1}، مع رقمها في الرواية
  function spans(E, s, from, to) { const o = []; if (!E) { for (let a = from; a <= to; a++) o.push({ a, w0: 0, w1: wl(s, a).length - 1, n: a }); return o; }
    for (let n = from; n <= to; n++) { let [a, w] = n > 1 ? E[n - 2] : [fat(E, s) ? 1 : 0, 1e4]; const [b, v] = E[n - 1]; for (; a <= b; a++, w = -1) { if (!a) continue; const m = wl(s, a).length - 1, x = { a, w0: w + 1, w1: a === b ? Math.min(v, m) : m, n }; if (x.w0 <= x.w1) o.push(x); } }
    return o; }
  const pageOf = async (s, a) => parseInt((await data('qcf')).s[s - 1][a - 1], 10);
  // كلمات النطاق: [{d: رسمها أو t: نصها وخطه f، k: 'w' كلمة | 's' علامة تلحق ما قبلها | 'n' رقم آية}]
  async function words(riw, s, from, to) { const T = [], key = await book(riw), E = ends(key, s), P = spans(E, s, from, to); T.bold = 0; T.qcf = 1; T.basm = from === 1 && s !== 9 && (s !== 1 || fat(E, s)); T.key = key;
    // حروف المصحف الحادّ نفسها كما على صفحته، ورقم الآية رقمه المطبوع
    if (window.Vec1405 && Vec1405.ok && window.Path2D) try { const pg = new Map(); for (const a of new Set(P.map(x => x.a))) { const p = await pageOf(s, a); if (!pg.has(p)) pg.set(p, await lim(Vec1405.load(p))); }
      // ما في كل آية من آيات حفص على صفحتها، بترتيبه
      for (const x of P) { const p = await pageOf(s, x.a), o = pg.get(p), z = p < 3 ? 1.155 : 1; let got = 0, w = -1;
        for (const l of o.L) if (Array.isArray(l[0])) for (const g of l) { if (g[2] !== s || g[3] !== x.a || g[1] === 'n') continue; const at = g[1] === 'w' ? w = g[4] : g[1] === 'h' ? w + 1 : w; if (at < x.w0 || at > x.w1) continue;
          const q = o.G[g[0]], e = { k: g[1] === 's' || g[1] === 'j' && T.length ? 's' : 'w', z, a: (q.n === undefined ? q.adv : q.n) / 4096 }; if (q.tx) { e.x = q.tx; e.f = Riw1405.fam(); } else e.d = new Path2D(q.d); if (g[1] === 'w') got++; T.push(e); }
        if (!got) throw new Error('vec'); const i = P.indexOf(x); if (!P[i + 1] || P[i + 1].n !== x.n) T.push({ k: 'n', n: x.n }); }
      return T; } catch (e) { console.warn('share vec', e); T.length = 0; }
    if (!key) try { const d = await data('qcf'), PP = new Set();
      for (let a = from; a <= to; a++) { const x = d.s[s - 1][a - 1], p = x.match(/^\d+/)[0], g = [...x.slice(p.length)], f = 'qcf' + p.padStart(3, '0'), sp = d.speck[p] || {}; PP.add(p); let sg = false;
        for (const c of g) { if (c === '|') { sg = true; continue; } T.push({ t: c, f, k: sg ? 's' : 'w', x: sp[c], z: +p < 3 ? 1.155 : 1 });   // خط الصفحتين الأوليين أصغر من بقية الصفحات
          sg = false; }
        T.push({ k: 'n', n: a }); }
      await Promise.all([...PP].map(p => font('qcf' + p.padStart(3, '0'), 'fonts/qcf/' + p.padStart(3, '0') + '.woff2'))); return T; } catch (e) { T.length = 0; }
    // بلا إنترنت وصفحته لم تُحفظ: نص الرواية نفسها بخط البرنامج المحفوظ
    await lim(document.fonts.load('40px "' + QF + '"'), 5000).catch(() => 0); T.qcf = 0;
    (await said(key, s, P)).forEach((x, i) => { for (const w of x.w) T.push({ t: w.k ? w.k + w.g : w.t, f: w.f, o: w.o, k: 'w' }); if (!P[i + 1] || P[i + 1].n !== x.n) T.push({ k: 'n', n: x.n }); }); return T; }
  // كلمات كل جزء نصًّا بترميز المجمع: {t: الكلمة بعلامتها، f: خطها، o: علامات توضع فوقها، g: علامة الوقف وحدها}
  async function said(key, s, P) { if (key) { await lim(Riw1405.text(), 30000); if (!Riw1405.texted()) throw new Error('no text'); } const SG = await data('signs').catch(() => null), o = [];
    for (const x of P) { const u = wl(s, x.a), sg = SG && SG.s[s] && SG.s[s][x.a] || [], W = []; for (let w = x.w0; w <= x.w1; w++) { let g = ''; for (let i = 0; i < sg.length; i += 2) if (sg[i] === w) g += sg[i + 1];
        const r = key && Riw1405.say(s, x.a, w), q = key ? Riw1405.sign(s, x.a, w) : null; if (q) { if (q.drop) g = g.slice(1); if (q.add && SG) g = (SG.x[q.add] || '') + g; } if (r && r.gone) continue; if (r && r.none) throw new Error('no word ' + s + ':' + x.a + ':' + w);
        const h = key ? Rasm.uth(u[w]).replace(/\u06DC$/, '') : u[w]; W.push(r && r.t ? { t: r.t + g, f: r.fam, o: r.o, k: r.o && r.k, g } : { t: h + (r && r.add || '') + g, f: QF, g }); } o.push({ a: x.a, n: x.n, w: W }); }
    return o; }
  // ---------- السطور ----------
  const probe = document.createElement('canvas').getContext('2d');
  // وحدات لا تنفصل: الكلمة وعلامتها، والكلمة الأخيرة ورقم آيتها
  function units(T, size) { const U = [], gap = size * (T.qcf ? .11 : .27); probe.direction = 'rtl';
    for (const t of T) { if (t.k === 'n') t.w = size * .98; else if (t.a !== undefined) t.w = t.a * size * t.z; else { probe.font = size * (t.z || 1) + 'px "' + t.f + '"'; t.w = probe.measureText(t.t).width; }
      const u = U[U.length - 1]; if (u && (t.k === 's' || t.k === 'n')) { const g = t.k === 'n' ? size * (T.qcf ? .13 : .2) : T.qcf ? 0 : size * .2; u.p.push([t, u.w + g]); u.w += g + t.w; if (t.k === 'n') { u.end = 1; u.w += size * (T.qcf ? .14 : .04); } } else U.push({ p: [[t, 0]], w: t.w }); }
    U.gap = gap; return U; }
  // أقل عدد من السطور، ثم أعدل توزيع لها
  function lines(U, max) { const n = U.length, g = U.gap, pre = [0]; for (const u of U) pre.push(pre[pre.length - 1] + u.w + g); const wid = (i, j) => pre[j] - pre[i] - g;
        const run = m => { const cost = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(-1), cnt = Array(n + 1).fill(0); cost[0] = 0;
      for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) { const w = wid(i, j); if (w > m && i < j - 1) break; if (cost[i] === Infinity) continue; const slack = Math.max(0, m - w) / m, last = j === n, c = cost[i] + (last ? slack * slack * .6 : slack * slack) + .0004; if (c < cost[j]) { cost[j] = c; from[j] = i; cnt[j] = cnt[i] + 1; } }
      const L = []; for (let j = n; j > 0; j = from[j]) L.unshift([from[j], j]); return L; };
    return run(max).map(([i, j]) => ({ u: U.slice(i, j), w: wid(i, j) })); }
  const LH = T => T.qcf ? 1.72 : 1.95;
  const SIZES = [150, 142, 134, 126, 118, 110, 102, 96];
  // حجم الخط يتبع طول النص، والنص الطويل يتوزع على أكثر من صورة عند آخر الآيات ما أمكن
  function plan(T, o, head, foot) { const max = W - 2 * 72, step = Math.pow(1.13, o.size || 0); let size, L, U;
    const one = units(T, 150 * step), w1 = one.reduce((x, u) => x + u.w + one.gap, -one.gap), z1 = Math.min(150, Math.floor(150 * max / w1));   // الآية القصيرة في سطر واحد
    if (z1 >= 104) { U = units(T, z1 * step); L = lines(U, max + 4); if (L.length === 1) return { size: z1 * step, lh: z1 * step * LH(T), pages: [L] }; }
    for (const z of SIZES) { size = z; U = units(T, z * step); L = lines(U, max); if (L.length <= 1 ? L[0].w <= max : head + foot + L.length * z * step * LH(T) <= W * 1.12) break; }
    size *= step; const lh = size * LH(T), room = Math.floor((W * 2 - head - foot) / lh); if (L.length <= room) return { size, lh, pages: [L] };
    // قسّم الآيات على الصور
    const A = []; let cur = []; for (const u of U) { cur.push(u); if (u.end) { A.push(cur); cur = []; } } if (cur.length) A.push(cur);
    const pages = []; let pg = []; const fit = x => { const q = [].concat(...x); q.gap = U.gap; return lines(q, max); };
    for (const a of A) { if (pg.length && fit([...pg, a]).length > room) { pages.push(fit(pg)); pg = []; } pg.push(a); if (pg.length === 1) { let l = fit(pg); while (l.length > room) { pages.push(l.slice(0, room)); const rest = [].concat(...l.slice(room).map(x => x.u)); pg = [rest]; l = fit(pg); } } }
    if (pg.length) pages.push(fit(pg)); return { size, lh, pages }; }
  // ---------- الرسم ----------
  const ART = {}; const art = (k, w, h) => { const id = k + Math.round(w); return ART[id] || (ART[id] = Promise.resolve(Ornament[k]()).then(t => Ornament.img(t, w, h)).catch(e => { delete ART[id]; throw e; })); };
  // أرقام الآيات كما طُبعت: رقم الآية نفسه من سورة البقرة، في كل رواية
  const DG = {}; const digits = async N => { if (!window.Vec1405 || !Vec1405.ok || !window.Path2D) return; try { const d = await data('qcf'); await Promise.all([...new Set(N)].filter(n => !DG[n] && n <= 286).map(async n => { const q = (await Vec1405.words(2, n, parseInt(d.s[1][n - 1], 10))).find(x => x.kind === 'n'), b = q && q.ring && q.ring.nb; if (b) DG[n] = { d: new Path2D(q.ring.num), b }; })); } catch (e) { console.warn('share digits', e); } };
  const ring = z => art('ayah', z * Ornament.AYAH[0] / Ornament.EM, z * Ornament.AYAH[1] / Ornament.EM);
  function drawWord(g, t, x, y, size, bold) { // x: يمين الكلمة
    size *= t.z || 1; if (t.d) { const k = size / 4096; g.save(); g.translate(x - t.w, y); g.scale(k, k); g.fill(t.d); g.restore(); return; }
    // كلمة كُتبت على صفحة الرواية بخط المجمع: بحجمها ومكانها وثقلها هناك، وما فوقها من علامات لا موضع لها في الخط
    if (t.a !== undefined || t.o) { const P = Riw1405.PEN, e = t.x || { t: t.t, o: t.o, x0: 0 }, fs = t.x ? size * P.fs : size, ox = t.x ? x - t.w + P.gl * size - e.x0 / 4096 * size : x; g.save(); g.direction = 'rtl'; g.textAlign = 'right'; g.strokeStyle = g.fillStyle; g.lineJoin = 'round';
      const put = (c, X, Y, z) => { g.font = z + 'px "' + t.f + '"'; g.fillText(c, X, Y); if (t.x) { g.lineWidth = P.sw * size; g.strokeText(c, X, Y); } }; put(e.t, ox, y, fs); for (const [c, dx, dy, z] of e.o || []) put(c, ox + dx * fs, y + dy * fs, fs * z); g.restore(); return; }
    g.font = size + 'px "' + t.f + '"'; g.textAlign = 'left'; g.direction = 'rtl'; const lx = x - t.w; g.save();
    if (t.x) { const p = new Path2D(); p.rect(-10, -10, W + 20, 40000); for (const [a, b, c, d] of t.x) p.rect(lx + (a - .012) * size, y + (b - .012) * size, (c - a + .024) * size, (d - b + .024) * size); g.clip(p, 'evenodd'); }
    g.fillText(t.t, lx, y); if (bold) { g.lineWidth = bold * size; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle; g.strokeText(t.t, lx, y); } g.restore(); }
  function drawNum(g, n, x, y, size, im) { const w = size * Ornament.AYAH[0] / Ornament.EM, h = size * Ornament.AYAH[1] / Ornament.EM, cx = x - size * .49, cy = y - size * .25; g.drawImage(im, cx - w / 2, cy - h / 2, w, h); const q = DG[n]; g.save(); g.fillStyle = '#0d0d0d';
    if (q) { const k = size / 4096; g.translate(cx - (q.b[0] + q.b[2]) / 2 * k, cy - (q.b[1] + q.b[3]) / 2 * k); g.scale(k, k); g.fill(q.d); }
    else { const s = AR(n), fs = size * (s.length > 2 ? .3 : .4); g.font = fs + 'px ' + NUM; g.textAlign = 'center'; g.direction = 'rtl'; const m = g.measureText(s); g.fillText(s, cx, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
    g.restore(); }
  const BG = { cream: '#fff9ee', white: '#ffffff' };
  // رأس الصورة: الإطار وفي وسطه اسم السورة، ولا شيء تحته
  async function headOf(g, s) { const bx = 32, bw = W - 64, bh = bw * Ornament.BAND[1] / Ornament.BAND[0], by = 40; const [im] = await Promise.all([art('band', bw, bh), font('kf-names', 'fonts/bsml.woff2').catch(() => null)]);
    if (!g) return by + bh;
    g.drawImage(im, bx, by, bw, bh); g.fillStyle = '#111'; g.direction = 'rtl'; g.textAlign = 'left'; const cx = W / 2, cy = by + bh / 2;
    if (HAS['kf-names']) { let z = 124; const parts = [NAME(s), SURA]; let m, tot; for (;;) { g.font = z + 'px "kf-names"'; m = parts.map(t => g.measureText(t)); tot = m[0].width + m[1].width + z * .16; if (tot <= bw * (Ornament.GAP - .02) && Math.max(...m.map(q => q.actualBoundingBoxAscent)) + Math.max(...m.map(q => q.actualBoundingBoxDescent)) <= bh * .64 || z < 60) break; z -= 4; }
      const up = Math.max(...m.map(q => q.actualBoundingBoxAscent)), dn = Math.max(...m.map(q => q.actualBoundingBoxDescent)), y = cy + (up - dn) / 2; let x = cx - tot / 2; x += cx - ((x - m[0].actualBoundingBoxLeft) + (x + m[0].width + z * .16 + m[1].actualBoundingBoxRight)) / 2;   /* في المنتصف تمامًا بحبر الكلمتين لا بمسافاتهما */ g.fillText(parts[0], x, y); g.fillText(parts[1], x + m[0].width + z * .16, y); }
    else { g.textAlign = 'center'; g.font = '84px "Amiri Quran Local"'; g.fillText('سورة ' + name(s), cx, cy + 26); }
    return by + bh; }
  // اسم الرواية صغيرًا في أسفل الصورة، لغير حفص
  function foots(g, t, y) { g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#5d6b64'; let z = 42; do g.font = z + 'px ' + NUM; while (g.measureText(t).width > W - 160 && (z -= 2) > 24); g.fillText(t, W / 2, y); g.restore(); }
  async function mark(g, y) { const im = await ring(58); g.font = '38px ' + NUM; g.direction = 'rtl'; const t = 'مُصحِّح التلاوة', w = g.measureText(t).width, x = (W + w + 58) / 2; g.drawImage(im, x - 46, y - 39, 44, 53); g.fillStyle = '#8a6a2c'; g.textAlign = 'right'; g.fillText(t, x - 60, y); }
  // o: {riw, s, from, to, size, align, bg, mark}. يعود بعدد الصور، و one(i) ترسم الصورة i وحدها
  async function prep(o) { const T = await words(o.riw, o.s, o.from, o.to), label = o.label || '', basm = T.basm;
    await lim(document.fonts.load('40px "Amiri Quran Local"'), 5000).catch(() => 0); const h0 = await headOf(null, o.s), bh = basm ? 150 : 0, foot = (o.mark ? 120 : 34) + (label ? 76 : 0);
    const P = plan(T, o, h0 + bh, foot), num = await ring(P.size); await lim(digits(T.filter(t => t.k === 'n').map(t => t.n)), 8000).catch(() => 0);
    const H0 = (i, n) => h0 + (i ? 0 : bh) + n * P.lh + P.size * .34, X = o.tr ? await trLines(o) : [], PG = P.pages.map((L, i) => ({ L, i, x: [], y: H0(i, L.length) }));
    // الترجمة تحت الآيات، وما لم تسعه الصورة الأخيرة في صورة بعدها
    if (X.length) { const max = W * 2 - foot, sum = A => A.reduce((t, l) => t + l.h, 0); let c = PG[PG.length - 1]; if (c.y + sum(X) > max && c.y + sum(X.slice(0, 6)) > max) PG.push(c = { L: [], i: -1, x: [], y: h0 + 30 }); for (const l of X) { if (c.y + l.h > max) PG.push(c = { L: [], i: -1, x: [], y: h0 + 30 }); c.x.push([l, c.y]); c.y += l.h; } }
    return { o, n: PG.length, one: async at => { const { L, i, x: XL, y: end } = PG[at], top = h0 + (i ? 0 : bh), H = Math.round(end + (XL.length ? 24 : 0) + foot), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.fillStyle = BG[o.bg] || BG.cream; g.fillRect(0, 0, W, H); await headOf(g, o.s);
      if (basm && !i && HAS['kf-names']) { g.fillStyle = '#111'; g.font = '92px "kf-names"'; g.textAlign = 'left'; g.direction = 'rtl'; const w = BASM.map(t => g.measureText(t).width); let x = W / 2 + (w[0] + w[1] + w[2] + 16) / 2; BASM.forEach((t, q) => { x -= w[q]; g.fillText(t, x, h0 + 112); }); }
      let y = top + P.lh * .5 + P.size * .5;
      L.forEach((l, k) => { const just = o.align === 'fill' && L.length > 1 && l.w > (W - 144) * .72 && !(k === L.length - 1 && i === P.pages.length - 1), full = just ? W - 144 : l.w, ex = just && l.u.length > 1 ? (full - l.w) / (l.u.length - 1) : 0; let x = W / 2 + full / 2;
        for (const u of l.u) { for (const [t, dx] of u.p) { g.fillStyle = '#0d0d0d'; if (t.k === 'n') drawNum(g, t.n, x - dx, y, P.size, num); else drawWord(g, t, x - dx, y, P.size, T.bold); } x -= u.w + P.size * (T.qcf ? .11 : .27) + ex; }
        y += P.lh; });
      for (const [l, Y] of XL) { if (l.rule) { g.fillStyle = '#b98f3c'; g.fillRect(W / 2 - 170, Y + l.h / 2, 340, 4); continue; } g.font = l.font; g.fillStyle = l.c; g.direction = l.r ? 'rtl' : 'ltr'; g.textAlign = l.mid ? 'center' : l.r ? 'right' : 'left'; g.fillText(l.t, l.mid ? W / 2 : l.r ? W - 72 : 72, Y + l.h * .7); }
      if (label) foots(g, label, H - (o.mark ? 120 : 40)); if (o.mark) await mark(g, H - 44); return cv; } }; }
  async function draw(o) { const r = await prep(o), out = []; for (let i = 0; i < r.n; i++) out.push(await r.one(i)); return out; }
  // عشر صور على الأكثر. والنطاق الطويل جدًّا يُعرف من عدد كلماته قبل إحضار خطوط صفحاته (الصورة نحو ١٢٠ كلمة بالحجم المعتاد)
  const MOST = 10; async function long(o) { let n = 0; for (const x of spans(ends(await book(o.riw), o.s), o.s, o.from, o.to)) n += x.w1 - x.w0 + 1; return n > 1800 / Math.pow(1.13, 2 * (o.size || 0)); }
  // ---------- صورة الوقفة والتدبر: الآية ثم الكلام وصاحبه ----------
  async function note(x, a, by) { const riw = C().riw ? C().riw() : 'hafs', [n0, n1] = await inRiw(riw, a.s, a.a), T = await words(riw, a.s, n0, n1), label = named(riw); await lim(document.fonts.load('40px "Amiri Quran Local"'), 5000).catch(() => 0);
    const h0 = await headOf(null, a.s), max = W - 144; let z = 110; let U, L; for (;;) { U = units(T, z); L = lines(U, max); if (L.length <= 5 || z <= 64) break; z -= 8; }
    const lh = z * LH(T), fs = x.length > 900 ? 44 : x.length > 400 ? 50 : 58, tf = fs + 'px "Noto Naskh Arabic","Amiri Quran Local",serif'; probe.font = tf; probe.direction = 'rtl'; const R = [];
    for (const para of String(x).split('\n')) { let cur = ''; for (const w of para.split(' ')) { const t = cur ? cur + ' ' + w : w; if (probe.measureText(t).width > max && cur) { R.push(cur); cur = w; } else cur = t; } R.push(cur); }
    const y1 = h0 + L.length * lh + z * .5, H = Math.round(y1 + 60 + R.length * fs * 1.75 + 170 + (label ? 66 : 0)), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = BG.cream; g.fillRect(0, 0, W, H); await headOf(g, a.s);
    const num = await ring(z); await digits(T.filter(t => t.k === 'n').map(t => t.n)); let y = h0 + lh * .5 + z * .5; for (const l of L) { let X = W / 2 + l.w / 2; for (const u of l.u) { for (const [t, dx] of u.p) { g.fillStyle = '#0d0d0d'; if (t.k === 'n') drawNum(g, t.n, X - dx, y, z, num); else drawWord(g, t, X - dx, y, z, 0); } X -= u.w + U.gap; } y += lh; }
    g.fillStyle = '#b98f3c'; g.fillRect(W / 2 - 170, y1 + 6, 340, 4); g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#22302a'; g.font = tf; y = y1 + 60 + fs; for (const t of R) { g.fillText(t, W / 2, y); y += fs * 1.75; }
    g.fillStyle = '#5d6b64'; g.font = '40px "Noto Naskh Arabic","Amiri Quran Local",serif'; g.fillText(by, W / 2, H - 56 - (label ? 66 : 0)); if (label) foots(g, label, H - 52); return cv; }
  // ---------- النص ----------
  // ترميز المجمع إلى الترميز الشائع الذي ترسمه الخطوط الأخرى: السكون سكونًا، ودائرة ما لا يُنطق علامتها، والتنوين تنوينًا
  const plain = t => t.replace(/\u0640+(?=[\u0621-\u064A])/g, '').replace(/\u0652/g, '\u06DF').replace(/\u06E1/g, '\u0652').replace(/\u0657/g, '\u064B').replace(/\u065E/g, '\u064C').replace(/\u0656/g, '\u064D').replace(/\u034F/g, '').replace(/\s+/g, ' ');
  async function ayat(o) { const key = await book(o.riw), P = spans(ends(key, o.s), o.s, o.from, o.to), A = []; for (const x of await said(key, o.s, P)) { const t = x.w.map(w => key ? plain(w.t) : w.t).join(' '), l = A[A.length - 1]; if (l && l[0] === x.n) l[1] += ' ' + t; else A.push([x.n, t]); } return A; }
  async function text(o) { const A = await ayat(o), one = o.from === o.to; return '﴿' + (one ? A[0][1] : A.map(([n, t]) => t + ' (' + AR(n) + ')').join(' ')) + '﴾\n[' + name(o.s) + ': ' + AR(o.from) + (one ? '' : '-' + AR(o.to)) + ']' + (o.label ? '\n' + o.label : ''); }
  // الآية وحدها كما يقرؤها صاحب الرواية المفتوحة، لمن ينسخها مع كلام (tadabbur.js)
  async function here(a) { const riw = C().riw ? C().riw() : 'hafs', [from, to] = await inRiw(riw, a.s, a.a); return text({ riw, s: a.s, from, to, label: named(riw) }); }
  // اسم الرواية وطريقها ووجهها كما يُكتب مع الآية؛ ولا شيء لحفص
  function named(riw) { if (riw === 'hafs') return ''; const w = window.Riw1405 ? Riw1405.wajh() : '', t = (window.RiwX && RiwX.wajhOf(riw) || {}).tariq; return (riw === 'khalaf_al_ashir' ? 'بقراءة ' : 'برواية ') + (C().riwName ? C().riwName() : '') + (riw === 'warsh' ? ' من طريق ' + (t === 'asbahani' ? 'الأصبهاني' : 'الأزرق') : '') + (w ? '، ' + w : ''); }
  // ---------- الترجمة ----------
  const API = 'https://quranenc.com/api/v1/', BOX = 'quranenc-v1', ST = {}; let LG = null;   // الخزانة نفسها التي تحفظ فيها شاشة اللغات معاني القرآن (lang.js)
  const langs = () => LG ? Promise.resolve(LG) : data('tarjama').then(j => LG = j);
  async function got(u, days) { const c = window.caches ? await caches.open(BOX) : null, h = c && await c.match(u); if (h && (!days || Date.now() - (+h.headers.get('x-at') || 0) < days * 864e5 || !navigator.onLine)) return h.json();
    const A = new AbortController(), t = setTimeout(() => A.abort(), 30000); try { const r = await fetch(u, { signal: A.signal }); if (!r.ok) throw new Error('http ' + r.status); const b = await r.text(), j = JSON.parse(b); if (c) try { await c.put(u, new Response(b, { headers: { 'content-type': 'application/json', 'x-at': String(Date.now()) } })); } catch (e) {} return j; } catch (e) { if (h) return h.json(); throw e; } finally { clearTimeout(t); } }
  // اسمها ورقم إصدارها؛ وإن صدرت نسخة أحدث تُركت السور المحفوظة منها لتُجلب من جديد، كما في lang.js
  async function about(x) { if (ST[x.q]) return ST[x.q]; const i = x.qt ? Object.assign(await got(API + 'translations/updates?key=' + x.q, 7), { title: x.qt }) : ((j => j.translations || j.result || [])(await got(API + 'translations/list/' + x.l + '/?localization=' + x.l, 7))).find(t => t.key === x.q); if (!i || !i.version) throw new Error('no ' + x.q);
    try { const k = 'mus.langq:' + x.q, o = localStorage.getItem(k); if (o && o !== i.version) { const c = await caches.open(BOX); for (const r of await c.keys()) if (r.url.includes('/translation/sura/' + x.q + '/')) await c.delete(r); } localStorage.setItem(k, i.version); } catch (e) {} return ST[x.q] = i; }
  const zero = (x, n) => x.z ? String(n).replace(/\d/g, d => String.fromCharCode(x.z + +d)) : String(n);
  const carries = (t, a) => { const x = t.slice(0, 14).replace(/\p{Nd}/gu, c => { const n = c.codePointAt(0); return n < 128 ? c : (n - [0x660, 0x6f0, 0x7c0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0x17e0, 0x1040].filter(b => b <= n).pop()) % 10; }); return new RegExp('^\\s*[\\[(]?' + a + '(?!\\d)\\s*([\\]).:।-]|\\s)').test(x); };
  // {x: اللغة، t: [معاني الآيات]، f: [حواشيها]، by: [المصدر وما يلزم قوله]}. الأرقام فيها بعدّ حفص، لأن الترجمة عليه
  async function meaning(o) { const x = (await langs()).find(l => l.c === o.tr); if (!x) throw new Error('lang'); const key = await book(o.riw), A = [...new Set(spans(ends(key, o.s), o.s, o.from, o.to).map(q => q.a))], i = await about(x), j = await got(API + 'translation/sura/' + x.q + '/' + o.s), M = {}; for (const r of j.result || []) M[+r.aya] = r;
    const t = [], f = []; for (const a of A) { const r = M[a], m = r && (r.translation || '').trim(); if (!m) throw Object.assign(new Error('empty'), { none: o.s + ':' + a }); t.push((A.length > 1 && !carries(m, a) ? zero(x, a) + '. ' : '') + m); if (r.footnotes) f.push(r.footnotes.trim()); }
    const L = window.Lang, rn = o.label && L && L.ready && L.code === x.c && L.t(o.label) || '', by = [i.title + ' · QuranEnc.com · ' + x.v + ' ' + i.version + ' · ' + o.s + ':' + A[0] + (A.length > 1 ? '-' + A[A.length - 1] : '')]; if (o.riw !== 'hafs') by.push((rn ? rn + ' · ' : '') + x.h); return { x, t, f, by }; }
  // الكلام سطورًا بعرض الصورة؛ ولغات لا تفصل كلماتها بمسافة تُقطع بين كلماتها لا وسطها
  function wrap(t, f, max, lang) { probe.font = f; const o = [], seg = /^(zh|ja|th|km)$/.test(lang) && window.Intl && Intl.Segmenter ? new Intl.Segmenter(lang, { granularity: 'word' }) : null;
    for (const p of String(t).split(/\r?\n/)) { if (!p.trim()) continue; let W = seg ? [] : p.trim().split(/\s+/).map((w, i) => (i ? ' ' : '') + w); if (seg) for (const { segment: q } of seg.segment(p.trim())) if (W.length && /^[\p{P}\p{M}\s]+$/u.test(q) && !/^[「『（《“(\[]/.test(q)) W[W.length - 1] += q; else W.push(q);
      let c = ''; for (let w of W) { if (c && probe.measureText(c + w).width > max) { o.push(c.trim()); c = ''; w = w.trimStart(); } while (!c && probe.measureText(w).width > max) { let n = w.length - 1; while (n > 1 && probe.measureText(w.slice(0, n)).width > max) n--; o.push(w.slice(0, n)); w = w.slice(n); } c += w; } if (c.trim()) o.push(c.trim()); }
    return o; }
  async function trLines(o) { const m = await meaning(o), fam = 'Roboto,"Segoe UI",system-ui,' + (m.x.f ? m.x.f + ',' : '') + '"Noto Naskh Arabic","Amiri Quran Local",sans-serif', tall = /Nastaliq/.test(m.x.f || '') ? 2.3 : 1.62, len = m.t.join(' ').length, big = Math.round((len > 1500 ? 42 : len > 700 ? 48 : 54) * Math.pow(1.06, o.size || 0)), O = [{ rule: 1, h: 56 }];
    const add = (t, z, c) => { const f = (m.x.f && /Nastaliq/.test(m.x.f) ? z + 'px ' + m.x.f + ',' : z + 'px ') + fam, L = wrap(t, f, W - 144, m.x.c), mid = o.align !== 'fill' && L.length < 4; for (const l of L) O.push({ t: l, font: f, h: z * tall, c, r: m.x.r, mid }); };
    for (const t of m.t) add(t, big, '#22302a'); if (m.f.length) { O.push({ t: '', font: '10px serif', h: 22, c: '#000' }); for (const t of m.f) add(t, Math.round(big * .74), '#4d5a53'); } O.push({ t: '', font: '10px serif', h: 22, c: '#000' }); for (const t of m.by) add(t, 34, '#5d6b64'); return O; }
  const trText = async o => { const m = await meaning(o); return { x: m.x, t: m.t.join('\n') + (m.f.length ? '\n\n' + m.f.join('\n') : '') + '\n\n' + m.by.join('\n') }; };
  // ---------- الشاشة ----------
  const CSS = `
#shrD{width:min(100%,560px);max-width:100%;height:100dvh;max-height:100dvh;margin:0 auto;padding:0;border:0;background:#fff;overflow:hidden;border-radius:0}
#shrD[open]{display:flex;flex-direction:column}
#shrD .st{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-bottom:1px solid var(--line);flex:none}
#shrD .st b{font-size:20px;color:var(--green)}
#shrD button{font:inherit;font-size:16px;line-height:1.3;border:1px solid #b9c9bd;background:#fff;color:#1d3b28;border-radius:12px;min-height:42px;padding:4px 12px;margin:0}
#shrD button[aria-pressed=true],#shrD button.go{background:var(--green);color:#fff;border-color:var(--green)}
#shrD .rw{display:flex;gap:8px;align-items:center;padding:8px 12px 0;flex:none}
#shrD .rw>*{flex:1 1 0}
#shrD .stp{display:flex;align-items:center;border:1px solid #b9c9bd;border-radius:12px;overflow:hidden;min-height:42px}
#shrD .stp button{border:0;border-radius:0;flex:none;width:40px;padding:0;font-size:22px;background:#eef6f1}
#shrD .stp label{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;font-size:14px;color:var(--soft)}
#shrD .stp input{font:inherit;font-size:18px;color:var(--ink);width:2.3em;border:0;background:none;text-align:center;padding:0;outline-offset:-2px}
#shrD .su{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding-inline:8px}
#shrD .rw .xs{flex:0 0 46px;padding:0}
#shrD .pv{flex:1 1 auto;min-height:0;margin:10px 12px 0;background:#eef1ee;border-radius:14px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;padding:8px}
#shrD .pv canvas{max-width:100%;max-height:100%;width:auto;height:auto;border-radius:6px;box-shadow:0 1px 8px rgba(0,0,0,.14)}
#shrD .pv .tx{background:#fff;border-radius:10px;padding:12px;width:100%;max-height:100%;overflow:hidden;white-space:pre-wrap;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;text-align:center;line-height:1.95}
#shrD .tx .tr{font-family:Roboto,"Segoe UI",system-ui,"Noto Naskh Arabic",sans-serif;-webkit-text-stroke:0;font-size:.72em;line-height:1.6;text-align:start;border-top:2px solid #b98f3c;margin-top:.6em;padding-top:.7em;unicode-bidi:isolate}
#shrD .ck{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:8px}
#shrD .ck i{width:20px;height:20px;border:2px solid #2f6b4f;border-radius:5px;flex:none;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:15px;line-height:1;background:#fff;color:#2f6b4f}
#shrD .sg.lgt{grid-template-columns:repeat(3,minmax(0,1fr));align-content:start;grid-auto-rows:minmax(0,46px);gap:6px}#shrD .sg.lgt button{font-size:15px}
#shrD .nt{flex:none;padding:6px 14px 0;font-size:14px;line-height:1.5;color:#6b4d10}
#shrD .pgs{display:flex;align-items:center;justify-content:center;gap:12px;padding:6px 12px 0;font-size:15px;color:var(--soft);flex:none}
#shrD .fin{display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));flex:none}
#shrD .fin button{flex:1;min-height:48px;font-size:18px;font-weight:700}
#shrD .sg{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:1fr;gap:3px;padding:8px}
#shrD .sg button{min-height:0;padding:0 1px;font-size:clamp(11px,min(3.4vw,1.9vh),15px);border-radius:7px;border-color:var(--line);overflow:hidden;white-space:nowrap;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15}
#shrD .sg small{font-size:clamp(10px,1.66vh,13px);color:var(--soft)}#shrD .sg [aria-pressed=true] small{color:#fff}
@media (max-width:430px){#shrD .rw{padding-inline:10px;gap:6px}#shrD .stp label{gap:3px}}
#shrD [hidden]{display:none!important}`;
  let D = null, S = null, OUT = [], PG = 0, job = 0, R = null, CUR = null;   // R: الصور المهيّأة للنطاق المعروض، CUR: المعروضة منها، ولا يبقى في الذاكرة غيرها
  const free = c => { if (c) c.width = c.height = 0; }, drop = () => { free(CUR); CUR = R = null; OUT = []; };
  const ic = { a: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M7 12h10M5 18h14"/></svg>', f: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>' };
  function build() { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); D = document.createElement('dialog'); D.id = 'shrD'; D.dir = 'rtl'; D.setAttribute('aria-label', 'مشاركة'); document.body.appendChild(D); D.addEventListener('click', click); D.addEventListener('change', change); D.addEventListener('focusin', e => { if (e.target.matches('input')) e.target.select(); });
    D.addEventListener('cancel', e => { if (D.querySelector('.sg')) { e.preventDefault(); frame(); run(); } });   // زر الرجوع في قائمة السور يعود إلى المشاركة
    D.addEventListener('close', () => { if (D.open) return; ++job; clearTimeout(tm); tm = 0; drop(); D.innerHTML = ''; });
    let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!D.open || !D.querySelector('.pv')) return; if (S.kind === 'text') run(); else if (CUR) page(); }, 150); }); }
  const stepper = (k, t) => '<div class="stp"><button type="button" data-st="' + k + '" data-d="-1" aria-label="' + t + ': السابقة">−</button><label>' + t + ' <input data-in="' + k + '" inputmode="numeric" autocomplete="off" value="' + AR(S[k]) + '" aria-label="' + t + ' الآية"></label><button type="button" data-st="' + k + '" data-d="1" aria-label="' + t + ': التالية">+</button></div>';
  function frame() { const img = S.kind !== 'text', b = (k, v, t, x = '') => '<button type="button" data-o="' + k + '" data-v="' + v + '" aria-pressed="' + (S[k] === v) + '"' + x + '>' + t + '</button>';
    D.innerHTML = '<div class="st"><b>مشاركة</b><button type="button" data-x="close">إغلاق</button></div>'
      + '<div class="rw"><button type="button" class="su" data-x="sura" style="flex:1.4">' + esc(name(S.s)) + '</button>' + b('kind', 'img', 'صورة') + b('kind', 'text', 'نص') + '</div>'
      + '<div class="rw">' + stepper('from', 'من') + stepper('to', 'إلى') + '</div>'
      + (img ? '<div class="rw"><div class="stp" style="flex:0 0 116px"><button type="button" data-z="-1" aria-label="أصغر">−</button><label>الخط</label><button type="button" data-z="1" aria-label="أكبر">+</button></div>' + b('align', 'center', ic.a, ' class="xs" aria-label="توسيط السطور"') + b('align', 'fill', ic.f, ' class="xs" aria-label="سطور ممتلئة"') + '<button type="button" class="xs" data-x="bg" aria-label="لون الورقة" style="background:' + BG[S.bg] + ';border:2px solid #b98f3c"></button><button type="button" data-x="mark" aria-pressed="' + !!S.mark + '" style="font-size:15px;padding:2px 6px">اسم البرنامج</button></div>' : '')
      + '<div class="rw"><button type="button" class="ck" data-x="tr" aria-pressed="' + !!S.tr + '"><i aria-hidden="true">' + (S.tr ? '✓' : '') + '</i><span>الترجمة</span></button>' + (S.tr ? '<button type="button" class="su" data-x="lang" data-nolang aria-label="لغة الترجمة" dir="auto">' + esc((LG.find(l => l.c === S.tr) || {}).n) + ' ▾</button>' : '') + '</div>'
      + '<div class="nt"' + (S.note ? '' : ' hidden') + '>' + esc(S.note) + '</div><div class="pv" aria-live="polite"></div><div class="pgs" hidden></div>'
      + '<div class="fin"><button type="button" class="go" data-x="go">مشاركة</button>' + (img ? '' : '<button type="button" data-x="copy">نسخ</button>') + '</div>'; }
  async function paint() { const id = ++job, pv = D.querySelector('.pv'); if (!pv) return; const go = D.querySelector('[data-x=go]'); go.disabled = true;
    try { if (S.kind === 'text') { const t = await text(S), m = S.tr ? await trText(S) : null; if (id !== job) return; OUT = [t + (m ? '\n\n' + m.t : '')]; pv.innerHTML = '<div class="tx"></div>'; const x = pv.firstChild; x.textContent = t;
        if (m) { const e = document.createElement('div'); e.className = 'tr'; e.setAttribute('data-nolang', ''); e.dir = m.x.r ? 'rtl' : 'ltr'; e.lang = m.x.l; if (m.x.f) e.style.fontFamily = (/Nastaliq/.test(m.x.f) ? '' : 'Roboto,system-ui,') + m.x.f + ',sans-serif'; if (/Nastaliq/.test(m.x.f || '')) e.style.lineHeight = '2.1'; e.textContent = m.t; x.appendChild(e); x.style.overflowY = 'auto'; } D.querySelector('.pgs').hidden = true; for (let z = 26; z >= (m ? 17 : 9); z--) { x.style.fontSize = z + 'px'; if (x.scrollHeight <= x.clientHeight + 1) break; } }
      else { if (!pv.firstChild) pv.innerHTML = '<span style="color:var(--soft)">أُعدّ الصورة…</span>'; const o = Object.assign({}, S), far = await long(o); if (id !== job) return; const r = far ? null : await prep(o); if (id !== job) return;
        if (far || r.n > MOST) { drop(); D.querySelector('.pgs').hidden = true; pv.innerHTML = '<span style="padding:20px;text-align:center;line-height:1.8">النطاق طويل، فاختر آيات أقل، أو شاركه نصًّا.</span>'; go.textContent = 'مشاركة'; return; }
        const i = Math.min(PG, r.n - 1), c = await r.one(i); if (id !== job) return free(c); drop(); R = r; PG = i; CUR = c; page(); }
      go.disabled = false; } catch (e) { if (id !== job) return;
      // الترجمة وحدها لم تصل: تبقى مشاركة الآية كما هي، ويُقال السبب
      if (S.tr) { let ok = 1; try { await meaning(S); } catch (er) { ok = 0; S.note = er.none ? 'آيات بلا ترجمة في هذه النسخة: ' + er.none : 'تظهر معاني الآيات بعد الاتصال بالإنترنت أول مرة.'; } if (id !== job) return; if (!ok) { S.tr = ''; frame(); return run(); } }
      drop(); D.querySelector('.pgs').hidden = true; pv.innerHTML = '<span style="padding:20px;text-align:center">تعذَّر إعداد ' + (S.kind === 'text' ? 'النص' : 'الصورة') + '. تأكَّد من الاتصال بالإنترنت، ثم أعد فتح المشاركة.</span>'; console.warn('share', e); } }
  async function turn(i) { const id = ++job, r = R, go = D.querySelector('[data-x=go]'); go.disabled = true; try { const c = await r.one(i); if (id !== job) return free(c); free(CUR); CUR = c; PG = i; page(); go.disabled = false; } catch (e) { if (id === job) run(); } }
  // المعاينة: نسخة مصغَّرة ناعمة، والمرسَل هو الصورة الكاملة
  function fit(c, pv) { const r = pv.getBoundingClientRect(), dp = Math.min(3, window.devicePixelRatio || 1), k = Math.min(1, (r.width - 16) / c.width, (r.height - 16) / c.height); if (!(k > 0)) return c;
    const w = Math.round(c.width * k), h = Math.round(c.height * k), v = document.createElement('canvas'); v.width = Math.round(w * dp); v.height = Math.round(h * dp); v.style.cssText = 'width:' + w + 'px;height:' + h + 'px';
    const g = v.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, v.width, v.height); return v; }
  function page() { const pv = D.querySelector('.pv'), g = D.querySelector('.pgs'), n = R.n; g.hidden = n < 2; if (n > 1 && !g.firstChild) g.innerHTML = '<button type="button">السابقة</button>'; pv.replaceChildren(fit(CUR, pv)); D.querySelector('[data-x=go]').textContent = window.MusahhihLib && n > 1 ? 'مشاركة الصورة المعروضة' : 'مشاركة'; g.hidden = n < 2; if (n > 1) g.innerHTML = '<button type="button" data-pg="-1"' + (PG ? '' : ' disabled') + '>السابقة</button><span>الصورة ' + AR(PG + 1) + ' من ' + AR(n) + '</span><button type="button" data-pg="1"' + (PG < n - 1 ? '' : ' disabled') + '>التالية</button>'; }
  const keep = () => LS.set('mus.share', { kind: S.kind, size: S.size, align: S.align, bg: S.bg, mark: S.mark, tl: S.tl });
  const sync = () => { for (const k of ['from', 'to']) { const i = D.querySelector('[data-in=' + k + ']'); if (i) i.value = AR(S[k]); } };
  let tm = 0, busy = null; const run = () => busy = paint(), soon = () => { clearTimeout(tm); tm = setTimeout(() => { tm = 0; run(); }, 140); };
  const num = i => parseInt(i.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''), 10);
  // ما كُتب في «من» و«إلى» ثم ضُغط بعده «مشاركة» أو «نسخ» فورًا: تُنتظر صورة النطاق المكتوب أو نصه، فلا يخرج غيره باسمه
  async function fresh() { for (const k of ['from', 'to']) { const i = D.querySelector('[data-in=' + k + ']'); if (i && num(i) && num(i) !== S[k]) setN(k, num(i)); }
    for (let b = null; tm || b !== busy;) { if (tm) { clearTimeout(tm); tm = 0; run(); } b = busy; await b; } const go = D.querySelector('[data-x=go]'); return D.open && !!go && !go.disabled; }
  function setN(k, v) { v = Math.max(1, Math.min(S.max, v || S[k])); S[k] = v; if (S.from > S.to) { if (k === 'from') S.to = v; else S.from = v; } PG = 0; sync(); soon(); }
  function change(e) { const i = e.target.closest('[data-in]'); if (i) setN(i.dataset.in, num(i)); }
  function suras() { ++job; clearTimeout(tm); tm = 0; drop(); D.innerHTML = '<div class="st"><b>اختر السورة</b><button type="button" data-x="back">رجوع</button></div><div class="sg">' + C().D().names.map((n, i) => '<button type="button" data-su="' + (i + 1) + '" aria-pressed="' + (S.s === i + 1) + '"><small>' + AR(i + 1) + '</small>' + esc(n) + '</button>').join('') + '</div>'; }
  // لغات الترجمة كلها في شاشة واحدة، أربع مجموعات كما في شاشة اللغات
  const TABS = [['w', 'غرب آسيا ووسطها'], ['s', 'جنوب آسيا وشرقها'], ['a', 'أفريقيا'], ['e', 'أوروبا']];
  function tongues(tab) { ++job; clearTimeout(tm); tm = 0; drop(); const me = LG.find(l => l.c === (S.tr || S.tl)); tab = tab || (me || LG.find(l => (navigator.languages || []).some(q => q.slice(0, 2) === l.c)) || { g: 'e' }).g;
    D.innerHTML = '<div class="st"><b>لغة الترجمة</b><button type="button" data-x="back">رجوع</button></div><div class="rw" role="tablist">' + TABS.map(([k, n]) => '<button type="button" role="tab" data-tab="' + k + '" aria-pressed="' + (k === tab) + '" style="font-size:13px;padding:2px 4px">' + n + '</button>').join('') + '</div><div class="sg lgt" data-nolang>' + LG.filter(l => l.g === tab).map(l => '<button type="button" dir="auto" lang="' + l.l + '" data-lg="' + l.c + '" aria-pressed="' + (!!me && l.c === me.c) + '">' + esc(l.n) + '</button>').join('') + '</div>';
    for (const b of D.querySelectorAll('.lgt button')) for (let f = 15; f > 10 && b.scrollWidth > b.clientWidth + 1; f--) b.style.fontSize = f - 1 + 'px'; }
  async function translate(b) { S.note = ''; if (S.tr) { S.tr = ''; PG = 0; frame(); return run(); } b.disabled = true; try { await langs(); } catch (e) { S.note = 'تعذَّر الفتح الآن. يلزم الاتصال بالإنترنت أول مرة.'; frame(); return run(); }
    const w = window.Lang && Lang.code !== 'ar' ? Lang.code : S.tl; if (!LG.some(l => l.c === w)) return tongues(); S.tr = S.tl = w; PG = 0; frame(); return run(); }
  async function click(e) { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.st) return setN(d.st, S[d.st] + +d.d);
    if (d.z) { S.size = Math.max(-4, Math.min(4, (S.size || 0) + +d.z)); PG = 0; keep(); return soon(); }
    if (d.o) { S[d.o] = d.v; PG = 0; keep(); frame(); return run(); }
    if (d.pg) { if (R && CUR) busy = turn(PG + +d.pg); return; }
    if (d.su) { S.s = +d.su; S.max = await count(S.riw, S.s); S.from = S.to = 1; PG = 0; frame(); return run(); }
    if (d.tab) return tongues(d.tab); if (d.lg) { S.tr = S.tl = d.lg; S.note = ''; PG = 0; keep(); frame(); return run(); } if (d.x === 'tr') return translate(b); if (d.x === 'lang') return tongues();
    if (d.x === 'close') return D.close(); if (d.x === 'sura') return suras(); if (d.x === 'back') { frame(); return run(); }
    if (d.x === 'bg') { S.bg = S.bg === 'white' ? 'cream' : 'white'; keep(); b.style.background = BG[S.bg]; return run(); }
    if (d.x === 'mark') { S.mark = !S.mark; keep(); b.setAttribute('aria-pressed', String(S.mark)); return run(); }
    if (d.x === 'copy') { if (!await fresh()) return; try { await navigator.clipboard.writeText(OUT[0]); b.textContent = 'نُسخ'; setTimeout(() => { b.textContent = 'نسخ'; }, 1500); } catch (er) { b.textContent = 'تعذَّر النسخ'; } return; }
    if (d.x === 'go') send(); }
  const title = (o = S) => 'سورة ' + name(o.s) + '، ' + (o.from === o.to ? 'الآية ' + AR(o.from) : (o.to === o.from + 1 ? 'الآيتان ' : 'الآيات ') + AR(o.from) + '-' + AR(o.to));
  const blob = c => new Promise(r => c.toBlob(r, 'image/png')), nm = (r, i) => 'ayah-' + r.o.s + '-' + r.o.from + (r.o.to > r.o.from ? '-' + r.o.to : '') + (r.n > 1 ? '-p' + (i + 1) : '') + '.png';
  // الصور كلها ملفات: تُرسم واحدة بعد واحدة، وتُخلى كل واحدة من الذاكرة قبل التي تليها
  const files = r => r.f || (r.f = (async () => { const F = []; for (let i = 0; i < r.n; i++) { if (R !== r) throw new Error('gone'); const c = await r.one(i), b = await blob(c); free(c); F.push(new File([b], nm(r, i), { type: 'image/png' })); } return F; })().catch(e => { r.f = null; throw e; }));
  async function send() { if (!await fresh()) return; const L = window.MusahhihLib;
    if (S.kind === 'text') { const t = OUT[0]; if (L && typeof L.shareText === 'function' && L.shareText(t, title()) === 'ok') return; if (!L && navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } window.GiveFile(new Blob([t], { type: 'text/plain' }), 'ayah.txt', title()); return; }
    const r = R, i = PG, t = title(r.o);
    if (!L && r.n > 1 && navigator.canShare) { const go = D.querySelector('[data-x=go]'); go.disabled = true; go.textContent = 'تُعدّ الصور…'; const F = await files(r).catch(() => null); if (R !== r || !D.open) return; go.disabled = false; go.textContent = 'مشاركة';
      if (F && navigator.canShare({ files: F })) { try { await navigator.share({ files: F, title: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; if (e && e.name === 'NotAllowedError') { go.textContent = 'الصور جاهزة، اضغط لمشاركتها'; return; } } } }   // المتصفح لا يفتح المشاركة إذا طال الانتظار بعد الضغطة
    const b = CUR && await blob(CUR); if (b) window.GiveFile(b, nm(r, i), t); }
  async function open(a) { if (!D) build(); const riw = C().riw ? C().riw() : 'hafs';
    S = Object.assign(LS.get('mus.share', { kind: 'img', size: 0, align: 'center', bg: 'cream', mark: true, tl: '' }), { riw, s: a.s, from: a.a, to: a.a, max: 1, note: '', label: named(riw), tr: '' });
    PG = 0; ++job; clearTimeout(tm); tm = 0; drop(); SLOW = new Set(); const s = S; if (S.kind !== 'text') font('kf-names', 'fonts/bsml.woff2').catch(() => 0);
    D.innerHTML = '<div class="st"><b>مشاركة</b><button type="button" data-x="close">إغلاق</button></div><div class="pv"><span style="color:var(--soft)">أُعدّ ' + (S.kind === 'text' ? 'النص' : 'الصورة') + '…</span></div>'; if (!D.open) { D.showModal(); D.classList.remove('tdrop'); }   // كلمات الرواية قد يتأخر وصولها، فلا تبقى الصفحة بيضاء
    try { [s.from, s.to] = await inRiw(riw, a.s, a.a); s.max = await count(riw, a.s); }
    catch (e) { if (S !== s || !D.open) return; console.warn('share', e); D.querySelector('.pv').innerHTML = '<span style="padding:20px;text-align:center;line-height:1.8">تعذَّر إعداد ' + (s.kind === 'text' ? 'النص' : 'الصورة') + '. تأكَّد من الاتصال بالإنترنت، ثم أعد فتح المشاركة.</span>'; return; }   // ولا تُعرض رواية حفص مكانها
    if (S !== s || !D.open) return; frame(); run(); }
  return { open, draw, note, text, here, words, count, inRiw, named, _: { meaning, trLines, spans, ayat, tongues: () => langs().then(() => tongues()), S: () => S } };
})();
