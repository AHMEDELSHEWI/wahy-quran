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
st.textContent='.pta{flex:none;display:inline-grid;place-items:center;width:52px;height:44px;min-width:0;min-height:0;padding:0;margin:0;border:0;border-radius:12px;background:none;color:#1d6b3a;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pta:active{background:#e3f1e8}.pta:disabled{opacity:.25}'
 +'.ptW{border:0;padding:0;border-radius:0;margin:0;inset:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;background:#fff;color:#1d3b28;overflow:hidden}.ptW[open]{display:flex;flex-direction:column}.ptW::backdrop{background:#fff}'
 +'.ptT,.ptF{flex:none;display:flex;align-items:center;gap:4px;direction:rtl;background:#fff}.ptT{padding:4px 6px;padding-top:calc(4px + env(safe-area-inset-top));border-bottom:1px solid #e3ebe5}.ptF{padding:1px 6px;padding-bottom:calc(1px + env(safe-area-inset-bottom));border-top:1px solid #e3ebe5}'
 +'.ptT b,.ptF span{flex:1;min-width:0;text-align:center;font-weight:500;font-size:16px;line-height:1.4}.ptT .ptx{flex:none;font:inherit;font-size:19px;width:46px;height:44px;border:0;border-radius:12px;background:none;color:#1d3b28;cursor:pointer}'
 +'.ptv{flex:1;min-height:0;overflow:auto;direction:ltr;background:#fff;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.ptp{position:relative;box-sizing:content-box;width:100%;min-height:60vh;margin:0;background:#fff}.ptp img,.ptp canvas{display:block;width:100%;height:auto;max-width:none;max-height:none;margin:0;border:0;border-radius:0;cursor:zoom-in;-webkit-user-drag:none}.ptv.big .ptp{width:220%}.ptv.big .ptp img,.ptv.big .ptp canvas{cursor:zoom-out}'
 +'.ptg{position:absolute!important;z-index:2;margin:0!important;overflow:hidden!important;pointer-events:none}.ptn{padding:34vh 20px 0;text-align:center;font-size:16px;line-height:1.9;color:#5d6b64;direction:rtl}.ptn button{font:inherit;font-size:16px;margin-top:10px;padding:9px 18px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d6b3a}';
(document.head||document.documentElement).appendChild(st);
const X=x=>'translateX('+x+'px)', MS=170;

