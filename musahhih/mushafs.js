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
  const PJ='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/'+(Promise.withResolvers&&URL.parse?'':'legacy/')+'build/';
  let M=null, LD=null;
  async function data(){ if(!M){ try{ M=(await (await fetch('data/mushafs.json?v=7')).json()).items; }catch(e){ M={}; } } return M; }
  async function lib(){ if(!LD){ try{ LD=await (await fetch('data/library.json?v=9')).json(); }catch(e){ LD={}; } } return LD; }
  function has(id){ return !!(M&&M[id]); }

  // ---------- the window ----------
  const css=document.createElement('style');
  css.textContent=`#mrD{position:fixed;inset:0;z-index:62;background:#fff;display:none;flex-direction:column;color:#1d2b24}#mrD.on{display:flex;overflow:hidden}#mrD [hidden]{display:none!important}
#mrD .mh{display:flex;gap:8px;align-items:center;padding:6px 8px;border-bottom:1px solid #e3e0d6;background:#fbfaf6}#mrD .mh b{flex:1;font-size:15px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mrD .b{font:inherit;font-size:15px;padding:7px 12px;border:1px solid #cfd8d2;border-radius:10px;background:#fff;color:#0F6B4A;cursor:pointer;min-height:40px}#mrD .b:disabled{opacity:.4}
#mrD .mi{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;padding:4px 8px;font-size:14px;color:#0F6B4A;border-bottom:1px solid #f0ede4}#mrD .mi i{color:#b9b3a3;font-style:normal}
#mrD .mv{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;background:#fff;touch-action:pan-y pinch-zoom;position:relative}
#mrD .mv img,#mrD .mv canvas{display:block;max-width:100%;max-height:100%;height:auto;margin:0 auto;object-fit:contain;user-select:none;-webkit-user-drag:none}
#mrD .mv{direction:ltr}#mrD .ms{direction:rtl}#mrD .mv.turning img,#mrD .mv.turning canvas{visibility:hidden}
#mrD .mv.zoom{display:block;touch-action:pan-x pan-y}#mrD .mv.zoom img,#mrD .mv.zoom canvas{max-width:none;max-height:none;margin:0}
#mrD .ms{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px;color:#34443b;pointer-events:none;padding:0 18px;text-align:center;line-height:1.7}
#mrD .mb{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 8px calc(6px + env(safe-area-inset-bottom));border-top:1px solid #e3e0d6;background:#fbfaf6}
#mrD .mv canvas.hmc{position:absolute;max-width:none;max-height:none!important;margin:0;pointer-events:none}#mrY{position:absolute;left:50%;transform:translateX(-50%);bottom:120px;background:#fff;border:1px solid #cfd8d2;border-radius:10px;padding:8px 14px;font-size:15px;z-index:4;white-space:nowrap}
#mrD .mb .pn{flex:1;text-align:center;font-size:15px;font-weight:600}
/* every button in one place at the bottom (his words Dec 24 2026 «خلي الاختيارات كلها قريبة من بعض»): the page line, the slider, then two small rows */
#mrD .mbx{position:absolute;left:0;right:0;bottom:0;z-index:3;background:#fff;border-top:1px solid #dfe9e2;border-radius:14px 14px 0 0;box-shadow:0 -2px 10px rgba(0,0,0,.06);padding:2px 6px calc(3px + env(safe-area-inset-bottom))}
#mrD .mbx .mi{border:0;padding:2px 4px;font-size:14px;line-height:22px;flex-wrap:nowrap;white-space:nowrap}#mrD .mbx .mi{display:none}#mrD .mbx .mh,#mrD .mbx .mb{border:0;background:none;padding:2px 0;gap:5px;flex-wrap:nowrap}
#mrD .mbx .mh{padding-top:32px}#mrD .mbx .b{min-height:36px;height:36px;padding:0 9px;font-size:14px;white-space:nowrap}#mrD .mbx .mh b{text-align:center;font-size:14px}#mrD .mbx .hb{flex:none}
#mrD:not(.bars) .mbx{visibility:hidden}
#mrD .mv{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 44px)}
#mrJ{border:1px solid #cfd8d2;border-radius:14px;padding:14px;max-width:420px;width:92vw;background:#fff;color:#1d2b24}#mrJ::backdrop{background:rgba(0,0,0,.25)}
#mrJ label{display:block;margin:10px 0 4px;font-size:14px;color:#0F6B4A}#mrJ select,#mrJ input{font:inherit;font-size:16px;width:100%;padding:8px;border:1px solid #cfd8d2;border-radius:10px;background:#fff}
#mrJm{margin-top:6px;font-size:14px;color:#a33}#mrRe{pointer-events:auto;margin-top:10px}#mrJ .r{display:flex;gap:8px;margin-top:12px}#mrJ .r button{flex:1}`;
  document.head.appendChild(css);
  const W=document.createElement('div'); W.id='mrD'; W.setAttribute('role','dialog'); W.setAttribute('aria-label','قارئ المصحف'); W.dir='rtl';
  W.innerHTML='<div class="mv" id="mrV"><div class="ms" id="mrS"></div></div><div class="mbx"><div class="mi" id="mrI"></div>'
   +'<div class="mh"><button class="b" id="mrX">✕ إغلاق</button><b id="mrT"></b><button class="b hb" id="mrH" hidden>إخفاء النص</button><button class="b" id="mrF" title="الملف كاملًا بمقدمته وملاحقه">الملف كاملًا</button></div>'
   +'<div class="mb"><button class="b" id="mrP">‹ السابقة</button><button class="b pn" id="mrN" aria-label="انتقل إلى صفحة أو سورة أو جزء"></button><button class="b" id="mrZ" aria-label="تكبير">'+Rmz.svg('find',null,22)+'</button><button class="b" id="mrG">التالية ›</button></div></div>';
  document.body.appendChild(W);
  const J=document.createElement('dialog'); J.id='mrJ'; J.setAttribute('aria-label','انتقل إلى صفحة'); J.dir='rtl';
  J.innerHTML='<b style="font-size:17px;color:#0F6B4A">انتقل إلى</b><label for="mrJp">رقم الصفحة (١–٦٠٤)</label><input id="mrJp" type="number" min="1" max="604" inputmode="numeric"><div id="mrJm" role="alert" hidden>اكتب رقم صفحة من ١ إلى ٦٠٤.</div>'
   +'<label for="mrJs">السورة</label><select id="mrJs"></select><label for="mrJj">الجزء</label><select id="mrJj"></select>'
   +'<div class="r"><button class="b" id="mrJgo">انتقل</button><button class="b" id="mrJx">إلغاء</button></div>';
  document.body.appendChild(J);

  const PDC=new Map(), IMC=new Map(), PERF=/[?&]perf=1/.test(location.search); let T0=0;
  // his ask (Dec 21): two fingers enlarge the small print (Kuwait, al-Shamil, al-Kamil, Dar al-Sahaba…); the size and the column stay
  // for that book from page to page, and the page is drawn again sharp at that size
  let Z=1, ZX=0.5; const ZK=()=>'mus.mrz.'+item+(book?'/'+book:'');
  const zload=()=>{ Z=1; ZX=0.5; try{ const o=JSON.parse(localStorage.getItem(ZK())||'null'); if(o&&o.z>1){ Z=Math.min(5,o.z); ZX=+o.x||0; } }catch(e){} };
  const zsave=()=>{ try{ if(Z>1) localStorage.setItem(ZK(),JSON.stringify({z:+Z.toFixed(2),x:+ZX.toFixed(3)})); else localStorage.removeItem(ZK()); }catch(e){} };
  function zfit(el){ const V=$('mrV'); if(!el) return; setTimeout(()=>{ const k=V.querySelector('.mbm'); if(k&&el.isConnected){ k.style.left=el.offsetLeft+'px'; k.style.top=el.offsetTop+'px'; k.style.width=el.offsetWidth+'px'; k.style.height=el.offsetHeight+'px'; } },0); V.classList.toggle('zoom',Z>1); if(Z>1){ el.style.width=(Z*100)+'%'; el.style.maxHeight='none'; } else { el.style.width=''; el.style.maxHeight=((V.clientHeight||innerHeight)-(parseFloat(getComputedStyle(V).paddingBottom)||0)-(parseFloat(getComputedStyle(V).paddingTop)||0))+'px'; } zbtn(); }
  function zbtn(){ const b=$('mrZ'); if(b){ if(Z>1) b.textContent='↺'; else b.innerHTML=Rmz.svg('find',null,22); b.setAttribute('aria-label',Z>1?'الحجم الأصلي':'تكبير'); } }
  function zpos(top){ const V=$('mrV'); if(Z<=1) return; V.scrollLeft=ZX*Math.max(0,V.scrollWidth-V.clientWidth); if(top) V.scrollTop=0; }
  function zkeep(){ const V=$('mrV'), m=V.scrollWidth-V.clientWidth; if(Z>1&&m>0) ZX=V.scrollLeft/m; }
  // a zoomed picture from the archive: its larger copy, as sharp as the scan itself
  function zsharp(im,p){ if(Z<=1||!im||im.tagName!=='IMG') return; const dpr=Math.min(window.devicePixelRatio||1,3), V=$('mrV'), need=Math.min(cur.w||3000,Math.ceil(V.clientWidth*Z*dpr/200)*200);
    if(im.naturalWidth>=need*0.9) return; if(!url(p,need)||im._big>=need) return; im._big=need; pimg(p,0,need).then(big=>{ if(im.isConnected&&pg===p&&big.naturalWidth>im.naturalWidth) im.src=big.src; }).catch(()=>{ im._big=0; }); }
  let cur=null, item='', book='', pg=1, title='', fallback=null, tok=0, pdfKey='', ownB=null, PARTS=false, BADP=new Set();
  const parts=()=>pdfKey==='parts', cid=()=>item+(book?'/'+book:''), mine=p=>{ const h=PARTS&&!BADP.has(p)&&MyBooks.find(cid(),p); return h||null; }, mk=p=>parts()?':'+mine(p).f.k:'';   // his own files of this book, one or many (myfiles.js): leaf p-1 stands for page p, whichever file holds it
  const leaf=p=>{ if(parts()) return mine(p)?p-1:null; let o=cur.off; if(cur.seg) for(const [a,b] of cur.seg){ if(p>=a) o=b; } return o==null?null:p+o; };
  const pad4=n=>String(n).padStart(4,'0');
  const width=()=>{ const dpr=Math.min(window.devicePixelRatio||1,3); const want=Math.ceil(Math.max(innerWidth,innerHeight*0.72)*dpr/200)*200; return Math.max(800,Math.min(cur.w||2400,want)); };
  function url(p,w){ const n=leaf(p); if(n==null) return '';
    if(cur.iiif){ const st=cur.iiif; return 'https://iiif.archive.org/image/iiif/2/'+encodeURIComponent(item+'/'+st+'_jp2.zip/'+st+'_jp2/'+st+'_'+pad4(n)+'.jp2')+'/full/'+Math.min(w||width(),2000)+',/0/default.jpg'; }
    return 'https://archive.org/download/'+item+(cur.doc?'/'+encodeURIComponent(cur.doc):'')+'/page/n'+n+'_w'+(w||width())+'.jpg'; }

  // the page's picture from the book's own server, kept on the device (PageTurn.pix); the archive's plain page picture, which cannot be kept, when that does not come
  let QB=null, QI=''; const qBook=()=>{ const id=item+(cur.iiif||cur.doc?'/'+(cur.iiif||cur.doc):''); if(QI!==id){ QI=id; const f=!!cur.iiif; QB=PIX.info(id).then(q=>f?PIX.byNumber(q):q).catch(()=>{ if(QI===id) QI=''; return null; }); } return QB; };
  const plain=(p,w)=>new Promise((ok,no)=>{ const im=new Image(); im.decoding='async'; im.onload=()=>im.decode().catch(()=>{}).then(()=>ok(im)); im.onerror=()=>no(new Error('img')); im.src=url(p,w); });
  async function pimg(p,pri,w){ const k=url(p), n=leaf(p); let im=null; const q=await qBook(); if(q) try{ im=await PIX.shot(q,n,PIX.rFor(q,w||width()*0.95),pri); if(!q.w) q.w=im.naturalWidth*2; }catch(e){ if(e.message==='left') throw e; } if(!im) im=await plain(p,w); im.alt='صفحة '+ARN(p); im.dataset.u=k; return im; }
  // where the page is: the same line as the main mushaf
  // the slider stands over the bottom bar when it shows, and the page is drawn whole above the bar, never under it (his pictures Dec 24)
  let SL=null; const slpos=()=>{ const on=W.classList.contains('bars'), bx=W.querySelector('.mbx'), V=$('mrV'), bh=bx?bx.offsetHeight:0; if(SL) SL.el.style.bottom=on&&bh?(innerHeight-W.querySelector('.mh').getBoundingClientRect().top-32)+'px':'';
    if(!V||!bh) return; const b=(bh+2)+'px'; if(V.style.paddingBottom===b) return; V.style.paddingBottom=b; const o=V.querySelector('img,canvas:not(.hmc)'); if(o) zfit(o); try{ hplace(); }catch(e){} };   /* one size and one place, whether the buttons show or not (his words Dec 31): the page always ends above them */
  new MutationObserver(slpos).observe(W,{attributes:true,attributeFilter:['class']}); window.addEventListener('resize',slpos); if(window.ResizeObserver){ const o=new ResizeObserver(slpos); o.observe($('mrI')); o.observe(W.querySelector('.mbx')); }
  const slab=n=>{ let s=''; try{ const d=gD(), a=d&&X().ayahsOfPage(n)[0]; if(a) s='سورة '+d.names[a.s-1]+'، '; }catch(e){} return s+'صفحة '+ARN(n); };   /* the surah only where this book's page map is known (every book here is mapped to the Madinah pages) */
  function where(p){ let s='', j=1; while(j<30&&JUZ[j]<=p) j++;
    try{ const d=gD(); const a=d&&X().ayahsOfPage(p)[0]; if(a) s='سورة '+d.names[a.s-1]; }catch(e){}
    let hz=0; try{ hz=X().hizbOf(p); }catch(e){}
    return (s?'<span>'+escH(s)+'</span><i>·</i>':'')+'<span>الجزء '+ARN(j)+'</span>'+(hz?'<i>·</i><span>الحزب '+ARN(hz)+'</span>':'')+'<i>·</i><span>صفحة '+ARN(p)+'</span>'; }

  // ---------- a saved copy on the phone (Android app) ----------
  function savedKey(){ const L=window.MusahhihLib; if(!L||!LD) return ''; const all=LD[item]||[]; const f=book?all.find(x=>x[0]===book+'.pdf'):(all.length===1?all[0]:null); if(!f) return '';
    const k='f'+f[1]; try{ const s=JSON.parse(L.status(JSON.stringify([k]))); return s[k]&&s[k].s==='done'?k:''; }catch(e){ return ''; } }
  const PIX=window.PageTurn.pix;   // one reader of PDF files and one store of page pictures for the whole program (pageturn.js)
  // (the file is asked for by name at every page, never held here: only the last three files stay open, and one that was closed meanwhile is opened again)
  const file=()=>pdfKey==='parts'?Promise.resolve({numPages:1e4,getPage:async q=>{ const h=MyBooks.find(cid(),q); return (await MyBooks.doc(h.f)).getPage(h.i); }}):ownB?PIX.doc('own:'+cid()+':'+ownB.size,ownB):PIX.doc('lib:'+pdfKey,new URL('__lib/'+pdfKey+'.pdf',document.baseURI).href);
  // the pages drawn ahead, and the pictures: let go when the book closes, and when another one takes its place in the open window
  function flush(){ ++tok; document.querySelectorAll('#mrV .mbm').forEach(e=>e.remove()); IMC.clear(); PDC.forEach(pr=>pr.then(cc=>{ if(cc) cc.width=cc.height=0; })); PDC.clear(); }
  async function drawPdf(p,my){ const bk=cid()+'|'+pdfKey+'|', pdf=await file(); if(my!==tok) return;
    if(leaf(p)==null) throw new Error('missing'); const n=leaf(p)+1; if(n<1||n>pdf.numPages) throw new Error('page'); const pp=await pdf.getPage(n); const v0=pp.getViewport({scale:1});
    const V=$('mrV'), dpr=Math.min(window.devicePixelRatio||1,3), zoom=Z>1?Z:1; let sc=Math.min(V.clientWidth*zoom*dpr/v0.width,(V.clientHeight||innerHeight)*zoom*dpr/v0.height); if(zoom>1) sc=V.clientWidth*zoom*dpr/v0.width; sc=Math.min(sc,Math.sqrt(16e6/(v0.width*v0.height)));
    const zk=bk+zoom.toFixed(2)+':'+V.clientWidth+':'+p, pre=PDC.get(zk); let c;
    if(pre){ PDC.delete(zk); c=await pre; }
    if(!c){ const vp=pp.getViewport({scale:sc}); c=document.createElement('canvas'); c.width=Math.floor(vp.width); c.height=Math.floor(vp.height); await pp.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; }
    if(my!==tok){ c.width=c.height=0; return; }
    // the pages around are drawn now, one after another, so the next turn finds its page ready
    setTimeout(()=>{ if(my!==tok) return; (async()=>{ for(const q of zoom>1.5?[p+1]:[p+1,p-1,p+2,p+3,p-2]){ if(my!==tok) return; const z2=bk+zoom.toFixed(2)+':'+V.clientWidth+':'+q; if(PDC.has(z2)||q<1||q>604||leaf(q)==null) continue;
      const m=leaf(q)+1; if(m<1||m>pdf.numPages) continue; const pr=(async()=>{ const g=await (await file()).getPage(m), w0=g.getViewport({scale:1}); let s2=Math.min(V.clientWidth*zoom*dpr/w0.width,(V.clientHeight||innerHeight)*zoom*dpr/w0.height); if(zoom>1) s2=V.clientWidth*zoom*dpr/w0.width; s2=Math.min(s2,Math.sqrt(16e6/(w0.width*w0.height))); const v2=g.getViewport({scale:s2}), cc=document.createElement('canvas'); cc.width=Math.floor(v2.width); cc.height=Math.floor(v2.height); await g.render({canvasContext:cc.getContext('2d',{alpha:false}),viewport:v2}).promise; return cc; })().catch(()=>null);
      PDC.set(z2,pr); await pr; }
      for(const k of [...PDC.keys()]){ const q=+k.slice(k.lastIndexOf(':')+1); if(Math.abs(q-pg)>3){ PDC.get(k).then(cc=>{ if(cc){ cc.width=cc.height=0; } }); PDC.delete(k); } } })(); },60);
    hclear(); const old=V.querySelector('canvas,img'); if(old) old.remove(); V.insertBefore(c,$('mrS')); zfit(c); zpos(!KEEP); KEEP=0; $('mrS').textContent=''; hide(p,c,my); words(p,c,my); perf(p); }
  // ---------- the text hidden (his ask Dec 22): hidemap.js reads the page and covers the ayat alone; the printed ayah numbers with their ornament and the surah headings stay ----------
  let HID=false; try{ HID=localStorage.getItem('mus.lib.hide')==='1'; }catch(e){}
  let HRO=null; const hcan=()=>!!(window.HideMap&&HideMap.edition(item)&&X().lay);
  function hplace(){ const V=$('mrV'), el=V.querySelector('img,canvas:not(.hmc)'), c=V.querySelector('.hmc'); if(!el||!c) return; c.style.left=el.offsetLeft+'px'; c.style.top=el.offsetTop+'px'; c.style.width=el.offsetWidth+'px'; c.style.height=el.offsetHeight+'px'; }
  function hclear(){ if(HRO){ HRO.disconnect(); HRO=null; } $('mrV').querySelectorAll('.hmc').forEach(c=>c.remove()); }
  function hopt(p,el){ const n=leaf(p); if(p<1||p>604||n==null||n<0) return null; const C=X(), o={id:item,key:item+(book?'/'+book:'')+':'+n+mk(p),p,lines:C.lay(p),idx:C.idxNow()}; if(!o.lines||!o.idx) return null;
    if(pdfKey){ o.key+=':pdf'; o.el=async()=>{ const g=await (await file()).getPage(n+1), v=g.getViewport({scale:1}), vp=g.getViewport({scale:(HideMap.edition(item).big?1500:1000)/v.width}), c=document.createElement('canvas'); c.width=Math.floor(vp.width); c.height=Math.floor(vp.height); await g.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; return c; }; }
    else if(cur.iiif) o.urls=[url(p,1500)]; else o.arch=[item,n,cur.doc||'']; return o; }
  function hbtn(){ const b=$('mrH'); if(!b) return; b.hidden=!hcan(); b.textContent=HID?'إظهار النص':'إخفاء النص'; b.setAttribute('aria-pressed',String(HID)); }
  function hide(p,el,my){ hclear(); hbtn(); if(!HID||p<1||!hcan()) return; const o=hopt(p,el); if(!o) return; const c=document.createElement('canvas'); c.className='hmc'; el.insertAdjacentElement('afterend',c); hplace(); if(window.ResizeObserver){ HRO=new ResizeObserver(hplace); HRO.observe(el); HRO.observe($('mrV')); }
    const lv=()=>{ try{ return localStorage.getItem('mus.hideLvl')==='faint'?0.82:1; }catch(e){ return 1; } }, ahead=()=>{ setTimeout(()=>{ if(my===tok&&HID) for(const q of [p+1,p-1]){ const z=hopt(q); if(z&&!HideMap.have(z.key)) HideMap.page(z).catch(()=>{}); } },200); };
    const r0=HideMap.have(o.key); if(r0){ HideMap.paint(c,r0,{w:1600,alpha:lv()}); hplace(); ahead(); return; }
    /* until the page is read, or when it cannot be: a drawn page with its headings and ayah ornaments, never an empty sheet and never the ayat */
    const nw=el.naturalWidth||el.width||1, nh=el.naturalHeight||el.height||1.41, D0=gD(); try{ HideMap.draft(c,{id:item,p,lines:o.lines,idx:o.idx,names:D0&&D0.names,ar:nh/nw,w:1200,alpha:lv(),paper:'#fff'}); }catch(e){ c.style.background='#fff'; }
    HideMap.page(o).catch(e=>({err:String(e)})).then(r=>{ if(my!==tok||!c.isConnected) return; if(r.err){ setTimeout(()=>{ if(my===tok&&HID&&c.isConnected) hide(p,el,my); },20000); return; } c.style.background=''; HideMap.paint(c,r,{w:1600,alpha:lv()}); hplace(); ahead(); }); }
  function perf(p){ if(!PERF) return; let b=document.getElementById('mrPerf'); if(!b){ b=document.createElement('div'); b.id='mrPerf'; b.style.cssText='position:fixed;left:0;bottom:0;z-index:99;background:#fff;font:12px monospace;padding:2px 6px'; document.body.appendChild(b); } b.textContent='reader p'+p+' shown in '+Math.round(performance.now()-T0)+' ms'; }

  // ---------- every word of the page: a tap opens the word panel, a long press its meaning (wordmap.js reads the page itself) ----------
  let WM=null, WMU=null, WMP=0;
  function words(p,el,my){ WM=null; WMU=null; WMP=p; PL=null; const V=$('mrV'); V.querySelectorAll('.mbm').forEach(e=>e.remove()); const bb=p>2&&window.MyBooks&&MyBooks.place?boxOf(p):null; if(bb){ MyBooks.place(p,bb).then(x=>{ if(my===tok){ PL=x; PLP=p; } }).catch(()=>{}); if(AYK) setTimeout(()=>{ if(my===tok) MyBooks.mark(V,el,p,bb,AYK); },0); } if(p<1||boxOf(p)) return; const C=X(); if(!window.WordMap||!C.lay||!C.lay(p)) return; const n=leaf(p); if(n==null) return;
    const key=item+(book?'/'+book:'')+':'+n+mk(p), o={key,tag:C.riwKey?C.riwKey():'',lines:C.lay(p),idx:C.idxNow(),mark:C.mark?C.mark(C.lay(p)):[]};
    const go=r=>{ if(my!==tok||!r) return; if(!r.err) WM=r; else if(r.r) WMU=r.r; };
    if(el.tagName==='CANVAS'){ WordMap.page(Object.assign(o,{urls:[]})).then(r=>{ if(r&&!r.err) return go(r); return createImageBitmap(el).then(b=>WordMap.page(Object.assign(o,{bmp:b}))).then(go); }).catch(()=>{}); return; }
    o.urls=cur.iiif?[url(p,1000)]:[]; if(!cur.iiif) o.arch=[item,n,cur.doc||'']; WordMap.page(o).then(go).catch(()=>{}); }
  function wordAt(e){ const V=$('mrV'), el=V.querySelector('img,canvas'); if(!WM||!el||WMP!==pg) return null; const r=el.getBoundingClientRect(), Wn=el.naturalWidth||el.width, Hn=el.naturalHeight||el.height;
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) return null; return WordMap.hit(WM,Wn,Hn,(e.clientX-r.left)/r.width*Wn,(e.clientY-r.top)/r.height*Hn); }
  // a page not read with confidence (or not read yet): the words of the line under the finger to pick from, never a wrong word
  // the mushafs that print the Madinah page small in the page's upper outer corner (cur.box = its text on even and odd pages, shares of the picture):
  // the line is found inside that place, and a touch on the author's notes picks no word
  const boxOf=p=>{ if(parts()&&window.MyBooks&&MyBooks.box){ const b=MyBooks.box(cid(),p); if(b||cur.own) return b; } return cur&&cur.box?(p<3&&cur.box1||cur.box)[p%2]:null; };   /* his own file: where the mushaf's text stands on its leaves was read from their pictures (myfiles.js) */
  let AYK='', PL=null, PLP=0;   // the ayah he came from, underlined on its page; the words of the page on the screen, each where it stands
  function pick(e,hold){ const C=X(), V=$('mrV'), bx=boxOf(pg);
    if(bx){ const im=V.querySelector('img,canvas:not(.hmc)'), L=C.lay&&pg>0&&leaf(pg)!=null&&C.lay(pg); if(!im||!L||!window.MushafPick) return false; const r=im.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width, fy=(e.clientY-r.top)/r.height; if(fx<bx[0]-.01||fx>bx[2]+.01||fy<bx[1]||fy>bx[3]) return false;
      const h=(bx[3]-bx[1])/L.length, at=PL&&PLP===pg?PL.hit(fx,fy):null; return window.MushafPick(pg,fy,e.clientX,e.clientY,hold,{lines:L.map((_,i)=>[bx[1]+i*h,bx[1]+(i+1)*h]),frame:bx,at},fx); }
    const el=V.querySelector('img,canvas'); if(WM&&WMP===pg) return false; if(!el||!C.lay||!C.lay(pg)||!window.MushafPick||leaf(pg)==null) return false; const r=el.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) return false; return window.MushafPick(pg,(e.clientY-r.top)/r.height,e.clientX,e.clientY,hold,WMP===pg?WMU:null); }
  (()=>{ const V=$('mrV'); let t=null, t2=null, x0=0, y0=0, held=0, down=0;
    const stop=()=>{ clearTimeout(t); t=null; clearTimeout(t2); t2=null; };
    V.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'&&e.button!==0) return; if(!e.isPrimary){ stop(); held=1; return; } x0=e.clientX; y0=e.clientY; down=Date.now(); held=0; stop(); const ev={clientX:x0,clientY:y0};
      t=setTimeout(()=>{ t=null; if(pick(ev,true)){ held=1; return; } const o=wordAt(ev); if(o&&o.w>=0&&window.MushafWord){ held=1; window.MushafWord(o.k,o.w,x0,y0,true);
        } },250); });   // a hold gives the meaning only (his ask Dec 22); a tap on its box opens the whole ayah's panel
    V.addEventListener('pointermove',e=>{ if((t||t2)&&Math.hypot(e.clientX-x0,e.clientY-y0)>8) stop(); });
    V.addEventListener('pointercancel',stop);
    V.addEventListener('pointerup',e=>{ stop(); if(held||Math.hypot(e.clientX-x0,e.clientY-y0)>8||Date.now()-down>600) return; if(pick(e,false)) return; const o=wordAt(e); if(o&&window.MushafWord) window.MushafWord(o.k,o.w,e.clientX,e.clientY,false); else W.classList.toggle('bars'); });   /* his ask (Dec 22): the page alone on the screen; a touch off any word shows the bars over it, a second hides them */
    let sx=null; V.addEventListener('pointerdown',e=>{ sx=[e.clientX,e.clientY]; }); V.addEventListener('pointerup',e=>{ if(sx&&Math.abs(e.clientX-sx[0])>45&&Math.abs(e.clientX-sx[0])>Math.abs(e.clientY-sx[1])) W.classList.remove('bars'); sx=null; });
    V.addEventListener('contextmenu',e=>{ const C=X(); if(WM||(C.lay&&C.lay(pg))) e.preventDefault(); }); })();

  // ---------- one page ----------
  // the leaves before al-Fatiha (the volume's cover, its title pages) stay in the book, before page 1 and with no page number (his ask Dec 21)
  const FRN=()=>{ const o=cur&&cur.seg?cur.seg.reduce((m,[a,b])=>a<=1?b:m,cur.off):cur&&cur.off; return Math.max(0,Math.min(8,o|0)); };
  function show(p,how){ p=Math.max(1-FRN(),Math.min(604,p|0)); pg=p; const my=++tok; if(!how) BADP.delete(p);   /* عاد إليها: تُجرَّب قراءتها من ملفه من جديد */ if(SL) SL.set(Math.max(1,p)); if(p>=1) try{ localStorage.setItem('mus.lib.'+item+(book?'/'+book:''),p); }catch(e){}
    if(p<1){ $('mrI').innerHTML='<span>'+(p===1-FRN()?'أول المجلد':'قبل سورة الفاتحة')+'</span>'; $('mrN').textContent='قبل الفاتحة'; $('mrP').disabled=p<=1-FRN(); $('mrG').disabled=false; }
    else $('mrI').innerHTML=where(p); let tw=0; const wt=()=>{ if(my!==tok||p<1) return; const ok=!!gD(); if(ok&&p>=1) $('mrI').innerHTML=where(p); else if(++tw<40) setTimeout(wt,700); }; wt(); if(p>=1){ $('mrN').textContent='صفحة '+ARN(p)+' من ٦٠٤'; $('mrP').disabled=p<=1-FRN(); } $('mrG').disabled=p>=604;
    const V=$('mrV'); if(!KEEP) V.scrollTop=0;
    if(PARTS&&(mine(p)?!parts():parts()))pdfKey=parts()?savedKey():'parts';   // a page that his files lack is shown from the scan
    if(leaf(p)==null){ hclear(); const o=V.querySelector('img,canvas'); if(o) o.remove(); $('mrS').textContent=cur.own?(BADP.has(p)?'تعذَّرت قراءة هذه الصفحة من ملفك. انتقل إلى غيرها، ثم ارجع إليها.':'هذه الصفحة ليست في ملفاتك.'):'هذه الصفحة ساقطة من النسخة المصوَّرة المرفوعة لهذا المصحف، فلا تُعرض. انتقل إلى «التالية» أو «السابقة».'; const nr=cur.own&&!BADP.has(p)&&window.MyBooks&&MyBooks.near?MyBooks.near(cid(),p):0; if(nr){ const S=$('mrS'); S.innerHTML='<div>'+S.textContent+'<br><button type="button" class="b" id="mrRe">أقرب صفحة عندك: '+ARN(nr)+'</button></div>'; if(item==='huffaz'&&p<62) S.firstChild.insertAdjacentHTML('beforeend','<br><button type="button" class="b" id="mrPb" style="pointer-events:auto;margin-top:8px">افتحها من موقع الناشر</button>'); const b=$('mrRe'), c=$('mrPb'); b.onpointerup=e=>e.stopPropagation(); b.onclick=()=>show(nr); if(c){ c.onpointerup=e=>e.stopPropagation(); c.onclick=()=>{ close(); window.Huffaz.open(p,'',1); }; } } return; }
    T0=performance.now();
    $('mrS').innerHTML=V.querySelector('img,canvas')?'':'<span class="ptw">جارٍ فتح الصفحة…</span>';   /* (nothing to look at meanwhile: the word comes when the page is late) */
    if(pdfKey){ PIX.inTime(drawPdf(p,my),40000).catch(e=>{ if(e&&e.message==='late') PIX.fresh(); if(my!==tok) return; const gone=/^(missing|page)$/.test(e&&e.message); if(how!=='again'&&!gone){ setTimeout(()=>{ if(my===tok) show(p,'again'); },400); return; }   /* قراءة تعثَّرت مرة: تُعاد قبل أن يُحكم على الصفحة */
      if(parts()){ BADP.add(p); show(p,'bad'); return; } if(cur.own){ hclear(); const o=V.querySelector('img,canvas'); if(o) o.remove(); $('mrS').textContent=gone?'لا توجد هذه الصفحة في ملفك. انتقل إلى «التالية» أو «السابقة».':'تعذَّرت قراءة هذه الصفحة من ملفك. انتقل إلى غيرها، ثم ارجع إليها.'; return; } pdfKey=''; show(p,'bad'); }); return; }
    // the page on the screen stays until the new one is decoded and ready, so a turn never shows an empty box or a loading line;
    // pages around are fetched and decoded ahead (his ask Dec 21: «يفتح في 0.0001 ثانية مش يكتب جار التحميل»)
    const put=im=>{ if(my!==tok) return; im.dataset.u=im.dataset.u||url(p); hclear(); const old=V.querySelector('img,canvas'); if(old){ old.remove(); if(old.tagName==='IMG'&&old.dataset.u&&old.complete&&old.naturalWidth) IMC.set(old.dataset.u,Promise.resolve(old)); } V.insertBefore(im,$('mrS')); zfit(im); zpos(!KEEP); KEEP=0; zsharp(im,p); $('mrS').textContent=''; hide(p,im,my); words(p,im,my); perf(p);
      for(const q of [p+1,p-1,p+2,p+3,p-2]) if(q>=1-FRN()&&q<=604&&leaf(q)!=null&&leaf(q)>=0&&!IMC.has(url(q))){ const k=url(q); IMC.set(k,pimg(q,1).catch(()=>{ IMC.delete(k); return null; })); }
      for(const k of [...IMC.keys()]){ if(![p-2,p-1,p+1,p+2,p+3].some(q=>url(q)===k)) IMC.delete(k); } };
    const ready=IMC.get(url(p)); if(ready){ IMC.delete(url(p)); ready.then(n=>{ if(my!==tok) return; if(n) put(n); else show(p,how); }); return; }
    let tries=0; qBook().then(q=>{ if(q&&my===tok) PIX.leave(q,leaf(p),4); });
    const ask=()=>pimg(p,0).then(im=>{ if(my===tok) put(im); },()=>{ if(my!==tok) return; if(++tries<3){ setTimeout(()=>{ if(my===tok) ask(); },900*tries); return; }
      hclear(); const o=V.querySelector('img,canvas'); if(o) o.remove();   /* the page he left does not stay under another page's number */
      $('mrS').innerHTML='<div>'+(navigator.onLine?'تعذَّر تحميل هذه الصفحة من أرشيف الإنترنت.':'لا يوجد اتصال، وهذه الصفحة لم تُحفظ على جهازك بعد.')+'<br><button type="button" class="b" id="mrRe">أعد المحاولة</button></div>'; const b=$('mrRe'); b.onpointerup=e=>e.stopPropagation(); b.onclick=()=>show(pg); });
    ask(); }

  function close(){ W.classList.remove('on'); if(SL){ SL.remove(); SL=null; } flush(); const V=$('mrV'); V.classList.remove('zoom'); hclear(); const o=V.querySelector('img,canvas'); if(o) o.remove(); if(window.MushafReaderOnClose) try{ window.MushafReaderOnClose(); }catch(e){} }
  $('mrX').onclick=close;
  $('mrF').onclick=()=>{ const f=fallback; close(); if(f) f(); };
  $('mrP').onclick=()=>show(pg-1); $('mrG').onclick=()=>show(pg+1);
  $('mrH').onclick=()=>{ HID=!HID; try{ localStorage.setItem('mus.lib.hide',HID?'1':'0'); }catch(e){} const el=$('mrV').querySelector('img,canvas:not(.hmc)'); if(el) hide(pg,el,tok); else hbtn(); };
  $('mrZ').onclick=()=>{ Z=Z>1?1:2; ZX=0.5; zsave(); redraw(); };
  // two fingers: the page grows or shrinks around the point between them; on release it is drawn again at the new size
  let PINCH=null, ZEND=0, KEEP=0;
  function redraw(){ KEEP=1; zkeep(); const V=$('mrV'), o=V.querySelector('img,canvas'); if(pdfKey){ PDC.forEach(pr=>pr.then(cc=>{ if(cc) cc.width=cc.height=0; })); PDC.clear(); show(pg); } else { if(o) zfit(o); zpos(false); KEEP=0; if(o) zsharp(o,pg); } }
  (()=>{ const V=$('mrV'), d=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    V.addEventListener('touchstart',e=>{ if(e.touches.length!==2) return; const el=V.querySelector('img,canvas'); if(!el) return; e.preventDefault();
      const r=V.getBoundingClientRect(), cx=(e.touches[0].clientX+e.touches[1].clientX)/2-r.left, cy=(e.touches[0].clientY+e.touches[1].clientY)/2-r.top, er=el.getBoundingClientRect();
      // the point under the fingers, as a share of the page
      PINCH={d0:d(e.touches),z0:Z,el,fx:(cx+r.left-er.left)/er.width,fy:(cy+r.top-er.top)/er.height,cx,cy,w0:er.width}; },{passive:false});
    V.addEventListener('touchmove',e=>{ if(!PINCH||e.touches.length!==2) return; e.preventDefault(); const P=PINCH, s=Math.max(1,Math.min(5,P.z0*d(e.touches)/P.d0));
      Z=s; V.classList.add('zoom'); P.el.style.maxHeight='none'; P.el.style.width=(V.clientWidth*Math.max(s,1.0001)/V.clientWidth*100)+'%';
      const w=P.el.getBoundingClientRect().width, h=P.el.getBoundingClientRect().height; V.scrollLeft=P.fx*w-P.cx; V.scrollTop=P.fy*h-P.cy; },{passive:false});
    const end=e=>{ if(!PINCH||e.touches.length>=2) return; PINCH=null; ZEND=Date.now(); if(Z<1.08) Z=1; zkeep(); zsave(); if(Z<=1){ const o=V.querySelector('img,canvas'); if(o) zfit(o); } else redraw(); };
    V.addEventListener('touchend',end); V.addEventListener('touchcancel',end); })();
  // swipe like the main mushaf: drag to the right for the next page, to the left for the previous one
  (()=>{ let x0=null,y0=0,t0=0; const V=$('mrV'), PT=window.PageTurn;
    // any sideways movement of the finger, light or long, turns the page (his words Dec 24); the page follows it, and the new one comes in from the other side
    if(PT){ let IN=null; const w=()=>V.clientWidth, land=()=>{ const q=IN; IN=null; if(q){ clearTimeout(q.t); V.style.transform=''; } return q; };
      new MutationObserver(L=>{ if(L.some(m=>m.addedNodes.length||m.removedNodes.length)) V.classList.remove('turning'); if(!IN||!L.some(m=>[...m.addedNodes].some(n=>/^(IMG|CANVAS)$/.test(n.tagName)&&!n.classList.contains('hmc')))) return; const q=land(); if(V.animate) V.animate([{transform:'translateX('+(-q.d*w()+q.x)+'px)'},{transform:'none'}],{duration:170,easing:'cubic-bezier(.2,.7,.3,1)'}); }).observe(V,{childList:true});
      PT.swipe(V,{ta:0,zones:[W.querySelector('.mbx')],el:()=>{ if(IN) land(); return V; },can:d=>!PINCH&&ZEND<Date.now()-300&&pg+d>=1-FRN()&&pg+d<=604,go:(d,x)=>{ W.classList.remove('bars'); land(); IN={d,x,t:setTimeout(()=>{ const q=land(); if(!q||!V.querySelector('img,canvas')) return; if(!$('mrS').textContent) $('mrS').textContent='جارٍ فتح الصفحة…'; if(V.classList.contains('turning')) return; V.classList.add('turning'); if(V.animate) V.animate([{transform:'translateX('+(-q.d*w()+q.x)+'px)'},{transform:'none'}],{duration:150,easing:'cubic-bezier(.2,.7,.3,1)'}); },120)}; V.style.transform=x?'translateX('+x+'px)':''; show(pg+d); }}); }
    let e0=0; V.addEventListener('pointerdown',e=>{ if(PT&&e.pointerType!=='mouse') return; if(PINCH||(e.pointerType==='mouse'&&e.button!==0)) return; x0=e.clientX; y0=e.clientY; t0=Date.now(); const m=V.scrollWidth-V.clientWidth; e0=Z<=1||m<=2?3:(V.scrollLeft<=2?1:V.scrollLeft>=m-2?2:0); });
    V.addEventListener('pointerup',e=>{ if(x0==null) return; const dx=e.clientX-x0, dy=e.clientY-y0; x0=null; if(PINCH||ZEND>Date.now()-400) return; if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&Date.now()-t0<900){ const nx=dx>0; if(e0===3||(nx&&e0===1)||(!nx&&e0===2)) show(pg+(nx?1:-1)); } });
    V.addEventListener('pointercancel',()=>{ x0=null; });
    document.addEventListener('keydown',e=>{ if(!W.classList.contains('on')||J.open) return; if(e.key==='ArrowLeft') show(pg+1); else if(e.key==='ArrowRight') show(pg-1); else if(e.key==='Escape') close(); }); })();
  window.addEventListener('resize',()=>{ if(!W.classList.contains('on')) return; const V=$('mrV'), o=V.querySelector('img,canvas'); if(o) zfit(o); });

  // ---------- go to a page, a surah or a juz ----------
  function surahStarts(){ const out=[]; try{ if(gD()) for(let p=1;p<=604;p++) X().ayahsOfPage(p).forEach(a=>{ if(a.a===1&&!out[a.s]) out[a.s]=p; }); }catch(e){} return out; }
  $('mrN').onclick=()=>{ const ss=surahStarts(); let names=[]; try{ names=gD().names||[]; }catch(e){}
    $('mrJs').innerHTML='<option value="">—</option>'+names.map((n,i)=>ss[i+1]?'<option value="'+ss[i+1]+'">'+ARN(i+1)+'. '+escH(n)+' (صفحة '+ARN(ss[i+1])+')</option>':'').join('');
    $('mrJj').innerHTML='<option value="">—</option>'+JUZ.map((p,i)=>'<option value="'+p+'">الجزء '+ARN(i+1)+' (صفحة '+ARN(p)+')</option>').join('');
    $('mrJp').value=pg; $('mrJm').hidden=true; try{ J.showModal(); }catch(e){ J.setAttribute('open',''); } };
  $('mrJs').onchange=()=>{ if($('mrJs').value) $('mrJp').value=$('mrJs').value; }; $('mrJj').onchange=()=>{ if($('mrJj').value) $('mrJp').value=$('mrJj').value; };
  $('mrJgo').onclick=()=>{ const v=parseInt(String($('mrJp').value).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)),10); if(!(v>=1&&v<=604)){ $('mrJm').hidden=false; $('mrJp').focus(); return; } J.close(); show(v); }; $('mrJp').oninput=()=>{ $('mrJm').hidden=true; };
  $('mrJx').onclick=()=>J.close(); $('mrJp').onkeydown=e=>{ if(e.key==='Enter') $('mrJgo').click(); };

  // id: "archive item" or "item/book"; t: title; fb: how to open the whole file (the old viewer); start: page to open at
  async function open(id,t,fb,start,ayk){ AYK=ayk||''; await data(); await lib(); const own=!!(window.Bayoumi&&window.Bayoumi.own(id))||id==='huffaz'; cur=M[id]||(own?{off:null,own:1}:null); if(!cur) return false; if(cur.own){ const b=window.OwnLib&&await window.OwnLib.get('u:'+id); if(!b||await window.Bayoumi.shift(id,b)==null) return false; } flush(); PARTS=false; pdfKey=''; ownB=null; [item,book]=id.split('/'); book=book||''; title=t; fallback=fb;
    $('mrT').textContent=t; W.classList.add('on','bars'); if(SL) SL.remove(); SL=window.UI2&&UI2.slider?UI2.slider({max:604,value:Math.max(1,start|0||1),parent:W,label:slab,go:n=>show(n)}):null; slpos();   /* his ask (Dec 22): the green page line fixed at the bottom, in every mushaf */ try{ HID=localStorage.getItem('mus.lib.hide')==='1'; }catch(e){} hbtn(); $('mrV').classList.remove('zoom'); zload(); zbtn();
    PARTS=false; BADP.clear(); if(window.MyBooks){ try{ await MyBooks.ready(); PARTS=MyBooks.placed(id); }catch(e){} } ownB=!PARTS&&window.OwnLib?await window.OwnLib.get('u:'+id):null; pdfKey=ownB?'own':savedKey(); // his own copy is drawn at the file's own resolution
    if(ownB&&window.Bayoumi){ const o=await window.Bayoumi.shift(id,ownB); if(o!=null&&(cur.own||o!==cur.off)) cur=Object.assign({},cur,{off:o,seg:null}); }   // another copy than the archive's has its own shift
    let p=start|0;                                                   // the same page as the main mushaf, to compare readings at once
    if(!p){ try{ p=+X().page()||+localStorage.getItem('mus.page')||0; }catch(e){ try{ p=+localStorage.getItem('mus.page')||0; }catch(e2){} } }   // the page on the screen now, then the saved one
    if(!p){ try{ p=+localStorage.getItem('mus.lib.'+id)||1; }catch(e){ p=1; } }
    show(p||1); return true; }
  window.MushafReader={open,has,ready:data};
  data();
})();
