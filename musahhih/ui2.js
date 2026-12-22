/* مُصحِّح التلاوة — the page first (his asks on a call, Dec 21 2026: «حاسس إني طالع نازل طالع نازل»، «صفحة المصحف هي اللي في الأول فوق
   وتقريبًا ثابتة»، «تكبر الصفحة… الخط صغير»، «لازم الهوامش تكون ظاهرة»).
   One thin bar stays at the top: where you are (tap: the index), «المصحف والرواية» (one sheet with the views, the riwaya,
   Sheikh Damra's or the Taysir mushaf, the index, the ten-qiraat mushafs and auto-scroll), and search. The old rows are moved,
   not copied, so every button keeps its own handler. The page itself fills the width under the bar; pinch to enlarge it more. */
(()=>{ const $=id=>document.getElementById(id); if(!$('views')||!$('pinfo')) return;
  const B=document.body; B.classList.add('ui2');
  const BOOK='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5v14c-2.5-1.5-5.5-1.5-8 0z"/><path d="M20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/></svg>';
  // the bar
  const bar=document.createElement('div'); bar.className='mbar'; bar.id='mbar';
  const mb=document.createElement('button'); mb.className='mbm'; mb.id='mbM'; mb.setAttribute('aria-haspopup','dialog'); mb.setAttribute('aria-label','المصحف والرواية');
  bar.append($('pinfo'),mb); if($('adwS2')) bar.append($('adwS2'));
  B.prepend(bar);
  // the sheet
  const d=document.createElement('dialog'); d.className='idx'; d.id='musD'; d.setAttribute('aria-label','المصحف والرواية');
  // one sheet for the mushaf and the riwaya (his ask Dec 22 «ادمج الصفحتين في صفحة واحدة»): the view, Damra or Taysir, the whole riwaya
  // table with its awjuh, and the index / qiraat / auto-scroll, all on one phone screen (his rule: every list whole, no scrolling)
  d.innerHTML='<div class="mtop"><div id="musV"></div><button id="musClose">إغلاق</button></div>'
    +'<div id="musS" hidden class="mrs"><span>مصحف الرواية من</span><button data-rs="damra">الشيخ ضمرة</button><button data-rs="taysir">التيسير</button></div>'
    +'<div id="musR"></div><div id="musF" class="mrs" hidden><button id="musFile">احفظ هذا المصحف على جهازك (ملف PDF)</button></div><div id="musP"></div><div class="mtiles" id="musT"></div>';
  B.append(d);
  $('musV').append($('views')); $('musR').append($('riwTop')); if($('riwList')) $('musR').append($('riwList'));
  // only the mushaf under the bar (his words Dec 22 «عاوز بس المصحف تقريبا هو اللي يظهر في الشاشة»): the page slider moves into this sheet,
  // and the riwaya mushaf's PDF picker becomes one line here (its button stays where it was, hidden, and is pressed from here)
  // the page slider (his words Dec 22 «الخط الأخضر اللي باختار منه السورة سيبه مثبت في الصفحة الرئيسية تحت»، «في كل المصاحف»): fixed at
  // the bottom of the screen, always there, a thin line with a finger-sized touch area above the phone's own gesture line; it rises
  // above the bottom bar while the bars show (sliderUp below)
  if($('pslide')){ const ps=$('pslide'); ps.classList.add('pfix'); B.append(ps);
    // the auto-scroll sign beside the slider's end, always on the main page in every mushaf (his ask Dec 22, marked picture: «بجوار الخط
    // الأخضر ومش عليه ومش فوقه مباشرة ولكن بجانبه»); the slider is a little shorter for it, one tap starts it
    if(!$('asSl')){ const a=document.createElement('button'); a.id='asSl'; a.type='button'; a.className='asSl'; a.setAttribute('aria-label','التمرير التلقائي'); a.title='التمرير التلقائي';
      a.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5l5 5 5-5M7 13l5 5 5-5"/></svg>';
      for(const ev of ['pointerdown','pointerup','touchstart','touchend']) a.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
      a.addEventListener('click',e=>{ e.stopPropagation(); e.preventDefault(); const t=$('asTop')||$('asBot'); if(t) t.click(); });
      ps.append(a);
      const st=document.createElement('style'); st.textContent='body.ui2 #pslide.pfix{padding-left:56px}body.ui2 #pslide .asSl{position:absolute;left:8px;top:50%;transform:translateY(-50%);width:40px;height:40px;padding:0;border:0;border-radius:50%;background:transparent;color:#2f7d4f;display:flex;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent}body.ui2 #pslide .asSl:active{background:#e6f1ea}body.ui2 #pslide.pfix.pup .asSl{top:calc(50% + 0px)}'; document.head.append(st); } }
  $('musFile').onclick=()=>{ const b=$('riwPick'); if(b) b.click(); };
  const T=$('musT'); for(const id of ['where','qirBtn','asTop']){ const b=$(id); if(b) T.append(b); }
  const as=$('asTop'); if(as&&!as.querySelector('span')){ const s=document.createElement('span'); s.textContent='التمرير التلقائي'; as.append(s); }
  // the line of the current khatma goes under the page (himma.js puts it after .pirow, so .pirow goes there too)
  const row=document.querySelector('.pirow'), sl=$('pslide');
  if(row&&$('page')){ $('page').insertAdjacentElement('afterend',row); const h=$('hmCurBar'); if(h) row.insertAdjacentElement('afterend',h); }
  // the label of the bar's button: the riwaya and which mushaf, so the choice is seen without opening anything
  const RS=()=>{ try{ return localStorage.getItem('mus.riwSrc')==='taysir'?'taysir':'damra'; }catch(e){ return 'damra'; } };
  const hasTay=()=>{ try{ return !!(window.RiwPage&&RiwPage.cur()&&RiwPage.tay()); }catch(e){ return false; } };
  function label(){ const v=(document.querySelector('#views button[aria-pressed=true]')||{}).dataset||{};
    const f=$('riwTop')&&$('riwTop').firstElementChild, rt=((f||$('riwTop')||{}).textContent||'').replace(/\s+/g,' ');
    const r=rt.replace(/^.*?الرواية:\s*/,'').split(/\s+عن\s|\s*من طريق/)[0].trim();
    const tayOn=/^مصاحف التيسير/.test(((document.querySelector('.riwtop')||{}).textContent||'').trim());   // Taysir really on the screen, not only chosen
    const vs=v.v==='imgtaj'?'التجويد':v.v==='imgriw'?(tayOn?'التيسير':'ضمرة'):'١٤٠٥';
    mb.innerHTML=BOOK+'<span></span>'; mb.lastChild.textContent=(r?r+'، ':'')+vs; }
  function sheet(){ const s=$('musS'), on=hasTay()&&(document.querySelector('#views button[aria-pressed=true]')||{}).dataset?.v==='imgriw'; s.hidden=!on;
    const shown=RS();   /* the highlight shows his choice; while a Taysir file is not on the phone yet, a line over the page says so (index.html tayBar) */
    s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rs===shown)));
    $('musF').hidden=!($('riwPick')&&(document.querySelector('#views button[aria-pressed=true]')||{}).dataset?.v==='imgriw');
    /* his ask (Dec 22): only the mushaf on the screen; the Taysir file's page match (‹ قبلها، بعدها ›, the publisher's app) lives here, not under the page */
    let ts=$('musTS'); if(!ts){ ts=document.createElement('div'); ts.id='musTS'; ts.className='mrs'; $('musF').after(ts); }
    const pq=document.querySelector('div.riwn [data-ts]'), pn=pq&&pq.closest('.riwn'), bs=pn?[...pn.querySelectorAll('button[data-ts],button[onclick*="openTaysir"]')]:[]; ts.hidden=!bs.length;
    ts.innerHTML=bs.length?'<span class="small">إن لم تطابق صفحةُ الملف صفحةَ المصحف:</span> '+bs.map(b=>b.outerHTML).join(' '):''; }
  mb.onclick=()=>{ sheet(); try{ window.RiwList&&RiwList(); }catch(e){} d.showModal(); };
  $('musClose').onclick=()=>d.close();
  d.addEventListener('click',e=>{ if(e.target===d){ d.close(); return; } const b=e.target.closest('button'); if(!b||b.id==='musClose'||b.dataset.wk) return;   // a wajh chip keeps the sheet open
    // the page or the next sheet is what he wants to see after a choice
    setTimeout(()=>{ if(d.open) d.close(); label(); },0); });
  new MutationObserver(label).observe($('views'),{subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
  new MutationObserver(label).observe($('riwTop'),{subtree:true,childList:true,characterData:true});
  document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-rs]')) setTimeout(label,0); });
  label(); if($('page')) new MutationObserver(label).observe($('page'),{childList:true});

// «المزيد» in groups (his rule Dec 18: no boring repetition): what you practise, what you hear, what you study, the program itself.
// Buttons are moved, never removed; search is in the top bar now, so its second copy here is hidden. Run each time the sheet opens,
// because some tools add their buttons later.
const GROUPS=[['الحفظ والمراجعة',[/خطة الحفظ/,/اختبار الحفظ/,/أخطاء الصفحة/,/معاني الكلمات/,/متون التجويد/,/أرسل تسجيل/]],
  ['الاستماع والدروس والقراءات',[/الاستماع والتكرار/,/الإذاعات/,/دروس الصفحة/,/جمع القراءات/]],
  ['الفهم والتدبر',[/الموسوعة/,/المكتبة الوقفية/,/وقفات وتدبر/,/جدول المتشابهات/,/المتشابهات/,/بالجذر/,/العلامات والملاحظات/]],
  ['البرنامج',[/تحميل كل الكتب/]]];
function groupTools(){ const g=document.querySelector('#toolsD .tgrid'); if(!g) return;
  const bs=[...g.querySelectorAll(':scope>button')], used=new Set(), out=[];
  for(const [title,res] of GROUPS){ const h=document.createElement('div'); h.className='tsec'; h.textContent=title; const mine=[];
    for(const re of res){ const b=bs.find(x=>!used.has(x)&&re.test(x.textContent)); if(b){ used.add(b); mine.push(b); } }
    if(mine.length) out.push(h,...mine); }
  g.querySelectorAll(':scope>.tsec').forEach(e=>e.remove());
  const rest=bs.filter(b=>!used.has(b)); out.push(...rest); g.prepend(...out);
  const S=$('adwS'); if(S) S.hidden=true; const U=$('updMore'); if(U&&$('updBox')) U.hidden=true;   // «تحديث البرنامج» stays once, first in the settings (his ask)
  for(const id of ['allDl','updMore']){ const b=$(id); if(!b) continue; for(const n of b.childNodes) if(n.nodeType===3) n.textContent=n.textContent.replace(/^[\s📥⟳]+/,''); } }

// remember where the page stood and which prepared picture it was, so the next opening draws it at once (see the script at the top of <body>)
const SV=(()=>{ const e=document.querySelector('script[src*="scan1405.js"]'); return e?(e.getAttribute('src').split('v=')[1]||'0'):'0'; })();
function snap(){ try{ const hb=$('hideBtn'); if(hb&&hb.getAttribute('aria-pressed')==='true'){ localStorage.removeItem('mus.snap'); return; }   // the hidden text is never shown by the first paint
    const im=$('pimg'); if(!im||!im.complete||!im.naturalWidth||im.style.opacity||!/^blob:/.test(im.src)) return; const pic=im.closest('.pic'), cr=im.closest('.crop'); if(!pic||!cr) return;
    const v0=localStorage.getItem('mus.view4')||'', pv=v0==='imggreen'?'imggreen':(v0===''||v0==='img1405'||v0==='print')?'img1405':''; if(!pv) return;
    const m=/صفحة\s+([٠-٩0-9]+)/.exec(im.alt||''); if(!m) return; const q=+m[1].replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)); const b=pic.getBoundingClientRect();
    localStorage.setItem('mus.snap',JSON.stringify({p:q,v0,w:innerWidth,k:new URL('__prep/'+pv+'/'+SV+'/'+q+'.jpg',location.href).href,r:[Math.round(b.left+scrollX),Math.round(b.top+scrollY),Math.round(b.width),Math.round(b.height)],c:cr.style.cssText}));
  }catch(e){} }
