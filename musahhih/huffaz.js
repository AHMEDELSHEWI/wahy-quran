// مُصحِّح التلاوة — «مصحف الحفاظ، في ضبط وتوجيه فواصل الآي ومتشابه الألفاظ» (رمضان عيد مشاهرة، دار الحفاظ).
// His ask (Dec 23 2026): a photo of this printed mushaf with «أضف pdf». It is a book on sale, all rights reserved: no page of it is in this
// repository or hosted anywhere by the program. Two ways only:
//   1. the publisher shows juz 1-3 (pages 1-61) openly on daralhofaz.com/read, in Google Drive frames whose download he switched off. The same
//      frame is shown here, and only moved so that the page wanted stands in the window: nothing is fetched, read or saved from it;
//   2. any other page comes from his own PDF, picked once and kept on his device alone (OwnLib), drawn by pdf.js.
// Its pages are the 604 pages of the Madinah mushaf, line for line (seen on 42, 43 and 61; the page numbers printed in its margins for other
// suras, such as النمل 379, سبأ 428, الحشر 548, agree too), so the ayah's page there is its page here.
window.Huffaz=(()=>{ 'use strict';
const NAME='مصحف الحفاظ', KEY='h:huffaz', LAST=604, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), PT=()=>window.PageTurn, X=()=>window.MushafCtx||{};
// the publisher's three files: first and last page of the mushaf in each, how many leaves stand before the first (the title), leaves in all
const PUB=[{id:'1wK37Rhadi1AdqZ-aA7t7QxywMQAyJo18',a:1,b:21,pre:1,n:22},{id:'11x9fx76NE1pc9kOi5VyD-lgLSWulBWry',a:22,b:41,pre:0,n:20},{id:'1CO1YLYv0cuvs3zGUWZa3CLJAdvO-Ft3Z',a:42,b:61,pre:0,n:20}];
// how that frame lays its pages out when it is FW wide (measured Dec 23): each PW x PH, one every STEP, M from the left
const FW=832, M=16, PW=800, PH=1124, STEP=1140;
let Z=null, V, S, C, NT, B, F, LN, SL=null, n=0, tok=0, big=false, files=null, ask=null, busy=false;
const FR=new Map(), DOCS=new Map(), CV=new Map();

function css(){ if(document.getElementById('hzCss')) return; const s=document.createElement('style'); s.id='hzCss';
  s.textContent='#hzZ:focus{outline:none}#hzZ .hzl{flex:none;display:flex;align-items:center;justify-content:center;gap:10px;direction:rtl;padding:4px 10px;font-size:14px;color:#5d6b64;min-height:36px}#hzZ .hzl:empty{display:none}#hzZ .hzb{font:inherit;font-size:15px;min-height:36px;padding:4px 14px;border:1px solid #b9c9bd;border-radius:12px;background:#fff;color:#1d6b3a;cursor:pointer}'
  +'#hzZ .hzl input{font:inherit;font-size:17px;width:76px;padding:5px;text-align:center;border:1px solid #b9c9bd;border-radius:10px;background:#fff;color:#1d3b28}#hzZ .ptv{position:relative}'
  +'#hzZ .hzs{position:relative;overflow:hidden;background:#fff;direction:ltr}#hzZ .hzs iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;pointer-events:none;background:#fff}#hzZ .hzs canvas{display:block;width:100%;height:auto}#hzZ .hzc{position:absolute;inset:0;z-index:2;cursor:zoom-in}#hzZ .hzw{position:absolute;inset:0;z-index:1;background:#fff;display:grid;place-items:start center;padding-top:30vh;font-size:16px;color:#5d6b64;direction:rtl}#hzZ [hidden]{display:none!important}'
  +'#hzZ .pslide.pext{position:relative!important;inset:auto!important;flex:none;width:auto;margin:0 14px}';
  document.head.append(s); }
function build(){ if(Z) return; css(); const A=PT().arrow; Z=document.createElement('dialog'); Z.id='hzZ'; Z.className='ptW'; Z.setAttribute('aria-label',NAME); Z.tabIndex=-1;
  Z.innerHTML='<div class="ptT">'+A(-1)+'<b></b>'+A(1)+'<button type="button" class="ptx" aria-label="إغلاق">✕</button></div><div class="hzl"></div><div class="ptv"><div class="hzs"><div class="hzw" hidden></div><div class="hzc"></div></div><div class="ptn" hidden></div></div><div class="ptF">'+A(-1)+'<span role="status"></span>'+A(1)+'</div><input type="file" accept="application/pdf,.pdf" multiple hidden>';
  document.body.append(Z); V=Z.querySelector('.ptv'); S=Z.querySelector('.hzs'); NT=Z.querySelector('.ptn'); B=Z.querySelector('.ptT b'); F=Z.querySelector('.ptF span'); LN=Z.querySelector('.hzl'); B.textContent=NAME;
  PT().swipe(V,{el:()=>S.hidden?NT:S,can:d=>!ask&&has(n+d),go:(d,x)=>turn(d,x)});
  Z.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button'); if(!b){ if(e.target.closest('.hzc')) zoom(e); return; }
    if(b.classList.contains('ptx')) Z.close(); else if(b.dataset.pt) turn(+b.dataset.pt,0); else if(b.dataset.hz==='pick') Z.querySelector('input[type=file]').click(); else if(b.dataset.hz==='pub') show(1); else if(b.dataset.hz==='set') setNo(); });
  Z.addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'){ if(e.key==='Enter'&&ask){ e.preventDefault(); setNo(); } return; } const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0; if(d&&!big){ e.preventDefault(); turn(d,0); } });
  Z.querySelector('input[type=file]').addEventListener('change',e=>{ const L=[...e.target.files]; e.target.value=''; if(L.length) take(L); });
  Z.addEventListener('close',()=>{ ++tok; ask=null; if(SL){ SL.remove(); SL=null; } FR.forEach(f=>f.remove()); FR.clear(); wipe(); DOCS.forEach(q=>q.then(d=>d.destroy()).catch(()=>{})); DOCS.clear(); });
  if(window.ResizeObserver){ let w=0; new ResizeObserver(()=>{ if(Z.open&&V.clientWidth!==w){ w=V.clientWidth; size(); } }).observe(V); }
  addEventListener('resize',()=>{ if(Z.open){ wipe(); show(n); } }); }
