/* What the program does on each phone (his asks Dec 24: «كيف يشتغل البرنامج مع اللي موبايله ضعيف…», «لو هيأثر على الجودة والدقة والصحة والسرعة
   عرف صاحب الموبايل», «جرب البرنامج في أعلى حاجة وأحدث موبايل»).
   1. «اختبر هاتفك»: one press measures, on the phone itself, what the reader will meet: the engine's speed against real time, how long after a word
      its correction comes, and the memory it takes. The sound is a sheikh's own two ayat fed to the same path as the microphone's, at the pace they
      were recited; nothing is played aloud, nothing is recorded and nothing is sent.
   2. The way of working («وضع التسميع»), chosen by what the phone was measured to do, and by hand in the settings:
        live   the correction comes while he reads (a phone at least twice as fast as the reading)
        after  the same engine and the same judgement, shown when he stops: the sound is kept whole and the engine catches up with it
        light  no engine: the mushaf, the hidden text, the sheikhs, and his own voice to compare by ear
      Before a way that costs him anything is used the first time, a sheet says what it costs, and he chooses.
   3. feeder(): the sound waits in line when the engine is behind, so none of it is ever dropped or jumped over.
   The page gives window.MusEng (index.html, beside runModel). Test hooks: ?phone=1 opens the check; ?slow=0.7 makes the engine that slow;
   ?noeng=1 as if it cannot run; ?mode=live|after|light. */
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
  o.os=m?m[1]:''; o.model=m&&m[2]&&m[2]!=='K'?m[2]:''; o.chrome=(/Chrome\/(\d+)/.exec(o.ua)||[])[1]||''; o.app=!!window.MusahhihLib; try{ const b=+(o.app&&MusahhihLib.free?MusahhihLib.free():-1); if(b>0) o.room=b; }catch(e){}
  try{ const h=await navigator.userAgentData.getHighEntropyValues(['model','platformVersion']); if(h.model) o.model=h.model; if(h.platformVersion&&/android/i.test(navigator.userAgentData.platform||'')) o.os=h.platformVersion.replace(/(\.0)+$/,''); }catch(e){}
  try{ const e=await navigator.storage.estimate(); o.free=e.quota-e.usage; o.used=e.usage; }catch(e){} return o; }

// the engine alone: windows as long as the ones the listener hears, one after another
async function speed(E,say){ const out=[]; for(const s of [3,6,6,6,10]){ const T=s*100+60, d=new Float32Array(80*T); for(let i=0;i<d.length;i++) d[i]=((i*7919)%1000)/1000-0.5; const t=performance.now(); await E.run(d,T); out.push([s,(performance.now()-t)/1000]); say(); } out.shift(); return out.reduce((a,x)=>a+x[1],0)/out.reduce((a,x)=>a+x[0],0); }

