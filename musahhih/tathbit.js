/* مُصحِّح التلاوة — تثبيت المتشابه أسفل الشاشة أثناء التسميع (طلبه ٢٨ ديسمبر): سورة الموضع المتشابه وآيته، والفرق بالأحمر قبل المشترك وبعده،
   والعلامة المميزة من كتب المتشابه بمصدرها. لا يظهر شيء قبل أن يقرأ الكلمات الثلاث التي بعد المشترك.
   data/tathbit.json: t = for each ayah at most two places [surah, ayah, a word of the shared stretch here, the same word there, the sign];
   g = the signs [0 al-Karmani / 1 al-Sakhawi, printed page, the surah al-Karmani is speaking of, his words]. Only what a book says is a sign here. */
(function (root) {
  'use strict';
  const doc = root.document, KEEP = 8000, MOST = 30000, LATE = 120000;
  let J = null, P = null, bad = 0, box = null, cur = null, Q = [], where = null, tick = 0, line = null;
  const load = () => P || (P = fetch('data/tathbit.json?v=1').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => J = j).catch(() => { P = null; bad = Date.now(); return null; }));
  // the places of one ayah as the memorising mode follows them: here = the shared words that stand in this ayah, X = both places whole, three words before and three after
  function traps(a, idx, ayat) {
    if (!J) { if (bad && Date.now() - bad < 60000) return null; load(); return []; }   /* it is on its way; where it cannot come, the older list is used */
    const M = root.Mutashabih, ai = ayat.indexOf(a), out = [];
    for (const [s, n, w, v, g] of J.t[a.s + ':' + a.a] || []) { const o = idx[s + ':' + n], bi = o ? ayat.indexOf(o) : -1; if (bi < 0) continue;
      const X = M.around(ai, w, w + 1, bi, v, v + 1, 3), L = X.here.list.filter(x => x.i === ai && x.c === 'sh'); if (!L.length) continue;
      out.push({ other: bi, here: [L[0].w, L[L.length - 1].w + 1], there: [v, v + 1], X, g }); }
    return out;
  }
  // ---------- how it looks ----------
  function css() { if (doc.getElementById('tthS')) return; const st = doc.createElement('style'), S = 'env(safe-area-inset-bottom,0px)'; st.id = 'tthS';
    st.textContent = '#tth{position:fixed;z-index:20;left:6px;right:6px;bottom:calc(' + S + ' + 44px);background:#fff;border-top:3px solid #c8102e;border-radius:14px;box-shadow:0 -2px 16px rgba(0,0,0,.18);padding:6px 8px 8px;cursor:pointer;color:#222;text-align:center}'
      + '#tth[hidden]{display:none}body.ui2.imm:not(.calm) #tth{bottom:calc(var(--bbh,44px) + 2px)}@media(min-width:700px){#tth{max-width:640px;margin:0 auto}}'
      + '#tth .r{display:grid;grid-template-columns:1fr 1fr}#tth .r>div{padding:0 5px;min-width:0}#tth .r>div+div{border-inline-start:1px solid #e3e3e3}'
      + '#tth .h{font-size:17px;font-weight:700;line-height:1.5;white-space:nowrap}#tth .h small{display:block;font-size:12.5px;font-weight:400;color:#666;line-height:1.3}#tth .h.o{color:#c8102e}'
      + '#tth .q{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:23px;line-height:1.75;text-align:center;margin:0}#tth .m{padding:0 6px}'
      + '#tth .sh{color:#17703c}#tth .df,#tth .dv{color:#c8102e}#tth .dv{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.32em;text-decoration-skip-ink:none}#tth .mn{font-size:.72em;color:#80590f}#tth .e{font-family:system-ui,sans-serif;font-size:13px;color:#666;display:inline-block}'
      + '#tth .s{border-top:1px solid #e3e3e3;margin-top:4px;padding-top:4px;font-size:15px;line-height:1.65;text-align:center;text-wrap:balance}#tth .s .b{color:#666;font-size:12.5px;white-space:nowrap}#tth .s .skn{font-size:15px;line-height:1.65;margin:0;color:#222}#tth .s .ghb{font-size:13px;padding:2px 10px;min-height:0;line-height:1.6}#tth .s>b{color:#c8102e}#tth .s>div:first-of-type,#tth .s .skn>div:first-child{display:inline}#mutbox .tths{font-size:20px!important;line-height:1.7!important;font-weight:400;background:none;border:0;border-radius:0;box-shadow:none;padding:0;margin:0;display:inline;white-space:nowrap}'
      + '#tth.sm .q{font-size:20px;line-height:1.6}#tth.sm .s,#tth.sm .s .skn{font-size:13.5px;line-height:1.5}#tth.sm .h{font-size:15.5px}';
    doc.head.appendChild(st); }
  const F = {};   // what index.html lends: ayat, idx, esc, AR, AYN, names, fmt, wordsDone, say (the line in the strip), hidden (is he still reciting from memory), place (where a word stands on the screen)
  const E = s => '<span class="e">' + s + '</span>';
  // some words of a place, one after another, each ayah's end with its number; the words of both places together carry no number, for theirs differ
  function bit(L, own, key, both) { const f = F.fmt(own, -1, key); return L.map((x, k) => x === '…' ? '…' : f.tie(f.word(x) + (!ends(x) ? '' : both ? (k < L.length - 1 ? ' <span class="mn">۝</span>' : '') : ' ' + num(f, x)))).join(' '); }
  const ends = x => x.w === root.Mutashabih.raw().A[x.i].u.split(' ').length - 1, num = (f, x) => f.mark(root.Mutashabih.raw().A[x.i].a, root.Mutashabih.raw().A[x.i]);
  function split(sd) { const L = sd.list, a = L.findIndex(x => x.c === 'sh'); let b = L.length; while (b > a && L[b - 1].c !== 'sh') b--; return { pre: L.slice(0, a), sh: L.slice(a, b), post: L.slice(b) }; }
  // a long stretch is not written out: its beginning and its end are what he needs beside the red words
  const cut = L => L.length > 9 ? [...L.slice(0, 4), '…', ...L.slice(-4)] : L;
  const marked = L => { const k = new Set(); L.forEach((x, i) => { if (x.v) for (let j = i - 1; j <= i + 1; j++) k.add(j); }); k.add(0); k.add(L.length - 1); const out = []; let was = -1; L.forEach((x, i) => { if (!k.has(i)) return; if (i > was + 1) out.push('…'); out.push(x); was = i; }); return out; };
  const booked = k => k && k.src ? Object.assign({}, k, { L: k.L.filter(x => x !== k.more), more: null }) : null;   // the books' own letters alone
  function sign(r, Y) { let h = ''; const SK = root.SurahKeys; if (SK && (Y.here || Y.there)) h += SK.note(Y);
    const g = r.g != null && J && J.g[r.g]; if (!g) return h; const pg = '، ص ' + F.AR(g[1]);
    return h + (g[0] ? '<div>' + F.esc(g[3]).split('\n').map(b => b.replace(' * ', ' … ')).join('<br>') + ' <span class="b">السخاوي، هداية المرتاب' + pg + '</span></div>'
      : '<div>' + F.esc(g[3]) + ' <span class="b">الكرماني' + (g[2] ? ' في سورة ' + F.esc(F.names()[g[2] - 1]) : '') + '، البرهان' + pg + '</span></div>'); }
  function html(a, r) { const ayat = F.ayat(), ai = ayat.indexOf(a), o = ayat[r.other], X = r.X || root.Mutashabih.around(ai, r.here[0], r.here[1], r.other, r.there[0], r.there[1], 3);
    const K = root.SurahKeys && root.SurahKeys.pair(X.here, X.there) || {}, Y = { here: booked(K.here), there: booked(K.there) }, H = split(X.here), T = split(X.there), two = H.sh.some(x => x.v) || T.sh.some(x => x.v);
    const nm = (b, k) => 'سورة ' + (k && root.SurahKeys ? root.SurahKeys.nameHTML(b.s, k) : F.esc(F.names()[b.s - 1])) + ' ' + F.AR(F.AYN(b));
    const side = (S, sd, own, k, w) => '<div class="q">' + (w === 'post' && !two && S.sh.length && ends(S.sh[S.sh.length - 1]) ? num(F.fmt(own), S.sh[S.sh.length - 1]) + ' ' : '') + (S[w].length ? bit(S[w], own, k) : w === 'pre' ? (sd.start ? E('أول السورة') : '') : sd.end ? E('آخر السورة') : '') + '</div>';
    return '<div class="r"><div class="h"><small>موضعك</small>' + nm(a, Y.here) + '</div><div class="h o"><small>يشبهه</small>' + nm(o, Y.there) + '</div></div>'
      + '<div class="r">' + side(H, X.here, ai, Y.here, 'pre') + side(T, X.there, r.other, Y.there, 'pre') + '</div>'
      + (two ? '<div class="r"><div class="q">' + bit(marked(H.sh), ai, Y.here) + '</div><div class="q">' + bit(marked(T.sh), r.other, Y.there) + '</div></div>' : '<div class="q m">' + bit(cut(H.sh), ai, null, 1) + '</div>')
      + '<div class="r">' + side(H, X.here, ai, Y.here, 'post') + side(T, X.there, r.other, Y.there, 'post') + '</div>' + (z => z ? '<div class="s"><b>العلامة:</b> ' + z + '</div>' : '')(sign(r, Y)); }
  // the same in one line for the strip: the look-alike's surah and ayah, and its red words after the shared ones (before them, where the surah ends there)
  function brief(x) { const o = F.ayat()[x.r.other], X = x.r.X, S = split((X || root.Mutashabih.around(F.ayat().indexOf(x.a), x.r.here[0], x.r.here[1], x.r.other, x.r.there[0], x.r.there[1], 3)).there), L = S.post.length ? S.post : S.pre;
    return '<b data-tasx="3">في ' + F.esc(F.names()[o.s - 1]) + ' ' + F.AR(F.AYN(o)) + ': <span class="mq tths">' + L.map(w => F.fmt(x.r.other, -1, null).word(w)).join(' ') + '</span></b><i></i>'; }
  // one line only: where the three words do not fit beside the name, the first of them stand
  function fit() { const e = doc.querySelector('#mutbox .tths'), b = e && e.closest('b'); if (!b) return; b.style.whiteSpace = 'nowrap'; const m = doc.getElementById('mutbox').getBoundingClientRect(); while (e.children.length > 1 && e.getBoundingClientRect().left < m.left + 6) e.lastElementChild.remove(); }
  // ---------- when it shows ----------
  function make() { if (box) return box; css(); box = doc.createElement('div'); box.id = 'tth'; box.hidden = true; box.dir = 'rtl'; box.setAttribute('role', 'status'); doc.body.appendChild(box);
    box.addEventListener('click', e => { if (e.target.closest('button,a')) return; e.stopPropagation(); shut(); }); return box; }
  function draw(x) { const b = make(); b.classList.remove('sm'); b.innerHTML = html(x.a, x.r); b.style.visibility = 'hidden'; b.hidden = false; if (b.offsetHeight > innerHeight * .36) b.classList.add('sm'); return b.offsetHeight; }
  function shut() { if (box) { box.hidden = true; box.innerHTML = ''; } cur = null; }
  function open(x, hand) { draw(x); box.style.visibility = ''; cur = { x, t: Date.now(), hand: !!hand }; Q = Q.filter(y => y !== x); if (line) { line = null; F.say(''); } if (!tick) tick = setInterval(pump, 700); }
  // does the line he is reading, and the one after it, stand clear above the panel? Where the page's words have no known place it is not said to
  function clear(h) { const w = where && F.place(where.a, where.upto); return !!w && w.y1 + (w.y1 - w.y0) * .9 < innerHeight - 46 - h; }
  function pump() { if (!F.hidden()) { stop(); return; } const now = Date.now(); if (doc.querySelector('dialog[open]')) return; Q = Q.filter(x => now - x.t < LATE); if (line && !Q.includes(line)) { line = null; F.say(''); }
    if (cur && !cur.hand) { const old = now - cur.t; if (old > MOST || (Q.length && old > KEEP) || !clear(box.offsetHeight)) { const x = cur.x; shut(); if (old < 2500 && !x.back) { x.back = 1; Q.unshift(x); } } }
    else if (cur && now - cur.t > MOST * 2) shut();
    if (cur) return; const x = Q[0]; if (!x) { clearInterval(tick); tick = 0; return; }
    if (x.h == null) { x.h = draw(x); box.hidden = true; box.style.visibility = ''; } if (clear(x.h)) { open(x); return; }
    if (!x.told && F.say(brief(x))) { x.told = 1; line = x; fit(); } }
  // a place he has just read past: opened now, or when the panel will not lie over the line he is reading (the top of the next page). Meanwhile the strip names the place
  function offer(a, r) { Q.push({ a, r, t: Date.now() }); if (Q.length > 2) Q.shift(); if (!tick) tick = setInterval(pump, 700); pump(); }
  function stop() { Q = []; if (line) { line = null; F.say(''); } shut(); clearInterval(tick); tick = 0; }
  root.Tathbit = { init: o => Object.assign(F, o), load, ready: () => !!J, traps, offer, stop, html, at: (a, upto) => { where = { a, upto }; }, show: (a, r) => open({ a, r, t: Date.now() }, true), tap: () => { const x = line; if (x) open(x, true); }, use: j => { J = j; }, state: () => ({ open: !!cur, wait: Q.length, line: !!line }) };
})(typeof window !== 'undefined' ? window : globalThis);
