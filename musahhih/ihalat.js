// ihalat.js: his ask (Dec 22) «لو فيه إحالة تجيب الإحالة كمان»: where a tafsir's scanned page refers the reader to another place of the same book
// («قد قدمنا الآيات الموضحة له في سورة الأنعام في الكلام على قوله تعالى: …»), that place stands under the page: its name, and its own scanned passage.
// data/ihalat-<book>.json gives, per volume and leaf, [height of the line, surah and ayah spoken of, (the ayah whose passage holds it, leaf and height where it begins there)].
// The references were read from the open text of the same edition, the ayah found by the words the author quotes, and each one put on its printed line by the page's OCR.
// The library's books (kutub.js, his ask Jan 2 2027 «إذا ذكر في الكتاب أنه قد تم ... الكلام سابقا على هذه الآية ... فأحضر منها هذا الكلام»): data/kt/ih-<book>.json, read from the page's OCR by kutub-ayat/refs2.py.
// A reference that names no place that can be made out is left as it is on the page. Drawing the pages themselves is tafscan.js's work.
(function(){
  'use strict';
  const BOOKS={'adwa-al-bayan':'data/ihalat-adwa.json?v=3','tafsir-ibn-al-jawzi':'data/ihalat-zad.json?v=5','ar-tafseer-al-qurtubi':'data/ihalat-qurtubi.json?v=2'}, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), IDX={}, NM=[];
  const index=u=>IDX[u]||(IDX[u]=fetch(u).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e=>{ delete IDX[u]; throw e; }));
  const names=async()=>{ if(!NM.length){ const d=await TafScan.data(); NM.push(...d.names); } return NM; };
  const name=(s,a)=>NM[s-1]+' '+AR(a)+(window.MushafCtx&&MushafCtx.hn?MushafCtx.hn(s,a):'');
  function css(){ if(document.getElementById('ihCss')) return; const c=document.createElement('style'); c.id='ihCss';
    c.textContent='.ihr{display:flex;flex-wrap:wrap;gap:8px;align-items:center;direction:rtl;margin:0 0 12px}.ihr>span{font-size:15px;color:#5d6b64}.ihr button,.ihx{font:inherit;font-size:16px;line-height:1.4;min-height:44px;padding:6px 14px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d6b3a;margin:0}'
      +'.ihr button[aria-expanded=true]{background:#1d6b3a;border-color:#1d6b3a;color:#fff}.ihb{border-inline-start:3px solid #1d6b3a;padding-inline-start:10px;margin:0 0 16px;direction:rtl;scroll-margin-top:12px}'
      +'.ihh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px;font-weight:600;font-size:17px;color:#1d6b3a}.ihb>.ihc>.tsbox>.tsh,.ihb>.ihc>.tsbox>.tsn:last-child{display:none}.ihx.w{display:block;width:100%;margin:4px 0 0}'; document.head.appendChild(c); }
  // the references that stand on the part of a leaf that is shown, one for each place
  function on(L,pcs){ const seen=new Set(), out=[]; for(const r of L||[]) if(!pcs||pcs.some(([y0,y1])=>r[0]>=y0-30&&r[0]<=y1-12)){ const k=r[1]+':'+r[2]; if(!seen.has(k)){ seen.add(k); out.push(r); } } return out; }
  function row(slug,R,own){ const d=document.createElement('div'); d.className='ihr'; d.innerHTML='<span>أحال إلى:</span>'+R.map((r,i)=>'<button type="button" aria-expanded="false" data-ih="'+i+'">'+name(r[1],r[2])+'</button>').join('');
    d._b=slug; d._r=R; d._own=own; return d; }
  function shut(d){ d.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded','false')); const n=d.nextElementSibling; if(n&&n.classList.contains('ihb')) n.remove(); }
  // the place referred to, under the row: the passage's first page, and the rest of it on a tap; its own references stand under it in the same way
  function open(d,i,see){ const b=d.querySelectorAll('button')[i], was=b.getAttribute('aria-expanded')==='true'; shut(d); if(was) return; b.setAttribute('aria-expanded','true'); const r=d._r[i], e=document.createElement('div'); e.className='ihb';
    e.innerHTML='<div class="ihh"><span>'+name(r[1],r[2])+'</span><button type="button" class="ihx" data-ihx="1">إغلاق</button></div><div class="ihc"></div><button type="button" class="ihx w" data-ihx="1">'+(d._own?'رجوع إلى '+d._own:'رجوع')+'</button>'; d.after(e);
    TafScan.fill(e.querySelector('.ihc'),d._b,r[1],r[3]||r[2],()=>e.isConnected,{first:1,at:r[4]!=null?[r[4],r[5]]:null,own:name(r[1],r[2]),in:1}); if(see) e.scrollIntoView({block:'nearest',behavior:'smooth'}); }
  function back(b){ const e=b.closest('.ihb'), d=e&&e.previousElementSibling; if(!d||!d.classList.contains('ihr')) return; shut(d); d.scrollIntoView({block:'center'}); }
  // called by tafscan.js once a passage is on the screen
  async function dress(el,book,s,a,r,opt){ const at=BOOKS[book]||(window.Kutub&&Kutub.ih&&Kutub.ih(book)); if(!at) return; let I; try{ I=await index(at); await names(); }catch(e){ return; } const box=el.querySelector('.tsbox'); if(!box||!el.isConnected) return; css();
    const v=+String(r.slug).split('#')[1]||1, V=I[v]||{}, own=opt&&opt.own||name(s,a), done=new Set(), P={}; if(r.pieces) for(const p of r.pieces) (P[p[0]]=P[p[0]]||[]).push([p[2],p[4]]);   // the editor's notes under the passage send the reader on as well
    const go=()=>{ for(const t of [...box.children]){ if(!t.classList.contains('tspn')||t._ih) continue; const q=t.previousElementSibling, l=q&&q.dataset.l; if(!l) continue; t._ih=1; if(done.has(l)) continue; done.add(l); const R=on(V[l],P[l]); if(R.length) t.after(row(book,R,own)); } };
    if(r.pieces){ go(); new MutationObserver(go).observe(box,{childList:true}); }
    else { const p=box.querySelector('.tsp[data-l]'), R=p?on(V[p.dataset.l]):[]; if(R.length) p.after(row(book,R,own)); }
    // a short passage that sends the reader elsewhere: the place itself is brought at once
    const D=box.querySelectorAll(':scope>.ihr'); if(!(opt&&opt.in)&&r.pieces&&Object.keys(P).length===1&&D.length===1) open(D[0],0); }
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-ih],[data-ihx]'); if(!b) return; e.stopPropagation(); if(b.dataset.ihx) back(b); else open(b.parentNode,+b.dataset.ih,1); },true);
  window.Ihalat={dress,BOOKS};
})();
