/* «تحديث البرنامج أوتوماتيك … وتيجي رسالة ان فيه تحديث جديد» «في أول ما تفتح البرنامج» (his ask, Dec 25 2026).
   The page's own files renew themselves (sw.js). This file says it at opening, in the 44 px strip at the bottom where the slider stands, so nothing
   lies over the mushaf: first one sentence of what is new (data/jadid.json, "news": the last one, shown once, gone at a touch), then, in the
   Android app, a newer app with «ثبِّت الآن». From Android 12 on the app of build 37 or later installs without a question, by the button or by itself
   some minutes after he left the program (Quiet.java); an older app has Android ask once. «لاحقًا» keeps it quiet for three days.
   Whoever publishes a change he would notice puts one short sentence at the end of "news" in data/jadid.json; "app" there = the newest app's number. */
window.Jadid=(()=>{ const L=window.MusahhihLib||null, HAD=!!(navigator.serviceWorker&&navigator.serviceWorker.controller), DAY=864e5, HOUR=36e5, EVERY=6*HOUR, BYE='يُثبَّت التحديث الآن. إن أُغلق البرنامج فافتحه من جديد.';
  const get=k=>{ try{ return JSON.parse(localStorage.getItem('mus.jd.'+k)); }catch(e){ return null; } }, set=(k,v)=>{ try{ localStorage.setItem('mus.jd.'+k,JSON.stringify(v)); }catch(e){} };
  const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), mine=()=>{ try{ return +L.appVersion()||0; }catch(e){ return 0; } }, quiet=()=>{ try{ return !!L.quietState&&L.quietState()==='yes'; }catch(e){ return false; } };
  let NV=null, APO=0, U=null, W=null, J={}, lines=[], shown='', offerN=0, busy=false, tried=0, tm=0, last='', tw=0, twice=false;
  function box(){ if(W) return W; const st=document.createElement('style'), S='env(safe-area-inset-bottom,0px)';
    st.textContent='#jdW{position:fixed;left:0;right:0;bottom:0;height:calc(44px + '+S+');padding:0 10px '+S+';z-index:26;box-sizing:border-box;background:#fff;color:#17402b;display:none;align-items:center;gap:8px;font-size:16.5px;line-height:1.3;font-weight:600}'
      +'body.ui2.imm.calm:not(.live):not(.lsn):not(.asOn):not(.jamon)>#jdW:not([hidden]){display:flex}#jdW[data-cov]{display:none!important}'
      +'#jdW>span{flex:1;min-width:0;white-space:normal;display:block}#jdW.ln>span{text-align:center;font-size:15.5px}#jdW button{flex:none;height:38px;min-height:0;margin:0;padding:0 14px;border-radius:19px;font-size:16px;font-weight:700;white-space:nowrap;font-family:inherit}#jdW .y{border:0;background:#1f5f35;color:#fff}#jdW .n{border:0;background:none;color:#44564b;padding:0 8px}'
      +'@media(max-width:350px){#jdW{font-size:15px;gap:4px}#jdW button{font-size:15px;padding:0 10px}}'; document.head.append(st);
    W=document.createElement('div'); W.id='jdW'; W.hidden=true; W.setAttribute('role','status'); document.body.append(W); return W; }
  // another line stands in the same place: the strip waits. Looked at only while the strip is up: the rule «body:has(…)» that did this made the browser work out the whole page's styles anew at every word written anywhere, all through a recitation
  let cv=0; const cover=()=>{ const on=['phW','mutbox','micSay','fthB','tilB'].some(i=>{ const e=document.getElementById(i); return e&&!e.hidden; }); if(on) W.dataset.cov='1'; else delete W.dataset.cov; };
  const vis=()=>!!W&&!W.hidden&&W.getClientRects().length>0;
  function hide(){ clearInterval(cv); shown=''; clearTimeout(tm); if(W){ W.hidden=true; W.className=''; W.textContent=''; } }
  function put(kind,text,btns){ box(); shown=kind; W.className=kind==='line'?'ln':''; W.textContent=''; const s=document.createElement('span'); s.textContent=text; W.append(s);
    for(const [cls,t,f] of btns||[]){ const b=document.createElement('button'); b.className=cls; b.textContent=t; b.onclick=e=>{ e.stopPropagation(); f(); }; W.append(b); } cover(); clearInterval(cv); cv=setInterval(cover,250); W.hidden=false; }
  // ---- one line of what is new: it leaves at a touch anywhere, or after a quarter of a minute on the screen
  function next(){ if(shown||busy) return; const l=lines[0];
    if(l){ put('line',l.t); const t0=Date.now(); let on=0; const beat=()=>{ if(shown!=='line') return; if(vis()&&document.visibilityState==='visible'){ on+=500; if(on===1500&&l.seen) l.seen(); } if(on>=15000) return gone(); tm=setTimeout(beat,500); }; tm=setTimeout(beat,500); return; }
    if(NV){ const f=NV; put('new','تحديث جديد للتطبيق',[['y','تحديث',()=>{ NV=null; hide(); f(); }]]); let on=0; const beat=()=>{ if(shown!=='new') return; if(vis()&&document.visibilityState==='visible') on+=500; if(on>=20000){ NV=null; hide(); setTimeout(next,700); return; } tm=setTimeout(beat,500); }; tm=setTimeout(beat,500); return; }
    if(offerN) offer(); else if(APO) put('apo','التطبيق مثبَّت على هاتفك',[['y','افتح التطبيق',()=>{ hide(); location.href=OwnLib.appUrl; }],['n','لاحقًا',()=>{ set('apo',Date.now()); APO=0; hide(); }]]); }
  // the page's own new version is whole and waits (index.html): it stands in the strip for twenty seconds on the screen, and shows itself anyway at the next return
  function ready(f){ NV=f; next(); }
  function gone(){ const l=lines.shift(); if(l&&l.seen) l.seen(); hide(); setTimeout(next,700); }
  document.addEventListener('pointerdown',()=>{ if(shown==='line'&&vis()) setTimeout(gone,60); },true);
  // ---- a newer app
  function offer(){ put('app','تحديث جديد للتطبيق',[['y','ثبِّت الآن',go],['n','لاحقًا',()=>{ set('later',Date.now()); offerN=0; hide(); }]]); }
  function go(){ if(busy) return; busy=true; twice=false; clearTimeout(tm); shown='run';
    if(quiet()){ put('run',BYE); setTimeout(()=>U.start(offerN),1200); } else { put('run','يُنزَّل التحديث…'); U.start(offerN); } }
  // what the updater of index.html says while it works: short words for the strip (the settings panel shows its own, longer ones)
  function say(k,x){ if(!busy) return; last=k; if(k!=='perm'&&k!=='dl') set('perm',0);
    if(k==='dl') put('run','يُنزَّل التحديث: '+AR(x)+'٪');
    else if(k==='perm'){ set('perm',Date.now()); put('run','فعِّل «السماح من هذا المصدر»، ثم ارجع إلى البرنامج.'); }
    else if(k==='install'){ put('run',quiet()?BYE:'اضغط «تحديث» في نافذة أندرويد.'); clearTimeout(tw); asking(); }
    else if(k==='hand'){ busy=false; put('hand','افتح الملف بعد تنزيله، واضغط «تحديث».',[['n','حسنًا',()=>{ set('later',Date.now()); offerN=0; hide(); }]]); }
    else if(k==='back'){ busy=false; offer(); }
    else { busy=false; put('hand','لم يكتمل التحديث.',[['y','أعد المحاولة',go],['n','لاحقًا',()=>{ set('later',Date.now()); offerN=0; hide(); }]]); } }
  // Android's answer can be lost in the apps before build 37 (seen on Android 13, 14 and 17, mostly right after its permission), and then its question
  // never shows. The page had the focus and lost it = the question is on the screen. It still has it after five seconds = asked once more by itself.
  // It never had it (nothing touched yet) = nobody can tell, so the button simply stands there again
  function asking(){ let had=false, n=0; const q=quiet(), end=q?120:20;   /* without a question the phone may need its time to put it in */
    const beat=()=>{ if(!busy||last!=='install') return; const f=document.hasFocus()&&document.visibilityState==='visible'; had=had||f;
      if(++n<end){ tw=setTimeout(beat,250); return; } if(document.visibilityState!=='visible'||had&&!f) return;
      if(f&&!twice&&!q){ twice=true; U.start(offerN); } else { twice=busy=false; offer(); } }; beat(); }
  async function look(){ if(!L||!U||busy) return; const me=mine()||1;   /* the first apps don't know their number */ tried=Date.now();
    let n=Math.max(+J.app||0,+get('best')||0); if(Date.now()-(+get('asked')||0)>EVERY||n<=me&&Date.now()-(+get('asked')||0)>HOUR){ try{ const b=await U.latest(); set('asked',Date.now()); if(b){ set('best',b.n); n=Math.max(n,b.n); } }catch(e){} }
    if(n<=me) return;
    // without a question later on: the file is brought now, silently; it goes in by itself after he leaves, or at once by the button
    if(quiet()){ if(!await U.bring(n)) return; } else if(navigator.onLine===false) return;
    // Android closes an app the moment it is allowed to install (seen on Android 11 and later): he comes back to a fresh page, and the update he asked for goes on
    const p=+get('perm')||0; if(p){ set('perm',0); if(Date.now()-p<5*6e4){ offerN=n; go(); return; } }
    if(Date.now()-(+get('later')||0)<3*DAY) return; offerN=n; next(); }
  async function boot(u){ if(U) return; U=u; try{ J=await (await fetch('data/jadid.json')).json(); }catch(e){}
    const N=(J.news||[]).slice(-1)[0], seen=get('news'), me=L?mine():0, was=+get('mine')||0;
    if(me&&was&&me>was) lines.push({t:'ثُبِّتت النسخة '+AR(me)+' من التطبيق.',seen:()=>set('mine',me)}); else if(me) set('mine',me);
    if(N&&N!==seen){ if(HAD||seen!=null) lines.unshift({t:'الجديد: '+N,seen:()=>set('news',N)}); else set('news',N); }   // someone who opens it for the first time needs no news
    if(window.OwnLib&&OwnLib.app&&Date.now()-(+get('apo')||0)>DAY) OwnLib.app().then(y=>{ if(y){ APO=1; next(); } });   // his books are in the app; the browser keeps others (own.js)
    next(); look(); }
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ if(U&&Date.now()-tried>HOUR) look();
      if(busy&&last==='install') setTimeout(()=>{ if(busy&&last==='install'&&document.visibilityState==='visible'){ busy=false; offer(); } },4000); }   /* he left Android's question without an answer: the button is there again */
    else if(L&&L.leaving&&!(window.MusBusy&&window.MusBusy())) try{ L.leaving(); }catch(e){} });
  return {boot,say,look,ready}; })();
