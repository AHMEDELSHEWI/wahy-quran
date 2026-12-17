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

  // the frame found from its coloured border instead: rows and columns where the middle of the page is mostly colour
  function frameC(P){ const {W,H,col}=P, cx0=Math.floor(W*0.3), cx1=Math.floor(W*0.7), cy0=Math.floor(H*0.3), cy1=Math.floor(H*0.7);
    const rf=y=>{ let s=0; for(let x=cx0;x<cx1;x++) s+=col[y*W+x]; return s/(cx1-cx0); }, cf=x=>{ let s=0; for(let y=cy0;y<cy1;y++) s+=col[y*W+x]; return s/(cy1-cy0); };
    let top=-1,bot=-1,lft=-1,rgt=-1;
    for(let y=Math.floor(H*0.3);y>=0;y--) if(rf(y)>0.3){ top=y; break; }
    for(let y=Math.floor(H*0.7);y<H;y++) if(rf(y)>0.3){ bot=y; break; }
    for(let x=Math.floor(W*0.3);x>=0;x--) if(cf(x)>0.3){ lft=x; break; }
    for(let x=Math.floor(W*0.7);x<W;x++) if(cf(x)>0.3){ rgt=x; break; }
    if(top<0||bot<0||lft<0||rgt<0||bot-top<H*0.4||rgt-lft<W*0.4) return null;
    // step inside the thin dark rule that lines the coloured band
    const pad=Math.round(W*0.012); return {x0:lft+pad,x1:rgt-pad,y0:top+pad,y1:bot-pad}; }

  // fifteen equal lines, placed so that their borders fall where the page has the least ink
  function bands(P,R,n){ const {W,ink}=P, h=R.y1-R.y0, prof=new Float32Array(h+1);
    for(let y=R.y0;y<=R.y1;y++){ let s=0; for(let x=R.x0;x<=R.x1;x++) s+=ink[y*W+x]; prof[y-R.y0]=s; }
    let best=null; const p0=h/n;
    for(let pf=0.94;pf<=1.0001;pf+=0.006){ const pitch=p0*pf; for(let o=0;o<=h-pitch*n+0.01;o+=1){ let sc=0; for(let i=0;i<=n;i++){ const y=Math.round(o+i*pitch); sc+=(prof[Math.max(0,y-1)]+prof[y]+prof[Math.min(h,y+1)]); } if(!best||sc<best.sc) best={sc,o,pitch}; } }
    const out=[]; for(let i=0;i<n;i++) out.push([R.y0+best.o+i*best.pitch, R.y0+best.o+(i+1)*best.pitch]); return out; }

  // the item boxes of one line, right to left: n items, split at the widest gaps
  function cutLine(P,R,y0,y1,n){ const {W,ink,col}=P, a=Math.round(y0+(y1-y0)*0.18), b=Math.round(y1-(y1-y0)*0.12);
    const pr=new Float32Array(W); for(let x=R.x0;x<=R.x1;x++){ let s=0,c=0; for(let y=a;y<=b;y++){ s+=ink[y*W+x]; c+=col[y*W+x]; } pr[x]=s+c*0.6; }
    let L=R.x0, Rr=R.x1; while(L<Rr&&pr[L]<1) L++; while(Rr>L&&pr[Rr]<1) Rr--;
    if(n<=1) return [[L,Rr]];
    const gaps=[]; let g0=-1; for(let x=L;x<=Rr;x++){ if(pr[x]<1){ if(g0<0) g0=x; } else if(g0>=0){ gaps.push([g0,x-1]); g0=-1; } }
    gaps.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0])); const cut=gaps.slice(0,n-1).sort((p,q)=>q[0]-p[0]);
    if(cut.length<n-1){ const w=(Rr-L)/n, out=[]; for(let i=0;i<n;i++) out.push([Rr-(i+1)*w,Rr-i*w]); return out; }
    const out=[]; let right=Rr; for(const [g0,g1] of cut){ out.push([g1+1,right]); right=g0-1; } out.push([L,right]); return out; }

  // items of each layout line, the same way the page code counts them
  function counts(lines,idx){ return lines.map(ln=>{ if(typeof ln[0]==='string') return ln[0]; let n=0;
    for(const [su,an,f,t] of ln){ const a=idx[su+':'+an]; const w=a?a.u.split(' ').length:t; n+=t-f; if(t===w) n++; } return n; }); }

  // rows in the format the page code reads: [y0,y1,[x0,x1, x0,x1, ...]] in the picture's own pixels
  function analyze(img,lines,idx){
    const AW=Math.min(900,img.naturalWidth), P=pixels(img,AW), R=frameC(P)||frame(P); if(!R) return null;
    const k=img.naturalWidth/AW, cn=counts(lines,idx), n=lines.length, B=bands(P,R,n===15?15:n);
    const rows=cn.map((c,i)=>{ const [y0,y1]=B[i]; if(typeof c==='string') return [Math.round(y0*k),Math.round(y1*k),[]];
      const xs=cutLine(P,R,y0,y1,c), bx=[]; for(const [x0,x1] of xs) bx.push(Math.round(x0*k),Math.round(x1*k)); return [Math.round(y0*k),Math.round(y1*k),bx]; });
    return {rows,paper:P.paper,frame:[R.x0*k,R.y0*k,R.x1*k,R.y1*k]}; }

  window.Scan1405={src,analyze,OFF};
})();
