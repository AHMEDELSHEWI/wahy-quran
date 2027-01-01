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
    warsh:{m4:[6],m5:[6],silah:'hamza',ibdal:'fa',naql:1,badal:1,tashil:1,imala:1,raLam:1,leenH:1},
    bazzi:{m4:[2],m5:[3,4],silah:'always',tashil:1}, qunbul:{m4:[2],m5:[3,4],silah:'always',tashil:1},
    duri_abi_amr:{m4:[2,3,4],m5:[3,4],silah:'never',tashil:1,imala:1}, susi:{m4:[2],m5:[3,4],silah:'never',ibdal:'all',tashil:1,imala:1,kabir:1},
    hisham:{m4:[4],m5:[4],silah:'never',tashil:1}, ibn_dhakwan:{m4:[4],m5:[4],silah:'never'},
    khalaf_an_hamza:{m4:[6],m5:[6],silah:'never',imala:1,noGhWY:1}, khallad:{m4:[6],m5:[6],silah:'never',imala:1},
    abu_al_harith:{m4:[4],m5:[4],silah:'never',imala:1}, duri_kisai:{m4:[4],m5:[4],silah:'never',imala:1},
    ibn_wardan:{m4:[2],m5:[3,4],silah:'always',ibdal:'all',tashil:1,ikhfaKhGh:1}, ibn_jammaz:{m4:[2],m5:[3,4],silah:'always',ibdal:'all',tashil:1,ikhfaKhGh:1},
    ruways:{m4:[2],m5:[3,4],silah:'never',tashil:1}, rawh:{m4:[2],m5:[3,4],silah:'never'},
    khalaf_al_ashir:{m4:[4],m5:[4],silah:'never',imala:1}
  };
  // ---- the awjuh (permitted ways) inside one riwaya, from al-Shatibiyya: the reader picks his wajh once, and the program then
  // holds him to it, so a mix of two awjuh in one reading is caught ("الخلط بين الأوجه"). Default: every wajh is accepted.
  // Only what the listening model can measure is offered here (lengths of madd, silah of mim al-jam'); the rest is listed as not yet measured.
  const SH = 'https://shamela.ws/book/7754/';
  const B169 = ['فَإِنْ يَنْفَصِلْ فَالْقَصْرَ بَادِرْهُ طَالِبًا ... بِخُلْفِهِمَا يُرْوِيكَ دَرًّا وَمُخْضَلَا', 'متن الشاطبية ١٦٩', SH + '20'];
  const B111 = ['وَصِلْ ضَمَّ مِيمِ الْجَمْعِ قَبْلَ مُحَرَّكٍ ... دِرَاكًا وَقَالُونٌ بِتَخْيِيرِهِ جَلَا', 'متن الشاطبية ١١١', SH + '15'];
  const B171 = ['وَمَا بَعْدَ هَمْزٍ ثَابِتٍ أَوْ مُغَيَّرٍ ... فَقَصْرٌ وَقَدْ يُرْوَى لِوَرْش مُطَوَّلَا ٭ وَوَسَّطَهُ قَوْمٌ كَآمَنَ هَؤُلاَ ... ءِآلِهَةً آتى لِلاِيْمَانِ مُثِّلَا', 'متن الشاطبية ١٧١ و١٧٢', SH + '20'];
  const B168 = ['إِذَا أَلِفٌ أَوْ يَاؤُهَا بَعْدَ كَسْرَةٍ ... أَوِ الْوَاوُ عَنْ ضَمٍّ لَقِي الْهَمْزَ طُوِّلَا', 'متن الشاطبية ١٦٨', SH + '20'];
  const B179 = ['وَإِنْ تَسْكُنِ الْيَا بَيْنَ فَتْحٍ وَهَمْزَةٍ ... بِكِلْمَةٍ أَوْ وَاوٌ فَوَجْهَانِ جُمِّلَا ٭ بِطُولٍ وَقَصْرٍ وَصْلُ وَرْشٍ وَوَقْفُهُ', 'متن الشاطبية ١٧٩ و١٨٠', SH + '21'];
  const B227 = ['وَعَنْ حَمْزَةٍ في الْوَقْفِ خُلْفٌ وَعِنْدَهُ ... رَوَى خَلَفٌ في الْوَصْلِ سَكْتًا مُقَلَّلَا ٭ وَيَسْكُتُ في شَيْءٍ وَشَيْئًا وَبَعْضُهُمْ ... لَدَى الَّلامِ لِلتَّعْرِيفِ عَنْ حَمْزَةٍ تَلَا', 'متن الشاطبية ٢٢٧ و٢٢٨', SH + '25'];
  // [id, title, evidence, [[value, label, override, about]]]; override sets m4 (munfasil), m5 (muttasil), silah, badal (Warsh), sakt.
  // about: tq = the way (tariq) when it is not al-Shatibiyya or al-Durrah; pick = the books put this wajh first (the book that says so);
  // ev = this wajh's own evidence; c = its class for the timing below; pkg = Hafs's package of rulings in awjuh.js
  const BK = 'https://shamela.ws/book/', TY = 'الطيبة';
  const HM = ['والوجهان صحيحان مأخوذ بهما لحفص من الشاطبية إلا أن التوسط هو المشهور والمقدم في الأداء', 'هداية القاري ١/٢٨٤', BK + '22869/244'];
  const HQ = ['قصر المنفصل لحفص لم ينقل عنه من طريق الشاطبية', 'هداية القاري ١/٢٨٦', BK + '22869/246'];
  const HM1 = ['القصر المطلق في المد المنفصل مع التوسط في المد المتصل لحفص من طريق الطيبة من كتاب "المصباح"', 'هداية القاري ١/٢٩٢', BK + '22869/252'];
  const HM2 = ['القصر المطلق في المد المنفصل مع إشباع المتصل لحفص من طريق الطيبة من كتاب روضة المعدّل', 'هداية القاري ١/٢٩٣', BK + '22869/253'];
  const FD5 = ['التوسط ليعقوب، السوسى وهو الوجه الثانى لهما من الطيبة', 'فريدة الدهر ١/٨٦٨', BK + '29909/859'];
  const FDH = ['جاء وجه قصر المنفصل للحلوانى عن هشام ولحفص من طريق الطيبة وكان لهما فى الشاطبية التوسط فقط', 'فريدة الدهر ١/٨٦٨', BK + '29909/859'];
  const FDN = ['فعن الأخفش التوسيط يروى ابن أخرم ... ووسط نقاش له ثم طولا', 'فريدة الدهر ١/٨٣٠', BK + '29909/821'];
  const BD18 = ['وليس لابن عامر والكسائي وخلف عن نفسه إلا المد بقدر ألفين فقط', 'البدور الزاهرة ١/١٨', BK + '57/14'];
  const WF = ['هذا هو المعتمد المقروء به المعول عليه في المدين للقراء السبعة', 'الوافي ٧٤', BK + '38075/72'];
  const NSQ = ['وهو المشهور عنه', 'النشر ١/٣٢٢', BK + '22642/330'];
  const NAS = ['وأما الأصبهاني، عن ورش فإني آخذ له بالخلاف', 'النشر ١/٣٣٤', BK + '22642/342'];
  const T4 = 'التوسط (٤ حركات)', Q2 = 'القصر (حركتان)';
  const Y4 = [['qasr', Q2, { m4: [2], m5: [3, 4] }, { c: 'qasr', pick: NSQ }], ['tawassut', T4, { m4: [4], m5: [4, 6] }, { c: 'tawassut', tq: TY, ev: FD5 }]];
  const B22 = ['ومدهم وسط وما انفصل اقصرن ... ألا حز وبعد الهمز واللين أصلا', 'الدرة المضية ٢٢', BK + '7749/4'];
  const BD12 = ['وَصِلْ ضَمَّ مِيْمِ الْجَمْعِ أَصْلٌ', 'الدرة المضية ١٣', BK + '7749/3'];
  const AWJUH = {
    hafs: [['munfasil', 'المد المنفصل', B168, [['tawassut', T4, { m4: [4], m5: [4, 5, 6] }, { c: 'tawassut', pick: HM }], ['fuwayq', 'فويق التوسط (٥ حركات)', { m4: [5], m5: [5, 6] }, { c: 'tawassut', ev: HM }],
      ['qasr_misbah', 'القصر من المصباح (حركتان)', { m4: [2], m5: [4, 6] }, { c: 'qasr', tq: TY, pkg: 'misbah', ev: HM1 }], ['qasr_rawda', 'القصر من روضة المعدَّل (حركتان)', { m4: [2], m5: [4, 6] }, { c: 'qasr', tq: TY, pkg: 'rawda', ev: HM2 }]]]],
    shuba: [['munfasil', 'المد المنفصل والمتصل', B168, [['tawassut', T4, { m4: [4], m5: [4, 5, 6] }, { c: 'tawassut', pick: WF }], ['fuwayq', 'فويق التوسط (٥ حركات)', { m4: [5], m5: [5, 6] }, { c: 'tawassut' }]]]],
    qalun: [['munfasil', 'المد المنفصل', B169, [['qasr', Q2, { m4: [2], m5: [3, 4] }, { c: 'qasr', pick: ['والقصر هو الراجح والمقدم في الأداء', 'كيف تقرأ برواية قالون ٥١', BK + '38033/48'] }], ['tawassut', T4, { m4: [4], m5: [4] }, { c: 'tawassut' }]]],
            ['silah', 'ميم الجمع قبل متحرك', B111, [['sukun', 'الإسكان', { silah: 'never' }], ['silah', 'الصلة', { silah: 'always' }]]]],
    duri_abi_amr: [['munfasil', 'المد المنفصل', B169, [['qasr', Q2, { m4: [2], m5: [3, 4] }, { c: 'qasr' }], ['tawassut', T4, { m4: [4], m5: [4] }, { c: 'tawassut' }]]]],
    susi: [['munfasil', 'المد المنفصل', B169, Y4]], ruways: [['munfasil', 'المد المنفصل', B22, Y4]], rawh: [['munfasil', 'المد المنفصل', B22, Y4]],
    hisham: [['munfasil', 'المد المنفصل', BD18, [['tawassut', T4, { m4: [4], m5: [4] }, { c: 'tawassut' }], ['qasr', Q2, { m4: [2], m5: [3, 4, 6] }, { c: 'qasr', tq: TY, ev: FDH }]]]],
    ibn_dhakwan: [['munfasil', 'المد المنفصل والمتصل', BD18, [['tawassut', T4, { m4: [4], m5: [4] }, { c: 'tawassut' }], ['tul', 'الطول (٦ حركات)', { m4: [6], m5: [6] }, { c: 'tul', tq: TY, ev: FDN }]]]],
    khalaf_an_hamza: [['sakt', 'السكت على الساكن المفصول، نحو «من ءامن»', B227, [['sakt', 'السكت', {}], ['tark', 'ترك السكت', {}]]]],
    khallad: [['sakt', 'السكت على «أل» و«شيء»', B227, [['sakt', 'السكت', {}], ['tark', 'ترك السكت', {}]]]],
    // Warsh has two ways, and they are two sets of rulings: al-Azraq (al-Shatibiyya) and al-Asbahani (al-Tayyiba only). one = exactly one is always in force
    warsh: [['tariq', 'الطريق', ['فإن لورش من طريق الأزرق مذهبا اختص به', 'النشر ١/٣٣٨', BK + '22642/346'], [['azraq', 'الأزرق', {}, {}], ['asbahani', 'الأصبهاني', { asb: 1, m4: [2, 4], m5: [4], ibdal: 'asb', badal: 0, leenH: 0, raLam: 0, imala: 0 }, { tq: TY, ev: NAS }]], { one: 1 }],
            ['munfasil', 'المد المنفصل', NAS, [['qasr', Q2, { m4: [2], m5: [3, 4, 6] }, { c: 'qasr', pick: ['وإن كان القصر أشهر عنه', 'النشر ١/٣٣٤', BK + '22642/342'] }], ['tawassut', T4, { m4: [4], m5: [4, 6] }, { c: 'tawassut' }]], { when: 'asbahani' }],
            ['badal', 'مد البدل', B171, [['qasr', Q2, { badal: [2] }, { pick: ['وأقوى الأوجه الثلاثة في البدل القصر فينبغي تقديمه على التوسط والطول', 'البدور الزاهرة ١/١٩', BK + '57/15'] }], ['tawassut', T4, { badal: [4] }], ['tul', 'الطول (٦ حركات)', { badal: [6] }]], { when: 'azraq' }],
            // with badal of 6 the words of ya have both wajhs; with 2 fath alone, with 4 taqlil alone (al-Budur al-Zahira 1/45). It changes the page (riw1405.js), not the listening
            ['yaa', 'ذوات الياء', ['مد البدل وعليه فتح ذوات الياء مع توسط شيء ومده ... مد البدل وعليه تقليل ذوات الياء', 'البدور الزاهرة ١/٤٥', BK + '57/41'], [['taqlil', 'التقليل', {}], ['fath', 'الفتح', {}]], { when: 'azraq', only: ['badal', 'tul'], bk: 1 }],
            ['leen', 'مد اللين المهموز (شيء، سوء)', B179, [['tawassut', T4, { leen: [4] }], ['tul', 'الطول (٦ حركات)', { leen: [6] }]], { when: 'azraq' }]]
  };
  // awjuh the program cannot hear yet: named, so the teacher knows they are left to him
  const AWJUH_NOT = {
    warsh: 'ذوات الياء في غير رؤوس الآي، والتفريق الدقيق بين ٤ حركات و٦',
    qalun: 'هاء الكناية وما فيه الخلف من الفرش، وتسهيل «أرأيت»',
    hisham: 'تسهيل الهمزة الثانية أو تحقيقها، وإشمام «قيل» ونحوها',
    khalaf_an_hamza: 'إشمام الصاد في «صراط» ونحوها',
    hafs: 'ترقيق راء «فرق» وتفخيمها، والإشمام والاختلاس في «تأمنّا»، والتفريق بين ٤ حركات و٥',
    susi: 'الإدغام الكبير مع الروم والإشمام'   // al-Duri has izhar alone by this way (al-Wafi 53)
  };
  let WJ = {}; try { WJ = JSON.parse(localStorage.getItem('mus.wajh') || '{}') || {}; } catch (e) { WJ = {}; }
  if (typeof location !== 'undefined' && /[?&]nowajh=1/.test(location.search)) WJ = {};   // tests: no chosen wajh
  function wajhOf(key) { return WJ[key] || {}; }
  // the rows that hold for the way chosen; himma.js passes the khatma's own choices
  const rowsOf = (key, w) => { const ch = w || wajhOf(key), one = (AWJUH[key] || []).find(x => x[4] && x[4].one), v = one && (one[3].find(x => x[0] === ch[one[0]]) || one[3][0])[0]; return (AWJUH[key] || []).filter(x => (!(x[4] && x[4].when) || x[4].when === v) && !(x[4] && x[4].only && ch[x[4].only[0]] !== x[4].only[1])); };
  // this rawi's rules with his chosen awjuh laid over them
  function eff(key) { const base = P[key]; if (!base) return base; const o = { ...base }, ch = wajhOf(key);
    for (const [id, , , opts] of rowsOf(key)) { const c = opts.find(x => x[0] === ch[id]); if (c) { Object.assign(o, c[2]); continue; }
      if (id === 'munfasil') for (const q of ['m4', 'm5']) { const v = new Set(o[q]); opts.forEach(x => (x[2][q] || []).forEach(n => v.add(n))); if (v.has(2) && v.has(4)) v.add(3); o[q] = [...v].sort((a, b) => a - b); } }   // every permitted length is right until the reading itself shows which wajh it follows (tahrir)
    return o; }
  const optOf = (key, id) => { const row = rowsOf(key).find(x => x[0] === id), v = wajhOf(key)[id]; return (row && row[3].find(x => x[0] === v)) || null; };
  const pkgOf = () => { const c = curKey === 'hafs' && optOf('hafs', 'munfasil'); return c ? (c[3].pkg || 'shat') : ''; };
  // the way (tariq) the chosen wajh belongs to
  function tariqOf(key) { for (const [id] of rowsOf(key)) { const c = optOf(key, id); if (c && c[3] && c[3].tq) return c[3].tq; } return /^(ibn_wardan|ibn_jammaz|ruways|rawh|khalaf_al_ashir)$/.test(key) ? 'الدرة' : 'الشاطبية'; }
  const maddOf = key => { const pr = eff(key);
    return { 4: pr.m4, 5: pr.m5, [BADAL]: pr.badal ? (Array.isArray(pr.badal) ? pr.badal : [2, 4, 6]) : [2], 42: pr.leen || [4, 6] }; };
  // what is read in one way only, said outright from the very values the correction uses (his words Dec 24: «ماتقوله مد المنفصل حركتان وميم الجمع على الصلة»,
  // «وفي كل رواية»): the munfasil's length and mim al-jam', wherever the rawi has no choice in them. [id, title, value, short, [evidence…]]
  const CNT = { 2: Q2, 3: 'فويق القصر (٣ حركات)', 4: T4, 5: 'فويق التوسط (٥ حركات)', 6: 'الطول (٦ حركات)' }, WFQ = t => [t, 'الوافي ٧٤', BK + '38075/72'];
  const DUR = /^(ibn_wardan|ibn_jammaz|ruways|rawh|khalaf_al_ashir)$/, NSM = t => [t, 'النشر ١/٢٧٤', BK + '22642/282'];
  const B112 = ['وَمِنْ قَبْلِ هَمْزِ الْقَطْعِ صِلْهَا لِوَرْشِهِمْ ... وَأَسْكَنَهاَ الْبَاقُونَ بَعْدُ لِتَكْمُلَا', 'متن الشاطبية ١١٢', SH + '15'];
  function factsOf(key) { const pr = eff(key), W = rowsOf(key).map(x => x[0]), out = [], asbh = !!pr.asb;
    if (!W.includes('munfasil')) { const L = pr.m4;
      out.push(['munfasil', 'المد المنفصل', L.map(n => CNT[n]).join(' أو '), L.map(n => CNT[n]).join(' أو '), DUR.test(key) ? [B22, L[0] === 4 ? BD18 : ['وأما المكي والسوسي وأبو جعفر ويعقوب فليس لهم في المنفصل إلا القصر', 'البدور الزاهرة ١/١٨', BK + '57/14']]
        : L[0] === 2 ? [B169, WFQ('أنّ للسوسي وابن كثير فيه القصر حركتين قولا واحدا')] : [WFQ(L[0] === 6 ? 'وأن لورش وحمزة المد ست حركات' : 'وأن لباقي القراء غير ورش وحمزة التوسط أربع حركات')]]); }
    if (!W.includes('silah')) { const v = pr.silah;
      out.push(['silah', 'ميم الجمع قبل متحرك', v === 'always' ? 'الصلة بواو' : v === 'hamza' ? 'الصلة' + (asbh ? ' بطول المنفصل' : ' (٦ حركات)') + ' قبل همزة القطع، والإسكان في غيرها' : 'الإسكان', v === 'always' ? 'صلة الميم' : v === 'hamza' ? 'صلة الميم قبل الهمز' : 'إسكان الميم',
        DUR.test(key) ? [v === 'always' ? BD12 : NSM('والباقون بإسكان الميم في جميع القرآن')] : v === 'always' ? [B111] : v === 'hamza' && asbh ? [NSM('الصلة إذا وقع بعد ميم الجمع همزة قطع')] : [B112]]); }
    return out; }
  function chosenLine(key) { const ch = wajhOf(key), out = []; for (const [id, , , opts] of rowsOf(key)) { const c = opts.find(x => x[0] === ch[id]); if (c) out.push(c[1].split(' (')[0]); } return out.join('، '); }
  function setWajh(key, id, val, ayat) { const ch = { ...wajhOf(key) }; if (val) ch[id] = val; else delete ch[id]; WJ[key] = ch; if (key === curKey) tahrirReset();
    try { localStorage.setItem('mus.wajh', JSON.stringify(WJ)); } catch (e) {} if (ayat && key === curKey) apply(key, ayat); }
  const BADAL = 41;
  // close letters that al-Susi merges across words (the commonest pairs in al-Shatibiyya's chapter on idgham kabir)
  const KABIR = [['ل', 'ر'], ['ر', 'ل'], ['ق', 'ك'], ['ك', 'ق'], ['ن', 'لر'], ['ت', 'ثجذزسشصضطظ'], ['ث', 'تذسشض'], ['د', 'تثجذزسشصضظ'], ['ذ', 'سص'], ['ج', 'تش'], ['ح', 'ع'], ['ش', 'س'], ['ض', 'ش'], ['س', 'زش'], ['م', 'ب'], ['ب', 'م']];
  const V = 'َُِ', MADD_OF = { 'ُ': 'ۥ', 'َ': 'ا', 'ِ': 'ۦ' }, ALIF_W = 'ٱ';
  const strip = w => w.replace(/[^\u0621-\u063A\u0641-\u064A\u0671]/g, '').replace(/ٱ/g, 'ا');
  const HAMZ = /[ءأإؤئ]/;
  // words where the sakin hamza stays (al-Susi; Abu Ja'far keeps it in أنبئهم ونبئهم)
  // al-Shamil (mushaf pages 278, 286, 473): al-Susi changes the hamza in «قرأت» and «تأتيكم», so only the amr «اقرأ» is kept
  const KEEP_SUSI = ['رءي', 'نبئ', 'اقرأ', 'يشأ', 'نشأ', 'تسؤ', 'هيئ', 'رجئ', 'تؤوي', 'رئيا', 'مؤصد'], KEEP_AJ = ['نبئهم'], KEEP_ASB = ['بأس', 'لؤلؤ', 'رئيا', 'كأس', 'رأس', 'جئت', 'نبئ', 'نبأ', 'قرأ', 'هيئ', 'تؤوي', 'ؤوي'];   // al-Asbahani: five nouns and five verbs keep it (al-Nashr 1/391)
  const AWA = ['أوى', 'مأو', 'فأو', 'تؤوي', 'ؤوي', 'رئيا', 'تؤو']; // Warsh keeps the hamza in الإيواء (seven words, «فَأْوُۥٓا۟» 18:16 among them: al-Shatibiyya 215, al-Wafi 99; data/jam.json has it so) and رئيا

  const MUQ = new Set([2,3,7,10,11,12,13,14,15,19,20,26,27,28,29,30,31,32,36,38,40,41,42,43,44,45,46,50,68]);
  let orig = null, curKey = 'hafs';
  // which words each rawi reads differently from Hafs (data/farsh.json: [firstWord, lastWord, readerBitmask, kind])
  let FR = null; const frGet = n => fetch('data/farsh.json?v=9').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { FR = j; }).catch(e => n ? new Promise(s => setTimeout(s, 3000)).then(() => frGet(n - 1)) : undefined); let F1 = null; const f1Get = n => fetch('data/farsh1.json?v=5').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { F1 = j; }).catch(() => n ? new Promise(s => setTimeout(s, 3000)).then(() => f1Get(n - 1)) : undefined); // data/farsh2.json: every other word that he reads unlike Hafs and whose sound is known letter by letter, from his own printed words (data/riw1405): [word, sound group, groups taken out,
  // his sounds, readers' bits]. Before it (Dec 31) only a word that parts from Hafs by one vowel was judged by its own sound; in the rest any slip, and Hafs's reading itself, passed in silence
  let F2 = null; const f2Get = n => fetch('data/farsh2.json?v=3').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { F2 = j; }).catch(() => n ? new Promise(s => setTimeout(s, 3000)).then(() => f2Get(n - 1)) : undefined);
  // data/incl.json: the letters whose alif each rawi leans to the ya, from his own printed text: [word, letter, which of that letter in the word, who leans it whole (imala), who half (taqlil)]
  let IN = null; const inGet = n => fetch('data/incl.json?v=1').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { IN = j; }).catch(() => n ? new Promise(s => setTimeout(s, 3000)).then(() => inGet(n - 1)) : undefined);
  const FRP = Promise.all([frGet(4), f1Get(2), f2Get(2), inGet(2)]);   // asked again if the line breaks: without it every reading of the rawi would count as a mistake
  window.addEventListener('online', () => { if (!FR) frGet(2); if (!F1) f1Get(1); if (!F2) f2Get(1); if (!IN) inGet(1); });
  // data/farsh1.json: the words this rawi reads unlike Hafs by one vowel only (one: the sound is known exactly, so the word is judged as any other), and,
  // for the rest, where in the word the difference lies (rng). Before it, any slip of a vowel in such a word was taken for the rawi's own reading (Dec 25)
  const f1Of = (kind, ay, key) => { if (!F1 || !FR || !ay || key === 'hafs' || (key === 'warsh' && eff('warsh').asb)) return []; const b = FR.readers.indexOf(key); return b < 0 ? [] : ((F1[kind] || {})[ay.s + ':' + ay.a] || []).filter(x => (x[kind === 'len' ? 2 : 3] >> b) & 1); };
  const f2Of = (ay, key) => { if (!F2 || !FR || !ay || key === 'hafs' || key === 'warsh' && eff('warsh').asb) return []; const b = FR.readers.indexOf(key); return b < 0 ? [] : (F2[ay.s + ':' + ay.a] || []).filter(x => (x[4] >> b) & 1); };
  // al-Asbahani's own words (data/farsh-as.json, made from the kubra jam' table), asked for only when he is chosen
  let FA = null, FAP = null; const asb = () => curKey === 'warsh' && eff('warsh').asb, faGet = () => FAP || (FAP = fetch('data/farsh-as.json?v=3').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { FA = j; }).catch(() => { FAP = null; }));
  const FK_NAME = { other: 'فرش الحروف', imala_taqlil: 'الإمالة أو التقليل', naql: 'النقل', sakt: 'السكت', idgham_kabir: 'الإدغام الكبير', hamz_mufrad: 'الهمز المفرد', waqf_hamza: 'الوقف على الهمز', ha_kinaya_sila: 'هاء الكناية', madd: 'المد', ra_tarqiq: 'ترقيق الراء', mim_jam: 'ميم الجمع', idgham_saghir: 'الإدغام الصغير', ya_idafa: 'ياء الإضافة', hamzatain: 'الهمزتان', waqf_rasm: 'الوقف على مرسوم الخط', ya_zaida: 'الياء الزائدة', lam_taghliz: 'تغليظ اللام', idgham_ghunna: 'الإدغام والغنة' };
  // whether the readings of the rawi chosen now are here, and the wait for them however slow the line is: without them his own words would count as mistakes, so nothing is judged before (his words Dec 25: «المفروض لو النت بطيء يحل مشكلة السماع أوتوماتيك»)
  const have = () => curKey === 'hafs' || (asb() ? !!FA : !!FR); let NEEDP = null;
  function need() { if (have()) return Promise.resolve(true); return NEEDP || (NEEDP = (async () => { for (let n = 0; !have(); n++) { await (asb() ? faGet() : frGet(0)); if (!have()) await new Promise(s => { const t = setTimeout(s, Math.min(12000, 1500 + n * 1500)); window.addEventListener('online', () => { clearTimeout(t); setTimeout(s, 300); }, { once: true }); }); } NEEDP = null; return true; })()); }
  function farshOf(ay, key) { key = key || curKey; if (key === 'warsh' && eff('warsh').asb) { if (FA) return ((ay && FA.ayat[ay.s + ':' + ay.a]) || []).map(x => ({ w0: x[0], w1: x[1], kind: FA.kinds[x[2]] })); faGet(); } if (!FR || key === 'hafs' || !ay) return []; const b = FR.readers.indexOf(key); if (b < 0) return [];
    return (FR.ayat[ay.s + ':' + ay.a] || []).filter(x => (x[2] >> b) & 1).map(x => ({ w0: x[0], w1: x[1], kind: FR.kinds[x[3]] })); }
  const wordIdx = (u, i) => { let n = 0; for (let k = 0; k < i && k < u.length; k++) if (u[k] === ' ') n++; return n; };
  function words(u) { const W = []; let s = 0; for (let i = 0; i <= u.length; i++) if (i === u.length || u[i] === ' ') { W.push([s, i]); s = i + 1; } return W; }
  function wordAt(W, i) { for (const w of W) if (i >= w[0] && i < w[1]) return w; return null; }

  function transform(ay, key, old) {
    const pr = eff(key); if (!pr || key === 'hafs' || !ay.p) return null;
    const G = []; { let s = 0; for (const [i, g] of Engine.chunk(ay.p).entries()) { G.push({ t: g, r: (ay.r[i] || []).map(x => x.slice()), m: ay.m.slice(s, s + g.length) }); s += g.length; } }
    const u = ay.u, W = words(u), spots = [], fs = [], AL = [];   // AL: beside a sound of his, the other reading of that very place (Hafs's), so that the engine holds what it heard against both (Engine.altScores)
    const E2 = old ? [] : f2Of(ay, key).filter(x => x[1] >= 0), known = new Set(E2.map(x => x[0]));
    for (const [w, gi, v] of f1Of('one', ay, key)) { if (known.has(w)) continue; const g = G[gi]; if (!g) continue; fs.push(w);
      if (V.includes(g.t.slice(-1))) { if (v) g.t = g.t.slice(0, -1) + v; else if ('قطبجد'.includes(g.t[0])) g.t = g.t.slice(0, -1) + 'ڇ'; else { g.t = g.t.slice(0, -1); g.m = g.m.slice(0, g.t.length); } }
      else if (v) { g.t = g.t.replace(/ڇ$/, '') + v; g.r = []; while (g.m.length > g.t.length) g.m.pop(); while (g.m.length < g.t.length) g.m.push(g.m[g.m.length - 1]); } }
    // a letter of madd that he reads and Hafs does not, or the other way («ذُرِّيَّتِنَا»)
    for (const [w, d, , gi] of f1Of('len', ay, key).filter(x => x[3] >= 0).sort((x, y) => y[3] - x[3])) { const g = G[gi]; if (!g || known.has(w)) continue; fs.push(w); if (d < 0) G.splice(gi, 1); else { const v = { 'َ': 'اا', 'ُ': 'ۥۥ', 'ِ': 'ۦۦ' }[g.t.slice(-1)]; if (v) { const q = g.m[g.m.length - 1]; G.splice(gi + 1, 0, { t: v, r: [[1, 2]], m: [q, q] }); } } }
    for (const w of known) fs.push(w);
    for (const [w, g0, n, t] of E2.slice().sort((x, y) => y[1] - x[1] || y[2] - x[2])) { const old = G.slice(g0, g0 + n), was = old.map(g => g.t).join(' '), pv = G[g0 - 1], at = old.length ? old.flatMap(g => g.m) : [pv ? pv.m[pv.m.length - 1] : (G[g0] || { m: [0] }).m[0]];
      const nw = t ? t.split(' ') : []; if (nw.length && g0 + n >= G.length) { const q = nw.pop().replace(/[َُِ]$/, ''); nw.push(q + (/^[قطبجد]+$/.test(q) ? 'ڇ' : '')); if (t.split(' ').pop() !== nw[nw.length - 1]) spots.push({ a: at[at.length - 1], b: u.length, mode: 'opt', why: 'end', got: t.split(' ').pop() }); if (nw.join(' ') === was) continue; }   // he stops at the end of the ayah, as Hafs's sounds do there: «فَيَكُونَ» and «يَعْقُوبُ» are said with sukun (a stop was told as a mistake), and his own vowel is right where he reads on
      const put = nw.map((q, i) => { const same = old.find(o => o.t[0] === q[0] && !o.used); if (same) same.used = 1; const c = same ? same.m[0] : at[Math.min(at.length - 1, Math.round(i * at.length / Math.max(1, nw.length)))]; return { t: q, r: same && same.t === q ? same.r : [], m: Array(q.length).fill(c) }; });
      for (let i = 1; i < put.length; i++) if (put[i].m[0] < put[i - 1].m[0]) put[i].m.fill(put[i - 1].m[0]);
      G.splice(g0, n, ...put); AL.push({ w, why: /(^| )ء( |$)/.test(was) && !put.some(g => g.t[0] === 'ء') && put.some(g => /^[اۥۦ]+$/.test(g.t)) ? 'ibdal' : 'farsh', G: put, nx: put.length ? null : G[g0], alt: was }); for (let i = Math.max(0, g0 - 1); i <= g0 + put.length && i < G.length; i++) { const g = G[i], nx = G[i + 1]; if (!/^[اۥۦ]+$/.test(g.t) || g.r.some(x => ![1, 4, 5].includes(x[0]))) continue;
        const h = nx && nx.t[0] === 'ء', c = g.m[g.m.length - 1], L = h ? 4 : 2; if (i >= g0 && i < g0 + put.length || h !== g.r.some(x => x[0] === 4 || x[0] === 5)) { g.t = g.t[0].repeat(L); g.m = Array(L).fill(c); g.r = [[!h ? 1 : u.slice(c, nx.m[0]).indexOf(' ') >= 0 ? 4 : 5, L]]; } } }
    const spot = (g, mode, why) => { const a = Math.min(...g.m), b = Math.max(...g.m) + 1; spots.push({ a, b, mode, why }); };
    const startsH = g => g && g.t[0] === 'ء';
    const hasV = g => V.includes(g.t[g.t.length - 1]);
    // 1. Warsh's badal: a natural madd right after a hamza may be 2, 4 or 6
    // except (al-Shatibiyya 173–174): after a sakin sahih in the word (القرآن، الظمآن، مسئولا; not the lam of al-, which Warsh moves
    // its vowel to), the ya of إسرائيل, and يؤاخذ: there the madd is natural, two counts only
    const HK = /^(bazzi|qunbul)$/.test(key) ? farshOf(ay, key).filter(f => f.kind === 'ha_kinaya_sila') : [];
    const noBadal = hi => { const ws = u.lastIndexOf(' ', hi - 1) + 1, wd = u.slice(ws, (u.indexOf(' ', hi) + 1 || u.length + 1) - 1);
      if (/إِسْرَ[ٰ]?[ٓ]?ءِيلَ|ئِيلَ/.test(wd) && /سْرَ/.test(wd) || /يُؤَاخِذُ|تُؤَاخِذْ|يُؤَاخِذ|تُؤَاخِذ/.test(wd.replace(/[ٰٓ]/g, ''))) return true;
      let j = hi - 1; while (j >= ws && /[\u0640\u064B-\u0652\u0654\u0655\u0670\u06DF-\u06ED]/.test(u[j]) && u[j] !== '\u0652') j--;
      if (j < ws || u[j] !== '\u0652') return false; let b = j - 1; while (b >= ws && /[\u0640\u064B-\u0651\u0670]/.test(u[b])) b--;
      if (b < ws || 'اويىۥۦ'.includes(u[b])) return false; if (u[b] === 'ل' && b - 1 >= ws && u[b - 1] === 'ٱ') return false; return true; };
    if (pr.badal) for (let i = 1; i < G.length; i++) if (startsH(G[i - 1]) && G[i].r.some(x => x[0] === 1) && !noBadal(G[i - 1].m[0])) G[i].r = G[i].r.map(x => x[0] === 1 ? [BADAL, 2] : x);
    const out = [];
    for (let i = 0; i < G.length; i++) {
      const g = G[i], nx = G[i + 1], ui = g.m[0];
      // 2. silah of mim al-jam' (عليهمُو)
      const mjam = q => u[q] === 'م' && V.slice(1).includes(u[q - 1]) && ('هكت'.includes(u[q - 2]) || (u[q - 2] === '\u0651' && 'هكت'.includes(u[q - 3]))) && !/(?:ح\u0652ك\u064F|خ\u0652ت\u0650)م$/.test(u.slice(Math.max(0, q - 5), q + 1));
      if ((pr.silah === 'always' || pr.silah === 'optional') && nx && (g.r.some(x => x[0] === 19) && u[ui + 1] === ' ' && mjam(ui) || g.r.some(x => x[0] === 18) && u[ui - 1] === ' ' && mjam(ui - 2))) {
        const q = g.r.some(x => x[0] === 19) ? ui : ui - 2;
        const z0 = out.length; out.push({ t: 'مُ', r: [], m: [q, q] }, { t: 'ۥۥ', r: [[1, 2]], m: [q, q] });
        if (q !== ui) out.push({ t: 'م' + g.t.slice(-1), r: [], m: [g.m[0], g.m[g.m.length - 1]] }); if (pr.silah !== 'optional') AL.push({ w: wordIdx(u, q), why: 'silah', G: out.slice(z0), alt: g.t });
        spots.push({ a: q, b: q === ui ? q + 1 : g.m[0] + 1, mode: pr.silah === 'optional' ? 'opt' : 'enforce', why: 'silah', near: 1 });
        continue;
      }
      if (pr.silah !== 'never' && g.t === 'م' && nx && g.r.some(x => x[0] === 17) && mjam(ui) && u[ui + 1] === 'ْ' && u[ui + 2] === ' ') {
        const beforeH = startsH(nx);
        if (pr.silah !== 'hamza' || beforeH) {
          const L = beforeH ? Math.min(4, Math.max(...pr.m4)) : 2;   // written as every munfasil is, four signs at most (all the model ever writes); a longer one is judged by time

          out.push({ t: 'مُ', r: [], m: [ui, ui] }, { t: 'ۥ'.repeat(L), r: [[beforeH ? 4 : 1, L]], m: Array(L).fill(ui) }); if (pr.silah !== 'optional') AL.push({ w: wordIdx(u, ui), why: 'silah', G: out.slice(-2), alt: g.t });
          spots.push({ a: ui, b: ui + 1, mode: pr.silah === 'optional' ? 'opt' : 'enforce', why: 'silah' });
          continue;
        }
      }
      // 2b. Ibn Kathir joins the pronoun's ha' after a resting letter too («فِيهِۦ هُدًى», al-Shatibiyya 159): its waw or ya is part of his reading
      if (HK.length && /^ه[ُِ]$/.test(g.t) && nx && !/^[ۥۦ]+$/.test(nx.t) && /[ُِ][^\u0621-\u064A\u0671\u06E5\u06E6]* [^ٱ]/.test(u.slice(ui + 1, ui + 5)) && !/[\u0621-\u064A\u06E5\u06E6]/.test(u.slice(ui + 1, u.indexOf(' ', ui))) && out.length && !hasV(out[out.length - 1])) {
        const w = wordIdx(u, ui), wd = u.slice(W[w][0], ui); if (HK.some(f => f.w0 <= w && f.w1 >= w) && !/لَ?ـ?ٰ$|جْ$/.test(wd)) { const bh = startsH(nx), v = MADD_OF[g.t.slice(-1)];
          out.push(g, { t: v + v, r: [[bh ? 4 : 1, 2]], m: [ui, ui] }); AL.push({ w, why: 'haSila', G: out.slice(-2), alt: g.t }); spots.push({ a: ui, b: ui + 1, mode: 'enforce', why: 'haSila', w }); continue; } }
      // 3. sakin hamza turned into a madd letter
      if (pr.ibdal && g.t === 'ء' && out.length && hasV(out[out.length - 1]) && nx) {
        const pv = out[out.length - 1].t.slice(-1), w = wordAt(W, ui), sw = w ? strip(u.slice(w[0], w[1])) : '';
        let ok = !(pr.ibdal === 'all' ? (key === 'susi' ? KEEP_SUSI : KEEP_AJ) : pr.ibdal === 'asb' ? KEEP_ASB : AWA).some(x => sw.includes(x));
        if (ok && pr.ibdal === 'fa') { const j = strip(u.slice(w[0], ui)).length, pre = sw.slice(0, j); ok = (j >= 1 && /^(و|ف)?(ب|ل|ك)?(ال|لل)?[يتنأم]?$/.test(pre) && !/^(و|ف)?(ب|ل|ك)$/.test(pre)) || /ذئب|بئس|بئر/.test(sw); }
        if (ok) { const c = MADD_OF[pv]; out.push({ t: c + c, r: [[1, 2]], m: [g.m[0], g.m[0]] }); AL.push({ w: wordIdx(u, ui), why: 'ibdal', G: out.slice(-1), alt: g.t }); spot(g, 'soft', 'ibdal'); continue; }
      }
      // 4. Warsh's naql: a sakin letter at a word end (or lam al-ta'rif) takes the vowel of the hamza after it
      if (pr.naql && nx && startsH(nx) && hasV(nx) && nx.t.length === 2 && !hasV(g) && !/[اۥۦ]/.test(g.t) && (g.t.length === 1 || /^[قطبجد]ڇ$/.test(g.t))) {
        const hi = nx.m[0], lamT = g.t === 'ل' && (u[ui - 1] === ALIF_W || u[ui - 1] === 'ا' || u[ui - 1] === 'ل'), wordEnd = u.lastIndexOf(' ', hi) > ui;
        if ((lamT || wordEnd) && !g.r.some(x => x[0] === 13 && u[ui] === 'ن' && u[ui + 1] === 'ْ' && u[ui + 2] !== ' ')) {
          out.push({ t: g.t[0] + nx.t[1], r: [], m: [g.m[0], nx.m[1]] }); AL.push({ w: wordIdx(u, hi), why: 'naql', G: out.slice(-1), alt: g.t + ' ' + nx.t }); spot({ m: [ui, hi] }, 'soft', 'naql'); i++; continue;
        }
      }
      // 5a. Warsh's leen before a hamza in the same word (شَيْء، سَوْء، كهيْئة): 4 or 6 (al-Shatibiyya 179–180),
      // except موئلا and الموءودة; in سوءات both short and long are read
      if (pr.leenH && (g.t === 'ي' || g.t === 'و') && out.length && out[out.length - 1].t.endsWith('َ') && nx && startsH(nx) && u.slice(g.m[0], nx.m[0]).indexOf(' ') < 0) {
        const w = wordAt(W, ui), sw = w ? strip(u.slice(w[0], w[1])) : '';
        if (!/موئل|موءو?د/.test(sw)) { out.push({ t: g.t.repeat(3), r: [[/سوءت|سوءا/.test(sw) ? 6 : 42, 4]], m: [g.m[0], g.m[0], g.m[0]] }); continue; }
      }
      if (pr.ikhfaKhGh && g.t === 'ن' && nx && 'غخ'.includes(nx.t[0]) && g.r.some(x => x[0] === 13)) {
        const w = wordAt(W, ui), sw = w ? strip(u.slice(w[0], w[1])) : '', nw = w ? strip(u.slice(w[1] + 1, u.indexOf(' ', w[1] + 1) < 0 ? u.length : u.indexOf(' ', w[1] + 1))) : '';
        if (!/منخنق|ينغض/.test(sw) && !(sw === 'يكن' && nw === 'غنيا')) { out.push({ t: 'ںںں', r: [[43, 2]], m: [ui, ui, ui] }); continue; }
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
        if (u[b0] === 'ٱ' || !B(u[i]) || !B(u[j])) continue; const Y = c => c === 'ى' ? 'ي' : c, x = Y(u[i]), y = Y(u[j]);
        if (x === y || KABIR.some(q => q[0] === x && q[1].includes(y))) spots.push({ a: Math.max(a0, i - 1), b: Math.min(b1, j + 2), mode: 'soft', why: x === 'م' && y === 'ب' ? 'ikhfaMB' : 'kabir' }); } }
    for (let i = out.length - 2; i >= 0; i--) { const a = out[i], b = out[i + 1]; if (a.t.slice(-1) !== b.t[0] || a.t[0] !== b.t[0]) continue; if (/^[اۥۦ]+$/.test(a.t)) { if (b.t.length >= a.t.length) out.splice(i, 1); else out.splice(i + 1, 1); } else { a.t += b.t; a.m = a.m.concat(b.m); a.r = a.r.concat(b.r); out.splice(i + 1, 1); } }   // two like sounds met and are one
    const p = out.map(g => g.t).join(''), m = [].concat(...out.map(g => g.m)), r = out.map(g => g.r);
    if (E2.length && Engine.chunk(p).length !== r.length) return transform(ay, key, true);   // two like letters met and became one group: the ayah is judged as before
    const alts = []; for (const x of AL) { let a = x.G.length ? out.indexOf(x.G[0]) : x.nx ? out.indexOf(x.nx) : -1, b = x.G.length ? out.indexOf(x.G[x.G.length - 1]) + 1 : a; if (a < 0 || b < a || b - a !== x.G.length) continue; if (spots.some(q => (q.why === 'kabir' || q.why === 'ikhfaMB') && x.G.some(g => g.m[0] < q.b && g.m[g.m.length - 1] >= q.a))) continue;   // the letter may be merged into the next word: then neither of the two is what he says
      if (x.why === 'silah' && /رَءَيْت|ءَأَ/.test(u.slice(W[x.w][0], (W[x.w + 1] || W[x.w])[1]))) continue;   // the eased hamza beside it is written in many ways, and moves the sounds round it
      const c = b > a ? out.slice(a, b).flatMap(g => g.m) : [out[a - 1] ? out[a - 1].m[0] : 0, out[a] ? out[a].m[0] : 0]; alts.push({ w: x.w, why: x.why, a, b, alt: x.alt, uth: W[x.w].slice(), at: [Math.min(...c), Math.max(...c) + 1], ...(b >= out.length ? { fin: 1 } : {}) }); }
    // imala: the engine writes the leaned alif as a kasra and a ya. The two are held against each other the other way round: what is written in `p` is the open alif, the mistake (inv)
    for (const [w, c, o, big] of IN && FR && IN[ay.s + ':' + ay.a] || []) { if (!((big >> FR.readers.indexOf(key)) & 1) || !W[w] || ay.a === 1 && w === 0 && /[ٓ]/.test(u.slice(W[0][0], W[0][1])) && !/[َُِ]/.test(u.slice(W[0][0], W[0][1]))) continue; let q = W[w][0] - 1, n = o; do q = u.indexOf(c, q + 1); while (n-- > 0 && q >= 0); if (q < 0 || q >= W[w][1]) continue; const i = out.findIndex(g => g.t[0] === (c === 'ى' ? 'ي' : /[أإؤئآ]/.test(c) ? 'ء' : c) && g.m[0] >= q && g.m[0] <= q + 2 || g.m[0] === q && !/^[اۥۦ]/.test(g.t)), g = out[i], h = out[i + 1]; if (i < 0 || !h || !/َ$/.test(g.t) || !/^ا+$/.test(h.t)) continue;
      const x0 = g.t.slice(0, -1), y1 = 'ۦ'.repeat(h.t.length); alts.push({ w, why: 'imala', a: i, b: i + 2, own: [x0 + 'ِ ' + y1, x0 + 'ِ ي', x0 + 'ِ ۦ ا', x0 + 'َ ۦ ا', x0 + 'َ ي', x0 + 'ِ يَ اا', x0 + ' يَ ا', x0 + 'َ ا ي'], ...(/كَـٰفِرِين/.test(u.slice(W[w][0], W[w][1])) && /^(duri_abi_amr|susi|ruways)$/.test(key) ? { min: 22 } : {}), uth: [g.m[0], h.m[h.m.length - 1] + 1], at: [g.m[0], h.m[h.m.length - 1] + 1] }); }
    // al-Kisai leans the vowel before the ha' of the feminine where he stops on it: after the fifteen letters of «فجثت زينب لذود شمس», and after those of «أكهر» if a kasra or a ya comes before
    if (/^(abu_al_harith|duri_kisai)$/.test(key) && /ة[\u064b-\u0652\u06e1\u06dd\u06e2\u06ed\u08f0-\u08f2]*$/.test(u.slice(W[W.length - 1][0], W[W.length - 1][1]))) { const n = out.length, g = out[n - 2], h = out[n - 1], z = out[n - 3], c = g && g.t[0]; if (h && /^ه/.test(h.t) && /َ$/.test(g.t) && (/[فجثتزينبلذودشمس]/.test(c) || /[ءكهر]/.test(c) && z && (/ِ$/.test(z.t) || /^(ي|ۦ+)$/.test(z.t) || /^[^َُِاۥۦ]ڇ?$/.test(z.t) && out[n - 4] && /ِ$/.test(out[n - 4].t)))) { const x0 = g.t.slice(0, -1);
      alts.push({ w: W.length - 1, why: 'haTan', a: n - 2, b: n, own: [x0 + 'ِ ' + h.t, x0 + 'ِ ۦۦ ' + h.t, x0 + 'ِ ي ' + h.t, x0 + 'ِ ۦۦ', x0 + ' ' + h.t], uth: W[W.length - 1].slice(), at: [g.m[0], h.m[h.m.length - 1] + 1] }); } }
    // «أَرَءَيْتَ» and its like: Warsh says the hamza after the ra as a long alif or eased; Hafs says it whole. (Qalun and Abu Ja'far ease it too, but the engine writes their ease as a hamza, 20 times in 40: not told)
    if (key === 'warsh') for (let w = 0; w < W.length; w++) { const z = u.slice(W[w][0], W[w][1]).replace(/[^\u0621-\u064a]/g, ''); if (!/^[وف]?أ[ف]?ر[ءأ]يت/.test(z)) continue; const i = out.findIndex((g, k) => g.t === 'رَ' && g.m[0] >= W[w][0] && g.m[0] < W[w][1] && out[k + 1] && out[k + 1].t === 'ءَ'); if (i < 0) continue; const g = out[i], h = out[i + 1];
      alts.push({ w, why: 'araayt', a: i, b: i + 2, own: ['اا', 'اااااا', 'ٲ', 'هَ', 'عَ', 'ه', 'ع', 'ا', 'يَ'].map(x => g.t + ' ' + x).concat(g.t), min: 11, uth: W[w].slice(), at: [g.m[0], h.m[h.m.length - 1] + 1] }); }
    // Hisham puts an alif between two open hamzas, whole or eased the second (al-Shatibiyya 196)
    if (key === 'hisham') for (const r of FR ? FR.ayat[ay.s + ':' + ay.a] || [] : []) { if (FR.kinds[r[3]] !== 'hamzatain' || !((r[2] >> FR.readers.indexOf(key)) & 1) || r[0] !== r[1] || !W[r[0]]) continue; const w = r[0], i = out.findIndex((g, k) => g.t === 'ءَ' && g.m[0] >= W[w][0] && out[k + 1] && out[k + 1].t === 'ءَ' && out[k + 1].m[0] < W[w][1]); if (i < 0) continue; const h = out[i + 1];
      alts.push({ w, why: 'idkhal', a: i, b: i + 2, own: ['اا ءَ', 'اااا ءَ', 'اا ٲ', 'اا هَ', 'اا عَ', 'اا', 'اا اا', 'اااا', 'ٲ ءَ', 'هَ ءَ'].map(x => 'ءَ ' + x), uth: W[w].slice(), at: [out[i].m[0], h.m[h.m.length - 1] + 1] }); }
    // two hamzas together, in a word or across two: the readers of ease say one of them eased, as a long vowel, as a waw or a ya, or drop it. Hafs says both whole, and that is the mistake
    if (/^(warsh|qalun|bazzi|qunbul|duri_abi_amr|susi|ruways|ibn_wardan|ibn_jammaz)$/.test(key) && !asb()) for (const r of FR ? FR.ayat[ay.s + ':' + ay.a] || [] : []) { if (FR.kinds[r[3]] !== 'hamzatain' || !((r[2] >> FR.readers.indexOf(key)) & 1) || !W[r[0]] || !W[r[1]]) continue;
      for (let i = 0; i + 1 < out.length; i++) { const g = out[i], h = out[i + 1]; if (g.m[0] < W[r[0]][0] || h.m[0] >= W[r[1]][1] || !/^ء[َُِ]$/.test(g.t) || !/^ء[َُِ]$/.test(h.t)) continue; const v1 = g.t[1], v2 = h.t[1], w = wordIdx(u, h.m[0]);
        const E3 = { 'َ': ['ٲ', 'اا', 'اااااا', 'هَ', 'عَ', 'ه', 'ع', 'ا', 'وَ', 'يَ'], 'ِ': ['يِ', 'ي', 'هِ', 'عِ', 'ۦۦ', 'ييِ', 'وِ', 'ه', 'اا يِ', 'ٲ'], 'ُ': ['وُ', 'و', 'هُ', 'عُ', 'ۥۥ', 'ووُ', 'ه', 'اا وُ', 'ٲ'] }; alts.push({ w, why: 'tashil', a: i, b: i + 2, own: [...E3[v2].map(x => g.t + ' ' + x), ...E3[v1].map(x => x + ' ' + h.t), g.t, h.t], ...(/^(bazzi|qunbul)$/.test(key) ? { min: 16 } : {}), uth: wordIdx(u, g.m[0]) === w ? W[w].slice() : [W[wordIdx(u, g.m[0])][0], W[w][1]], at: [g.m[0], h.m[h.m.length - 1] + 1] }); break; } }
    // Khalaf from Hamza merges the noon into a waw or a ya with no ghunnah: two of the letter, not three
    if (pr.noGhWY) for (let i = 1; i < out.length; i++) { const t = out[i].t, x = /^([وي])\1\1([َُِ])$/.exec(t); if (x && out[i].r.some(q => q[0] === 14)) { const w = wordIdx(u, out[i].m[out[i].m.length - 1]); alts.push({ w, why: 'ghunnaWY', a: i, b: i + 1, own: [x[1] + x[1] + x[2]], uth: W[w].slice(), at: [out[i].m[0], out[i].m[out[i].m.length - 1] + 1] }); } }
    // Hamza (and Hisham at the end of a word) eases the hamza of the word he stops on. Told only where he did stop (adjust1)
    if (/^(khalaf_an_hamza|khallad|hisham)$/.test(key) && FR) for (const r of FR.ayat[ay.s + ':' + ay.a] || []) { if (FR.kinds[r[3]] !== 'waqf_hamza' && FR.kinds[r[3]] !== 'hamz_mufrad' || !((r[2] >> FR.readers.indexOf(key)) & 1) || !W[r[1]]) continue; const w = r[1];
      let i = out.length - 1; while (i > 0 && !(out[i].t[0] === 'ء' && out[i].m[0] >= W[w][0] && out[i].m[0] < W[w][1])) i--; if (i < 1) continue; const g = out[i], h = out[i - 1], v = g.t[1] || '', n = u.slice(W[w][0], g.m[0]).replace(/[^\u0621-\u063A\u0641-\u064A\u0670\u0671]/g, ''); if (h.m[0] < W[w][0] || /^(ٱل|بٱل|لل|كٱل|وٱل|فٱل|ل|ب|و|ف|ك|س|وب|فب|وس|فس|ول|فل)?$/.test(n)) continue;   // a hamza at the head of the word, or after a letter or two joined to it, may be said whole
      const L = h.t, lv = L[L.length - 1], M2 = { 'َ': 'اا', 'ُ': 'ۥۥ', 'ِ': 'ۦۦ' }; const own = [L]; if (/^[اۥۦ]+$/.test(L)) own.push(L + ' ه' + v, L + ' ي' + v, L + ' و' + v, L + ' ٲ', 'اا', 'اااااا'); else if (M2[lv]) own.push(L + ' ' + M2[lv], L + ' ي' + v, L + ' و' + v, L + ' ٲ', L + ' ه' + v, L.slice(0, -1) + (v || lv), L + ' ييَ', L + ' ' + (M2[lv][0])); else own.push(L[0] + v, L[0] + L[0] + v, L[0]);
      alts.push({ w, why: 'waqfHamz', a: i - 1, b: i + 1, own, uth: W[w].slice(), at: [h.m[0], g.m[g.m.length - 1] + 1] }); }
    // al-Susi's idgham kabir: the vowelled letter goes into the one after it
    if (pr.kabir && FR) for (const r of FR.ayat[ay.s + ':' + ay.a] || []) { if (FR.kinds[r[3]] !== 'idgham_kabir' || !((r[2] >> FR.readers.indexOf(key)) & 1)) continue; const a0 = W[r[0]][0], b1 = W[r[1]][1], two = r[1] > r[0];
      for (let i = 0; i + 1 < out.length; i++) { const g = out[i], h = out[i + 1]; if (g.m[0] < a0 || h.m[0] >= b1 || !/^[^اۥۦںم۾]ڇ?[َُِ]$|^م[َُِ]$/.test(g.t) || !/^.[َُِ]?$/.test(h.t) || /^[اۥۦںۜ]/.test(h.t)) continue; const wa = wordIdx(u, g.m[0]), wb = wordIdx(u, h.m[0]); if (two ? wa === wb || wa !== r[0] : !(g.t[0] === 'ق' && h.t[0] === 'ك')) continue;
        const x = g.t[0], y = h.t[0], v = h.t.slice(1); if (x === 'م' && y === 'ب') continue; if (x !== y && !KABIR.some(q => q[0] === x && q[1].includes(y))) continue; alts.push({ w: wb, why: 'kabir', a: i, b: i + 2, own: [y + y + v, x === 'ل' || x === 'ر' || x === y ? y + y + v : x + y + y + v], uth: [W[wa][0], W[wb][1]], at: [g.m[0], h.m[h.m.length - 1] + 1] }); break; } }
    // a letter merged into the next word is one difference, not two («قَد جَّاءَ»)
    alts.sort((x, y) => x.a - y.a || x.b - y.b); for (let i = alts.length - 1; i > 0; i--) { const x = alts[i - 1], y = alts[i]; if (x.why === 'farsh' && y.why === 'farsh' && x.b === y.a && (x.a === x.b || x.w === y.w)) { x.b = y.b; x.alt = (x.alt + ' ' + y.alt).trim(); if (y.fin) x.fin = 1; x.at = [Math.min(x.at[0], y.at[0]), Math.max(x.at[1], y.at[1])]; if (y.w !== x.w) { x.w2 = y.w; x.uth = [W[x.w][0], W[y.w][1]]; } alts.splice(i, 1); } }
    return { p, m, r, spots, fs, alts, tj: qualities(ay, key, out, W, alts) };
  }
  // The places where a rawi and Hafs part in the quality of a letter alone, which the letters heard do not show: the thin ra, the thick lam and the alif of taqlil (al-Azraq
  // from Warsh). Only what he reads one way: what has two wajhs is left out (al-Budur al-Zahira; al-Wafi on 'باب الراءات', 'باب اللامات', 'باب الفتح والإمالة').
  // {k: ra | lam | taq, i: the sound's place among the ayah's sounds, uth}, and `pl`: his plain alifs, against which the others are held (Engine.qualities). For the two of Abu Amr
  // the taqlil of data/incl.json (taq0), and for whoever leans the alif whole the places of `alts` (ima), a second witness beside the letters
  const HEADS = new Set([20, 53, 70, 75, 79, 80, 87, 91, 92, 93, 96]), RA2 = /^[وفبلك]?[\u064e\u0650]?(?:ٱلْ)?(ذِكْر|سِتْر|حِجْر|إِمْر|وِزْر|صِهْر|حَيْرَان|إِرَم|ٱلْإِشْرَاق|عَشِيرَتُكُمْ)[\u064b-\u065f]*[ًاۭـ]*/;
  function qualities(ay, key, G, W, alts) { if (key === 'warsh' ? asb() : !IN) return null; if (!FR || ay.s < 1) return null; const u = ay.u, inc = IN && IN[ay.s + ':' + ay.a] || [], rows = FR.ayat[ay.s + ':' + ay.a] || [], bit = 1 << FR.readers.indexOf('warsh'), S = [], pl = [], bare = x => x.replace(/[^\u0621-\u063A\u0641-\u064A\u0670\u0671]/g, ''), kd = (k, w) => rows.some(r => r[0] <= w && w <= r[1] && (r[2] & bit) && FR.kinds[r[3]] === k), any = w => rows.some(r => r[0] <= w && w <= r[1] && FR.kinds[r[3]] === 'imala_taqlil') || inc.some(r => r[0] === w);
    if (key !== 'warsh') { for (const x of alts) if (x.why === 'imala') S.push({ k: 'ima', i: x.a + 1, uth: x.uth.slice() });
      if (/^(duri_abi_amr|susi)$/.test(key)) for (const [w, c, o, , half] of inc) { if (!((half >> FR.readers.indexOf(key)) & 1) || !W[w]) continue; let q = W[w][0] - 1, n = o; do q = u.indexOf(c, q + 1); while (n-- > 0 && q >= 0); if (q < 0 || q >= W[w][1]) continue; const i = G.findIndex((g, j) => j && g.t[0] === 'ا' && /َ$/.test(G[j - 1].t) && g.m[0] > q && g.m[0] <= q + 4 && G[j - 1].m[0] <= q + 2); if (i > 0 && !S.some(x => x.i === i)) S.push({ k: 'taq0', i, uth: [G[i - 1].m[0], G[i].m[G[i].m.length - 1] + 1] }); }
      if (!S.length) return null; for (let i = 0; i < G.length; i++) if (G[i].t[0] === 'ا' && G[i].m[0] != null && !any(wordIdx(u, G[i].m[0]))) pl.push(i); return { S, pl }; }
    for (let i = 0; i < G.length; i++) { const g = G[i], t = g.t, c = t[0], at = g.m[0]; if (c !== 'ا' && c !== 'ر' && c !== 'ل' || at == null) continue; const w = wordIdx(u, at), z = u.slice(W[w][0], W[w][1]), pre = u.slice(W[w][0], at), post = u.slice(at + 1, W[w][1]);
      if (c === 'ر' && /^ر+[َُ]$/.test(t)) { if (!kd('ra_tarqiq', w) || RA2.test(z) && /[ًا]$/.test(z.replace(/[ۭۢ]/g, '')) || /حَيْرَان|إِرَم|إِشْرَاق/.test(z)) continue; const a = G[i - 1] ? G[i - 1].t : '', b = G[i - 2] ? G[i - 2].t : '', same = G[i - 1] && G[i - 1].m[0] >= W[w][0];
        if (same && (/ِ$/.test(a) || /^(ۦ+|ي)$/.test(a) || /^[^َُِاۥۦ]ڇ?$/.test(a) && !/^[صطقخ]/.test(a) && /ِ$/.test(b))) S.push({ k: 'ra', i, uth: [at, at + 1] }); }
      else if (c === 'ل' && /^ل+َ$/.test(t)) { if (kd('lam_taghliz', w) && /^[^ى]*[\u0621-\u063A\u0641-\u0648\u064A\u0670]/.test(post) && !/ى/.test(post) && /[صطظ][\u064e\u0652\u0651]*[ۡ]?$/.test(pre)) S.push({ k: 'lam', i, uth: [at, at + 1] }); }
      else if (c === 'ا') { if (!any(w)) { pl.push(i); continue; } if (!kd('imala_taqlil', w) || /رَء|رَأ|أَرَىٰكَهُمْ|جَبَّارِينَ|ٱلْجَارِ|^(طه|حم|يس|كهيعص|الر|المر)$/.test(z)) continue; const rest = bare(post).replace(/^[ى\u0670]+/, ''), raB = /ر[\u064e\u0651]*[ىـ]*$/.test(pre), raA = /^[\u0653]?ر[\u0650\u064D]\u06E2?(?:[هكن][\u0621-\u0652\u06E1]*)?$/.test(post), kaf = /كَ[ـ]?$/.test(pre) && /^فِرِين/.test(post), end = /^(|ة|ه|ها|هم|هما|ك|كم|نا|ي)$/.test(rest), h = w === W.length - 1 && HEADS.has(ay.s) && !rest && !(/[اآ]/.test(u[at]) && /ه\u064e$/.test(pre)) && ay.s + ':' + ay.a !== '79:37';
        if (raB && end || raA || kaf || h) S.push({ k: 'taq', i, uth: [at, at + 1], h: h ? 1 : 0 }); } }
    return S.length ? { S, pl } : null; }
  // put this reader's sounds into the ayat (u, the mushaf text, stays as it is)
  function apply(key, ayat) {
    curKey = P[key] ? key : 'hafs'; if (asb()) faGet();
    if (!orig && curKey === 'hafs') { Engine.setMadd(maddOf(curKey)); return 0; }   // the text is Hafs's as it came: nothing to lay in, and the long lists of the ayat stay packed (hafs.js)
    if (!orig) { orig = new Map(); for (const a of ayat) if (a.p) orig.set(a, { p: a.p, m: a.m, r: a.r }); }
    let n = 0;
    for (const a of ayat) { const o = orig.get(a); if (!o) continue; Object.assign(a, o); delete a.spots; delete a.fs; delete a.alts; delete a.tj;
      if (curKey !== 'hafs') { const t = transform(a, curKey); if (t) { if (t.p !== a.p || t.spots.length || t.fs.length) n++; Object.assign(a, t); } } }
    Engine.setMadd(maddOf(curKey));
    return n;
  }
  // who of the ten reads that vowel there: «قرأ بها نافع وابن كثير…». Only for the words that differ from Hafs by one vowel (data/farsh1.json)
  const IMAMS = [['نافع', ['qalun', 'warsh'], ['قالون', 'ورش']], ['ابن كثير', ['bazzi', 'qunbul'], ['البزي', 'قنبل']], ['أبو عمرو', ['duri_abi_amr', 'susi'], ['الدوري عن أبي عمرو', 'السوسي']], ['ابن عامر', ['hisham', 'ibn_dhakwan'], ['هشام', 'ابن ذكوان']], ['عاصم', ['shuba', 'hafs'], ['شعبة', 'حفص']], ['حمزة', ['khalaf_an_hamza', 'khallad'], ['خلف عن حمزة', 'خلاد']], ['الكسائي', ['abu_al_harith', 'duri_kisai'], ['أبو الحارث', 'الدوري عن الكسائي']], ['أبو جعفر', ['ibn_wardan', 'ibn_jammaz'], ['ابن وردان', 'ابن جماز']], ['يعقوب', ['ruways', 'rawh'], ['رويس', 'روح']], ['خلف العاشر', ['khalaf_al_ashir'], ['خلف العاشر']]];
  const HV = { 'فتحة': '\u064E', 'ضمة': '\u064F', 'كسرة': '\u0650', 'سكون': '' }, HN = { 'فتحة': 'بالفتح', 'ضمة': 'بالضم', 'كسرة': 'بالكسر', 'سكون': 'بالإسكان' };
  function readersOf(ay, e) { if (F1 && FR && ay && e && e.uth && (e.kind === 'delete' && /^(ا+|ۥ+|ۦ+)$/.test(e.exp || '') || e.kind === 'insert' && /^(ا+|ۥ+|ۦ+)$/.test(e.got || ''))) return lenReaders(ay, e); if (!F1 || !FR || !ay || !e || e.kind !== 'haraka' || !e.uth || !(e.gotH in HV)) return ''; const L = (F1.one[ay.s + ':' + ay.a] || []).filter(x => x[4] === e.uth[0]); if (!L.length) return ''; let m = 0, any = 0; for (const x of L) { any |= x[3]; if (x[2] === HV[e.gotH]) m |= x[3]; }
    if (!m && x0(ay, e) === HV[e.gotH]) { const un = F1.un && F1.un[ay.s + ':' + ay.a] || []; if (un.some(z => z[0] === L[0][0])) return ''; m = ((1 << FR.readers.length) - 1) & ~any; } if (!m) return ''; const has = r => (m >> FR.readers.indexOf(r)) & 1, N = [];
    for (const [im, rs, nm] of IMAMS) { const h = rs.filter(has); if (h.length === rs.length) N.push(im); else h.forEach(r => N.push(nm[rs.indexOf(r)])); }
    return N.length ? 'وقرأها ' + HN[e.gotH] + ' ' + N.join(' و') : ''; }
  // the same for a letter of madd left out or added: «ذريتنا», «ملك», «يخدعون»
  function lenReaders(ay, e) { const x = e.kind === 'delete' ? e.exp : e.got, c = (x || '')[0], w = wordIdx(ay.u, e.uth[0]), L = (F1.len && F1.len[ay.s + ':' + ay.a] || []).filter(z => z[0] === w && z[1] === (e.kind === 'delete' ? -1 : 1)); if (!L.length) return ''; let m = 0; for (const z of L) m |= z[2]; const N = names(m); return N ? 'وقرأها ' + (e.kind === 'delete' ? 'بغير ' : 'ب') + (c === 'ا' ? 'ألف' : c === 'ۥ' ? 'واو' : 'ياء') + ' ' + N : ''; }
  const names = m => { const has = r => (m >> FR.readers.indexOf(r)) & 1, N = []; for (const [im, rs, nm] of IMAMS) { const h = rs.filter(has); if (h.length === rs.length) N.push(im); else h.forEach(r => N.push(nm[rs.indexOf(r)])); } return N.join(' و'); };
  const x0 = (ay, e) => { for (let i = e.uth[0] + 1; i < ay.u.length && i < e.uth[0] + 5; i++) { if (V.includes(ay.u[i])) return ay.u[i]; if (ay.u[i] === ' ' || /[\u0621-\u064A\u0671]/.test(ay.u[i])) break; if (ay.u[i] === '\u0652') return ''; } return null; };   // the vowel written there, which is Hafs's
  const WHY = { kabir: 'الإدغام الكبير', ikhfaMB: 'إخفاء الميم المتحركة عند الباء بعد إسكانها (الشاطبية ١٥٢)', silah: 'صلة ميم الجمع', haSila: 'صلة هاء الضمير بواو أو ياء', ibdal: 'إبدال الهمزة الساكنة حرف مد', naql: 'نقل حركة الهمزة إلى الساكن قبلها', tashil: 'تسهيل الهمزة أو إسقاطها', ghunnah: 'الإدغام بلا غنة في الواو والياء', imala: 'الإمالة أو التقليل', raLam: 'ترقيق الراء أو تغليظ اللام' };
  // what this reader's rules change in the list of errors
  // full = the whole ayah (from ay.judgedFrom on) was judged: a word this rawi reads unlike Hafs, heard with no difference
  // from Hafs's reading, was most likely read as Hafs reads it. Measured on correct recitations (bench-live.html, riwset=farsh):
  // flagged as review (yellow) only, never as an error.
  // measured on correct recitations (bench-live.html riwset=farsh, Dec 17 2026): Hafs's reading heard / farsh words read rightly but heard as Hafs:
  // Warsh (Husary, Abdul Basit, Ibrahim al-Dosari) 33/33, 3/33; Qalun 9/10, 2/10; al-Duri 11/11, 1/11; Shu'ba 12/12, 1/12; al-Susi 10/11, 1/11
  const LEAK_OK = new Set(['warsh', 'qalun', 'duri_abi_amr', 'shuba', 'susi']);
  // a word followed by a stop sign in the mushaf (the reader may stop there)
  function stopWord(ay, w) { try { const W = words(ay.u); return Engine.stopZones(ay, null).some(z => W[w] && z.end[1] === W[w][1] + 1); } catch (e) { return false; } }
  // Hamza's sakt (al-Shatibiyya 227–228): Khalaf pauses briefly, without breath, on a sakin before a hamza (أل، شيء، and a word's last
  // sakin before a hamza); Khallad only on أل and شيء, and with a khulf. Heard as the time from the sakin to the hamza, by the reader's
  // own pace (harakat). Measured on Sheikh Abdul Rashid Sufi (bench-live.html, Dec 17 2026), same ayat, same places:
  // his Hafs (no sakt) 0.5–1.3, his Khalaf (sakt) 2.4–7.3 (two places unreadable, 0). So ≥ 2 = sakt, ≤ 1.5 = none, between = check.
  const SAKT_ON = 2, SAKT_OFF = 1.5;
  // «ال» and «شيء» are found in the text itself, wherever they stand (the table has 135 of their 1283 and 146 of their 274 places); between two words, by the table.
  // A word he stopped on is left out: there Hamza may drop the hamza after moving its vowel
  const SAKT_AL = /^(?:[وفبك]?[\u064E\u0650]?ٱل|[وف]?\u064E?ل[\u0651\u064E\u0650]*ل)\u0652/;
  function saktSpots(ay, F, tm, st) {
    const R = []; if (!tm || !(tm.pace > 0) || !tm.groups || !tm.gap) return R;
    const W = words(ay.u), SK = F.filter(f => f.kind === 'sakt');
    tm.groups.forEach((g, k) => { if (g[0] !== 'ء' || k === 0) return; const prev = tm.groups[k - 1]; if (/[َُِاۥۦ]$/.test(prev)) return;
      const c = tm.m[tm.gStart[k]], c0 = tm.m[tm.gStart[k - 1]]; if (c0 < (ay.judgedFrom || 0)) return;
      if (ay.u.slice(c0, c).indexOf(' ') >= 0) { if (!SK.some(f => W[f.w0] && c >= W[f.w0][0] && c <= (W[f.w1 + 1] || W[f.w1])[0] + 1)) return; }
      else { const w = wordIdx(ay.u, c), wd = ay.u.slice(W[w][0], W[w][1]); if (st.get(w) === 2 || !(/^شَ[يى]/.test(ay.u.slice(c0 - 2, c0 + 1)) || ay.u[c0] === 'ل' && SAKT_AL.test(wd) && c0 - W[w][0] < 7)) return; }
      const n = tm.gap(k); if (n <= 0) return; R.push({ uth: [c0, c + 1], d: n / tm.pace, maf: ay.u.slice(c0, c).indexOf(' ') >= 0 }); });
    return R;
  }
  function sakt(ay, f, e, tm) { if (!tm || !tm.sk) return null; return tm.sk.some(z => z.d >= SAKT_ON && e.uth[0] < z.uth[1] + 1 && e.uth[1] > z.uth[0] - 1 && ['insert', 'delete', 'haraka'].includes(e.kind)) ? 'drop' : null; }
  // Qalun: the plural meem joined, or left resting; left resting it is merged into a meem and hidden before a ba as Hafs does
  const optOk = (h, e) => h.got ? e.got === h.got : h.near ? e.got !== 'م' : (['delete', 'madd', 'haraka'].includes(e.kind) || /^\u06E5+$/.test(e.exp || '')) && !/۾/.test(e.got || '');
  // what is heard when each of the usul is done rightly: [expected as Hafs, heard]
  const LV = /^[اۥۦ]+$/, OWNWAY = {
    imala_taqlil: (x, g, k) => /^ـ+$/.test(g) || (k === 'haraka' && /[ِ۪]$/.test(g) && /َ$/.test(x)) || (/^ا+$/.test(x) && /^(ۦ+|ي+ِ?)$/.test(g)) || (k === 'insert' && /^(ۦ+|يِ?)$/.test(g)),   // an inclined alif is written by the model as a ya, and the fatha before it as a kasra
    hamzatain: (x, g, k) => (/^ء/.test(x) && /^(ٲ|[يو][َُِ]?|ءَ?|ا+َ?|ه[َُِ])?$/.test(g)) || (/^ءِ$/.test(x) && g === 'ءُ') || (k === 'insert' && /^[وي]ِ$/.test(g)) || (k === 'insert' && /^(ا+|ٲ|ء[َُِ])$/.test(g)) || (k === 'madd' && LV.test(x) && g.length < x.length),
    hamz_mufrad: (x, g, k) => (/^ء/.test(x) && (g === '' || /^(ٲ|[يو][َُِ]?|ا+|ۥ+|ۦ+)$/.test(g))) || (/^ء[َُِ]?$/.test(g) && /^(|[يو]{1,3}[َُِ]?|ۥ+|ۦ+)$/.test(x)) || ((k === 'insert' || k === 'delete') && LV.test(x + g)),
    ha_kinaya_sila: (x, g, k) => ((k === 'insert' || k === 'delete') && /^(ۥ+|ۦ+)$/.test(x + g)) || (/^ه/.test(x) && /^ه[َُِ]?$/.test(g)),
    mim_jam: (x, g) => (/^[هم][ُِ]$/.test(x) && /^[هم][ُِ]$/.test(g)) || (eff(curKey).silah !== 'never' && /^(|م|۾+)$/.test(x) && /^(مُ|ۥ+)$/.test(g)),
    idgham_kabir: (x, g, k) => k === 'delete' || /^۾+$/.test(g) || (k === 'haraka' && x.length === 2 && x[0] === g),
    idgham_saghir: (x, g, k) => k === 'delete', idgham_ghunna: (x, g, k) => k === 'ghunnah' && /^[وي]/.test(x) && g.length < x.length,
    naql: (x, g, k) => (k === 'delete' && /^ء/.test(x)) || (/^(haraka|tajweed)$/.test(k) && x.length <= 2 && g[0] === x[0] && /[َُِ]$/.test(g)) };
  OWNWAY.hamz_mufrad = (h => (x, g, k) => h(x, g, k) || (k === 'haraka' && x[0] === g[0]))(OWNWAY.hamz_mufrad);   // the vowel the dropped or changed hamza leaves behind (مُسْتَهْزُونَ)
  // the letters each of the usul can change: a slip in any other letter of the word is a slip like any other, not something of the rawi's to be checked
  const inclined = (ay, e) => { const u = ay.u, i = e.uth[0], x = e.exp || '', g = e.got || ''; if (LV.test(x) && x[0] === 'ا' || e.kind === 'insert' && /^[ۦي]/.test(g)) return true; const t = u.slice(i + 1, i + 12).match(/^[^\u0621-\u063A\u0641-\u064A\u0670\u0671 ]*([\u0621-\u063A\u0641-\u064A\u0670\u0671])?[^\u0621-\u063A\u0641-\u064A\u0670\u0671 ]*([\u0621-\u063A\u0641-\u064A\u0670\u0671])?/), n = t && t[1]; return /^[اىٰ]$/.test(n || '') || n === 'ة' && /^(abu_al_harith|duri_kisai)$/.test(curKey) || /^[اىٰ]$/.test(t && t[2] || '') && /^.ڇ?$/.test(x) && g === x[0] + 'َ' || /^[رء]/.test(x) && /رَ?[ءأ]/.test(u.slice(Math.max(0, i - 3), i + 4)); };
  const TOUCH = {
    imala_taqlil: (ay, e) => inclined(ay, e), ra_tarqiq: (ay, e) => /^ر/.test(e.exp || ''), lam_taghliz: (ay, e) => /^ل/.test(e.exp || ''),
    madd: (ay, e) => LV.test(e.exp || '') || LV.test(e.got || '') || /^[يوء]/.test(e.exp || ''), ha_kinaya_sila: (ay, e) => /^ه/.test(e.exp || '') || LV.test((e.exp || '') + (e.got || '')),
    mim_jam: (ay, e) => /^[مه۾]/.test(e.exp || '') || LV.test(e.exp || '') || LV.test(e.got || ''),
    naql: (ay, e) => /^ء/.test(e.exp || '') || /^ء/.test(e.got || '') || LV.test(e.exp || '') || LV.test(e.got || '') || /^[^ءأإؤئ]?[^\u0621-\u064A\u0671]* ?[ٱا]?ل?[ًٌٍ-ࣰْ-ࣲۡ ]*[ءأإؤئٕٔ]/.test(ay.u.slice(e.uth[0], e.uth[1] + 3)) };
  TOUCH.hamzatain = TOUCH.hamz_mufrad = (ay, e) => /^[ءٲ]/.test(e.exp || '') || /[ءٲ]/.test(e.got || '') || LV.test(e.exp || '') || LV.test(e.got || '') || /[ءأإؤئٕٔ]/.test(ay.u.slice(Math.max(0, e.uth[0] - 3), e.uth[1] + 4));
  const touches = (ay, e, kind) => !TOUCH[kind] || !!e.byTime || TOUCH[kind](ay, e);
  // atStop: Hamza changes a hamza only where he stops; the hamza of a naql is gone only if its vowel was heard on the letter before it
  function ownWay(kinds, e, errs, atStop) { if (e.byTime) return false; const hz = /^ء/.test(e.exp || ''), H = /hamza|khallad/.test(curKey);
    return kinds.some(q => { if (hz && H && !atStop && (q === 'hamz_mufrad' || q === 'naql')) return false;
      if (q === 'naql' && hz && e.kind === 'delete' && !(errs || []).some(x => x !== e && x.uth && x.kind !== 'delete' && x.uth[0] < e.uth[0] && e.uth[0] - x.uth[1] <= 3)) return false;
      return OWNWAY[q] && OWNWAY[q](e.exp || '', e.got || '', e.kind); }); }
  // the words he stopped on: word -> 2 (heard to stop, or the ayah's end), 1 (a stop is marked there, and none was heard for sure)
  function stopsOf(ay, errs) { const W = words(ay.u), S = new Map(), tm = errs.tm, wi = c => wordIdx(ay.u, c); try { for (const z of Engine.stopZones(ay, null)) { const w = W.findIndex(x => z.end[1] === x[1] + 1); if (w >= 0) S.set(w, 1); } } catch (e) {}
    S.set(W.length - 1, 2); if (tm && tm.pause) for (const k of tm.pause) S.set(wi(tm.m[tm.gStart[k]]), 2); if (tm && tm.cut != null) S.set(wi(tm.cut), 2); for (const e of errs) if (e.stop && e.uth) S.set(wi(Math.max(e.uth[0], e.uth[1] - 1)), 2); return S; }
  // The forms of a stop that are this rawi's own, whatever word they stand in: 2 = his reading, 1 = to be checked (he may have read on), 0 = not one of them.
  // Hamza, stopping, changes every hamza that is not the first letter of its word, and Hisham the one that ends it: dropped, eased, turned to a madd or to its own letter,
  // its vowel given to the letter before, or merged into a و or ي before it; the madd before it is then 2, 4 or 6 (al-Shatibiyya 235-254).
  // Al-Kisai inclines the letter before the ta' marbuta (339-342): the model writes it as a kasra. An alif is never inclined; the letters with khulf are let pass too
  const waqfGroups = ay => { if (ay._wg && ay._wg.p === ay.p) return ay._wg; const L = []; let s = 0; for (const t of Engine.chunk(ay.p)) { L.push({ t, a: ay.m[s], b: ay.m[s + t.length - 1] + 1, w: wordIdx(ay.u, ay.m[s]) }); s += t.length; } L.p = ay.p; Object.defineProperty(ay, '_wg', { value: L, configurable: true, writable: true }); return L; };
  function waqfForm(ay, e, ST, tm) { const ham = /^(khalaf_an_hamza|khallad|hisham)$/.test(curKey), kis = /^(abu_al_harith|duri_kisai)$/.test(curKey); if (!ham && !kis || !e.uth || (e.rules || []).some(x => x[0] === 43)) return 0;
    const G = waqfGroups(ay), x = e.exp || '', g = e.got || '', ins = e.kind === 'insert', on = q => q && (ins ? e.uth[0] >= q.a && e.uth[0] <= q.b : e.uth[0] < q.b && e.uth[1] > q.a), LVq = q => q && LV.test(q.t), last = words(ay.u).length - 1;
    if (kis) { for (let k = 1; k < G.length; k++) { const q = G[k], p = G[k - 1]; if (ay.u[q.a] !== 'ة' || p.w !== q.w || LVq(p) || !on(p) && !(ins && on(q))) continue; if (!(q.w === last || e.ha)) continue;
        if (ins ? /^[ۦي]+[ِ۪]?$/.test(g) : (g[0] === x[0] && /[ِ۪]$/.test(g)) || (x[0] === 'ي' && /^(ي+[ِ۪]?|ۦ+)$/.test(g))) return 2; } return 0; }
    for (let k = 0; k < G.length; k++) { const q = G[k]; if (q.t[0] !== 'ء') continue; const st = ST.get(q.w); if (!st) continue; const p = G[k - 1], n = G[k + 1] && G[k + 1].w === q.w ? G[k + 1] : null, we = words(ay.u)[q.w][1];
      if (!p || p.w !== q.w) continue;   // a hamza that begins its word is read as it is
      { const m = G[k + 1]; if (st === 2 && e.kind === 'haraka' && on(q) && m && m.w === q.w + 1 && m.t[0] === 'ء' && g.slice(-1) === m.t.slice(-1)) return 1; }   // stopping, he said no vowel here: the hamza heard is the next word's
      if (!(e.hz || tm && tm.hz && tm.hz.has(we))) continue;   // the hamza itself was said: then the word is judged as any other
      if (curKey === 'hisham' && /[\u0621-\u064A\u0671]/.test(ay.u.slice(q.b, we).replace(/[\u0654\u0655ا۟]/g, ''))) continue; const hv = V.includes(q.t.slice(-1)) ? q.t.slice(-1) : '';
      let ok = 0; if (on(q) && !ins && /^ء/.test(x)) ok = /^[اويۥۦٲَُِ۪]*$/.test(g) ? 2 : /^ه[َُِ]?$/.test(g) ? 1 : 0;
      else if (ins && (on(q) || on(p) || on(n) && LVq(n))) ok = /^[اويۥۦٲ]+[َُِ]?$/.test(g) ? 2 : 0;
      else if (on(p) && LVq(p)) ok = e.kind === 'madd' || e.kind === 'delete' || LV.test(g) || g[0] === (p.t[0] === 'ۦ' ? 'ي' : p.t[0] === 'ۥ' ? 'و' : '') ? 2 : 0;
      else if (on(p)) ok = g[0] === x[0] && (hv && g.slice(-1) === hv || /^([وي])\1*$/.test(g) && /^[وي]/.test(x)) ? 2 : 0;
      else if (on(n)) ok = LVq(n) ? (e.kind === 'madd' || e.kind === 'delete' && !hv ? 2 : e.kind === 'delete' ? 1 : 0) : !hv && g[0] === x[0] && g[1] === x[0] ? 2 : 0;
      if (ok) return Math.min(ok, st); }
    return 0; }
  // «لا إله إلا الله» and its sisters: whoever shortens the munfasil may lengthen it there to four counts, for exaltation (al-Nashr 1/344), from al-Tayyiba
  const TAZ = /^ل\u0651?\u064E(?:\u0622|\u0627\u0653) \u0625\u0650ل\u064E\u0640?\u0670ه\u064E \u0625\u0650ل/, tazAt = (u, i) => { const ws = u.lastIndexOf(' ', i) + 1; return TAZ.test(u.slice(ws, ws + 24)); };
  function keepTm(a, b) { b.tm = a.tm; b.quality = a.quality; return b; }
  function tazim(ay, errs) { if (!eff(curKey).m4.includes(2)) return errs; return keepTm(errs, errs.filter(e => !(e.kind === 'madd' && e.uth && !e.byTime && e.predLen >= 3 && (e.rules || []).some(x => x[0] === 4) && tazAt(ay.u, e.uth[0])))); }
  // Hafs, the words whose ruling goes with the way he reads (awjuh.js): what one way asks for is not a mistake in it
  const PL = { '2:245': 'sad', '7:69': 'sad', '75:27': 'idraj', '83:14': 'idraj' };
  function tariqPlaces(ay, errs) { const pl = PL[ay.s + ':' + ay.a], pk = pkgOf(); if (!pl || pk === 'shat') return errs; const u = ay.u, W = words(u);
    return keepTm(errs, errs.map(e => { if (!e.uth) return e; const w = wordAt(W, e.uth[0]), wd = w ? u.slice(w[0], w[1]) : '';
      if (pl === 'sad') { if (!/^س/.test(e.exp || '') || !/^ص/.test(e.got || '') || pk === 'rawda') return e; return pk === 'misbah' ? null : { ...e, sev: 'yellow', riw: 'قراءتها بالصاد لحفص من طريق المصباح، وهو مع قصر المنفصل، أما من طريق الشاطبية فبالسين وحدها' }; }
      const near = /مَنْ|بَلْ|رَاق|رَانَ/.test(wd) && ['delete', 'shadda', 'tajweed', 'letter', 'haraka', 'insert'].includes(e.kind) && !/^ق/.test(e.exp || ''); if (!near || pk === 'misbah') return e;
      return pk === 'rawda' ? null : { ...e, sev: 'yellow', riw: 'ترك السكت هنا لحفص من طريق روضة المعدَّل، وهو مع قصر المنفصل، أما من طريق الشاطبية فالسكت واجب' }; }).filter(Boolean)); }
  // Hafs's four saktat (al-Shatibiyya 830-831) where the letters are right and the pause alone is missing. Three Hafs khatmat: the sound before the pause lasted 3.3 counts and more (75:27), the silence 3.7 and more (36:52);
  // twenty readings without a sakt: 0.7 to 2.2, and 0.9 (the others stop on «مرقدنا», which is right). An idgham («مَرَّاق»، «بَرَّانَ») is already a mistake of its letter
  const SK4 = { '18:1': 'عِوَجَا', '36:52': 'هَـٰذَا', '75:27': 'رَاق', '83:14': 'رَانَ' };
  function saktHafs(ay, errs) { const k = ay.s + ':' + ay.a, t = SK4[k], tm = errs.tm; if (!t || !tm || !(tm.pace > 0) || pkgOf() === 'rawda') return errs; const at = ay.u.indexOf(t); if (at < (ay.judgedFrom || 0)) return errs; let miss, uth;
    if (ay.s === 18) { miss = tm.nun; uth = [at + 4, ay.u.length]; } else { const g = tm.groups.findIndex((x, i) => tm.m[tm.gStart[i]] >= at); if (g < 1 || tm.onset(g) < 0 || tm.onset(g - 1) < 0) return errs; const c0 = tm.m[tm.gStart[g - 1]]; uth = [c0, at - 1];
      if (tm.dur(g - 1) >= 2 * tm.pace) errs = keepTm(errs, errs.filter(e => !(/ۜ$/.test(e.exp || '') && e.got === e.exp.slice(0, -1))));   // the letter was heard and the pause after it measured: the sakt was made
      if (errs.some(e => e.uth && e.uth[0] < at + 1 && e.uth[1] >= c0)) return errs; miss = ay.s === 36 ? tm.gap(g) < 1.5 * tm.pace : tm.dur(g - 1) < 1.7 * tm.pace; }
    return miss ? keepTm(errs, errs.concat({ uth, kind: 'sakt', exp: '', got: '', sev: 'yellow', conf: 1, hf: 1, saktNone: 1 })) : errs; }
  // words left out one after the other are told once: one mistake over all of them (words: how many), not one for every letter. Of a short word (وَ) its letters are told as they are
  function whole(ay, errs) { const R = new Map(); for (const e of errs) if (e.gone && e.run && !e.words) { if (!R.has(e.run)) R.set(e.run, []); R.get(e.run).push(e); } if (!R.size) return errs;
    const W = words(ay.u), out = errs.filter(e => !(e.gone && e.run && !e.words && R.get(e.run).length >= 3)); let one = false;
    for (const L of R.values()) { if (L.length < 3) continue; one = true; L.sort((x, y) => x.uth[0] - y.uth[0]); const w0 = wordIdx(ay.u, L[0].uth[0]), w1 = wordIdx(ay.u, L[L.length - 1].uth[0]), n = L.filter(e => e.sev === 'red').length;
      out.push({ ...L.find(e => e.sev === 'red') || L[0], uth: [W[w0][0], W[w1][1]], kind: 'delete', exp: L[0].exp, got: '', rules: [], words: w1 - w0 + 1, sev: n >= L.length / 3 || n + L.filter(e => e.nil).length >= Math.max(4, L.length / 2) || L.some(e => e.early) ? 'red' : 'yellow' }); }
    if (!one) return errs; out.sort((x, y) => (x.uth ? x.uth[0] : 0) - (y.uth ? y.uth[0] : 0)); out.tm = errs.tm; out.quality = errs.quality; return out; }
  // nothing is said of how he read a word that he left out (its madd, its sakt, «as Hafs reads it»)
  function unsaid(r) { const K = r.filter(e => e.words); if (!K.length) return r; const o = r.filter(e => e.words || !e.uth || e.sev === 'red' || !K.some(k => e.uth[0] >= k.uth[0] && e.uth[1] <= k.uth[1])); o.tm = r.tm; o.quality = r.quality; return o; }
  function adjust(ay, errs, full) { if (!ay) return errs; if (errs.some(e => e.ayah)) { ay.riwOk = []; return errs; } const K = errs.filter(e => e.words); if (!K.length) return full ? unsaid(whole(ay, adjust1(ay, errs, full))) : adjust1(ay, errs, full);
    const x = errs.filter(e => !e.words); x.tm = errs.tm; x.quality = errs.quality; const o = whole(ay, adjust1(ay, x, full)), tm = o.tm, q = o.quality, r = o.concat(K).sort((a, b) => (a.uth ? a.uth[0] : 0) - (b.uth ? b.uth[0] : 0)); r.tm = tm; r.quality = q; return unsaid(r); }
  // Warsh (al-Azraq) has no wajh that keeps a hamza he turns into a madd («يُومِنُونَ») or carries to the letter before it («قَدَ ٱفْلَحَ»): one plainly heard there is Hafs's reading,
  // a mistake and not a place to check (his words of Dec 30: «في اخطاء كتيره ... وانت ما ردتش عليا فيها»). Al-Husary and Saber, 9,038 words: never told falsely
  const hafsHamza = (e, errs) => curKey === 'warsh' && !asb() && /^ء/.test(e.got || '') && !/ء/.test(e.exp || '') && !e.brief && !(errs.quality < 0.55) && (e.sev === 'red' || e.weight >= 8.5) ? 'red' : 'yellow';
  // A word that holds a rule of his rawi may still be read wrong in another way: «لِ» said «لَ», «ن» said «ل», an alif added. Such a slip had been let down to «للمراجعة», silent, only because its word
  // has a naql, a taqlil, a tarqiq… (a quarter of the slips planted in Warsh, Dec 30). It keeps its own weight now, unless it could be the rule itself as the model writes it:
  // the kasra of a taqlil or of a thin raa, the damma of a heavy lam, a hamza, a length, a sound lost. Counted on 95,281 words of approved reciters of 11 rawis (g5/real.js)
  const PLAIN = /^(imala_taqlil|imala|naql|ra_tarqiq|lam_taghliz|raLam|mim_jam|silah|hamz_mufrad|madd)$/;
  function plainSlip(e, k) { if (!PLAIN.test(k) || e.byTime || e.brief) return false; const x = e.exp || '', g = e.got || '', V = /^[^اۥۦںء۾][َُِ]$/;
    if (e.op === 'insert') return /^(اا|ۥۥ)$/.test(g) && e.weight >= 20 && !/^(ra_|lam|raLam|hamz)/.test(k);
    if (!V.test(x) || !V.test(g) || !(e.weight >= 10.5)) return false;
    if (x[0] === g[0]) return !(/^imala/.test(k) && x[1] === 'َ' && g[1] === 'ِ') && !(x[0] === 'ر' && g[1] === 'ِ') && !(x[0] === 'ل' && g[1] === 'ُ' && /^(lam|raLam)/.test(k));
    return x[1] === g[1] && x[0] !== 'ر' && (curKey === 'warsh' || !/^imala/.test(k) || e.weight >= 19); }
  const KNOWN = new Set(['other', 'ya_zaida', 'ya_idafa', 'ha_kinaya_sila', 'hamz_mufrad', 'waqf_rasm', 'idgham_saghir']);
  // Warsh's thin ra, thick lam and taqlil, from the rule laid on the hearing (Engine.qualities; data/heads.bin). A ra or a lam is told at its own place. One alif alone does not settle taqlil from
  // fath, unless it is far off, or far below the alifs he leaned before it: the alifs of his latest ayat are weighed together (SUM: how low the sum of the last n may fall), each held against his own plain alifs. So he who reads the heads of «والضحى» with fath is told from the second or third of them. Scale: taqlil about 1, fath about -1
  const QT = { ra: -5.5, lam: 0, ima: -28, cap: 1.8, n: 12, c: { taq: -1.276, taq0: -0.945, ima: -57.83 }, m0: { taq: 0.209, taq0: -0.05, ima: -52.29 }, k0: 4 }, SUMH = [0, -9, -2.22, -2.12, -1.93, -1.64, -1.35, -0.96, -0.56, -0.17, 0.22, 0.61, 1], SUMW = [0, -9, -2.3, -2.6, -2.8, -2.95, -3.1, -3.15, -3.2, -3.2, -3.2, -3.2, -3.2], SUM = [0, -9, -4.2, -4.6, -5.1, -5.6, -6.2, -6.7, -7.2, -7.5, -7.8, -8.2, -8.5], QH = new Map();
  function thinThick(ay, errs, full) { const q = errs.tm && errs.tm.tj, R = []; if (!q || errs.quality < 0.55) return R; const red = (x, alt) => { if (!errs.some(e => e.uth && e.sev === 'red' && e.uth[0] < x.uth[1] && e.uth[1] > x.uth[0])) R.push({ uth: x.uth.slice(), kind: 'riwaya', alt, exp: '', got: '', rules: [], sev: 'red', conf: 1, weight: Math.round(Math.abs(x.s) * 10) / 10, hafsLeak: 1, rx: 1 }); };
    for (const x of q.S) if ((x.k === 'ra' || x.k === 'lam') && x.s < QT[x.k]) red(x, x.k);
    const own = k => { let rs = 0, rn = 0; for (const v of [{ ref: q.ref }, ...[...QH.entries()].filter(z => z[0] !== ay.s + ':' + ay.a).map(z => z[1]).sort((a, b) => b.i - a.i).slice(0, 30)]) { const r = v.ref[k]; if (r) { rs += r[0] * r[1]; rn += r[1]; } } return (rs + QT.k0 * QT.m0[k]) / (rn + QT.k0) - QT.c[k]; };   // before he has said many of them, the readers' own mean stands in
   
    // imala: the sound itself says it is open, and the letters heard do not fit his reading better
    const im = q.S.filter(x => x.k === 'ima'), mi = im.length ? own('ima') : 0; for (const x of im) { const a = (errs.tm.alts || []).find(y => y.why === 'imala' && y.uth[0] === x.uth[0]); if (x.s - mi < QT.ima && a && a.m > 2 && !a.min) red({ ...x, s: x.s - mi }, 'imala'); }
    // taqlil. In Warsh the heads of the eleven surahs are weighed among themselves (SUMH) and the other words of taqlil among themselves (SUMW): no head and no word of the approved readers fell
    // under these bars, of 1,496 and of 202, with the rule learned without the reader. For Abu Amr the taqlil of Sheikh al-Husary lies near fath, so the bar is further (SUM)
    const kt = curKey === 'warsh' ? 'taq' : 'taq0', T = q.S.filter(x => x.k === kt), k = ay.s + ':' + ay.a, was = QH.get(k), i = was ? was.i : QH.size; if (!T.length) { if (full && im.length) QH.set(k, { i, t: [[], []], ref: q.ref }); return R; }
    const ref = own(kt), L = [...QH.entries()].filter(([z, v]) => z !== k && v.i < i).map(x => x[1]).sort((a, b) => b.i - a.i).slice(0, 60), cut = s => Math.max(-QT.cap, Math.min(QT.cap, s)), P2 = [[], []];
    for (const h of [0, 1]) { const V = T.filter(x => (x.h ? 1 : 0) === h), t = P2[h] = V.map(x => x.s - ref), old = [].concat(...L.map(v => v.t[h].slice().reverse())).slice(0, QT.n), B = kt === 'taq0' ? SUM : h ? SUMH : SUMW, one = kt === 'taq0' ? -2.4 : h ? -1.9 : -1.4, fall = kt === 'taq0' ? 2.2 : 2, each = h ? 0.2 : 0;
      V.forEach((x, j) => { const s = t[j], near = [s, ...t.slice(0, j).reverse(), ...old].slice(0, QT.n), base = near.slice(1, 9), up = base.length >= 4 ? base.reduce((a, b) => a + b, 0) / base.length : null, sum = near.reduce((a, b) => a + cut(b), 0);
        if (s < one || near.length > 1 && sum < B[near.length] && s < each || up != null && s < up - fall && s < -0.3) red({ ...x, s }, 'taq'); }); }
    if (full) QH.set(k, { i, t: P2, ref: q.ref }); return R; }
  /* Places where he reads in two ways by the Shatibiyya or the Durrah, and one of the two is Hafs's (data/jam.json; قالون 20:75 and هشام in the ha' of «نؤته نوله نصله» by its verse 163 «وفي الكل قصر الهاء بان لسانه بخلف وفي طه بوجهين بُجِّلا»):
     his word is written there in the other way, so Hafs's was told as a mistake. surah:ayah.word, then i (the leaning) or k (the great idgham) where the word holds another rule of his too */
  const KHULF = {abu_al_harith: '55:74.1', bazzi: '12:80.1 12:87.7 12:87.13 12:110.2 13:31.19 46:12.11 109:6.2', duri_abi_amr: '2:58.15 2:286.40 3:16.5 3:31.8 3:147.7 3:159.16 3:193.11 5:118.5 7:23.6 7:149.13 7:151.2 7:155.35 7:161.15 8:29.12 8:38.5 8:70.19 9:80.0 9:80.4 9:80.7 11:47.13 12:97.2 14:41.1 18:16.9 20:26.0 23:109.8 24:62.32 26:86.0 28:16.5 31:12.5 31:14.12 33:71.3 38:35.2 40:55.5 46:31.6 47:19.6 48:11.8 52:48.0 57:28.16 59:10.6 60:5.6 60:12.31 61:12.0 63:5.4 63:6.6 64:17.7 66:8.38 68:48.0 71:4.0 71:28.1 76:24.0', duri_kisai: '55:74.1', hisham: '3:75.7 3:75.15 3:145.14 3:145.20 4:115.13 4:115.16 42:20.14 6:80.3 30:48.12 39:7.12 43:35.4 59:7.18 72:19.9', ibn_dhakwan: '2:247.30i 2:259.44i 3:37.13i 3:173.10i 7:69.18i 8:2.12i 9:47.4i 9:124.8i 9:124.14i 9:125.5i 11:101.21i 16:96.7 18:70.4 25:60.11i 30:19.13 33:22.14i 35:42.16i 38:21.6i 47:17.2i 62:5.8i 69:42.5 72:6.9i', khallad: '2:245.13 7:69.21 27:39.5i 27:40.7i 49:11.35', qunbul: '96:7.1', shuba: '6:109.16 7:165.14 18:96.15 18:96.15 55:24.2 58:11.15 58:11.16', susi: '2:83.21k 4:102.17k 19:4.7k 30:38.0k 62:5.3k 66:5.3k', warsh: '6:162.4', qalun: '20:75.1'};
  const khulf = (ay, w) => { const m = KHULF[curKey]; if (!m) return ''; const q = ' ' + ay.s + ':' + ay.a + '.' + w, t = ' ' + m + ' ', i = t.search(new RegExp(q.replace('.', '\\.') + '[ik ]')); if (i < 0) return ''; const c = t[i + q.length]; return c === 'i' ? 'imala' : c === 'k' ? 'kabir' : 'farsh'; };
  function adjust1(ay, errs, full) {
    if (!ay) return errs;
    { const own = e => { if (!e.uth) return false; const W0 = wordAt(words(ay.u), e.uth[0]), w = W0 ? ay.u.slice(W0[0], W0[1]) : '';
        if (/^ءَ(آ|آ)ل/.test(w) && /^ا+$/.test(e.exp || '') && (e.got === 'ٲ' || (e.byTime && e.kind === 'madd' && e.predLen <= 2))) return !/misbah|rawda/.test(pkgOf());
        if (ay.s === 12 && ay.a === 11 && /ن\u064E?\u0651\u064E?ا$/.test(w) && !/^ibn_(wardan|jammaz)$/.test(curKey) && (e.got === 'نُ' || /^نن+َ$/.test(e.exp || ''))) return true;   // «تأمنّا» with the damma of its first noon stolen (773)
        if (curKey !== 'hafs') return false;
        if (ay.s === 11 && ay.a === 41 && (/^.+۪$/.test(e.exp || '') && /ِ$/.test(e.got || '') && e.got[0] === e.exp[0] || /^ـ/.test(e.exp || '') && /^(ۦ+|ي+ِ?)$/.test(e.got || ''))) return true;   // the imala of «مَجْر۪ىٰهَا» as the model writes any imala
        return (ay.s === 30 && ay.a === 54 && e.kind === 'haraka' && e.exp === 'ضَ' && e.got === 'ضُ' && !/misbah|rawda/.test(pkgOf())) || (ay.s === 52 && ay.a === 37 && e.exp === 'صَ' && e.got === 'سَ'); };
      if (errs.some(own)) { const k = errs.filter(e => !own(e)); k.tm = errs.tm; k.quality = errs.quality; errs = k; } }
    errs = tazim(ay, errs); if (curKey === 'hafs') return tahrir(ay, wajhNote(ay, saktHafs(ay, tariqPlaces(ay, errs))), errs.tm, errs.quality); const pr = eff(curKey), S = ay.spots || [], out = [], FS = new Set(ay.fs || []), RG = f1Of('rng', ay, curKey), F = farshOf(ay).filter(x => !(x.kind === 'other' && [...FS].some(w => w >= x.w0 && w <= x.w1) && !RG.some(q => q[0] >= x.w0 && q[0] <= x.w1 && !FS.has(q[0])))); /* his sound is already in the ayah there */
    // a word that he leans and reads unlike Hafs in another letter too has no row of imala in farsh.json, or one that misses his letter («يُوحَىٰ» 16:43, «فَنَادَىٰهُ» 3:39, «ٱلْكَـٰفِرِينَ» 8:18, «وَيَرَىٰ» 28:6): it is taken from his own printed words (incl.json)
    if (!pr.asb && IN && FR) { const b = FR.readers.indexOf(curKey); for (const x of IN[ay.s + ':' + ay.a] || []) if (x[1] !== 'ا' && (((/^(warsh|duri_abi_amr|susi)$/.test(curKey) ? x[3] | x[4] : x[3]) >> b) & 1)) F.push({ w0: x[0], w1: x[0], kind: 'imala_taqlil', lean: 1 }); }
    { const Q = f2Of(ay, curKey), no = new Set(Q.filter(x => x[1] < 0).map(x => x[0])), yes = new Set(Q.filter(x => x[1] >= 0 && FS.has(x[0])).map(x => x[0])); if (yes.size) for (let i = F.length - 1; i >= 0; i--) { const x = F[i]; if (!KNOWN.has(x.kind)) continue; let a = 0, b = 0; for (let w = x.w0; w <= x.w1; w++) { if (yes.has(w)) a = 1; if (no.has(w)) b = 1; } if (a && !b) F.splice(i, 1); } } ay.riwOk = []; if (full && FS.size) { const W = words(ay.u); for (const w of FS) if (W[w] && W[w][0] >= (ay.judgedFrom || 0) && !errs.some(e => e.uth && e.uth[0] < W[w][1] && e.uth[1] > W[w][0])) ay.riwOk.push(ay.u.slice(W[w][0], W[w][1])); }
    const ST = stopsOf(ay, errs), AT = errs.tm && errs.tm.alts || [], WD = words(ay.u);
    if (AT.length) { const k = errs.filter(e => { if (!e.uth || e.alt) return true; const on = x => e.kind === 'insert' ? e.uth[0] >= x.at[0] - 1 && e.uth[0] <= x.at[1] : e.uth[0] < x.at[1] && e.uth[1] > x.at[0];
        if (errs.some(x => x.alt && on(x))) return false;   // the same slip, told once as the reading it is
        return !(e.sev !== 'red' && !e.byTime && /^(insert|delete|haraka|letter|tajweed)$/.test(e.kind) && AT.some(x => x.m <= -6 && on(x))); }); k.tm = errs.tm; k.quality = errs.quality; errs = k; }
    if (KHULF[curKey] && errs.length) { const X = AT.filter(x => x.m > 0 && (x.why === khulf(ay, x.w) || x.why === 'kabir' && khulf(ay, x.w - 1) === 'kabir')), on = (e, x) => e.kind === 'insert' ? e.uth[0] >= x.at[0] - 1 && e.uth[0] <= x.at[1] + 2 : e.uth[0] < x.at[1] && e.uth[1] > x.at[0];
      const k = errs.filter(e => { if (!e.uth) return true; if (X.some(x => e.alt ? e.alt === x.why && on(e, x) : !e.byTime && on(e, x))) return false;
        const w = wordIdx(ay.u, e.uth[0]); return !(e.kind === 'haraka' && khulf(ay, w) === 'farsh' && !AT.some(x => x.w === w)); });   // «إِنَّهَآ» 6:109: his two ways differ in the vowel alone
      if (k.length < errs.length) { k.tm = errs.tm; k.quality = errs.quality; errs = k; } }
    if (full && F1 && F1.say && !pr.asb) { const W = words(ay.u), from = ay.judgedFrom || 0, b = FR ? FR.readers.indexOf(curKey) : -1;
      for (const [w, m, fin] of F1.say[ay.s + ':' + ay.a] || []) { if (b < 0 || !((m >> b) & 1) || !W[w] || W[w][0] < from || FS.has(w) || (ay.alts || []).some(x => x.w === w && x.why === 'ibdal') || fin && ST.has(w)) continue; const [u0, u1] = W[w];
        if (!errs.some(e => e.uth && (e.kind === 'insert' ? e.uth[0] >= u0 - 1 && e.uth[0] <= u1 : e.uth[0] < u1 && e.uth[1] > u0))) out.push({ uth: [u0, u1], kind: 'riwaya', exp: '', got: '', sev: curKey === 'warsh' && !(errs.quality < 0.55) && !errs.some(e => e.brief) ? 'red' : 'yellow', conf: 1, hafsLeak: 1, rx: 1 }); } }
    // a word of which nothing was heard was left out: no rule of any rawi makes that right, though its row may let a letter of it go (idgham, naql…)
    const GONE = new Set(); { const n = {}, d = {}; if (errs.some(e => e.kind === 'delete')) { for (const g of waqfGroups(ay)) n[g.w] = (n[g.w] || 0) + 1; for (const e of errs) if (e.kind === 'delete' && e.uth) { const w = wordIdx(ay.u, e.uth[0]); d[w] = (d[w] || 0) + 1; } for (const w in d) if (d[w] >= 3 && d[w] >= 0.75 * n[w]) GONE.add(+w); } }
    if ((curKey === 'khalaf_an_hamza' || curKey === 'khallad') && errs.tm) { const Z = saktSpots(ay, F, errs.tm, ST); errs.tm.sk = Z;
      // Khalaf has the sakt on «أل» and «شيء» in both his wajhs, so leaving it is told; but he who leaves it all along is told once in a recitation, not at every «أل» (1,395 places in a khatma)
      const k0 = ay.s + ':' + ay.a, mine = Z.filter(z => !z.maf), was = SKH.get(k0), i = was ? was.i : SKH.size, on = mine.filter(z => z.d >= SAKT_ON).length, off = mine.filter(z => z.d <= SAKT_OFF).length; let pOn = on, pOff = off, told = 0; if (full && on + off) SKH.set(k0, { i, on, off });
      for (const [k, v] of SKH) if (k !== k0 && v.i < i) { pOn += v.on; pOff += v.off; if (v.off) told = 1; } const left = pOff > pOn;   // told: at an ayah before this one
      for (const z of Z) { if (z.d >= SAKT_ON) continue; const none = z.d <= SAKT_OFF;
        const cw = wajhOf(curKey).sakt; if ((curKey === 'khallad' || z.maf) && (cw === 'tark' || none)) continue;   // both are read; one kept to the end is judged in tahrir
        if (left && told) continue; told = 1;
        out.push({ uth: z.uth, kind: 'sakt', exp: '', got: '', sev: !z.maf && curKey === 'khalaf_an_hamza' && z.d >= 0.6 && z.d <= 1.45 && !(errs.quality < 0.55) ? 'red' : 'yellow', conf: 1, saktNone: none ? 1 : 0, ...(left ? { saktAll: 1 } : {}), timed: Math.round(z.d * 10) / 10, wajhBayt: B227 }); } }
    for (const e of thinThick(ay, errs, full)) out.push(e);
    const own = new Set();
    for (const e of errs) {
      if (!e.uth) { out.push(e); continue; }
      if (e.alt) { const w = wordIdx(ay.u, e.uth[1] - 1); if (e.alt === 'waqfHamz' && w < WD.length - 1 && (ST.get(w) !== 2 || !stopWord(ay, w))) continue; if (/^(imala|waqfHamz|haTan)$/.test(e.alt) || !((/[اۥۦ]$/.test(e.altOf) ? stopWord(ay, w) : ST.get(w) === 2) && e.at[1] >= WD[w][1] - 1)) out.push({ ...e, rx: 1 }); continue; }   // read as Hafs reads it. A ya held before a hamza («إِنِّىٓ أَخَافُ») looks like a stop to the clock: there only the stop signs of the mushaf count
      // al-Kisai stops on «أُمَّةٍ» inside the ayah: the vowel before the ha' is leaned («وفي هاء تأنيث الوقوف وقبلها ممال الكسائي», al-Shatibiyya 339), heard as a kasra, and the clock then finds no end to a ghunnah on that letter
      if (/^(abu_al_harith|duri_kisai)$/.test(curKey) && e.kind !== 'madd') { const w = wordIdx(ay.u, e.uth[0]), s = WD[w] && ay.u.slice(WD[w][0], WD[w][1]), t = s ? s.lastIndexOf('ة') : -1, l = t > 0 ? s.slice(0, t).search(/[^\u064B-\u065F\u0670\u0640]{1}[\u064B-\u065F\u0670\u0640]*$/) : -1; if (l >= 0 && w < WD.length - 1 && ST.get(w) && e.uth[0] >= WD[w][0] + l - 1 && e.uth[0] <= WD[w][0] + t && (e.kind === 'haraka' && e.gotH === 'كسرة' || e.byTime && e.kind === 'ghunnah')) continue; }
      if (e.byTime && e.kind === 'madd') { const nm = ay.m.find(v => v >= e.uth[1]); if (nm != null && errs.some(x => x !== e && x.uth && !x.byTime && x.uth[0] <= nm + 3 && x.uth[1] >= nm)) continue; }
      if (e.kind === 'delete' && (GONE.has(wordIdx(ay.u, e.uth[0])) || e.gone && errs.filter(x => x.run === e.run).length >= 3)) { out.push(e); continue; }
      { const wf = waqfForm(ay, e, ST, errs.tm); if (wf === 2) continue; if (wf) { out.push({ ...e, sev: 'yellow', riw: FK_NAME.waqf_hamza }); continue; } }
      if ((e.rules || []).some(x => x[0] === 43)) { out.push({ ...e, sev: 'yellow', rules: [], riw: 'إخفاء النون والتنوين عند الغين والخاء (الدرة ٤٢)' }); continue; }
      { const h0 = S.find(s => s.mode === 'opt' && e.uth[0] < s.b && e.uth[1] > s.a); if (h0 && optOk(h0, e)) { if (full && h0.why === 'silah') own.add(h0); continue; } }
      { const h1 = S.find(s => s.why === 'haSila' && e.uth[0] < s.b && e.uth[1] > s.a); if (h1 && (LV.test(e.exp || '') || e.kind === 'madd')) { if (!ST.has(h1.w)) out.push({ ...e, ...(e.byTime ? { sev: 'yellow' } : {}), riw: WHY.haSila, rx: 1 }); continue; } }   // where he may stop, the ha' rests
      { const h2 = (e.sila || e.kind === 'delete' && LV.test(e.exp || '')) && S.find(s => s.why === 'silah' && s.mode === 'enforce' && e.uth[0] < s.b && e.uth[1] > s.a); if (h2) { if (!ST.has(wordIdx(ay.u, h2.a))) out.push({ ...e, riw: WHY.silah, rx: 1 }); continue; } }   // his mim is joined in one way only: left resting, it is a mistake
      const w0 = wordIdx(ay.u, e.uth[0]), w1 = wordIdx(ay.u, Math.max(e.uth[0], e.uth[1] - 1)), C = F.filter(x => w1 >= x.w0 && w0 <= x.w1 && (x.lean && OWNWAY.imala_taqlil(e.exp || '', e.got || '', e.kind) || touches(ay, e, x.kind))); if (!C.length && w0 === w1 && F.some(x => w1 >= x.w0 && w0 <= x.w1)) e.rx = 1;   // of this word the rawi changes other letters, not this one
      if (e.addSh && (F.some(x => x.w0 <= w0 && x.w1 >= w0 - 1) || S.some(s => e.uth[0] < s.b && e.uth[1] > s.a))) continue;
      if (S.some(s => s.why === 'ghunnah' && e.uth[0] < s.b && e.uth[1] > s.a) && (ownWay(['idgham_ghunna'], e) || e.byTime && e.kind === 'ghunnah')) { const wg = ay.u.split(' ')[w1]; if (!ay.riwOk.includes(wg)) ay.riwOk.push(wg); continue; }
      let f = C.find(x => x.kind !== 'waqf_hamza' && x.kind !== 'sakt');
      // a vowel changed in a part of the word that this rawi reads as Hafs does is a slip like any other
      if (f && f.kind === 'other' && e.kind === 'haraka' && f.w0 === f.w1 && w0 === w1 && C.length === 1) { const q = RG.find(x => x[0] === w0); if (q && (e.uth[1] <= q[1] || e.uth[0] >= q[2])) { e.rx = 1; out.push(e); continue; } }
      if (!f) { const W0 = words(ay.u)[w0] || [0, 0], W1 = words(ay.u)[w1] || [0, 0], asm = (e.rules || []).some(x => x[0] >= 13 && x[0] <= 22) || e.kind === 'ghunnah' || /^[ںن۾]/.test(e.exp || '') || /^[ںن۾]/.test(e.got || ''), rest = ay.u.slice(e.uth[1] + (e.kind === 'insert' ? 1 : 0), W1[1]).replace(/[^ء-ئب-غف-وي]/g, ''), atEnd = /^[نم]?$/.test(rest), wv = e.kind === 'insert' && /^[اۥۦ]+$/.test(e.got || '') && ay.u[W1[1] + 1] === 'ٱ' && !/[^واىي]/.test(rest), OWN = x => x.kind !== 'waqf_hamza' && x.kind !== 'sakt' && x.kind !== 'mim_jam' && x.kind !== 'ra_tarqiq' && x.kind !== 'lam_taghliz';
        if (/^ٱ?$/.test(ay.u.slice(W0[0], e.uth[0])) && (e.kind === 'insert' || asm)) f = F.find(x => x.w1 === w0 - 1 && OWN(x));
        if (!f && ((asm && atEnd) || wv)) f = F.find(x => x.w0 === w1 + 1 && OWN(x)); }
      // Hamza (and Hisham) change the hamza only when stopping on the word; read on (wasl), it is said as Hafs says it,
      // so there a mistake is judged as any other. At the ayah's end: dropping the hamza or turning it into a madd letter
      // (ibdal, naql then dropping, bayna bayna heard as a vowel) are this rawi's own readings, and the madd before it may be 2, 4 or 6.
      const wq = !f && C.find(x => x.kind === 'waqf_hamza');
      if (wq) { const last = words(ay.u).length - 1, onHamza = /[ءأإؤئ]/.test(e.exp || '') || /[ءأإؤئ]/.test(ay.u.slice(e.uth[0], e.uth[1]));
        if (wq.w1 >= last) {
          if (onHamza || e.kind === 'insert') { if (/^[اويۥۦٲَ-ْ]*$/.test(e.got || '')) continue; out.push({ ...e, sev: 'yellow', riw: FK_NAME.waqf_hamza }); continue; }
          if (e.kind === 'madd') { if (e.byTime) out.push({ ...e, sev: 'yellow', riw: FK_NAME.waqf_hamza }); continue; }
          // the hamza dropped and its vowel carried to the letter before it (يستهزِئُون → يستهزُون، الخاطِئُون → الخاطُون)
          if (e.kind === 'haraka') { const m = ay.u.slice(e.uth[1], e.uth[1] + 8).match(/^[\u064B-\u0652\u0670\u06E5\u06E6\u0640]*(?:[ءأإؤئ]([\u064E-\u0650])|\u0640?([\u064E-\u0650])?[\u0654\u0655]([\u064E-\u0650])?)/);
            const vc = m && (m[1] || m[2] || m[3]), v = vc && { 'َ': 'فتحة', 'ُ': 'ضمة', 'ِ': 'كسرة' }[vc]; if (v && e.gotH === v) continue; }
        } else if (stopWord(ay, wq.w1)) { out.push({ ...e, sev: 'yellow', riw: FK_NAME.waqf_hamza }); continue; }
      }
      if (!f) f = C.find(x => x.kind === 'sakt');
      if (f && f.kind === 'sakt' && sakt(ay, f, e, errs.tm) === 'drop') continue;
      // the sakt itself was measured above: the rest of the word is judged as any other. The hamza right after the pause is
      // often not heard, or heard as another letter, by the listening model (Sheikh Sufi's Khalaf, Dec 17): there, check only
      if (f && f.kind === 'sakt' && errs.tm && errs.tm.sk) { if (!(/ء/.test(e.exp || '') || /[ءأإؤئ]/.test(ay.u.slice(e.uth[0], e.uth[1])))) f = null; }
      // he kept the resting hamza which this rawi turns into a madd: Hafs's reading, not his
      if (f && f.kind === 'hamz_mufrad' && /^ء/.test(e.got || '') && S.some(s => s.why === 'ibdal' && e.uth[0] < s.b && e.uth[1] > s.a)) { out.push({ ...e, sev: hafsHamza(e, errs), riw: WHY.ibdal }); continue; }
      if (f) { const wd = ay.u.split(' ').slice(f.w0, f.w1 + 1).join(' ');
        if (f.kind === 'other' || f.kind === 'ya_idafa' || f.kind === 'ya_zaida' || f.kind === 'waqf_rasm' || C.some(x => /^(other|ya_idafa|ya_zaida)$/.test(x.kind)) || ownWay([f.kind, ...C.map(x => x.kind), ...(/hamza|khallad/.test(curKey) && w1 === words(ay.u).length - 1 ? ['naql'] : [])], e, errs, w1 === words(ay.u).length - 1 || stopWord(ay, w1))) { if (!ay.riwOk.includes(wd)) ay.riwOk.push(wd); continue; }   // this rawi's own reading of the word: not an error
        out.push({ ...e, sev: plainSlip(e, f.kind) ? e.sev : f.kind === 'naql' || f.kind === 'hamz_mufrad' ? hafsHamza(e, errs) : 'yellow', riw: FK_NAME[f.kind] || 'خلاف القراء' }); continue; }
      const hit = S.find(s => e.uth[0] < s.b && e.uth[1] > s.a);
      if (hit) {
        if (hit.mode === 'opt' && optOk(hit, e)) continue;   // both readings are right
        if (hit.mode === 'soft' || (hit.why === 'silah' && e.kind === 'madd')) { out.push({ ...e, sev: plainSlip(e, hit.why) ? e.sev : hit.why === 'ibdal' || hit.why === 'naql' ? hafsHamza(e, errs) : 'yellow', riw: WHY[hit.why] }); continue; }
        out.push({ ...e, riw: WHY[hit.why] }); continue;
      }
      const seg = ay.u.slice(e.uth[0], e.uth[1] + 2), wEnd = ay.u.indexOf(' ') < 0 ? ay.u.length : ay.u.indexOf(' ');
      // opening letters (الٓر، كٓهيعٓص…): imala, sakt and lengths differ among the readers
      if (MUQ.has(ay.s) && ay.a <= 2 && e.uth[0] < wEnd && e.kind !== 'insert') { if (e.kind === 'haraka' && /َ$/.test(e.exp || '') && /[ِ۪]$/.test(e.got || '') && F.some(x => x.w0 === 0 && x.kind === 'imala_taqlil')) continue; out.push({ ...e, sev: 'yellow', riw: 'حروف فواتح السور' }); continue; }
      if (pr.imala && (/[ىٰ]/.test(seg) && inclined(ay, e) || /ارِ?/.test(seg) && (e.kind === 'madd' || e.kind === 'letter'))) { out.push({ ...e, sev: plainSlip(e, 'imala') ? e.sev : 'yellow', riw: WHY.imala }); continue; }
      if (pr.raLam && /^[رل]/.test(e.exp || '') && e.kind !== 'delete' && e.kind !== 'insert') { out.push({ ...e, sev: plainSlip(e, 'raLam') ? e.sev : 'yellow', riw: WHY.raLam }); continue; }
      if (w0 === w1 && FS.has(w0)) e.rx = 1;   // rx: this rawi's own sound there is known, so what differs from it is a slip
      out.push(e);
    }
    if (full && !ay.judgedFrom) { SIL[0] += S.filter(s => s.mode === 'opt' && s.why === 'silah').length; SIL[1] += own.size; }
    return tahrir(ay, wajhNote(ay, out), errs.tm, errs.quality);
  }
  // ---- tahrir al-turuq: in one reading, the wajh taken at its first place is kept to the end, and two awjuh that the
  // muharrirun do not join are not joined (talfiq). Only what is measured by time is judged: the length of a madd against this
  // reader's own natural madd and his own long madd (6 for Warsh, the muttasil 4 for Qalun and al-Duri), so the reader's pace
  // does not matter. A wajh chosen in «اختر الرواية» is held as if it were the first place.
  const B_JOIN = ['وله [أي ورش] فيهما عند الاجتماع أربعة أوجه: قصر البدل، وتوسط اللين، ثم توسطهما ثم مد البدل مع توسط اللين ومده', 'البدور الزاهرة لعبد الفتاح القاضي ١/ ٣٨ (البدل مع اللين)', 'https://shamela.ws/book/57/34'];
  // lengths are the engine's own timed units (dur / pace): a natural madd reads about 2, a 4-count madd about 6.7 and a
  // 6-count madd about 11.5 (bench-live, Dec 21: al-Husary, Abdul Basit and Ibrahim al-Dosari for Warsh, al-Husary for Qalun
  // and al-Duri). One madd alone can vary by a third, so a wajh is set from the median of the first three places, and a later
  // place is called a mix only when it lies far on the other side.
  // tq: the class that is only read from al-Tayyiba. Before the reading has shown its wajh, one such place is shown for checking and says so.
  const MUN = (tq, ev) => ({ rule: [4], cut: [['qasr', 3.1], ['tawassut', 1e9]], off: { qasr: [0, 4.2, 'yellow'], tawassut: [2.8, 1e9, 'red'] }, ev, tq });   // nine reciters, listen lab Dec 23: a munfasil shortened (Jibreel) never above 2.4, a lengthened one never under 3.9
  const SKT = { sk: 1, cut: [['tark', 1.75], ['sakt', 1e9]], off: { tark: [-1, 2.6], sakt: [1, 1e9] }, ev: B227 };
  const TCAT = {
    warsh: { badal: { rule: [BADAL], cut: [['qasr', 3.8], ['tawassut', 9], ['tul', 1e9]], off: { qasr: [0, 5, 'red'], tawassut: [3, 13], tul: [6, 1e9] }, ev: B171 },
             leen: { rule: [42], cut: [['tawassut', 8.5], ['tul', 1e9]], off: { tawassut: [0, 12], tul: [5.5, 1e9] }, ev: B179 } },
    hafs: { munfasil: MUN('qasr', HQ) }, hisham: { munfasil: MUN('qasr', FDH) }, susi: { munfasil: MUN('tawassut', FD5) }, ruways: { munfasil: MUN('tawassut', FD5) }, rawh: { munfasil: MUN('tawassut', FD5) },
    qalun: { munfasil: MUN('', B169) }, duri_abi_amr: { munfasil: MUN('', B169) },
    khalaf_an_hamza: { sakt: { ...SKT, maf: 1 } }, khallad: { sakt: { ...SKT, maf: 0 } }
  };
  const TASB = { munfasil: MUN('', NAS) }, tcat = () => asb() ? TASB : TCAT[curKey];
  // pairs the muharrirun do not join: [a, b, allowed(wajh of a, wajh of b)]
  const TJOIN = { warsh: [['badal', 'leen', (b, l) => !(l === 'tul' && b !== 'tul')]] };
  const TS = { key: null, seen: new Map(), t: 0 };   // 's:a' -> {i, nat:[], ref:{cat:[]}, obs:[{cat, est, uth, w}]}
  const SKH = new Map();   // the sakt on «أل» and «شيء» made (on) and left (off), ayah by ayah, in this recitation
  function tahrirReset() { SKH.clear(); QH.clear(); TS.key = null; TS.seen = new Map(); TS.t = 0; SIL = [0, 0]; }
  // the awjuh heard in this session, for choosing the sheikh whose wajh is nearest to his
  let SIL = [0, 0]; function heardWajh() { const o = {}; try { if (TS.key === curKey) { const { lock } = tLocks(); for (const c of Object.keys(lock)) o[c] = lock[c].v; } } catch (e) {} if (curKey === 'qalun' && SIL[0] + SIL[1] > 1) o.silah = SIL[1] * 2 > SIL[0] ? 'silah' : 'sukun'; return o; }
  const med = v => { const x = v.slice().sort((a, b) => a - b); return x.length ? x[x.length >> 1] : NaN; };
  const CL = { qasr: 'القصر', tawassut: 'التوسط', tul: 'الطول' };
  const tLabel = (key, cat, v) => { if (key === 'hafs' && v === 'tawassut') return 'المد'; if (cat === 'munfasil' && CL[v]) return CL[v]; const row = rowsOf(key).find(x => x[0] === cat), o = row && row[3].find(x => x[0] === v); return o ? o[1].split(' (')[0] : v; };
  const tTitle = (key, cat) => { const row = (AWJUH[key] || []).find(x => x[0] === cat); return row ? row[1].replace(/ وطريقه(ما)?$/, '') : cat; };
  function tObserve(ay, tm) {
    const C = tcat(); if (!C || !tm || !(tm.pace > 0)) return;
    if (TS.key !== curKey || Date.now() - TS.t > 30 * 60000) tahrirReset(); TS.key = curKey; TS.t = Date.now();
    const k0 = ay.s + ':' + ay.a, start = []; { let s0 = 0; for (const g of tm.groups) { start.push(s0); s0 += g.length; } }
    const rec = { i: TS.seen.has(k0) ? TS.seen.get(k0).i : TS.seen.size, nat: [], ref: {}, obs: [] };
    for (const t of Engine.timedLengths(ay, tm, true)) { if (t.last || t.kind !== 'madd' || tm.gone && tm.gone.L.some(r => t.k >= r.g0 - 1 && t.k <= r.g1)) continue; /* a madd of words he left out has no length */ const id = t.rule[0];
      if (id === 1) { rec.nat.push(t.est); continue; }
      for (const [cat, c] of Object.entries(C)) {
        if (c.rule && c.rule.includes(id)) { const a = start[t.k], b = a + tm.groups[t.k].length, uth = [tm.m[a], tm.m[b - 1] + 1];
          const ws = ay.u.lastIndexOf(' ', uth[0] - 1) + 1; let we = ay.u.indexOf(' ', uth[0]); if (we < 0) we = ay.u.length;
          const w = ay.u.slice(ws, we); if (/مْ$/.test(w)) continue; { const wi = wordIdx(ay.u, uth[0]); if (farshOf(ay).some(f => f.kind !== 'mim_jam' && f.kind !== 'madd' && f.w0 <= wi && wi <= f.w1)) continue; }   // a silah of mim al-jam' read or left: not a munfasil to time
          rec.obs.push({ cat, est: t.est, uth, w, taz: id === 4 && tazAt(ay.u, uth[0]) ? 1 : 0 }); } } }
    if (C.sakt && tm.sk) for (const z of tm.sk) if (!!z.maf === !!C.sakt.maf) rec.obs.push({ cat: 'sakt', est: z.d, uth: z.uth, w: ay.u.slice(ay.u.lastIndexOf(' ', z.uth[0]) + 1).split(' ')[0] });
    TS.seen.set(k0, rec);
  }
  const tCut = (cat, est) => { for (const [v, hi] of tcat()[cat].cut) if (est < hi) return v; };
  const tNear = (cat, est) => tcat()[cat].cut.some(([, hi]) => Math.abs(est - hi) < 0.5);
  // the wajh of each khulf, set from the first places of this reading; then every later place that lies far from it
  function tLocks() { const C = tcat(), ch = wajhOf(curKey), lock = {}, ev = [], seen = {};
    for (const cat of Object.keys(C)) if (ch[cat]) { const o = optOf(curKey, cat); lock[cat] = { v: (o && o[3] && o[3].c) || ch[cat], chosen: 1 }; }
    const R = [...TS.seen.entries()].sort((a, b) => a[1].i - b[1].i);
    for (const [k, r] of R) for (const o of r.obs) { const cat = o.cat, L = lock[cat];
      if (o.taz && (!L || L.v === 'qasr')) continue;
      if (!L) { const S = (seen[cat] = seen[cat] || []); S.push(o); const tq = C[cat].tq; if (tq && tCut(cat, o.est) === tq && !tNear(cat, o.est)) ev.push({ k, o, v: tq, pre: cat }); if (S.length < 3) continue; const m = med(S.map(x => x.est)); if (tNear(cat, m) && S.length < 5) continue;
        const v = tCut(cat, m);
        const bad = (TJOIN[curKey] || []).find(([a, b, ok]) => (a === cat && lock[b] && !ok(v, lock[b].v)) || (b === cat && lock[a] && !ok(lock[a].v, v)));
        lock[cat] = { v, w: S[0].w, at: k, n: S.length };
        if (bad) ev.push({ k, o, v, join: bad[0] === cat ? bad[1] : bad[0] });
        continue; }
      const off = C[cat].off[L.v]; if (!off) continue; const [lo, hi, sev] = off;
      if (o.est <= lo || o.est >= hi) ev.push({ k, o, v: tCut(cat, o.est), L, sev: sev || 'yellow' }); else if (tCut(cat, o.est) === L.v) L.kept = (L.kept || 0) + 1; }
    { const S = lock.sakt; if (S && S.chosen && (S.kept || 0) < ev.filter(x => x.o.cat === 'sakt').length) { let n = 0; for (let i = 0; i < ev.length;) if (ev[i].o.cat === 'sakt' && n++) ev.splice(i, 1); else i++; } }   // he chose one wajh of the sakt and reads the other: said once, not at every word
    return { lock, ev: ev.filter(x => !(x.pre && lock[x.pre] && lock[x.pre].v === x.v)) }; }
  function tahrir(ay, errs, tm, quality) {
    errs.tm = tm; errs.quality = quality; const C = tcat(); if (!C || !tm) return errs; tObserve(ay, tm);
    const k0 = ay.s + ':' + ay.a, out = errs.slice(); out.tm = tm; out.quality = quality; const { lock, ev } = tLocks();
    for (const x of ev) { if (x.k !== k0) continue; const o = x.o;
      if (out.some(e => e.uth && e.uth[0] < o.uth[1] && e.uth[1] > o.uth[0] && e.kind === 'madd')) continue;   // already judged as a wrong length
      if (x.pre) { out.push({ uth: o.uth, kind: 'tahrir', exp: '', got: '', sev: 'yellow', conf: 1, byTime: 1, rules: [], wajhBayt: C[o.cat].ev, th: { tariq: 1, qasr: x.v === 'qasr' ? 1 : 0, base: tariqOf(curKey) } }); continue; }
      if (x.join) { const L = lock[x.join];
        out.push({ uth: o.uth, kind: 'tahrir', exp: '', got: '', sev: 'yellow', conf: 1, byTime: 1, rules: [], wajhBayt: B_JOIN,
          th: { join: 1, cat: tTitle(curKey, o.cat), now: tLabel(curKey, o.cat, x.v), ocat: tTitle(curKey, x.join), was: tLabel(curKey, x.join, L.v), where: L.w || '', chosen: L.chosen } }); continue; }
      out.push({ uth: o.uth, kind: 'tahrir', exp: '', got: '', sev: x.sev, conf: 1, byTime: 1, rules: [], wajhBayt: C[o.cat].ev,
        th: { cat: tTitle(curKey, o.cat), now: tLabel(curKey, o.cat, x.v), was: tLabel(curKey, o.cat, x.L.v), where: x.L.w || '', chosen: x.L.chosen } }); }
    return out;
  }
  // the awjuh this reading has taken so far, for a line under the result
  function tahrirLine() { const C = tcat(); if (!C || TS.key !== curKey) return ''; const { lock } = tLocks();
    if (curKey === 'hafs') { const L = lock.munfasil; return L && !L.chosen && L.v === 'qasr' ? 'قرأتَ لحفص بقصر المنفصل، وهو من طريق الطيبة لا من الشاطبية، فالزمه إلى آخر تلاوتك مع أحكام طريقه، وتظهر تحت الآيات التي فيها خلاف.' : ''; }
    const parts = Object.keys(C).filter(cat => lock[cat] && !lock[cat].chosen).map(cat => tTitle(curKey, cat).split('،')[0] + ': ' + tLabel(curKey, cat, lock[cat].v) + ' (من «' + lock[cat].w + '»)' + (C[cat].tq === lock[cat].v ? '، وهو من طريق الطيبة' : ''));
    return parts.length ? 'الأوجه التي بدأتَ بها في هذه التلاوة، وتلزمها إلى آخرها: ' + parts.join('، ') + '.' : ''; }
  // the words of this ayah that are read in more than one way: which one the books put first, and what the way he reads asks for
  function placeNote(ay) { const J = window.AWJ; if (!J || !ay) return ''; let pk = pkgOf(); const E = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), src = q => ' <a href="' + q[1] + '">' + E(q[0]) + '</a>';
    let r = J.at(curKey, ay.s + ':' + ay.a, pk); if (!r) return ''; const lk = curKey === 'hafs' && !pk && TS.key === 'hafs' && (tLocks().lock.munfasil || {}).v === 'qasr';
    let t; if (r.tq) t = 'مع قصر المنفصل من طريق ' + (pk === 'misbah' ? 'المصباح' : 'روضة المعدَّل') + ': ' + E(r.t) + '.' + src(r.src);
    else if (lk && r.m) t = r.m === r.w ? 'مع قصر المنفصل: ' + E(r.m) + '.' + src(r.q) : 'مع قصر المنفصل: ' + E(r.m) + ' من طريق المصباح، و' + E(r.w) + ' من طريق روضة المعدَّل.' + src(r.q);
    else t = 'الأوجه في هذه الآية من طريق الشاطبية: ' + E(r.t) + '.' + src(r.src);
    return '<div class="small awjn" style="margin-top:6px">' + t + '</div>'; }
  function tahrirDump() { return [...TS.seen.entries()].map(([k, r]) => k + ' ' + r.obs.map(o => o.cat + ' ' + o.w + ' ' + o.est.toFixed(1) + '→' + tCut(o.cat, o.est)).join(' ; ')).join('\n'); }
  function setKey(k) { const was = curKey; curKey = P[k] ? k : 'hafs'; if (asb()) faGet(); if (was !== curKey) tahrirReset(); Engine.setMadd(maddOf(curKey)); }
  // a madd that breaks the wajh the reader chose: say so, and give the bayt of that khulf
  function wajhNote(ay, errs) { const W = rowsOf(curKey), ch = wajhOf(curKey); if (!W || !Object.keys(ch).length) return errs;
    return errs.map(e => { if (e.kind !== 'madd' || !e.rules || !e.rules[0]) return e; const t = e.rules[0][0];
      const oc = ch.munfasil && W.find(x => x[0] === 'munfasil'), cls = oc && ((oc[3].find(x => x[0] === ch.munfasil) || [])[3] || {}).c;
      const id = t === 4 || (t === 5 && cls !== 'qasr') ? 'munfasil' : t === BADAL ? 'badal' : t === 42 ? 'leen' : null; const row = id && W.find(x => x[0] === id); if (!row || !ch[id]) return e;
      const c = row[3].find(x => x[0] === ch[id]); return c ? { ...e, wajh: 'اخترتَ في ' + row[1] + ' وجه ' + c[1] + '، ولا يُخلط بين الوجهين في القراءة الواحدة، فالزم وجهك أو غيّره من أوجه راويك، وتظهر بعد الضغط على اسم الرواية أعلى الصفحة.', wajhBayt: (c[3] && (c[3].pick || c[3].ev)) || row[2] } : e; }); }
  // a short line under the ayah: where this rawi differs from Hafs
  function note(ay, name) { const F = farshOf(ay); if (!F.length) return ''; const W = ay.u.split(' ');
    const fw = F.filter(x => x.kind === 'other' || x.kind === 'ya_idafa' || x.kind === 'ya_zaida').map(x => '«' + W.slice(x.w0, x.w1 + 1).join(' ') + '»'), ok = ay.riwOk || [];
    const us = [...new Set(F.filter(x => !(x.kind === 'other' || x.kind === 'ya_idafa' || x.kind === 'ya_zaida')).map(x => FK_NAME[x.kind]))];
    let h = '<div class="small" style="margin-top:6px">'; if (fw.length) h += 'في رواية ' + name + ' تُقرأ هذه الكلمات بخلاف حفص: ' + [...new Set(fw)].join('، ') + '، فلا أحسب قراءتك لها على رواية ' + name + ' خطأً.';
    if (us.length) h += (fw.length ? '<br>' : '') + 'وفي هذه الآية من أصول الرواية: ' + us.join('، ') + '. ما لا أسمعه بدقة منها أعلّمه أصفر للمراجعة.';
    if (ok.length) h += '<br><span style="color:#0b5a40">سمعتُ في ' + ok.map(x => '«' + x + '»').join(' و') + ' قراءة غير قراءة حفص، وهي قراءة ' + name + '، فلم أحسبها خطأ.</span>';
    return h + '</div>'; }
  // every rawi who reads a word of this ayah differently from Hafs (all twenty rawis, whatever rawi is chosen)
  function allOf(ay) { if (!FR || !ay) return []; return (FR.ayat[ay.s + ':' + ay.a] || []).map(x => ({ w0: x[0], w1: x[1], who: FR.readers.filter((r, i) => r !== 'hafs' && ((x[2] >> i) & 1)), kind: FR.kinds[x[3]], kname: FK_NAME[FR.kinds[x[3]]] || 'خلاف' })).filter(x => x.who.length); }
  return { have, need, readersOf, P, apply, transform, adjust, setKey, note, farshOf, allOf, ready: () => (asb() ? Promise.all([FRP, faGet()]) : FRP), rowsOf, key: () => curKey, WHY, AWJUH, AWJUH_NOT, wajhOf, setWajh, chosenLine, factsOf, eff, tahrirReset, heardWajh, tahrirLine, tahrirDump, tLocks: () => tLocks(), TCAT, tariqOf, optOf, placeNote };
})();
