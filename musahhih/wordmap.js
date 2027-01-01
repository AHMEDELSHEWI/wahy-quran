// خريطة الكلمات: every word of a printed mushaf page found on the picture itself, so that a tap or a long press reaches the
// right word of the right ayah in any mushaf the program shows (the riwaya mushafs of Sheikh Tawfiq Damra, the mushafs of the
// library), not an estimate. The page is read away from the screen (in a worker): the coloured frame, the text inside it, the
// fifteen lines, the printed ayah numbers (rings), the gaps between words, then the words of each Madinah line are laid on the
// gaps by their letters. Damra's mushafs keep the Madinah lines, so the line's words are known; where the riwaya counts its ayat
// differently the rings found on the page are used where they are. The notes in the margin (the riwaya's readings beside its own
// text, or the other rawi's) are found too, each tied to the coloured word of the text it explains.
// Results are kept on the device (IndexedDB), so a page is read once.
(function(){
const VER=30;

// ---------------- the reading itself (runs in the worker; no DOM) ----------------
function core(D,spec){
  const {data,W,H}=D, N=W*H, ink=new Uint8Array(N), col=new Uint8Array(N), fnt=new Uint8Array(N);   /* fnt: faint grey ink (Qalun's volume prints its ayah rings in a pale grey-blue line) */
  for(let i=0,j=0;j<N;i+=4,j++){ const r=data[i],g=data[i+1],b=data[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(r+g+b)/3;
    if(l<140&&mx-mn<80) ink[j]=1; else if(mx-mn>=55&&l<232) col[j]=1; else if(l<195&&mx-mn<80) fnt[j]=1; }
  // the frame: coloured (or solid dark) bands near each side; the text is inside the innermost edge of each band
  const y0b=Math.floor(H*0.3), y1b=Math.floor(H*0.7), x0b=Math.floor(W*0.3), x1b=Math.floor(W*0.7);
  const cF=new Float32Array(W), iF=new Float32Array(W), rF=new Float32Array(H), riF=new Float32Array(H);
  for(let y=y0b;y<y1b;y++) for(let x=0;x<W;x++){ const j=y*W+x; cF[x]+=col[j]; iF[x]+=ink[j]; } for(let x=0;x<W;x++){ cF[x]/=(y1b-y0b); iF[x]/=(y1b-y0b); }
  for(let y=0;y<H;y++){ for(let x=x0b;x<x1b;x++){ const j=y*W+x; rF[y]+=col[j]; riF[y]+=ink[j]; } rF[y]/=(x1b-x0b); riF[y]/=(x1b-x0b); }
  const OUT={}; const bandIn=(f,g,from,step,lim,thr,nm)=>{ // outside in: the first border band, then where it ends
    let i=from, n=0; for(;i!==lim;i+=step){ if(f[i]>0.3||g[i]>0.6){ break; } } if(i===lim) return null; OUT[nm]=i;
    for(;i!==lim;i+=step){ if(f[i]<0.08&&g[i]<0.12){ if(++n>=thr) return i-step*(n-1); } else n=0; } return null; };
  const thx=Math.max(2,Math.round(W*0.006)), thy=Math.max(2,Math.round(H*0.004));
  let L=bandIn(cF,iF,0,1,Math.floor(W*0.3),thx,'l'), R=bandIn(cF,iF,W-1,-1,Math.floor(W*0.7),thx,'r'), T=bandIn(rF,riF,0,1,Math.floor(H*0.25),thy,'t'), B=bandIn(rF,riF,H-1,-1,Math.floor(H*0.75),thy,'b');
  if(L!=null&&R!=null&&OUT.l!=null&&OUT.r!=null&&R-L>W*0.45){ // the frame's own height: follow the side bands up and down from the middle (a coloured strip above the frame, as in a book's page, is not its top)
    const sideAt=y=>{ let a=0,n=0; for(const [x0,x1] of [[OUT.l,L],[R,OUT.r]]) for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++){ const j=y*W+x; a+=col[j]|ink[j]; n++; } return n?a/n:0; };
    const tol=Math.max(4,Math.round(H*0.012)); let up=Math.floor(H/2), g=0, top=up; for(let y=up;y>=0;y--){ if(sideAt(y)>0.25){ top=y; g=0; } else if(++g>tol) break; }
    let bot=up; g=0; for(let y=up;y<H;y++){ if(sideAt(y)>0.25){ bot=y; g=0; } else if(++g>tol) break; }
    if(bot-top>H*0.5){ const T2=bandIn(rF,riF,top,1,Math.floor(H*0.5),thy,'t'), B2=bandIn(rF,riF,bot,-1,Math.floor(H*0.5),thy,'b'); if(T2!=null) T=T2; if(B2!=null) B=B2; } }
  let framed=L!=null&&R!=null&&T!=null&&B!=null&&R-L>W*0.45&&B-T>H*0.55;
  if(!framed){ // no frame found: the text's own extent
    const cs=new Float32Array(W); for(let y=Math.floor(H*0.15);y<H*0.85;y++) for(let x=0;x<W;x++) cs[x]+=ink[y*W+x];
    let a=-1,b=-1; for(let x=0;x<W;x++) if(cs[x]>H*0.02){ if(a<0) a=x; b=x; } L=a>0?a:Math.round(W*0.08); R=b>0?b:Math.round(W*0.92);
    const rs=new Float32Array(H); for(let y=0;y<H;y++) for(let x=L;x<R;x++) rs[y]+=ink[y*W+x]; let c=-1,d=-1; for(let y=0;y<H;y++) if(rs[y]>(R-L)*0.03){ if(c<0) c=y; d=y; }
    T=c>0?c:Math.round(H*0.12); B=d>0?d:Math.round(H*0.9); }
  // the text inside: the columns and rows that carry ink
  const tc=new Float32Array(W); for(let y=T;y<B;y++) for(let x=L;x<R;x++){ const j=y*W+x; tc[x]+=ink[j]; }
  let tl=L, tr=R-1; const tmin=(B-T)*0.004; while(tl<tr&&tc[tl]<tmin) tl++; while(tr>tl&&tc[tr]<tmin) tr--;
  const pr=new Float32Array(H); for(let y=T;y<B;y++){ let s=0; for(let x=tl;x<=tr;x++){ const j=y*W+x; s+=ink[j]+col[j]*0.15; } pr[y]=s/(tr-tl+1); }
  const pi=new Float32Array(H); for(let y=T;y<B;y++){ let s=0; for(let x=tl;x<=tr;x++) s+=ink[y*W+x]; pi[y]=s/(tr-tl+1); }   /* black ink alone: the text, not the frame's colour */
  let tt=T, tb=B-1; while(tt<tb&&pi[tt]<0.004) tt++; while(tb>tt&&pi[tb]<0.004) tb--;
  // fifteen lines, evenly spaced: the spacing and start that put the most ink in the lines' middles and the least between them
  const NL=(spec.lines&&spec.lines.length)||15; let best=null; const span=tb-tt+1;   // fifteen lines, or the eight of the two opening pages
  for(let k=0.9;k<=1.08;k+=0.006){ const lh=span/NL*k; for(let o=-0.35;o<=0.35;o+=0.02){ const s0=tt+o*lh-(lh*(k-1))/2; let sc=0;
      for(let i=0;i<NL;i++){ const a=s0+i*lh; let m=0,e=0,nm=0,ne=0; for(let y=Math.round(a+lh*0.3);y<a+lh*0.75;y++){ if(y>=0&&y<H){ m+=pr[y]; nm++; } } for(let y=Math.round(a-lh*0.06);y<a+lh*0.06;y++){ if(y>=0&&y<H){ e+=pr[y]; ne++; } } sc+=(nm?m/nm:0)-1.5*(ne?e/ne:0); }
      if(!best||sc>best[0]) best=[sc,s0,lh]; } }
  const lh=best[2]; let s0=best[1]; const lines=[];
  { /* Dec 22 (Khalaf al-Ashir's volume, blue ornate frame): the frame's inner border can be taken for a first line, every line then one
       too low. The grid one line up or down is kept when its lines' ink is more alike (text lines carry like amounts of ink; a border row much more or much less) */
    const dens=o=>{ const d=[]; for(let i=0;i<NL;i++){ const a=o+i*lh; let m=0,n=0; for(let y=Math.round(a+lh*0.3);y<a+lh*0.75;y++){ if(y>=0&&y<H){ m+=pr[y]; n++; } } d.push(n?m/n:0); } const q=[...d].sort((u,v)=>u-v), md=q[q.length>>1]||1e-6;
      /* a text line left outside the grid (black ink just under the last line or over the first) means the grid is a line off (Khalaf al-Ashir p503) */
      const ib=(a,b)=>{ let m=0,n=0; for(let y=Math.round(a);y<b;y++) if(y>=0&&y<H){ m+=pi[y]; n++; } return n?m/n:0; }, di=[]; for(let i=0;i<NL;i++) di.push(ib(o+i*lh+lh*0.3,o+i*lh+lh*0.75)); const mi=[...di].sort((u,v)=>u-v)[NL>>1]||1e-6;
      return d.filter(v=>v<md*0.45||v>md*1.9).length+di.filter(v=>v<mi*0.3).length+(ib(o+NL*lh+lh*0.3,o+NL*lh+lh*0.75)>mi*0.45?0.5:0)+(ib(o-lh*0.7,o-lh*0.25)>mi*0.45?0.25:0); };   /* text under the last line or over the first only breaks a tie (a frame's dark outline can look like it)   /* a line of the grid on the frame (colour, no black ink) is not a text line; ink under the last line is not asked: a frame's dark outline would look like it (al-Bazzi p101) */
    const b0=dens(s0); let bs=s0, bb=b0; for(const k of [-1,1]){ const o=s0+k*lh; if(o<-lh*0.3||o+NL*lh>H+lh*0.3) continue; const b=dens(o); if(b<bb){ bb=b; bs=o; } } s0=bs; }
  const gridEdge=(()=>{ const ib=(a,b)=>{ let m=0,n=0; for(let y=Math.round(a);y<b;y++) if(y>=0&&y<H){ m+=pi[y]; n++; } return n?m/n:0; }, di=[]; for(let i=0;i<NL;i++) di.push(ib(s0+i*lh+lh*0.3,s0+i*lh+lh*0.75)); const mi=[...di].sort((u,v)=>u-v)[NL>>1]||1e-6;
    return (di[0]<mi*0.3?'T':'')+(ib(s0+NL*lh+lh*0.3,s0+NL*lh+lh*0.75)>mi*0.45?'B':''); })();   /* for the probe: first line empty (on the frame), or text under the last line */
  // how clearly the page is fifteen lines: ink in the lines' middles against ink between them (a book's own denser text is not)
  let cm=0,ce=0; for(let i=0;i<NL;i++){ const a=s0+i*lh; for(let y=Math.round(a+lh*0.3);y<a+lh*0.75;y++) if(y>=0&&y<H) cm+=pr[y]; for(let y=Math.round(a-lh*0.08);y<a+lh*0.08;y++) if(y>=0&&y<H) ce+=pr[y]; }
  const contrast=(cm/0.45)/((ce/0.16)+1e-6); for(let i=0;i<NL;i++) lines.push([s0+i*lh,s0+(i+1)*lh]);
  // ---- connected pieces of ink in a band (for rings and margin notes)
  // dil: each inked pixel widened by one, so a ring broken by the scan is still one piece
  let RFNT=0;
  function pieces(xa,xb,ya,yb,dil){ xa=Math.max(0,Math.floor(xa)); xb=Math.min(W-1,Math.ceil(xb)); ya=Math.max(0,Math.floor(ya)); yb=Math.min(H-1,Math.ceil(yb));
    if(xb<xa||yb<ya) return {out:[],lab:new Int32Array(0),xa,ya,w:0};
    const w=xb-xa+1, h=yb-ya+1, lab=new Int32Array(w*h), out=[], st=[], mk=new Uint8Array(w*h); let n=0;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const j=(y+ya)*W+x+xa; if(ink[j]||col[j]||(RFNT&&fnt[j])){ if(dil){ for(let dy=-dil;dy<=dil;dy++) for(let dx=-dil;dx<=dil;dx++){ const X=x+dx,Y=y+dy; if(X>=0&&Y>=0&&X<w&&Y<h) mk[Y*w+X]=1; } } else mk[y*w+x]=1; } }
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const j=(y+ya)*W+x+xa; if(!mk[y*w+x]||lab[y*w+x]) continue; n++; lab[y*w+x]=n; st.push(y*w+x); let c=0,cc=0,X0=x,X1=x,Y0=y,Y1=y;
      while(st.length){ const q=st.pop(), qy=(q/w)|0, qx=q-qy*w; c++; if(col[(qy+ya)*W+qx+xa]) cc++; if(qx<X0)X0=qx; if(qx>X1)X1=qx; if(qy<Y0)Y0=qy; if(qy>Y1)Y1=qy;
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const nx=qx+dx, ny=qy+dy; if(nx<0||ny<0||nx>=w||ny>=h) continue; const k=ny*w+nx; if(lab[k]||!mk[k]) continue; lab[k]=n; st.push(k); } }
      out.push({n,c,cc,x0:X0+xa,x1:X1+xa,y0:Y0+ya,y1:Y1+ya}); }
    return {out,lab,xa,ya,w}; }
  // a printed ayah number: a closed ring about as tall as most of the line
  function rings(i){ const [a,b]=lines[i], P=pieces(tl-lh*0.3,tr+lh*0.3,a+lh*0.04,b-lh*0.02,Math.max(1,Math.round(lh/40))), out=[];
    for(const q of P.out){ const w=q.x1-q.x0+1, h=q.y1-q.y0+1; if(w<lh*0.42||h<lh*0.42||w>lh*1.45||h>lh*1.5||w/h<0.6||w/h>1.38) continue;   /* Damra's sun-shaped ring is wider than its line */
      // a ring may carry a small ornament on top (Damra's), so its circle is also tried from the bottom and from the top
      const cx=(q.x0+q.x1)/2, tries=[[(q.y0+q.y1)/2,w/2,h/2],[q.y1-w/2,w/2,w/2],[q.y0+w/2,w/2,w/2]]; let ok=false;
      for(const [cy,rx,ry] of tries){ let hit=0; const S=36;
        for(let s=0;s<S;s++){ const t=s/S*Math.PI*2, px=Math.round(cx+Math.cos(t)*rx*0.88), py=Math.round(cy+Math.sin(t)*ry*0.88); let f=false;
          for(let dy=-2;dy<=2&&!f;dy++) for(let dx=-2;dx<=2&&!f;dx++){ const X=px+dx-P.xa, Y=py+dy-P.ya; if(X>=0&&Y>=0&&X<P.w&&P.lab[Y*P.w+X]===q.n) f=true; } if(f) hit++; }
        // the middle of a ring is open (its digits are pieces of their own, or thin)
        let mid=0, mn=0; for(let y=Math.round(cy-ry*0.4);y<=cy+ry*0.4;y++) for(let x=Math.round(cx-rx*0.4);x<=cx+rx*0.4;x++){ const X=x-P.xa, Y=y-P.ya; if(X>=0&&Y>=0&&X<P.w){ mn++; if(P.lab[Y*P.w+X]===q.n) mid++; } }
        if(hit/S>=0.78&&mid/Math.max(1,mn)<0.3){ ok=true; break; } }
      if(ok) out.push([q.x0,q.x1,q.cc/Math.max(1,q.c),q.y0,q.y1]); }
    return out.filter(r=>!out.some(o=>o!==r&&o[0]<=r[0]&&o[1]>=r[1]&&(o[1]-o[0])>(r[1]-r[0]))).sort((p,q)=>q[0]-p[0]); }   /* a ring's inner circle is not a second ring */
  // the ink of a line, column by column (the line's middle, so marks above and below do not join the words)
  function profile(i){ const [a,b]=lines[i], ya=Math.round(a+lh*0.18), yb=Math.round(b-lh*0.12), p=new Float32Array(W);
    for(let x=tl;x<=tr;x++){ let s=0; for(let y=ya;y<=yb;y++){ const j=y*W+x; s+=ink[j]+col[j]*0.6; } p[x]=s; } return p; }
  function split(p,l,r,shares){ const n=shares.length; while(l<r&&p[l]<1) l++; while(r>l&&p[r]<1) r--; if(n<=0) return []; if(n===1) return [[l,r]];
    let gaps=[], g0=-1; for(let x=l;x<=r;x++){ if(p[x]<1){ if(g0<0) g0=x; } else if(g0>=0){ gaps.push([g0,x-1]); g0=-1; } }
    const LW=Math.max(1,r-l), tot=shares.reduce((s,v)=>s+v,0), exp=shares.map(v=>LW*v/tot);
    const even=()=>{ EVN=1; const o=[]; let rr=r; for(const e of exp){ o.push([rr-e,rr]); rr-=e; } return o; };
    if(gaps.length<n-1) return even();
    gaps.sort((u,v)=>(v[1]-v[0])-(u[1]-u[0])); gaps=gaps.slice(0,Math.min(gaps.length,n*3+6)).sort((u,v)=>v[0]-u[0]);
    const M=gaps.length, gw=gaps.map(g=>g[1]-g[0]+1), med=[...gw].sort((u,v)=>u-v)[gw.length>>1]||1;
    const pen=(i,right,left)=>Math.abs((right-left)-exp[i])/LW*14, gain=j=>Math.min(3,gw[j]/med), NEG=-1e9, dp=[], fr=[];
    for(let i=0;i<n-1;i++){ dp.push(new Float64Array(M).fill(NEG)); fr.push(new Int32Array(M).fill(-1));
      for(let j=0;j<M;j++){ if(j<i||M-j<n-1-i) continue; const gR=gaps[j][1];
        if(i===0){ dp[0][j]=gain(j)-pen(0,r,gR+1); continue; }
        for(let k=i-1;k<j;k++){ if(dp[i-1][k]===NEG) continue; const v=dp[i-1][k]+gain(j)-pen(i,gaps[k][0]-1,gR+1); if(v>dp[i][j]){ dp[i][j]=v; fr[i][j]=k; } } } }
    let bj=-1,bv=NEG; for(let j=0;j<M;j++){ if(dp[n-2][j]===NEG) continue; const v=dp[n-2][j]-pen(n-1,gaps[j][0]-1,l); if(v>bv){ bv=v; bj=j; } }
    if(bj<0) return even(); const cut=[]; for(let i=n-2,j=bj;i>=0;i--){ cut.unshift(gaps[j]); j=fr[i][j]; }
    const out=[]; let right=r; for(const [c0,c1] of cut){ out.push([c1+1,right]); right=c0-1; } out.push([l,right]); return out; }
  // ---- each line's words on its gaps
  const items=[], stat={lines:0,ringsOk:0,ringsWant:0,ringsFound:0,bad:[]}; let EVN=0;   /* bad: lines whose words were not laid with confidence (rings not as the text wants, or too few gaps): a press there asks which word */
  // all the rings of the page are one size: pieces much smaller or larger than most are letters
  // Dec 22 (al-Nur p355, Damra's sun-shaped rings): a ring is known by its ornament, not by its width. The round pieces that look most
  // alike are taken as the page's ring, a picture of it is made from them, and each line is searched for that picture; the group whose
  // picture agrees best with where the Madinah page has its ayah ends is kept (a riwaya counts a few ends otherwise, not most)
  const WANT=spec.lines.map(ln=>ln&&!ln.banner?ln.items.filter(t=>t.m).length:0);
  function tmatch(seeds){ const d=2, ww=seeds.map(o=>o.r[1]-o.r[0]+1).sort((u,v)=>u-v), hh=seeds.map(o=>o.r[4]-o.r[3]+1).sort((u,v)=>u-v), S=ww[ww.length>>1], Hs=hh[hh.length>>1];
    const gw=Math.max(4,Math.round(S/d)), gh=Math.max(4,Math.round(Hs/d)), n=gw*gh, at=(x,y)=>{ x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=W||y>=H) return 0; const j=y*W+x; return ink[j]|col[j]|(FT&fnt[j]); };
    const build=cs=>{ const T=new Float32Array(n); for(const [cx,cy] of cs) for(let gy=0;gy<gh;gy++) for(let gx=0;gx<gw;gx++) T[gy*gw+gx]+=at(cx-S/2+gx*d,cy-Hs/2+gy*d)/cs.length; let tm=0; for(const v of T) tm+=v; tm/=n; let tn=0; for(let k=0;k<n;k++){ T[k]-=tm; tn+=T[k]*T[k]; } return {T,tn:Math.sqrt(tn)||1}; };
    const offs=seeds.map(o=>((o.r[3]+o.r[4])/2-lines[o.i][0])/lh).sort((u,v)=>u-v), off=offs[offs.length>>1];
    const scan=({T,tn},thr)=>{ const out=[], best=[];
      for(let i=0;i<spec.lines.length;i++){ const ln=spec.lines[i]; if(!ln||ln.banner){ out.push([]); best.push('-'); continue; } const cy0=lines[i][0]+off*lh, xs=[], vs=[], ys=[];
        for(let cx=tl-S*0.2;cx<=tr+S*0.2;cx+=d){ let bv=-1, by=cy0; for(let cy=cy0-lh*0.1;cy<=cy0+lh*0.1;cy+=d){ let sv=0, sm=0; const x0=cx-S/2, y0=cy-Hs/2;
            for(let gy=0;gy<gh;gy++){ const yy=Math.round(y0+gy*d); if(yy<0||yy>=H) continue; const row=yy*W; for(let gx=0;gx<gw;gx++){ const xx=Math.round(x0+gx*d); if(xx<0||xx>=W) continue; if(ink[row+xx]|col[row+xx]|(FT&fnt[row+xx])){ sv+=T[gy*gw+gx]; sm++; } } }
            const mu=sm/n, vn=Math.sqrt(sm*(1-mu)*(1-mu)+(n-sm)*mu*mu)||1, c=sv/(tn*vn); if(c>bv){ bv=c; by=cy; } }   /* T sums to zero, so the window's own mean drops out of the product */
          xs.push(cx); vs.push(bv); ys.push(by); }
        const pk=[], R=Math.round(S*0.6/d); for(let k=0;k<vs.length;k++){ if(vs[k]<thr) continue; let mx=true; for(let q=Math.max(0,k-R);q<=Math.min(vs.length-1,k+R);q++) if(vs[q]>vs[k]||(vs[q]===vs[k]&&q<k)){ mx=false; break; } if(mx) pk.push([xs[k],ys[k],vs[k]]); }
        out.push(pk); best.push(Math.max(-1,...vs).toFixed(2)); }
      return {out,best}; };
    // twice: the picture made again from the rings the first search found, set exactly where they are, is sharper
    let A=scan(build(seeds.map(o=>[(o.r[0]+o.r[1])/2,(o.r[3]+o.r[4])/2])),0.5); const strong=A.out.flat(); if(strong.length>=2) A=scan(build(strong.map(([x,y])=>[x,y])),0.3);
    const vals=A.out.flat().map(p=>p[2]).sort((u,v)=>v-u), top=vals.slice(0,Math.max(2,Math.ceil(vals.length/3))), ref=top.length?top.reduce((u,v)=>u+v,0)/top.length:1, thr=Math.max(0.32,ref*0.42);
    const rg=A.out.map(pk=>pk.filter(p=>p[2]>=thr).map(([cx,cy,v])=>[Math.round(cx-S/2),Math.round(cx+S/2),0,0,0,v]).sort((p,q)=>q[0]-p[0]));
    let agree=0, lw=0; rg.forEach((r,i)=>{ if(WANT[i]||r.length){ lw++; if(r.length===WANT[i]) agree++; } });
    return {rg,agree,lw,S,best:A.best,thr:thr.toFixed(2),per:rg.map((r,i)=>r.length+'/'+WANT[i]).join(' ')}; }
  let FT=0;
  function ringPass(F){ const st={};
    RFNT=F; FT=F; const RG=spec.lines.map((ln,i)=>ln&&!ln.banner?rings(i):[]), ws=RG.flat().map(r=>r[1]-r[0]).sort((u,v)=>u-v); let rmed=ws.length?ws[ws.length>>1]:0;
    RFNT=0; const RAW=RG.map(g=>g.slice());
  if(!spec.noT){ const all=[]; RG.forEach((g,i)=>g.forEach(r=>all.push({i,r,w:r[1]-r[0]})));
    const cl=[], seen=new Set(); for(const c of all){ const m=all.filter(o=>Math.abs(o.w-c.w)<=c.w*0.15); if(m.length<2&&!(c.w>=lh*0.75&&c.w<=lh*1.45)) continue;   /* one ring found whole is enough to make its picture from */ const key=m.map(o=>o.i+':'+o.r[0]).sort().join(); if(seen.has(key)) continue; seen.add(key); cl.push(m); }
    const mw=m=>m.reduce((u,o)=>u+o.w,0)/m.length; cl.sort((a,b)=>mw(b)-mw(a)); let tb=null; const dbg=[]; for(const m of cl.slice(0,2)){ if(tb&&tb.agree>=tb.lw*0.7) break; const t=tmatch(m); dbg.push('S'+t.S+' n'+m.length+' thr'+t.thr+' '+t.agree+'/'+t.lw+' ('+t.per+') ['+t.best.join(' ')+']'); if(!tb||t.agree>tb.agree) tb=t; } st.tmd=dbg.join(' ;; ');
    if(tb&&tb.agree>=Math.max(2,tb.lw*0.5)){ for(let i=0;i<RG.length;i++) RG[i]=tb.rg[i]; rmed=tb.S; st.tm='T'+tb.S+' '+tb.agree+'/'+tb.lw+' ['+tb.best.join(' ')+']'; } else st.tm=tb?'no '+tb.agree+'/'+tb.lw:'none'; }
    return {RG,RAW,rmed,st}; }
  /* the pale grey ink is looked at only when the page's rings were not found without it (Qalun's volume): elsewhere it would join rings to letters */
  let PR=ringPass(0); if(!/^T/.test(PR.st.tm||'')&&!spec.noT){ const P2=ringPass(1); if(/^T/.test(P2.st.tm||'')) PR=P2; }
  const RG=PR.RG, RAW=PR.RAW; let rmed=PR.rmed; stat.tm=PR.st.tm; stat.tmd=PR.st.tmd;
  stat.rc0=RG.map((g,i)=>g.length?(i+1)+':'+g.map(r=>r[2].toFixed(2)+'/'+(r[1]-r[0])).join(' '):'').filter(Boolean).join(' | ')+' med'+rmed;
  if(rmed&&!/^T/.test(stat.tm||'')) for(let i=0;i<RG.length;i++) RG[i]=RG[i].filter(r=>Math.abs((r[1]-r[0])-rmed)<=rmed*0.18+1);
  const RELI=/^T/.test(stat.tm||'');   /* the ring reader works on this page: its picture agreed with the Madinah ayah ends */
  // the rings of a page are printed in one colour: where most are coloured (Damra's gold), a black round letter is not a ring (Dec 22: «فما» and «سنا» on al-Nur p355 were taken for rings and the words after them were lost)
  const rcf=RG.flat().map(r=>r[2]), RCOL=rcf.filter(v=>v>0.5).length>=3&&rcf.filter(v=>v>0.5).length>=rcf.length*0.6; stat.rcf=RG.map((g,i)=>g.length?(i+1)+':'+g.map(r=>r[2].toFixed(2)+'/'+(r[1]-r[0])).join(' '):'').filter(Boolean).join(' | ')+(RCOL?' C':''); if(RCOL) for(let i=0;i<RG.length;i++) RG[i]=RG[i].filter(r=>r[2]>0.3);
  const colIn=(x0,x1,a,b)=>{ let c=0,n=0; for(let y=Math.round(a+lh*0.15);y<b-lh*0.1;y++) for(let x=Math.max(0,Math.round(x0));x<=Math.min(W-1,x1);x++){ const j=y*W+x; if(ink[j]||col[j]){ n++; if(col[j]) c++; } } return n?c/n:0; };
  spec.lines.forEach((ln,i)=>{ const [a,b]=lines[i]; if(!ln) return;
    if(ln.banner){ items.push([ln.banner,0,tl,tr,a,b]); return; }
    stat.lines++; const p=profile(i), words=ln.items.filter(t=>!t.m), want=ln.items.length-words.length, rg=RG[i]; stat.ringsWant+=want; stat.ringsFound+=rg.length; if(want) stat.linesWithRings=(stat.linesWithRings||0)+1;
    const out=[]; EVN=0; // [k,w,x0,x1]
    const runSplit=(run,left,right)=>{ if(!run.length) return; const bx=split(p,left,right,run.map(t=>t.s)); run.forEach((t,q)=>{ const x=bx[q]; if(x) out.push([t.k,t.w,x[0],x[1]]); }); };
    if(rg.length&&rg.length===want){ stat.ringsOk++; let right=tr, k=0, run=[];
      for(const t of ln.items){ if(!t.m){ run.push(t); continue; } const r=rg[k++]; runSplit(run,r[1]+1,right); run=[]; out.push([t.k,-1,r[0],r[1]]); right=r[0]-1; }
      runSplit(run,tl,right); }
    else if(rg.length){ // the rings on the page, where they are (a riwaya that counts its ayat otherwise): each after the word whose end is nearest
      const ringW=rg.reduce((s,r)=>s+r[1]-r[0]+1,0), textW=Math.max(1,tr-tl+1-ringW), tot=words.reduce((s,t)=>s+t.s,0)||1, cum=[0]; words.forEach(t=>cum.push(cum[cum.length-1]+t.s));
      let j0=0, passed=0; const slots=rg.map(r=>{ const d=tr-r[1]-passed; let bj=j0, bd=1e9; for(let j=j0;j<=words.length;j++){ const e=Math.abs(cum[j]/tot*textW-d); if(e<bd){ bd=e; bj=j; } } j0=bj; passed+=r[1]-r[0]+1; return bj; });
      let right=tr, w0=0; rg.forEach((r,q)=>{ runSplit(words.slice(w0,slots[q]),r[1]+1,right); const prev=words[Math.max(0,slots[q]-1)]||words[0]; if(prev) out.push([prev.k,-1,r[0],r[1]]); right=r[0]-1; w0=slots[q]; });
      runSplit(words.slice(w0),tl,right); }
    else if(want&&RCOL){ // no ring found where the Madinah page has one: the riwaya may not count an ayah end here (al-Nur 43 «بالأبصار» in Ibn Kathir's count), or the ring touches a letter. The words are laid both ways; the ring is kept only if the place it gets is gold
      const bx=split(p,tl,tr,ln.items.map(t=>t.s)), ok=ln.items.every((t,q)=>!t.m||(bx[q]&&colIn(bx[q][0],bx[q][1],a,b)>0.4));
      if(ok) ln.items.forEach((t,q)=>{ const x=bx[q]; if(x) out.push([t.k,t.m?-1:t.w,x[0],x[1]]); }); else runSplit(words,tl,tr); }
    else if(want&&RELI){ // no ring found where the Madinah page has one: a riwaya that does not count an ayah end there prints none (al-Nur 43 «بالأبصار» in Ibn Kathir's count). The words are laid with the ring; a ring whose place holds nothing round is dropped and the line laid again
      const bx=split(p,tl,tr,ln.items.map(t=>t.s)), keep=ln.items.filter((t,q)=>!t.m||!bx[q]||RAW[i].some(r=>r[1]>=bx[q][0]-rmed*0.3&&r[0]<=bx[q][1]+rmed*0.3&&(r[1]-r[0])>=rmed*0.5));
      if(keep.length===ln.items.length) ln.items.forEach((t,q)=>{ const x=bx[q]; if(x) out.push([t.k,t.m?-1:t.w,x[0],x[1]]); }); else runSplit(keep,tl,tr); }
    else runSplit(ln.items,tl,tr);
    if(EVN||(rg.length&&rg.length!==want)) stat.bad.push(i);
    for(const o of out) items.push([o[0],o[1],o[2],o[3],a,b]); });
  // ---- notes in the margin, each tied to a word of the text
  const notes=[]; const fl=framed&&OUT.l!=null?OUT.l:tl, frr=framed&&OUT.r!=null?OUT.r:tr;
  const sides=[[Math.max(0,W*0.005),fl-lh*0.35],[frr+lh*0.35,W-1-W*0.005]];
  const wordInk=it=>{ let c=0,n=0; for(let y=Math.round(it[4]+lh*0.1);y<it[5]-lh*0.05;y+=2) for(let x=Math.round(it[2]);x<=it[3];x+=2){ n++; if(col[y*W+x]) c++; } return n?c/n:0; };
  // the words a note may explain: those printed in colour, and those the riwaya reads otherwise (its farsh), in reading order
  const MK=new Set(spec.mark||[]), cand=[]; items.forEach((it,ord)=>{ if(it[1]<0||String(it[0]).startsWith('B:')||String(it[0]).startsWith('S:')) return; const c=wordInk(it), m=MK.has(it[0]+':'+it[1]); cand.push({it,ord,c:c>0.035?c:0,m,li:Math.max(0,Math.min(NL-1,Math.floor(((it[4]+it[5])/2-s0)/lh)))}); });
  const blocks=[];
  for(const [xa,xb] of sides){ if(xb-xa<lh*0.8) continue; const rows=new Float32Array(H); for(let y=Math.max(0,Math.round(s0));y<Math.min(H,s0+NL*lh);y++){ let s=0; for(let x=Math.round(xa);x<=xb;x++) s+=ink[y*W+x]+col[y*W+x]; rows[y]=s; }
    let y=Math.max(0,Math.round(s0)), a=-1, gap=0; const gmax=lh*0.3, bl=[];
    for(;y<Math.min(H,s0+NL*lh);y++){ if(rows[y]>=1){ if(a<0) a=y; gap=0; } else if(a>=0){ if(++gap>gmax){ bl.push([a,y-gap]); a=-1; gap=0; } } } if(a>=0) bl.push([a,y-1]);
    for(const [ba,bb] of bl){ if(bb-ba<lh*0.25) continue; let bx0=xb, bx1=xa; for(let yy=ba;yy<=bb;yy++) for(let x=Math.round(xa);x<=xb;x++) if(ink[yy*W+x]||col[yy*W+x]){ if(x<bx0) bx0=x; if(x>bx1) bx1=x; }
      if(bx1-bx0<lh*0.3) continue; blocks.push([bx0,ba,bx1,bb]); } }
  // the note's first word is the word itself, written the same way: its shape (ink by column and by row) is compared with each candidate's
  const shape=(x0,x1,y0,y1)=>{ x0=Math.max(0,Math.round(x0)); x1=Math.min(W-1,Math.round(x1)); y0=Math.max(0,Math.round(y0)); y1=Math.min(H-1,Math.round(y1)); const v=new Float32Array(36), w=Math.max(1,x1-x0+1), h=Math.max(1,y1-y0+1);
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const j=y*W+x; if(ink[j]||col[j]){ v[Math.min(23,((x-x0)/w*24)|0)]++; v[24+Math.min(11,((y-y0)/h*12)|0)]++; } }
    let m=0; for(const q of v) m+=q; m/=36; let n=0; for(let i=0;i<36;i++){ v[i]-=m; n+=v[i]*v[i]; } n=Math.sqrt(n)||1; for(let i=0;i<36;i++) v[i]/=n; return {v,ar:w/h}; };
  const sim=(A,B)=>{ let d=0; for(let i=0;i<36;i++) d+=A.v[i]*B.v[i]; return d-Math.abs(Math.log(A.ar/B.ar))*0.5; };
  const inkX=(y0,y1,xa,xb)=>{ let a=-1,b=-1; for(let x=Math.round(xa);x<=xb;x++){ let f=false; for(let y=Math.round(y0);y<=y1&&!f;y++) if(ink[y*W+x]||col[y*W+x]) f=true; if(f){ if(a<0) a=x; b=x; } } return a<0?null:[a,b]; };
  blocks.sort((u,v)=>u[1]-v[1]); const used=new Set(); let lastOrd=-1, lastLi=-9, lastB=-1e9;
  for(const [bx0,ba,bx1,bb] of blocks){ const li=Math.max(0,Math.min(NL-1,Math.floor((ba+lh*0.4-s0)/lh)));
    const hy1=Math.min(bb,ba+lh*0.85), hx=inkX(ba,hy1,bx0,bx1), HS=hx?shape(hx[0],hx[1],ba,hy1):null;
    let pick=null, pd=1e9; for(const o of cand){ if(used.has(o)) continue; const dd=li-o.li; if(dd<-1||dd>3) continue; const d=dd<0?-dd*1.5:dd*0.3; // a note stands beside its word or, pushed down by the notes above it, lower
      const S2=HS?sim(HS,shape(o.it[2],o.it[3],o.it[4]+lh*0.05,o.it[5]-lh*0.1)):0; const sc=d*4-o.c*10+(o.m||o.c?0:2.5)+(o.ord<lastOrd?4:0)-S2*8-(ba-lastB<lh*0.6&&o.li===lastLi?1.5:0); if(sc<pd){ pd=sc; pick=o; } }
    lastB=bb; if(pick){ used.add(pick); lastOrd=pick.ord; lastLi=pick.li; notes.push([pick.it[0],pick.it[1],bx0,ba,bx1,bb]); }
    else { const ln=items.find(it=>it[1]>=0&&Math.floor(((it[4]+it[5])/2-s0)/lh)===li); if(ln) notes.push([ln[0],-1,bx0,ba,bx1,bb]); } }
  // gaps check: how many cuts between words fall on empty columns (a sign the words are where they were put)
  let cuts=0, clean=0; for(let i=1;i<items.length;i++){ const u=items[i-1], v=items[i]; if(u[4]!==v[4]) continue; const c=Math.round((u[2]+v[3])/2); cuts++; let s=0; const ya=Math.round(u[4]+lh*0.18), yb=Math.round(u[5]-lh*0.12); for(let yy=ya;yy<=yb;yy++){ const j=yy*W+c; s+=ink[j]+col[j]; } if(s<2) clean++; }
  stat.cuts=cuts; stat.clean=clean; stat.edge=gridEdge; stat.contrast=+contrast.toFixed(2); stat.framed=framed; stat.notes=notes.length;
  const nx=x=>+(x/W).toFixed(4), ny=y=>+(y/H).toFixed(4);
  return {v:VER,lines:lines.map(([a,b])=>[ny(a),ny(b)]),items:items.map(it=>[it[0],it[1],nx(it[2]),nx(it[3]+1),ny(it[4]),ny(it[5])]),notes:notes.map(n=>[n[0],n[1],nx(n[2]),ny(n[3]),nx(n[4]+1),ny(n[5])]),frame:[nx(tl),ny(s0),nx(tr+1),ny(s0+NL*lh)],stat}; }

