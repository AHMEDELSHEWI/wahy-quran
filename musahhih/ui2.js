/* مُصحِّح التلاوة — the page first (his asks on a call, Dec 21 2026: «حاسس إني طالع نازل طالع نازل»، «صفحة المصحف هي اللي في الأول فوق
   وتقريبًا ثابتة»، «تكبر الصفحة… الخط صغير»، «لازم الهوامش تكون ظاهرة»).
   All its buttons are in two small rows at the bottom, shown by a touch: where you are (tap: the index) and the slider, then وِردي, أخطائي,
   «المصحف والرواية» (one sheet with the views, the riwaya and its wajhs, the index, the ten-qiraat mushafs), the microphone, hiding, search, settings. The old rows are moved,
   not copied, so every button keeps its own handler. The page itself fills the width under the bar; pinch to enlarge it more. */
(()=>{ const $=id=>document.getElementById(id); if(!$('views')||!$('pinfo')) return;
  const B=document.body; B.classList.add('ui2');
  const BOOK=Rmz.svg('mushaf',null,22);
  // the program's own quiet line and its own small question, in place of the system's boxes (those carry the site's address and the phone's language)
  window.Say=t=>Adawat.toast(t);
  // a day to choose: the phone's own calendar opens, and the day chosen stands in Arabic words and figures over the browser's field, which writes it in the phone's language
  const dayT=v=>{ const h=/^(\d\d):(\d\d)/.exec(v||''); if(h) return new Date(2027,0,1,+h[1],+h[2]).toLocaleTimeString('ar-EG-u-nu-arab',{hour:'numeric',minute:'2-digit'}); const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||''); return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('ar-EG-u-nu-arab-ca-gregory',{day:'numeric',month:'long',year:'numeric'}):'اختر التاريخ'; };
  window.ArDate=(id,v,min)=>'<span class="adt"><input type="date" id="'+id+'"'+(min?' min="'+min+'"':'')+' value="'+v+'"><b aria-hidden="true"><i>'+dayT(v)+'</i>'+Rmz.svg('plan',null,20)+'</b></span>';
  // an hour of the day the same way («٥:٤٥ ص»): the browser's own field writes 05:45 AM on a phone set to English
  window.ArTime=(id,v)=>'<span class="adt atm"><input type="time" id="'+id+'" value="'+v+'"><b aria-hidden="true"><i>'+(v?dayT(v):'اختر الساعة')+'</i></b></span>';
  for(const e of ['input','change']) document.addEventListener(e,x=>{ const s=x.target.closest&&x.target.closest('.adt'); if(s) s.querySelector('i').textContent=!x.target.value&&x.target.type==='time'?'اختر الساعة':dayT(x.target.value); },true);
  document.addEventListener('click',x=>{ if(x.target.matches&&x.target.matches('.adt input')) try{ x.target.showPicker(); }catch(e){} });
  // Ask('question', {yes, no, red, num}) -> true or false; with num, what was typed or ''
  window.Ask=(t,o={})=>new Promise(r=>{ const q=document.createElement('dialog'); q.className='askD'; q.innerHTML='<p id="askP"></p>'+(o.num?'<input type="text" inputmode="numeric" maxlength="5" aria-labelledby="askP">':'')+'<div><button type="button" class="y'+(o.red?' red':'')+'"></button><button type="button" class="n"></button></div>';
    q.setAttribute('aria-labelledby','askP'); const [p,y,n]=['p','.y','.n'].map(s=>q.querySelector(s)), i=q.querySelector('input'); p.textContent=t; y.textContent=o.yes||'نعم'; n.textContent=o.no||'لا'; let v=i?'':false;
    y.onclick=()=>{ v=i?i.value.trim():true; q.close(); }; n.onclick=()=>q.close(); if(i) i.onkeydown=e=>{ if(e.key==='Enter') y.click(); }; q.addEventListener('close',()=>{ q.remove(); r(v); }); B.append(q); q.showModal(); if(!i) n.focus({preventScroll:true}); });
  // the bar
  const bar=document.createElement('div'); bar.className='mbar'; bar.id='mbar';
  const mb=document.createElement('button'); mb.className='mbm'; mb.id='mbM'; mb.setAttribute('aria-haspopup','dialog'); mb.setAttribute('aria-label','المصحف والرواية');
  // every button in one place at the bottom (his words Dec 24 2026: «وياريت مش حاجات فوق اختارها وانزل تحت … خلي الاختيارات كلها قريبة من
  // بعض», «كبر حجم صفحة المصحف وصغر اللي حواليه»): two small rows. The first says where you are (a touch: the index) with the page slider,
  // or, while he recites, the result and «ذكّرني»; the second has the seven buttons. Nothing is left at the top; the empty bar stays only for code that asks for it
  const DT=document.querySelector('.dock .dtop'), BB=document.querySelector('.bbar'), S2=$('adwS2'); bar.hidden=true; B.prepend(bar);
  DT.prepend($('pinfo')); mb.classList.add('bb'); BB.insertBefore(mb,$('fab')); if(S2){ S2.classList.add('bb'); if(!S2.querySelector('span')) S2.insertAdjacentHTML('beforeend','<span>بحث</span>'); $('hideBtn').after(S2); }
  // the sheet
  const d=document.createElement('dialog'); d.className='idx'; d.id='musD'; d.setAttribute('aria-label','المصحف والرواية');
  // one sheet for the mushaf and the riwaya (his ask Dec 22 «ادمج الصفحتين في صفحة واحدة»): the view, Damra or Taysir, the whole riwaya
  // table with its awjuh, and the index / qiraat / auto-scroll, all on one phone screen (his rule: every list whole, no scrolling)
  d.innerHTML='<div class="mtop"><div id="musV"></div><button id="musClose">إغلاق</button></div>'
    +'<div id="musE"></div><div id="musS" class="mrs" role="group" aria-label="طبعات لبيان القراءات"><button type="button" data-mv="damra">طبعة الشيخ توفيق ضمرة</button><button type="button" data-mv="taysir">طبعة التيسير</button></div>'
    +'<div id="musR"></div><div id="musF" class="mrs" hidden><button id="musFile">اختر ملفه (PDF) من جهازك</button><a id="musGet" class="go" target="_blank" rel="noopener" hidden>نزِّله من الأرشيف</a></div><div id="musP"></div><div class="mtiles" id="musT"></div>';
  B.append(d); { const st=document.createElement('style'); st.textContent='body.ui2 #musD:not(.eds) #musE,body.ui2 #musD:not(.eds) #musS,body.ui2 #musD:not(.eds) #musF,body.ui2 #musD:not(.eds) #musTS,body.ui2 #musD.awj #musE,body.ui2 #musD.eds #musV,body.ui2 #musD.eds #musN,body.ui2 #musD.eds .mtiles{display:none!important}body.ui2 #musD.eds .mtop{position:absolute;inset-inline-end:0;top:0;z-index:1}#musE{padding:9px 12px 4px}#musE b{display:block;padding-inline-end:78px;line-height:1.25;font-size:17px;color:#17603a}#musE p{margin:2px 0 4px;font-size:14px;line-height:1.6;color:#1d2b24}#musEx{display:block;width:100%;min-height:40px;margin:0 0 4px;border:1px solid #1d6b3a;border-radius:12px;background:#1d6b3a;color:#fff;font:inherit;font-size:15px;font-weight:700}body.ui2 #musD .riwList .rw[disabled]{opacity:.4}body.ui2 #musD.eds .riwList .rw small:not(:has(span)){display:none}@media(max-height:800px){body.ui2 #musD.eds .rgl small{display:none}body.ui2 #musD.eds .rgrid{gap:2px}#musE.in p{display:none}#musE.in b{display:block;margin:0 0 6px}#musE p{font-size:13.5px;line-height:1.5}#musD.eds .tayh{line-height:1.35;padding:0 4px 3px}}@media(max-height:700px){body.ui2 #musD.eds #musS button{min-height:32px}#musEx{min-height:36px}#musD.eds .tayl{padding:4px 10px;margin-bottom:5px}#musD.eds .tayl .tayn b{font-size:14px}#musD.eds .tayl .tayn span{font-size:13px;line-height:1.35}#musE{padding-top:7px}}.edn{padding:0 12px 6px;font-size:14px;line-height:1.6;color:#1d2b24}.edg{display:block;width:calc(100% - 16px);margin:2px 8px 8px;min-height:42px;border:1px solid #1d6b3a;border-radius:12px;background:#1d6b3a;color:#fff;font:inherit;font-size:15px;font-weight:700}'; document.head.append(st); }
  $('musV').append($('views')); $('musR').append($('riwTop')); if($('riwList')) $('musR').append($('riwList'));
  // only the mushaf under the bar (his words Dec 22 «عاوز بس المصحف تقريبا هو اللي يظهر في الشاشة»): the page slider moves into this sheet,
  // and the riwaya mushaf's PDF picker becomes one line here (its button stays where it was, hidden, and is pressed from here)
  // the page slider (his words Dec 22 «الخط الأخضر اللي باختار منه السورة سيبه مثبت في الصفحة الرئيسية تحت»، «في كل المصاحف»): fixed at
  // the bottom of the screen, always there, a thin line with a finger-sized touch area above the phone's own gesture line; it rises
  // above the bottom bar while the bars show (sliderUp below)
  if($('pslide')){ const ps=$('pslide'); ps.classList.add('pfix'); DT.append(ps);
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
  function label(){ const v=(document.querySelector('#views button[aria-pressed=true]')||{}).dataset||{};
    const f=$('riwTop')&&$('riwTop').firstElementChild, rt=((f||$('riwTop')||{}).textContent||'').replace(/\s+/g,' ');
    const r=rt.replace(/^.*?الرواية:\s*/,'').split(/\s+عن\s|\s*من طريق/)[0].trim();
    const tayOn=RS()==='taysir';   // Taysir chosen: since Dec 31 its own page or a sheet about it stands there, never Sheikh Damra's
    const vs=v.v==='imgtaj'?'التجويد':v.v==='imgriw'?(tayOn?'طبعة التيسير':'طبعة الشيخ توفيق ضمرة'):'١٤٠٥';
    // the riwaya stands here alone: no longer at the foot of the page too (his words Jan 1 2027: «رواية شعبة مكررة فوق وتحت … وفي كل الروايات»). So two rawis of one name, a second
    // tariq, and Hafs with the munfasil shortened are told apart here; the wajh of the others is in the sheet, and in the button's spoken name
    let k='', x='', wj=''; try{ k=MushafCtx.riw(); if(v.v==='imgvec'&&Vec1405.rk){ x=Vec1405.rk(); wj=Riw1405.wajh(); } }catch(e){}
    const nm=/^warsh-a/.test(x)?'ورش (الأصبهاني)':/^hafs-/.test(x)?'حفص، قصر المنفصل':{duri_abi_amr:'الدوري عن أبي عمرو',duri_kisai:'الدوري عن الكسائي',khalaf_an_hamza:'خلف عن حمزة'}[k];
    mb.innerHTML=BOOK+'<span></span>'; { const full=(nm||r?(nm||r)+'، ':'')+vs, s=mb.lastChild; BB.classList.toggle('lgn',!!nm); s.textContent=nm||(full.length>11&&r?r:full.replace('،','')); mb.setAttribute('aria-label','المصحف والرواية: '+full+(wj&&!/^hafs-/.test(x)?'، '+wj:'')); fitName(); } }
  // a long name takes a little from the two buttons beside it (lgn), so that the microphone stays in the middle, and is written smaller if it must be, never cut
  function fitName(){ const s=mb.querySelector('span'); if(!s||B.classList.contains('calm')) return; s.style.fontSize=''; if(!s.clientWidth) return; for(let z=parseFloat(getComputedStyle(s).fontSize)-.5;z>=9&&s.scrollWidth>s.clientWidth;z-=.5) s.style.fontSize=z+'px'; }
  new MutationObserver(fitName).observe(B,{attributes:true,attributeFilter:['class']}); addEventListener('resize',fitName);
  function sheet(){ const s=$('musS'), on=inEd();
    { let n=$('musN'); if(!n){ n=document.createElement('div'); n.id='musN'; n.style.cssText='padding:2px 10px;font-size:13px;line-height:1.5;color:#5a7363'; s.after(n);
        n.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if(b.className==='musH'){ e.stopPropagation(); d.close(); window.Hamish&&Hamish.open(); return; } if(b.className==='musM'){ e.stopPropagation(); if(b.dataset.h){ sheet(); return; } b.parentNode.textContent=n.querySelector('.musA').textContent.trim()+' '; n.lastChild.insertAdjacentHTML('beforeend','<button type="button" class="musM" data-h="1">إخفاء</button>'); return; }   /* in its own place: a message over the sheet hid four of the rawis */ Riw1405.colour(b.dataset.c); sheet(); try{ MushafCtx.recolour(); }catch(x){} }; }
      const k=window.Vec1405&&Vec1405.rk?Vec1405.rk():'hafs', vv=(document.querySelector('#views button[aria-pressed=true]')||{}).dataset; n.hidden=!vv||vv.v!=='imgvec';
      const HMS='<button type="button" class="musH">هامش الصفحة</button>';   // what the mushafs were compared with is not written (his words Jan 1 2027: «ماتكتبش هذا الكلام»); the margin names its book at each word
      if(!n.hidden&&k==='hafs'){ n.innerHTML='<div style="font-size:12.5px">'+HMS+'</div>'; } else
      if(!n.hidden){ const c=Riw1405.colour(), B=(v,t)=>'<button data-c="'+v+'" aria-pressed="'+(c===v)+'" style="flex:1;min-height:34px;font-size:14px;font-weight:700;border-radius:999px;padding:2px 8px;'+(c===v?'background:#e3f1e8;border:1px solid #2e9e4a;color:#17603a':'background:#fff;border:1px solid #cfe3d6;color:#3a5a45')+'">'+t+'</button>';
        n.innerHTML='<div style="display:flex;align-items:center;gap:6px" role="group" aria-label="لون الكلمات المخالفة لحفص"><b style="flex:none">ما خالف '+((Riw1405.LIST[k.split('-')[0]]||{}).dif||'حفصًا')+'</b>'+B('red','بالأحمر')+B('black','بالأسود')+'</div><div style="font-size:12.5px">'+(L=>L&&L.about?'<span class="musA">'+L.about+' </span>':'')(Riw1405.LIST[k.split('-')[0]])+'وأثناء التسميع أسود'+((q=>{ try{ return /~!$/.test(Vec1405.rk(MushafCtx.page())); }catch(e){ return false; } })()?'، وفي هذه الصفحة بالأزرق لأن فيها خطأ لك':'')+'. '+HMS+((Riw1405.LIST[k.split('-')[0]]||{}).about?' <button type="button" class="musM">عن الرسم</button>':'')+'</div>'; } }
    const shown=window.Eds?Eds.want:'';
    s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mv===shown)));
    $('musF').hidden=!($('riwPick')&&on);
    { const lk=document.querySelector('div.riwn a[href*="archive.org/details/"]'), g=$('musGet'); if(g){ g.hidden=!lk; if(lk) g.href=lk.href; } }   // whoever has no such file is shown where it is
    /* his ask (Dec 22): only the mushaf on the screen; the Taysir file's page match (‹ قبلها، بعدها ›, the publisher's app) lives here, not under the page */
    let ts=$('musTS'); if(!ts){ ts=document.createElement('div'); ts.id='musTS'; ts.className='mrs'; $('musF').after(ts); }
    const pq=document.querySelector('div.riwn [data-ts]'), pn=pq&&pq.closest('.riwn'), bs=pn?[...pn.querySelectorAll('button[data-ts],button[onclick*="openTaysir"]')]:[]; ts.hidden=!bs.length;
    ts.innerHTML=bs.length?'<span class="small">إن لم تطابق صفحةُ الملف صفحةَ المصحف:</span> '+bs.map(b=>b.outerHTML).join(' '):''; }
  d.addEventListener('click',()=>setTimeout(()=>{ if(d.open) sheet(); },0));   // another riwaya or view picked in the open sheet: its rows follow at once
  // one mushaf in this sheet, the Madinah one, in every riwaya and wajh. The two printed editions have the same sheet to themselves, opened from «القراءات والكتب» (or by the
  // sheet's own button while one of them is on the screen): what they are, in words, the way back to the mushaf, the edition, then the riwaya table (his words Dec 31 2026:
  // «في بعض الناس بيفكر … مصحف تاني مختلف غير مصحف القرآن»). Eds.want = the edition chosen here, only while this window is open
  const inEd=()=>!!(window.MushafCtx&&MushafCtx.view&&MushafCtx.view()==='imgriw');
  function mode(w){ if(window.Eds) Eds.want=w; d.classList.toggle('eds',!!w); d.setAttribute('aria-label',w?'طبعات لبيان القراءات':'المصحف والرواية'); if(window.TayTab) TayTab.set(w==='taysir');
    $('musE').className=w&&inEd()?'in':''; $('musE').innerHTML=w?'<b>طبعات لبيان القراءات</b><p>'+EDNOTE+'</p>'+(inEd()?'<button type="button" id="musEx">اعرض مصحف المدينة</button>':''):''; }
  const show=w=>{ mode(w); sheet(); try{ window.RiwList&&RiwList(); }catch(e){} if(!d.open) d.showModal(); };
  window.EdsOpen=()=>{ const t=setTimeout(()=>Say('جارٍ الفتح…'),900); return Eds.load().then(()=>{ clearTimeout(t); show(RS()); },()=>{ clearTimeout(t); Say('تعذَّر الفتح الآن. يلزم الاتصال بالإنترنت أول مرة.'); }); };
  $('musS').addEventListener('click',e=>{ const b=e.target.closest('[data-mv]'); if(!b||!window.TayTab) return; e.stopPropagation(); show(b.dataset.mv); });
  $('musE').addEventListener('click',e=>{ if(!e.target.closest('#musEx')) return; e.stopPropagation(); d.close(); setView('imgvec'); label(); });
  d.addEventListener('close',()=>{ if(window.Eds) Eds.want=''; if(window.TayTab) TayTab.set(false); });
  mb.onclick=()=>show(inEd()?RS():'');
  $('musClose').onclick=()=>d.close();
  d.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-awj="0"]')) sheet(); const b=e.target.closest('button'); if(!b||b.id==='musClose'||b.dataset.mv||b.dataset.wk||b.dataset.riw||b.dataset.awj) return;   // a wajh chip keeps the sheet open
    // the page or the next sheet is what he wants to see after a choice
    setTimeout(()=>{ if(d.open) d.close(); label(); },0); });
  new MutationObserver(label).observe($('views'),{subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
  new MutationObserver(label).observe($('riwTop'),{subtree:true,childList:true,characterData:true});
  label(); if($('page')) new MutationObserver(label).observe($('page'),{childList:true});

// «الإعدادات» (his asks Dec 22: «خلي زرار المزيد ده الإعدادات مرة واحدة وفيها كل خانة»; Dec 25: «أعد تنظيم الإعدادات. وأيقونات ملونة»):
// one screen with everything on it, each thing a coloured icon (rmz.js) with its short name, in rows by what he wants to do, the most used first.
// A touch opens it at once: there is no group to open first. The buttons and setting panels themselves stay where they are in the page, so every
// handler, and every tool that adds a button later, keeps working; the icons press them. Anything no row names stands in the last row, so nothing is ever lost.
const SVG=d=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
// [name, kind, [[what the button or panel says, icon, short name], …]]; blocks in one [] share a row, five icons to a row at most.
// The first two rows (his words Dec 31 2026: «حوالي 5 حاجات فوق و5 حاجات تحت … اتلخبطت بينهم»): what he starts, then one icon for all that is chosen once about reciting
// (#recP: if he forgets, if he errs, a slow phone). Four icons with names alike used to share those choices. «أخطاء الصفحة» is «أخطائي» of the bottom bar, first tab.
const ROWS=[
  [['التسميع والتصحيح','recite',[[/التسميع مع الشيخ/,'hands','التسميع مع الشيخ'],[/صح[ِّ]*ح تسجيل/,'fixrec','صحِّح تسجيلًا'],[/^\s*إعدادات التسميع/,'mode','إعدادات التسميع']]]],
  [['الحفظ والمراجعة','hifz',[[/خطة الحفظ/,'plan','خطة الحفظ والمراجعة'],[/اختبار الحفظ/,'test','اختبار الحفظ'],[/ضوابط المتشابهات/,'twins','ضوابط المتشابهات'],[/العلامات والملاحظات/,'marks','العلامات والملاحظات'],[/قصص القرآن/,'stories','قصص القرآن وخرائطه']]]],
  [['الاستماع والدروس','listen',[[/الاستماع والتكرار/,'repeat','الاستماع والتكرار'],[/الإذاعات/,'radio','الإذاعات والقرّاء'],[/دروس الصفحة/,'lesson','دروس الصفحة']]],
   ['القراءات والتجويد','qiraat',[[/جمع القراءات/,'jam','جمع القراءات'],[/متون التجويد/,'mutun','متون التجويد والقراءات']]]],
  [['الفهم والتدبر','fahm',[[/معاني الكلمات/,'meaning','معاني الكلمات'],[/وقفات وتدبر/,'ponder','وقفات وتدبر'],[/الموسوعة/,'encyc','الموسوعة الموجزة'],[/موضوعات السور/,'topics','موضوعات السور'],[/بالجذر/,'root','البحث بالجذر']]]],
  [['الكتب والعمل دون إنترنت','books',[[/ملفات كتبي/,'myfiles','ملفات كتبي'],[/المكتبة الوقفية/,'library','المكتبة الوقفية'],[/تلاوات القرّاء دون/,'recoff','تلاوات دون إنترنت'],[/نزِّل كل شيء/,'dlall','نزِّل كل شيء'],[/العمل دون إنترنت/,'offline','العمل دون إنترنت']]]],
  [['العرض والبرنامج','app',[[/تلوين المتشابهات/,'paint','تلوين المتشابهات'],[/تحديث البرنامج/,'update','تحديث البرنامج'],[/محر[ّ]*ك السماع/,'engine','محرّك السماع'],[/اختبر هاتفك/,'phone','اختبر هاتفك'],[/أرسل تسجيل/,'send','أرسل آخر جلسة']]]]];
const TD0=$('toolsD'), SD0=$('setD');
const txt=e=>(e.matches('.panel')?(e.querySelector(':scope>h2')||e).textContent:e.textContent).replace(/\s+/g,' ').trim();
function items(){ const g=document.querySelector('#toolsD .tgrid'); const bs=g?[...g.querySelectorAll(':scope>button')].filter(b=>!b.hidden):[];
  const ps=SD0?[...SD0.querySelectorAll(':scope>.panel')].filter(p=>!p.hidden||p.classList.contains('tout')).filter(p=>p.style.display!=='none'):[]; return [...bs,...ps]; }
let LIST=[];   // what the icons stand for, in the order they are drawn
function sortOut(){ const all=items(), used=new Set(), out=ROWS.map(r=>r.map(()=>[])); LIST=[];
  ROWS.forEach((r,i)=>r.forEach(([,kind,L],k)=>{ for(const [re,ic,n] of L) for(const e of all) if(!used.has(e)&&re.test(txt(e))){ used.add(e); out[i][k].push([LIST.push(e)-1,ic,n,kind]); break; } }));
  const z=out[out.length-1]; for(const e of all) if(!used.has(e)) z[z.length-1].push([LIST.push(e)-1,'more',txt(e),'app']);   // nothing lost: whatever no row names stands in the last one
  return out; }
function tidyText(){ for(const id of ['allDl','updMore']){ const b=$(id); if(!b) continue; for(const n of b.childNodes) if(n.nodeType===3) n.textContent=n.textContent.replace(/^[\s📥⟳]+/,''); }
  const S=$('adwS'); if(S) S.hidden=true; const U=$('updMore'); if(U&&$('updBox')) U.hidden=true; }
let tHome=null, tHdr=null, FS=0;   // FS: when an icon of the settings was pressed: the window that opens by it goes back to them
function frame(){ if(tHome) return; tHome=document.createElement('div'); tHome.id='tHome'; tHdr=document.createElement('div'); tHdr.id='tHdr';
  tHdr.innerHTML='<button type="button" class="tback">'+SVG('<path d="M9 6l6 6-6 6"/>')+'<span>رجوع</span></button><span class="tHi"></span><b></b>';
  TD0.prepend(tHome,tHdr); tHdr.querySelector('.tback').onclick=()=>home();
  const st=document.createElement('style'); st.textContent='body.ui2 #toolsD{max-width:560px}body.ui2 #toolsD.thome #tHome{gap:0;padding:6px 8px 6px}body.ui2 #toolsD .tttl{padding:2px 6px 0;min-height:32px;line-height:32px}'
    +'#tHome .tRow{display:grid;grid-template-columns:repeat(var(--c,5),minmax(0,1fr));column-gap:4px;border-top:1px solid #e7eeea;padding:4px 0 5px}#tHome .tRow:first-of-type{border-top:0}'
    +'#tHome .tBl{display:grid;grid-column:span var(--n);grid-template-columns:repeat(var(--n),minmax(0,1fr));column-gap:4px;row-gap:4px;align-content:start}#tHome .tBl+.tBl{border-inline-start:1px solid #e7eeea}'
    +'#tHome h3{grid-column:1/-1;margin:0;padding:0 6px 3px;font-size:14px;line-height:1.5;font-weight:700;white-space:nowrap}'
    +'body.ui2 #toolsD #tHome .tgt{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-width:0;min-height:78px;margin:0;padding:2px 0 0;border:0;border-radius:12px;background:none;color:#1d2b24;font:inherit;font-size:13px;font-weight:600;line-height:1.3;text-align:center;cursor:pointer}'
    +'#tHome .tgt span:last-child{overflow-wrap:break-word;max-width:100%}#tHome .tgt:active{background:#eef4f0}#tHome .tgt[aria-pressed=true] .rmzT{box-shadow:0 0 0 2px #45566a}'
    +'body.ui2 #toolsD.tone #setD>.panel.sop{border:0;margin:0}body.ui2 #toolsD.tone #setD>.panel.sop>h2{display:none}body.ui2 #toolsD.tone #setD>.panel.sop>:not(h2){font-size:15.5px}'
    // «إعدادات التسميع»: two questions and a fold, all on one screen; the fold stands alone while it is open
    +'#recP section{padding:2px 0 6px}#recP section+section{border-top:1px solid #e7d3dd;padding-top:7px}#recP h3{margin:0 0 1px;font-size:17px;line-height:1.5;font-weight:700;color:'+Rmz.K.recite[0]+'}#recP.panel .r,#recP .fbSet>label,#recP .fbS{box-sizing:border-box;min-height:38px;padding:3px 0;border:0;font-size:16px;line-height:1.4}#recP .fbSet{gap:0}#recP .fbSet label{display:flex;gap:10px;align-items:center}#recP input[type=checkbox]{width:21px;height:21px;margin:0;flex:none;accent-color:#1f5f35}'
    +'#recP .fbS{display:flex;flex-wrap:wrap;align-items:center;gap:6px}#recP .fbS label{flex:1 1 auto}#recP .fbK{display:flex;gap:4px;margin-inline-start:auto}#recP .fbS select{flex:none;width:auto;min-height:36px;font-size:14.5px;padding:2px 5px}#recP #fbTry{flex:none;display:grid;place-items:center;width:38px;min-height:36px;padding:0}#recP .ch button{min-height:40px;padding:2px;font-size:15px;white-space:nowrap}#recP .r select{min-height:38px}#recP #fbNote{font-size:14px;line-height:1.45}#recP #fbNote[hidden]{display:none}'
    +'#recP #reset{min-height:38px;margin:4px 0 0;padding:2px 12px;font-size:15px}#recP #reset[hidden],#recP .live[hidden]{display:none}#recP summary{display:flex;align-items:center;min-height:44px;padding:0 4px;border-top:1px solid #e7d3dd;font-size:16px;font-weight:700;color:#45566a;list-style:none;cursor:pointer}#recP summary::-webkit-details-marker{display:none}#recP summary span{flex:1}#recP summary::after{content:"";width:8px;height:8px;margin-inline-end:4px;border:solid #5a7363;border-width:0 2px 2px 0;transform:rotate(45deg)}#recP [open]>summary::after{transform:rotate(-135deg)}#recP:has(>[open]) section{display:none}#recP .ch button[data-v="0"]{flex:2 1 auto;padding:2px 8px}@media(max-height:680px){#recP section{padding:0 0 3px}#recP section+section{padding-top:3px}#recP h3{font-size:16px;line-height:1.35}#recP.panel .r,#recP .fbSet>label,#recP .fbS{min-height:33px;padding:1px 0;font-size:15px;line-height:1.3}#recP .ch{margin-top:2px}#recP .ch button,#recP .r select,#recP .fbS select,#recP #fbTry,#recP #reset{min-height:34px}#recP summary{min-height:40px;font-size:15px}#recP .phm{padding:4px 2px}#recP .phm b{font-size:15.5px}#recP .phm small{font-size:13px;line-height:1.4}#recP .nsT{font-size:13.5px;line-height:1.45}#recP #fbNote{font-size:13px;line-height:1.35}#recP #reset{margin:0;min-height:32px}}#recP .nsT{font-size:15px;line-height:1.55;color:#44564b}'
    +'#tHome .tHt{display:flex;align-items:center;gap:12px;padding-inline-end:92px}body.ui2 #toolsD #lngB{display:inline-flex;align-items:center;gap:6px;min-height:32px;height:32px;margin:0;padding:0 11px;border:1px solid #cbd6e2;border-radius:16px;background:#f5f7fa;color:#45566a;font:600 14px/1 system-ui,sans-serif;white-space:nowrap}'
    +'@media(max-height:760px){body.ui2 #toolsD #tHome .tgt{min-height:70px;gap:2px;font-size:12.5px;line-height:1.25}#tHome .rmzT{zoom:.86}#tHome .tRow{padding:3px 0 4px}#tHome h3{font-size:13.5px;padding-bottom:1px}}'
    +'@media(max-height:660px){body.ui2 #toolsD #tHome .tgt{min-height:62px}#tHome .rmzT{zoom:.78}body.ui2 #toolsD.thome #tHome{padding:3px 6px 4px}#tHome .tRow{padding:1px 0 2px}}'; document.head.append(st);
  tHome.addEventListener('click',e=>{ if(e.target.closest('#lngB')){ window.LangGo&&LangGo(1); return; } const b=e.target.closest('[data-t]'); if(!b) return; const el=LIST[+b.dataset.t]; if(!el) return; if(el.matches('.panel')) one(el); else { FS=Date.now(); el.click(); } }); }
function home(){ frame(); tidyText(); const out=sortOut(), R=window.Rmz;
  tHome.innerHTML='<div class="tHt"><b class="tttl">الإعدادات</b><button type="button" id="lngB" aria-label="لغة البرنامج">'+R.svg('globe','app',19)+'<span lang="en">Language</span></button></div>'+ROWS.map((r,i)=>'<div class="tRow" style="--c:'+r.reduce((t,x)=>t+x[2].length,0)+'">'+r.map(([n,kind,L],k)=>out[i][k].length?'<div class="tBl" role="group" aria-label="'+n+'" style="--n:'+L.length+'"><h3 style="color:'+R.K[kind][0]+'">'+n+'</h3>'
    +out[i][k].map(([t,ic,nm])=>{ const el=LIST[t], pr=el.getAttribute('aria-pressed'); return '<button type="button" class="tgt" data-t="'+t+'"'+(pr?' aria-pressed="'+pr+'"':'')+'>'+R.chip(ic,kind,40)+'<span>'+nm+'</span></button>'; }).join('')+'</div>':'').join('')+'</div>').join('');
  TD0.classList.add('tnew','thome'); TD0.classList.remove('tgv','tgs','tone'); if(SD0){ SD0.open=false; SD0.querySelectorAll(':scope>.panel.sop').forEach(x=>x.classList.remove('sop')); sopA(); } TD0.scrollTop=0; }
// one setting alone, with its icon and name at the top and a way back to the icons
function one(p){ frame(); if(!LIST.includes(p)) sortOut(); let nm=txt(p), ic='tune', kind='app'; for(const r of ROWS) for(const [,k,L] of r) for(const [re,i,n] of L) if(re.test(txt(p))){ nm=n; ic=i; kind=k; }
  for(const e of items()) e.classList.toggle('tout',e!==p); tHdr.querySelector('b').textContent=nm; tHdr.querySelector('.tHi').innerHTML=Rmz.chip(ic,kind,34);
  TD0.classList.remove('thome'); TD0.classList.add('tnew','tgv','tgs','tone'); SD0.open=true; SD0.querySelectorAll(':scope>.panel.sop').forEach(x=>{ if(x!==p) x.classList.remove('sop'); }); p.classList.add('sop'); sopA();
  if(p.id==='recP'){ $('recMore').open=false; $('reset').hidden=!Object.values(MushafCtx.lastErrs&&MushafCtx.lastErrs()||{}).some(l=>l&&l.length); window.Fath&&Fath.opts(); }
  TD0.scrollTop=0; tHdr.querySelector('.tback').focus({preventScroll:true}); }
// for walk.html and tests: every tool and setting line shown at once
function all(){ frame(); tidyText(); for(const e of items()) e.classList.remove('tout'); TD0.classList.remove('thome','tone'); TD0.classList.add('tnew','tgv','tgs'); if(SD0) SD0.open=true; }
function groupTools(){ home(); }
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
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest||t.closest('button,a,input,select,textarea,label,summary,dialog,.mbar,.dock,.gbub,#mpick,#mutbox')) return;
  if(!t.closest('main')&&t!==document.body&&t!==document.documentElement) return; const pg=$('page'); if(pg&&pg.dataset.swiped) return;
  setTimeout(()=>{ if(quiet()) return; B.classList.toggle('calm'); },0); });
