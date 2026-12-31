/* The mushaf's text and the sounds of every ayah, packed (data/hafs-p.json, made from data/hafs.json by hafs-pack.js in quran-corrector/slow-lab): the same
   content in little more than half the bytes, so a weak phone brings it, keeps it and opens it faster (his ask Dec 25: «سرعة عالية جدا حتى للموبايلات الضعيفة»).
   Hafs.read(object from the file) gives back exactly what hafs.json held: {ayat:[{s,a,u,p,m,r,f}], names, rules, …}. The two long lists of an ayah, m (the
   letter of the text each sound stands on) and r (the rules of each sound), are unpacked the first time they are asked for, ayah by ayah. */
window.Hafs = (() => {
  const M = Symbol('m'), R = Symbol('r'), FILE = 'data/hafs-p.json?v=1';
  function read(q) { const C = q.cells.map(c => JSON.stringify(c)), U = q.u.split('\n'), P = q.p.split('\n'), Ms = q.m.split('\n'), Rs = q.r.split('\n'), F = q.f.split('\n');
    const own = (o, k, v) => { Object.defineProperty(o, k, { value: v, writable: true, enumerable: true, configurable: true }); return v; };
    const m = { get() { const t = this[M], o = new Array(t.length); let l = 0; for (let i = 0; i < t.length; i++) o[i] = l += t.charCodeAt(i) - 48; return own(this, 'm', o); }, set(v) { own(this, 'm', v); }, enumerable: true, configurable: true };
    const r = { get() { const t = this[R], o = new Array(t.length); for (let i = 0; i < t.length; i++) { const n = t.charCodeAt(i) - 48; o[i] = n ? JSON.parse(C[n]) : []; } return own(this, 'r', o); }, set(v) { own(this, 'r', v); }, enumerable: true, configurable: true };
    const ayat = []; let i = 0; q.count.forEach((n, s) => { for (let a = 1; a <= n; a++, i++) { const o = { s: s + 1, a, u: U[i], p: P[i] }; Object.defineProperty(o, 'm', m); Object.defineProperty(o, 'r', r); o.f = F[i] ? F[i].split(',').map(Number) : []; o[M] = Ms[i]; o[R] = Rs[i]; ayat.push(o); } });
    const D = { ayat }; for (const k in q) if (!/^(cells|count|u|p|m|r|f)$/.test(k)) D[k] = q[k]; return D; }
  return { FILE, read, load: () => fetch(FILE).then(x => { if (!x.ok) throw new Error('http ' + x.status); return x.json(); }).then(read) };
})();