const has=p=>p>=1&&p<=LAST;
function turn(d,x){ if(ask||!has(n+d)) return; const e=S.hidden?NT:S; PT().jump(V,e,d,x,()=>{ show(n+d); V.scrollTop=0; V.scrollLeft=V.scrollWidth; }); }
function zoom(e){ const r=S.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width, fy=(e.clientY-r.top)/r.height; big=!big; size(); const q=S.getBoundingClientRect(); if(big){ V.scrollLeft=fx*q.width-V.clientWidth/2; V.scrollTop=fy*q.height-V.clientHeight/2; } }
// the page's width on the screen, and the frame moved so that its page n fills exactly that
function size(){ const w=V.clientWidth*(big?2.2:1); V.classList.toggle('big',big); S.style.width=w+'px'; const f=S._f; if(f){ S.style.height=(w*PH/PW)+'px'; f.style.transform='scale('+(w/PW)+') translate('+-M+'px,'+-S._i*STEP+'px)'; } else S.style.height=''; }
function surah(p){ try{ const a=X().ayahsOfPage(p)[0]; return a?'سورة '+X().D().names[a.s-1]+'، ':''; }catch(e){ return ''; } }
const pick=t=>'<button type="button" class="hzb" data-hz="pick">'+t+'</button>';

function show(p){ p=Math.max(1,Math.min(LAST,p|0||1)); n=p; const my=++tok; try{ localStorage.setItem('mus.lib.huffaz',p); }catch(e){}
  F.textContent=surah(p)+'صفحة '+AR(p); if(SL) SL.set(p); PT().state(Z,{n:p,has}); const o=own(p); if(o) return fromFile(o,p,my); const q=PUB.find(q=>p>=q.a&&p<=q.b); return q?fromPub(q,p):none(p); }
function stage(on){ S.hidden=!on; NT.hidden=on; }
function none(p){ stage(false); LN.innerHTML=''; S._f=null;
  NT.innerHTML=files&&files.length?'هذه الصفحة ليست في ملفك.<br>'+pick('اختر ملفًا آخر'):'نشر الناشر على موقعه الأجزاء الثلاثة الأولى وحدها. لتُفتح هذه الصفحة اختر ملف المصحف من جهازك مرة واحدة.<br>'+pick('اختر ملف PDF')+'<br><button type="button" class="hzb" data-hz="pub">تصفّح الأجزاء الثلاثة</button>'; }

// ---------- the publisher's own frame ----------
function frame(q,i){ let f=FR.get(q.id); if(!f){ f=document.createElement('iframe'); f.title=NAME+'، من موقع الناشر'; f.referrerPolicy='no-referrer'; f.style.width=FW+'px'; f.addEventListener('load',()=>{ f._ld=1; soon(f,2600); }); f.src='https://drive.google.com/file/d/'+q.id+'/preview'; f.style.visibility='hidden'; FR.set(q.id,f); S.prepend(f); }
  const h=Math.min(q.n,i+3)*STEP; if(!(f._h>=h)){ const far=f._h&&i*STEP>=f._h; f._h=h; f.style.height=h+'px'; if(far&&f._ld) soon(f,1500); } return f; }   // (it draws only what it is tall enough to hold: the pages up to a little past the one wanted)