// for the other readers (the library's mushafs.js and the book window): put class calm-hide on their own bars, and call
// UI2.toggle() on a touch that lands on no word; UI2.show()/UI2.hide() set it directly
window.UI2={tools:()=>all(),toolsHome:()=>home(),
  // opens «الإعدادات» on one of its panels: UI2.setting('updBox')
  setting:id=>{ const p=$(id); if(!p||!TD0) return; if(!TD0.open) TD0.showModal(); home(); one(p); },toggle:()=>{ if(!quiet()) B.classList.toggle('calm'); },show:()=>B.classList.remove('calm'),hide:()=>B.classList.add('calm'),calm:()=>B.classList.contains('calm')};
{ const h=$('hideBtn'); if(h){ const k=()=>B.classList.toggle('hidt',h.getAttribute('aria-pressed')==='true'); new MutationObserver(k).observe(h,{attributes:true,attributeFilter:['aria-pressed']}); k(); } }
const fab=$('fab'); if(fab){ const lv=()=>{ const on=fab.classList.contains('on'); if(on&&!B.classList.contains('live')) B.classList.add('calm'); B.classList.toggle('live',on); };   /* a recitation begins: the bars leave, the page takes the screen again */ new MutationObserver(lv).observe(fab,{attributes:true,attributeFilter:['class']}); lv(); }
addEventListener('resize',()=>{ try{ fitPage(); }catch(e){} });
// the surah, juz and page are not written at the bottom (his words Dec 24 «شيلها خالص … هي فوق أصلا موجودة في المصحف نفسه»): the printed page says them,
// and the slider has the whole row (its label says the surah and page only while a finger drags it). #pinfo stays in the page, never shown. The row becomes two only when its buttons do not fit
const fitInfo=()=>{ const t=document.querySelector('.dock .dtop'); if(!t||B.classList.contains('calm')) return; delete t.dataset.two; if(t.scrollWidth>t.clientWidth+1) t.dataset.two='1'; };
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>suS());
// the slider has a strip of its own that nothing enters (his words Dec 22 «الخط الأخضر ظاهر على الكلام والكتابة»): at rest it lies
// low on the screen under the page, which ends above it; whenever anything shows at the bottom (the bars, the hiding levels, the
// stop button while reciting, the page result) it rises above all of it on a white strip of its own, so it crosses no word or button
let suT=0; const sliderUp=()=>{ suT=0; fitInfo(); const ps=$('pslide'), dk=document.querySelector('.dock'); if(!ps) return; let top=innerHeight;
  if(dk&&!B.classList.contains('calm')){ const r=seen(dk); if(r) top=r.top; } else if(dk) for(const el of dk.querySelectorAll('button,a,input,select,[role=status],[role=progressbar],.hint,.hud')){   /* only what is drawn: the empty boxes that hold them don't count */ if(ps.contains(el)) continue; const r=el.getBoundingClientRect(); if(r.height<4||r.width<4||r.top>=innerHeight) continue; const cs=getComputedStyle(el); if(cs.visibility!=='visible'||cs.display==='none'||+cs.opacity===0) continue; if(r.top<top) top=r.top; }
  const up=Math.max(0,Math.round(innerHeight-top)); B.style.setProperty('--bbh',up+'px'); ps.classList.toggle('pup',up>0); B.classList.toggle('lsn',!!(seen($('lsbar'))||seen($('fwBar')))); refit(); };
