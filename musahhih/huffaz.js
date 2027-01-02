// مُصحِّح التلاوة — «مصحف الحفاظ، في ضبط وتوجيه فواصل الآي ومتشابه الألفاظ» (رمضان عيد مشاهرة، دار الحفاظ).
// His ask (Dec 23 2026): a photo of this printed mushaf with «أضف pdf». It is a book on sale, all rights reserved: no page of it is in this
// repository or hosted anywhere by the program. Two ways only:
//   1. the publisher shows juz 1-3 (pages 1-61) openly on daralhofaz.com/read, in Google Drive frames whose download he switched off. The same
//      frame is shown here, and only moved so that the page wanted stands in the window: nothing is fetched, read or saved from it;
//   2. any other page comes from his own files, one PDF or thirty, picked once and kept on his device alone (myfiles.js, «ملفات كتبي»).
// Its pages are the 604 pages of the Madinah mushaf, line for line (seen on 42, 43 and 61; the page numbers printed in its margins for other
// suras, such as النمل 379, سبأ 428, الحشر 548, agree too), so the ayah's page there is its page here.
window.Huffaz=(()=>{ 'use strict';
const NAME='مصحف الحفاظ', LAST=604, MB=()=>window.MyBooks, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), PT=()=>window.PageTurn, X=()=>window.MushafCtx||{};
// the publisher's three files: first and last page of the mushaf in each, how many leaves stand before the first (the title), leaves in all
const PUB=[{id:'1wK37Rhadi1AdqZ-aA7t7QxywMQAyJo18',a:1,b:21,pre:1,n:22},{id:'11x9fx76NE1pc9kOi5VyD-lgLSWulBWry',a:22,b:41,pre:0,n:20},{id:'1CO1YLYv0cuvs3zGUWZa3CLJAdvO-Ft3Z',a:42,b:61,pre:0,n:20}];
// how that frame lays its pages out when it is FW wide (measured Dec 23): each PW x PH, one every STEP, M from the left
const FW=832, M=16, PW=800, PH=1124, STEP=1140;
let AYK='', Z=null, V, S, C, NT, B, F, LN, SL=null, n=0, tok=0, big=false;
const FR=new Map(), CV=new Map();

function css(){ if(document.getElementById('hzCss')) return; const s=document.createElement('style'); s.id='hzCss';
  s.textContent='#hzZ:focus{outline:none}#hzZ .hzl{position:absolute;top:calc(53px + env(safe-area-inset-top,0px));left:6px;z-index:6;width:min(300px,calc(100vw - 12px));box-sizing:border-box;display:flex;flex-direction:column;gap:8px;direction:rtl;padding:12px;font-size:15px;color:#34443b;background:#fff;border:1px solid #cfd8d2;border-radius:14px;box-shadow:0 6px 22px rgba(0,0,0,.18)}#hzZ .hzl .hzb{min-height:46px}#hzZ .hzb{font:inherit;font-size:15px;min-height:36px;padding:4px 14px;border:1px solid #b9c9bd;border-radius:12px;background:#fff;color:#1d6b3a;cursor:pointer}'
  +'#hzZ .ptv{position:relative}'
  +'#hzZ .hzs{position:relative;overflow:hidden;background:#fff;direction:ltr}#hzZ .hzs iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;pointer-events:none;background:#fff}#hzZ .hzs canvas{display:block;width:100%;height:auto}#hzZ .hzc{position:absolute;inset:0;z-index:2;cursor:zoom-in}#hzZ .hzw{position:absolute;inset:0;z-index:1;background:#fff;display:grid;place-items:start center;padding-top:30vh;font-size:16px;color:#5d6b64;direction:rtl}#hzZ [hidden]{display:none!important}'
  +'#hzZ .pslide.pext{position:relative!important;inset:auto!important;flex:none;width:auto;margin:0 14px}';
  document.head.append(s); }
function build(){ if(Z) return; css(); const A=PT().arrow; Z=document.createElement('dialog'); Z.id='hzZ'; Z.className='ptW'; Z.setAttribute('aria-label',NAME); Z.tabIndex=-1;
  Z.innerHTML='<div class="ptT">'+A(-1)+'<b></b>'+A(1)+'<button type="button" class="ptx" data-hz="more" aria-label="خيارات الكتاب" aria-expanded="false" hidden><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" style="vertical-align:middle"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><button type="button" class="ptx" aria-label="إغلاق">✕</button></div><div class="hzl" hidden></div><div class="ptv"><div class="hzs"><div class="hzw" hidden></div><div class="hzc"></div></div><div class="ptn" hidden></div></div><div class="ptF">'+A(-1)+'<span role="status"></span>'+A(1)+'</div>';
  document.body.append(Z); V=Z.querySelector('.ptv'); S=Z.querySelector('.hzs'); NT=Z.querySelector('.ptn'); B=Z.querySelector('.ptT b'); F=Z.querySelector('.ptF span'); LN=Z.querySelector('.hzl'); B.textContent=NAME;
  PT().swipe(V,{el:()=>S.hidden?NT:S,can:d=>has(n+d),go:(d,x)=>turn(d,x)});
  Z.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button'), mo=b&&b.dataset.hz==='more'; if(mo){ more(LN.hidden); return; } if(!LN.hidden&&!e.target.closest('.hzl')){ more(false); if(!b) return; } if(!b){ if(e.target.closest('.hzc')&&!touch(e)) zoom(e); return; }
    if(b.classList.contains('ptx')) Z.close(); else if(b.dataset.pt) turn(+b.dataset.pt,0); else if(b.dataset.hz==='pick') { more(false); if(mine()) MB().edit('huffaz',n); else MB().pick('huffaz'); } else if(b.dataset.hz==='pub') show(1); else if(b.dataset.hz==='re'){ FR.forEach((f,id)=>{ if(!f._ld){ f.remove(); FR.delete(id); } }); show(n); } });
  Z.addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT') return; const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0; if(d&&!big){ e.preventDefault(); turn(d,0); } });
  MB().on(()=>{ if(Z.open){ wipe(); slide(); show(n); } });
  Z.addEventListener('close',()=>{ ++tok; const g=document.getElementById('gbub'); if(g&&Z.contains(g)) document.body.append(g); if(SL){ SL.remove(); SL=null; } FR.forEach(f=>f.remove()); FR.clear(); wipe(); });
  if(window.ResizeObserver){ let w=0; new ResizeObserver(()=>{ if(Z.open&&V.clientWidth!==w){ w=V.clientWidth; size(); } }).observe(V); }
  addEventListener('resize',()=>{ if(Z.open){ wipe(); show(n); } }); addEventListener('online',()=>{ if(Z.open&&!NT.hidden) show(n); }); }
