/* إعراب كل كلمة (طلبه ٢٤ ديسمبر ٢٠٢٦: «استفد كذلك من تطبيق سورة البقرة ( بركة )»), shown as the printed book's own page and never typed:
   «الجدول في إعراب القرآن وصرفه وبيانه» by Mahmud Safi, al-Nahda press, Qom, 15 volumes (archive.org item hm3986; its file 010 holds the printed volume 11 and file 011 the printed volume 10).
   data/irab/<file>.json, one for each file, made from the archive's OCR lines aligned with the mushaf's words (quran-corrector/irab/*.py):
   [ [first ayah (its number in the whole mushaf, from 0), [leaf,x0,y0,x1,y1, …] pieces of the passage, [[ayah in the passage, word, leaf from the first, y0, y1, …], …] ], … ]
   (word + 1000: not found by itself, but it stands between the lines of the two words about it, since the book goes in order) */
window.Irab=(function(){
'use strict';
const ORDER=[1,2,3,4,5,6,7,8,9,11,10,12,13,14,15], START=[0,254,517,750,1041,1324,1646,2029,2483,2876,3390,3732,4262,4715,5237], V=5;
const VOLS=[[530,1],[481,1],[432,1],[478,1],[418,1],[450,1],[418,1],[450,1],[322,1],[306,1],[352,1],[322,1],[338,1],[304,1],[432,1]];
const B=window.TafScan&&TafScan.BOOKS; if(!B) return null;
B.irab={item:'hm3986',br:['ia903203','ia803203'],dir:'/2/items/hm3986',vols:VOLS,vstem:v=>String(v).padStart(3,'0'),pv:[1,2,3,4,5,6,7,8,9,11,10,12,13,14,15],al:1,onecol:1,notes:1,wnotes:1,nofst:1,find:(slug,s,a)=>find(s,a),
  name:'الجدول في إعراب القرآن وصرفه وبيانه',ed:'محمود صافي، مطبعة النهضة'};
const C=()=>window.MushafCtx, esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J={}; const file=v=>J[v]||(J[v]=fetch('data/irab/'+v+'.json?v='+V).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e=>{ delete J[v]; throw e; }));
let NO=null; async function no(s,a){ if(!NO){ const d=await TafScan.data(); NO={}; let n=0; for(const x of d.ayat) if(+x.s>0&&+x.a>0) NO[x.s+':'+x.a]=n++; NO.L=Object.keys(NO); } return NO[s+':'+a]; }
// the passage that holds an ayah: its volume, its row, and the ayat it covers
async function at(s,a){ const n=await no(s,a); if(n==null) return null; let i=0; while(i+1<START.length&&START[i+1]<=n) i++; const v=ORDER[i], T=await file(v); let k=0; while(k+1<T.length&&T[k+1][0]<=n) k++;
  const end=k+1<T.length?T[k+1][0]-1:(i+1<START.length?START[i+1]-1:NO.L.length-1); return {n,v,row:T[k],first:T[k][0],last:end}; }
const five=P=>{ const o=[]; for(let i=0;i+4<P.length;i+=5) o.push(P.slice(i,i+5)); return o; };
const ref=n=>NO.L[n].split(':').map(Number);
async function find(s,a){ const p=await at(s,a); if(!p||!p.row[1].length) return null; const f=ref(p.first), l=ref(p.last); return {slug:TafScan._.vol('irab',p.v),from:f[0]===s?f[1]:1,to:l[0]===s?l[1]:a,pieces:five(p.row[1])}; }
// the lines where the book parses this very word, when they were found
async function word(s,a,w){ const p=await at(s,a); if(!p) return null; const R=p.row[2].find(x=>x[0]===p.n-p.first&&x[1]%1000===w); if(!R) return null; const P=five(p.row[1]), l0=P.length?P[0][0]:0, out=[];
  for(let i=2;i+2<R.length;i+=3){ const l=l0+R[i], c=P.find(x=>x[0]===l)||P[0]; if(c) out.push([l,c[1],Math.max(0,R[i+1]-6),c[3],R[i+2]+6]); } return out.length?{slug:TafScan._.vol('irab',p.v),pieces:out,whole:1,near:R[1]>=1000}:null; }
async function fill(el,s,a,w,wd){ el.className=''; el.innerHTML='<div class="ib1"></div><div class="ib2"></div>'; const [A,Z]=el.children, all=()=>TafScan.fill(Z,'irab',s,a); let r=null;
  if(w>=0) try{ r=await word(s,a,w); }catch(e){} if(!el.isConnected) return;
  if(!r){ await all(); return; }
  r.label=(r.near?'إعراب «'+wd+'» في هذه الأسطر':'إعراب «'+wd+'»'); TafScan.show(A,r.slug,r); const b=document.createElement('button'); b.type='button'; b.className='tsb w'; b.textContent='إعراب الآية كاملة وصرفها'; b.onclick=()=>{ b.remove(); all(); }; Z.append(b); }
return {fill,find,word,at,file,ORDER,START,VOLS};
})();
