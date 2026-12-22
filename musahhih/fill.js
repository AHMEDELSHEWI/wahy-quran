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
(()=>{ if(/[?&]nowarp=1/.test(location.search)||!/[?&]fill=1/.test(location.search)) return;   /* TEST GATE */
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
    // per row: ink inside the box, and how many pixels differ from the row above
    const ink=new Int32Array(h), dif=new Int32Array(h);
    for(let y=y0;y<=y1;y++){ let n=0,f=0; const o=y*w; for(let x=x0;x<=x1;x++){ n+=D[o+x]; if(y>y0&&D[o+x]!==D[o-w+x]) f++; } ink[y]=n; dif[y]=f; }
    const bw=x1-x0+1, tol=2+Math.round(bw*0.004), R=Math.max(6,Math.round(h*0.05)), ok=new Uint8Array(h);
    for(let y=y0+1;y<y1;y++){ if(dif[y]>tol||dif[y+1]>tol) continue; let mn=1e9; for(let k=Math.max(y0,y-R);k<=Math.min(y1,y+R);k++) if(ink[k]<mn) mn=ink[k]; if(ink[y]<=mn+tol) ok[y]=1; }
    // runs of such rows, a row kept off each end so a faint tip of a mark is never drawn taller
    const gaps=[]; for(let y=y0+1;y<y1;){ if(!ok[y]){ y++; continue; } let e=y; while(e+1<y1&&ok[e+1]) e++; if(e-y>=3) gaps.push([(y+1)/h,e/h]); y=e+1; }
    return {fx0:x0/w,fx1:(x1+1)/w,fy0:y0/h,fy1:(y1+1)/h,gaps}; }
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
    const gs=A.gaps.filter(g=>g[0]>fy0&&g[1]<fy1); let E=Hd-Hs, L=[], y=0, f=fy0;
    const segs=[]; { let a=fy0; for(const g of gs){ segs.push(g[0]-a); a=g[1]; } segs.push(fy1-a); }
    const med=(segs.slice().sort((p,q)=>p-q)[segs.length>>1]||0)*ky, each=gs.length>=4&&E>2?Math.min(E/gs.length,med*1.5):0, oy=Math.max(0,Math.round((E-each*gs.length)/2));
    y=oy; for(const g of gs){ if(g[0]>f){ L.push([f,g[0],y,y+(g[0]-f)*ky]); y+=(g[0]-f)*ky; } L.push([g[0],g[1],y,y+(g[1]-g[0])*ky+each,1]); y+=(g[1]-g[0])*ky+each; f=g[1]; }
    L.push([f,fy1,y,y+(fy1-f)*ky]);
    // drawing
    const cv=wl.querySelector('canvas.wcv'), r=DPR(); wl.style.width=Wd+'px'; wl.style.height=Hd+'px';
    if(cv.width!==Math.round(Wd*r)||cv.height!==Math.round(Hd*r)){ cv.width=Math.round(Wd*r); cv.height=Math.round(Hd*r); cv.style.width=Wd+'px'; cv.style.height=Hd+'px'; }
    const x=cv.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.fillStyle='#fff'; x.fillRect(0,0,cv.width,cv.height); x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high';
    const sx=cx0*SW, sw=cw*SW;
    for(const s of L){ const sy=s[0]*SH, sh=(s[1]-s[0])*SH; if(sh<=0) continue; const dy=s[2]*r, dh=(s[3]-s[2])*r;
      try{ if(s[4]){ const m=sy+sh/2; x.drawImage(src,sx,Math.floor(m),sw,1,ox*r,Math.floor(dy),dw*r,Math.ceil(dh)+1); } else x.drawImage(src,sx,sy,sw,sh,ox*r,dy,dw*r,dh); }catch(e){ off(mp); return; } }
    if(pg){ pg.style.marginTop='0px'; const t=wl.getBoundingClientRect().top; const d=top-t; if(Math.abs(d)>0.5) pg.style.marginTop=d+'px'; }
    M={mp,wl,L,cx0,cw,kx,ox}; B.classList.add('filled'); window.scrollTo(0,0); say('ok gaps '+gs.length+'/'+A.gaps.length+' each '+each.toFixed(1)+' E '+E.toFixed(0)+' bw '+bw.toFixed(3)+' rf '+rf.toFixed(3)+' src '+src.tagName);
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
