// مُصحِّح التلاوة — قارئ مصاحف المكتبة صفحةً صفحة.
// Each library mushaf is a scan on the Internet Archive (linked, never copied). Its pictures are numbered from the
// cover, so data/mushafs.json keeps for each one the number of the picture that holds page 1 of the Madinah mushaf
// (checked by eye on pages 1, 2, 50, 100, 200, 300, 400, 500, 600 and 604). The reader then shows the mushaf as its
// 604 pages: the same page number, surah, juz and hizb as the main mushaf, السابقة on the right, التالية on the left.
// Pictures come from the archive's own page service; in the Android app a mushaf saved on the phone is read from the
// saved PDF instead (PDF page = picture + 1), so it works without a connection.
(function(){
  const $=id=>document.getElementById(id);
  const ARN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const X=()=>window.MushafCtx||{}; const gD=()=>{ try{ return X().D(); }catch(e){ return null; } };
  const JUZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
  const PJ='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
  let M=null, LD=null;
  async function data(){ if(!M){ try{ M=(await (await fetch('data/mushafs.json?v=2')).json()).items; }catch(e){ M={}; } } return M; }
  async function lib(){ if(!LD){ try{ LD=await (await fetch('data/library.json?v=5')).json(); }catch(e){ LD={}; } } return LD; }
  function has(id){ return !!(M&&M[id]); }

  // ---------- the window ----------
  const css=document.createElement('style');
  css.textContent=`#mrD{position:fixed;inset:0;z-index:62;background:#fff;display:none;flex-direction:column;color:#1d2b24}#mrD.on{display:flex}#mrD [hidden]{display:none!important}
#mrD .mh{display:flex;gap:8px;align-items:center;padding:6px 8px;border-bottom:1px solid #e3e0d6;background:#fbfaf6}#mrD .mh b{flex:1;font-size:15px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mrD .b{font:inherit;font-size:15px;padding:7px 12px;border:1px solid #cfd8d2;border-radius:10px;background:#fff;color:#0F6B4A;cursor:pointer;min-height:40px}#mrD .b:disabled{opacity:.4}
#mrD .mi{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;padding:4px 8px;font-size:14px;color:#0F6B4A;border-bottom:1px solid #f0ede4}#mrD .mi i{color:#b9b3a3;font-style:normal}
#mrD .mv{flex:1;overflow:auto;display:flex;align-items:flex-start;justify-content:center;background:#fff;touch-action:pan-y pinch-zoom;position:relative}
#mrD .mv img,#mrD .mv canvas{display:block;max-width:100%;max-height:100%;height:auto;margin:0 auto;object-fit:contain;user-select:none;-webkit-user-drag:none}
#mrD .mv.zoom{display:block;touch-action:pan-x pan-y pinch-zoom}#mrD .mv.zoom img,#mrD .mv.zoom canvas{max-width:none;max-height:none;width:200%}
#mrD .ms{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px;color:#34443b;pointer-events:none;padding:0 18px;text-align:center;line-height:1.7}
#mrD .mb{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 8px calc(6px + env(safe-area-inset-bottom));border-top:1px solid #e3e0d6;background:#fbfaf6}
#mrD .mb .pn{flex:1;text-align:center;font-size:16px;font-weight:600}
#mrJ{border:1px solid #cfd8d2;border-radius:14px;padding:14px;max-width:420px;width:92vw;background:#fff;color:#1d2b24}#mrJ::backdrop{background:rgba(0,0,0,.25)}
#mrJ label{display:block;margin:10px 0 4px;font-size:14px;color:#0F6B4A}#mrJ select,#mrJ input{font:inherit;font-size:16px;width:100%;padding:8px;border:1px solid #cfd8d2;border-radius:10px;background:#fff}
#mrJ .r{display:flex;gap:8px;margin-top:12px}#mrJ .r button{flex:1}`;
  document.head.appendChild(css);
  const W=document.createElement('div'); W.id='mrD'; W.setAttribute('role','dialog'); W.setAttribute('aria-label','قارئ المصحف'); W.dir='rtl';
  W.innerHTML='<div class="mh"><button class="b" id="mrX">✕ إغلاق</button><b id="mrT"></b><button class="b" id="mrF" title="الملف كاملًا بمقدمته وملاحقه">الملف كاملًا</button></div>'
   +'<div class="mi" id="mrI"></div><div class="mv" id="mrV"><div class="ms" id="mrS"></div></div>'
   +'<div class="mb"><button class="b" id="mrP">‹ السابقة</button><button class="b pn" id="mrN" aria-label="انتقل إلى صفحة أو سورة أو جزء"></button><button class="b" id="mrZ" aria-label="تكبير">🔍</button><button class="b" id="mrG">التالية ›</button></div>';
  document.body.appendChild(W);
  const J=document.createElement('dialog'); J.id='mrJ'; J.dir='rtl';
  J.innerHTML='<b style="font-size:17px;color:#0F6B4A">انتقل إلى</b><label for="mrJp">رقم الصفحة (١–٦٠٤)</label><input id="mrJp" type="number" min="1" max="604" inputmode="numeric">'
   +'<label for="mrJs">السورة</label><select id="mrJs"></select><label for="mrJj">الجزء</label><select id="mrJj"></select>'
   +'<div class="r"><button class="b" id="mrJgo">انتقل</button><button class="b" id="mrJx">إلغاء</button></div>';
  document.body.appendChild(J);

  const PDC=new Map(), IMC=new Map(), PERF=/[?&]perf=1/.test(location.search); let T0=0;
  let cur=null, item='', book='', pg=1, title='', fallback=null, tok=0, pdf=null, pdfKey='', ownB=null;
  const leaf=p=>{ let o=cur.off; if(cur.seg) for(const [a,b] of cur.seg){ if(p>=a) o=b; } return o==null?null:p+o; };
  const pad4=n=>String(n).padStart(4,'0');
  const width=()=>{ const dpr=Math.min(window.devicePixelRatio||1,3); const want=Math.ceil(Math.max(innerWidth,innerHeight*0.72)*dpr/200)*200; return Math.max(800,Math.min(cur.w||2400,want)); };
  function url(p,w){ const n=leaf(p); if(n==null) return '';
    if(cur.iiif){ const st=cur.iiif; return 'https://iiif.archive.org/image/iiif/2/'+encodeURIComponent(item+'/'+st+'_jp2.zip/'+st+'_jp2/'+st+'_'+pad4(n)+'.jp2')+'/full/'+Math.min(w||width(),2000)+',/0/default.jpg'; }
    return 'https://archive.org/download/'+item+(cur.doc?'/'+encodeURIComponent(cur.doc):'')+'/page/n'+n+'_w'+(w||width())+'.jpg'; }

  // where the page is: the same line as the main mushaf
  function where(p){ let s='', j=1; while(j<30&&JUZ[j]<=p) j++;
    try{ const d=gD(); const a=d&&X().ayahsOfPage(p)[0]; if(a) s='سورة '+d.names[a.s-1]; }catch(e){}
    let hz=0; try{ hz=X().hizbOf(p); }catch(e){}
    return (s?'<span>'+escH(s)+'</span><i>·</i>':'')+'<span>الجزء '+ARN(j)+'</span>'+(hz?'<i>·</i><span>الحزب '+ARN(hz)+'</span>':'')+'<i>·</i><span>صفحة '+ARN(p)+'</span>'; }

  // ---------- a saved copy on the phone (Android app) ----------
  function savedKey(){ const L=window.MusahhihLib; if(!L||!LD) return ''; const all=LD[item]||[]; const f=book?all.find(x=>x[0]===book+'.pdf'):(all.length===1?all[0]:null); if(!f) return '';
    const k='f'+f[1]; try{ const s=JSON.parse(L.status(JSON.stringify([k]))); return s[k]&&s[k].s==='done'?k:''; }catch(e){ return ''; } }
  let PJS=null; async function pdfjs(){ if(PJS) return PJS; const m=await import(PJ+'pdf.min.mjs'); try{ const code=await (await fetch(PJ+'pdf.worker.min.mjs')).text(); m.GlobalWorkerOptions.workerPort=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})),{type:'module'}); }catch(e){ m.GlobalWorkerOptions.workerSrc=PJ+'pdf.worker.min.mjs'; } return PJS=m; }
  async function drawPdf(p,my){ const k=pdfKey; if(!pdf){ const pj=await pdfjs(); pdf=ownB&&window.OwnLib?await window.OwnLib.doc(pj,ownB):await pj.getDocument({url:new URL('__lib/'+k+'.pdf',document.baseURI).href,rangeChunkSize:1<<19,disableAutoFetch:true,disableStream:true,isEvalSupported:false}).promise; }
    if(leaf(p)==null) throw new Error('missing'); const n=leaf(p)+1; if(n<1||n>pdf.numPages) throw new Error('page'); const pp=await pdf.getPage(n); const v0=pp.getViewport({scale:1});
    const V=$('mrV'), dpr=Math.min(window.devicePixelRatio||1,3), zoom=V.classList.contains('zoom')?2:1; let sc=Math.min(V.clientWidth*zoom*dpr/v0.width,(V.clientHeight||innerHeight)*zoom*dpr/v0.height); if(zoom>1) sc=V.clientWidth*zoom*dpr/v0.width; sc=Math.min(sc,Math.sqrt(16e6/(v0.width*v0.height)));
    const zk=zoom+':'+V.clientWidth+':'+p, pre=PDC.get(zk); let c;
    if(pre){ PDC.delete(zk); c=await pre; }
    if(!c){ const vp=pp.getViewport({scale:sc}); c=document.createElement('canvas'); c.width=Math.floor(vp.width); c.height=Math.floor(vp.height); await pp.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; }
    if(my!==tok){ c.width=c.height=0; return; }
    // the pages around are drawn now, one after another, so the next turn finds its page ready
    setTimeout(()=>{ if(my!==tok) return; (async()=>{ for(const q of [p+1,p-1,p+2,p+3,p-2]){ if(my!==tok) return; const z2=zoom+':'+V.clientWidth+':'+q; if(PDC.has(z2)||q<1||q>604||leaf(q)==null) continue;
      const m=leaf(q)+1; if(m<1||m>pdf.numPages) continue; const pr=(async()=>{ const g=await pdf.getPage(m), w0=g.getViewport({scale:1}); let s2=Math.min(V.clientWidth*zoom*dpr/w0.width,(V.clientHeight||innerHeight)*zoom*dpr/w0.height); if(zoom>1) s2=V.clientWidth*zoom*dpr/w0.width; s2=Math.min(s2,Math.sqrt(16e6/(w0.width*w0.height))); const v2=g.getViewport({scale:s2}), cc=document.createElement('canvas'); cc.width=Math.floor(v2.width); cc.height=Math.floor(v2.height); await g.render({canvasContext:cc.getContext('2d',{alpha:false}),viewport:v2}).promise; return cc; })().catch(()=>null);
      PDC.set(z2,pr); await pr; }
      for(const k of [...PDC.keys()]){ const q=+k.split(':')[2]; if(Math.abs(q-pg)>3){ PDC.get(k).then(cc=>{ if(cc){ cc.width=cc.height=0; } }); PDC.delete(k); } } })(); },60);
    c.style.width=zoom>1?'200%':''; c.style.maxHeight=zoom>1?'none':((V.clientHeight||innerHeight)+'px'); const old=V.querySelector('canvas,img'); if(old) old.remove(); V.insertBefore(c,$('mrS')); $('mrS').textContent='';  words(p,c,my); perf(p); }
  function perf(p){ if(!PERF) return; let b=document.getElementById('mrPerf'); if(!b){ b=document.createElement('div'); b.id='mrPerf'; b.style.cssText='position:fixed;left:0;bottom:0;z-index:99;background:#fff;font:12px monospace;padding:2px 6px'; document.body.appendChild(b); } b.textContent='reader p'+p+' shown in '+Math.round(performance.now()-T0)+' ms'; }

  // ---------- every word of the page: a tap opens the word panel, a long press its meaning (wordmap.js reads the page itself) ----------
  let WM=null, WMU=null, WMP=0;
  function words(p,el,my){ WM=null; WMU=null; WMP=p; const C=X(); if(!window.WordMap||!C.lay||!C.lay(p)) return; const n=leaf(p); if(n==null) return;
    const key=item+(book?'/'+book:'')+':'+n, o={key,tag:C.riwKey?C.riwKey():'',lines:C.lay(p),idx:C.idxNow(),mark:C.mark?C.mark(C.lay(p)):[]};
    const go=r=>{ if(my!==tok||!r) return; if(!r.err) WM=r; else if(r.r) WMU=r.r; };
    if(el.tagName==='CANVAS'){ WordMap.page(Object.assign(o,{urls:[]})).then(r=>{ if(r&&!r.err) return go(r); return createImageBitmap(el).then(b=>WordMap.page(Object.assign(o,{bmp:b}))).then(go); }).catch(()=>{}); return; }
    o.urls=cur.iiif?[url(p,1000)]:[]; if(!cur.iiif) o.arch=[item,n,cur.doc||'']; WordMap.page(o).then(go).catch(()=>{}); }
  function wordAt(e){ const V=$('mrV'), el=V.querySelector('img,canvas'); if(!WM||!el||WMP!==pg) return null; const r=el.getBoundingClientRect(), Wn=el.naturalWidth||el.width, Hn=el.naturalHeight||el.height;
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) return null; return WordMap.hit(WM,Wn,Hn,(e.clientX-r.left)/r.width*Wn,(e.clientY-r.top)/r.height*Hn); }
  // a page not read with confidence (or not read yet): the words of the line under the finger to pick from, never a wrong word
  function pick(e,hold){ const C=X(), V=$('mrV'), el=V.querySelector('img,canvas'); if(WM&&WMP===pg) return false; if(!el||!C.lay||!C.lay(pg)||!window.MushafPick||leaf(pg)==null) return false; const r=el.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) return false; return window.MushafPick(pg,(e.clientY-r.top)/r.height,e.clientX,e.clientY,hold,WMP===pg?WMU:null); }
  (()=>{ const V=$('mrV'); let t=null, t2=null, x0=0, y0=0, held=0, down=0;
    const stop=()=>{ clearTimeout(t); t=null; clearTimeout(t2); t2=null; };
    V.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'&&e.button!==0) return; x0=e.clientX; y0=e.clientY; down=Date.now(); held=0; stop(); const ev={clientX:x0,clientY:y0};
      t=setTimeout(()=>{ t=null; if(pick(ev,true)){ held=1; return; } const o=wordAt(ev); if(o&&o.w>=0&&window.MushafWord){ held=1; window.MushafWord(o.k,o.w,x0,y0,true);
        t2=setTimeout(()=>{ t2=null; const b=document.getElementById('gbub'); if(b) b.hidden=true; window.MushafWord(o.k,o.w,x0,y0,false); },550); } },250); });   // held on: the whole ayah's panel
    V.addEventListener('pointermove',e=>{ if((t||t2)&&Math.hypot(e.clientX-x0,e.clientY-y0)>8) stop(); });
    V.addEventListener('pointercancel',stop);
    V.addEventListener('pointerup',e=>{ stop(); if(held||Math.hypot(e.clientX-x0,e.clientY-y0)>8||Date.now()-down>600) return; if(pick(e,false)) return; const o=wordAt(e); if(o&&window.MushafWord) window.MushafWord(o.k,o.w,e.clientX,e.clientY,false); });
    V.addEventListener('contextmenu',e=>{ const C=X(); if(WM||(C.lay&&C.lay(pg))) e.preventDefault(); }); })();

  // ---------- one page ----------
  function show(p,how){ p=Math.max(1,Math.min(604,p|0)); pg=p; const my=++tok; try{ localStorage.setItem('mus.lib.'+item+(book?'/'+book:''),p); }catch(e){}
    $('mrI').innerHTML=where(p); let tw=0; const wt=()=>{ if(my!==tok) return; const ok=!!gD(); if(ok) $('mrI').innerHTML=where(p); else if(++tw<40) setTimeout(wt,700); }; wt(); $('mrN').textContent='صفحة '+ARN(p)+' من ٦٠٤'; $('mrP').disabled=p<=1; $('mrG').disabled=p>=604;
    const V=$('mrV'); V.scrollTop=0; V.scrollLeft=0;
    if(leaf(p)==null){ const o=V.querySelector('img,canvas'); if(o) o.remove(); $('mrS').textContent='هذه الصفحة ساقطة من النسخة المصوَّرة المرفوعة لهذا المصحف، فلا تُعرض. انتقل إلى «التالية» أو «السابقة».'; return; }
    T0=performance.now();
    if(pdfKey){ $('mrS').textContent=''; drawPdf(p,my).catch(()=>{ if(my!==tok) return; pdfKey=''; show(p); }); return; }
    // the page on the screen stays until the new one is decoded and ready, so a turn never shows an empty box or a loading line;
    // pages around are fetched and decoded ahead (his ask Dec 21: «يفتح في 0.0001 ثانية مش يكتب جار التحميل»)
    $('mrS').textContent='';
    const put=im=>{ if(my!==tok) return; im.dataset.u=im.dataset.u||url(p); const old=V.querySelector('img,canvas'); if(old){ old.remove(); if(old.tagName==='IMG'&&old.dataset.u&&old.complete&&old.naturalWidth) IMC.set(old.dataset.u,Promise.resolve(old)); } im.style.maxHeight=V.classList.contains('zoom')?'none':(V.clientHeight+'px'); V.insertBefore(im,$('mrS')); $('mrS').textContent=''; words(p,im,my); perf(p);
      for(const q of [p+1,p-1,p+2,p+3,p-2]) if(q>=1&&q<=604&&leaf(q)!=null&&!IMC.has(url(q))){ const n=new Image(); n.decoding='async'; n.alt='صفحة '+ARN(q); n.dataset.u=url(q); n.src=url(q); IMC.set(url(q),n.decode().then(()=>n).catch(()=>null)); }
      for(const k of [...IMC.keys()]){ if(![p-2,p-1,p+1,p+2,p+3].some(q=>url(q)===k)) IMC.delete(k); } };
    const ready=IMC.get(url(p)); if(ready){ IMC.delete(url(p)); ready.then(n=>{ if(my!==tok) return; if(n) put(n); else show(p); }); return; }
    const im=new Image(); im.decoding='async'; im.alt='صفحة '+ARN(p); let tries=0;
    im.onload=()=>{ if(my!==tok) return; im.decode().catch(()=>{}).then(()=>put(im)); };
    im.onerror=()=>{ if(my!==tok) return; if(++tries<3){ setTimeout(()=>{ if(my===tok) im.src=url(p)+(cur.iiif?'':'?r='+tries); },900*tries); return; }
      $('mrS').innerHTML=''; $('mrS').textContent=navigator.onLine?'تعذَّر تحميل هذه الصفحة من أرشيف الإنترنت. اضغط «التالية» أو «السابقة» ثم ارجع إليها، أو افتح «الملف كاملًا».':'لا يوجد اتصال، وهذه الصفحة لم تُحفظ على جهازك بعد.'; };
    im.src=url(p); }

  function close(){ W.classList.remove('on'); ++tok; IMC.clear(); PDC.forEach(pr=>pr.then(cc=>{ if(cc) cc.width=cc.height=0; })); PDC.clear(); if(pdf){ try{ pdf.destroy(); }catch(e){} pdf=null; } const V=$('mrV'); V.classList.remove('zoom'); const o=V.querySelector('img,canvas'); if(o) o.remove(); if(window.MushafReaderOnClose) try{ window.MushafReaderOnClose(); }catch(e){} }
  $('mrX').onclick=close;
  $('mrF').onclick=()=>{ const f=fallback; close(); if(f) f(); };
  $('mrP').onclick=()=>show(pg-1); $('mrG').onclick=()=>show(pg+1);
  $('mrZ').onclick=()=>{ const V=$('mrV'); V.classList.toggle('zoom'); $('mrZ').textContent=V.classList.contains('zoom')?'↺':'🔍'; const o=V.querySelector('img'); if(o){ o.style.maxHeight=V.classList.contains('zoom')?'none':(V.clientHeight+'px'); if(V.classList.contains('zoom')){ const big=new Image(); big.onload=()=>{ if(o.isConnected) o.src=big.src; }; const u=url(pg,Math.min(cur.w||3000,3000)); if(u) big.src=u; V.scrollLeft=(V.scrollWidth-V.clientWidth)/2*-1; } } else if(pdfKey) show(pg); };
  // swipe like the main mushaf: drag to the right for the next page, to the left for the previous one
  (()=>{ let x0=null,y0=0,t0=0; const V=$('mrV');
    V.addEventListener('pointerdown',e=>{ if(V.classList.contains('zoom')||(e.pointerType==='mouse'&&e.button!==0)) return; x0=e.clientX; y0=e.clientY; t0=Date.now(); });
    V.addEventListener('pointerup',e=>{ if(x0==null) return; const dx=e.clientX-x0, dy=e.clientY-y0; x0=null; if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&Date.now()-t0<900) show(pg+(dx>0?1:-1)); });
    V.addEventListener('pointercancel',()=>{ x0=null; });
    document.addEventListener('keydown',e=>{ if(!W.classList.contains('on')||J.open) return; if(e.key==='ArrowLeft') show(pg+1); else if(e.key==='ArrowRight') show(pg-1); else if(e.key==='Escape') close(); }); })();
  window.addEventListener('resize',()=>{ if(!W.classList.contains('on')) return; const V=$('mrV'), o=V.querySelector('img,canvas'); if(o&&!V.classList.contains('zoom')) o.style.maxHeight=V.clientHeight+'px'; });

  // ---------- go to a page, a surah or a juz ----------
  function surahStarts(){ const out=[]; try{ if(gD()) for(let p=1;p<=604;p++) X().ayahsOfPage(p).forEach(a=>{ if(a.a===1&&!out[a.s]) out[a.s]=p; }); }catch(e){} return out; }
  $('mrN').onclick=()=>{ const ss=surahStarts(); let names=[]; try{ names=gD().names||[]; }catch(e){}
    $('mrJs').innerHTML='<option value="">—</option>'+names.map((n,i)=>ss[i+1]?'<option value="'+ss[i+1]+'">'+ARN(i+1)+'. '+escH(n)+' (صفحة '+ARN(ss[i+1])+')</option>':'').join('');
    $('mrJj').innerHTML='<option value="">—</option>'+JUZ.map((p,i)=>'<option value="'+p+'">الجزء '+ARN(i+1)+' (صفحة '+ARN(p)+')</option>').join('');
    $('mrJp').value=pg; try{ J.showModal(); }catch(e){ J.setAttribute('open',''); } };
  $('mrJs').onchange=()=>{ if($('mrJs').value) $('mrJp').value=$('mrJs').value; }; $('mrJj').onchange=()=>{ if($('mrJj').value) $('mrJp').value=$('mrJj').value; };
  $('mrJgo').onclick=()=>{ const v=parseInt(String($('mrJp').value).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)),10); J.close(); if(v>=1&&v<=604) show(v); };
  $('mrJx').onclick=()=>J.close(); $('mrJp').onkeydown=e=>{ if(e.key==='Enter') $('mrJgo').click(); };

  // id: "archive item" or "item/book"; t: title; fb: how to open the whole file (the old viewer); start: page to open at
  async function open(id,t,fb,start){ await data(); await lib(); cur=M[id]; if(!cur) return false; [item,book]=id.split('/'); book=book||''; title=t; fallback=fb;
    $('mrT').textContent=t; W.classList.add('on'); $('mrZ').textContent='🔍'; $('mrV').classList.remove('zoom');
    if(pdf){ try{ pdf.destroy(); }catch(e){} pdf=null; } ownB=window.OwnLib?await window.OwnLib.get('u:'+id):null; pdfKey=ownB?'own':savedKey(); // his own copy (picked once in the book window) is drawn at the file's own resolution
    let p=start|0;                                                   // the same page as the main mushaf, to compare readings at once
    if(!p){ try{ p=+localStorage.getItem('mus.page')||X().page()||0; }catch(e){} } if(!p){ try{ p=+localStorage.getItem('mus.lib.'+id)||1; }catch(e){ p=1; } }
    show(p||1); return true; }
  window.MushafReader={open,has,ready:data};
  data();
})();