// ---------- the finger ----------
// o.el() = what moves with it, o.can(d) = is there a page that way (1 the next, -1 the one before), o.go(d,x) = turn, x = how far the page was drawn
// Any sideways movement turns the page: a light flick, a short one or a very long one (his words Dec 24 2026: «أي سحبة خفيفة قصيرة طويلة طويلة جدا لمحة»).
// Left alone: a finger that goes up or down, one drawn out and brought back to its place, and one that moves an enlarged page about before its edge is reached.
// (a slow finger can count for a moment as a hold on a word, which brings the word's meaning over the page: once the finger turns the page, that meaning goes, also when its text comes a little late)
let BT=[]; const calm=()=>{ BT.forEach(clearTimeout); BT=[]; }, hush=()=>{ const f=()=>{ for(const i of ['gbub','mpick']){ const b=document.getElementById(i); if(b) b.hidden=true; } }; calm(); f(); BT=[60,200,450].map(ms=>setTimeout(f,ms)); };
function swipe(V,o){ let s=null; const LEAST=8;
  const mv=x=>{ const e=o.el(); if(e) e.style.transform=x?X(x):''; }, back=q=>{ if(q&&q.on) settle(o.el(),q.x); };
  // (the whole screen enlarged by two fingers: how it stands; an enlargement so slight that he may not have noticed it counts as none)
  const view=()=>{ const w=window.visualViewport; if(!w||w.scale<1.15) return null; const W=document.documentElement.clientWidth; return {l:w.offsetLeft<=2,r:w.offsetLeft+w.width>=W-2}; };
  V.addEventListener('touchstart',e=>{ calm(); if(e.touches.length>1){ back(s); s=null; return; } const el=o.el(); if(el){ if(el._pj) el._pj(); if(el.getAnimations) el.getAnimations().forEach(a=>a.cancel()); }   // (a finger that comes down while a page is still moving: the page lands at once, else its sideways place reads as an enlarged page)
    const t=e.touches[0], m=V.scrollWidth-V.clientWidth, z=view(), wide=m>2;
    s={x0:t.clientX,y0:t.clientY,x:0,dx:0,dy:0,on:0,big:wide||!!z,l:(!wide||V.scrollLeft<=2)&&(!z||z.l),r:(!wide||V.scrollLeft>=m-2)&&(!z||z.r),tall:V.scrollHeight-V.clientHeight>2,top:V.scrollTop,far:0,t0:e.timeStamp};
    // (the picture under the finger may be changed for its sharper one meanwhile: its later touches then reach only the picture itself)
    const T=e.target, w=f=>q=>{ if(!V.contains(T)) f(q); }, m1=w(move), m2=w(end), m3=w(gone), off=()=>{ T.removeEventListener('touchmove',m1); for(const n of ['touchend','touchcancel']){ T.removeEventListener(n,m2); T.removeEventListener(n,m3); T.removeEventListener(n,off); } };
    T.addEventListener('touchmove',m1,{passive:false}); T.addEventListener('touchend',m2); T.addEventListener('touchcancel',m3); T.addEventListener('touchend',off); T.addEventListener('touchcancel',off); },{passive:true});
  const open=q=>!q.big||(q.dx>0?q.l:q.r);
  const see=(q,t)=>{ q.dx=t.clientX-q.x0; q.dy=t.clientY-q.y0; q.far=Math.max(q.far,Math.abs(q.dx)); };
  // is it a sideways movement? A page with nothing above or under it to go to allows a more slanting one
  const side=(q,k)=>Math.abs(q.dx)>Math.abs(q.dy)*(k||(q.tall?1:0.6));
  const move=e=>{ if(!s) return; if(e.touches.length>1){ back(s); s=null; return; } see(s,e.touches[0]);
    if(!s.on){ if(s.no||Math.hypot(s.dx,s.dy)<6) return; if(!side(s)){ if(Math.hypot(s.dx,s.dy)>14||s.tall) s.no=1; return; } if(!open(s)){ s=null; return; } s.on=1; }
    if(e.cancelable) e.preventDefault(); s.x=o.can(s.dx>0?1:-1)?s.dx:s.dx*0.2; mv(s.x); };
  // did it turn a page? (s.no: it began up or down; it still counts when it ended clearly sideways and the page hardly moved)
  const done=(q,ms)=>{ const a=Math.abs(q.dx), d=q.dx>0?1:-1; if(a<LEAST||a<q.far*0.35||!open(q)||!o.can(d)) return 0;
    if(q.on) return a>=(q.big?24:LEAST)?d:0; if(q.no) return a>30&&side(q,1.5)&&Math.abs(V.scrollTop-q.top)<40?d:0;
    return !q.big&&a>=10&&ms<300&&side(q,1.2)?d:0; };   // (a flick so short that the browser told nothing of it before the finger left)
  const end=e=>{ const q=s; s=null; if(!q) return; if(e.changedTouches&&e.changedTouches[0]) see(q,e.changedTouches[0]); const d=done(q,e.timeStamp-q.t0); if(d){ if(e.cancelable) e.preventDefault(); hush(); o.go(d,q.on?q.x:0); } else back(q); };
  // (the browser took the finger away in the middle: what he had drawn by then is judged all the same)
  const gone=()=>{ const q=s; s=null; if(!q) return; const d=q.on&&Math.abs(q.dx)>30?done(q,999):0; if(d){ hush(); o.go(d,q.x); } else back(q); };
  V.addEventListener('touchmove',move,{passive:false}); V.addEventListener('touchend',end); V.addEventListener('touchcancel',gone);
  V.addEventListener('contextmenu',e=>{ if(/^(IMG|CANVAS)$/.test(e.target.tagName)) e.preventDefault(); }); }   // (a slow finger must not bring up the browser's picture menu)
function settle(e,x){ if(!e) return; e.style.transform=''; if(x&&e.animate) e.animate([{transform:X(x)},{transform:X(0)}],{duration:120,easing:'ease-out'}); }

