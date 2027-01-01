/* «نزِّل كل شيء» (قوله ٢٥ ديسمبر ٢٠٢٦: «رابط واحد مباشر لتحميل كل الكتب والمصاحف وكتب الشيوخ وكتب الوقفية والصوتيات كاملة بالروايات كلها»):
   شاشة واحدة تعرض الأقسام وأحجامها والمساحة الفارغة، وزر واحد يبدأ تنزيلها كلها بشبكة واي فاي وحدها، ثم تُترك.
   التنزيل نفسه في التطبيق (Books.java مع RecService.java): يستمر بعد إغلاق البرنامج، ويُستأنف بعد انقطاع الشبكة أو إعادة تشغيل الهاتف، ولا يُنزِّل ما هو محفوظ.
   كل ملف يأتي من مصدره العام إلى الهاتف مباشرة. ما يُباع من الكتب لا يدخل هنا، ويُفتح من ملفات صاحبه.
   الرابط من خارج البرنامج: صفحة kull/ في الموقع، تفتح التطبيق على هذه الشاشة. وداخل الصفحة: ?kull=1 */
window.Kull=(()=>{ 'use strict';
const B=window.MusahhihLib||null, APP=!!(B&&typeof B.allSet==='function'), $=i=>document.getElementById(i);
const AR=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]), GB=b=>{ const g=b/1e9; return g>=1?AR(g>=100?Math.round(g):g.toFixed(1)).replace('.','٫')+' غيغابايت':AR(Math.max(b>0?1:0,Math.round(b/1e6)))+' ميغابايت'; };
const K='mus.kull', get=()=>{ try{ return JSON.parse(localStorage.getItem(K))||{}; }catch(e){ return {}; } }, put=v=>{ try{ localStorage.setItem(K,JSON.stringify(v)); }catch(e){} };
const NAMES=['مصاحف الروايات والقراءات','كتب القراءات والمتشابهات','التلاوات كاملة بالروايات','كتب المشايخ','المكتبة الوقفية','طبعات لبيان القراءات'], ED=5;   // هذا ترتيب التنزيل أيضًا
// the two printed editions are brought only when he ticks them: whoever chose his sections before they had one of their own has them unticked
function offOf(g){ const o=new Set(g.off||[]); if(!g.e) o.add(ED); return o; }
const SHEIKHS=/الطريفي|الطيار|بيومي/, V=1;
const TT=new Map();   // the title of every file or item, for the ones that did not come
let P=null, off=offOf(get()), T=0, last='', sure=0, err='';

// كل قسم: {z حجمه، b المحفوظ منه، L ما يُطلب من التطبيق بترتيبه}
async function plan(){ const S=NAMES.map(()=>({z:0,n:0,L:[]})), seen=new Set(), its=new Set(), [lib,W,M,KH]=await Promise.all([LibPlan(),Waqf.data(),fetch('data/kull.json?v='+V).then(r=>r.json()),Fawaid.khatmat()]);
  for(const [mus,g,list] of lib) for(const {id,n,files} of list){ const s=S[LibEd(g)?ED:mus?0:SHEIKHS.test(g)?3:1];
    if(id.startsWith('web:')){ const b=window.Ulama&&Ulama.book(id); if(b) TT.set(b.k,n); if(b&&!seen.has(b.k)){ seen.add(b.k); const z=(b.z||0)*1048576; s.L.push({k:b.k,u:b.u,z}); s.z+=z; s.n++; } continue; }
    if(/:/.test(id)) continue; const it=id.split('/')[0]; its.add(it); if(!TT.has(it)) TT.set(it,n); for(const f of files) if(!TT.has(f.key)) TT.set(f.key,n);
    if(!files.length){ if(!seen.has('i:'+it)&&!id.includes('/')){ seen.add('i:'+it); const z=(M.w[it]||0)*1e6; s.L.push({i:it,p:'f',z}); s.z+=z; s.n++; } continue; }   // كتاب لم تُقَس ملفاته: يسأل التطبيق المصدر عنها حين يأتي دوره
    for(const f of files) if(!seen.has(f.key)){ seen.add(f.key); s.L.push({k:f.key,i:it,n:f.path.slice(it.length+1),z:f.size}); s.z+=f.size; s.n++; } }
  const I=new Map(); for(const b of W.b){ if(!TT.has(b[1])) TT.set(b[1],b[2]); if(b[8]) for(const [f,v] of b[8][1]||[]) TT.set(b[1]+'/'+String(f).toLowerCase(),b[2]+(v?'، '+v:'')); const e=I.get(b[1])||{o:[]}; if(b[8]&&b[8][0]) e.o&&e.o.push(...b[8][1].map(x=>x[0])); else e.o=null; I.set(b[1],e); }
  for(const [i,e] of I){ if(its.has(i)) continue; const z=(M.w[i]||0)*1e6, x={i,p:'w',z}; if(e.o) x.o=e.o; S[4].L.push(x); S[4].z+=z; } S[4].n=W.b.length;
  S[2].k=KH; S[2].z=KH.reduce((t,x)=>t+x.z,0); S[2].n=KH.length; return S; }