function suS(){ if(!suT) suT=requestAnimationFrame(sliderUp); }
new MutationObserver(suS).observe(B,{attributes:true,attributeFilter:['class']}); { const dk=document.querySelector('.dock'); if(dk) new MutationObserver(suS).observe(dk,{attributes:true,childList:true,subtree:true,attributeFilter:['class','hidden','style','aria-pressed']}); }
addEventListener('resize',suS); setTimeout(suS,500); setTimeout(suS,2000);
// the line is green from the start (the right) up to the round mark only, pale after it (his words Dec 22 «قبلها خط أخضر بس بعدها
// مايبقاش خط اخضر»); a slider let go of keeps no focus, so nothing of it stays lit
const pfOf=r=>{ const a=+r.min||0, b=+r.max||1, v=+r.value; r.style.setProperty('--pf',(b>a?Math.max(0,Math.min(100,(v-a)/(b-a)*100)):0).toFixed(2)+'%'); };
const pfAll=()=>document.querySelectorAll('.pslide.pfix input[type=range]').forEach(pfOf);
document.addEventListener('input',e=>{ if(e.target.matches&&e.target.matches('.pslide input[type=range]')) pfOf(e.target); },true);
document.addEventListener('change',e=>{ if(e.target.matches&&e.target.matches('.pslide input[type=range]')){ pfOf(e.target); setTimeout(()=>{ try{ e.target.blur(); }catch(x){} },0); } },true);
document.addEventListener('pointerup',e=>{ if(e.target.matches&&e.target.matches('.pslide input[type=range]')) setTimeout(()=>{ try{ e.target.blur(); }catch(x){} },50); },true);
// how wide the slider's circle may be on this screen: twice the way from its middle to the foot of the page's number (vec1405.js: the number's middle is .4 of a line above the page's end, half its tallest digit 22 of the page's 1200 points), 12 px at least and 18 at most; the same for every page of the mushaf, so it does not change as the pages turn
const pfDot=()=>{ const im=$('pimg'), r=$('pRange'), o=im&&im.__v&&im.__v.o; if(!r||!o||o.op||!o.P) return; const a=im.getBoundingClientRect(), b=r.getBoundingClientRect(); if(!a.height||!b.height||a.width>innerWidth*1.02) return; const foot=a.bottom-(o.P*.4-22)*a.height/o.H, d=Math.max(12,Math.min(18,2*Math.floor(b.top+b.height/2+1-foot-.5)))+'px'; if(r.style.getPropertyValue('--th')!==d) r.style.setProperty('--th',d); };
setInterval(()=>{ if(!document.hidden){ pfAll(); pfDot(); } },400); pfAll();
// where the page may stand (his pictures Dec 24: «الصفحة مش مضبوطة في الأسفل»; the bars used to lie over its first and last lines).
// At rest it has the whole screen but one strip of 44 px at the bottom, the slider's. All that stays on the screen while he recites or
// listens (the stop button, the mistakes counter, «ذكّرني», the listener's words, the bars of listening and of «تسميع بلا لمس») takes the
// slider's place in that strip, so the page keeps its size and its place from the first word to the last, and when the buttons come and go.
// bottom() = the strip (vecRatio, fill.js); room() = {top, bottom, pan} (fitPage). A new bar that stays at the bottom: add its id to BOTS, and keep it 44 px high.
const SAFE=document.createElement('div'); SAFE.style.cssText='position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:env(safe-area-inset-bottom,0px);border-top:env(safe-area-inset-top,0px) solid transparent'; B.append(SAFE);
const safeB=()=>SAFE.clientHeight, safeT=()=>SAFE.offsetHeight-SAFE.clientHeight, STRIP=44, PANEL=()=>window.UI2.H()>=740?55:52, TOPS=['tsbar'], BOTS=['fthB','lsbar','fwBar','phW','tsjW','mutbox','tilB'];
function seen(el){ if(!el||el.hidden||el.closest('dialog')) return null; const r=el.getBoundingClientRect(); if(r.height<4||r.width<4) return null; const cs=getComputedStyle(el); return cs.visibility==='visible'&&cs.display!=='none'?r:null; }
window.UI2.top=safeT;
window.UI2.bottom=()=>{ const ps=$('pslide'); if(!ps||!ps.classList.contains('pfix')||B.classList.contains('asOn')||B.classList.contains('pext-on')) return 0; return STRIP+safeB(); };
// The page has one size and one place (his words Dec 31 «مش عايز تصغر وتكبر، خلي الحجم واحد وثابت علشان ما يوجعش العين»): room() no longer looks at what shows at the
// bottom. The buttons take the strip and the empty margin under the page's number (PANEL: 55 px, or 52 on a screen shorter than 740), all else stands in the strip, one thing at a time. Only the bar of
// the test at the top (TOPS) still takes from the page. pan = PANEL: a page that is a picture (tajweed, the editions) ends above it.
window.UI2.room=()=>{ let top=safeT(); const bot=window.UI2.bottom(); if(!bot||B.classList.contains('jamon')) return {top,bottom:bot};
  for(const i of TOPS){ const r=seen($(i)); if(r) top=Math.max(top,Math.round(r.bottom)); } return {top,bottom:bot,pan:PANEL()+safeB()}; };
