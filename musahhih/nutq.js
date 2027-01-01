/* نطق الكلمة وحدها بصوت شيخ معتمد (طلبه ٢٤ ديسمبر ٢٠٢٦: «استفد كذلك من تطبيق سورة البقرة ( بركة )»): a button beside the word at the head of its panel.
   Hafs: al-Husary (or al-Minshawi when he is the sheikh chosen for comparing) from everyayah.com, at the word's own place in the ayah's recording: data/wt/*.json, from
   quran-align by Colin Fair, CC BY 4.0 (data/wt/LICENSE.md). Another riwaya: its own approved sheikh through Cmp, which finds the word with the listening engine;
   without the engine the whole ayah is played and the line says so. */
window.Nutq=(function(){
'use strict';
const C=()=>window.MushafCtx, p3=n=>String(n).padStart(3,'0');
const REC={husary:['Husary_64kbps','الحصري'],minshawi:['Minshawy_Murattal_128kbps','المنشاوي']}, T={};
const load=r=>T[r]||(T[r]=fetch('data/wt/'+r+'.json?v=1').then(x=>{ if(!x.ok) throw new Error(x.status); return x.json(); }).catch(e=>{ delete T[r]; throw e; }));
let NO=null; const no=k=>{ if(!NO){ NO={}; let n=0; for(const x of C().ayat()) if(x.s>0&&x.a>0) NO[x.s+':'+x.a]=n++; } return NO[k]; };
// a list holds, for every word, its length; -g-1 is a silence of g before the next one; 0: no place of its own (hundredths of a second)
function place(L,w){ let t=0, i=0, n=0; while(i<L.length){ let x=L[i]; if(x===0){ if(n===w) return null; n++; i++; continue; } if(x<0){ t+=-x-1; i++; x=L[i]; } if(n===w) return [t/100,(t+x)/100]; t+=x; n++; i++; } return null; }
async function find(k,w){ const c=C(), cmp=c.cmp(), cur=cmp.current(), hafs=c.riw()==='hafs'&&!(cur.startsWith('ia:')&&await cmp.placeOf(c.ayat().find(a=>a.s+':'+a.a===k),cur).catch(()=>null)); if(hafs){ const r=/^Minshawy/.test(cur)?'minshawi':'husary', L=(await load(r))[no(k)], z=L&&place(L,w), [s,a]=k.split(':');
    const u='https://everyayah.com/data/'+REC[r][0]+'/'+p3(s)+p3(a)+'.mp3'; return z?{who:REC[r][1],list:[[u,Math.max(0,z[0]-.06),z[1]+.05]]}:{who:REC[r][1],list:[[u,0,null]],all:1}; }
  const who=(cmp.RECS.find(r=>r[0]===cur)||[,''])[1]; if(c.ready()||cur.startsWith('ia:')) try{ const L=await cmp.sheikhAt(k,w); if(L&&L.length) return {who,list:L}; }catch(e){}
  return {who,list:await cmp.sheikhAt(k,null),all:1}; }
const PL='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>', ST='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1"/><rect x="13.5" y="5" width="4.5" height="14" rx="1"/></svg>';
let seq=0; const say=t=>{ try{ window.Adawat.toast(t); }catch(e){} };
async function play(b){ const cmp=C().cmp(), me=++seq; if(b.classList.contains('pl')){ cmp.hush(); return; } cmp.hush(); const [k,w]=b.dataset.say.split('|'), W8='جارٍ إحضار صوت الشيخ…', quiet=()=>{ clearTimeout(slow); const t=document.getElementById('adwToast'); if(t&&t.textContent===W8) t.hidden=true; }; let slow=setTimeout(function f(){ if(me===seq&&b.isConnected&&b.getClientRects().length){ say(W8); slow=setTimeout(f,6000); } },900);   // finding a word in a long ayah may take many seconds: the line stays until the sound comes
  try{ const r=await find(k,+w); quiet(); if(me!==seq||!b.isConnected) return; if(r.all) say('لا يُعرف موضع هذه الكلمة وحدها في تلاوة الشيخ '+r.who+'، فتُسمع الآية كاملة.'); b.classList.add('pl'); b.innerHTML=ST; b.title='بصوت الشيخ '+r.who; cmp.chain(r.list,()=>{ b.classList.remove('pl'); b.innerHTML=PL; }); }
  catch(e){ quiet(); if(me===seq) say('تعذَّر إحضار صوت الشيخ الآن، فتأكد من الاتصال ثم أعد المحاولة.'); } }
let css=0; const button=(k,w)=>{ if(!css++){ const s=document.createElement('style'); s.textContent='#wd .wsay{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-6px 0 -6px 8px;border-radius:50%;border:1.5px solid var(--green);background:#fff;color:var(--green);padding:0;vertical-align:middle}#wd .wsay.pl{background:var(--green);color:#fff}@media(max-width:560px){#wdT{font-size:17px!important}}'; document.head.appendChild(s); }
  return '<button type="button" class="wsay" data-say="'+k+'|'+w+'" aria-label="اسمع الكلمة وحدها">'+PL+'</button>'; };
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-say]'); if(!b) return; e.stopPropagation(); play(b); },true);
document.addEventListener('close',e=>{ if(e.target&&e.target.id==='wd'&&document.querySelector('.wsay.pl')) try{ C().cmp().hush(); }catch(x){} },true);
return {button,find,place,load};
})();
