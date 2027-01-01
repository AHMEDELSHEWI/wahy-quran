/* The 1405H Madinah mushaf in sharp script (his ask, Dec 23 2026: «مصحف ١٤٠٥ كل زيه بنفس جودة وحي»).
   data/m5/NNN.bin holds one page: its fifteen lines and the outlines of its words, exactly as they are in the King Fahd Complex's
   own page fonts made from the 1405H print (QCF_P001 … QCF_P604; terms: dm.qurancomplex.gov.sa/copyright-2, free also for websites
   and programs). Nothing in the shapes is changed. The page is drawn as vector paths, never as text in a font: those fonts sit on
   Arabic code points, so a font that came late would show wrong letters in a mushaf. The surah band is drawn anew after the band of the print.
   Vec1405.load(p)            the page's lines and shapes
   Vec1405.page(p, ratio)     {svg, W, H, rows, items} for a screen whose width / height is ratio
   Vec1405.words(s, a, p)     the shapes of one ayah in order, for a picture of it
   Vec1405.make(f)            another drawer, whose pages pass through f(p, page, load) first: a riwaya's page (riw1405.js) */
(function(){
  const BASE=(()=>{ try{ return new URL('data/m5/',document.currentScript.src).href; }catch(e){ return 'data/m5/'; } })(), VER='3', AVER='2', BVER='1';
  const LOW=typeof navigator!=='undefined'&&navigator.deviceMemory<=2;   // a phone of little memory keeps the pages beside him, not twenty
  const kept=()=>{ const M=new Map(); return (k,f)=>{ let e=M.get(k); if(!e){ e={p:f()}; e.p.then(v=>{ e.v=v; },()=>M.delete(k)); M.set(k,e); if(M.size>(LOW?8:22)) for(const q of M.keys()){ if(q!==k){ M.delete(q); break; } } } return e; }; };
  const RAW=kept(), LENT=kept(), ART={}; let NM=null;   // the outlines of a page, the names and the bands are the same in every drawer: read once for all of them
  function make(VecRiw){
  const url=n=>BASE+n+'?v='+(/^\d/.test(n)?VER:/^b\d/.test(n)?BVER:VER+AVER);
  async function bytes(n){ const r=await fetch(url(n),{priority:'high'}); if(!r.ok) throw new Error('http '+r.status); return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  // lines (json) then five streams: advances, counts, on-curve bits, x steps, y steps
  function parse(u){ const dv=new DataView(u.buffer,u.byteOffset); let o=dv.getUint32(0,true)+4; const L=JSON.parse(new TextDecoder().decode(u.subarray(4,o))), S=[];
    for(let i=0;i<5;i++){ const n=dv.getUint32(o,true); S.push(u.subarray(o+4,o+4+n)); o+=4+n; }
    const P=[0,0,0,0,0], v=i=>{ let r=0,m=1,b; do{ b=S[i][P[i]++]; r+=(b&127)*m; m*=128; }while(b&128); return r; }, z=i=>{ const n=v(i); return n&1?-(n+1)/2:n/2; }; let bit=0; const G=[];
    while(P[0]<S[0].length){ const adv=v(0), nc=v(1), C=[]; let x=0,y=0; for(let c=0;c<nc;c++){ const n=v(1), p=[]; for(let k=0;k<n;k++){ x+=z(3); y+=z(4); p.push(x,y,(S[2][bit>>3]>>(bit&7))&1); bit++; } C.push(p); } G.push(shape(adv,C)); }
    return {L,G}; }
  // a TrueType contour as an SVG path; coordinates doubled so that the points implied between two controls stay whole numbers
  function contour(p){ const n=p.length/3; if(n<2) return ''; let st=-1; for(let i=0;i<n;i++) if(p[i*3+2]){ st=i; break; } let sx,sy,i0; if(st<0){ sx=p[0]+p[(n-1)*3]; sy=-(p[1]+p[(n-1)*3+1]); i0=0; } else { sx=2*p[st*3]; sy=-2*p[st*3+1]; i0=st+1; }
    let d='M'+sx+' '+sy, x=sx,y=sy,cx=null,cy=0; const q=(a,b,c,e)=>{ d+='q'+(a-x)+' '+(b-y)+' '+(c-x)+' '+(e-y); x=c; y=e; };
    for(let k=0;k<(st<0?n:n-1);k++){ const i=(i0+k)%n, X=2*p[i*3], Y=-2*p[i*3+1]; if(p[i*3+2]){ if(cx!==null){ q(cx,cy,X,Y); cx=null; } else { d+='l'+(X-x)+' '+(Y-y); x=X; y=Y; } } else { if(cx!==null) q(cx,cy,(cx+X)/2,(cy+Y)/2); cx=X; cy=Y; } }
    if(cx!==null) q(cx,cy,sx,sy); return d+'z'; }
  function shape(adv,C){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const B=C.map(p=>{ let a=1e9,b=1e9,c=-1e9,e=-1e9; for(let i=0;i<p.length;i+=3){ const X=2*p[i],Y=-2*p[i+1]; if(X<a)a=X; if(X>c)c=X; if(Y<b)b=Y; if(Y>e)e=Y; } x0=Math.min(x0,a); y0=Math.min(y0,b); x1=Math.max(x1,c); y1=Math.max(y1,e); return [a,b,c,e]; });
    let d=null; return {adv:2*adv,b:[x0,y0,x1,y1],C,B,get d(){ return d===null?(d=C.map(contour).join('')):d; }}; }
  // an ayah number: its ring (as in the print) apart from the digits inside it, and the disc under them
  function ring(g){ if(g.R) return g.R; const w=Math.max(...g.B.map(b=>b[2]-b[0])), big=g.B.map((b,i)=>i).filter(i=>g.B[i][2]-g.B[i][0]>w*0.5); let inn=big[0]; for(const i of big) if(g.B[i][2]-g.B[i][0]<g.B[inn][2]-g.B[inn][0]) inn=i;
    if(inn==null) return g.R={ring:'',num:g.d,disc:''}; const q=g.B[inn], cx=(q[0]+q[2])/2, cy=(q[1]+q[3])/2, r=(q[2]-q[0])/2, rs=[], ns=[]; g.B.forEach((b,i)=>{ const X=(b[0]+b[2])/2-cx, Y=(b[1]+b[3])/2-cy; (big.indexOf(i)<0&&Math.hypot(X,Y)<r*0.8?ns:rs).push(contour(g.C[i])); });
    let nb=null; g.B.forEach((b,i)=>{ if(big.indexOf(i)<0&&Math.hypot((b[0]+b[2])/2-cx,(b[1]+b[3])/2-cy)<r*0.8) nb=nb?[Math.min(nb[0],b[0]),Math.min(nb[1],b[1]),Math.max(nb[2],b[2]),Math.max(nb[3],b[3])]:b.slice(); });
    return g.R={ring:rs.join(''),num:ns.join(''),disc:contour(g.C[inn]),c:[cx,cy,r],nb}; }
  const own=kept(), load0=p=>RAW(p,()=>bytes(String(p).padStart(3,'0')+'.bin').then(parse).then(o=>as1405(p,o))).p, load=VecRiw?p=>own(p,()=>{ const b=lent(p); return load0(p).then(o=>VecRiw(p,o,(q,i)=>lend(b,q,i))); }).p:load0;
  // the words that a riwaya's page takes from other pages, all in one small file beside the page (bNNN.bin, made by borrow.js: the same outlines, bit for bit). Where it is not to be had at once,
  // or a word is not in it, the word comes from its own page as before
  const lent=p=>{ const b=LENT(p,()=>bytes('b'+String(p).padStart(3,'0')+'.bin').then(parse).then(o=>new Map(o.L.map((k,i)=>[k[0]+':'+k[1],o.G[i]])))).p; b.catch(()=>{}); return b; };
  const lend=(b,q,i)=>new Promise((ok,no)=>{ let n=0; const home=()=>{ if(n++) return; load0(q).then(o=>ok(o.G[i]),no); }, t=setTimeout(home,1500); b.then(m=>{ const g=m.get(q+':'+i); if(g){ n++; clearTimeout(t); ok(g); } else home(); },home); });
  // the one place the page fonts part from the print of 1405 (found by laying all 604 pages over it): the sign of sajda in Sad 24 opens the line after «وأناب»
  const as1405=(p,o)=>{ if(p===454){ const a=o.L[10], b=o.L[11]; if(a[a.length-1][1]==='j') b.unshift(a.pop()); } return o; };
  const names=()=>NM||(NM=bytes('names.bin').then(parse).then(r=>r.G).catch(e=>{ NM=null; throw e; }));
  const art=n=>ART[n]||(ART[n]=fetch(url(n+'.svg')).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.text(); }).then(t=>{ const m=t.match(/^<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>\s*$/); const q=m[1].split(/\s+/).map(Number); return {vb:m[1],vw:q[2],vh:q[3],g:m[2]}; }).catch(e=>{ delete ART[n]; throw e; })), band=()=>art('head');

  const W=1200, INK='#000', RING='#8a6420', DISC='#e4f3e9';
  // where everything stands. Width 1200; the text block 1148 wide, as in the print; the distance between lines is the print's (0.116 of the
  // width) or, on a tall screen, up to 1.32 of it, so the page fills the screen while the letters keep their size and shape. Over the first
  // line stand the juz and the surah, and under the last one the page's number, as in the print (NO: how far its middle is from the page's end, in lines: clear of the
  // last line's letters, with room under it for the buttons, ui2.js PANEL)
  const TW=1148, P0=TW*0.1159, HD=0.5, FT=0.46, NO=0.4, CR=1148/1600, BH=230*CR, juz=p=>p>=582?30:p<22?1:Math.floor((p-2)/20)+1;
  async function layout(p,ratio){ const {L,G,css}=await load(p), T=L.filter(l=>Array.isArray(l[0])), wid=l=>l.reduce((s,g)=>s+G[g[0]].adv,0);
    const full=Math.max(...T.map(wid)), op=p<3, k=op?1040/full:TW/(full<50000?57800:full), N=15.42+HD+FT; let P=P0, H, Y=[], hd=0;
    if(op){ // the two opening pages: a crest and the surah's band over the text, the crest again turned under it, the lines spread between them
      const top=22+300*CR+BH, bot=300*CR+40, n=L.length-1, min=P0*(p<2?1.5:1.42); H=Math.max(top+bot+min*n+60,ratio?W/ratio:0); P=Math.min((H-top-bot-60)/n,min*1.45); const y0=top+30+(H-top-bot-60-P*n)/2; Y=L.map((l,i)=>i?y0+P*(i-1):22+300*CR); }
    else { if(ratio) P=Math.min(P0*1.32,Math.max(P0,W/ratio/N)); H=ratio?Math.max(P*N,Math.min(W/ratio,P*N*1.02)):P*N; hd=P*HD; const t=hd+(H-P*N)/2+P*0.21; Y=L.map((l,i)=>t+P*i); }
    const items=[], rows=[], heads=[]; let last=null;
    L.forEach((l,i)=>{ const y0=Y[i], h=op&&!i?BH:P, y=y0+h*0.64; if(!Array.isArray(l[0])){ rows.push([y0,y0+h,[]]); heads.push({t:l[0],s:l[1],y0,y1:y0+h,y,row:i}); return; }
      let x=W/2+wid(l)*k/2; const bx=[], carried=l[l[0][1]==='j'?1:0][1]==='n';
      l.forEach((g,j)=>{ const q=G[g[0]], w=q.adv*k; x-=w; const it={i:g[0],t:g[1],k:g[2]+':'+g[3],w:g[4],x,y,row:i,x1:x+w}; items.push(it); if(g[1]==='w') last=it;
        if(g[1]==='s'){ const b=last&&last.row===i&&bx.length?bx[bx.length-1]:null; if(b) b[0]=x; } else if(g[1]==='w'){ bx.push([x,x+w]); if(p===254&&g[2]===13&&g[3]===37&&g[4]===7){ const b=bx.pop(), m=b[0]+w*0.42; bx.push([m,b[1]],[b[0],m]); it.w2=8; it.xm=m; } } else if(g[1]==='n') bx.push([x,x+w]); });
      const r=[y0,y0+P,bx.flat()]; if(carried) r[3]=1; rows.push(r); });
    return {p,L,G,css,k,P,W,H,hd,items,rows,heads,op}; }
  // the sign of the hizb and of its quarters is black (his word, Dec 23), and so is the sajda sign, as in the print
  const at=(x,y,k,d,a)=>'<path transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+k.toFixed(6)+')" '+(a||'')+'d="'+d+'"/>';
  // glyphs of the Complex's title font side by side, from the right; returns the drawing and its width
  function line(NG,ix,s,gap){ let x=0, h=[], a=1e9, b=-1e9; for(const i of ix){ const g=NG[i]; if(!g) continue; x-=g.adv*s; h.push([x,g]); a=Math.min(a,g.b[1]); b=Math.max(b,g.b[3]); x-=gap||0; } return {w:-x,put:(xr,yc,c)=>h.map(([q,g])=>at(xr+q,yc-(a+b)/2*s,s,g.d,'fill="'+c+'" ')).join('')}; }
  // the surah named over a page, as the print has it (all 90 pages with a heading were compared): the one that takes most of the page, that is
  // the new one when its band stands in the first seven lines; from page 595 on, and on 591, every surah that begins there
  const tops=o=>{ const h=o.heads.filter(e=>e.t==='S'), f=+o.items[0].k.split(':')[0]; if(!h.length) return [f]; if(o.p===591||o.p===595) return [f,h[h.length-1].s]; if(o.p>595) return h.map(e=>e.s); return [h[0].row<7?h[0].s:f]; };
  const digits=n=>String(n).split('').map(d=>147+ +d).reverse();
  function head(o,NG,BD,k,P,op){ if(o.t==='B'){ const g=NG[115], w=g.b[2]-g.b[0], s=op?Math.min(k*1.3,W*0.5/w):686/w; return at(W/2-(g.b[0]+g.b[2])/2*s,o.y+(op?-0.02:0.1)*P,s,g.d); }
    // the surah's band as in the print of 1405 (his ask, Dec 23: «وزخرفة العنوان مثل المصحف الأساسي … واسم السورة»): drawn from the mean of
    // its 112 bands laid over each other (hd-probe.html), and the name in the Complex's own hand at the size and place it has in the print
    const bw=op?1152:BW, bh=Math.min(BW*BD.vh/BD.vw,o.y1-o.y0-1), cy=(o.y0+o.y1)/2, f=bh/(BW*BD.vh/BD.vw), z=0.023, a=NG[0], b=NG[o.s], q=NP[o.s-1], g=q[3]*10, w=(a.b[2]+b.adv-g-b.b[0])*z, x=W/2+q[2]-w/2-b.b[0]*z;
    return '<svg x="'+((W-bw)/2).toFixed(1)+'" y="'+(cy-bh/2).toFixed(1)+'" width="'+bw+'" height="'+bh.toFixed(1)+'" viewBox="'+BD.vb+'" preserveAspectRatio="none"><use href="#band"/></svg>'+at(x+(b.adv-g)*z,cy+q[0]*f,z,a.d)+at(x,cy+q[1]*f,z,b.d); }
  // for every surah, from the print: how far under the band's middle «سورة» and the name stand, how far their middle is off the band's, and how far the two run into each other
  const BW=1171, NP='43,40,0,36 43,40,0,36 42,39,-1,46 45,41,2,24 42,32,-5,37 45,43,-4,32 43,43,-8,38 43,41,-5,36 37,36,-17,19 44,36,-1,56 41,39,-3,46 43,36,-4,80 41,36,-12,42 42,33,-3,46 38,46,-1,56 44,45,-17,30 40,36,-2,27 40,36,-13,28 42,39,-3,40 42,39,1,41 43,44,-3,26 43,41,-2,80 41,40,-6,14 45,38,-7,30 45,38,-5,43 42,36,3,25 42,36,0,35 43,34,-1,11 46,38,1,36 41,35,-2,15 43,36,-2,34 41,39,-3,36 44,45,-1,38 37,42,-8,15 42,41,-6,78 42,32,-6,30 45,37,-4,33 44,39,0,83 41,40,-5,24 34,44,-6,34 41,34,3,43 41,35,8,28 41,36,-3,35 43,40,2,27 42,38,-4,49 43,40,2,47 44,41,-5,56 41,36,-5,51 43,39,4,54 43,40,2,48 44,38,-4,34 41,39,-7,40 46,35,1,32 37,45,-3,33 41,44,-6,41 42,41,-2,26 43,37,-2,65 43,39,-2,54 44,38,0,46 41,40,-1,40 41,37,-1,34 41,39,-2,40 44,40,0,48 49,43,1,33 42,37,1,42 43,45,-1,67 44,39,-2,35 44,44,-6,42 44,37,-3,66 42,42,-2,26 43,36,-5,64 43,40,-2,53 42,38,-2,32 48,44,-3,29 42,35,-3,36 43,39,-1,26 44,39,-2,43 44,45,3,37 43,39,-3,17 43,39,-2,53 46,46,-1,36 45,39,-2,48 43,41,0,33 42,41,1,30 43,38,-2,54 44,36,-12,37 48,44,-3,50 44,36,-2,42 43,42,-1,44 50,42,-1,44 45,37,1,40 43,39,0,37 42,35,-2,38 43,41,0,58 40,43,-1,19 43,37,-7,49 43,35,-1,35 43,35,-1,41 42,36,-4,48 42,35,0,29 46,36,-2,35 46,39,-2,45 44,36,-1,33 43,37,-2,34 45,38,0,16 40,46,-2,35 41,37,-4,41 42,45,-2,20 41,42,-3,28 41,39,-6,17 46,36,-2,39 42,38,-5,48 40,37,-5,48 41,36,-4,42'.split(' ').map(t=>t.split(',').map(Number));
  // the ayah's marker, as in the print of 1405 (his ask, Dec 23): a brown cap over it and one under it, two green arcs at its sides, and
  // the number in the middle. The outline is our own drawing, measured on the print from some 240 markers laid over each other (mk-probe.html);
  // so are its size against the letters, its height on the line (20.3 over the baseline) and the digits, which are the page font's own
  const AYAH='<path d="M34.17 -19.86A40.04 38.12 0 0 1 34.17 19.86L24 19.86A30.25 32.62 0 0 0 24 -19.86ZM-34.17 -19.86A40.04 38.12 0 0 0 -34.17 19.86L-24 19.86A30.25 32.62 0 0 1 -24 -19.86Z" fill="#6aa777"/><g id="ayc"><path d="M0 -48.76C.48 -47.81 .85 -46.87 1.45 -45.92C2.05 -44.98 2.66 -43.97 3.62 -43.09C4.59 -42.2 6.04 -41.37 7.25 -40.6C8.45 -39.83 9.66 -39.1 10.87 -38.48C12.08 -37.85 13.29 -37.41 14.49 -36.88C15.7 -36.35 16.91 -35.86 18.12 -35.28C19.32 -34.71 20.53 -34.1 21.74 -33.42C22.95 -32.74 24.15 -31.99 25.36 -31.21C26.57 -30.42 27.78 -29.55 28.99 -28.72C30.19 -27.9 31.16 -27.19 32.61 -26.24C34.06 -25.3 35.99 -24.11 37.68 -23.05C36.29 -22.4 34.96 -21.51 33.51 -21.1C32.07 -20.69 30.4 -20.77 28.99 -20.57C27.57 -20.36 26.39 -20.21 25 -19.86C23.61 -19.5 22.1 -18.91 20.65 -18.44C19.87 -19.21 19.08 -20.04 18.3 -20.74C17.51 -21.45 16.73 -22.16 15.94 -22.7C15.16 -23.23 14.43 -23.61 13.59 -23.94C12.74 -24.26 11.75 -24.51 10.87 -24.65C9.99 -24.78 9.15 -24.82 8.33 -24.73C7.52 -24.65 6.82 -24.48 5.98 -24.11C5.13 -23.74 4.26 -23.11 3.26 -22.52C2.26 -21.93 1.09 -21.22 0 -20.57C-1.09 -21.22 -2.26 -21.93 -3.26 -22.52C-4.26 -23.11 -5.13 -23.74 -5.98 -24.11C-6.82 -24.48 -7.52 -24.65 -8.33 -24.73C-9.15 -24.82 -9.99 -24.78 -10.87 -24.65C-11.75 -24.51 -12.74 -24.26 -13.59 -23.94C-14.43 -23.61 -15.16 -23.23 -15.94 -22.7C-16.73 -22.16 -17.51 -21.45 -18.3 -20.74C-19.08 -20.04 -19.87 -19.21 -20.65 -18.44C-22.1 -18.91 -23.61 -19.5 -25 -19.86C-26.39 -20.21 -27.57 -20.36 -28.99 -20.57C-30.4 -20.77 -32.07 -20.69 -33.51 -21.1C-34.96 -21.51 -36.29 -22.4 -37.68 -23.05C-35.99 -24.11 -34.06 -25.3 -32.61 -26.24C-31.16 -27.19 -30.19 -27.9 -28.99 -28.72C-27.78 -29.55 -26.57 -30.42 -25.36 -31.21C-24.15 -31.99 -22.95 -32.74 -21.74 -33.42C-20.53 -34.1 -19.32 -34.71 -18.12 -35.28C-16.91 -35.86 -15.7 -36.35 -14.49 -36.88C-13.29 -37.41 -12.08 -37.85 -10.87 -38.48C-9.66 -39.1 -8.45 -39.83 -7.25 -40.6C-6.04 -41.37 -4.59 -42.2 -3.62 -43.09C-2.66 -43.97 -2.05 -44.98 -1.45 -45.92C-.85 -46.87 -.48 -47.81 0 -48.76Z" fill="#94794a" stroke="#33290f" stroke-width="2.5" stroke-miterlimit="3"/><path d="M10.87 -31.38L21.2 -26.24M-10.87 -31.38L-21.2 -26.24" fill="none" stroke="#2e1f05" stroke-width="2.4" stroke-linecap="round"/><circle cy="-32.98" r="4.1" fill="#2e1f05"/></g><use href="#ayc" transform="scale(1 -1)"/>', AYY=-20.3;
  function num(it,g,k,big){ const r=ring(g), n=r.nb; if(!n) return at(it.x,it.y,k,g.d); const cx=it.x+r.c[0]*k, cy=it.y+(big?r.c[1]*k+2.4:AYY);
    return '<use href="#ay" transform="translate('+cx.toFixed(2)+' '+cy.toFixed(2)+')"/>'+at(cx-(n[0]+n[2])/2*k,cy+0.4-(n[1]+n[3])/2*k,k,r.num); }
  // the corners of the two opening pages stand clear of the words: the largest size, up to 1.15, at which no word of the page reaches into one
  function corners(o,x0,y0,y1){ const E=o.items.map(it=>{ const b=o.G[it.i].b, k=o.k; return it.t==='n'?[it.x,it.y-62,it.x1,it.y+44]:[it.x+b[0]*k,it.y+b[1]*k,it.x+b[2]*k,it.y+b[3]*k]; });
    const free=(up,s)=>E.every(e=>[[e[0]-x0,1],[W-x0-e[2],1]].every(([x])=>{ const y=up?e[1]-y0:y1-e[3], a=(330*s-x+16)/(330*s), b=(262*s-y+16)/(262*s); return a<=0||b<=0||a*a+b*b<1; }));
    return [1,0].map(up=>{ for(let s=1.15;s>=0.5;s-=0.05) if(free(up,s)) return s; return 0; }); }
  // the signs the print has in its margins (his mushaf, all 604 pages gone through): the page on which each quarter of a hizb begins, and the
  // pages of the sajdas. There is no margin here, so that the page keeps its size: they stand over the page, between the juz and the surah
  const HZ='5.2.2.2.3.3.2.3.2.3.2.3.2.3.2.3.2.2.3.2.3.2.3.3.2.3.2.3.2.3.2.3.2.3.2.3.2.3.3.2.2.2.3.3.2.3.2.2.3.2.3.3.2.3.3.2.2.2.2.3.3.2.2.4.2.3.3.3.2.2.2.3.2.3.2.3.2.2.3.2.3.2.3.3.2.3.2.3.2.2.2.3.2.3.2.4.2.3.2.3.2.2.3.3.2.3.3.2.3.2.3.2.2.3.2.3.3.2.2.3.2.2.3.3.3.2.2.3.2.2.3.3.2.2.3.3.2.3.3.2.2.2.3.3.2.3.2.2.3.3.2.3.2.2.3.3.2.2.3.3.2.3.3.3.2.3.2.2.3.1.3.2.2.3.3.3.2.2.3.2.3.2.3.3.2.3.2.3.2.3.2.3.2.2.2.3.2.3.3.3.3.2.3.3.2.2.2.3.2.2.3.2.3.2.3.3.2.3.3.3.1.4.2.2.2.2.3.3.3.2.2.3.3.2.2.2.3.2.3'.split('.').reduce((a,d)=>(a.push((a[a.length-1]||0)+ +d),a),[]), SJ=[176,251,272,293,309,334,341,365,379,416,454,480,528,589,597], signs=p=>HZ.indexOf(p)>=0||SJ.indexOf(p)>=0;
  function sign(o,NG,SG,x0,x1,yc){ const q=HZ.indexOf(o.p)+1, L=[], w=(id,z)=>{ const m=SG.g.match(new RegExp('<path id="'+id+'" data-b="([^"]+)" d="([^"]+)"')), b=m[1].split(' ').map(Number); L.push({w:(b[2]-b[0])*z,put:(xr,y)=>at(xr-b[2]*z,y+13,z,m[2])}); }, z=SZ;
    if(q){ if(q%4) w('q'+q%4,z); w('hizb',z); const D=line(NG,digits(Math.floor(q/4)+1),0.026,1); L.push({w:D.w,put:(xr,y)=>D.put(xr,y,INK)}); } if(SJ.indexOf(o.p)>=0){ if(q) L.push({w:14,put:()=>''}); w('sajda',z); }
    const gp=13, T=L.reduce((s,e)=>s+e.w+gp,-gp), room=x1-x0-60, f=Math.min(1,room/T), c=Math.min(x1-30-T*f/2,Math.max(x0+30+T*f/2,W/2)); let x=T/2, g=''; for(const e of L){ g+=e.put(x,0); x-=e.w+gp; }
    return '<g transform="translate('+c.toFixed(1)+' '+yc.toFixed(1)+') scale('+f.toFixed(3)+')">'+g+'</g>'; }
  const SZ=0.185;
  async function page(p,ratio,bare){ const o=await layout(p,ratio), [NG,BD,CS,SG]=await Promise.all([names(),o.heads.length?band():null,o.op?art('open').catch(()=>null):null,o.op||!signs(p)?null:art('signs').catch(()=>null)]), sur=o.heads.some(h=>h.t==='S');
    let h='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+Math.round(o.H)+'" viewBox="0 0 '+W+' '+o.H.toFixed(2)+'"><defs>'+(o.css?'<style>'+o.css+'</style>':'')+'<g id="ay">'+AYAH+'</g>'+(sur?'<g id="band">'+BD.g+'</g>':'')+(CS?CS.g:'')+'</defs><rect width="100%" height="100%" fill="#fff"/>';
    if(o.op){ const y0=o.heads[0].y0, y1=o.H-300*CR-22, a=26, b=W-26; // the frame of the opening pages
      const top=y0+BH-6, hf=y1-top, n=Math.max(3,Math.round(hf/96)), box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y.toFixed(1)+'" width="'+w+'" height="'+h.toFixed(1)+'" fill="'+c+'"/>', GO='#b58a35', DK='#10182f';
      const c=corners(o,64,top+4,y1-4); // four corners, as large as the first and the last line leave room for
      for(const [q,sy,e] of [[c[0],1,top+4],[c[1],-1,y1-2]]) if(q) for(const sx of [1,-1]) h+='<use href="#corner" transform="translate('+(sx>0?64:W-64)+' '+e.toFixed(1)+') scale('+(sx*q).toFixed(3)+' '+(sy*q).toFixed(3)+')"/>';
      for(const x of [24,W-66]) { h+=box(x,top,42,hf+14,DK)+box(x+2,top,38,hf+14,GO)+box(x+5,top,32,hf+14,DK)+'<svg x="'+(x+6)+'" y="'+top.toFixed(1)+'" width="30" height="'+hf.toFixed(1)+'" viewBox="0 0 30 '+(n*96)+'" preserveAspectRatio="none">'; for(let i=0;i<n;i++) h+='<use href="#side" transform="translate(15 '+(i*96+48)+')"/>'; h+='</svg>'; }
      h+=box(a,y1,b-a,14,DK)+box(a+3.5,y1+3.5,b-a-7,7,GO)
        +'<use href="#crest" transform="translate(600 '+(y0+3).toFixed(1)+') scale('+CR+')"/><use href="#crest" transform="translate(600 '+(y1+11).toFixed(1)+') scale('+CR+' -'+CR+')"/>'; }
    else { // over the page the juz and the surah, under it its number: black, and as large as in the print
      const yc=o.hd*0.52, S=tops(o), z=0.0153, J=line(NG,[116,116+juz(p)],0.0171,0), D=line(NG,digits(p),0.033,1); let x=34; h+=J.put(W-34,yc,INK)+D.put(W/2+D.w/2,o.H-o.P*NO,INK);
      S.slice().reverse().forEach((s,i)=>{ const Q=line(NG,p>602&&i<S.length-1?[s]:[0,s],z,-350*z); h+=Q.put(x+Q.w,yc,INK); x+=Q.w+(p>602?120:S.length>2?107:185); }); if(SG) h+=sign(o,NG,SG,x-(p>602?120:S.length>2?107:185),W-34-J.w,yc); }
    for(const e of o.heads) h+=head(e,NG,BD,o.k,o.P,o.op);
    for(const it of o.items){ if(bare&&(it.t==='w'||it.t==='s')) continue; const g=o.G[it.i]; h+=it.t==='n'?num(it,g,o.k,o.op):g.draw?g.draw(it.x,it.y,o.k,''):at(it.x,it.y,o.k,g.d,''); }
    o.svg=h+'</svg>'; return o; }
  // every word and ayah number with its place, in the form the program's page view uses; a basmala line stands as B:surah
  function spots(o){ const out=[], R=o.rows; let hi=0; const H=o.heads.slice(); o.items.forEach((z,n)=>{ while(H[hi]&&H[hi].row<z.row){ if(H[hi].t==='B') out.push(bas(o,H[hi])); hi++; } const [y0,y1]=R[z.row]; if(z.t==='n'){ if(z.w!=='+') out.push({k:z.k,w:-1,x0:z.x,x1:z.x1,y0,y1}); } else if(z.t==='w'){ const s=o.items[n+1]&&o.items[n+1].t==='s'?o.items[n+1].x:z.x; if(z.w2){ out.push({k:z.k,w:z.w,x0:z.xm,x1:z.x1,y0,y1},{k:z.k,w:z.w2,x0:s,x1:z.xm,y0,y1}); } else out.push({k:z.k,w:z.w,x0:s,x1:z.x1,y0,y1}); } }); while(hi<H.length){ if(H[hi].t==='B') out.push(bas(o,H[hi])); hi++; } return out; }
  const bas=(o,h)=>{ const n=o.L[h.row]; const S=o.items.find(z=>z.row>h.row); return {k:'B:'+(n&&n[1]||S&&S.k.split(':')[0]),w:0,x0:null,x1:null,y0:h.y0,y1:h.y1}; };
  const itemPath=(o,it,a)=>{ const g=o.G[it.i]; return g.draw?g.draw(it.x,it.y,o.k,a||''):at(it.x,it.y,o.k,g.d,a); };
  // pages as pictures the page view can use at once; a few stay ready around the open one
  const U=new Map(), key=(p,r,b)=>p+':'+(r?r.toFixed(3):'0')+(b?':b':'');
  function pic(p,ratio,bare){ const k=key(p,ratio,bare); let e=U.get(k); if(!e){ e={p}; e.q=page(p,ratio,bare).then(async o=>{ const u=URL.createObjectURL(new Blob([o.svg],{type:'image/svg+xml'})), im=new Image(); im.src=u; try{ await im.decode(); }catch(x){} delete o.svg; return e.v={url:u,im,W:o.W,H:Math.round(o.H),rows:o.rows,items:spots(o),o}; }); e.q.catch(()=>U.delete(k)); U.set(k,e); } return e.q; }
  const ready=(p,ratio,bare)=>{ const e=U.get(key(p,ratio,bare)); return e&&e.v||null; };
  function trim(p,shown){ for(const [k,e] of U) if(e.v&&Math.abs(e.p-p)>(LOW?2:3)&&e.v.url!==shown){ URL.revokeObjectURL(e.v.url); U.delete(k); } }
  async function words(s,a,p){ const {L,G}=await load(p), o=[]; for(const l of L) if(Array.isArray(l[0])) for(const g of l) if(g[2]===s&&g[3]===a){ const q=G[g[0]]; o.push({kind:g[1],w:g[4],adv:q.adv,b:q.b,d:q.d,ring:g[1]==='n'?ring(q):null}); } return o; }
  // the volume's own front leaves, before page 1 (his ask, Dec 21: every mushaf with its cover): 0 the binding, 1 the title page, 2 the leaf before
  // al-Fatiha; pictures of the printed volume on the Internet Archive (item mushaf_madinah_tercetak), never copied here
  const LF='02. مصحف المدينة الإصدار القديم - 1405_1985', leaf=n=>'https://iiif.archive.org/image/iiif/2/'+encodeURIComponent('mushaf_madinah_tercetak/'+LF+'_jp2.zip/'+LF+'_jp2/'+LF+'_000'+n+'.jp2')+'/full/full/0/default.jpg';
  return {leaf,make,ok:typeof DecompressionStream!=='undefined',load,layout,page,pic,ready,trim,words,names,band,art,ring,itemPath,url,VER,colors:{INK,RING,DISC}}; }
  window.Vec1405=make(null);
})();
