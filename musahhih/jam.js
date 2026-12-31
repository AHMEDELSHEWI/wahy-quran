/* كتابة الكلمة كما يقرؤها صاحب البند: الفرش من صورته في البيانات (o[2])، والأصول بتحويل رسم الكلمة */
(function (G) {
  var V = '[\u064B-\u0650\u0657]', Q = '[\u064B-\u0652\u0653\u06D6-\u06DC\u06DF-\u06E2\u06ED]*', AL = '[\u0621-\u064A\u0671]';
  var H = '[ءأإؤئ\u0640]?\u0654?[\u0655]?';
  function sub(T, i, r, s) { if (T[i] != null) T[i] = T[i].replace(r, s); }
  function endMad(w) { return w.replace(/\u0653(?=[^\u0653]*$)/, ''); }                              // آخر علامة مد
  function stripEnd(w) { return w.replace(/[\u064B-\u0650\u0652\u06E1\u06E2\u06E5\u06E6\u06ED]+$/, '').replace(/[ًٌٍ]\u06E2?([اى]?)$/, '$1'); }
  function shad(w) { return /^[\u0621-\u064A]\u0651/.test(w) ? w : w.replace(/^([\u0621-\u064A])/, '$1\u0651'); }
  function sakin(w) { return w.replace(/\u06E2$/, '').replace(/([\u0621-\u064A])\u0652?$/, '$1\u0652'); }
  function hamzaBare(w) {                                                                              // حذف همزة أول الكلمة بعد النقل
    return w.replace(/^ءَا/, 'ا').replace(/^ء[\u064E\u064F\u0650]\u0670?/, 'ا').replace(/^([أإ])[\u064E\u064F\u0650]/, 'ا').replace(/^ٱ/, 'ٱ');
  }
  function firstV(w) { var m = /^[ءأإؤئ][\u064E\u064F\u0650]/.exec(w); return m ? m[0][1] : '\u064E'; }
  var DOT = '\u06EC', IM = '\u06EA';
  // همزة متوسطة أو متطرفة: موضعها
  var HZ = /([أإؤئء]|\u0640\u0654|\u0654)([\u064B-\u0652]*)/;
  function sakinHamza(w, c) {                                                                          // إبدال الهمزة الساكنة حرف مد
    return w.replace(/([\u064E\u064F\u0650])(?:([ؤأئء])|([اىيو])\u0654|\u0640\u0654)\u0652(\u06DF?)/, function (m, v) { return v + (v === '\u064E' ? 'ا' : v === '\u064F' ? 'و' : 'ي'); })
      .replace(/(^|[وف]َ|ٱلَّذِ[ىي] )ٱئْ/, '$1ٱئْ');
  }
  function imala(w, lab) {
    if (/^الفتح$/.test(lab)) return w.replace(IM, '\u064E');
    if (/بَوٰ\u0653?ا\u06DF/.test(w)) return w.replace(/بَو\u0670/, 'بو\u0670' + IM);
    var x; if (w.indexOf(IM) >= 0) return w;
    if (/رَأَىٰ/.test(w)) return w.replace(/رَأَىٰ/, /الهمزة$/.test(lab) && !/الراء/.test(lab) ? 'رَأ' + IM + 'ىٰ' : 'ر' + IM + 'أ' + IM + 'ىٰ');
    if (/ر[\u064E\u0651]+ءَا/.test(w)) return w.replace(/ر([\u064E\u0651]+)ءَا/, function (m, v) { return (/الراء/.test(lab) ? 'ر' + v.replace('\u064E', '') + IM : 'ر' + v) + (/الهمزة/.test(lab) ? 'ء' + IM : 'ءَ') + 'ا'; });
    if (/الراء والهمزة/.test(lab)) return w.replace(/رَ(ّ?)ء\u064E/, 'ر$1' + IM + 'ء' + IM).replace(/رَءَ/, 'ر' + IM + 'ء' + IM);
    if (/النون والهمزة/.test(lab)) return w.replace(/نَ(\u0640?\u0654)\u064E/, 'ن' + IM + '$1' + IM);
    if (/الهمزة/.test(lab)) return w.replace(/ء\u064E/, 'ء' + IM).replace(/(\u0640\u0654)\u064E(?=ا)/, '$1' + IM);
    if (/^(إمالة|تقليل) (الراء)$/.test(lab)) return /رَ/.test(w) ? w.replace(/رَ/, 'ر' + IM) : w.replace(/ر/, 'ر' + IM);
    if (/الطاء والهاء/.test(lab)) return w.replace('ط', 'ط' + IM).replace('ه', 'ه' + IM);
    if (/الهاء والياء/.test(lab)) return w.replace('ه', 'ه' + IM).replace('ي', 'ي' + IM);
    x = /(الطاء|الهاء|الياء|الحاء)$/.exec(lab); if (x) { var c = { 'الطاء': 'ط', 'الهاء': 'ه', 'الياء': 'ي', 'الحاء': 'ح' }[x[1]]; return w.replace(c, c + IM); }
    if (/[\u064E](\u0651?)(\u0640?\u0670|ا)ه[\u064E]ا$/.test(w)) return w.replace(/\u064E(\u0651?)(\u0640?\u0670|ا)(ه\u064Eا)$/, function (m, a, b, c) { return a + (b === 'ا' ? IM + b : b + IM) + c; });
    if (/ج\u0651?\u064E\u0651?ا\u0653ء/.test(w)) return w.replace(/ج(\u0651?)\u064E(\u0651?)(?=ا\u0653ء)/, 'ج$1$2' + IM);       // «جاء» وما اتصل به: الجيم
    if (/^كِلَاهُمَا/.test(w)) return w.replace('لَ', 'ل' + IM);
    if (/ءَاذَان/.test(w)) return w.replace('ذَ', 'ذ' + IM);
    if (/مِشْكَوٰة/.test(w)) return w.replace('كَوٰ', 'ك' + IM + 'وٰ');
    if (/خَطَـ?ٰيَـٰ/.test(w)) return w.replace(/يَـٰ/, 'يـٰ' + IM);
    if (/الألفين/.test(lab)) w = w.replace(/\u064E(\u0651?)\u0640?\u0670(?=.*ىٰ)/, '$1\u0640\u0670' + IM).replace(/\u064E(\u0651?)ا(?=.*ىٰ)/, '$1' + IM + 'ا');
    if (/\u064E\u0651?ى\u0670/.test(w)) return w.replace(/\u064E(\u0651?)ى\u0670(?!.*ى\u0670)/, '$1' + IM + 'ى\u0670').replace(/\u0651\u064E(?=ى)/, '\u0651');
    if (/ى$/.test(w) && /[\u064E\u064B]\u06ED?ى$/.test(w)) return w.replace(/[\u064E\u064B](\u0651?)\u06ED?ى$/, '$1' + IM + 'ى').replace(/\u0651[\u064E\u064B]\u06ED?(?=\u06EAى$)/, '\u0651');
    // ألف قبل راء مكسورة
    if (/[\u064E](\u0651?)(?:\u0640?\u0670|ا)\u0653?ر\u0651?[\u0650\u064D]/.test(w)) return w.replace(/([\u064E])(\u0651?)(\u0640?\u0670|ا)(\u0653?)(?=ر\u0651?[\u0650\u064D])/, function (m, a, b, c, d) { return b + (c === 'ا' ? IM + c : c + IM) + d; });
    if (/\u064E\u0651?ا/.test(w)) { x = w.lastIndexOf('ا'); for (var z = w.length - 1; z > 0; z--) if (w[z] === 'ا' && /\u064E/.test(w.slice(Math.max(0, z - 2), z))) { x = z; break; } return w.slice(0, x).replace(/\u064E(\u0651?)$/, '$1' + IM).replace(/\u0651\u064E$/, '\u0651' + IM) + w.slice(x); }
    return w.replace(/\u064E(\u0651?)(\u0640?\u0670)(?!.*\u0670)/, '$1$2' + IM);
  }
  var LAI = /(ل\u0651\u064E\u0640?\u0670\u0653)\u0640\u0654\u0650ى$/;                                                  // «اللائي»
  function dotHamza(w, last) {                                                                          // تسهيل همزة وسط الكلمة
    var re = /([أإؤئء]|[اىيو]?\u0640?\u0654)[\u064E\u064F\u0650\u0652\u06EA]/g, m, p = null; while ((m = re.exec(w))) { if (m.index === 0 && !last || /سْرَ/.test(w) && m.index < 3) continue; p = m; if (!last) break; }
    if (!p) return w; var ch = p[1], b = ch === 'أ' ? 'ا' : ch === 'إ' ? 'ا' : ch === 'ؤ' ? 'و' : ch === 'ئ' ? 'ي' : ch === 'ء' ? 'ا' : ch.replace('\u0654', ''); if (b === '' ) b = '\u0640'; if (ch === 'ء' && /\u0650$/.test(p[0])) b = 'ي'; if (ch === 'ء' && /\u064F$/.test(p[0])) b = w[p.index + p[0].length] === 'و' ? '\u0640' : 'و';
    return w.slice(0, p.index) + b + DOT + w.slice(p.index + p[0].length);
  }
  function two(w) { return /^([وف]\u064E)?([أء])\u064E(\u0670?)(\u0653?)(.*)$/.exec(w); }                // همزتان من كلمة: [بادئة، الأولى، …، الباقي]
  var SEAT2 = { '\u064E': 'ا', '\u0650': 'ى', '\u064F': 'و' };
  function h1(w, lab) {
    if (/شهدوا/.test(lab)) return (/بلا/.test(lab) ? 'أَ' : 'أَ\u0670') + 'و' + DOT + 'شْهِدُوا۟';
    if (/عْجَمِى/.test(w)) return (/بهمزة واحدة/.test(lab) ? 'أَ' : /تحقيق الهمزتين/.test(lab) ? 'ءَأَ' : /مع الإدخال/.test(lab) ? 'ءَ\u0670ا' + DOT : /إبدال/.test(lab) ? 'ءَا\u0653' : 'ءَا' + DOT) + w.slice(w.indexOf('عْ'));
    if (/فتح الثانية وتسهيلها/.test(lab)) return 'أَٰا' + DOT + 'ن';
    if (/^بالاستفهام/.test(lab) && !/^([وف]َ)?(ءَأ|أَ[ءئؤ]|ءَا|ءَآ)/.test(w)) w = /^ٱ/.test(w) ? w.replace(/^ٱ/, 'ءَآ') : 'أَ' + w.replace(/^أَ/, 'أَ').replace(/^إ/, 'ئ').replace(/^أ/, 'أ');
    if (/على الخبر/.test(lab)) { if (/بنونين/.test(lab)) return 'إِنَّنَا'; return w.replace(/^([وف]َ)?(?:ءَ|أَ)(?=[أءئؤ])/, '$1').replace(/^([وف]َ)?[ءئ](ِ)/, '$1إ$2').replace(/^ءَا/, 'ءَا'); }
    if (/همزة الوصل|آللَّه/.test(lab)) { if (/تسهيل/.test(lab)) return w.replace(/^(ءَ)(?:آ|ا\u0653?)/, '$1ا' + DOT); return /مع القصر/.test(lab) ? w.replace(/^(ءَا)\u0653/, '$1') : w; }
    var m = /^([وف]\u064E)?(ءَ|أَ)(?:([أءئؤ])([\u064E\u064F\u0650])|(ا)\u0653?)(.*)$/.exec(w); if (!m) return w;
    var p = m[1] || '', v = m[4] || '\u064E', rest = m[6], long = !!m[5];
    if (/الأولى واوًا/.test(lab)) { p = p || ''; return p + 'وَ' + (/تحقيق/.test(lab) ? 'أَ' + (long ? '\u0670' : '') + rest : 'ا' + DOT + (long ? '\u0670' : '') + rest); }
    if (/فتح الثانية/.test(lab)) v = '\u064E';
    if (/إبدال الثانية ألفًا/.test(lab)) return p + 'ءَا' + (/الطول/.test(lab) ? '\u0653' : '') + rest;
    if (/تسهيل الثانية/.test(lab)) return p + (v === '\u064E' ? 'ءَ' : 'أَ') + (/مع الإدخال/.test(lab) ? '\u0670' : '') + SEAT2[v] + DOT + (long ? '\u0670' : '') + rest;
    if (/تحقيق/.test(lab)) return p + (v === '\u064E' ? 'ءَ' : 'أَ') + (/مع الإدخال/.test(lab) ? '\u0670' : '') + (v === '\u064E' ? 'أ' : v === '\u0650' ? 'ئ' : 'ؤ') + v + (long ? '\u0670' : '') + rest;
    return w;
  }
  function firstTo(w, c) { return c + w.replace(/^([ءأإؤئ])/, '') ; }
  function ham2(T, i, lab) {
    var a = T[i], b = T[i + 1], ev = /[\u064B-\u0650](?=[^\u064B-\u0650]*$)/.exec(a), bv = firstV(b || ''), fin = /ءِ?|ء/;
    if (/إسقاط الأولى/.test(lab)) { T[i] = a.replace(/ء[\u064E\u064F\u0650]$/, '').replace(/([ؤئ])[\u064E\u064F\u0650]$/, ''); if (/القصر/.test(lab)) T[i] = endMad(T[i]); return; }
    if (/تسهيل الأولى/.test(lab)) { T[i] = a.replace(/ء[\u064E\u064F\u0650]$/, function (m) { return (m[1] === '\u064F' ? 'و' : m[1] === '\u0650' ? 'ى' : 'ا') + DOT; }); if (/القصر/.test(lab)) T[i] = endMad(T[i]); return; }
    if (/إبدال الأولى واوًا/.test(lab)) { T[i] = a.replace(/و\u0653?ء\u0650$/, 'وِّ').replace(/ء\u0650$/, 'وِّ'); return; }
    if (b == null) return;
    if (/تسهيل الثانية/.test(lab)) T[i + 1] = b.replace(/^[أإء]([\u064E\u064F\u0650])/, function (m, v) { return (v === '\u064E' ? 'ا' : v === '\u0650' ? 'ا' : 'ا') + DOT; });
    else if (/حرف مد/.test(lab)) T[i + 1] = b.replace(/^[أإء][\u064E\u064F\u0650]/, (bv === '\u064E' ? 'ا' : bv === '\u0650' ? 'ي' : 'و') + (/الإشباع/.test(lab) ? '\u0653' : ''));
    else if (/ياءً مكسورة/.test(lab)) T[i + 1] = b.replace(/^[أإء][\u064E\u064F\u0650]/, 'يِ');
    else if (/واوًا مفتوحة/.test(lab)) T[i + 1] = b.replace(/^[أإء]\u064E/, 'وَ');
    else if (/واوًا مكسورة/.test(lab)) T[i + 1] = b.replace(/^[أإء]\u0650/, 'وِ');
    else if (/ياءً مفتوحة/.test(lab)) T[i + 1] = b.replace(/^[أإء]\u064E/, 'يَ');
  }
  function idgham(T, i, e, lab) {
    var a = T[i], b = T[i + e];
    if (e && b != null) { if (/إخفاء/.test(lab)) { T[i] = a.replace(/[\u064E\u064F\u0650\u0652]$/, ''); return; } if (/الحركة/.test(lab)) return;
      T[i] = stripEnd(a); T[i + e] = shad(b); return; }
    if (/القاف في الكاف|الكاف في الكاف/.test(lab)) { T[i] = a.replace(/([قك])[\u064E\u064F\u0650](ك)(?!.*[قك][\u064E\u064F\u0650]ك)/, '$1$2\u0651'); return; }
    T[i] = a.replace(/([ذثتدبل])\u0652?(?=[ت])ت(?!\u0651)(?=[^]*$)/, '$1ت\u0651');
  }
  function sila(T, i, lab) {
    T[i] = T[i].replace(/[\u06E2\u0652]+$/, '').replace(/م\u064F?$/, 'م');
    T[i] += '\u064F\u06E5' + (/التوسط|الإشباع/.test(lab) ? '\u0653' : '');
  }
  function sakt(w) { return /[\u064B-\u064D]\u06ED?[\u0627\u0649]$/.test(w) ? w + '\u06DC' : /[\u0621-\u064A]\u0652?$/.test(w) ? w.replace(/\u0652?$/, '\u0652\u06DC') : w + '\u06DC'; }
  function naqlIn(w) {                                                                                  // النقل داخل الكلمة
    if (/^(وَ)?ٱلْأ/.test(w)) return w.replace(/لْأ([\u064E\u064F\u0650])/, 'ل$1ا'); return w.replace(/\u0652\u0640?(?:\u0654|ء)\u064Eا/, 'َا').replace(/\u0652\u0640\u0654\u064E\u0640?\u0670/, '\u064E\u0640\u0670').replace(/\u0652\u0640?\u0654([\u064B-\u0650])/, '$1').replace(/\u0652([أإ])([\u064E\u064F\u0650])/, '$2ا')
      .replace(/\u0652ء\u064E?ا/, 'َا').replace(/\u0652[ءؤئ]([\u064B-\u0650])(\u06E2|\u06ED)?/, '$1$2');
  }
  var RULES = [
    [/^h1$/, /./, function (T, i, l) { T[i] = h1(T[i], l); }],
    [/^hm|^hma$|^hw$|^hmf$|^hwq$/, /^إبدال الهمزة( ألفًا| واوًا| ياءً)?( مع الإدغام)?$/, function (T, i, l, t) {
      if (LAI.test(T[i])) { T[i] = T[i].replace(LAI, '$1ىْ'); return; }
      if (/مع الإدغام/.test(l) && /ي\u0653\u0640\u0654\u064B/.test(T[i])) { T[i] = T[i].replace(/ي\u0653\u0640\u0654\u064B/, 'يًّ'); return; } if (/مع الإدغام/.test(l) && /ِّ?ىٓء[ًٌٍَُِ]/.test(T[i])) { T[i] = T[i].replace(/ىٓء([ًٌٍَُِ])/, 'ىّ$1'); return; } if (/^كَهَيْ/.test(T[i])) { T[i] = 'كَهَيَّةِ'; return; } if (/سِىٓءُ$/.test(T[i]) && /^ٱلن/.test(T[i])) { T[i] = 'ٱلنَّسِىُّ'; return; } if (/^فَٱد/.test(T[i])) { T[i] = 'فَٱدَّٰرَٰتُمْ'; return; }
      if (/مع الإدغام/.test(l) && /ر\u0651?\u064Fءْيَ/.test(T[i])) { T[i] = T[i].replace(/(ر\u0651?\u064F)ءْيَ/, '$1يَّ'); return; }
      var w = T[i], x = /^ٱ[ئؤء]/.test(w) ? w.replace(/^ٱ[ئؤء]\u0652?/, 'ٱ' + (/واوًا/.test(l) ? 'و' : /ياءً/.test(l) ? 'ي' : 'ا')) : sakinHamza(w); if (x !== w) { T[i] = x; return; }
      if (/واوًا/.test(l)) T[i] = w.replace(/^أ\u064E/, 'وَ').replace(/ؤ/, 'و').replace(/(\u064F)\u0640?\u0654/, '$1و');
      else if (/ياءً/.test(l)) T[i] = /[ئ]/.test(w) ? w.replace('ئ', 'ي') : /^[أإ]/.test(w) ? w.replace(/^[أإ]/, 'ي') : w.replace(/(\u0650)(?:\u0640?\u0654|[أإء])/, '$1ي').replace(/يٱ/, 'ي');
      else T[i] = /\u064Eأ\u064E/.test(w) ? w.replace(/\u064Eأ\u064E/, '\u064Eا') : w.replace(/أ[\u064B-\u0652]?$/, 'ا').replace(/ء[\u064B-\u0650]$/, '');
    }],
    // بند الوقف الذي يجمع أكثر من وجه: يُرسم أول ما سُمّي فيه
    [/^hwq$/, /^إبدال الهمزة ألفًا مع القصر والتوسط/, function (T, i) { T[i] = T[i].replace(/ء[\u064B-\u0650][\u06E2\u06ED]?$/, ''); }],
    [/^hwq$/, /^إبدال الهمزة ياءً مع الإظهار/, function (T, i) { T[i] = sakinHamza(T[i]); }],
    [/^hm$|^hma$|^hmf$|^hwq$/, /^(التحقيق، و)?تسهيل الهمزة( مع المد والقصر|، و.*)?$/, function (T, i, l, t) { if (/^التحقيق/.test(l)) return; if (/ء\u064B\u06ED?$/.test(T[i])) { T[i] = T[i].replace(/ء\u064B\u06ED?$/, 'ا' + DOT); return; } if (LAI.test(T[i])) { T[i] = T[i].replace(LAI, '$1ى' + DOT); return; } T[i] = t.k === 'hmf' ? T[i].replace(/^[أإء][\u064E\u064F\u0650]/, 'ا' + DOT) : /^(ل|ب|ك|و|ف)/.test(T[i]) || t.k !== 'hma' ? dotHamza(T[i]) : dotHamza(T[i]); }],
    [/^hm$/, /^حذف الهمزة$/, function (T, i) { if (/^مُت\u0651\u064Eكَ/.test(T[i])) { T[i] = 'مُتَّكًۭا'; return; } T[i] = T[i].replace(/[\u064E\u064F\u0650]\u0640?(?:\u0654|[ءئؤ])([\u064E\u064F\u0650])(و|ي|\u06E7)?/, function (m, v, c) { return c ? (c === 'و' ? '\u064Fو' : '\u0650ي') : v; }).replace(/[\u064E\u064F\u0650]([ءئؤ])\u0650\u0640?ي/, '\u0650ي'); }],
    [/^hm$/, /الزاي مع الهمز|الفاء مع الهمز/, function (T, i, l) { T[i] = T[i].replace(/([زف])\u064Fو/, /^ضم/.test(l) ? '$1\u064Fؤ' : '$1\u0652ء'); }],
    [/^hm$/, /ضم (الزاي|الفاء) وإبدال/, function () {}],
    [/^hm$/, /إسكان (الزاي|الفاء) وإبدال/, function (T, i) { T[i] = T[i].replace(/([زف])\u064F/, '$1\u0652'); }],
    [/^sakta$/, /^ترك/, function (T, i) { if (/^عِوَجَا$/.test(T[i])) T[i] = 'عِوَجًۭا'; else if (T[i + 1] && /^(مَنْ|بَلْ)$/.test(T[i])) { T[i] = T[i].slice(0, -1); T[i + 1] = shad(T[i + 1]); } }],
    [/^sakta$/, /^السكت/, function (T, i) { T[i] += '\u06DC'; }],
    [/^hm$/, /^همزة ساكنة$/, function (T, i) { T[i] = T[i].replace(/سَأَتَ/, 'سَأْتَ'); }],
    [/^hm$/, /^(غير ياء بعد الهمزة|ياء ساكنة بلا همزة|همزة مكسورة بلا ياء)$/, function (T, i, l) {
      if (/^لِإِ/.test(T[i])) T[i] = /^غير/.test(l) ? 'لِإِلَـٰفِ' : 'لِيلَـٰفِ'; else if (/لَـٰفِهِمْ$/.test(T[i])) T[i] = 'إِلَـٰفِهِمْ'; else T[i] = T[i].replace(LAI, '$1ءِ'); }],
    [/^yi$/, /^زيادة ياء/, function (T, i, l) { T[i] = T[i].replace(/ىٰ$/, /مفتوحة/.test(l) ? 'اىَ' : 'آىْ'); }],
    [/^hm$/, /^قصر الهمزة$/, function (T, i) { T[i] = T[i].replace(/رَءُو/, 'رَؤُ'); }],
    [/^hm$/, /بلا همز$/, function (T, i) { T[i] = T[i].replace(/سَأَلَ/, 'سَالَ'); }],
    [/^tt$/, /^تشديد/, function (T, i) { T[i] = T[i].replace(/^((?:[وفل][\u064E\u0650])?ت)(?!\u0651)/, '$1\u0651'); }],
    [/^hm$/, /ياءً? مفتوحة/, function (T, i) { T[i] = T[i].replace(/ئ/, 'ي'); }],
    [/^hm$/, /بلا ياء|بين بين/, function (T, i, l) { T[i] = T[i].replace(LAI, /بين بين/.test(l) ? '$1ى' + DOT : '$1ءِ'); }],
    [/^hm$/, /حركة الهمزة إلى/, function (T, i) { T[i] = T[i].replace(/([زف])\u064Fو\u064B?\u06ED?/, '$1\u064E').replace(/\u064E\u064Bۭ?ا/, '\u064Eا'); }],
    [/^nabi$|^hm$/, /^الهمز/, function (T, i, l) {
      if (/لإيلاف|إِيل/.test(T[i])) return;
      T[i] = T[i].replace(/نۢبِيَا/, 'نۢبِـَٔا').replace(/بِى\u0651/, 'بِىٓء').replace(/بِي[\u0651\u064F]{2}و/, 'بِيٓـُٔو').replace(/بِي[\u0651\u0650]{2}\u0640?\u06E7?ن/, 'بِيٓـِٔينَ'.slice(0, -1)).replace(/بِي[\u0651\u064F]{2}/, 'بِيٓـُٔ').replace(/بِي[\u0651\u064B]{2}(\u06ED?)ا/, 'بِيٓـًٔ$1ا').replace(/بِي[\u0651\u064E]{2}/, 'بِيٓـَٔ').replace(/بُو[\u0651\u064E]{2}ة/, 'بُوٓءَة').replace(/رِي[\u0651\u064E]{2}ة/, 'رِيٓـَٔة');
    }],
    [/^quran$|^sal$|^naql_alan$|^al$|^mil$|^rid$/, /النقل/, function (T, i, l) { T[i] = naqlIn(T[i]); if (/إبدال التنوين ألفًا/.test(l)) T[i] = T[i].replace(/\u064B\u06ED?ا$/, '\u064Eا'); }],
    [/^hwq$/, /^(النقل(، والإدغام)?|نقل حركة الهمزة إلى الساكن قبلها وحذفها)$/, function (T, i) { T[i] = naqlIn(T[i]); }],
    [/^al$|^huruf_sakt$/, /السكت/, function (T, i) { T[i] = T[i].replace(/\u0652(?=[أإء\u0640])/, '\u0652\u06DC'); }],
    [/^skm$/, /^السكت/, function (T, i) { T[i] = T[i].replace(/\u0652(?=[ءأإؤئ\u0640])/g, function (m, o, s) { return /^[وفبلك\u064B-\u0650]*ٱل$/.test(s.slice(0, o)) ? m : m + '\u06DC'; }); }],
    [/^sakt_shay$/, /./, function (T, i) { T[i] = T[i].replace(/\u0652(?=[ء\u0640])/, '\u0652\u06DC'); }],
    [/^maf$/, /النقل/, function (T, i, l) {
      if (T[i + 1] == null) return; var v = firstV(T[i + 1]); if (/[\u064B-\u064D]/.test(T[i].slice(-4))) { T[i + 1] = T[i + 1].replace(/^ءَا/, 'اَا').replace(/^[أإء]/, 'ا').replace(/^اَا/, 'اَ\u0670'); return; }
      T[i] = T[i].replace(/\u0652(?=(ا۟)?$)/, v).replace(/(ن)$/, '$1' + v); T[i + 1] = hamzaBare(T[i + 1]);
    }],
    [/^maf$/, /السكت/, function (T, i) { T[i] = sakt(T[i]); }],
    [/^munf$/, /^قصر/, function (T, i, l, t) { T[i] = t.e ? endMad(T[i]) : T[i].replace(/\u0653/, ''); }],
    [/^munf$|^mutt$|^hwq$/, /مع السكت/, function (T, i, l, t) { T[i] = t.k === 'munf' && !t.e ? T[i].replace(/\u0653/, '\u0653\u06DC') : t.k === 'mutt' ? T[i].replace(/^(.*\u0653)(?=\u0640?[ءأإؤئ\u0654])/, '$1\u06DC') : T[i].replace(/\u0653(?!.*\u0653)/, '\u0653\u06DC'); }],
    [/^ha_damm$/, /^ضم الهاء$/, function (T, i) { T[i] = T[i].replace(/ه\u0650(?!.*ه\u0650)/, 'ه\u064F'); }],
    [/^mim_sak$/, /^ضم/, function (T, i) { T[i] = T[i].replace(/ه\u0650(م)(?!.*ه)/, 'ه\u064F$1'); }],
    [/^mim_sak$/, /^كسر/, function (T, i) { T[i] = T[i].replace(/م\u064F$/, 'م\u0650'); }],
    [/^huwa$/, /./, function (T, i) { T[i] = T[i].replace(/ه[\u064F\u0650]/, 'ه\u0652'); }],
    [/^mim$/, /^صلة/, function (T, i, l) { sila(T, i, l); }],
    [/^mim$/, /^السكت/, function (T, i) { T[i] = sakt(T[i]); }],
    [/^kinaya$/, /^ترك/, function (T, i) { T[i] = T[i].replace(/[\u06E5\u06E6]\u0653?$/, ''); }],
    [/^kinaya$/, /^صلة/, function (T, i) { T[i] = T[i].replace(/ه\u0650$/, 'ه\u0650\u06E6').replace(/(ه\u0651?\u064F\u0651?)$/, '$1\u06E5'); }],
    [/^kin$/, /./, function (T, i, l) {
      var w = T[i].replace(/[\u06E5\u06E6]\u0653?$/, '').replace(/[\u064F\u0650\u0652]$/, '');
      if (/إسكان/.test(l)) T[i] = w + '\u0652'; else if (/^كسر.*بلا|^كسر الهاء$/.test(l)) T[i] = w + '\u0650'; else if (/^صلة/.test(l) && /أَنسَىٰنِيهُ/.test(T[i])) T[i] = w + '\u0650\u06E6'; else if (/^ضم.*(مع الصلة)/.test(l)) T[i] = w + '\u064F\u06E5'; else if (/^ضم/.test(l)) T[i] = w + '\u064F';
      else { var d = !/كسر/.test(l) && /\u064F[^\u0650]*$/.test(T[i]) && !/\u0650\u06E6/.test(T[i]) && !/\u0652$/.test(T[i]); T[i] = w + (d ? '\u064F\u06E5' : '\u0650\u06E6') + (/التوسط|الطول/.test(l) ? '\u0653' : '') + (/السكت/.test(l) ? '\u06DC' : ''); }
    }],
    [/^(is|is2|ik)$/, /إدغام|إخفاء/, function (T, i, l, t) { idgham(T, i, t.e || 0, l); }],
    [/^(is2|f)$/, /^إظهار$/, function (T, i, l, t) {                                                         // «اركب معنا» و«يلهث ذلك»: الأول ساكن مظهر، والثاني بلا تشديد
      if (t.e && T[i + 1] && /[\u0621-\u064A]$/.test(T[i]) && /^[\u0621-\u064A][\u064B-\u0650]?\u0651/.test(T[i + 1])) { T[i] += '\u0652'; T[i + 1] = T[i + 1].replace(/\u0651/, ''); return; }
      T[i] = T[i].replace(/([ذثد])ت\u0651/, '$1\u0652ت').replace(/([ذثد])\u0652\u0651/, '$1\u0652'); }],
    [/^ikhfa$/, /./, function (T, i) { T[i] = T[i].replace(/ن\u0652/, 'ن').replace(/\u064B(?=[اى]?$)/, 'ًۭ').replace(/\u064C$/, 'ٌۭ').replace(/\u064D$/, 'ٍۢ'); }],
    [/^sirat$/, /السين/, function (T, i) { T[i] = T[i].replace(/ص/, 'س'); }],
    // ما يُعرف بالعلامة لا بالحرف: نقطة فوق الصاد المشمّة زايًا وفوق الحرف المشمّ كسرته ضمًّا، ونقطة في موضع الحركة المختلسة: تحت المكسور وفوق غيره
    [/^(f|sirat)$/, /إشمام الصاد/, function (T, i) { T[i] = T[i].replace(/(ص\u0651?[\u064E\u0650\u0652]?\u0651?)\u06E3?/, '$1' + DOT); }],
    [/^(f|qila)$/, /^الإشمام$|^إشمام كسرة/, function (T, i) { T[i] = T[i].replace(/\u0650(?=ي|ا\u06DFى|ى)|(ة)\u0650$/, function (m, c) { return (c || '') + DOT; }); }],
    [/^f$/, /^إسكان الدال مع إشمامها/, function (T, i) { T[i] = T[i].replace(/دْ/, 'دْ' + DOT); }],
    [/^f$/, /اختلاس/, function (T, i, l) { T[i] = /كسرة الهمزة/.test(l) ? T[i].replace(/ئ\u0650/, 'ئ' + IM) : /كسرة العين/.test(l) ? T[i].replace(/ع\u0650/, 'ع' + IM) : /فتحة العين/.test(l) ? T[i].replace(/ع\u064E/, 'ع' + DOT) : /ضمة الدال/.test(l) ? T[i].replace(/د\u064F/, 'د' + DOT) : T[i].replace(/ر[\u064E\u064F](?=[كه])/, 'ر' + DOT); }],
    [/^f$/, /^الصاد$/, function (T, i) { T[i] = T[i].replace(/س(?=\u0652?ط)/, 'ص'); }],
    [/^f$/, /^حذف الهاء/, function (T, i) { T[i] = T[i].replace(/هْ$/, ''); }],
    [/^f$/, /^إثبات الألف/, function (T, i) { T[i] = T[i].replace(/\u06E0$/, ''); }],
    [/^f$/, /^الإدغام المحض$/, function (T, i) { T[i] = T[i].replace(/\u06EB/, ''); }],
    [/^f$/, /^إدغام$/, function (T, i, l, t) { if (t.e && T[i + 1]) T[i + 1] = shad(T[i + 1]); }],
    [/^f$/, /^النقل$/, function (T, i) { T[i] = naqlIn(T[i]); }],
    [/^f$/, /^حركة الهمزة على الزاي/, function (T, i) { T[i] = T[i].replace(/زْء\u064B/, 'ز\u064E'); }],
    [/^f$/, /^التسهيل$/, function (T, i) { T[i] = dotHamza(T[i]); }],
    [/^wr$/, /^إثبات الياء وقفًا/, function (T, i) { T[i] = T[i].replace(/\u064D[\u06E2\u06ED]?$/, '\u0650ى'); }],
    [/^wr$/, /^حذف الألف وقفًا/, function (T, i) { T[i] = T[i].replace(/\u064Eا\u06E0?$/, '\u0652'); }],
    [/^yi$/, /فتح/, function (T, i) { T[i] = T[i].replace(/ى\u0653?$/, 'ىَ'); }],
    [/^yi$/, /إسكان/, function (T, i, l) { T[i] = T[i].replace(/ى[\u064E]$/, 'ى').replace(/ى$/, /التوسط|الطول/.test(l) ? 'ىٓ' : 'ى'); if (/القصر/.test(l)) T[i] = endMad(T[i]); if (/السكت/.test(l)) T[i] += '\u06DC'; }],
    [/^yz$/, /^إدغام النون/, function (T, i) { T[i] = T[i].replace(/ونَنِ$/, 'و\u0653نِّ\u06E6'); }],
    [/^yz$/, /إثبات/, function (T, i, l) { if (/\u06E6\u064E$/.test(T[i])) { if (!/مفتوحة/.test(l)) T[i] = T[i].slice(0, -1); return; } T[i] = T[i].replace(/[\u06E2\u06ED]*$/, '').replace(/[\u064D\u0650]$/, '\u0650'); if (!/\u0650$/.test(T[i])) T[i] = T[i].replace(/[\u0652]?$/, '\u0650'); T[i] += /مفتوحة/.test(l) ? '\u06E6\u064E' : '\u06E6'; if (/التوسط|الطول/.test(l)) T[i] += '\u0653'; }],
    [/^(yz)$/, /^حذف الياء/, function (T, i) { T[i] = T[i].replace(/[ىي\u06E6][\u064E\u0653]*$/, ''); }],
    [/^haantum$/, /./, function (T, i, l) {
      var b = T[i].replace(/^هَـٰٓ?أَ/, ''), h = /^حذف الألف/.test(l) ? 'هَ' : 'هَـٰ' + (/التوسط|الطول/.test(l) ? '\u0653' : '') + (/السكت/.test(l) ? '\u06DC' : '');
      T[i] = /إبدال/.test(l) ? 'هَآ' + b : h + (/تسهيل/.test(l) ? 'ا' + DOT : 'أَ') + b;
    }],
    [/^raayt$/, /./, function (T, i, l) { T[i] = /تسهيل/.test(l) ? T[i].replace(/رَءَ/, 'رَ\u0670' + DOT) : /إبدال/.test(l) ? T[i].replace(/رَءَ/, 'رَ\u0670\u0653') : /حذف/.test(l) ? T[i].replace(/رَءَ/, 'رَ') : T[i]; }],
    [/^alan$/, /همزة الوصل/, function (T, i, l) { T[i] = naqlIn(h1(T[i], /تسهيل/.test(l) ? 'تسهيل همزة الوصل' : /ألفًا مع القصر/.test(l) ? 'همزة الوصل مع القصر' : 'همزة الوصل')); }],
    [/^ham2d?$/, /./, function (T, i, l) { ham2(T, i, l); }],
    [/^im$/, /./, function (T, i, l) { T[i] = imala(T[i], l); }],
    [/^im_ta$/, /./, function (T, i) { T[i] = T[i].replace(/\u064E(\u0651?)ة.*$/, '$1' + IM + 'ة').replace(/\u0651\u064E(?=ة)/, '\u0651' + IM).replace(/ة[\u064B-\u0650\u06E2\u06ED]+$/, 'ة'); }],
    [/^tt$/, /بالهاء/, function (T, i, l) { T[i] = T[i].replace(/ت[\u064B-\u0650\u06ED\u06E2]*$/, 'هْ'); }],
    [/^ha_sakt$/, /./, function (T, i) { T[i] = T[i].replace(/[\u06E2\u06ED]$/, '') + 'هْ'; }]
  ];
  var ORD = ['f', 'h1', 'nabi', 'hm', 'quran', 'sal', 'rid', 'mil', 'raayt', 'haantum', 'hma', 'qila', 'im', 'munf', 'mutt', 'yi', 'yz', 'kin', 'kinaya', 'huwa', 'sirat', 'ha_damm', 'mim_sak', 'ham2', 'ham2d', 'alan', 'al', 'skm', 'is2', 'is', 'ik', 'ikhfa', 'mim', 'maf', 'hw', 'hwq', 'hmf', 'naql_alan', 'tt', 'im_ta', 'ha_sakt'];
  /* words: نصوص الكلمات؛ L: المواضع [{i,t}]؛ p: رقم الخيار في كل موضع (0 على الأصل) */
  function render(words, L, p) {
    var T = words.slice(), O = [], f = {};
    L.forEach(function (l, z) { if (p[z] || l.t.z) O.push({ i: l.i, t: l.t, o: p[z] ? l.t.o[p[z] - 1] : [l.t.d, 0, l.t.D, l.t.N], r: ORD.indexOf(l.t.k) }); });
    O.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    O.forEach(function (x) {
      if (x.t.k === 'f') { if (x.o[3] && T[x.i + 1] != null) T[x.i + 1] = x.o[3] === '∅' ? '' : x.o[3]; var g = x.o[2]; if (g != null) { if (f[x.i] == null) { f[x.i] = 1; T[x.i] = g; } else T[x.i] = merge(words[x.i], T[x.i], g); } if (g != null && !/اختلاس|إشمام/.test(x.o[0])) return; }
      if (T[x.i] == null || T[x.i] === '') return;
      if (/^ترك (النقل|السكت)/.test(x.o[0]) && x.t.k !== 'sakta') return;                                    // الأصل بلا نقل ولا سكت: اللفظ على حاله
      for (var q = 0; q < RULES.length; q++) if (RULES[q][0].test(x.t.k) && RULES[q][1].test(x.o[0])) { RULES[q][2](T, x.i, x.o[0], x.t); break; }
    });
    return T;
  }
  // صورتان لكلمة واحدة: يؤخذ من كل منهما ما خالف الأصل
  function un(w) { return w.match(/[\u0621-\u064A\u0670\u0671\u06E5\u06E6](?:[^\u0621-\u064A\u0670\u0671\u06E5\u06E6])*/g) || []; }
  function merge(h, a, b) {
    var H1 = un(h), A = un(a), B = un(b), i = 0, o = [];
    if (A.length !== B.length || H1.length !== A.length) return a.length >= b.length && a !== h ? a : b;
    for (; i < A.length; i++) o.push(A[i] !== H1[i] ? A[i] : B[i]); return o.join('');
  }
  G.JamRender = render; if (typeof module !== 'undefined') module.exports = render;
})(typeof window !== 'undefined' ? window : globalThis);
/* جمع القراءات بالعشر الصغرى: المحرّك
   كل موضع خلاف له خيارات، ولكل راوٍ أوجهه المأذون بها؛ تُضمّ المسارات في شجرة، ثم يُبدأ بقالون إلى آخر المقطع
   ويُرجع في كل مرة إلى أقرب خلاف من الآخر، ومن وافق مسارُه مسارَ غيره اندرج معه. */