// the live path: the two ayat arrive piece by piece at their own pace, exactly as from the microphone
async function listen(E,say){ const D=E.D(), A=AYAT.map(k=>E.ayah(k)), X=[]; for(const a of A) X.push((await E.sheikh(a,WHO)).x);
  const gap=Math.round(0.5*SR), n=X.reduce((s,x)=>s+x.length+gap,0)+SR, all=new Float32Array(n), at=[]; { let p=0; for(const x of X){ at.push(p); all.set(x,p); p+=x.length+gap; } }
  const L=E.locator(), prior=L.ayat.indexOf(A[0]), Eng=window.Engine; let tr;
  const O={ayat:L.ayat,vocab:D.vocab,run:E.run,locator:L.loc,prior,isti:L.isti,basm:L.basm}; tr=new Eng.Tracker(O); const fd=feeder(tr); if(strong()) await E.two();
  const seen={}, looks=[], errs={}; let t0=performance.now(), fed=0, stop=false, look=Promise.resolve(); const now=()=>(performance.now()-t0)/1000;
  const feed=setInterval(()=>{ const to=Math.min(n,Math.floor(now()*SR/2048)*2048); while(fed<to){ const e=Math.min(n,fed+2048); fd.push(all.subarray(fed,e)); fed=e; } say(Math.min(1,fed/n)); },60);
  try{ while(!stop){ const e0=tr.stream.end, r=await tr.step(false), t=now(); fd.seen(r,e0);
      for(const e of r.events){ const a=e.ai!=null&&L.ayat[e.ai], k=a?a.s+':'+a.a:''; if(e.t==='ayah'&&a&&a.s>0){ (seen[k]=seen[k]||[]).push([a.u.length,t]); const q=performance.now(); if(e.audio) look=look.then(async()=>{ try{ errs[k]=(Eng.look?await Eng.look(a,e.g0||0,e.audio,E.look,D.vocab,false,e.read):await Eng.secondHearing(a,e.g0||0,e.audio,await Eng.inferLong(e.audio,E.run),E.run,D.vocab))||[]; }catch(x){ console.warn(x); } looks.push((performance.now()-q)/1000); }); } }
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

function plan(r){ return NAMES[r.rtf?choose(r.rate||r.rtf):'light']; }
function table(r){ const d=r.dev, row=(a,b)=>b?'<div class="phr"><span>'+a+'</span><b>'+b+'</b></div>':''; const f=1/r.rtf, ok=r.live&&r.live.judged;
  const head=!r.rtf?'لم يعمل محرّك السماع على هذا الهاتف':r.live&&ok&&r.live.late<=1.6?'هاتفك يشغّل البرنامج كاملًا وبأسرع أداء':r.rtf<0.7?'هاتفك يشغّل البرنامج كاملًا':'هاتفك أبطأ من سرعة القراءة';
  return '<div class="phh">'+head+'</div>'
   +(r.rtf?row('سرعة المحرك','أسرع من الصوت '+cnt(Math.max(1,Math.round(f)),'مرة واحدة','مرتين','مرات','مرة')):row('السبب',esc(r.err||'')))
   +(ok?row('يظهر التصحيح بعد نطق الكلمة بـ',sec(r.live.late))+row('وأبطأ الكلمات بعد',sec(r.live.slow))+row('الحكم الأخير بعد ختام الآية',sec(r.live.look))+(r.riw==='hafs'?row('كلمات الشيخ التي حُكم بصحتها',AR(r.live.right)+' من '+AR(r.live.words)):''):r.rtf?row('التصحيح المباشر',esc(r.liveErr||'لم يُقَس')):'')
   +(r.open?row('فتح المحرك',sec(r.open)):'')+(r.mem?row('ذاكرة المحرك',mb(r.mem)):'')
   +row('ذاكرة الهاتف',d.ram?(d.ram>=8?AR(d.ram)+' غيغابايت أو أكثر':d.ram<1?mb(d.ram*1073741824):AR(d.ram)+' غيغابايت تقريبًا'):'')
   +row('المساحة المتاحة في الهاتف',d.room?big(d.room):'')
   +row('الهاتف',esc([d.model,d.os?'أندرويد '+AR(d.os):'',d.cores?cnt(d.cores,'معالج واحد','معالجان','معالجات','معالجًا'):''].filter(Boolean).join('، ')))
   +row(d.app?'التطبيق والمتصفح':'المتصفح',(d.app?'تطبيق أندرويد، ':'')+(d.chrome?'كروم '+AR(d.chrome):'غير معروف'))
   +row('الوضع المختار',esc(plan(r)[0])); }
// ---------- the way of working ----------
const Q=new URLSearchParams(location.search), LSg=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, LSs=(k,v)=>{ try{ v==null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){} };
const NAMES={live:['الكامل، يصحّح وأنت تقرأ','يظهر الخطأ عند تمام الآية'],after:['بعد القراءة','يظهر التصحيح حين تقف، وبالدقة نفسها'],light:['الخفيف، بلا تصحيح','تسمع نفسك والشيخ، وتقارن بأذنك']};
// seconds of work for one second of sound: measured on every use of the engine, kept for the next opening
let RATE=+LSg('mus.rate')||0, seenN=0; const LIVE_MAX=0.36;   // following him and judging each ayah whole cost about 3 seconds of listening for a second read (pace.js, Dec 24: 34 ayat, 16 minutes): above this the phone falls further and further behind
function used(ms,T){ const x=ms/(T*10); if(!(x>0)||T<150) return; seenN++; RATE=RATE?RATE*0.8+x*0.2:x; if(seenN===3||seenN%25===0) LSs('mus.rate',RATE.toFixed(3)); }
const wish=()=>Q.get('mode')||LSg('mus.mode')||'auto';
function choose(rate){ const w=wish(); return w!=='auto'&&NAMES[w]?w:auto(rate||RATE); }
const lim=()=>navigator.deviceMemory<=2||Q.get('little')==='1'?0.22:LIVE_MAX;   // where memory is short the speed comes and goes (Android 12 with 2 GB: 0.3 at the end, words 24 s late before it)
const auto=r=>r>(LSg('mus.auto')==='after'?lim()-0.06:lim())?'after':'live';   // a phone at the border does not change its way from one day to the next
// a phone with little memory: the engine (about 110 MB) is opened when he recites and closed when he has finished, not kept open while he reads the mushaf
const little=()=>(navigator.deviceMemory&&navigator.deviceMemory<=2)||Q.get('little')==='1'||wish()==='light';
// little room in the store: the whole mushaf is not saved by itself; what he opens is saved, and the rest when he asks
let ROOM=null; (async()=>{ try{ const e=await navigator.storage.estimate(); ROOM=(e.quota-e.usage)/1048576; }catch(e){} try{ const b=+(window.MusahhihLib&&MusahhihLib.free?MusahhihLib.free():-1); if(b>0) ROOM=b/1048576; }catch(e){} })();   // a browser does not say how full the phone is; the app does
const leanOf=c=>(LSg('mus.lean')||'').includes(c);   // what he freed himself is not brought back by itself (masaha.js)
const tight=()=>leanOf('m')||ROOM!=null&&ROOM<300&&LSg('mus.saveAll')!=='1';
// what one minute of reading asks him to wait once he stops: about 2.4 seconds of listening for each second read (session.js at 0.7 and 1.3: 38 and 136 s a minute), less what was done while he read
const waitFor=r=>Math.max(5,Math.round((2.4*r-0.95)*60/5)*5);
const mins=s=>s<50?cnt(s,'ثانية','ثانيتين','ثوانٍ','ثانية'):s<75?'دقيقة':s<100?'دقيقة ونصف':cnt(Math.round(s/60),'دقيقة','دقيقتين','دقائق','دقيقة');
function sheet(title,lines,btns){ return new Promise(res=>{ dlg(); let d=$('phN'); if(!d){ d=document.createElement('dialog'); d.className='idx wd'; d.id='phN'; document.body.appendChild(d); } d.setAttribute('aria-label',title);
    d.innerHTML='<div class="phw"><div class="phh">'+title+'</div>'+lines.map(([a,b])=>'<div class="phl"><b>'+a+'</b><span>'+b+'</span></div>').join('')+'<div class="pha">'+btns.map(([k,t],i)=>'<button class="go'+(i?'':' phmain')+'" data-k="'+k+'">'+t+'</button>').join('')+'</div></div>';
    let done=null; d.onclick=e=>{ const b=e.target.closest('[data-k]'); if(b){ done=b.dataset.k; d.close(); } }; d.onclose=()=>res(done); d.showModal(); }); }
// before a recitation: the way this phone will work, told first where it costs him anything. Answers false when he does not go on
async function before(){ const m=choose(); if(wish()==='auto') LSs('mus.auto',m==='light'?null:m); if(m==='light'){ await light(''); return false; }
  const key='mus.told.'+m; if(m==='live'){ if(RATE<=0.22||LSg(key)) return true;
      const k=await sheet('يتأخر التصحيح قليلًا في هاتفك',[['السرعة','يظهر الخطأ بعد نطق الكلمة بثانية إلى ثلاث ثوانٍ، لأن الهاتف أبطأ من الهواتف الحديثة.'],['الدقة','كاملة، لا ينقص منها شيء.']],[['go','ابدأ التسميع'],['after','أرِني التصحيح بعد أن أقف']]);
      if(!k) return false; LSs(key,'1'); if(k==='after'){ setMode('after'); return before(); } return true; }
  if(LSg(key)) return true; const slow=RATE>LIVE_MAX;
  const k=await sheet(slow?'هاتفك لا يلحق بسرعة القراءة':'التصحيح بعد القراءة',[['متى يظهر الخطأ؟','بعد أن تقف، لا وأنت تقرأ.'],['الانتظار',slow?'كل دقيقة تقرؤها تحتاج بعدها إلى نحو '+mins(waitFor(RATE))+'. فاقرأ مقطعًا قصيرًا ثم قف.':lim()<LIVE_MAX?'ثوانٍ بعد أن تقف، وقد يطول إذا امتلأت ذاكرة الهاتف. فأغلق التطبيقات الأخرى.':'ثوانٍ قليلة بعد أن تقف.'],['الدقة','كاملة، كما في أقوى الهواتف. ولا يضيع شيء من صوتك.'],['إخفاء النص','لا تنكشف الكلمات وأنت تقرأ، بل حين تقف.']],[['go','ابدأ التسميع'],['live',slow?'صحِّح وأنا أقرأ، ولو تأخر':'صحِّح وأنا أقرأ'],['light','بلا تصحيح']]);
  if(!k) return false; if(k!=='go'){ setMode(k); if(k==='live') LSs('mus.told.live','1'); return k==='live'?true:before(); } LSs(key,'1'); return true; }
function setMode(m){ LSs('mus.mode',m==='auto'?null:m); draw(); }
// the engine could not be had or could not run: why, what is left to him, and what he can do
const old=()=>typeof WebAssembly!=='object'||!simd()||Q.get('nosimd')==='1';
async function failed(net){ const why=net?'لم يكتمل تنزيل محرّك السماع. حجمه ١٦ ميغابايت، ويُنزَّل مرة واحدة.':old()?'متصفح هاتفك أقدم من أن يشغّل محرّك السماع. حدِّث «كروم» و«عارض الويب في النظام» من متجر التطبيقات، ثم افتح البرنامج مرة أخرى.':'لم تكفِ ذاكرة الهاتف لتشغيل محرّك السماع. أغلق التطبيقات الأخرى ثم حاول مرة أخرى.';
  const k=await sheet('لا يعمل التصحيح الآن',[['السبب',why],['يبقى لك','المصحف كله، وإخفاء النص، وتلاوات القرّاء، وتسجيل صوتك لتقارنه بالشيخ.'],['ما ينقص','لا يخبرك البرنامج بخطأ التلاوة، فاعرضها على شيخ.']],[['again','حاول مرة أخرى'],['light','سجِّل بلا تصحيح']]);
  if(k==='light') light(''); return k==='again'; }
// a phone whose memory runs out closes the whole page while the engine is being opened (seen Dec 24, Android 12 with 2 GB): the page would open it again by
// itself and fall again. A mark is left while it opens; a mark found at the next start means it fell: it is then opened only when he asks, after being told
let FELL=+LSg('mus.fell')||0; if(LSg('mus.eopen')||Q.get('fell')==='1'){ LSs('mus.eopen',null); FELL++; LSs('mus.fell',FELL); }
let OPN=0; document.addEventListener('visibilitychange',()=>{ if(OPN) LSs('mus.eopen',document.hidden?null:'1'); });   // closed by his own hand while the engine was opening: the phone's memory is not to blame
function opening(st){ OPN=st==='begin'?1:0; if(st==='begin') LSs('mus.eopen',document.hidden?null:'1'); else { LSs('mus.eopen',null); if(st==='ok'&&FELL){ FELL=0; LSs('mus.fell',null); } } }
addEventListener('pagehide',()=>LSs('mus.eopen',null));
async function fellOk(){ if(!FELL) return true; const k=await sheet('أغلق الهاتف البرنامج حين فُتح محرّك السماع',[['السبب','لم تكفِ ذاكرة الهاتف.'],['ما يفيد','أغلق التطبيقات الأخرى، ثم حاول مرة أخرى. وقد يُغلق البرنامج ثانية.'],['بلا تصحيح','يبقى لك المصحف كله وتلاوات القرّاء، وتسجيل صوتك لتقارنه بالشيخ. ولا يخبرك البرنامج بالخطأ.']],[['again','حاول مرة أخرى'],['light','سجِّل بلا تصحيح']]); if(k==='light') light(''); return k==='again'; }
// at opening: '' the engine is brought and opened now, 'lazy' it is on the phone and opens when he recites, 'wait' it is not brought before he asks
const metered=()=>{ const c=navigator.connection; return Q.get('cell')==='1'||!!(c&&(c.saveData||c.type==='cellular')); };
async function later(has){ if(old()||wish()==='light') return 'wait'; const h=await has('model-int8')||await has('model'); return h?(little()||FELL?'lazy':''):metered()?'wait':''; }
async function fetchOk(has){ if(old()||!metered()||await has('model-int8')||await has('model')) return true;
  const k=await sheet('يحتاج التصحيح إلى تنزيل محرّك السماع',[['الحجم','١٦ ميغابايت، مرة واحدة. وأنت الآن على بيانات الجوال.'],['بعدها','يعمل التصحيح دون إنترنت.']],[['go','نزّله الآن'],['wait','لاحقًا على شبكة لاسلكية'],['light','سجِّل بلا تصحيح']]); if(k==='light') light(''); return k==='go'; }
// the phone's store is full or nearly so: what is saved and what is not is said, and he chooses
let TOLDF=false; function full(eng){ if(TOLDF) return; TOLDF=true; note(eng==='prog'?'لا تتسع ذاكرة الهاتف لحفظ البرنامج، فلا يفتح دون إنترنت. أفرغ فيها نحو ٣٥ ميغابايت، ثم افتحه من جديد.':eng?'لا تتسع ذاكرة الهاتف لحفظ محرّك السماع، فسيُنزَّل كل مرة. احذف ما لا تحتاجه ليُحفظ.':'امتلأت ذاكرة الهاتف، فلم تُحفظ بقية صفحات المصحف. ما لم يُحفظ يُفتح بالإنترنت.',9000); }
// known beforehand only in the app: the whole mushaf (about 50 MB) is not put on a nearly full phone without asking
function askRoom(){ if(!tight()||leanOf('m')||LSg('mus.saveAll')) return; clearTimeout(stripT); strip('<span class="pht">المساحة الباقية في هاتفك قليلة. أأحفظ المصحف كله للعمل دون إنترنت؟ يحتاج نحو ٥٠ ميغابايت.</span><div class="phbtn"><button class="go phmain" data-r="1">احفظه كله</button><button class="go" data-r="0">ما أفتحه فقط</button></div>');
  W.onclick=e=>{ const b=e.target.closest('[data-r]'); if(!b) return; LSs('mus.saveAll',b.dataset.r); strip(''); W.onclick=null; }; }
setTimeout(()=>{ if(!(window.MusEng&&MusEng.info().live)) askRoom(); },12000);
// a phone short of memory or of room keeps the program's large files pressed (sw.js): less room, and a moment more when one is opened
setTimeout(()=>{ const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(c&&(little()||leanOf('m')||ROOM!=null&&ROOM<600)) c.postMessage({t:'pack'}); },20000);
// two engines: only a phone with room and speed to spare
const strong=()=>Q.get('ear2')?Q.get('ear2')==='1':(navigator.hardwareConcurrency||0)>=6&&(navigator.deviceMemory||0)>=8&&RATE>0&&RATE<0.3;
// he reads faster than the phone follows: said once
function behind(L){ if(L.warn) return; const b=L.fd.back; if(!L.quiet&&b>10){ L.warn=1; note('تأخّر التصحيح عن قراءتك، ولن يضيع منها شيء. تمهّل، أو قف ليلحق بك.',6000); } else if(L.quiet&&b*RATE>420){ L.warn=1; note('قرأتَ قدرًا كبيرًا. قف الآن ليصحّحه الهاتف، ثم أكمل.',9000); } }
const simd=()=>{ try{ return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])); }catch(e){ return false; } };