// ---------- one page at a time ----------
// o.min(), o.max(); o.el(n) = the page's element, ready to be seen (or a promise of it); o.say(n,waiting); o.shown(n,el,first); o.near = how many pages are kept ready on each side; o.left = the book is read from the left
function pages(V,o){ let n=null, shown=null, cur=null, tok=0, stop=null, C=new Map(); const near=o.near||2;
  const get=k=>{ let q=C.get(k); if(!q){ q={}; C.set(k,q); q.p=Promise.resolve().then(()=>o.el(k)).then(e=>q.e=e,er=>{ if(C.get(k)===q) C.delete(k); throw er; }); q.p.catch(()=>{}); } return q; };
  const has=k=>k!=null&&k>=o.min()&&k<=o.max(), note=h=>{ const e=document.createElement('div'); e.className='ptn'; e.innerHTML=h; return e; };
  function put(e,d,x){ if(stop) stop(); const old=cur, top=V.scrollTop, left=V.scrollLeft, w=V.clientWidth; let g=null; if(old) old.style.transform=''; e.style.transform='';
    if(d&&old&&old!==e&&old.isConnected&&w&&V.animate){ g=document.createElement('div'); g.className=V.className+' ptg'; Object.assign(g.dataset,V.dataset); g.style.cssText='left:'+V.offsetLeft+'px;top:'+V.offsetTop+'px;width:'+w+'px;height:'+V.clientHeight+'px'; g.append(old); }
    V.replaceChildren(e); cur=e; V.scrollTop=0; V.scrollLeft=o.left?0:V.scrollWidth;
    if(!g) return; V.after(g); g.scrollTop=top; g.scrollLeft=left; const op={duration:MS,easing:'cubic-bezier(.2,.7,.3,1)'}, a=g.animate([{transform:X(x||0)},{transform:X(d*w)}],op), b=V.animate([{transform:X((x||0)-d*w)},{transform:X(0)}],op);
    stop=()=>{ stop=null; a.onfinish=null; a.cancel(); b.cancel(); g.remove(); }; a.onfinish=()=>{ if(stop) stop(); }; }
  async function go(k,x,first){ if(!has(k)) return false; const my=++tok; n=k; const q=get(k); let e=q.e, bad=0;
    if(!e){ if(first||!cur){ V.replaceChildren(cur=note('جارٍ فتح الصفحة…')); shown=null; } else if(x) settle(cur,x); x=0; o.say(k,1); try{ e=await q.p; }catch(er){ bad=1; e=note('لم تُفتح صورة هذه الصفحة الآن، وتحتاج إلى الإنترنت أول مرة.<br><button type="button" data-ptre="1">أعد المحاولة</button>'); } if(my!==tok) return false; }
    put(e,first||shown==null?0:Math.sign(k-shown),x); shown=k; o.say(k,0); if(!bad&&o.shown) o.shown(k,e,first);
    setTimeout(()=>{ if(my!==tok) return; for(let j=1;j<=near;j++) for(const i of j===1?[k+1,k-1]:[k+j]) if(has(i)) get(i); for(const [i,c] of [...C]) if(Math.abs(i-k)>near+1){ C.delete(i); if(o.drop) c.p.then(o.drop,()=>{}); } },40); return !bad; }
  V.addEventListener('click',e=>{ if(e.target.closest('[data-ptre]')){ e.stopPropagation(); C.delete(n); go(n,0,shown==null); } });
  swipe(V,{el:()=>cur,can:d=>has(n+d)&&shown!=null,go:(d,x)=>go(n+d,x)});
  return {go,has,turn:d=>go(n+d,0),get n(){ return n; },get el(){ return cur; },clear(){ ++tok; if(stop) stop(); if(o.drop) for(const c of C.values()) c.p.then(o.drop,()=>{}); C.clear(); n=shown=cur=null; V.replaceChildren(); }}; }
// a tap on the page enlarges it around the finger, a second tap brings it back
function tapZoom(V,then){ V.addEventListener('click',ev=>{ const t=ev.target; if(t.tagName!=='IMG'&&t.tagName!=='CANVAS') return; const r=t.getBoundingClientRect(), fx=(ev.clientX-r.left)/r.width, fy=(ev.clientY-r.top)/r.height, big=V.classList.toggle('big'), q=t.getBoundingClientRect(); if(big){ V.scrollLeft=fx*q.width-V.clientWidth/2; V.scrollTop=fy*q.height-V.clientHeight/2; } if(then) then(big); }); }
function state(root,R){ const p=!R.has(R.n-1), x=!R.has(R.n+1); root.querySelectorAll('[data-pt="-1"]').forEach(b=>b.disabled=p); root.querySelectorAll('[data-pt="1"]').forEach(b=>b.disabled=x); }