(function (G) {
  var RN = ['قالون', 'ورش', 'البزي', 'قنبل', 'الدوري عن أبي عمرو', 'السوسي', 'هشام', 'ابن ذكوان', 'شعبة', 'حفص', 'خلف عن حمزة', 'خلاد', 'أبو الحارث', 'الدوري عن الكسائي', 'ابن وردان', 'ابن جماز', 'رويس', 'روح', 'إسحاق', 'إدريس'];
  var IM = ['نافع', 'ابن كثير', 'أبو عمرو', 'ابن عامر', 'عاصم', 'حمزة', 'الكسائي', 'أبو جعفر', 'يعقوب', 'خلف العاشر'];
  var DOM = { sil: [0, 1], munf: [2, 4], bad: [2, 4, 6], yaa: [0, 1], leen: [4, 6], saw: [0, 1], maf: [0, 1], al: [0, 1], h2d: [0, 1], x: [0, 1] };
  var VO = ['ik', 'ibd', 'sil', 'munf', 'tz', 'gh', 'bad', 'isr', 'yaa', 'leen', 'saw', 'raa', 'rnt', 'lz', 'lt', 'maf', 'al', 'sk', 'shy', 'la', 'hta', 'sir', 'hs', 'fu', 'ray', 'dun', 'nas', 'raj', 'ann', 'asa', 'k', 'h2d', 'x'];
  var VN = {
    sil: { 0: 'إسكان ميم الجمع', 1: 'صلة ميم الجمع' }, munf: { 2: 'قصر المنفصل', 4: 'توسط المنفصل', 6: 'إشباع المدين' },
    bad: { 2: 'قصر البدل', 4: 'توسط البدل', 6: 'إشباع البدل' }, yaa: { 0: 'فتح ذات الياء', 1: 'تقليل ذات الياء' },
    leen: { 4: 'توسط اللين', 6: 'إشباع اللين' }, saw: { 0: 'قصر الواو', 1: 'توسط الواو' },
    maf: { 0: 'ترك السكت', 1: 'السكت' }, al: { 0: 'ترك السكت', 1: 'السكت' }, h2d: { 0: 'تسهيل الثانية', 1: 'إبدال الثانية واوًا' }
  };
  var VK = {
    ik: { 0: 'الإظهار', 1: 'الإدغام الكبير' }, ibd: { 0: 'تحقيق الهمز الساكن', 1: 'إبدال الهمز الساكن' }, tz: { 0: 'بلا مد التعظيم', 1: 'مد التعظيم' },
    gh: { 0: 'بلا غنة في اللام والراء', 1: 'الغنة في اللام والراء' }, isr: { 2: 'قصر بدل «إسرائيل»', 4: 'توسط بدل «إسرائيل»', 6: 'إشباع بدل «إسرائيل»' },
    raa: { 0: 'تفخيم الراء المضمومة', 1: 'ترقيق الراء المضمومة' }, rnt: { 0: 'تفخيم الراء المنونة المنصوبة وصلًا', 1: 'ترقيق الراء المنونة المنصوبة', 2: 'تفخيم الراء المنونة المنصوبة في الحالين' },
    lz: { 0: 'ترقيق اللام بعد الظاء', 1: 'تغليظ اللام بعد الظاء' }, lt: { 0: 'ترقيق اللام بعد الطاء', 1: 'تغليظ اللام بعد الطاء' },
    sk: { 0: 'بلا سكت', 1: 'السكت على «أل»', 2: 'السكت على «أل» و«شيء» والمفصول', 3: 'السكت على المفصول والموصول', 4: 'السكت على المد المنفصل', 5: 'السكت على المدين' },
    shy: { 0: 'بلا سكت على «شيء»', 1: 'السكت على «شيء»', 2: 'توسط «شيء»' }, la: { 2: 'قصر «لا» النافية للجنس', 4: 'توسط «لا» النافية للجنس' },
    hta: { 0: 'فتح هاء التأنيث', 1: 'إمالة هاء التأنيث' }, hs: { 0: 'بلا هاء السكت', 1: 'هاء السكت' },
    fu: { 0: 'فتح «فعلى»', 1: 'تقليل «فعلى»' }, ray: { 0: 'فتح رؤوس الآي', 1: 'تقليل رؤوس الآي' }, dun: { 2: 'إمالة «الدنيا»' }, nas: { 0: 'فتح «الناس»', 1: 'إمالة «الناس»' },
    raj: { 0: 'إظهار الراء عند اللام', 1: 'إدغام الراء في اللام' }, ann: { 0: 'فتح «أنى»', 1: 'تقليل «أنى»' }, asa: { 0: 'فتح «عسى»', 1: 'تقليل «عسى»' },
    k: { 1: 'فتح «الكافرين» مع إمالة ذات الراء', 2: 'إمالة «الكافرين» وذات الراء', 3: 'فتحهما' }
  };
  function okWarsh(v) {
    if (v.bad != null && v.yaa != null && ((v.bad === 2 && v.yaa !== 0) || (v.bad === 4 && v.yaa !== 1))) return false;
    if (v.bad != null && v.leen === 6 && v.bad !== 6) return false;
    if (v.saw === 1 && v.bad != null && v.bad !== 4) return false;
    return true;
  }
  function cross(V, dom, base) {
    var as = base || [{}];
    V.forEach(function (q) { var n = []; as.forEach(function (v) { (dom[q] || DOM[q]).forEach(function (d) { var c = {}; for (var y in v) c[y] = v[y]; c[q] = d; n.push(c); }); }); as = n; });
    return as;
  }
  // العشر الصغرى
  var SG = {
    N: 20, HF: 9, RN: RN, ALL: 1048575, VN: VN,
    nodes: IM.map(function (n, i) { return { n: n, m: 3 << (2 * i) }; }).concat(RN.map(function (n, i) { return { n: n, m: 1 << i }; })),
    assign: function (r, V) { var as = cross(V, DOM); return r === 1 ? as.filter(okWarsh) : as; }
  };
  /* العشر الكبرى: لكل طريق أوجهه المركّبة الجائزة، على «مختصر قواعد التحرير» لجابر المصري و«فريدة الدهر»؛
     و_t: 2 وجهٌ اختلف فيه المحررون. */
  var KN = ['قالون', 'الأزرق عن ورش', 'الأصبهاني عن ورش', 'البزي', 'قنبل', 'الدوري عن أبي عمرو', 'السوسي', 'الحلواني عن هشام', 'الداجوني عن هشام', 'النقاش عن ابن ذكوان', 'ابن الأخرم عن ابن ذكوان', 'الصوري عن ابن ذكوان', 'شعبة', 'حفص', 'خلف عن حمزة', 'خلاد', 'أبو الحارث', 'جعفر عن دوري الكسائي', 'الضرير عن دوري الكسائي', 'ابن وردان', 'ابن جماز', 'رويس', 'روح', 'إسحاق', 'إدريس'];
  var bt = function (a, b) { var m = 0; for (; a <= b; a++) m |= 1 << a; return m; };
  var KD = [
    { munf: [2, 4], sil: [0, 1], gh: [0, 1] },
    { bad: [2, 4, 6], yaa: [0, 1], raa: [1, 0], leen: [4, 6], rnt: [1, 0, 2], lz: [0, 1], lt: [0, 1], saw: [0, 1], isr: [2, 4, 6] },
    { munf: [2, 4], gh: [0, 1] }, { gh: [0, 1], tz: [0, 1] }, { gh: [0, 1], tz: [0, 1] },
    { munf: [2, 4], ik: [0, 1], ibd: [0, 1], gh: [0, 1], fu: [0, 1], ray: [0, 1], dun: [0, 2], nas: [0, 1], raj: [0, 1], ann: [0, 1], asa: [0, 1], tz: [0, 1] },
    { munf: [2, 4], ik: [0, 1], ibd: [0, 1], gh: [0, 1], fu: [0, 1], ray: [0, 1], tz: [0, 1] },
    { munf: [2, 4], gh: [0, 1] }, { gh: [0, 1] }, { munf: [4, 6], gh: [0, 1], sk: [0, 2, 3] }, { gh: [0, 1], sk: [0, 2, 3] }, { gh: [0, 1], sk: [0, 3], k: [1, 2, 3] },
    {}, { munf: [2, 4], gh: [0, 1], sk: [0, 2, 3], tz: [0, 1] },
    { sk: [0, 1, 2, 3, 4, 5], shy: [0, 1, 2], la: [2, 4], hta: [0, 1] }, { sk: [0, 1, 2, 3, 4, 5], shy: [0, 1, 2], la: [2, 4], hta: [0, 1], sir: [0, 1, 2, 3] },
    {}, {}, {}, { gh: [0, 1], tz: [0, 1] }, { gh: [0, 1], tz: [0, 1] },
    { munf: [2, 4], ik: [0, 1], gh: [0, 1], hs: [0, 1], tz: [0, 1] }, { munf: [2, 4], ik: [0, 1], gh: [0, 1], hs: [0, 1], tz: [0, 1] }, {}, { sk: [0, 2, 3] }];
  function okK(r, v) {               // 0 ممتنع، 1 جائز، 2 مختلف فيه
    var t = 1;
    if (v.tz === 1 && v.munf != null && v.munf !== 2) return 0;
    if (r === 1) {
      var q = [v.bad, v.yaa, v.raa, v.leen].join('');
      if (['2014', '2004', '2114', '4014', '4114', '6014', '6016', '6114', '6116', '6104', '6106'].indexOf(q) < 0) return 0;
      if (v.rnt !== 1 && !v.raa) return 0;
      if (!v.lz && !(v.bad === 6 && !v.yaa && v.raa)) return 0;
      if (!v.lt && !(v.bad === 2 && v.leen === 4 || v.bad === 6)) return 0;
      if (v.saw && v.bad !== 4) return 0;
      if (v.isr !== 2 && v.isr !== v.bad) return 0;
    }
    if (r === 5 || r === 6) {
      if (v.ik && !(v.munf === 2 && v.ibd)) return 0;
      if (v.fu && !v.ray) return 0;
    }
    if (r === 5) {
      if (v.dun === 2 && (v.fu || v.munf === 4 && v.ibd)) return 0;
      if (v.ik && !v.raj) return 0;
      if (!v.raj && v.gh) return 0;
      if (v.ann && (!v.fu || v.gh || v.munf === 2 && v.ibd && !v.ik)) return 0;
      if (v.asa && !(v.munf === 4 && !v.gh && v.fu && v.raj)) return 0;
      if (v.nas && v.munf === 2 && !v.ik && !v.fu) return 0;
      if (v.gh && v.fu && v.munf === 4) t = 2;
    }
    if (r === 6 && v.fu && v.munf === 4 && !v.gh) return 0;
    if (r === 7 && v.munf === 4 && v.gh) return 0;
    if (r === 9 && (v.sk === 2 && v.munf !== 4 || v.sk === 3 && v.munf !== 6)) return 0;
    if (r === 9 && v.sk && v.gh) return 0;
    if (r === 10 && v.sk === 3 && v.gh) return 0;
    if (r === 11 && v.sk === 3 && (v.gh || v.k === 2)) return 0;
    if (r === 13 && v.sk && (v.munf !== 4 || v.gh)) return 0;
    if (r === 14 || r === 15) {
      if (v.sk === 0 ? v.shy !== 0 : v.sk >= 3 ? v.shy !== 1 : v.shy === 0) return 0;
      if (v.la === 4 && !(r === 14 ? v.sk === 2 || v.sk === 3 : v.sk === 3)) return 0;
      if (r === 14 && (v.sk === 0 && v.hta || v.sk === 5 && !v.hta)) return 0;
      if (v.sk === 4) t = 2;
    }
    if (r === 21 && v.ik && (v.munf !== 2 || v.hs || !v.gh)) return 0;
    if (r === 22 && v.ik && !v.gh) return 0;
    if ((r === 21 || r === 22) && v.hs && (v.munf !== 2 || v.ik)) return 0;
    return t;
  }
  var KV = [];
  function validK(r) {
    if (KV[r]) return KV[r];
    var o = []; cross(Object.keys(KD[r]), KD[r]).forEach(function (v) { var t = okK(r, v); if (t) { v._t = t; o.push(v); } });
    return KV[r] = o;
  }
  var VNK = {}; [VN, VK].forEach(function (o) { for (var q in o) VNK[q] = o[q]; });
  var KB = {
    N: 25, HF: 13, RN: KN, ALL: 33554431, VN: VNK,
    nodes: [['نافع', 0, 2], ['ابن كثير', 3, 4], ['أبو عمرو', 5, 6], ['ابن عامر', 7, 11], ['عاصم', 12, 13], ['حمزة', 14, 15], ['الكسائي', 16, 18], ['أبو جعفر', 19, 20], ['يعقوب', 21, 22], ['خلف العاشر', 23, 24],
      ['ورش', 1, 2], ['هشام', 7, 8], ['ابن ذكوان', 9, 11], ['الأخفش عن ابن ذكوان', 9, 10], ['الدوري عن الكسائي', 17, 18]].map(function (x) { return { n: x[0], m: bt(x[1], x[2]) }; }).concat(KN.map(function (n, i) { return { n: n, m: 1 << i }; })),
    assign: function (r, V) {
      var own = V.filter(function (q) { return KD[r][q]; }), fr = V.filter(function (q) { return !KD[r][q]; }), sn = {}, o = [];
      validK(r).forEach(function (v) { var s = own.map(function (q) { return v[q]; }).join(); if (sn[s]) { sn[s]._t = Math.min(sn[s]._t, v._t); return; } var c = { _t: v._t }; own.forEach(function (q) { c[q] = v[q]; }); sn[s] = c; o.push(c); });
      return fr.length ? cross(fr, DOM, o) : o;
    }
  };
  function sat(c, v) {
    if (!c) return true;
    for (var x in c) { if (v[x] == null) continue; if (Array.isArray(c[x]) ? c[x].indexOf(v[x]) < 0 : c[x] !== v[x]) return false; }
    return true;
  }
  /* words: قائمة الكلمات [{s,a,w,t}] متتابعة */
  function loci(D, words) {
    var out = [], n = words.length;
    words.forEach(function (x, i) {
      var row = D.A[x.s + ':' + x.a] || [], last = i === n - 1;
      for (var z = 0; z < row.length; z += 2) {
        if (row[z] !== x.w) continue;
        var t = D.T[row[z + 1]];
        if (t.e && i + t.e >= n) continue;
        if (t.k === 'maf') last = i + (t.e || 0) === n - 1;      // الهمزة في الكلمة التالية: العبرة بالوقف عليها
        else last = i === n - 1;
        if (t.m === 1 && last) continue;
        if (t.m === 2 && !last) continue;
        if ((t.j === 1 || t.k === 'hmf') && i === 0) continue;      // تسهيل الهمزة المبتدأة لا يكون إلا مع وصلها بما قبلها
        if (t.j === 2 && i > 0) continue;
        out.push({ i: i, t: t, id: row[z + 1] });
      }
    });
    /* السكت على الساكن الموصول في كلمة واحدة لفظ واحد، وإن فُرّق في البيانات بين أصحابه */
    out = out.filter(function (l, z) {
      if (l.t.k !== 'skm') return true;
      for (var j = 0; j < z; j++) {
        var h = out[j]; if (!h || h.i !== l.i || h.t.k !== 'skm' || h.t.o[0][0] !== l.t.o[0][0]) continue;
        var t = {}, y; for (y in h.t) t[y] = h.t[y];
        t.o = [[h.t.o[0][0], h.t.o[0][1].concat(l.t.o[0][1])].concat(h.t.o[0].slice(2))]; if (h.t.c || l.t.c) t.c = (h.t.c || []).concat(l.t.c || []);
        h.t = t; return false;
      }
      return true;
    });
    /* إبدال حمزة الهمزة الساكنة وقفًا كإبدال غيره لفظًا، فيندرج معه ولا يُفرد بوجه */
    var mk = function (t) { var m = 0; (t.c || []).forEach(function (g) { m |= g[0]; }); t.o.forEach(function (o) { o[1].forEach(function (g) { m |= g[0]; }); }); return m; }, fam = function (k) { return /^(hm|hw|hwq|hma)$/.test(k) ? 'ء' : k === 'im' ? k : ''; };
    return out.filter(function (l) {
      var f = fam(l.t.k); if (!f || l.t.k === 'hm' || l.t.m !== 2) return true;
      for (var j = 0; j < out.length; j++) {
        var h = out[j]; if (h === l || h.gone || h.i !== l.i || fam(h.t.k) !== f || mk(h.t) & mk(l.t)) continue;
        var nm = h.t.o.map(function (o) { return o[0]; }); if (!l.t.o.some(function (o) { return nm.indexOf(o[0]) >= 0; })) continue;
        var t = {}, y; for (y in h.t) t[y] = h.t[y]; t.o = h.t.o.slice(); t.wq = (h.t.wq || 0) | mk(l.t);
        l.t.o.forEach(function (o) { var k = nm.indexOf(o[0]); if (k < 0) t.o.push(o); else t.o[k] = [o[0], t.o[k][1].concat(o[1])].concat(t.o[k].slice(2)); });
        if (l.t.c) t.c = (h.t.c || []).concat(l.t.c); if (l.t.r) t.r = 1; t.b = (h.t.b || []).concat((l.t.b || []).filter(function (b) { return (h.t.b || []).indexOf(b) < 0; }));
        out[j] = { i: h.i, t: t, id: h.id, w: 1 }; h.t = t; l.gone = 1; return false;
      }
      return true;
    });
  }
  // ما يصل إليه الراوي فعلًا من خيارات الموضع (صفر: الباقون)، ومنه من له شرط لم يتحقق
  function reach(t, r, Y) { var E = entries(t, r), V = {}, o = {}; E.forEach(function (x) { if (x[1]) for (var q in x[1]) V[q] = 1; }); V = Object.keys(V); (V.length ? Y.assign(r, V) : [{}]).forEach(function (v) { var n = 0; E.forEach(function (x) { if (sat(x[1], v)) { o[x[0]] = 1; n++; } }); if (!n) o[0] = 1; }); return o; }
  function entries(t, r) {            // خيارات الراوي في الموضع: [رقم الخيار، الشرط]
    var b = 1 << r, e = [], listed = false;
    (t.c || []).forEach(function (g) { if (g[0] & b) { e.push([0, g[1] || null]); listed = true; } });
    t.o.forEach(function (o, k) { o[1].forEach(function (g) { if (g[0] & b) { e.push([k + 1, g[1] || null]); listed = true; } }); });
    return listed ? e : [[0, null]];
  }
  function paths(L, r, Y) {
    var E = L.map(function (l) { return entries(l.t, r); }), vars = {}, out = [], seen = {};
    E.forEach(function (e) { e.forEach(function (x) { if (x[1]) for (var q in x[1]) vars[q] = 1; }); });
    var V = VO.filter(function (q) { return vars[q]; }), as = Y.assign(r, V);
    as.forEach(function (v) {
      var P = [{ p: [], c: {} }];
      E.forEach(function (e, i) {
        var o = [], l = L[i];
        e.forEach(function (x) { if (sat(x[1], v) && o.indexOf(x[0]) < 0) o.push(x[0]); });
        if (!o.length) o = [0];
        if (o.length === 1) { P.forEach(function (q) { q.p.push(o[0]); }); return; }
        var key = l.t.k + '|' + l.t.o.map(function (z) { return z[0]; }).join('|') + (l.t.k === 'f' ? '|' + l.id : ''), n = [];
        P.forEach(function (q) {
          if (q.c[key] != null && o.indexOf(q.c[key]) >= 0) { q.p.push(q.c[key]); n.push(q); return; }
          o.forEach(function (k) { var c = {}; for (var y in q.c) c[y] = q.c[y]; c[key] = k; n.push({ p: q.p.concat([k]), c: c, ch: 1 }); });
        });
        P = n;
      });
      P.forEach(function (q) {
        var s = q.p.join(','), cl = {};
        for (var y in q.c) cl[y] = q.c[y];
        if (!seen[s]) { seen[s] = { s: s, p: q.p, v: [], c: cl }; out.push(seen[s]); }
        seen[s].v.push(v);
      });
    });
    return out;
  }
  var HFV = { munf: 4, gh: 0, sk: 0, tz: 0, maf: 0, al: 0 };
  function fst(w) { var c = (w || '').replace(/^[^\u0621-\u064A\u0671]+/, '')[0] || ''; return /[أإؤئآ]/.test(c) ? 'ء' : c; }
  function compute(D, words, mask, Y) {
    Y = Y || SG;
    var L0 = loci(D, words), all = [], r, L, keep;
    for (r = 0; r < Y.N; r++) all.push(mask && !(mask >> r & 1) ? [] : paths(L0, r, Y));
    var base = L0.map(function (l) { var e = entries(l.t, Y.HF), k = e.filter(function (x) { return sat(x[1], HFV); }); return k[0] ? k[0][0] : 0; });   // وجه حفص المشهور: توسط المنفصل بلا سكت ولا غنة، فإن لم يكن له في الموضع إلا وجه بشرط لم يتحقق فأصله هو المشهور
    keep = L0.map(function (l, i) { var f = null, d = false; all.forEach(function (ps) { ps.forEach(function (p) { if (f === null) f = p.p[i]; else if (p.p[i] !== f) d = true; }); }); return d || mask && !(mask >> Y.HF & 1) && f !== null && f !== base[i]; });
    L = L0.filter(function (l, i) { return keep[i]; });
    var leaf = {}, order = [], pairs = 0;
    all.forEach(function (ps, r) {
      var sn = {}, k = 0;
      ps.forEach(function (p) {
        var q = p.p.filter(function (x, i) { return keep[i]; }), s = q.join(',');
        if (!sn[s]) { sn[s] = { r: r, k: k++, v: [], c: [] }; pairs++; if (!leaf[s]) { leaf[s] = { s: s, p: q, m: [], rank: r * 1000 + sn[s].k }; order.push(leaf[s]); } leaf[s].m.push(sn[s]); }
        sn[s].v = sn[s].v.concat(p.v); sn[s].c.push(p.c);
      });
    });
    // ترتيب الأداء
    var rest = order.slice(), items = [], cur = null, lcp = function (a, b) {       // الكلمة وحدة واحدة: تُستوفى أوجه القارئ فيها قبل الانتقال إلى غيره
      var i = 0; while (i < a.length && a[i] === b[i]) i++;
      if (i < a.length) while (i > 0 && L[i - 1].i === L[i].i) i--;
      return i;
    };
    while (rest.length) {
      var best = null, bd = -1;
      rest.forEach(function (f) { var d = cur ? lcp(cur.p, f.p) : 0; if (d > bd || (d === bd && f.rank < best.rank)) { best = f; bd = d; } });
      rest.splice(rest.indexOf(best), 1);
      best.m.sort(function (a, b) { return a.r - b.r || a.k - b.k; });
      items.push({ n: items.length + 1, p: best.p, m: best.m, at: cur ? bd : 0, from: cur ? L[bd].i : 0, i0: cur ? L[bd].i : 0, pv: cur && cur.p });
      cur = best;
    }
    // وصف وجه كل راوٍ له أكثر من مسار
    var cnt = {};
    items.forEach(function (it) { it.m.forEach(function (m) { cnt[m.r] = (cnt[m.r] || 0) + 1; }); });
    var vary = {};
    items.forEach(function (it) { it.m.forEach(function (m) { var w = vary[m.r] = vary[m.r] || {}; m.v.forEach(function (v) { for (var q in v) if (q !== '_t') (w[q] = w[q] || {})[v[q]] = 1; }); }); });
    items.forEach(function (it) {
      it.m.forEach(function (m) {
        m.d = [];
        if (cnt[m.r] < 2) return;
        VO.forEach(function (q) {
          if (!vary[m.r][q] || Object.keys(vary[m.r][q]).length < 2) return;
          var s = {}; m.v.forEach(function (v) { s[v[q]] = 1; }); s = Object.keys(s);
          var nm = Y.VN[q] && Y.VN[q][s[0]]; if (s.length === 1 && nm && m.d.indexOf(nm) < 0) m.d.push(nm);
        });
        L.forEach(function (l, i) {           // خلاف الراوي في موضع بعينه
          var e = entries(l.t, m.r).filter(function (x) { return !x[1]; }), u = {};
          e.forEach(function (x) { u[x[0]] = 1; });
          if (Object.keys(u).length < 2) return;
          var lab = it.p[i] ? l.t.o[it.p[i] - 1][0] : l.t.d;
          if (lab && m.d.indexOf(lab) < 0) m.d.push(lab);
        });
      });
      it.t = L.map(function (l, i) { return { i: l.i, l: l, o: it.p[i], ch: !!(it.p[i] || l.t.z), lab: it.p[i] ? l.t.o[it.p[i] - 1][0] : l.t.d }; }).slice(it.at);
      it.rv = it.t.some(function (x) { return x.o && x.l.t.r; });
      it.dq = it.m.filter(function (m) { return m.v.length && m.v.every(function (v) { return v._t === 2; }); }).map(function (m) { return m.r; });
    });
    /* موضع البدء: إن تغيّر أول الكلمة وقبلها تنوين أو نون ساكنة (أو ميم ساكنة عند الباء والميم) بُدئ من الكلمة السابقة، لأن حكمها تغيّر */
    var RD = typeof JamRender !== 'undefined' ? JamRender : typeof require === 'function' ? require('./render.js') : null, tx = words.map(function (x) { return x.t; });
    if (RD) items.forEach(function (it) {
      if (!it.pv || !it.from) return; var i = it.from, a = RD(tx, L, it.pv), b = RD(tx, L, it.p), x = fst(a[i]), y = fst(b[i]), w = b[i - 1] || '';
      if (!x || !y || x === y) return;
      if (/([\u064B-\u064D][\u06E2\u06ED]?[\u0627\u0649]?|\u0646[\u0652\u06E2]?)$/.test(w) ? !(/[ءهعحغخ]/.test(x) && /[ءهعحغخ]/.test(y)) : /\u0645\u0652?$/.test(w) && /[بم]/.test(x + y)) it.from = i - 1;
    });
    // التحقق: كل راوٍ بكل وجه مأذون به في بند واحد لا غير
    var ok = true, tot = 0, sS = {};
    items.forEach(function (it) { var s = it.p.join(','); if (sS[s]) ok = false; sS[s] = it; tot += it.m.length; });
    all.forEach(function (ps, r) { ps.forEach(function (p) { var s = p.p.filter(function (x, i) { return keep[i]; }).join(','), it = sS[s]; if (!it || it.m.filter(function (m) { return m.r === r; }).length !== 1) ok = false; }); });
    if (tot !== pairs) ok = false;
    return { items: items, base: base.filter(function (x, i) { return keep[i]; }), loci: L, words: words, ok: ok, pairs: pairs, rawis: Object.keys(cnt).length, sys: Y };
  }
  function who(m, Y) {                    // أسماء أصحاب البند: الإمام إذا اتفق كل من عنده، ثم الراوي، ثم الطريق
    Y = Y || SG;
    var by = {}, bits = 0, o = [], t = function (r) { return by[r].map(function (y) { return y.d.join('، '); }).join(' | '); };
    m.forEach(function (x) { (by[x.r] = by[x.r] || []).push(x); bits |= 1 << x.r; });
    Y.nodes.forEach(function (n) {
      if ((bits & n.m) !== n.m) return;
      var r = [], i; for (i = 0; i < Y.N; i++) if (n.m >> i & 1) r.push(i);
      var d = t(r[0]); if (!r.every(function (z) { return t(z) === d; })) return;
      bits &= ~n.m; o.push({ n: n.n, d: d, r: r[0] });
    });
    o.sort(function (x, y) { return x.r - y.r; });
    return o;
  }
  function names(m, Y) { Y = Y || SG; var o = []; Y.nodes.forEach(function (n) { if (n.m && (m & n.m) === n.m) { m &= ~n.m; var i = 0; while (!(n.m >> i & 1)) i++; o.push([i, n.n]); } }); return o.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).join('، '); }
  var X = { SG: SG, KB: KB, validK: validK, names: names, compute: compute, who: who, RN: RN, IM: IM, loci: loci, reach: reach };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else G.JamCore = X;
})(this);
/* جمع القراءات: رموز القراء (رموز «الطيبة»، الأبيات ٣٧–٤٨) واختصارات الأحكام، وسطر البند منها */
(function(G){
'use strict';
var K=typeof module!=='undefined'&&module.exports?require('./core.js'):G.JamCore;
var LT=['قالون','ورش','هـ','ز','ط','ي','ل','م','ص','ع','ض','ق','س','ت','خ','ذ','غ','ش','إسحاق','إدريس'];
var IML=['','د','ح','ك','ن','ف','ر','ث','ظ','العا'];
var im=function(){ var m=0; for(var i=0;i<arguments.length;i++) m|=3<<2*arguments[i]; return m; };
// كلمات الجمع التي يبدأ أولها بغير نافع وابن كثير: قالون وورش باسميهما، و«د» وحده
var GW=[['حما',im(2,8)],['كنز',im(3,4,5,6,9)],['كفى',im(4,5,6,9)],['صحبة',1<<8|im(5,6,9)],['صحب',1<<9|im(5,6,9)],['صفا',1<<8|im(9)],['شفا',im(5,6,9)],['رضى',im(5,6)],['فتى',im(5,9)],['روى',im(6,9)],['ثوى',im(7,8)]];
var UN=GW.slice(); IML.forEach(function(l,i){ if(l) UN.push([l,im(i)]); }); LT.forEach(function(l,i){ UN.push([l,1<<i]); });
var KR=[[0],[1,2],[3],[4],[5],[6],[7,8],[9,10,11],[12],[13],[14],[15],[16],[17,18],[19],[20],[21],[22],[23],[24]];
var KS=['','الأزرق','الأصبهاني','','','','','الحلواني','الداجوني','النقاش','ابن الأخرم','الصوري','','','','','','جعفر','الضرير'];
var HFS=function(kb){ return 1<<(kb?13:9); };
var bits=function(a){ return a.reduce(function(m,i){ return m|1<<i; },0); };
var KU=UN.map(function(u){ var m=0; KR.forEach(function(a,i){ if(u[1]>>i&1) m|=bits(a); }); return [u[0],m]; }).concat([['الأخفش',bits([9,10])]]).concat(KS.map(function(n,i){ return [n,1<<i]; }).filter(function(x){ return x[0]; }));
var low=function(m){ var i=0; while(!(m>>i&1)) i++; return i; };
var pop=function(m){ var n=0; while(m){ n+=m&1; m>>>=1; } return n; };
/* رموز مجموعة: الأول وحده رأسًا، ثم أكبر ما يبدأ بأول من بقي */
function sym(m,kb,flat){ var U=kb?KU:UN, o=[], one=function(m,big){ var f=low(m), b=null; U.forEach(function(u){ if((u[1]&m)!==u[1]||low(u[1])!==f) return; if(/^(صفا|صحبة)$/.test(u[0])&&(m&HFS(kb))) return; if(!big&&GW.some(function(g){ return g[0]===u[0]; })) return; if(!b||pop(u[1])>pop(b[1])) b=u; }); return b; };
  while(m){ var u=one(m,flat||o.length>0); o.push(u[0]); m&=~u[1]; } return o; }
function unsym(L,kb){ var U=kb?KU:UN, m=0, dup=false; L.forEach(function(n){ var u=U.filter(function(x){ return x[0]===n; })[0]; if(!u||m&u[1]) dup=true; else m|=u[1]; }); return dup?-1:m; }

var WQ=/^(hwq|hw|wr|ha_sakt)$/;
function short(l){ return l.replace(/ مع المد والقصر| مع القصر والتوسط والطول/g,'').replace(/^الهمز مع (التوسط|الطول)$/,function(x,d){ return 'همز '+(d==='الطول'?'طول':'ت'); }).replace(/(تحقيق|تسهيل|إبدال|حذف) الهمز(تين|ة)/g,'$1').replace(/(نقل) حركة الهمزة( إلى الساكن قبلها وحذفها)?/g,'$1').replace(/^إبدال( ألفًا| واوًا| ياءً)$/,'إبدال').replace(/^(النقل)$/,'نقل').replace(/التحقيق، وتسهيل$/,'تحقيق وتسهيل').replace(/^تسهيل الثانية (مع|بلا) إدخال$|^تسهيل الثانية مع الإدخال$/,function(x){ return /بلا/.test(x)?'تسهيل بلا إدخال':'تسهيل وإدخال'; }).replace(/^تحقيق مع الإدخال$/,'إدخال').replace(/ مع (القصر|التوسط|الطول|الإشباع|المد)$/,function(x,d){ return ' '+({'القصر':'ق','التوسط':'ت','الطول':'طول','الإشباع':'طول','المد':'مد'})[d]; }).replace(/^إبدال.* مع الإدغام$/,'إبدال ودغ').replace(/^إسقاط الأولى/,'إسقاط').replace(/^بالاستفهام: /,'استفهام: '); }
/* اختصار الحكم: [الرمز، عام؟] */
function code(k,l){ var x=/السكت$/.test(l)?' سكت':'';
  if(k==='munf'||k==='mutt') return [(/^قصر/.test(l)?'ق':/^توسط/.test(l)?'ت':'طول')+x,1];
  if(k==='mim') return [/^إسكان/.test(l)?'س':/^السكت/.test(l)?'سكت':'ص'+(/التوسط/.test(l)?' ت':/الإشباع/.test(l)?' طول':''),1];
  if(k==='kinaya') return [/^ترك/.test(l)?'بلا صلة':'صلة',0];
  if(k==='im') return [l==='الفتح'?'فتح':l.replace(/^إمالة/,'مال').replace(/^تقليل/,'تق').replace(/^(مال|تق) الألفين$/,'$1 الألفين'),0];
  if(k==='im_ta') return [l==='الفتح'?'فتح ة':'مال ة',0];
  if(/^(is|is2|ik)$/.test(k)) return [/^إدغام/.test(l)?'دغ':/^إخفاء/.test(l)?'إخفاء':'إظهار',0];
  if(k==='ghunna') return [/بلا غنة/.test(l)?'بلا غنة':'غنة',1];
  if(k==='gl') return [/بلا غنة/.test(l)?'بلا غنة':'غنة',1];
  if(k==='ikhfa') return [/الإخفاء/.test(l)?'إخفاء':'إظهار',1];
  if(/^(maf|al|skm|sakt_shay|huruf_sakt|sakta)$/.test(k)) return [/^النقل/.test(l)?'نقل':/^السكت/.test(l)?'سكت':'بلا سكت',k==='sakta'?0:1];
  if(k==='badal') return [(/^قصر/.test(l)?'ق':/^توسط/.test(l)?'ت':'طول')+' البدل',1];
  if(k==='leen') return [(/^قصر/.test(l)?'ق':/^توسط/.test(l)?'ت':'طول')+' اللين',1];
  if(k==='lam') return [/^تغليظ/.test(l)?'تغليظ':'ترقيق',0];
  if(k==='ra') return [/^ترقيق/.test(l)?'ترقيق':'تفخيم',0];
  if(k==='yi') return [short(l).replace(/ والسكت$/,' سكت'),0];
  if(/^(kin|huwa|ha_damm)$/.test(k)) return [short(l).replace(/^(كسر|ضم|إسكان|صلة) الهاء( أو كسرها)?( بلا صلة)?/,function(x,a){ return a; }),0];
  if(k==='ha_sakt') return ['وقفًا بالهاء',0];
  if(k==='hmf') return [short(l),1];
  if(WQ.test(k)) return ['وقفًا: '+short(l).replace(/^الوقف /,'').replace(/ وقفًا$/,''),0];
  return [short(l),0]; }
var VOC=/[\u064B-\u0652].*[\u064B-\u0652]/, isW=function(s){ return VOC.test(s)&&!/[،؛]/.test(s)&&!/^(تاء|همز|ياء|واو|ألف)/.test(s); };
/* أحكام البند كله مما خالف حفصًا (ومرتبة المنفصل دائمًا): [{c: الرمز، sys، w:[{i,t,z:[مواضعه]}]}] */
function groups(R,it,T){ var g=[], by={}; R.loci.forEach(function(l,z){ if(it.to!=null&&(l.i<it.at0||l.i>=it.to)) return; var t=l.t, p=it.p[z], b=R.base[z], o=p?t.o[p-1]:[t.d,0,t.D], lab=o[0], c;
    if(p===b&&t.k!=='munf') return; if(!lab&&t.k!=='f') return;
    if(t.k==='f'){ var w=T[l.i], ch=o[2]!=null||w!==R.words[l.i].t; if(ch){ c=['-',0,(w||'بحذفها')+(o[3]&&o[3]!=='∅'&&T[l.i+1]!==(R.words[l.i+1]||{}).t?' '+T[l.i+1]:'')]; if(/اختلاس|إشمام/.test(lab||'')) c[2]+=' ('+/اختلاس|إشمام/.exec(lab)[0]+')'; } else if(isW(lab||'')) c=['-',0,lab]; else if(lab) c=[lab,0]; else return; }
    else c=code(t.k,lab);
    var key=c[0]==='-'?'-'+l.i:c[0], q=by[key]; if(!q){ q=by[key]={c:c[0],sys:c[1],w:[]}; g.push(q); }
    var r=q.w[q.w.length-1]; if(!r||r.i!==l.i) q.w.push(r={i:l.i,t:c[2]||T[l.i]||R.words[l.i].t,z:[]}); r.z.push(z); if(t.e&&/^(دغ|إخفاء)$/.test(c[0])&&T[l.i+1]) r.t=T[l.i]+' '+T[l.i+1]; });
  g.forEach(function(q){ q.w.sort(function(a,b){ return a.i-b.i; }); });
  return g.sort(function(a,b){ return a.w[0].i-b.w[0].i; }); }
/* سطر البند: وجها القارئ الأول إن تعدّدا بلا كلمة، ثم الأحكام بكلماتها */
function line(R,it,T,MAX){ var G=groups(R,it,T); if(it.to!=null) return {free:[],G:G,L:[]}; var hd=it.m[0], d=hd.d.join('|'), fs=/ميم الجمع/.test(d), fm=/المنفصل/.test(d), free=[], at=it.i0, L=G;
  var ms=fs?(/صلة ميم الجمع/.test(d)?'ص':'س'):'', mm=fm?(/قصر المنفصل/.test(d)?'ق':/توسط المنفصل/.test(d)?'ت':'طول'):'';
  var pure=function(q,ks){ return q.w.every(function(w){ return w.z.every(function(z){ return ks.indexOf(R.loci[z].t.k)>=0; }); }); };
  if(fs&&fm){ free=[ms,mm]; L=G.filter(function(q){ return !(pure(q,['mim'])&&/^ص/.test(q.c)||pure(q,['munf'])&&q.c===mm); }); }
  else if(fs&&ms==='س') free=['س'];
  if(L.length>(MAX||6)) L=L.map(function(q){ var w=q.w.filter(function(x){ return x.i>=at; }); return w.length?{c:q.c,sys:q.sys,w:w}:null; }).filter(Boolean);
  var one=L.map(function(q){ if(!q.sys||q.w.length<2) return q; var f=q.w.filter(function(x){ return x.i>=at; })[0]||q.w[0]; return {c:q.c,sys:1,w:[f]}; });
  // أحكام الكلمة الواحدة المتتالية تُجمع أمامها
  var o=[]; one.forEach(function(q){ var p=o[o.length-1], f=q.c==='-'; if(p&&p.w.length===1&&q.w.length===1&&p.w[0].i===q.w[0].i&&!(p.f&&f)){ if(!f) p.c=p.c.concat(q.c); else p.f=1; p.w=[{i:p.w[0].i,t:p.f&&!f?p.w[0].t:q.w[0].t.length>=p.w[0].t.length?q.w[0].t:p.w[0].t,z:p.w[0].z.concat(q.w[0].z)}]; } else o.push({c:f?[]:[q.c],f:f?1:0,w:q.w}); });
  return {free:free,G:G,L:o}; }
var X={sym:sym,unsym:unsym,code:code,groups:groups,line:line,GW:GW,LT:LT,IML:IML};
if(typeof module!=='undefined'&&module.exports) module.exports=X; else G.JamSym=X;
})(typeof window!=='undefined'?window:globalThis);
/* جمع المقطع بغير طريقة البرنامج (طلبه ٢٣ ديسمبر ٢٠٢٦: «جمع القراءات بالطرق المختلفة الشام وغيرها»):
   sham   الجمع بالوقف: راوٍ بعد راوٍ من أول المقطع إلى آخره (النشر ٢/٢٠١)
   misr   الجمع بالحرف: كل كلمة خلاف تُستوفى في موضعها، ثم توصل بآخر وجه (النشر ٢/٢٠١)
   jazari المركّب: يقرأ لقارئ، ويقف على الكلمة التي خالفه فيها موافقه فيخرجه معه، ثم يكمل إلى الوقف (النشر ٢/٢٠١–٢٠٢، ٢٠٥) */