document.addEventListener('load',e=>{ if(e.target&&e.target.id==='pimg') setTimeout(snap,400); },true);
addEventListener('pagehide',snap); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') snap(); });
// pinched larger: sideways fingers move the enlarged page; back at normal size they turn the page again
if(window.visualViewport){ const zm=()=>B.classList.toggle('zoomed',visualViewport.scale>1.05); visualViewport.addEventListener('resize',zm); zm(); }
const mo=$('moreBtn'); if(mo) mo.addEventListener('click',groupTools,true);
// the page alone (his ask Dec 22 with Wahy, Tadarus and Taysir: «الصفحة واخدة الشاشة كلها… ولو لمست الشاشة تظهر الإعدادات»):
// at rest only the page shows, filling the screen; a touch that lands on no word brings the two bars over the page (it does not move),
// a second touch hides them. In full screen a quick touch on the printed page only shows or hides the bars; holding a word gives its meaning, held on its whole panel; while reciting, the stop button stays.
B.classList.add('imm'); if(!/[?&]bars=1/.test(location.search)) B.classList.add('calm');   // ?bars=1 opens with the bars shown (for tests)
// a hold that opened a word (its meaning, its panel or the word picker) is not a touch on the page, however long it was held
let DOWN_AT=0; document.addEventListener('pointerdown',()=>{ DOWN_AT=Date.now(); },true);
const quiet=()=>document.querySelector('dialog[open]')||[...document.querySelectorAll('.gbub,#mpick')].some(x=>!x.hidden&&x.getClientRects().length)||(window.LPRESS_AT&&(window.LPRESS_AT>=DOWN_AT||Date.now()-window.LPRESS_AT<800));
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest||t.closest('button,a,input,select,textarea,label,summary,dialog,.mbar,.dock,.gbub,#mpick')) return;
  if(!t.closest('main')&&t!==document.body&&t!==document.documentElement) return; const pg=$('page'); if(pg&&pg.dataset.swiped) return;
  setTimeout(()=>{ if(quiet()) return; B.classList.toggle('calm'); },0); });
