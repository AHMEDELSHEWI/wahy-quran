/* «اسمع الشرح»: a small sign that explains a screen aloud in the phone's own Arabic voice (his ask Dec 25 2026: «مش فاهم دي خالص كل الصفحة دي اشرحها لي صوت»).
   Free and on the device: speechSynthesis. Where the phone has no Arabic voice, or the app's web view has none at all, the sign never shows.
   Use: put Sharh.btn('fath') in the screen; T.fath = [[selector of what is being explained, or '', the sentence], …]. What is explained is ringed while it is said.
   No word of the Quran is ever given to this voice. */
(()=>{ 'use strict'; const Y=window.speechSynthesis, T={
  fath:[['','هذه الشاشة تساعدك على التسميع وحدك، دون أن تلمس الهاتف. وفيها أربعة اختيارات.'],
    ['[data-f=free]','الأول: سَمِّعْ. اقرأ من حفظك، فإن نسيت وسكتَّ، قرأ لك الشيخ الكلمات التالية، ثم تكمل أنت.'],
    ['[data-f=talqin]','الثاني: التلقين. يقرأ الشيخ آية، ثم يسكت لتعيدها بعده. وهو للحفظ الجديد.'],
    ['[data-f=salah]','الثالث: في الصلاة. تُظلم الشاشة، ولا تسمع أي صوت، إلا إذا نسيت فيذكِّرك الشيخ.'],
    ['[data-f=test]','الرابع: الاختبار. يبدأ الشيخ من موضع في المصحف، ثم تكمل أنت من حفظك.'],
    ['.fo','وفي الخيارات: تحدِّد كم ثانية ينتظر الشيخ قبل أن يساعدك، وتختار الشيخ الذي تسمعه.'],
    ['','وفيها علامتان. الأولى: أن يساعدك الشيخ إذا نسيت، في كل تسميع في البرنامج. والثانية: أن تسمع الكلمة الصحيحة إذا أخطأت.']] };
let V=null, CUR=null, run=0; const all=()=>document.querySelectorAll('[data-sharh]');
function find(){ if(!Y) return; const L=(Y.getVoices()||[]).filter(v=>/^ar\b/i.test(String(v.lang).replace('_','-'))); V=L.find(v=>v.localService&&/SA|XA|001|EG/i.test(v.lang))||L.find(v=>v.localService)||L[0]||null; paint(); }
function paint(){ all().forEach(b=>{ b.hidden=!V; const on=CUR===b.dataset.sharh; b.setAttribute('aria-pressed',String(on)); b.innerHTML=(on?Rmz.svg('stop','',20):Rmz.svg('sound',null,24))+'<span>'+(on?'أوقف الشرح':'اسمع الشرح')+'</span>'; }); }
const ring=e=>{ document.querySelectorAll('.shrNow').forEach(x=>x.classList.remove('shrNow')); if(e) e.classList.add('shrNow'); };
function stop(){ if(!CUR) return; run++; CUR=null; ring(); try{ Y.cancel(); }catch(e){} paint(); }
function play(k,box){ stop(); const L=T[k]; if(!L||!V) return; CUR=k; const me=++run; paint(); let i=0; const next=()=>{ if(me!==run) return; if(i>=L.length){ CUR=null; ring(); paint(); return; } const [s,t]=L[i++], u=new SpeechSynthesisUtterance(t); u.voice=V; u.lang=V.lang; u.rate=.95; ring(s&&box.querySelector(s)); u.onend=next; u.onerror=()=>{ if(me===run) stop(); }; play.u=u; Y.speak(u); }; next(); }
function btn(k){ if(!document.getElementById('shrCss')){ const s=document.createElement('style'); s.id='shrCss'; s.textContent='.shrB{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;min-height:44px;margin:0 0 10px;padding:4px 12px;border:1px solid #BFDCF7;border-radius:13px;background:#E7F1FC;color:#154c8a;font:inherit;font-size:17px;font-weight:700}.shrB[hidden]{display:none!important}.shrB[aria-pressed=true]{background:#1B62B0;color:#fff;border-color:#1B62B0}.shrNow{outline:3px solid #F6B838!important;outline-offset:1px}'; document.head.append(s); }
  if(!V) find(); setTimeout(find,0); return '<button type="button" class="shrB" data-sharh="'+k+'" hidden></button>'; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-sharh]'); if(b){ if(CUR===b.dataset.sharh) stop(); else play(b.dataset.sharh,b.parentNode); } else if(CUR&&e.target.closest&&e.target.closest('dialog button')) stop(); });
document.addEventListener('close',stop,true); document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
if(Y){ try{ Y.addEventListener('voiceschanged',find); }catch(e){ Y.onvoiceschanged=find; } find(); }
window.Sharh={btn,stop,on:()=>!!CUR,has:()=>!!V}; })();