(function(G){
'use strict';
var ORD=[1,0,14,15,2,3,4,5,16,17,6,7,8,9,10,11,12,13,18,19], ORDK=[1,2,0,19,20,3,4,5,6,21,22,7,8,9,10,11,12,13,14,15,16,17,18,23,24];
var rk=function(it,o){ return Math.min.apply(null,it.m.map(function(x){ return (o?o.indexOf(x.r):x.r)*1000+x.k; })); };
var opt=function(t,k){ return (k?t.o[k-1][0]:t.d)||''; };
// أيتعلق الخلاف بكلمتين؟ (المنفصل، والنقل والسكت على المفصول، والإدغام في أول التالية…)
function two(l){ var t=l.t, L=[t.d].concat(t.o.map(function(x){ return x[0]; })).join('|'); if(!t.e) return t.k==='f'&&t.o.some(function(x){ return x[3]&&x[3]!=='∅'; })||t.k==='la'; if(/^(kinaya|im|ra|lam|nabi)$/.test(t.k)) return false; if(/^(mim|kin|yi|yz)$/.test(t.k)) return /مع (القصر|التوسط|الإشباع|الطول)/.test(L); return true; }
/* مواضع الوقوف: كل كلمة خلاف وحدها، وما تعلق بكلمتين إلى آخر الثانية، فإن كان في الثانية خلاف ضُمّتا لئلا يقع تركيب */
function spots(R){ var n=R.words.length, g=[], L=R.loci; for(var z=0;z<L.length;z++){ var a=L[z].i, b=Math.min(n,a+(two(L[z])?2:1)), p=g[g.length-1]; if(p&&a<p.to){ p.to=Math.max(p.to,b); p.z.push(z); } else g.push({at:a,to:b,z:[z]}); } return g; }
var prj=function(p,g){ return g.z.map(function(z){ return p[z]; }).join(); };
var mrg=function(L){ var o=[]; L.forEach(function(it){ it.m.forEach(function(x){ if(!o.some(function(y){ return y.r===x.r; })) o.push({r:x.r,k:x.k,d:[],v:[]}); }); }); return o.sort(function(a,b){ return a.r-b.r; }); };
var cp=function(it,x){ var o={}; for(var k in it) o[k]=it[k]; for(k in x) o[k]=x[k]; return o; };
function sham(R){ return R.items.slice().sort(function(a,b){ return rk(a)-rk(b); }).map(function(it,i){ return cp(it,{n:i+1,from:0,i0:0}); }); }
function misr(R){ var S=spots(R), I=R.items.slice().sort(function(a,b){ return rk(a)-rk(b); }), out=[], end=0, last=null, n=R.words.length;
  if(!S.length) return [cp(I[0],{n:1,from:0,i0:0,at0:0,to:n,m:mrg(I)})];
  S.forEach(function(g,j){ var B=[]; I.forEach(function(it){ var k=prj(it.p,g), b=B.filter(function(x){ return x.k===k; })[0]; if(!b) B.push(b={k:k,L:[]}); b.L.push(it); });
    // «وصلها بآخر وجه انتهى عليه»: يبدأ الموضع التالي بوجه من ختم به
    if(last){ var f=B.filter(function(b){ return b.L.some(function(it){ return last.indexOf(it)>=0; }); })[0]; B=[f].concat(B.filter(function(b){ return b!==f; })); }
    B.forEach(function(b,i){ var z=b.L[0]; out.push(cp(z,{n:out.length+1,m:mrg(b.L),at0:g.at,from:i?g.at:end,i0:g.at,to:j===S.length-1&&i===B.length-1?n:g.to,g:j,k:b.k})); last=b.L; }); end=g.to; });
  return out; }
function jazari(R){ var S=spots(R), o=R.sys.N>20?ORDK:ORD, rest=R.items.slice(), out=[], cur=null, no=0, L=R.loci;
  var lcp=function(a,b){ var i=0; while(i<a.length&&a[i]===b[i]) i++; if(i<a.length) while(i>0&&L[i-1].i===L[i].i) i--; return i; };
  while(rest.length){ var best=null, bd=-1; rest.forEach(function(f){ var d=cur?lcp(cur.p,f.p):0; if(d>bd||d===bd&&rk(f,o)<rk(best,o)){ best=f; bd=d; } }); rest.splice(rest.indexOf(best),1);
    var from=cur&&L.length?L[bd].i:0; no++; out.push(cp(best,{n:no,from:from,i0:from}));
    S.forEach(function(g){ if(g.at<from) return; rest.filter(function(f){ return S.every(function(h){ return (prj(f.p,h)===prj(best.p,h))!==(h===g); }); }).sort(function(a,b){ return rk(a,o)-rk(b,o); }).forEach(function(f){ rest.splice(rest.indexOf(f),1); out.push(cp(f,{n:no,sub:1,at0:g.at,from:g.at,i0:g.at,to:g.to})); }); });
    cur=best; }
  return out; }
/* التحقق: كل راوٍ بكل وجه مقروء، في كل موضع خلاف */
function check(R,V,kind){ if(!R.ok) return false; if(kind==='misr'){ return spots(R).every(function(g,j){ return R.items.every(function(it){ var k=prj(it.p,g), s=V.filter(function(x){ return x.g===j&&x.k===k; }); return s.length===1&&prj(s[0].p,g)===k&&it.m.every(function(x){ return s[0].m.some(function(y){ return y.r===x.r; }); }); }); }); }
  var a=R.items.map(function(x){ return x.p.join(); }).sort().join('/'), b=V.map(function(x){ return x.p.join(); }).sort().join('/'); return a===b; }
function by(R,kind){ var f={sham:sham,aya:sham,misr:misr,jazari:jazari}[kind]; if(!f) return null; var V=f(R); return {V:V,ok:check(R,V,kind)}; }
var X={by:by,spots:spots}; if(typeof module!=='undefined'&&module.exports) module.exports=X; else G.JamGather=X;
})(typeof window!=='undefined'?window:globalThis);

/* الميزان (طلب الشيخ أحمد ٢٥ ديسمبر ٢٠٢٦): عدٌّ ثانٍ للأوجه من جدول الخلاف وحده، لا ينظر إلى البنود ولا إلى الشجرة التي بنتها.
   كل وجه يُكتب هنا بألفاظ أحكامه (الكلمة والحكم)، لا بأرقام الخيارات، ثم تُقابل به البنود المكتوبة وجهًا وجهًا وراويًا راويًا. */
(function(G){
'use strict';
var K=typeof module!=='undefined'&&module.exports&&typeof require==='function'&&!G.JamCore?require('./core.js'):G.JamCore;
var FAM={hw:'وقف',hwq:'وقف',hm:'وقف',hma:'وقف'};                       // إبدال الهمز وقفًا لفظ واحد وإن اختلف بابه
var tag=function(i,t,k){ return k?i+' '+(FAM[t.k]||t.k)+' '+(t.k==='f'&&!t.o[k-1][0]?'#'+k:t.o[k-1][0]):''; };
// ما في الجدول من خلاف داخل المقطع، بشروط الوصل والوقف والابتداء
function table(D,words){ var n=words.length, T=[]; words.forEach(function(x,i){ (D.A[x.s+':'+x.a]||[]).forEach(function(v,j,row){ if(j%2||v!==x.w) return; var t=D.T[row[j+1]], reach=i+(t.e||0); if(reach>=n) return; var stop=(t.k==='maf'?reach:i)===n-1; if(t.m===1&&stop||t.m===2&&!stop||(t.j===1||t.k==='hmf')&&!i||t.j===2&&i) return; T.push({i:i,t:t,id:row[j+1]}); }); }); return T; }
var fits=function(c,v){ return !c||Object.keys(c).every(function(q){ return v[q]==null||[].concat(c[q]).indexOf(v[q])>=0; }); };
// أوجه راوٍ واحد: لكل تركيب مأذون به يُمشى على الجدول من أوله إلى آخره
function readings(T,r,Y){ var need={}, M=T.map(function(l){ var a=[]; [[0,l.t.c||[]]].concat(l.t.o.map(function(o,k){ return [k+1,o[1]]; })).forEach(function(p){ p[1].forEach(function(g){ if(g[0]&(1<<r)){ a.push([p[0],g[1]]); for(var q in g[1]||{}) need[q]=1; } }); }); return a; }), out={}, V=Object.keys(need);
  (V.length?Y.assign(r,V):[{}]).forEach(function(v){ (function walk(z,acc,mem){ if(z===T.length){ out[acc.slice().sort().join('؛')]=1; return; }
      var l=T[z], c={}; M[z].forEach(function(p){ if(fits(p[1],v)) c[p[0]]=1; }); c=Object.keys(c).map(Number); if(!c.length) c=[0];
      var key=c.length>1?(l.t.k==='f'?'ف'+l.id:l.t.k)+l.t.o.map(function(o){ return o[0]; }).join('/'):'';                          // خلاف الباب الواحد يجري على وتيرة واحدة في المقطع
      if(key&&mem[key]!=null&&c.indexOf(mem[key])>=0) c=[mem[key]];
      c.forEach(function(k){ var m2=mem, s=tag(l.i,l.t,k); if(key){ m2={}; for(var y in mem) m2[y]=mem[y]; m2[key]=k; } walk(z+1,s?acc.concat([s]):acc,m2); }); })(0,[],{}); });
  return Object.keys(out); }
// يُحذف من كل وجه ما اتفقت عليه الأوجه كلها، لأن البنود لا تذكره
function strip(L){ var n=L.length, c={}; L.forEach(function(x){ x.f.forEach(function(s,i){ if(x.f[i-1]!==s) c[s]=(c[s]||0)+1; }); }); L.forEach(function(x){ x.f=x.f.filter(function(s){ return c[s]<n; }); x.s=x.f.join('؛'); }); return L; }
/* W: البنود كما كُتبت على الشاشة [{p: خيارات المواضع، m: الرواة من رموزهم المكتوبة}] */
function weigh(D,words,mask,Y,loci,W){ var T=table(D,words), tab=[], r, sp=function(s){ return s?s.split('؛'):[]; };
  for(r=0;r<Y.N;r++) if(!mask||mask>>r&1) readings(T,r,Y).forEach(function(s){ tab.push({r:r,f:sp(s)}); });
  var wr=[]; W.forEach(function(it,n){ var f=loci.map(function(l,z){ return tag(l.i,l.t,it.p[z]); }).filter(Boolean).sort(); for(var r=0;r<Y.N;r++) if(it.m>>r&1) wr.push({r:r,f:f.slice(),n:n}); });
  strip(tab); strip(wr); var A={}, B={}, U={}, miss=[], more=[]; tab.forEach(function(x){ A[x.r+'؟'+x.s]=1; U[x.s]=1; }); wr.forEach(function(x){ var k=x.r+'؟'+x.s; if(B[k]||!A[k]) more.push(k); B[k]=1; }); for(var k in A) if(!B[k]) miss.push(k);
  var rd={}; wr.forEach(function(x){ rd[x.r]=1; });
  return {written:W.length,table:Object.keys(U).length,wajhW:wr.length,wajhT:Object.keys(A).length,readers:Object.keys(rd).length,miss:miss,more:more,ok:!miss.length&&!more.length&&W.length===Object.keys(U).length}; }
var X={weigh:weigh,table:table,readings:readings}; if(typeof module!=='undefined'&&module.exports) module.exports=X; else G.JamMizan=X;
})(typeof window!=='undefined'?window:globalThis);
/* المقطع المكتوب (طلب الشيخ أحمد ٢٥ ديسمبر ٢٠٢٦: «طبق كل اللي في الفيديو»): يكتب آية أو بعضها أو أكثر من آية، مشكولة أو بلا تشكيل، فيُعرف موضعها من المصحف.
   تُقابل الكلمات متصلةً بلا همز ولا ألف، فلا يضر اختلاف الإملاء عن الرسم («يا أيها» و«يَـٰٓأَيُّهَا»)، ثم يُقدَّم ما وافق الألفات والحركات المكتوبة. */
(function(G){
'use strict';
var N={}, key=function(k,w){ var m=N[k]||(N[k]=new Map()), v=m.get(w); if(v==null){ v=G.Adawat.norm(w).replace(/ء/g,''); if(k==='y') v=v.replace(/ي$/,''); m.set(w,v); } return v; };
var IX={};
function index(k,ayat){ if(IX[k]) return IX[k]; var L=[], c=null; ayat.forEach(function(a){ if(!(a.s>0)) return; if(!c||c.s!==a.s) L.push(c={s:a.s,t:[],W:[],at:new Map(),b:[]}); a.u.split(' ').forEach(function(t,w){ var v=key(k,t); if(v&&!c.at.has(c.n||0)) c.at.set(c.n||0,c.W.length); c.b.push(c.n||0); c.t.push(v); c.W.push({a:a.a,w:w,t:t}); c.n=(c.n||0)+v.length; }); });
  L.forEach(function(c){ c.S=c.t.join(''); c.b.push(c.S.length); }); return IX[k]=L; }
var clean=function(v){ return String(v).replace(/[^\u0621-\u065F\u0670-\u06D3\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\s]/g,' ').replace(/\s+/g,' ').trim(); };
var bare=function(w){ return w.replace(/[\u0640\u06D6-\u06ED]/g,'').replace(/[\u0671]/g,'ا'); };
function run(k,T,ayat,pre){ var Q=T.map(function(w){ return key(k,w); }).join(''), F=[], P=[]; if(!Q) return {F:F,P:P};
  index(k,ayat).forEach(function(c){ for(var i=c.S.indexOf(Q);i>=0;i=c.S.indexOf(Q,i+1)){ var x=c.at.get(i); if(x==null&&pre&&/[وفبكل]/.test(c.S[i-1])) x=c.at.get(i-1); if(x==null) continue;   // pre: قبل المكتوب واو أو نحوها موصولة به («وَٱلصَّلَوٰةِ ٱلْوُسْطَىٰ»)
      var e=i+Q.length, y=x; while(y<c.W.length&&c.b[y+1]<e) y++;   // y: آخر كلمة بلغها المكتوب
      while(y+1<c.W.length&&c.b[y+1]===e&&c.t[y+1]===''&&y-x+1<T.length) y++;
      (c.b[y+1]===e?F:P).push({c:c,x:x,y:y}); } });
  return {F:F,P:P}; }
var form=function(w,m){ var f=G.Adawat._.fold, r=G.Adawat._.rasm; return f((m?r(w):w).replace(/ىٰ/g,'ى').replace(/وٰ[ا\u06DF]*/g,'ا')); };
function score(T,m){ var n=m.y-m.x+1, s=0; if(n!==T.length) return G.Adawat.norm(m.c.W.slice(m.x,m.y+1).map(function(w){ return w.t; }).join(' '))===G.Adawat.norm(T.join(' '))?1:0; for(var i=0;i<n;i++){ var w=m.c.W[m.x+i].t, t=T[i], mk=/[\u064B-\u0652]/.test(t), hw=(w.match(/[أإ]/)||[])[0], ht=(t.match(/[أإ]/)||[])[0]; if(form(w,1)===form(t,mk)||form(w)===form(t)) s+=3; else s+=1; if(mk&&bare(w)===bare(t)) s+=1; if(ht&&hw&&ht===hw) s+=1; } return s; }
var place=function(m,y){ var a=m.c.W[m.x], b=m.c.W[y], nx=m.c.W[y+1]; return {s:m.c.s,a1:a.a,w1:a.w,a2:b.a,w2:!nx||nx.a!==b.a?null:b.w}; };
// المكتوب يبدأ في آخر سورة وينتهي في أول التي بعدها
function two(T,ayat){ var Q=T.map(function(w){ return key('n',w); }).join(''), L=index('n',ayat); return Q.length>5&&L.some(function(c,i){ var d=L[i+1]; return d&&(c.S.slice(1-Q.length)+d.S.slice(0,Q.length-1)).indexOf(Q)>=0; }); }
/* النتيجة: at المواضع كاملة، next ما تُتمّ به الكلمة الناقصة: [{t, at:[مواضع ما قبلها], to:[مواضع بعد إتمامها]}] */
function find(v,ayat){ var T=clean(v).split(' ').filter(Boolean); if(!T.length) return {at:[],next:[]};
  // «فى، الذى» بياء بلا نقط، و«رحمة» لما رُسم بالتاء المفتوحة، و«الصلوة، الربوا» بالواو: تُضم مواضعها كلها، ثم يُقدَّم الأقرب إلى المكتوب
  var V=[T], add=function(X){ if(X.join(' ')!==T.join(' ')) V.push(X); }, sn={}, r={F:[],P:[]}; add(T.map(function(w){ return w.replace(/ى$/,'ي'); })); add(T.map(function(w){ return w.replace(/ة$/,'ت'); })); add(T.map(function(w){ return w.replace(/(صل|زك|حي|نج|غد|مشك|من)وة$/,'$1اة').replace(/ربوا$/,'ربا'); }));
  var take=function(q){ ['F','P'].forEach(function(z){ q[z].forEach(function(m){ var k=z+m.c.s+':'+m.x+':'+m.y; if(!sn[k]){ sn[k]=1; r[z].push(m); } }); }); }; V.forEach(function(x){ take(run('n',x,ayat)); }); if(!r.F.length) take(run('y',T,ayat));
  // ما كُتب بإملاء آخر، ولا يُجرَّب إلا إذا لم يوجد المكتوب نفسه: الواو التي سقطت في الرسم («سندعو»)، والسين التي رُسمت صادًا («المسيطرون»)، والمقطوع والموصول («أن لن، ألن»)، ثم ما قبله حرف موصول به
  if(!r.F.length&&!r.P.length){ var J=T.join(' '), X2=[], R=[[/([^و\s])و(?= |$)/g,'$1'],[/س(?=ي?ط)/g,'ص'],[/([أإا]ن|عن|من) (?=[لم])/g,function(m,a){ return a.slice(0,-1); }],[/(^| )([أإا])ل(?=[نام](?: |$))/g,'$1$2ن ل'],[/(^| )([عم])م(?=ا(?: |$))/g,'$1$2ن م']], one=function(j){ if(j!==J) X2.push(j.split(' ')); };
    R.forEach(function(q){ one(J.replace(q[0],q[1])); }); one(R.slice(0,3).reduce(function(j,q){ return j.replace(q[0],q[1]); },J)); X2.forEach(function(x){ take(run('n',x,ayat)); });
    if(!r.F.length&&!r.P.length&&T.join('').length>3) [T].concat(X2).forEach(function(x){ take(run('n',x,ayat,1)); }); }
  if(!r.F.length&&!r.P.length) return two(T,ayat)?{at:[],next:[],two:1}:{at:[],next:[]};
  var ord=function(a,b){ return a.c.s-b.c.s||a.x-b.x; }; r.F.sort(ord); r.P.sort(ord);
  if(r.F.length){ var b=-1, L=[]; r.F.forEach(function(m){ var s=Math.max(score(T,m),score(V[V.length-1],m)); if(s>b){ b=s; L=[]; } if(s===b) L.push(m); }); return {at:L.map(function(m){ return place(m,m.y); }),next:[]}; }
  var X=[], by={}; r.P.forEach(function(m){ var t=bare(m.c.W[m.y].t).replace(/[\u064B-\u0652\u0670]/g,''), o=by[t]; if(!o){ by[t]=o={t:m.c.W[m.y].t,at:[],to:[]}; X.push(o); } if(m.y>m.x) o.at.push(place(m,m.y-1)); o.to.push(place(m,m.y)); });
  X.sort(function(a,b){ return b.to.length-a.to.length; }); return {at:[],next:X}; }
var X={find:find,index:index}; if(typeof module!=='undefined'&&module.exports) module.exports=X; G.JamFind=X;
})(typeof window!=='undefined'?window:globalThis);
/* جمع القراءات بالعشر الصغرى والكبرى (طلب الشيخ أحمد ٢٢ ديسمبر ٢٠٢٦): الشاشة.
   بيانات الخلاف في data/jam.json و data/jamk.json، وشاهد كل خلاف من الشاطبية أو الدرة أو الطيبة في data/mutun. */
window.Jam=(function(){
'use strict';
const C=()=>window.MushafCtx, K=window.JamCore;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cnt=(n,a)=>n===1?a[0]:n===2?a[1]:AR(n)+' '+(n%100>=3&&n%100<=10?a[2]:n%100>=11?a[3]:a[4]);
const BAND=['بند واحد','بندان','بنود','بندًا','بند'], WAJH=['وجه واحد','وجهان','أوجه','وجهًا','وجه'];
const FILE='data/jam.json?v=23';
const FILEK='data/jamk.json?v=20', DD={}, LD={}, MT={};
const load=f=>DD[f]?Promise.resolve(DD[f]):LD[f]||(LD[f]=fetch(f).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }).then(j=>DD[f]=j).catch(e=>{ LD[f]=null; throw e; }));
async function matn(k){ if(MT[k]) return MT[k]; const r=await fetch('data/mutun/'+k+'.json?v=6'); if(!r.ok) throw new Error('http '+r.status); const j=await r.json(), L=[null]; j.chapters.forEach(c=>c.b.forEach(b=>L.push(b))); return MT[k]=L; }
const RJS='<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
const S={s:1,a1:1,w1:0,a2:1,w2:null,m:0,f:0,pn:'',ev:false,st:0,way:'',kt:0}; try{ S.way=localStorage.getItem('mus.jamWay')||''; }catch(e){} let R=null, pend=false, pick='', grp=-1;
const SEVEN=16383, KUB=-1; const kub=()=>S.m===KUB, SYS=()=>kub()?K.KB:K.SG, B20=(1<<20)-1, FM=()=>{ if(!S.f) return SYS().ALL; if(!kub()) return S.f; let m=0; KT.forEach((a,i)=>{ if(S.f>>i&1) a.forEach(j=>m|=1<<j); }); return m; }, LIM=()=>S.m>0?S.m&FM():FM(), in7=()=>{ if(S.m===SEVEN&&S.f&&!(S.f&SEVEN)) S.f=0; };   // in7: اختار السبع والرواة المختارون ليسوا منهم
const KT=[[0],[1,2],[3],[4],[5],[6],[7,8],[9,10,11],[12],[13],[14],[15],[16],[17,18],[19],[20],[21],[22],[23],[24]];   // طرق كل راوٍ في الكبرى
const A=(s,a)=>C().idx()[s+':'+a], W=a=>a.u.split(' '), nAy=s=>{ let n=0; while(A(s,n+1)) n++; return n; }, HN=(s,a)=>C().hn?C().hn(s,a):'';   // the gathering counts the ayat as Hafs does, and says so where the page on the screen counts otherwise
const sura=s=>C().D().names[s-1];

