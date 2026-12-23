/* زخرفة البرنامج: إطار اسم السورة وفاصل الآية. رسم خاص بالبرنامج، كل منحنى فيه محسوب هنا، ولم يُنقل عن مصحف ولا برنامج.
   Ornament.band() and Ornament.ayah() give SVG text (vector, sharp at any size); Ornament.img(svg,w,h) gives a picture for a canvas. */
(function (root) {
  const R = n => String(Math.round(n * 10) / 10), P = p => 'M' + p.map(q => R(q[0]) + ' ' + R(q[1])).join('L') + 'Z';
  const bez = (a, b, c, d, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])); } return o; };
  const join = (...L) => L.reduce((a, b) => a.concat(a.length ? b.slice(1) : b), []);
  // a line whose width changes along it, as a reed pen draws it
  function brush(p, wf) { const L = [], Q = [], n = p.length, s = [0]; let len = 0; for (let i = 1; i < n; i++) { len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); s.push(len); }
    for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / d, y = (b[1] - a[1]) / d, w = wf(s[i] / len) / 2; L.push([p[i][0] - y * w, p[i][1] + x * w]); Q.push([p[i][0] + y * w, p[i][1] - x * w]); }
    return L.concat(Q.reverse()); }
  const place = (pts, at, a = 0, s = 1, fy = 1) => pts.map(([x, y]) => { x *= s; y *= s * fy; return [x * Math.cos(a) - y * Math.sin(a) + at[0], x * Math.sin(a) + y * Math.cos(a) + at[1]]; });
  const leaf = join(bez([0, 0], [8, -13], [26, -18], [40, -10]), bez([40, -10], [52, -3], [62, -8], [66, -18]), bez([66, -18], [72, 2], [56, 14], [40, 11]), bez([40, 11], [24, 9], [20, 18], [9, 14]), bez([9, 14], [4, 11], [1, 6], [0, 0], 6));
  const petal = (l, w) => join(bez([0, 0], [l * .25, -w], [l * .75, -w * .95], [l, 0], 12), bez([l, 0], [l * .75, w * .95], [l * .25, w], [0, 0], 12));
  const heart = (l, w) => join(bez([0, 0], [l * .2, -w * 1.1], [l * .95, -w * 1.15], [l * .86, -w * .12], 12), bez([l * .86, w * .12], [l * .95, w * 1.15], [l * .2, w * 1.1], [0, 0], 12));
  const circ = (c, r, n = 28) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(2 * Math.PI * i / n), c[1] + r * Math.sin(2 * Math.PI * i / n)]);
  const C = { INK: '#17372b', GOLD: 'url(#g)', MINT: '#bfe3cf', LEAF: '#9fd3b6', MED: '#1f6a50', SPA: '#f6f1df', VINE: '#f0dca4', CREAM: '#fffaf0', ROSE: '#c9675a', PINK: '#f3cfc4', PAPER: '#fffdf7' };
  const PI = Math.PI, Q4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]], F = (p, x, y, cx) => p.map(q => [cx + q[0] * x, q[1] * y]);
  let out = [];
  const el = (pts, fill, sw = 2.2) => out.push('<path d="' + P(pts) + '" fill="' + fill + '"' + (sw ? ' stroke="' + C.INK + '" stroke-width="' + sw + '" stroke-linejoin="round"' : '') + '/>');
  function flower(c, r, n = 8) { for (let i = 0; i < n; i++) el(place(petal(r, r * .4), c, (i + .5) * 2 * PI / n), i % 2 ? C.CREAM : C.PINK, r > 15 ? 1.8 : 1.4); for (let i = 0; i < n; i++) el(place(petal(r * .58, r * .12), c, (i + .5) * 2 * PI / n), C.ROSE, 0); el(circ(c, r * .27, 18), C.GOLD, 1.5); }
  function bud(at, a, s = 1) { for (const k of [.5, -.5]) el(place(petal(26, 8), at, a + k, s), C.LEAF, 1.8); el(place(petal(32, 10), at, a, s), C.PINK, 1.8); el(place(petal(20, 4), [at[0] + 4 * s * Math.cos(a), at[1] + 4 * s * Math.sin(a)], a, s), C.ROSE, 0); }
  function lotus(at, a, s = 1) { for (const k of [1, -1]) el(place(leaf, at, a + k * 1.02, .62 * s, k), C.MINT, 1.9);
    for (const [k, l, w] of [[.95, 30, 9], [-.95, 30, 9], [.5, 38, 10.5], [-.5, 38, 10.5]]) el(place(petal(l, w), at, a + k, s), Math.abs(k) > .7 ? C.PINK : C.CREAM, 1.9);
    el(place(petal(44, 11.5), at, a, s), C.PINK, 2); el(place(petal(29, 5), [at[0] + 6 * s * Math.cos(a), at[1] + 6 * s * Math.sin(a)], a, s), C.ROSE, 0); el(circ(at, 6.5 * s, 18), C.GOLD, 1.8); }
  const DEFS = (y0, y1, x = '') => '<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="' + y0 + '" x2="0" y2="' + y1 + '"><stop offset="0" stop-color="#d3ab52"/><stop offset=".5" stop-color="#ad8433"/><stop offset="1" stop-color="#d3ab52"/></linearGradient>' + x + '</defs>';
  const W = 1600, H = 230;
  function band() { out = []; const A = 104, B = 95, X0 = -W / 2 + 24;
    const net = join(bez([0, -B + 5], [24, -B + 7], [32, -66], [55, -50], 20), bez([55, -50], [80, -33], [74, -12], [A, 0], 20));
    function cell(cx) { el([].concat(F(net, 1, 1, cx), F(net, 1, -1, cx).reverse(), F(net, -1, -1, cx), F(net, -1, 1, cx).reverse()), C.MED, 0);
      const v = join(bez([12, -14], [14, -34], [8, -52], [22, -62], 14), bez([22, -62], [38, -72], [58, -52], [52, -36], 16), bez([52, -36], [47, -23], [29, -27], [31, -41], 14));
      for (const [x, y] of Q4) { const T = p => F(p, x, y, cx); el(T(brush(v, t => 5.2 - 2.2 * t)), C.VINE, 1.5);
        el(T(place(leaf, [49, -30], .35, .42)), C.LEAF, 1.6); el(T(place(leaf, [17, -58], -1.9, .36, -1)), C.LEAF, 1.6); el(T(place(petal(17, 5), [40, -27], 2.2)), C.LEAF, 1.5); el(T(place(petal(15, 4.5), [12, -40], -2.2)), C.LEAF, 1.5); flower([cx + x * 35, y * -44], 10.5, 6); }
      bud([cx + 24, 0], 0, 1.15); bud([cx - 24, 0], PI, 1.15); flower([cx, 0], 27); for (const s of [1, -1]) bud([cx, s * (B - 14)], -s * PI / 2, .85); }
    function lattice(cx) { for (const [x, y] of Q4) el(F(brush(net, t => 8.5 + 3.5 * Math.sin(PI * t)), x, y, cx), C.GOLD, 2.4); for (const s of [1, -1]) el(place(heart(20, 11), [cx, s * (B - 3)], -s * PI / 2), C.GOLD); }
    // the ground between the medallions: a lotus up and down, two rolled vines with a blossom each, along the frame
    function knot(cx) { const v = join(bez([4, -30], [18, -52], [26, -80], [48, -86], 14), bez([48, -86], [66, -90], [74, -76], [62, -72], 12));
      for (const [x, y] of Q4) { const T = p => F(p, x, y, cx); el(T(brush(v, t => 5.4 - 2.6 * t)), C.GOLD, 1.5); el(T(place(petal(15, 4.8), [24.5, -69], -.5 - PI / 2)), C.LEAF, 1.5); el(T(place(petal(17, 5), [38, -83.5], .5)), C.LEAF, 1.5); }
      for (const s of [1, -1]) { lotus([cx, s * 21], s * PI / 2, 1.12); for (const k of [1, -1]) el(place(leaf, [cx + k * 13, s * 50], s > 0 ? (k > 0 ? .62 : PI - .62) : (k > 0 ? -.62 : PI + .62), .6, s * k), C.MINT, 1.9); }
      for (const x of [0, PI]) el(place(heart(24, 10.5), [cx, 0], x), C.GOLD); for (const s of [1, -1]) el(place(heart(23, 9.5), [cx, 0], s * PI / 2), C.GOLD); el(circ([cx, 0], 7, 20), C.CREAM, 1.9); el(circ([cx, 0], 3, 14), C.ROSE, 0); }
    out.push('<g clip-path="url(#in)"><g id="s">'); for (const k of [1, 3]) cell(X0 + k * A); for (const k of [0, 2, 4]) knot(X0 + k * A); for (const k of [1, 3]) lattice(X0 + k * A); for (const k of [0, 2, 4]) { for (const x of [0, PI]) el(place(heart(24, 10.5), [X0 + k * A, 0], x), C.GOLD); el(circ([X0 + k * A, 0], 7, 20), C.CREAM, 1.9); el(circ([X0 + k * A, 0], 3, 14), C.ROSE, 0); }
    out.push('</g><use href="#s" xlink:href="#s" transform="scale(-1 1)"/></g>');
    const tip = -(X0 + 4 * A) - 4, h = 76, half = s => { const f = (x, y) => [s * x, y], up = join(bez(f(tip - 120, -h), f(tip - 84, -h), f(tip - 88, -h + 22), f(tip - 58, -h + 25)), bez(f(tip - 58, -h + 25), f(tip - 18, -h + 29), f(tip - 30, -14), f(tip, 0), 18)); return up.concat(up.slice(0, -1).reverse().map(p => [p[0], -p[1]])); };
    const d = P(half(1).concat(half(-1).reverse())), ln = (st, w, f) => out.push('<path d="' + d + '" fill="' + f + '" stroke="' + st + '" stroke-width="' + w + '" stroke-linejoin="round"/>');
    ln(C.INK, 23, C.CREAM); ln(C.GOLD, 18, C.CREAM); ln(C.INK, 7, C.CREAM); ln(C.CREAM, 2.5, C.PAPER);
    const rect = (m, c, w) => out.push('<rect x="' + (-W / 2 + m) + '" y="' + (-H / 2 + m) + '" width="' + (W - 2 * m) + '" height="' + (H - 2 * m) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>');
    rect(3.5, C.INK, 7); rect(12.5, C.GOLD, 8); rect(18, C.INK, 3);
    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="' + [-W / 2, -H / 2, W, H].join(' ') + '" width="' + W + '" height="' + H + '">' + DEFS(-H / 2, H / 2, '<clipPath id="in"><rect x="' + (-W / 2 + 18) + '" y="' + (-H / 2 + 18) + '" width="' + (W - 36) + '" height="' + (H - 36) + '"/></clipPath>') + '<rect x="' + (-W / 2) + '" y="' + (-H / 2) + '" width="' + W + '" height="' + H + '" fill="' + C.SPA + '"/>' + out.join('') + '</svg>'; }
  // the ayah mark: 100 wide, 128 high, an empty disc of radius 31 for the number
  function ayah() { out = [];
    for (const s of [1, -1]) { for (const k of [.62, -.62]) el(place(petal(30, 9), [0, s * 33], s * PI / 2 + k), C.LEAF, 2.2); el(place(petal(31, 10.5), [0, s * 32], s * PI / 2), C.PINK, 2.2); el(place(petal(18, 4), [0, s * 38], s * PI / 2), C.ROSE, 0); }
    const lobes = Array.from({ length: 145 }, (_, i) => { const a = i * PI / 72, r = 40.5 + 6 * Math.sqrt(Math.abs(Math.sin(6 * a))); return [r * Math.cos(a), r * Math.sin(a)]; });
    el(lobes, C.GOLD, 2);
    for (let i = 0; i < 12; i++) out.push('<circle cx="' + R(42 * Math.cos((i + .5) * PI / 6)) + '" cy="' + R(42 * Math.sin((i + .5) * PI / 6)) + '" r="2.3" fill="' + C.CREAM + '"/>');
    out.push('<circle r="37.5" fill="' + C.LEAF + '" stroke="' + C.INK + '" stroke-width="1.9"/><circle r="32.5" fill="' + C.PAPER + '" stroke="' + C.INK + '" stroke-width="1.9"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -66 100 132" width="100" height="132">' + DEFS(-48, 48) + out.join('') + '</svg>'; }
  const img = (svg, w, h) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/width="\d+" height="\d+">/, 'width="' + Math.round(w) + '" height="' + Math.round(h) + '">')); });
  root.Ornament = { band, ayah, img, BAND: [W, H], AYAH: [100, 132], colors: C };
})(typeof window !== 'undefined' ? window : module.exports);
