/* المساحة على الهاتف (قوله ٣١ ديسمبر ٢٠٢٦: «حجم البرنامج والملفات داخل على ٨٠ جيجا بايت. طب اللي موبايله ما فيهوش ذاكرة خالص؟ … تحاول تخلي الحاجات الأساسية خفيفة جدا جدا جدا»).
   In «العمل دون إنترنت» (#offBox): what the program itself takes, which is all that correcting a recitation needs, then each thing that is only there for ease, with its size
   and a button that frees it. Nothing is freed but by his press. What he frees is not brought back by itself: mus.lean holds 'm' (the pages of the mushaf) and 'e' (the
   engine for a whisper), read by phone.js (tight) and hams.js. The books and recitations he asked for himself are never touched here: their own screens open.
   Test hook: ?masaha=1 opens it. */
window.Masaha=(()=>{ 'use strict';
const $=i=>document.getElementById(i), AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), MB=b=>b>=1e9?AR((b/1e9).toFixed(1)).replace('.','٫')+' غيغابايت':AR(Math.max(b>0?1:0,Math.round(b/1e6)))+' ميغابايت';
const K='mus.lean', LS={get:k=>{ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } },set:(k,v)=>{ try{ v?localStorage.setItem(k,v):localStorage.removeItem(k); }catch(e){} }};
const lean=c=>LS.get(K).includes(c), put=(c,on)=>LS.set(K,[...'me'].filter(x=>x===c?on:lean(x)).join(''));
const APP=()=>window.MusahhihLib||null, EAR='model-ear1', PAGE=/\/data\/m5\/b?(\d{3})\.bin/, SEEN=['pages-v1','media-v1','gharib-v1','qac-v1','tadabbur-v1','mus-asbab-v1','mus-tfdb-v1'], OWN=['rec-v1','mns-v1'], FONT=/^https:\/\/fonts\./;
async function sum(name,f){ let b=0; if(!await caches.has(name)) return 0; const c=await caches.open(name), L=(await c.keys()).filter(q=>!f||f(q.url)); let i=0;
  await Promise.all([...Array(12)].map(async()=>{ while(i<L.length){ const r=await c.match(L[i++]).catch(()=>null); if(!r) continue; const n=!r.headers.get('content-encoding')&&+(r.headers.get('content-length')||r.headers.get('x-size'))||(r.type==='opaque'?1e5:(await r.blob()).size); b+=n; } })); return b; }
async function eng(k){ const v=await MusEng.kept.raw(k); if(!v) return 0; if(v.gz) return v.gz.size; if(!v.parts) return v.byteLength||0; let b=0; for(let i=0;i<v.parts;i++){ const p=await MusEng.kept.raw(k+'#'+i); b+=p?p.size:0; } return b; }
async function measure(){ const o={base:0,pages:0,ear:0,seen:0,rec:0,books:0}; for(const n of await caches.keys()) if(n.startsWith('shell-')) o.base+=await sum(n); o.pages=await sum('static-v1',u=>PAGE.test(u)); o.base+=await sum('static-v1',u=>!PAGE.test(u)); o.eng=await eng('model-int8')||await eng('model'); o.base+=o.eng; o.ear=await eng(EAR);
  for(const n of SEEN) o.seen+=await sum(n,u=>!FONT.test(u)); for(const n of OWN) o.rec+=await sum(n); if(APP()){ try{ const s=await Kull.saved(); o.rec+=s.rec; o.books=s.books; }catch(e){} try{ o.free=+APP().free(); }catch(e){} } return o; }
const drop={ async pages(){ put('m',1); const c=await caches.open('static-v1'), p=MushafCtx.page(); for(const q of await c.keys()){ const m=PAGE.exec(q.url); if(m&&Math.abs(+m[1]-p)>2) await c.delete(q); } },
  async ear(){ put('e',1); await MusEng.kept.cut(EAR,true); },
  async seen(){ for(const n of SEEN){ if(!await caches.has(n)) continue; const c=await caches.open(n); for(const q of await c.keys()) if(!FONT.test(q.url)) await c.delete(q); } } };
