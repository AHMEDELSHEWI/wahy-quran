/* «اختبر هاتفك» (his ask Dec 24: «معايا جرب البرنامج في أعلى حاجة وأحدث موبايل واسرع جهاز واعلى ذاكرة»): one press measures, on the phone
   itself, what the reader will meet: the engine's speed against real time, how long after a word its correction comes, and the memory it takes.
   The sound is a sheikh's own two ayat fed to the same path as the microphone's, at the pace they were recited; nothing is played aloud,
   nothing is recorded and nothing is sent. The page gives window.MusEng (index.html, beside runModel).
   Test hook: ?phone=1 opens it by itself. */
(function(){
'use strict';
const $=id=>document.getElementById(id), AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]).replace('.','٫'), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SR=16000, wait=ms=>new Promise(r=>setTimeout(r,ms)), med=a=>{ const b=a.slice().sort((x,y)=>x-y); return b.length?b[b.length>>1]:NaN; }, top9=a=>{ const b=a.slice().sort((x,y)=>x-y); return b.length?b[Math.min(b.length-1,Math.floor(b.length*0.9))]:NaN; };
const WHO='Husary_64kbps', AYAT=['67:1','67:2'];
let busy=false, LAST=null;
// arabic counted nouns: 1, 2, 3-10, then the rest
const cnt=(n,one,two,few,many)=>n===1?one:n===2?two:AR(n)+' '+(n>=3&&n<=10?few:many);
const sec=x=>{ const v=Math.round(x*10)/10; return v===1?'ثانية واحدة':v===2?'ثانيتان':AR(v.toFixed(1).replace(/\.0$/,''))+' '+(Number.isInteger(v)&&v>=3&&v<=10?'ثوانٍ':'ثانية'); };
const mb=b=>AR(Math.round(b/1048576))+' ميغابايت', big=b=>b>=1073741824?AR((b/1073741824).toFixed(1).replace(/\.0$/,''))+' غيغابايت':mb(b);

async function device(){ const o={cores:navigator.hardwareConcurrency||0,ram:navigator.deviceMemory||0,ua:navigator.userAgent}; let m=/Android ([\d.]+)(?:; ([^;)]+?))?(?: Build|\))/.exec(o.ua);
  o.os=m?m[1]:''; o.model=m&&m[2]&&m[2]!=='K'?m[2]:''; o.chrome=(/Chrome\/(\d+)/.exec(o.ua)||[])[1]||''; o.app=!!window.MusahhihLib;
  try{ const h=await navigator.userAgentData.getHighEntropyValues(['model','platformVersion']); if(h.model) o.model=h.model; if(h.platformVersion&&/android/i.test(navigator.userAgentData.platform||'')) o.os=h.platformVersion.replace(/(\.0)+$/,''); }catch(e){}
  try{ const e=await navigator.storage.estimate(); o.free=e.quota-e.usage; o.used=e.usage; }catch(e){} return o; }

// the engine alone: windows as long as the ones the listener hears, one after another
async function speed(E,say){ const out=[]; for(const s of [3,6,6,6,10]){ const T=s*100+60, d=new Float32Array(80*T); for(let i=0;i<d.length;i++) d[i]=((i*7919)%1000)/1000-0.5; const t=performance.now(); await E.run(d,T); out.push([s,(performance.now()-t)/1000]); say(); } out.shift(); return out.reduce((a,x)=>a+x[1],0)/out.reduce((a,x)=>a+x[0],0); }

