// دروس د. أحمد عبد المنعم («إنه القرآن») عند كل آية تكلّم عنها: data/munim.json
// L: الدروس [اسم الدرس، السلسلة، طوله بالثواني، عنوان الصوت، عنوان المرئي أو ''، معرّف يوتيوب أو ''، صفحته في المصدر]
// A: «سورة:آية» ← [[رقم الدرس، الثانية، النوع، الآية التي يُبدأ منها]]: ٢ يشرحها فيه، ١ تلاها واستشهد بها، ٣ لم تُسمع واضحةً فيُبدأ من الآية المذكورة قبلها، ٠ من آيات الدرس ولم يُعرف موضعها، ٤ عنوان الدرس هذه الآية
// الملفات تُفتح من مواضعها الأصلية عند الضغط ولا يُنسخ منها شيء، ولا إعلانات فيها؛ وما لا يوجد إلا في يوتيوب رابطٌ يفتح تطبيقه.
(function () {
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = t => { t = Math.max(0, Math.round(t)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, '0'); return AR(h ? h + ':' + String(m).padStart(2, '0') + ':' + s : m + ':' + s); };
  let J = null, LOAD = null;
  function load() { return LOAD || (LOAD = fetch('data/munim.json?v=4').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => J = j).catch(e => { LOAD = null; return null; })); }
  const CSS = '.mnb{scroll-margin-top:10px}.mnb .vt{font-size:19px;font-weight:600;color:#1f5f35;line-height:1.6}.mnb .play{display:block;font:inherit;font-size:18px;width:100%;min-height:48px;box-sizing:border-box;text-align:center;text-decoration:none;padding:10px 16px;border-radius:12px;border:0;background:var(--green,#0F6B4A);color:#fff;margin:4px 0 8px}'
    + '.mnb audio{display:block;width:100%;margin:4px 0 6px}.mnb video{display:block;width:100%;max-height:50vh;border-radius:10px;background:#f4faf6;margin:4px 0 6px}.mnb .mv{font:inherit;font-size:15px;padding:7px 12px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28;margin:0 0 8px}.mnb .mr{border-top:1px solid #e3ebe5;padding-top:8px;margin-top:4px}.mnb .wg{font:inherit;font-size:13px;line-height:1.3;min-height:0;min-width:0;margin:0;padding:5px 0;border-radius:8px;overflow:hidden;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28;white-space:nowrap}.mnb .ml{font:inherit;font-size:17px;line-height:1.6;width:100%;text-align:start;padding:8px 10px;border-radius:12px;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28}.mnb .mn{display:flex;gap:10px;align-items:center;justify-content:center;margin-top:10px}';
  function style() { if (document.getElementById('mnCss')) return; const s = document.createElement('style'); s.id = 'mnCss'; s.textContent = CSS; document.head.appendChild(s); }
  // يعمل الدرس في مكانه عند الثانية المطلوبة؛ فإن انقطع الاتصال أكمل من حيث وقف
  function play(box, l, t, video) {
    for (const o of document.querySelectorAll('.mnb audio,.mnb video,.vbox video')) o.pause();
    const u = video ? l[4] : l[3]; let at = t, tries = 0;
    box.innerHTML = '<div class="small" role="status">جارٍ فتح الدرس…</div>'; const v = document.createElement(video ? 'video' : 'audio'), m = box.firstChild; v.controls = true; v.preload = 'auto'; if (video) v.playsInline = true; box.appendChild(v);
    const go = () => { v.src = u; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    v.addEventListener('loadedmetadata', () => { if (at > 1) v.currentTime = at; });
    v.addEventListener('playing', () => { m.textContent = ''; tries = 0; });
    v.addEventListener('waiting', () => { m.textContent = 'جارٍ التحميل…'; });
    v.addEventListener('error', () => { if (!v.getAttribute('src')) return; at = v.currentTime || at; if (++tries < 3) { setTimeout(go, 1500 * tries); return; } v.remove(); box.innerHTML = '<div class="small">تعذّر فتح الدرس الآن. تأكد من الاتصال بالإنترنت، ثم أعد المحاولة.</div>'; box.appendChild(btn('↻ أعد المحاولة', () => play(box, l, at, video))); if (l[5]) box.appendChild(ytLink(l, at)); });
    v.addEventListener('timeupdate', () => { if (v.paused || document.fullscreenElement) return; if (!v.isConnected) { v.pause(); v.removeAttribute('src'); v.load(); } else if (!v.getClientRects().length) v.pause(); });
    if (l[4] && l[3]) { const b = btn(video ? 'الصوت وحده' : 'شاهده مرئيًّا', () => play(box, l, v.currentTime || at, !video), 'mv'); box.appendChild(b); }
    go(); }
  function btn(t, f, c) { const b = document.createElement('button'); b.type = 'button'; b.className = c || 'play'; b.textContent = t; b.onclick = e => { e.stopPropagation(); f(); }; return b; }
  function ytLink(l, s, lab) { s = Math.round(s); const a = document.createElement('a'); a.className = 'play'; a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(l[5]) + (s ? '&t=' + s + 's' : ''); a.textContent = '▶ اسمع الشيخ في يوتيوب، ' + (lab || 'من ' + mmss(s)); return a; }
  function row([li, t, k, from]) { const l = J.L[li], d = document.createElement('div'); d.className = 'mr'; const s = Math.max(0, t - (k ? 4 : 0));
    d.innerHTML = '<div class="vt">' + esc(l[0]) + '</div><div class="small">' + esc([l[1], k === 1 ? 'تلاها فيه مستشهدًا بها' : k === 3 ? 'يبدأ من الآية ' + AR(from) + '، وهذه بعدها' : k === 0 ? 'هذه من آيات الدرس، ولم يُعرف موضعها منه' : k === 4 ? 'عنوانه هذه الآية' : ''].filter(Boolean).join('، ')) + '</div>';
    const x = document.createElement('div'); x.className = 'mp'; const lab = k && (t || k !== 4) ? 'من ' + mmss(s) : 'من أوله';
    if (l[3] || l[4]) x.appendChild(btn('▶ اسمع الشيخ، ' + lab, () => play(x, l, s, !l[3]))); else x.appendChild(ytLink(l, s, lab));
    d.appendChild(x); return d; }
  const COUNT = n => n === 1 ? 'درس آخر' : n === 2 ? 'درسان آخران' : n <= 10 ? AR(n) + ' دروس أخرى' : AR(n) + ' درسًا آخر';
  async function box(s, a) { await load(); const R = J && J.A[s + ':' + a]; if (!R || !R.length) return null; style();
    const d = document.createElement('div'); d.className = 'tfbox mnb'; d.innerHTML = '<b>د. أحمد عبد المنعم</b>'; d.appendChild(row(R[0]));
    if (R.length > 1) { const b = btn('وله في هذه الآية ' + COUNT(R.length - 1), () => { b.remove(); for (const r of R.slice(1)) d.appendChild(row(r)); }, 'mv'); d.appendChild(b); }
    return d; }
  // كل دروسه: السور في شاشة واحدة، ثم دروس السورة المختارة أو محاضراته وخطبه؛ يُختار الدرس فيُفتح من أوله
  function dlg() { style(); try { window.Tadabbur && Tadabbur.style && Tadabbur.style(); } catch (e) {} let d = document.getElementById('mnD');
    if (!d) { d = document.createElement('dialog'); d.id = 'mnD'; d.className = 'idx wd adw tdb mnb'; d.setAttribute('aria-label', 'دروس د. أحمد عبد المنعم'); d.innerHTML = '<div class="top"><b>دروس د. أحمد عبد المنعم</b><button class="x">إغلاق</button></div><div class="bd"></div>';
      d.querySelector('.x').onclick = () => d.close(); document.body.appendChild(d); d.addEventListener('close', () => { for (const v of d.querySelectorAll('audio,video')) v.pause(); }); }
    return d; }
  const NM = { 14: 'إبراهيم', 34: 'سبأ', 76: 'الإنسان', 78: 'النبأ', 82: 'الانفطار', 84: 'الانشقاق' };
  const nameOf = s => { if (NM[s]) return NM[s]; try { return window.MushafCtx.D().names[s - 1]; } catch (e) { return AR(s); } };
  const PER = 9;
  const nrm = t => String(t).replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064A\u0660-\u06690-9]+/g, ' ').trim();
  async function list(sel, from, q) { await load(); const d = dlg(), b = d.querySelector('.bd'); from = from || 0; if (!J) b.innerHTML = '<div class="small">تعذّر تحميل القائمة الآن. أعد المحاولة بعد قليل.</div>';
    else if (sel == null) { const S = [...new Set(J.L.map(l => l[7]).filter(Boolean))].sort((x, y) => x - y), N = J.L.filter(l => !l[7]).length;
      b.innerHTML = '<div class="small">اختر السورة، وعدد دروسها بجانبها</div><div class="wgrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:3px;margin-top:4px"></div>'; const g = b.querySelector('.wgrid');
      for (const s of S) { const x = btn(nameOf(s) + ' ' + AR(J.L.filter(l => l[7] === s).length), () => list(s), 'wg'); g.appendChild(x); }
      b.appendChild(btn('محاضراته وخطبه (' + AR(N) + ')', () => list(0), 'mv')); b.lastChild.style.margin = '6px 0 0'; }
    else { const all = J.L.map((l, i) => [i, l]).filter(([i, l]) => (l[7] || 0) === sel), w = nrm(q || '').split(' ').filter(Boolean), Q = w.length ? all.filter(([i, l]) => { const n = nrm(l[0] + ' ' + (l[1] || '')); return w.every(x => n.includes(x)); }) : all; b.innerHTML = ''; const top = document.createElement('div'); top.appendChild(btn('‹ كل السور', () => list(), 'mv')); const t = document.createElement('b'); t.style.cssText = 'color:#1f5f35;margin-inline-start:10px'; t.textContent = sel ? 'سورة ' + nameOf(sel) : 'محاضراته وخطبه'; top.appendChild(t); b.appendChild(top);
      if (all.length > 30) { const o = document.createElement('form'); o.style.cssText = 'display:flex;gap:6px;margin:6px 0'; const inp = document.createElement('input'); inp.type = 'search'; inp.value = q || ''; inp.placeholder = 'ابحث في عناوين المحاضرات'; inp.setAttribute('aria-label', inp.placeholder); inp.style.cssText = 'flex:1;min-width:0;font:inherit;padding:8px 10px;border:1px solid #cfdcd2;border-radius:10px;background:#fff'; const run = () => list(sel, 0, inp.value); o.onsubmit = e => { e.preventDefault(); run(); }; const go = btn('ابحث', run, 'mv'); go.type = 'button'; o.append(inp, go); b.appendChild(o); if (!Q.length) { const n = document.createElement('div'); n.className = 'small'; n.textContent = 'لا توجد محاضرة بهذا العنوان.'; b.appendChild(n); } }
      for (const [i, l] of Q.slice(from, from + PER)) { const r = document.createElement('div'); r.className = 'mr'; const x = document.createElement('div'); x.className = 'mp'; const open = () => { if (l[3] || l[4]) play(x, l, 0, !l[3]); else window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(l[5]), '_blank', 'noopener'); };
        x.appendChild(btn('▶ ' + l[0] + (l[2] ? ' (' + mmss(l[2]) + ')' : ''), open, 'ml')); r.appendChild(x); b.appendChild(r); }
      if (Q.length > PER) { const n = document.createElement('div'); n.className = 'mn'; if (from) n.appendChild(btn('السابقة', () => list(sel, from - PER, q), 'mv')); const c = document.createElement('span'); c.className = 'small'; c.textContent = AR(from / PER + 1) + ' من ' + AR(Math.ceil(Q.length / PER)); n.appendChild(c); if (from + PER < Q.length) n.appendChild(btn('التالية', () => list(sel, from + PER, q), 'mv')); b.appendChild(n); } }
    try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute('open', ''); } b.scrollTop = 0; }
  window.Munim = { list, load, box, get data() { return J; } };
})();
