// The King Fahd Complex 1405H print (cream paper, coloured ayah numbers), as scanned and published on the
// Internet Archive (item mushaf_madinah_tercetak). The pictures are shown from the archive's own image server,
// never copied here. Word boxes are found on the device from the picture itself: the text frame, the fifteen
// lines, and the gaps between words, matched to the known words of each line.
(function(){
  const F='01. مصحف المدينة ملون القديم - 1405_1984', ITEM='mushaf_madinah_tercetak';
  const OFF=4; // picture number = page + 4 (covers and title pages come first)
  function id(p){ const n=String(p+OFF).padStart(4,'0'); return encodeURIComponent(ITEM+'/'+F+'_jp2.zip/'+F+'_jp2/'+F+'_'+n+'.jp2'); }
  function src(p,w){ return 'https://iiif.archive.org/image/iiif/2/'+id(p)+'/full/'+(w||1200)+',/0/default.jpg'; }

  // ---------- reading the picture ----------
  function pixels(img,AW){
    const W=AW, H=Math.round(img.naturalHeight*AW/img.naturalWidth), c=document.createElement('canvas'); c.width=W; c.height=H;
    const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(img,0,0,W,H); const d=x.getImageData(0,0,W,H).data; // throws if the picture has no CORS
    const ink=new Uint8Array(W*H), col=new Uint8Array(W*H); let pr=0,pg=0,pb=0,pn=0;
    for(let i=0,j=0;i<d.length;i+=4,j++){ const r=d[i],g=d[i+1],b=d[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(r*3+g*6+b)/10;
      if(l<125&&mx-mn<70) ink[j]=1; else if(mx-mn>70&&l<225) col[j]=1;
      else if(l>200&&(j&7)===0){ pr+=r; pg+=g; pb+=b; pn++; } }
    return {W,H,ink,col,paper:pn?'rgb('+Math.round(pr/pn)+','+Math.round(pg/pn)+','+Math.round(pb/pn)+')':null}; }

  // the inner rectangle of the frame: the innermost long thin dark lines around the middle of the page
  function frame(P){ const {W,H,ink,col}=P, rowL=new Float32Array(H), colL=new Float32Array(W);
    // longest dark run along each row and column, forgiving small breaks in a worn printed line
    for(let y=0;y<H;y++){ let run=0,best=0,miss=0; for(let x=0;x<W;x++){ const k=y*W+x; if(ink[k]||col[k]){ run+=1+miss; miss=0; if(run>best) best=run; } else if(run&&miss<4) miss++; else { run=0; miss=0; } } rowL[y]=best; }
    for(let x=0;x<W;x++){ let run=0,best=0,miss=0; for(let y=0;y<H;y++){ const k=y*W+x; if(ink[k]||col[k]){ run+=1+miss; miss=0; if(run>best) best=run; } else if(run&&miss<4) miss++; else { run=0; miss=0; } } colL[x]=best; }
    const lim=v=>v*0.42; let top=-1,bot=-1,lft=-1,rgt=-1;
    for(let y=Math.floor(H*0.35);y>=0;y--) if(rowL[y]>lim(W)){ top=y; break; }
    for(let y=Math.floor(H*0.65);y<H;y++) if(rowL[y]>lim(W)){ bot=y; break; }
    for(let x=Math.floor(W*0.35);x>=0;x--) if(colL[x]>lim(H)){ lft=x; break; }
    for(let x=Math.floor(W*0.65);x<W;x++) if(colL[x]>lim(H)){ rgt=x; break; }
    if(top<0||bot<0||lft<0||rgt<0||bot-top<H*0.4||rgt-lft<W*0.4) return null;
    return {x0:lft+2,x1:rgt-2,y0:top+2,y1:bot-2}; }

  // the frame found from its coloured border, read from the edges of the page inwards, so that a surah title box
  // (also coloured) inside the frame is never taken for the frame. Returns the inner edge and the outer edge.
  function frameC(P){ const {W,H,col}=P, cx0=Math.floor(W*0.3), cx1=Math.floor(W*0.7), cy0=Math.floor(H*0.3), cy1=Math.floor(H*0.7);
    const rf=y=>{ let s=0; for(let x=cx0;x<cx1;x++) s+=col[y*W+x]; return s/(cx1-cx0); }, cf=x=>{ let s=0; for(let y=cy0;y<cy1;y++) s+=col[y*W+x]; return s/(cy1-cy0); };
    const band=(f,from,to,step)=>{ let y=from; while(y!==to&&f(y)<=0.3) y+=step; if(y===to) return null; const outer=y; let n=0; while(y!==to&&(f(y)>0.12||n<3)){ y+=step; n++; } return y===to?null:[outer,y]; };
    const T=band(rf,0,Math.floor(H*0.4),1), B=band(rf,H-1,Math.floor(H*0.6),-1), Lf=band(cf,0,Math.floor(W*0.4),1), Rt=band(cf,W-1,Math.floor(W*0.6),-1);
    if(!T||!B||!Lf||!Rt) return null; const top=T[1], bot=B[1], lft=Lf[1], rgt=Rt[1];
    if(bot-top<H*0.4||rgt-lft<W*0.4) return null;
    // step inside the thin dark rule that lines the coloured band
    const pad=Math.round(W*0.01); return {x0:lft+pad,x1:rgt-pad,y0:top+pad,y1:bot-pad,out:[Lf[0],T[0],Rt[0],B[0]]}; }

  // fifteen equal lines, placed so that their borders fall where the page has the least ink
  function bands(P,R,n){ const {W,ink}=P, h=R.y1-R.y0, prof=new Float32Array(h+1);
    for(let y=R.y0;y<=R.y1;y++){ let s=0; for(let x=R.x0;x<=R.x1;x++) s+=ink[y*W+x]; prof[y-R.y0]=s; }
    let best=null; const p0=h/n;
    for(let pf=0.975;pf<=1.0001;pf+=0.005){ const pitch=p0*pf; for(let o=0;o<=h-pitch*n+0.01;o+=1){ let sc=0; for(let i=0;i<=n;i++){ const y=Math.round(o+i*pitch); sc+=(prof[Math.max(0,y-1)]+prof[y]+prof[Math.min(h,y+1)]); } if(!best||sc<best.sc) best={sc,o,pitch}; } }
    const out=[]; for(let i=0;i<n;i++) out.push([R.y0+best.o+i*best.pitch, R.y0+best.o+(i+1)*best.pitch]); return out; }

  // the coloured ayah-number rosettes of one line, right to left, as [x0,x1]
  function rosettes(P,R,y0,y1){ const {W,col}=P, a=Math.round(y0+(y1-y0)*0.15), b=Math.round(y1-(y1-y0)*0.1), h=b-a, pr=new Float32Array(W);
    for(let x=R.x0;x<=R.x1;x++){ let c=0; for(let y=a;y<=b;y++) c+=col[y*W+x]; pr[x]=c/h; }
    const out=[]; let s0=-1; for(let x=R.x0;x<=R.x1+1;x++){ const on=x<=R.x1&&pr[x]>0.12; if(on&&s0<0) s0=x; else if(!on&&s0>=0){ const w=x-s0; if(w>h*0.45&&w<h*1.6) out.push([s0,x-1]); s0=-1; } }
    return out.sort((p,q)=>q[0]-p[0]); }

  // the item boxes of one line, right to left: the gaps are chosen so that each piece is about as wide as its word
  // (by its letters), preferring wide gaps. Ayah numbers found on the page fix the pieces between them.
  function profile(P,R,y0,y1){ const {W,ink,col}=P, a=Math.round(y0+(y1-y0)*0.18), b=Math.round(y1-(y1-y0)*0.12), pr=new Float32Array(W);
    for(let x=R.x0;x<=R.x1;x++){ let s=0,c=0; for(let y=a;y<=b;y++){ s+=ink[y*W+x]; c+=col[y*W+x]; } pr[x]=s+c*0.6; } return pr; }
  function split(pr,L,Rr,shares){ const n=shares.length;
    while(L<Rr&&pr[L]<1) L++; while(Rr>L&&pr[Rr]<1) Rr--;
    if(n<=0) return []; if(n===1) return [[L,Rr]];
    let gaps=[]; let g0=-1; for(let x=L;x<=Rr;x++){ if(pr[x]<1){ if(g0<0) g0=x; } else if(g0>=0){ gaps.push([g0,x-1]); g0=-1; } }
    const LW=Math.max(1,Rr-L), tot=shares.reduce((p,q)=>p+q,0), exp=shares.map(sh=>LW*sh/tot);
    if(gaps.length<n-1){ const out=[]; let r=Rr; for(const e of exp){ out.push([r-e,r]); r-=e; } return out; }
    gaps.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0])); gaps=gaps.slice(0,Math.min(gaps.length,n*3+6)).sort((p,q)=>q[0]-p[0]);
    const M=gaps.length, gw=gaps.map(g=>g[1]-g[0]+1), med=[...gw].sort((p,q)=>p-q)[gw.length>>1]||1;
    const segPen=(i,right,left)=>Math.abs((right-left)-exp[i])/LW*14, gapGain=j=>Math.min(3,gw[j]/med);
    const NEG=-1e9, dp=[], from=[];
    for(let i=0;i<n-1;i++){ dp.push(new Float64Array(M).fill(NEG)); from.push(new Int32Array(M).fill(-1));
      for(let j=0;j<M;j++){ if(j<i||M-j<n-1-i) continue; const gR=gaps[j][1];
        if(i===0){ dp[0][j]=gapGain(j)-segPen(0,Rr,gR+1); continue; }
        for(let k=i-1;k<j;k++){ if(dp[i-1][k]===NEG) continue; const v=dp[i-1][k]+gapGain(j)-segPen(i,gaps[k][0]-1,gR+1); if(v>dp[i][j]){ dp[i][j]=v; from[i][j]=k; } } } }
    let bj=-1,bv=NEG; for(let j=0;j<M;j++){ if(dp[n-2][j]===NEG) continue; const v=dp[n-2][j]-segPen(n-1,gaps[j][0]-1,L); if(v>bv){ bv=v; bj=j; } }
    if(bj<0){ const out=[]; let r=Rr; for(const e of exp){ out.push([r-e,r]); r-=e; } return out; }
    const cut=[]; for(let i=n-2,j=bj;i>=0;i--){ cut.unshift(gaps[j]); j=from[i][j]; }
    const out=[]; let right=Rr; for(const [c0,c1] of cut){ out.push([c1+1,right]); right=c0-1; } out.push([L,right]); return out; }
  function cutLine(P,R,y0,y1,items){ const pr=profile(P,R,y0,y1), ros=rosettes(P,R,y0,y1), want=items.filter(t=>t.m).length;
    if(want&&ros.length===want){ // pieces between the real ayah numbers
      const out=[]; let right=R.x1, k=0, run=[];
      const flush=left=>{ if(run.length){ for(const b of split(pr,left,right,run.map(t=>t.s))) out.push(b); run=[]; } };
      for(const t of items){ if(!t.m){ run.push(t); continue; } const r=ros[k++]; flush(r[1]+1); out.push([r[0],r[1]]); right=r[0]-1; }
      flush(R.x0); return out; }
    return split(pr,R.x0,R.x1,items.map(t=>t.s)); }

  // the items of each layout line, the same way the page code counts them, each with its expected share of the line
  const LET=/[\u0621-\u063A\u0641-\u064A\u0671\u0672-\u06D3]/g;
  function shareLines(lines,idx){ return lines.map(ln=>{ if(typeof ln[0]==='string') return ln[0]; const out=[];
    for(const [su,an,f,t] of ln){ const a=idx[su+':'+an]; const ws=a?a.u.split(' '):[]; const w=a?ws.length:t;
      for(let i=f;i<t;i++){ const m=(ws[i]||'').match(LET); out.push({s:Math.max(1.2,(m?m.length:3))+0.6}); }
      if(t===w) out.push({s:2.6,m:1}); }
    return out; }); }

  // rows in the format the page code reads: [y0,y1,[x0,x1, x0,x1, ...]] in the picture's own pixels
  function analyze(img,lines,idx){
    const AW=Math.min(900,img.naturalWidth), P=pixels(img,AW), R=frameC(P)||frame(P); if(!R) return null;
    const k=img.naturalWidth/AW, cn=shareLines(lines,idx), n=lines.length, B=bands(P,R,n===15?15:n);
    const ros=[]; // every coloured ayah-number rosette really printed on the page, [y0,y1,x0,x1]
    cn.forEach((c,i)=>{ if(typeof c==='string') return; const [y0,y1]=B[i]; for(const [x0,x1] of rosettes(P,R,y0,y1)) ros.push([Math.round(y0*k),Math.round(y1*k),Math.round(x0*k),Math.round(x1*k)]); });
    const rows=cn.map((c,i)=>{ const [y0,y1]=B[i]; if(typeof c==='string') return [Math.round(y0*k),Math.round(y1*k),[]];
      const xs=cutLine(P,R,y0,y1,c), bx=[]; for(const [x0,x1] of xs) bx.push(Math.round(x0*k),Math.round(x1*k)); return [Math.round(y0*k),Math.round(y1*k),bx]; });
    const o=R.out||[R.x0,R.y0,R.x1,R.y1];
    return {rows,ros,paper:P.paper,frame:[R.x0*k,R.y0*k,R.x1*k,R.y1*k],outer:o.map(v=>v*k),W:img.naturalWidth,H:img.naturalHeight}; }

  window.Scan1405={src,analyze,OFF};
})();
