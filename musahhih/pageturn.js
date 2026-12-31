// مُصحِّح التلاوة — تقليب صفحات الكتب بالإصبع، وسهمان فوق الصفحة وتحتها.
// His ask (Dec 23 2026, call), for every tafsir and every scanned or PDF book: a finger drawn to the right or the left turns the page at once,
// and simple arrows over and under the page take the place of the big «السابقة» and «التالية». One way of turning for all the book windows:
//   swipe(V,o)     the finger on a scroller V (the page follows it; the next page comes from the left, as in the mushaf)
//   pages(V,o)     one page at a time in V: the pages around are made ready ahead, and the page he is on stays until the next one is ready
//   win(id,o)      a whole window around pages(): arrows, name, page number, enlarging by a tap
//   jump(...)      the same movement for a window whose pages stand one under another
//   arc(V,id,o)    a book on the Internet Archive, page by page (its own viewer cannot be turned by a finger)
// No turn while two fingers are on the page, while the finger goes up or down, or inside an enlarged page before its edge is reached.
window.PageTurn=(function(){
'use strict';
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const svg=p=>'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>';
const arrow=d=>'<button type="button" class="pta" data-pt="'+d+'" aria-label="'+(d<0?'الصفحة السابقة':'الصفحة التالية')+'">'+svg(d<0?'M4 12h15M13 6l6 6-6 6':'M20 12H5M11 6l-6 6 6 6')+'</button>';
const st=document.createElement('style'); st.id='ptCss';
st.textContent='html,body{overscroll-behavior-x:none}'   // (Chrome takes a finger drawn sideways past a page's edge as Back, and closed the book)
 +'.pta{flex:none;display:inline-grid;place-items:center;width:52px;height:44px;min-width:0;min-height:0;padding:0;margin:0;border:0;border-radius:12px;background:none;color:#1d6b3a;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pta:active{background:#e3f1e8}.pta:disabled{opacity:.25}'
 +'.ptW{border:0;padding:0;border-radius:0;margin:0;inset:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;background:#fff;color:#1d3b28;overflow:hidden}.ptW[open]{display:flex;flex-direction:column}.ptW::backdrop{background:#fff}'
 +'.ptT,.ptF{touch-action:pan-y pinch-zoom;flex:none;display:flex;align-items:center;gap:4px;direction:rtl;background:#fff}.ptT{padding:4px 6px;padding-top:calc(4px + env(safe-area-inset-top));border-bottom:1px solid #e3ebe5}.ptF{padding:1px 6px;padding-bottom:calc(1px + env(safe-area-inset-bottom));border-top:1px solid #e3ebe5}'
 +'.ptT b,.ptF span{flex:1;min-width:0;text-align:center;font-weight:500;font-size:16px;line-height:1.4}.ptT .ptx{flex:none;font:inherit;font-size:19px;width:46px;height:44px;border:0;border-radius:12px;background:none;color:#1d3b28;cursor:pointer}'
 +'.ptv{flex:1;min-height:0;overflow:auto;direction:ltr;background:#fff;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.ptp{position:relative;box-sizing:content-box;width:100%;min-height:60vh;margin:0;background:#fff}.ptp img,.ptp canvas{display:block;width:100%;height:auto;max-width:none;max-height:none;margin:0;border:0;border-radius:0;cursor:zoom-in;-webkit-user-drag:none}.ptv.big .ptp{width:220%}.ptv.big .ptp img,.ptv.big .ptp canvas{cursor:zoom-out}'
 +'.ptg{position:absolute!important;z-index:2;margin:0!important;overflow:hidden!important;pointer-events:none}.ptn{padding:34vh 20px 0;text-align:center;font-size:16px;line-height:1.9;color:#5d6b64;direction:rtl}.ptw{animation:ptw .01s .7s both}@keyframes ptw{from{opacity:0}to{opacity:1}}.ptn button{font:inherit;font-size:16px;margin-top:10px;padding:9px 18px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d6b3a}';
(document.head||document.documentElement).appendChild(st);
const X=x=>'translateX('+x+'px)', MS=170;

// ---------- the finger ----------
// o.el() = what moves with it, o.can(d) = is there a page that way (1 the next, -1 the one before), o.go(d,x) = turn, x = how far the page was drawn
// Any sideways movement turns the page: a light flick, a short one or a very long one (his words Dec 24 2026: «أي سحبة خفيفة قصيرة طويلة طويلة جدا لمحة»).
// Left alone: a finger that goes up or down, one drawn out and brought back to its place, and one that moves an enlarged page about before its edge is reached.
// (a slow finger can count for a moment as a hold on a word, which brings the word's meaning over the page: once the finger turns the page, that meaning goes, also when its text comes a little late)
let BT=[]; const calm=()=>{ BT.forEach(clearTimeout); BT=[]; }, hush=()=>{ const f=()=>{ for(const i of ['gbub','mpick']){ const b=document.getElementById(i); if(b) b.hidden=true; } }; calm(); f(); BT=[60,200,450].map(ms=>setTimeout(f,ms)); };
// (every finger on the glass: where and when it came down. The thumb of the hand that holds the phone often rests at the edge of the screen: it must not spoil the turn)
const FT=new Map(); for(const [n,f] of [['touchstart',e=>{ for(const t of e.changedTouches) FT.set(t.identifier,{x:t.clientX,y:t.clientY,t:e.timeStamp}); }],['touchend',e=>{ for(const t of e.changedTouches) FT.delete(t.identifier); }],['touchcancel',e=>{ for(const t of e.changedTouches) FT.delete(t.identifier); }]]) addEventListener(n,f,{passive:true,capture:true});
const moved=t=>{ const f=FT.get(t.identifier); return !f||Math.hypot(t.clientX-f.x,t.clientY-f.y)>14; };
const SW=[];   // the scrollers a finger turns (the Android app keeps the phone's own Back movement off the middle of the screen's edges while one of them shows)
// o.zones = other parts of the window (the bars over and under the page) where a sideways finger turns too; o.ta = the finger movements left to the browser while the page is not enlarged (0: the window sets them itself)
function swipe(V,o){ let s=null; const LEAST=8, ALL=[V].concat(o.zones||[]); SW.push(V); V.dataset.pts='1';
  const mv=x=>{ const e=o.el(); if(e) e.style.transform=x?X(x):''; }, back=q=>{ if(q&&q.on) settle(o.el(),q.x); };
  // (the whole screen enlarged by two fingers: how it stands; an enlargement so slight that he may not have noticed it counts as none)
  const view=()=>{ const w=window.visualViewport; if(!w||w.scale<1.15) return null; const W=document.documentElement.clientWidth; return {l:w.offsetLeft<=2,r:w.offsetLeft+w.width>=W-2}; };
  // sideways movements belong to the page alone unless something is enlarged: then the browser never takes the finger away in the middle of a turn
  if(o.ta!==0){ const TA=o.ta||'pan-y pinch-zoom'; let w=0; const ta=()=>{ w=0; const e=o.el(); if(s||(e&&(e.style.transform||(e.getAnimations&&e.getAnimations().length)))){ w=setTimeout(ta,250); return; } const z=window.visualViewport&&visualViewport.scale>1.02, a=z||V.scrollWidth-V.clientWidth>2?'':TA; if(V.style.touchAction!==a) V.style.touchAction=a; }, soon=()=>{ if(!w) w=setTimeout(ta,30); };
    new MutationObserver(soon).observe(V,{childList:true,attributes:true,attributeFilter:['class','style']}); if(window.ResizeObserver) new ResizeObserver(soon).observe(V); if(window.visualViewport) visualViewport.addEventListener('resize',soon); V.addEventListener('load',soon,true); soon(); }
  const start=e=>{ const t=e.changedTouches[0]; let two=0;
    if(e.touches.length>1){ if(s&&s.on&&Math.abs(s.dx)>40){ s.keep=1; return; }   // (a page already half turned goes on, whatever else touches the glass)
      two=1; for(const q of e.touches) if(q.identifier!==t.identifier){ const f=FT.get(q.identifier); if(!f||e.timeStamp-f.t<350||moved(q)) two=2; } if(two===2){ back(s); s=null; return; } }
    calm(); if(e.target.closest&&e.target.closest('input,select,textarea')) return; const el=o.el(); if(el){ if(el._pj) el._pj(); if(el.getAnimations) el.getAnimations().forEach(a=>a.cancel()); }   // (a finger that comes down while a page is still moving: the page lands at once, else its sideways place reads as an enlarged page)
    const m=V.scrollWidth-V.clientWidth, z=view(), wide=m>2;
    s={id:t.identifier,two,x0:t.clientX,y0:t.clientY,x:0,dx:0,dy:0,on:0,big:wide||!!z,z:!!z,m,sl:V.scrollLeft,l:(!wide||V.scrollLeft<=2)&&(!z||z.l),r:(!wide||V.scrollLeft>=m-2)&&(!z||z.r),tall:V.scrollHeight-V.clientHeight>2,top:V.scrollTop,far:0,t0:e.timeStamp};
    // (the picture under the finger may be changed for its sharper one meanwhile: its later touches then reach only the picture itself)
    const T=e.target, w=f=>q=>{ if(!ALL.some(n=>n.contains(T))) f(q); }, m1=w(move), m2=w(end), m3=w(gone), off=()=>{ T.removeEventListener('touchmove',m1); for(const n of ['touchend','touchcancel']){ T.removeEventListener(n,m2); T.removeEventListener(n,m3); T.removeEventListener(n,off); } };
    T.addEventListener('touchmove',m1,{passive:false}); T.addEventListener('touchend',m2); T.addEventListener('touchcancel',m3); T.addEventListener('touchend',off); T.addEventListener('touchcancel',off); };
  const open=q=>!q.big||(q.dx>0?q.l:q.r), mine=L=>{ for(const t of L) if(s&&t.identifier===s.id) return t; return null; };
  const see=(q,t)=>{ q.dx=t.clientX-q.x0; q.dy=t.clientY-q.y0; q.far=Math.max(q.far,Math.abs(q.dx)); };
  // is it a sideways movement? A page with nothing above or under it to go to allows a more slanting one
  const side=(q,k)=>Math.abs(q.dx)>Math.abs(q.dy)*(k||(q.tall?1:0.6));
  const move=e=>{ if(!s) return; const t=mine(e.touches); if(!t) return; if(e.touches.length>1&&!s.keep){ let bad=!s.two; for(const q of e.touches) if(q.identifier!==s.id&&moved(q)) bad=true; if(bad){ back(s); s=null; return; } }
    see(s,t); if(s.pan) return;
    if(!s.on){ if(s.no||Math.hypot(s.dx,s.dy)<6) return; if(!side(s)){ if(Math.hypot(s.dx,s.dy)>14||s.tall) s.no=1; return; } if(!open(s)){ s.pan=1; return; } s.on=1; }
    if(e.cancelable) e.preventDefault(); s.x=o.can(s.dx>0?1:-1)?s.dx:s.dx*0.2; mv(s.x); };
  // an enlarged page moves about first; the finger that goes on after its edge turns it, and so does a quick flick on a page that is only a little wider than the screen
  const past=(q,ms)=>{ const a=Math.abs(q.dx), d=q.dx>0?1:-1, z=view(); if(!side(q,1.2)||!o.can(d)) return 0; if(!q.z&&q.m<=V.clientWidth*0.35&&ms<350&&a>30) return d;
    const m=V.scrollWidth-V.clientWidth, at=(d>0?V.scrollLeft<=2:V.scrollLeft>=m-2)&&(!z||(d>0?z.l:z.r)); return at&&a-Math.abs(V.scrollLeft-q.sl)>40?d:0; };
  // did it turn a page? (s.no: it began up or down; it still counts when it ended clearly sideways and the page hardly moved)
  const done=(q,ms)=>{ if(q.pan) return past(q,ms); const a=Math.abs(q.dx), d=q.dx>0?1:-1; if(a<LEAST||a<q.far*0.35||!open(q)||!o.can(d)) return 0;
    if(q.on) return a>=(q.big?24:LEAST)?d:0; if(q.no) return a>24&&side(q,1.15)&&Math.abs(V.scrollTop-q.top)<140?d:0;
    return !q.big&&a>=10&&ms<300&&side(q,1.2)?d:0; };   // (a flick so short that the browser told nothing of it before the finger left)
  const end=e=>{ if(!s) return; const t=mine(e.changedTouches); if(!t) return; const q=s; s=null; see(q,t); const d=done(q,e.timeStamp-q.t0); if(d){ if(e.cancelable) e.preventDefault(); hush(); o.go(d,q.on?q.x:0); } else back(q); };
  // (the browser took the finger away in the middle: what he had drawn by then is judged all the same)
  const gone=e=>{ if(!s) return; const q=s; s=null; const d=(q.on||q.pan||q.no)&&Math.abs(q.dx)>30?done(q,999):0; if(d){ hush(); o.go(d,q.on?q.x:0); } else back(q); };
  for(const N of ALL){ N.addEventListener('touchstart',start,{passive:true}); N.addEventListener('touchmove',move,{passive:false}); N.addEventListener('touchend',end); N.addEventListener('touchcancel',gone); }
  V.addEventListener('contextmenu',e=>{ if(/^(IMG|CANVAS)$/.test(e.target.tagName)) e.preventDefault(); }); }   // (a slow finger must not bring up the browser's picture menu)
// a page of a book shown inside a panel among other things: a finger drawn sideways over it opens the page after it, or the one before it (go(el,d))
function inline(sel,go){ let q=null; document.addEventListener('touchstart',e=>{ q=null; const t=e.touches[0], b=e.touches.length===1&&e.target.closest&&e.target.closest(sel); if(b&&!b.closest('[data-pts]')) q={b,x:t.clientX,y:t.clientY}; },{passive:true});
  document.addEventListener('touchend',e=>{ const s=q; q=null; if(!s) return; const t=e.changedTouches[0], dx=t.clientX-s.x, dy=t.clientY-s.y; if(Math.abs(dx)<24||Math.abs(dx)<Math.abs(dy)*1.3||(window.visualViewport&&visualViewport.scale>1.15)) return; if(e.cancelable) e.preventDefault(); hush(); go(s.b,dx>0?1:-1); },{passive:false}); }
{ let was=null; const A=window.MusahhihApp||window.MusahhihLib; if(A&&A.swipeZone) setInterval(()=>{ if(document.hidden) return; const on=SW.some(v=>v.isConnected&&v.getClientRects().length>0); if(on!==was){ was=on; try{ A.swipeZone(on); }catch(e){} } },500); }
function settle(e,x){ if(!e) return; e.style.transform=''; if(x&&e.animate) e.animate([{transform:X(x)},{transform:X(0)}],{duration:120,easing:'ease-out'}); }

// ---------- the pages of the scanned books: kept on the device, asked for ahead, drawn from the book's own file when it is here ----------
// His words (Dec 25 2026): «فيه بطء شديد جدا في فتح ملفات pdf … في كل ملفات pdf عالبرنامج». What made them slow: the archive's plain page pictures may not be read by a page,
// so nothing of them was ever kept and every opening asked for the same page again; each request went through one or two other addresses first; and a book whose
// file was already on the phone was still shown from the net in these windows. Now, for every book window alike (PageTurn.pix):
//   1. the book's own PDF, when it is on this device (the Android app's saved file, or a copy kept by the browser), drawn page by page and a few pages ahead
//   2. a picture kept on the device from an earlier look (Cache 'pages-v1', which sw.js already empties first when an update needs room)
//   3. the archive's server that holds the book, asked directly; a lighter picture of the page he is on stands in while the full one is on its way, and is replaced by itself
// Few requests at a time (3, and the page he is looking at goes first); a second server is asked only when the first is late.
const LIB=window.MusahhihLib||null, IA='https://archive.org/', EE=s=>encodeURIComponent(s).replace(/'/g,'%27'), nap=ms=>new Promise(r=>setTimeout(r,ms));
const net=navigator.connection||{}, dear=()=>!!net.saveData||net.type==='cellular';   // (data he pays for: nothing is fetched there but the pages he reads and the next ones)
const pix=(()=>{ const STORE='pages-v1', LSK='mus.ia', NF=new Set(); let K={}; try{ K=JSON.parse(localStorage.getItem(LSK))||{}; for(const k in K) if(!K[k]||!K[k].z) delete K[k]; }catch(e){}   // (a place written without its pictures, Dec 31, is looked up again)
  const keepK=(id,q)=>{ delete K[id]; K[id]=q; const k=Object.keys(K); while(k.length>160) delete K[k.shift()]; try{ localStorage.setItem(LSK,JSON.stringify(K)); }catch(e){} };
  let CP=null; const store=()=>CP||(CP=(window.caches?caches.open(STORE):Promise.reject(0)).catch(()=>{ CP=null; return null; }));
  // where a book's pictures stand: {i item, h servers, d folder, z zip, s start of a picture's name, x its end, g [[from, difference], …] between the page's place in the book and its picture's number, n pages, w the scan's usual width, f [name, size] of its PDF}
  const pics=/_(jp2|tif|jpg)\.(zip|tar)$/;
  const metaP=new Map(); function meta(it){ if(!metaP.has(it)) metaP.set(it,fetch(IA+'metadata/'+encodeURIComponent(it)).then(r=>r.json()).then(m=>{ if(!m||!m.files) throw new Error('item'); return {h:[...new Set([m.server,m.d1,m.d2].filter(Boolean))],d:m.dir,z:m.files.filter(f=>pics.test(f.name)).map(f=>f.name),f:m.files.filter(f=>/\.pdf$/i.test(f.name)&&f.source==='original').map(f=>[f.name,+f.size||0])}; }).catch(e=>{ metaP.delete(it); throw e; })); return metaP.get(it); }
  const fileOf=(m,stem)=>m.f.find(f=>f[0].replace(/\.pdf$/i,'')===stem)||(m.f.length===1&&m.z.length===1?m.f[0]:null);
  let BP=null; const baked=()=>BP||(BP=fetch('data/ia.json?v=4').then(r=>r.ok?r.json():{}).catch(()=>{ BP=null; return {}; }));   // (the program's own books: their places looked up beforehand, so that a first opening asks the archive for nothing but the page)
  const IP=new Map(); function info(id){ if(K[id]) return Promise.resolve(K[id]); if(!IP.has(id)) IP.set(id,(async()=>{ const b=await baked(); if(b[id]&&!NF.has(id)) return K[id]=b[id]; const q=await place(id); keepK(id,q); return q; })().catch(e=>{ IP.delete(id); throw e; })); return IP.get(id); }
  const placed=async id=>K[id]||(NF.has(id)?null:(await baked())[id]||null);   // what is known without asking the archive
  async function place(id){ const L=await list(id), i=id.indexOf('/'), it=i<0?id:id.slice(0,i), m=await meta(it), g=[]; let zip='', pre='', x='', dg=4;
    L.forEach((p,n)=>{ const u=new URL(p.u), Z=u.searchParams.get('zip'), F=u.searchParams.get('file'), t=/^(.*_)(\d{4,})(\.jp2)$/.exec(F||''); if(!Z||!t) throw new Error('form'); if(!n){ zip=Z; pre=t[1]; x=t[3]; dg=t[2].length; } else if(Z!==zip||t[1]!==pre) throw new Error('form'); const d=+t[2]-n; if(!g.length||g[g.length-1][1]!==d) g.push([n,d]); });
    if(!g.length||g.length>40) throw new Error('form'); const z=zip.startsWith(m.d+'/')?zip.slice(m.d.length+1):zip.split('/').slice(4).join('/'), ws=L.map(p=>p.w||0).sort((a,b)=>a-b), f=fileOf(m,z.replace(pics,'')); return {i:it,h:m.h,d:m.d,z,s:pre,x,g,n:L.length,w:ws[ws.length>>1],f:f||undefined,p:dg===4?undefined:dg}; }
  const num=(q,l)=>{ let d=0; for(const [a,b] of q.g||[]) if(l>=a) d=b; else break; return l+d; }, byNumber=q=>Object.assign({},q,{g:[],bad:q.bad||(q.g||[]).some(x=>x[1])?1:0}), file=(q,l)=>q.s+String(num(q,l)).padStart(q.p||4,'0')+q.x;
  const key=(q,l,r)=>IA+'download/'+q.i+'/'+(q.z+'/'+file(q,l)).split('/').map(EE).join('/')+'&ext=jpg&reduce='+r;
  const straight=(q,l,r,h)=>'https://'+h+'/view_archive.php?archive='+EE(q.d+'/'+q.z).replace(/%2F/g,'/')+'&file='+EE(file(q,l)).replace(/%2F/g,'/')+'&ext=jpg&reduce='+r;
  const iiif=(q,l,r)=>'https://iiif.archive.org/image/iiif/2/'+EE(q.i+'/'+q.z+'/'+file(q,l))+'/full/'+(r?'pct:'+100/(1<<r):'max')+'/0/default.jpg';
  // ---- one picture: from memory, from the device, else from the net, in its turn ----
  const MEM=new Map(), Q=[]; let run=0, puts=0;
  function get(q,l,r,pri,once){ const k=key(q,l,r); let m=MEM.get(k); if(m){ MEM.delete(k); MEM.set(k,m); if(pri<m.pri){ m.pri=pri; pump(); } return m.p; }
    m={k,q,l,r,pri,once}; MEM.set(k,m); m.p=load(m).catch(e=>{ if(MEM.get(k)===m) MEM.delete(k); throw e; }); m.p.catch(()=>{}); while(MEM.size>28) MEM.delete(MEM.keys().next().value); return m.p; }
  const here=async k=>{ const c=await store(), hit=c&&await c.match(k,{ignoreVary:true}).catch(()=>null); if(!hit||hit.type==='opaque') return null; const b=await hit.blob().catch(()=>null); return b&&b.size>500?b:null; };
  async function load(m){ const b=await here(m.k); if(b) return b; return new Promise((ok,no)=>{ m.ok=ok; m.no=no; Q.push(m); pump(); }); }
  function pump(){ Q.sort((a,b)=>a.pri-b.pri); while(Q.length&&run<(Q[0].pri?3:5)){ const m=Q.shift(); run++; pull(m).then(b=>{ m.ok(b); if(!m.once) save(m.k,b); },m.no).finally(()=>{ run--; pump(); }); } }
  // (pages asked for ahead and not begun, of a place he has left)
  function leave(q,l,far){ for(let i=Q.length;i--;){ const m=Q[i]; if(m.pri&&m.q===q&&Math.abs(m.l-l)>far){ Q.splice(i,1); m.no(new Error('left')); } } }
  function pull(m){ const {q,l,r}=m, U=(q.h||[]).slice(0,2).map((h,n)=>[straight(q,l,r,h),n]).concat([[m.k,-1],[iiif(q,l,r),-1]]);
    return new Promise((ok,no)=>{ let i=0, live=0, done=0, T=0, bad=0; const AC=[], over=setTimeout(()=>fin(null,new Error('late')),45000);
      const fin=(b,e,n)=>{ if(done) return; done=1; clearTimeout(T); clearTimeout(over); AC.forEach((a,j)=>j!==n&&a.abort()); if(b){ if(n===1&&q.h&&q.h[1]&&U[1][1]===1) q.h=[q.h[1],q.h[0],...q.h.slice(2)]; ok(b); } else no(e); };
      const next=()=>{ clearTimeout(T); if(done||i>=U.length) return; const n=i++, ac=new AbortController(); AC[n]=ac; live++; T=setTimeout(next,m.pri?8000:3500);
        fetch(U[n][0],{mode:'cors',credentials:'omit',signal:ac.signal}).then(async x=>{ if(!x.ok||!/^image\//.test(x.headers.get('content-type')||'')) throw new Error('http '+x.status); if(!done&&n===i-1){ clearTimeout(T); T=setTimeout(next,15000); } const b=await x.blob(); if(b.size<500) throw new Error('empty'); return b; })
          .then(b=>fin(b,null,n),e=>{ live--; if(done) return; if(U[n][1]>=0&&++bad===2) q.h=[];   // (neither server has it any more: from now on the archive itself is asked where it stands)
              if(i<U.length) next(); else if(!live) fin(null,e); }); };
      next(); }); }
  // the first glimpse of the page he is on: the archive's image service answers sooner with a lighter picture of the same size (about a third of the bytes); the full one takes its place
  const NG=new Map(); function first(q,l,r){ if((NG.get(q.i)||0)>1) return Promise.reject(0); const ac=new AbortController(), T=setTimeout(()=>ac.abort(),12000); return fetch(iiif(q,l,r),{mode:'cors',credentials:'omit',signal:ac.signal}).then(x=>{ if(!x.ok) throw new Error('http '+x.status); NG.delete(q.i); return x.blob(); }).catch(e=>{ NG.set(q.i,(NG.get(q.i)||0)+1); throw e; }).finally(()=>clearTimeout(T)); }
  const VIEW=/&ext=jpg&reduce=[1-4]$|&drawn=\d+$|\/iiif\/2\/.*\/full\/pct:/;
  const slim=()=>!!(window.Phone&&Phone.tight&&Phone.tight());
  async function room(c,n){ const L=(await c.keys()).filter(x=>VIEW.test(x.url)); for(const x of L.slice(0,n)) await c.delete(x); return L.length; }
  async function save(k,b){ const c=await store(); if(!c) return; const put=()=>c.put(k,new Response(b,{headers:{'content-type':b.type||'image/jpeg','content-length':String(b.size)}})); try{ await put(); }catch(e){ try{ if(await room(c,60)) await put(); }catch(e2){} }
    if(++puts%(slim()?20:80)===0){ const L=(await c.keys()).filter(x=>VIEW.test(x.url)); for(const x of L.slice(0,Math.max(0,L.length-(slim()?250:2000)))) await c.delete(x); } }   // (the oldest go first; on a phone short of room far fewer are kept)
  // ---- the book's own PDF on this device ----
  // (the pictures in a page are handed over as plain points, not as pictures of the screen's chip: those were lost when its memory ran short, and the paper came out black, Dec 31)
  // the reader of PDF files is one of the program's own files (pdfjs/, Mozilla's pdf.js 4.10.38, Apache-2.0), saved with every version: brought from elsewhere it could be missing
  // without a connection, and then no saved mushaf opened at all (his report Dec 31 2026). The other place is asked only when ours does not answer
  const OLDW=!(Promise.withResolvers&&URL.parse), PJ='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/'+(OLDW?'legacy/':'')+'build/', PO=n=>new URL('pdfjs/'+(OLDW?'legacy/':'')+n+'?v=1',document.baseURI).href; let ENG=null;
  const pjText=async n=>{ let q=await fetch(PO(n)).catch(()=>null); if(!q||!q.ok) q=await fetch(PJ+n).catch(e=>{ throw new Error('reader: '+e.message); }); if(!q.ok) throw new Error('reader: http '+q.status); return q.text(); };
  // (one reader of PDF files for the whole program, opened once: each window had its own, begun anew. It is handed to every file by name, so that closing one file never closes the others)
  // (an answer that does not come counts as a failure: a file that could not be opened left its page waiting for ever, his report Dec 30 2026. After a late answer the reader itself is begun anew: fresh())
  const inTime=(p,ms)=>new Promise((ok,no)=>{ const t=setTimeout(()=>no(new Error('late')),ms); Promise.resolve(p).then(v=>{ clearTimeout(t); ok(v); },e=>{ clearTimeout(t); no(e); }); });
  let PORT=null, GEN=0; const fresh=()=>{ GEN++; ENG=null; DOCS.clear(); if(PORT){ try{ PORT.terminate(); }catch(e){} PORT=null; } }, forget=at=>{ const o=DOCS.get(at); if(o){ DOCS.delete(at); o.then(d=>d.destroy()).catch(()=>{}); } };
  const pdfjs=()=>ENG||(ENG=(async()=>{ const wk=pjText('pdf.worker.min.mjs'); wk.catch(()=>{}); const m=await import(PO('pdf.min.mjs')).catch(()=>import(PJ+'pdf.min.mjs')).catch(e=>{ throw new Error('reader: '+(e&&e.message||e)); }); let worker=null; try{ worker=new m.PDFWorker({port:PORT=new Worker(URL.createObjectURL(new Blob([await wk],{type:'text/javascript'})),{type:'module'})}); await worker.promise; }catch(e){ worker=null; m.GlobalWorkerOptions.workerSrc=PO('pdf.worker.min.mjs'); }
    return Object.create(m,{getDocument:{value:o=>m.getDocument(worker?Object.assign({worker},o):o)}}); })().catch(e=>{ ENG=null; throw e; }));
  const fromBlob=(pj,b)=>{ const T=new pj.PDFDataRangeTransport(b.size,null); T.requestDataRange=(a,z)=>{ b.slice(a,z).arrayBuffer().then(x=>T.onDataRange(a,new Uint8Array(x))).catch(()=>{}); }; return pj.getDocument({range:T,length:b.size,rangeChunkSize:1<<19,disableAutoFetch:true,disableStream:true,isEvalSupported:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false}).promise; };
  // a file saved by the Android app: read piece by piece from the phone, each piece asked for three times and held against what was asked, so what goes wrong is known by its name.
  // look(): what the phone answers for the file: {st: answer, size, pdf: begins as a PDF, err}
  async function look(u){ const o={st:0,size:0,pdf:false}; try{ const q=await fetch(u,{headers:{Range:'bytes=0-1023'}}); o.st=q.status; const cr=/\/(\d+)$/.exec(q.headers.get('content-range')||''); o.size=cr?+cr[1]:0;
      const g=q.body.getReader(), h=[]; let n=0; while(n<1024){ const x=await g.read(); if(x.done) break; h.push(x.value); n+=x.value.length; } g.cancel().catch(()=>{}); o.pdf=h.some(b=>String.fromCharCode(...b.subarray(0,1024)).includes('%PDF')); }catch(e){ o.err=String(e&&e.message||e); } return o; }
  async function piece(u,a,z){ let why=''; for(let n=0;n<3;n++){ if(n) await new Promise(q=>setTimeout(q,150*n)); try{ const q=await fetch(u,{headers:{Range:'bytes='+a+'-'+(z-1)}}); if(q.status!==206){ why=q.status; q.body&&q.body.cancel().catch(()=>{}); continue; } const b=await q.arrayBuffer(); if(b.byteLength===z-a) return new Uint8Array(b); why='short '+b.byteLength; }catch(e){ why=e&&e.message||e; } } throw new Error('read: '+why); }
  async function fromLib(pj,u){ const o=await look(u); if(o.err||(o.st!==206&&o.st!==200)) throw new Error('read: '+(o.err||o.st)); if(!o.pdf) throw new Error('head');
    if(o.st===200||!o.size){ const b=await (await fetch(u)).blob(); return fromBlob(pj,b); }   // a phone that gives the file only whole
    let no; const bad=new Promise((_,q)=>no=q); bad.catch(()=>{}); const N=o.size, one=(a,z)=>piece(u,a,z);
    // (tayfast.js: a short tail behind the file, so that only the pieces of the page itself are read, instead of the whole file)
    let X=null; if(window.FastPdf) try{ const x=await FastPdf.tail(N,one); X=x&&x.tail; }catch(e){ if(/^read/.test(e.message)) throw e; }
    const get=async(a,z)=>{ if(!X||z<=N) return one(a,z); if(a>=N) return X.slice(a-N,z-N); const h=new Uint8Array(z-a); h.set(await one(a,N)); h.set(X.subarray(0,z-N),N-a); return h; }, L=N+(X?X.length:0);
    const T=new pj.PDFDataRangeTransport(L,null); T.requestDataRange=(a,z)=>{ get(a,z).then(x=>T.onDataRange(a,x),no); };
    const d=await Promise.race([pj.getDocument({range:T,length:L,rangeChunkSize:X?1<<16:1<<19,disableAutoFetch:true,disableStream:true,isEvalSupported:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false}).promise,bad]); try{ Object.defineProperty(d,'fault',{value:bad}); Object.defineProperty(d,'quick',{value:!!X}); }catch(e){} return d; }
  const fromURL=(pj,u)=>/\/__lib\//.test(u)?fromLib(pj,u):pj.getDocument({url:u,rangeChunkSize:1<<19,disableAutoFetch:true,disableStream:true,isEvalSupported:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false}).promise;
  // the last three files stay open, so a book closed and opened again does not begin anew. at = a name for the file, src = its address or the file itself
  const DOCS=new Map(); function doc(at,src){ let p=DOCS.get(at); if(p) DOCS.delete(at); else { p=inTime(pdfjs().then(pj=>typeof src==='string'?fromURL(pj,src):fromBlob(pj,src)),60000); p.catch(e=>{ if(DOCS.get(at)!==p) return; DOCS.delete(at); if(e&&e.message==='late') fresh(); }); } DOCS.set(at,p); while(DOCS.size>3){ const [k,o]=DOCS.entries().next().value; DOCS.delete(k); o.then(d=>d.destroy()).catch(()=>{}); } return p; }
  const wkey=(id,z)=>{ let h=5381; for(const c of id) h=(h*33^c.charCodeAt(0))>>>0; return 'w'+z+'-'+h.toString(36); };   // (waqf.js names its saved files so)
  const corsU=q=>IA+'cors/'+q.i+'/'+q.f[0].split('/').map(EE).join('/'), libKey=q=>{ try{ const a='f'+q.f[1], b=wkey(q.i+'/'+q.f[0].replace(/\.pdf$/i,''),q.f[1]), s=JSON.parse(LIB.status(JSON.stringify([a,b]))); return [a,b].find(k=>s[k]&&s[k].s==='done')||''; }catch(e){ return ''; } };
  async function own(q){ if(!q.f||!q.f[1]||!q.n||q.bad) return null; if(q._no>Date.now()) return null; let at='', src=null;
    if(LIB){ const k=libKey(q); if(k){ at='lib:'+k; src=new URL('__lib/'+k+'.pdf',document.baseURI).href; } }
    if(!at&&window.MyBooks&&MyBooks.bySize){ const b=await MyBooks.bySize(q.f[1]).catch(()=>null); if(b){ at='mine:'+q.f[1]; src=b; } }   // (the same file among his own, «ملفات كتبي»)
    if(!at){ const c=await store(), hit=c&&await c.match(corsU(q)).catch(()=>null); if(hit){ const b=await hit.blob(); if(b.size===q.f[1]){ at='web:'+q.i+'/'+q.f[0]; src=b; } } }
    if(!at){ Object.defineProperty(q,'_no',{value:Date.now()+6000,configurable:true,writable:true}); return null; }
    try{ const d=await doc(at,src); if(d.numPages===q.n) return d; q.bad=1; }catch(e){ Object.defineProperty(q,'_no',{value:Date.now()+60000,configurable:true,writable:true}); } return null; }   // (its pages must be the pictures' pages, one for one)
  // one page drawn at a time, the one he is looking at first
  const DQ=[]; let drawing=0; const step=async()=>{ if(drawing) return; drawing=1; while(DQ.length){ DQ.sort((a,b)=>a.pri-b.pri); const t=DQ.shift(); try{ t.ok(await inTime(t.f(),75000)); }catch(e){ t.no(e); if(e&&e.message==='late') fresh(); } } drawing=0; };
  const drawAt=(d,n,w,pri)=>{ let t; const p=new Promise((ok,no)=>{ t={pri,ok,no,f:async()=>{ const g=await d.getPage(n), v0=g.getViewport({scale:1}), sc=Math.min(w/v0.width,Math.sqrt(16e6/(v0.width*v0.height))), vp=g.getViewport({scale:sc}), c=document.createElement('canvas'); c.width=Math.floor(vp.width); c.height=Math.floor(vp.height); await g.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; g.cleanup(); return c; }}; DQ.push(t); step(); }); p.first=()=>{ t.pri=0; }; return p; };
  // ---- the whole file, kept in the background while he reads: then every page of the book opens from the device, also without a connection ----
  const SV=new Set(); async function save1(q,title){ if(!q.f||!q.f[1]||!q.n||q.bad||SV.has(q)||!navigator.onLine||dear()||slim()) return; SV.add(q); const z=q.f[1];
    if(LIB){ if(libKey(q)) return; try{ if(z<3e8&&+LIB.free()>z+1.5e9&&!(window.Phone&&Phone.tight())) LIB.start('f'+z,q.i+'/'+q.f[0],title); }catch(e){} return; }
    if(z>6e7||(net.effectiveType&&net.effectiveType!=='4g')) return; const c=await store(); if(!c||await c.match(corsU(q)).catch(()=>1)) return; try{ const e=await navigator.storage.estimate(); if(e.quota-e.usage<z*5) return; }catch(e){}
    try{ const r=await fetch(corsU(q),{mode:'cors',credentials:'omit',priority:'low'}); if(!r.ok) throw 0; const b=await r.blob(); if(b.size===z){ await c.put(corsU(q),new Response(b,{headers:{'content-type':'application/pdf'}})); if(q._no) q._no=0; await own(q); } }catch(e){ SV.delete(q); } }
  const toImg=async b=>{ const u=URL.createObjectURL(b), im=new Image(); im.decoding='async'; im.src=u; setTimeout(()=>URL.revokeObjectURL(u),60000); await im.decode().catch(()=>new Promise((ok,no)=>{ if(im.complete&&im.naturalWidth) ok(); else { im.onload=ok; im.onerror=()=>no(new Error('img')); } })); if(!(im.naturalWidth>1)) throw new Error('empty'); return im; };
  // a kept copy that cannot be read is thrown away and the page asked for again (with no connection it is left: the fault may be a full memory, not the copy)
  const toss=async k=>{ if(!navigator.onLine) return; MEM.delete(k); const c=await store(); if(c) await c.delete(k,{ignoreVary:true}).catch(()=>{}); };
  const shot=(q,l,r,pri,once)=>get(q,l,r,pri,once).then(b=>toImg(b).catch(async e=>{ if(!navigator.onLine) throw e; await toss(key(q,l,r)); return toImg(await get(q,l,r,pri,once)); }));
  const rFor=(q,need)=>{ if(!q.w) return 1; let r=0; while(r<3&&q.w/(1<<(r+1))>=need*0.92) r++; return r; };
  // a page drawn from the book's file is kept as a picture too, once he has stayed on it a moment: the next time it shows before the file is even opened
  const dkey=(q,l,w)=>key(q,l,0)+'&drawn='+Math.round(w), keep=(k,c)=>new Promise(z=>{ if(!c||!c.isConnected||c.width<100) return z(0); c.toBlob(b=>{ if(b&&b.size>500) save(k,b).then(()=>z(1),()=>z(0)); else z(0); },'image/webp',0.95); });
  // ---- one page's element ----
  // o.need() = how many points wide the screen shows it, o.alt, o.put(box, picture, leaf, how many times it was made smaller) = after every picture that comes into it. The answer's hurry() = he is on this page now
  function el(q,l,o){ let go=null; const now=new Promise(z=>go=z); let dr=null, hot=0; const hurry=()=>{ if(hot) return; hot=1; go(); if(dr) dr.first(); }; if(o.now) hurry();
    const box=document.createElement('div'); box.className='ptp'; box._pix={q,l,o}; const put=(im,r)=>{ if(o.alt){ im.alt=o.alt; im.setAttribute('aria-label',o.alt); } if(im.tagName==='CANVAS') im.setAttribute('role','img'); im._r=r; const old=box.querySelector('img,canvas'); if(old){ old.replaceWith(im); if(old.tagName==='CANVAS') old.width=old.height=0; } else box.prepend(im); if(o.put) o.put(box,im,l,r); };
    const p=(async()=>{ const r0=rFor(q,o.need());
      // (this page's picture is on the device already: nothing shows sooner, and the book's file is opened meanwhile for the pages after it)
      const Q0=own(q), b0=await here(key(q,l,r0)); if(b0) try{ put(await toImg(b0),r0); return box; }catch(e){ await toss(key(q,l,r0)); }
      const b1=q.f&&await here(dkey(q,l,o.need())); if(b1) try{ put(await toImg(b1),-1); return box; }catch(e){ await toss(dkey(q,l,o.need())); }
      const d=await Q0; if(d&&l+1<=d.numPages) try{ dr=drawAt(d,l+1,o.need(),hot?0:1); const c=await dr; put(c,-1); now.then(()=>nap(900)).then(()=>keep(dkey(q,l,o.need()),c)); return box; }catch(e){}
      const r=r0; return new Promise((ok,no)=>{ let full=0, tries=0;
        const main=()=>shot(q,l,r,hot?0:1).then(im=>{ full=1; if(!q.w){ q.w=im.naturalWidth<<r; } put(im,r); ok(box); if(r&&im.naturalWidth<o.need()*0.8) shot(q,l,r-1,hot?0:2).then(x=>{ if(box.querySelector('img')===im) put(x,r-1); }).catch(()=>{}); },
          e=>{ if(!box.firstElementChild){ no(e); return; } if(++tries<6&&e.message!=='left') setTimeout(()=>{ if(box.isConnected) main(); },2500*tries); });   // (only the lighter copy came: the full one is asked for again)
        main(); now.then(async()=>{ get(q,l,r,0).catch(()=>{}); await nap(120); if(full) return; first(q,l,net.downlink&&net.downlink<1.5?r+1:r).then(toImg).then(im=>{ if(!full){ put(im,r); im._r=r; ok(box); } }).catch(()=>{}); }); }); })();
    p.catch(()=>{}); p.hurry=hurry; return p; }
  // the same for a book whose place is still being looked up (Q = the answer to come)
  function later(Q,l,o){ let go=null, h=!!o.now; const P=Promise.resolve(Q).then(q=>{ if(!q) throw new Error('place'); const p=el(q,l,Object.assign({},o,{now:h})); go=p.hurry; return p; }); P.catch(()=>{}); P.hurry=()=>{ h=true; if(go) go(); }; return P; }
  // is anything of this book on the device: its own file, or a page seen before
  const some=async q=>{ if(await own(q)) return true; const c=await store(), p=IA+'download/'+EE(q.i)+'/'; return !!c&&(await c.keys()).some(x=>x.url.startsWith(p)); };
  // enlarged: the scan's full size, or the page drawn again for the larger size, takes the picture's place
  async function sharp(box,big){ const x=box&&box._pix; if(!x||x.busy) return; const im=box.querySelector('img,canvas'); if(!im||box._full) return; x.busy=1; try{ const d=await own(x.q); if(d){ const c=await drawAt(d,x.l+1,x.o.need()*(big||2.2),0); const i1=box.querySelector('img,canvas'); if(box.isConnected&&i1){ box._full=1; i1.replaceWith(c); if(i1.tagName==='CANVAS') i1.width=i1.height=0; c._r=-1; c.setAttribute('role','img'); if(x.o.alt) c.setAttribute('aria-label',x.o.alt); if(x.o.put) x.o.put(box,c,x.l,-1); } }
      else if(im._r){ const f=await shot(x.q,x.l,0,0,1), i2=box.querySelector('img'); if(i2&&f.naturalWidth>i2.naturalWidth){ if(x.o.alt) f.alt=x.o.alt; f._r=0; i2.replaceWith(f); if(x.o.put) x.o.put(box,f,x.l,0); } box._full=1; } }catch(e){} x.busy=0; }
  const drop=b=>{ const c=b&&b.querySelector&&b.querySelector('canvas'); if(c) c.width=c.height=0; };
  // the place of a book whose servers no longer answer is looked up again, once
  const lost=id=>{ if(NF.has(id)) return false; NF.add(id); delete K[id]; IP.delete(id); return true; };
  const need=V=>Math.max(800,Math.min(1600,Math.round((V&&V.clientWidth||innerWidth)*Math.min(window.devicePixelRatio||1,3))));
  // a page that a button on the screen leads to: made ready before he presses it
  const warm=(q,l,w,pri)=>dear()&&pri!==0?Promise.resolve():own(q).then(d=>{ if(!d) return get(q,l,rFor(q,w||need()),pri==null?2:pri); }).catch(()=>{});
  return {here,keep,some,info,placed,byNumber,later,meta,fileOf,key,get,el,sharp,drop,leave,own,save:save1,warm,need,lost,pdfjs,doc,toImg,shot,rFor,num,inTime,fresh,forget,look,gen:()=>GEN,has:id=>!!K[id]}; })();

// ---------- one page at a time ----------
// o.min(), o.max(); o.el(n) = the page's element, ready to be seen (or a promise of it); o.say(n,waiting); o.shown(n,el,first); o.near = how many pages are kept ready ahead (one behind); o.left = the book is read from the left
function pages(V,o){ const WAIT='<span class="ptw">جارٍ فتح الصفحة…</span>';   // (written only when the page is late)
  let n=null, shown=null, cur=null, tok=0, stop=null, way=1, C=new Map(); const near=o.near||2;
  const get=(k,now)=>{ let q=C.get(k); if(!q){ q={}; C.set(k,q); let r; try{ r=o.el(k,now); }catch(e){ r=Promise.reject(e); } q.h=r&&r.hurry; q.p=Promise.resolve(r).then(e=>q.e=e,er=>{ if(C.get(k)===q) C.delete(k); throw er; }); q.p.catch(()=>{}); } else if(now&&!q.e&&q.h) q.h(); return q; };
  const has=k=>k!=null&&k>=o.min()&&k<=o.max(), note=h=>{ const e=document.createElement('div'); e.className='ptn'; e.innerHTML=h; return e; };
  function put(e,d,x){ if(stop) stop(); const old=cur, top=V.scrollTop, left=V.scrollLeft, w=V.clientWidth; let g=null; if(old) old.style.transform=''; e.style.transform='';
    if(d&&old&&old!==e&&old.isConnected&&w&&V.animate){ g=document.createElement('div'); g.className=V.className+' ptg'; Object.assign(g.dataset,V.dataset); g.style.cssText='left:'+V.offsetLeft+'px;top:'+V.offsetTop+'px;width:'+w+'px;height:'+V.clientHeight+'px'; g.append(old); }
    V.replaceChildren(e); cur=e; V.scrollTop=0; V.scrollLeft=o.left?0:V.scrollWidth;
    if(!g) return; V.after(g); g.scrollTop=top; g.scrollLeft=left; const op={duration:MS,easing:'cubic-bezier(.2,.7,.3,1)'}, a=g.animate([{transform:X(x||0)},{transform:X(d*w)}],op), b=V.animate([{transform:X((x||0)-d*w)},{transform:X(0)}],op);
    stop=()=>{ stop=null; a.onfinish=null; a.cancel(); b.cancel(); g.remove(); }; a.onfinish=()=>{ if(stop) stop(); }; }
  async function go(k,x,first){ if(!has(k)) return false; const my=++tok; if(n!=null&&k!==n) way=k>n?1:-1; n=k; const q=get(k,1); let e=q.e, bad=0;
    if(!e){ o.say(k,1); if(first||!cur){ V.replaceChildren(cur=note(WAIT)); shown=null; x=0; }
      // (a page still on its way: the turn does not wait for it. The page he left goes out at once, a white one stands in its place, and the picture comes into it)
      else { await Promise.race([q.p.catch(()=>{}),new Promise(z=>setTimeout(z,80))]); if(my!==tok) return false; if(!q.e){ put(note(WAIT),shown==null?0:Math.sign(k-shown),x); shown=k; x=0; } }
      try{ e=await q.p; }catch(er){ bad=1; e=note('لم تُفتح صورة هذه الصفحة الآن، وتحتاج إلى الإنترنت أول مرة.<br><button type="button" data-ptre="1">أعد المحاولة</button>'); } if(my!==tok) return false; }
    put(e,first||shown==null?0:Math.sign(k-shown),x); shown=k; o.say(k,0); if(!bad&&o.shown) o.shown(k,e,first);
    setTimeout(()=>{ if(my!==tok) return; if(o.left0) o.left0(k,near+1); for(let j=1;j<=near;j++) for(const i of j===1?[k+way,k-way]:[k+way*j]) if(has(i)) get(i); for(const [i,c] of [...C]) if(Math.abs(i-k)>near+1){ C.delete(i); if(o.drop) c.p.then(o.drop,()=>{}); } },40); return !bad; }
  V.addEventListener('click',e=>{ if(e.target.closest('[data-ptre]')){ e.stopPropagation(); C.delete(n); go(n,0,shown==null); } });
  swipe(V,{el:()=>cur,can:d=>n!=null&&has(n+d),zones:o.zones,go:(d,x)=>go(n+d,x)});
  return {go,has,turn:d=>go(n+d,0),get n(){ return n; },get el(){ return cur; },clear(){ ++tok; if(stop) stop(); if(o.drop) for(const c of C.values()) c.p.then(o.drop,()=>{}); C.clear(); n=shown=cur=null; V.replaceChildren(); }}; }
// a tap on the page enlarges it around the finger, a second tap brings it back
function tapZoom(V,then){ V.addEventListener('click',ev=>{ const t=ev.target; if(t.tagName!=='IMG'&&t.tagName!=='CANVAS') return; const r=t.getBoundingClientRect(), fx=(ev.clientX-r.left)/r.width, fy=(ev.clientY-r.top)/r.height, big=V.classList.toggle('big'), q=t.getBoundingClientRect(); if(big){ V.scrollLeft=fx*q.width-V.clientWidth/2; V.scrollTop=fy*q.height-V.clientHeight/2; } if(then) then(big); }); }
function state(root,R){ const p=!R.has(R.n-1), x=!R.has(R.n+1); root.querySelectorAll('[data-pt="-1"]').forEach(b=>b.disabled=p); root.querySelectorAll('[data-pt="1"]').forEach(b=>b.disabled=x); }

// ---------- a window for one book ----------
// o as in pages(), and: title() = the book's name, label(n) = the page's number, cls = a class for the scroller
function win(id,o){ const Z=document.createElement('dialog'); Z.id=id; Z.className='ptW'; Z.setAttribute('aria-label','صفحة الكتاب مكبَّرة');
  Z.innerHTML='<div class="ptT">'+arrow(-1)+'<b></b>'+arrow(1)+'<button type="button" class="ptx" aria-label="إغلاق">✕</button></div><div class="ptv '+(o.cls||'')+'"></div><div class="ptF">'+arrow(-1)+'<span role="status"></span>'+arrow(1)+'</div>'; document.body.appendChild(Z);
  const V=Z.querySelector('.ptv'), B=Z.querySelector('.ptT b'), S=Z.querySelector('.ptF span');
  const R=pages(V,Object.assign({drop:pix.drop},o,{shown:(k,e,first)=>{ if(V.classList.contains('big')&&e._pix) pix.sharp(e); if(o.shown) o.shown(k,e,first); },zones:[...Z.querySelectorAll('.ptT,.ptF')],say:(k,w)=>{ B.textContent=o.title(); S.textContent=o.label(k)+(w?'، جارٍ فتحها…':''); state(Z,R); }}));
  if(!window.Win){ addEventListener('popstate',()=>{ if(Z.open) Z.close(); }); Z.addEventListener('close',()=>{ try{ if(history.state&&history.state.pt===id) history.back(); }catch(e){} }); }   // (mawsua.html has no ui2.js: there the phone's Back is kept here)
  const sharp=()=>{ if(R.el&&R.el._pix) pix.sharp(R.el); };
  tapZoom(V,big=>{ if(big) sharp(); if(o.zoomed) o.zoomed(big,R); }); if(window.visualViewport) visualViewport.addEventListener('resize',()=>{ if(Z.open&&visualViewport.scale>1.3) sharp(); });
  let FT0=0; const whole=()=>{ clearTimeout(FT0); if(o.file) FT0=setTimeout(async()=>{ if(!Z.open) return; try{ const q=await o.file(); if(q&&Z.open) pix.save(q,o.title()); }catch(e){} },6000); };   // (the book's own file, once he has stayed in it a little: see save1)
  Z.addEventListener('click',ev=>{ ev.stopPropagation(); const b=ev.target.closest('.pta,.ptx'); if(!b) return; if(b.dataset.pt) R.turn(+b.dataset.pt); else Z.close(); });
  Z.addEventListener('keydown',ev=>{ const d=ev.key==='ArrowLeft'?1:ev.key==='ArrowRight'?-1:0; if(d&&!V.classList.contains('big')){ ev.preventDefault(); R.turn(d); } });
  Z.addEventListener('close',()=>{ if(Z.open) return; R.clear(); if(o.closed) o.closed(); });   // (told a moment late: by then the window may be open again on another page)
  const show=()=>{ if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } if(!window.Win) try{ history.pushState({pt:id},''); }catch(e){} } Z.classList.remove('tdrop'); };
  return {Z,V,R,open(k){ k=Math.max(o.min(),Math.min(o.max(),k)); R.clear();   /* (never a page the book does not have: that left the window empty) */ V.classList.remove('big'); show(); whole(); return R.go(k,0,1); },
    text(h){ R.clear(); V.classList.remove('big'); show(); B.textContent=o.title(); S.textContent=''; Z.querySelectorAll('.pta').forEach(b=>b.disabled=true); const e=document.createElement('div'); e.className='ptn'; e.innerHTML=h; V.replaceChildren(e); }}; }

// ---------- pages that stand one under another ----------
// the strip goes out with the finger, the place is changed while it is off the screen, and it comes in from the other side
function jump(V,el,d,x,place){ const w=V.clientWidth; el.style.transform=''; if(!w||!el.animate){ place(); return; } if(el._pj) el._pj();
  const a=el.animate([{transform:X(x||0)},{transform:X(d*w)}],{duration:70,easing:'linear'}); let b=null; el._pj=()=>{ el._pj=null; a.onfinish=null; a.cancel(); if(b) b.cancel(); else place(); };
  a.onfinish=()=>{ place(); b=el.animate([{transform:X(-d*w)},{transform:X(0)}],{duration:130,easing:'cubic-bezier(.2,.7,.3,1)'}); b.onfinish=()=>{ el._pj=null; }; }; }

// ---------- a book on the Internet Archive ----------
// id = "item" or "item/file"; the archive's own list of the book's pages gives their number and addresses, and until it arrives the page asked for is opened by its number
const E=encodeURIComponent, img=u=>new Promise((ok,no)=>{ const im=new Image(); im.decoding='async'; im.onload=()=>im.naturalWidth>1?im.decode().catch(()=>{}).then(()=>ok(im)):no(new Error('empty')); im.onerror=()=>no(new Error('img')); im.src=u; });
const LS=new Map(); function list(id){ if(!LS.has(id)) LS.set(id,(async()=>{ const i=id.indexOf('/'), it=i<0?id:id.slice(0,i); let bk=i<0?'':id.slice(i+1), er;
    const m=await (await fetch('https://archive.org/metadata/'+E(it))).json(); if(!m||!m.files) throw new Error('item'); if(!bk){ const z=m.files.find(f=>/_(jp2|tif|jpg)\.(zip|tar)$/.test(f.name)); if(!z) throw new Error('pictures'); bk=z.name.replace(/_(jp2|tif|jpg)\.(zip|tar)$/,''); }
    for(const h of new Set([m.server,m.d1,m.d2].filter(Boolean))) try{ const j=await (await fetch('https://'+h+'/BookReader/BookReaderJSIA.php?id='+E(it)+'&itemPath='+E(m.dir)+'&server='+h+'&format=json&subPrefix='+E(bk)+'&requestUri='+E('/details/'+id))).json(), L=j.data.brOptions.data.flat(); if(L.length) return L.map(p=>({u:p.uri,w:p.width})); }catch(e){ er=e; }
    throw er||new Error('list'); })().catch(e=>{ LS.delete(id); throw e; })); return LS.get(id); }
// o.say(n,waiting,all), o.fail() when the book's pages cannot be had this way
function arc(V,id,o){ let L=null, q=null, dead=0; const alive=()=>!dead, i=id.indexOf('/'), base='https://archive.org/download/'+(i<0?E(id):E(id.slice(0,i))+'/'+E(id.slice(i+1)))+'/page/n', need=()=>pix.need(V), all=()=>q?q.n:L?L.length:0;
  const wrap=im=>{ const b=document.createElement('div'); b.className='ptp'; b.append(im); return b; };
  // a book of an unusual make (its pictures cannot be asked for one by one from its own server): the archive's page pictures, as before
  const old=async k=>{ const at=k=>{ const p=L&&L[k]; if(!p) return base+k+'_w1000.jpg'; let s=1; while(p.w/(s*2)>=need()) s*=2; return p.u+'&scale='+s; }; let im; try{ im=await img(at(k)); }catch(e){ if(!L) await list(id).then(l=>L=l).catch(()=>{}); im=await img(L?base+k+'_w1000.jpg':at(k)); } im.alt='صفحة الكتاب '+AR(k+1); return wrap(im); };
  const known=pix.info(id).then(x=>q=x,()=>null); if(!pix.has(id)) list(id).then(l=>{ L=L||l; }).catch(()=>{});
  // a book opened for the first time, whose place is not known yet: the page is asked for by its number at once, and the picture from the book's own server takes its place
  const quick=k=>new Promise((ok,no)=>{ let box=null, full=0, bad=0; const fail=e=>{ if(++bad>1) no(e); }; old(k).then(b=>{ if(!full) ok(box=b); },fail); known.then(()=>{ if(!q) throw new Error('place'); return pix.el(q,k,{now:1,need,alt:'صفحة الكتاب '+AR(k+1)}); }).then(b=>{ full=1; if(box){ box.replaceChildren(b); box._pix=b._pix; } else ok(b); },fail); });
  const el=(k,now)=>{ let go=null, h=!!now; const P=(async()=>{ if(!q&&h&&!pix.has(id)) return quick(k); if(!q) await known; if(!q) return old(k); const p=pix.el(q,k,{now:h,need,alt:'صفحة الكتاب '+AR(k+1)}); go=p.hurry; if(h) go(); try{ return await p; }catch(e){ if(e.message==='left'||!navigator.onLine||!pix.lost(id)) throw e; q=await pix.info(id); return pix.el(q,k,{now:1,need,alt:'صفحة الكتاب '+AR(k+1)}); } })(); P.hurry=()=>{ h=true; if(go) go(); }; return P; };
  const R=pages(V,{min:()=>0,max:()=>all()?all()-1:1e9,near:4,zones:o.zones,el,drop:pix.drop,left0:(k,f)=>{ if(q) pix.leave(q,k,f); },say:(k,w)=>{ if(!dead) o.say(k,w,all()); },shown:()=>{ if(V.classList.contains('big')) sharp(); }});
  // enlarged: the scan's full size takes the picture's place
  function sharp(){ const e=R.el, im=e&&e.querySelector('img'); if(e&&e._pix){ pix.sharp(e); return; } const p=L&&L[R.n]; if(!im||!p||im.dataset.full) return; im.dataset.full=1; img(p.u+'&scale=1').then(f=>{ if(im.isConnected&&f.naturalWidth>im.naturalWidth) im.src=f.src; }).catch(()=>{ delete im.dataset.full; }); }
  const zm=()=>{ if(alive()&&visualViewport.scale>1.3) sharp(); }; if(window.visualViewport) visualViewport.addEventListener('resize',zm);
  const fit=()=>{ if(dead||R.n==null||!all()) return; if(R.n>=all()) R.go(all()-1,0,1); else o.say(R.n,!R.el||R.el.className==='ptn',all()); };
  // (the list of pages did not come: the pages are opened by their numbers meanwhile and the list is asked for again; the archive's own viewer, which no finger turns, only when the pictures do not come either)
  const want=k=>list(id).then(l=>{ if(dead) return; L=l; fit(); }).catch(()=>{ if(dead) return; const e=R.el, seen=e&&e.className==='ptp', bad=e&&e.querySelector('[data-ptre]'); if((bad&&k>=1)||(!seen&&k>=4)){ o.fail(); return; } if(k<8) return new Promise(z=>setTimeout(z,seen?9000:1800)).then(()=>dead?0:want(k+1)); });
  const lp=known.then(()=>{ if(dead) return; if(q){ fit(); const t=setTimeout(()=>{ if(!dead) pix.save(q,o.name||''); },6000); return void t; } return want(0); });
  return {R,sharp,ready:lp,get all(){ return all(); },stop(){ dead=1; if(window.visualViewport) visualViewport.removeEventListener('resize',zm); R.clear(); V.classList.remove('big'); }}; }
if(LIB&&!(navigator.deviceMemory<=2)) setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>pix.pdfjs().catch(()=>{})),9000);   // (the reader of PDF files is made ready while nothing else is asked for)
return {arrow,swipe,inline,pages,win,jump,arc,tapZoom,state,list,pix}; })();
