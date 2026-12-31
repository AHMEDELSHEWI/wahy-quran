/* مُصحِّح التلاوة — تثبيت المتشابه أثناء القراءة (طلبه ٢٨ و٣١ ديسمبر): في الشريط السفلي وحده، فلا يغطي الصفحة: موضعه بجانب السورة المتشابهة وآيتها، والفرق بالأحمر
   بعد المشترك، ثم العلامة المميزة، ثم الفرق قبل المشترك. لا يظهر شيء قبل أن يقرأ الكلمات الثلاث التي بعد المشترك. واللوحة كاملة لا تُفتح إلا بلمسه.
   data/tathbit.json (made by quran-corrector/mutashabihat/tathbit/build2.js): t = for an ayah that has a close look-alike, that one place [surah, ayah, a word of the shared stretch here, the same word there,
   the side shown first (1 after the shared words, -1 before them, 0 the shared words' own vowels), the sign]. The sign: a number = g, the books' signs [0 al-Karmani / 1 al-Sakhawi, printed page, the surah
   al-Karmani is speaking of, his words]; 'L' = the letter of the surah's name (surahkeys.js, a book's or the program's own); a list = one of our own, each proved from the text when the file is made (said()). */
(function (root) {
  'use strict';
  const doc = root.document, STEP = 6500, LATE = 45000;
  let J = null, P = null, bad = 0, box = null, bar = null, cur = null, Q = [], tick = 0, held = 0;
  const load = () => P || (P = fetch('data/tathbit.json?v=2').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => J = j).catch(() => { P = null; bad = Date.now(); return null; }));
  const raw = () => root.Mutashabih.raw();
  // the close look-alike of an ayah (one at most): here = the shared words that stand in this ayah, X = both places whole, three words before and three after
  function traps(a, idx, ayat) {
    if (!J && !(bad && Date.now() - bad < 60000)) { load(); return []; }
    const M = root.Mutashabih, ai = ayat.indexOf(a), out = [];
    // the file cannot be had: the longest shared stretch, if it is long enough to be mistaken
    if (!J) { const r = M.find(ai, -1, 1)[0]; if (!r || r.len < 5) return out; return put(out, M, ai, r.other, r.here[0], r.there[0], 1, null); }
    for (const [s, n, w, v, d, g] of J.t[a.s + ':' + a.a] || []) { const o = idx[s + ':' + n], bi = o ? ayat.indexOf(o) : -1; if (bi >= 0) put(out, M, ai, bi, w, v, d, g); }
    return out;
  }
  function put(out, M, ai, bi, w, v, d, g) { const X = M.around(ai, w, w + 1, bi, v, v + 1, 3), L = X.here.list.filter(x => x.i === ai && x.c === 'sh'); if (!L.length) return out;
    const r = { other: bi, here: [L[0].w, L[L.length - 1].w + 1], there: [v, v + 1], X, d, g }; if (differs(ai, r)) out.push(r); return out; }
  // ---------- the words as he reads them ----------
  const F = {};   // what index.html lends: ayat, esc, AR, AYN, names, words (an ayah's words in Hafs), form (the same word where his rawi has it otherwise), mark (an ayah's number), on (is he reciting)
  const E = s => '<span class="e">' + s + '</span>', cell = g => ({ i: raw().P[g], w: g - raw().first[raw().P[g]] });
  const formOf = x => { const a = raw().A[x.i]; try { return F.form ? F.form(a.s, a.a, x.w) : null; } catch (e) { return null; } };
  const plain = x => { const f = formOf(x); return f ? f.gone ? '' : f.t : F.words(raw().A[x.i])[x.w] || ''; }, bare = x => root.Mutashabih.strip(plain(x));
  // is a word in his riwaya the one that the sign was made from (Hafs's)?
  const same = x => { const f = formOf(x); return !f || !f.gone && root.Mutashabih.strip(f.t) === root.Mutashabih.strip(raw().A[x.i].u.split(' ')[x.w]); };
  // a word written with what is marked in it: the letter of the sign, or the vowels that differ
  function word(x, key) { const f = formOf(x), M = root.Mutashabih; if (f && f.gone) return ''; const t = f ? f.t : F.words(raw().A[x.i])[x.w] || '', k = key && key.i === x.i && key.w === x.w && key;
    const h = f && f.html ? f.html : k ? root.SurahKeys.wordHTML(t, k) : x.v && (!f || !f.red) ? M.paintV(t, x.v, F.esc, 'dv') : F.esc(t);
    return '<span class="' + x.c + '"' + (f && !f.html ? ' style="font-family:\'' + f.fam + '\'"' : '') + '>' + h + '</span>'; }
  const ends = x => x.w === raw().A[x.i].u.split(' ').length - 1, num = x => F.mark(raw().A[x.i]), tie = s => '<span style="white-space:nowrap">' + s + '</span>';
  function split(sd) { const L = sd.list, a = L.findIndex(x => x.c === 'sh'); let b = L.length; while (b > a && L[b - 1].c !== 'sh') b--; return { pre: L.slice(0, a), sh: L.slice(a, b), post: L.slice(b) }; }
  const vow = (H, T) => H.sh.some(x => x.v) || T.sh.some(x => x.v);
  // does the pair differ in his riwaya beside the shared words? A place that he reads alike is not shown; the side shown first is one that differs
  function edge(H, T, d) { const h = d > 0 ? H.post[0] : H.pre[H.pre.length - 1], t = d > 0 ? T.post[0] : T.pre[T.pre.length - 1]; return !!(h || t) && !(h && t && bare(h) === bare(t)); }
  function differs(ai, r) { const H = split(r.X.here), T = split(r.X.there), L = [r.d, 1, -1, 0].filter(d => d ? edge(H, T, d) : vow(H, T)); if (!L.length) return false; r.side = L[0]; return true; }
  // ---------- the sign ----------
  // { y: the letters marked in the names and the words, t: the sign in words, by: whose it is, short } or null. A sign whose words he reads otherwise is left out
  function sign(ai, r) { if (r.sg !== undefined) return r.sg; let o = null; const g = r.g, X = r.X, SK = root.SurahKeys, nm = i => '«' + F.esc(F.names()[raw().A[i].s - 1]) + '»', q = x => '<span class="wd">«' + F.esc(plain(x)) + '»</span>';
    const OWN = 'مقترح من البرنامج', at = i => raw().A[i].s === raw().A[ai].s ? 'الآية ' + F.AR(F.AYN(raw().A[i])) : nm(i);
    if (typeof g === 'number') { const b = J.g[g]; o = { t: b[0] ? F.esc(b[3]).split('\n').map(z => z.replace(' * ', ' … ')).join('<br>') : F.esc(b[3]), by: b[0] ? 'السخاوي، ص ' + F.AR(b[1]) : 'الكرماني' + (b[2] ? ' في سورة ' + F.esc(F.names()[b[2] - 1]) : '') + '، ص ' + F.AR(b[1]) }; }
    else if (g === 'L' && SK) { const K = SK.pair(X.here, X.there), Y = K && [K.here, K.there].map(k => k && same(k) && SK.marks(plain(k), k.rev === 1 ? [] : k.L).size >= (k.rev === 1 ? 0 : 1) ? k : null);
      if (Y && (Y[0] || Y[1])) { const by = [], P = Y.filter(Boolean).map(k => { const c = k.L.map(z => SK.CALL[z]).join(' و'), n = '«' + F.esc(F.names()[k.s - 1]) + '»', b = k.src ? SK.cite(k.src) : OWN; if (!by.includes(b)) by.push(b);
          return k.rev === 1 ? c + ' في اسم ' + n + ' دون لفظها' : k.rev === 2 ? c + ' في لفظ ' + n + ' دون اسمها' : c + ' في ' + n + ' وفي ' + q(k); });
        o = { y: { here: Y[0], there: Y[1] }, t: P.join('، و'), by: by.join('، ') }; } }
    else if (Array.isArray(g)) { const H = split(X.here), T = split(X.there), d = r.d, e = (S, k) => d > 0 ? S.post[k] : S.pre[S.pre.length - 1 - k], h = e(H, g[0] === 'N' ? g[1] : 0), t = e(T, g[0] === 'N' ? g[1] : 0), ok = (...L) => L.every(x => x && same(x));
      const last = k => k === 1 ? 'في الموضع المتأخر وحده' : 'في السورة الأطول وحدها'; let s = '';
      if (g[0] === 'U' && F.hafs() && ok(h, t)) s = g[1] ? q(h) + ' في هذا الموضع وحده، وفي سائر المواضع ' + q(t) : q(t) + ' في ' + at(t.i) + ' وحدها، وفي سائر المواضع ' + q(h);
      if (g[0] === 'N') s = [[h, g[2], 0], [t, g[3], 1]].map(([x, z, o]) => { if (z < 0) return ''; const c = cell(z); return ok(x, c) ? q(x) + ' في ' + at(x.i) + (c.i === x.i ? ' وقبلها فيها ' : ' وقبلها في الآية ' + F.AR(F.AYN(raw().A[c.i])) + ' ') + q(c) : ''; }).filter(Boolean).join('، و');
      if (g[0] === 'T') { const S = g[1] ? T : H, L = [...Array(g[2]).keys()].map(k => e(S, k)); if (ok(...L)) s = '<span class="wd">«' + (d > 0 ? L : L.reverse()).map(x => F.esc(plain(x))).join(' ') + '»</span> ' + last(g[3]); }
      if (g[0] === 'V' && ok(h, t)) s = SK.CALL[g[1]] + ' في ' + q(g[2] ? t : h) + ' ' + last(g[3]);
      if (g[0] === 'H' && ok(h, t)) { const [x, y] = ai < r.other ? [h, t] : [t, h]; s = q(x) + ' ثم ' + q(y) + ': على ترتيب الهجاء، ' + g[1] + ' ثم ' + g[2]; }
      if (g[0] === 'X' && ok(...X.here.list, ...X.there.list)) s = F.esc(g[1]).replace(/«([^»]*)»/g, '<span class="wd">«$1»</span>');
      if (s) o = { t: s, by: OWN }; }
    return r.sg = o; }
  // ---------- how it looks ----------
  const QF = '-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;';
  function css() { if (doc.getElementById('tthS')) return; const st = doc.createElement('style'), S = 'env(safe-area-inset-bottom,0px)'; st.id = 'tthS';
    st.textContent = '#tthb{position:fixed;z-index:21;right:4px;left:92px;bottom:calc(' + S + ' + 1px);height:42px;box-sizing:border-box;background:#fff;overflow:hidden;cursor:pointer;color:#222;direction:rtl}#tthb[hidden]{display:none}@media(min-width:700px){#tthb{left:auto;width:560px;right:calc(50% - 280px)}}'
      + '#tthb .c{display:grid;grid-template-columns:1fr 1fr;height:100%}#tthb .c>div{min-width:0;text-align:center;overflow:hidden;padding:0 2px}#tthb .c>div+div{border-inline-start:1px solid #ddd}'
      + '#tthb .n{font-size:12.5px;line-height:14px;font-weight:700;white-space:nowrap}#tthb .o .n{color:#c8102e}#tthb .w{' + QF + 'font-size:20px;line-height:28px;white-space:nowrap;display:inline-block}#tthb .w .e{font-size:12px}'
      + '#tthb .t{height:42px;overflow:hidden;font-size:14px;line-height:21px;text-align:center;scroll-behavior:smooth}#tthb .t b{color:#c8102e}#tthb .by,#tth .by{color:#666;font-size:12px}#tthb .wd,#tth .wd{' + QF + 'font-size:17px;line-height:1}'
      + '#tthb .sh,#tth .sh{color:#17703c}#tthb .df,#tthb .dv,#tth .df,#tth .dv{color:#c8102e}#tthb .dv,#tth .dv{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.32em;text-decoration-skip-ink:none}#tthb .e,#tth .e{font-family:system-ui,sans-serif;color:#666}'
      // «ذكّرني» draws in to a small round button beside it, and stays at hand
      + 'body.ui2.imm.calm.live.tthl .dock .dtop #hintBtn{width:36px;padding:0;font-size:0}body.ui2.imm.calm.live.tthl .dock .dtop #hintBtn::before{content:"؟";font-size:20px}'
      + '#tth{position:fixed;z-index:20;left:6px;right:6px;bottom:calc(' + S + ' + 44px);background:#fff;border-top:3px solid #c8102e;border-radius:14px;box-shadow:0 -2px 16px rgba(0,0,0,.18);padding:6px 8px 8px;cursor:pointer;color:#222;text-align:center}'
      + '#tth[hidden]{display:none}body.ui2.imm:not(.calm) #tth{bottom:calc(var(--bbh,44px) + 2px)}@media(min-width:700px){#tth{max-width:640px;margin:0 auto}}'
      + '#tth .r{display:grid;grid-template-columns:1fr 1fr}#tth .r>div{padding:0 5px;min-width:0}#tth .r>div+div{border-inline-start:1px solid #e3e3e3}'
      + '#tth .h{font-size:17px;font-weight:700;line-height:1.5;white-space:nowrap}#tth .h small{display:block;font-size:12.5px;font-weight:400;color:#666;line-height:1.3}#tth .h.o{color:#c8102e}'
      + '#tth .q{' + QF + 'font-size:23px;line-height:1.75;text-align:center;margin:0}#tth .m{padding:0 6px}#tth .mn{font-size:.72em;color:#80590f}#tth .e{font-size:13px;display:inline-block}'
      + '#tth .s{border-top:1px solid #e3e3e3;margin-top:4px;padding-top:4px;font-size:15px;line-height:1.65;text-align:center;text-wrap:balance}#tth .s>b{color:#c8102e}#tth .s .ghb{font-size:13px;padding:2px 10px;min-height:0;line-height:1.6}#tth.sm .q{font-size:20px;line-height:1.6}#tth.sm .s{font-size:13.5px;line-height:1.5}#tth.sm .h{font-size:15.5px}';
    doc.head.appendChild(st); }
  // some words of a place, one after another, each ayah's end with its number; the words of both places together carry no number, for theirs differ
  function bit(L, key, both) { return L.map((x, k) => x === '…' ? '…' : tie(word(x, key) + (!ends(x) ? '' : both ? (k < L.length - 1 ? ' <span class="mn">۝</span>' : '') : ' ' + num(x)))).join(' '); }
  // a long stretch is not written out: its beginning and its end are what he needs beside the red words
  const cut = L => L.length > 9 ? [...L.slice(0, 4), '…', ...L.slice(-4)] : L;
  const marked = L => { const k = new Set(); L.forEach((x, i) => { if (x.v) for (let j = i - 1; j <= i + 1; j++) k.add(j); }); k.add(0); k.add(L.length - 1); const out = []; let was = -1; L.forEach((x, i) => { if (!k.has(i)) return; if (i > was + 1) out.push('…'); out.push(x); was = i; }); return out; };
  const name = (b, k) => (k && root.SurahKeys ? root.SurahKeys.nameHTML(b.s, k) : F.esc(F.names()[b.s - 1])) + ' ' + F.AR(F.AYN(b));
  // the panel, opened by his touch: both places whole, one beside the other
  function html(a, r) { const ayat = F.ayat(), ai = ayat.indexOf(a), o = ayat[r.other], X = r.X, G = sign(ai, r), Y = G && G.y || {}, H = split(X.here), T = split(X.there), two = vow(H, T);
    const side = (S, sd, k, w) => '<div class="q">' + (w === 'post' && !two && S.sh.length && ends(S.sh[S.sh.length - 1]) ? num(S.sh[S.sh.length - 1]) + ' ' : '') + (S[w].length ? bit(S[w], k) : w === 'pre' ? (sd.start ? E('أول السورة') : '') : sd.end ? E('آخر السورة') : '') + '</div>';
    const pdf = G && G.y && [Y.here, Y.there].some(k => k && k.src) ? root.SurahKeys.note([Y.here, Y.there]) : '';
    return '<div class="r"><div class="h"><small>موضعك</small>سورة ' + name(a, Y.here) + '</div><div class="h o"><small>يشبهه</small>سورة ' + name(o, Y.there) + '</div></div>'
      + '<div class="r">' + side(H, X.here, Y.here, 'pre') + side(T, X.there, Y.there, 'pre') + '</div>'
      + (two ? '<div class="r"><div class="q">' + bit(marked(H.sh), Y.here) + '</div><div class="q">' + bit(marked(T.sh), Y.there) + '</div></div>' : '<div class="q m">' + bit(cut(H.sh), null, 1) + '</div>')
      + '<div class="r">' + side(H, X.here, Y.here, 'post') + side(T, X.there, Y.there, 'post') + '</div>' + (G ? '<div class="s">' + (pdf || '<b>العلامة:</b> ' + G.t + ' <span class="by">' + G.by + '</span>') + '</div>' : ''); }
  // the strip, one thing at a time: the red words after the shared ones in both places, the sign, the red words before
  function steps(x) { const H = split(x.r.X.here), T = split(x.r.X.there), L = [x.r.side], G = sign(x.ai, x.r); if (G) L.push('s'); for (const d of [1, -1]) if (d !== x.r.side && edge(H, T, d) && (d > 0 ? H.post.length && T.post.length : H.pre.length && T.pre.length)) L.push(d); return L; }
  function strip(x, d) { const G = sign(x.ai, x.r), Y = G && G.y || {}, ayat = F.ayat(); if (d === 's') return '<div class="t"><b>العلامة:</b> ' + G.t + ' <span class="by">' + G.by + '</span></div>';
    const col = (sd, k, cl, b) => { const S = split(sd), v = S.sh.findIndex(z => z.v), sh = d > 0 ? S.sh.slice(-1) : S.sh.slice(0, 1), W = !d ? S.sh.slice(Math.max(0, v - 1), v + 2) : d > 0 ? [...sh, ...S.post] : [...S.pre, ...sh], one = d > 0 ? !S.post.length : d < 0 && !S.pre.length;
      return '<div class="' + cl + '"><div class="n">' + name(b, k) + '</div><div class="w">' + (one && d < 0 ? E('أول السورة') + ' ' : '') + W.map(z => word(z, k)).join(' ') + (one && d > 0 ? ' ' + E('آخر السورة') : '') + '</div></div>'; };
    return '<div class="c">' + col(x.r.X.here, Y.here, 'm', x.a) + col(x.r.X.there, Y.there, 'o', ayat[x.r.other]) + '</div>'; }
  // the three red words stand whole: the letters are made a little smaller, then the shared word goes, and only then the farthest word
  function fit(d) { const W = [...bar.querySelectorAll('.w')]; if (!W.length) return 3; const big = () => W.some(w => w.offsetWidth > w.parentNode.clientWidth - 3), size = s => W.forEach(w => { w.style.fontSize = s + 'px'; }); let s = 20; while (big() && s > 16) size(--s);
    if (big() && d) { W.forEach(w => { const e = w.querySelector('.sh'); if (e) e.remove(); }); s = 19; size(s); while (big() && s > 13.5) size(s -= .5); }
    let n = 3; while (big() && n > 1) { n--; W.forEach(w => { const L = w.querySelectorAll('.df'); if (L.length > n) (d > 0 ? L[L.length - 1] : L[0]).remove(); }); } return n; }
  // ---------- when it shows ----------
  function make() { css(); if (!bar) { bar = doc.createElement('div'); bar.id = 'tthb'; bar.hidden = true; bar.setAttribute('role', 'status'); doc.body.appendChild(bar); bar.addEventListener('click', e => { e.stopPropagation(); if (cur) open(cur.x); }); }
    if (!box) { box = doc.createElement('div'); box.id = 'tth'; box.hidden = true; box.dir = 'rtl'; doc.body.appendChild(box); box.addEventListener('click', e => { if (e.target.closest('button,a')) return; e.stopPropagation(); shut(); }); } }
  const see = on => { if (bar) bar.hidden = !on; doc.body.classList.toggle('tthl', !!on); };
  function shut() { if (box) { box.hidden = true; box.innerHTML = ''; } }
  function open(x) { make(); box.classList.remove('sm'); box.innerHTML = html(x.a, x.r); box.hidden = false; if (box.offsetHeight > innerHeight * .36) box.classList.add('sm'); cur = null; see(false); }
  // the words are measured in their own font: where it is still on its way they are drawn again when it has come
  function step() { const x = cur; bar.innerHTML = strip(cur.x, cur.L[cur.i]); cur.left = STEP; see(true); const D = doc.fonts, FT = '20px "KFGQPC Local"'; try { if (D && D.check && !D.check(FT, 'بسم') && !cur.f) { cur.f = 1; D.load(FT, 'بسم').then(() => { if (cur === x) step(); }).catch(() => {}); return 3; } } catch (e) {} return fit(cur.L[cur.i]); }
  // is something else standing in the strip (a message, the sheikh's prompting, the word he asked for), or are the buttons up? It waits, and its time with it
  const busy = () => !doc.body.classList.contains('calm') || !!doc.querySelector('dialog[open]') || ['mutbox', 'phW', 'micSay', 'fthB', 'fthS', 'tsjW', 'strayB', 'tth'].some(i => { const e = doc.getElementById(i); return e && !e.hidden; });
  function pump() { if (!F.on()) { stop(); return; } const now = Date.now(), dt = now - held; held = now; Q = Q.filter(x => now - x.t < LATE); if (busy()) { see(false); return; }
    if (cur) { if (bar.hidden) see(true); if ((cur.left -= dt) > 0) return; const t = bar.querySelector('.t'); if (t && t.scrollTop + t.clientHeight < t.scrollHeight - 8) { t.scrollTop += 42; cur.left = STEP; return; }
      cur.i++; if (cur.i < cur.L.length && !(Q.length && cur.L[cur.i] !== 's')) { step(); return; } cur = null; see(false); }
    const x = Q.shift(); if (!x) { clearInterval(tick); tick = 0; return; } make(); cur = { x, L: steps(x), i: 0 }; step(); }
  // a place he has just read past
  function offer(a, r) { Q.push({ a, r, ai: F.ayat().indexOf(a), t: Date.now() }); if (Q.length > 2) Q.shift(); if (!tick) { held = Date.now(); tick = setInterval(pump, 500); } pump(); }
  function stop() { Q = []; cur = null; see(false); shut(); clearInterval(tick); tick = 0; }
  root.Tathbit = { init: o => Object.assign(F, o), load, ready: () => !!J, traps, offer, stop, html, steps, sign, show: (a, r) => open({ a, r }), draw: (x, d) => { make(); cur = { x, L: [d], i: 0 }; return step(); }, use: j => { J = j; }, state: () => ({ open: !!box && !box.hidden, wait: Q.length, line: !!bar && !bar.hidden, at: cur && cur.L[cur.i] }) };
})(typeof window !== 'undefined' ? window : globalThis);
