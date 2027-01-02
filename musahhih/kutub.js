/* What each book of the library says of the ayah, under its own subject in the word panel (his words, Jan 2 2027: «مش عاوز بس pdf انا عاوزك تحط كل آية مع مايقابلها من الكتاب»,
   «وهذا في كل كتب ... الوقفية والتفسير والتدبر والترجمة والقراءات العشر من المصحف الكويتي ودار الصحابة غيرها»).
   Shown by tafscan.js as the printed page's own picture, cut at the ayah, read from the Internet Archive; no page of a book is kept here, only where each ayah stands.
   data/kutub.json: {t:{subject:[[group's name, [books]]]}, b:{book: [short name, name, edition, volumes, kind]}}, a volume = [item, file, leaves, x0, x1, top, foot, shift of the printed numbers or null, its name, width]
   data/kt/ih-<book>.json (the books named in kutub.json's ih): {volume: {leaf: [[height of the line that sends back to an earlier place, surah, ayah], …]}}
   data/kt/<subject>-<surah>.json: {book: [[first ayah, last ayah, volume, leaf, y, last leaf, y], …]} and for the mushafs with the readings around them [first, last, volume, 0, [pieces]]
   How the places were found, and how they were proved: quran-corrector/kutub-ayat/ and the memory file kutub-ayat.md. A place not read on the page itself is not in these files. */