function css(){ if(document.getElementById('jamCss')) return; const e=document.createElement('style'); e.id='jamCss'; e.textContent=`
#jamD{background:#fff;color:var(--ink)}
@media(max-width:720px){#jamD,#jamD.tdrop{position:fixed;inset:0;margin:0;width:100%;max-width:100%;height:100vh;height:100dvh;max-height:none;border:0;border-radius:0}#jamD .top{padding-top:calc(8px + env(safe-area-inset-top))}}
#jamD .bd{padding:8px 12px 22px}
#jamD input[type=search]{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink)}
#jamD .qw{position:relative}
#jamD .qw textarea{width:100%;box-sizing:border-box;display:block;resize:none;overflow:hidden;font:inherit;font-size:18px;line-height:1.75;min-height:46px;padding:4px 12px 9px;padding-inline-end:42px;border:1px solid #9fc7ae;border-radius:12px;background:#fff;color:var(--ink)}
#jamD .qw textarea:focus{outline:2px solid var(--green);outline-offset:-1px}
#jamD .qw button{position:absolute;inset-inline-end:3px;top:3px;width:38px;height:38px;border:0;background:none;color:#5b6660;font-size:17px}
#jamD .qw button[hidden]{display:none}
#jamD .stp{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:6px;margin-top:7px}
#jamD .stp button,#jamD .nx button,#jamD .pls button{font:inherit;font-size:14.5px;min-height:38px;padding:2px 11px;border:1px solid #cfe3d6;border-radius:12px;background:#fff;color:#1f5f35;white-space:nowrap}
#jamD .stp button:disabled{opacity:.35}
#jamD .stp .pl{overflow:hidden;text-overflow:ellipsis;background:#eaf4ee}
#jamD .stp .pl u,#jamD .nx u{text-decoration:none;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:22px;line-height:1.3}
#jamD .stp button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .nx{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;align-items:center;font-size:14.5px;color:#5b6660}
#jamD .pls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:6px 0}
#jamD .pls button{min-height:32px;padding:1px 3px;font-size:13.5px;overflow:hidden;text-overflow:ellipsis}
#jamD .pls button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .hg{display:none}
#jamD.hm .bd>*{display:none!important}
#jamD.hm .bd>.hg{display:grid!important;gap:7px;grid-auto-rows:minmax(40px,1fr);min-height:calc(100dvh - 92px);max-height:640px}
#jamD .hg button{display:flex;align-items:center;gap:11px;font:inherit;text-align:start;border:1px solid #cfe3d6;border-radius:13px;background:#f7fbf8;color:#14532d;padding:2px 14px;min-height:0}
#jamD .hg button b{font-size:16.5px;line-height:1.35}
#jamD .hg button small{display:block;font-size:13px;color:#5b6660;line-height:1.35;font-weight:400}
@media(max-height:770px){#jamD.hm .bd>.hg{grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:0;grid-auto-rows:minmax(70px,1fr)} #jamD .hg button{padding:3px 8px;gap:7px} #jamD .hg .rmzT{width:30px!important;height:30px!important} #jamD .hg button .rmz{width:21px;height:21px} #jamD .hg button b{font-size:14.5px;line-height:1.25;display:block} #jamD .hg button small{font-size:12.5px}}
#jamD table.jt{width:100%;border-collapse:collapse;font-size:14.5px;line-height:1.6}
#jamD .jt th{font-size:13px;font-weight:600;color:#5b6660;text-align:start;padding:0 6px 3px;border-bottom:1px solid #cfe3d6}
#jamD .jt td{padding:3px 6px;vertical-align:top;border-bottom:1px solid #eef2ef}
#jamD .jt td[rowspan]{border-inline-end:1px solid #eef2ef}
#jamD .jt tr.l td{border-bottom:1px solid #cfe3d6}
#jamD .jt td.r{font-weight:700;color:#14532d}
#jamD .jt u{white-space:nowrap}
#jamD .rnd{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0 3px}
#jamD .rnd button{font:inherit;font-size:14px;min-width:31px;min-height:31px;padding:0 5px;border:1px solid #cfe3d6;border-radius:16px;background:#fff;color:#1f5f35}
#jamD .rnd button.dn{background:#eaf4ee}
#jamD .rnd button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .ws{font-size:15px;line-height:1.8;color:#26332c}
#jamD .ws u,#jamB .ws u,#jamZ .ws u{text-decoration:none;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:23px;line-height:1.3;color:#c81e1e}
:is(#jamB,#jamZ) .ws{font-size:15px;line-height:1.8}
#jamD .sv{display:flex;align-items:center;gap:6px;border-bottom:1px solid #eef2ef}
#jamD .sv button{font:inherit;border:0;background:none;color:var(--ink);min-height:40px;padding:2px 6px}
#jamD .sv .o{flex:1;min-width:0;text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#jamD .sv .o span{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:22px}
#jamD .sv small{color:#5b6660;white-space:nowrap}
:is(#jamD,#jamB,#jamZ) .nb{font:inherit;font-size:13.5px;min-height:30px;padding:1px 10px;margin:3px 0 2px;margin-inline-end:6px;border:1px solid #cfe3d6;border-radius:15px;background:#fff;color:#1f5f35}
:is(#jamD,#jamB,#jamZ) .nb0{display:inline-block;font-size:13.5px;color:#5b6660;margin:4px 0;margin-inline-end:8px}
#jamD .thr{font-size:14.5px;line-height:1.75}
#jamD .jr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#jamD .jr button,#jamD .jp button{font:inherit;font-size:15px;padding:6px 12px;border-radius:18px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}
:is(#jamD,#jamB,#jamZ) .jr button[aria-pressed=true],#jamD .jr button[aria-expanded=true],#jamD .jp button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .jr button{flex:1 1 auto}
:is(#jamD,#jamB,#jamZ) .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1px solid #cfe3d6;border-radius:18px;overflow:hidden}
:is(#jamD,#jamB,#jamZ) .sg button{border:0;border-radius:0;padding:8px 2px}
#jamD .jp{border:1px solid var(--line);border-radius:14px;padding:8px;margin-top:8px}
#jamD .jp .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:5px}
#jamD .jp .g+.g{border-top:1px solid var(--line);margin-top:7px;padding-top:7px}
#jamD .jp .n{grid-template-columns:repeat(auto-fill,minmax(52px,1fr))}
#jamD .jp button{padding:6px 4px;border-radius:10px}
#jamD .hit{display:block;width:100%;text-align:start;font:inherit;padding:7px 10px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);margin-top:6px}
:is(#jamD,#jamB,#jamZ) .q{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:26px;line-height:2.2}
#jamD .hit .q{font-size:19px;line-height:1.9}
#jamD .ps{margin-top:10px;padding:4px 10px 12px;border:1px solid var(--line);border-radius:14px}
#jamD .ps span{cursor:pointer;border-radius:8px;padding:0 2px;color:#a9b3ae}
#jamD .ps span.on{color:var(--ink)}
#jamD .ps span.p1{background:#fff2c2;color:var(--ink)}
:is(#jamD,#jamB,#jamZ) .ok{margin:10px 2px 2px;font-size:15px;color:var(--soft)}
:is(#jamD,#jamB,#jamZ) .ok b{color:var(--green)}
:is(#jamD,#jamB,#jamZ) .it{padding:5px 0 4px;border-top:1px solid #eef2ef;color:#111}
:is(#jamD,#jamB,#jamZ) .jl{font-size:18px;font-weight:700;line-height:1.95}
:is(#jamD,#jamB,#jamZ) .jl button,:is(#jamD,#jamB,#jamZ) .dt button{display:inline;min-height:0;font:inherit;border:0;border-radius:8px;background:none;padding:0;margin:0;color:inherit;text-align:start;white-space:nowrap}
:is(#jamD,#jamB,#jamZ) .jl .wk{float:left;color:#7a8a80;width:30px;height:30px;padding:4px;margin-top:2px}
:is(#jamD,#jamB,#jamZ) .jl .wk svg{width:22px;height:22px;display:block}
:is(#jamD,#jamB,#jamZ) .jl .no{color:var(--green)}
:is(#jamD,#jamB,#jamZ) .jl .h{cursor:pointer;border-radius:8px;color:#14532d}
:is(#jamD,#jamB,#jamZ) i.c{font-style:normal;color:#1d4ed8;white-space:nowrap}
:is(#jamD,#jamB,#jamZ) i.m{font-style:normal;font-weight:400;font-size:16px}
:is(#jamD,#jamB,#jamZ) :is(.it,.pb) u{text-decoration:none;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-weight:400;font-size:24px;padding-inline:1px 3px;line-height:1.25}
:is(#jamD,#jamB,#jamZ) .fr,:is(#jamD,#jamB,#jamZ) .pb u.r{color:#c81e1e}
:is(#jamD,#jamB,#jamZ) .dt{font-size:14.5px;line-height:1.75;color:#6b7570;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;cursor:pointer}
:is(#jamD,#jamB,#jamZ) .dt.op{display:block}
:is(#jamD,#jamB,#jamZ) .dt u{font-size:17px}
:is(#jamD,#jamB,#jamZ) :is(.jl,.dt) [aria-expanded=true]{background:#eaf4ee}
:is(#jamD,#jamB,#jamZ) .fl{border:1px solid var(--line);border-radius:12px;padding:6px 10px 12px;margin:4px 0;line-height:2.2}
:is(#jamD,#jamB,#jamZ) .fl i{font-style:normal;color:#b3261e}
:is(#jamD,#jamB,#jamZ) .fl b{color:var(--green);font-size:15px}
#jamX{scroll-margin-top:62px}
#jamD .pn{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}
#jamD .pn button,#jamD .sp button,#jamD .ok button,#jamD .fg button{font:inherit;font-size:13.5px;min-height:36px;padding:3px 4px;border:1px solid #cfe3d6;border-radius:12px;background:#fff;color:#1f5f35}
#jamD .pn button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1.3}#jamD .pn .rmz{background:#fff;border-radius:7px;padding:1px}#jamD .hg button .rmz{width:26px;height:26px}
#jamD .pn button[aria-pressed=true],#jamD .fg button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD #jamO>.ok{margin:6px 2px 0;padding:2px 4px;font-size:14px;background:none}
#jamD .ok button{min-height:36px;padding:2px 12px;margin-inline-start:8px}
#jamD .pb{border:1px solid var(--line);border-radius:14px;padding:8px 10px;margin-bottom:8px;font-size:15px;line-height:1.9}
#jamD .tr+.tr{border-top:1px solid #eef2ef;margin-top:3px;padding-top:3px}
#jamD .pb .op{display:inline-block;margin-inline-end:12px}
#jamD .pb .op small{color:var(--soft)}
#jamD .pb b{color:#14532d}
#jamD .kg{display:grid;grid-template-columns:repeat(2,1fr);gap:3px 8px;line-height:1.55;margin-bottom:5px}
#jamD .kg b,#jamD .kw b{font-size:16px}
#jamD .kg span,#jamD .kw span{color:#111}
#jamD .kg small{font-size:14px}
#jamD .kg i.g{font-style:normal;font-weight:700;color:#8a958f}
#jamD .kw{display:grid;grid-template-columns:repeat(2,1fr);gap:0 8px;font-size:14px;line-height:1.6;border-top:1px solid #eef2ef;padding-top:3px;margin-top:3px}
#jamD .kr{font-size:14.5px;line-height:1.7;border-top:1px solid #eef2ef;padding:2px 0}
#jamD .kr>b:first-child{display:inline-block}
#jamD .kn{font-size:13.5px;line-height:1.65;color:#5b6660;border-top:1px solid #eef2ef;padding-top:3px;margin-top:3px}
#jamD .kt{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:5px}
#jamD .kt button{font:inherit;font-size:15px;min-height:36px;border:1px solid #cfe3d6;border-radius:12px;background:#fff;color:#1f5f35}
#jamD .kt button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .it.sb{border-top:0;padding:0 14px 3px 0}
#jamD .it.sb .jl{font-weight:400}
#jamD .it .dt:empty{display:none}
#jamD .fg{display:grid;grid-template-columns:repeat(3,1fr)}
#jamD .fg{gap:5px}
#jamD .fg+.sp{margin-top:6px}
#jamD .sp{display:flex;justify-content:space-between;align-items:center;gap:8px}
#jamD .sp button{min-width:84px;font-size:15px}
#jamD .sp button:disabled{opacity:.35}
#jamD .pb .bt{text-align:center;margin-top:4px}
#jamD .mz{display:flex;flex-wrap:wrap;gap:4px 18px;justify-content:space-between;border:1px solid #cfe3d6;border-radius:12px;padding:7px 12px;margin-top:10px;font-size:15px;color:#14532d}
#jamD .er{color:#b3261e}
:is(#jamD,#jamB,#jamZ) .rv{font-size:13px;color:#8a5a00;border:1px solid #e7cf9b;border-radius:9px;padding:1px 7px;white-space:nowrap}
:is(#jamD,#jamB,#jamZ) .ev,#jamD .fl{scroll-margin:120px 0 12px}
:is(#jamD,#jamB,#jamZ) .ev{border-inline-start:3px solid var(--green);padding:4px 10px;font-size:15px;line-height:1.8}
:is(#jamD,#jamB,#jamZ) .ev .bt{margin-top:6px;font-size:17px;line-height:2;text-align:center}
:is(#jamD,#jamB,#jamZ) .ev .bt small{display:block;color:var(--soft);font-size:13px;line-height:1.5}
:is(#jamD,#jamB,#jamZ) .ev .shb{font:inherit;font-size:14px;line-height:1.5;min-height:32px;padding:2px 12px;margin:0;margin-inline-start:10px;border:1px solid #cfe3d6;border-radius:16px;background:#fff;color:#1f5f35}
:is(#jamD,#jamB,#jamZ) .ev bayt-sharh{text-align:start;font-size:15px}
:is(#jamD,#jamB,#jamZ) .ev .lo+.lo,:is(#jamD,#jamB,#jamZ) .ev .bt+.lo{border-top:1px solid var(--line);margin-top:6px;padding-top:4px}
:is(#jamD,#jamB,#jamZ) .nt{font-size:14px;color:var(--soft);line-height:1.8;margin-top:14px}
:is(#jamD,#jamB,#jamRt,#jamW,#jamZ,#jamBk) button.rj{display:inline-flex;align-items:center;gap:3px;flex:none;font:inherit;font-size:15px;font-weight:700;min-height:40px;padding:3px 11px 3px 12px;padding-inline:7px 12px;border:1px solid #9fc7ae;border-radius:12px;background:#eaf4ee;color:#14532d;white-space:nowrap}
#jamRt{position:fixed;inset-inline:0;bottom:var(--bbh,0px);height:44px;box-sizing:border-box;z-index:21;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:2px 10px;direction:rtl}
#jamRt .x{font:inherit;font-size:15px;min-height:38px;padding:2px 14px;border:1px solid #cfe3d6;border-radius:12px;background:#fff;color:#1f5f35}#jamRt button.rj{min-height:38px}
body.calm #jamRt{bottom:env(safe-area-inset-bottom)}body.calm.jamrt #pslide{visibility:hidden}body.live #jamRt,body.jamon #jamRt{display:none}body.live.jamrt #pslide{visibility:visible}
#jamB .h2{padding-top:0}#jamB .hd b{flex:1}#jamB .h2 .sg{max-width:none}
#jamD .top{display:flex;align-items:center;gap:8px}#jamD .top b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}#jamD .top .mv{display:inline-flex;align-items:center;justify-content:center;width:42px;padding:0!important}#jamD .top .mv svg{width:22px;height:22px}#jamD .top .hmb[aria-expanded=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .top .tk{display:flex;gap:6px}
#jamD .top b,#jamD .top .tk button{white-space:nowrap}
@media(max-width:440px){#jamD .top{padding-inline:10px;gap:6px}#jamD .top b{font-size:16px}#jamD .top .tk{gap:4px}#jamD .top .tk button{padding-inline:9px;font-size:14px}}
#jamB{position:fixed;left:0;right:0;bottom:0;z-index:30;background:#fff;color:var(--ink);border-top:1px solid var(--line);box-shadow:0 -4px 18px rgba(0,0,0,.10);border-radius:16px 16px 0 0;max-height:46vh;max-height:46dvh;display:flex;flex-direction:column;direction:rtl;padding-bottom:env(safe-area-inset-bottom)}
#jamB .hd{display:flex;align-items:center;gap:8px;padding:7px 12px;font-size:15px}
#jamB .hd b{color:var(--green);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#jamB .hd .tx{flex:1;color:var(--soft);font-size:14.5px;line-height:1.6}
#jamB .hd .tx i{font-style:normal;color:#b3261e}
#jamB .hd .sg{flex:1;max-width:260px;margin-inline-start:auto}
#jamB .hd .sg button{font:inherit;font-size:14px;min-height:36px;padding:2px;background:#fff;color:#1f5f35}
#jamB .hd .sg button[aria-pressed=true]{background:var(--green);color:#fff}
#jamB .hd .x{font:inherit;font-size:15px;min-height:36px;padding:2px 12px;border:1px solid #cfe3d6;border-radius:18px;background:#fff;color:#1f5f35;white-space:nowrap}
#jamB .bd{overflow-y:auto;overscroll-behavior:contain;padding:0 12px 12px;border-top:1px solid var(--line)}
#jamB .bd>.it:first-child{border-top:0}
#jamB .wl{font-size:15px;line-height:1.75;padding:5px 0 7px}
#jamB .wl b{color:var(--green)}
#jamB .wl .q{color:#b3261e;font-size:22px;line-height:1.9}
body.jamon .dock{display:none!important}
body.jamon #page{transition:transform .18s ease-out!important}
@media(min-width:900px){#jamB{top:0;right:auto;width:min(420px,38vw);max-height:none;border-radius:0;border-top:0;border-inline-end:0;border-right:1px solid var(--line);box-shadow:none}#jamB .bd{flex:1}}
@media(prefers-reduced-motion:reduce){body.jamon #page{transition:none!important}}`; document.head.appendChild(e); }

function dlg(){ let d=document.getElementById('jamD'); if(d) return d; try{ window.Adawat&&Adawat.style(); }catch(e){} css();
  d=document.createElement('dialog'); d.id='jamD'; d.className='idx wd adw'; d.setAttribute('aria-label','جمع القراءات');
  d.innerHTML='<div class="top"><button class="rj">'+RJS+'رجوع</button><b>جمع القراءات</b><span class="tk"><button class="hmb" aria-expanded="false">الأقسام</button><button class="mv" aria-label="المصحف مع الجمع" title="المصحف مع الجمع">'+Rmz.svg('pages',null,24)+'</button><button class="x">إغلاق</button></span></div><div class="bd"><div class="hg" id="jamG"></div><div class="qw"><textarea id="jamQ" rows="1" dir="rtl" enterkeyhint="done" placeholder="اكتب المقطع الذي تريد جمعه، ولو بلا تشكيل" aria-label="اكتب المقطع الذي تريد جمعه، ولو بلا تشكيل" autocomplete="off" autocorrect="off" spellcheck="false"></textarea><button id="jamQx" aria-label="مسح المكتوب" hidden>✕</button></div><div id="jamH"></div><div class="stp" id="jamW1"></div><div class="jr sg" id="jamM"></div><div class="jr" id="jamR"></div><div id="jamP"></div><div class="ps q" id="jamT"></div><div id="jamO"></div></div>';
  d.querySelector('.x').onclick=out; d.querySelector('.rj').onclick=back; d.querySelector('.hmb').onclick=()=>act('h',()=>home(!d.classList.contains('hm'))); d.querySelector('.mv').onclick=toMJ; document.body.appendChild(d);
  let tm=0; const Q=d.querySelector('#jamQ'); Q.oninput=()=>{ clearTimeout(tm); grow(); tm=setTimeout(()=>act('w',typed),140); }; Q.onfocus=()=>setTimeout(()=>{ try{ JamFind.index('n',C().ayat()); }catch(e){} },60);
  Q.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); clearTimeout(tm); act('w',typed); const b=d.querySelector('#jamH [data-nx]'); if(b&&!FT.length) b.click(); Q.blur(); } };
  d.querySelector('#jamQx').onclick=()=>{ Q.value=''; FT=[]; NXT=[]; grow(); d.querySelector('#jamH').innerHTML=''; Q.focus(); };
  d.addEventListener('click',clickA); d.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches('span[data-f]')){ e.preventDefault(); e.target.click(); } }); return d; }

/* الرجوع (طلبه ٢٥ ديسمبر ٢٠٢٦: «في جمع القراءات لما أتوسع مبعرفش ارجع للإعدادات»). «رجوع» يمينًا يرد الخطوة الأخيرة: مقطعًا أو جدولًا أو قسمًا أو تفصيلًا،
   ثم يرد إلى حيث فُتح الجمع. و«إغلاق» يسارًا يخرج إليه مرة واحدة. وزر الهاتف يضغط «رجوع» نفسه (Win في ui2.js) */
const RT=[]; let RK='', FROM=null, MB=null;
const opened=()=>[...dlg().querySelectorAll('.it')].flatMap(i=>{ const e=i.querySelector('.ev:not(.evs),.fl'), b=e&&e._b; return b?[i.dataset.n+':'+[...i.querySelectorAll('[data-z],[data-f]')].indexOf(b)]:[]; });
const SKS=['s','a1','w1','a2','w2','m','f','pn','ev','st','way','kt','pls','svp'];
const snap=()=>{ const d=dlg(), o={S:{},pick,grp,pend:pend?{a:pend.a,w:pend.w}:false,hm:d.classList.contains('hm'),x:opened(),q:d.querySelector('#jamQ').value,top:d.scrollTop}; SKS.forEach(k=>o.S[k]=S[k]); return o; };
const keyOf=o=>JSON.stringify([SKS.map(k=>o.S[k]||0),o.S.w2==null,o.pick,o.pick?o.grp:0,o.pend,o.hm,o.x]);
// ما تتابع من نوع واحد (كتابة، تنقل بين الجداول) خطوة واحدة، وما أغلقه بيده لا يعود
function act(kind,fn){ const s=snap(); fn(); if(!dlg().open) return; const k=keyOf(snap()), L=RT[RT.length-1]; if(k===keyOf(s)) return; if(L&&!L.ret&&keyOf(L)===k){ RT.pop(); RK=''; return; } if(kind&&kind===RK&&L) return; RT.push(s); if(RT.length>40) RT.shift(); RK=kind; }
function restore(o){ Object.assign(S,o.S); pick=o.pick; grp=o.grp; pend=false; FT=[]; NXT=[]; home(o.hm); field(o.q); dlg().querySelector('#jamH').innerHTML=''; saveAt(); if(window.JamListen) JamListen.changed();
  draw().then(()=>{ const d=dlg(); if(S.pls) plsH(); if(o.pend){ const b=d.querySelector('#jamT [data-w="'+o.pend.a+':'+o.pend.w+'"]'); if(b) click({target:b}); } o.x.forEach(v=>{ const [n,j]=v.split(':'), i=d.querySelector('.it[data-n="'+n+'"]'), b=i&&i.querySelectorAll('[data-z],[data-f]')[+j]; if(b) click({target:b}); }); d.scrollTop=o.top; }); }
function back(){ RK=''; const k=keyOf(snap()); let o; while((o=RT.pop())&&!o.ret&&keyOf(o)===k); if(!o){ out(); return; } restore(o); if(o.ret) setTimeout(o.ret,0); }
function comeFrom(f){ if(!f) return; if(f.fn){ f.fn(); return; } const e=f.el; if(!e||!e.isConnected||e.open) return; try{ e.showModal(); }catch(x){ return; } if(e.id==='toolsD'&&e.classList.contains('tgs')){ const s=document.getElementById('setD'); if(s) s.open=true; } }
/* «إغلاق» (x) goes to the page, as in every window opened from the settings; «رجوع» goes back to them */
function out(x){ const f=FROM, d=dlg(), in0=d.open||MJ.active(); if(in0){ FROM=null; MB=null; RT.length=0; RK=''; } ['jamZ','jamW','jamBk'].forEach(i=>{ const e=document.getElementById(i); if(e&&e.open) e.close(); }); MJ.off(); if(d.open) d.close(); if(in0&&!(x&&f&&f.el&&f.el.id==='toolsD')) comeFrom(f); }
// من الاختبار إلى جمع الآية، و«رجوع» يعيده إلى سؤاله
function visit(o,ret){ if(!dlg().open){ open(o,{fn:ret}); return; } const s=snap(); s.ret=ret; RT.push(s); RK=''; S.pn=''; home(false); set(o); dlg().scrollTop=0; }
function toMJ(){ MB=snap(); dlg().close(); MJ.on({s:S.s,a:S.a1}); }
function fromMJ(){ const o=MB; MB=null; MJ.off(); if(!o){ out(); return; } reShow(); restore(o); }
function reShow(){ const d=dlg(), h=d.scrollTop; try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } return h; }
// خرج من الجمع إلى صفحة المصحف: شريط في مكان شريط التنقل يعيده، ويختفي في أثناء التلاوة
let RB=null; function ret(on){ if(RB){ const b=RB; RB=null; b.remove(); document.body.classList.remove('jamrt'); if(window.Win) Win.gone(b); } if(!on) return; const h=dlg().scrollTop, b=RB=document.createElement('div'); b.id='jamRt'; b.innerHTML='<button class="rj">'+RJS+'رجوع إلى الجمع</button><button class="x">إغلاق</button>'; document.body.append(b); document.body.classList.add('jamrt');
  const go=()=>{ if(C().isLive&&C().isLive()){ const f=document.getElementById('fab'); if(f) f.click(); if(window.Win) Win.add(b,go); return; } ret(0); reShow(); if(MB){ const o=MB; MB=null; restore(o); } else dlg().scrollTop=h; }, [r,x]=b.querySelectorAll('button'); r.onclick=go; x.onclick=()=>{ ret(0); RT.length=0; FROM=null; }; if(window.Win) Win.add(b,go); }
const kindOf=x=>x.st!=null||x.nx!=null?'w':x.pn==='ev'?'e':x.pn||x.sp!=null||x.kt!=null||x.svp!=null?'p':x.pk||x.g!=null||x.v?'k':x.m!=null?'m':x.ft!=null?'n':x.w?'s':x.f!=null||x.z!=null?'x':'';
function clickA(e){ const b=e.target.closest('button,[data-w],[data-f]'); if(!b){ click(e); return; } act(kindOf(b.dataset),()=>click(e)); }
/* المقطع المكتوب يُجمع في أثناء كتابته: كل كلمة تتم تزيد في المقطع، والوقف على آخر كلمة كُتبت. ما لم تتم كلمته الأخيرة جُمع ما قبلها وعُرض إتمامها */
let FT=[], NXT=[], WHO=null;
const same=(a,b)=>a.s===b.s&&a.a1===b.a1&&a.w1===b.w1&&a.a2===b.a2&&(a.w2==null?-1:a.w2)===(b.w2==null?-1:b.w2);
function grow(){ const q=dlg().querySelector('#jamQ'); q.style.height='auto'; q.style.height=Math.min(140,q.scrollHeight+2)+'px'; dlg().querySelector('#jamQx').hidden=!q.value; }
const field=x=>{ dlg().querySelector('#jamQ').value=x; grow(); };
function near(L){ const P=C().ayahsOfPage(C().page()); return L.find(o=>same(o,S))||L.find(o=>o.s===S.s&&o.a1===S.a1&&o.w1===S.w1)||L.find(o=>P.some(p=>p.s===o.s&&p.a===o.a1))||L[0]; }
function typed(){ const d=dlg(), v=d.querySelector('#jamQ').value.trim(), H=d.querySelector('#jamH'); FT=[]; NXT=[]; if(!v){ H.innerHTML=''; return; }
  const ref=/[0-9٠-٩]/.test(v)&&!/[\u064B-\u0652]/.test(v)?Adawat.parseRef(v):null, ra=ref&&A(ref.s,ref.a); if(ra){ H.innerHTML=''; const o={s:ra.s,a1:ra.a,w1:0,a2:ra.a,w2:null}; if(!same(o,S)) set(o,1); return; }
  if(ref&&(nAy(ref.s)||ref.s>114)){ H.innerHTML='<div class="nx">'+(ref.s>114?'عدد سور القرآن ١١٤':'عدد آيات سورة '+esc(sura(ref.s))+' '+AR(nAy(ref.s))+HN(ref.s,nAy(ref.s)))+'، والمعروض آخر مقطع صحيح.</div>'; return; }
  const r=JamFind.find(v,C().ayat()); FT=r.at; NXT=r.next.slice(0,4); let h='';
  if(FT.length){ const o=near(FT); if(!same(o,S)) set(o,1); }
  else if(NXT.length){ const L=[].concat(...r.next.map(x=>x.at)); if(L.length){ const o=near(L); if(!same(o,S)) set(o,1); } h='<div class="nx">'+NXT.map((x,i)=>'<button data-nx="'+i+'">إتمام: <u>'+esc(x.t)+'</u></button>').join('')+'</div>'; }
  else if(r.two) h='<div class="nx">المقطع لا يتجاوز السورة، والمعروض آخر مقطع صحيح.</div>';
  else { const s=Adawat.parseRef(v), a=s&&A(s.s,s.a); h=a?'<div class="nx"><button data-rf="'+a.s+':'+a.a+'">سورة '+esc(sura(a.s))+'، الآية '+AR(a.a)+HN(a.s,a.a)+'</button></div>':'<div class="nx">لم أجد هذا النص في المصحف، والمعروض آخر مقطع صحيح.</div>'; }
  H.innerHTML=h; }
const plain=o=>words(o).map(x=>x.t.replace(/[\u06D6-\u06DC\u06DE\u06E9]/g,'')).join(' ');
// زد كلمة أو انقص كلمة من آخر المقطع
function lastW(){ return S.w2==null?W(A(S.s,S.a2)).length-1:S.w2; }
function nextW(){ const w=lastW(), L=W(A(S.s,S.a2)); if(w+1<L.length) return {a2:S.a2,w2:w+2===L.length?null:w+1,t:L[w+1]}; const n=A(S.s,S.a2+1); if(!n) return null; const M=W(n); return {a2:n.a,w2:M.length===1?null:0,t:M[0]}; }
function prevW(){ if(S.a1===S.a2&&lastW()<=S.w1) return null; const w=lastW(); if(w>0) return {a2:S.a2,w2:w-1}; return {a2:S.a2-1,w2:null}; }
function step(k){ const o=k>0?nextW():prevW(); if(!o) return; const f=dlg().querySelector('#jamQ').value.trim(); dlg().querySelector('#jamH').innerHTML=''; set({a2:o.a2,w2:o.w2},1); if(f){ field(plain(S)); FT=[]; } }
// المقاطع المحفوظة على الجهاز
const SK='mus.jamSv'; const svL=()=>{ try{ const l=JSON.parse(localStorage.getItem(SK)); return Array.isArray(l)?l.filter(x=>x&&A(x.s,x.a1)&&A(x.s,x.a2)):[]; }catch(e){ return []; } };
const svI=l=>l.findIndex(x=>same(x,S)&&x.m===S.m&&(x.f||0)===S.f);
function save(){ const l=svL(), i=svI(l); if(i>=0) l.splice(i,1); else l.unshift({s:S.s,a1:S.a1,w1:S.w1,a2:S.a2,w2:S.w2,m:S.m,f:S.f}); try{ localStorage.setItem(SK,JSON.stringify(l.slice(0,200))); }catch(e){} steps(); bar2(); }
function svH(){ const l=svL(), n=8, p=Math.min(S.svp||0,Math.max(0,Math.ceil(l.length/n)-1)); if(!l.length) return 'لا مقاطع محفوظة بعد. اضغط «احفظ» ليُحفظ المقطع الذي أمامك على هذا الجهاز.';
  return l.slice(p*n,p*n+n).map((x,j)=>'<div class="sv"><button class="o" data-so="'+(p*n+j)+'"><span>'+esc(short(words(x).map(q=>q.t)))+'</span></button><small>'+esc(sura(x.s))+' '+AR(x.a1)+(x.a2!==x.a1?'–'+AR(x.a2):'')+(HN(x.s,x.a1)||HN(x.s,x.a2))+'، '+(x.m===KUB?'الكبرى':x.m===SEVEN?'السبع':'الصغرى')+(x.f?'، رواة مختارون':'')+'</small><button data-sx="'+(p*n+j)+'" aria-label="حذف من المحفوظ">✕</button></div>').join('')
    +(l.length>n?'<div class="sp"><button data-svp="'+(p-1)+'"'+(p?'':' disabled')+'>السابق</button><span>'+AR(p+1)+' من '+AR(Math.ceil(l.length/n))+'</span><button data-svp="'+(p+1)+'"'+((p+1)*n<l.length?'':' disabled')+'>التالي</button></div>':''); }
function steps(){ const e=dlg().querySelector('#jamW1'), n=nextW(), l=svL(); if(!e) return; e.innerHTML='<button data-st="-1"'+(prevW()?'':' disabled')+'>− كلمة</button><button class="pl" data-st="1"'+(n?'':' disabled')+'>+ '+(n?'<u>'+esc(n.t)+'</u>':'كلمة')+'</button><button data-save="1" aria-pressed="'+(svI(l)>=0)+'">'+(svI(l)>=0?'محفوظ ✓':'احفظ')+'</button><button data-pn="sv" aria-pressed="'+(S.pn==='sv')+'">المحفوظ'+(l.length?' '+AR(l.length):'')+'</button>'; }
/* أقسام الجمع كلها في شاشة واحدة */
const HM=()=>[['0','جمع العشر الصغرى','الشاطبية والدرة، عشرون راويًا','jam'],['-1','جمع العشر الكبرى','طيبة النشر بتحريراتها، من طرق الرواة','jam'],['mv','المصحف مع الجمع','تلمس الآية فيظهر جمعها، صغرى وكبرى','pages'],
 ['rw','مصحف الرواية','لكل راوٍ مصحفه','riwaya'],['k','مفتاح الرموز','رموز القراء والأحكام ومعانيها','key'],['mt','المتون','الشاطبية والدرة والطيبة وغيرها','mutun'],
 ['bk','كتب الجمع','صفحاتها المصوّرة عند الآية','library'],['wy','طرق الجمع','الشام ومصر والمغرب وغيرها','ways'],['ls','اسمع الجمع','ختمة الشيخ فايق البصري بالعشر الصغرى','sound'],
 ['mc','التصحيح الصوتي','اقرأ من المصحف ويُصحَّح لك','mic'],['sv','المقاطع المحفوظة',svL().length?cnt(svL().length,['مقطع واحد','مقطعان','مقاطع','مقطعًا','مقطع']):'لا شيء بعد','marks'],['tz','اختبر نفسك','أسئلة في القراءات من هذه الآية وغيرها','test']];
function home(on){ const d=dlg(); d.classList.toggle('hm',!!on); const b=d.querySelector('.hmb'); b.setAttribute('aria-expanded',!!on); if(on) d.querySelector('#jamG').innerHTML=HM().map(x=>'<button data-hm="'+x[0]+'">'+Rmz.chip(x[3],null,38)+'<span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></button>').join(''); d.scrollTop=0; }
function goHm(k){ const d=dlg(), pg=()=>{ const a=A(S.s,S.a1), p=a&&C().pageOf(a); if(p&&p!==C().page()) C().go(p); };
  if(k==='tz'){ JamQuiz.open(S.s,S.a1); return; } if(k==='bk'){ JamBooks.open(S.s,S.a1,S.m); return; } if(k==='wy'){ JamWays.open(S.way||'safaqusi'); return; } if(k==='mt'){ if(window.Mutun) Mutun.open(); return; }
  if(k==='mv'){ toMJ(); return; } if(k==='mc'){ ret(1); d.close(); pg(); if(window.UI2) UI2.show(); return; }
  if(k==='rw'){ pg(); const b=document.getElementById('mbM'), D=document.getElementById('musD'); if(!b||!D) return; let c=0; const tap=e=>{ const q=e.target.closest&&e.target.closest('button'); if(q&&q.id!=='musClose') c=1; }; D.addEventListener('click',tap,true); D.addEventListener('close',()=>{ D.removeEventListener('click',tap,true); if(c&&d.open){ ret(1); d.close(); } },{once:true}); b.click(); return; }   // إن اختار مصحفًا رآه، وإلا عاد إلى الأقسام
  home(false); if(k==='0'||k==='-1'){ set({m:+k},1); } else if(k==='ls'){ if(S.m) set({m:0},1); const e=d.querySelector('#jamS'); if(e) try{ e.scrollIntoView({block:'center'}); }catch(x){} } else { S.pn=k; S.svp=0; steps(); bar2(); keyB(); const e=d.querySelector('#jamX'); if(e) try{ e.scrollIntoView({block:'start'}); }catch(x){} } }
