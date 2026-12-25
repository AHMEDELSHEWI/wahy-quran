/* مشاركة الآيات: صورة بخط مصحف المدينة تحت إطار مزخرف فيه اسم السورة، أو نص.
   الخطوط: خطوط مجمع الملك فهد (fonts/README-KFGQPC.md). الزخرفة: زخرفة مصحف المدينة ١٤٠٥ نفسها (ornament.js)، وحروف حفص من صفحاته (vec1405.js).
   حفص: حروف صفحات المصحف نفسها (كل كلمة كما كتبها الخطاط). ورش وقالون والدوري والسوسي وشعبة والبزي وقنبل: نص المجمع وخطه لكل رواية بعدّ آياتها.
   وغيرها لا نص مكتوبًا له، فالصورة برواية حفص ومكتوب عليها ذلك. */
window.AyahShare = (() => {
  'use strict';
  const V = '?v=2', W = 1600, AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.MushafCtx, name = s => C().D().names[s - 1] || '';
  const OWN = ['warsh', 'qalun', 'duri_abi_amr', 'susi', 'shuba', 'bazzi', 'qunbul'];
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
  const count = (riw, s) => OWN.includes(riw) ? data(riw).then(d => d.s[s - 1].length) : Promise.resolve(C().ayat().filter(a => a.s === s).length);
  // رقم الآية في عدّ الرواية: [أول، آخر]
  const inRiw = async (riw, s, a) => { if (!OWN.includes(riw)) return [a, a]; const d = await data(riw), m = d.m[s - 1], x = m && m[a - 1]; return x === null ? [1, 1] : x || [a, a]; };
  // نص الآية مسافة واحدة بين كل كلمتين، وعلامة الوقف مع كلمتها (في النص المنقول مسافات مضاعفة، وعلامة واحدة منفصلة في النساء ٤٤)
  const line_ = t => t.replace(/\s+/g, ' ').replace(/ (?=[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]+(?: |$))/g, '').trim();
  // كلمات النطاق: [{t: النص، f: الخط، k: 'w' كلمة | 's' علامة تلحق ما قبلها | 'n' رقم آية، x: نقاط شاردة تُحجب}]
  async function words(riw, s, from, to) { const T = [];
    if (OWN.includes(riw)) { const [d] = await Promise.all([data(riw), font('kf-' + riw, 'fonts/riw/' + riw + '.woff2')]);
      for (let a = from; a <= to; a++) { for (const w of line_(d.s[s - 1][a - 1]).split(' ')) if (w) T.push({ t: w, f: 'kf-' + riw, k: w === '۩' ? 's' : 'w' }); T.push({ k: 'n', n: a }); }
      T.bold = .011; T.kf = 1; return T; }
    // حروف المصحف الحادّ نفسها مساراتٍ، وهي مصحَّحة من عيوب ملفات الخط؛ ورقم الآية رقمه المطبوع
    if (window.Vec1405 && Vec1405.ok && window.Path2D) try { const d = await data('qcf');
      for (let a = from; a <= to; a++) { const p = parseInt(d.s[s - 1][a - 1], 10), Q = await lim(Vec1405.words(s, a, p)), z = p < 3 ? 1.155 : 1; if (!Q.length) throw new Error('vec');
        for (const q of Q) T.push(q.kind === 'n' ? { k: 'n', n: a } : { d: new Path2D(q.d), a: q.adv / 4096, k: q.kind === 's' || q.kind === 'j' && T.length ? 's' : 'w', z }); }
      T.bold = 0; T.qcf = 1; return T; } catch (e) { console.warn('share vec', e); T.length = 0; }
    try { const d = await data('qcf'), P = new Set();
      for (let a = from; a <= to; a++) { const x = d.s[s - 1][a - 1], p = x.match(/^\d+/)[0], g = [...x.slice(p.length)], f = 'qcf' + p.padStart(3, '0'), sp = d.speck[p] || {}; P.add(p); let sg = false;
        for (const c of g) { if (c === '|') { sg = true; continue; } T.push({ t: c, f, k: sg ? 's' : 'w', x: sp[c], z: +p < 3 ? 1.155 : 1 });   // خط الصفحتين الأوليين أصغر من بقية الصفحات
          sg = false; }
        T.push({ k: 'n', n: a }); }
      await Promise.all([...P].map(p => font('qcf' + p.padStart(3, '0'), 'fonts/qcf/' + p.padStart(3, '0') + '.woff2'))); T.bold = 0; T.qcf = 1; return T; }
    catch (e) { const T = []; await lim(document.fonts.load('40px "KFGQPC Local"'), 5000).catch(() => 0);   // بلا إنترنت: خط البرنامج المحفوظ
      for (let a = from; a <= to; a++) { const x = C().idx()[s + ':' + a]; for (const w of x.u.split(' ')) T.push({ t: Rasm.uth(w), f: 'KFGQPC Local', k: 'w' }); T.push({ k: 'n', n: a }); } T.bold = 0; return T; } }
  // ---------- السطور ----------
  const probe = document.createElement('canvas').getContext('2d');
  // وحدات لا تنفصل: الكلمة وعلامتها، والكلمة الأخيرة ورقم آيتها
  function units(T, size) { const U = [], gap = size * (T.qcf ? .11 : .27); probe.direction = 'rtl';
    for (const t of T) { if (t.k === 'n') t.w = size * .98; else if (t.d) t.w = t.a * size * t.z; else { probe.font = size * (t.z || 1) + 'px "' + t.f + '"'; t.w = probe.measureText(t.t).width; }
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
    g.font = size + 'px "' + t.f + '"'; g.textAlign = 'left'; g.direction = 'rtl'; const lx = x - t.w; g.save();
    if (t.x) { const p = new Path2D(); p.rect(-10, -10, W + 20, 40000); for (const [a, b, c, d] of t.x) p.rect(lx + (a - .012) * size, y + (b - .012) * size, (c - a + .024) * size, (d - b + .024) * size); g.clip(p, 'evenodd'); }
    g.fillText(t.t, lx, y); if (bold) { g.lineWidth = bold * size; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle; g.strokeText(t.t, lx, y); } g.restore(); }
  function drawNum(g, n, x, y, size, im) { const w = size * Ornament.AYAH[0] / Ornament.EM, h = size * Ornament.AYAH[1] / Ornament.EM, cx = x - size * .49, cy = y - size * .25; g.drawImage(im, cx - w / 2, cy - h / 2, w, h); const q = DG[n]; g.save(); g.fillStyle = '#0d0d0d';
    if (q) { const k = size / 4096; g.translate(cx - (q.b[0] + q.b[2]) / 2 * k, cy - (q.b[1] + q.b[3]) / 2 * k); g.scale(k, k); g.fill(q.d); }
    else { const s = AR(n), fs = size * (s.length > 2 ? .3 : .4); g.font = fs + 'px ' + NUM; g.textAlign = 'center'; g.direction = 'rtl'; const m = g.measureText(s); g.fillText(s, cx, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
    g.restore(); }
  const BG = { cream: '#fff9ee', white: '#ffffff' };
  // رأس الصورة: الإطار وفي وسطه اسم السورة، ثم الرواية إن لم تكن حفصًا
  async function headOf(g, s, label) { const bx = 32, bw = W - 64, bh = bw * Ornament.BAND[1] / Ornament.BAND[0], by = 40; const [im] = await Promise.all([art('band', bw, bh), font('kf-names', 'fonts/bsml.woff2').catch(() => null)]);
    if (!g) return by + bh + (label ? 106 : 0);
    g.drawImage(im, bx, by, bw, bh); g.fillStyle = '#111'; g.direction = 'rtl'; g.textAlign = 'left'; const cx = W / 2, cy = by + bh / 2;
    if (HAS['kf-names']) { let z = 124; const parts = [NAME(s), SURA]; let m, tot; for (;;) { g.font = z + 'px "kf-names"'; m = parts.map(t => g.measureText(t)); tot = m[0].width + m[1].width + z * .16; if (tot <= bw * (Ornament.GAP - .02) && Math.max(...m.map(q => q.actualBoundingBoxAscent)) + Math.max(...m.map(q => q.actualBoundingBoxDescent)) <= bh * .64 || z < 60) break; z -= 4; }
      const up = Math.max(...m.map(q => q.actualBoundingBoxAscent)), dn = Math.max(...m.map(q => q.actualBoundingBoxDescent)), y = cy + (up - dn) / 2; let x = cx - tot / 2; x += cx - ((x - m[0].actualBoundingBoxLeft) + (x + m[0].width + z * .16 + m[1].actualBoundingBoxRight)) / 2;   /* في المنتصف تمامًا بحبر الكلمتين لا بمسافاتهما */ g.fillText(parts[0], x, y); g.fillText(parts[1], x + m[0].width + z * .16, y); }
    else { g.textAlign = 'center'; g.font = '84px "Amiri Quran Local"'; g.fillText('سورة ' + name(s), cx, cy + 26); }
    if (label) { g.textAlign = 'center'; g.font = '58px ' + NUM; g.fillStyle = '#2b5a47'; g.fillText(label, cx, by + bh + 80); }
    return by + bh + (label ? 106 : 0); }
  async function mark(g, y) { const im = await ring(58); g.font = '38px ' + NUM; g.direction = 'rtl'; const t = 'مُصحِّح التلاوة', w = g.measureText(t).width, x = (W + w + 58) / 2; g.drawImage(im, x - 46, y - 39, 44, 53); g.fillStyle = '#8a6a2c'; g.textAlign = 'right'; g.fillText(t, x - 60, y); }
  // o: {riw, s, from, to, size, align, bg, mark}. يعود بعدد الصور، و one(i) ترسم الصورة i وحدها
  async function prep(o) { const own = OWN.includes(o.riw), riw = own ? o.riw : 'hafs', T = await words(riw, o.s, o.from, o.to);
    const label = o.label || '', basm = o.from === 1 && o.s !== 9 && !(o.s === 1 && !T.kf) && !(o.s === 1 && ['shuba', 'bazzi', 'qunbul'].includes(riw));
    await lim(document.fonts.load('40px "Amiri Quran Local"'), 5000).catch(() => 0); const h0 = await headOf(null, o.s, label), bh = basm ? 150 : 0, foot = o.mark ? 120 : 34;
    const P = plan(T, o, h0 + bh, foot), num = await ring(P.size); await lim(digits(T.filter(t => t.k === 'n').map(t => t.n)), 8000).catch(() => 0);
    return { o, n: P.pages.length, one: async i => { const L = P.pages[i], top = h0 + (i ? 0 : bh), H = Math.round(top + L.length * P.lh + P.size * .34 + foot), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.fillStyle = BG[o.bg] || BG.cream; g.fillRect(0, 0, W, H); await headOf(g, o.s, label);
      if (basm && !i && HAS['kf-names']) { g.fillStyle = '#111'; g.font = '92px "kf-names"'; g.textAlign = 'left'; g.direction = 'rtl'; const w = BASM.map(t => g.measureText(t).width); let x = W / 2 + (w[0] + w[1] + w[2] + 16) / 2; BASM.forEach((t, q) => { x -= w[q]; g.fillText(t, x, h0 + 112); }); }
      let y = top + P.lh * .5 + P.size * .5;
      L.forEach((l, k) => { const just = o.align === 'fill' && L.length > 1 && l.w > (W - 144) * .72 && !(k === L.length - 1 && i === P.pages.length - 1), full = just ? W - 144 : l.w, ex = just && l.u.length > 1 ? (full - l.w) / (l.u.length - 1) : 0; let x = W / 2 + full / 2;
        for (const u of l.u) { for (const [t, dx] of u.p) { g.fillStyle = '#0d0d0d'; if (t.k === 'n') drawNum(g, t.n, x - dx, y, P.size, num); else drawWord(g, t, x - dx, y, P.size, T.bold); } x -= u.w + P.size * (T.qcf ? .11 : .27) + ex; }
        y += P.lh; });
      if (o.mark) await mark(g, H - 44); return cv; } }; }
  async function draw(o) { const r = await prep(o), out = []; for (let i = 0; i < r.n; i++) out.push(await r.one(i)); return out; }
  // عشر صور على الأكثر. والنطاق الطويل جدًّا يُعرف من عدد كلماته قبل إحضار خطوط صفحاته (الصورة نحو ١٢٠ كلمة بالحجم المعتاد)
  const MOST = 10; async function long(o) { const own = OWN.includes(o.riw), d = await data(own ? o.riw : 'qcf').catch(() => null); let n = 0; if (d) for (let a = o.from; a <= o.to; a++) { const x = d.s[o.s - 1][a - 1] || ''; n += own ? line_(x).split(' ').length : x.replace(/^\d+|\|./g, '').length; } return n > 1800 / Math.pow(1.13, 2 * (o.size || 0)); }
  // ---------- صورة الوقفة والتدبر: الآية ثم الكلام وصاحبه ----------
  async function note(x, a, by) { const riw = 'hafs', T = await words(riw, a.s, a.a, a.a); await lim(document.fonts.load('40px "Amiri Quran Local"'), 5000).catch(() => 0);
    const h0 = await headOf(null, a.s, ''), max = W - 144; let z = 110; let U, L; for (;;) { U = units(T, z); L = lines(U, max); if (L.length <= 5 || z <= 64) break; z -= 8; }
    const lh = z * LH(T), fs = x.length > 900 ? 44 : x.length > 400 ? 50 : 58, tf = fs + 'px "Noto Naskh Arabic","Amiri Quran Local",serif'; probe.font = tf; probe.direction = 'rtl'; const R = [];
    for (const para of String(x).split('\n')) { let cur = ''; for (const w of para.split(' ')) { const t = cur ? cur + ' ' + w : w; if (probe.measureText(t).width > max && cur) { R.push(cur); cur = w; } else cur = t; } R.push(cur); }
    const y1 = h0 + L.length * lh + z * .5, H = Math.round(y1 + 60 + R.length * fs * 1.75 + 170), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = BG.cream; g.fillRect(0, 0, W, H); await headOf(g, a.s, '');
    const num = await ring(z); await digits([a.a]); let y = h0 + lh * .5 + z * .5; for (const l of L) { let X = W / 2 + l.w / 2; for (const u of l.u) { for (const [t, dx] of u.p) { g.fillStyle = '#0d0d0d'; if (t.k === 'n') drawNum(g, t.n, X - dx, y, z, num); else drawWord(g, t, X - dx, y, z, 0); } X -= u.w + U.gap; } y += lh; }
    g.fillStyle = '#b98f3c'; g.fillRect(W / 2 - 170, y1 + 6, 340, 4); g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#22302a'; g.font = tf; y = y1 + 60 + fs; for (const t of R) { g.fillText(t, W / 2, y); y += fs * 1.75; }
    g.fillStyle = '#5d6b64'; g.font = '40px "Noto Naskh Arabic","Amiri Quran Local",serif'; g.fillText(by, W / 2, H - 56); return cv; }
  // ---------- النص ----------
  const plain = t => line_(t).replace(/\u06E1/g, '\u0652').replace(/\u0657/g, '\u064B').replace(/\u065E/g, '\u064C').replace(/\u0656/g, '\u064D');
  async function text(o) { const own = OWN.includes(o.riw), A = []; if (own) { const d = await data(o.riw); for (let a = o.from; a <= o.to; a++) A.push(plain(d.s[o.s - 1][a - 1])); } else for (let a = o.from; a <= o.to; a++) A.push(C().idx()[o.s + ':' + a].u);
    const one = o.from === o.to; return '﴿' + (one ? A[0] : A.map((t, i) => t + ' (' + AR(o.from + i) + ')').join(' ')) + '﴾\n[' + name(o.s) + ': ' + AR(o.from) + (one ? '' : '-' + AR(o.to)) + ']' + (o.label ? '\n' + o.label : ''); }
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
      + '<div class="nt"' + (S.note ? '' : ' hidden') + '>' + esc(S.note) + '</div><div class="pv" aria-live="polite"></div><div class="pgs" hidden></div>'
      + '<div class="fin"><button type="button" class="go" data-x="go">مشاركة</button>' + (img ? '' : '<button type="button" data-x="copy">نسخ</button>') + '</div>'; }
  async function paint() { const id = ++job, pv = D.querySelector('.pv'); if (!pv) return; const go = D.querySelector('[data-x=go]'); go.disabled = true;
    try { if (S.kind === 'text') { const t = await text(S); if (id !== job) return; OUT = [t]; pv.innerHTML = '<div class="tx"></div>'; const x = pv.firstChild; if (OWN.includes(S.riw)) x.style.fontFamily = '"Amiri Quran Local",serif'; x.textContent = t; D.querySelector('.pgs').hidden = true; for (let z = 26; z >= 9; z--) { x.style.fontSize = z + 'px'; if (x.scrollHeight <= x.clientHeight + 1) break; } }
      else { if (!pv.firstChild) pv.innerHTML = '<span style="color:var(--soft)">أُعدّ الصورة…</span>'; const o = Object.assign({}, S), far = await long(o); if (id !== job) return; const r = far ? null : await prep(o); if (id !== job) return;
        if (far || r.n > MOST) { drop(); D.querySelector('.pgs').hidden = true; pv.innerHTML = '<span style="padding:20px;text-align:center;line-height:1.8">النطاق طويل، فاختر آيات أقل، أو شاركه نصًّا.</span>'; go.textContent = 'مشاركة'; return; }
        const i = Math.min(PG, r.n - 1), c = await r.one(i); if (id !== job) return free(c); drop(); R = r; PG = i; CUR = c; page(); }
      go.disabled = false; } catch (e) { if (id !== job) return; drop(); D.querySelector('.pgs').hidden = true; pv.innerHTML = '<span style="padding:20px;text-align:center">تعذَّر إعداد ' + (S.kind === 'text' ? 'النص' : 'الصورة') + '. تأكَّد من الاتصال بالإنترنت، ثم أعد فتح المشاركة.</span>'; console.warn('share', e); } }
  async function turn(i) { const id = ++job, r = R, go = D.querySelector('[data-x=go]'); go.disabled = true; try { const c = await r.one(i); if (id !== job) return free(c); free(CUR); CUR = c; PG = i; page(); go.disabled = false; } catch (e) { if (id === job) run(); } }
  // المعاينة: نسخة مصغَّرة ناعمة، والمرسَل هو الصورة الكاملة
  function fit(c, pv) { const r = pv.getBoundingClientRect(), dp = Math.min(3, window.devicePixelRatio || 1), k = Math.min(1, (r.width - 16) / c.width, (r.height - 16) / c.height); if (!(k > 0)) return c;
    const w = Math.round(c.width * k), h = Math.round(c.height * k), v = document.createElement('canvas'); v.width = Math.round(w * dp); v.height = Math.round(h * dp); v.style.cssText = 'width:' + w + 'px;height:' + h + 'px';
    const g = v.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, v.width, v.height); return v; }
  function page() { const pv = D.querySelector('.pv'), g = D.querySelector('.pgs'), n = R.n; g.hidden = n < 2; if (n > 1 && !g.firstChild) g.innerHTML = '<button type="button">السابقة</button>'; pv.replaceChildren(fit(CUR, pv)); D.querySelector('[data-x=go]').textContent = window.MusahhihLib && n > 1 ? 'مشاركة الصورة المعروضة' : 'مشاركة'; g.hidden = n < 2; if (n > 1) g.innerHTML = '<button type="button" data-pg="-1"' + (PG ? '' : ' disabled') + '>السابقة</button><span>الصورة ' + AR(PG + 1) + ' من ' + AR(n) + '</span><button type="button" data-pg="1"' + (PG < n - 1 ? '' : ' disabled') + '>التالية</button>'; }
  const keep = () => LS.set('mus.share', { kind: S.kind, size: S.size, align: S.align, bg: S.bg, mark: S.mark });
  const sync = () => { for (const k of ['from', 'to']) { const i = D.querySelector('[data-in=' + k + ']'); if (i) i.value = AR(S[k]); } };
  let tm = 0, busy = null; const run = () => busy = paint(), soon = () => { clearTimeout(tm); tm = setTimeout(() => { tm = 0; run(); }, 140); };
  const num = i => parseInt(i.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''), 10);
  // ما كُتب في «من» و«إلى» ثم ضُغط بعده «مشاركة» أو «نسخ» فورًا: تُنتظر صورة النطاق المكتوب أو نصه، فلا يخرج غيره باسمه
  async function fresh() { for (const k of ['from', 'to']) { const i = D.querySelector('[data-in=' + k + ']'); if (i && num(i) && num(i) !== S[k]) setN(k, num(i)); }
    for (let b = null; tm || b !== busy;) { if (tm) { clearTimeout(tm); tm = 0; run(); } b = busy; await b; } const go = D.querySelector('[data-x=go]'); return D.open && !!go && !go.disabled; }
  function setN(k, v) { v = Math.max(1, Math.min(S.max, v || S[k])); S[k] = v; if (S.from > S.to) { if (k === 'from') S.to = v; else S.from = v; } PG = 0; sync(); soon(); }
  function change(e) { const i = e.target.closest('[data-in]'); if (i) setN(i.dataset.in, num(i)); }
  function suras() { ++job; clearTimeout(tm); tm = 0; drop(); D.innerHTML = '<div class="st"><b>اختر السورة</b><button type="button" data-x="back">رجوع</button></div><div class="sg">' + C().D().names.map((n, i) => '<button type="button" data-su="' + (i + 1) + '" aria-pressed="' + (S.s === i + 1) + '"><small>' + AR(i + 1) + '</small>' + esc(n) + '</button>').join('') + '</div>'; }
  async function click(e) { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.st) return setN(d.st, S[d.st] + +d.d);
    if (d.z) { S.size = Math.max(-4, Math.min(4, (S.size || 0) + +d.z)); PG = 0; keep(); return soon(); }
    if (d.o) { S[d.o] = d.v; PG = 0; keep(); frame(); return run(); }
    if (d.pg) { if (R && CUR) busy = turn(PG + +d.pg); return; }
    if (d.su) { S.s = +d.su; S.max = await count(S.riw, S.s); S.from = S.to = 1; PG = 0; frame(); return run(); }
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
  // نص المجمع على وجه واحد من أوجه الرواية: يُذكر إن خالف ما اختاره القارئ
  function other(k) { const w = window.RiwX && RiwX.wajhOf(k) || {};
    if (k === 'warsh') return w.tariq === 'asbahani' ? 'النص هنا من طريق الأزرق، لا من طريق الأصبهاني.' : w.yaa === 'fath' || w.badal === 'qasr' ? 'النص هنا على تقليل ذوات الياء.' : '';
    const b = window.Riw1405 && Riw1405.books(k)[{ qalun: 0, duri_abi_amr: 1, susi: 0 }[k]]; return b && !b.on ? 'النص هنا على ' + b.t + '.' : ''; }
  async function open(a) { if (!D) build(); const riw = C().riw ? C().riw() : 'hafs', own = OWN.includes(riw), rn = C().riwName ? C().riwName() : '';
    S = Object.assign(LS.get('mus.share', { kind: 'img', size: 0, align: 'center', bg: 'cream', mark: true }), { riw, s: a.s, from: a.a, to: a.a, max: 1, note: '', label: '' });
    if (own) { S.label = 'برواية ' + rn + (riw === 'warsh' ? ' من طريق الأزرق' : ''); S.note = other(riw); } else if (riw !== 'hafs') { S.label = 'برواية حفص عن عاصم'; S.note = 'لا يوجد نص مكتوب معتمد لرواية ' + rn + ' في البرنامج، فالآية هنا برواية حفص عن عاصم.'; }
    PG = 0; ++job; clearTimeout(tm); tm = 0; drop(); SLOW = new Set(); const s = S; if (S.kind !== 'text') font('kf-names', 'fonts/bsml.woff2').catch(() => 0);
    D.innerHTML = '<div class="st"><b>مشاركة</b><button type="button" data-x="close">إغلاق</button></div><div class="pv"><span style="color:var(--soft)">أُعدّ ' + (S.kind === 'text' ? 'النص' : 'الصورة') + '…</span></div>'; if (!D.open) { D.showModal(); D.classList.remove('tdrop'); }   // نص الرواية قد يتأخر وصوله، فلا تبقى الصفحة بيضاء
    try { if (own) { const [x, y] = await inRiw(riw, a.s, a.a); s.from = x; s.to = y; } s.max = await count(riw, a.s); }
    catch (e) { s.riw = 'hafs'; s.label = 'برواية حفص عن عاصم'; s.note = 'تعذَّر إحضار نص رواية ' + rn + ' الآن، فالآية هنا برواية حفص عن عاصم.'; s.from = s.to = a.a; s.max = await count('hafs', a.s); }
    if (S !== s || !D.open) return; frame(); run(); }
  return { open, draw, note, text, words, count, inRiw, OWN };
})();