// ---------- the sound in line ----------
// The listener follows a phone that keeps up as before: every piece goes in at once. When it is behind, the sound waits here (two bytes a sample,
// about 2 MB a minute) and goes in a stretch at a time, so its window never jumps over what it has not heard.
function feeder(tr,quiet){ const STEP=(quiet?6:4)*SR; let q=[], n=0, end=0, over=false; const S=tr.stream; const put=x=>{ tr.push(x); };
  const f={ get left(){ return n; }, get back(){ return (n+Math.max(0,S.end-end))/SR; },
    push(y){ if(!n&&S.end+y.length<=end+STEP+SR){ put(y); return; } const k=new Int16Array(y.length); for(let i=0;i<y.length;i++){ const v=y[i]; k[i]=v>=1?32767:v<=-1?-32768:Math.round(v*32767); } q.push(k); n+=k.length; f.pour(); },
    pour(){ while(q.length&&S.end+q[0].length<=end+STEP){ const k=q.shift(), y=new Float32Array(k.length); for(let i=0;i<k.length;i++) y[i]=k[i]/32767; n-=k.length; put(y); } if(q.length&&S.end<end+0.05*SR){ const k=q.shift(), y=Float32Array.from(k,v=>v/32767); n-=k.length; put(y); } },
    seen(r,e0){ end=Math.max(end,r&&r.audioEnd!=null?Math.round(r.audioEnd*SR):e0); f.pour(); } };   // e0: where the sound ended when a step with nothing to hear began
  return f; }

