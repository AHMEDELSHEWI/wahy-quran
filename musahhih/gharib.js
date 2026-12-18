// Meanings of the Quran's words (gharib al-Quran), shown when a word of the page is held down for about a second.
// The texts are read from Quranpedia's own data file (quranpedia.net, the official source; free to use inside apps),
// the first time they are needed, and kept in this device's cache so they work without the internet afterwards.
// Nothing of the books is stored in this repository. Books in the file: السراج في بيان غريب القرآن (الخضيري)،
// كلمات القرآن (حسنين مخلوف)، تذكرة الأريب في تفسير الغريب (ابن الجوزي)، التبيان في تفسير غريب القرآن (ابن الهائم).
window.Gharib = (() => {
  const URL_ = 'https://quranpedia.net/dumps/meanings.json.gz', CACHE = 'gharib-v1';
  // the order the books are shown in: the plainest first
  const ORDER = [491, 1424, 208, 327];
  let IDX = null, LOADING = null, VERSION = '';
  async function raw() {
    let res = null;
    try { const c = await caches.open(CACHE); res = await c.match(URL_); if (!res) { const r = await fetch(URL_); if (!r.ok) throw new Error('http ' + r.status); await c.put(URL_, r.clone()); res = r; } }
    catch (e) { if (!res) { const r = await fetch(URL_); if (!r.ok) throw e; res = r; } }
    const buf = await res.arrayBuffer();
    try { return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
    catch (e) { return new TextDecoder().decode(buf); }
  }
  function load() {
    if (IDX) return Promise.resolve(IDX); if (LOADING) return LOADING;
    LOADING = raw().then(t => { const j = JSON.parse(t); VERSION = (j.license && j.license.version) || ''; const m = new Map();
      for (const e of j.data || []) { const L = []; for (const b of e.meanings || []) for (const w of b.words || []) L.push({ b: b.book_info.id, name: b.book_info.name, author: b.book_info.author, t: w.text, m: w.meaning });
        L.sort((x, y) => ORDER.indexOf(x.b) - ORDER.indexOf(y.b)); m.set(e.surah + ':' + e.ayah, L); }
      IDX = m; return m; }).catch(e => { LOADING = null; throw e; });
    return LOADING;
  }
  // letters only: no harakat, Quranic marks or tatweel; alef, ya and hamza forms folded
  const norm = s => String(s || '').normalize('NFC').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A ]/g, '').trim();
  const strip = w => w.replace(/^(و|ف)(?=..)/, '').replace(/^(ال|بال|وال|فال|كال|لل)(?=..)/, '');
  // the entries of this ayah that explain this word (the word alone or a phrase that holds it)
  function find(L, word) {
    const w = norm(word), ws = strip(w); if (!w) return [];
    // the mushaf's own spelling (rasm) differs from the books' (الصلوة / الصلاة), so the letters alef, waw, ya and hamza are
    // also left out in a last comparison
    const sk = x => x.replace(/[اويء]/g, ''), wk = sk(ws);
    const hit = e => norm(e.t).split(/\s+/).some(x => x === w || (ws.length >= 3 && strip(x) === ws) || (wk.length >= 2 && sk(strip(x)) === wk));
    return L.filter(hit);
  }
  async function forWord(s, a, word) { const m = await load(); const L = m.get(s + ':' + a) || []; return { hits: find(L, word), all: L }; }
  return { load, forWord, norm, version: () => VERSION, ready: () => !!IDX };
})();