// a touch on the mushaf's text in the publisher's page: the word under the finger, as in the program's own page
let PL=null, PLP=0; const bx=()=>n>2?MB()._.HUF[n%2]:null;
function touch(e){ const b=bx(), L=b&&X().lay&&X().lay(n); if(!L||!window.MushafPick||!S._f) return false; const r=S.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width, fy=(e.clientY-r.top)/r.height; if(fx<b[0]-.01||fx>b[2]+.01||fy<b[1]||fy>b[3]) return false; const h=(b[3]-b[1])/L.length;
  const ok=window.MushafPick(n,fy,e.clientX,e.clientY,false,{lines:L.map((_,i)=>[b[1]+i*h,b[1]+(i+1)*h]),frame:b,at:PL&&PLP===n?PL.hit(fx,fy):null},fx), g=document.getElementById('gbub'); if(ok&&g) Z.append(g); return ok; }
function tie(){ const p=n, b=bx(); PL=null; S.querySelectorAll('.mbm').forEach(e=>e.remove()); if(!b||!MB().place) return; MB().place(p,b).then(x=>{ if(n===p){ PL=x; PLP=p; } }).catch(()=>{}); if(AYK) MB().mark(S,S.querySelector('.hzc'),p,b,AYK); }
const more=on=>{ LN.hidden=!on; Z.querySelector('[data-hz=more]').setAttribute('aria-expanded',String(on)); }, line=h=>{ if(LN.innerHTML!==h) LN.innerHTML=h; more(false); Z.querySelector('[data-hz=more]').hidden=!h; };   // (his words Jan 1 2027, «شيل واختصر»: where the page is from and his files stand behind ⋮, never over the page)
const mine=()=>MB().count('huffaz')>0, last=()=>mine()?MB().last('huffaz'):LAST, has=p=>p>=1&&p<=last();
function turn(d,x){ if(!has(n+d)) return; const e=S.hidden?NT:S; PT().jump(V,e,d,x,()=>{ show(n+d); V.scrollTop=0; V.scrollLeft=V.scrollWidth; }); }
function zoom(e){ const r=S.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width, fy=(e.clientY-r.top)/r.height; big=!big; size(); const q=S.getBoundingClientRect(); if(big){ V.scrollLeft=fx*q.width-V.clientWidth/2; V.scrollTop=fy*q.height-V.clientHeight/2; } }
// the page's width on the screen, and the frame moved so that its page n fills exactly that
function size(){ const w=V.clientWidth*(big?2.2:1); V.classList.toggle('big',big); S.style.width=w+'px'; const f=S._f; if(f){ S.style.height=(w*PH/PW)+'px'; f.style.transform='scale('+(w/PW)+') translate('+-M+'px,'+-S._i*STEP+'px)'; } else S.style.height=''; }
function surah(p){ if(p>LAST) return ''; try{ const a=X().ayahsOfPage(p)[0]; return a?'سورة '+X().D().names[a.s-1]+'، ':''; }catch(e){ return ''; } }
const chg=()=>pick(mine()?'تغيير ملف الكتاب':'أضف ملفات'), pick=t=>'<button type="button" class="hzb" data-hz="pick">'+t+'</button>', again=()=>'<button type="button" class="hzb" data-hz="re">أعد المحاولة</button> '+pick(mine()?'تغيير ملف الكتاب':'اختر ملفات PDF');