// المحفوظ من كل قسم الآن
function have(){ const st=k=>{ try{ return JSON.parse(B.status(JSON.stringify(k))); }catch(e){ return {}; } }; const R=window.Rec?Rec.read():{have:{}};
  P.forEach((s,g)=>{ if(g===2){ s.b=s.k.reduce((t,x)=>{ const h=R.have[x.x.m]; return t+(h?Math.min(h.b,x.z||h.b):0); },0); return; } if(g===4){ let w={b:0}; try{ w=JSON.parse(B.allWaqf(false)); }catch(e){} s.b=Math.min(w.b,s.z); return; }
    const o=st(s.L.map(e=>e.k).filter(Boolean)); s.b=s.L.reduce((t,e)=>t+(e.k&&o[e.k]&&o[e.k].s==='done'?e.z:0),0); }); }
const info=()=>{ try{ return JSON.parse(B.allInfo()); }catch(e){ return {}; } };
const tay=()=>{ const o={n:0,c:0,b:0,z:0,run:0}; if(!window.LibTay||!LibTay.on()) return o; const s=LibTay.stat(), k=LibTay.keys(); o.n=k.length; for(const i of k){ const x=s[i]||{}; if(x.s==='done') o.c++; if(x.s==='run') o.run++; if(x.s==='done'||x.s==='run'){ o.b+=Math.max(0,+x.b||0); o.z+=Math.max(0,+x.t||0); } } return o; };

function start(){ const on=P.map((s,g)=>g).filter(g=>!off.has(g)), L=[], KH=on.includes(2)?P[2].k:[]; for(const g of on){ if(g===2) L.push({g,z:P[2].z,r:KH.map(x=>x.x.m)}); else for(const e of P[g].L) L.push(Object.assign({g},e)); }
  const r=B.allSet(JSON.stringify(L)); if(r!=='ok'){ err=r==='full'?'لا تكفي المساحة الباقية في الهاتف.':'تعذَّر بدء التنزيل. أعد المحاولة.'; draw(); return; }
  err=''; put({off:[...off],on:1,e:1}); for(const x of KH) Rec.add(x.x,x.x.s); extra(); draw(); }
// ما يأتي بغير الخدمة: مصاحف التيسير (يزور التطبيق موقع ناشرها كما كان)، ومصحف التجويد بصفحاته
function extra(){ try{ if(!off.has(ED)&&LibTay.on()&&navigator.onLine){ const s=LibTay.stat(); if(LibTay.keys().some(k=>!s[k]||!/done|run/.test(s[k].s))) LibTay.start(); } }catch(e){} if(off.has(0)) return; const c=navigator.connection; if(!(c&&c.type==='cellular')) try{ $('offTaj').click(); }catch(e){} }
function stop(){ const R=info().rec; B.allStop(); if(R) for(const m of R.r) Rec.cancel(m); try{ const s=LibTay.stat(); for(const k of LibTay.keys()) if(s[k]&&s[k].s==='run') B.remove(k); }catch(e){} put({off:[...off],e:1}); P.forEach(s=>s.b=0); have(); }

