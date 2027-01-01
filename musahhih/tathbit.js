/* مُصحِّح التلاوة — تثبيت المتشابه أثناء القراءة (طلبه ٢٨ و٣١ ديسمبر): في الشريط السفلي وحده، فلا يغطي الصفحة: موضعه بجانب السورة المتشابهة وآيتها، وما بعد الجزء المشترك في الموضعين بالأحمر.
   His words Dec 31, 19:11: «ما تجيبش اللي قبل الجزء المتشابه المشترك، ولكن جيب اللي بعد الجزء المشترك ونبهنا عليه», «مش عايز كلام كتير يعني، عايز بس لو في مثلا حرف مشترك بس بعد المتشابه ... مع اسم الصورة»:
   nothing before the shared stretch in the strip, and the sign is a letter coloured in the surah's name and in the word after the stretch, with no sentence. لا يظهر شيء قبل أن يقرأ الكلمات الثلاث التي بعد المشترك. واللوحة كاملة لا تُفتح إلا بلمسه.
   data/tathbit.json (made by quran-corrector/mutashabihat/tathbit/v2/build3.js): t = for an ayah that has a close look-alike, that one place [surah, ayah, the last shared word here, the same word there,
   1 = they part after it, 0 = by the vowels of the shared words themselves, the letter here, the letter there, a book's words]. A letter = [which red word, 0 to 2, the letters, and for a letter from a book: the book, its page];
   0 = none. Each letter is in that surah's name and not in the other's, its word is not in the other place, and it leads to no third place that shares the words. The last = g, the books' signs [0 al-Karmani /
   1 al-Sakhawi, printed page, the surah al-Karmani is speaking of, his words]: long, so they stand in the panel alone. */