// ---------- while he reads with the correction to come after, and while the engine catches up ----------
let W=null; function strip(h){ if(!W){ dlg(); W=document.createElement('div'); W.id='phW'; W.setAttribute('role','status'); document.body.appendChild(W); } W.innerHTML=h; W.hidden=!h; W.classList.remove('one'); }
let stripT=0; const note=(t,ms)=>{ clearTimeout(stripT); strip('<span>'+t+'</span>'); if(ms) stripT=setTimeout(()=>strip(''),ms); };
function progress(done,all,onStop){ clearTimeout(stripT); const p=all>0?Math.max(0,Math.min(1,done/all)):0, rest=Math.round((all-done)*Math.max(RATE,0.02)); if(!W||W.hidden||!W.querySelector('.phb')) { strip('<span class="pht"></span><div class="phb"><i></i></div><button class="go">اكتفِ بما صُحِّح</button>'); }
  W.querySelector('button').onclick=onStop; W.querySelector('.pht').textContent='أُصحّح ما قرأته'+(rest>=5?'، وبقي نحو '+mins(Math.ceil(rest/5)*5):'')+'…'; W.querySelector('.phb i').style.width=Math.round(p*100)+'%'; }

function part(){ Nat.part('هذا ما صُحِّح قبل أن تكتفي، وبقية قراءتك لم تُصحَّح.'); }

