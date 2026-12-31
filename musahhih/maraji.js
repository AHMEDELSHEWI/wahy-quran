/* مُصحِّح التلاوة — البحث في المراجع: «المراجع» في صندوق البحث نفسه (his ask Dec 24: «استفد كذلك من تطبيق وحي مصاحف التيسير»).
   A word is looked for in the six poems (their exact text; a bayt opens its commentary's own page) and inside the main books of the
   readings and tajwid, through the Internet Archive's own search in the scanned book: each result opens the printed page with the words
   marked on it. What is found was read from the pictures by a machine, so it is said so, and the printed page is what counts. An ayah or a
   page number opens the mushafs of the ten readings and the books of jam' at that place. window.Maraji.find(text, box) is called by adawat.js. */
window.Maraji=(()=>{
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), E=encodeURIComponent, C=()=>window.MushafCtx;
// [item, the book's file in it (more than one for volumes), short name, whole name, server, folder number]
const EM='emhaemha', B=[
 ['book-21273-1','BOOK_21273_1','تقريب المعاني','تقريب المعاني في شرح حرز الأماني، لسيد لاشين وخالد الحافظ','ia600406',29],
 ['FP25654','25654','الوافي','الوافي في شرح الشاطبية، للشيخ عبد الفتاح القاضي','ia802801',11],
 [EM,'emha','إبراز المعاني','إبراز المعاني من حرز الأماني، لأبي شامة','ia801504',7],
 ['noor-book.com_20240527','Noor-Book.com  الوسيط في شرح الشاطبية','الوسيط','الوسيط في شرح الشاطبية، لصبري سلامة','ia600700',22],
 ['newi77_yahoo','الإيضاح شرح الإمام الزبيدي متن الدرة','الإيضاح للزبيدي','الإيضاح على متن الدرة، للزبيدي','ia601908',30],
 ['sherhaltiba_a56646ljezery','sherhaltiba_aljezery','شرح ابن الناظم','شرح طيبة النشر، لابن الناظم','ia800801',13],
 ['FP166114','166114','تقريب النشر','تقريب النشر في القراءات العشر، لابن الجزري','ia801805',8],
 [EM,'bzqam','البدور للقاضي','البدور الزاهرة في القراءات العشر، للشيخ عبد الفتاح القاضي','ia801504',7],
 ['qiraat-ashr',['Qiraat_Ashr_1','Qiraat_Ashr_2','Qiraat_Ashr_3','Qiraat_Ashr_4'],'البدور للنشار','البدور الزاهرة، لسراج الدين النشار، تحقيق الشيخ المعصراوي','ia801506',13],
 [EM,['ifbqaa1','ifbqaa2'],'إتحاف الفضلاء','إتحاف فضلاء البشر بالقراءات الأربعة عشر، للبنا','ia801504',7],
 ['WAQ142851','142851','لطائف الإشارات','لطائف الإشارات لفنون القراءات، للقسطلاني','ia600501',12],
 [EM,'eqs','الإقناع','الإقناع في القراءات السبع، لابن الباذش','ia801504',7],
 ['FP120354','120354','السبعة','السبعة في القراءات، لابن مجاهد','ia800604',14],
 ['FP25655','25655','التذكرة','التذكرة في القراءات الثمان، لابن غلبون','ia800504',11],
 ['FP29653','29653','التبصرة','التبصرة في القراءات السبع، لمكي بن أبي طالب','ia800700',4],
 ['alfirdwsiy2018_gmail_1928_201809','شرح المقدمة الجزرية غانم قدوري الحمد  كتاب   اقرا  اونلاين  1928','شرح الجزرية','شرح المقدمة الجزرية، لغانم قدوري الحمد','ia902803',28],
 ['FP31087','31087','هداية القاري','هداية القاري إلى تجويد كلام الباري، للشيخ عبد الفتاح المرصفي','ia801809',34]];
const MT=[['shatibiyya','الشاطبية'],['durrah','الدرة'],['tayyiba','طيبة النشر'],['jazariyya','المقدمة الجزرية'],['tuhfa','تحفة الأطفال'],['sakhawi','هداية المرتاب']];
const MSH=[['musshaf_kuweit','مصحف الكويت','مصحف دولة الكويت للقراءات العشر'],['114543','الكامل المفصل','الكامل المفصل في القراءات الأربعة عشر'],['140710_202aaaaaaaaaaaaaaaaaaaaaaaaaa','الشامل','الشامل في قراءات الأئمة العشر الكوامل'],['2022_20221104_202211','اليسرى','مصحف اليسرى في تيسير القراءات العشر الصغرى'],['20210506_20210506_1355','الصغرى، دار الصحابة','دار الصحابة: القراءات العشر الصغرى'],['sa71mir_gmail_201603','الكبرى، دار الصحابة','دار الصحابة: القراءات العشر الكبرى'],['20251001_20251001_0658','السبع، دار الصحابة','دار الصحابة: القراءات السبع']];
// ---------- the words ----------
const strip=s=>String(s||'').replace(/[\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u200c-\u200f]/g,''), nz=s=>strip(s).replace(/[أإآاٱ]/g,'ا').replace(/ى|ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/[^ء-ي ]/g,' ').replace(/\s+/g,' ').trim();
const STOP=new Set('في من عن على علي الي إلى ما هو هي ان أن او أو لا ثم قد كل هذا هذه ذلك التي الذي و'.split(' '));
const clean=s=>strip(s).replace(/["'«»“”()\[\]{}:!?؟،؛.*~^\\\/]/g,' ').replace(/\s+/g,' ').trim();
// one word is asked for with what joins it («الإمالة، وإمالة، بالإمالة»), several words as they stand together
function ask(v,loose){ const W=clean(v).split(' ').filter(Boolean); if(!W.length) return ''; if(W.length>1&&!loose) return '"'+W.join(' ')+'"'; if(loose) return W.filter(w=>!STOP.has(w)&&w.length>1).join(' ');
  const w=W[0].replace(/^ال(?=.{3})/,''); return w.length<3?W[0]:[w,'ال'+w,'وال'+w,'بال'+w].join(' ');   // (more than four and some of the books answer nothing)
 }
// ---------- the archive ----------
const SV={}, T=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
async function where(b,fresh){ const it=b[0]; if(!fresh) return SV[it]||{h:b[4]+'.us.archive.org',d:'/'+b[5]+'/items/'+it}; const m=await T(fetch('https://archive.org/metadata/'+E(it)).then(r=>r.json()),15000); if(!m.server) throw new Error('item'); return SV[it]={h:m.server,d:m.dir}; }
const MEM=new Map();
async function inside(b,q){ const k=b[0]+'|'+b[1]+'|'+q; if(MEM.has(k)) return MEM.get(k); const D=[].concat(b[1]), out=[];
  const get=async(doc,fresh)=>{ const w=await where(b,fresh), r=await T(fetch('https://'+w.h+'/fulltext/inside.php?item_id='+E(b[0])+'&doc='+E(doc)+'&path='+E(w.d)+'&q='+E(q)),25000); if(!r.ok) throw new Error(r.status); return T(r.json(),20000); };
  const L=await Promise.all(D.map(d=>get(d).catch(()=>get(d,1)))); L.forEach((j,i)=>{ for(const m of (j&&j.matches)||[]){ const p=m.par&&m.par[0]; if(!p) continue; out.push({v:i,p:p.page,t:m.text||'',W:p.page_width,H:p.page_height,x:(p.boxes||[]).filter(o=>o.r>o.l).map(o=>[o.l,o.t,o.r,o.b,o.page==null?p.page:o.page])}); } });
  MEM.set(k,out); if(MEM.size>160) MEM.delete(MEM.keys().next().value); return out; }
// ---------- the poems ----------
const MX={}; const matn=k=>MX[k]||(MX[k]=fetch('data/mutun/'+k+'.json?v=6').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(j=>{ const L=[]; j.chapters.forEach(c=>c.b.forEach(b=>L.push({n:L.length+1,b,c:c.t,z:' '+nz(b[0]+' '+b[1])+' '}))); return L; }).catch(e=>{ delete MX[k]; throw e; }));
async function inMatn(k,v){ const L=await matn(k), z=nz(v), W=z.split(' ').filter(w=>w.length>1); if(!z) return []; const w1=W.length===1?W[0].replace(/^ال(?=.{3})/,''):''; return L.filter(x=>w1?(w1.length<4?new RegExp(' (?:و|ف|ب|ل|ك)?(?:ال|لل)?'+w1+' ').test(x.z):x.z.includes(w1)):x.z.includes(z)); }
// ---------- a page of the book, with the words marked on it ----------
let WN=null, cur=null;
function win(){ if(WN) return WN; css(); const P=window.PageTurn; WN=P.win('marW',{title:()=>cur?cur.b[2]:'',label:k=>'صفحة الملف '+AR(k+1)+(cur&&Array.isArray(cur.b[1])?'، المجلد '+AR(cur.v+1):''),min:()=>0,max:()=>cur&&cur.L?cur.L.length-1:0,near:3,file:()=>cur&&cur.q,left0:(k,f)=>{ if(cur&&cur.q) window.PageTurn.pix.leave(cur.q,k,f); },
    el:(k,now)=>{ const c=cur, P=window.PageTurn.pix; if(!c.q) return old(k,c); const p=P.el(c.q,k,{now,need:()=>P.need(WN&&WN.V),alt:'صفحة الكتاب '+AR(k+1)}), r=p.then(d=>{ marks(d,k,c); return d; }); r.hurry=p.hurry; return r; },
    shown:(k,e,first)=>{ const h=e.querySelector('.marh'); if(first&&h) requestAnimationFrame(()=>{ WN.V.scrollTop=Math.max(0,h.offsetTop-WN.V.clientHeight*0.35); }); },
    zoomed:(big,R)=>{ const im=big&&R.el&&R.el.querySelector('img'); if(!im||!im.dataset.u||im.dataset.full) return; im.dataset.full=1; const f=new Image(); f.onload=()=>{ if(im.isConnected&&f.naturalWidth>im.naturalWidth) im.src=f.src; }; f.src=im.dataset.u+'&scale=1'; }}); return WN; }
const marks=(i,k,c)=>{ for(const m of c.M) if(m.v===c.v) for(const x of m.x) if(x[4]===k&&m.W&&m.H){ const e=document.createElement('i'), g=m.H*0.003; e.className='marh'; e.style.cssText='left:'+(x[0]-g)*100/m.W+'%;top:'+(x[1]-g)*100/m.H+'%;width:'+(x[2]-x[0]+2*g)*100/m.W+'%;height:'+(x[3]-x[1]+2*g)*100/m.H+'%'; i.append(e); } };
// (a book of an unusual make: the archive's page pictures, as before)
const old=async(k,c)=>{ const p=c.L[k]; if(!p) throw new Error('page'); const need=Math.max(900,Math.min(1600,innerWidth*Math.min(devicePixelRatio||1,3))); let s=1; while(p.w/(s*2)>=need) s*=2; const im=new Image(); im.decoding='async'; im.alt='صفحة الكتاب '+AR(k+1); im.dataset.u=p.u;
      await T(new Promise((ok,no)=>{ im.onload=()=>im.naturalWidth>1?ok():no(new Error('empty')); im.onerror=()=>no(new Error('img')); im.src=p.u+'&scale='+s; }),60000);
      const d=document.createElement('div'); d.className='ptp'; const i=document.createElement('div'); i.className='marp'; i.append(im); d.append(i);
      marks(i,k,c); return d; };
async function openHit(b,M,m){ const my=cur={b,M,v:m.v,L:null}, w=win(); w.text('جارٍ فتح الصفحة…'); const id=b[0]+'/'+[].concat(b[1])[m.v], P=window.PageTurn; try{ my.q=await P.pix.info(id).catch(()=>null); my.L=my.q?{length:my.q.n}:await P.list(id); }catch(e){ if(cur===my&&w.Z.open) w.text('لم تُفتح صفحة الكتاب الآن. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.'); return; } if(cur===my&&w.Z.open) w.open(Math.min(m.p,my.L.length-1)); }
async function openBayt(k,n){ const S=window.TafScan; if(!S||!S.sharh) return; const r=await S.sharh(k,'',String(n)).catch(()=>null), P=r&&r.pieces.filter(p=>!p[5]); if(P&&P.length) S.zoom(r.slug,P[0][0],P); else window.Adawat&&Adawat.toast&&Adawat.toast('لا صفحة لشرح هذا البيت الآن.'); }
// ---------- what stands in the box ----------
function css(){ if(document.getElementById('marC')) return; const s=document.createElement('style'); s.id='marC'; s.textContent='.marp{position:relative}.marh{position:absolute;pointer-events:none;border-radius:3px;background:rgba(255,214,70,.42);mix-blend-mode:multiply}'
  +'.marG .pgx{display:grid;grid-template-columns:1fr 1fr;gap:6px}.marG .mt{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:40px;margin:0;padding:3px 11px;border:1px solid #cfe3d6;border-radius:11px;background:#fff;color:#1d3b28;font:inherit;font-size:15px;font-weight:600;line-height:1.3;text-align:start}.marG .mt b{flex:none;font-weight:700;color:#17603a}.marG .mt.z{opacity:.45}'
  +'.marN{font-size:13.5px;line-height:1.55;color:#5a7363;margin:0 2px 7px}.marB{display:flex;align-items:center;gap:8px;margin:0 0 4px}.marB b{flex:1;min-width:0;font-size:15.5px;line-height:1.4;color:#17603a}.marB button,.marF{flex:none;font:inherit;font-size:15px;min-height:38px;margin:0;padding:3px 12px;border:1px solid #cfe3d6;border-radius:11px;background:#fff;color:#1f5f35}'
  +'.marL .mh{display:block;width:100%;margin:0;padding:7px 2px;border:0;border-bottom:1px solid var(--line,#e3ebe5);border-radius:0;background:none;font:inherit;font-size:15.5px;line-height:1.6;color:#1d2b24;text-align:start}.marL .mh small{display:block;font-size:13px;color:#5a7363}.marL mark{background:#fff2c2;color:inherit;border-radius:4px}'; document.head.append(s); }
const cnt=n=>n===1?'موضع واحد':n===2?'موضعان':AR(n)+(n%100>=3&&n%100<=10?' مواضع':' موضعًا');
let tok=0, tm=0;
function lay(R,L,row,cls,keep){ const d=R.closest('dialog'), b=R.closest('.bd'), h=document.createElement('div'); h.className=cls; R.append(h); const f=Adawat.pager(d,h,L,row,keep==null?14:keep); if(b) b.refit=f; return f; }
// the picture's text read by a machine: the words around the first mark, on one or two lines
function snip(t){ const x=t.replace(/<\/?IA_FTS_MATCH>/g,m=>m[1]==='/'?'\u0002':'\u0001').replace(/\s+/g,' '), i=Math.max(0,x.indexOf('\u0001')); let a=i>42?x.lastIndexOf(' ',i-34)+1:0, z=Math.min(x.length,i+74); if(z<x.length){ const k=x.lastIndexOf(' ',z); if(k>i+20) z=k; } let s=x.slice(a,z); if((s.match(/\u0001/g)||[]).length>(s.match(/\u0002/g)||[]).length) s+='\u0002'; return (a?'… ':'')+esc(s).replace(/\u0001/g,'<mark>').replace(/\u0002/g,'</mark>')+(z<x.length?' …':''); }
function place(v){ const c=C(), A=window.Adawat; if(!c||!c.idx) return null; const g=String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim(), m=/^(?:(?:ال)?صفح[ةه]\s*)?(\d{1,3})$/.exec(g); if(m){ const p=+m[1]; return p>=1&&p<=604?{p}:null; }
  if(!/\d/.test(g)) return null; const r=A.parseRef&&A.parseRef(v), a=r&&c.idx()[r.s+':'+r.a]; return a&&a.s>0?{p:c.pageOf(a),a}:null; }
function find(v,R){ css(); const my=++tok; clearTimeout(tm); const live=()=>my===tok&&R.isConnected, bd=R.closest('.bd'); if(bd) bd.refit=null; v=String(v||'').trim();
  if(!v){ R.innerHTML='<div class="marN">اكتب كلمة أو عبارة للبحث في '+AR(MT.length)+' متون و'+AR(B.length)+' كتابًا من أمهات كتب القراءات والتجويد، أو اكتب رقم صفحة، أو سورة ورقم آية، لتفتح مصاحف القراءات وكتب الجمع عليها.</div>'; return; }
  const P=place(v); if(P) return places(P,R,live); const z=nz(v); if(z.replace(/ /g,'').length<3){ R.innerHTML='<div class="marN">اكتب ثلاثة أحرف على الأقل.</div>'; return; }
  words(v,R,live,false,450); }
function places(P,R,live){ const nm=P.a?C().D().names[P.a.s-1]+' '+C().num2(P.a.s,P.a.a)+'، ':'', L=MSH.map((m,i)=>['m',i,m[1],'صفحة '+AR(P.p)]); const J=window.JamBooks; if(P.a&&J&&J.B) for(const k in J.B) if(J.B[k].g) L.push(['j',k,J.B[k].t.replace(/^الجمع بالقراءات العشر$/,'الجمع بالعشر'),'']);
  R.innerHTML='<div class="marN">'+esc(nm)+'صفحة '+AR(P.p)+': مصاحف القراءات'+(P.a?' وكتب الجمع':'')+' على الموضع نفسه.</div>'; lay(R,L,x=>'<button type="button" class="mt" data-mk="'+x[0]+'" data-mi="'+x[1]+'"><span>'+esc(x[2])+'</span><b>'+x[3]+'</b></button>','marG');
  R.onclick=e=>{ const b=e.target.closest('[data-mk]'); if(!b||!live()) return; e.stopPropagation(); if(b.dataset.mk==='j'){ JamBooks.open(P.a.s,P.a.a,0,b.dataset.mi); return; } const m=MSH[+b.dataset.mi], d=R.closest('dialog'); if(d) d.close(); MushafReader.open(m[0],m[2],()=>window.LibOpen&&LibOpen(m[0],m[2],'مصاحف القراءات'),P.p); }; }
function words(v,R,live,loose,wait){ const S=MT.map(m=>({k:m[0],t:m[1],m:1})).concat(B.map((b,i)=>({i,t:b[2],b}))); let sub=null, done=0, bad=0; const q=ask(v,loose), LW=loose?nz(v).split(' ').filter(w=>w.length>1&&!STOP.has(w)):null;
  const num=s=>s.r?AR(s.r.length):s.e?'؟':'…', tile=s=>'<button type="button" class="mt'+(s.r&&!s.r.length?' z':'')+'" data-mn="'+S.indexOf(s)+'"'+(s.r&&!s.r.length?' disabled':'')+'><span>'+esc(s.t)+'</span><b>'+num(s)+'</b></button>';
  const note=()=>'<div class="marN">'+(done<S.length?'يبحث في الكتب الآن، وتظهر النتائج تباعًا.':'النتائج في الكتب من قراءة آلية لصور صفحاتها، وقد يفوتها شيء، والمعتمد صفحة الكتاب نفسها.'+(bad?' علامة «؟» لكتاب لم يُجب الآن.':''))+'</div>';
  function home(){ sub=null; R.innerHTML=note(); const L=done<S.length?S:S.filter(s=>s.e||s.r.length);
    if(done===S.length&&!L.some(s=>s.r&&s.r.length)){ const many=!loose&&nz(v).split(' ').filter(w=>w.length>1&&!STOP.has(w)).length>1; R.innerHTML='<div class="marN">'+(bad===S.length||!navigator.onLine?'البحث في الكتب يحتاج إلى اتصال بالإنترنت.':many?'لم تُوجد هذه العبارة بلفظها.':'لم يُوجد في هذه الكتب. جرّب كلمة أخرى.')+'</div>'+(bad?'<button type="button" class="marF" data-ma="again">أعد المحاولة</button> ':'')+(many&&bad<S.length?'<button type="button" class="marF" data-ma="loose">ابحث عن كلماتها في موضع واحد</button>':''); return; }
    lay(R,L,tile,'marG'); }
  function list(s){ sub=s; if(s.b) for(const v of new Set(s.r.slice(0,12).map(x=>x.v))) window.PageTurn.pix.info(s.b[0]+'/'+[].concat(s.b[1])[v]).catch(()=>{});   /* the book's pages are looked up while he reads the list */  R.innerHTML='<div class="marB"><b>'+esc(s.m?s.t:s.b[3])+'<br><span style="font-weight:400;font-size:13.5px;color:#5a7363">'+cnt(s.r.length)+(s.m?'':'، من قراءة آلية')+'</span></b><button type="button" data-ma="home">كل المراجع</button></div>';
    lay(R,s.r,(x)=>s.m?'<button type="button" class="mh" data-mb="'+x.n+'">'+esc(x.b[0])+' … '+esc(x.b[1])+'<small>'+esc(strip(x.c))+'، البيت '+AR(x.n)+'</small></button>':'<button type="button" class="mh" data-mh="'+s.r.indexOf(x)+'">'+snip(x.t)+'<small>'+(Array.isArray(s.b[1])?'المجلد '+AR(x.v+1)+'، ':'')+'صفحة الملف '+AR(x.p+1)+'</small></button>','marL',62); }
  function got(s,r,e){ if(!live()) return; s.r=r||null; s.e=e?1:0; if(e) bad++; done++; if(sub) return; if(done===S.length){ home(); return; } const el=R.querySelector('[data-mn="'+S.indexOf(s)+'"]'); if(el) el.outerHTML=tile(s); }
  R.onclick=e=>{ const b=e.target.closest('[data-ma],[data-mn],[data-mb],[data-mh]'); if(!b||!live()) return; e.stopPropagation(); const a=document.activeElement; if(a&&a.blur&&a.tagName==='INPUT') a.blur(); const x=b.dataset;
    if(x.ma==='home') home(); else if(x.ma==='again'){ clearTimeout(tm); words(v,R,live,loose,0); } else if(x.ma==='loose') words(v,R,live,true,0); else if(x.mn){ const s=S[+x.mn]; if(s.e){ s.e=0; bad--; done--; b.querySelector('b').textContent='…'; run(s); } else if(s.r&&s.r.length) list(s); } else if(x.mb) openBayt(sub.k,+x.mb); else if(x.mh) openHit(sub.b,sub.r,sub.r[+x.mh]); };
  const run=s=>(s.m?inMatn(s.k,v):inside(s.b,q).then(r=>LW?r.filter(m=>{ const z=' '+nz(m.t.replace(/<[^>]*>/g,''))+' '; return LW.every(w=>z.includes(w)); }):r)).then(r=>got(s,r),()=>got(s,null,1));
  home(); S.filter(s=>s.m).forEach(run); clearTimeout(tm);
  // the books are asked once he stops typing, six at a time
  tm=setTimeout(async()=>{ const Q=S.filter(s=>!s.m); let i=0; await Promise.all(Array.from({length:6},async()=>{ while(i<Q.length&&live()) await run(Q[i++]); })); },wait); }
return {find,B,MT,ask,inside,openHit}; })();
