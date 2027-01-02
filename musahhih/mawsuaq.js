// مُصحِّح التلاوة — «موسوعة المتشابهات لتسهيل حفظ الآيات» (ياسر محمد بيومي) at the ayah, in «المتشابهات», from his own file alone.
// His words, Jan 2 2027: «ومش عاوز بس pdf انا عاوزك تحط كل آية مع مايقابلها من الكتاب موسوعة المتشابهات وتحطها في المتشابهات».
// The book is on sale: no word and no picture of it is in this repository. His device reads his own copy: each page of volume 1 holds the look-alikes of the same page of the
// Madinah mushaf, every part opens with the numbers of its ayat in red between brackets, and a thin rule stands under it. cutread.js finds the parts and reads the numbers;
// here they are tied to the ayat of that page, and the part is shown by bookcut.js. Where a number can't be read, or the book says nothing of the ayah, nothing is shown.
// Volume 1 gathers what volume 2 says too (the author's own words in its introduction), so the cuts are from volume 1.
window.Mawsuaq=(()=>{ 'use strict';
const ID='own:by-mawsua1', KEY='mus.mawq';
let O=null; const P=new Map();   // O = {k: his file, off: [[page, leaf - page]…]}; P: the parts of the pages seen
const keep=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(O)); }catch(e){} };
const old=k=>{ if(O&&O.k===k) return O; try{ const x=JSON.parse(localStorage.getItem(KEY)||'null'); if(x&&x.k===k&&Array.isArray(x.off)) O=x; else O=null; }catch(e){ O=null; } if(!O){ P.clear(); O={k,off:[]}; } return O; };
// the ayat that a page of the mushaf holds, and the nearest of the pages beside it (an ayah that goes over the page's end)
const ayat=(G,p)=>{ const f=q=>q>0&&q<605?G(q).filter(a=>a.s>0).map(a=>({s:a.s,a:a.a})):[]; return [...f(p-1).slice(-2).map(a=>({...a,far:1})),...f(p),...f(p+1).slice(0,2).map(a=>({...a,far:1}))]; };
const shift=p=>{ let b=null; for(const x of O.off) if(!b||Math.abs(x[0]-p)<Math.abs(b[0]-p)) b=x; return b?b[1]:null; };
const src=(f,i)=>({key:f.k+'|'+i,draw:()=>MyBooks.leaf(f,i,BookCut.W)});
// how many leaves stand before the book's page 1: some leaves of the volume are read, and their numbers fit one shift alone
async function seek(f,n,G,stop){ const S=new Map(), at=q=>Math.max(1,Math.min(n,Math.round(q*n))); let seen=0, signs=0;
  for(const q of [.5,.28,.68,.4,.16,.58,.78,.34,.22,.46]){ if(stop()) return null; const i=at(q), L=[]; for(let d=-4;d<=64;d++){ const p=i-d; if(p>0&&p<605) L.push([p,ayat(G,p)]); } const x=src(f,i); let r; try{ r=await BookCut.ask('fit',x.key,x.draw,{L}); }catch(e){ continue; } if(r.n<2) continue; seen++; signs+=r.n; for(let d=-4;d<=64;d++){ const y=r.L.find(y=>y[0]===i-d), o=S.get(d)||{s:0,h:0}; o.s+=y?y[1]:-9*r.n; o.h+=y?y[2]:0; S.set(d,o); }
    if(seen<3) continue; const B=[...S].sort((a,b)=>b[1].s-a[1].s), [d,b]=B[0]; if(b.h>=signs*.7&&b.s-B[1][1].s>=27) return d; }
  return null; }
// the parts of the book's page p. A leaf that the scan lacks or has twice moves the shift from there on: then the leaves beside are tried
async function page(f,n,G,p){ const had=P.get(p); if(had) return had; const A=ayat(G,p), read=async i=>{ if(i<1||i>n) return null; const x=src(f,i), r=await BookCut.ask('parts',x.key,x.draw,{A}); return {i,...r}; }, good=r=>r&&r.n&&r.hit>=Math.max(1,r.n*.6);
  const d=shift(p); let r=await read(p+d); if(!good(r)&&r&&r.n!==1){ for(const k of [1,-1,2,-2,3]){ const t=await read(p+d+k); if(good(t)&&t.hit>1){ r=t; O.off.push([p,d+k]); keep(); break; } } }
  if(!good(r)) r={i:0,P:[]}; P.set(p,r); while(P.size>60) P.delete(P.keys().next().value); return r; }
let now=0, bad='';   // bad: his file, when no page of it could be read in this session: said in one line, and not tried at every ayah
// host: the place in the panel; a = {s,a}; p = its page of the mushaf; G(p) = the ayat of a page; open(leaf): the whole page
async function fill(host,a,p,G,open){ const my=++now, stop=()=>my!==now||!host.isConnected; try{
    if(!window.MyBooks||!MyBooks.his) return 0; const f=await MyBooks.his(ID); if(!f||stop()) return 0; const n=f.also?Math.max(1,(f.at2||f.n+1)-1):f.n; old(f.k);
    const wait=setTimeout(()=>{ if(!stop()&&!host.firstChild) host.innerHTML='<p class="small mqw">جارٍ فتح صفحة الكتاب…</p>'; },500), free=()=>{ clearTimeout(wait); const w=host.querySelector('.mqw'); if(w) w.remove(); };
    try{ if(!O.off.length){ const d=bad===f.k?null:await seek(f,n,G,stop); if(stop()) return 0; if(d==null){ bad=f.k; free(); host.innerHTML='<p class="small">تعذّرت قراءة أرقام الآيات في ملف «موسوعة المتشابهات».</p>'; return 0; } O.off=[[300,d]]; keep(); } const r=await page(f,n,G,p); if(stop()) return 0; const L=r.P.filter(x=>x.ay&&x.ay.some(y=>y[0]===a.s&&y[1]===a.a)); if(!L.length) return 0;
      const x=src(f,r.i), h=document.createElement('h3'); h.textContent='موسوعة المتشابهات'; h.hidden=true; free(); host.replaceChildren(h); const t=MutationObserver&&new MutationObserver(()=>{ if(host.querySelector('.bcut:not([hidden])')){ h.hidden=false; t.disconnect(); } }); if(t) t.observe(host,{subtree:true,attributes:true,attributeFilter:['hidden']});
      const c=await BookCut.show(host,L.map(q=>({...x,top:q.top,bot:q.bot,open:()=>open(r.i),alt:'موسوعة المتشابهات'})),{first:3}); if(!c&&host.isConnected) host.replaceChildren(); return c; }
    finally{ free(); } }
  catch(e){ if(window.console) console.warn('Mawsuaq',e&&e.message); return 0; } }
return {fill,ID,_:{seek,page,ayat,P,get O(){ return O; }}}; })();
