// Meanings of the Quran's words (gharib al-Quran), shown when a word of the page is held down for about a second.
// The texts are read from Quranpedia's own data file (quranpedia.net, the official source; free to use inside apps),
// the first time they are needed, and kept in this device's cache so they work without the internet afterwards.
// Nothing of the books is stored in this repository, but the corrections made against the printed books (gharib-fix.js).
// Books in the file: السراج في بيان غريب القرآن (الخضيري)، كلمات القرآن (حسنين مخلوف)، تذكرة الأريب في تفسير الغريب (ابن الجوزي)،
// التبيان في تفسير غريب القرآن (ابن الهائم).
window.Gharib = (() => {
  const URL_ = 'https://quranpedia.net/dumps/meanings.json.gz', CACHE = 'gharib-v1';
  // the order the books are shown in: the plainest first
  const ORDER = [491, 1424, 208, 327], FIX = window.GHARIB_FIX || { text: [], word: {}, hamza: '', hold: [], books: [491, 1424], also: [] };
  let IDX = null, LOADING = null, VERSION = '';
  const LOG = { text: [], word: [], hold: [], hamza: new Map(), marks: new Map(), vowel: new Set(), own: new Map(), map: new Map() };   // which corrections were laid on (gharib-probe.html checks them)
  async function raw() {
    let res = null, c = null; try { c = await caches.open(CACHE); res = await c.match(URL_); } catch (e) {}
    if (!res) { res = await fetch(URL_); if (!res.ok) throw new Error('http ' + res.status); if (c) try { await c.put(URL_, res.clone()); } catch (e) {} }   // asked for once: where nothing answers he waited for it four times over
    const buf = await res.arrayBuffer();
    let t; try { t = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
    catch (e) { t = new TextDecoder().decode(buf); }
    if (!/^\s*[\[{]/.test(t)) { try { await (await caches.open(CACHE)).delete(URL_); } catch (x) {} throw new Error('not the file'); }   // a network's sign-in page, or a file cut short, is not kept in its place for good
    return t;
  }
  // letters only: no harakat, Quranic marks or tatweel; alef, ya and hamza forms folded
  const norm = s => String(s || '').normalize('NFC').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A ]/g, '').trim();
  const strip = w => w.replace(/^(و|ف)(?=..)/, '').replace(/^(ال|بال|وال|فال|كال|لل)(?=..)/, '');
  const HK = '\\u064B-\\u0652\\u0670', bare = x => x.replace(/[\u064B-\u0652\u0670\u0640]/g, '');

  // ---------- the text of a meaning, set right ----------
  const HZ = new Map(FIX.hamza.split(' ').filter(Boolean).map(w => [w.replace(/أ/g, 'ا'), w]));
  function hamza(tok, at) {
    const b = bare(tok), m = /^([وف]?[بلك]?(?:ال|لل)?)/.exec(b)[1]; let pre = null, w = null;
    for (let n = 0; n <= m.length; n++) if (HZ.has(b.slice(n))) { pre = n; w = HZ.get(b.slice(n)); break; }
    if (!w || /^[وف]?لباس/.test(b)) return tok;   // لباس = clothing, not ل + بأس
    let i = -1, out = '';
    for (let k = 0; k < tok.length; k++) { const c = tok[k]; if (/[\u064B-\u0652\u0670\u0640]/.test(c)) { out += c; continue; } i++;
      if (c === 'ا' && w[i - pre] === 'أ' && i > pre) out += /[\u064B-\u0652]/.test(tok[k + 1] || '') ? 'أ' : 'أ\u0652'; else out += c; }
    if (out !== tok) { const z = LOG.hamza.get(tok) || [out, at, 0]; z[2]++; LOG.hamza.set(tok, z); }
    return out;
  }
  const MK = new Map((FIX.marks || '').normalize('NFC').split(' ').filter(Boolean).map(p => p.split('>')));
  const VW = new Map(); (FIX.vowel || '').normalize('NFC').split('|').filter(Boolean).forEach(z => { const i = z.indexOf(' '), k = z.slice(0, i), p = z.slice(i + 1); if (!VW.has(k)) VW.set(k, []); VW.get(k).push(p.split('>')); });
  const AR = s => s.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  function brackets(m) { // a bracket with no partner is dropped
    for (const [a, b] of ['()', '«»', '﴿﴾', '[]']) { const st = [], bad = new Set(); [...m].forEach((c, i) => { if (c === a) st.push(i); else if (c === b) { if (st.length) st.pop(); else bad.add(i); } }); st.forEach(i => bad.add(i)); if (bad.size) m = [...m].filter((c, i) => !bad.has(i)).join(''); }
    return m;
  }
  function tidy(m, b) {
    m = String(m || '').normalize('NFC').replace(/&nbsp;/g, ' ').replace(/\u0640/g, '').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '').replace(/\s+/g, ' ').trim().replace(/^[\s\u064B-\u0652]+/, '');
    m = m.replace(/\{/g, '﴿').replace(/\}/g, '﴾').replace(/"([^"]*)"/g, '«$1»').replace(/"/g, '');
    m = m.replace(/\s*[-–—]\s*صل[^\s]*\s+ال[^\s]*\s+ع[^\s]*\s+و[^\s]*\s*[-–—]\s*/g, ' ﷺ ').replace(/\s*[-–—]\s*(ع[^\s]*\s+السل[^\s]*|عليهما السلام)\s*[-–—]\s*/g, ' $1 ');
    m = m.replace(/\s*[-–—]\s*((?:رضي|عليهم)[^-–—]{4,40}?)\s*[-–—]\s*/g, ' $1 ').replace(/\s*[-–—]\s*((?:عَ?لَ?يْ?هِ?مَ?ا|رَ?ضِ?يَ?)\s[^-–—]{4,60}?)\s*[-–—]\s*/g, ' $1 ');
    if (b === 1424) m = m.replace(new RegExp('(^|[\\s(«])و([' + HK + ']*)\\s+(?=[\\u0621-\\u064A])', 'g'), '$1و$2');
    m = m.replace(new RegExp('(^|\\s)و([' + HK + ']*)\\s+\\(', 'g'), '$1و$2(');
    m = m.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/«\s+/g, '«').replace(/\s+»/g, '»').replace(/\s+([،؛.:؟!])/g, '$1').replace(/([،؛:])(?=[\u0621-\u064A(«﴿])/g, '$1 ');
    m = m.replace(/\s+([\u064B-\u0652])/g, '$1').replace(new RegExp('\\s+و[' + HK + ']*\\s*[.،]?$'), '');
    m = brackets(m).replace(/\(\s*\)/g, '');
    if (!/﴿[^﴾]*\.\.+﴾?\.?$/.test(m)) m = m.replace(/\s*\.(\s*\.)+$/, b === 491 ? '.' : '');
    return AR(m).replace(/\s*[-–—،؛:]+$/, '').replace(/\s+/g, ' ').trim();
  }
  // the two older books of the bubble (208, 327): marks of the typed copy taken off, then its words set right
  const OLD = new Set([208, 327]), LT = '\\u0621-\\u064A';
  function older(m, b) {
    m = String(m || '').normalize('NFC').replace(/«\s*[0-9٠-٩]+\s*»/g, ' ').replace(/[\[(]\s*زه\s*[\])]/g, ' ').replace(/[\[(]\s*[0-9٠-٩]+\s*\/\s*[أاب]\s*[\])]/g, ' ').replace(/^\s*[0-9٠-٩]+\s*/, '');
    if (!/(آي[ةه]|الآي[ةه])\s*[0-9٠-٩]+[\s.]*$/.test(m)) m = m.replace(/\s*[0-9٠-٩]+[\s.]*$/, '');
    if (b === 208) m = m.replace(/\s*\/\s*/g, ' ');
    return m.replace(/\[\s+/g, '[').replace(/\s+\]/g, ']').replace(/(^|\s)([بلك])\s+«/g, '$1$2«').replace(/\.(?=[\u0621-\u064A«(﴿])/g, '. ');
  }
  // 208 was typed without most of its hamzas and with ه for ة in surahs 2 to 21; the printed book has them all. a word is looked up by its letters
  const fold = x => x.replace(/[أإآ]/g, 'ا'), MP = new Map();
  { const Z = FIX.older || {}; for (const w of (Z.a || '').normalize('NFC').split(' ')) if (w) MP.set(fold(w), w); for (const w of (Z.b || '').normalize('NFC').split(' ')) if (w) { MP.set(fold(w), w); MP.set(fold(w).replace(/ة$/, 'ه'), w); MP.set(w.replace(/ة$/, 'ه'), w); } for (const p of (Z.c || '').normalize('NFC').split(' ')) if (p) { const q = p.split('>'); MP.set(q[0], q[1]); } }
  function spell(tok, at) { const b = bare(tok), w = MP.get(b); if (!w || w === b) return tok; let i = 0, out = ''; for (const c of tok) out += /[\u064B-\u0652\u0670\u0640]/.test(c) ? c : w[i++] || ''; out += w.slice(i); const z = LOG.map.get(tok) || [out, at, 0]; z[2]++; LOG.map.set(tok, z); return out; }
  const OW = new Map(), esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const b of Object.keys(FIX.own || {})) FIX.own[b].normalize('NFC').split('|').forEach(z => { const i = z.indexOf(' '), k = b + '|' + z.slice(0, i); if (!OW.has(k)) OW.set(k, []); z.slice(i + 1).split(';').forEach(p => { const j = p.indexOf('>'), a = p.slice(0, j); OW.get(k).push([a, p.slice(j + 1), k + ' ' + a]); LOG.own.set(k + ' ' + a, 0); }); });
  function own(e, k) { for (const [a, z, id] of OW.get(e.b + '|' + k) || []) { const hit = () => LOG.own.set(id, LOG.own.get(id) + 1);
      if (a[0] === '=') { if (e.m === a.slice(1)) { if (z) e.m = z; else e.h = 2; hit(); } continue; }
      if (a[0] === '#') { const top = a[1] === '^', y = a.slice(top ? 2 : 1); if (top ? e.t.startsWith(y) : e.t.includes(y)) { e.t = e.t.replace(y, z); hit(); } continue; }
      const end = a.endsWith('$'), x = esc(end ? a.slice(0, -1) : a), R = new RegExp((e.b === 208 ? '(^|[^' + LT + '])' : '()') + x + (end ? '$' : e.b === 208 ? '(?![' + LT + '])' : ''), 'g'), t = e.m.replace(R, (q, p) => p + z); if (t !== e.m) { e.m = t; hit(); } } }
  // 1424 (كلمات القرآن): the same list, looked up without the vowel signs, whole words only ; then the slips the typed copy repeats
  function own24(e, k) { for (const [a, z, id] of OW.get('1424|' + k) || []) {
      if (a[0] === '#') { const y = a.slice(1); if (bare(e.t).includes(y)) { e.t = bare(e.t).replace(y, z); LOG.own.set(id, LOG.own.get(id) + 1); } continue; }
      const R = new RegExp('(^|[^' + LT + '])[' + HK + ']*' + [...a].map(c => c === ' ' ? '\\s+' : esc(c) + '[' + HK + ']*').join('') + '(?![' + LT + '])', 'g'), t = e.m.replace(R, (q, p) => p + z); if (t !== e.m) { e.m = t; LOG.own.set(id, LOG.own.get(id) + 1); } } }
  const S24 = new Map((FIX.spell24 || '').normalize('NFC').split('|').filter(Boolean).map(p => p.split('>')));
  function copy24(m) { return m.replace(/[\u0621-\u0652\u0670]+/g, t => { const z = S24.get(bare(t)); if (!z) return t; LOG.own.set('24 ' + bare(t), (LOG.own.get('24 ' + bare(t)) || 0) + 1); return z; })
    .replace(/([^.\s])\.\s*(?=[^\s.)»])/g, '$1، ').replace(/(^|\s)و\s+«/g, '$1و«').replace(/([\u0621-\u0652])\(/g, '$1 (').replace(/\)(?=[\u0621-\u064A])/g, ') '); }
  const T_ = new Map(), W_ = new Map(), H_ = new Map(); const push = (M, k, v) => { if (!M.has(k)) M.set(k, []); M.get(k).push(v); };
  FIX.text.forEach((r, i) => push(T_, r[0] + '|' + r[1], [r, i])); FIX.hold.forEach((r, i) => push(H_, r[0] + '|' + r[1], [r, i]));
  const holds = (t, w) => { const n = norm(w); return norm(t).split(/\s+/).some(x => x === n || strip(x) === n || strip(x) === strip(n)); };
  function clean(e, k) {
    if (OLD.has(e.b)) e.m = older(e.m, e.b);
    e.m = tidy(e.m, e.b); e.t = tidy(e.t, 0);
    if (OLD.has(e.b)) { const s = +k.split(':')[0]; if (e.b === 208 && s > 1 && s < 22) e.m = e.m.replace(/[\u0621-\u0652\u0670]+/g, t => spell(t, k)); own(e, k); }
    if (e.b === 1424) { own24(e, k); e.m = copy24(e.m); }
    if (e.b === 491) {
      e.m = e.m.replace(/فيِ(?![\u0600-\u06FF])/g, 'فِي').replace(/[\u0621-\u0652\u0670]+/g, t => { if (MK.has(t)) { LOG.marks.set(t, k); return MK.get(t); } return hamza(t, k); });
      for (const [a, z] of VW.get(k) || []) if (e.m.includes(a)) { e.m = e.m.split(a).join(z); LOG.vowel.add(k + ' ' + a); }
      const w = FIX.word[k]; if (w) { const nb = bare(w), L = nb.length; e.m = e.m.replace(new RegExp([...nb].map(c => c === ' ' ? '\\s+' : c + '[' + HK + ']*').join(''), 'g'), (x, i, all) => /[\u0621-\u0652]/.test(all[i - 1] || ' ') || /[\u0621-\u064A]/.test(all[i + x.length] || ' ') ? x : (x !== w && LOG.word.push(k + ' ' + x + ' > ' + w), w)); }
    }
    for (const [r, i] of T_.get(e.b + '|' + k) || []) if (holds(e.t, r[2])) { LOG.text.push([i, e.t, e.m]);
      if (r[3] === null) { if (!/[.؟!]$/.test(e.m)) e.m += r[4]; } else e.m = r[3]; }
    for (const [r, i] of H_.get(e.b + '|' + k) || []) if (holds(e.t, r[2])) { e.h = r[3] ? 2 : 1; LOG.hold.push([i, e.t]); }
    if (norm(e.m).replace(/\s/g, '').length < 2 || /^\(?\s*آي[ةه]\s*[٠-٩]+\s*\)?\.?$/.test(bare(e.m))) e.h = e.h || 1;
    return e;
  }
  function load() {
    if (IDX) return Promise.resolve(IDX); if (LOADING) return LOADING;
    // the entries of an ayah are set right when that ayah is first asked for (all of them at once held a weak phone for seconds)
    LOADING = raw().then(t => { const j = JSON.parse(t), BI = new Map(), R = new Map(); VERSION = (j.license && j.license.version) || ''; const m = new Map(), get0 = m.get.bind(m);
      for (const e of j.data || []) { const k = e.surah + ':' + e.ayah; if (!R.has(k)) R.set(k, []); R.get(k).push(e); for (const b of e.meanings || []) if (!BI.has(b.book_info.id)) BI.set(b.book_info.id, b.book_info); }
      const make = k => { const E = R.get(k); R.delete(k); for (const e of E) { let L = get0(k) || []; for (const r of FIX.add || []) if (r[1] === k && BI.has(r[0])) L.push({ b: r[0], name: BI.get(r[0]).name, author: BI.get(r[0]).author, t: r[2], m: r[3] }); for (const b of e.meanings || []) for (const w of b.words || []) L.push(clean({ b: b.book_info.id, name: b.book_info.name, author: b.book_info.author, t: w.text, m: w.meaning }, k));
        L = L.filter(x => x.m && x.h !== 2); L.sort((x, y) => ORDER.indexOf(x.b) - ORDER.indexOf(y.b)); m.set(k, L); } };
      m.get = k => { if (R.has(k)) make(k); return get0(k); }; m.all = () => { for (const k of [...R.keys()]) make(k); return m; };
      IDX = m; return m; }).catch(e => { LOADING = null; throw e; });
    return LOADING;
  }

  // ---------- the words of the ayah that an entry explains ----------
  // The books write the word in everyday spelling, the mushaf in its own (الصلاة / ٱلصَّلَوٰةَ, يا أيها / يَـٰٓأَيُّهَا), so letters are
  // compared without alef, waw, ya and hamza, then the nearest place in full spelling is taken. Returns [first, last] or null.
  const sk = x => norm(x).replace(/[اويء]/g, '').replace(/لل+/g, 'ل').replace(/ص/g, 'س').replace(/\s/g, '');   // ٱلَّيْل with one lam, بَصْۜطَةً / بسطة
  const words = u => String(u).split(/\s+/).map((t, i) => ({ t, i })).filter(x => norm(x.t));
  const dist = (a, b) => { const p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let d = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++) { const o = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = o; } } return p[b.length]; };
  const PRE = /^(و|ف)?(س|ب|ك|ل)?(ال|ل)?/;
  const full = x => String(x).normalize('NFC').replace(/ٰ/g, 'ا').replace(/[ٱ]/g, 'ا').replace(/[\u06E5]/g, 'و').replace(/[\u06E6]/g, 'ي').replace(/[\u06D6-\u06E4\u06E7-\u06ED\u0640\s]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u0652]/g, '');
  function locate(u, t) {
    const W = words(u), S = W.map(x => sk(x.t)); if (!norm(t)) return null;
    const tn = norm(t).replace(/\s+/g, ''), tt = String(t).replace(/ة/g, 'ت'), alt = new Set([sk(t), sk(tt)]), f = PRE.exec(norm(t).split(/\s+/)[0])[0];
    for (let n = 1; n <= f.length; n++) { const r = norm(t).slice(n); if (r.replace(/\s/g, '').length >= 2) { alt.add(sk(r)); alt.add(sk(norm(tt).slice(n))); } }
    let best = null; const tf = full(t), tl = norm(t).replace(/\s+/g, '');
    for (let i = 0; i < W.length; i++) { const w0 = norm(W[i].t), p = PRE.exec(w0)[0]; const starts = new Set([0]); for (let n = 1; n <= p.length && w0.length - n >= 2; n++) starts.add(sk(w0.slice(0, n)).length);
      for (const st of starts) for (const q of alt) { let acc = S[i].slice(st), j = i; while (acc.length < q.length && j + 1 < W.length) acc += S[++j]; if (acc !== q) continue;
        for (let e = j; ; e++) { const seg = W.slice(i, e + 1).map(x => x.t).join(' '), l = norm(seg).replace(/\s+/g, ''); let d = dist(l, tl); const d2 = Math.min(...[0, 1, 2, 3].map(n => n <= p.length ? dist(l.slice(n), tl) + n * .3 : 99)); d = Math.min(d, d2);
          const lim = q.length >= 3 ? Math.max(2, Math.ceil(tl.length * .45)) : q.length === 2 || tl.length >= 4 ? 2 : 1; const sc = d * 10 + dist(full(seg), tf) + (e - i) * .01; if (d <= lim && (!best || sc < best[2])) best = [W[i].i, W[e].i, sc];
          if (e + 1 >= W.length || S[e + 1] !== '') break; } } }
    return best && [best[0], best[1]];
  }
  // the mushaf's own words for an entry (stop signs left off the end), or ''
  function inAyah(u, t) { const r = locate(u, t); if (!r) return ''; return String(u).split(/\s+/).slice(r[0], r[1] + 1).join(' ').replace(/[\u06DE\u06E9]\s*/g, '').replace(/[\u06D6-\u06DC\s]+$/, ''); }

  // the entries of this ayah that explain this word (the word alone or a phrase that holds it)
  function find(L, word) {
    const w = norm(word), ws = strip(w); if (!w) return [];
    // the mushaf's own spelling (rasm) differs from the books' (الصلوة / الصلاة), so the letters alef, waw, ya and hamza are
    // also left out in a last comparison
    const sk = x => x.replace(/[اويء]/g, ''), wk = sk(ws);
    const hit = e => norm(e.t).split(/\s+/).some(x => x === w || (ws.length >= 3 && strip(x) === ws) || (wk.length >= 2 && sk(strip(x)) === wk));
    return L.filter(hit);
  }
  // u = the ayah in the mushaf (when known): each entry is then titled with the mushaf's own words
  const forWord = (...a) => IDX || !window.Far ? word0(...a) : Far.ask('word', a).catch(e => { if (e && e.net) throw e; return word0(...a); });   // read beside the page (far.js); here only where that cannot be
  async function word0(s, a, word, u, wi) { const m = await load(); let L = m.get(s + ':' + a) || []; if (u) L = L.map(e => { const t = inAyah(u, e.t); return t ? Object.assign({}, e, { t, x: 1 }) : e; });
    const alif = x => norm(x.replace(/\u0649\u0670/g, '\u0649').replace(/\u0670/g, '\u0627')), n = norm(word), U = u && wi >= 0 ? String(u).split(/\s+/).map(norm) : null;
    // the same word twice in an ayah («أَن يَقْتُلَ … أَن يَصَّدَّقُوا۟»): a phrase explains the word that stands in it, not its like elsewhere; a single word explains its own letters («عَٰلِيَهَا» is not «عَلَيْهَا»)
    const here = e => { const P = e.t.split(' ').map(norm); if (!U) return true; if (P.length < 2) return alif(e.t) === alif(word); for (let i = Math.max(0, wi - P.length + 1); i <= wi; i++) if (P.every((x, j) => x === U[i + j])) return true; return false; };
    return { hits: L.filter(e => e.x ? e.t.split(' ').some(x => norm(x) === n) && here(e) : find([e], word).length), all: L }; }
  // the entries to learn and to be asked about in an ayah: the two books of set-out meanings, each entry found in the ayah itself
  function toAsk(k, u) { const L = ((IDX && IDX.get(k)) || []).filter(e => !e.h && (FIX.books.includes(e.b) || FIX.also.some(r => r[0] === e.b && r[1] === k && norm(e.t) === norm(r[2])))).map(e => Object.assign({}, e, { t0: e.t, t: inAyah(u, e.t) })).filter(e => e.t);
    const b0 = L.length ? L[0].b : 0, al = FIX.also.filter(r => r[1] === k).map(r => r[0]); return L.filter(e => e.b === b0 || al.includes(e.b)); }

  // ---------- can two meanings both be taken for right? ----------
  const STOP = new Set('من في علي الي عن ما لا لم لن ان او ثم اي هو هي هم هذا هذه ذلك تلك الذي التي الذين كل بعض غير به بها له لها لهم لكم فيه فيها منه منها منهم عنه عنها عليه عليها عليهم اليه اليها كان كانت يكون وهو وهي وهم قد مع عند بين حتي اذا اذ كما مما عما بما لما فلا ولا الا بل انه انها انهم الله تعالي سبحانه يعني كانوا ليس شيء اسم حال جمع وقيل قيل'.split(' '));
  const stem = w => { let x = w.replace(/^(وال|فال|بال|كال|ولل|فلل|لل|ال)(?=..)/, '').replace(/^[وفبلك](?=....)/, ''); x = x.replace(/(هما|كما|هم|هن|كم|كن|ها|نا|ون|ين|ان|ات|وا|ية|يه|ه|ا|ي|ن|ت)$/, m => x.length - m.length >= 3 ? '' : m); return x; };
  const root = x => { const r = x.replace(/^(است|مست|يست|ن|ي|ت|م|ا)(?=...)/, '').replace(/[اويء]/g, ''); return r; };
  const SYN = ['طريق سبيل صراط مسلك منهج سنن', 'عذاب عقوب عقاب نكال هلاك اهلك دمر دمار خزي نقمه انتقام استيصال اباد ابيد تباب خسار خسران ويل ثبور صيحه', 'قران ذكر كتاب وحي ايات لوح', 'جنه جنات بستان بساتين حدايق نعيم', 'نار جهنم سعير جحيم لهب حريق محرق', 'كفر كافر كفار مشرك شرك جحد جاحد انكر منكر مكذب جحود', 'كذب افتر اختلق باطل زور بهتان كاذب مختلق', 'ظلم جور ظالم جنف حيف معتد اعتد تجاوز طغي طغيان بغي جاير مجاوز نقص بخس', 'خوف فزع رعب وجل رهب خشي خايف هلع جزع ذعر', 'حزن غم كرب اسف هموم حسره ندم نادم حزين', 'فرح سرور بهج مسرور فرح نعيم بشر', 'قوه شده شديد قوي منيع عزيز غالب قاهر صلب متين محكم', 'خلق اوجد انشا ابتدع مبدع صور ابدع احدث', 'مطيع خاضع منقاد خاشع ذليل متذلل خضوع ذله ذل هوان مهان حقير صاغر طاعه مستسلم مخبت متواضع', 'رجع عاد تاب راجع مرجع ماب منقلب مصير رجوع عود توبه رد منيب', 'اعرض تولي ادبر صد منع صرف عدل حاد مال مايل اعراض امتنع كف', 'ستر غطي غطا حجاب غشاو اخفي كتم خفي مستور ساتر غلاف سر', 'اظهر بين وضح واضح ظاهر جلي كشف بيان ابان بارز ظهر', 'شك ريب ارتاب تردد مرتاب حير متردد', 'قيامه ساعه بعث حشر نشور جزا حساب', 'موت مات اجل هلك امات ميت هالك فاني', 'اسرع مسرع عجل سريع سرعه سراع مبادر عاجل', 'كثير وفير واسع متتابع كثر عظيم كبير ضخم غزير سعه', 'غفل غافل نسي ساه لاه ترك سهو غفله لهو لعب', 'ماوي منزل مسكن مستقر مقام مكان موضع دار اقام مقيم ثابت سكن انزل', 'اعطي منح رزق انعم نعمه فضل عطا نعم احسان خير', 'عهد ميثاق وعد عقد حلف يمين قسم اقسم', 'اثم ذنب معصيه خطييه وزر سييه سييات ذنوب معاصي اثام فاحشه قبيح قبح', 'دليل حجه برهان ايه علامه معجزه علامات حجج ادله', 'نظر راي ابصر شاهد حاضر بصر انتظر', 'تكبر استكبر متعال تعاظم استطال عتو عتي ترفع بطر متكبر كبر مختال اختيال علو', 'زين هيا سول سهل حسن مهد يسر اعد', 'سخر استهزا هزي مستهزي عاب طعن عيب عياب غيبه', 'امر حكم قضي فرض اوجب كتب قدر الزم شرع', 'جماعه فرقه طايفه قوم امه فوج جماعات فرق اصناف طوايف جنود جند اتباع احزاب', 'نصيب حظ قسط جزء حصه', 'زمن وقت مده حين دهر زمان اول اخر صباح مسا عشي ليل نهار', 'مطر سحاب غيث ما عين نهر بحر', 'لباس ثياب قميص حرير ديباج سندس استبرق فرش فراش بسط بساط زرابي نمارق وسايد', 'خدع خادع خداع غرهم غرور اغوي وسوس وسوسه زله اطمع', 'ضلال حيره تيه ضل ضال غوايه غي', 'هدايه ارشد وفق هدي رشد صواب حق صدق', 'عدل قسط انصاف استقام مستقيم معتدل سوي استواء', 'طاهر زكي نقي طهر خالص صفي', 'غضب سخط غيظ بغض عداوه عدو ابغض حقد كره', 'بخل شح امسك بخيل منع قتر', 'حاجه فقر فاقه مجاعه جوع فقير محتاج ضيق بوس شدايد', 'قطع شق فصل فرق مزق كسر صدع انشق متفرق', 'جمع ضم حشد اجتمع مجموع', 'اعوان نصير ناصر معين ولي انصار ظهير نصر حليف قريب صديق', 'مثل شبيه نظير مشابه نحو كفو شريك ند امثال', 'سلام امن سلامه مطمين امان طمانينه', 'كلام قول حديث خبر نبا اخبر اخبار اعلم', 'صوت صياح نفخ', 'زوج نسا امراه', 'رسل رسول نبي انبيا', 'اصنام صنم وثن اوثان طاغوت شيطان شياطين', 'مال غنيمه متاع اموال ملك سلطان', 'فتنه اختبار ابتلا امتحان بلا محنه اختبر', 'اراد قصد طلب ابتغي ابتغا رغب احب محبه شهوه شهوات اشتهي غرض هوي تمني', 'حرام اثم ممنوع محرم', 'ارض تراب طين', 'جبال جبل'].map(g => g.split(' '));
  // the groups are looked for in the asked word itself too (جنفًا belongs with «ظلم» though its meaning says «ميلا»)
  const bag = x => { if (x._b) return x._b; const T = norm(x.m).split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(w => w.length > 1 && !STOP.has(w)), g = new Set(), Q = norm(x.t).split(/\s+/).map(strip).map(stem).filter(w => w.length > 1 && !STOP.has(w)); SYN.forEach((G, i) => { if ([...T, ...Q].some(w => G.some(z => w === z || (z.length >= 3 && w.startsWith(z)) || (z.length >= 4 && w.includes(z))))) g.add(i); });
    const q = norm(x.t).split(/\s+/).map(strip).map(stem).filter(w => w.length > 1 && !STOP.has(w)); const b = { T: new Set(T), R: new Set(T.map(root).filter(r => r.length >= 2)), g, q: new Set(q), qr: new Set(q.map(root).filter(r => r.length >= 2)) }; Object.defineProperty(x, '_b', { value: b }); return b; };
  const meet = (a, b) => { for (const x of a) if (b.has(x)) return true; return false; };
  function clash(x, y) { if (norm(x.m) === norm(y.m)) return true; const a = bag(x), b = bag(y); return meet(a.T, b.T) || meet(a.R, b.R) || meet(a.g, b.g) || meet(a.q, b.q) || meet(a.qr, b.qr) || meet(a.q, b.T) || meet(a.T, b.q) || meet(a.qr, b.R) || meet(a.R, b.qr); }
  // three wrong answers for w, none of which could be taken for right; pools = lists of entries, the nearest first. never another word of the same ayah:
  // the two often describe one thing (ٱلْوَسْوَاسِ ٱلْخَنَّاسِ, غَيْرِ أُو۟لِى ٱلْإِرْبَةِ and ٱلطِّفْلِ)
  function wrong(w, pools) { const out = [], len = w.m.length;
    for (const P of pools) { const C = P.filter(x => x !== w && x.m && !(x.s === w.s && x.a === w.a) && !clash(w, x)).map(x => [Math.abs(x.m.length - len) + Math.random() * 14, x]).sort((p, q) => p[0] - q[0]);
      for (const [, x] of C) { if (out.length === 3) return out; if (!out.some(o => clash(o, x))) out.push(x); } if (out.length === 3) return out; }
    return out; }
  return { load, forWord, word0, norm, locate, inAyah, toAsk, wrong, clash, sk, log: LOG, version: () => VERSION, ready: () => !!IDX };
})();