// the live path: the two ayat arrive piece by piece at their own pace, exactly as from the microphone
async function listen(E,say){ const D=E.D(), A=AYAT.map(k=>E.ayah(k)), X=[]; for(const a of A) X.push((await E.sheikh(a,WHO)).x);
  const gap=Math.round(0.5*SR), n=X.reduce((s,x)=>s+x.length+gap,0)+SR, all=new Float32Array(n), at=[]; { let p=0; for(const x of X){ at.push(p); all.set(x,p); p+=x.length+gap; } }
  const L=E.locator(), prior=L.ayat.indexOf(A[0]), Eng=window.Engine; let tr;
  const O={ayat:L.ayat,vocab:D.vocab,run:E.run,locator:L.loc,prior,isti:L.isti,basm:L.basm}; tr=new Eng.Tracker(O);
  const seen={}, looks=[], errs={}; let t0=performance.now(), fed=0, stop=false, look=Promise.resolve(); const now=()=>(performance.now()-t0)/1000;
  const feed=setInterval(()=>{ const to=Math.min(n,Math.floor(now()*SR/2048)*2048); while(fed<to){ const e=Math.min(n,fed+2048); tr.push(all.subarray(fed,e)); fed=e; } say(Math.min(1,fed/n)); },60);
  try{ while(!stop){ const r=await tr.step(false), t=now();
      for(const e of r.events){ const a=e.ai!=null&&L.ayat[e.ai], k=a?a.s+':'+a.a:''; if(e.t==='ayah'&&a&&a.s>0){ (seen[k]=seen[k]||[]).push([a.u.length,t]); const q=performance.now(); if(e.audio) look=look.then(async()=>{ try{ errs[k]=(Eng.look?await Eng.look(a,e.g0||0,e.audio,E.run,D.vocab):await Eng.secondHearing(a,e.g0||0,e.audio,await Eng.inferLong(e.audio,E.run),E.run,D.vocab))||[]; }catch(x){ console.warn(x); } looks.push((performance.now()-q)/1000); }); } }
      if(r.mode==='track'&&r.ai>=0&&r.upto!=null){ const a=L.ayat[r.ai], k=a.s+':'+a.a; (seen[k]=seen[k]||[]).push([r.upto,t]); }
      if(t>n/SR+20||(t>n/SR+1&&seen[AYAT[AYAT.length-1]]&&errs[AYAT[AYAT.length-1]])) stop=true;
      await wait(r.ms!=null?20:150); } }finally{ clearInterval(feed); }
  await Promise.race([look,wait(15000)]);
  // when did each word's sound end, and when was the word judged
  const late=[]; let words=0, right=0, judged=0;
  for(let i=0;i<A.length;i++){ const a=A[i], k=AYAT[i], S=seen[k]||[], o=await Eng.inferLong(X[i],E.run), tm=Eng.timing(a,o.lp,o.T,o.V,D.vocab), W=a.u.split(' ').length, end=Array(W).fill(null); words+=W;
    if(tm) tm.groups.forEach((g,j)=>{ const f=tm.onset(j); if(f<0) return; let w=0; const c=a.m[tm.gStart[j]]; for(let x=0;x<c;x++) if(a.u[x]===' ') w++; end[w]=(f+tm.dur(j))*0.02-0.4; });
    let c=0; a.u.split(' ').forEach((w,j)=>{ c+=w.length; const s=S.find(z=>z[0]>=c); if(s){ judged++; if(end[j]!=null) late.push(Math.max(0,s[1]-(at[i]/SR+end[j]))); if(!(errs[k]||[]).some(e=>e.sev==='red'&&e.uth&&e.uth[0]<c&&e.uth[1]>c-w.length)) right++; } c++; }); }
  return {late:med(late),slow:top9(late),look:med(looks),words,judged,right}; }

function plan(r){ return window.Phone.mode?window.Phone.mode(r):{name:'الكامل: الاستماع والتصحيح في أثناء القراءة'}; }
function table(r){ const d=r.dev, row=(a,b)=>b?'<div class="phr"><span>'+a+'</span><b>'+b+'</b></div>':''; const f=1/r.rtf, ok=r.live&&r.live.judged;
  const head=!r.rtf?'لم يعمل محرّك السماع على هذا الهاتف':r.live&&ok&&r.live.late<=1.6?'هاتفك يشغّل البرنامج كاملًا وبأسرع أداء':r.rtf<0.7?'هاتفك يشغّل البرنامج كاملًا':'هاتفك أبطأ من سرعة القراءة';
  return '<div class="phh">'+head+'</div>'
   +(r.rtf?row('سرعة المحرك','أسرع من الصوت '+cnt(Math.max(1,Math.round(f)),'مرة واحدة','مرتين','مرات','مرة')):row('السبب',esc(r.err||'')))
   +(ok?row('يظهر التصحيح بعد نطق الكلمة بـ',sec(r.live.late))+row('وأبطأ الكلمات بعد',sec(r.live.slow))+row('الحكم الأخير بعد ختام الآية',sec(r.live.look))+(r.riw==='hafs'?row('كلمات الشيخ التي حُكم بصحتها',AR(r.live.right)+' من '+AR(r.live.words)):''):r.rtf?row('التصحيح المباشر',esc(r.liveErr||'لم يُقَس')):'')
   +(r.open?row('فتح المحرك',sec(r.open)):'')+(r.mem?row('ذاكرة المحرك',mb(r.mem)):'')
   +row('ذاكرة الهاتف',d.ram?(d.ram>=8?AR(d.ram)+' غيغابايت أو أكثر':d.ram<1?mb(d.ram*1073741824):AR(d.ram)+' غيغابايت تقريبًا'):'')
   +row('المساحة المتاحة للبرنامج',d.free?big(d.free):'')
   +row('الهاتف',esc([d.model,d.os?'أندرويد '+AR(d.os):'',d.cores?cnt(d.cores,'معالج واحد','معالجان','معالجات','معالجًا'):''].filter(Boolean).join('، ')))
   +row(d.app?'التطبيق والمتصفح':'المتصفح',(d.app?'تطبيق أندرويد، ':'')+(d.chrome?'كروم '+AR(d.chrome):'غير معروف'))
   +row('الوضع المختار',esc(plan(r).name)); }