// the height the page is drawn for: a phone's own bar that hides and comes back (up to 100 px) does not change it, nor does the keyboard
let HW=0, HH=0, HT=0; window.UI2.H=()=>{ const w=innerWidth, h=innerHeight, now=Date.now(), a=document.activeElement, typ=a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&!/^(range|checkbox|radio|button)$/.test(a.type);
  if(w!==HW||!HH){ HW=w; HH=h; HT=now; } else if(h<HH){ if(!typ) HH=h; } else if(h>HH&&(h-HH>100||now-HT<5000)) HH=h; return HH; };
let RM=''; function refit(){ const r=window.UI2.room(), k=r.top+' '+r.bottom+' '+window.UI2.H(); if(k===RM) return; RM=k; try{ fitPage(); }catch(e){} }
// one thing at a time in the strip: while the buttons are up all else there waits under them, and a line that comes sends them away (while he recites, not in their first 4 seconds)
let UPT=0, arT=0; const LINES=[...BOTS,'micSay','fthS','hmToast'], shown=e=>e&&!e.hidden&&!e.closest('dialog');
function arrive(e){ if(!shown(e)||B.classList.contains('calm')) return; const w=B.classList.contains('live')?UPT+4000-Date.now():0; clearTimeout(arT); if(w>0){ arT=setTimeout(()=>arrive(e),w); return; } B.classList.add('calm'); }
// a line too long for the strip is written smaller, never over the page
function fitLine(e){ if(!shown(e)||!B.classList.contains('calm')||!/^(phW|micSay|fthB)$/.test(e.id)) return; e.style.removeProperty('font-size'); const over=()=>innerHeight-e.getBoundingClientRect().top>STRIP+safeB()+.5; for(let z=15;z>=12&&over();z--) e.style.setProperty('font-size',z+'px','important'); }
{ let was=B.classList.contains('calm'); new MutationObserver(()=>{ const c=B.classList.contains('calm'); if(c===was) return; was=c; if(!c) UPT=Date.now(); else for(const i of LINES) fitLine($(i)); }).observe(B,{attributes:true,attributeFilter:['class']}); }
{ const RO=window.ResizeObserver?new ResizeObserver(suS):null, W=new Set(), look=()=>{ for(const i of [...TOPS,...LINES]){ const e=$(i); if(e&&!W.has(e)){ W.add(e); if(RO) RO.observe(e); if(!TOPS.includes(i)){ new MutationObserver(L=>{ if(L.some(m=>m.type==='attributes')) arrive(e); fitLine(e); }).observe(e,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:false}); arrive(e); fitLine(e); } suS(); } } }; if(RO) RO.observe(SAFE); new MutationObserver(look).observe(B,{childList:true}); look(); }
{ const S='env(safe-area-inset-bottom,0px)', C='body.ui2.imm.calm', st=document.createElement('style'), LINE='left:8px!important;right:8px!important;transform:none!important;width:auto!important;max-width:none!important;bottom:calc('+S+' + 2px)!important;min-height:40px;box-sizing:border-box;border:0!important;box-shadow:none!important;border-radius:0!important;background:#fff'; st.textContent=
  C+'.live .dock #fab{position:fixed;left:8px;bottom:calc('+S+' + 2px);width:40px;height:40px;min-height:0;margin:0;border:0;box-shadow:none;padding:0;display:grid;place-items:center}'+C+'.live .dock #fab .ic{width:22px;height:22px}'
  +C+' .dock .dtop{position:fixed;left:56px;right:8px;bottom:calc('+S+' + 2px);height:40px;padding:0;gap:8px;flex-wrap:nowrap;align-items:center;justify-content:space-between}'+C+':not(.live) .dock .dtop>*:not(#pslide),'+C+' .dock .dtop>#pinfo{visibility:hidden}'
  +'body.ui2 #page[data-side=r]::after{left:-2px}body.ui2 #page[data-side=l]::after{right:-2px}'   /* the ribbon ends at the screen's edge: two points past it made odd pages wider than the screen */
  +'body.ui2 .dock .hint,'+C+' .dock .hint{height:36px;min-height:36px;padding:0 14px;margin-inline-start:auto;white-space:nowrap;border:0;border-radius:18px;background:#eef6f1;color:#17603a;font-size:15px;font-weight:700;box-shadow:none}body.ui2 .dock .dtop #errBtn{background:#fdf0ee;color:#a3211a;padding:0 11px;display:flex;align-items:center;gap:5px}body.ui2 .dock .dtop #errBtn[hidden]{display:none}body.ui2 .dock .dtop #errBtn:not([hidden])+#hintBtn{margin-inline-start:0;padding:0 11px}#errBtn svg{flex:none}#errBtn .lg,#errBtn:has(+#hintBtn[hidden]) :not(svg,svg *,.lg){display:none}#errBtn:has(+#hintBtn[hidden]) .lg{display:inline}@media(max-width:400px){#errBtn:has(+#hintBtn:not([hidden])) svg{display:none}body.ui2 .dock .dtop .hud .hl{font-size:14px}}body.ui2 .dock .hud{height:36px;min-height:0;flex:none;padding:0 6px;gap:9px;border:0;border-radius:0;background:none;box-shadow:none;white-space:nowrap}body.ui2 .dock .hud b{font-size:18px}body.ui2 .dock .hud .hl{flex-direction:row;gap:10px;font-size:15px}'
  +'body.ui2 #pslide.pfix .asSl{min-height:0}'
  // the look-alike's warning and the reminded word used to come under the page, where nobody sees them on a page that fills the screen: one line in the strip, a touch opens it whole
  +'body.ui2.imm #mutbox:not([hidden]){position:fixed;z-index:21;right:8px;left:8px;bottom:var(--bbh,0px);margin:0;min-height:40px;box-sizing:border-box;padding:2px 8px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.35;font-size:15px;cursor:pointer}'+C+' #mutbox:not([hidden]){left:138px;bottom:calc('+S+' + 2px);height:40px;border:0;background:#fff;font-size:14px;overflow:hidden}body.ui2.imm #mutbox .mq{line-height:34px;font-size:23px}body.ui2.imm #mutbox:not(.open)>:nth-child(n+2){display:none}body.ui2.imm #mutbox:not(.open)>b:first-child{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;color:#7a5a0a}body.ui2.imm #mutbox:not(.open)>b:first-child:not(:only-child)::before{content:"▴ "}'
  +C+' #micSay:not([hidden]),'+C+' #phW:not([hidden]),'+C+' #fthS:not([hidden]){'+LINE+';padding:2px 6px!important}'+C+' #micSay:not([hidden]){display:flex;align-items:center;justify-content:center;font-size:15px!important;line-height:1.3!important}'+C+' #phW:not([hidden]){font-size:15.5px;line-height:1.35}'+C+' #fthS:not([hidden]){font-size:23px;line-height:38px}'
  +C+'.live #micSay:not([hidden]),'+C+'.live #phW:not([hidden]),'+C+'.live #fthS:not([hidden]),'+C+'.live .hmToast{left:56px!important}'+C+' .hmToast{bottom:calc('+S+' + 4px)}'
  +C+' #phW:has(.phb):not([hidden]),'+C+' #phW:has(.phbtn):not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:center;text-align:start;font-size:14px;line-height:1.25}'+C+' #phW .phb{height:5px;margin:2px 0}'+C+' #phW .go{min-height:36px;padding:0 10px;font-size:14px;white-space:nowrap}'+C+' #phW .phb+.go{grid-column:2;grid-row:1/3}'+C+' #phW .phbtn{margin:0;flex-wrap:nowrap;gap:4px}'+C+' #phW:has(.phbtn>:nth-child(3)) .pht{display:none}'+C+' #phW:has(.phbtn>:nth-child(3)) .go{flex:1 1 auto;min-width:0;padding:0 4px;font-size:12.5px}'+C+' #phW:has(.phbtn>:nth-child(3)){grid-template-columns:1fr!important}'
  +'body.ui2.fthb #fthB:not([hidden]){'+LINE+';padding:0;display:flex;align-items:center;gap:8px;font-size:15.5px;line-height:1.3}body.ui2.fthb #fthB>span{flex:1;min-width:0;text-align:start}body.ui2.fthb #fthB div{margin:0;gap:6px;flex:none}body.ui2.fthb #fthB button{flex:none;min-height:38px;padding:0 10px;font-size:15px;white-space:nowrap}body.ui2.fthb #fthS:not([hidden]){left:8px!important;bottom:calc('+S+' + 44px)!important}'
  +'body.ui2>#lsbar,body.ui2>#fwBar{inset-inline:0;bottom:var(--bbh,0px);border-radius:0;border-width:1px 0 0;box-shadow:none;padding:2px 8px}'+C+'>#lsbar,'+C+'>#fwBar{bottom:'+S+';border:0;height:44px;box-sizing:border-box}'+C+'>#lsbar button,'+C+'>#fwBar button{min-height:38px}'+C+'>#fwBar.trk{padding:11px 8px 0}'+C+'>#fwBar.trk button{min-height:32px;height:32px}'+C+'>#fwBar.trk .t>b{font-size:14px;line-height:1.2}'+C+'>#fwBar.trk .t>small{font-size:12px;line-height:1.15}'+C+'.lsn #pslide{visibility:hidden}'
  // the slider's mark is a green circle, at rest and with the buttons up (his words Jan 1 2027, on a marked picture: «خليها دائرة خضراء»), its middle one point under the line; --th is its width: as large as the room under the page's number lets it be (pfDot), so that it never covers the number on the middle pages
  +'body.ui2 .pslide.pfix input::-webkit-slider-runnable-track{height:4px}body.ui2 .pslide.pfix input::-webkit-slider-thumb{width:var(--th,14px);height:var(--th,14px);margin-top:calc(3px - var(--th,14px)/2);border:0;border-radius:50%;box-shadow:none}body.ui2 .pslide.pfix input::-moz-range-track{height:4px}body.ui2 .pslide.pfix input::-moz-range-thumb{width:var(--th,14px);height:var(--th,14px);transform:translateY(1px);border:0;border-radius:50%;box-shadow:none}'
  +(N=>  // the slider's line is the panel's upper edge, the only line there (his words Jan 1 2027 «ارفع خط التمرير ليكون على الخط الذي فوقه خط واحد», «ولا تكرر الخط»); the hairline is drawn only where there is no slider, while he recites. 14 + 41 px, 55 in all = PANEL (13 + 39, 52 in all, on a short screen): the strip and the empty margin under the page's number, so the page never has to make room (his words Dec 31). Jan 1 2027, his marked picture: the slider a very little higher, the icons and their words a little larger (they were 15 and 10 px in a panel of 49). While he recites the buttons alone, 44. A button takes the row's whole height, and the slider's touch reaches past its row, so the finger still finds them
    '.mbar[hidden]{display:none!important}'+N+' .dock{background:#fff;border-top:0;border-radius:0;box-shadow:none;pointer-events:auto;padding:0 0 '+S+'}'+N+'.live .dock{border-top:1px solid #dfe9e2}'
    +N+' .dock .dtop{max-width:640px;margin:0 auto;padding:0 8px;height:14px;min-height:0;gap:6px;flex-wrap:nowrap;align-items:center;justify-content:space-between}'+N+'.live .dock .dtop{display:none}'
    +N+' .dock .bbar{border:0;box-shadow:none;border-radius:0;background:none;margin:0;padding:0 4px;height:41px;align-items:center;gap:0}'+N+'.live .dock .bbar{height:43px}'
    +N+' .dock .bb{flex:1 1 0;min-width:0;min-height:41px;height:41px;padding:0;gap:1px;font-size:12px;line-height:1.3;white-space:nowrap;border-radius:10px;justify-content:center;width:auto;max-width:none;background:none;border:0;color:#2d5a3d;font-weight:700;overflow:visible}'+N+' .dock .bb[aria-pressed=true]{background:#e3f2e8}'+N+' .dock .bb svg{width:18px;height:18px;flex:none}'+N+' .dock .bb .bd{top:2px;inset-inline-start:calc(50% + 7px);font-size:10px;min-width:13px;height:13px;line-height:13px;padding:0 2px;box-sizing:border-box}'+N+' .dock .bb:is(#hmBtn,#logBtn){flex-grow:.92}'+N+' .dock .bb.mbm{flex-grow:1.16;color:#17603a}'+N+' .dock .bbar.lgn .bb:is(#hmBtn,#logBtn){flex-grow:.75}'+N+' .dock .bbar.lgn .bb.mbm{flex-grow:1.5}'+N+' .dock .bb.mbm span{max-width:100%;overflow:hidden;text-overflow:ellipsis}'
    +N+' .dock .fab{width:36px;height:36px;min-height:0;margin:0 4px;border:0;padding:0;display:grid;place-items:center;box-shadow:none}'+N+' .dock .fab .ic{width:20px;height:20px}'
    +'body.ui2 #pinfo{display:none!important}'
    // row 1 holds one thing at a time, always in the same place and of the same height (his «حاسس ان فيه حاجة غلط», Dec 24): the slider alone, whole, whether the text shows or is hidden;
    // while he recites, the result and «ذكّرني» stand in the strip, and come back to it when the buttons leave
    +N+' .dock .dtop>#pslide.pfix{order:4;position:relative;inset:auto;bottom:auto;flex:1 1 0;min-width:120px;height:14px;padding:0 4px 0 38px;box-shadow:none;background:none;z-index:1}'+N+' #pslide.pfix input{position:relative;top:-7px;height:22px}'+N+' #pslide.pfix .asSl{left:0;top:-8px;bottom:auto;width:34px;height:24px;min-height:0;transform:none}'+N+' #pslide .asSl svg{width:19px;height:19px}'+N+' #pslide .pbub{margin-right:4px}'
    +N+' #hud,'+N+' #errBtn,'+N+' #hintBtn{display:none!important}'+N+' :is('+[...BOTS,'micSay','fthS','hmToast','jamRt'].map(i=>'#'+i).join()+'):not(dialog *){visibility:hidden!important}'
    +'@media(max-height:739px){'+N+' .dock .dtop,'+N+' .dock .dtop>#pslide.pfix{height:13px}'+N+':not(.live) .dock .bbar,'+N+' .dock .bb{height:39px;min-height:39px}'+N+' .dock .bb svg{width:17px;height:17px}'+N+' .dock .fab{width:34px;height:34px}}@media(max-width:375px){'+N+' .dock .bb{font-size:11.5px}}'
    +'@media(max-height:500px) and (min-width:600px){'+N+' .dock{display:flex;align-items:center;border-top:1px solid #dfe9e2}'+N+' #pslide.pfix input{top:-4px}'+N+' #pslide.pfix .asSl{top:-5px}'+N+' .dock .dtop{flex:1 1 0;min-width:0;margin:0}'+N+' .dock .bbar{flex:0 0 380px;margin:0}}')('body.ui2.imm:not(.calm)')
  // every list whole on a short phone too (his words Dec 24 «كل الاختيارات ماتكونش محتاجة scroll»): its rows draw closer, nothing is taken out
  +'body.ui2 #idx .tabs button{white-space:nowrap}@media(max-width:380px){body.ui2 #idx .tabs{gap:5px}body.ui2 #idx .tabs button{padding:4px 9px}}'
  +'@media(max-height:780px){#fwPlan input:not([type=checkbox]):not([type=radio]),#fwPlan select{min-height:36px!important;height:36px;padding-top:2px!important;padding-bottom:2px!important}#fwPlan .top{padding-top:5px;padding-bottom:5px}#fwPlan .bd{zoom:.92}}@media(max-height:660px){#fwPlan .bd{zoom:.86}}@media(max-height:780px){body.ui2 #toolsD.thome #tHome{gap:5px;padding:8px 12px 6px}body.ui2 #toolsD .tgo{min-height:50px;padding:5px 12px}body.ui2 #toolsD .tgo small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:12.5px;line-height:1.35}body.ui2 #toolsD .tgo b{font-size:15.5px;line-height:1.4}'
  +'#qirD .top{padding:5px 12px 0!important}#qirD .top button{min-height:34px;padding:2px 12px}body.ui2 #qirD .qirL{max-height:calc(100dvh - 46px);padding:0 10px 4px}body.ui2 #qirD .qirL h3{margin:2px 0 1px;font-size:14.5px}body.ui2 #qirD .qirL .qgr{gap:3px}body.ui2 #qirD .qirL .qgr>.qd>summary{min-height:36px;padding:3px 8px;font-size:13px;line-height:1.25}body.ui2 #qirD .qirL>.qi{padding:4px 12px;margin:4px 0;font-size:14px}body.ui2 #qirD .qirL .qgr>.qd .qi{padding-top:4px;padding-bottom:4px;font-size:14px;line-height:1.35}body.ui2 #qirD .qirL .qgr>.qd .qgi.two .qi{padding:1px 6px;font-size:12.5px;line-height:1.2;min-height:30px}'
  +'body.ui2 #idx .top{padding:5px 12px}body.ui2 #idx .tabs button{min-height:34px}body.ui2 #idx .body{padding:4px 10px 6px}body.ui2 #idx .ixgr{gap:3px}body.ui2 #idx .c6 .ixg{padding:2px}}'
  +'.adt{position:relative;display:block}.adt b{position:absolute;inset:1px;pointer-events:none;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 9px;font-size:16px;font-weight:400;color:var(--ink);white-space:nowrap;overflow:hidden}.adt i{font-style:normal}.adt.atm{display:inline-block}.atm input{width:104px;box-sizing:border-box}.atm b{justify-content:center;padding:0 4px;font-size:15px}'
  +'dialog.askD{width:min(340px,88vw);box-sizing:border-box;margin:auto;padding:20px 16px 14px;border:1px solid #cfe3d6;border-radius:18px;background:#fff;color:#1d2b24;text-align:center}dialog.askD::backdrop{background:rgba(0,0,0,.35)}.askD p{margin:0 0 14px;font-size:17.5px;line-height:1.7}.askD input{display:block;width:120px;box-sizing:border-box;margin:0 auto 14px;min-height:46px;padding:4px 10px;border:1px solid #b9c9bd;border-radius:12px;font:inherit;font-size:20px;text-align:center}.askD div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.askD button{min-height:46px;padding:4px 8px;border:1px solid #b9c9bd;border-radius:12px;background:#fff;color:#1d3b28;font:inherit;font-size:16.5px;font-weight:700}.askD .y{background:#0f6b4f;border-color:#0f6b4f;color:#fff}.askD .y.red{background:#b3261e;border-color:#b3261e}'
  // «إغلاق» has one size and one look in every window
  +'dialog.idx .top>button:not([data-f=home]):not(.mv):not(.hmb):not(.rj),dialog.idx .top>div:not(.tabs):not(.ws)>button,#musD #musClose,body.ui2 #toolsD .tclose,.fw.fit .top button{min-height:36px;padding:2px 14px;border-radius:10px;font-size:15px;font-weight:400}body.ui2 #toolsD .tback{box-sizing:border-box;height:36px;padding:2px 12px;font-size:15px;line-height:1.3}body.ui2 #toolsD.tgv #tHdr{padding:7px 12px 4px}'
  // the sheet of the mushaf whole on a short phone with every riwaya: the long word about the script is one touch away, and the rows draw closer
  +'#musN .musH{min-height:0;padding:0 4px;border:0;background:none;color:#17603a;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px}'
  +'#musN .musM{display:none;min-height:0;padding:0 4px;border:0;background:none;color:#17603a;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px}@media(max-height:780px){#musN .musA{display:none}#musN .musM{display:inline}}@media(max-height:700px){body.ui2 #musD .mtop{padding:5px 10px 2px}body.ui2 #musD #musS button{min-height:33px}#musN button[data-c]{min-height:30px!important}body.ui2 #musD .awl{min-height:32px;margin-bottom:3px;padding-block:0}body.ui2 #musD .rrec{min-height:27px;margin:0 0 3px}body.ui2 #musD .rrec .rrc{padding-block:0}body.ui2 #musD .riwList .rgrid,body.ui2 #musD .riwList .rgr,body.ui2 #musD .riwList .rgc{gap:2px 3px}body.ui2 #musD .riwList .rgc .rw,body.ui2 #musD .riwList .rgl{min-height:30px;padding-block:0;line-height:1.2}body.ui2 #musD .riwList .rgl small,body.ui2 #musD .riwList .rgc .rw small{line-height:1.05}body.ui2 #musD .mtiles{padding:3px 10px 6px}}'
  // at rest the slider stands in the very place it has with the buttons up, so a touch moves nothing of it (his words Jan 1 2027 «الخط بتاع التمرير لسة ماطلعت فوق»): its line 4 px under the panel's edge, the strip's messages and bars below it. On a phone turned on its side it keeps its place beside the buttons
  +'@media not all and (max-height:500px) and (min-width:600px){'+C+' #pslide.pfix{left:0;right:0;bottom:calc('+S+' + 40px);height:22px;max-width:640px;box-sizing:border-box;margin:0 auto!important;padding:0 12px 0 46px;background:none;box-shadow:none}'+C+' #pslide.pfix input{height:22px}'+C+' #pslide.pfix .asSl{left:8px;top:-1px;bottom:auto;width:34px;height:24px;transform:none}'+C+' #pslide .asSl svg{width:19px;height:19px}'+C+' #pslide .pbub{margin-right:12px}'
    +C+'.scrl #pslide.pfix::before{content:"";position:absolute;z-index:-1;left:0;right:0;top:7px;bottom:calc(-40px - '+S+');background:#fff}}@media(max-height:739px) and (max-width:599px),(min-height:501px) and (max-height:739px){'+C+' #pslide.pfix{bottom:calc('+S+' + 37px)}}'
  +'body.ui2.scrl.calm #pslide{bottom:0;height:calc(44px + '+S+');padding-bottom:'+S+';background:#fff;box-sizing:border-box}body.ui2.scrl.calm #pslide .asSl{top:15px}'; document.head.append(st); }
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
function sopA(){ const D=$('setD'); if(D) D.querySelectorAll(':scope>.panel>h2').forEach(h=>{ h.setAttribute('role','button'); h.tabIndex=0; h.setAttribute('aria-expanded',h.parentElement.classList.contains('sop')); }); }   // told to a screen reader: each part's heading is a button, open or closed
if(SD&&TD){ SD.addEventListener('toggle',()=>{ TD.classList.toggle('setOn',SD.open&&!TD.classList.contains('tnew'));
    if(SD.open){ const mb=$('modelBox'); if(mb&&mb.style.borderColor&&!TD.classList.contains('tnew')) open1(mb); TD.scrollTop=0; } });
  TD.addEventListener('close',()=>{ SD.open=false; });
  function open1(p){ SD.querySelectorAll(':scope>.panel.sop').forEach(x=>{ if(x!==p) x.classList.remove('sop'); }); if(p) p.classList.toggle('sop'); sopA(); }
  sopA(); SD.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#setD>.panel>h2')){ e.preventDefault(); open1(e.target.parentElement); } });
  SD.addEventListener('click',e=>{ const h=e.target.closest&&e.target.closest('#setD>.panel>h2'); if(h) open1(h.parentElement); }); }