const SAY=I=>I.st==='net'&&I.why==='date'?'تاريخ الهاتف غير صحيح، فاضبطه ليُستأنف التنزيل.':I.st==='net'?'انقطع الاتصال، ويُستأنف التنزيل وحده حين يعود.':I.st==='wifi'?'ينتظر شبكة واي فاي، ويُستأنف وحده.':I.st==='full'?'امتلأت المساحة. احذف ما لا تحتاج إليه، ثم اضغط «متابعة».':I.st==='paused'?'التنزيل متوقف مؤقتًا.':I.st==='stop'?'توقّف التنزيل. اضغط «متابعة».':I.slow&&!(I.cur||[]).length?'يطلب المصدر التمهُّل، ويُستأنف التنزيل وحده بعد قليل.':(I.cur||[]).length?'الآن: '+NAMES[I.cur[0].g!=null?I.cur[0].g:2]+(I.cur[0].g==null&&I.cur[0].n?'، '+I.cur[0].n:'')+'.':'جارٍ التنزيل…';
const css='#kuD .kr{display:flex;align-items:center;gap:10px;min-height:54px;border-bottom:1px solid var(--line);font-size:17px;line-height:1.35}#kuD .kr input{width:22px;height:22px;flex:none;accent-color:#0F6B4A}#kuD .kr .n{flex:1;font-weight:700;color:#1d3b28}#kuD .kr .n small{display:block;font-weight:400;font-size:14px;color:#51685a}#kuD .kr .z{font-size:15px;color:#1f5f35;white-space:nowrap}'
 +'#kuD .ks{font-size:16px;line-height:1.7;margin:10px 0}#kuD .kw{background:#fff8e6;border:1px solid #ecd9a4;border-radius:12px;padding:8px 12px;font-size:15.5px;line-height:1.65;margin:8px 0}#kuD .kb{display:flex;gap:8px;margin-top:10px}#kuD .kb button{flex:1;font:inherit;font-size:17px;font-weight:700;min-height:50px;border-radius:13px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}#kuD .kb .p{background:var(--green);border-color:var(--green);color:#fff}#kuD .kb .r{color:#b3261e;border-color:#c62828}#kuD .kp{height:12px;border-radius:6px;background:#eef3ef;overflow:hidden;margin:8px 0}#kuD .kp i{display:block;height:100%;background:var(--green)}#kuD .kt{font-size:20px;font-weight:700;color:#1d3b28}#kuD .kn{font-size:14.5px;color:#51685a;line-height:1.6}@media(max-height:720px){#kuD .kr{min-height:43px;font-size:16px;line-height:1.25}#kuD .kr .n small{font-size:13px}#kuD .ks{margin:5px 0;line-height:1.5}#kuD .kw{padding:5px 10px;margin:5px 0;font-size:14.5px;line-height:1.5}#kuD .kn{font-size:13.5px;line-height:1.45}#kuD .kb{margin-top:6px}#kuD .kb button{min-height:46px}}';