function show(p){ p=Math.max(1,Math.min(last(),p|0||1)); n=p; const my=++tok; try{ localStorage.setItem('mus.lib.huffaz',p); }catch(e){}
  F.textContent=surah(p)+'صفحة '+AR(p); if(SL) SL.set(p); PT().state(Z,{n:p,has}); if(own(p)) return fromFile(p,my); const q=PUB.find(q=>p>=q.a&&p<=q.b); return q?fromPub(q,p):none(p); }
function stage(on){ S.hidden=!on; NT.hidden=on; }
function none(p){ stage(false); line(''); S._f=null;
  NT.innerHTML=mine()?'هذه الصفحة ليست في ملفاتك.':'نشر الناشر على موقعه الأجزاء الثلاثة الأولى وحدها. لتُفتح هذه الصفحة اختر ملفات المصحف من جهازك كلها مرة واحدة.<br>'+pick('اختر ملفات PDF')+'<br><button type="button" class="hzb" data-hz="pub">تصفّح الأجزاء الثلاثة</button>'; }

// ---------- the publisher's own frame ----------
function frame(q,i){ let f=FR.get(q.id); if(!f){ f=document.createElement('iframe'); f.title=NAME+'، من موقع الناشر'; f.referrerPolicy='no-referrer'; f.style.width=FW+'px'; f.addEventListener('load',()=>{ f._ld=1; soon(f,2600); }); f.src='https://drive.google.com/file/d/'+q.id+'/preview'; f.style.visibility='hidden'; FR.set(q.id,f); S.prepend(f); }
  const h=Math.min(q.n,i+3)*STEP; if(!(f._h>=h)){ const far=f._h&&i*STEP>=f._h; f._h=h; f.style.height=h+'px'; if(far&&f._ld) soon(f,1500); } return f; }   // (it draws only what it is tall enough to hold: the pages up to a little past the one wanted)
// (until its pictures come the frame shows the viewer's own dark ground: white stands over it for that moment)
function soon(f,ms){ f._ok=0; clearTimeout(f._w); f._w=setTimeout(()=>{ f._ok=1; if(S._f!==f) return; if(f._late){ f._late=0; stage(true); size(); } wait(false); },ms); }
function wait(on,t){ const w=S.querySelector('.hzw'); w.hidden=!on; if(on) w.textContent=t||'جارٍ فتح الصفحة…'; }
function fromPub(q,p){ stage(true); wipeOn(); const i=p-q.a+q.pre; if(!navigator.onLine&&!(FR.get(q.id)||{})._ld){ stage(false); line(''); NT.innerHTML='تحتاج هذه الصفحة إلى الإنترنت، أو إلى ملفاتك.<br>'+again(); S._f=null; return; }
  const f=frame(q,i); FR.forEach(x=>x.style.visibility=x===f?'':'hidden'); S._f=f; S._i=i; size(); wait(!f._ok); tie(); line('<span>من موقع الناشر، دار الحفاظ</span>'+chg());
  // nothing after 20 seconds: said, with a way on; if the frame comes after all, it is shown
  clearTimeout(f._t); f._late=0; if(!f._ld) f._t=setTimeout(()=>{ if(f._ld||S._f!==f||!Z.open) return; f._late=1; stage(false); NT.innerHTML='تعذّر فتح الصفحة من موقع الناشر.<br>'+again(); },20000);
  const nx=PUB[PUB.indexOf(q)+1]; if(nx&&p>=q.b-1) frame(nx,nx.pre); FR.forEach((x,id)=>{ if(id!==q.id&&!(nx&&id===nx.id)&&FR.size>2){ x.remove(); FR.delete(id); } }); }