// ---------- without the engine: he hears himself, then the sheikh ----------
let MR=null, MY=null, MYU=''; async function light(why){ let go=0; const c=window.MushafCtx, a=c&&c.ayahsOfPage(c.page()).find(x=>x.s>0); dlg();
  if(why!=null&&!LSg('mus.told.light')){ const k=await sheet('التسميع بلا تصحيح',[['ما يعمل','تسجِّل صوتك، ثم تسمعه وتسمع الشيخ في الآيات نفسها.'],['ما ينقص','لا يخبرك البرنامج بالخطأ، فقارن بأذنك، واعرض قراءتك على شيخ.']],[['go','سجِّل قراءتي'],['modes','غيِّر الوضع']]); if(k==='modes'){ openModes(); return; } if(!k) return; LSs('mus.told.light','1'); go=1; }
  const say=t=>note(t,5000);
  const draw2=()=>{ const on=!!MR; strip('<span class="pht">'+(on?'أسجّل قراءتك…':MY?'سُجِّلت قراءتك. قارنها بالشيخ.':'تسميع بلا تصحيح')+'</span><div class="phbtn">'+(on?'<button class="go phmain" data-l="stop">أوقف التسجيل</button>':'<button class="go phmain" data-l="rec">'+(MY?'سجِّل من جديد':'سجِّل قراءتي')+'</button>'+(MY?'<button class="go" data-l="me">اسمع نفسك</button>':'')+'<button class="go" data-l="sh">اسمع الشيخ</button><button class="go" data-l="modes">الوضع</button><button class="go" data-l="x">إغلاق</button>')+'</div>'); W.classList.toggle('one',on); };
  W&&(W.onclick=null); draw2(); W.onclick=async e=>{ const b=e.target.closest('[data-l]'); if(!b) return; const l=b.dataset.l;
    if(l==='rec'){ let st; if(window.hush) hush('mic'); try{ st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}}); const parts=[]; MR=new MediaRecorder(st,{audioBitsPerSecond:48000}); MR.ondataavailable=x=>{ if(x.data&&x.data.size) parts.push(x.data); }; MR.onstop=()=>{ st.getTracks().forEach(t=>t.stop()); if(MYU) URL.revokeObjectURL(MYU); MY=new Blob(parts,{type:parts[0]?parts[0].type:'audio/webm'}); MYU=URL.createObjectURL(MY); MR=null; draw2(); }; MR.start(1000); }catch(x){ console.warn(x); if(st) st.getTracks().forEach(t=>t.stop()); MR=null; say('لم يُفتح الميكروفون. اسمح للبرنامج باستخدامه من إعدادات الجهاز.'); return; } draw2(); }
    else if(l==='stop'){ try{ MR.stop(); }catch(x){ MR=null; draw2(); } }
    else if(l==='me'){ if(window.hush) hush('cmp'); const au=f0.au||(f0.au=new Audio()); au.src=MYU; au.play().catch(()=>{}); }
    else if(l==='sh'){ if(f0.au) f0.au.pause(); if(window.Adawat){ const x=c.ayahsOfPage(c.page()).find(z=>z.s>0); Adawat.openListen(x||a); } }
    else if(l==='modes'){ strip(''); W.onclick=null; openModes(); } else { strip(''); W.onclick=null; if(f0.au) f0.au.pause(); } }; if(go) W.querySelector('[data-l=rec]').click(); }
