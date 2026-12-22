/* مُصحِّح التلاوة — the page fills the whole tall screen (his ask Dec 22, with pictures of Wahy, Tadarus and the Taysir app:
   «الصفحة واخده الشاشة كلها تقريبا ومفيش مشتتات في الصفحة», then «عاوز تطبيقي ومصاحفي كلها تاخد الشاشة كلها تقريبا»).
   A phone is taller than a printed page, so the page drawn to the width left white above and below it. Now the printed page is
   drawn again on a canvas: the empty paper round its ink is cut away (the header line, the frame, the page number and the hizb
   mark in the margin all stay), the page takes the width, and only the empty rows between its lines are made taller until it
   reaches the bottom of the screen. A row is made taller only where it is the same as the rows beside it and has no more ink
   than the empty rows near it (paper, and the straight sides of the frame), so no letter, mark or ornament changes its shape;
   a page whose border is ornamented all along its sides is only cut and centred.
   The page as the program built it stays underneath, invisible, for the code that reads it: the marks drawn on it (heard
   words, hidden text, the chosen ayah) are copied over at the same places, and a touch is carried back to the place it means
   on it (window.FILLEV). ?nowarp=1 shows the page as before. */
if(/[?&]fdbg=1/.test(location.search)){ document.title='F: loaded'; addEventListener('error',e=>{ document.title='F err: '+e.message; }); }
(()=>{ if(/[?&]nowarp=1/.test(location.search)||!/[?&]fill=1/.test(location.search)) return;   /* TEST GATE: pages with surah headings are not right yet */
  const $=id=>document.getElementById(id), B=document.body, AN=new Map(), DPR=()=>Math.min(3,window.devicePixelRatio||1);
  let M=null, raf=0; const DBG=/[?&]fdbg=1/.test(location.search), say=t=>{ if(!DBG) return; document.title='F: '+t; let d=document.getElementById('fdbg'); if(!d){ d=document.createElement('div'); d.id='fdbg'; d.style.cssText='position:fixed;left:0;bottom:0;z-index:99;background:#ffd;font:12px monospace;direction:ltr;max-width:100%;white-space:pre-wrap'; document.body.appendChild(d); } d.textContent=t; };
  const css=document.createElement('style'); css.textContent=
    '#mp.warped{position:relative}#mp.warped>.pic:not(.wlay){position:absolute!important;left:0;right:0;top:0;opacity:0!important;pointer-events:none}'+
    '.pic.wlay{position:relative;max-width:none!important;margin:0!important;overflow:hidden;aspect-ratio:auto!important;background:#fff}'+
    '.pic.wlay canvas.wcv{position:absolute;left:0;top:0;pointer-events:none}.pic.wlay .ov{position:absolute;inset:0;pointer-events:none}.pic.wlay .ov i{position:absolute}';
  document.head.appendChild(css);
  const safeTop=()=>{ const v=parseFloat(getComputedStyle(B).paddingTop)||0; return v; };
  function asOn(){ try{ return !!(window.AS&&AS.on); }catch(e){ return false; } }
  // ---- reading the page: its ink, and the empty rows between its lines (from a copy about 720 px wide) ----
  function readPix(el,W,H){ const w=Math.min(720,W), h=Math.max(1,Math.round(H*w/W)), c=document.createElement('canvas'); c.width=w; c.height=h;
    const x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.drawImage(el,0,0,w,h); return {d:x.getImageData(0,0,w,h).data,w,h}; }
  function analyse(P){ const {d,w,h}=P, D=new Uint8Array(w*h), rc=new Int32Array(h), cc=new Int32Array(w);
    for(let i=0,j=0;j<w*h;j++,i+=4){ const g=(d[i]*3+d[i+1]*6+d[i+2])/10; if(g<200){ D[j]=1; rc[(j/w)|0]++; cc[j%w]++; } }
    // the ink's box; a dark band along the picture's own edge (the scanner's) is not ink
    const edge=(n,len,i)=>n>len*0.6&&(i<len*0.04||i>len*0.96);
    let x0=0,x1=w-1,y0=0,y1=h-1; while(x0<w&&(cc[x0]<2||edge(cc[x0],h,x0)||x0<w*0.03&&cc[x0]>h*0.6)) x0++; while(x1>x0&&(cc[x1]<2||edge(cc[x1],h,x1))) x1--;
    while(y0<h&&(rc[y0]<2||edge(rc[y0],w,y0))) y0++; while(y1>y0&&(rc[y1]<2||edge(rc[y1],w,y1))) y1--;
    if(x1-x0<w*0.3||y1-y0<h*0.3) return null;
    // per row and column range, read at once from running sums: the ink, and how many pixels differ from the row above
    const W1=w+1, PI=new Int32Array(h*W1), PD=new Int32Array(h*W1);
    for(let y=0;y<h;y++){ const o=y*w, q=y*W1; let si=0,sd=0; for(let x=0;x<w;x++){ si+=D[o+x]; if(y>0&&D[o+x]!==D[o-w+x]) sd++; PI[q+x+1]=si; PD[q+x+1]=sd; } }
    const rowI=(y,a,b)=>PI[y*W1+b+1]-PI[y*W1+a], rowD=(y,a,b)=>PD[y*W1+b+1]-PD[y*W1+a];
    // the rows that may be drawn taller within columns a..b: the same as the rows beside them, and no more ink than the empty rows near them
    const free=(a,b,ya,yb)=>{ const bw=b-a+1, tol=2+Math.round(bw*0.004), R=Math.max(6,Math.round(h*0.05)), ink=new Int32Array(h), ok=new Uint8Array(h);
      for(let y=ya;y<=yb;y++) ink[y]=rowI(y,a,b);
      for(let y=ya+1;y<yb;y++){ if(rowD(y,a,b)>tol||rowD(y+1,a,b)>tol) continue; let mn=1e9; for(let k=Math.max(ya,y-R);k<=Math.min(yb,y+R);k++) if(ink[k]<mn) mn=ink[k]; if(ink[y]<=mn+tol) ok[y]=1; }
      return ok; };
    // runs of such rows, a row kept off each end so a faint tip of a mark is never drawn taller
    const runs=(ok,ya,yb)=>{ const g=[]; for(let y=ya+1;y<yb;){ if(!ok[y]){ y++; continue; } let e=y; while(e+1<yb&&ok[e+1]) e++; if(e-y>=3) g.push([y+1,e]); y=e+1; } return g; };
    const F=v=>v/h, out={fx0:x0/w,fx1:(x1+1)/w,fy0:y0/h,fy1:(y1+1)/h,gaps:[],zones:null};
    // the text area: the widest columns round the middle in which the lines are seen apart; an ornamented border along the sides
    // changes in every row, so across the whole width no row is empty and nothing could be drawn taller
    const cx=(x0+x1)>>1, st=Math.max(1,Math.round(w*0.006)); let ia=0, G=[];
    for(let a=(x1-x0)>>1;a>=(x1-x0)*0.2;a-=st){ const g=runs(free(cx-a,cx+a,y0,y1),y0,y1); if(g.length>=8){ ia=a; G=g; break; } }
    if(!ia){ out.gaps=runs(free(x0,x1,y0,y1),y0,y1).map(g=>[F(g[0]),F(g[1])]); return out; }
    let xi0=cx-ia, xi1=cx+ia, ya=G[0][0], yb=G[G.length-1][1], n=yb-ya;
    // an ornamented band beside the text: the columns that change all along the lines' height, the busiest run of them
    const findBand=(a,b)=>{ if(b-a<2) return null; const vd=[]; for(let x=a;x<=b;x++){ let c=0; for(let y=ya+1;y<=yb;y++) if(D[y*w+x]!==D[(y-1)*w+x]) c++; vd.push(c/n); }
      let best=null, bs=0; for(let i=0;i<vd.length;){ if(vd[i]<0.04){ i++; continue; } let j=i; while(j+1<vd.length&&(vd[j+1]>=0.04||(j+2<vd.length&&vd[j+2]>=0.04))) j++; let sm=0; for(let k=i;k<=j;k++) sm+=vd[k]; if(sm>bs&&j-i>=2){ bs=sm; best=[a+i,a+j]; } i=j+1; }
      return best; };
    // the band reaches over its own solid rules and outer tiles, and stops only at plain paper, so no piece of the ornament is left
    // to be drawn as paper beside it
    const colS=x=>{ let c=0,k=0; for(let y=ya+1;y<=yb;y++){ const v=D[y*w+x]; if(v) k++; if(v!==D[(y-1)*w+x]) c++; } return c/n>=0.02||k/n>=0.3; };
    const grow=(bd,a,b)=>{ if(!bd) return bd; for(const dir of [-1,1]){ let x=dir<0?bd[0]-1:bd[1]+1, q=0; while(x>=a&&x<=b){ if(colS(x)){ if(dir<0) bd[0]=x; else bd[1]=x; q=0; } else if(++q>=3) break; x+=dir; } } return bd; };
    const bL=grow(findBand(x0,xi0-1),x0,xi0-1), bR=grow(findBand(xi1+1,x1),xi1+1,x1);
    // the text area reaches the band on each side, so a word at either end of a line is never split between two ways of drawing
    // (the lines are still found on the text area itself; only the drawing reaches out, where every gap row stays clear out there)
    let wa=xi0, wb=xi1; { const a2=bL?bL[1]+1:xi0, b2=bR?bR[0]-1:xi1; if(a2<xi0||b2>xi1){ const okW=free(a2,b2,y0,y1); if(G.every(g=>okW[(g[0]+g[1])>>1])){ wa=Math.min(a2,xi0); wb=Math.max(b2,xi1); } } }
    out.gaps=G.map(g=>[F(g[0]),F(g[1])]); out.xi=[wa/w,(wb+1)/w]; out.ymid=[F(ya),F(yb)];
    // the lines themselves: the step between lines from the text's own ink, then, where lines touch and no row between them is
    // empty, the way between them that crosses the least ink (around the letters, not through them); each line then moves alone
    { const prof=[]; for(let y=ya;y<=yb;y++) prof.push(rowI(y,xi0,xi1)); let pm=0; for(const v of prof) pm+=v; pm/=prof.length;
      let P=0, pc=-1; for(let l=Math.max(4,(n/25)|0);l<=Math.max(5,(n/6)|0);l++){ let ab=0,aa=0,bb=0; for(let i=0;i+l<prof.length;i++){ const u=prof[i]-pm, v=prof[i+l]-pm; ab+=u*v; aa+=u*u; bb+=v*v; } const c=aa&&bb?ab/Math.sqrt(aa*bb):0; if(c>pc){ pc=c; P=l; } }
      // paper colour, for the space opened along such a way
      { let rs=[],gs2=[],bs=[]; for(let y=ya;y<=yb;y+=3) for(let x=xi0;x<=xi1;x+=7){ const j=y*w+x; if(D[j]) continue; const i=j*4; rs.push(d[i]); gs2.push(d[i+1]); bs.push(d[i+2]); } const md=a=>{ a.sort((p,q)=>p-q); return a[a.length>>1]||255; }; out.paper='rgb('+md(rs)+','+md(gs2)+','+md(bs)+')'; }
      const seam=(yc,R)=>{ const ys=Math.max(y0+1,Math.round(yc-R)), ye=Math.min(y1-1,Math.round(yc+R)), H2=ye-ys+1, W2=xi1-xi0+1; if(H2<3) return null;
        let cost=new Float32Array(H2), nx=new Float32Array(H2); const back=new Int8Array(W2*H2);
        for(let k=0;k<H2;k++) cost[k]=D[(ys+k)*w+xi0]*50+Math.abs(ys+k-yc)/R;
        for(let x=1;x<W2;x++){ for(let k=0;k<H2;k++){ let b=cost[k], bk=0; if(k>0&&cost[k-1]+0.3<b){ b=cost[k-1]+0.3; bk=-1; } if(k<H2-1&&cost[k+1]+0.3<b){ b=cost[k+1]+0.3; bk=1; }
            nx[k]=b+D[(ys+k)*w+xi0+x]*50+Math.abs(ys+k-yc)/R*0.2; back[x*H2+k]=bk; } const t=cost; cost=nx; nx=t; }
        let bk=0; for(let k=1;k<H2;k++) if(cost[k]<cost[bk]) bk=k; const path=new Int32Array(W2); for(let x=W2-1;x>=0;x--){ path[x]=ys+bk; bk+=back[x*H2+bk]; }
        let crossed=0; for(let x=0;x<W2;x++) crossed+=D[path[x]*w+xi0+x]; if(crossed>W2*0.02) return null;
        const runs=[]; for(let x=0;x<W2;){ let e=x; while(e+1<W2&&path[e+1]===path[x]) e++; runs.push([(xi0+x)/w,(xi0+e+1)/w,F(path[x])]); x=e+1; } runs[0][0]=wa/w; runs[runs.length-1][1]=(wb+1)/w; let mean=0; for(let x=0;x<W2;x++) mean+=path[x]; return {runs,y:F(mean/W2)}; };
      const units=[], joints=[]; const blocks=[]; { let a=y0; for(const g of G){ blocks.push([a,g[0]]); a=g[1]+1; } blocks.push([a,y1]); }
      blocks.forEach((b,i)=>{ const outer=i===0||i===blocks.length-1, ni=(!outer&&P)?Math.max(1,Math.round((b[1]-b[0])/P)):(outer?0:1);
        let top=null; const cuts=[]; if(ni>=2){ const hh=(b[1]-b[0])/ni; for(let k=1;k<ni;k++){ const sm=seam(b[0]+k*hh,hh*0.35); if(sm) cuts.push(sm); } }
        let prevY=F(b[0]), prevRuns=null; for(const c of cuts){ units.push({ty:prevY,by:c.y,top:prevRuns,bot:c.runs,line:1}); joints.push({t:'s',runs:c.runs,y:c.y}); prevY=c.y; prevRuns=c.runs; }
        units.push({ty:prevY,by:F(b[1]),top:prevRuns,bot:null,line:outer?(cuts.length?1:0):1});
        if(i<G.length) joints.push({t:'g',g0:F(G[i][0]),g1:F(G[i][1]+1)}); });
      out.units=units; out.joints=joints; out.step=P?F(P):0; }
    // beside the text area: an ornamented band is drawn by repeating its own pattern; the paper, rules, notes and hizb marks round
    // it keep their shape, each beside its own line, with only the empty paper between them drawn taller
    const zones=[], freeZone=(za,zb)=>{ if(zb<za) return; const ok=free(za,zb,ya,yb), it=[]; for(let y=ya;y<=yb;y++){ if(ok[y]) continue; let e=y; while(e+1<=yb&&(!ok[e+1]||(e+3<=yb&&!ok[e+2])||(e+3<=yb&&!ok[e+3]))) e++; it.push([F(y),F(e+1)]); y=e; }
        zones.push({x0:za/w,x1:(zb+1)/w,t:'f',it}); };
    const side=(a,b,bd)=>{ if(b<a) return; if(!bd||bd[0]<a||bd[1]>b){ freeZone(a,b); return; } const ba=bd[0], bb=bd[1], sg=[]; for(let y=ya;y<=yb;y++) sg.push(rowI(y,ba,bb)); let m=0; for(const v of sg) m+=v; m/=sg.length;
      let L=0, bc=0; const cor=[]; for(let l=3;l<=Math.min(250,(n/3)|0);l++){ let sab=0,saa=0,sbb=0; for(let i=0;i+l<sg.length;i++){ const p=sg[i]-m, q=sg[i+l]-m; sab+=p*q; saa+=p*p; sbb+=q*q; } cor[l]=saa&&sbb?sab/Math.sqrt(saa*sbb):0; }
      let mx=0; for(let l=4;l<cor.length-1;l++) if(cor[l]>cor[l-1]&&cor[l]>=cor[l+1]&&cor[l]>mx) mx=cor[l];
      if(mx>0.45) for(let l=4;l<cor.length-1;l++) if(cor[l]>cor[l-1]&&cor[l]>=cor[l+1]&&cor[l]>=0.85*mx){ L=l; bc=cor[l]; break; }
      // where the last gap lies below the band's own end (paper beside it), the band ends where that gap starts, so its corner meets the
      // foot of the frame drawn beside it, however much that gap is opened
      const gl=G[G.length-1]; let ink=0; for(let y=gl[0];y<=gl[1];y++) ink+=rowI(y,ba,bb); const yb2=ink<=(gl[1]-gl[0]+1)*(bb-ba+1)*0.01?F(gl[0]):0;
      freeZone(a,ba-1); zones.push({x0:ba/w,x1:(bb+1)/w,t:'b',per:L?F(L):0,c:bc,yb2}); freeZone(bb+1,b); };
    side(x0,wa-1,bL); side(wb+1,x1,bR); out.zones=zones; return out; }
  function anaOf(im,key,done){ if(AN.has(key)){ const a=AN.get(key); if(a&&a.then) return null; return a; }
    const go=el=>{ try{ const a=analyse(readPix(el,el.naturalWidth||el.width,el.naturalHeight||el.height)); AN.set(key,a); return a; }catch(e){ return undefined; } };
    const a=go(im); if(a!==undefined) return a;
    // a picture from another site without leave to read it (the archive's plain page pictures): the very same picture through
    // images.weserv.nl, the open image cache wordmap.js also uses (only the archive's public address is sent). Another copy of the
    // page (the archive's raw scan) is never used: its margins differ, and rows read on it would stretch lines of the shown one
    const src0=String(im.currentSrc||im.src||''), W0=im.naturalWidth, H0=im.naturalHeight;
    const p=(async()=>{ if(!/^https:\/\/(www\.)?archive\.org\//.test(src0)||!W0){ AN.set(key,null); return; }
      const u='https://images.weserv.nl/?url='+encodeURIComponent(src0.replace(/^https:\/\//,''))+'&w=720';
      try{ const r=await fetch(u,{mode:'cors',credentials:'omit'}); if(r.ok){ const bm=await createImageBitmap(await r.blob());
        if(Math.abs(bm.height/bm.width-H0/W0)<0.004){ const a=go(bm); if(a){ AN.set(key,a); done(); return; } } } }catch(e){}
      AN.set(key,null); })();
    AN.set(key,p); return null; }
  // ---- the map from the page's own height (0..1) to the screen, and back ----
  function fwd(L,f){ for(const s of L) if(f<=s[1]) return s[2]+(f-s[0])/(s[1]-s[0]||1)*(s[3]-s[2]); const s=L[L.length-1]; return s[3]+(f-s[1])*(s[3]-s[2])/((s[1]-s[0])||1); }
  function inv(L,y){ for(const s of L) if(y<=s[3]) return s[0]+(y-s[2])/((s[3]-s[2])||1)*(s[1]-s[0]); const s=L[L.length-1]; return s[1]+(y-s[3])*(s[1]-s[0])/((s[3]-s[2])||1); }
  function off(mp,why){ say('off '+(why||'')); if(!mp||mp===$('mp')) B.classList.remove('filled'); const wl=mp&&mp.querySelector(':scope>.pic.wlay'); if(wl) wl.remove(); if(mp) mp.classList.remove('warped'); if(mp&&mp===$('mp')) M=null; }
  function fill(){ raf=0; const mp=$('mp'); if(!mp) { M=null; return; }
    const pic=mp.querySelector(':scope>.pic:not(.wlay)'), im=$('pimg');
    if(!B.classList.contains('imm')||!pic||!im||pic.classList.contains('front')||asOn()){ off(mp,'gate'); return; }
    const ink=pic.querySelector('.ov canvas.inkc'), imOk=im.complete&&im.naturalWidth&&im.style.opacity!=='0', pl=pic.querySelector('img.plo');
    let src=null; if(imOk) src=(ink&&ink.width===im.naturalWidth&&ink.height===im.naturalHeight)?ink:im; else if(pl&&pl.complete&&pl.naturalWidth) src=pl;
    if(!src){ off(mp,'nosrc'); return; }
    const aEl=imOk?im:src, key=(aEl.currentSrc||aEl.src||'')+'|'+(typeof view!=='undefined'?view:'');
    const A=anaOf(aEl,key,()=>sched());
    if(!A){ off(mp,'noana '+(AN.get(key)&&AN.get(key).then?'wait':AN.has(key)?'null':'?')+' '+key.slice(0,60)); return; }
    const SW=src.naturalWidth||src.width, SH=src.naturalHeight||src.height; if(!SW||!SH) { off(mp); return; }
    // one width of cut for every page of this mushaf, so the script keeps one size from page to page (a hizb mark in the margin
    // is on the right of one page and the left of the next): the widest ink seen so far, kept on the device
    const vk='mus.wref.'+(typeof view!=='undefined'?view:'')+'.'+Math.round(SH/SW*1000);
    let rf=0; try{ rf=+localStorage.getItem(vk)||0; }catch(e){} const bw=A.fx1-A.fx0;
    if(bw<0.97&&(bw>rf&&(!rf||bw<rf*1.2))){ rf=bw; try{ localStorage.setItem(vk,String(rf)); }catch(e){} } if(!rf||bw>rf*1.2) rf=bw;
    const pad=0.014, cw=Math.min(1,rf+2*pad), cx=(A.fx0+A.fx1)/2, cx0=Math.max(0,Math.min(1-cw,cx-cw/2));
    const py=0.008*SW/SH, fy0=Math.max(0,A.fy0-py), fy1=Math.min(1,A.fy1+py);
    // the place on the screen
    let wl=mp.querySelector(':scope>.pic.wlay'); if(!wl){ wl=document.createElement('div'); wl.className='pic wlay'; wl.setAttribute('aria-hidden','true'); wl.innerHTML='<canvas class="wcv"></canvas><div class="ov"></div>'; mp.appendChild(wl); }
    mp.classList.add('warped');
    const pg=$('page'), top=safeTop(), Wd=Math.round(mp.clientWidth||innerWidth), Hd=Math.max(200,Math.round(innerHeight-top-((window.UI2&&UI2.bottom)?UI2.bottom():0)));
    let kx=Wd/cw, ky=kx*SH/SW, Hs=(fy1-fy0)*ky, dw=Wd, ox=0;
    if(Hs>Hd){ const k=Hd/Hs; kx*=k; ky*=k; Hs=Hd; dw=Math.round(cw*kx); ox=Math.round((Wd-dw)/2); }
    // the space left goes into the empty rows between the lines, a like share each, never more than a line and a half each
    let E=Hd-Hs, L=[], y=0, f=fy0, Uo=null; const U=A.units, J=A.joints, ST=A.step||0;
    if(U&&J&&J.length===U.length-1&&ST>0){
      // each line on its own step: the space is shared between the joints of the lines (half a share beside the header and the foot)
      const wtj=J.map((j,k)=>{ const a=U[k].line, b=U[k+1].line; return a&&b?1:(a||b)?0.5:0; }), sw=wtj.reduce((p,q)=>p+q,0), nL=U.filter(u=>u.line).length;
      const Eu=(nL>=6&&sw>0&&E>2)?Math.min(E,sw*1.4*ST*ky):0, oy=Math.max(0,Math.round((E-Eu)/2)), off=[oy]; for(let k=0;k<J.length;k++) off.push(off[k]+(sw?Eu*wtj[k]/sw:0));
      const Dk=(k,v)=>off[k]+(v-fy0)*ky; Uo={U,J,off,Dk,Eu};
      U.forEach((u,k)=>{ const ty=k===0?fy0:u.ty, by=k===U.length-1?fy1:u.by; L.push([ty,by,Dk(k,ty),Dk(k,by)]); const j=J[k]; if(!j) return;
        if(j.t==='g') L.push([j.g0,j.g1,Dk(k,j.g0),Dk(k+1,j.g1),1]); else L.push([j.y,j.y,Dk(k,j.y),Dk(k+1,j.y),2]); });
      var gs=J, nl=U.map(u=>u.line), each=Eu/Math.max(1,J.length);
    } else {
    var gs=A.gaps.filter(g=>g[0]>fy0&&g[1]<fy1);
    // where two lines touch (a mark of one reaching the next) no row between them is empty, so they move as one block; the space is
    // shared so that every line keeps the same step down the page: a block of two lines takes two steps
    const segs=[]; { let a=fy0; for(const g of gs){ segs.push(g[0]-a); a=g[1]; } segs.push(fy1-a); }
    const inner=segs.slice(1,-1).sort((p,q)=>p-q), lo=inner[0]||0, c1=inner.filter(v=>v<=lo*1.45), hl=c1.length?c1[c1.length>>1]:lo;
    var nl=segs.map((v,i)=>(i===0||i===segs.length-1||!hl)?0:(v<hl*0.6?0:Math.max(1,Math.round(v/hl))));
    const wt=gs.map((g,j)=>{ const a=nl[j], b=nl[j+1]; return (a&&b?1:(a||b)?0.5:0)+(a?(a-1)/2:0)+(b?(b-1)/2:0); }), sw0=wt.reduce((p,q)=>p+q,0);
    const lines=nl.reduce((p,q)=>p+q,0), Eu=(lines>=6&&sw0>0&&E>2)?Math.min(E,sw0*1.4*hl*ky):0, _e=0; var each=Eu?Eu/Math.max(1,gs.length):0; const oy=Math.max(0,Math.round((E-Eu)/2));
    y=oy; gs.forEach((g,j)=>{ const ex=Eu*wt[j]/sw0; if(g[0]>f){ L.push([f,g[0],y,y+(g[0]-f)*ky]); y+=(g[0]-f)*ky; } L.push([g[0],g[1],y,y+(g[1]-g[0])*ky+ex,1]); y+=(g[1]-g[0])*ky+ex; f=g[1]; });
    L.push([f,fy1,y,y+(fy1-f)*ky]);
    }
    // drawing
    const cv=wl.querySelector('canvas.wcv'), r=DPR(); wl.style.width=Wd+'px'; wl.style.height=Hd+'px';
    if(cv.width!==Math.round(Wd*r)||cv.height!==Math.round(Hd*r)){ cv.width=Math.round(Wd*r); cv.height=Math.round(Hd*r); cv.style.width=Wd+'px'; cv.style.height=Hd+'px'; }
    const MKS=/[?&]fmk=1/.test(location.search)?[]:null; const x=cv.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.fillStyle='#fff'; x.fillRect(0,0,cv.width,cv.height); x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high';
    const DX=fx=>(ox+(fx-cx0)*kx)*r, put=(fa,fb,sa,sb,da,db)=>{ const sh=(sb-sa)*SH; if(sh<=0||db<=da||fb<=fa) return; const X0=DX(fa), X1=DX(fb); x.drawImage(src,fa*SW,sa*SH,(fb-fa)*SW,sh,X0,da*r,X1-X0,(db-da)*r); };
    // the columns: the text area (or the whole page where no text area was found), then each zone beside it, to the edges of the cut
    const cL=cx0, cR=cx0+cw, Z=(A.zones&&A.xi&&(each>0||(Uo&&Uo.Eu>0)))?A.zones:null, xi=Z?A.xi:[cL,cR];
    try{
      if(Uo&&Z){ const {U,J,Dk}=Uo, at=(R,fx)=>{ for(const q of R) if(fx>=q[0]&&fx<q[1]) return q[2]; return R[R.length-1][2]; };
        U.forEach((u,k)=>{ const ty=k===0?fy0:u.ty, by=k===U.length-1?fy1:u.by, br=new Set([xi[0],xi[1]]); for(const R of [u.top,u.bot]) if(R) for(const q of R){ if(q[0]>xi[0]&&q[0]<xi[1]) br.add(q[0]); }
          const xs=[...br].sort((p,q)=>p-q); for(let i=0;i+1<xs.length;i++){ const m=(xs[i]+xs[i+1])/2, t=u.top?at(u.top,m):ty, b=u.bot?at(u.bot,m):by; put(xs[i],xs[i+1],t,b,Dk(k,t),Dk(k,b)); }
          const j=J[k]; if(!j) return;
          if(j.t==='g'){ const m=(j.g0+j.g1)/2; put(xi[0],xi[1],m,m+1/SH,Dk(k,j.g0),Dk(k+1,j.g1)); }
          else for(const q of j.runs) put(q[0],q[1],q[2],q[2]+1/SH,Dk(k,q[2]),Dk(k+1,q[2])+1/r); }); }
      else for(const s of L){ if(s[4]){ const m=(s[0]+s[1])/2; put(xi[0],xi[1],m,m+1/SH,s[2],s[3]); } else put(xi[0],xi[1],s[0],s[1],s[2],s[3]); }
      if(Z){ const ya=A.ymid[0], yb=A.ymid[1], Fy=v=>fwd(L,v);
        for(let i=0;i<Z.length;i++){ const z=Z[i]; let za=z.x0, zb=z.x1; if(z.x1<=xi[0]&&!Z.slice(0,i).some(q=>q.x1<=xi[0])) za=Math.min(za,cL); if(z.x0>=xi[1]&&!Z.slice(i+1).some(q=>q.x0>=xi[1])) zb=Math.max(zb,cR);
          // above and below the lines, every column keeps one place
          put(za,zb,fy0,ya,Fy(fy0),Fy(ya)); put(za,zb,yb,fy1,Fy(yb),Fy(fy1));
          const D0=Fy(ya), D1=Fy(yb);
          // the band's corners at its two ends keep their place and shape; only whole periods from its middle are repeated between them
          const D1o=D1; if(z.t==='b'&&z.yb2&&z.yb2>ya&&z.yb2<yb){ const yb=z.yb2, D1=Fy(yb); put(za,zb,yb,A.ymid[1],D1,D1o);
            if(z.per>0){ const P=z.per, m=Math.floor((yb-ya)/P), hh=m>=7?2:1; if(m-2*hh>=1){ const rest=(yb-ya)-m*P, H1=D0+hh*P*ky, T1=D1-(rest+hh*P)*ky, mm=m-2*hh, nT=Math.max(1,Math.round((T1-H1)/(P*ky))), t=(T1-H1)/nT;
              put(za,zb,ya,ya+hh*P,D0,H1); for(let k=0;k<nT;k++){ const s0=ya+(hh+(k%mm))*P; put(za,zb,s0,s0+P,H1+k*t,H1+(k+1)*t); } put(za,zb,yb-rest-hh*P,yb,T1,D1); continue; } }
            put(za,zb,ya,yb,D0,D1); continue; }
          if(z.t==='b'&&z.per>0){ const P=z.per, m=Math.floor((yb-ya)/P), hh=m>=7?2:1; if(m-2*hh>=1){ const rest=(yb-ya)-m*P, H1=D0+hh*P*ky, T1=D1-(rest+hh*P)*ky, mm=m-2*hh, nT=Math.max(1,Math.round((T1-H1)/(P*ky))), t=(T1-H1)/nT;
              put(za,zb,ya,ya+hh*P,D0,H1);
              for(let k=0;k<nT;k++){ const s0=ya+(hh+(k%mm))*P; put(za,zb,s0,s0+P,H1+k*t,H1+(k+1)*t); if(MKS) MKS.push([za,zb,H1+k*t,'#f00']); } put(za,zb,yb-rest-hh*P,yb,T1,D1); if(MKS){ MKS.push([za,zb,T1,'#00f']); MKS.push([za,zb,D1,'#0a0']); MKS.push([za,zb,D0,'#0a0']); } continue; } }
          if(z.t==='b'){ put(za,zb,ya,yb,D0,D1); continue; }
          // the marks and notes beside the text keep their shape, each centred where its own line now is; the paper between is drawn taller
          const it=(z.it||[]).map(q=>{ const c=(q[0]+q[1])/2, T=Fy(c); return [q[0],q[1],T-(c-q[0])*ky,T+(q[1]-c)*ky]; });
          for(let k=0;k<it.length;k++){ const lo=k?it[k-1][3]:D0; if(it[k][2]<lo){ const d=lo-it[k][2]; it[k][2]+=d; it[k][3]+=d; } }
          for(let k=it.length-1;k>=0;k--){ const hi=k<it.length-1?it[k+1][2]:D1; if(it[k][3]>hi){ const d=it[k][3]-hi; it[k][2]-=d; it[k][3]-=d; } }
          if(it.some((q,k)=>q[2]<(k?it[k-1][3]:D0)-0.5)){ for(const s of L) put(za,zb,s[0],s[1],s[2],s[3]); continue; }
          let ps=ya, pd=D0; for(const q of it){ put(za,zb,ps,q[0],pd,q[2]); put(za,zb,q[0],q[1],q[2],q[3]); ps=q[1]; pd=q[3]; } put(za,zb,ps,yb,pd,D1); } }
      else if(xi[0]>cL||xi[1]<cR){ for(const s of L){ put(cL,xi[0],s[0],s[1],s[2],s[3]); put(xi[1],cR,s[0],s[1],s[2],s[3]); } }
      if(MKS) for(const q of MKS){ x.fillStyle=q[3]; x.fillRect(DX(q[0]),q[2]*r-1,DX(q[1])-DX(q[0]),2); }
    }catch(e){ off(mp,'draw '+e.message); return; }
    if(pg){ pg.style.marginTop='0px'; const t=wl.getBoundingClientRect().top; const d=top-t; if(Math.abs(d)>0.5) pg.style.marginTop=d+'px'; }
    M={mp,wl,L,cx0,cw,kx,ox}; B.classList.add('filled'); window.scrollTo(0,0); say('v19 ok '+(Z?'zones '+Z.map(z=>z.t+(z.t==='b'?Math.round(z.per*SH)+'c'+(z.c||0).toFixed(2):(z.it||[]).length)+'['+Math.round(z.x0*1000)+'-'+Math.round(z.x1*1000)+']').join(','):'nozones')+' gaps '+gs.length+'/'+A.gaps.length+' lines '+nl.join('')+' each '+each.toFixed(1)+' E '+E.toFixed(0)+' bw '+bw.toFixed(3)+' rf '+rf.toFixed(3)+' src '+src.tagName);
    marks(); }
  // the marks on the page (heard words, hidden text, the chosen ayah), copied to the same places
  function marks(){ if(!M||M.mp!==$('mp')) return; const ov=$('pov'), im=$('pimg'), mo=M.wl.querySelector('.ov'); if(!ov||!im||!mo) return;
    mo.className=ov.className; const R=im.getBoundingClientRect(); if(!R.width||!R.height){ mo.innerHTML=''; return; }
    const fr=document.createDocumentFragment();
    for(const e of ov.children){ if(e.tagName==='CANVAS') continue; const q=e.getBoundingClientRect(); if(!q.width&&!q.height) continue;
      const fx0=(q.left-R.left)/R.width, fx1=(q.right-R.left)/R.width, fy0=(q.top-R.top)/R.height, fy1=(q.bottom-R.top)/R.height;
      const c=e.cloneNode(true); c.removeAttribute('id'); const X0=M.ox+(fx0-M.cx0)*M.kx, X1=M.ox+(fx1-M.cx0)*M.kx, Y0=fwd(M.L,fy0), Y1=fwd(M.L,fy1);
      c.style.left=X0+'px'; c.style.top=Y0+'px'; c.style.width=Math.max(0,X1-X0)+'px'; c.style.height=Math.max(0,Y1-Y0)+'px'; c.style.right='auto'; c.style.bottom='auto'; fr.appendChild(c); }
    mo.replaceChildren(fr); }
  // a touch on the page drawn here means this place on the page underneath
  window.FILLEV=ev=>{ if(!M||M.mp!==$('mp')||!M.wl.isConnected) return ev; const im=$('pimg'); if(!im) return ev; const w=M.wl.getBoundingClientRect(), R=im.getBoundingClientRect();
    const lx=ev.clientX-w.left, ly=ev.clientY-w.top; if(lx<0||ly<0||lx>w.width||ly>w.height) return ev;
    const fx=M.cx0+(lx-M.ox)/M.kx, fy=inv(M.L,ly); return {clientX:R.left+fx*R.width,clientY:R.top+fy*R.height,target:ev.target}; };
  const sched=()=>{ if(!raf) raf=requestAnimationFrame(fill); };
  window.FILL=sched;
  document.addEventListener('load',e=>{ const t=e.target; if(t&&t.tagName==='IMG'&&(t.id==='pimg'||t.classList.contains('plo'))) sched(); },true);
  const pg=$('page'); if(pg) new MutationObserver(sched).observe(pg,{childList:true});
  new MutationObserver(sched).observe(B,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',()=>setTimeout(sched,200));
  sched();
})();