// for the other readers (the library's mushafs.js and the book window): put class calm-hide on their own bars, and call
// UI2.toggle() on a touch that lands on no word; UI2.show()/UI2.hide() set it directly
window.UI2={toggle:()=>{ if(!quiet()) B.classList.toggle('calm'); },show:()=>B.classList.remove('calm'),hide:()=>B.classList.add('calm'),calm:()=>B.classList.contains('calm')};
const fab=$('fab'); if(fab){ const lv=()=>B.classList.toggle('live',fab.classList.contains('on')); new MutationObserver(lv).observe(fab,{attributes:true,attributeFilter:['class']}); lv(); }
addEventListener('resize',()=>{ try{ fitPage(); }catch(e){} });
// the page line in the top bar never cuts the page number: the hizb steps out first, then the surah name is shortened
const fitInfo=()=>{ const p=$('pinfo'); if(!p||!p.closest('.mbar')) return; p.querySelectorAll(':scope>*,.surw').forEach(e=>{ e.style.display=''; });
  // what the line needs at full length (the surah name's own width even while it is shortened) against the room the bar gives it
  const cs=getComputedStyle(p), gap=parseFloat(cs.columnGap)||0, room=p.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0); let need=0, n=0;
  for(const c of p.children){ const k=getComputedStyle(c); if(k.display==='none') continue; need+=(c.tagName==='SPAN'?Math.max(c.scrollWidth,c.getBoundingClientRect().width):c.getBoundingClientRect().width)+(parseFloat(k.marginLeft)||0)+(parseFloat(k.marginRight)||0); n++; } need+=gap*Math.max(0,n-1);
  if(/[?&]fdbg=2/.test(location.search)) document.title='fit '+Math.round(need)+'/'+Math.round(room)+' n'+n;
  if(need<=room+1) return; let over=need-room;
  // what steps out, one after another, until the surah's name and the page number stand whole (Dec 22: at his phone's width the name read «سورة يو…»)
  const wd=e=>{ const k=getComputedStyle(e); return k.display==='none'?0:e.getBoundingClientRect().width+(parseFloat(k.marginLeft)||0)+(parseFloat(k.marginRight)||0)+gap; };
  const out=re=>{ const x=[...p.children].find(e=>e.tagName==='SPAN'&&re.test(e.textContent)); if(!x) return; const i=x.previousElementSibling; over-=wd(x); x.style.display='none'; if(i&&i.tagName==='I'){ over-=wd(i); i.style.display='none'; } };
  out(/^الحزب/); if(over<=1) return; const sw=p.querySelector('.surw'); if(sw){ over-=sw.getBoundingClientRect().width; sw.style.display='none'; } if(over<=1) return; out(/^الجزء/); };
{ const p=$('pinfo'); if(p) new MutationObserver(()=>requestAnimationFrame(fitInfo)).observe(p,{childList:true,subtree:true,characterData:true}); addEventListener('resize',fitInfo); setTimeout(fitInfo,300); }
// the slider has a strip of its own that nothing enters (his words Dec 22 «الخط الأخضر ظاهر على الكلام والكتابة»): at rest it lies
// low on the screen under the page, which ends above it; whenever anything shows at the bottom (the bars, the hiding levels, the
// stop button while reciting, the page result) it rises above all of it on a white strip of its own, so it crosses no word or button
let suT=0; const sliderUp=()=>{ suT=0; const ps=$('pslide'), dk=document.querySelector('.dock'); if(!ps) return; let top=innerHeight;
  if(dk) for(const el of dk.querySelectorAll('button,a,input,select,[role=status],[role=progressbar],.hint,.hud')){   /* only what is drawn: the empty boxes that hold them don't count */ const r=el.getBoundingClientRect(); if(r.height<4||r.width<4||r.top>=innerHeight) continue; const cs=getComputedStyle(el); if(cs.visibility!=='visible'||cs.display==='none'||+cs.opacity===0) continue; if(r.top<top) top=r.top; }
  const up=Math.max(0,Math.round(innerHeight-top)); B.style.setProperty('--bbh',up+'px'); ps.classList.toggle('pup',up>0); };