const f0={};

// ---------- the choice, always at hand: الإعدادات ← إعدادات التسميع ← للهاتف البطيء والمكان الصاخب ----------
function body(nm){ const w=LSg('mus.mode')||'auto';
  const cost={live:RATE>LIVE_MAX?'يتأخر في هاتفك كثيرًا عن قراءتك':RATE>0.22?'يظهر الخطأ بعد تمام الآية بقليل':'يظهر الخطأ عند تمام الآية',after:RATE>LIVE_MAX?'الدقة كاملة، والانتظار نحو '+mins(waitFor(RATE))+' لكل دقيقة':'الدقة كاملة، ويظهر الخطأ حين تقف',light:'لا يخبرك بالخطأ. للهاتف الذي لا يشغّل المحرك'};
  const row=(k,t,x)=>'<label class="phm"><input type="radio" name="'+nm+'" value="'+k+'"'+(w===k?' checked':'')+'><span><b>'+t+'</b><small>'+x+'</small></span></label>';
  return row('auto','تلقائي','يختار البرنامج ما يناسب هاتفك، واختار الآن: '+NAMES[auto(RATE)][0])+['live','after','light'].map(k=>row(k,NAMES[k][0],cost[k])).join('')+(RATE?'<div class="phn">'+(RATE<1?'هاتفك أسرع من الصوت '+cnt(Math.max(1,Math.round(1/RATE)),'مرة واحدة','مرتين','مرات','مرة'):'هاتفك أبطأ من سرعة القراءة')+'.</div>':''); }