(function (root) {
  'use strict';
  const doc = root.document, STEP = 8000, LATE = 45000;
  let J = null, P = null, bad = 0, box = null, bar = null, cur = null, Q = [], tick = 0, held = 0;
  const load = () => P || (P = fetch('data/tathbit.json?v=3').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => J = j).catch(() => { P = null; bad = Date.now(); return null; }));
  const raw = () => root.Mutashabih.raw();
  // the close look-alike of an ayah (one at most): here = the shared words that stand in this ayah, X = both places whole, three words before and three after
  function traps(a, idx, ayat) {
    if (!J && !(bad && Date.now() - bad < 60000)) { load(); return []; }
    const M = root.Mutashabih, ai = ayat.indexOf(a), out = [];
    // the file cannot be had: the longest shared stretch, if it is long enough to be mistaken
    if (!J) { const r = M.find(ai, -1, 1)[0]; if (!r || r.len < 5) return out; return put(out, M, ai, r.other, r.here[0], r.there[0], 1, null); }
    for (const [s, n, w, v, d, lh, lt, g] of J.t[a.s + ':' + a.a] || []) { const o = idx[s + ':' + n], bi = o ? ayat.indexOf(o) : -1; if (bi >= 0) put(out, M, ai, bi, w, v, d, g, [lh, lt]); }
    return out;
  }
  function put(out, M, ai, bi, w, v, d, g, f) { const X = M.around(ai, w, w + 1, bi, v, v + 1, 3), L = X.here.list.filter(x => x.i === ai && x.c === 'sh'); if (!L.length) return out;
    const r = { other: bi, here: [L[0].w, L[L.length - 1].w + 1], there: [v, v + 1], X, d, g, f }; if (differs(ai, r)) out.push(r); return out; }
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
    const st = (f && !f.html ? 'font-family:\'' + f.fam + '\';' : '') + (k ? 'font-variant-ligatures:none' : '');   // a ligature would swallow the marked letter and give its colour to the one before it
    return '<span class="' + x.c + '"' + (st ? ' style="' + st + '"' : '') + '>' + h + '</span>'; }
  const ends = x => x.w === raw().A[x.i].u.split(' ').length - 1, num = x => F.mark(raw().A[x.i]), tie = s => '<span style="white-space:nowrap">' + s + '</span>';
  function split(sd) { const L = sd.list, a = L.findIndex(x => x.c === 'sh'); let b = L.length; while (b > a && L[b - 1].c !== 'sh') b--; return { pre: L.slice(0, a), sh: L.slice(a, b), post: L.slice(b) }; }
  const vow = (H, T) => H.sh.some(x => x.v) || T.sh.some(x => x.v);
  // does the pair differ in his riwaya after the shared words? A place that he reads alike is not shown
  function edge(H, T) { const h = H.post[0], t = T.post[0]; return !!(h || t) && !(h && t && bare(h) === bare(t)); }
  function differs(ai, r) { const H = split(r.X.here), T = split(r.X.there), L = (r.d ? [1, 0] : [0, 1]).filter(d => d ? edge(H, T) : vow(H, T)); if (!L.length) return false; r.side = L[0]; return true; }
  // ---------- the sign ----------
  // { y: the letters marked in the names and the words, note: whose they are, t, by: a book's words and the book } or null. A letter whose word he reads otherwise is left out
  function sign(ai, r) { if (r.sg !== undefined) return r.sg; const SK = root.SurahKeys, sides = [r.X.here, r.X.there], f = r.f || [];
    const Y = r.side ? f.map((z, q) => { if (!z || !SK) return null; const x = split(sides[q]).post[z[0]]; if (!x || !same(x)) return null; const k = { s: raw().A[x.i].s, i: x.i, w: x.w, L: [...z[1]], src: z.length > 2 ? [z[2], z[3]] : null, rev: 0 }; return SK.marks(plain(x), k.L).size ? k : null; }) : [];
    const b = r.g == null ? null : J.g[r.g], o = {}; if (Y[0] || Y[1]) o.y = { here: Y[0] || null, there: Y[1] || null };
    if (b) { o.t = b[0] ? F.esc(b[3]).split('\n').map(z => z.replace(' * ', ' … ')).join('<br>') : F.esc(b[3]); o.by = b[0] ? 'السخاوي، ص ' + F.AR(b[1]) : 'الكرماني' + (b[2] ? ' في سورة ' + F.esc(F.names()[b[2] - 1]) : '') + '، ص ' + F.AR(b[1]); }
    return r.sg = o.y || o.t ? o : null; }
  // ---------- how it looks ----------
  const QF = '-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;';
  function css() { if (doc.getElementById('tthS')) return; const st = doc.createElement('style'), S = 'env(safe-area-inset-bottom,0px)'; st.id = 'tthS';
    st.textContent = '#tthb{position:fixed;z-index:21;right:4px;left:92px;bottom:calc(' + S + ' + 1px);height:42px;box-sizing:border-box;background:#fff;cursor:pointer;color:#222;direction:rtl}#tthb[hidden]{display:none}@media(min-width:700px){#tthb{left:auto;width:560px;right:calc(50% - 280px)}}'
      + '#tthb .c{display:grid;grid-template-columns:1fr 1fr;height:100%}#tthb .c>div{min-width:0;text-align:center;padding:2px 2px 0}#tthb .c>div+div{border-inline-start:1px solid #ddd}'
      + '#tthb .n{font-size:12.5px;line-height:15px;font-weight:700;white-space:nowrap}#tthb .o .n{color:#c8102e}#tthb .w{' + QF + 'font-size:20px;line-height:23px;white-space:nowrap;display:inline-block;vertical-align:top}#tthb .w .e{font-size:12px}'
      + '#tth .by{color:#666;font-size:12px}'
      + '#tthb .sh,#tth .sh{color:#17703c}#tthb .df,#tthb .dv,#tth .df,#tth .dv{color:#c8102e}#tthb .dv,#tth .dv{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.32em;text-decoration-skip-ink:none}#tthb .e,#tth .e{font-family:system-ui,sans-serif;color:#666}'
      // «ذكّرني» draws in to a small round button beside it, and stays at hand
      + 'body.ui2.imm.calm.live.tthl .dock .dtop #hintBtn{width:36px;padding:0;font-size:0}body.ui2.imm.calm.live.tthl .dock .dtop #hintBtn::before{content:"؟";font-size:20px}'
      // «أخطأتُ» the same where the text is shown; beside «ذكّرني» it waits under the line
      + 'body.ui2.imm.calm.live.tthl .dock .dtop #errBtn:has(+#hintBtn[hidden]){width:36px;padding:0;justify-content:center}body.ui2.imm.calm.live.tthl .dock .dtop #errBtn:has(+#hintBtn[hidden]) .lg{display:none}'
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
    const own = G && G.y ? root.SurahKeys.note([Y.here, Y.there]) : '';
    return '<div class="r"><div class="h"><small>موضعك</small>سورة ' + name(a, Y.here) + '</div><div class="h o"><small>يشبهه</small>سورة ' + name(o, Y.there) + '</div></div>'
      + '<div class="r">' + side(H, X.here, Y.here, 'pre') + side(T, X.there, Y.there, 'pre') + '</div>'
      + (two ? '<div class="r"><div class="q">' + bit(marked(H.sh), Y.here) + '</div><div class="q">' + bit(marked(T.sh), Y.there) + '</div></div>' : '<div class="q m">' + bit(cut(H.sh), null, 1) + '</div>')
      + '<div class="r">' + side(H, X.here, Y.here, 'post') + side(T, X.there, Y.there, 'post') + '</div>' + (G ? '<div class="s">' + own + (G.t ? '<b>العلامة:</b> ' + G.t + ' <span class="by">' + G.by + '</span>' : '') + '</div>' : ''); }
  // the strip: the last shared word and the red words after it, in both places, the sign's letter coloured in the name and in the word
  const steps = x => [x.r.side];
  function strip(x, d) { const G = sign(x.ai, x.r), Y = G && G.y || {}, ayat = F.ayat();
    const col = (sd, k, cl, b) => { const S = split(sd), v = S.sh.findIndex(z => z.v), W = d ? [...S.sh.slice(-1), ...S.post] : S.sh.slice(Math.max(0, v - 1), v + 2);
      return '<div class="' + cl + '"><div class="n">' + name(b, k) + '</div><div class="w">' + W.map(z => word(z, k)).join(' ') + (d && !S.post.length ? ' ' + E('آخر السورة') : '') + '</div></div>'; };
    return '<div class="c">' + col(x.r.X.here, Y.here, 'm', x.a) + col(x.r.X.there, Y.there, 'o', ayat[x.r.other]) + '</div>'; }
  // the three red words stand whole: the letters are made a little smaller, then the shared word goes, and only then the farthest word
  function fit(d) { const W = [...bar.querySelectorAll('.w')]; if (!W.length) return 3; const big = () => W.some(w => w.offsetWidth > w.parentNode.clientWidth - 3), size = s => W.forEach(w => { w.style.fontSize = s + 'px'; }); let s = 20; while (big() && s > 16) size(--s);
    if (big() && d) { W.forEach(w => { const e = w.querySelector('.sh'); if (e) e.remove(); }); s = 19; size(s); while (big() && s > 12.5) size(s -= .5); }
    let n = 3; while (big() && n > 1) { n--; W.forEach(w => { const L = w.querySelectorAll('.df'); if (L.length > n) L[L.length - 1].remove(); }); } return n; }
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
    if (cur) { if (bar.hidden) see(true); if ((cur.left -= dt) > 0) return; cur = null; see(false); }
    const x = Q.shift(); if (!x) { clearInterval(tick); tick = 0; return; } make(); cur = { x, L: steps(x), i: 0 }; step(); }
  // a place he has just read past
  function offer(a, r) { Q.push({ a, r, ai: F.ayat().indexOf(a), t: Date.now() }); if (Q.length > 2) Q.shift(); if (!tick) { held = Date.now(); tick = setInterval(pump, 500); } pump(); }
  function stop() { Q = []; cur = null; see(false); shut(); clearInterval(tick); tick = 0; }
  root.Tathbit = { init: o => Object.assign(F, o), load, ready: () => !!J, traps, offer, stop, html, steps, sign, show: (a, r) => open({ a, r }), draw: (x, d) => { make(); cur = { x, L: [d], i: 0 }; return step(); }, use: j => { J = j; }, state: () => ({ open: !!box && !box.hidden, wait: Q.length, line: !!bar && !bar.hidden, at: cur && cur.L[cur.i] }) };
})(typeof window !== 'undefined' ? window : globalThis);