window.Kutub=(()=>{ 'use strict';
const V=8, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J={}, get=u=>J[u]||(J[u]=fetch(u+'?v='+V).then(r=>{ if(r.status===404) return {}; if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e=>{ delete J[u]; throw e; }));
let C=null; const TAB={};   // the book's subject
const last=t=>{ try{ return localStorage.getItem('mus.kt.'+t); }catch(e){ return null; } }, keep=(t,b)=>{ try{ localStorage.setItem('mus.kt.'+t,b); }catch(e){} };
// (the mushafs: how far the picture's number stands from the page's; a page or two missing from a scan moves the rest)
const shift=(o,l)=>{ if(!Array.isArray(o)) return o; let r=0; for(const [p,x] of o) if(x!=null&&l-x>=p) r=x; return r; };
async function ready(){ if(C) return C; const c=await get('data/kutub.json'), S=TafScan.BOOKS;
  for(const t in c.t) for(const [,L] of c.t[t]) for(const b of L) TAB[b]=t;
  for(const b in c.b){ const [short,name,ed,vols]=c.b[b], slug='kt-'+b;
    S[slug]={item:'',br:[],dir:'',stem:'',off:0,last:0,name,ed,cut:1,onecol:1,find:(sl,s,a)=>place(b,s,a)};
    vols.forEach((v,i)=>{ const p=v[1].split('/'), stem=p.pop(); S[slug+'#'+(i+1)]={item:v[0],br:[],dir:'',sub:p.join('/')||undefined,stem,off:0,last:v[2]-1,name,ed,cut:1,onecol:1,notes:c.b[b][4]?0:1,wnotes:c.b[b][4]?0:1,nofst:1,span:12,head:0,W:v[9]||undefined,vec:v[0]==='musshaf_kuweit'?v[1].split('/').pop()+'.pdf':'',each:c.b[b][4]||0,
      lb:l=>[v[8],c.b[b][4]&&v[7]!=null?'صفحة '+AR(l-shift(v[7],l)):v[7]==null?'صورة '+AR(l+1):'صفحة '+AR(l+v[7])].filter(Boolean).join('، ')||'صورة '+AR(l+1)}; }); }
  return C=c; }
const shard=(t,s)=>get('data/kt/'+t+'-'+s+'.json');
const row=(L,a)=>{ let r=null; for(const x of L||[]) if(x[0]<=a&&a<=x[1]&&(!r||x[0]>=r[0])) r=x; return r; };
async function place(b,s,a){ await ready(); const r=row((await shard(TAB[b],s))[b],a); if(!r) return {none:'ليس في هذا الكتاب كلام على هذه الآية وحدها.'};
  const slug='kt-'+b+'#'+(r[2]+1), v=C.b[b][3][r[2]]; if(Array.isArray(r[4])) return {slug,from:r[0],to:r[1],pieces:r[4],label:r[5]?'':C.b[b][1]+': هوامش صفحة '+AR(r[4][0][0]-shift(v[7],r[4][0][0]))};
  const [, , , l0,y0,l1,y1]=r, [, , ,x0,x1,top,foot]=v, P=[]; for(let l=l0;l<=l1;l++){ const a0=l===l0?y0:top, b0=l===l1?y1:foot; if(b0-a0>18) P.push([l,x0,Math.max(0,a0),x1,b0]); }
  return {slug,from:r[0],to:r[1],pieces:P.length?P:[[l0,x0,y0,x1,Math.max(y1,y0+60)]]}; }
// the books of a subject that speak of this ayah
async function at(t,s,a){ await ready(); if(!C.t[t]) return []; const H=await shard(t,s); return C.t[t].map(([g,L])=>[g,L.filter(b=>row(H[b],a))]).filter(x=>x[1].length); }
const holds=async(b,s,a)=>{ await ready(); return !!(TAB[b]&&row((await shard(TAB[b],s))[b],a)); };
const chip=(b,on,k)=>'<button class="tf'+(on?' on':'')+'" type="button" data-'+k+'="'+(k==='tf'?'kt-':'')+b+'">'+esc(C.b[b][0])+'</button>';
// a subject's pane: the names of its books, all in view, and the one chosen opened at the ayah. open = open one at once
async function pane(el,t,s,a,open){ el.dataset.on=s+':'+a; let G; try{ G=await at(t,s,a); }catch(e){ el.innerHTML='<div class="small">تحتاج مواضع الآية في الكتب إلى اتصال بالإنترنت أول مرة.</div>'; return; }
  if(el.dataset.on!==s+':'+a||!el.isConnected) return; const all=G.flatMap(x=>x[1]); if(!all.length){ el.innerHTML=''; return; }
  let cur=last(t); if(!all.includes(cur)) cur=open?all[0]:null; if(!open) cur=null;
  const draw=()=>{ el.innerHTML='<div class="kth">'+esc(C.h&&C.h[t]||'هذه الآية في الكتب')+'</div>'+G.map(([g,L])=>(G.length>1&&g?'<div class="ktg">'+esc(g)+'</div>':'')+'<div class="tfl">'+L.map(b=>chip(b,b===cur,'kt')).join('')+'</div>').join('')+'<div class="tfbox tfscan" dir="rtl"></div>'; if(cur) TafScan.fill(el.lastChild,'kt-'+cur,s,a); };
  draw(); el.onclick=e=>{ const b=e.target.closest('[data-kt]'); if(!b) return; e.stopPropagation(); cur=cur===b.dataset.kt&&!open?null:b.dataset.kt; if(cur) keep(t,cur); el.querySelectorAll('[data-kt]').forEach(x=>x.classList.toggle('on',x.dataset.kt===cur)); const B=el.querySelector('.tfbox'); B.innerHTML=''; if(cur) TafScan.fill(B,'kt-'+cur,s,a,()=>B.isConnected&&cur===b.dataset.kt); }; }
// the tafsirs stand with the others in their own pane (tafsir.js opens them): a fold for each kind, one open at a time
async function tafsirs(host,s,a,cur){ let G; try{ G=await at('taf',s,a); }catch(e){ return; } if(!host.isConnected) return; const box=document.createElement('div'); box.className='ktT';
  box.innerHTML=G.map(([g,L])=>'<details class="tfmore"'+(L.includes(String(cur).slice(3))?' open':'')+'><summary>'+esc(g)+' ('+AR(L.length)+')</summary><div class="tfl">'+L.map(b=>chip(b,'kt-'+b===cur,'tf')).join('')+'</div></details>').join('');
  // the printed translations: a fold of their own, whose places are fetched only when it is opened
  const tr=document.createElement('details'), c0=String(cur).slice(3); tr.className='tfmore'; tr.innerHTML='<summary>ترجمات المعاني المطبوعة</summary><div class="tfl"></div>';
  const fillT=async()=>{ const L=tr.lastChild; if(L.dataset.ok) return; L.dataset.ok=1; try{ const X=(await at('trj',s,a)).flatMap(x=>x[1]); L.innerHTML=X.length?X.map(b=>chip(b,'kt-'+b===(document.querySelector('[data-tf].on')||{dataset:{tf:cur}}).dataset.tf,'tf')).join(''):'<div class="small">لا موضع مثبتًا لهذه الآية في هذه الترجمات.</div>'; }catch(e){ delete L.dataset.ok; L.innerHTML='<div class="small">تحتاج مواضع الآية إلى اتصال بالإنترنت أول مرة.</div>'; } };
  if(C.t.trj){ box.append(tr); tr.addEventListener('toggle',()=>{ if(tr.open) fillT(); }); if(TAB[c0]==='trj') tr.open=true; }
  const old=host.parentNode.querySelector('.ktT'); if(old) old.remove(); host.after(box); box.addEventListener('toggle',e=>{ if(e.target.open) box.querySelectorAll('details').forEach(d=>{ if(d!==e.target) d.open=false; }); },true); }
const BIT={}; function has(t,s,a){ if(!C||!C.has||!C.has[t]) return false; if(!BIT[t]){ const x=atob(C.has[t]); BIT[t]=Uint8Array.from(x,c=>c.charCodeAt(0)); } let i=a-1; for(let z=1;z<s;z++) i+=LEN[z-1]; return !!(BIT[t][i>>3]&1<<(i&7)); }
const LEN=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const OPEN={};
function tab(t,s,a){ if(!window.TafScan) return; const el=document.querySelector('#wdBody .ktb[data-k="'+t+'"]'); if(el&&el.dataset.on!==s+':'+a) pane(el,t,s,a,OPEN[t]); }
const css=document.createElement('style'); css.textContent='.ktb{margin:8px 0}.kth{font-weight:700;color:#1d6b3a;font-size:16px;margin:4px 0}.ktg{font-size:13.5px;color:#5d6b64;margin:5px 0 2px}.ktb .tfl,.ktT .tfl{display:flex;flex-wrap:wrap;gap:5px;margin:3px 0}.ktb .tf,.ktT .tf{padding:4px 10px;min-height:34px;font-size:14px}'; document.head.append(css);
// where a book sends the reader back to what it said before (ihalat.js): only the books that have such places
const ih=slug=>{ const b=slug.startsWith('kt-')?slug.slice(3):''; return b&&C&&C.ih&&C.ih.includes(b)?'data/kt/ih-'+b+'.json?v='+V:null; };
return {ready,on:()=>!!C,ih,has,tab,at,holds,tafsirs,_:{place,row}}; })();