// ---------- a window for one book ----------
// o as in pages(), and: title() = the book's name, label(n) = the page's number, cls = a class for the scroller
function win(id,o){ const Z=document.createElement('dialog'); Z.id=id; Z.className='ptW'; Z.setAttribute('aria-label','صفحة الكتاب مكبَّرة');
  Z.innerHTML='<div class="ptT">'+arrow(-1)+'<b></b>'+arrow(1)+'<button type="button" class="ptx" aria-label="إغلاق">✕</button></div><div class="ptv '+(o.cls||'')+'"></div><div class="ptF">'+arrow(-1)+'<span role="status"></span>'+arrow(1)+'</div>'; document.body.appendChild(Z);
  const V=Z.querySelector('.ptv'), B=Z.querySelector('.ptT b'), S=Z.querySelector('.ptF span');
  const R=pages(V,Object.assign({},o,{say:(k,w)=>{ B.textContent=o.title(); S.textContent=o.label(k)+(w?'، جارٍ فتحها…':''); state(Z,R); }}));
  if(!window.Win){ addEventListener('popstate',()=>{ if(Z.open) Z.close(); }); Z.addEventListener('close',()=>{ try{ if(history.state&&history.state.pt===id) history.back(); }catch(e){} }); }   // (mawsua.html has no ui2.js: there the phone's Back is kept here)
  tapZoom(V,o.zoomed&&(big=>o.zoomed(big,R)));
  Z.addEventListener('click',ev=>{ ev.stopPropagation(); const b=ev.target.closest('.pta,.ptx'); if(!b) return; if(b.dataset.pt) R.turn(+b.dataset.pt); else Z.close(); });
  Z.addEventListener('keydown',ev=>{ const d=ev.key==='ArrowLeft'?1:ev.key==='ArrowRight'?-1:0; if(d&&!V.classList.contains('big')){ ev.preventDefault(); R.turn(d); } });
  Z.addEventListener('close',()=>{ R.clear(); if(o.closed) o.closed(); });
  const show=()=>{ if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } if(!window.Win) try{ history.pushState({pt:id},''); }catch(e){} } Z.classList.remove('tdrop'); };
  return {Z,V,R,open(k){ R.clear(); V.classList.remove('big'); show(); return R.go(k,0,1); },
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
function arc(V,id,o){ let L=null, dead=0; const alive=()=>!dead, i=id.indexOf('/'), base='https://archive.org/download/'+(i<0?E(id):E(id.slice(0,i))+'/'+E(id.slice(i+1)))+'/page/n';
  const need=()=>Math.max(900,Math.min(1500,V.clientWidth*Math.min(window.devicePixelRatio||1,3))), at=(k,full)=>{ const p=L&&L[k]; if(!p) return base+k+'_w'+(full?2000:1000)+'.jpg'; let s=1; if(!full) while(p.w/(s*2)>=need()) s*=2; return p.u+'&scale='+s; };
  const wrap=im=>{ const b=document.createElement('div'); b.className='ptp'; b.append(im); return b; };
  const R=pages(V,{min:()=>0,max:()=>L?L.length-1:1e9,near:2,el:async k=>{ let im; try{ im=await img(at(k)); }catch(e){ if(!L) await list(id).catch(()=>{}); im=await img(L?base+k+'_w1000.jpg':at(k)); } im.alt='صفحة الكتاب '+AR(k+1); return wrap(im); },say:(k,w)=>{ if(!dead) o.say(k,w,L?L.length:0); },shown:()=>{ if(V.classList.contains('big')) sharp(); }});
  // enlarged: the scan's full size takes the picture's place
  function sharp(){ const k=R.n, e=R.el, im=e&&e.querySelector('img'); if(!im||im.dataset.full) return; im.dataset.full=1; img(at(k,1)).then(f=>{ if(im.isConnected&&f.naturalWidth>im.naturalWidth) im.src=f.src; }).catch(()=>{ delete im.dataset.full; }); }
  const zm=()=>{ if(alive()&&visualViewport.scale>1.3) sharp(); }; if(window.visualViewport) visualViewport.addEventListener('resize',zm);
  const lp=list(id).then(l=>{ if(dead) return; L=l; if(R.n!=null){ if(R.n>=L.length) R.go(L.length-1,0,1); else o.say(R.n,!R.el||R.el.className==='ptn',L.length); } }).catch(()=>{ if(!dead) o.fail(); });
  return {R,sharp,ready:lp,get all(){ return L?L.length:0; },stop(){ dead=1; if(window.visualViewport) visualViewport.removeEventListener('resize',zm); R.clear(); V.classList.remove('big'); }}; }
return {arrow,swipe,pages,win,jump,arc,tapZoom,state,list}; })();