// (until its pictures come the frame shows the viewer's own dark ground: white stands over it for that moment)
function soon(f,ms){ f._ok=0; clearTimeout(f._w); f._w=setTimeout(()=>{ f._ok=1; if(S._f===f) wait(false); },ms); }
function wait(on,t){ const w=S.querySelector('.hzw'); w.hidden=!on; if(on) w.textContent=t||'جارٍ فتح الصفحة…'; }
function fromPub(q,p){ stage(true); wipeOn(); const i=p-q.a+q.pre; if(!navigator.onLine&&!FR.has(q.id)){ stage(false); LN.innerHTML=''; NT.textContent='تحتاج هذه الصفحة إلى الإنترنت.'; S._f=null; return; }
  const f=frame(q,i); FR.forEach(x=>x.style.visibility=x===f?'':'hidden'); S._f=f; S._i=i; size(); wait(!f._ok); LN.innerHTML='<span>من موقع الناشر، دار الحفاظ</span>'+pick('ملفي');
  const nx=PUB[PUB.indexOf(q)+1]; if(nx&&p>=q.b-1) frame(nx,nx.pre); FR.forEach((x,id)=>{ if(id!==q.id&&!(nx&&id===nx.id)&&FR.size>2){ x.remove(); FR.delete(id); } }); }

// ---------- his own file ----------
const PJ='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/'; let PJS=null;
async function pdfjs(){ if(PJS) return PJS; const m=await import(PJ+'pdf.min.mjs'); try{ const code=await (await fetch(PJ+'pdf.worker.min.mjs')).text(); m.GlobalWorkerOptions.workerPort=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})),{type:'module'}); }catch(e){ m.GlobalWorkerOptions.workerSrc=PJ+'pdf.worker.min.mjs'; } return PJS=m; }
const kept=async()=>files||(files=((await window.OwnLib.get(KEY))||{}).files||[]), keep=()=>window.OwnLib.put(KEY,{files});
const doc=f=>{ let d=DOCS.get(f); if(!d){ d=pdfjs().then(pj=>window.OwnLib.doc(pj,f.blob)); d.catch(()=>DOCS.delete(f)); DOCS.set(f,d); } return d; };
function own(p){ if(!files) return null; for(const f of files) if(f.off!=null){ const i=p+f.off; if(i>=1&&i<=f.n) return {f,i}; } return null; }
function wipe(){ CV.forEach(q=>q.then(c=>{ if(c) c.width=c.height=0; }).catch(()=>{})); CV.clear(); wipeOn(); }
function wipeOn(){ S.querySelectorAll('canvas').forEach(c=>c.remove()); C=null; }
let line=Promise.resolve();   // one page is drawn at a time
function draw(o,p){ let q=CV.get(p); if(q) return q; q=line=line.catch(()=>{}).then(async()=>{ if(CV.get(p)!==q) return null; const g=await (await doc(o.f)).getPage(o.i), v=g.getViewport({scale:1}), w=Math.min(V.clientWidth*2.2*Math.min(2,window.devicePixelRatio||1),2400), vp=g.getViewport({scale:w/v.width}), c=document.createElement('canvas'); c.width=Math.round(vp.width); c.height=Math.round(vp.height); await g.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; return c; });
  CV.set(p,q); q.catch(()=>{ if(CV.get(p)===q) CV.delete(p); }); return q; }
async function fromFile(o,p,my){ stage(true); S._f=null; FR.forEach(f=>f.style.visibility='hidden'); LN.innerHTML=ask?LN.innerHTML:'<span>من ملفك</span>'+pick('تغيير الملف'); size();
  if(!C) S.style.height=(S.clientWidth*PH/PW)+'px'; const t=setTimeout(()=>{ if(my===tok) wait(true); },250); let c=null; try{ c=await draw(o,p); }catch(e){ API.err=String(e&&e.stack||e); } clearTimeout(t); if(my!==tok) return; wait(false); S.style.height='';
  if(!c){ stage(false); NT.innerHTML='تعذّرت قراءة هذه الصفحة من ملفك.<br>'+pick('اختر الملف من جديد'); return; } wipeOn(); C=c; c.setAttribute('role','img'); c.setAttribute('aria-label','صفحة '+AR(p)); S.prepend(c);
  if(!ask) for(const d of [1,-1]){ const z=has(p+d)&&own(p+d); if(z) draw(z,p+d); } for(const [k,q] of [...CV]) if(Math.abs(k-p)>1){ CV.delete(k); q.then(x=>{ if(x) x.width=x.height=0; }).catch(()=>{}); } }
