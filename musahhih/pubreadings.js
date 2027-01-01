/* القراءات في الآية أو الكلمة من بيانات البرنامج العامة وحدها (data/jam.json والمتون)، لمن ليس عنده ملف القراءات الخاص:
   من يقرأ كيف، بالألفاظ، مع بيت الشاهد. لا يُذكر إلا ما في البيانات، وما علّمته للمراجعة قيل فيه ذلك. */
(function (G) {
  'use strict';
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var MATN = { S: ['shatibiyya', 'الشاطبية'], D: ['durrah', 'الدرة'], T: ['tayyiba', 'الطيبة'] };
  var WAQF = { hwq: 'وقف حمزة' };                                // jam.js يسبق لفظ هذا النوع بـ«وقف حمزة: » (PRE)؛ وكل صفوفه في البيانات وقفية (m = 2)

  /* خيارات الراوي في الموضع: [رقم الخيار، الشرط]؛ ٠ هو «الباقون». منقولة بنصها من jam.js (entries و sat) لأنهما غير مُصدَّرتين. */
  function entries(t, r) {
    var b = 1 << r, e = [], listed = false;
    (t.c || []).forEach(function (g) { if (g[0] & b) { e.push([0, g[1] || null]); listed = true; } });
    t.o.forEach(function (o, k) { o[1].forEach(function (g) { if (g[0] & b) { e.push([k + 1, g[1] || null]); listed = true; } }); });
    return listed ? e : [[0, null]];
  }
  function sat(c, v) {
    if (!c) return true;
    for (var x in c) { if (v[x] == null) continue; if (Array.isArray(c[x]) ? c[x].indexOf(v[x]) < 0 : c[x] !== v[x]) return false; }
    return true;
  }

  function make(env) {
    var K = env.JamCore;
    if (!K || !K.SG || !K.KB || typeof K.names !== 'function') throw new Error('pubReadings: يلزم JamCore من jam.js');
    var MT = {};
    function matn(k) {                                        // أبيات المتن مرقّمة من ١ على ترتيب الأبواب، كما يعدّها jam.js
      if (MT[k] !== undefined) return MT[k];
      var j = env.mutun && env.mutun[k]; if (!j || !j.chapters) return MT[k] = null;
      var L = [null], C = [null]; j.chapters.forEach(function (c) { (c.b || []).forEach(function (b) { L.push(b); C.push(c.t || ''); }); });
      return MT[k] = { L: L, C: C };
    }
    function bayt(ref) {
      var m = MATN[ref[0]], n = +ref.slice(1), o = { ref: ref, n: n, matn: m ? m[1] : '', key: m ? m[0] : '', found: false };
      var M = m && matn(m[0]), v = M && M.L[n];
      if (v) { o.found = true; o.sadr = v[0]; o.ajuz = v[1]; o.chapter = M.C[n]; }
      return o;
    }

    /* ما يقرؤه الراوي r في الموضع t: لكل خيار، هل هو وجهه الوحيد أم أحد وجهيه، وعلى أي وجه من أوجهه المسماة.
       تُعدّ أوجه الراوي الجائزة من JamCore نفسه (Y.assign) كما يفعل محرك الجمع، فلا يُنسب إليه وجه ممتنع. */
    function rawiView(t, r, Y) {
      var E = entries(t, r), vars = {}, V, as, by = {}, order = [];
      E.forEach(function (x) { if (x[1]) for (var q in x[1]) vars[q] = 1; });
      V = Object.keys(vars);
      if (!V.length) as = [{}]; else { try { as = Y.assign(r, V); } catch (e) { as = null; } }
      if (!as || !as.length) return null;                     // لا يُعرف لهذا الراوي وجه جائز هنا: يُقال إن البيانات لا تكفي
      as.forEach(function (v) {
        var o = []; E.forEach(function (x) { if (sat(x[1], v) && o.indexOf(x[0]) < 0) o.push(x[0]); });
        if (!o.length) o = [0];
        o.forEach(function (k) { if (!by[k]) { by[k] = { vs: [], shared: 0 }; order.push(k); } by[k].vs.push(v); if (o.length > 1) by[k].shared++; });
      });
      return { V: V, as: as, by: by, order: order };
    }
    function wajhNote(view, k, label, Y) {                    // '' = وجهه الوحيد؛ وإلا «بخلف عنه» أو «على وجه …»
      if (view.order.length === 1) return '';
      var x = view.by[k], names = [], unnamed = false;
      view.V.forEach(function (q) {
        var all = {}, mine = {}; view.as.forEach(function (v) { all[v[q]] = 1; }); x.vs.forEach(function (v) { mine[v[q]] = 1; });
        var a = Object.keys(all), m = Object.keys(mine); if (m.length >= a.length) return;      // هذا المتغير لا يقيّد الخيار
        var nm = m.map(function (val) { return Y.VN[q] && Y.VN[q][val]; });
        if (nm.some(function (z) { return !z; })) { unnamed = true; return; }
        names.push(nm.join(' أو '));
      });
      if (!names.length || unnamed) return 'بخلف عنه';
      var s = names.join(' و');
      if (s === label) return 'بخلف عنه';                    // اسم الوجه هو لفظ الخيار نفسه: يكفي ذكر الخلف
      return (x.shared ? 'بخلف عنه، ' : '') + 'على وجه ' + s;
    }

    function pubReadings(s, a, opts) {
      opts = opts || {};
      var kub = !!opts.kubra, D = kub ? env.jamk : env.jam, Y = kub ? K.KB : K.SG;
      var out = { s: s, a: a, sura: env.suraName ? env.suraName(s) : '', system: kub ? 'العشر الكبرى (طريق الطيبة)' : 'العشر الصغرى (طريقا الشاطبية والدرة)', kubra: kub, loci: [], notes: [] };
      var ay = env.ayah(s, a);
      if (!ay) { out.error = 'لا توجد آية بهذا الرقم.'; return out; }
      if (!D || !D.A || !D.T) { out.error = 'لم تكتمل القراءات بعد.'; return out; }
      var W = ay.u.split(' '), row = D.A[s + ':' + a] || [], nx = env.ayah(s, a + 1), lim = opts.lim ? opts.lim & Y.ALL : Y.ALL;
      out.text = ay.u; out.words = W;
      var mine = -1; if (opts.rawi != null) { mine = typeof opts.rawi === 'number' ? opts.rawi : (D.R || []).indexOf(opts.rawi); if (mine >= 0) out.rawi = Y.RN[mine]; }
      for (var z = 0; z < row.length; z += 2) {
        var w = row[z], t = D.T[row[z + 1]];
        if (!t || w < 0 || w >= W.length) { out.notes.push('خلل في مصادر البرنامج عند الكلمة ' + AR(w + 1) + '.'); continue; }
        if (opts.w != null && opts.w >= 0 && w !== opts.w) continue;
        if (opts.notW != null && w === opts.notW) continue;                       // «بقية مواضع الخلاف في الآية»
        var L = { w: w, word: W[w], id: row[z + 1], kind: t.k, farsh: t.k === 'f', when: [], review: !!t.r, readings: [], rest: null, bayts: [], notes: [] };
        // متى يكون هذا الخلاف (من m و j و e، على ما يعمل به JamCore.loci)
        L.next = w + 1 < W.length ? W[w + 1] : nx ? nx.u.split(' ')[0] : null; L.nextAyah = !(w + 1 < W.length);
        if (t.e && L.next != null) L.when.push('مع الكلمة التالية «' + L.next + '»' + (L.nextAyah ? ' (أول الآية التالية)' : ''));
        if (t.m === 1) L.when.push('وصلًا');
        if (t.m === 2) L.when.push((t.k === 'maf' && t.e ? 'عند الوقف على الكلمة التالية' : 'عند الوقف عليها') + (WAQF[t.k] ? ' (' + WAQF[t.k] + ')' : ''));
        if (t.j === 1) L.when.push('عند وصلها بما قبلها');
        if (t.j === 2) L.when.push('عند الابتداء بها');
        // من يقرأ كل خيار
        var P = '', nOpt = t.o.length, plain = [], khulf = [], k, r, unknown = 0;
        for (k = 0; k <= nOpt; k++) { plain.push(0); khulf.push({}); }
        var hafsOnly = -1, mineV = null, twoWords = t.N != null || t.o.some(function (x) { return x[3] != null; });
        for (r = 0; r < Y.N; r++) {
          var v = rawiView(t, r, Y);
          if (!v) { unknown |= 1 << r; continue; }
          if (r === Y.HF && v.order.length === 1) hafsOnly = v.order[0];
          if ((1 << r) & lim) { var un = {}; entries(t, r).forEach(function (x) { if (!x[1]) un[x[0]] = 1; }); if (Object.keys(un).length > 1) L.khulfUnnamed = true; }
          if (r === mine) mineV = v;
          v.order.forEach(function (kk) {
            var lab = kk ? t.o[kk - 1][0] : t.d, n = wajhNote(v, kk, lab, Y);
            if (!n) plain[kk] |= 1 << r; else khulf[kk][n] = (khulf[kk][n] || 0) | 1 << r;
          });
        }
        var mk = function (kk) {
          var o = kk ? t.o[kk - 1] : null, lab = kk ? o[0] : t.d, R = { label: lab ? P + lab : '', mask: plain[kk] & lim, who: K.names(plain[kk] & lim, Y), khulf: [] }, all = plain[kk];
          Object.keys(khulf[kk]).forEach(function (n) { var m = khulf[kk][n]; all |= m; if (m & lim) R.khulf.push({ note: n, mask: m & lim, who: K.names(m & lim, Y) }); });
          R.all = all & lim;
          // الصورة المرسومة: من البيانات، أو كلمة المصحف نفسها إن كان هذا وجهَ حفص الوحيد في الفرش
          var f = kk ? o[2] : t.D, nf = kk ? o[3] : t.N;
          if (f != null) { R.form = f; R.formFrom = 'data'; } else if (t.k === 'f' && hafsOnly === kk) { R.form = W[w]; R.formFrom = 'mushaf'; }
          if (nf != null) { R.nextForm = nf === '∅' ? '' : nf; R.nextDropped = nf === '∅'; }
          else if (R.formFrom === 'mushaf' && twoWords && L.next != null && !L.nextAyah) R.nextForm = L.next;      // خلاف في كلمتين: وجه حفص هو كلمتا المصحف
          if (hafsOnly === kk) R.hafs = true;
          return R;
        };
        for (k = 1; k <= nOpt; k++) { var o1 = mk(k); if (o1.all) L.readings.push(o1); }
        var rest = mk(0);
        if (rest.all) { rest.isRest = true; if (!t.d) { rest.silent = true; L.notes.push('لم تصف مصادر البرنامج قراءة الباقين في هذا الموضع.'); } L.rest = rest; }
        if (unknown & lim) L.notes.push('لا تكفي مصادر البرنامج لتعيين وجه: ' + K.names(unknown & lim, Y) + '.');
        if (L.readings.some(function (x) { return x.khulf.length; }) || (L.rest && L.rest.khulf.length)) L.khulf = true;      // في الموضع راوٍ له أكثر من وجه
        if (t.r) L.notes.push('للمراجعة على شيخك: هذا الموضع يحتاج إلى مراجعة.');
        if (t.k === 'f' && t.z && t.D == null && L.rest && !L.rest.silent) L.notes.push('لم تُرسم في مصادر البرنامج صورة قراءة الباقين، فذُكر وصفها فقط.');
        if (t.k !== 'f') L._usul = true;
        if (mine >= 0) {
          L.mine = mineV ? mineV.order.map(function (kk) { var lab = kk ? t.o[kk - 1][0] : t.d; return { label: lab ? P + lab : '', note: wajhNote(mineV, kk, lab, Y), rest: !kk }; }) : null;
        }
        // الشاهد
        (t.b || []).forEach(function (x) { L.bayts.push(bayt(x)); });
        if (!L.bayts.length) L.notes.push('لم تذكر مصادر البرنامج بيتًا شاهدًا لهذا الموضع.');
        else if (L.bayts.some(function (b) { return !b.found; })) L.notes.push('في مصادر البرنامج رقم بيت لا يوجد في نص المتن.');
        if (!kub && L.bayts.length && !(t.b || []).some(function (x) { return x[0] === 'S'; })) {
          var first = null, diff = false;                                         // هل اختلف رواة السبعة (الأربعة عشر الأوائل) فيما بينهم؟
          for (r = 0; r < 14; r++) { var e = entries(t, r).map(function (x) { return x[0]; }).sort().join(','); if (first === null) first = e; else if (e !== first) diff = true; }
          if (diff) { L.noShatibiyya = true; L.notes.push('اختلف القراء السبعة هنا، ولم تذكر مصادر البرنامج بيتًا من الشاطبية، بل من الدرة وحدها.'); }
        }
        out.loci.push(L);
      }
      // كلمة فيها خلاف فرش وخلاف أصول معًا: البيانات لا تبيّن أيجري حكم الأصول على كل قراءة من قراءات الفرش
      var fw = {}; for (z = 0; z < row.length; z += 2) { var tt = D.T[row[z + 1]]; if (tt && tt.k === 'f' && (tt.o.length > 1 || tt.d || tt.z)) fw[row[z]] = 1; }
      out.loci.forEach(function (L) { if (L._usul && fw[L.w]) { L.mixed = true; } delete L._usul; });
      out.none = !out.loci.length;
      if (out.none) out.notes.push(opts.w != null && opts.w >= 0 && row.length
        ? 'لا تذكر مصادر البرنامج خلافًا في هذه الكلمة.'
        : 'لا تذكر مصادر البرنامج خلافًا في هذه الآية ' + (kub ? 'من طريق الطيبة.' : 'من طريقي الشاطبية والدرة.'));
      return out;
    }

    // ---- العرض نصًّا ----
    function whoLine(R) {
      var parts = []; if (R.who) parts.push((R.isRest ? 'الباقون، وهم: ' : '') + R.who);
      R.khulf.forEach(function (q) { var c = q.who.split('، ').length; parts.push(q.who + ' (' + (c > 1 ? q.note.replace('بخلف عنه', c > 2 ? 'بخلف عنهم' : 'بخلف عنهما') : q.note) + ')'); });
      return parts.join('؛ و');
    }
    function formTxt(R, L) {
      if (R.form == null && R.nextForm == null) return '';
      var f = R.form != null ? R.form : L.word, s = '«' + f + (R.nextForm ? ' ' + R.nextForm : '') + '»';
      if (R.nextDropped) s += ' (وتسقط الكلمة التالية' + (L.next ? ' «' + L.next + '»' : '') + ')';
      return s;
    }
    function text(res) {
      if (res.error) return res.error;
      var o = [], h = 'سورة ' + res.sura + '، الآية ' + AR(res.a) + ' — ' + res.system;
      o.push(h); o.push(res.text);
      if (res.none) { o.push(res.notes.join(' ')); return o.join('\n'); }
      var seenB = {};
      res.loci.forEach(function (L) {
        o.push('');
        o.push('الكلمة ' + AR(L.w + 1) + ' «' + L.word + '»' + (L.farsh ? ' — فرش' : '') + (L.when.length ? ' — ' + L.when.join('، ') : ''));
        var line = function (R) { var lab = R.silent ? '(بلا وصف في مصادر البرنامج)' : R.label, f = formTxt(R, L); o.push('  • ' + lab + (f && f !== '«' + R.label + '»' ? ' ' + f : '') + ': ' + whoLine(R)); };
        L.readings.forEach(line); if (L.rest) line(L.rest);
        if (L.mine) o.push('  ← ' + res.rawi + ': ' + L.mine.map(function (m) { return (m.label || '(بلا وصف في مصادر البرنامج)') + (m.note ? ' (' + m.note + ')' : ''); }).join('، أو '));
        var again = [];
        L.bayts.forEach(function (b) {
          if (seenB[b.ref]) { again.push(b.matn + ' ' + AR(b.n)); return; } seenB[b.ref] = 1;
          o.push('  ' + b.matn + '، البيت ' + AR(b.n) + (b.found ? ': ' + b.sadr + ' … ' + b.ajuz + (b.chapter ? '  [' + b.chapter + ']' : '') : ' (غير موجود في نص المتن)'));
        });
        if (again.length) o.push('  الشاهد (سبق نصه): ' + again.join('، '));
        L.notes.forEach(function (n) { o.push('  ※ ' + n); });
      });
      res.notes.forEach(function (n) { o.push('※ ' + n); });
      return o.join('\n');
    }
    // ---- العرض في نافذة الكلمة (أصناف البرنامج نفسها: qc و qw و qrd و qb و small) ----
    function html(res, esc) {
      esc = esc || function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
      if (res.error) return '<div class="small">' + esc(res.error) + '</div>';
      if (res.none) return '<div class="small">' + esc(res.notes.join(' ')) + '</div>';
      var seen = {};
      var card = function (L) {
        var h = '<div class="qc"><div class="qw">' + esc(L.word) + (L.when.length ? ' <span class="tag">' + esc(L.when.join('، ')) + '</span>' : '') + (L.review ? ' <span class="tag y">يراجعه شيخ</span>' : '') + '</div><ul class="qrd">';
        var li = function (R) { var f = formTxt(R, L); h += '<li><b>' + esc(R.silent ? 'الباقون' : R.label) + (f && f !== '«' + R.label + '»' ? ' ' + esc(f) : '') + '</b>: ' + esc(R.silent ? R.who : whoLine(R)) + '</li>'; };
        L.readings.forEach(li); if (L.rest) li(L.rest); h += '</ul>';
        L.bayts.forEach(function (b) { if (!b.found || seen[b.ref]) return; seen[b.ref] = 1; h += '<div class="qb">' + esc(b.sadr) + '<br>' + esc(b.ajuz) + '<div class="small">' + esc(b.matn) + '، البيت ' + AR(b.n) + '</div></div><bayt-sharh m="' + b.key + '" n="' + b.n + '"></bayt-sharh>'; });
        return h + '</div>';
      };
      // أحكام الأصول في كلمة فيها فرش تُطوى تحته
      var F = [], U = []; res.loci.forEach(function (L) { (L.mixed ? U : F).push(L); });
      return F.map(card).join('') + (U.length ? '<details class="qmore2"><summary>أحكام الأصول في ' + (res.loci.every(function (L) { return L.w === U[0].w; }) ? 'هذه الكلمة' : 'كلمات الفرش') + ' (' + AR(U.length) + ')</summary>' + U.map(card).join('') + '</details>' : '');
    }
    // ---- العرض الموجز للموسوعة: كل موضع بلفظه ومن يقرأ به ومتى، والباقون بلفظهم بلا سرد أسمائهم. ومواضع الأصول التي حكمها واحد تُجمع في سطر.
    function brief(res, esc) {
      var F = [], U = [], by = {};
      res.loci.forEach(function (L) {
        var line = function (R) {
          var lab = R.silent ? 'لم تصفها مصادر البرنامج' : R.label, f = L.farsh ? formTxt(R, L) : '', q = R;
          if (R.isRest && R.who) q = { who: 'الباقون', khulf: R.khulf };
          // وصفٌ هو نفسه لفظ القراءة («مَالِكِ») يُكتب مرة واحدة برسم المصحف
          var word = !R.silent && L.farsh && lab.split(' ').every(function (x) { return /[\u064B-\u0652]/.test(x); });
          f = f.replace(/[«»]/g, '');
          return '<div>' + (word ? '<span class="w">' + esc(f || lab) + '</span>' : '<b>' + esc(lab) + '</b>' + (f ? ' <span class="w">' + esc(f) + '</span>' : '')) + ': ' + esc(whoLine(q)) + '</div>';
        };
        var body = L.readings.map(line).join('') + (L.rest ? line(L.rest) : '');
        var next = L.when.some(function (x) { return x.indexOf('مع الكلمة التالية') === 0; }), when = L.when.filter(function (x) { return x.indexOf('مع الكلمة التالية') !== 0; });
        if (next && L.nextAyah) when.unshift('مع أول الآية التالية');
        var word = L.word + (next && !L.nextAyah ? ' ' + L.next : ''), tag = when.join('، ');
        var k = (L.farsh ? 'f' : '') + tag + '|' + (L.review ? 1 : 0) + '|' + body, g = by[k];
        if (!g) { g = by[k] = { words: [], tag: tag, review: L.review, body: body }; (L.farsh ? F : U).push(g); }
        if (g.words.indexOf(word) < 0) g.words.push(word);
      });
      var card = function (g) {
        return '<div class="qr"><span class="w">' + g.words.map(esc).join('، ') + '</span>' + (g.tag ? '<span class="k">' + esc(g.tag) + '</span>' : '') + (g.review ? '<span class="k rv">يراجعه شيخ</span>' : '') + g.body + '</div>';
      };
      return { farsh: F.map(card), usul: U.map(card) };
    }
    return { pubReadings: pubReadings, text: text, html: html, brief: brief, entries: entries, rawiView: rawiView, env: env };   // rawiView: للتحقق والاختبار
  }

  G.PubReadings = { make: make, AR: AR };
})(typeof window !== 'undefined' ? window : globalThis);