const short=L=>L.length>14?L.slice(0,14).join(' ')+' …':L.join(' ');

function words(o){ const out=[]; for(let a=o.a1;a<=o.a2;a++){ const L=W(A(o.s,a)); L.forEach((t,w)=>{ if(a===o.a1&&w<o.w1||a===o.a2&&o.w2!=null&&w>o.w2) return; out.push({s:o.s,a,w,t}); }); } return out; }
function set(o,keep){ Object.assign(S,o); pend=false; pick=''; S.st=0; S.pls=0; if(!keep&&!(Object.keys(o).length===1&&o.m!=null)&&Object.keys(o).length){ FT=[]; field(''); dlg().querySelector('#jamH').innerHTML=''; } draw(); if(window.JamListen) JamListen.changed(); saveAt(); }
function saveAt(){ try{ localStorage.setItem('mus.jam',JSON.stringify({s:S.s,a1:S.a1,w1:S.w1,a2:S.a2,w2:S.w2,m:S.m})); }catch(e){} }

function head(){ const d=dlg(), whole=S.w1===0&&S.w2==null; steps();
  d.querySelector('#jamR').innerHTML=[['s','سورة '+sura(S.s)],['a1',(S.a1===S.a2?'الآية ':'من الآية ')+AR(S.a1)],['a2','إلى '+AR(S.a2)+(HN(S.s,S.a1)||HN(S.s,S.a2))]].map(([k,t])=>'<button data-pk="'+k+'" aria-expanded="'+(pick===k)+'">'+esc(t)+'</button>').join('')
    +(whole?'':'<button data-all="1">الآية كاملة</button>')+'';
  d.querySelector('#jamM').innerHTML='<button data-m="0" aria-pressed="'+(S.m===0)+'">العشر الصغرى</button><button data-m="'+KUB+'" aria-pressed="'+kub()+'">العشر الكبرى</button><button data-m="'+SEVEN+'" aria-pressed="'+(S.m===SEVEN)+'">السبع</button>';
  const P=d.querySelector('#jamP'); if(!pick){ P.innerHTML=''; } else {
    const isS=pick==='s', N=isS?114:nAy(S.s), st=isS?10:20, cur=S[pick], g=grp<0?Math.floor((cur-1)/st):grp; let h='<div class="jp">';
    if(N>st){ h+='<div class="g">'; for(let i=0;i*st<N;i++) h+='<button data-g="'+i+'" aria-pressed="'+(i===g)+'">'+AR(i*st+1)+'–'+AR(Math.min(N,(i+1)*st))+'</button>'; h+='</div>'; }
    h+='<div class="g'+(isS?'':' n')+'">'; for(let i=g*st+1;i<=Math.min(N,(g+1)*st);i++) if(isS||pick==='a1'||i>=S.a1&&i<S.a1+10) h+='<button data-v="'+i+'" aria-pressed="'+(i===cur)+'">'+(isS?esc(sura(i)):AR(i))+'</button>'; P.innerHTML=h+'</div></div>'; }
  let h=''; for(let a=S.a1;a<=S.a2;a++) W(A(S.s,a)).forEach((t,w)=>{ const on=!(a===S.a1&&w<S.w1||a===S.a2&&S.w2!=null&&w>S.w2); h+='<span data-w="'+a+':'+w+'"'+(on?' class="on"':'')+'>'+esc(t)+'</span> '; });
  d.querySelector('#jamT').innerHTML='﴿ '+h+'﴾'; }

const NM=m=>K.names(m,SYS()), Y=()=>window.JamSym;
const PRE={hwq:'وقف حمزة: ',hw:'وقفًا: ',ha_sakt:''};
const msk=it=>{ let m=0; it.m.forEach(x=>m|=1<<x.r); return m; }, pop=m=>{ let n=0; for(;m;m&=m-1) n++; return n; };
const syms=(m,flat)=>Y().sym(m,kub(),flat).join(' ');
const WK='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="1.6" fill="currentColor"/><path d="M12.5 8.5 11 14l3 3 1 4M11 14l-2 3-3 3M12.5 8.5 9 10l-1 3M12.5 8.5l2 3 3 1"/></svg>';
/* سطر البند على طريقة أهل الجمع: (موضع البدء) القارئ (رمز الحكم) الكلمة ومعه من وافقه، وتحته كل ما خالف فيه حفصًا في الوجه كله */
const VW=()=>R.view||R.items;
function itemsH(){ if(R.view) return viewH(); let h=''; const wd=(L,n)=>{ const o=[]; L.forEach(w=>{ const p=o.find(x=>x.t===w.t); if(p) p.z=p.z.concat(w.z); else o.push({t:w.t,z:w.z.slice()}); }); return o.map(w=>'<button data-z="'+w.z.join()+'" data-n="'+n+'" aria-expanded="false"><u>'+esc(w.t)+'</u></button>'); };
  R.items.forEach((it,n)=>{ const T=it.T=JamRender(R.words.map(x=>x.t),R.loci,it.p), l=Y().line(R,it,T), y=Y().sym(msk(it),kub()); it.G=l.G;
    h+='<div class="it" data-n="'+n+'"><div class="jl"><button class="wk" data-f="'+n+'" aria-label="كيف تصل إلى هذا البند، وقراءته كاملة">'+WK+'</button><span class="no">'+AR(it.n)+'.</span> <button data-f="'+n+'">(<u>'+esc(R.words[it.from].t)+'</u>)</button> <span class="h" role="button" tabindex="0" data-f="'+n+'" aria-expanded="false">'+esc(y[0])+'</span>'+(l.free.length?' <i class="c">('+l.free.join(' - ')+')</i>':'')
      +l.L.map(g=>(g.c.length?' <i class="c">('+esc(g.c.join('، '))+')</i>':'')+' '+(g.f?'<span class="fr">- '+wd(g.w,n).join('، ')+'</span>':wd(g.w,n).join('، '))).join('')
      +(y.length>1?' <i class="m">ومعه</i> <span class="h" role="button" tabindex="0" data-f="'+n+'" aria-expanded="false">'+esc(y.slice(1).join(' '))+'</span>':'')
      +'</div><div class="dt">المتحقق: '+(l.G.length?l.G.map(g=>g.c==='-'?'<span class="fr">- '+wd(g.w,n)[0]+'</span>':esc(g.c)+' ('+wd(g.w,n).join(' و')+')').join(' | '):'—')+(it.dq.length?' | اختلف فيه المحررون':'')+(it.rv?' <span class="rv">للمراجعة</span>':'')+'</div></div>'; });
  return h; }
// بنود الجمع بالحرف والجمع المركّب: كل بند ما يُقرأ في موضعه وحده، ثم من قرأ به
function viewH(){ let h=''; const kb=kub(); R.view.forEach((it,n)=>{ const T=it.T=JamRender(R.words.map(x=>x.t),R.loci,it.p), l=Y().line(R,it,T); it.G=l.G; const red={}, fr={}; l.G.forEach(g=>g.w.forEach(w=>{ red[w.i]=(red[w.i]||[]).concat(w.z); if(g.c==='-') fr[w.i]=1; }));
    const tx=[]; for(let i=it.from;i<(it.to==null?R.words.length:it.to);i++) if(T[i]) tx.push(red[i]?'<button data-z="'+red[i].join()+'" data-n="'+n+'" aria-expanded="false"><u'+(fr[i]?' class="fr"':'')+'>'+esc(T[i])+'</u></button>':'<u>'+esc(T[i])+'</u>');
    let c=l.G.filter(g=>g.w.some(w=>w.i>=it.from)).map(g=>g.c).filter(x=>x!=='-'); if(!c.length&&it.to!=null) R.loci.forEach((q,z)=>{ if(q.t.k==='sakta'&&q.i>=it.at0&&q.i<it.to&&/^السكت/.test(it.p[z]?q.t.o[it.p[z]-1][0]:q.t.d)) c=['سكت']; });
    h+='<div class="it'+(it.sub?' sb':'')+'" data-n="'+n+'"><div class="jl">'+(it.sub?'<span class="no">ومعه:</span> ':'<span class="no">'+AR(it.n)+'.</span> ')+(it.from?'… ':'')+tx.join(' ')+' '+(c.length?'<i class="c">('+esc(c.join('، '))+')</i> ':'')+'<span class="h" role="button" tabindex="0" data-f="'+n+'" aria-expanded="false">'+esc(syms(msk(it)))+'</span></div><div class="dt"></div></div>'; });
  return h; }
// من تعدّد وجهه في أكثر من موضع لا يُخلط بين وجهيه
function twin(){ const P=window.JamGather.spots(R), c={}; R.items.forEach(it=>it.m.forEach(x=>{ const o=c[x.r]=c[x.r]||P.map(()=>new Set()); P.forEach((g,j)=>o[j].add(g.z.map(z=>it.p[z]).join())); })); let m=0; for(const r in c) if(c[r].filter(x=>x.size>1).length>1) m|=1<<r; return m; }
const WN={sham:'الشام، بالوقف',misr:'مصر، بالحرف',jazari:'ابن الجزري، المركّب',aya:'بالآية'};
function way(k){ const d0=dlg(); if(d0.open){ act('',()=>way0(k)); return; } way0(k); }
function way0(k){ S.way=WN[k]?k:''; S.pn=''; try{ localStorage.setItem('mus.jamWay',S.way); }catch(e){} const d=dlg(); if(!d.open) open(); if(k==='aya') set({w1:0,w2:null}); else set({}); d.scrollTop=0; }
const MASK=()=>LIM()===SYS().ALL?0:LIM();
// الميزان: رواة كل بند يُقرؤون من رموزه المكتوبة، وأوجه الجدول تُعدّ من البيانات عدًّا مستقلًّا (JamMizan)
function weigh(D){ const kb=kub(), z=JamMizan.weigh(D,R.words,MASK(),SYS(),R.loci,R.items.map(it=>({p:it.p,m:Y().unsym(Y().sym(msk(it),kb),kb)}))); if(!R.ok||z.readers!==pop(LIM())) z.ok=false; return z; }
// من قرأ بكل خيار في كل موضع، من البنود نفسها
function opts(){ return R.loci.map((l,z)=>{ const o={}; R.items.forEach(it=>o[it.p[z]]=(o[it.p[z]]||0)|msk(it)); return o; }); }
function panel(){ const p=S.pn; if(!p||!R) return ''; const O=opts(), t=x=>R.words[x].t; let h='';
  const tb=(H,L)=>'<table class="jt"><tr>'+H.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+L.map(g=>g.r.map((r,i)=>'<tr'+(i===g.r.length-1?' class="l"':'')+'>'+(i?'':'<td rowspan="'+g.r.length+'">'+g.h+'</td>')+'<td>'+r[0]+'</td><td class="r">'+r[1]+'</td></tr>').join('')).join('')+'</table>';
  if(p==='f'){ const L=[]; R.loci.forEach((l,z)=>{ if(l.t.k!=='f') return; L.push({h:'<u>'+esc(t(l.i))+'</u>',r:Object.keys(O[z]).map(k=>{ const o=+k?l.t.o[k-1]:[l.t.d,0,l.t.D], b=+k===R.base[z], it=R.items.find(i=>i.p[z]===+k); let w=o[2]||(b?t(l.i):it.T[l.i]); if(!b&&w===t(l.i)) w=/[\u064B-\u0652].*[\u064B-\u0652]/.test(o[0]||'')&&/[\u0621-\u064A][\u064B-\u0652]/.test((o[0]||'').slice(0,3))?o[0]:''; return [(w?'<u'+(b?'':' class="r"')+'>'+esc(w)+'</u>':'')+((!w||/اختلاس|إشمام/.test(o[0]||''))&&o[0]?' <small>'+esc(o[0])+'</small>':''),syms(O[z][k],1)]; })}); }); return L.length?tb(['الكلمة','القراءة','القراء'],L):'لا خلاف في فرش هذا المقطع.'; }
  if(p==='r'){ const G=[]; R.loci.forEach((l,z)=>{ if(l.t.k==='f') return; const s=Object.keys(O[z]).map(k=>{ const a=(+k?l.t.o[k-1][0]:l.t.d)||''; return {a,c:Y().code(l.t.k,a)[0],m:O[z][k]}; }).filter(x=>x.a), id=JSON.stringify(s), g=G.find(x=>x.id===id); if(g){ if(!g.w.includes(l.i)) g.w.push(l.i); } else G.push({id,s,w:[l.i]}); });
    return G.length?tb(['الكلمة','الحكم','القراء'],G.map(g=>({h:g.w.slice(0,8).map(i=>'<u>'+esc(t(i))+'</u>').join('<br>')+(g.w.length>8?'<br><small>و'+cnt(g.w.length-8,['موضع آخر','موضعان آخران','مواضع أخرى','موضعًا آخر','موضع آخر'])+'</small>':''),r:g.s.map(x=>['<i class="c">('+esc(x.c)+')</i> <small>'+esc(x.a)+'</small>',syms(x.m,1)])}))):'لا خلاف في أحكام هذا المقطع.'; }
  // قائمة الأوجه: لكل راوٍ عدد أوجهه، وفي أي بند كل وجه
  if(p==='w'){ const G={}; for(let r=0;r<SYS().N;r++){ const L=R.items.map(i=>[i.n,(i.m.find(x=>x.r===r)||{}).d]).filter(x=>x[1]), k=JSON.stringify(L); if(L.length) (G[k]=G[k]||{L,m:0}).m|=1<<r; } return '<table class="jt"><tr><th>القارئ</th><th>البند</th><th>وجهه فيه</th></tr>'+Object.keys(G).map(k=>{ const g=G[k]; return g.L.map((x,i)=>'<tr'+(i===g.L.length-1?' class="l"':'')+'>'+(i?'':'<td class="r" rowspan="'+g.L.length+'">'+syms(g.m,1)+(g.L.length>1?'<br><small>'+cnt(g.L.length,WAJH)+'</small>':'')+'</td>')+'<td>'+AR(x[0])+'</td><td>'+(g.L.length>1?esc(x[1].join('، '))||'—':'وجه واحد')+'</td></tr>').join(''); }).join('')+'</table>'; }
  if(p==='st'){ const N=R.items.length, n=Math.max(0,Math.min(S.st||0,N-1)), it=R.items[n]; let left=0; R.items.slice(n+1).forEach(x=>left|=msk(x)); const end=msk(it)&~left; if(!it.G) itemsH();
    return '<div class="sp"><button data-sp="'+(n-1)+'"'+(n?'':' disabled')+'>السابق</button><span>البند '+AR(n+1)+' من '+AR(N)+'</span><button data-sp="'+(n+1)+'"'+(n<N-1?'':' disabled')+'>التالي</button></div>'
      +(N>1&&N<=27?'<div class="rnd">'+R.items.map((x,i)=>'<button data-sp="'+i+'"'+(i<n?' class="dn"':'')+' aria-pressed="'+(i===n)+'">'+AR(i+1)+'</button>').join('')+'</div>':'')
      +'<div class="ws">'+walkH(n)+'</div><div class="fl q">'+full(it)+'</div><div class="ws">'+(end?'تمّت أوجه: <b>'+esc(syms(end,1))+'</b>. ':'')+(left?'بقي: <b>'+esc(syms(left,1))+'</b>.':'<b>تمّ الجمع.</b>')+'</div>'; }
  if(p==='sv') return svH();
  if(p==='k') return keyH();
  if(p==='n'){ const f=S.f||(1<<20)-1, b=(m,l)=>'<button data-ft="'+m+'" aria-pressed="'+((f&m)===m&&!!S.f)+'">'+esc(l)+'</button>'; return '<div class="fg">'+K.IM.map((n,i)=>b(3<<2*i,n)+b(1<<2*i,RW[2*i])+b(2<<2*i,RW[2*i+1])).join('')+'</div>'+(S.f?'<div class="sp"><button data-ft="0">الكل</button></div>':''); }
  return ''; }
/* دورة المشي: كيف ينتقل القارئ من البند السابق إلى هذا البند */
function walkH(n){ const it=VW()[n], u=i=>'<u>'+esc(R.words[i].t)+'</u>', y=Y().sym(msk(it),kub()), mate=y.length>1?' ويندرج معه: '+esc(NM(msk(it)&~Y().unsym([y[0]],kub())))+'.':'';
  const go=!n?'ابدأ من أول المقطع، وقف على آخره، وهو '+u(R.words.length-1)+'.':S.way&&S.way!=='jazari'?'عُد إلى أول المقطع للقارئ الذي يليه.':it.from!==it.i0?'وقفتَ على آخر المقطع، وأقرب خلاف باقٍ إليه عند '+u(it.i0)+'. وابدأ من '+u(it.from)+' قبلها، لأن حكم آخرها يتغير بأول ما بعدها.':'وقفتَ على آخر المقطع، فارجع إلى '+u(it.from)+'، وهي أقرب موضع إليه بقي فيه خلاف، ثم صِل إلى آخره.';
  return go+' القارئ: <b>'+esc(NM(Y().unsym([y[0]],kub())))+'</b>.'+mate; }
const RW=['قالون','ورش','البزي','قنبل','الدوري','السوسي','هشام','ابن ذكوان','شعبة','حفص','خلف','خلاد','أبو الحارث','الدوري','ابن وردان','ابن جماز','رويس','روح','إسحاق','إدريس'];
/* المفتاح: رموز القراء على «الطيبة» (الأبيات ٣٧–٤٨)، ورموز الأحكام كما تُكتب في البنود (أُحصيت من المصحف كله) */
function keyH(){ const L=Y().LT, I=Y().IML, c=x=>'<i class="c">('+x+')</i>', kb=kub(); let h='<div class="kt"><button data-kt="0" aria-pressed="'+!S.kt+'">القراء</button><button data-kt="1" aria-pressed="'+!!S.kt+'">الأحكام</button></div>';
  if(!S.kt){ h+='<div class="kg">'; K.IM.forEach((n,i)=>{ const g=['ب','ج'], r=j=>(i===0?'<i class="g">'+g[j]+'</i> ':i<9?'<b>'+L[2*i+j]+'</b> ':'')+RW[2*i+j]; h+='<span>'+(i?'<b>'+I[i]+'</b> ':'<i class="g">أ</i> ')+n+'<br><small>'+r(0)+'، '+r(1)+'</small></span>'; }); h+='</div>';
    h+='<div class="kn">أ وب وج رموز «الطيبة»، والبنود تكتب قالون وورشًا باسميهما. ولا رمز فيها لخلف العاشر، و«العا» اختصار له هنا، وهو المراد بخلف فيما يلي.</div>';
    h+='<div class="kw">'+[['كفى','عاصم وحمزة والكسائي وخلف'],['كنز','كفى وابن عامر'],['شفا','حمزة والكسائي وخلف'],['صحبة','شفا وشعبة'],['صحب','شفا وحفص'],['صفا','شعبة وخلف'],['فتى','حمزة وخلف'],['رضى','حمزة والكسائي'],['روى','الكسائي وخلف'],['حما','أبو عمرو ويعقوب'],['ثوى','أبو جعفر ويعقوب']].map(x=>'<span><b>'+x[0]+'</b> '+x[1]+'</span>').join('')+'</div>';
    h+='<div class="kn">وفي «الطيبة» ست كلمات لا تكتبها البنود، لأن نافعًا يُذكر براوييه، وابن كثير بحرفه: '+[['مدا','نافع وأبو جعفر'],['حق','ابن كثير وأبو عمرو ويعقوب'],['سما','حق ومدا'],['حرم','ابن كثير ومدا'],['عم','ابن عامر ومدا'],['حبر','ابن كثير وأبو عمرو']].map(x=>'<b>'+x[0]+'</b> '+x[1]).join('، ')+'.</div>';
    if(kb) h+='<div class="kn">وتُكتب الطرق بأسمائها: الأزرق والأصبهاني عن ورش، والحلواني والداجوني عن هشام، والنقاش وابن الأخرم (وهما الأخفش) والصوري عن ابن ذكوان، وجعفر والضرير عن دوري الكسائي. ومن ذُكر بلا طريق فله طرقه كلها.</div>';
    return h+'<details><summary>أبيات «الطيبة» في الرموز، ٣٧–٤٨</summary><div id="jamKB"></div></details>'; }
  const row=(t,x)=>'<div class="kr"><b>'+t+':</b> '+x+'</div>';
  h+='<div class="kn" style="border-top:0">الأخضر قارئ، '+'<i class="c">والأزرق حكم</i>، <span class="fr">والأحمر لفظ الفرش</span>. فالقاف الخضراء خلاد، '+c('ق')+' القصر.</div>';
  h+=row('المد',c('ق')+' قصر، '+c('ت')+' توسط، '+c('طول')+' إشباع: للمنفصل والمتصل، ولغيرهما مع اسمه نحو '+c('ت البدل')+'، وبعد الحكم نحو '+c('إسقاط ق')+' و'+c('إسقاط مد')+'.')
    +row('ميم الجمع',c('س')+' إسكانها، '+c('ص')+' صلتها، '+c('ص ت')+' و'+c('ص طول')+' صلتها قبل الهمز مع التوسط أو الإشباع.')
    +row('الهمز',c('إبدال')+' و'+c('تسهيل')+' و'+c('حذف')+'، و'+c('إسقاط')+' إحدى الهمزتين، و'+c('إدخال')+' ألف بينهما.')
    +row('النبيّ وبابه',c('همز ت')+' بالهمز مع توسط المد، '+c('همز طول')+' بالهمز مع إشباعه.')
    +row('النقل والسكت',c('نقل')+' حركة الهمزة إلى الساكن قبلها، '+c('سكت')+' عليه، '+c('بلا سكت')+' تركه'+(kb?'، '+c('طول سكت')+' إشباع المد مع السكت عليه':'')+'.')
    +row('الإدغام',c('دغ')+' إدغام، '+c('بلا غنة')+' إدغام النون والتنوين بغير غنة، و'+c('إظهار')+' و'+c('إخفاء')+'.')
    +row('الإمالة',c('مال')+' إمالة، '+c('تق')+' تقليل، '+c('مال ة')+' إمالة هاء التأنيث وقفًا.')
    +row('الهاء',c('صلة')+' هاء الضمير، '+c('ضم')+' هاء نحو «عليهم»، '+c('إسكان')+' هاء نحو «وهو».')
    +row('الوقف',c('وقفًا: …')+' ما يختص بالوقف على الكلمة.')
    +row('الفرش','شَرطة قبل اللفظ الأحمر.');
  return h+'<div class="kn">وما سوى ذلك مكتوب بلفظه، كالترقيق والتغليظ وفتح الياء. والحكم المتكرر، كالمد وميم الجمع، يُكتب مع أول كلمة، وبقية كلماته في التفصيل.</div>'; }
const full=it=>{ const red=new Set(); it.G.forEach(g=>g.w.forEach(w=>red.add(w.i))); return (it.from?'… ':'')+it.T.slice(it.from,it.to==null?undefined:it.to).map((t,i)=>t?red.has(i+it.from)?'<i>'+esc(t)+'</i>':esc(t):'').filter(Boolean).join(' '); };
const PN=[['f','جدول الفرش','table'],['r','جدول الأحكام','ahkam'],['w','قائمة الأوجه','index'],['st','دورة المشي','ways'],['n','الرواة: الكل','people'],['k','مفتاح الرموز','key'],['ev','إظهار الأدلة','book'],['cp','نسخ الكل','copy']];
function bar2(){ const e=dlg().querySelector('#jamX'); if(!e) return; e.innerHTML='<div class="pn">'+PN.filter(x=>!R||!R.view||!/^(w|st|ev)$/.test(x[0])).map(([k,t,ic])=>'<button data-pn="'+k+'" aria-pressed="'+(k==='ev'?!!S.ev:S.pn===k||k==='n'&&!!S.f)+'">'+Rmz.svg(ic,null,22)+(k==='ev'&&S.ev?'إخفاء الأدلة':k==='n'&&S.f?'الرواة: '+Y().sym(S.f,false,1).slice(0,4).join(' ')+(Y().sym(S.f,false,1).length>4?' …':''):t)+'</button>').join('')+'</div>'+(S.pn?'<div class="pb">'+panel()+'</div>':''); }
// المقطع نفسه في موضع آخر من المصحف
function places(){ if(S.w1===0&&S.w2==null||S.a1!==S.a2) return []; const w=words(S).map(x=>x.t).join(' '); if(PL.w===w) return PL.l; const l=[], n=words(S).length, N=Adawat.norm(w); C().ayat().forEach(a=>{ if(!(a.s>0)||!Adawat.norm(a.u).includes(N)) return; const L=W(a); for(let i=0;i+n<=L.length;i++) if(Adawat.norm(L.slice(i,i+n).join(' '))===N) l.push({s:a.s,a1:a.a,a2:a.a,w1:i,w2:i+n-1===L.length-1?null:i+n-1}); }); PL={w,l}; return l; }
let PL={};
function plsH(){ const e=document.getElementById('jamL2'); if(!e) return; const P=places(); e.innerHTML=S.pls?'<div class="pls">'+P.slice(0,40).map((o,i)=>'<button data-pl="'+i+'" aria-pressed="'+samePl(o)+'">'+esc(sura(o.s))+' '+AR(o.a1)+'</button>').join('')+'</div>'+(P.length>40?'<div class="ok">زد كلمة لتضيق المواضع.</div>':''):''; }
/* مواضع الأحكام في «النشر» لابن الجزري: الجزء والصفحة، من فهرس الكتاب ومن صفحاته */
const NSH={mim:[1,273],mim_sak:[1,274],ha_damm:[1,272],sirat:[1,271],ik:[1,274],kinaya:[1,304],munf:[1,313],mutt:[1,313],badal:[1,338],la:[1,345],leen:[1,346],leen_saw:[1,346],h1:[1,362],ham2:[1,382],ham2d:[1,386],hm:[1,390],hma:[1,398],raayt:[1,397],haantum:[1,400],nabi:[1,406],maf:[1,408],al:[1,408],naql_alan:[1,408],alan:[1,357],quran:[1,414],sal:[1,414],rid:[1,414],mil:[1,414],sakt_shay:[1,419],skm:[1,419],huruf_sakt:[1,424],sakta:[1,425],hwq:[1,428],hw:[1,428],hmf:[1,428],is:[2,2],is2:[2,8],ghunna:[2,23],gl:[2,23],ikhfa:[2,22],im:[2,35],im_ta:[2,82],ra:[2,90],lam:[2,111],wr:[2,128],ha_sakt:[2,134],yi:[2,161],yz:[2,179],qila:[2,208],huwa:[2,209],tt:[2,232]};
const NSF=[0,0,206,238,247,253,256,267,275,278,282,288,293,297,298,301,302,306,310,317,319,323,325,328,330,333,335,337,341,343,344,346,347,347,349,351,353,356,361,362,364,366,367,368,371,371,372,374,375,375,376,377,377,379,380,380,383,384,385,386,387];
const nsh=l=>l.t.k==='f'?(NSF[R.words[l.i].s]?[2,NSF[R.words[l.i].s],1]:null):NSH[l.t.k]||null;
const nshB=(l,sn)=>{ const p=nsh(l), k=p&&'N'+p[0]+':'+p[1]; if(!p||sn[k]) return ''; sn[k]=1; const x=(p[2]?'النشر، فرش '+esc(sura(R.words[l.i].s)):'النشر')+' '+AR(p[0])+'/'+AR(p[1]); return p[0]===2?'<button class="nb" data-ns="'+p[1]+'">'+x+'</button>':'<small class="nb0">'+x+'</small>'; };
function openNashr(p){ const T=TafScan.BOOKS, k='jw-nashr'; if(!T[k]) T[k]=Object.assign({},JamWays.NSH); TafScan.zoom(k,+p+T[k].off); }
/* التحريرات العاملة في هذا المقطع: [الرواة، ما يلزم اجتماعه من الأحكام فيه، القاعدة]، على ما في K.validK وokWarsh */
const THS=[[[1],['bad','yaa'],'ورش: قصر البدل على فتح ذات الياء وحده، وتوسطه على التقليل وحده، وإشباعه عليهما.'],[[1],['bad','leen'],'ورش: لا يُشبع اللين إلا مع إشباع البدل.'],[[1],['bad','saw'],'ورش: لا يُوسَّط واو «سوآت» إلا مع توسط البدل.']];
const THK=[[[3,4,5,6,13,19,20,21,22],['tz','munf'],'مدّ التعظيم لا يكون إلا مع قصر المنفصل.'],[[1],['bad','leen'],'الأزرق: لا يُشبع اللين إلا مع إشباع البدل.'],[[1],['bad','raa'],'الأزرق: تفخيم الراء المضمومة يمتنع مع توسط البدل، ومع قصره لا يكون إلا على الفتح، ومع إشباعه لا يكون إلا على التقليل.'],[[1],['bad','lz'],'الأزرق: ترقيق اللام بعد الظاء لا يكون إلا مع إشباع البدل والفتح.'],[[1],['bad','lt'],'الأزرق: ترقيق اللام بعد الطاء يمتنع مع توسط البدل.'],[[1],['bad','saw'],'الأزرق: لا تُوسَّط واو «سوآت» إلا مع توسط البدل.'],
 [[5,6],['ik','munf'],'أبو عمرو: الإدغام الكبير لا يكون إلا مع قصر المنفصل وإبدال الهمز.'],[[5,6],['ik','ibd'],'أبو عمرو: الإدغام الكبير لا يكون إلا مع قصر المنفصل وإبدال الهمز.'],[[5],['raj','gh'],'الدوري: لا غنة في اللام والراء مع إظهار الراء عند اللام.'],[[5],['dun','fu'],'الدوري: إمالة «الدنيا» لا تجتمع مع تقليل «فعلى».'],
 [[7],['munf','gh'],'الحلواني: لا غنة على توسط المنفصل.'],[[9],['munf','sk'],'النقاش: سكت المفصول مع التوسط، وسكت الموصول مع الإشباع.'],[[9],['gh','sk'],'النقاش: لا غنة مع السكت.'],[[10],['gh','sk'],'ابن الأخرم: لا غنة مع السكت على الموصول.'],[[11],['gh','sk'],'الصوري: لا غنة مع السكت.'],[[13],['munf','sk'],'حفص: لا سكت إلا مع توسط المنفصل.'],[[13],['gh','sk'],'حفص: لا غنة مع السكت.'],
 [[14],['sk','hta'],'خلف: إمالة هاء التأنيث تمتنع مع ترك السكت، وتلزم مع السكت على المدين.'],[[14],['sk','la'],'خلف: توسط «لا» لا يكون إلا مع السكت على المفصول أو الموصول.'],[[15],['sk','la'],'خلاد: توسط «لا» لا يكون إلا مع السكت على الموصول.'],[[21],['ik','munf'],'رويس: الإدغام لا يكون إلا مع القصر.'],[[21,22],['ik','gh'],'يعقوب: الإدغام لا يكون إلا مع الغنة.'],[[21,22],['hs','munf'],'يعقوب: هاء السكت لا تكون إلا مع القصر.'],[[21,22],['hs','ik'],'يعقوب: لا هاء سكت مع الإدغام.']];