let PANEL=null; function draw(){ if(PANEL&&PANEL.isConnected) PANEL.innerHTML=body('phmode'); const d=$('phMB'); if(d) d.innerHTML=body('phmode2'); }
function panel(){ if(PANEL||!$('phModeB')) return; dlg();   /* the rows' own look: without it the choices ran together in one line */ PANEL=$('phModeB'); draw(); }
document.addEventListener('change',e=>{ if(e.target&&/^phmode/.test(e.target.name)){ const v=e.target.value; LSs('mus.told.'+v,null); setMode(v); } });
function openModes(){ dlg(); let d=$('phM'); if(!d){ d=document.createElement('dialog'); d.className='idx wd'; d.id='phM'; d.setAttribute('aria-label','وضع التسميع'); d.innerHTML='<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px;color:var(--green)">وضع التسميع</b><button id="phMX">إغلاق</button></div><div id="phMB" style="padding:6px 14px 14px"></div>'; document.body.appendChild(d); $('phMX').onclick=()=>d.close(); } draw(); d.showModal(); }

function dlg(){ let d=$('phD'); if(d) return d; const st=document.createElement('style'); st.textContent='#phB{padding:6px 14px 12px}#phB .phh{font-size:20px;font-weight:700;color:#1f5f35;text-align:center;line-height:1.5;padding:6px 0 8px}#phB .phr{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:7px 2px;border-top:1px solid #e3ebe5;font-size:16px;line-height:1.5}#phB .phr span{color:#44564b}#phB .phr b{color:#1d3b28;text-align:end}#phB .phn{font-size:15px;color:#44564b;text-align:center;line-height:1.6;padding:8px 0 0}#phB .phb{height:10px;border-radius:5px;background:#e3ebe5;overflow:hidden;margin:14px 0}#phB .phb i{display:block;height:100%;width:0;background:#1f7a45}#phB .pha,#phN .pha{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}#phN .phw{padding:16px 16px 18px}#phN .phh{font-size:21px;font-weight:700;color:#1f5f35;text-align:center;line-height:1.5;margin-bottom:8px}#phN .phl{padding:9px 2px;border-top:1px solid #e3ebe5;font-size:17px;line-height:1.7}#phN .phl b{display:block;color:#1f5f35;font-size:15.5px}#phN .pha button{font-size:17px;min-height:46px;padding:6px 16px}.phmain{background:#1f5f35!important;color:#fff!important;border-color:#1f5f35!important}.phm{display:flex;gap:10px;align-items:flex-start;padding:9px 4px;border-top:1px solid #e3ebe5;cursor:pointer}.phm input{width:20px;height:20px;margin-top:5px;accent-color:#1f5f35;flex:none}.phm b{display:block;font-size:17px;color:#1d3b28}.phm small{display:block;font-size:14.5px;color:#44564b;line-height:1.6}.phn{font-size:14.5px;color:#44564b;text-align:center;padding-top:8px}#phW{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--bbh,96px) + 10px);z-index:62;width:min(94vw,520px);box-sizing:border-box;background:#fff;color:#1f5f35;border:1px solid #cfe3d6;border-radius:14px;padding:9px 14px;font-size:16.5px;font-weight:700;line-height:1.6;text-align:center;box-shadow:0 3px 14px rgba(0,0,0,.12)}#phW[hidden]{display:none}#phW .phb{height:8px;border-radius:4px;background:#e3ebe5;overflow:hidden;margin:7px 0}#phW .phb i{display:block;height:100%;width:0;background:#1f7a45}#phW .pht{display:block}#phW.one:not([hidden]){display:flex;align-items:center;justify-content:space-between;padding:5px 14px}#phW.one .phbtn{margin:0}#phW button{font-size:15.5px;min-height:42px;padding:4px 12px}#phW .phbtn{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}'; document.head.appendChild(st);
  d=document.createElement('dialog'); d.className='idx wd'; d.id='phD'; d.setAttribute('aria-label','اختبر هاتفك'); d.innerHTML='<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px;color:var(--green)">اختبر هاتفك</b><button id="phX">إغلاق</button></div><div id="phB" aria-live="polite"></div>'; document.body.appendChild(d); $('phX').onclick=()=>d.close(); return d; }