const suS=()=>{ if(!suT) suT=requestAnimationFrame(sliderUp); };
new MutationObserver(suS).observe(B,{attributes:true,attributeFilter:['class']}); { const dk=document.querySelector('.dock'); if(dk) new MutationObserver(suS).observe(dk,{attributes:true,childList:true,subtree:true,attributeFilter:['class','hidden','style','aria-pressed']}); }
addEventListener('resize',suS); setTimeout(suS,500); setTimeout(suS,2000);
// the line is green from the start (the right) up to the round mark only, pale after it (his words Dec 22 «قبلها خط أخضر بس بعدها
// مايبقاش خط اخضر»); a slider let go of keeps no focus, so nothing of it stays lit
const pfOf=r=>{ const a=+r.min||0, b=+r.max||1, v=+r.value; r.style.setProperty('--pf',(b>a?Math.max(0,Math.min(100,(v-a)/(b-a)*100)):0).toFixed(2)+'%'); };
const pfAll=()=>document.querySelectorAll('.pslide.pfix input[type=range]').forEach(pfOf);
document.addEventListener('input',e=>{ if(e.target.matches&&e.target.matches('.pslide input[type=range]')) pfOf(e.target); },true);
document.addEventListener('change',e=>{ if(e.target.matches&&e.target.matches('.pslide input[type=range]')){ pfOf(e.target); setTimeout(()=>{ try{ e.target.blur(); }catch(x){} },0); } },true);
document.addEventListener('pointerup',e=>{ if(e.target.matches&&e.target.matches('.pslide input[type=range]')) setTimeout(()=>{ try{ e.target.blur(); }catch(x){} },50); },true);
setInterval(pfAll,400); pfAll();
// the room the slider takes at the bottom of the screen at rest (the page is drawn above it): fitPage and fill.js read it; the
// same whether the bars show or not, so the page never moves when they do
const SAFEB=(()=>{ const d=document.createElement('div'); d.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)'; B.append(d); const h=d.offsetHeight; d.remove(); return h; })();
window.UI2.bottom=()=>{ const ps=$('pslide'); if(!ps||!ps.classList.contains('pfix')||getComputedStyle(ps).display==='none') return 0; return 30+10+SAFEB+4; };
// the same slider for another reader (the library's mushafs.js): UI2.slider({max, value, label:n=>'سورة …، صفحة …', go:n=>{…}})
// gives {el, set(value,max), remove()} (o.parent: where to put it, e.g. the reader's own dialog, which covers the body); page 1 is on the right, as in the main page; while it is dragged no touch shows or hides the bars
window.UI2.slider=o=>{ const w=document.createElement('div'); w.className='pslide pfix pext'; w.innerHTML='<input type="range" min="1" step="1" aria-label="الانتقال إلى صفحة"><div class="pbub" hidden></div>';
  const r=w.querySelector('input'), b=w.querySelector('.pbub'); r.max=o.max||1; r.value=o.value||1;
  const show=()=>{ const n=+r.value, w0=r.getBoundingClientRect().width, f=(n-1)/Math.max(1,(+r.max)-1); b.textContent=o.label?o.label(n):'صفحة '+n; b.hidden=false; b.style.right=Math.max(0,Math.min(w0-b.offsetWidth,f*w0-b.offsetWidth/2))+'px'; };
  const end=()=>{ if(!r.dataset.drag) return; delete r.dataset.drag; b.hidden=true; try{ o.go&&o.go(+r.value); }catch(e){} };
  r.addEventListener('input',()=>{ r.dataset.drag='1'; show(); }); r.addEventListener('change',end); r.addEventListener('pointerup',()=>setTimeout(end,0));
  (o.parent||B).append(w); B.classList.add('pext-on'); return {el:w,set(v,m){ if(m) r.max=m; if(!r.dataset.drag) r.value=v; },remove(){ w.remove(); if(!document.querySelector('.pslide.pext')) B.classList.remove('pext-on'); }}; };
// the settings (his rule Dec 21: every list whole, no scrolling): opening «الإعدادات» shows the settings alone, each part one line
// that opens in place, one at a time; closing «المزيد» brings the tiles back next time
const SD=$('setD'), TD=$('toolsD');
if(SD&&TD){ SD.addEventListener('toggle',()=>{ TD.classList.toggle('setOn',SD.open);
    if(SD.open){ const mb=$('modelBox'); if(mb&&mb.style.borderColor) open1(mb); TD.scrollTop=0; } });
  TD.addEventListener('close',()=>{ SD.open=false; });
  function open1(p){ SD.querySelectorAll(':scope>.panel.sop').forEach(x=>{ if(x!==p) x.classList.remove('sop'); }); if(p) p.classList.toggle('sop'); }
  SD.addEventListener('click',e=>{ const h=e.target.closest&&e.target.closest('#setD>.panel>h2'); if(h) open1(h.parentElement); }); }
// a list opens where its button is (his words Dec 21 «بطلع فوق اختار الرواية… وتظهر لي تحت ليه؟»): anything opened from the top bar,
// or from the sheet that drops from it, drops down right under the bar; the bottom bar's lists still rise from the bottom
let topT=0; document.addEventListener('pointerdown',e=>{ topT=(e.target.closest&&e.target.closest('.mbar,dialog.tdrop'))?Date.now():0; },true);
document.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' ') topT=(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.mbar,dialog.tdrop'))?Date.now():0; },true);
const SM=HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal=function(){ this.classList.toggle('tdrop',Date.now()-topT<2500); return SM.apply(this,arguments); };
})();
