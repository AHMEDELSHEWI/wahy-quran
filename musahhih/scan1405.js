// The King Fahd Complex 1405H Madinah print as published on the Internet Archive by its uploader
// (item 20260824_20260824_1513, «مصحف المدينة القديم»): cream text area, green and gold diamond border,
// 2481 x 3508 pictures. The pictures are shown from the archive's own image server, never copied here.
// Word boxes are found on the device from the picture itself: the text frame, the fifteen lines, the printed
// ayah numbers and the gaps between words, matched to the known words of each line.
// The same reader also serves the King Fahd Complex print with the green band of pink flowers on white paper
// (item 20230112_20230112_0812, «مصحف المدينة الطبعة الخضراء»): its ayah numbers are coloured rosettes, not grey rings.
(function(){
function make(CFG){
  const LASTF=[null,null]; const F=CFG.F, ITEM=CFG.item, OFF=CFG.off, COL=!!CFG.colour;
  function id(p){ const n=String(p+OFF).padStart(4,'0'); return encodeURIComponent(ITEM+'/'+F+'_jp2.zip/'+F+'_jp2/'+F+'_'+n+'.jp2'); }
  // the archive's book reader gives the same picture as its image server, two to four times sooner (Dec 21: 4–9 s against 9–22 s
  // for a page not asked for lately); reduce=1 is the half-size picture, back in about 1–3 s, shown while the full one comes
  function br(p,red){ const n=String(p+OFF).padStart(4,'0'); return 'https://archive.org/download/'+encodeURIComponent(ITEM)+'/'+encodeURIComponent(F+'_jp2.zip')+'/'+encodeURIComponent(F+'_jp2')+'/'+encodeURIComponent(F+'_'+n+'.jp2')+'&ext=jpg&reduce='+red; }
  function iiif(p,w){ w=w||CFG.w||1400; return 'https://iiif.archive.org/image/iiif/2/'+id(p)+'/full/'+(w==='full'?'full':w+',')+'/0/default.jpg'; } // the archive refuses sizes wider than the scan
  function src(p,w){ if(CFG.own&&!w&&window.OWNSRC){ const u=window.OWNSRC(p); if(u) return u; } // the user's own copy, kept on the device only
    w=w||CFG.w||1400; return w==='full'&&CFG.br?br(p,0):iiif(p,w); }
  const half=p=>CFG.br?br(p,1):iiif(p,380);
  // the usual frame of this side of the book, so a page not read yet is cut and sized before its picture comes
  function crop0(p,W,H){ const f=CFG.fb&&CFG.fb[p%2?1:0]; W=W||(CFG.nat&&CFG.nat[0]); H=H||(CFG.nat&&CFG.nat[1]); if(!f||!W||!H) return null;
    const o=[f[4]*W,f[5]*H,f[6]*W,f[7]*H]; return [Math.max(0,o[0]-W*0.012),Math.max(0,o[1]-H*0.058),Math.min(W,o[2]+W*0.012),Math.min(H,o[3]+H*0.045)]; }

  // ---------- reading the picture ----------
  // ink: dark text; blk: the darkest ink; mid: the soft grey of the ayah-number rings; cream: the text area's paper
  function pixels(img,AW){
    const W=AW, H=Math.round(img.naturalHeight*AW/img.naturalWidth), c=document.createElement('canvas'); c.width=W; c.height=H;
    const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(img,0,0,W,H); const d=x.getImageData(0,0,W,H).data; // throws if the picture has no CORS
    const lum=new Uint8Array(W*H), sat=new Uint8Array(W*H), cl=COL?new Uint8Array(W*H):null, ink=new Uint8Array(W*H), col=new Uint8Array(W*H), blk=new Uint8Array(W*H), mid=new Uint8Array(W*H), gr=new Uint8Array(W*H), cream=new Uint8Array(W*H), white=new Uint8Array(W*H); let pr=0,pg=0,pb=0,pn=0, wr=0,wg=0,wb=0,wn=0;
    for(let i=0,j=0;i<d.length;i+=4,j++){ const r=d[i],g=d[i+1],b=d[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(r+g+b)/3; lum[j]=l; sat[j]=mx-mn;
      if(l<125&&mx-mn<70) ink[j]=1; else if(mx-mn>70&&l<225) col[j]=1;
      if(l<75) blk[j]=1; else { if(l<200&&mx-mn<45) mid[j]=1; if(COL&&mx-mn>=45&&l<240) cl[j]=1; if(l<236&&mx-mn<60) gr[j]=1; }
      if(r>232&&g>226&&b<g-16){ cream[j]=1; if((j&7)===0){ pr+=r; pg+=g; pb+=b; pn++; } }
      else if(l>244&&mx-mn<14){ white[j]=1; if((j&7)===0){ wr+=r; wg+=g; wb+=b; wn++; } } }
    const paper=COL?(wn?'rgb('+Math.round(wr/wn)+','+Math.round(wg/wn)+','+Math.round(wb/wn)+')':null):(pn?'rgb('+Math.round(pr/pn)+','+Math.round(pg/pn)+','+Math.round(pb/pn)+')':null);
    return {W,H,lum,sat,ink,col,blk,mid,gr,cream,white,cl,paper}; }

  // the text area: the cream rectangle inside the border. Its outer edge is where the white margin begins;
  // a hizb ornament printed in the margin, beside the border, is kept inside the outer edge.
  function frameK(P){ const {W,H,cream,white}=P, cx0=Math.floor(W*0.3), cx1=Math.floor(W*0.7), cy0=Math.floor(H*0.3), cy1=Math.floor(H*0.7);
    const rf=y=>{ let s=0; for(let x=cx0;x<cx1;x++) s+=cream[y*W+x]; return s/(cx1-cx0); }, cf=x=>{ let s=0; for(let y=cy0;y<cy1;y++) s+=cream[y*W+x]; return s/(cy1-cy0); };
    let top=-1,bot=-1,lft=-1,rgt=-1;
    // the border's own pattern has thin cream stripes, so the text area starts where cream holds for 5 lines in a row
    const held=(f,v,st)=>{ for(let i=0;i<5;i++) if(f(v+i*st)<=0.5) return false; return true; };
    for(let y=0;y<H*0.45;y++) if(held(rf,y,1)){ top=y; break; }
    for(let y=H-1;y>H*0.55;y--) if(held(rf,y,-1)){ bot=y; break; }
    for(let x=0;x<W*0.45;x++) if(held(cf,x,1)){ lft=x; break; }
    for(let x=W-1;x>W*0.55;x--) if(held(cf,x,-1)){ rgt=x; break; }
    if(top<0||bot<0||lft<0||rgt<0||bot-top<H*0.4||rgt-lft<W*0.4) return null;
    // outward from the cream edge to the first nearly all-white line or column
    const wr=(y,a,b)=>{ let s=0; for(let x=a;x<b;x++) s+=white[y*W+x]; return s/(b-a); }, wc=(x,a,b)=>{ let s=0; for(let y=a;y<b;y++) s+=white[y*W+x]; return s/(b-a); };
    let ot=top; while(ot>0&&wr(ot,lft,rgt)<0.9) ot--; let ob=bot; while(ob<H-1&&wr(ob,lft,rgt)<0.9) ob++;
    let ol=lft; while(ol>0&&wc(ol,top,bot)<0.97) ol--; let or=rgt; while(or<W-1&&wc(or,top,bot)<0.97) or++;
    // a margin ornament (hizb, sajda) beside the border widens both sides alike, so the page stays centred
    let ext=0; const m=Math.round(W*0.09);
    for(let x=Math.max(0,ol-m);x<ol;x++) if(wc(x,top,bot)<0.985){ ext=Math.max(ext,ol-x); break; }
    for(let x=Math.min(W-1,or+m);x>or;x--) if(wc(x,top,bot)<0.985){ ext=Math.max(ext,x-or); break; }
    const pad=Math.round(W*0.004);
    return {x0:lft+pad,x1:rgt-pad,y0:top+pad,y1:bot-pad,out:[ol-ext,ot,or+ext,ob]}; }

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
  function frameC(P){ let BW=Math.round(P.W*(CFG.rules||0)); const {W,H,col}=P, cx0=Math.floor(W*0.25), cx1=Math.floor(W*0.75), cy0=Math.floor(H*0.2), cy1=Math.floor(H*0.8);
    const rf=y=>{ let s=0; for(let x=cx0;x<cx1;x++) s+=col[y*W+x]; return s/(cx1-cx0); }, cf=x=>{ let s=0; for(let y=cy0;y<cy1;y++) s+=col[y*W+x]; return s/(cy1-cy0); };
    const band=(f,from,to,step)=>{ let y=from; while(y!==to&&f(y)<=(COL?0.45:0.3)) y+=step; if(y===to) return null; const outer=y; let n=0; while(y!==to&&(f(y)>0.12||n<3)){ y+=step; n++; } return y===to?null:[outer,y]; };
    // a border of separate diamonds between two coloured rules (his 1405 copy): the gaps between the diamonds are not the inside,
    // and a surah title may sit right under the border, so the inside starts a fixed border width (CFG.rules of the page width) in
    const band2=(f,from,to,step)=>{ if(!CFG.rules) return band(f,from,to,step); let y=from; while(y!==to&&f(y)<=0.15) y+=step; if(y===to) return null; return [y,y+step*Math.round(W*CFG.rules)]; };
    let T=band2(rf,0,Math.floor(H*0.4),1), B=band2(rf,H-1,Math.floor(H*0.6),-1), Lf=band2(cf,0,Math.floor(W*0.4),1), Rt=band2(cf,W-1,Math.floor(W*0.6),-1);
    if(window.FDBG) window.FDBG.push({T,B,Lf,Rt,W,H});
    // one border side faded or cut off by the scanner (27 pages of his print, page 407 among them): it is placed from the opposite
    // side at the usual size of the border (CFG.span of the page height and width), a little short, and the side rules below
    // carry it on to the real inner corner
    if(CFG.span&&CFG.rules){ const sh=Math.round(H*CFG.span[1]), sw=Math.round(W*CFG.span[0]), r=Math.round(W*CFG.rules);
      if(!B&&T&&Lf&&Rt) B=[Math.min(H-1,T[0]+sh),Math.min(H-1,T[0]+sh)-r]; else if(!T&&B&&Lf&&Rt) T=[Math.max(0,B[0]-sh),Math.max(0,B[0]-sh)+r];
      if(!Rt&&Lf&&T&&B) Rt=[Math.min(W-1,Lf[0]+sw),Math.min(W-1,Lf[0]+sw)-r]; else if(!Lf&&Rt&&T&&B) Lf=[Math.max(0,Rt[0]-sw),Math.max(0,Rt[0]-sw)+r]; }
    if(!T||!B||!Lf||!Rt) return null;
    // the border's width differs a little from scan to scan, so it is measured on the two sides, where nothing coloured
    // runs along it: the inner rule is the last continuous coloured column within reach of the outer edge
    if(CFG.rules){ const reach=Math.round(W*0.09); let a=-1,b=-1;
      for(let x=Lf[0];x<Lf[0]+reach&&x<W;x++) if(cf(x)>0.5) a=x; for(let x=Rt[0];x>Rt[0]-reach&&x>0;x--) if(cf(x)>0.5) b=x;
      const ws=[]; if(a>0) ws.push(a-Lf[0]+1); if(b>0) ws.push(Rt[0]-b+1);
      if(ws.length){ const bw=Math.round(ws.reduce((p,q)=>p+q,0)/ws.length); if(bw>W*0.02&&bw<W*0.09){ BW=bw; Lf[1]=Lf[0]+bw; Rt[1]=Rt[0]-bw; T[1]=T[0]+bw; B[1]=B[0]-bw; } }
      // a faded top or bottom rule (some pages of this copy) is read too far in or not at all; the inner rules of the two
      // sides run straight on to the inner corners, so where they end is the inner top and bottom
      if(a>0&&b>0){
        // follow one side's inner rule up or down; it may drift a pixel or two on a slanting scan. It ends where the paper
        // just inside it is coloured too (the inner corner) or where it stops
        const follow=(x0,inw,y,step)=>{ let x=x0,last=y,gap=0;
          while(y>1&&y<H-2&&gap<=6){ let hit=-1; for(let d=0;d<=2&&hit<0;d++){ if(col[y*W+x+d]>0.5) hit=x+d; else if(col[y*W+x-d]>0.5) hit=x-d; }
            if(hit>=0&&col[y*W+hit+inw*5]>=0.5) break; if(hit>=0){ x=hit; last=y; gap=0; } else gap++; y+=step; } return last; };
        const yb=Math.max(follow(a,1,Math.floor(H*0.6),1),follow(b,-1,Math.floor(H*0.6),1)), yt=Math.min(follow(a,1,Math.floor(H*0.4),-1),follow(b,-1,Math.floor(H*0.4),-1));
        if(yb>B[1]&&yb-B[1]<W*0.08){ B[1]=yb; B[0]=yb+BW; } if(yt<T[1]&&T[1]-yt<W*0.08){ T[1]=yt; T[0]=yt-BW; } } }
    const top=T[1], bot=B[1], lft=Lf[1], rgt=Rt[1];
    if(window.FDBG) window.FDBG.push({after:[T,B,Lf,Rt],BW});
    if(bot-top<H*0.4||rgt-lft<W*0.4) return null;
    // step inside the thin dark rule that lines the coloured band
    const pad=Math.round(W*0.01); return {x0:lft+pad,x1:rgt-pad,y0:top+pad,y1:bot-pad,out:[Lf[0],T[0],Rt[0],B[0]]}; }

  // a frame taken from another page (this page's border was not read) is moved onto this page's own text: each scan sits a little
  // differently on its sheet, and a frame off by a third of a line uncovered half a line and cut the ends of the lines (Dec 18)
  function fitText(P,R,n,lines){ const {W,H,ink}=P, h=R.y1-R.y0, p0=h/n, mx=Math.round(W*0.05);
    const ya=Math.max(0,Math.round(R.y0-p0*0.8)), yb=Math.min(H-1,Math.round(R.y1+p0*0.8)), xa=Math.round(R.x0+mx), xb=Math.round(R.x1-mx), prof=new Float32Array(yb-ya+1);
    for(let y=ya;y<=yb;y++){ let s=0; for(let x=xa;x<=xb;x++) s+=ink[y*W+x]; prof[y-ya]=s; }
    let best=null; for(let pf=0.98;pf<=1.0201;pf+=0.004){ const pitch=p0*pf; for(let o=Math.round(R.y0-p0*0.55);o<=Math.round(R.y0+p0*0.55);o++){
      if(o<ya||o+pitch*n>yb) continue; let sc=0, inside=0; for(let i=0;i<=n;i++){ const y=Math.round(o+i*pitch)-ya; sc+=prof[Math.max(0,y-1)]+prof[y]+prof[Math.min(prof.length-1,y+1)]; }
      for(let i=0;i<n;i++){ if(lines&&typeof (lines[i]||[])[0]==='string') continue; const y=Math.round(o+(i+0.5)*pitch)-ya; inside+=prof[y]; } // the middle of each text line is where its letters are (a surah title has little ink)
      const v=sc-inside*0.5; if(!best||v<best.v) best={v,o,pitch}; } }
    if(!best) return R; const y0=best.o, y1=best.o+best.pitch*n;
    // the ends of the lines: the text is set full width, so most lines reach both sides. Each line is followed outwards from its
    // middle until a gap wider than any space between words: that gap is the white strip before the border
    const cx=Math.round((R.x0+R.x1)/2), xA=Math.max(0,Math.round(R.x0-W*0.035)), xB=Math.min(W-1,Math.round(R.x1+W*0.035)), gap=Math.round(W*0.02), Ls=[], Rs=[];
    for(let i=0;i<n;i++){ const a=Math.round(y0+(i+0.15)*best.pitch), b=Math.round(y0+(i+0.9)*best.pitch), has=x=>{ for(let y=a;y<b;y++) if(ink[y*W+x]) return true; return false; };
      let l=cx, e=0; for(let x=cx;x>=xA;x--){ if(has(x)){ l=x; e=0; } else if(++e>gap) break; }
      let r=cx; e=0; for(let x=cx;x<=xB;x++){ if(has(x)){ r=x; e=0; } else if(++e>gap) break; }
      if(r-l>(R.x1-R.x0)*0.7){ Ls.push(l); Rs.push(r); } }
    let x0=R.x0, x1=R.x1; if(Ls.length>=4){ Ls.sort((p,q)=>p-q); Rs.sort((p,q)=>q-p); const q=Math.floor(Ls.length*0.25), pad=Math.round(W*0.026); x0=Ls[q]-pad; x1=Rs[q]+pad; }
    const dx0=x0-R.x0, dx1=x1-R.x1, dy=y0-R.y0, o=R.out;
    return {x0,x1,y0,y1,out:o?[o[0]+dx0,o[1]+dy,o[2]+dx1,o[3]+dy+(y1-y0-h)]:null}; }

  // fifteen equal lines, placed so that their borders fall where the page has the least ink
  function bands(P,R,n){ const {W,ink}=P, h=R.y1-R.y0, prof=new Float32Array(h+1);
    for(let y=R.y0;y<=R.y1;y++){ let s=0; for(let x=R.x0;x<=R.x1;x++) s+=ink[y*W+x]; prof[y-R.y0]=s; }
    let best=null; const p0=h/n;
    for(let pf=0.975;pf<=1.0001;pf+=0.005){ const pitch=p0*pf; for(let o=0;o<=h-pitch*n+0.01;o+=1){ let sc=0; for(let i=0;i<=n;i++){ const y=Math.round(o+i*pitch); sc+=(prof[Math.max(0,y-1)]+prof[y]+prof[Math.min(h,y+1)]); } if(!best||sc<best.sc) best={sc,o,pitch}; } }
    const out=[]; for(let i=0;i<n;i++) out.push([R.y0+best.o+i*best.pitch, R.y0+best.o+(i+1)*best.pitch]); return out; }

  // the printed ayah numbers of one line, right to left, as [x0,x1]: soft grey rings with only a little black
  // (the digits) inside, as wide as the line is high
  function rosettes(P,R,y0,y1,want){ if(want===0) return []; const {W,blk}=P, mid=COL?P.cl:P.mid, a=Math.round(y0+(y1-y0)*0.1), b=Math.round(y1-(y1-y0)*0.06), h=b-a, bh=y1-y0;
    const n=R.x1-R.x0+1, m=new Float32Array(n), k=new Float32Array(n);
    for(let x=R.x0;x<=R.x1;x++){ let cm=0,ck=0; for(let y=a;y<=b;y++){ const j=y*W+x; cm+=mid[j]; ck+=blk[j]; } m[x-R.x0]=cm; k[x-R.x0]=ck; }
    const w=Math.max(3,Math.round(bh*0.8)), hw=w>>1, ms=new Float32Array(n), ks=new Float32Array(n); let sm=0,sk=0;
    for(let i=0;i<n+hw;i++){ if(i<n){ sm+=m[i]; sk+=k[i]; } if(i-w>=0){ sm-=m[i-w]; sk-=k[i-w]; } const c=i-hw; if(c>=0&&c<n){ ms[c]=sm; ks[c]=sk; } }
    // peaks of ring-like grey, each the strongest point within a ring's width around it
    const rr=new Float32Array(n); for(let i=0;i<n;i++) rr[i]=COL?(ms[i]>w*h*0.01?0.63+ms[i]/(w*h):0):(ms[i]>w*h*0.05?ms[i]/(ms[i]+ks[i]+1):0);
    const runs=[], nb=Math.round(bh*0.6);
    for(let i=0;i<n;i++){ const v=rr[i]; if(v<=0.62) continue; let best=true;
      for(let j=Math.max(0,i-nb);j<=Math.min(n-1,i+nb);j++) if(rr[j]>v||(rr[j]===v&&j<i)){ best=false; break; }
      if(best) runs.push({top:v,at:R.x0+i}); }
    runs.sort((p,q)=>q.top-p.top); const keep=want==null?runs.filter(r=>r.top>(COL?0.68:0.75)):runs.slice(0,want), half=bh*0.39;
    for(const r of keep){ // centre on the ring's own grey, not on the smoothed peak
      let sx=0,sn=0; const lo=Math.max(R.x0,Math.round(r.at-bh*0.5)), hi=Math.min(R.x1,Math.round(r.at+bh*0.5)); for(let x=lo;x<=hi;x++){ const v=m[x-R.x0]; sx+=v*x; sn+=v; } if(sn) r.at=sx/sn; }
    // a number at the very edge of the line is centred too far inside; it keeps its full width against the edge
    return keep.map(r=>{ let x0=Math.round(r.at-half), x1=Math.round(r.at+half); if(x0<R.x0+bh*0.25){ x0=R.x0-Math.round(bh*0.1); x1=Math.max(x1,R.x0+Math.round(bh*1.0)); } if(x1>R.x1-bh*0.25){ x1=R.x1+Math.round(bh*0.1); x0=Math.min(x0,R.x1-Math.round(bh*1.0)); } return [x0,x1]; }).sort((p,q)=>q[0]-p[0]); }

  // every ayah number drawn alike and complete. All the numbers of a page are the same printed ornament, so laid on top of one
  // another at their centres, the pixel most of them share is the ornament itself: a neighbouring letter lies under one number
  // only and falls away. That shared ornament is drawn on each number's own centre, and only the digits inside its inner
  // circle are taken from the number itself, so no letter can show beside it and none is cut.
  let TPL=null; // the best ornament seen so far (most numbers), for pages with too few numbers of their own
  function markers(img,k,P,R,list){ try{
    const W=img.naturalWidth, H=img.naturalHeight, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d',{willReadFrequently:true});
    if(!x||!x.putImageData||!c.toDataURL) return null; x.drawImage(img,0,0); const D=x.getImageData(0,0,W,H).data;
    const bhs=list.map(q=>(q.y1-q.y0)*k).sort((p,q)=>p-q), bh=bhs[bhs.length>>1], hs=Math.round(bh*0.56), S=2*hs+1;
    // first centres: middle of the found number, height from its grey strokes
    const C=list.map(q=>{ const AW=P.W, mid=COL?P.cl:P.mid, b=q.y1-q.y0, xa=Math.max(R.x0,Math.round(q.x0-b*0.1)), xb=Math.min(R.x1,Math.round(q.x1+b*0.1)); let sx=0,sy=0,sn=0;
      for(let y=Math.round(q.y0-b*0.1);y<=Math.round(q.y1+b*0.1);y++) for(let xx=xa;xx<=xb;xx++){ const j=y*AW+xx; if(j>=0&&j<mid.length&&mid[j]){ sx+=xx; sy+=y; sn++; } }
      return sn?[sx/sn*k,sy/sn*k]:[(q.x0+q.x1)/2*k,(q.y0+q.y1)/2*k]; });
    const L=(X,Y)=>{ if(X<0||Y<0||X>=W||Y>=H) return 255; const i=(Y*W+X)*4; return (D[i]+D[i+1]+D[i+2])/3; };
    const patch=(cx,cy)=>{ const a=new Float32Array(S*S), X0=Math.round(cx)-hs, Y0=Math.round(cy)-hs; for(let y=0;y<S;y++) for(let xx=0;xx<S;xx++) a[y*S+xx]=L(X0+xx,Y0+y); return a; };
    const build=()=>{ const ps=C.map(([cx,cy])=>patch(cx,cy)), n=ps.length, t=new Float32Array(S*S), v=new Float32Array(n), who=new Int16Array(S*S);
      for(let p=0;p<S*S;p++){ for(let m=0;m<n;m++) v[m]=ps[m][p]; const o=[...v].map((val,m)=>[val,m]).sort((a,b)=>a[0]-b[0]); const pick=n>=3?o[n>>1]:o[n-1]; t[p]=pick[0]; who[p]=pick[1]; } return {t,who,n}; };
    const align=(t,rg)=>{ const pts=[]; for(let y=0;y<S;y++) for(let xx=0;xx<S;xx++) if(t[y*S+xx]<215) pts.push([xx-hs,y-hs,t[y*S+xx]]);
      for(const c of C){ let bv=1e18,bx=0,by=0; for(let dy=-rg;dy<=rg;dy++) for(let dx=-rg;dx<=rg;dx++){ const X=Math.round(c[0])+dx, Y=Math.round(c[1])+dy; let v=0; for(const [u,w,tv] of pts){ v+=Math.abs(L(X+u,Y+w)-tv); if(v>=bv) break; } if(v<bv){ bv=v; bx=dx; by=dy; } } c[0]=Math.round(c[0])+bx; c[1]=Math.round(c[1])+by; } };
    let T;
    if(list.length>=3||!TPL){ // first every number is laid on the cleanest one (fewest strokes just outside the ornament), then on the shared ornament
      const ring=C.map(([cx,cy])=>{ const a=patch(cx,cy); let v=0; for(let y=0;y<S;y++) for(let xx=0;xx<S;xx++){ const d2=(xx-hs)*(xx-hs)+(y-hs)*(y-hs); if(d2>hs*hs*0.6&&d2<hs*hs&&a[y*S+xx]<180) v++; } return v; });
      const ref=ring.indexOf(Math.min(...ring)), rp=patch(C[ref][0],C[ref][1]); align(rp,Math.round(bh*0.22));
      let b=build(); align(b.t,Math.round(bh*0.05)); b=build();
      // the ornament's shape: its strokes, filled across each row, without loose specks
      const dark=new Uint8Array(S*S); for(let p=0;p<S*S;p++) dark[p]=b.t[p]<226?1:0;
      const seen=new Uint8Array(S*S), st=[]; for(let p0=0;p0<S*S;p0++){ if(!dark[p0]||seen[p0]) continue; const comp=[]; st.push(p0); seen[p0]=1;
        while(st.length){ const q=st.pop(); comp.push(q); const qx=q%S, qy=(q/S)|0; for(let v=-1;v<=1;v++) for(let u=-1;u<=1;u++){ const X=qx+u,Y=qy+v; if(X<0||Y<0||X>=S||Y>=S) continue; const kk=Y*S+X; if(dark[kk]&&!seen[kk]){ seen[kk]=1; st.push(kk); } } }
        // keep the ornament only: no specks, nothing reaching the edge of the window, nothing far from its middle
        let edge=false, far=false; for(const q of comp){ const qx=q%S, qy=(q/S)|0; if(qx===0||qy===0||qx===S-1||qy===S-1) edge=true; if((qx-hs)*(qx-hs)+(qy-hs)*(qy-hs)>hs*hs*0.81) far=true; }
        if(comp.length<S*0.4||edge||far) for(const q of comp) dark[q]=0; }
      const f=new Uint8Array(S*S), sp=[]; for(let y=0;y<S;y++){ let a=-1,z=-1; for(let xx=0;xx<S;xx++) if(dark[y*S+xx]){ if(a<0) a=xx; z=xx; } if(a<0) continue; sp.push([y,a,z]); for(let xx=a;xx<=z;xx++) f[y*S+xx]=1; }
      if(!sp.length) return null;
      const al=new Uint8Array(S*S); for(let y=0;y<S;y++) for(let xx=0;xx<S;xx++){ let on=0; for(let v=-1;v<=1&&!on;v++) for(let u=-1;u<=1;u++){ const X=xx+u,Y=y+v; if(X>=0&&Y>=0&&X<S&&Y<S&&f[Y*S+X]){ on=1; break; } } al[y*S+xx]=on; }
      const mx=Math.max(...sp.map(q=>q[2]-q[1])), eq=sp.filter(q=>q[2]-q[1]>=mx*0.93), rcx=eq.reduce((p,q)=>p+(q[1]+q[2])/2,0)/eq.length, rcy=eq.reduce((p,q)=>p+q[0],0)/eq.length;
      const rgba=new Uint8ClampedArray(S*S*4); for(let y=0;y<S;y++) for(let xx=0;xx<S;xx++){ const p=y*S+xx, cc=C[b.who[p]], X=Math.round(cc[0])-hs+xx, Y=Math.round(cc[1])-hs+y, o=p*4;
        if(X>=0&&Y>=0&&X<W&&Y<H){ const i=(Y*W+X)*4; rgba[o]=D[i]; rgba[o+1]=D[i+1]; rgba[o+2]=D[i+2]; } rgba[o+3]=al[p]?255:0; }
      T={S,hs,t:b.t,rgba,rcx,rcy,rin:mx*0.33,n:list.length};
      if(list.length>=3&&(!TPL||T.n>=TPL.n)) TPL=T; }
    else { T=TPL; const hs2=T.hs; for(const c of C){ let bv=1e18,bx=0,by=0; const rg=Math.round(bh*0.14); const pts=[]; for(let y=0;y<T.S;y++) for(let xx=0;xx<T.S;xx++) if(T.t[y*T.S+xx]<215) pts.push([xx-hs2,y-hs2,T.t[y*T.S+xx]]);
        for(let dy=-rg;dy<=rg;dy++) for(let dx=-rg;dx<=rg;dx++){ const X=Math.round(c[0])+dx, Y=Math.round(c[1])+dy; let v=0; for(const [u,w,tv] of pts){ v+=Math.abs(L(X+u,Y+w)-tv); if(v>=bv) break; } if(v<bv){ bv=v; bx=dx; by=dy; } } c[0]=Math.round(c[0])+bx; c[1]=Math.round(c[1])+by; } }
    // one picture per number: the shared ornament, then that number's own digits inside the inner circle
    const tc=document.createElement('canvas'); tc.width=T.S; tc.height=T.S; const tx=tc.getContext('2d'); tx.putImageData(new ImageData(T.rgba,T.S,T.S),0,0);
    return C.map(([cx,cy])=>{ const X0=Math.round(cx)-T.hs, Y0=Math.round(cy)-T.hs, oc=document.createElement('canvas'); oc.width=T.S; oc.height=T.S; const o=oc.getContext('2d');
      o.drawImage(tc,0,0); o.save(); o.beginPath(); o.arc(T.rcx+0.5,T.rcy+0.5,T.rin,0,Math.PI*2); o.clip(); o.drawImage(c,X0,Y0,T.S,T.S,0,0,T.S,T.S); o.restore();
      return [X0,Y0,X0+T.S,Y0+T.S,oc.toDataURL('image/png')]; }); }catch(e){ console.warn(e); return null; } }

  // ---------- ayah numbers found by their own printed ornament (his report Dec 20: numbers drawn broken on page 4, none on page 5) ----------
  // Every number of the print is the same ornament. A picture of it (made on this device from a page whose numbers agree, and kept
  // between visits) is slid along each line; where it fits best is the number, at its true centre. The number is then shown from
  // the page itself, cut to the ornament's own outline, so its digits come whole and no letter beside it can show.
  const TV=5, TPLS={};
  function tkey(W){ return 'mus.tpl'+TV+'.'+(COL?'c':'g')+'.'+W; }
  const enc=u=>{ let s=''; for(let i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); }, dec=b=>{ const a=atob(b), u=new Uint8Array(a.length); for(let i=0;i<a.length;i++) u[i]=a.charCodeAt(i); return u; };
  function loadT(W){ if(TPLS[W]!==undefined) return TPLS[W]; let T=null; try{ const o=JSON.parse(localStorage.getItem(tkey(W))||'null'); if(o) T=Object.assign(o,{t:dec(o.t),al:dec(o.al)}); }catch(e){ T=null; } return TPLS[W]=T; }
  function saveT(W,T){ TPLS[W]=T; try{ localStorage.setItem(tkey(W),JSON.stringify(Object.assign({},T,{t:enc(T.t),al:enc(T.al)}))); }catch(e){} }
  function ptsOf(T){ const pts=[]; for(let y=0;y<T.S;y++) for(let x=0;x<T.S;x++){ const p=y*T.S+x; if(!T.al[p]) continue; const d2=(x-T.rcx)*(x-T.rcx)+(y-T.rcy)*(y-T.rcy); if(d2<=T.rin*T.rin*1.3) continue; pts.push(x-T.hs,y-T.hs,T.t[p]); } return pts; }
  function fitAt(P,X,Y,pts,bound){ const {W,H,lum}=P, n=pts.length/3, lim=bound*n; let s=0; for(let i=0;i<pts.length;i+=3){ const xx=X+pts[i], yy=Y+pts[i+1]; const d=(xx<0||yy<0||xx>=W||yy>=H?255:lum[yy*W+xx])-pts[i+2]; s+=d>0?Math.min(d,90):Math.min(-d,90)*0.35; if(s>lim) return bound+1; } return s/n; } // a stroke of the ornament missing counts fully; a letter touching it, a little
  function buildT(P,C,bh){ if(C.length<3) return null; const {W,H,lum}=P, hs=Math.round(bh*0.56), S=2*hs+1;
    const L=(X,Y)=>(X<0||Y<0||X>=W||Y>=H)?255:lum[Y*W+X];
    const patch=(cx,cy)=>{ const a=new Uint8Array(S*S), X0=Math.round(cx)-hs, Y0=Math.round(cy)-hs; for(let y=0;y<S;y++) for(let x=0;x<S;x++) a[y*S+x]=L(X0+x,Y0+y); return a; };
    const align=(t,rg)=>{ const pts=[]; for(let y=0;y<S;y++) for(let x=0;x<S;x++) if(t[y*S+x]<215) pts.push(x-hs,y-hs,t[y*S+x]);
      for(const c of C){ let bv=1e9,bx=0,by=0; for(let dy=-rg;dy<=rg;dy++) for(let dx=-rg;dx<=rg;dx++){ const v=fitAt(P,Math.round(c[0])+dx,Math.round(c[1])+dy,pts,bv); if(v<bv){ bv=v; bx=dx; by=dy; } } c[0]=Math.round(c[0])+bx; c[1]=Math.round(c[1])+by; } };
    const build=()=>{ const ps=C.map(([cx,cy])=>patch(cx,cy)), n=ps.length, t=new Uint8Array(S*S), v=new Array(n); for(let p=0;p<S*S;p++){ for(let m=0;m<n;m++) v[m]=ps[m][p]; v.sort((a,b)=>a-b); t[p]=v[n>>1]; } return t; };
    const ring=C.map(([cx,cy])=>{ const a=patch(cx,cy); let v=0; for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const d2=(x-hs)*(x-hs)+(y-hs)*(y-hs); if(d2>hs*hs*0.6&&d2<hs*hs&&a[y*S+x]<180) v++; } return v; });
    const ref=ring.indexOf(Math.min(...ring)); align(patch(C[ref][0],C[ref][1]),Math.round(bh*0.22)); let t=build(); align(t,Math.max(1,Math.round(bh*0.06))); t=build();
    // the ornament's outline: its strokes, filled across each row, without loose specks or anything reaching the window's edge
    const dark=new Uint8Array(S*S); for(let p=0;p<S*S;p++) dark[p]=t[p]<226?1:0;
    const seen=new Uint8Array(S*S), st=[]; for(let p0=0;p0<S*S;p0++){ if(!dark[p0]||seen[p0]) continue; const comp=[]; st.push(p0); seen[p0]=1;
      while(st.length){ const q=st.pop(); comp.push(q); const qx=q%S, qy=(q/S)|0; for(let v=-1;v<=1;v++) for(let u=-1;u<=1;u++){ const X=qx+u,Y=qy+v; if(X<0||Y<0||X>=S||Y>=S) continue; const kk=Y*S+X; if(dark[kk]&&!seen[kk]){ seen[kk]=1; st.push(kk); } } }
      let edge=false, far=false; for(const q of comp){ const qx=q%S, qy=(q/S)|0; if(qx===0||qy===0||qx===S-1||qy===S-1) edge=true; if((qx-hs)*(qx-hs)+(qy-hs)*(qy-hs)>hs*hs*0.81) far=true; }
      if(comp.length<S*0.4||edge||far) for(const q of comp) dark[q]=0; }
    const f=new Uint8Array(S*S), sp=[]; for(let y=0;y<S;y++){ let a=-1,z=-1; for(let x=0;x<S;x++) if(dark[y*S+x]){ if(a<0) a=x; z=x; } if(a<0) continue; sp.push([y,a,z]); for(let x=a;x<=z;x++) f[y*S+x]=1; }
    if(sp.length<S*0.5) return null;
    const al=new Uint8Array(S*S); for(let y=0;y<S;y++) for(let x=0;x<S;x++){ let on=0; for(let v=-1;v<=1&&!on;v++) for(let u=-1;u<=1;u++){ const X=x+u,Y=y+v; if(X>=0&&Y>=0&&X<S&&Y<S&&f[Y*S+X]){ on=1; break; } } al[y*S+x]=on; }
    const mx=Math.max(...sp.map(q=>q[2]-q[1])), eq=sp.filter(q=>q[2]-q[1]>=mx*0.93), rcx=eq.reduce((p,q)=>p+(q[1]+q[2])/2,0)/eq.length, rcy=eq.reduce((p,q)=>p+q[0],0)/eq.length;
    const T={S,hs,t,al,rcx,rcy,rin:mx*0.33,bh};
    // kept only when most of the numbers it was made from fit it closely (a template made from wrong places fits none of them)
    const pts=ptsOf(T), fits=C.map(([cx,cy])=>fitAt(P,Math.round(cx),Math.round(cy),pts,255)).sort((a,b)=>a-b), good=fits.filter(v=>v<=fits[0]*1.6+6);
    if(window.TDBG) window.TDBG.push('build n='+C.length+' fits='+fits.map(v=>v.toFixed(1)).join(','));
    if(good.length<3||good.length<C.length*0.5||fits[0]>40) return null;
    T.self=good[good.length>>1]; T.n=good.length; return T; }
  const blur3=(a,W,H)=>{ const o=new Uint8Array(W*H); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ let s=0,n=0; for(let v=-1;v<=1;v++){ const Y=y+v; if(Y<0||Y>=H) continue; for(let u=-1;u<=1;u++){ const X=x+u; if(X<0||X>=W) continue; s+=a[Y*W+X]; n++; } } o[y*W+x]=s/n; } return o; };
  // the ornament is printed a little smaller where a line is crowded (page 575): it is looked for at three sizes
  const SCALES=[1,0.91,0.83];
  const scalePts=(pts,sc)=>{ if(sc===1) return pts; const o=[]; for(let i=0;i<pts.length;i+=3) o.push(Math.round(pts[i]*sc),Math.round(pts[i+1]*sc),pts[i+2]); return o; };
  function findNums(P,R,B,cn,T){ const pts=ptsOf(T), tb=blur3(T.t,T.S,T.S), PB={W:P.W,H:P.H,lum:P.lumB||(P.lumB=blur3(P.lum,P.W,P.H))}, pc=[];
    // the first search is on softened pictures every second pixel (a thin outline one pixel off would not be seen), then each place is set exactly
    for(let i=0;i<pts.length;i+=6){ const x=pts[i]+T.hs, y=pts[i+1]+T.hs; pc.push(pts[i],pts[i+1],tb[y*T.S+x]); }
    const PC=SCALES.map(sc=>scalePts(pc,sc)), PF=SCALES.map(sc=>scalePts(pts,sc));
    return cn.map((c,i)=>{ if(typeof c==='string') return null; const want=c.filter(t=>t.m).length; if(!want) return [];
      const [y0,y1]=B[i], bh=y1-y0, cyc=(y0+y1)/2, ya=Math.round(cyc-bh*0.32), yb=Math.round(cyc+bh*0.32), xa=Math.round(R.x0-T.hs*0.3), xb=Math.round(R.x1+T.hs*0.3), col=[];
      for(let X=xa;X<=xb;X+=2){ let best=1e9,by=ya,bs=0; for(let si=0;si<SCALES.length;si++) for(let Y=ya;Y<=yb;Y+=2){ const v=fitAt(PB,X,Y,PC[si],best); if(v<best){ best=v; by=Y; bs=si; } } col.push([best,X,by,bs]); }
      // the best places, each at least most of an ornament away from a better one
      const ord=[...col].sort((a,b)=>a[0]-b[0]), pick=[]; for(const q of ord){ if(pick.length>=want) break; if(pick.some(p=>Math.abs(p[1]-q[1])<T.S*0.8)) continue; pick.push(q); }
      if(window.TPAT) window.TPAT.push({P,T,line:i+1,picks:pick.map(q=>[q[1],q[2]])});
      return pick.map(([v,X,Y,si])=>{ let b=1e9,bx=X,by=Y,bs=si; for(let sj=Math.max(0,si-1);sj<=Math.min(SCALES.length-1,si+1);sj++) for(let dy=-3;dy<=3;dy++) for(let dx=-3;dx<=3;dx++){ const s2=fitAt(P,X+dx,Y+dy,PF[sj],b); if(s2<b){ b=s2; bx=X+dx; by=Y+dy; bs=sj; } }
        return {cx:bx,cy:by,sc:b,z:SCALES[bs]}; }).sort((a,b)=>b.cx-a.cx); }); }
  function numPic(img,k,T,cx,cy,z){ z=z||1; try{ const Sn=Math.round(T.S*k*z), X0=Math.round((cx-T.hs*z)*k), Y0=Math.round((cy-T.hs*z)*k), c=document.createElement('canvas'); c.width=Sn; c.height=Sn; const x=c.getContext('2d');
    x.drawImage(img,X0,Y0,Sn,Sn,0,0,Sn,Sn); const m=document.createElement('canvas'); m.width=T.S; m.height=T.S; const mx=m.getContext('2d'), md=mx.createImageData(T.S,T.S);
    for(let p=0;p<T.S*T.S;p++){ md.data[p*4+3]=T.al[p]?255:0; } mx.putImageData(md,0,0); x.globalCompositeOperation='destination-in'; x.imageSmoothingEnabled=true; x.drawImage(m,0,0,Sn,Sn);
    return [X0,Y0,X0+Sn,Y0+Sn,c.toDataURL('image/png')]; }catch(e){ return null; } }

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
  function cutLine(P,R,y0,y1,items,found,ivs){ const pr=profile(P,R,y0,y1), want=items.filter(t=>t.m).length, ros=ivs&&ivs.length===want?ivs:(found&&found.length===want&&found.every(f=>f.ok))?found.map(f=>[Math.round(f.cx-(y1-y0)*0.39),Math.round(f.cx+(y1-y0)*0.39)]):rosettes(P,R,y0,y1,want);
    if(want&&ros.length===want){ // pieces between the real ayah numbers
      const out=[]; let right=R.x1, k=0, run=[];
      const flush=left=>{ if(run.length){ for(const b of split(pr,left,right,run.map(t=>t.s))) out.push(b); run=[]; } };
      for(const t of items){ if(!t.m){ run.push(t); continue; } const r=ros[k++]; flush(r[1]+1); out.push([r[0],r[1]]); right=r[0]-1; }
      flush(R.x0); return out; }
    return split(pr,R.x0,R.x1,items.map(t=>t.s)); }

  // the items of each layout line, the same way the page code counts them, each with its expected share of the line
  const LET=/[\u0621-\u063A\u0641-\u064A\u0671\u0672-\u06D3]/g;
  // An ayah whose last word ends a line has its number at the start of the next line when the layout says so (a segment with no
  // words): that number belongs to the next line only. Counted on both lines, it took the place of the last word of the first line
  // (566 lines of the 1405 print), so that word was never shown when heard and the ends of such lines looked cut (Dec 18).
  const carried=(lines,i,j)=>{ const ln=lines[i], sg=ln[j], nx=lines[i+1]; return j===ln.length-1&&sg[2]<sg[3]&&nx&&typeof nx[0]!=='string'&&nx[0][0]===sg[0]&&nx[0][1]===sg[1]&&nx[0][2]===nx[0][3]; };
  function shareLines(lines,idx){ return lines.map((ln,li)=>{ if(typeof ln[0]==='string') return ln[0]; const out=[];
    ln.forEach(([su,an,f,t],j)=>{ const a=idx[su+':'+an]; const ws=a?a.u.split(' '):[]; const w=a?ws.length:t;
      for(let i=f;i<t;i++){ const m=(ws[i]||'').match(LET); out.push({s:Math.max(1.2,(m?m.length:3))+0.6}); }
      if(t===w&&!carried(lines,li,j)) out.push({s:2.6,m:1}); });
    return out; }); }

  // The two opening pages (al-Fatiha and the start of al-Baqarah) are printed differently: the text sits in a cream oval inside a wide
  // ornament, under a surah title in its own cartouche, and the ayah numbers are small rings of their own. Read as an ordinary page,
  // the ornament was taken for the text frame, pieces of it for ayah numbers, and the cover cut into it (his screenshots, Dec 20).
  // Here: the oval is the cream piece in the middle of the page; the cover is clipped to its inside, leaving its scalloped rim alone;
  // the numbers are the small closed rings inside it, cut from the page itself; the lines are spaced evenly through them.
  function opening(img,P,k,lines,cn){ const {W,H,lum,sat}=P, N=W*H, LT=new Uint8Array(N);
    for(let j=0;j<N;j++) LT[j]=lum[j]>205&&sat[j]<70?1:0;
    // the light pieces of the page, four-connected; the oval is the biggest that does not reach the picture's edge
    const lab=new Int32Array(N), st=[], cs=[null]; let n=0;
    for(let j0=0;j0<N;j0++){ if(!LT[j0]||lab[j0]) continue; n++; lab[j0]=n; st.push(j0); let c=0,x0=W,y0=H,x1=0,y1=0;
      while(st.length){ const j=st.pop(), y=(j/W)|0, x=j-y*W; c++; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y;
        if(x>0&&LT[j-1]&&!lab[j-1]){ lab[j-1]=n; st.push(j-1); } if(x<W-1&&LT[j+1]&&!lab[j+1]){ lab[j+1]=n; st.push(j+1); }
        if(y>0&&LT[j-W]&&!lab[j-W]){ lab[j-W]=n; st.push(j-W); } if(y<H-1&&LT[j+W]&&!lab[j+W]){ lab[j+W]=n; st.push(j+W); } }
      cs.push({c,x0,y0,x1,y1}); }
    let O=0; for(let i=1;i<=n;i++){ const q=cs[i]; if(q.x0===0||q.y0===0||q.x1===W-1||q.y1===H-1) continue; if(!O||q.c>cs[O].c) O=i; }
    if(!O||cs[O].c<N*0.03) return null; const ov=cs[O];
    let T=0; for(let i=1;i<=n;i++){ const q=cs[i]; if(i===O||q.y1>=ov.y0||q.x0===0||q.x1===W-1||q.y0===0) continue; const mx=(q.x0+q.x1)/2; if(mx<ov.x0||mx>ov.x1) continue; if(!T||q.c>cs[T].c) T=i; }
    // the inside of the oval, row by row
    const Lx=new Int32Array(H).fill(-1), Rx=new Int32Array(H).fill(-1);
    for(let y=ov.y0;y<=ov.y1;y++) for(let x=ov.x0;x<=ov.x1;x++) if(lab[y*W+x]===O){ if(Lx[y]<0) Lx[y]=x; Rx[y]=x; }
    const inI=(x,y)=>y>=0&&y<H&&Lx[y]>=0&&x>=Lx[y]&&x<=Rx[y];
    // what is printed inside it, eight-connected: letters, the ayah rings, and the scallops of the rim that reach in
    const D=new Int32Array(N); let m=0; const ps=[];
    for(let y=ov.y0;y<=ov.y1;y++) for(let x=Lx[y];x>=0&&x<=Rx[y];x++){ const j0=y*W+x; if(LT[j0]||D[j0]) continue; m++; D[j0]=m; st.push(j0);
      let c=0,cc=0,x0=W,y0=H,x1=0,y1=0,edge=false;
      while(st.length){ const j=st.pop(), yy=(j/W)|0, xx=j-yy*W; c++; if(sat[j]>45) cc++; if(xx<x0)x0=xx; if(xx>x1)x1=xx; if(yy<y0)y0=yy; if(yy>y1)y1=yy;
        if(!edge&&(!inI(xx-2,yy)||!inI(xx+2,yy)||!inI(xx,yy-2)||!inI(xx,yy+2))) edge=true;
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const X=xx+dx, Y=yy+dy; if(!inI(X,Y)) continue; const t=Y*W+X; if(!LT[t]&&!D[t]){ D[t]=m; st.push(t); } } }
      ps.push({id:m,c,x0,y0,x1,y1,edge,rim:edge&&cc>c*0.15}); } // a letter close to the rim is black; the rim's scallops are gold and green
    // an ayah ring: a closed piece about a line high, not touching the rim, with a wide hollow for its digit
    const rings=[];
    for(const q of ps){ if(q.edge) continue; const w=q.x1-q.x0+1, h=q.y1-q.y0+1; if(h<H*0.016||h>H*0.05||w<h*0.55||w>h*1.1||q.c<w*h*0.25) continue;
      const gw=w+2, gh=h+2, out=new Uint8Array(gw*gh), sq=[0]; out[0]=1; const isP=(gx,gy)=>{ const X=gx-1+q.x0, Y=gy-1+q.y0; return X>=q.x0&&X<=q.x1&&Y>=q.y0&&Y<=q.y1&&D[Y*W+X]===q.id; };
      while(sq.length){ const t=sq.pop(), gy=(t/gw)|0, gx=t-gy*gw; for(const [ex,ey] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=gx+ex, Y=gy+ey; if(X<0||Y<0||X>=gw||Y>=gh) continue; const u=Y*gw+X; if(out[u]||isP(X,Y)) continue; out[u]=1; sq.push(u); } }
      let enc=0; for(let gy=0;gy<gh;gy++) for(let gx=0;gx<gw;gx++) if(!out[gy*gw+gx]&&!isP(gx,gy)) enc++;
      if(enc>=w*h*0.08) rings.push({q,cx:(q.x0+q.x1)/2,cy:(q.y0+q.y1)/2,w,h,out,gw}); }
    // the rings in rows, matched to the lines that end ayat
    rings.sort((a,b)=>a.cy-b.cy); const rh=rings.length?rings.map(r=>r.h).sort((a,b)=>a-b)[rings.length>>1]:0, cl=[];
    for(const r of rings){ const c=cl[cl.length-1]; if(c&&r.cy-c[c.length-1].cy<rh*0.5) c.push(r); else cl.push([r]); }
    const LN=[]; cn.forEach((c,i)=>{ if(typeof c!=='string'){ const w=c.filter(t=>t.m).length; if(w) LN.push([i,w]); } });
    const ok=cl.length===LN.length&&cl.every((c,j)=>c.length===LN[j][1]);
    if(window.TDBG) window.TDBG.push('opening oval '+[ov.x0,ov.y0,ov.x1,ov.y1].join(',')+' rings '+rings.length+' rows '+cl.map(c=>c.length).join('/')+(ok?' ok':' MISMATCH'));
    // the lines: evenly spaced, through the rows of rings
    let a,b; const tl=cn.map((c,i)=>i).filter(i=>typeof cn[i]!=='string'||cn[i]==='B');
    if(ok&&cl.length>=2){ let sx=0,sy=0,sxx=0,sxy=0; const pts=cl.map((c,j)=>[LN[j][0],c.reduce((s,r)=>s+r.cy,0)/c.length]); for(const [x,y] of pts){ sx+=x; sy+=y; sxx+=x*x; sxy+=x*y; } const np=pts.length; b=(np*sxy-sx*sy)/(np*sxx-sx*sx); a=(sy-b*sx)/np; }
    else { // no rings to go by: the lines share the oval below the title evenly
      const t0=ov.y0+(ov.y1-ov.y0)*0.06, t1=ov.y1-(ov.y1-ov.y0)*0.06, f=tl[0]; b=(t1-t0)/tl.length; a=t0+b/2-f*b; }
    const B=cn.map((c,i)=>[a+b*i-b/2,a+b*i+b/2]);
    if(typeof cn[0]==='string'&&cn[0]!=='B'){ B[0]=T?[cs[T].y0,cs[T].y1]:[ov.y0-b*1.6,ov.y0-b*0.6]; }
    // the cover may reach everything inside the oval but the scallops of its rim (and two pixels round them)
    const E=new Uint8Array(N); for(const q of ps) if(q.rim) for(let y=q.y0;y<=q.y1;y++) for(let x=q.x0;x<=q.x1;x++) if(D[y*W+x]===q.id) for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){ const X=x+dx, Y=y+dy; if(X>=0&&Y>=0&&X<W&&Y<H) E[Y*W+X]=1; }
    const shape=[]; for(let y=ov.y0;y<=ov.y1;y++){ if(Lx[y]<0) continue; let s=-1; for(let x=Lx[y];x<=Rx[y]+1;x++){ const on=x<=Rx[y]&&!E[y*W+x]; if(on&&s<0) s=x; else if(!on&&s>=0){ shape.push(Math.round(s*k),Math.round(y*k),Math.round((x-s)*k),Math.ceil(k)); s=-1; } } }
    // each ring cut from the page with its hollow, on white paper like the page
    const pm=String(P.paper||'').match(/(\d+),(\d+),(\d+)/), pc=pm?[+pm[1],+pm[2],+pm[3]]:[255,253,243];
    const pic=r=>{ try{ const {q,out,gw}=r, X0=Math.floor((q.x0-1)*k), Y0=Math.floor((q.y0-1)*k), Wn=Math.ceil((q.x1-q.x0+3)*k), Hn=Math.ceil((q.y1-q.y0+3)*k);
      const c=document.createElement('canvas'); c.width=Wn; c.height=Hn; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(img,X0,Y0,Wn,Hn,0,0,Wn,Hn);
      const Dt=x.getImageData(0,0,Wn,Hn), d=Dt.data;
      for(let yy=0;yy<Hn;yy++) for(let xx=0;xx<Wn;xx++){ const gx=Math.min(gw-1,Math.floor(xx/k)), gy=Math.floor(yy/k); let inside=false;
        for(let dy=-1;dy<=1&&!inside;dy++) for(let dx=-1;dx<=1&&!inside;dx++){ const u=(gy+dy)*gw+(gx+dx); if(gy+dy>=0&&gx+dx>=0&&gx+dx<gw&&u<out.length&&!out[u]) inside=true; }
        const i=(yy*Wn+xx)*4; if(!inside){ d[i+3]=0; continue; }
        const R_=Math.min(255,d[i]*255/pc[0]), G_=Math.min(255,d[i+1]*255/pc[1]), B_=Math.min(255,d[i+2]*255/pc[2]), t=Math.min(R_,G_,B_);
        if(t>=228){ d[i]=d[i+1]=d[i+2]=255; } else { const f=t>176?(t-176)/52:0; d[i]=R_+(255-R_)*f; d[i+1]=G_+(255-G_)*f; d[i+2]=B_+(255-B_)*f; } }
      x.putImageData(Dt,0,0); return [X0,Y0,X0+Wn,Y0+Hn,c.toDataURL('image/png')]; }catch(e){ return null; } };
    const ros=[], rows=cn.map((c,i)=>{ const [y0,y1]=B[i]; if(typeof c==='string') return [Math.round(y0*k),Math.round(y1*k),[]];
      let lx=0, rx=W-1; for(let y=Math.round(y0+(y1-y0)*0.2);y<=Math.round(y1-(y1-y0)*0.2);y++){ if(Lx[y]<0) continue; lx=Math.max(lx,Lx[y]); rx=Math.min(rx,Rx[y]); }
      const Rl={x0:lx+1,x1:rx-1}; let ivs=null; const j=ok?LN.findIndex(t=>t[0]===i):-1;
      if(j>=0){ const rs=cl[j].slice().sort((p,q)=>q.cx-p.cx); ivs=rs.map(r=>[r.q.x0,r.q.x1]); for(const r of rs){ const u=pic(r), qq=[Math.round(y0*k),Math.round(y1*k),Math.round(r.q.x0*k),Math.round(r.q.x1*k)]; if(u) qq.push(u); ros.push(qq); } }
      const xs=cutLine(P,Rl,y0,y1,c,null,ivs), bx=[]; for(const [x0,x1] of xs) bx.push(Math.round(x0*k),Math.round(x1*k)); return [Math.round(y0*k),Math.round(y1*k),bx]; });
    const tx=tl.length?tl:[1], fy0=B[tx[0]][0], fy1=B[tx[tx.length-1]][1];
    return {rows,ros,shape,frame:[ov.x0*k,fy0*k,ov.x1*k,fy1*k]}; }

  // rows in the format the page code reads: [y0,y1,[x0,x1, x0,x1, ...]] in the picture's own pixels
  function analyze(img,lines,idx,pg){ const par=(pg||0)%2;
    const AW=Math.min(900,img.naturalWidth), P=pixels(img,AW); let R=(COL?null:frameK(P))||frameC(P)||frame(P), FB=false;
    // a page whose border could not be read (faint print, a stain) still needs its fifteen lines, or nothing on it can be
    // hidden or marked: it takes the frame of the last page read on this device, else the usual frame of this print
    if(window.FORCEFB) R=null; // developer check (hide-probe ?fbtest=1): how well a page whose border is not read is placed
    // a border read far from where this print always has it (a hizb ornament or a faint rule taken for the edge, page 231: the
    // lines came out one line off, so the numbers and the covers fell on the wrong lines) is not trusted: the usual frame is fitted instead
    if(R&&CFG.fb&&!window.FORCEFB&&(pg||0)>2){ const u=CFG.fb[par]; if(Math.abs(R.y0/P.H-u[1])>0.02||Math.abs(R.y1/P.H-u[3])>0.02||Math.abs(R.x0/P.W-u[0])>0.03||Math.abs(R.x1/P.W-u[2])>0.03){ if(window.TDBG) window.TDBG.push('frame off '+[R.x0/P.W,R.y0/P.H,R.x1/P.W,R.y1/P.H].map(v=>v.toFixed(3)).join(',')); R=null; } }
    const fr=R?null:(LASTF[par]||(CFG.fb&&CFG.fb[par])); if(R&&!window.FORCEFB&&!(CFG.own&&(pg||0)>=1&&pg<=2)){ const o=R.out||[R.x0,R.y0,R.x1,R.y1]; LASTF[par]=[R.x0/P.W,R.y0/P.H,R.x1/P.W,R.y1/P.H,o[0]/P.W,o[1]/P.H,o[2]/P.W,o[3]/P.H]; }
    else if(fr){ FB=true; R={x0:fr[0]*P.W,y0:fr[1]*P.H,x1:fr[2]*P.W,y1:fr[3]*P.H,out:[fr[4]*P.W,fr[5]*P.H,fr[6]*P.W,fr[7]*P.H]}; if(lines.length===15) R=fitText(P,R,15,lines); }
    if(!R) return null;
    const k=img.naturalWidth/AW, cn=shareLines(lines,idx), n=lines.length, B=bands(P,R,n===15?15:n);
    if(CFG.own&&(pg||0)>=1&&pg<=2){ const o=R.out||[R.x0,R.y0,R.x1,R.y1], q=opening(img,P,k,lines,cn); if(q) return {fallback:false,rows:q.rows,ros:q.ros,shape:q.shape,needTpl:false,paper:P.paper,frame:q.frame,outer:o.map(v=>v*k),W:img.naturalWidth,H:img.naturalHeight}; }
    // the printed ayah numbers: by the ornament template; a device without one makes it from this page's grey rings
    let T=loadT(P.W), NUM=null;
    if(!T){ const C=[], bhs=[]; cn.forEach((c,i)=>{ if(typeof c==='string') return; const [y0,y1]=B[i], b=y1-y0; bhs.push(b); for(const [x0,x1] of rosettes(P,R,y0,y1,c.filter(t=>t.m).length)){ const mid=COL?P.cl:P.mid; let sx=0,sy=0,sn=0;
        for(let y=Math.round(y0-b*0.1);y<=Math.round(y1+b*0.1);y++) for(let x=Math.max(Math.round(R.x0),Math.round(x0-b*0.1));x<=Math.min(Math.round(R.x1),Math.round(x1+b*0.1));x++){ const j=y*P.W+x; if(j>=0&&j<mid.length&&mid[j]){ sx+=x; sy+=y; sn++; } }
        C.push(sn?[sx/sn,sy/sn]:[(x0+x1)/2,(y0+y1)/2]); } });
      bhs.sort((a,b)=>a-b); T=buildT(P,C,bhs[bhs.length>>1]||P.H/20); if(T) saveT(P.W,T); }
    if(T){ NUM=findNums(P,R,B,cn,T); // a number is kept when it fits about as well as the others of this page (scans differ in tone from page to page)
      const all=[]; for(const l of NUM) if(l) for(const f of l) all.push(f.sc); all.sort((a,b)=>a-b); const m=all.length?all[all.length>>1]:T.self, lim=Math.max(T.self+16,m*1.6,m+10);
      for(const l of NUM) if(l) for(const f of l) f.ok=f.sc<=lim; }
    const ros=[]; // every ayah number really printed on the page: [y0,y1,x0,x1,[X0,Y0,X1,Y1,picture]] in the picture's own pixels
    if(NUM) NUM.forEach((ln,i)=>{ if(!ln) return; const [y0,y1]=B[i], h=y1-y0; for(const f of ln){ if(!f.ok) continue; const pic=numPic(img,k,T,f.cx,f.cy,f.z); const q=[Math.round(y0*k),Math.round(y1*k),Math.round((f.cx-h*0.39)*k),Math.round((f.cx+h*0.39)*k)]; if(pic) q.push(pic); ros.push(q); } });
    if(window.TDBG) window.TDBG.push('nums '+(NUM?NUM.map((l,i)=>l&&l.length?(i+1)+':'+l.map(f=>f.sc.toFixed(1)+(f.ok?'':'!')).join('/'):'').filter(Boolean).join(' '):'no template')+' self='+(T?T.self.toFixed(1):'-'));
    const rows=cn.map((c,i)=>{ const [y0,y1]=B[i]; if(typeof c==='string') return [Math.round(y0*k),Math.round(y1*k),[]];
      const xs=cutLine(P,R,y0,y1,c,NUM&&NUM[i]), bx=[]; for(const [x0,x1] of xs) bx.push(Math.round(x0*k),Math.round(x1*k)); return [Math.round(y0*k),Math.round(y1*k),bx]; });
    const o=R.out||[R.x0,R.y0,R.x1,R.y1];
    return {fallback:FB,rows,ros,needTpl:!T,paper:P.paper,frame:[R.x0*k,R.y0*k,R.x1*k,R.y1*k],outer:o.map(v=>v*k),W:img.naturalWidth,H:img.naturalHeight}; }

  // the page's own ayah-number ornament with its middle left empty, for the typeset page to write its numbers in
  function ornament(){ if(!TPL) return null; try{ const c=document.createElement('canvas'); c.width=TPL.S; c.height=TPL.S; const x=c.getContext('2d');
    x.putImageData(new ImageData(TPL.rgba,TPL.S,TPL.S),0,0); x.beginPath(); x.arc(TPL.rcx+0.5,TPL.rcy+0.5,TPL.rin*1.08,0,Math.PI*2); x.fillStyle='#fff'; x.fill(); return c.toDataURL('image/png'); }catch(e){ return null; } }
  return {src,iiif,half,crop0,nat:CFG.nat||null,analyze,OFF,ornament,carried,hasTpl:W=>!!loadT(W)};
}
// his own printed 1405 copy (his scans, Dec 17 2026, kept private): green and gold diamond border on cream paper, ayah numbers in
// rounded hexagons with a light green fill, brown arabesque surah headers. The public scan of that very print is
// «02. مصحف المدينة الإصدار القديم - 1405_1985» in item mushaf_madinah_tercetak (picture = page + 2, 759 px wide).
window.Scan1405=make({own:1,F:'02. مصحف المدينة الإصدار القديم - 1405_1985',item:'mushaf_madinah_tercetak',off:2,colour:1,rules:0.05,w:'full',br:1,nat:[759,1100],span:[0.835,0.835],
  fb:[[0.1765,0.1227,0.9130,0.8909,0.1252,0.0873,0.9644,0.9264],[0.0856,0.1273,0.8221,0.8964,0.0329,0.0909,0.8748,0.9318]]}); // usual frame of even and odd pages (median of the 577 pages read, Dec 18)
window.Scan1405Old=make({F:'مصحف المدينة القديم',item:'20260824_20260824_1513',off:1}); // the copy shown until Dec 17 (picture = page + 1)
window.ScanGreen=make({F:'مصحف المدينة الطبعة الخضراء',item:'20230112_20230112_0812',off:2,colour:1,w:'full',br:1});
})();
