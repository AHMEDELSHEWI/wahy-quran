// تلاوات القرّاء دون إنترنت (قوله ٢٣ ديسمبر ٢٠٢٦: «طيب ماتحمله offline لكل الروايات»): سور كاملة من mp3quran.net، من خادمه إلى الجهاز مباشرة، ولا يُنسخ منها شيء في المستودع.
// إذن المصدر في صفحة الخصوصية عنده: «جميع الحقوق متاحة للجميع و يحق لأي زائر أو مطور استخدام اي مادة أو رابط من الموقع».
// في تطبيق أندرويد: خدمة RecService.java تُنزّل وتُكمل وحدها بعد إغلاق التطبيق وانقطاع الاتصال، والملف يُقرأ من __lib/rec/<رقم المصحف>/<السورة>.mp3.
// في المتصفح: Cache «rec-v1»، وتُنزّل ما دامت الصفحة مفتوحة. الواجهة واحدة في الحالين:
//   Rec.info()                 {st: idle|run|paused|net|wifi|full|stop, wifi, free, got, q, cur, gone, have:{رقم:{n,r,k,u,c,s:[…],b}}}
//   Rec.has(m,s) , Rec.now(url) , await Rec.real(url)   عنوان النسخة المحفوظة، أو العنوان نفسه إن لم تُحفظ
//   Rec.bytes(url,a,b)         جزء من الملف المحفوظ، أو null       Rec.json(url)   جواب المصدر، ويُحفظ لوقت انقطاع الإنترنت (توقيت الآيات)
//   Rec.add(x,[سور]) , cancel(m,s) , remove(m,s) , pause(bool) , wifi(bool) , sizes(x) , total(m) , on(f)
window.Rec=(()=>{ 'use strict';
const B=window.MusahhihLib||null, APP=!!(B&&typeof B.recInfo==='function'), OLD=!!B&&!APP, WEB=!B;
const p3=n=>String(n).padStart(3,'0');
// تطبيقات قبل النسخة ١٢ لا تُنزّل إلا من mp3quran.net، فتلاوات «تحبير» تحتاج فيها إلى تحديث التطبيق
const APPV=(()=>{ try{ return +B.version()||0; }catch(e){ return 0; } })(), needNew=x=>OLD||APP&&APPV<12&&!/^https:\/\/[a-z0-9-]+\.mp3quran\.net\//.test((x&&x.u)||'');
const LS={get(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }};
// حجم الختمة بالبايت كما أعلنه خادم المصدر لملفاتها كلها (قيس في ٢٣ ديسمبر ٢٠٢٦). ما ليس هنا يُقاس على الجهاز عند فتحه.
const TOT={39:1038342946,64:1520306972,65:1345642092,95:614529615,112:1670332001,116:698149602,117:1860301079,118:2470339875,120:1283855656,151:1768920236,180:2146096835,196:1464627546,210:2140681474,258:1408488354,269:2248514744,270:2242926436,276:1445679848,278:3285035429,279:3392350879,289:1298235415,296:1558023652,301:4333314017,305:1293347646,323:2122655654,324:4149596864,327:4682514050,10925:2291964942,
  900017:2294073044,900018:3117064354,900019:1858920451,900020:3078725164,900024:1727402160,900025:1727685921,900026:1768332639,900028:1730145602,900029:2232096614,900030:1733866730,900032:1818714538,900033:2024599983,900034:2135459894};
let I={st:'idle',wifi:true,free:-1,got:0,keep:3e8,q:[],cur:[],gone:[],have:{}}, FN=[], tm=0, busy=0;
const MAP=new Map();   // عنوان المجلد في المصدر ← رقم المصحف المحفوظ
function took(o){ I=o; MAP.clear(); for(const m in I.have){ const h=I.have[m]; h.S=new Set(h.s); if(h.u) MAP.set(h.u,+m); } }
const split=u=>{ const x=/^(https:\/\/[^?#]*\/)(\d{3})\.mp3$/.exec(u||''); return x?{m:MAP.get(x[1]),s:+x[2]}:{}; };
const has=(m,s)=>{ const h=I.have[m]; return !!(h&&h.S&&h.S.has(s)); };
const loc=(m,s)=>new URL('__lib/rec/'+m+'/'+p3(s)+'.mp3',document.baseURI).href;
const fire=()=>{ FN=FN.filter(f=>{ try{ return f(I)!==false; }catch(e){ console.warn(e); return true; } }); };

// ---------- في المتصفح ----------
const CN='rec-v1', key=(m,s)=>new URL('__rec/'+m+'/'+p3(s),document.baseURI).href;
const W={st:'idle',q:LS.get('mus.recQ',[]),meta:LS.get('mus.recM',{}),paused:!!LS.get('mus.recP',false),wifi:LS.get('mus.recW',true),cur:[],gone:[],have:{},got:0,free:-1,run:0,ready:null};
const wsave=()=>{ LS.set('mus.recQ',W.q); LS.set('mus.recM',W.meta); LS.set('mus.recP',W.paused); LS.set('mus.recW',W.wifi); };
async function wload(){ try{ const c=await caches.open(CN); for(const r of await c.keys()){ const x=/\/__rec\/(\d+)\/(\d{3})$/.exec(r.url); if(!x) continue; const z=await c.match(r), n=+(z.headers.get('x-size')||0); if(!n){ await c.delete(r); continue; } (W.have[x[1]]=W.have[x[1]]||{})[+x[2]]=n; } }catch(e){} await wfree(); wtook(); if(W.q.length&&!W.paused) wrun(); }
async function wfree(){ try{ const e=await navigator.storage.estimate(); W.free=Math.max(0,(e.quota||0)-(e.usage||0)); }catch(e){ W.free=-1; } }
function wtook(){ const H={}; for(const m in W.have){ const s=Object.keys(W.have[m]).map(Number).sort((a,b)=>a-b); if(s.length) H[m]=Object.assign({},W.meta[m],{s,b:s.reduce((t,n)=>t+W.have[m][n],0)}); }
  took({st:!W.q.length?'idle':W.paused?'paused':W.st==='idle'?'run':W.st,wifi:W.wifi,free:W.free,got:W.got,keep:5e8,q:W.q.map(e=>Object.assign({},W.meta[e.m],e)),cur:W.cur.map(x=>({m:x.m,s:x.s,b:x.b,t:x.t})),gone:W.gone.slice(),have:H}); }
const wline=()=>{ if(navigator.onLine===false) return 'net'; const n=navigator.connection; return W.wifi&&n&&n.type==='cellular'?'wifi':''; };
const nap=ms=>new Promise(r=>{ const t=setTimeout(done,ms); function done(){ clearTimeout(t); removeEventListener('online',done); W.wakeUp=null; r(); } addEventListener('online',done); W.wakeUp=done; });
const wdrop=(m,s)=>{ W.q=W.q.map(e=>e.m!==m&&m?e:{m:e.m,s:s?e.s.filter(x=>x!==s):[]}).filter(e=>e.s.length); for(const x of W.cur) if((!m||x.m===m)&&(!s||x.s===s)) x.ac.abort(); wsave(); };
async function wrun(){ if(W.run) return; W.run=1; let bad=0; const c=await caches.open(CN);
  while(W.q.length&&!W.paused){ const ln=wline(); if(ln){ W.st=ln; wtook(); fire(); await nap(15000); continue; } W.st='run';
    const e=W.q[0], s=e.s[0], m=e.m, M=W.meta[m], x={m,s,b:0,t:0,ac:new AbortController()}; W.cur=[x]; const drop=()=>{ W.q=W.q.map(q=>q.m===m?{m,s:q.s.filter(y=>y!==s)}:q).filter(q=>q.s.length); wsave(); };
    try{ const t0=setTimeout(()=>x.ac.abort('slow'),60000), r=await fetch(M.u+p3(s)+'.mp3',{signal:x.ac.signal,cache:'no-store'}).finally(()=>clearTimeout(t0));
      if(r.status===404||r.status===410){ W.gone.push(m+':'+s); drop(); continue; } if(r.status!==200||/text\/html/.test(r.headers.get('content-type')||'')) throw new Error('http');
      x.t=+r.headers.get('content-length')||0; await wfree(); if(W.free>=0&&W.free<x.t+5e8){ x.ac.abort(); W.st='full'; W.paused=true; wsave(); break; }
      let near=Date.now(); const dog=setInterval(()=>{ if(Date.now()-near>45000) x.ac.abort('slow'); },5000);   // the line stood still: the surah is asked for again, it does not wait for ever
      const body=r.body.pipeThrough(new TransformStream({transform(ch,k){ near=Date.now(); x.b+=ch.length; W.got+=ch.length; k.enqueue(ch); },flush(k){ if(x.t&&x.b!==x.t) k.error(new Error('short')); }}));
      try{ await c.put(key(m,s),new Response(body,{headers:{'content-type':'audio/mpeg','x-size':String(x.t)}})); }finally{ clearInterval(dog); }
      (W.have[m]=W.have[m]||{})[s]=x.t; drop(); bad=0; }
    catch(err){ if(/quota/i.test(String(err&&err.name)+err)){ W.st='full'; W.paused=true; wsave(); break; } if((!x.ac.signal.aborted||x.ac.signal.reason==='slow')&&!W.paused){ bad++; if(bad>3) W.st='net'; W.cur=[]; wtook(); fire(); await nap(Math.min(60000,2000*2**Math.min(5,bad))); } }
    finally{ W.cur=[]; } await wfree(); wtook(); fire(); }
  W.run=0; if(!W.q.length) W.st='idle'; wtook(); if(W.st==='full') I.st='full'; fire(); }

// ---------- الواجهة ----------
function read(){ if(APP){ try{ took(JSON.parse(B.recInfo())); }catch(e){ console.warn(e); } } else if(WEB){ const f=W.st==='full'; wtook(); if(f&&W.q.length) I.st='full'; } return I; }
function tick(){ read(); fire(); times(); if(!FN.length&&!(I.q.length&&I.st==='run')){ clearInterval(tm); tm=0; } }
const beat=()=>{ if(!tm) tm=setInterval(()=>{ if(!document.hidden) tick(); },1000); };
const on=f=>{ FN.push(f); beat(); };
function add(x,S){ S=S.filter(s=>!has(x.m,s)); if(!S.length) return 'done'; if(needNew(x)) return 'old'; let r='ok';
  if(APP){ r=B.recAdd(JSON.stringify({m:x.m,u:x.u,n:x.n,r:x.r,k:x.k,c:x.c,s:S})); }
  else{ W.meta[x.m]={m:x.m,u:x.u,n:x.n,r:x.r,k:x.k,c:x.c}; const e=W.q.find(q=>q.m===x.m); if(e) e.s=[...new Set(e.s.concat(S))]; else W.q.push({m:x.m,s:S.slice()}); W.gone=W.gone.filter(g=>!g.startsWith(x.m+':')); W.paused=false; W.st='run'; wsave(); try{ navigator.storage.persist(); }catch(e){} wrun(); }
  read(); fire(); beat(); return r; }
function cancel(m,s){ if(APP) B.recCancel(m||0,s||0); else if(WEB) wdrop(m||0,s||0); read(); fire(); }
async function remove(m,s){ if(APP) B.recRemove(m,s||0); else if(WEB){ wdrop(m,s||0); try{ const c=await caches.open(CN); for(const n of Object.keys(W.have[m]||{})) if(!s||+n===s){ await c.delete(key(m,+n)); delete W.have[m][n]; } }catch(e){} await wfree(); } for(const k of [...URLS.keys()]) if(k.startsWith(m+':')){ URL.revokeObjectURL(URLS.get(k)); URLS.delete(k); } read(); fire(); }
function pause(on){ if(APP) B.recPause(!!on); else if(WEB){ W.paused=!!on; wsave(); if(on) W.cur.forEach(x=>x.ac.abort()); else { W.st='run'; W.wakeUp&&W.wakeUp(); wrun(); } } read(); fire(); beat(); }
function wifi(on){ if(APP) B.recWifi(!!on); else if(WEB){ W.wifi=!!on; wsave(); W.wakeUp&&W.wakeUp(); } read(); fire(); }

// النسخة المحفوظة: في التطبيق عنوان ثابت، وفي المتصفح رابط مؤقت لملف الذاكرة
const URLS=new Map();
function now(u){ const {m,s}=split(u); if(!m||!has(m,s)) return u; return APP?loc(m,s):URLS.get(m+':'+s)||u; }
async function blob(m,s){ const r=await (await caches.open(CN)).match(key(m,s)); return r?r.blob():null; }
// m0,s0: رقم الختمة والسورة إن عُرفا، فما حُفظ يعمل ولو تغيّر عنوان مصدره أو ضاع
async function real(u,m0,s0){ let {m,s}=split(u); if(m0&&has(m0,s0)){ m=m0; s=s0; } if(!m||!has(m,s)) return u; if(APP) return loc(m,s); const k=m+':'+s; if(URLS.has(k)) return URLS.get(k);
  try{ const b=await blob(m,s); if(!b) return u; if(URLS.size>5){ const o=URLS.keys().next().value; URL.revokeObjectURL(URLS.get(o)); URLS.delete(o); } const v=URL.createObjectURL(b); URLS.set(k,v); return v; }catch(e){ return u; } }
async function bytes(u,a,b){ const {m,s}=split(u); if(!m||!has(m,s)) return null; try{ if(WEB){ const x=await blob(m,s); return x?new Uint8Array(await x.slice(a,b+1).arrayBuffer()):null; }
    const r=await fetch(loc(m,s),{headers:{Range:'bytes='+a+'-'+b}}); if(r.status!==206) return null; const x=new Uint8Array(await r.arrayBuffer()); return x.length&&x.length<=b-a+1?x:null; }catch(e){ return null; } }

// توقيت الآيات يُحفظ مع التلاوة، فيعمل «الاستماع والتكرار» و«اعرض تلاوتك على الشيخ» بها دون إنترنت
const TC='rec-times', TIMED=[258,39,289,120,270,269,305,65], turl=(m,s)=>'https://mp3quran.net/api/v3/ayat_timing?surah='+s+'&read='+m;
async function json(u){ try{ const r=await fetch(u); if(!r.ok) throw new Error('http '+r.status); try{ const c=await caches.open(TC); await c.put(u,r.clone()); }catch(e){} return await r.json(); }
  catch(e){ try{ const h=await (await caches.open(TC)).match(u); if(h) return await h.json(); }catch(x){} throw e; } }
let TK=null; async function times(){ if(busy||navigator.onLine===false) return; busy=1; try{ if(!TK){ const c=await caches.open(TC); TK=new Set((await c.keys()).map(r=>r.url)); }
    for(const m of TIMED){ const h=I.have[m]; if(!h) continue; for(const s of h.s){ const u=turl(m,s); if(TK.has(u)) continue; await json(u); TK.add(u); await new Promise(r=>setTimeout(r,200)); } } }catch(e){ setTimeout(()=>{ busy=0; },60000); return; } busy=0; }

// أحجام السور: يسأل الخادم عن طول كل ملف (HEAD) ويحفظ الجواب
async function sizes(x,prog){ const k='mus.recS.'+x.m, o=LS.get(k,null); if(o&&o.length===x.s.length) return o.map(v=>parseInt(v,36)); const out=new Array(x.s.length).fill(0); let i=0, n=0;
  await Promise.all(Array.from({length:8},async()=>{ while(i<x.s.length){ const j=i++; for(let t=0;t<3&&!out[j];t++){ try{ const r=await fetch(x.u+p3(x.s[j])+'.mp3',{method:'HEAD'}); if(r.ok) out[j]=+r.headers.get('content-length')||0; else break; }catch(e){ await new Promise(r=>setTimeout(r,600)); } } n++; if(prog) prog(n); } }));
  if(out.every(v=>v>0)) LS.set(k,out.map(v=>v.toString(36))); return out; }
const total=m=>TOT[m]||(()=>{ const o=LS.get('mus.recS.'+m,null); return o?o.reduce((t,v)=>t+parseInt(v,36),0):0; })();

if(APP){ read(); if(I.q.length) beat(); setTimeout(times,20000); } else if(WEB&&window.caches) W.ready=wload();
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&(FN.length||I.q.length)) tick(); });
return {APP,OLD,WEB,needNew,info:()=>I,read,ready:()=>W.ready||Promise.resolve(),on,add,cancel,remove,pause,wifi,has,now,real,bytes,json,sizes,total}; })();