// ---------- his own files (myfiles.js keeps them and knows which one holds the page) ----------
const own=p=>MB().find('huffaz',p);
function wipe(){ CV.forEach(q=>q.then(c=>{ if(c) c.width=c.height=0; }).catch(()=>{})); CV.clear(); wipeOn(); }
function wipeOn(){ S.querySelectorAll('canvas').forEach(c=>c.remove()); C=null; }
function draw(p){ let q=CV.get(p); if(q) return q; q=MB().canvas('huffaz',p,Math.min(V.clientWidth*2.2*Math.min(2,window.devicePixelRatio||1),2400)); CV.set(p,q); q.catch(()=>{ if(CV.get(p)===q) CV.delete(p); }); return q; }
async function fromFile(p,my){ stage(true); S._f=null; FR.forEach(f=>f.style.visibility='hidden'); line('<span>من ملفاتك</span>'+chg()); size();
  if(!C) S.style.height=(S.clientWidth*PH/PW)+'px'; const t=setTimeout(()=>{ if(my===tok) wait(true); },250); let c=null; try{ c=await draw(p); }catch(e){ API.err=String(e&&e.stack||e); } clearTimeout(t); if(my!==tok) return; wait(false); S.style.height='';
  if(!c){ stage(false); NT.innerHTML='تعذّرت قراءة هذه الصفحة من ملفك.<br>'+chg(); return; } wipeOn(); C=c; c.setAttribute('role','img'); c.setAttribute('aria-label','صفحة '+AR(p)); S.prepend(c);
  for(const d of [1,-1]) if(has(p+d)&&own(p+d)) draw(p+d); for(const [k,q] of [...CV]) if(Math.abs(k-p)>1){ CV.delete(k); q.then(x=>{ if(x&&x!==C) x.width=x.height=0; }).catch(()=>{}); } }

function slide(){ if(SL){ SL.remove(); SL=null; } if(window.UI2&&UI2.slider) SL=UI2.slider({max:last(),value:n||1,parent:Z,label:k=>surah(k)+'صفحة '+AR(k),go:k=>show(k)}); }
// his own files open in the reader of the library's mushafs (mushafs.js), where every word answers a touch and the ayah he came from is underlined; this window stays for the publisher's pages
async function open(p,k,pub){ AYK=k||''; if(!pub){ let q=p||(Z&&Z.open?n:0); if(!q) try{ q=X().page(); }catch(e){} q=q||1; try{ await MB().ready(); }catch(e){} if(MB().placed('huffaz')&&window.MushafReader&&(own(q)||!PUB.some(x=>q>=x.a&&q<=x.b))){ const w=document.getElementById('wd'), was=w&&w.open; if(Z&&Z.open) Z.close(); if(was) w.close(); window.MushafReaderOnClose=()=>{ window.MushafReaderOnClose=null; if(was) try{ w.showModal(); }catch(e){} }; await window.MushafReader.ready(); if(await window.MushafReader.open('huffaz',NAME,()=>{ let p=q; try{ p=+localStorage.getItem('mus.lib.huffaz')||q; }catch(e){} MB().edit('huffaz',p,()=>open(p)); },q,k)!==false) return true; window.MushafReaderOnClose=null; } }
  build(); if(!p&&Z.open) p=n; if(!p) try{ p=X().page(); }catch(e){} if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } Z.classList.remove('tdrop'); Z.focus({preventScroll:true}); } big=false; stage(false); NT.textContent='';
  try{ await MB().ready(); }catch(e){} n=p||1; slide(); show(n); V.scrollTop=0; return true; }
const API={NAME,open,show,_:{PUB,get n(){ return n; },get Z(){ return Z; }}};
{ const q=/[?&]huf=(\d+)/.exec(location.search); if(q){ const t=setInterval(()=>{ try{ if(!X().D()||!window.PageTurn||!window.OwnLib||!MB()) return; }catch(e){ return; } clearInterval(t); open(+q[1]); },300); } }   // a test address: ?huf=45
return API; })();