function box(){ const d=Fawaid._.dialog('kuD','نزِّل كل شيء'); if(!d._k){ d._k=1; const s=document.createElement('style'); s.textContent=css; document.head.append(s); d.querySelector('.bd').addEventListener('click',click); d.querySelector('.bd').addEventListener('change',e=>{ const c=e.target.closest('[data-g]'); if(!c) return; const g=+c.dataset.g; if(c.checked) off.delete(g); else off.add(g); draw(); }); d.addEventListener('close',()=>{ if(d.open) return; clearInterval(T); T=0; }); } return d; }
// (his picture Dec 30 2026: a question mark on «لم يعد في مصدره: ٢ ملفات») the app gives a file up after three tries within minutes, also when its source only stumbled. So once the
// rest is whole these alone are asked for again, by themselves, on three days; and the line says what it is, that nothing is asked of him, and at the end which books they are.
// Only when what is missing here is exactly as many as the app gave up: a book he deleted himself is never brought back
function lost(){ const o=[], K=[]; P.forEach((s,g)=>{ if(g===2||off.has(g)) return; for(const e of s.L){ if(e.k){ K.push([e.k,{g,...e}]); continue; } if(e.p!=='w') continue; let v=[]; try{ v=JSON.parse(B.allItem(e.i)); }catch(x){}
    if(!v.length) o.push({g,...e}); for(const [n,z] of v){ const k=Waqf.key(e.i+'/'+n.replace(/\.pdf$/i,''),+z); K.push([k,{g,k,i:e.i,n,z:+z}]); } } });
  let st={}; try{ st=JSON.parse(B.status(JSON.stringify(K.map(x=>x[0])))); }catch(x){ return []; } const had=new Set(); for(const [k,e] of K) if(!had.has(k)&&!(st[k]&&st[k].s==='done')){ had.add(k); o.push(e); } return o; }
const ttl=e=>TT.get(e.k)||(e.i&&e.n?TT.get(e.i+'/'+e.n.replace(/\.pdf$/i,'').toLowerCase()):'')||TT.get(e.i)||e.n||'';
const TRY=3, DAY=72e6;
async function again(){ const g=get(), I=info(); if(!APP||!g.on||I.on||!I.gone||(g.r||0)>=TRY||Date.now()-(g.rt||0)<DAY||!navigator.onLine) return false; if(g.off) off=offOf(g); try{ if(!P) P=await plan(); }catch(e){ return false; }
  const L=lost(); if(!L.length||L.length!==I.gone) return false; put({...g,r:(g.r||0)+1,rt:Date.now()}); return B.allSet(JSON.stringify(L))==='ok'; }
