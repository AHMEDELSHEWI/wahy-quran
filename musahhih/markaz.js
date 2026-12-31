/* من بيانات مركز تفسير للدراسات القرآنية (tafsir.net)، المشاع الإبداعي: نسب المصنَّف ٤٫٠ (CC BY 4.0), read in place through tfdb.js:
   «توجيه القراءة» under the word's readings, «رسم الكلمة» under its meaning; and the way from an ayah to its topics in the centre's
   «موسوعة التفسير الموضوعي للقرآن الكريم» (modoee.com), opened on the centre's own site. The words are the centre's own; only the numbers of words
   that a spelling note points to are written as places. Markaz.html('taf',a) and Markaz.fill('mean'|'qir',el,a,wi,ayat,names). */
(function(){
'use strict';
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SRC='<div class="small" style="margin-top:6px">المصدر: <a style="color:inherit" href="https://tafsir.net" target="_blank" rel="noopener">مركز تفسير للدراسات القرآنية</a>، برخصة <a style="color:inherit" href="https://creativecommons.org/licenses/by/4.0/deed.ar" target="_blank" rel="noopener">المشاع الإبداعي</a>';
const box=(t,b,x)=>'<div class="mkz" style="border:1px solid #cfe3d6;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fff"><div style="font-weight:700;color:var(--green);margin-bottom:4px">'+t+'</div><div style="line-height:1.9">'+b+'</div>'+SRC+(x||'')+'</div></div>';
// the consonants alone: the two spellings of a word (the mushaf's and the everyday one) agree in them
const sk=s=>String(s).replace(/[ةۃ]/g,'ت').replace(/[^ء-ي]/g,'').replace(/[اأإآىيئؤوء]/g,'').replace(/ـ/g,'');
let CUM=null;
const mw=a=>a.u.split(' ');
function cum(ayat){ if(CUM) return CUM; let n=1; const m=new Map(); for(const a of ayat){ if(!a.s) continue; m.set(a.s+':'+a.a,n); n+=mw(a).length; } return CUM=m; }
// the centre's rows of the ayah in a table whose rows stand one a word in the mushaf's order: read around the place where they should be
async function rows(t,a,from,n){ const L=await TfDb.scan(t,Math.max(1,from-4),n+10), me=r=>+r.surahNo===a.s&&+r.ayahNo===a.a, i=L.findIndex(r=>me(r)&&+r.wordNo===1); let j=L.length-1; while(j>=0&&!me(L[j])) j--;
  if(i>=0&&j-i+1>=n-1&&j-i+1<=n+1) return L.slice(i,j+1);   // all that stand between its first and last word (two rows of the file carry each other's place)
  return TfDb.at(t,[a.s,a.a]); }
// our word wi in the centre's count of the ayah's words
function pick(R,W,wi){ if(R.length===W.length) return R[wi]; const k=sk(W[wi]); if(k.length<2) return null; let b=null, d=9; R.forEach((r,i)=>{ if(sk(r.word)===k&&Math.abs(i-wi)<d){ b=r; d=Math.abs(i-wi); } }); return b; }
const HN=(s,a)=>window.MushafCtx&&MushafCtx.hn?MushafCtx.hn(s,a):'';   // the centre counts as Hafs does
const HELD=new Map();
function word(a,wi,ayat){ const key=a.s+':'+a.a; if(!HELD.has(key)){ const W=mw(a), n=cum(ayat).get(key); const p=rows('word_content_rasm',a,n,W.length); HELD.set(key,p); p.catch(()=>HELD.delete(key)); } return HELD.get(key).then(R=>pick(R,mw(a),wi)); }
async function places(t,names){ const ids=[...new Set([...t.matchAll(/\[(\d+)\]/g)].map(m=>+m[1]))], M={}; await Promise.all(ids.map(async i=>{ const r=await TfDb.row('word_content_rasm',i); if(r) M[i]='('+names[r.surahNo-1]+': '+AR(r.ayahNo)+')'; }));
  if(ids.some(i=>!M[i])) throw new Error('rasm place'); return [t.replace(/\[(\d+)\]/g,(_,i)=>M[+i]),ids.length>0]; }
// many notes only send back to an earlier one («سبق توجيهه في الآية رقم (١٨٩) من سورة البقرة»، «سبق توجيهه آنفا»): the note itself is brought here with its place.
// When it cannot be told which note of that ayah is meant, the centre's own sentence stands as it is; one that names no place, and whose note is not found, is not shown
const REF=/^(سبق توجيهه|راجع التوجيه السابق)/, nm=s=>String(s).replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآٱ]/g,'ا').trim(), NUM=s=>+String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const own=r=>{ const t=String(r.note||'').trim(); return t&&t!=='-'&&!REF.test(t); };
async function wordsOf(L){ if(!L.length) return L; const a=L[0]._id, W=await TfDb.scan('word_content_rasm',a,L[L.length-1]._id-a+1), m=new Map(W.map(r=>[r._id,r.word])); L.forEach(r=>r.word=m.get(r._id)||''); return L; }
async function follow(t,q,w,ayat,names,deep){ const at=/الآية رقم \(([٠-٩\d]+)\)(?: من (?:سورة (.+)|نفس السورة))?/.exec(t), k=sk(w);
  if(at){ const s=at[2]?names.findIndex(x=>nm(x)===nm(at[2]))+1:+q.surahNo, y=NUM(at[1]), A=ayat.find(x=>x.s===s&&x.a===y); if(!A) return [t,''];
    const n=mw(A).length, L=(await TfDb.scan('qeraat_info',cum(ayat).get(s+':'+y)-3>0?cum(ayat).get(s+':'+y)-3:1,n+8)).filter(r=>+r.surahNo===s&&+r.ayahNo===y); await wordsOf(L);
    let C=L.filter(own); const E=C.filter(r=>k.length>1&&sk(r.word)===k); if(E.length) C=E.slice(0,1); if(C.length===1) return [String(C[0].note).trim(),' عند الآية '+AR(y)+HN(s,y)+' من سورة '+names[s-1]];
    const D=L.find(r=>REF.test(String(r.note||'').trim())&&k.length>1&&sk(r.word)===k); if(!C.length&&D&&deep<2) return follow(String(D.note).trim(),D,w,ayat,names,deep+1); return [t,'']; }
  const from=Math.max(1,q._id-160), L=await wordsOf((await TfDb.scan('qeraat_info',from,q._id-from)).filter((r,i,Z)=>Z.length-i<=160)); let r=null; for(let i=L.length-1;i>=0&&!r;i--) if(own(L[i])&&(k.length>1&&sk(L[i].word)===k||/^راجع/.test(t)&&L.length-i<=6)) r=L[i];
  return r?[String(r.note).trim(),+r.surahNo===+q.surahNo&&+r.ayahNo===+q.ayahNo?'':' عند الآية '+AR(r.ayahNo)+HN(+r.surahNo,+r.ayahNo)+' من سورة '+names[r.surahNo-1]]:null; }