function tahrir(){ const kb=kub(), L=[], V={}, lim=LIM(); R.loci.forEach(l=>[[l.t.c||[]]].concat(l.t.o.map(o=>[o[1]])).forEach(g=>g[0].forEach(x=>{ if(x[1]) for(let r=0;r<SYS().N;r++) if(x[0]>>r&1&&lim>>r&1) for(const q in x[1]) (V[r]=V[r]||{})[q]=1; }))); (kb?THK:THS).forEach(x=>{ if(x[0].some(r=>V[r]&&x[1].every(q=>V[r][q]))&&!L.includes(x[2])) L.push(x[2]); }); return L; }
function thrH(){ const L=tahrir(); return L.length?'<div class="ev evs thr"><b>التحريرات العاملة هنا</b>'+L.map(x=>'<div>'+esc(x)+'</div>').join('')+(kub()?'<small>على «مختصر قواعد التحرير» لجابر المصري و«فريدة الدهر».</small>':L[0]===THS[0][2]?'<button class="nb" data-gh="2:37">غيث النفع، «فتلقى آدم»</button>':'')+'</div>':''; }
const samePl=o=>o.s===S.s&&o.a1===S.a1&&o.w1===S.w1;
async function showEv(){ const O=dlg().querySelector('#jamO'), r=R, sn={}; O.querySelectorAll('.evs').forEach(x=>x.remove()); if(!S.ev||!R) return; const th=thrH(), i0=O.querySelector('.it'); if(th&&i0) i0.insertAdjacentHTML('beforebegin',th); for(const d of O.querySelectorAll('.it')){ if(r!==R||!S.ev) return; const it=R.items[+d.dataset.n], e=document.createElement('div'); e.className='ev evs'; for(let z=0;z<R.loci.length;z++) if(it.p[z]!==R.base[z]){ await bayts(e,R.loci[z].t.b,sn); const q=nshB(R.loci[z],sn); if(q) e.insertAdjacentHTML('beforeend',q); } if(e.childNodes.length&&S.ev&&r===R) d.appendChild(e); } }
function copyAll(b){ const O=dlg().querySelector('#jamO'), t='﴿ '+words(S).map(x=>x.t).join(' ')+' ﴾\n'+sura(S.s)+' '+AR(S.a1)+(S.a2!==S.a1?'–'+AR(S.a2):'')+(HN(S.s,S.a1)||HN(S.s,S.a2))+'، '+(kub()?'العشر الكبرى':S.m===SEVEN?'السبع':'العشر الصغرى')+'\n\n'+[...O.querySelectorAll('.it')].map(d=>d.querySelector('.jl').textContent.trim().replace(/\s+/g,' ')+'\n'+d.querySelector('.dt').textContent.trim()).join('\n')+'\n\n'+[...O.querySelectorAll('.mz>*')].map(x=>x.textContent).join('، '); const ok=x=>{ b.textContent=x?'نُسخ':'تعذّر النسخ'; setTimeout(bar2,1500); }; try{ navigator.clipboard.writeText(t).then(()=>ok(1),()=>ok(0)); }catch(e){ ok(0); } }
function wnote(k){ if(k==='jazari') return '<div class="ok">يُخرَج مع القارئ عند الكلمة من لم يخالفه في غيرها، وهذا الضبط من عمل البرنامج.</div>'; if(k!=='misr') return ''; const m=twin(); return '<div class="ok">ترتيب الأوجه في الكلمة من عمل البرنامج.'+(m?' ولا يُخلط بين الأوجه لمن تعدّد وجهه في أكثر من كلمة: '+esc(syms(m))+'.':'')+'</div>'; }
let DM=null;
function draw(){ const d=dlg(); const kb=kub(); R=null; DM=S.m; head(); const O=d.querySelector('#jamO'); O.innerHTML='<div class="ok">جارٍ الجمع…</div>';
  return load(kb?FILEK:FILE).then(D=>{ if(kb!==kub()) return; R=K.compute(D,words(S),MASK(),SYS()); let g=null; const wk=S.way==='aya'&&(S.w1||S.w2!=null)?'sham':S.way; if(wk&&(g=JamGather.by(R,wk))){ if(/^(sham|aya)$/.test(wk)) R.items=g.V; else R.view=g.V; }
    const I=itemsH(); const N=pop(LIM()), z=weigh(D), bad=!z.ok||g&&!g.ok;
    const P=places(), i=P.findIndex(samePl);
    let h=(P.length>1&&i>=0?'<div class="ok">المقطع في '+cnt(P.length,['موضع واحد','موضعين','مواضع','موضعًا','موضع'])+' <button data-pl="'+(i+1)%P.length+'">الموضع التالي</button><button data-pls="1">'+(P.length>40?'أولها':'كلها')+'</button></div><div id="jamL2"></div>':'')
      +'<div class="ok">الأصل رواية حفص، ولا يُذكر إلا ما خالفها. <button onclick="JamWays.open(\''+(wk||'safaqusi')+'\')">الطريقة: '+esc(WN[wk]||'العطف بالأقرب')+' ▾</button></div>'+wnote(wk)+'<div id="jamX"></div>'+I
      +'<div class="mz">'+(bad?'<b class="er">الميزان غير مطابق: البنود المكتوبة '+AR(z.written)+'، والمنصوصة في الجدول '+AR(z.table)+'. لا تعتمد على هذا المقطع.</b>':(R.view?'<span>الميزان: كل وجه لكل راوٍ مستوفًى في كل كلمة ✓</span>':'<span>الميزان: البنود المكتوبة '+AR(z.written)+'، والمنصوصة في الجدول '+AR(z.table)+' ✓ تطابق</span><span>أوجه الرواة: '+AR(z.wajhW)+' من '+AR(z.wajhT)+' ✓</span>')+'<span>'+(kb?'الطرق: ':'الرواة: ')+AR(z.readers)+' من '+AR(N)+' ✓ تامّ</span>')+'</div>';
    h+='<div class="nt">اضغط أي كلمة لترى شاهدها، ورمز القارئ لترى اسمه وقراءته كاملة.<details><summary>ما لا يشمله الجمع</summary>لا يشمل العارضَ للسكون، ولا الرومَ والإشمام في غير وقف حمزة وهشام، '+(kb?'ولا مراتبَ المد غير الثلاث، ولا التكبير. وضُبط تركيب الأوجه على «مختصر قواعد التحرير» لجابر المصري و«فريدة الدهر» لمحمد إبراهيم سالم':'ولا مدَّ عاصم خمسًا')+'. وما كُتب عليه «للمراجعة» فيه تفصيل، فاعرضه على شيخك.</details></div>';
    O.innerHTML=h; bar2(); keyB(); showEv(); if(window.JamListen) JamListen.drawn(); }).catch(e=>{ if(window.console) console.error(e); O.innerHTML='<div class="ok">تعذّر تحميل بيانات الجمع، فتأكد من الاتصال بالإنترنت. <button data-rl="1">أعد المحاولة</button></div>'; }); }
function keyB(){ const k=document.getElementById('jamKB'); if(k&&!k.firstChild) matn('tayyiba').then(L=>{ k.innerHTML=[37,38,39,40,42,43,44,45,46,47,48].map(i=>'<div class="bt">'+esc(L[i][0])+'<br>'+esc(L[i][1])+'</div>').join(''); }).catch(()=>{}); }
function click2(b,x){ if(x.rl){ set({}); return true; } if(x.pn){ if(x.pn==='cp') copyAll(b); else if(x.pn==='ev'){ S.ev=!S.ev; bar2(); showEv(); } else { S.pn=S.pn===x.pn?'':x.pn; S.st=0; bar2(); keyB(); if(S.pn) try{ dlg().querySelector('#jamX').scrollIntoView({block:'start'}); }catch(e){} } return true; }
  if(x.kt!=null){ S.kt=+x.kt; bar2(); keyB(); return true; }
  if(x.sp!=null){ S.st=+x.sp; bar2(); return true; } if(x.pl!=null){ set(places()[+x.pl],1); return true; }
  if(x.ft!=null){ const m=+x.ft, c=S.f||0; S.f=m?((c&m)===m?c&~m:c|m):0; if(S.f===(1<<20)-1) S.f=0; if(S.m===SEVEN&&!(S.f&SEVEN)&&S.f) S.m=0; set({}); return true; } return false; }

function shut(d,b){ const e=d.querySelector('.ev:not(.evs),.fl'), f=e&&e._b; if(e) e.remove(); d.querySelectorAll('[aria-expanded=true]').forEach(x=>x.setAttribute('aria-expanded','false')); return f===b; }
function flow(b){ const d=b.closest('.it'), it=VW()[+b.dataset.f]; if(shut(d,b)) return; const e=document.createElement('div'); e.className='fl'; e._b=b; b.setAttribute('aria-expanded','true');
  e.innerHTML='<b>'+esc(NM(msk(it)))+'</b>'+(b.classList.contains('wk')&&!R.view?'<div class="ws">'+walkH(+b.dataset.f)+'</div>':'')+'<div class="q">'+full(it)+'</div>'; d.querySelector('.dt').after(e); try{ e.scrollIntoView({block:'nearest'}); }catch(x){} }
function whoH(l,lim){ const t=l.t, P=PRE[t.k]||'', Y=SYS(), m=[]; let h=''; for(let k=0;k<=t.o.length;k++) m.push(0); for(let r=0;r<Y.N;r++) if(lim>>r&1){ const o=K.reach(t,r,Y); for(const k in o) m[k]|=1<<r; } const line=(a,x)=>'<div><b>'+esc(a)+'</b>: '+esc(NM(x))+'</div>'; t.o.forEach((o,i)=>{ const q=m[i+1]&(t.wq||0), z=m[i+1]&~q; if(z) h+=line(P+o[0],z); if(q) h+=line('وقفًا: '+o[0],q); }); if(m[0]&&t.d) h+=line(P+t.d,m[0]); return h; }
// أبيات الشاهد، ومع كل بيت شرحه مصوّرًا
async function bayts(e,bs,sn){ for(const x of bs||[]){ if(sn[x]) continue; sn[x]=1; const k=x[0]==='S'?'shatibiyya':x[0]==='D'?'durrah':'tayyiba'; try{ const L=await matn(k), v=L[+x.slice(1)]; if(v) e.insertAdjacentHTML('beforeend','<div class="bt">'+esc(v[0])+'<br>'+esc(v[1])+' <small>'+(k==='shatibiyya'?'الشاطبية':k==='durrah'?'الدرة':'الطيبة')+'، البيت '+AR(x.slice(1))+(window.TafScan&&TafScan.hasSharh&&TafScan.hasSharh(k)?'<button class="shb" data-sh="'+k+'" data-no="'+x.slice(1)+'">الشرح</button>':'')+'</small></div>'); }catch(q){ if(!sn.err){ sn.err=1; e.insertAdjacentHTML('beforeend','<div class="nt">تعذّر تحميل الأبيات، فتأكد من الاتصال بالإنترنت.</div>'); } } } }
async function evid(b){ const d=b.closest('.it'); if(shut(d,b)) return; const e=document.createElement('div'); e.className='ev'; e._b=b; b.setAttribute('aria-expanded','true'); d.querySelector('.dt').after(e);
  const lim=LIM(), sn={}; let rv=0;
  for(const z of b.dataset.z.split(',')){ const l=R.loci[+z], t=l.t, h=whoH(l,lim); if(t.r) rv=1;
    e.insertAdjacentHTML('beforeend','<div class="lo">'+h+'</div>');
    await bayts(e,t.b,sn); const q=nshB(l,sn); if(q) e.insertAdjacentHTML('beforeend',q); }
  try{ const H=innerHeight; if(e.getBoundingClientRect().bottom>H) e.scrollIntoView({block:e.offsetHeight>H*.6?'start':'nearest'}); }catch(x){}
  if(rv) e.insertAdjacentHTML('beforeend','<div class="rv" style="display:inline-block;white-space:normal">للمراجعة على شيخك</div>'); }

function sharh(b){ const e=document.createElement('bayt-sharh'); e.setAttribute('m',b.dataset.sh); e.setAttribute('n',b.dataset.no); const t=b.closest('.bt'); b.remove(); t.after(e); }
const dtTap=t=>{ const q=t.closest&&t.closest('.dt'); if(q) q.classList.toggle('op'); };
function click(e){ const t=e.target, b=t.closest('button,[data-w],[data-f]'); if(!b){ dtTap(t); return; } const x=b.dataset; if(x.sh){ sharh(b); return; } if(click2(b,x)) return;
  if(x.hm!=null){ goHm(x.hm); return; } if(x.st!=null){ step(+x.st); return; } if(x.save){ save(); return; }
  if(x.nx!=null){ const n=NXT[+x.nx], o=n&&near(n.to); dlg().querySelector('#jamH').innerHTML=''; if(o){ set(o,1); field(plain(S)); FT=n.to; } return; }
  if(x.rf){ const [s,a]=x.rf.split(':').map(Number); set({s,a1:a,w1:0,a2:a,w2:null}); return; }
  if(x.so!=null){ const o=svL()[+x.so]; if(o){ S.pn=''; set({s:o.s,a1:o.a1,w1:o.w1,a2:o.a2,w2:o.w2,m:o.m,f:o.f||0}); dlg().scrollTop=0; } return; }
  if(x.sx!=null){ const l=svL(); l.splice(+x.sx,1); try{ localStorage.setItem(SK,JSON.stringify(l)); }catch(e){} steps(); bar2(); return; }
  if(x.svp!=null){ S.svp=+x.svp; bar2(); return; }
  if(x.ns){ openNashr(x.ns); return; } if(x.gh){ const [s,a]=x.gh.split(':').map(Number); JamBooks.open(s,a,0,'ghayth'); return; }
  if(x.pls!=null){ S.pls=S.pls?0:1; plsH(); return; }
  if(x.pk){ pick=pick===x.pk?'':x.pk; grp=-1; head(); return; }
  if(x.g!=null){ grp=+x.g; head(); return; }
  if(x.all){ set({w1:0,w2:null}); return; }
  if(x.m!=null){ S.m=+x.m; in7(); set({m:S.m}); return; }
  if(x.v){ const v=+x.v; if(pick==='s') set({s:v,a1:1,a2:1,w1:0,w2:null}); else if(pick==='a1') set({a1:v,a2:v,w1:0,w2:null}); else set({a2:v,w2:null}); return; }
  if(x.w){ const [a,w]=x.w.split(':').map(Number);
    if(!pend){ pend={a,w}; dlg().querySelectorAll('#jamT span').forEach(s=>s.classList.toggle('p1',s===b)); return; }
    let p=pend, q={a,w}; if(q.a<p.a||q.a===p.a&&q.w<p.w) [p,q]=[q,p]; const last=W(A(S.s,q.a)).length-1; set({a1:p.a,w1:p.w,a2:q.a,w2:q.w===last?null:q.w}); return; }
  if(x.f!=null){ flow(b); return; }
  if(x.z!=null) evid(b); }

// ---- مصحف الجمع (الجزء الثالث من طلبه): صفحة المصحف نفسها، وما اختلف لفظه فيها بالأحمر، وجمع الآية بجانبها عند الضغط عليها ----
const MJ=(()=>{ let on=false, base=null, prev='', pg=0, cur=null, KW=null, kwf='';
  // أنواع الخلاف التي تتغير بها الكلمة نفسها؛ المدود والنقل والسكت والوقف وميم الجمع عامة في الصفحة كلها فلا تُلوَّن
  const RED=new Set('f im hm ik kinaya lam yz yi huwa is is2 quran wr h1 ham2 ham2d nabi raayt qila sirat tt sal kin haantum alan rid mil la ha_damm'.split(' '));
  const file=()=>kub()?FILEK:FILE;
  function kw(){ const f=file(), D=DD[f]; if(!D) return null; if(kwf===f) return KW; KW={}; for(const k in D.A){ const v=D.A[k], z=new Set(); for(let i=0;i<v.length;i+=2) if(RED.has(D.T[v[i+1]].k)) z.add(v[i]); KW[k]=z; } kwf=f; return KW; }
  const X=(a,w)=>{ const b=base?base(a,w):''; if(b==='lw') return b; const m=kw(), z=m&&m[a.s+':'+a.a]; return z&&z.has(w)?'lk':''; };   // المتشابهات لا تُلوَّن هنا، ليبقى للأحمر معنى واحد
  function bar(){ let b=document.getElementById('jamB'); if(b) return b; css(); b=document.createElement('div'); b.id='jamB'; b.setAttribute('role','region'); b.setAttribute('aria-label','مصحف الجمع'); b.addEventListener('click',clickB); document.body.appendChild(b); return b; }
  const seg=()=>'<div class="sg"><button data-jm="0" aria-pressed="'+(S.m===0)+'">الصغرى</button><button data-jm="'+KUB+'" aria-pressed="'+kub()+'">الكبرى</button><button data-jm="'+SEVEN+'" aria-pressed="'+(S.m===SEVEN)+'">السبع</button></div>';
  function hint(){ cur=null; bar().innerHTML='<div class="hd">'+RB1+'<span class="tx">اضغط آية لترى جمعها. <i>الأحمر</i> ما اختلف لفظه، سوى المدود وميم الجمع ونحوهما.</span><button class="x" data-off="1">إغلاق</button></div>'; place(null); }
  const RB1='<button class="rj" data-rj="1">'+RJS+'رجوع</button>';
  // زر الهاتف: من الآية إلى المصحف، ثم إلى شاشة الجمع
  function step(){ if(cur) hint(); else fromMJ(); }
  function sys(){ const b=document.getElementById('jamB'); if(b&&window.Win) Win.add(b,()=>{ step(); if(on) sys(); }); }
  // تُزاح الصفحة قليلًا ليبقى السطر المضغوط ظاهرًا فوق اللوحة أو بجانبها
  function place(y){ const p=document.getElementById('page'), b=bar(); if(!p) return; p.style.transform=''; if(y==null&&innerWidth<900) return; const r=b.getBoundingClientRect();
    if(innerWidth>=900){ const im=document.getElementById('pimg'), q=(im&&im.closest('.pic')||p).getBoundingClientRect(), need=r.right+14-q.left; if(need>0) p.style.transform='translateX('+Math.min(need,Math.max(0,innerWidth-q.right-6))+'px)'; return; }
    const lim=r.top-70; if(y>lim) p.style.transform='translateY('+Math.round(Math.max(lim-y,r.top-innerHeight))+'px)'; }
  function show(a,w,y){ cur={a,w,y}; const f=file(), k=kub(); load(f).then(D=>{ if(!on||!cur||cur.a!==a||k!==kub()) return; Object.assign(S,{s:a.s,a1:a.a,a2:a.a,w1:0,w2:null}); R=K.compute(D,words(S),MASK(),SYS()); const lim=LIM(); let h='<div class="hd">'+RB1+'<b>'+esc(sura(a.s))+' '+AR(a.a)+HN(a.s,a.a)+'</b><button class="x" data-off="1">إغلاق</button></div><div class="hd h2">'+seg()+'<button class="x" data-bk="1">الكتب</button></div><div class="bd">';
      if(!weigh(D).ok) h+='<div class="ok"><b style="color:#b3261e">لم يكتمل التحقق من هذه الآية، فلا تعتمد عليها.</b></div>';
      const L=w>=0?R.loci.filter(l=>l.i===w):[]; if(L.length){ h+='<div class="wl"><div class="q">'+esc(R.words[w].t)+'</div>'; L.forEach(l=>{ h+=whoH(l,lim); }); h+='</div>'; }
      bar().innerHTML=h+itemsH()+'</div>'; place(y); }).catch(()=>{ bar().innerHTML='<div class="hd">'+RB1+'<span class="tx">تعذّر تحميل بيانات الجمع، فتأكد من الاتصال بالإنترنت.</span><button class="x" data-off="1">إغلاق</button></div>'; }); }
  function clickB(e){ const b=e.target.closest('button,[data-f]'); if(!b){ dtTap(e.target); return; } const x=b.dataset; if(x.sh){ sharh(b); return; } if(x.off){ out(1); return; } if(x.bk){ JamBooks.open(cur.a.s,cur.a.a,S.m); return; } if(x.rj){ step(); return; }
    if(x.jm!=null){ S.m=+x.jm; in7(); try{ localStorage.setItem('mus.jam',JSON.stringify(S)); }catch(q){} const c=cur; load(file()).then(()=>{ C().redraw(); if(c) show(c.a,c.w,c.y); }); return; }
    if(x.f!=null) flow(b); else if(x.z!=null) evid(b); }
  function tap(e){ if(!on||!e.target.closest||!e.target.closest('#page')||!e.target.closest('.pic')) return; const p=document.getElementById('page'); if(p.dataset.swiped||(window.LPRESS_AT&&Date.now()-window.LPRESS_AT<800)) return; if(document.querySelector('dialog[open]')) return;
    const o=C().hit(e), a=o&&C().idx()[o.k]; if(!a||!(a.s>0)) return; e.preventDefault(); e.stopPropagation(); const im=document.getElementById('pimg').getBoundingClientRect(), t=/translateY\((-?\d+)/.exec(p.style.transform||''); show(a,o.w,e.clientY-(t?+t[1]:0)+18); try{ C().select(a,true); }catch(q){} }
  function start(o){ if(on||!C()||!C().setX) return; on=true; S.f=0; css(); document.body.classList.add('jamon'); if(window.UI2) UI2.hide(); base=C().getX?C().getX():null;
    prev=C().view?C().view():''; if(prev&&(prev!=='imgvec'||C().riwKey&&C().riwKey()!=='hafs')){ try{ localStorage.setItem('mus.jamPrev',prev==='imgriw'?'imgvec':prev); }catch(e){} const b=document.querySelector('#views button[data-v=imgvec]'); if(b) b.click(); } else prev='';
    hint(); sys(); pg=C().page(); const go=()=>{ if(on) C().setX(X); }; load(file()).then(go).catch(go); const a=o&&A(o.s,o.a); if(a){ const q=C().pageOf(a); if(q!==C().page()) C().go(q); pg=q; }
    document.addEventListener('click',tap,true); iv=setInterval(()=>{ if(C().page()!==pg){ pg=C().page(); if(cur) hint(); } if(C().isLive()){ off(); if(MB) ret(1); } },300); }
  let iv=0;
  function off(){ if(!on) return; on=false; clearInterval(iv); document.removeEventListener('click',tap,true); document.body.classList.remove('jamon'); const p=document.getElementById('page'); if(p) p.style.transform=''; const b=document.getElementById('jamB'); if(b){ b.remove(); if(window.Win) Win.gone(b); } C().setX(base); was(); }
  function was(){ let v=''; try{ v=localStorage.getItem('mus.jamPrev')||''; localStorage.removeItem('mus.jamPrev'); }catch(e){} if(!v) return; if(v==='imgvec'){ C().riwBack&&C().riwBack(); return; } const b=document.querySelector('#views button[data-v="'+v+'"]'); if(b&&!b.hidden) b.click(); }
  addEventListener('resize',()=>{ if(on) place(cur?cur.y:null); });
  // إن أُغلق البرنامج والمصحف مفتوح للجمع عاد المصحف الذي كان يقرأ منه في أول الصفحة (index.html)، قبل أن يُرسم شيء
  return {on:start,off,active:()=>on,show}; })();
function open(o,from){ MJ.off(); ret(0); const d=dlg(); RT.length=0; RK=''; MB=null; FROM=from||null; S.f=0; S.pn=''; home(false); FT=[]; field(''); d.querySelector('#jamH').innerHTML=''; if(o) set(Object.assign({m:S.m},o)); else { let v=null; const s=C().sel&&C().sel(); if(s) v={s:s.s,a1:s.a,w1:0,a2:s.a,w2:null}; /* the page on the screen decides: the last place is kept only while its ayah is on this page */
    const P=C().ayahsOfPage(C().page()), on=x=>x&&P.some(p=>p.s===x.s&&p.a===x.a1); if(v&&!on(v)) v=null;
    let L=null; try{ L=JSON.parse(localStorage.getItem('mus.jam')); }catch(e){} if(L&&L.m!=null) S.m=L.m; if(!v&&on(L)) v=L;
    if(!v||!A(v.s,v.a1)||!A(v.s,v.a2)){ const p=P[0]; v={s:p?p.s:1,a1:p?p.a:1,w1:0,a2:p?p.a:1,w2:null}; } set(v); }
  try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } d.scrollTop=0; }
// زر في نافذة الكلمة: جمع الآية من هذه الكلمة
const btn=(a,wi)=>!LIVE&&!/[?&]jam/.test(location.search)?'':'<div style="margin:2px 0 8px"><button type="button" class="jamGo" data-s="'+a.s+'" data-a="'+a.a+'" data-w="'+(wi>0?wi:0)+'" style="font:inherit;font-size:16px;padding:7px 14px;border-radius:18px;border:1px solid var(--green);background:#fff;color:var(--green);display:inline-flex;align-items:center;gap:8px">'+Rmz.svg('jam',null,22)+'جمع القراءات في هذه الآية</button></div>';
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.jamGo'); if(!b) return; try{ document.getElementById('wd').close(); }catch(x){} open({s:+b.dataset.s,a1:+b.dataset.a,w1:0,a2:+b.dataset.a,w2:null},{el:document.getElementById('wd')}); });

const IC='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h5c3 0 3 7 6 7h5M4 12h11M4 19h5c3 0 3-7 6-7M17 9l3 3-3 3"/></svg>';
function add(){ const g=document.querySelector('#toolsD .tgrid'); if(!g||document.getElementById('jamBtn')) return !!g; const b=document.createElement('button'); b.id='jamBtn'; b.type='button'; b.innerHTML=IC+' جمع القراءات'; b.onclick=()=>{ if(C()&&C().ayat) open(null,{el:b.closest('dialog')}); }; g.appendChild(b); return true; }
const LIVE=true; if(LIVE||/[?&]jam/.test(location.search)) if(!add()) document.addEventListener('DOMContentLoaded',add); if(LIVE||/[?&]jam/.test(location.search)) setTimeout(add,1500);
// رابط مباشر للتجربة: ?jam=2:31 أو ?jam=2:31:0:31:4
(function(){ const m=/[?&]jam=([\d:]+)/.exec(location.search); if(!m) return; if(/[?&]kubra/.test(location.search)) S.m=KUB; const v=m[1].split(':').map(Number);
  const t=setInterval(()=>{ if(!C()||!C().ayat||!C().ayat()||!C().ayat().length||!window.Adawat) return; clearInterval(t); open({s:v[0],a1:v[1]||1,w1:v[2]||0,a2:v[3]||v[1]||1,w2:v[4]==null?null:v[4]}); },300); })();
if(/[?&]jmus=1/.test(location.search)){ const t=setInterval(()=>{ if(!C()||!C().ayat||!C().ayat()||!C().ayat().length||!C().setX) return; clearInterval(t); setTimeout(()=>MJ.on(),1200); },300); }   // رابط مباشر للتجربة
if(/[?&]jhome=1/.test(location.search)){ const t=setInterval(()=>{ const d=document.getElementById('jamD'); if(d&&d.open){ clearInterval(t); home(true); } },300); }   // رابط مباشر للتجربة
return {open,way,btn,words,visit,out,back,RJS,state:S,mushaf:MJ,sync:()=>{ if(dlg().open&&DM!==S.m) set({},1); },_:{RT,snap,typed,step,save,home,walkH,weigh,tahrir,set,MASK,R:()=>R,fsg:FILE,S,KUB,SEVEN,SYS,LIM,load,file:()=>kub()?FILEK:FILE,whoH,bayts,sharh,sura,A,W,AR,esc,css}};
})();

/* سماع الجمع من ختمة الشيخ فايق البصري بالعشر الصغرى (طلب الشيخ أحمد ٢٣ ديسمبر ٢٠٢٦): الشاشة تتبع القارئ مقطعًا مقطعًا ووجهًا وجهًا.
   المواضع في data/basri.json، والصوت من archive.org بلا إعلان؛ ولكل مقطع حلقته في قناة الشيخ بيوتيوب (٣٨٥ حلقة، وطولها كطول الصوت إلى الثانية)، تُفتح في تطبيق يوتيوب عند الثانية نفسها، ولا تُعرض داخل البرنامج.
   الصوت المنشور رقم ٤٩ نسخة مكررة من ٤٥، فالوصل بين آل عمران والنساء له الفيديو وحده. */
window.JamListen=(function(){
'use strict';
const FILE='data/basri.json?v=3', BASE='https://archive.org/download/05zzzzzzzzzzzzzzd/';
let J=null, LD=null, GI=null, H=null, P=null, au=null, clip=0, cur=-1, wj=-1, own=false, map=null, at=0, tries=0, say='', want=false, seekTo=null;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const $d=()=>document.getElementById('jamD');
const load=()=>J?Promise.resolve(J):LD||(LD=fetch(FILE).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }).then(j=>{ prep(j); return J=j; }).catch(e=>{ LD=null; throw e; }));
// كلمات المصحف مرقمة من أوله، وكل مقطع: أول كلمة، وعدد كلماته، ثم لكل وجه وقته وأول كلماته وآخرها
function prep(j){ GI=[]; H={}; let n=0; H.L=[]; window.MushafCtx.ayat().filter(a=>a.s>0).forEach(a=>{ const c=a.u.split(' ').length; H[a.s+':'+a.a]=n; H.L.push([n,a.s,a.a,c]); n+=c; }); if(n!==j.n) throw new Error('words '+n);
  P=[]; j.p.forEach((v,ci)=>{ let t=0; for(let i=0;i<v.length;){ const s=v[i++], len=v[i++], k=v[i++], w=[]; for(let x=0;x<k;x++){ t+=v[i++]; const ws=s+v[i++], we=s+len-1-v[i++]; w.push({t:t/10,s:ws,e:we}); } P.push({c:ci+1,s,e:s+len-1,w}); } }); }
const ay=g=>{ let a=0,b=H.L.length-1; while(a<b){ const m=a+b+1>>1; if(H.L[m][0]<=g) a=m; else b=m-1; } return H.L[a]; };
const pos=(s,a,w)=>H[s+':'+a]+w;
const S=()=>window.Jam.state;
const start=()=>pos(S().s,S().a1,S().w1);
function find(g){ let b=P.findIndex(p=>p.s<=g&&g<=p.e); if(b<0) P.forEach((p,i)=>{ if(p.s>g&&(b<0||p.s<P[b].s)) b=i; }); return b; }
const YTS=c=>J.y[c-1], DUP=49;
const yt=(c,t)=>'https://www.youtube.com/watch?v='+YTS(c)+'&t='+Math.max(0,Math.floor(t))+'s';
// موضع المقطع المعروض: رقم المقطع والوجه؛ ولا شيء إن كان ما يقرؤه بعد آخر المعروض
function here(){ const g=start(), i=find(g); if(i<0) return null; const p=P[i], s=S(), L=H.L.find(x=>x[1]===s.s&&x[2]===(s.a2||s.a1)), end=L?(s.w2==null?L[0]+L[3]-1:L[0]+s.w2):g; if(p.s>end) return null; return {i,w:Math.max(0,p.w.findIndex(x=>x.s<=g&&g<=x.e))}; }
function film(){ const q=here(); if(!q) return ''; const p=P[q.i]; return yt(p.c,p.w[q.w].t-0.6); }
function css(){ if(document.getElementById('jamLC')) return; const e=document.createElement('style'); e.id='jamLC'; e.textContent=`
#jamD #jamS{display:flex;gap:6px;margin-top:8px}
#jamD #jamS button,#jamD #jamS a,#jamD #jamL button{font:inherit;font-size:15px;min-height:40px;padding:4px 10px;border:1px solid #cfe3d6;border-radius:18px;background:#fff;color:#1f5f35;text-decoration:none;text-align:center;box-sizing:border-box}
#jamD #jamS a{display:flex;align-items:center;justify-content:center;white-space:nowrap}
#jamD #jamS.t3 button,#jamD #jamS.t3 a{font-size:14px;padding:4px 7px}
#jamD #jamS button.go{flex:1;background:var(--green);border-color:var(--green);color:#fff}
#jamD #jamL{position:sticky;bottom:0;z-index:3;background:#fff;border-top:1px solid var(--line);margin:10px -12px -22px;padding:8px 12px calc(10px + env(safe-area-inset-bottom))}
#jamD #jamL .r{display:grid;grid-template-columns:1fr 1.2fr 1.2fr 1fr;gap:6px}
#jamD #jamL button.go{background:var(--green);border-color:var(--green);color:#fff}
#jamD #jamL .s{font-size:14px;color:var(--soft);line-height:1.6;display:flex;justify-content:space-between;gap:8px;padding:0 2px 5px}
#jamD #jamL .s a{color:#1f5f35}
#jamD #jamL button:disabled{opacity:.35}
#jamD #jamL,#jamD #jamS{-webkit-user-select:none;user-select:none}
#jamD #jamT.pl span{color:#a9b3ae}
#jamD #jamT.pl span.ly{color:var(--ink)}
#jamD .it.ly{background:#eef7f1;border-radius:6px}
#jamD .it{scroll-margin:70px 0 130px}`; document.head.appendChild(e); }
// زر السماع تحت الآية
function bar(){ const d=$d(); if(!d) return; css(); let e=d.querySelector('#jamS'); if(!e){ e=document.createElement('div'); e.id='jamS'; d.querySelector('#jamT').after(e); e.onclick=ev=>{ const b=ev.target.closest('button'); if(ev.target.closest('a')&&window.hush) hush('jam'); if(!b) return; if(b.dataset.l==='go') play(); else wasl(); }; d.addEventListener('close',()=>stop()); }
  const kb=S().m===window.Jam._.KUB; e.hidden=kb||!!au; e.style.display=e.hidden?'none':''; if(kb){ if(au) stop(); return; }
  const top=S().a1===1&&S().w1===0&&S().s>1, v=top&&J&&J.v[S().s], f=J?film():'', A=(u,t)=>'<a target="_blank" rel="noopener" href="'+u+'">'+t+'</a>';
  e.classList.toggle('t3',!!v);
  e.innerHTML='<button class="go" data-l="go">▶ '+(v?'اسمع فايق البصري':'اسمع الجمع بصوت فايق البصري')+'</button>'+(f?A(f,'شاهد الفيديو'):'')+(v?v[0]===DUP?A(yt(v[0],v[1]),'فيديو الوصل بما قبلها'):'<button data-l="ws">الوصل بما قبلها</button>':''); if(!J) load().then(()=>bar()).catch(()=>{}); }
function box(){ const d=$d(); let l=d.querySelector('#jamL'); if(!l){ l=document.createElement('div'); l.id='jamL'; d.querySelector('.bd').appendChild(l); l.addEventListener('click',ev=>{ if(ev.target.closest('a')&&au){ want=false; au.pause(); paint(); return; } const b=ev.target.closest('button'); if(!b) return; ev.stopPropagation(); const k=b.dataset.l; if(k==='x') stop(); else if(k==='p') { if(au.paused){ want=true; run(); } else { want=false; au.pause(); } paint(); } else step(k); }); } return l; }
// الأزرار تُبنى مرة واحدة ويتغير نصها وحده، حتى لا تضيع ضغطة عند التحديث
function paint(){ if(!au) return; const p=P&&P[cur], l=box(), st=say||(p?'الوجه '+AR((map?map[wj]:wj)+1)+' من '+AR(map?map[map.length-1]+1:p.w.length):cur<0&&clip?'الوصل بين السورتين':''), y=J&&YTS(clip), sec=Math.floor(au.currentTime||at);
  if(!l.firstChild) l.innerHTML='<div class="s"><span role="status"></span><a target="_blank" rel="noopener" hidden>شاهد الفيديو</a><button data-l="x" style="min-height:30px;padding:0 12px;font-size:14px">إنهاء</button></div><div class="r"><button data-l="-1">السابق</button><button data-l="0">أعد الوجه</button><button class="go" data-l="p"></button><button data-l="1">التالي</button></div>';
  const T=(q,t)=>{ const e=l.querySelector(q); if(e.textContent!==t) e.textContent=t; }; T('span',st); T('[data-l=p]',want?'إيقاف':'متابعة');
  l.querySelectorAll('[data-l="-1"],[data-l="1"]').forEach(b=>{ b.disabled=cur<0; }); T('[data-l="0"]',cur<0?'من أوله':'أعد الوجه');
  const a=l.querySelector('a'); a.hidden=!y; if(y) a.href=yt(clip,sec); }
const url=c=>BASE+encodeURIComponent(J.c[c-1]);
function run(){ const q=au.play(); if(q&&q.catch) q.catch(e=>{ if(e&&e.name==='NotAllowedError'){ want=false; paint(); } }); }
function seek(c,t){ at=t; if(c===clip&&au.readyState>0&&!au.error){ au.currentTime=t; run(); return; } clip=c; tries=0; seekTo=t; say='جارٍ التحميل…'; au.src=url(c); run(); }
function make(){ if(au) return; if(window.hush) hush('jam'); au=new Audio(); au.preload='auto';
  au.addEventListener('loadedmetadata',()=>{ if(seekTo!=null){ if(seekTo>0.3) au.currentTime=seekTo; seekTo=null; } });
  au.addEventListener('playing',()=>{ say=''; tries=0; paint(); });
  au.addEventListener('waiting',()=>{ say='جارٍ التحميل…'; paint(); });
  au.addEventListener('timeupdate',tick);
  au.addEventListener('pause',()=>{ if(au&&!au.ended&&want&&!au.seeking&&au.readyState>2){ want=false; paint(); } });
  au.addEventListener('ended',()=>{ const n=P.findIndex(p=>p.c>clip); if(cur<0||n<0){ stop(); return; } go(n,0); });
  au.addEventListener('error',()=>{ if(!au||!au.getAttribute('src')) return; at=au.currentTime||at; if(++tries<4){ const a=au,c=clip,t=at; setTimeout(()=>{ if(au===a&&clip===c){ seekTo=t; au.src=url(c); if(want) run(); } },1500*tries); return; } want=false; say='تعذّر فتح الصوت، فتأكد من الاتصال بالإنترنت.'; clip=0; paint(); }); }