const NF=n=>n===1?'ملف واحد':n===2?'ملفين':AR(n)+(n%100>=3&&n%100<=10?' ملفات':' ملفًا');
function GONE(I){ if(!I.gone) return ''; const n=I.gone, more=(get().r||0)<TRY, it=n===1?'محاولته':n===2?'محاولتهما':'محاولتها'; let nm=''; if(!I.on&&n<=6){ const L=lost(); if(L.length===n) nm=': '+L.map(e=>'«'+esc(ttl(e))+'»').join('، '); }
  return '<div class="ks kn">تعذَّر تنزيل '+NF(n)+' من المصدر'+nm+(more?'، وسيعيد البرنامج '+it+' وحده'+(I.on?' بعد اكتمال الباقي':'')+'. لا يلزمك شيء.':'، بعد ثلاث محاولات في أيام متفرقة. وما سوى ذلك محفوظ، ولا يلزمك شيء.')+'</div>'; }
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const btn=(a,t,c)=>'<button type="button" data-a="'+a+'"'+(c?' class="'+c+'"':'')+'>'+t+'</button>';
const cnt=(n,g)=>g===2?AR(n)+(n>10?' ختمة':' ختمات'):AR(n)+(n%100>=3&&n%100<=10?' كتب':n%100>=11?' كتابًا':' كتاب');
function draw(){ const d=$('kuD'); if(!d) return; let h=''; const set=x=>{ if(x!==last){ last=x; d.querySelector('.bd').innerHTML=x; } };
  if(!B){ set('<div class="ks">الحفظ على الجهاز كاملًا يعمل في تطبيق أندرويد وحده، لأن المتصفح لا يسمح بحفظ ملفات الكتب من مصادرها.</div><div class="kb"><button type="button" class="p" data-a="app">افتح التطبيق</button></div>'); return; }
  if(!P){ set('<div class="ks">'+(err||'جارٍ حساب الأحجام…')+'</div>'+(err?'<div class="kb">'+btn('re','أعد المحاولة','p')+'</div>':'')); return; }
  const I=APP?info():{free:+B.free(),keep:1073741824,sec:[]}, t=tay(), on=I.on&&I.st!=='idle';
  if(on){ const sec=(I.sec||[]).concat(I.rec?[I.rec]:[]).sort((a,b)=>a.g-b.g); if(!off.has(ED)&&t.z){ const i=sec.findIndex(x=>x.g===ED); if(i<0) sec.push({g:ED,z:t.z,b:t.b,n:0,c:0}); else sec[i]=Object.assign({},sec[i],{z:sec[i].z+t.z,b:sec[i].b+t.b}); } const z=sec.reduce((s,x)=>s+x.z,0), b=Math.min(z,sec.reduce((s,x)=>s+x.b,0)), pc=z?100*b/z:0, held=/paused|full|stop/.test(I.st);
    h='<div class="kt">'+AR(pc>=100?'99':pc<10?pc.toFixed(1):Math.floor(pc)).replace('.','٫')+'٪، '+GB(b)+' من '+GB(z)+'</div><div class="kp"><i style="width:'+pc.toFixed(2)+'%"></i></div><div class="ks">'+SAY(I)+'</div>'
     +sec.map(x=>'<div class="kr"><span class="n">'+NAMES[x.g]+'</span><span class="z">'+(x.b>=x.z&&x.z&&x.c>=x.n?'✓ محفوظة':GB(Math.min(x.b,x.z))+' من '+GB(x.z))+'</span></div>').join('')
     +'<div class="ks kn">يستمر التنزيل بعد إغلاق البرنامج، وبشبكة واي فاي وحدها. الفارغ في الهاتف: '+GB(Math.max(0,I.free))+'.'+'</div>'+GONE(I)
     +'<div class="kb">'+(held?btn('go','متابعة','p'):btn('pz','إيقاف مؤقت'))+btn('off',sure?'نعم، ألغِ الباقي':'إلغاء',sure?'r':'')+'</div>'; set(h); return; }
  const left=P.map(s=>Math.max(0,s.z-(s.b||0))), need=left.reduce((s,x,g)=>s+(off.has(g)?0:x),0), room=I.free-(I.keep||0), all=off.size<P.length&&P.every((s,g)=>off.has(g)||left[g]<5e6), miss=APP?GONE(I):'';
  h=P.map((s,g)=>'<label class="kr"><input type="checkbox" data-g="'+g+'"'+(off.has(g)?'':' checked')+'><span class="n">'+NAMES[g]+'<small>'+(g===0?AR(s.n)+' مصحفًا':g===ED?'للمقارنة وأهل الاختصاص':g===2?cnt(s.n,2)+' كاملة':cnt(s.n,g))+'</small></span><span class="z">'+(left[g]<5e6&&s.b?'✓ محفوظة':GB(s.b?left[g]:s.z))+'</span></label>').join('')
   +'<div class="ks kn">هذا كله اختياري، والبرنامج يعمل كاملًا دونه.</div><div class="ks"><b>المطلوب '+GB(need)+'</b>، والفارغ في الهاتف '+(I.free>=0?GB(I.free):'غير معروف')+'.</div>'
   +(I.free>=0&&need>room?'<div class="kw">لا تتسع المساحة للكل. يبدأ التنزيل بهذا الترتيب، ويقف حين لا يبقى في الهاتف إلا غيغابايت واحد. ولك أن تلغي تحديد ما لا تريد.</div>':'')
   +(off.has(2)?'':'<div class="kn">'+Fawaid.NOFULL+'</div>')+(err?'<div class="kw">'+err+'</div>':'')
   +miss+(APP?'<div class="kb">'+(all&&!need&&!miss?'<button type="button" disabled>كل شيء محفوظ على هاتفك</button>':btn('start','ابدأ التنزيل بشبكة واي فاي','p'))+'</div><div class="kn" style="margin-top:8px">يستمر وحده بعد إغلاق البرنامج، ويُستأنف إذا انقطعت الشبكة أو أُعيد تشغيل الهاتف.</div>'
     :'<div class="kw">تنزيل الكل دفعة واحدة يحتاج إلى النسخة القادمة من التطبيق. ويمكنك الآن تنزيل الكتب والمصاحف وحدها.</div><div class="kb">'+btn('mgr','الكتب والمصاحف','p')+btn('upd','حدِّث التطبيق')+'</div>');
  set(h); }