async function fill(kind,el,a,wi,ayat,names){ if(!el||wi<0||!window.TfDb) return; el.innerHTML='';
  try{ const r=await word(a,wi,ayat); if(!r) return;
    if(kind==='mean'){ const t=String(r.rasm||'').trim(); if(!t||t==='-') return; const [x,ch]=await places(t,names); if(el.isConnected) el.innerHTML=box('رسم الكلمة',esc(x),ch?'، وكُتبت المواضع بأسماء سورها'+(HN(a.s,a.a)?'، وأرقامها بعدّ حفص':'')+'.':'.'); return; }
    const N=await TfDb.scan('qeraat_info',Math.max(1,r._id-1),3), q=N.some(x=>+x.surahNo===a.s&&+x.ayahNo===a.a)?N.find(x=>x._id===r._id):null;   // the two tables stand row for row
    let t=String(q&&q.note||'').trim(), pl=''; if(!t||t==='-') return; if(REF.test(t)){ const f=await follow(t,q,r.word,ayat,names,0); if(!f) return; [t,pl]=f; } if(!el.isConnected) return; el.innerHTML=box('توجيه القراءة',esc(t),(pl?'، ذكره'+pl:'')+'.');
    const h=el.parentNode&&[...el.parentNode.querySelectorAll('h3')].find(x=>/في هذه الكلمة/.test(x.textContent)), u=h&&h.nextElementSibling&&h.nextElementSibling.querySelector('ul'); if(u) u.after(el);   // right under who reads what, before the long pages of the commentaries
  }catch(e){ if(el.isConnected) el.innerHTML=''; } }
// the encyclopaedia's own page for the ayah (18 volumes, free to read on the centre's site)
const topics=a=>'https://modoee.com/search?surah='+a.s+'&from='+a.a+'&to='+a.a;
const html=a=>'<div style="margin:10px 0"><a class="go" style="display:inline-block;text-decoration:none" href="'+topics(a)+'" target="_blank" rel="noopener">موضوعات هذه الآية في موسوعة التفسير الموضوعي</a><div class="small" style="margin-top:4px">في موقع مركز تفسير للدراسات القرآنية، وتحتاج إلى الإنترنت.</div></div>';
window.Markaz={fill,html,topics,sk};
})();
