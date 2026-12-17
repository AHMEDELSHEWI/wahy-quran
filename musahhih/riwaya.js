// نطق كل رواية من الروايات العشرين (طريق الشاطبية والدرة) مبنيًّا على نطق حفص في hafs.json.
// المصادر: البدور الزاهرة، التيسير، تحبير التيسير، الوافي (جدول الأصول في ملفات المشروع الخاصة).
// ما يتغيّر هنا: أطوال المد، صلة ميم الجمع، إبدال الهمز الساكن، نقل حركة الهمز (ورش)، مد البدل (ورش).
// وما لا يميّزه نموذج السماع المدرَّب على حفص (التسهيل، الإمالة والتقليل، الإشمام، ترقيق الراء وتغليظ اللام…)
// يُعلَّم «راجِع شيخك» (أصفر) ولا يُعلَّم خطأً أحمر.
window.RiwX = (() => {
  // m4 munfasil, m5 muttasil, silah: always | optional | hamza | never, ibdal: all | fa | null,
  // naql, badal, tashil (two hamzas), imala, raLam (Warsh), noGhWY (Khalaf: idgham in و/ي without ghunnah)
  const P = {
    hafs:{m4:[4,5],m5:[4,5],silah:'never'}, shuba:{m4:[4,5],m5:[4,5],silah:'never'},
    qalun:{m4:[2,3,4],m5:[3,4],silah:'optional',tashil:1},
    warsh:{m4:[6],m5:[6],silah:'hamza',ibdal:'fa',naql:1,badal:1,tashil:1,imala:1,raLam:1},
    bazzi:{m4:[2],m5:[3,4],silah:'always',tashil:1}, qunbul:{m4:[2],m5:[3,4],silah:'always',tashil:1},
    duri_abi_amr:{m4:[2,3,4],m5:[3,4],silah:'never',tashil:1,imala:1}, susi:{m4:[2],m5:[3,4],silah:'never',ibdal:'all',tashil:1,imala:1,kabir:1},
    hisham:{m4:[4],m5:[4],silah:'never',tashil:1}, ibn_dhakwan:{m4:[4],m5:[4],silah:'never'},
    khalaf_an_hamza:{m4:[6],m5:[6],silah:'never',imala:1,noGhWY:1}, khallad:{m4:[6],m5:[6],silah:'never',imala:1},
    abu_al_harith:{m4:[4],m5:[4],silah:'never',imala:1}, duri_kisai:{m4:[4],m5:[4],silah:'never',imala:1},
    ibn_wardan:{m4:[2],m5:[3,4],silah:'always',ibdal:'all',tashil:1}, ibn_jammaz:{m4:[2],m5:[3,4],silah:'always',ibdal:'all',tashil:1},
    ruways:{m4:[2],m5:[3,4],silah:'never',tashil:1}, rawh:{m4:[2],m5:[3,4],silah:'never'},
    khalaf_al_ashir:{m4:[4],m5:[4],silah:'never',imala:1}
  };
  const BADAL = 41;
  // close letters that al-Susi merges across words (the commonest pairs in al-Shatibiyya's chapter on idgham kabir)
  const KABIR = [['ل', 'ر'], ['ر', 'ل'], ['ق', 'ك'], ['ك', 'ق'], ['ن', 'لر'], ['ت', 'ثجذزسشصضطظ'], ['ث', 'تذسشض'], ['د', 'تثجذزسشصضظ'], ['ذ', 'سص'], ['ج', 'تش'], ['ح', 'ع'], ['ش', 'س'], ['ض', 'ش'], ['س', 'زش'], ['م', 'ب'], ['ب', 'م']];
  const V = 'َُِ', MADD_OF = { 'ُ': 'ۥ', 'َ': 'ا', 'ِ': 'ۦ' }, ALIF_W = 'ٱ';
  const strip = w => w.replace(/[^\u0621-\u063A\u0641-\u064A\u0671]/g, '').replace(/ٱ/g, 'ا');
  const HAMZ = /[ءأإؤئ]/;
  // words where the sakin hamza stays (al-Susi; Abu Ja'far keeps it in أنبئهم ونبئهم)
  const KEEP_SUSI = ['نبئ', 'قرأ', 'يشأ', 'نشأ', 'تسؤ', 'هيئ', 'رجئ', 'تؤوي', 'رئيا', 'مؤصد', 'تأتيكم'], KEEP_AJ = ['نبئهم'];
  const AWA = ['أوى', 'مأو', 'تؤوي', 'ؤوي', 'رئيا', 'تؤو']; // Warsh keeps the hamza in الإيواء and رئيا

  const MUQ = new Set([2,3,7,10,11,12,13,14,15,19,20,26,27,28,29,30,31,32,36,38,40,41,42,43,44,45,46,50,68]);
  let orig = null, curKey = 'hafs';
  function words(u) { const W = []; let s = 0; for (let i = 0; i <= u.length; i++) if (i === u.length || u[i] === ' ') { W.push([s, i]); s = i + 1; } return W; }
  function wordAt(W, i) { for (const w of W) if (i >= w[0] && i < w[1]) return w; return null; }

  function transform(ay, key) {
    const pr = P[key]; if (!pr || key === 'hafs' || !ay.p) return null;
    const G = []; { let s = 0; for (const [i, g] of Engine.chunk(ay.p).entries()) { G.push({ t: g, r: (ay.r[i] || []).map(x => x.slice()), m: ay.m.slice(s, s + g.length) }); s += g.length; } }
    const u = ay.u, W = words(u), spots = [];
    const spot = (g, mode, why) => { const a = Math.min(...g.m), b = Math.max(...g.m) + 1; spots.push({ a, b, mode, why }); };
    const startsH = g => g && g.t[0] === 'ء';
    const hasV = g => V.includes(g.t[g.t.length - 1]);
    // 1. Warsh's badal: a natural madd right after a hamza may be 2, 4 or 6
    if (pr.badal) for (let i = 1; i < G.length; i++) if (startsH(G[i - 1]) && G[i].r.some(x => x[0] === 1)) G[i].r = G[i].r.map(x => x[0] === 1 ? [BADAL, 2] : x);
    const out = [];
    for (let i = 0; i < G.length; i++) {
      const g = G[i], nx = G[i + 1], ui = g.m[0];
      // 2. silah of mim al-jam' (عليهمُو)
      if (pr.silah !== 'never' && g.t === 'م' && nx && g.r.some(x => x[0] === 17) && u[ui] === 'م' && u[ui + 1] === 'ْ' && (u[ui + 2] === ' ') && V.slice(1).includes(u[ui - 1]) && 'هكت'.includes(u[ui - 2])) {
        const beforeH = startsH(nx);
        if (pr.silah !== 'hamza' || beforeH) {
          const L = beforeH ? Math.max(...pr.m4) : 2;
          out.push({ t: 'مُ', r: [], m: [ui, ui] }, { t: 'ۥ'.repeat(L), r: [[beforeH ? 4 : 1, L]], m: Array(L).fill(ui) });
          spots.push({ a: ui, b: ui + 1, mode: pr.silah === 'optional' ? 'opt' : 'enforce', why: 'silah' });
          continue;
        }
      }
      // 3. sakin hamza turned into a madd letter
      if (pr.ibdal && g.t === 'ء' && out.length && hasV(out[out.length - 1]) && nx) {
        const pv = out[out.length - 1].t.slice(-1), w = wordAt(W, ui), sw = w ? strip(u.slice(w[0], w[1])) : '';
        let ok = !(pr.ibdal === 'all' ? (key === 'susi' ? KEEP_SUSI : KEEP_AJ) : AWA).some(x => sw.includes(x));
        if (ok && pr.ibdal === 'fa') { const j = sw.search(HAMZ), pre = sw.slice(0, j); ok = (j >= 1 && /^(و|ف)?(ب|ل|ك)?(ال|لل)?[يتنأم]?$/.test(pre) && !/^(و|ف)?(ب|ل|ك)$/.test(pre)) || /ذئب|بئس|بئر/.test(sw); }
        if (ok) { const c = MADD_OF[pv]; out.push({ t: c + c, r: [[1, 2]], m: [g.m[0], g.m[0]] }); spot(g, 'soft', 'ibdal'); continue; }
      }
      // 4. Warsh's naql: a sakin letter at a word end (or lam al-ta'rif) takes the vowel of the hamza after it
      if (pr.naql && nx && startsH(nx) && hasV(nx) && nx.t.length === 2 && !hasV(g) && !/[اۥۦ]/.test(g.t) && g.t.length === 1) {
        const hi = nx.m[0], lamT = g.t === 'ل' && (u[ui - 1] === ALIF_W || u[ui - 1] === 'ا' || u[ui - 1] === 'ل'), wordEnd = u.lastIndexOf(' ', hi) > ui;
        if ((lamT || wordEnd) && !g.r.some(x => x[0] === 13 && u[ui] === 'ن' && u[ui + 1] === 'ْ' && u[ui + 2] !== ' ')) {
          out.push({ t: g.t + nx.t[1], r: [], m: [g.m[0], nx.m[1]] }); spot({ m: [ui, hi] }, 'soft', 'naql'); i++; continue;
        }
      }
      out.push(g);
    }
    // 5. sounds the model cannot hear for this reader: review, not error
    for (let i = 0; i < out.length; i++) {
      const g = out[i];
      if (pr.tashil && startsH(g)) { const pv = out[i - 1], pv2 = out[i - 2]; if (startsH(pv) || (pv && /^[اۥۦ]+$/.test(pv.t) && startsH(pv2))) { spot(g, 'soft', 'tashil'); spot(startsH(pv) ? pv : pv2, 'soft', 'tashil'); } }
      if (pr.noGhWY && g.r.some(x => x[0] === 14) && 'وي'.includes(g.t[0])) spot(g, 'soft', 'ghunnah');
    }
    // 6. al-Susi's idgham kabir across words (قال ربّ → قارّبّ، العظمُ مِنّي): the model's Hafs ear calls it a dropped letter
    if (pr.kabir) { const B = c => /[\u0621-\u063A\u0641-\u064A]/.test(c);
      for (let k = 0; k + 1 < W.length; k++) { const [a0, a1] = W[k], [b0, b1] = W[k + 1]; let i = a1 - 1; while (i > a0 && !B(u[i])) i--; let j = b0; while (j < b1 && !B(u[j])) j++;
        if (u[b0] === 'ٱ' || !B(u[i]) || !B(u[j])) continue; const x = u[i], y = u[j];
        if (x === y || KABIR.some(q => q[0] === x && q[1].includes(y))) spots.push({ a: Math.max(a0, i - 1), b: Math.min(b1, j + 2), mode: 'soft', why: 'kabir' }); } }
    const p = out.map(g => g.t).join(''), m = [].concat(...out.map(g => g.m)), r = out.map(g => g.r);
    return { p, m, r, spots };
  }
  // put this reader's sounds into the ayat (u, the mushaf text, stays as it is)
  function apply(key, ayat) {
    curKey = P[key] ? key : 'hafs';
    if (!orig) { orig = new Map(); for (const a of ayat) if (a.p) orig.set(a, { p: a.p, m: a.m, r: a.r }); }
    let n = 0;
    for (const a of ayat) { const o = orig.get(a); if (!o) continue; Object.assign(a, o); delete a.spots;
      if (curKey !== 'hafs') { const t = transform(a, curKey); if (t && (t.p !== a.p || t.spots.length)) { Object.assign(a, t); n++; } } }
    const pr = P[curKey];
    Engine.setMadd(curKey === 'hafs' ? null : { 4: pr.m4, 5: pr.m5, [BADAL]: pr.badal ? [2, 4, 6] : [2] });
    return n;
  }
  const WHY = { kabir: 'الإدغام الكبير', silah: 'صلة ميم الجمع', ibdal: 'إبدال الهمزة الساكنة حرف مد', naql: 'نقل حركة الهمزة إلى الساكن قبلها', tashil: 'تسهيل الهمزة أو إسقاطها', ghunnah: 'الإدغام بلا غنة في الواو والياء', imala: 'الإمالة أو التقليل', raLam: 'ترقيق الراء أو تغليظ اللام' };
  // what this reader's rules change in the list of errors
  function adjust(ay, errs) {
    if (curKey === 'hafs' || !ay) return errs; const pr = P[curKey], S = ay.spots || [], out = [];
    for (const e of errs) {
      if (!e.uth) { out.push(e); continue; }
      const hit = S.find(s => e.uth[0] < s.b && e.uth[1] > s.a);
      if (hit) {
        if (hit.mode === 'opt' && (e.kind === 'delete' || e.kind === 'madd' || e.kind === 'haraka')) continue;   // both readings are right
        if (hit.mode === 'soft' || (hit.why === 'silah' && e.kind === 'madd')) { out.push({ ...e, sev: 'yellow', riw: WHY[hit.why] }); continue; }
        out.push({ ...e, riw: WHY[hit.why] }); continue;
      }
      const seg = ay.u.slice(e.uth[0], e.uth[1] + 2), w1 = ay.u.indexOf(' ') < 0 ? ay.u.length : ay.u.indexOf(' ');
      // opening letters (الٓر، كٓهيعٓص…): imala, sakt and lengths differ among the readers
      if (MUQ.has(ay.s) && ay.a <= 2 && e.uth[0] < w1 && e.kind !== 'insert') { out.push({ ...e, sev: 'yellow', riw: 'حروف فواتح السور' }); continue; }
      if (pr.imala && /[ىٰ]/.test(seg) || pr.imala && /ارِ?/.test(seg) && (e.kind === 'madd' || e.kind === 'letter')) { out.push({ ...e, sev: 'yellow', riw: WHY.imala }); continue; }
      if (pr.raLam && /^[رل]/.test(e.exp || '') && e.kind !== 'delete' && e.kind !== 'insert') { out.push({ ...e, sev: 'yellow', riw: WHY.raLam }); continue; }
      out.push(e);
    }
    return out;
  }
  function setKey(k) { curKey = P[k] ? k : 'hafs'; const pr = P[curKey]; Engine.setMadd(curKey === 'hafs' ? null : { 4: pr.m4, 5: pr.m5, [BADAL]: pr.badal ? [2, 4, 6] : [2] }); }
  return { P, apply, transform, adjust, setKey, key: () => curKey, WHY };
})();