function click(e){ const b=e.target.closest('[data-a]'); if(!b) return; const a=b.dataset.a; if(a!=='off') sure=0;
  if(a==='start') start(); else if(a==='pz') Rec.pause(true); else if(a==='go') Rec.pause(false); else if(a==='off'){ if(sure){ sure=0; stop(); } else sure=1; }
  else if(a==='re'){ err=''; load(); } else if(a==='app'){ location.href=new URL('../kull/',location.href).href; }
  else if(a==='mgr'){ $('kuD').close(); LibMgr(); return; }
  else if(a==='upd'){ $('kuD').close(); UI2.setting('updBox'); setTimeout(()=>{ const u=$('updGo'); if(u) u.click(); },150); return; }
  draw(); }
async function load(){ if(!B) return draw(); if(P){ have(); return draw(); } draw(); try{ P=await plan(); have(); }catch(e){ console.warn(e); err='تعذَّر حساب الأحجام. تأكد من الاتصال بالإنترنت.'; } draw(); }
function open(){ const d=box(); last=''; sure=0; Fawaid._.show(d); load(); if(APP&&!T) T=setInterval(()=>{ if(!document.hidden&&d.open&&P&&(info().on)) draw(); },1500); }
// سطر في «الحفظ على الجهاز»: ما حُفظ من الوقفية، ويُحذف من هنا
let rw=['',0]; function row(){ if(!APP) return ''; if(Date.now()-rw[1]>15000){ let w={n:0}; try{ w=JSON.parse(B.allWaqf(false)); }catch(e){} rw=[w.n?'<h4>المكتبة الوقفية</h4><div class="it"><div class="nm">كتب الوقفية المحفوظة<small>'+AR(w.n)+(w.n>10?' ملفًا':w.n>2?' ملفات':' ملف')+'، '+GB(w.b)+'</small></div><button class="go" data-kdel="1">احذف</button></div>':'',Date.now()]; } return rw[0]; }
function wipe(){ if(APP) try{ B.allWaqf(true); }catch(e){} rw=['',0]; }
document.addEventListener('click',async e=>{ const b=e.target.closest&&e.target.closest('[data-kdel]'); if(b&&await Ask('هل تريد حذف كل كتب المكتبة الوقفية المحفوظة من جهازك؟',{yes:'نعم، احذفها',red:1})) { wipe(); b.closest('.it').remove(); } });
if(/[?&]kull=1/.test(location.search)){ const t=setInterval(()=>{ if(!window.LibPlan||!window.Fawaid||!window.Waqf||!$('dmD')) return; clearInterval(t); open(); },250); }
else if(APP&&get().on) setTimeout(()=>{ const I=info(); if(!I.on&&I.gone&&window.LibPlan&&window.Fawaid&&window.Waqf) again(); if(I.on&&I.st!=='idle'&&I.st!=='paused') extra(); },25000);
return {APP,saved:async()=>{ if(!P) P=await plan(); have(); return {rec:P[2].b||0,books:P.reduce((t,s,g)=>t+(g===2?0:s.b||0),0)+tay().b}; },open,row,wipe,plan,_:{info,P:()=>P,again,lost}}; })();