// which page of the file is page 1: the printed page number stands alone in the text of every page, so the shift that most pages agree on is the
// true one, though the margins are full of other numbers. A file of pictures has no text: he writes the number he sees on one page, once
async function shift(d){ const N=d.numPages, k=Math.min(14,N), votes=new Map(); let seen=0;
  for(let j=0;j<k;j++){ const i=Math.max(1,Math.min(N,Math.round(1+(N-1)*(j+0.5)/k))), t=await (await d.getPage(i)).getTextContent(), s=new Set(); 
    for(const x of t.items){ const v=(x.str||'').trim(); if(!/^(\d{1,3}|[٠-٩]{1,3})$/.test(v)) continue; const m=v.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)), a=+m, r=+[...m].reverse().join(''); for(const y of [a,r]) if(y>=1&&y<=LAST) s.add(i-y); }
    if(s.size) seen++; s.forEach(o=>votes.set(o,(votes.get(o)||0)+1)); }
  const L=[...votes].sort((a,b)=>b[1]-a[1]); return L.length&&L[0][1]>=Math.max(3,seen*0.6)&&(!L[1]||L[1][1]<L[0][1])?L[0][0]:null; }
async function take(L){ if(busy) return; busy=true; const at=n; stage(false); NT.textContent='جارٍ فتح الملف…'; LN.innerHTML=''; S._f=null; await kept(); let bad='', un=null, got=0;
  for(const x of L){ try{ if(!/^%PDF/.test(await x.slice(0,8).text())){ bad='اختر ملفًا بصيغة PDF.'; continue; } const f={name:x.name,size:x.size,blob:x,n:0,off:null}, d=await doc(f); f.n=d.numPages; f.off=await shift(d); if(f.off==null) un=f; files=[f,...files.filter(y=>!(y.name===f.name&&y.size===f.size)&&(y.off==null||f.off==null||!(y.off===f.off&&y.n<=f.n)))]; got++; }catch(e){ API.err=String(e&&e.stack||e); bad='تعذّرت قراءة الملف، فاختره مرة أخرى.'; } }
  wipe(); if(got) try{ await keep(); if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }catch(e){ bad='لم تتسع مساحة الجهاز لحفظ الملف، فسيُعرض الآن فقط.'; }
  busy=false; if(un) return askNo(un,at); await show(at); if(bad) LN.innerHTML='<span>'+bad+'</span>'+pick('اختر ملفًا'); }
function askNo(f,at){ const i=Math.max(1,Math.round(f.n/2)); ask={f,i,at}; LN.innerHTML='<label>رقم الصفحة المطبوع هنا: <input inputmode="numeric" maxlength="3" aria-label="رقم الصفحة المطبوع"></label><button type="button" class="hzb" data-hz="set">تثبيت</button>'; F.textContent=NAME; Z.querySelectorAll('.pta').forEach(b=>b.disabled=true); fromFile({f,i},-1,++tok); }
async function setNo(){ const v=+LN.querySelector('input').value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)); if(!(v>=1&&v<=LAST)) return; const {f,i,at}=ask; ask=null; f.off=i-v; wipe(); try{ await keep(); }catch(e){} show(at); }

async function open(p){ build(); if(!p) try{ p=X().page(); }catch(e){} if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } Z.classList.remove('tdrop'); Z.focus({preventScroll:true}); } big=false; ask=null; stage(false); NT.textContent='';
  if(!SL&&window.UI2&&UI2.slider){ SL=UI2.slider({max:LAST,value:p||1,parent:Z,label:k=>surah(k)+'صفحة '+AR(k),go:k=>{ if(!ask) show(k); }}); }
  try{ await kept(); }catch(e){ files=files||[]; } if(files.some(f=>f.off==null)) files=files.filter(f=>f.off!=null); show(p||1); V.scrollTop=0; return true; }
const API={NAME,open,take,show,forget:async()=>{ files=[]; await window.OwnLib.del(KEY); },_:{shift,PUB,get n(){ return n; },get files(){ return files; },get Z(){ return Z; }}};
{ const q=/[?&]huf=(\d+)/.exec(location.search); if(q){ const t=setInterval(()=>{ try{ if(!X().D()||!window.PageTurn||!window.OwnLib) return; }catch(e){ return; } clearInterval(t); open(+q[1]); },300); } }   // a test address: ?huf=45
return API; })();