async function run(){ if(busy) return; const E=window.MusEng, B=$('phB'); busy=true; const r={at:Date.now()}; let pct=0;
  const say=(t,p)=>{ pct=Math.max(pct,p); if(!B.querySelector('.phb')) B.innerHTML='<div class="phh"></div><div class="phb"><i></i></div><div class="phn">يستغرق نصف دقيقة تقريبًا. أبقِ الشاشة مفتوحة.</div>'; B.querySelector('.phh').textContent=t; B.querySelector('.phb i').style.width=Math.round(pct*100)+'%'; };
  try{ say('أجهّز محرّك السماع…',0.03); r.dev=await device();
    if(E.info().live){ B.innerHTML='<div class="phh">أوقف التسميع أولًا، ثم اختبر الهاتف.</div>'; return; }
    await E.start(); const i=E.info(); if(!i.ready){ r.err=i.net?'لم يكتمل تنزيل المحرك. تأكَّد من الاتصال بالإنترنت.':'لم يستطع المتصفح تشغيله'; }
    else { let k=0; say('أقيس سرعة المحرك…',0.1); r.rtf=await speed(E,()=>say('أقيس سرعة المحرك…',0.1+0.04*++k));
      if(r.rtf<2.5) try{ say('أقيس التصحيح على تلاوة الشيخ الحصري…',0.32); r.live=await listen(E,p=>say('أقيس التصحيح على تلاوة الشيخ الحصري…',0.32+0.6*p)); }catch(e){ r.liveErr=navigator.onLine?'لم يُقَس، إذ لم تصل تلاوة الشيخ':'يعمل، وقياس سرعته يحتاج إلى الإنترنت'; console.warn(e); }
      const j=E.info(); r.open=j.open; r.mem=j.mem; r.riw=j.riw; r.rate=RATE; }
    LAST=r; try{ localStorage.setItem('mus.phone',JSON.stringify({at:r.at,rtf:r.rtf,open:r.open,mem:r.mem,live:r.live,v:1})); }catch(e){}
    B.innerHTML=table(r)+'<div class="phn">لم يُرسَل شيء من هاتفك. صوِّر هذه الشاشة.</div><div class="pha"><button class="go" id="phR">أعد الاختبار</button></div>'; $('phR').onclick=run;
  }catch(e){ console.warn(e); B.innerHTML='<div class="phh">لم يكتمل الاختبار</div><div class="phn">'+esc(String(e&&e.message||e))+'</div><div class="pha"><button class="go" id="phR">أعد الاختبار</button></div>'; $('phR').onclick=run; }
  finally{ busy=false; draw(); } }
function open(){ const d=dlg(); if(!d.open) d.showModal(); return run(); }
function button(){ const g=document.querySelector('#toolsD .tgrid'); if(!g||$('phBtn')) return; const b=document.createElement('button'); b.id='phBtn'; b.type='button'; b.textContent='اختبر هاتفك'; b.onclick=()=>setTimeout(open,30); g.appendChild(b); panel(); }
window.Phone={metered,opening,fellOk,later,fetchOk,old,full,strong,behind,open,last:()=>LAST,mode:()=>choose(),before,failed,feeder,used,rate:()=>RATE,little,tight,saveAll(){ LSs('mus.saveAll','1'); },note,progress,clear:()=>{ clearTimeout(stripT); strip(''); },part,openModes,light,slow:+Q.get('slow')||0,none:Q.get('noeng')==='1'};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',button); else button();
if(/[?&]phone=1/.test(location.search)) addEventListener('load',()=>{ let n=0; const t=setInterval(()=>{ if((window.MusEng&&MusEng.D())||++n>200){ clearInterval(t); open(); } },150); });
})();