// ينتقل إلى الوجه w من المقطع i، وتُعرض بنود ذلك المقطع
function go(i,w){ const p=P[i]; if(!p) return; want=true; show(i,w); seek(p.c,Math.max(0,p.w[w].t-0.25)); paint(); }
function show(i,w){ if(i!==cur){ cur=i; map=null; const p=P[i], a=ay(p.s), b=ay(p.e), o={s:a[1],a1:a[2],w1:p.s-a[0],a2:b[2],w2:p.e-b[0]===b[3]-1?null:p.e-b[0]}, s=S(); wj=w; if(['s','a1','w1','a2','w2'].some(k=>o[k]!==s[k])){ own=true; try{ window.Jam._.set(o); } finally { own=false; } } else drawn(); } if(wj!==w){ wj=w; mark(); } }
function tick(){ if(!au||au.seeking||seekTo!=null) return; if(!$d().open){ stop(); return; } const t=au.currentTime; at=t; if(cur<0){ paint(); return; } let i=cur,w=wj; const next=()=>w+1<P[i].w.length?[i,w+1]:P[i+1]&&P[i+1].c===clip?[i+1,0]:null; for(let n;(n=next())&&P[n[0]].w[n[1]].t<=t+0.15;){ i=n[0]; w=n[1]; } if(i!==cur||w!==wj) show(i,w); paint(); }
function step(k){ k=+k; if(cur<0){ if(!k){ want=true; au.currentTime=0; run(); } return; } let i=cur,w=wj+k; if(w<0){ if(!P[i-1]) return; i--; w=P[i].w.length-1; } else if(w>=P[i].w.length){ if(!P[i+1]) return; i++; w=0; } go(i,w); }
// بنود البرنامج في المقطع نفسه؛ فإن وافقت أوجه القارئ عددًا وترتيبًا عُلِّم البند الذي يقرؤه
function drawn(){ if(!au||cur<0||own) return; const R=window.Jam._.R(), p=P[cur]; map=null; if(R&&!R.view&&R.words.length===p.e-p.s+1&&!window.Jam._.MASK())map=match(p,R.items.map(x=>x.from)); mark(); }
// أيُّ بندٍ يقرؤه في كل وجه؛ وما قُطع لأخذ نَفَس ثم أُعيد من كلمة قبله فهو وجه واحد
function match(p,f){ const N=p.e-p.s, all=p.w.map((x,i)=>[x.s-p.s,x.e-p.s,i]), brk=all.filter((x,i)=>!(i&&all[i-1][1]<N&&x[0]>all[i-1][0]&&x[0]<=all[i-1][1]+1)); for(const L of [all,brk]) if(L.length===f.length&&L.every((x,i)=>x[0]<=f[i]+1&&x[0]>=f[i]-4)){ const m=[]; let k=-1; all.forEach((x,i)=>{ if(L.includes(x)) k++; m[i]=k; }); return m; } return null; }
function mark(){ const d=$d(), p=P&&P[cur]; d.querySelectorAll('.ly').forEach(x=>x.classList.remove('ly')); d.querySelector('#jamT').classList.toggle('pl',!!(au&&p)); if(!au||!p) return; const q=p.w[wj]; d.querySelectorAll('#jamT span[data-w]').forEach(x=>{ const [a,w]=x.dataset.w.split(':').map(Number), g=pos(S().s,a,w); if(g>=q.s&&g<=q.e) x.classList.add('ly'); }); if(map){ const it=d.querySelector('#jamO .it[data-n="'+map[wj]+'"]'); if(it){ it.classList.add('ly'); try{ it.scrollIntoView({block:'nearest'}); }catch(e){} } } }
function play(){ make(); want=true; say="جارٍ التحميل…"; bar(); paint(); load().then(()=>{ if(!au) return; bar(); const g=start(), i=find(g); if(i<0||P[i].s-g>60){ stop(); note('لم يُعرف موضع هذه الآية في ختمته بعد.'); return; } let w=P[i].w.findIndex(x=>x.s<=g&&g<=x.e); go(i,Math.max(0,w)); }).catch(()=>{ stop(); note('تعذّر التحميل، فتأكد من الاتصال بالإنترنت.'); }); }
function note(t){ const e=$d().querySelector('#jamS button.go'); if(e) e.textContent=t; }
function wasl(){ load().then(()=>{ const v=J.v[S().s]; if(!v||v[0]===DUP) return; make(); want=true; cur=-1; wj=-1; bar(); seek(v[0],v[1]); paint(); }).catch(()=>{}); }
function stop(){ if(au){ const a=au; au=null; try{ a.pause(); a.removeAttribute('src'); a.load(); }catch(e){} } clip=0; cur=-1; wj=-1; want=false; say=''; seekTo=null; map=null; const d=$d(); if(d){ const l=d.querySelector('#jamL'); if(l) l.remove(); d.querySelectorAll('.ly').forEach(x=>x.classList.remove('ly')); d.querySelector('#jamT').classList.remove('pl'); if(d.open) bar(); } }
// اختار هو مقطعًا آخر والصوت يعمل: ينتقل القارئ إليه
function changed(){ bar(); if(au&&!own){ if(P&&S().m!==window.Jam._.KUB){ const g=start(), p=P[cur]; if(cur>=0&&p&&g>=p.s&&g<=p.e) return; const i=find(g); if(i>=0) go(i,0); } } }
return {changed,drawn,stop,_:{load,P:()=>P,find,here,film,st:()=>({cur,wj,clip,want,say,map,match,t:au&&au.currentTime}),go}};
})();
/* اختبار القراءات (الجزء الرابع من طلبه: «نعم، بهذا الترتيب»): أسئلة من بيانات الجمع نفسها، وشاهد كل جواب من المتن.
   ثلاثة أسئلة: كيف يقرأ فلان هذه الكلمة، ومن يقرؤها هكذا، وما البند التالي في الجمع. */
(function(G){
'use strict';
const K=G.JamCore||require('./core.js'), RD=G.JamRender||require('./render.js');
const KIND=new Set('f im hm ik kinaya lam yz yi huwa is is2 quran wr h1 ham2d nabi raayt qila sirat tt sal kin rid mil ha_damm'.split(' '));
const bits=m=>{ const o=[]; for(let i=0;i<31;i++) if(m>>i&1) o.push(i); return o; }, pick=(L,rnd)=>L[Math.floor(rnd()*L.length)];
const mix=(L,rnd)=>{ L=L.slice(); for(let i=L.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } return L; };
const VOC=/[\u064B-\u0652].*[\u064B-\u0652]/, isW=s=>VOC.test(s)&&!/[،؛]/.test(s)&&!/^(تاء|همز|ياء|واو|ألف|رِد)/.test(s);
// أصحاب كل خيار في الموضع؛ وما فيه وجهان لراوٍ واحد، أو وجه مشروط بغيره، أو للمراجعة، لا يُسأل عنه
function sides(l,Y,lim){ const t=l.t; if(!KIND.has(t.k)||t.r||!t.d) return null; const M=[0]; let any=0;
  for(const o of t.o){ let m=0; for(const g of o[1]){ if(g[1]) return null; m|=g[0]; } if(m&any) return null; any|=m; M.push(m&lim); }
  if((t.c||[]).some(g=>g[1]||g[0]&any)) return null; M[0]=Y.ALL&~any&lim; return M; }
function forms(l,i,words,loci){ const z=loci.indexOf(l), base=words.map(x=>x.t); return [0,...l.t.o.map((o,k)=>k+1)].map(k=>{ const p=loci.map(()=>0); p[z]=k; const T=RD(base,loci,p), lab=k?l.t.o[k-1][0]:l.t.d, e=l.t.e||0; return {k,w:T.slice(i,i+1+e).filter(Boolean).join(' '),lab:isW(lab)||l.t.k==='huwa'?'':lab}; }); }
const ctx=(words,i,e)=>{ let a=Math.max(0,i-7), b=Math.min(words.length,i+e+8); return {a,b}; };
// سؤال من آية، أو لا شيء إن لم تصلح
function make(D,words,Y,lim,kind,rnd,used){
  const nm=m=>K.names(m,Y);
  if(kind==='next'){ const R=K.compute(D,words,lim===Y.ALL?0:lim,Y); if(!R.ok||R.items.length<4||R.items.length>40||R.items.slice(0,2).some(x=>x.rv)) return null;
    const line=it=>{ const T=RD(words.map(x=>x.t),R.loci,it.p), w=K.who(it.m,Y), i=it.from; let j=i; while(j<T.length&&!T[j]) j++; let t=T[j]||''; if(!t) return null; let ms=0; it.m.forEach(m=>ms|=1<<m.r); return {w:t,lab:Y===K.KB?nm(ms):w.map(x=>x.n+(x.d?' ('+x.d.replace(/ (المنفصل|والمتصل|ميم الجمع)/g,'')+')':'')).join('، '),nm:nm(ms)}; };
    const f=line(R.items[0]), c=line(R.items[1]); if(!f||!c||c.lab.length>95) return null; const sn=new Set([c.w+c.lab]), O=[];
    for(const it of mix(R.items.slice(2),rnd)){ const x=line(it); if(!x||x.lab.length>95||sn.has(x.w+x.lab)||x.lab===c.lab&&x.w===c.w) continue; sn.add(x.w+x.lab); O.push(x); if(O.length===3) break; }
    if(O.length<2) return null; const L=mix([Object.assign({ok:1},c),...O],rnd); return {kind,s:words[0].s,a:words[0].a,i:-1,from:R.items[1].from,q:'البند الأول: '+(f.lab.length<=70?f.lab:f.nm)+'. فما الذي يليه؟',o:L,wide:1}; }
  const loci=K.loci(D,words), C=[]; for(const l of loci){ if(used&&l.t.k!=='f'&&used.has(l.t.k)) continue; if(loci.some(x=>x!==l&&x.i<=l.i+(l.t.e||0)&&x.i+(x.t.k==='ik'?0:x.t.e||0)>=l.i&&KIND.has(x.t.k)&&(x.t.k!=='ik'||x.i!==l.i))) continue; const M=sides(l,Y,lim); if(!M||M.filter(Boolean).length<2) continue; C.push([l,M]); }
  if(!C.length) return null; const [l,M]=pick(C,rnd), F=forms(l,l.i,words,loci).filter(x=>M[x.k]), key=F.map(x=>x.w+'|'+x.lab); if(new Set(key).size<F.length) return null; if(F.some(x=>!x.w)) return null;
  const same=new Set(F.map(x=>x.w)).size<F.length; if(same&&F.some(x=>!x.lab)) return null;
  const base={kind,s:words[0].s,a:words[0].a,i:l.i,e:l.t.e||0,t:l.t,l,K:l.t.k};
  if(kind==='how'){ const x=pick(F,rnd), N=Y.nodes.filter(n=>n.m&&(n.m&lim)===n.m&&(M[x.k]&n.m)===n.m); if(!N.length) return null; const big=N.filter(n=>bits(n.m).length>1), n=pick(big.length&&rnd()<.6?big:N,rnd);
    return Object.assign(base,{q:'كيف يقرأ '+n.n+(l.t.e?' هذا الموضع؟':' هذه الكلمة؟'),o:mix(F,rnd).map(y=>({w:y.w,lab:y.lab,ok:y===x?1:0}))}); }
  // من يقرؤها هكذا: الجواب أصحاب الوجه كلهم، والبدائل أصحاب وجه آخر أو زيادة إمام أو نقصه
  const small=F.filter(x=>nm(M[x.k]).length<=60); if(!small.length) return null; const x=pick(small,rnd), m=M[x.k], O=new Set([m]), im=Y.nodes.filter(n=>n.m&&(n.m&lim)===n.m&&bits(n.m).length>1);
  const cand=[]; F.forEach(y=>y!==x&&cand.push(M[y.k])); mix(im,rnd).forEach(n=>{ if((m&n.m)===n.m&&m&~n.m) cand.push(m&~n.m); else if(!(m&n.m)) cand.push(m|n.m); }); mix(im,rnd).forEach(n=>{ if(!(m&n.m)){ const h=im.find(q=>(m&q.m)===q.m); if(h) cand.push(m&~h.m|n.m); else cand.push(n.m); } });
  // بديل من غير أصحاب الوجه، بعدد أسمائهم، حتى لا يدل الاسم المشترك بين الخيارات على الجواب
  const cn=nm(m).split('، ').length, far=()=>{ let c=0; for(const n of mix(Y.nodes.filter(n=>n.m&&(n.m&lim)===n.m&&!(n.m&m)),rnd)){ if(c&n.m) continue; c|=n.m; if(nm(c).split('، ').length>=cn) break; } return c; };
  const f1=far(), f2=far(), near=cand.shift(); for(const c of [near,f1,cand.shift(),f2,...cand]){ if(O.size>=4) break; if(c&&nm(c).length<=60) O.add(c); } if(O.size<3) return null;
  return Object.assign(base,{q:'من يقرأ هكذا؟',show:x,o:mix([...O],rnd).map(c=>({w:'',lab:nm(c),ok:c===m?1:0})),wide:1}); }
G.JamQuizCore={make,sides,ctx,KIND};
if(typeof module!=='undefined'&&module.exports) module.exports=G.JamQuizCore;
})(typeof window!=='undefined'?window:globalThis);

if(typeof window!=='undefined') window.JamQuiz=(function(){
'use strict';
const J=()=>window.Jam._, C=()=>window.MushafCtx, KEY='mus.jq', N=+(/[?&]jqn=(\d+)/.exec(location.search)||[0,10])[1], KQ=(/[?&]jqk=(\w+)/.exec(location.search)||[])[1]; let D=null, T=null, st={r:'p'}, at0=null;
const get=()=>{ try{ return Object.assign({r:'p',bad:[]},JSON.parse(localStorage.getItem(KEY))||{}); }catch(e){ return {r:'p',bad:[]}; } }, put=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch(e){} };
function css(){ J().css(); if(document.getElementById('jamZC')) return; const e=document.createElement('style'); e.id='jamZC'; e.textContent=`
#jamZ{border:0;padding:0;margin:0 auto;position:fixed;inset:0;width:100%;max-width:720px;height:100vh;height:100dvh;max-height:none;background:#fff;color:var(--ink);direction:rtl}
#jamZ[open]{display:flex;flex-direction:column}#jamZ::backdrop{background:#fff}
#jamZ .t{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;padding-top:calc(8px + env(safe-area-inset-top))}
#jamZ .t{gap:8px}#jamZ .t b{flex:1;font-size:19px;color:var(--green)}
#jamZ button{font:inherit}
#jamZ .t button,#jamZ .ft button{min-height:42px;padding:4px 16px;border-radius:14px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35;font-size:16px}
#jamZ .cf{padding:0 14px;display:grid;gap:6px}
#jamZ .sg button{font-size:15px;background:#fff;color:#1f5f35;min-height:38px}
#jamZ .sg button[aria-pressed=true]{background:var(--green);color:#fff}
#jamZ .pr{display:flex;gap:5px;padding:10px 14px 4px}
#jamZ .pr i{flex:1;height:6px;border-radius:3px;background:#e6ece8}
#jamZ .pr i.y{background:#2e9e5b}#jamZ .pr i.n{background:#d0443a}#jamZ .pr i.c{background:#b9c9bf}
#jamZ .bd{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:4px 14px 12px}
#jamZ .rf{font-size:14px;color:var(--soft)}
#jamZ .px{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:26px;line-height:2.1;text-align:center}
#jamZ .px mark{background:#fff2c2;color:inherit;border-radius:8px;padding:0 4px}
#jamZ .sh{text-align:center;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:30px;line-height:1.9;color:#b3261e}
#jamZ .sh small{display:block;margin-top:9px;font-family:"Noto Naskh Arabic",serif;font-size:15px;color:var(--soft);line-height:1.5}
#jamZ .qq{font-size:18px;font-weight:700;text-align:center;margin:6px 0 10px;line-height:1.6}
#jamZ .op{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#jamZ .op.w{grid-template-columns:1fr}
#jamZ .op.w button{padding-bottom:12px}
#jamZ .op button{border:1.5px solid #cfe3d6;border-radius:14px;background:#fff;color:var(--ink);padding:6px 10px;font-size:16px;line-height:1.6;min-height:52px}
#jamZ .op u{text-decoration:none;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:25px;line-height:1.75;padding-bottom:9px;display:block}
#jamZ .op.w u{display:inline;padding-bottom:0;color:#b3261e;font-size:22px;padding-inline-end:8px}
#jamZ .op small{font-size:14px;color:var(--soft)}
#jamZ .op .y{border-color:#2e9e5b;background:#eaf7ef}
#jamZ .op .n{border-color:#d0443a;background:#fdeeec}
#jamZ .op button:disabled{opacity:1}
#jamZ .ev{margin-top:10px}
#jamZ .ft{display:flex;gap:8px;padding:8px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
#jamZ .ft button{flex:1}
#jamZ .ft .pri{background:var(--green);border-color:var(--green);color:#fff;font-weight:700}
#jamZ .sc{text-align:center;font-size:40px;font-weight:700;color:var(--green);margin:18px 0 6px}
#jamZ .bl{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;border:0;border-top:1px solid var(--line);background:#fff;color:var(--ink);padding:7px 2px;text-align:start;font-size:15px}
#jamZ .bl u{text-decoration:none;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:24px;color:#b3261e}
#jamZ .bl small{color:var(--soft);font-size:14px;white-space:nowrap}`; document.head.appendChild(e); }
function dlg(){ let d=document.getElementById('jamZ'); if(d) return d; css(); d=document.createElement('dialog'); d.id='jamZ'; d.setAttribute('aria-label','اختبار القراءات');
  d.innerHTML='<div class="t"><button class="rj" data-rj="1">'+Jam.RJS+'رجوع</button><b>اختبار القراءات</b><button data-x="1">إغلاق</button></div><div class="cf"><div class="sg" data-g="m"></div><div class="sg" data-g="r"></div></div><div class="pr"></div><div class="bd"></div><div class="ft"></div>';
  document.body.appendChild(d); d.addEventListener('click',tap); d.addEventListener('close',()=>Jam.sync()); return D=d; }
function pool(){ const L=C().ayat().filter(a=>a.s>0&&a.a>0); if(st.r==='s') return L.filter(a=>a.s===at0.s); if(st.r==='p'){ const p=C().pageOf(J().A(at0.s,at0.a)); return C().ayahsOfPage(p); } return L; }
const words=a=>J().W(a).map((t,w)=>({s:a.s,a:a.a,w,t}));
function seg(){ const S=J().S, g=(k,v,L)=>dlg().querySelector('[data-g='+k+']').innerHTML=L.map(([x,t])=>'<button data-'+k+'="'+x+'" aria-pressed="'+(String(x)===String(v))+'">'+t+'</button>').join('');
  g('m',S.m===J().KUB||S.m===J().SEVEN?S.m:0,[[0,'العشر الصغرى'],[J().KUB,'العشر الكبرى'],[J().SEVEN,'السبع']]); g('r',st.r,[['p','هذه الصفحة'],['s','سورة '+J().sura(at0.s)],['a','المصحف كله']]); }
// الاختبار على القراءات كلها، لا على من اختارهم في الجمع: القارئ الواحد لا يخالف نفسه
const all=()=>J().S.m>0?J().S.m:J().SYS().ALL;
// عشرة أسئلة: ما أخطأ فيه من قبل أولًا، ثم أسئلة جديدة لا يتكرر فيها موضع ولا باب
function build(D0,again){ const Y=J().SYS(), lim=all(), P=pool(), Q=[], seen=new Set(), used=new Set(), R=Math.random; const id=q=>q.kind+q.s+':'+q.a+':'+q.i;
  const add=q=>{ if(!q||seen.has(q.s+':'+q.a+':'+q.i)) return; seen.add(q.s+':'+q.a+':'+q.i); if(q.K&&q.K!=='f') used.add(q.K); q.id=id(q); Q.push(q); };
  if(again) for(const q of again){ q.o=q.o.slice().sort(()=>R()-.5); delete q.ans; Q.push(q); }
  else { const inP=new Set(P.map(a=>a.s+':'+a.a)); for(const b of st.bad.filter(b=>b.m===J().S.m&&inP.has(b.s+':'+b.a)).slice(0,4)){ const W=words(J().A(b.s,b.a)); for(let t=0;t<40;t++){ const q=JamQuizCore.make(D0,W,Y,lim,b.k,R); if(q&&q.i===b.i){ add(q); break; } } }
    const kinds=KQ?Array(N).fill(KQ):['how','who','how','next','who','how','who','how','next','who']; for(let t=0;Q.length<N&&t<900;t++){ const k=kinds[Q.length], a=P[Math.floor(R()*P.length)]; if(!a) break; const W=words(a); if(k==='next'&&(W.length>13||W.length<3)){ if(t%60) continue; } add(JamQuizCore.make(D0,W,Y,lim,t>400&&k==='next'?'how':k,R,t<500?used:null)); if(t===650) seen.clear(); } }
  return {Q,n:0,ok:0}; }
async function start(again){ const d=dlg(); seg(); d.querySelector('.pr').innerHTML=''; d.querySelector('.ft').innerHTML=''; const B=d.querySelector('.bd'); B.innerHTML='<div class="qq">جارٍ إعداد الأسئلة…</div>'; const m=J().S.m;
  try{ const x=await J().load(J().file()); if(m!==J().S.m) return; T=build(x,again); }catch(e){ console.warn('jamquiz',e); B.innerHTML='<div class="qq">تعذّر تحميل بيانات القراءات، فتأكد من الاتصال بالإنترنت ثم أعد المحاولة.</div>'; return; }
  if(!T.Q.length){ B.innerHTML='<div class="qq">لا خلاف يصلح للسؤال في هذه الصفحة. اختر السورة أو المصحف كله.</div>'; return; } show(); }
const bar=()=>{ dlg().querySelector('.pr').innerHTML=T.Q.map((q,i)=>'<i class="'+(q.ans==null?i===T.n?'c':'':q.ans?'y':'n')+'"></i>').join(''); };
function show(){ const {AR,esc,sura,A}=J(), q=T.Q[T.n], d=dlg(), W=words(A(q.s,q.a)); bar(); let h='<div class="rf">سورة '+esc(sura(q.s))+'، الآية '+AR(q.a)+C().hn(q.s,q.a)+'</div>';
  if(q.i<0) h+='<div class="px">'+W.map(x=>esc(x.t)).join(' ')+'</div>'; else { const {a,b}=JamQuizCore.ctx(W,q.i,q.e); h+='<div class="px">'+(a?'… ':'')+W.slice(a,b).map((x,k)=>{ const i=a+k; return (i===q.i?'<mark>':'')+esc(x.t)+(i===q.i+q.e?'</mark>':''); }).join(' ')+(b<W.length?' …':'')+'</div>'; }
  if(q.show) h+='<div class="sh">'+esc(q.show.w)+(q.show.lab?' <small>'+esc(q.show.lab)+'</small>':'')+'</div>';
  h+='<div class="qq">'+esc(q.q)+'</div><div class="op'+(q.wide?' w':'')+'">'+q.o.map((o,i)=>'<button data-o="'+i+'">'+(o.w?'<u>'+esc(o.w)+'</u>':'')+(o.lab?(o.w?' <small>'+esc(o.lab)+'</small>':esc(o.lab)):'')+'</button>').join('')+'</div>';
  const B=d.querySelector('.bd'); B.innerHTML=h; B.scrollTop=0; d.querySelector('.ft').innerHTML=''; }
async function answer(b){ const q=T.Q[T.n]; if(q.ans!=null) return; const j=+b.dataset.o, d=dlg(); q.ans=q.o[j].ok?1:0; if(q.ans) T.ok++; const m=J().S.m, same=x=>x.m===m&&x.s===q.s&&x.a===q.a&&x.i===q.i&&x.k===q.kind;
  st.bad=st.bad.filter(x=>!same(x)); if(!q.ans) st.bad.unshift({m,s:q.s,a:q.a,i:q.i,k:q.kind}); st.bad.length=Math.min(st.bad.length,60); put(); bar();
  d.querySelectorAll('.op button').forEach((x,i)=>{ x.disabled=true; if(q.o[i].ok) x.classList.add('y'); else if(i===j) x.classList.add('n'); });
  d.querySelector('.ft').innerHTML='<button class="pri" data-n="1">'+(T.n<T.Q.length-1?'التالي':'النتيجة')+'</button><button data-jm="1">جمع الآية</button>';
  const e=document.createElement('div'); e.className='ev'; d.querySelector('.bd').append(e);
  if(q.i<0) e.innerHTML='يُرجع بعد كل بند إلى أقرب خلاف من آخر الآية، ثم يُقرأ لصاحبه إلى آخرها.'; else { e.innerHTML='<div class="lo">'+J().whoH(q.l,all())+'</div>'; await J().bayts(e,q.t.b,{}); } }
function end(){ const {AR,esc,sura}=J(), d=dlg(), W=T.Q.filter(q=>!q.ans); T.n=T.Q.length; T.end=Date.now(); bar(); d.querySelector('.bd').innerHTML='<div class="sc">'+AR(T.ok)+' من '+AR(T.Q.length)+'</div>'+(W.length?W.map(q=>{ const o=q.o.find(x=>x.ok), w=q.show?q.show.w:o.w; return '<button class="bl" data-go="'+q.s+':'+q.a+'"><span><u>'+esc(w)+'</u> '+esc(q.show?o.lab:q.i<0?o.lab:q.q.replace(/^كيف يقرأ | (هذه الكلمة|هذا الموضع)؟$/g,''))+'</span> <small>'+esc(sura(q.s))+' '+AR(q.a)+C().hn(q.s,q.a)+'</small></button>'; }).join(''):'<div class="qq">أحسنت، لم تخطئ في شيء.</div>');
  d.querySelector('.ft').innerHTML='<button class="pri" data-new="1">أسئلة أخرى</button>'+(W.length?'<button data-rt="1">أعد ما أخطأت فيه</button>':''); }
function tap(e){ const b=e.target.closest('button'); if(!b) return; const x=b.dataset, S=J().S; if(x.x) Jam.out(1); else if(x.rj) D.close(); else if(x.o!=null) answer(b); else if(x.n){ if(++T.n<T.Q.length) show(); else end(); } else if((x.new||x.rt)&&Date.now()-(T.end||0)<700) return; else if(x.new) start(); else if(x.rt) start(T.Q.filter(q=>!q.ans));
  else if(x.m!=null){ S.m=+x.m; try{ localStorage.setItem('mus.jam',JSON.stringify(S)); }catch(q){} start(); } else if(x.r){ st.r=x.r; put(); start(); } else if(x.sh) J().sharh(b);
  else if(x.jm||x.go){ const [s,a]=(x.go||T.Q[T.n].s+':'+T.Q[T.n].a).split(':').map(Number); D.close(); Jam.visit({s,a1:a,w1:0,a2:a,w2:null},()=>{ try{ if(!D.open) D.showModal(); }catch(e){} D.classList.remove('tdrop'); }); } }
function open(s,a){ st=get(); at0={s,a}; const d=dlg(); try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } d.classList.remove('tdrop'); start(); }
if(/[?&]jqz=/.test(location.search)){ const m=/[?&]jqz=(\d+):(\d+)/.exec(location.search), t=setInterval(()=>{ if(!m||!C()||!C().ayat||!C().ayat()||!C().ayat().length) return; clearInterval(t); open(+m[1],+m[2]); },300); }   // رابط مباشر للتجربة
return {open}; })();

/* كتب الجمع بصفحاتها المصوّرة على موضع الآية (طلبه ٢٢ ديسمبر: «واي كتاب متاح pdf يكون العرض pdf على الموضع المحدد»).
   الصور من أرشيف الإنترنت عبر TafScan، ومواضع الآيات في data/jambooks.json (صنعها jb-builder.html). */
