/* مُصحِّح التلاوة — ضوابط المتشابهات: جدول بترتيب المصحف من «هداية المرتاب» للسخاوي (نصوص الأبيات مقابَلة بالمكتبة الشاملة)،
   ومع كل موضع ضابط مقترح من صنع البرنامج، معلَّم أنه مقترح. يُحمَّل مرة ويُحفظ للعمل دون إنترنت. */
(function (root) {
  'use strict';
  let J = null, BY = new Map(), P = null, opt = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  function load() {
    if (!P) P = fetch('data/dawabit.json?v=3').then(r => r.json()).then(j => { J = j; BY = new Map();
      for (const t of j.t) for (const [s, a] of t.p) { const k = s + ':' + a; if (!BY.has(k)) BY.set(k, []); BY.get(k).push(t); } return j; })
      .catch(e => { P = null; throw e; });
    return P;
  }
  const name = s => { const N = typeof opt.names === 'function' ? opt.names() : opt.names; return 'سورة ' + ((N && N[s - 1]) || AR(s)); };
  function placeBtn(s, a, here, key) {
    const pg = opt.pageOf ? opt.pageOf(s, a) : 0;
    return '<button class="dwp' + (here ? ' on' : '') + '" data-dwgo="' + pg + '">' + (key ? 'سورة ' + root.SurahKeys.nameHTML(s, key) : esc(name(s))) + ' ' + AR(opt.num ? opt.num(s, a) : a) + '</button>';
  }
  function card(t, hereKey) {
    const src = J.src, n0 = t.b[0][0], n1 = t.b[t.b.length - 1][0];
    const K = opt.keys ? opt.keys(t.p) : [];   // the letter of each surah's name that its wording has (surahkeys.js)
    let h = '<div class="dwc"><div class="dwq">' + t.p.map(([s, a, ph], i) => '<div>' + placeBtn(s, a, hereKey === s + ':' + a, K[i]) + ' <span class="dwt">' + ((opt.line && opt.line(s, a, ph, K[i])) || esc(ph)) + '</span></div>').join('') + (K.some(Boolean) ? root.SurahKeys.note(K) : '') + '</div>';
    if (t.d) h += '<div class="dwd"><b>الفرق:</b> ' + esc(t.d) + '</div>';
    // the printed page itself: the heading, its bayts and the editor's notes that write each place out; the typed bayts stand in when the page cannot be opened
    const vb = '<b>ضابط السخاوي:</b> ' + t.b.map(([n, x]) => esc(x)).join('<br>') + '<div class="small"><a href="' + src.u + t.pg + '">' + esc(src.t) + '، ' + (n0 === n1 ? 'البيت ' + AR(n0) : 'الأبيات ' + AR(n0) + '–' + AR(n1)) + ' · المكتبة الشاملة</a></div>';
    h += '<div class="dwb">' + (root.TafScan && root.TafScan.hasSharh('sakhawi') ? '<bayt-sharh m="sakhawi" n="' + n0 + '-' + n1 + '">' + vb + '</bayt-sharh>' : vb) + '</div>';
    h += '<div class="dws"><b>ضابط مقترح</b> <span class="small">(من البرنامج، لا من كتاب)</span>: ' + esc(t.c) + '</div></div>';
    return h;
  }
  // the book's dawabit for one ayah, for the word panel
  function ayahHTML(s, a) {
    const L = BY.get(s + ':' + a) || []; if (!L.length) return '';
    return '<h3>ضوابط هذا المتشابه</h3>' + L.map(t => card(t, s + ':' + a)).join('');
  }
  // the whole table, in mushaf order, with a sura filter and a word search
  function table(sura, q) {
    const nq = x => String(x).split(/\s+/).map(w => root.Adawat ? root.Adawat.norm(w).replace(/ء/g, '') : w).filter(Boolean).join(' ');
    const Q = q ? nq(q.trim()) : '';
    const L = J.t.filter(t => (!sura || t.p.some(p => p[0] === sura)) && (!Q || nq(t.d + ' ' + t.c + ' ' + t.p.map(p => p[2]).join(' ') + ' ' + t.k).includes(Q)));
    if (!L.length) return [sura && Q ? '<div class="small">لا موضع بهذه الكلمة في هذه السورة.</div><button type="button" class="go" data-dws="0" style="margin-top:8px">ابحث في كل السور</button>' : '<div class="small">لا موضع بهذه الكلمة. اكتب كلمة من لفظ الآية.</div>', L];
    return ['<div class="small">' + (L.length === 1 ? 'موضع واحد' : L.length === 2 ? 'موضعان' : AR(L.length) + (L.length % 100 >= 3 && L.length % 100 <= 10 ? ' مواضع' : L.length % 100 > 10 ? ' موضعًا' : ' موضع')) + ' من ' + AR(J.t.length) + '.</div>', L];
  }
  function open() {
    const d = document.getElementById('dwD'); if (!d) return;
    const body = d.querySelector('.dwbody'), sel = d.querySelector('#dwSura'), q = d.querySelector('#dwQ');
    body.innerHTML = '<div class="small">جارٍ التحميل…</div>'; try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    load().then(() => {
      if (sel.options.length < 2) { const seen = [...new Set(J.t.flatMap(t => t.p.map(p => p[0])))].sort((x, y) => x - y);
        sel.innerHTML = '<option value="0">كل السور</option>' + seen.map(s => '<option value="' + s + '">' + esc(name(s)) + '</option>').join(''); }
      // «كل السور» shows the surahs themselves with how many places each has, all on one screen (the whole table in one run was 200 screens long); a word searched for looks in all of them
      const grid = () => { const n = new Map(); for (const t of J.t) for (const s of new Set(t.p.map(p => p[0]))) n.set(s, (n.get(s) || 0) + 1);
        return '<div class="small">' + AR(J.t.length) + ' موضعًا في ' + AR(n.size) + ' سورة. اختر السورة، أو ابحث بكلمة في الجميع.</div><div class="dwg">' + [...n].sort((x, y) => x[0] - y[0]).map(([s, c]) => '<button data-dws="' + s + '">' + esc(name(s).replace(/^سورة /, '')) + ' <small>' + AR(c) + '</small></button>').join('') + '</div>'; };
      const draw = () => { const [h, L] = +sel.value || q.value.trim() ? table(+sel.value, q.value) : [grid(), []]; body.innerHTML = h; body.refit = null; d.scrollTop = 0; if (!L.length) return;
        // one screen at a time, like the search (the rules of البقرة in one run were 35 screens long)
        const R = document.createElement('div'); body.append(R); root.Adawat.style(); body.refit = root.Adawat.pager(d, R, L, t => card(t, ''), 62, () => { d.scrollTop = 0; }); };
      body.onclick = e => { const b = e.target.closest('[data-dws]'); if (b) { sel.value = b.dataset.dws; draw(); } };
      // opens on the surah of the page he is reading when the table has places in it; «كل السور» is one tap away
      if (!q.value) { const cur = String(opt.sura ? opt.sura() : 0); sel.value = [...sel.options].some(o => o.value === cur) ? cur : '0'; }
      sel.onchange = draw; q.oninput = draw; draw();
    }).catch(() => { body.innerHTML = '<div class="small">تعذّر تحميل الجدول. افتحه مرة واحدة مع الإنترنت ليُحفظ على جهازك.</div>'; });
  }
  function init(o) { opt = o || {};   // the table itself is asked for once the first page is up (index.html), or when it is opened
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dwgo]'); if (!b) return; const pg = +b.dataset.dwgo; if (!pg || !opt.go) return;
      e.stopPropagation(); for (const id of ['dwD', 'wd']) { const d = document.getElementById(id); if (d && d.open) d.close(); } opt.go(pg); }, true); }
  root.Dawabit = { init, load, open, ayahHTML, ready: () => !!J };
})(typeof window !== 'undefined' ? window : globalThis);
