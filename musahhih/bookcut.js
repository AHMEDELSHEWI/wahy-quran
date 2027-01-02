// مُصحِّح التلاوة — the part of a printed book that speaks of this ayah, shown at the ayah itself: cut from the page's own picture, its printed words
// set again at a readable size, colours kept; a touch opens the whole page. For every book, whatever gives its pages (his own file, a scan).
// His words, Jan 2 2027: «ومش عاوز بس pdf انا عاوزك تحط كل آية مع مايقابلها من الكتاب».
//
//   BookCut.show(host, L, o)     L = [{key, draw, top, bot, open, alt}] in their order; gives a promise of how many were shown
//        key    a name for that leaf («book|leaf»): a leaf drawn once serves all its parts
//        draw   async()=>canvas, the leaf drawn about 1600 dots wide (BookCut.W). The canvas is emptied after it is read
//        top,bot  the part, in shares of the leaf's height, measured at the middle of its width; a leaf that lies a little slanted is straightened by its rules
//        open   ()=>{} what a touch does; alt: the words for a screen reader
//        o.first  how many stand open; the others wait under «المزيد من المواضع» (default 3). o.small: a smaller print (1 = the usual)
//   BookCut.ask(op, key, draw, m)  a question to cutread.js about that leaf: 'fit' and 'parts' read red ayah numbers between brackets, as in «موسوعة المتشابهات» (mawsuaq.js)
// Nothing is kept of the book but in memory, and nothing leaves the device.
window.BookCut=(()=>{ 'use strict';
const SRC='cutread.js?v=1', PAGE=1600, weak=(navigator.deviceMemory||4)<=2;
let w=null, n=0, t=0; const Q=new Map(), IN=new Map();   // IN: the leaves that the worker was given
function post(m,tr){ return new Promise((ok,no)=>{ clearTimeout(t); if(!w){ w=new Worker(SRC); IN.clear(); w.onmessage=e=>{ const q=Q.get(e.data.id); Q.delete(e.data.id); if(q) e.data.err?q.no(new Error(e.data.err)):q.ok(e.data.r); rest(); }; w.onerror=()=>{ for(const q of Q.values()) q.no(new Error('worker')); Q.clear(); if(w) w.terminate(); w=null; IN.clear(); }; } m.id=++n; Q.set(m.id,{ok,no}); w.postMessage(m,tr||[]); }); }
function rest(){ clearTimeout(t); if(!Q.size) t=setTimeout(()=>{ if(w&&!Q.size){ w.terminate(); w=null; IN.clear(); } },weak?15000:60000); }
// the leaf is drawn and given to the worker once, however many ask for it
function give(key,draw){ let p=IN.get(key); if(p) return p; p=(async()=>{ const c=await draw(); if(!c||!c.width) throw new Error('page'); const x=c.getContext('2d',{willReadFrequently:true}), V=x.getImageData(0,0,c.width,c.height); c.width=c.height=0; await post({op:'page',key,keep:weak?1:2,V:{data:V.data,width:V.width,height:V.height}},[V.data.buffer]); })(); IN.set(key,p); while(IN.size>40) IN.delete(IN.keys().next().value); p.catch(()=>{ if(IN.get(key)===p) IN.delete(key); }); return p; }
let line=Promise.resolve();   // one leaf at a time, so that two are never pulled from under each other
function ask(op,key,draw,m){ const q=line.catch(()=>{}).then(async()=>{ for(let k=0;;k++){ await give(key,draw); try{ return await post(Object.assign({op,key},m)); }catch(e){ if(k>1||!/gone|worker/.test(e.message)) throw e; IN.delete(key); } } }); line=q; return q; }
const CUT=new Map();   // the last parts set again
async function cut(x,css,small){ const d=Math.min(3,window.devicePixelRatio||1), W=Math.round(css*d), k=x.key+'|'+x.top+'|'+x.bot+'|'+W+'|'+small; let r=CUT.get(k); if(!r){ r=await ask('flow',x.key,x.draw,{top:x.top,bot:x.bot,w:W,pitch:34*d*small}); if(!r) return null; r={w:r.w,h:r.h,css:r.w*r.z/d,data:new Uint8ClampedArray(r.data)}; CUT.set(k,r); while(CUT.size>(weak?6:16)) CUT.delete(CUT.keys().next().value); }
  const c=document.createElement('canvas'); c.width=r.w; c.height=r.h; c.getContext('2d').putImageData(new ImageData(r.data,r.w,r.h),0,0); c.style.cssText='display:block;margin-inline-start:0;max-width:100%;height:auto;width:'+r.css.toFixed(1)+'px'; return c; }
const css=()=>{ if(document.getElementById('bcS')) return; const s=document.createElement('style'); s.id='bcS'; s.textContent='.bcut{display:block;width:100%;box-sizing:border-box;margin:0;padding:8px 2px;border:0;border-bottom:1px solid #d8e6dc;background:#fff;text-align:start;direction:rtl;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}.bcut:last-child{border-bottom:0}.bcut:focus-visible{outline:2px solid #1d6b3a;outline-offset:-2px}'; document.head.append(s); };
async function show(host,L,o){ o=o||{}; css(); const small=o.small||1, first=o.first||3; let c=0, wide=0; const live=()=>host.isConnected;
  const one=x=>{ const b=document.createElement('button'); b.type='button'; b.className='bcut'; b.setAttribute('aria-label',x.alt||''); b.hidden=true; if(x.open) b.onclick=()=>x.open(); return b; };
  const fill=async(box,A)=>{ const B=A.map(one); box.append(...B); for(let i=0;i<A.length;i++){ if(!live()) return; const w0=Math.floor(host.getBoundingClientRect().width)-4; if(w0<80) return; wide=w0; let v=null; try{ v=await cut(A[i],Math.min(w0,620),small); }catch(e){ if(window.console) console.warn('BookCut',e.message); } if(!v){ B[i].remove(); continue; } B[i].replaceChildren(v); B[i].hidden=false; B[i].dataset.i=c++; } };
  const box=document.createElement('div'); host.append(box); await fill(box,L.slice(0,first)); const R=L.slice(first);
  if(R.length&&live()){ const D=document.createElement('details'); D.className='qmore2'; const S=document.createElement('summary'); S.textContent='المزيد من المواضع ('+R.length.toLocaleString('ar-EG')+')'; D.append(S); host.append(D); D.addEventListener('toggle',()=>{ if(!D.open||D.dataset.on) return; D.dataset.on='1'; const q=document.createElement('div'); D.append(q); fill(q,R); }); }
  // the phone was turned: the lines are broken again for the new width
  if(window.ResizeObserver&&c){ let z=0; const ro=new ResizeObserver(()=>{ if(!live()){ ro.disconnect(); return; } const v=Math.floor(host.getBoundingClientRect().width)-4; if(v<80||Math.abs(v-wide)<12) return; clearTimeout(z); z=setTimeout(async()=>{ wide=v; for(const b of host.querySelectorAll('.bcut[data-i]')){ const x=L[+b.dataset.i]; if(!x) continue; try{ const e=await cut(x,Math.min(v,620),small); if(e&&live()) b.replaceChildren(e); }catch(e){} } },250); }); ro.observe(host); }
  return c; }
return {show,ask,W:PAGE,_:{CUT,IN}}; })();