// one group open at a time also where the browser does not know <details name> (before Chrome 120)
if(typeof HTMLDetailsElement!=='undefined'&&!('name' in HTMLDetailsElement.prototype)) document.addEventListener('toggle',e=>{ const t=e.target, n=t&&t.open&&t.getAttribute&&t.getAttribute('name'); if(n) document.querySelectorAll('details[open][name="'+n+'"]').forEach(o=>{ if(o!==t) o.open=false; }); },true);
// a list opens where its button is (his words Dec 21 «بطلع فوق اختار الرواية… وتظهر لي تحت ليه؟»): anything opened from the top bar,
// or from the sheet that drops from it, drops down right under the bar; the bottom bar's lists still rise from the bottom
let topT=0; document.addEventListener('pointerdown',e=>{ topT=(e.target.closest&&e.target.closest('.mbar,dialog.tdrop'))?Date.now():0; },true);
document.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' ') topT=(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.mbar,dialog.tdrop'))?Date.now():0; },true);
const SM=HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal=function(){ this.classList.toggle('tdrop',Date.now()-topT<2500); const was=this.open, r=SM.apply(this,arguments); if(!was){ this._set=FS&&Date.now()-FS<9000&&this!==TD0&&!this.matches('.askD'); if(this._set) FS=0; watchD(this); } return r; };
document.addEventListener('pointerdown',()=>{ FS=0; },true);
// the phone's Back closes what is open on top, one window at a time, and never leaves the program while something is open (Dec 23:
// in the app, Back ended the program from almost every window). One history entry stands for each open window; ours are {win:n}
const ST=[]; let moving=0, tmr=0, tries=0;
const at=()=>{ try{ return (history.state&&history.state.win)||0; }catch(e){ return 0; } };
let top=at();   // the last of our entries that still stands (ahead of us after a Back)
function settle(){ clearTimeout(tmr); if(moving) return; const a=at(), w=ST.length; if(a===w){ tries=0; return; }
  try{ if(a<w&&a>=top){ for(let k=a+1;k<=w;k++) history.pushState({win:k},''); top=w; return; }   // (after a Back the entry ahead is used again: Chrome passes over entries added without a new touch, and Back would end the program)
    if(++tries>40){ tries=0; return; } moving=setTimeout(()=>{ moving=0; if(a<w&&at()===a) top=a; settle(); },350); history.go((a<w?Math.min(w,top):w)-a); }catch(e){} }   // a book's own frame may have added steps of its own: gone back over until ours is reached
addEventListener('popstate',()=>{ if(moving){ clearTimeout(moving); moving=0; settle(); return; } const out=ST.splice(at()).reverse(); for(const t of out){ try{ t.shut(); }catch(e){} } settle(); });   // each window is asked once: one that stays open (a step inside it) or one that opens behind it is kept
const Win=window.Win={add(el,shut,low){ if(ST.some(x=>x.el===el)) return; if(low) ST.unshift({el,shut}); else ST.push({el,shut}); settle(); }, gone(el){ const i=ST.findIndex(x=>x.el===el); if(i<0) return; ST.splice(i,1); clearTimeout(tmr); tmr=setTimeout(settle,60); }, open:()=>ST.length,
  leave(u){ clearTimeout(tmr); clearTimeout(moving); moving=setTimeout(()=>{ moving=0; settle(); },5000); if(at()) location.replace(u); else location.href=u; }};   // another page of the program: no step back is asked while it opens (that would cancel it)
addEventListener('pageshow',e=>{ if(e.persisted){ clearTimeout(moving); moving=0; top=at(); settle(); } });   // back from another page: whatever lies ahead is not a window of ours
try{ history.scrollRestoration='manual'; }catch(e){}
// the step before this one inside the same window, by its own button or its open fold: الإعدادات، وِردي، المتون، الخطة، القراءات …
// his Back takes one step at a time: the explanation over a mistake, a question that is being asked («لا»), a list opened inside «أخطائي»
const inner=d=>{ const z=d.querySelector('.npf [data-n=pfx]')||d.querySelector('[data-n=zyes]~[data-n=toold],#mkNo,.nky .on[data-v=peek],.nky .on[data-v=others]'); if(z) return z; const q=[...d.querySelectorAll('.qirL .qgr.one>.qd[open]')].pop(); return q?{click(){ q.open=false; }}:[...d.querySelectorAll('button')].find(x=>/^(رجوع|→ |‹ كل )/.test(x.textContent.trim())&&!x.closest('[hidden]')&&x.getClientRects().length)||d.querySelector('#hmBody.one>.hmSec[open]>summary,.fw .one>.hpS[open]>summary'); };
// words written in a form of the window and not saved yet
const typed=d=>{ const t=d._w; return !!t&&t.isConnected&&t.getClientRects().length>0&&(t.type==='checkbox'||String(t.value).trim()!==''); };
function watchD(d){ const shut=()=>{ const k=inner(d); if(k){ k.click(); if(d.open){ Win.add(d,shut); return; } } if(d.dispatchEvent(new Event('cancel',{cancelable:true}))){ const s=d._set&&d.open; d.close(); if(s&&!TD0.open){ Win.gone(d); TD0.showModal(); home(); } } else Win.add(d,shut); };   // a window with steps inside it (المكتبة الوقفية) goes one step back first
  if(!d._bk){ d._bk=1; d.addEventListener('close',()=>Win.gone(d));
    // Escape, and Back where the browser itself turns it into a close request, go the same way as Back above
    d.addEventListener('cancel',e=>{ if(e.target!==d||!e.isTrusted||e.defaultPrevented) return; e.preventDefault(); e.stopImmediatePropagation(); shut(); });
    // a touch above a window closes it, every window alike, unless words written in it are not saved yet; the touch must begin and end outside, so a finger that slides out of a list closes nothing
    let out=false; const off=e=>{ if(e.target!==d) return false; const r=d.getBoundingClientRect(); return e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right; };
    d.addEventListener('pointerdown',e=>{ out=off(e); }); d.addEventListener('click',e=>{ if(out&&d.open&&off(e)&&!typed(d)) d.close(); out=false; });
    d.addEventListener('input',e=>{ if(e.target.matches('textarea,input[type=text]:not(#pgN),label.f input,.hpf input,.hpf select,.hmForm input,.hmForm select,.hsA input')) d._w=e.target; }); }
  Win.add(d,shut); }
const BOX=[['dmD','dmX',e=>e.classList.contains('on')],['dmM','',e=>!e.hidden],['lbD','lbX',e=>e.classList.contains('on')],['mrD','mrX',e=>e.classList.contains('on')],['gbub','',e=>!e.hidden],['mpick','',e=>!e.hidden],
  // what runs over the page: Back stops it before it leaves the program (1: under any window that is open, so the window closes first and the sound goes on)
  ['tsbar','[data-ts=end]',e=>!e.hidden,1],['lsbar','#lsX',e=>!e.hidden,1],['fwBar','#fwX',e=>!e.hidden,1],['fab','fab',e=>e.classList.contains('on')&&($('tsbar')||{hidden:true}).hidden,1]];
const box=()=>{ for(const [id,x,on,low] of BOX){ const e=$(id); if(!e||e._bk) continue; e._bk=1; const shut=()=>{ const b=x&&($(x)||e.querySelector(x)); if(b) b.click(); else e.hidden=true; }, see=()=>on(e)?Win.add(e,shut,low):Win.gone(e); new MutationObserver(see).observe(e,{attributes:true,attributeFilter:['class','hidden']}); see(); } };
new MutationObserver(box).observe(B,{childList:true}); box(); settle();
})();