function dlg(){ let d=$('phD'); if(d) return d; const st=document.createElement('style'); st.textContent='#phD{width:min(520px,96vw)}#phB{padding:6px 14px 12px}#phB .phh{font-size:20px;font-weight:700;color:#1f5f35;text-align:center;line-height:1.5;padding:6px 0 8px}#phB .phr{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:7px 2px;border-top:1px solid #e3ebe5;font-size:16px;line-height:1.5}#phB .phr span{color:#44564b}#phB .phr b{color:#1d3b28;text-align:end}#phB .phn{font-size:15px;color:#44564b;text-align:center;line-height:1.6;padding:8px 0 0}#phB .phb{height:10px;border-radius:5px;background:#e3ebe5;overflow:hidden;margin:14px 0}#phB .phb i{display:block;height:100%;width:0;background:#1f7a45}#phB .pha{display:flex;gap:8px;justify-content:center;margin-top:10px}'; document.head.appendChild(st);
  d=document.createElement('dialog'); d.className='idx wd'; d.id='phD'; d.setAttribute('aria-label','اختبر هاتفك'); d.innerHTML='<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px;color:var(--green)">اختبر هاتفك</b><button id="phX">إغلاق</button></div><div id="phB" aria-live="polite"></div>'; document.body.appendChild(d); $('phX').onclick=()=>d.close(); return d; }
async function run(){ if(busy) return; const E=window.MusEng, B=$('phB'); busy=true; const r={at:Date.now()}; let pct=0;
  const say=(t,p)=>{ pct=Math.max(pct,p); if(!B.querySelector('.phb')) B.innerHTML='<div class="phh"></div><div class="phb"><i></i></div><div class="phn">يستغرق نصف دقيقة تقريبًا. أبقِ الشاشة مفتوحة.</div>'; B.querySelector('.phh').textContent=t; B.querySelector('.phb i').style.width=Math.round(pct*100)+'%'; };
  try{ say('أجهّز محرّك السماع…',0.03); r.dev=await device();
    if(E.info().live){ B.innerHTML='<div class="phh">أوقف التسميع أولًا، ثم اختبر الهاتف.</div>'; return; }
    await E.start(); const i=E.info(); if(!i.ready){ r.err=i.net?'لم يكتمل تنزيل المحرك. تأكَّد من الاتصال بالإنترنت.':'لم يستطع المتصفح تشغيله'; }
    else { let k=0; say('أقيس سرعة المحرك…',0.1); r.rtf=await speed(E,()=>say('أقيس سرعة المحرك…',0.1+0.04*++k));
      if(r.rtf<2.5) try{ say('أقيس التصحيح على تلاوة الشيخ الحصري…',0.32); r.live=await listen(E,p=>say('أقيس التصحيح على تلاوة الشيخ الحصري…',0.32+0.6*p)); }catch(e){ r.liveErr=navigator.onLine?'تعذَّر إحضار تلاوة الشيخ':'يحتاج إلى الإنترنت'; console.warn(e); }
      const j=E.info(); r.open=j.open; r.mem=j.mem; r.riw=j.riw; }
    LAST=r; try{ localStorage.setItem('mus.phone',JSON.stringify({at:r.at,rtf:r.rtf,open:r.open,mem:r.mem,live:r.live,v:1})); }catch(e){}
    B.innerHTML=table(r)+'<div class="phn">لم يُرسَل شيء من هاتفك. صوِّر هذه الشاشة.</div><div class="pha"><button class="go" id="phR">أعد الاختبار</button></div>'; $('phR').onclick=run;
  }catch(e){ console.warn(e); B.innerHTML='<div class="phh">لم يكتمل الاختبار</div><div class="phn">'+esc(String(e&&e.message||e))+'</div><div class="pha"><button class="go" id="phR">أعد الاختبار</button></div>'; $('phR').onclick=run; }
  finally{ busy=false; } }
function open(){ const d=dlg(); if(!d.open) d.showModal(); return run(); }
function button(){ const g=document.querySelector('#toolsD .tgrid'); if(!g||$('phBtn')) return; const b=document.createElement('button'); b.id='phBtn'; b.type='button'; b.textContent='اختبر هاتفك'; b.onclick=()=>setTimeout(open,30); g.appendChild(b); }
window.Phone=Object.assign(window.Phone||{},{open,last:()=>LAST});
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',button); else button();
if(/[?&]phone=1/.test(location.search)) addEventListener('load',()=>{ let n=0; const t=setInterval(()=>{ if((window.MusEng&&MusEng.D())||++n>200){ clearInterval(t); open(); } },150); });
})();