// The page may hold more than the mushaf: al-Kamil al-Mufassal prints the Madinah page in the upper half, on the outer side, with
// its readings around it (his report Dec 21: taps there opened other words). The whole picture is read first; when the lines and
// ayah numbers do not agree with the Madinah page, its upper halves are read too, and the best reading is kept. A reading that
// still does not agree is marked untrusted, so no wrong word is ever opened from it.
// how far a reading can be trusted: a frame around the text, ayah numbers where the Madinah page has them (no ring found at all counts
// as half: the ring reader failed, not the words), and cuts between words that fall on real gaps
const rwOf=s=>s.ringsWant&&s.ringsFound?Math.min(1,s.ringsOk/Math.max(1,s.linesWithRings||s.ringsWant)):0.5;
function score(r){ const s=r.stat; return (s.framed?0.4:0)+0.35*rwOf(s)+0.25*(s.cuts?s.clean/s.cuts:0); }

/* a printed page set inside a larger picture (a book's page with commentary around it): the largest rectangle whose four sides
   are long unbroken lines of ink or colour (the mushaf's frame); text lines are broken by the gaps between words, so they never qualify */
function findBox(D){ const {data,W,H}=D, m=new Uint8Array(W*H);
  for(let i=0,j=0;j<W*H;i+=4,j++){ const r=data[i],g=data[i+1],b=data[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(r+g+b)/3; if(l<150||(mx-mn>=50&&l<235)) m[j]=1; }
  const gap=Math.max(2,Math.round(W*0.004)), hs=[], vs=[];
  for(let y=0;y<H;y++){ let a=-1,last=-9,best=[0,0,0]; for(let x=0;x<W;x++){ if(m[y*W+x]){ if(a<0||x-last>gap) a=x; last=x; if(x-a>best[0]) best=[x-a,a,x]; } } if(best[0]>W*0.22) hs.push([y,best[1],best[2]]); }
  for(let x=0;x<W;x++){ let a=-1,last=-9,best=[0,0,0]; for(let y=0;y<H;y++){ if(m[y*W+x]){ if(a<0||y-last>gap) a=y; last=y; if(y-a>best[0]) best=[y-a,a,y]; } } if(best[0]>H*0.18) vs.push([x,best[1],best[2]]); }
  const grp=(L)=>{ const G=[]; for(const l of L){ const g=G[G.length-1]; if(g&&l[0]-g.e<=3){ g.e=l[0]; g.a=Math.min(g.a,l[1]); g.b=Math.max(g.b,l[2]); } else G.push({s:l[0],e:l[0],a:l[1],b:l[2]}); } return G; };
  const HG=grp(hs), VG=grp(vs); if(HG.length<2||VG.length<2) return null; const tx=W*0.04, ty=H*0.04; let best=null;
  for(let i=0;i<HG.length;i++) for(let j=i+1;j<HG.length;j++){ const t=HG[i], b=HG[j], h=b.e-t.s; if(h<H*0.25) continue;
    for(let k=0;k<VG.length;k++) for(let q=k+1;q<VG.length;q++){ const l=VG[k], r=VG[q], w=r.e-l.s; if(w<W*0.25) continue; const asp=h/w; if(asp<1.05||asp>2.1) continue;
      if(Math.abs(t.a-l.s)>tx||Math.abs(t.b-r.e)>tx||Math.abs(b.a-l.s)>tx||Math.abs(b.b-r.e)>tx) continue;
      if(Math.abs(l.a-t.s)>ty||Math.abs(l.b-b.e)>ty||Math.abs(r.a-t.s)>ty||Math.abs(r.b-b.e)>ty) continue;
      const A=w*h; if(!best||A>best.A) best={A,x0:l.s,x1:r.e,y0:t.s,y1:b.e}; } }
  if(!best||best.A>W*H*0.85) return null; const mx=W*0.012, my=H*0.008;
  return [Math.max(0,(best.x0-mx)/W),Math.max(0,(best.y0-my)/H),Math.min(1,(best.x1+mx)/W),Math.min(1,(best.y1+my)/H)].map(v=>+v.toFixed(4)); }
function analyze(D,spec){ const T={}; const tries=[null,[0.47,0,1,0.62],[0,0,0.53,0.62],[0.47,0,1,0.5],[0,0,0.53,0.5]]; /* a page inside a book: al-Kamil (upper 62%), the Kuwaiti mushaf with the readings' tables under it (upper half) */ let best=null; const fb=findBox(D); if(fb) tries.splice(1,0,fb);
  for(const c of tries){ let r; if(!c) r=core(D,spec); else { const sp2=c===fb?spec:Object.assign({},spec,{noT:1});   /* the ring's picture is searched on the whole page and the found box only: the fixed book crops keep the plain reading */ const X0=Math.round(c[0]*D.W), Y0=Math.round(c[1]*D.H), X1=Math.round(c[2]*D.W), Y1=Math.round(c[3]*D.H), w=X1-X0, h=Y1-Y0, d=new Uint8ClampedArray(w*h*4);
      for(let y=0;y<h;y++) d.set(D.data.subarray(((y+Y0)*D.W+X0)*4,((y+Y0)*D.W+X1)*4),y*w*4);
      r=core({data:d,W:w,H:h},sp2); const fx=v=>+(c[0]+v*(c[2]-c[0])).toFixed(4), fy=v=>+(c[1]+v*(c[3]-c[1])).toFixed(4);
      r.lines=r.lines.map(([a,b])=>[fy(a),fy(b)]); r.items=r.items.map(([k,w2,x0,x1,y0,y1])=>[k,w2,fx(x0),fx(x1),fy(y0),fy(y1)]); r.notes=r.notes.map(([k,w2,x0,y0,x1,y1])=>[k,w2,fx(x0),fy(y0),fx(x1),fy(y1)]); r.frame=[fx(r.frame[0]),fy(r.frame[1]),fx(r.frame[2]),fy(r.frame[3])]; r.crop=c; r.notes=[]; }   /* beside a page inside a book the margin holds the book's own text, not notes */
    r.q=+score(r).toFixed(3); (T.tries||(T.tries=[])).push((c?c.join(','):'full')+' q'+r.q+(r.stat.framed?' F':'')); const fixed=c&&c!==fb; if(!best||(fixed?(best.q<0.6||r.q>best.q+0.12):r.q>best.q)) best=r; if(!c&&r.q>=0.85) break; }   /* a fixed book crop (half a picture) wins only clearly: on a whole mushaf page it sometimes scored a little higher by chance (Khalaf al-Ashir's volume) */
  const st=best.stat, cl=st.cuts?st.clean/st.cuts:0; best.ok=best.q>=0.7||(st.ringsFound>=3&&rwOf(st)>=0.8&&cl>=0.85); best.tries=T.tries; best.asp=+(D.H/D.W).toFixed(5); return best; }
/* Damra's three volumes with the Hafs text (Shu'ba, Abu Ja'far or Khalaf al-Ashir in the margin) were printed from the same pages
   (checked by eye Dec 22 on pages 201 and 402: same lines, same word shapes, only the frame's colour differs). Where one of them is
   read poorly (Khalaf al-Ashir's ornate rings), the words of a sibling read well are carried over: its text block is laid on this
   picture (shift and scale from the frame, the rows of ink and the empty columns between words), and the notes of this page's own
   margin are tied again to the carried words. */
function alignTo(D,E,sib,own,spec){ const {data,W,H}=D, N=W*H, ink=new Uint8Array(N), col=new Uint8Array(N);
  for(let i=0,j=0;j<N;i+=4,j++){ const r=data[i],g=data[i+1],b=data[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(r+g+b)/3;
    if(l<140&&mx-mn<80) ink[j]=1; else if(mx-mn>=55&&l<232) col[j]=1; }
  if(!E||!sib||!sib.frame||!sib.lines||!sib.lines.length||!own) return null;
  const Ws=E.W, Hs=E.H, ie=(x,y)=>{ const i=(y*Ws+x)*4, r=E.data[i],g=E.data[i+1],b=E.data[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b); return (r+g+b)/3<140&&mx-mn<80?1:0; };
  // the sibling's text block (its fifteen lines, a little wider), in its own pixels
  const L0=sib.lines[0][0]*Hs, L1=sib.lines[sib.lines.length-1][1]*Hs, lhs=(L1-L0)/sib.lines.length;
  const bx0=Math.max(0,Math.round(sib.frame[0]*Ws)), bx1=Math.min(Ws-1,Math.round(sib.frame[2]*Ws)), by0=Math.max(0,Math.round(L0-lhs*0.2)), by1=Math.min(Hs-1,Math.round(L1+lhs*0.2));
  const sR=new Float32Array(by1-by0+1), sC=new Float32Array(bx1-bx0+1);
  for(let y=by0;y<=by1;y++) for(let x=bx0;x<=bx1;x++) if(ie(x,y)){ sR[y-by0]++; sC[x-bx0]++; }
  // matching a profile of the sibling inside this picture's own profile: scale and shift with the best correlation
  const sm=v=>{ const o=new Float32Array(v.length); for(let i=0;i<v.length;i++){ let t=0,n=0; for(let k=-2;k<=2;k++){ const j=i+k; if(j>=0&&j<v.length){ t+=v[j]; n++; } } o[i]=t/n; } return o; };
  const ncc=(S,T,k,t)=>{ let n=0,ss=0,tt=0,st=0,sa=0,ta=0; const step=Math.max(1,Math.floor(S.length/400));
    for(let i=0;i<S.length;i+=step){ const p=t+i*k, j=Math.floor(p); if(j<0||j>=T.length-1) return -2; const f=p-j, tv=T[j]*(1-f)+T[j+1]*f, sv=S[i]; n++; sa+=sv; ta+=tv; ss+=sv*sv; tt+=tv*tv; st+=sv*tv; }
    const cs=ss-sa*sa/n, ct=tt-ta*ta/n; return cs>0&&ct>0?(st-sa*ta/n)/Math.sqrt(cs*ct):-2; };
  const fit1=(S,T,k0)=>{ let b={c:-3}; for(let k=k0*0.85;k<=k0*1.15;k+=k0*0.005) for(let t=-Math.round(S.length*0.2);t<T.length-S.length*k*0.8;t+=2){ const c=ncc(S,T,k,t); if(c>b.c) b={c,k,t}; }
    for(let k=b.k-k0*0.006;k<=b.k+k0*0.006;k+=k0*0.001) for(let t=b.t-3;t<=b.t+3;t+=0.5){ const c=ncc(S,T,k,t); if(c>b.c) b={c,k,t}; } return b; };
  const k0=W/Ws;
  // down first, from the rows of the middle columns of this picture (the text surely covers them), then across within those rows
  const tR0=new Float32Array(H); for(let y=0;y<H;y++){ let t=0; for(let x=Math.round(W*0.3);x<W*0.7;x++) t+=ink[y*W+x]; tR0[y]=t; }
  const sRm=new Float32Array(by1-by0+1); { const xa=Math.round(bx0+(bx1-bx0)*0.25), xb=Math.round(bx0+(bx1-bx0)*0.75); for(let y=by0;y<=by1;y++) for(let x=xa;x<=xb;x++) if(ie(x,y)) sRm[y-by0]++; }
  const FY=fit1(sm(sRm),sm(tR0),k0), Y0=FY.t, ky=FY.k;
  // across: the cuts between the sibling's words fall on empty columns here, and the middles of its words on ink
  const its=sib.items.filter(it=>it[2]!=null&&!String(it[0]).startsWith('B:')&&!String(it[0]).startsWith('S:')), cu=[], mid=[];
  for(let i=0;i<its.length;i++){ const v=its[i], ya2=Math.round(Y0+(v[4]*Hs-by0)*ky), yb2=Math.round(Y0+(v[5]*Hs-by0)*ky), h=yb2-ya2, r0=Math.max(0,Math.round(ya2+h*0.2)), r1=Math.min(H-1,Math.round(yb2-h*0.15));
    mid.push([((v[2]+v[3])/2)*Ws-bx0,r0,r1]); const u=its[i-1]; if(u&&u[4]===v[4]) cu.push([((u[2]+v[3])/2)*Ws-bx0,r0,r1]); }
  const colInk=(x,r0,r1)=>{ x=Math.round(x); if(x<1||x>=W-1) return -1; let t=0,n=0; for(let y=r0;y<=r1;y+=2){ const j=y*W+x; t+=ink[j]+ink[j-1]+ink[j+1]; n+=3; } return n?t/n:0; };
  const xs=(X,k)=>{ let c=0,m=0; for(const [x,r0,r1] of cu){ const v=colInk(X+x*k,r0,r1); c+=v<0?1:v; } for(const [x,r0,r1] of mid){ const v=colInk(X+x*k,r0,r1); m+=v<0?0:v; } return m/Math.max(1,mid.length)-c/Math.max(1,cu.length); };
  const bw=bx1-bx0; let FX={c:-9};
  for(let k=k0*0.85;k<=k0*1.15;k+=k0*0.004) for(let X=-Math.round(bw*0.1);X<=W-bw*k*0.9;X+=3){ const c=xs(X,k); if(c>FX.c) FX={c,t:X,k}; }
  for(let k=FX.k-k0*0.005;k<=FX.k+k0*0.005;k+=k0*0.001) for(let X=FX.t-4;X<=FX.t+4;X++){ const c=xs(X,k); if(c>FX.c) FX={c,t:X,k}; }
  const X0=FX.t, kx=FX.k;
  const dbg='x'+FX.c.toFixed(2)+' y'+FY.c.toFixed(2)+' k'+(kx/k0).toFixed(3)+'/'+(ky/k0).toFixed(3);
  if(FX.c<0.04||FY.c<0.5) return {fail:dbg};
  const mx=x=>+((X0+(x*Ws-bx0)*kx)/W).toFixed(4), my=y=>+((Y0+(y*Hs-by0)*ky)/H).toFixed(4), fx0=sib.frame[0], fy0=sib.frame[1], fx1=sib.frame[2], fit={c:0};
  const items=sib.items.map(([k,w,x0,x1,y0,y1])=>String(k).startsWith('B:')||String(k).startsWith('S:')?[k,w,x0==null?x0:mx(x0),x1==null?x1:mx(x1),my(y0),my(y1)]:[k,w,mx(x0),mx(x1),my(y0),my(y1)]);
  const lines=sib.lines.map(([a,b])=>[my(a),my(b)]);
  // how clean the cuts fall here
  let cuts=0, clean=0; for(let i=1;i<items.length;i++){ const u=items[i-1], v=items[i]; if(u[4]!==v[4]||String(u[0]).startsWith('B:')) continue; const c=Math.round((u[2]+v[3])/2*W); cuts++; let s=0; const h=(u[5]-u[4])*H, ya=Math.round(u[4]*H+h*0.18), yb=Math.round(u[5]*H-h*0.12); for(let y=ya;y<=yb;y++){ const j=y*W+c; s+=ink[j]+col[j]; } if(s<2) clean++; }
  // this page's own margin notes, tied again to the carried words: coloured, or read otherwise by the riwaya, nearest in line
  const MK=new Set(spec.mark||[]), lh=(lines.length?(lines[lines.length-1][1]-lines[0][0])/lines.length:0.05)*H, top=lines.length?lines[0][0]*H:0, L=lines.length||15;
  const liOf=y=>Math.max(0,Math.min(L-1,Math.floor((y-top)/lh)));
  const wordInk=it=>{ let c=0,n=0; const ya=it[4]*H+lh*0.1, yb=it[5]*H-lh*0.05; for(let y=Math.round(ya);y<yb;y+=2) for(let x=Math.round(it[3]*W);x<=it[2]*W;x+=2){ n++; if(col[y*W+x]) c++; } return n?c/n:0; };
  const cand=[]; items.forEach((it,ord)=>{ if(it[1]<0||String(it[0]).startsWith('B:')||String(it[0]).startsWith('S:')) return; const c=wordInk([it[0],it[1],it[3],it[2],it[4],it[5]]); cand.push({it,ord,c:c>0.035?c:0,m:MK.has(it[0]+':'+it[1]),li:liOf((it[4]+it[5])/2*H)}); });
  const notes=[], used=new Set(); let lastOrd=-1;
  for(const n of (own.notes||[]).slice().sort((a,b)=>a[3]-b[3])){ const li=liOf(n[3]*H+lh*0.4); let pick=null, pd=1e9;
    for(const o of cand){ if(used.has(o)) continue; const dd=li-o.li; if(dd<-1||dd>3) continue; const d=dd<0?-dd*1.5:dd*0.3, sc=d*4-o.c*10+(o.m||o.c?0:2.5)+(o.ord<lastOrd?4:0); if(sc<pd){ pd=sc; pick=o; } }
    if(pick){ used.add(pick); lastOrd=pick.ord; notes.push([pick.it[0],pick.it[1],n[2],n[3],n[4],n[5]]); } }
  const stat=Object.assign({},sib.stat,{cuts,clean,notes:notes.length,sib:1,sibFit:+((FX.c+FY.c)/2).toFixed(3),sibDbg:dbg});
  return {v:sib.v,lines,items,notes,frame:[mx(fx0),my(fy0),mx(fx1),my(sib.frame[3])],stat,asp:+(H/W).toFixed(5)}; }

// ---------------- the worker ----------------
const WSRC='const VER='+VER+';\n'+core.toString()+'\n'+findBox.toString()+'\nconst rwOf='+rwOf.toString()+';\n'+score.toString()+'\n'+analyze.toString()+'\n'+alignTo.toString()+`
let LAST=null; const IMGS=[];
self.onmessage=async e=>{ const {id,urls,bmp,spec,aw,align,sib,own}=e.data; let err='';
  const draw=b=>{ const s=Math.min(1,(aw||1000)/b.width), W=Math.round(b.width*s), H=Math.round(b.height*s), c=new OffscreenCanvas(W,H), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(b,0,0,W,H); const d=x.getImageData(0,0,W,H); return {data:d.data,W,H}; };
  const read=async (b,u)=>{ const D=draw(b); IMGS.unshift({u,D}); IMGS.length=Math.min(IMGS.length,3); return analyze(D,spec); };
  const kept=async u=>{ try{ const h=await (await caches.open('pages-v1')).match(u,{ignoreVary:true}); return h&&h.ok?h:null; }catch(e){ return null; } };   // (the page's picture kept by pageturn.js: not brought a second time)
  const img=async u0=>{ let D=(IMGS.find(q=>q.u===u0)||{}).D||null; if(D) return D; const u=u0.split('#')[0]; const r=await kept(u)||await fetch(u.indexOf('archive.org/')>0?u+(u.includes('?')?'&':'?')+'wm=1':u,{mode:'cors',credentials:'omit'}); if(!r.ok) throw new Error('http '+r.status); D=draw(await createImageBitmap(await r.blob())); IMGS.unshift({u:u0,D}); IMGS.length=Math.min(IMGS.length,3); return D; };
  if(align){ try{ const D=await img(urls[0]), E=await img(urls[1]);
      const a=alignTo(D,E,sib,own,spec); if(a&&a.fail){ self.postMessage({id,err:'fit '+a.fail}); return; } if(a){ a.q=+score(a).toFixed(3); const cl=a.stat.cuts?a.stat.clean/a.stat.cuts:0; a.ok=a.q>=0.7||(a.stat.ringsFound>=3&&rwOf(a.stat)>=0.8&&cl>=0.85); a.tries=['sib q'+a.q+' fit'+a.stat.sibFit+' '+a.stat.sibDbg]; }
      self.postMessage({id,r:a}); }catch(x){ self.postMessage({id,err:String(x&&x.message||x)}); } return; }
  try{ if(bmp){ self.postMessage({id,r:await read(bmp)}); return; }
    for(let round=0;round<3;round++){ if(round) await new Promise(z=>setTimeout(z,2000*round));   // the archive is sometimes busy: two more rounds
    for(const u0 of urls||[]){ const u=u0.split('#')[0]; try{ const r=await kept(u)||await fetch(u.indexOf('archive.org/')>0?u+(u.includes('?')?'&':'?')+'wm=1':u,{mode:'cors',credentials:'omit'}); if(!r.ok){ err+=(err?' | ':'')+new URL(u).host+' '+r.status; continue; } const b=await createImageBitmap(await r.blob()); self.postMessage({id,r:await read(b,u0),u:u0}); return; }catch(x){ err+=(err?' | ':'')+String(x&&x.message||x); } } }
    self.postMessage({id,err:err||'no url'}); }catch(x){ self.postMessage({id,err:String(x&&x.stack||x)}); } };`;
let WK=null, SEQ=0; const WAIT=new Map();
function worker(){ if(WK) return WK; try{ WK=new Worker(URL.createObjectURL(new Blob([WSRC],{type:'text/javascript'}))); WK.onmessage=e=>{ const f=WAIT.get(e.data.id); if(f){ WAIT.delete(e.data.id); f(e.data); } }; WK.onerror=()=>{ WK=null; const P=[...WAIT.values()]; WAIT.clear(); P.forEach(f=>f({err:'worker'})); }; }catch(e){ WK=null; } return WK; }
function run(msg,tr){ const w=worker(); if(!w) return Promise.resolve({err:'no worker'}); const id=++SEQ; return new Promise(res=>{ WAIT.set(id,res); setTimeout(()=>{ if(WAIT.has(id)){ WAIT.delete(id); res({err:'timeout'}); } },90000); w.postMessage(Object.assign({id},msg),tr||[]); }); }

// ---------------- what each line should hold (the Madinah line) ----------------
const LET=/[\u0621-\u063A\u0641-\u064A\u0671\u0672-\u06D3]/g;
const carried=(lines,i,j)=>{ const ln=lines[i], sg=ln[j], nx=lines[i+1]; return j===ln.length-1&&sg[2]<sg[3]&&nx&&typeof nx[0]!=='string'&&nx[0][0]===sg[0]&&nx[0][1]===sg[1]&&nx[0][2]===nx[0][3]; };
function spec(lines,idx){ return {lines:(lines||[]).map((ln,li)=>{ if(typeof ln[0]==='string') return {banner:(ln[0]==='B'?'B:':'S:')+ln[1]}; const items=[];
    ln.forEach(([su,an,f,t],j)=>{ const k=su+':'+an, a=idx[k], ws=a?a.u.split(' '):[], n=a?ws.length:t;
      for(let q=f;q<t;q++){ const m=(ws[q]||'').match(LET); items.push({k,w:q,s:Math.max(1.2,(m?m.length:3))+0.6}); }
      if(t===n&&!carried(lines,li,j)) items.push({k,w:-1,s:2.6,m:1}); });
    return {items}; })}; }

// ---------------- kept on the device ----------------
let DB=null; function db(){ if(DB) return DB; DB=new Promise(res=>{ try{ const r=indexedDB.open('mus-wordmap',1); r.onupgradeneeded=()=>r.result.createObjectStore('p'); r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); }catch(e){ res(null); } }); return DB; }
async function get(key){ const d=await db(); if(!d) return null; return new Promise(res=>{ try{ const q=d.transaction('p').objectStore('p').get(key); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }catch(e){ res(null); } }); }
async function put(key,v){ const d=await db(); if(!d) return; try{ d.transaction('p','readwrite').objectStore('p').put(v,key); }catch(e){} }
const MEM=new Map(), PEND=new Map();
// the words of one page: key names the mushaf and its picture; urls are tried in turn (they must allow reading their pixels),
// or bmp is the page already drawn (from the PDF on this device)
async function page(o){ const key=o.key+':v'+VER+(o.tag?':'+o.tag:''); if(o.fresh){ MEM.delete(key); } if(MEM.has(key)){ const r=MEM.get(key); return r.ok===false?{err:'untrusted '+r.q,r}:r; } if(PEND.has(key)) return PEND.get(key);
  const pr=(async()=>{ const chk=r=>r.ok===false?{err:'untrusted '+r.q,r}:r;   // a reading that does not agree with the Madinah page opens no word
    let r=o.fresh?null:await get(key); if(r&&r.v===VER){ MEM.set(key,r); return chk(r); }
    let urls=o.urls||[]; if(o.arch&&!o.bmp){ try{ urls=(await archiveUrls(...o.arch)).concat(urls); }catch(e){} }
    const kind=u=>(String(u).split('#k=')[1]||'o'), rk='mus.wmr.'+(o.arch?o.arch[0]:'');
    if(o.arch){ let pref=''; try{ pref=localStorage.getItem(rk)||''; }catch(e){} if(pref) urls=urls.filter(u=>kind(u)===pref).concat(urls.filter(u=>kind(u)!==pref)); }
    const sp=spec(o.lines,o.idx); sp.mark=o.mark||[]; const m=await run({urls,bmp:o.bmp,spec:sp,aw:o.aw||1000},o.bmp?[o.bmp]:[]);
    if(m.r&&m.r.items&&m.r.items.length){ m.r.src=m.u||''; if(o.arch&&m.u) try{ localStorage.setItem(rk,kind(m.u)); }catch(e){}
      const nb=r=>(r.stat&&r.stat.bad||[]).length, weak=r=>r.ok===false||nb(r)>=2;
      const why=t=>{ (m.r.tries||(m.r.tries=[])).push('sib: '+t); };
      if(o.sib&&m.u&&weak(m.r)){ try{ let S=await page(o.sib), sr=S&&!S.err?S:null; if((!sr||nb(sr)>=nb(m.r))&&o.sib.alt){ const S2=await page(o.sib.alt); if(S2&&!S2.err&&(!sr||nb(S2)<nb(sr))){ S=S2; sr=S2; } }   /* the second sibling when the first is no better */   // a sibling volume printed from the same pages, read better
          if(!sr) why('none '+(S&&S.err)); else if(!sr.src||nb(sr)>=nb(m.r)) why('not better '+nb(sr)); else { const a=await run({align:1,urls:[m.u,sr.src],sib:sr,own:m.r,spec:Object.assign({},sp,{sibEdge:o.sib.edge?1:0}),aw:o.aw||1000});
            if(!a.r) why('align '+a.err); else if(o.sib.force||a.r.ok!==false&&a.r.stat.cuts&&a.r.stat.clean/a.r.stat.cuts>=0.8){ a.r.src=m.u; a.r.own={q:m.r.q,bad:m.r.stat.bad}; a.r.tries=(m.r.tries||[]).concat(a.r.tries||[]); m.r=a.r; } else why('refused q'+a.r.q+' clean '+a.r.stat.clean+'/'+a.r.stat.cuts+' fit '+a.r.stat.sibFit+' '+a.r.stat.sibDbg); } }catch(e){ why('err '+e); } }
      else if(o.sib) why('kept');
      MEM.set(key,m.r); put(key,m.r); return chk(m.r); }
    return {err:m.err||'empty'}; })();
  PEND.set(key,pr); try{ return await pr; } finally{ PEND.delete(key); } }
// the items in the picture's own pixels, as the page code counts them
function toPx(r,W,H){ if(!r||!r.items) return null; return r.items.filter(it=>!String(it[0]).startsWith('S:')).map(([k,w,x0,x1,y0,y1])=>String(k).startsWith('B:')?{k,w,x0:null,x1:null,y0:y0*H,y1:y1*H}:{k,w,x0:x0*W,x1:x1*W,y0:y0*H,y1:y1*H}); }
function notesPx(r,W,H){ if(!r||!r.notes) return []; return r.notes.map(([k,w,x0,y0,x1,y1])=>({k,w,x0:x0*W,x1:x1*W,y0:y0*H,y1:y1*H,note:1})); }
// the item under a point (picture pixels): a margin note first, then the nearest word of the line
function hit(r,W,H,x,y){ if(!r) return null; for(const n of notesPx(r,W,H)) if(x>=n.x0-4&&x<=n.x1+4&&y>=n.y0-4&&y<=n.y1+4) return n;
  let best=null, bd=1e9; for(const o of toPx(r,W,H)||[]){ if(o.x0==null||y<o.y0||y>o.y1) continue; const d=x<o.x0?o.x0-x:x>o.x1?x-o.x1:0; if(d<bd){ bd=d; best=o; } } return bd<W*0.02?best:null; }
// the archive's plain page pictures (/page/nN) cannot be read by a page (no CORS); the book reader's own pictures of the scan
// (jp2.zip, as the 1405 print is shown) and its image server can. The scan's file name comes from the item's file list, kept here.
const JP={};
async function jp2(item,doc){ const ck='mus.jp2.'+item+(doc?'/'+doc:''); try{ const v=localStorage.getItem(ck); if(v) return v; }catch(e){}
  const md=()=>fetch('https://archive.org/metadata/'+encodeURIComponent(item)+'/files').then(r=>r.ok?r.json():null).catch(()=>null);   // the archive is sometimes busy: asked again twice
  if(!JP[item]) JP[item]=md().then(j=>j||new Promise(z=>setTimeout(z,1500)).then(md)).then(j=>j||new Promise(z=>setTimeout(z,3000)).then(md));
  const j=await JP[item]; const fs=((j&&(j.result||j.files))||[]).map(f=>f.name).filter(n=>/_jp2\.zip$/.test(n)); if(!fs.length){ delete JP[item]; return ''; }
  const want=doc?doc.replace(/\.pdf$/i,''):''; const f=(want&&fs.find(n=>n.replace(/_jp2\.zip$/,'')===want))||(fs.length===1||!want?fs[0]:''); const b=f?f.replace(/_jp2\.zip$/,''):'';
  if(b) try{ localStorage.setItem(ck,b); }catch(e){} return b; }
// the item's IIIF manifest names each page picture's own image service, whatever the scan's files are called (seven of Damra's
// items answer 500 to the jp2 file names, Dec 21); the list of services is kept on the device
const MF={};
async function manifest(item){ const k='man:'+item; if(MF[k]) return MF[k]; MF[k]=(async()=>{ let v=await get(k); if(v&&v.length) return v;
    try{ const r=await fetch('https://iiif.archive.org/iiif/3/'+encodeURIComponent(item)+'/manifest.json'); if(!r.ok) return null; const j=await r.json(), cv=[];
      const walk=x=>{ if(!x||typeof x!=='object') return; if(x.type==='Canvas') cv.push(x); for(const q of ['items']) if(Array.isArray(x[q])) x[q].forEach(walk); }; walk(j);
      v=cv.map(c=>{ try{ const b=c.items[0].items[0].body, s=b.service&&b.service[0]; return (s&&(s.id||s['@id']))||''; }catch(e){ return ''; } });
      if(v.length){ put(k,v); return v; } }catch(e){} MF[k]=null; return null; })(); return MF[k]; }
// last of all, the archive's plain page picture through images.weserv.nl, an open image cache that lets pages read the pixels of
// public pictures (several of Damra's items answer 500 to every readable route, Dec 21); only the archive's public address is sent
const weserv=(item,leaf,doc)=>'https://images.weserv.nl/?url='+encodeURIComponent('archive.org/download/'+item+(doc?'/'+encodeURIComponent(doc):'')+'/page/n'+leaf+'_w1000.jpg')+'&w=1000#k=w';
async function archiveUrls(item,leaf,doc){ const out=[]; if(!doc&&item==='114543') doc='114543.pdf'; /* al-Kamil's item holds its preface as a second file, listed first */ if(!doc){ const m=await manifest(item); if(m&&m[leaf]) out.push(m[leaf]+'/full/1000,/0/default.jpg#k=m'); }
  const b=await jp2(item,doc); if(!b) return out.concat([weserv(item,leaf,doc)]); const n=String(leaf).padStart(4,'0'), E=encodeURIComponent;
  return out.concat(['https://archive.org/download/'+E(item)+'/'+E(b+'_jp2.zip')+'/'+E(b+'_jp2')+'/'+E(b+'_'+n+'.jp2')+'&ext=jpg&reduce=1#k=j',
    'https://iiif.archive.org/image/iiif/2/'+E(item+'/'+b+'_jp2.zip/'+b+'_jp2/'+b+'_'+n+'.jp2')+'/full/1000,/0/default.jpg#k=i',weserv(item,leaf,doc)]); }
// the sibling volume for a page of Damra's Hafs-text volumes: Abu Ja'far's (read best), else Shu'ba's; null for the other volumes
const HAFSV=['shuba','ibn_wardan','ibn_jammaz','khalaf_al_ashir'];
function sibOf(rk,pp,lines,idx){ if(HAFSV.indexOf(rk)<0||!window.RiwPage) return null;
  try{ const me=RiwPage.lay(pp,rk); if(!me) return null;
    let first=null; for(const s of ['ibn_wardan','shuba']){ const o=RiwPage.lay(pp,s); if(o&&o.arch&&o.arch[0]!==me.arch[0]){ const v={key:o.key,tag:s,arch:o.arch,urls:o.urls||[],lines,idx,mark:[]}; if(!first) first=v; else { first.alt=v; break; } } } return first; }
  catch(e){} return null; }
window.WordMap={VER,rest(){ if(WK) try{ WK.terminate(); }catch(e){} WK=null; const P=[...WAIT.values()]; WAIT.clear(); MEM.clear(); P.forEach(f=>f({err:'worker'})); }/* an edition has been left: its reader and the pages it held go */,archiveUrls,weserv,page,spec,toPx,notesPx,hit,analyze,run,sibOf};
})();
