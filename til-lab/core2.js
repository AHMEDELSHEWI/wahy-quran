  // ---------- which words of the page were said ----------
  // The letters the engine hears (their vowels and lengths aside) are laid on the text of the page he is on and the two pages about it. Nothing here judges
  // the reading: a letter said wrongly, a madd cut short or a word dropped in a fast reading only leaves a small hole, and holes are allowed for.
  // A stretch of what was heard counts when it fits the text far better than chance: talk, another passage or noise leaves nothing.
  const PAIR = ['صس', 'سث', 'زذ', 'ذظ', 'ضظ', 'ضد', 'طت', 'دت', 'قك', 'غخ', 'حه', 'عء', 'سز', 'ذث', 'صز'], NEAR = new Set(PAIR.flatMap(p => [p, p[1] + p[0]])), LONG = /[اۥۦ]/;
  class Follow {
    // o: {ayat, chunk, first} · first[p] = the first ayah (index) of page p, first[605] = the end
    constructor(o) { Object.assign(this, o); this.w = new Map(); this.R = null; this.at = -1; this.ref = null; this.last = null; }
    info(i) { let r = this.w.get(i); if (r) return r; const a = this.ayat[i], G = this.chunk(a.p), S = [], W = []; let k = 0, w = 0, u = 0; for (const g of G) { const m = a.m[k]; while (u < m) { if (a.u[u] === ' ') w++; u++; } S.push(g[0]); W.push(w); k += g.length; } const n = a.u.split(' ').length, N = new Uint16Array(n), H = new Uint8Array(S.length); for (const x of W) N[x]++; this.w.set(i, r = { S, W, n, N, H }); return r; }
    pageOf(i) { let a = 1, b = 604; while (a < b) { const m = (a + b + 1) >> 1; if (this.first[m] <= i) a = m; else b = m - 1; } return a; }
    // the text looked at: from the page before p to the page after it
    lay(p) { if (this.ref && this.ref.p === p) return this.ref; const a = this.first[Math.max(1, p - 1)], b = this.first[Math.min(605, p + 2)], S = [], I = [], J = []; for (let i = a; i < b; i++) { const x = this.info(i); for (let j = 0; j < x.S.length; j++) { S.push(x.S[j]); I.push(i); J.push(j); } } return this.ref = { p, S, I, J }; }
    find(i, j) { const L = this.ref; let a = 0, b = L.I.length - 1; while (a < b) { const m = (a + b) >> 1; if (L.I[m] < i || L.I[m] === i && L.J[m] < j) a = m + 1; else b = m; } return a; }
    // the best stretch of q on the text; near: a place just after what was said last is worth a little more than the same words elsewhere
    best(q, ptr) { const S = this.ref.S, n = S.length, m = q.length; let V = new Float32Array(m + 1), F = new Int32Array(m + 1), top = null; const B = new Uint8Array((n + 1) * (m + 1));
      for (let i = 1; i <= n; i++) { const V2 = new Float32Array(m + 1), F2 = new Int32Array(m + 1), c = S[i - 1], sk = LONG.test(c) ? 0.4 : 0.8; for (let j = 1; j <= m; j++) { const h = q[j - 1], d = h === c ? 1 : NEAR.has(h + c) ? 0.2 : -0.9; let v = V[j - 1] + d, b = 1, f = V[j - 1] > 0 ? F[j - 1] : i - 1; if (V[j] - sk > v) { v = V[j] - sk; b = 2; f = F[j]; } const sq = LONG.test(h) ? 0.4 : 0.8; if (V2[j - 1] - sq > v) { v = V2[j - 1] - sq; b = 3; f = F2[j - 1]; } if (v <= 0) { v = 0; b = 0; } V2[j] = v; F2[j] = f; B[i * (m + 1) + j] = b;
          if (v > 4) { const far = ptr < 0 ? 0 : Math.abs(f - ptr), s = v - (ptr < 0 ? 0 : Math.min(4, far * 0.02)); if (!top || s > top.s) top = { s, v, i, j, f, far }; } } V = V2; F = F2; }
      if (!top) return null; const P = []; let i = top.i, j = top.j, eq = 0; while (i > 0 && j > 0) { const b = B[i * (m + 1) + j]; if (!b) break; if (b === 1) { const h = q[j - 1], c = S[i - 1]; if (h === c) { P.push(i - 1); eq++; } else if (NEAR.has(h + c)) P.push(i - 1); i--; j--; } else if (b === 2) i--; else j--; }
      return { ...top, i0: i, j0: j, P, eq, len: Math.max(top.i - i, top.j - j) }; }
    // letters just heard, in order; page: the one open before him. fit() lays them and marks nothing; take() marks. m = letters that fit, span = letters of the text they stretch over
    fit(q, page) { const r = { P: [], last: this.last, m: 0, span: 0 }; if (!q.length) return r; const far0 = this.last && Math.abs(this.pageOf(this.last[0]) - page) > 1; if (!this.last || far0) { this.lay(page); r.last = null; } else this.lay(this.pageOf(this.last[0]));
      const go = (q, d) => { if (q.length < (r.last ? 4 : 8) || d > 6) return; const ptr = r.last ? this.find(r.last[0], r.last[1]) + 1 : -1, b = this.best(q, ptr); if (!b) return;
        const on = b.far <= 14 && ptr >= 0, need = on ? Math.min(6, Math.max(4.01, q.length * 0.35)) : 9.5; if (b.v < need || b.eq < b.len * (on ? 0.45 : 0.55)) return;
        for (const x of b.P) r.P.push([this.ref.I[x], this.ref.J[x]]); r.m += b.P.length; r.span += b.i - b.i0; const e = b.i - 1; if (b.j0 >= 8) go(q.slice(0, b.j0), d + 1); r.last = [this.ref.I[e], this.ref.J[e]]; if (q.length - b.j >= 4) go(q.slice(b.j), d + 1); };
      go(q, 0); return r; }
    take(r) { const T = new Set(); for (const [i, j] of r.P) { this.info(i).H[j] = 1; T.add(i); } if (r.m) this.last = r.last; return T; }
    hear(q, page) { return this.take(this.fit(q, page)); }
    // the words of an ayah that were said
    words(i) { const x = this.info(i), C = new Uint16Array(x.n), out = new Uint8Array(x.n); for (let j = 0; j < x.S.length; j++) if (x.H[j]) C[x.W[j]]++; for (let w = 0; w < x.n; w++) out[w] = x.N[w] ? C[w] >= Math.max(1, x.N[w] * 0.5) : 0; for (let w = 0; w < x.n; w++) if (!x.N[w]) out[w] = (w ? out[w - 1] : 0) || 0; return out; }
    set(i, bits) { const x = this.info(i); for (let j = 0; j < x.S.length; j++) if (bits[x.W[j]] === '1') x.H[j] = 1; }
  }