window.JamBooks=(function(){
'use strict';
const C=()=>window.MushafCtx, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), FILE='data/jambooks.json?v=7';
const vols=(L,o)=>L.map((n,i)=>[n,o?o[i]:-1]);
const J3={item:'jam-3-qeraat',br:['ia600400','ia800400'],dir:'/7/items/jam-3-qeraat'}, seq=(a,b)=>Array.from({length:b-a+1},(x,i)=>a+i), MZ='منازل السائرين جمع القراءات العشر الصغرى';
const B={
 minah:{slug:'jam-minah',t:'المنح الإلهية',g:'السبع',s:{item:'fp38375_202503',br:['ia601403','ia801403'],dir:'/8/items/fp38375_202503',pv:['1–2',3,4,5,6,7,8,9,10,11],st:['01-02_38375','03_142941','04_142942','05_142943','06_142944','07_142945','08_142946','09_142947','10_142948','11_142949'],name:'المنح الإلهية في جمع القراءات السبع من طريق الشاطبية',ed:'خالد بن محمد الحافظ العلمي، مكتبة دار الزمان'}},
 futuh:{slug:'jam-futuh',t:'الفتوح الباهرة',g:'العشر الصغرى',s:{item:'1_20260701_20260701_0444',br:['ia802809','ia902809'],dir:'/22/items/1_20260701_20260701_0444',pv:[1,2,3,4,5,6],of:[0,-1,-1,-1,-1,-1],st:[1,2,3,4,5,6].map(n=>'الفتوح الباهرة في جمع القراءات العشر المتواترة، ج'+n+' - علي بن عبد المنعم صالح فرج۔عربی۔حق'),name:'الفتوح الباهرة في جمع القراءات العشر المتواترة',ed:'علي بن عبد المنعم صالح فرج، دار خير زاد، الطبعة الأولى'}},
 farida:{slug:'jam-farida',t:'فريدة الدهر',g:'العشر الكبرى',s:{item:'FP66545',br:['ia800400','ia600400'],dir:'/0/items/FP66545',pv:[2,3,4],st:['fridad2','fridad3','fridad4'],name:'فريدة الدهر في تأصيل وجمع القراءات العشر',ed:'محمد إبراهيم محمد سالم، دار البيان العربي'}},
 ghayth:{slug:'jam-ghayth',t:'غيث النفع',g:'السبع',s:{item:'0767Pdf14',br:['ia800707','ia600707'],dir:'/0/items/0767Pdf14',stem:'0767  اقرا اونلاين كتاب    pdf   غيث النفع في القراءات السبع 1-4',off:0,mv:l=>l>=773&&l<=776?l+8:l>=777&&l<=784?l-4:l,pn:l=>l-(l<683?1:l<1015?2:l<1291?3:l<1294?4:5),name:'غيث النفع في القراءات السبع',ed:'علي النوري الصفاقسي، تحقيق سالم بن غرم الله الزهراني، جامعة أم القرى'}},
 budur:{slug:'jam-budur',t:'البدور الزاهرة',g:'العشر الصغرى',s:{item:'aoo_201802',br:['ia801806','ia601806'],dir:'/26/items/aoo_201802',stem:'البدور الزاهرة في القراءات العشر المتواترة',off:0,name:'البدور الزاهرة في القراءات العشر المتواترة',ed:'عبد الفتاح القاضي'}},
 taibah:{slug:'jam-taibah',t:'مصحف الجمع لجامعة طيبة',g:'العشر الصغرى',s:{...J3,pv:[1,2,3],im:1,st:['1- مصحف جمع القراءات العشر الصغرى إلى آخر التوبة','2- مصحف جمع القراءات العشر الصغرى  إلى آخر العنكبوت','3-  مصحف جمع القراءات العشر الصغرى إلى آخر القرآن'],name:'مصحف جمع القراءات العشر الصغرى',ed:'جامعة طيبة بالمدينة المنورة، تفريغ أريج عبد الحميد وأختيها'}},
 anwar:{slug:'jam-anwar',t:'الأنوار السنية',g:'العشر الصغرى',s:{...J3,pv:seq(1,30),im:1,st:seq(1,30).map(n=>String(n).padStart(3,'0')+'- الأنوار السنية فى جمع الأى من الدرة والشاطبية'),name:'الأنوار السنية في جمع الآي من الدرة والشاطبية',ed:'ممدوح مصطفى عبد الغني وفاطمة جودة شعلان'}},
 manarat:{slug:'jam-manarat',t:'منارة السائرين',g:'العشر الصغرى',s:{...J3,pv:seq(1,27),im:1,st:['الفاتحة والبقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال والتوبة','يونس','هود','يوسف','الرعد وابراهيم','الحجر والنحل','الاسراء والكهف','مريم وطه','الأنبياء والحج','المؤمنون والنور والفرقان','الشعراء والنمل والقصص','العنكبوت للسجدة','الأحزاب وسبا وفاطر','يس والصافات وص','الزمر وغافر وفصلت','جزء 25','جزء 26','جزء 27','جزء 28','جزء 29','جزء 30'].map((x,i)=>(i+1)+(i===10?' ':'')+'- '+MZ+(i===17?' ':'  ')+x),name:'منارة السائرين في جمع القراءات العشر الصغرى',ed:'كوثر عبد الفتاح الخولي'}},
 binali:{slug:'jam-binali',t:'الجمع بالقراءات العشر',g:'العشر الصغرى',s:{...J3,pv:seq(1,26),im:1,st:['01 البقرة 001-141','02 البقرة 142-252','03 البقرة 253-286','04 سورة آل عمران','05 سورة النساء','06 سورة المائدة','07 سورة الأنعام','08 سورة الأعراف','09 سورة الأنفال','10-11 سورة التوبة','11 سورة يونس','12 سورة هود','13 سورة يوسف الرعد وإبراهيم','14 سورتي الحجر والنحل','15 سورتي الإسراء والكهف','16 سورتي مريم وطه','17 سورتي الأنبياء والحج','18 سورتي المؤمنون والنور','19-20 من سورة الفرقان إلى سورة العنكبوت','21 سورة الروم لقمان والسجدة','22 سورة الأحزاب سبأ وفاطر','23-24 من سورة ياس إلى سورة الجاثية','25-26-27 من سورة الأحقاف إلى سورة الحديد','28 جزء قد سمع','29 جزء تبارك','30 جزء عم'],name:'الجمع بالقراءات العشر',ed:'عبد الكريم بن الحبيب بنعلي'}},
 jamis:{slug:'jam-jamis',t:'جامع القراءات',g:'العشر الصغرى',s:{item:'8_20260119_20260119',br:['ia801402','ia601402'],dir:'/25/items/8_20260119_20260119',pv:seq(1,8),im:1,st:seq(1,8).map(n=>'جامع القراءات، ج'+n+'، مطبوع، تأليف الشيخ عبد الحميد شانوحة'),name:'جامع القراءات',ed:'عبد الحميد شانوحة'}},
 zubda:{slug:'jam-zubda',t:'زبدة العرفان',g:'العشر الصغرى',s:{item:'1_20260708_20260708_2232',br:['ia800401','ia600401'],dir:'/33/items/1_20260708_20260708_2232',pv:[1,2],of:[0,0],st:['زبدة العرفان في وجوه القرآن 1','زبدة العرفان في وجوه القرآن 2'],name:'زبدة العرفان في وجوه القرآن',ed:'حامد بن عبد الفتاح البالوي، تحقيق مصطفى آتيلا أقدمير'}},
 tayebat:{slug:'jam-tayebat',t:'الطيبات',g:'العشر الكبرى',s:{item:'Tayebat',br:['ia600702','ia800702'],dir:'/28/items/Tayebat',pv:seq(1,6),im:1,st:seq(1,6).map(n=>'0'+n+'_Tayebat'),name:'الطيبات في جمع الآيات بتحريرات الزيات',ed:'عزة أيوب'}},
 jamik:{slug:'jam-jamik',t:'جامع القراءات الطيبة',g:'العشر الكبرى',s:{item:'4_20260119_20260119_1514',br:['ia600509','ia800509'],dir:'/33/items/4_20260119_20260119_1514',pv:seq(1,11),im:1,st:seq(1,11).map(n=>'جامع القراءات الطيبة، ج'+n+'، مطبوع، تأليف الشيخ عبد الحميد شانوحة'),name:'جامع القراءات من طريق الطيبة',ed:'عبد الحميد شانوحة'}},
 bushra:{slug:'jam-bushra',t:'البشرى',g:'العشر الكبرى',s:{item:'00463-pdf-14',br:['ia600403','ia800403'],dir:'/34/items/00463-pdf-14',stem:'00463 كتاب     pdf  الشيخ  محمد  نبهان المصري      14- البشرى في تيسير القراءات العشر الكبرى للشيخ محمد نبهان مصري رحمه الله',off:-1,name:'البشرى في تيسير القراءات العشر الكبرى',ed:'محمد نبهان مصري'}},
 sayyad:{slug:'jam-sayyad',t:'جمع العشر من الطيبة',g:'العشر الكبرى',end:'هذا الكتاب إلى آخر سورة النحل، ولم يوجد ما بعدها.',s:{item:'q_kobra_3_201908',br:['ia600405','ia800405'],dir:'/10/items/q_kobra_3_201908',pv:seq(1,14),im:1,st:['ـ_الجزء_الأول','ـ_الجزء_الثاني','ـ_الجزء_الثالث','ـ_الجزء_الرابع','ـ_الجزء_االخامس','ـ_الجزء_السادس','ـ_الجزء_السابع','ـ_الجزء_الثامن','ـ_الجزء_التاسع','ـ_الجزء_العاشر','الجزء_الحادي_عشر','الجزء_الثاني_عشر','الجزء_الثالث_عشر','الجزء_الرابع_عشر'].map((x,i)=>String(i+1).padStart(2,'0')+'_جمع_القراءات_العشر_من_طرق_طيبة_النشر_'+x),name:'جمع القراءات العشر من طرق طيبة النشر',ed:'محمود حسنين عطا الصياد'}},
 adwa:{slug:'jam-adwa',t:'أضواء الفجر',g:0,n:72,s:{...J3,stem:'أضواء الفجر في جمع القراءات العشر',off:0,im:1,name:'أضواء الفجر في جمع القراءات العشر، الجزء الأول',ed:'عبد الحميد يوسف منصور'}},
 qawaid:{slug:'jam-qawaid',t:'قواعد جمع الطيبة',g:0,n:162,s:{item:'20200630_20200630_0453',br:['ia601901','ia801901'],dir:'/15/items/20200630_20200630_0453',stem:'كتاب قواعد جمع طيبة النشر فى القراءات العشر',off:0,im:1,name:'قواعد جمع طيبة النشر في القراءات العشر',ed:'حسين محمد محمد العشري'}},
 nur:{slug:'jam-nur',t:'نور القمرين',g:0,n:90,s:{item:'alfirdwsiy142457424247427il_201703',br:['ia800909','ia600909'],dir:'/14/items/alfirdwsiy142457424247427il_201703',stem:'نور القمرين في جمع البصريين اعداد الفقير إلى عفو ربه علي عبد المنعم صالح',off:0,im:1,name:'نور القمرين في جمع البصريين',ed:'علي بن عبد المنعم صالح'}},
 hady:{slug:'jam-hady',t:'هدي الأحباب',g:0,n:95,s:{item:'alfirdwsi4742474572574427y12ail_201703',br:['ia800803','ia600803'],dir:'/27/items/alfirdwsi4742474572574427y12ail_201703',stem:'هدي الأحباب في جمع الأصحاب من الطيبة اعداد الفقير إلي عفو ربه علي بن عبد المنعم صالح',off:0,im:1,name:'هدي الأحباب في جمع الأصحاب من الطيبة',ed:'علي بن عبد المنعم صالح'}},
 umda:{slug:'jam-umda',t:'عمدة الخلان',g:0,n:568,o:7,s:{item:'pdf_0324',br:['ia802800','ia902800'],dir:'/16/items/pdf_0324',stem:'pdf_0324',off:6,name:'عمدة الخلان في إيضاح زبدة العرفان',ed:'محمد أمين أفندي، طبعة قديمة'}}};
// كتب لا تُنسخ هنا: تُباع، أو يمنع أصحابها نسخها
const SOLD=[['الجواهر الخالدة، ومشرق اليسر، والكنوز الثمينة','أنور صبحي عابدين','تُباع في موقعه alanwaar.net'],['البسط في القراءات العشر','سمر العشا','تمنع مؤلفته نسخه'],['النجوم المنيرة','مالك جليدان','يمنع مؤلفه تصويره إلا بإذن مكتوب'],['التحفة المرضية','محمد إبراهيم سالم','دار البيان العربي'],['الطريقة المثلى في جمع القراءات العشر الصغرى','يسري طه العبد','دار خير زاد'],['إتحاف المهرة في جمع العشرة','قدري بن محمد','حقوق الطبع لمؤلفه']];
const GR=[['السبع','السبع'],['العشر الصغرى','العشر الصغرى'],['العشر الكبرى','العشر الكبرى'],[0,'تُفتح من أولها']];
let IX=null, D=null, cur=null, V=null, O=null;
const N='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_.~!*()+=:@';
async function index(){ if(IX) return IX; const r=await fetch(FILE).catch(()=>new Promise(z=>setTimeout(z,1500)).then(()=>fetch(FILE))); if(!r.ok) throw new Error(r.status); const j=await r.json(); for(const k in B) if(!j[k]) j[k]={n:[B[k].n],d:'',fix:1}; for(const k in j){ const x=j[k], P=[]; let p=x.o||0; if(!B[k]){ delete j[k]; continue; } if(x.fix) C().ayat().forEach(()=>P.push([B[k].o||0,0,1])); for(let i=0;i<x.d.length;i++){ p+=N.indexOf(x.d[i]); P.push([p,N.indexOf(x.y[i])/50,N.indexOf(x.s[i/5|0])>>(i%5)&1]); } x.P=P; x.all=x.n.reduce((a,b)=>a+b,0);
    const T=window.TafScan.BOOKS, b=B[k], s=b.s; if(!T[b.slug]) T[b.slug]=s.st?Object.assign({vols:vols(x.n,s.of),vstem:v=>s.st[v-1]},s):Object.assign({last:x.n[0]},s); }
  return IX=j; }
// رقم الصفحة في الكتاب كله إلى مجلدها وصورتها فيه
function at(k,g){ const n=IX[k].n; let v=0; while(v<n.length-1&&g>=n[v]){ g-=n[v]; v++; } const s=B[k].s; return {slug:s.st?TafScan._.vol(B[k].slug,v+1):B[k].slug,l:s.mv?s.mv(g):g,n:s.pn?s.pn(g):0}; }
const ord=(s,a)=>{ const L=C().ayat(); for(let i=0;i<L.length;i++) if(L[i].s===s&&L[i].a===a) return i; return -1; };
function css(){ if(document.getElementById('jamBkC')) return; const e=document.createElement('style'); e.id='jamBkC'; e.textContent=`
#jamBk{border:0;padding:0;margin:0;position:fixed;inset:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;background:#fff;color:var(--ink);overflow:hidden;direction:rtl}
#jamBk[open]{display:flex;flex-direction:column}#jamBk::backdrop{background:#fff}
#jamBk .t{display:flex;align-items:center;gap:6px;padding:7px 10px;padding-top:calc(7px + env(safe-area-inset-top))}
@media(max-width:560px){#jamBk .t .pta{display:none}}
#jamBk .t span{flex:1;text-align:center;font-size:16px;line-height:1.45;color:var(--green);font-weight:600}
#jamBk .t small{display:block;font-size:13.5px;color:var(--soft);font-weight:400}
#jamBk .t button,#jamBk .pv{font:inherit;font-size:15px;min-height:42px;padding:4px 12px;border-radius:12px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}
#jamBk .t button:disabled{opacity:.35}
#jamBk .g{display:flex;gap:6px;margin:0 10px 7px}
#jamBk .g button{font:inherit;font-size:15px;min-height:40px;border:1px solid #cfe3d6;border-radius:12px;padding:3px 12px;background:#fff;color:#1f5f35}
#jamBk .g button:first-child{flex:1;text-align:start;font-weight:600}
#jamBk .g button[aria-expanded=true]{background:var(--green);color:#fff}
#jamBk .l{flex:1;min-height:0;overflow:auto;border-top:1px solid var(--line);padding:2px 10px 10px}
#jamBk.ls .v,#jamBk.ls .ft{display:none}#jamBk .t .pta,#jamBk .ft .pta{border:0;padding:0;background:none;color:#1f5f35}#jamBk .ps{min-height:100%}
#jamBk .ft{display:flex;align-items:center;gap:6px;padding:2px 6px calc(2px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}#jamBk .ft button[data-go]{flex:1;font:inherit;font-size:15px;min-height:38px;padding:3px 6px;border-radius:12px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}#jamBk .ft button:disabled{opacity:.3}#jamBk:not(.ls) .l{display:none}
#jamBk .l h4{margin:7px 2px 4px;font-size:14px;color:var(--soft);font-weight:600}
#jamBk .l div{display:grid;grid-template-columns:1fr 1fr;gap:5px}
#jamBk .l button{font:inherit;font-size:15px;font-weight:600;line-height:1.3;min-height:42px;border:1px solid #cfe3d6;border-radius:11px;padding:2px 10px;background:#fff;color:#1f5f35;text-align:start;overflow:hidden}
#jamBk .l button small{display:block;font-size:13px;font-weight:400;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#jamBk .l button[aria-pressed=true]{background:var(--green);color:#fff}#jamBk .l button[aria-pressed=true] small{color:#fff}
#jamBk .l p{margin:0;padding:8px 2px;border-bottom:1px solid var(--line);font-size:16px;line-height:1.55}#jamBk .l p small{display:block;font-size:14px;color:var(--soft)}
#jamBk .v{flex:1;overflow:auto;border-top:1px solid var(--line);-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#jamBk .pv{display:none}
#jamBk .p{position:relative;max-width:860px;margin:0 auto;aspect-ratio:.69;border-bottom:1px solid var(--line);cursor:zoom-in;background:#fff}
#jamBk .p.on{aspect-ratio:auto}
#jamBk .p img{display:block;width:100%;height:auto;margin:0;border:0;border-radius:0}
#jamBk .p.w::after{content:"جارٍ تحميل صفحة الكتاب…";position:absolute;inset:0 0 auto;padding-top:30vh;text-align:center;font-size:15px;color:var(--soft)}
#jamBk .p.er::after{content:"لم تُفتح صورة هذه الصفحة. اضغط لإعادة المحاولة."}
#jamBk .m{position:absolute;right:0;width:6px;height:7%;background:var(--green);border-radius:4px 0 0 4px}
#jamBk .n{padding:24px;text-align:center;font-size:16px;color:var(--soft)}`; document.head.appendChild(e); }
function dlg(){ if(D) return D; css(); D=document.createElement('dialog'); D.id='jamBk'; D.setAttribute('aria-label','كتب جمع القراءات');
  D.innerHTML='<div class="t"><button class="rj" data-rj="1">'+Jam.RJS+'رجوع</button>'+PageTurn.arrow(-1)+'<span></span>'+PageTurn.arrow(1)+'<button data-x="1">إغلاق</button></div><div class="g"></div><div class="l"></div><div class="v"><div class="ps"></div></div><div class="ft">'+PageTurn.arrow(-1)+'<button data-go="-1">الآية السابقة</button><button data-go="1">الآية التالية</button>'+PageTurn.arrow(1)+'</div>';
  document.body.appendChild(D); V=D.querySelector('.v'); O=D.querySelector('.ps'); PageTurn.swipe(V,{el:()=>O,can,go:turn});   /* طلبه ٢٣ ديسمبر ٢٠٢٦: السحب بالإصبع يمينًا أو يسارًا يقلب صفحة الكتاب */
  D.addEventListener('click',e=>{ const b=e.target.closest('button,.p'); if(!b) return; const x=b.dataset; if(x.x) Jam.out(1); else if(x.rj){ if(D.classList.contains('ls')){ if(D._sold) list(); else { D.classList.remove('ls'); D.querySelector('.g button').setAttribute('aria-expanded','false'); } } else D.close(); } else if(x.pt) turn(+x.pt,0); else if(x.ls){ if(x.ls==='1') D.classList.toggle('ls'); list(); } else if(x.sold) list(1,1); else if(x.wy) JamWays.open(); else if(x.go){ if(cur) show(cur.i+(+x.go)); } else if(x.b){ if(!cur) return; D.classList.remove('ls'); cur.k=x.b; try{ localStorage.setItem('mus.jamBk',cur.k); }catch(q){} show(cur.i); } else if(x.up) up();
    else if(b.classList.contains('er')) pics(b); else if(b.classList.contains('on')){ const o=TafScan.BOOKS[b._at.slug]; if(b._at.n) o.off=b._at.l-b._at.n; TafScan.zoom(b._at.slug,b._at.l); } });
  V.addEventListener('scroll',()=>{ if(!cur||cur.none) return; more(); title(); },{passive:true}); return D; }
function list(z,sold){ const L=D.querySelector('.l'); D._sold=!!sold; D.querySelector('.g button').setAttribute('aria-expanded',D.classList.contains('ls'));
  L.innerHTML=sold?'<h4>لا تُنسخ هنا، لأنها تُباع أو يمنع أصحابها نسخها</h4>'+SOLD.map(x=>'<p>'+x[0]+'<small>'+x[1]+'، '+x[2]+'</small></p>').join('')+'<h4></h4><div><button data-ls="2">رجوع إلى الكتب</button></div>'
   :GR.map(([g,t])=>'<h4>'+t+'</h4><div>'+Object.keys(B).filter(k=>B[k].g===g).map(k=>'<button data-b="'+k+'" aria-pressed="'+(k===cur.k)+'">'+B[k].t+'<small>'+B[k].s.ed.split('،')[0]+'</small></button>').join('')+(g===0?'<button data-sold="1">كتب لا تُنسخ<small>تُباع أو يُمنع نسخها</small></button>':'')+'</div>').join(''); L.scrollTop=0; }
function page(g){ const p=document.createElement('div'); p.className='p w'; p.dataset.g=g; p._at=at(cur.k,g); const q=IX[cur.k].P[cur.i]; if(q[0]===g&&q[2]&&!IX[cur.k].fix){ const m=document.createElement('i'); m.className='m'; m.style.top=Math.max(0,q[1]*100-1)+'%'; p.append(m); } return p; }
async function pics(p){ p.classList.remove('er'); p.classList.add('w'); const {slug,l}=p._at; let im=p.querySelector('img'), ok=false; if(!im){ im=document.createElement('img'); im.alt='صفحة الكتاب'; im.style.display='none'; p.prepend(im); }
  for(const big of [0,1]){ if(!p.isConnected) return; try{ const r=await TafScan._.pic(slug,l,big); if(!p.isConnected) return; if(im.src!==r.u){ if(r.c) im.crossOrigin='anonymous'; const h=V.scrollTop, o=p.offsetHeight, above=p.getBoundingClientRect().bottom<V.getBoundingClientRect().top; const sh=()=>{ im.style.display=''; p.classList.remove('w'); p.classList.add('on'); if(!cur.moved) place(); else if(above) V.scrollTop=h+p.offsetHeight-o; }; im.onload=sh; im.src=r.u; } ok=true; }catch(e){} }
  if(!ok) p.classList.add('er'); }
// تقليب صفحة: الصفحات متتابعة تحت بعضها، فيُنتقل إلى أول الصفحة التالية أو السابقة، وتتبعها الآية المذكورة في العنوان
let aim=null;   // الصفحة التي يقصدها آخر تقليب، حتى لا يضيع تقليبان متتابعان
function now(){ const P=[...V.querySelectorAll('.p')], k=aim?P.indexOf(aim):-1; if(k>=0) return {P,i:k}; const top=V.getBoundingClientRect().top+Math.min(60,V.clientHeight*.1); let i=0; P.forEach((p,j)=>{ if(p.getBoundingClientRect().top<=top) i=j; }); return {P,i}; }
function can(d){ if(!cur||cur.none||D.classList.contains('ls')) return false; const {P,i}=now(); return P.length>0&&(d<0?i>0||cur.lo>0:i<P.length-1||cur.hi<IX[cur.k].all-1); }
let tn=0; const warm=()=>{ if(cur&&cur.lo>0){ const a=at(cur.k,cur.lo-1); TafScan._.pic(a.slug,a.l,0).catch(()=>{}); } };
async function turn(d,x){ if(!can(d)) return; cur.moved=1; let {P,i}=now(); if(d<0&&i===0){ const q=P[0]; up(); P=[...V.querySelectorAll('.p')]; i=P.indexOf(q); } if(d>0&&i===P.length-1){ const p=page(++cur.hi); O.append(p); pics(p); P.push(p); }
  const to=aim=P[i+d], my=++tn, ok=()=>/\b(on|er)\b/.test(to.className); if(!ok()){ O.style.transform=''; for(let k=0;k<100&&!ok();k++) await new Promise(r=>setTimeout(r,80)); if(my!==tn) return; if(!D.open||!to.isConnected){ aim=null; return; } x=0; }   // الصفحة التي أمامه تبقى حتى تجهز صورة الأخرى
  PageTurn.jump(V,O,d,x,()=>{ if(aim===to) aim=null; V.scrollTop+=to.getBoundingClientRect().top-V.getBoundingClientRect().top; const g=+to.dataset.g, L=IX[cur.k].P; if(!IX[cur.k].fix){ let n=L.findIndex(q=>q&&q[0]===g); if(n<0) for(let j=0;j<L.length&&L[j]&&L[j][0]<=g;j++) n=j; if(n>=0) cur.i=n; } more(); title(); warm(); }); }
function arrows(){ for(const b of D.querySelectorAll('.pta')) b.disabled=!can(+b.dataset.pt); }
// موضع الآية في أعلى الشاشة، وفوقه قليل مما قبله
function place(){ const q=IX[cur.k].P[cur.i], p=V.querySelector('[data-g="'+q[0]+'"]'); if(!p) return; V.scrollTop+=p.getBoundingClientRect().top-V.getBoundingClientRect().top+Math.max(0,(q[2]?q[1]-.05:q[1]-.25))*p.offsetHeight; }
function more(){ const x=IX[cur.k]; while(cur.hi<x.all-1&&(cur.hi<cur.to||V.scrollHeight-V.scrollTop-V.clientHeight<V.clientHeight*1.5)&&O.children.length<60){ const p=page(++cur.hi); O.append(p); pics(p); } }
function up(){ if(cur.lo<=0) return; cur.moved=1; const h=V.scrollHeight, t=V.scrollTop, p=page(--cur.lo); V.querySelector('.pv').after(p); V.scrollTop=t+V.scrollHeight-h-Math.min(p.offsetHeight,V.clientHeight*.8); pics(p); if(cur.lo<=0) V.querySelector('.pv').remove(); }
function title(){ const top=V.getBoundingClientRect().top+V.clientHeight*.3; let p=null; for(const x of V.querySelectorAll('.p')){ if(x.getBoundingClientRect().top<=top) p=x; } if(!cur.moved) p=V.querySelector('[data-g="'+IX[cur.k].P[cur.i][0]+'"]'); p=p||V.querySelector('.p'); if(!p) return; const S=TafScan.BOOKS[p._at.slug], y=C().ayat()[cur.i], q=IX[cur.k].P[cur.i];
  const h=(IX[cur.k].fix?B[cur.k].t:C().D().names[y.s-1]+' '+AR(y.a)+C().hn(y.s,y.a))+' <small>'+(S.v?'المجلد '+AR(S.pv[S.v-1])+'، ':'')+(S.im?'صورة ':'صفحة ')+AR(p._at.n||p._at.l+(S.im?1:-S.off))+(!q||q[2]?'':'، والموضع تقريبي')+'</small>', e=D.querySelector('.t span'); if(e._h!==h){ e._h=h; e.innerHTML=h; } arrows(); }
function show(i){ const L=C().ayat(); if(i<0||i>=L.length) return; const x=IX[cur.k], P=x.P; D.classList.remove('ls'); cur={k:cur.k,i,moved:0}; aim=null; tn++;
  D.querySelector('.g').innerHTML='<button data-ls="1" aria-expanded="false">'+B[cur.k].t+(B[cur.k].g?'، <small>'+B[cur.k].g+'</small>':'')+' ▾</button><button data-wy="1">طرق الجمع</button>';
  D.querySelector('[data-go="-1"]').disabled=i===0||!!x.fix; D.querySelector('[data-go="1"]').disabled=i===L.length-1||!!x.fix;
  if(!P[i]){ const y=L[i], k=cur.k; cur=null; const e=D.querySelector('.t span'); e.innerHTML=e._h=C().D().names[y.s-1]+' '+AR(y.a)+C().hn(y.s,y.a); O.innerHTML='<div class="n">'+(B[k].end||'')+'</div>'; cur={k,i,moved:1,none:1}; arrows(); return; }
  const g=P[i][0]; cur.lo=cur.hi=g; cur.to=Math.min(g+3,i+1<P.length?P[i+1][0]:g);
  O.innerHTML=g>0?'<button class="pv" data-up="1">الصفحة السابقة</button>':''; const p=page(g); O.append(p); place(); pics(p); more(); title(); warm(); }
async function open(s,a,m,bk){ const d=dlg(); let k=bk||(m===-1?'farida':m>0?'minah':''); if(!k){ try{ k=localStorage.getItem('mus.jamBk')||''; }catch(e){} if(!B[k]||B[k].g===0||B[k].g==='العشر الكبرى') k='futuh'; }
  cur=null; O.innerHTML='<div class="n">جارٍ فتح الكتاب…</div>'; try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } d.classList.remove('tdrop');
  try{ await index(); }catch(e){ O.innerHTML='<div class="n">يحتاج فهرس الكتاب إلى الاتصال بالإنترنت أول مرة. أغلق وأعد المحاولة.</div>'; return; }
  cur={k}; const i=ord(s,a); if(i>=0) show(i); }
for(const t of ['touchstart','wheel','pointerdown','keydown']) addEventListener(t,e=>{ if(cur&&D&&D.contains(e.target)&&e.target.closest('.v')) cur.moved=1; },{passive:true,capture:true});
if(/[?&]jbk=/.test(location.search)){ const m=/[?&]jbk=(\d+):(\d+)(?::(-?\d+))?(?::([a-z]+))?/.exec(location.search), t=setInterval(()=>{ if(!m||!C()||!C().ayat||!C().ayat()||!C().ayat().length||!window.TafScan) return; clearInterval(t); open(+m[1],+m[2],+(m[3]||0),m[4]); },300); }   // رابط مباشر للتجربة
return {open,AR,B}; })();
/* طرق الجمع عند أهل الأمصار (طلبه ٢٣ ديسمبر ٢٠٢٦: «وطرق الجمع أهل الشام والمدينة ومصر والمغاربة وغيرهم»):
   وصف كل طريقة من كتاب مفتوح على صفحته المطبوعة، وزر يجمع المقطع الذي أمامك بها حيث ضبطت الكتب صفتها (gather.js). */
window.JamWays=(function(){
'use strict';
const K=window.JamCore, C=()=>window.MushafCtx, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const hm=v=>({item:'qinmrwrch_06',br:['ia800907','ia600907'],dir:'/17/items/qinmrwrch_06',stem:'qinmrwrch_0'+v,off:-1,last:900,name:'قراءة الإمام نافع عند المغاربة، المجلد '+AR(v)});
const BK={nashr:{item:'35149waq',br:['ia801604','ia601604'],dir:'/3/items/35149waq',stem:'35099',off:-1,last:475,name:'النشر في القراءات العشر، الجزء الثاني'},
 ghayth:{item:'0767Pdf14',br:['ia800707','ia600707'],dir:'/0/items/0767Pdf14',stem:'0767  اقرا اونلاين كتاب    pdf   غيث النفع في القراءات السبع 1-4',off:1,last:1570,name:'غيث النفع في القراءات السبع'},
 hadi:{item:'waq45908',br:['ia600408','ia800408'],dir:'/17/items/waq45908',stem:'01_45908',off:-1,last:432,name:'الهادي شرح طيبة النشر، الجزء الأول'},
 abarat:{item:'waq110515',br:['ia600909','ia800909'],dir:'/19/items/waq110515',stem:'110515',off:-1,last:152,name:'مختصر العبارات لمعجم مصطلحات القراءات'},
 zubda:{item:'1_20260708_20260708_2232',br:['ia800401','ia600401'],dir:'/33/items/1_20260708_20260708_2232',stem:'زبدة العرفان في وجوه القرآن 1',off:0,last:456,name:'زبدة العرفان في وجوه القرآن، الجزء الأول'},hm4:hm(4),hm5:hm(5)};
const N='النشر ٢/', G='غيث النفع ';
const src=(b,p,t)=>[b,p,t];
// روجعت كلها على صفحاتها في ٢٣ ديسمبر ٢٠٢٦. الأخير في كل سطر: طريقة يجمع بها البرنامج المقطع الذي أمامك (gather.js)، أو فارغ
const WY=[
 ['sham','الشام','الجمع بالوقف','يقرأ الراوي الأول إلى وقف يحسن الابتداء بما بعده، ثم يعود إلى أول المقطع للراوي الذي بعده إن لم يندرج معه، حتى تتم الأوجه.','نسبها ابن الجزري والصفاقسي إلى أهل الشام. وقال ابن الجزري: وبه قرأت على عامة من قرأت عليه مصرًا وشامًا. والوقف هنا آخر المقطع الذي تختاره.',[['nashr',201,N+'٢٠١'],['ghayth',284,G+'٢٨٤']],'sham'],
 ['misr','مصر','الجمع بالحرف','إذا بلغ كلمة فيها خلاف أعادها وحدها حتى يستوفي أوجهها، ثم وقف عليها أو وصلها بآخر وجه انتهى إليه. وما تعلق بكلمتين، كالمد المنفصل، يُستوفى على الثانية.','نسبها ابن الجزري إلى المصريين، وزاد الصفاقسي المغاربة. وقرأ محيسن على عامر عثمان، وهو من مصر، بالجمع بالوقف.',[['nashr',201,N+'٢٠١'],['ghayth',284,G+'٢٨٤'],['hadi',429,'الهادي ١/٤٢٩']],'misr'],
 ['maghrib','المغرب','الإرداف: اسم الجمع عند المغاربة','نسب إليهم الصفاقسي الجمع بالحرف، وكذلك كان شيوخ القيجاطي الأندلسي. ووصف المنجرة المأخوذ به عندهم بأنه مركب من الحرف والوقف.','ولأهل سوس طريقة تخالف أهل الشمال، ولم يُوقف على صفتها. ولأن الكتب لم تضبط صفة واحدة، لا يجمع بها البرنامج.',[['ghayth',284,G+'٢٨٤'],['nashr',202,N+'٢٠٢'],['hm4',391,'حميتو ٤/٣٩١'],['hm4',400,'حميتو ٤/٤٠٠'],['abarat',53,'مختصر العبارات ٥٣']],''],
 ['madina','المدينة','مصحف جامعة طيبة','لم يُوقف على كتاب ينسب إلى أهل المدينة طريقة تخصّهم. وفي مصحف الجمع لجامعة طيبة بالمدينة يُبدأ بقالون، ثم يُعطف عليه من خالفه.','هذا وصف كتاب معاصر، وليس نسبة إلى أهل المدينة. وترتيبه في الآية ٩ من البقرة كترتيب هذا البرنامج، ولم يُقابَل غيرها.',[['*taibah',0,'مصحف الجمع عند هذه الآية']],''],
 ['istanbul','إستانبول','طريق إستانبول وطريق مصر','مدرستان بإستانبول: طريق إستانبول لأحمد المسيري، وعمدته «التيسير» ثم «تحبير التيسير». وطريق مصر لعلي المنصوري، وعمدته «الشاطبية» و«الدرة».','ولكل طريق مسلكان: الائتلاف والصوفي، والمتقن وعطاء الله. وهي في ترتيب المراجع والأوجه، لا في صفة الجمع، فلا يجمع بها البرنامج.',[['zubda',17,'زبدة العرفان ١/١٧'],['zubda',19,'١/١٩'],['zubda',22,'١/٢٢'],['zubda',25,'١/٢٥']],''],
 ['jazari','ابن الجزري','المركّب، ويسمى الجمع بالتوافق','يقرأ لقارئ، فإذا بلغ كلمة خالفه فيها أكثر القراء موافقة له وقف وأخرجه معه، ثم وصل إلى الوقف، وهكذا حتى ينتهي الخلاف.','ويبدأ ما بعده بمن وقف عليه. وإذا أخذ بالترتيب اختار تقديم ورش من طريق الأزرق، ثم الأصبهاني، ثم قالون، ثم أبي جعفر، وعليه يبدأ البرنامج هنا.',[['nashr',201,N+'٢٠١'],['nashr',202,N+'٢٠٢'],['nashr',205,N+'٢٠٥'],['ghayth',285,G+'٢٨٥']],'jazari'],
 ['safaqusi','الصفاقسي','العطف بالأقرب','يقرأ لقالون إلى الوقف، ومن اندرج معه لا يعيده، ثم يعيد لمن تخلّف، ويقدّم أقربهم خلافًا إلى موضع الوقف، فإن تزاحموا قدّم الأسبق.','وهي الأصل في هذا البرنامج. وفي «الطيبة»: يعطف أقربًا به فأقربا. وقال محقق «غيث النفع»: هي المعمول بها الآن في أغلب المعاهد.',[['ghayth',284,G+'٢٨٤'],['ghayth',285,G+'٢٨٥'],['hadi',430,'الهادي ١/٤٣٠']],'safaqusi'],
 ['aya','بالآية','الجمع بالآية','كالجمع بالوقف، غير أن الوقف آخر الآية دائمًا: يقرؤها إلى آخرها، ثم يعيدها لقارئ بعد قارئ حتى ينتهي الخلاف.','أراد أصحابها السلامة من التركيب، وردّ ابن الجزري بأن كثيرًا من الآيات لا يتم الوقف عليه.',[['nashr',202,N+'٢٠٢'],['abarat',54,'مختصر العبارات ٥٤']],'aya'],
 ['tanasub','التناسب','الجمع بالتناسب','إذا بدأ بالقصر أتى بما فوقه حتى آخر مراتب المد، وإذا بدأ بالإشباع نزل إلى القصر. وكذلك الفتح ثم التقليل ثم الإمالة، والنقل ثم التحقيق ثم السكت.','قال ابن الجزري: لا تُسلك إلا مع من كان قوي الاستحضار. وهي ترتيب للأوجه، لا صفة للجمع، فلا يجمع بها البرنامج.',[['nashr',204,N+'٢٠٤'],['nashr',205,N+'٢٠٥'],['abarat',54,'مختصر العبارات ٥٤']],'']];

let D=null, cur='sham';
function css(){ if(document.getElementById('jamWyC')) return; const e=document.createElement('style'); e.id='jamWyC'; e.textContent=`
#jamW{border:0;padding:0;margin:0 auto;position:fixed;inset:0;width:100%;max-width:680px;height:100vh;height:100dvh;max-height:none;background:#fff;color:#111;overflow:hidden;direction:rtl}
#jamW[open]{display:flex;flex-direction:column}#jamW::backdrop{background:#fff}
#jamW button{font:inherit;cursor:pointer;border:1px solid #cfe3d6;background:#fff;color:#1f5f35;border-radius:11px}
#jamW .t{display:flex;align-items:center;gap:8px;padding:7px 12px;padding-top:calc(7px + env(safe-area-inset-top))}#jamW .t b{flex:1;font-size:18px;color:var(--green)}#jamW .t button{min-height:40px;padding:3px 14px;font-size:15px}
#jamW .g{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:0 12px 6px}#jamW .g button{min-height:36px;font-size:15px;font-weight:600;padding:2px}
#jamW .g button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamW .b{flex:1;min-height:0;overflow:auto;border-top:1px solid var(--line);padding:5px 14px 10px;font-size:15.5px;line-height:1.65}
#jamW h3{margin:0;font-size:17px;color:#14532d}#jamW p{margin:0 0 3px}#jamW .k{color:#5b6660;font-size:14.5px;line-height:1.6}
#jamW .go{display:block;width:100%;min-height:46px;margin:8px 0 2px;font-size:16.5px;font-weight:600;background:var(--green)!important;border-color:var(--green)!important;color:#fff!important}
#jamW .s{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 6px}#jamW .s button{font-size:14px;min-height:38px;padding:2px 10px}`; document.head.append(e); }
function dlg(){ if(D) return D; css(); D=document.createElement('dialog'); D.id='jamW'; D.setAttribute('aria-label','طرق جمع القراءات');
  D.innerHTML='<div class="t"><button class="rj" data-rj="1">'+Jam.RJS+'رجوع</button><b>طرق جمع القراءات</b><button data-x="1">إغلاق</button></div><div class="g"></div><div class="b"></div>'; document.body.append(D);
  D.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const x=b.dataset; if(x.x) Jam.out(1); else if(x.rj) D.close(); else if(x.go){ D.close(); document.querySelectorAll('dialog[open]').forEach(q=>{ if(q.id==='jamBk'||q.id==='jamL') q.close(); }); Jam.way(x.go); } else if(x.w){ cur=x.w; draw(); } else if(x.s){ const [k,p]=x.s.split('|'); if(k[0]==='*'){ const S=Jam.state, B0=document.getElementById('jamBk'); if(B0&&B0.open) D.close(); JamBooks.open(S.s,S.a1,0,k.slice(1)); } else { const T=TafScan.BOOKS, s='jw-'+k; if(!T[s]) T[s]=Object.assign({},BK[k]); TafScan.zoom(s,+p+BK[k].off); } } });
  return D; }
function draw(){ const d=dlg(), w=WY.find(x=>x[0]===cur); d.querySelector('.g').innerHTML=WY.map(x=>'<button data-w="'+x[0]+'" aria-pressed="'+(x===w)+'">'+x[1]+'</button>').join('');
  let h='<h3>'+w[2]+'</h3><p>'+w[3]+'</p><p class="k">'+w[4]+'</p><div class="s">'+w[5].map(s=>'<button data-s="'+s[0]+'|'+s[1]+'">'+s[2]+'</button>').join('')+'</div>';
  if(w[6]) h+='<button class="go" data-go="'+w[6]+'">'+(w[6]==='aya'?'اجمع الآية كاملة بهذه الطريقة':'اجمع المقطع بهذه الطريقة')+'</button>';
  d.querySelector('.b').innerHTML=h; d.querySelector('.b').scrollTop=0; }
function open(k){ if(k) cur=k; const d=dlg(); draw(); try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } d.classList.remove('tdrop'); }
if(/[?&]jw=/.test(location.search)){ const t=setInterval(()=>{ if(!C()||!C().ayat||!C().ayat()||!C().ayat().length||!window.TafScan) return; clearInterval(t); open(/[?&]jw=(\w+)/.exec(location.search)[1]); },300); }   // رابط مباشر للتجربة
return {open,NSH:BK.nashr}; })();