let S=null, busy=false, seq=0;
const row=(t,s,b,a,bt)=>'<div class="msr"><span class="n">'+t+(s?'<small>'+s+'</small>':'')+'</span><b>'+b+'</b>'+(a?'<button type="button" class="go" data-ms="'+a+'">'+bt+'</button>':'')+'</div>';
function draw(){ const e=$('msR'); if(!e) return; if(!S){ e.innerHTML='<div class="small">جارٍ حساب الأحجام…</div>'; return; } const o=S, X=(b,a)=>b>5e5?[MB(b),a,'احذف']:['٠','','']; let h=row('البرنامج وتصحيح التلاوة',o.eng?'الأساسي كله، ويعمل دون إنترنت':'',MB(o.base));
  h+=row('صفحات المصحف','ما لم يُحفظ منها يظهر نصًّا دون إنترنت',...X(o.pages,'pages')); if(o.ear||lean('e')) h+=row('سماع الهمس والصوت الخافت','',...(o.ear?X(o.ear,'ear'):['٠','ear+','نزّل']));
  h+=row('صور الكتب والمصاحف وأصوات القرّاء','',...X(o.seen,'seen')); if(o.books>5e5) h+=row('كتب ومصاحف نزّلتها','',MB(o.books),'books','افتح'); if(o.rec>5e5) h+=row('تلاوات نزّلتها','',MB(o.rec),'rec','افتح');
  h+='<div class="mst"><span>المجموع: '+MB(o.base+o.pages+o.ear+o.seen+o.books+o.rec)+'</span>'+(o.free>0?'<span>المساحة الفارغة في الجهاز: '+MB(o.free)+'.</span>':'')+'</div>'; if(o.pages+o.ear+o.seen>3e6) h+='<button type="button" class="go msa" data-ms="all">أبقِ الأساسي وحده</button>'; e.innerHTML=h; }
async function load(){ if(!('caches' in window)||busy) return; const n=++seq; draw(); try{ const o=await measure(); if(n===seq){ S=o; draw(); } }catch(e){ console.warn(e); if(!S&&$('msR')) $('msR').innerHTML=''; } }
async function click(ev){ const b=ev.target.closest('[data-ms]'); if(!b||busy) return; const a=b.dataset.ms;
  if(a==='ear+'){ put('e',0); b.disabled=true; b.textContent='جارٍ التنزيل…'; try{ Hams.again(); }catch(e){} return; }
  if(a==='books'||a==='rec'){ $('toolsD').close(); if(a==='books') LibMgr(); else Fawaid.openAudio('o'); return; }
  const all=a==='all'; if(!await Ask(all?'يبقى البرنامج وتصحيح التلاوة، وما نزّلته بنفسك من كتب وتلاوات. ويُحذف الباقي، ويعود حين تفتحه مع الإنترنت.':'ما حُذف يعود حين تفتحه مع الإنترنت.',{yes:'نعم، احذف',red:1})) return;
  busy=true; b.disabled=true; b.textContent='…'; if(window.__vbg) window.__vbg.stop=true; for(const k of all?['pages','ear','seen']:[a]) try{ await drop[k](); }catch(e){ console.warn(e); } busy=false; load(); }
function boot(){ const e=$('msR'); if(!e) return; const st=document.createElement('style'); st.textContent='#msR .msr{display:flex;align-items:center;gap:8px;min-height:46px;border-top:1px solid #e3ebe5;font-size:16px;line-height:1.35}#msR .msr:first-child{border-top:0}#msR .n{flex:1;color:#1d3b28;font-weight:700}#msR .n small{display:block;font-weight:400;font-size:13.5px;color:#51685a}#msR .msr b{font-size:15px;color:#1f5f35;white-space:nowrap}#msR .msr .go{font-size:15px;min-height:36px;padding:2px 12px}#msR .mst{display:flex;flex-wrap:wrap;gap:2px 14px;justify-content:space-between;font-size:15px;color:#33463b;padding:6px 0;border-top:1px solid #e3ebe5}#msR .msa{width:100%;font-size:16px;min-height:44px;margin-bottom:4px}'; document.head.append(st);
  e.addEventListener('click',click); let on=false; new IntersectionObserver(L=>{ const v=L[L.length-1].isIntersecting; if(v&&!on) load(); on=v; }).observe($('offBox')); $('offPlain').addEventListener('click',()=>put('m',0),true);
  if(/[?&]masaha=1/.test(location.search)) setTimeout(()=>UI2.setting('offBox'),2500); }
// no room even for the program: he is told, once in an opening
setTimeout(async()=>{ try{ if(await MusEng.kept.saved(1)||!await caches.has('sw-log')) return; const c=await caches.open('sw-log'); for(const q of await c.keys()) if(/quota|UnknownError/i.test(await (await c.match(q)).text())){ Phone.full('prog'); return; } }catch(e){} },40000);
boot(); return {lean,load,measure,_:{S:()=>S,drop}}; })();
