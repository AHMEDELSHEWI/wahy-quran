// أدوات القارئ: البحث في المصحف، العلامات والملاحظات، الاستماع والتكرار، اختبار الحفظ، مشاركة الآية صورة، وكلمات التذكير.
// يعمل فوق الصفحة الرئيسية من خلال window.MushafCtx، ولا يغيّر محرك السماع.
(function(){
'use strict';
const C=()=>window.MushafCtx;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, set(k,v,q){ const t=JSON.stringify(v); try{ window.Keep?Keep.put(k,t,q):localStorage.setItem(k,t); }catch(e){} }};
const name=s=>C().D().names[s-1]||'';
const place=a=>C().place?C().place(a):'سورة '+name(a.s)+'، الآية '+AR(a.a);
// the ayah's number as the mushaf on the screen has it (index.html, AYN); in a short line Hafs's stands under it where the two differ
const num=(a,w)=>C().num?C().num(a,w):a.a, hnum=a=>num(a)!==a.a?'بعدّ حفص '+AR(a.a)+'<br>':'';

// ---------- واجهة مشتركة: نافذة سفلية بعنوان وزر إغلاق ----------
const CSS=`
.adw .top{display:flex;justify-content:space-between;align-items:center}
.adw .top b{font-size:20px;color:var(--green)}
.adw .bd{padding:6px 14px 18px}
.adw .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.adw label.f{display:flex;flex-direction:column;gap:4px;font-size:15px;color:var(--soft);flex:1 1 140px}
.adw select,.adw input[type=search],.adw input[type=number],.adw textarea{font:inherit;font-size:17px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);width:100%;box-sizing:border-box}
.adw .pri{font:inherit;font-size:18px;font-weight:700;padding:12px 18px;border-radius:12px;border:0;background:var(--green);color:#fff;min-width:140px}
.adw .sec{font:inherit;font-size:16px;padding:10px 14px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
.adw .res{border-bottom:1px solid var(--line);padding:10px 2px;cursor:pointer}
.adw .res .q{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:25px;line-height:1.9;color:var(--ink)}
.adw .res .p{font-size:14px;color:var(--soft)}
.adw .res.slim{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 2px;min-height:40px}.adw .res.slim .q{font-size:19px;line-height:1.75}.adw .res.slim .p{flex:none;font-size:13px;line-height:1.35;text-align:end}
.adw .srP{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;font-size:15px;color:var(--soft)}
.adw .srP button{min-width:92px}.adw .srP button:disabled{opacity:.35}
.adw .res mark{background:#fff2c2;color:inherit;border-radius:4px}
.adw .chips{display:flex;flex-wrap:wrap;gap:6px}
.adw .chips button{font:inherit;font-size:15px;padding:6px 12px;border-radius:20px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35}
.adw .chips.mrl button{min-height:36px;padding:2px 10px;font-size:14px}
.adw .chips button[aria-pressed=true]{background:var(--green);color:#fff;border-color:var(--green)}
.adw table{border-collapse:collapse;width:100%;font-size:15px}.adw td,.adw th{border-bottom:1px solid var(--line);padding:7px 4px;text-align:start}
.abar{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px}
.abar button{font:inherit;font-size:15px;padding:7px 12px;border-radius:20px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35}
.mkcs{display:flex;justify-content:center;gap:6px;margin:0 0 6px}.mkcs button{padding:0;width:44px;height:40px;border-radius:12px;border:1px solid transparent;background:none;display:flex;align-items:center;justify-content:center}.mkcs button[aria-pressed=true]{border-color:#8a8f8c}.mkcs i{width:24px;height:24px;border-radius:50%}
.mkf{display:flex;gap:4px;margin:4px 0}.mkf button{font:inherit;font-size:15px;min-width:44px;height:40px;border-radius:12px;border:1px solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center;padding:0 10px}.mkf button[aria-pressed=true]{border:2px solid var(--green)}.mkf i{width:22px;height:22px;border-radius:50%}
.adw #adwK{flex-wrap:nowrap;gap:5px}.adw #adwK button{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px;border-radius:12px;line-height:1.35}.adw #adwK .rmz{background:#fff;border-radius:7px;padding:1px}
.abar button.on{background:#fff6dc;border-color:var(--gold);color:#6b4d10}
.atoast{position:fixed;left:12px;right:12px;bottom:88px;z-index:80;background:#fff;border:1px solid #d9cdea;border-radius:12px;padding:12px 14px;font-size:16px;box-shadow:0 6px 24px rgba(0,0,0,.12);color:#2b1f3d}.atoast[hidden]{display:none!important}
.adw .mkD{flex:none;width:46px;min-height:44px;padding:0;border:0;background:none;color:#b3261e;display:flex;align-items:center;justify-content:center;border-radius:12px;cursor:pointer}.adw .mkD:active{background:#fdf0ef}
.adw .mkR{display:flex;align-items:center;justify-content:space-between;gap:8px}.adw .res.mk{padding:2px 2px 8px}.adw .res.slim.mk{padding:0 2px;min-height:46px}.adw .res.slim.mk .q{flex:1 1 0;min-width:0}
.adw .mkU{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#f3f9f5;border-radius:12px;padding:2px 12px;margin-top:10px;font-size:15px}.adw .mkU button{font:inherit;font-weight:700;color:#17603a;text-decoration:underline;border:0;background:none;min-height:44px;padding:0 8px;flex:none}
.adw .mkQ{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;font-size:17px;line-height:1.6;color:#33463b;padding:14px 4px 6px}.adw .mkQ b{font-size:21px;color:#17603a}.adw .mkQ button{font:inherit;font-size:17px;font-weight:700;min-height:48px;width:100%;max-width:320px;border-radius:13px;border:1px solid #cfe3d5;background:#fff;color:#17603a}
.adw .sec.del{color:#b3261e;border-color:#eebcbc}.adw .mkQ button.yes{background:#b3261e;border-color:#b3261e;color:#fff}
.anote{background:#fffbea;border:1px solid #ecd89a;border-radius:10px;padding:8px 10px;margin:0 0 10px;font-size:16px;white-space:pre-wrap}
.lsbar{position:fixed;inset-inline:8px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:40;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.12);padding:8px 10px;display:flex;align-items:center;gap:8px}
.lsbar .t{flex:1;font-size:15px;color:var(--ink);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.lsbar button{display:grid;place-items:center;font:inherit;font-size:16px;min-width:44px;min-height:40px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
.lsbar[hidden],.tsbar[hidden],.adw [hidden]{display:none!important}
.tsbar{position:fixed;inset-inline:8px;top:calc(8px + env(safe-area-inset-top));z-index:40;background:#fff;border:2px solid var(--gold);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.12);padding:10px 12px}
.tsbar .q{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:24px;color:var(--green)}
.tsbar .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.tsbar button{font:inherit;font-size:16px;padding:8px 14px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
.tsbar button.pri{background:var(--green);color:#fff;border:0;font-weight:700}
.hsrch{background:none;border:0;color:inherit;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px}
`;
let styled=false;
function style(){ if(styled) return; styled=true; const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }
function dialog(id,title){ style(); let d=document.getElementById(id);
  if(!d){ d=document.createElement('dialog'); d.id=id; d.className='idx wd adw'; d.setAttribute('aria-label',title);
    d.innerHTML='<div class="top"><b></b><button class="x">إغلاق</button></div><div class="bd"></div>';
    d.querySelector('.x').onclick=()=>d.close(); document.body.appendChild(d); }
  d.querySelector('.top b').textContent=title; return d; }
function show(d){ try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } }
function goAyah(a){ const c=C(); c.select(a); }
const bare=w=>w.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').length+1;   // the room a word takes in a line
const cutA=(u,n)=>u.length>n?u.slice(0,n).replace(/\s+\S*$/,'')+' …':u;   // a long ayah is cut between two words, never inside one

// ---------- ١) البحث في المصحف (بلا تشكيل، وبرسم المصحف أو بالرسم المعتاد) ----------
// يوحّد الرسم العثماني والرسم المعتاد: يحذف التشكيل وعلامات الضبط، ويوحّد الهمزات، ويُسقط الألف والمسافات،
// فتطابق «الصلاة» «ٱلصَّلَوٰةَ»، و«يسألون» «يَسْـَٔلُونَ»، و«الكتاب» «ٱلْكِتَـٰبُ».
// كلمات المصحف تُقرأ بما فيها من حروف صغيرة تقوم مقام الحرف: إبرٰهـۧم، داوۥد، ٱلَّيل
const TM='[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*',   // العلامات بين الحروف
  R_IN=new RegExp('([\\u06E5\\u06E6])(?='+TM+'[\\u0621-\\u063A\\u0641-\\u064A\\u0671])','g'), R_LL=new RegExp('((?:^|\\s)(?:[وفبك]'+TM+')?ٱل)(?='+TM+'ي'+TM+'ل|\\u0651?\\u064E?\\u0651?\\u0640\\u0670'+TM+'(?:ت|\\u0654)|[\\u064B-\\u0652]*ذ\\u064E)','g');
const rasm=s=>s.replace(/[ايى]\u06DF/g,'')          // حرف زائد في الرسم: أفإي۟ن، ملإي۟ه، لشا۟ىء
    .replace(/\u06E7/g,'ي').replace(/\u06E8/g,'ن')    // إبرٰهـۧم، النبيـۧن، نـۨجى
    .replace(/ى\u0650\u06E6/g,'يي')                    // يُحْىِۦ، يَسْتَحْىِۦ: بياءين في الإملاء
    .replace(R_IN,(m,c)=>c==='\u06E5'?'و':'ي')       // داوۥد، يلوۥن، إۦلٰفهم (أما صلة الهاء في آخر الكلمة فتسقط)
    .replace(R_LL,'$1ل');                              // ٱلَّيل، ٱلَّـٰتى، ٱلَّـٰٓـٔى، ٱلَّذَان، ٱلَّذَين: بلامين في الإملاء
const isT=s=>/[\u064B-\u0652]/.test(s);   // نص مشكول (المصحف) أو بلا تشكيل (ما يكتبه القارئ)
function norm(s){ s=String(s); const tsh=isT(s); if(tsh) s=rasm(s);
  return s
  .replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660))
  .replace(/([\u064B\u064E])ى(?![\u0670\u064B-\u0652])/g,'$1').replace(/ى(?=[\u0670])/g,'').replace(/ى/g,tsh?'ي':'')   // «موسى، على، هدى» تُكتب بالألف المقصورة: تُسقط كالألف
  .replace(/وٰ/g,'ا').replace(/\u0670/g,'ا')
  .replace(/[ٱأإآ]/g,m=>m==='آ'?'ءا':m==='ٱ'?'ا':'ء').replace(/[ؤئ\u0654\u0655]/g,'ء')
  .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g,'')
  .replace(/ة/g,'ه')
  .replace(/ا/g,'').replace(/([وي])\1+/g,'$1').replace(/[^\u0621-\u064A0-9]/g,''); }
// what is typed without its hamza (الارض، امنوا، ال عمران) is looked for without it on both sides
const soft=s=>s.replace(/ء/g,'').replace(/([وي])\1+/g,'$1');
let NX=null, NS2=null; const NW=new Map(), nw=w=>{ let v=NW.get(w); if(v==null) NW.set(w,v=norm(w)); return v; };
function indexSoft(){ if(NS2) return NS2; NS2=index().map(r=>{ let s='', st=[]; for(const w of r.W){ st.push(s.length); s+=soft(nw(w)); } return {a:r.a,s,st,W:r.W}; }); return NS2; }
function index(){ if(NX) return NX; const ay=C().ayat(); NX=ay.map(a=>{ const W=a.u.split(' '); let s='', st=[]; for(const w of W){ st.push(s.length); s+=nw(w); } return {a,s,st,W}; }); return NX; }
const fold=s=>s.replace(/\u0670/g,'ا').replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();   // اسم السورة كما يُكتب عادة: بهمزة أو بغيرها، وبالتاء أو الهاء
const SURAS=()=>C().D().names.map((n,i)=>({i:i+1,n:fold(n)}));
const dig=q=>q.replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660)).trim();
// names of surahs in daily use, beside those of the mushaf
const ALSO={'تبارك':67,'براه':9,'الدهر':76,'المومن':40,'حم السجده':41,'بني اسراييل':17,'ن':68,'نون':68,'القتال':47,'عم':78,'عم يتسالون':78};
// the ayah that the mushaf on the page numbers n: the number typed may be read off it (the one that Hafs numbers n is shown under it)
function byNum(s,n){ const c=C(); return c.num?c.ayat().find(a=>a.s===s&&!(c.bism&&c.bism(a))&&c.num(a,0)<=n&&n<=c.num(a)):null; }
function parseRef(q){ q=dig(q).replace(/(\d)\s*(?:-|–|—|إلى|الى)\s*\d{1,3}$/,(m,d,i,s)=>/^\s*\d+$/.test(s.slice(0,i+1))?m:d);   // a range opens at its first ayah
  let m=q.match(/^(\d{1,3})\s*[:：\/\-،, ]\s*(\d{1,3})$/); if(m) return {s:+m[1],a:+m[2]};
  m=q.match(/^(?:سوره|سورة)?\s*(.+?)(?:[\s،,:]*(?:ال)?[اآ]ي[ةه])?[\s،,:]*(\d{1,3})?$/); if(!m) return null; const nq=fold(m[1]); if(!nq) return null;
  const s=SURAS().find(x=>x.n===nq||x.n==='ال'+nq||x.n==='ال '+nq)||(ALSO[nq]&&{i:ALSO[nq]}); return s?{s:s.i,a:m[2]?+m[2]:1}:null; }
// «جزء 5»، «حزب 3»، «صفحة 100»، أو رقم وحده (صفحة)
function parsePlace(q){ q=q.replace(/^\s*((?:ال)?جز[ءؤئ])\s+(عم|عمّ|تبارك)\s*$/,(m,j,n)=>j+(n==='تبارك'?' 29':' 30')); const m=dig(q).match(/^(?:(?:ال)?(جز[ءؤئ]|حزب|صفح[ةه])\s*)?(\d{1,3})$/); if(!m) return null; const n=+m[2], k=!m[1]||m[1][0]==='ص'?'p':m[1][0]==='ج'?'juz':'hizb', nm=k==='p'?'الصفحة ':k==='juz'?'الجزء ':'الحزب ', top=k==='p'?604:k==='juz'?30:60;
  if(!(n>=1&&n<=top)) return {say:(k==='p'?'صفحات المصحف ':k==='juz'?'أجزاء القرآن ':'أحزاب القرآن ')+AR(top)+'.'};
  if(k==='p') return {t:nm+AR(n),p:n}; const r=typeof Himma!=='undefined'?Himma.range(k,n,n):[0,-1]; if(!r||r[1]<r[0]) return null; const a=C().ayat()[r[0]]; return {t:nm+AR(n),p:C().pageOf(a),a}; }
const noYa=w=>soft(nw(w)).replace(/ي$/,''); let NS3=null; function indexYa(){ return NS3||(NS3=index().map(r=>{ let s='', st=[]; for(const w of r.W){ st.push(s.length); s+=noYa(w); } return {a:r.a,s,st,W:r.W}; })); }
// الكلمة نفسها بألفاتها، لا ما يوافقها بعد حذف الألف: «قال» غير «قُلْ»، و«كتاب» غير «كُتِبَ»
const hmz=w=>(w.match(/[أإ]/g)||[]).join(''), KW=new Map(), keys=w=>{ let k=KW.get(w); if(!k){ const t=(isT(w)?rasm(w):w).replace(/ىٰ/g,'ى'); KW.set(w,k=[t.replace(/وٰ/g,'ا'),t.replace(/\u0670/g,'')].map(s=>[fold(s),fold(s.replace(/\u064B[\u06D6-\u06ED]*ا(?=[\u06D6-\u06ED]*$)/,''))])); k.push(hmz(w)); } return k; };
function search(q){ q=q.trim(); const one=!/\s/.test(q), HZ=/[ءأإآؤئ]/, N=(t,f)=>t.trim().split(/\s+/).map(w=>f(w)).join('');
  const run=(t,strict)=>{ const S=find(N(t,norm),index(),one); if(HZ.test(t)&&(S.full||strict)) return S; const T=find(N(t,w=>soft(norm(w))),indexSoft(),one); if(HZ.test(t)&&S.n) return T.full?T:S; return T.n>S.n||T.full>S.full?T:S; };
  const join=(S,T,ok)=>{ if(!S.n) return T; const M=new Map(S.list.map(x=>[x.a,x])); let ch=0; for(const x of T.list) if(ok(x)){ const m=M.get(x.a); if(!m||(x.rk||0)>(m.rk||0)){ M.set(x.a,x); ch=1; } const o=M.get(x.a); for(const y of [m,x]) if(y&&y!==o) y.ws.forEach(w=>o.ws.add(w)); } if(!ch) return S;
    const L=[...M.values()].sort((x,y)=>(y.rk||0)-(x.rk||0)||x.a.s-y.a.s||x.a.a-y.a.a); return {n:L.length,full:L.filter(x=>x.rk===2).length,list:L}; };
  const q0=q; if(!isT(q)) q=q.replace(/آء/g,'اء').replace(/((?:^|\s)[وفبلك]{0,2}(?:ال|ل)?(?:صل|زك|حي|نج|غد|من|مشك))و([ةه])(?=\s|$)/g,'$1ا$2').replace(/((?:^|\s)[وفبلك]{0,2}(?:ال|ل)?)ربوا(?=\s|$)/g,'$1ربا');   // كما تُكتب في المصحف بلا علاماتها: الصلوة، الزكوة، الربوا
  q=q.replace(/(^|\s)([وفبك]{0,2})اليل(?=\s|$)/g,'$1$2الليل').replace(/(^|\s)([وفبلك]{0,2})شئ(?=\s|$)/g,'$1$2شيء').replace(/ىء/g,'يء'); let S=run(q); if(/صلوه(\s|$)/.test(q0)) S=join(S,run(q0,1),x=>x.rk===2);   // «ثم الجحيم صلُّوه» غير «الصلوه»
  const y=q.replace(/ى(?=\s|$)/g,'ي'); if(y!==q) S=join(S,run(y,1),x=>x.rk===2);                            // «الذى، فى، يهدى»: ياء بلا نقط
  if(!S.full&&/[يى](?=\s|$)/.test(q)) S=join(S,find(N(q,noYa),indexYa(),one),x=>x.rk===2);                    // «عيسي، الضحي»، و«ذى القربى» معًا
  const t=q.replace(/ة(?=\s|$)/g,'ت'); if(t!==q) S=join(S,run(t,1),x=>x.en);                                  // رحمت، نعمت، امرأت، سنت … بالتاء المفتوحة في مواضع من المصحف
  const Q=q.split(/\s+/).map(w=>{ const k=fold(isT(w)?rasm(w):w); return [k,/ة$/.test(w)?k.slice(0,-1)+'ت':k,hmz(w)]; }), is=(w,k,t)=>{ const K=keys(w); return (K[t].includes(k[0])||!t&&K[0].includes(k[1]))&&!(k[2]&&k[2]!==K[2]&&k[2].length===K[2].length); };
  let ex=0; for(let t=0;t<2&&!ex;t++) for(const x of S.list) if(x.rk===2){ const i=[...x.ws].find(i=>Q.every((k,j)=>x.W[i+j]&&is(x.W[i+j],k,t))); if(i!=null){ x.rk=3; x.at=i; ex++; } }   // t=1: ما لا تُكتب ألفه في الإملاء أيضًا: هذا، ذلك، الرحمن
  if(ex&&ex<S.full){ S.list.sort((x,y)=>(y.rk||0)-(x.rk||0)); S.full=ex; S.near=1; }   // near: في الباقي ما يوافقها في الحروف دون الألف، لا جزء من كلمة فقط
  return S; }
function find(nq,X,one){ if(nq.length<2) return {n:0,full:0,list:[]}; const out=[];   // one: كلمة واحدة، فلا تُجمع حروفها من كلمتين إلا إن كانتا تامتين (أينما = أين ما)
  for(let ri=0;ri<X.length;ri++){ const r=X[ri], L=r.s.length, st=r.st, end=w=>w+1<st.length?st[w+1]:L, ws=new Set(); let rk=0, en=0, at;
    for(let i=r.s.indexOf(nq);i>=0;i=r.s.indexOf(nq,i+1)){ const e=i+nq.length, z=st.includes(e)||e===L, k=(st.includes(i)?1:0)+(z?1:0), hit=[]; for(let w=0;w<st.length;w++) if(st[w]<e&&end(w)>i) hit.push(w);
      if(one&&hit.length>1&&k<2) continue; hit.forEach(w=>ws.add(w)); if(at==null||k>rk){ rk=k; at=hit[0]; } if(z) en=1; }
    if(ws.size){ out.push({a:r.a,ws,W:r.W,rk,en,at}); continue; }
    const nx=X[ri+1]; if(one||!nx||nx.a.s!==r.a.s) continue;   // اللفظ يبدأ في آية وينتهي في التي بعدها
    const j=(r.s+nx.s.slice(0,nq.length)).indexOf(nq); if(j<0||j>=L) continue;
    for(let w=0;w<st.length;w++) if(end(w)>j) ws.add(w); if(ws.size) out.push({a:r.a,ws,W:r.W,cont:nx.a}); }
  out.sort((x,y)=>(y.rk||0)-(x.rk||0));   // الكلمة كاملة أولًا، ثم ما كانت جزءًا من كلمة
  return {n:out.length,full:out.filter(x=>x.rk===2).length,list:out}; }
// one screen at a time, as many whole rows as fit (his rule: no list longer than the screen); gives back what lays the rows again when the screen changes
function pager(d,R,L,row,keep,turned,from){ const box=document.createElement('div'), nav=document.createElement('div'); box.className='pgx'; nav.className='srP'; if(keep==null) keep=62+Math.max(0,d.querySelector('.bd').getBoundingClientRect().bottom-R.getBoundingClientRect().bottom);   // what stands under the list stays on the screen
  R.append(box,nav);
  const st=from?from.filter((x,i)=>!i||x<L.length):[0]; let p=st.length-1, end=0;
  const room=()=>{ const vv=window.visualViewport, H=Math.min(innerHeight,vv?vv.height:innerHeight), m=parseFloat(getComputedStyle(d).maxHeight); return Math.min(H-8,m>0?m:H)-(box.getBoundingClientRect().top-d.getBoundingClientRect().top+d.scrollTop)-keep; };
  const draw=()=>{ box.innerHTML=''; nav.innerHTML=''; const max=room(); let i=st[p]; for(;i<L.length;i++){ box.insertAdjacentHTML('beforeend',row(L[i])); if(i>st[p]&&box.offsetHeight>max){ box.lastElementChild.remove(); break; } } end=i;
    const say=()=>{ if(p||end<L.length) nav.innerHTML='<button type="button" class="sec" data-sp="-1"'+(p?'':' disabled')+'>السابقة</button><span>'+AR(st[p]+1)+(end>st[p]+1?' إلى '+AR(end):'')+' من '+AR(L.length)+'</span><button type="button" class="sec" data-sp="1"'+(end<L.length?'':' disabled')+'>التالية</button>'; };
    say(); while(d.open&&d.scrollHeight>d.clientHeight+1&&end>st[p]+1){ box.lastElementChild.remove(); end--; say(); } };
  nav.onclick=e=>{ const x=e.target.closest('[data-sp]'); if(!x) return; e.stopPropagation(); if(x.dataset.sp==='1'){ if(end>=L.length) return; st[p+1]=end; p++; } else if(p) p--; if(turned) turned(); draw(); };
  draw(); R.at=()=>st.slice(0,p+1); return ()=>{ if(!d.open||!box.isConnected) return; const f=st[p]; st.length=0; st.push(0); p=0; if(f){ st.push(f); p=1; } draw(); }; }
let refT=0; addEventListener('resize',()=>{ clearTimeout(refT); refT=setTimeout(()=>document.querySelectorAll('dialog.adw[open] .bd,#dwD[open] .dwbody').forEach(b=>b.refit&&b.refit()),200); });
// البحث بالمعنى: في كلام «التفسير الميسر» لا في لفظ الآية؛ تُعرض الآية ومكانها وحدهما، ويُحفظ النص على الجهاز بعد أول مرة
let MN=null, MNP=null; const MNU='https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@1.2.3/tafsir/ar-tafsir-muyassar/';
const mfold=s=>fold(String(s||'').replace(/<[^>]*>/g,' ')).replace(/[^\u0621-\u064A ]/g,' ').replace(/\s+/g,' ').trim();
function meanLoad(tell){ if(MN) return Promise.resolve(MN); if(MNP) return MNP;
  MNP=(async()=>{ const out=new Map(); let n=0, k=1; const one=async s=>{ let er; for(let t=0;t<3;t++){ try{ const r=await fetch(MNU+s+'.json'); if(!r.ok) throw new Error(r.status); const j=await r.json(); for(const x of Array.isArray(j)?j:j.ayahs||[]) out.set((x.surah||s)+':'+x.ayah,mfold(String(x.text||'').replace(/^\s*تسمية السورة[\s\S]*(?:\[\s*التفسير\s*\]|\n\s*•[^\n]*\n)/,' ')));   /* a surah's first ayah opens with its name and its aims: not the ayah's meaning */ tell&&tell(++n); return; }catch(e){ er=e; } } throw er; };
    await Promise.all(Array.from({length:8},async()=>{ while(k<=114) await one(k++); })); return MN=out; })().catch(e=>{ MNP=null; throw e; }); return MNP; }
const MST=new Set('في من عن على الي ما هو هي ان او لا ثم قد كل هذا هذه ذلك التي الذي الذين'.split(' '));
// الكلمة بلا سوابقها ولواحقها الشائعة، فيقع «الوالدين» على «والديه، بوالدته»، و«الصبر» على «بالصبر، والصبر»
const stem=w=>{ if(/^و?[بل]?(?:ال|ل)?والد(?:ا|ان|ات|ه|ته|تي|تك|اه|اك|ي|يه|يك|هم|هما|يهم)?$/.test(w)||/^و?(?:[بك]?ال|لل)والدين$/.test(w)) return 'والد'; let x=w.replace(/^[وف](?=.{4})/,'').replace(/^(?:بال|كال|لل|ال)(?=.{2})/,'').replace(/^[بل](?=.{4})/,''); const y=x.replace(/(?:هما|كما|هم|هن|كم|كن|ها|نا|ه|ك)$/,''); if(y.length>=3) x=y; const z=x.replace(/(?:تين|ين|ون|ان|ات|ت|ي|ا)$/,''); return z.length>=(y===x&&x!==w?3:2)?z:x; };
const SYN=['بر احسان احسن','خوف خشية','مغفرة عفو','صدقة انفاق','كذب افتراء','بخل شح','كبر استكبار تكبر','مال اموال','يتيم يتامي ايتام','زوجه ازواج نساء','ولد اولاد ابناء','نبي انبياء','فقير فقراء','مسكين مساكين'].map(g=>g.split(' ').map(stem));   // ألفاظ متقاربة المعنى من وضع البرنامج، وزنها دون اللفظ نفسه
let MW=null;   // جذوع كلمات كل آية، تُحسب مرة واحدة
function searchMean(q){ const RW=mfold(q).split(' ').filter(w=>w.length>1&&!MST.has(w)), Q=[...new Set(RW.map(stem))]; if(!Q.length) return null; const RQ=Q.map(k=>new RegExp(' [وفب]?'+RW.find(w=>stem(w)===k)+' '));   // اللفظ بعينه يقدَّم على ما اشترك معه في الجذع
  if(!MW){ MW=new Map(); const S=new Map(), st=w=>{ let v=S.get(w); if(v==null) S.set(w,v=stem(w)); return v; }; for(const [k,t] of MN) { const W=t.split(' ').map(st); if(/الاب والام|الام والاب|امك وابيك|ابيك وامك/.test(t)) W.push('والد'); MW.set(k,W); } }
  const hit=(W,k)=>{ let b=0; const pl=k.length===3?'ا'+k.slice(0,2)+'ا'+k[2]:'';   const ag=k.length===2?k[0]+'ا'+k[1]:''; /* البصر والأبصار، والبرّ والبارّ */ for(const s of W){ if(s===k||s===pl||(/^[بلكوف]/.test(s)&&s.slice(1)===k)||s===ag) return 1; if((k.length>2&&s.startsWith(k))||(/^[يتن]/.test(s)&&s.startsWith(k,1)&&s.length<k.length+4)) b=0.6; else if(!b&&k.length>3&&s.includes(k)) b=0.4; } return b; };
  const A=C().ayat(), H=[], df=Q.map(()=>0), NR=Q.map(k=>[...new Set(SYN.filter(g=>g.includes(k)).flat())].filter(y=>y!==k)); for(const a of A){ const W=MW.get(a.s+':'+a.a); if(!W) continue; const h=Q.map((k,i)=>Math.max(hit(W,k),...NR[i].map(y=>.7*hit(W,y)))+(RQ[i].test(' '+MN.get(a.s+':'+a.a)+' ')?.4:0)); if(!h.some(Boolean)) continue; h.forEach((x,i)=>{ if(x) df[i]++; }); H.push({a,h,n:h.filter(Boolean).length}); }
  const w=df.map((n,i)=>Math.log(1+A.length/(n||1))*(Q[i].length<3?.6:1)), L=H.map(x=>({a:x.a,n:x.n,sc:x.h.reduce((s,v,i)=>s+v*w[i],0)})).sort((x,y)=>y.n-x.n||y.sc-x.sc), all=L.filter(x=>x.n===Q.length);   // الكلمة النادرة أدلّ من الشائعة
  if(Q.length===1) return all; const top=Math.max(...w); return all.concat(L.filter(x=>x.n<Q.length&&x.sc>=top*0.6).sort((x,y)=>y.sc-x.sc).slice(0,Math.max(0,40-all.length))); }
const MOK=m=>(m!=='maraji'||window.Maraji)&&(m!=='sual'||window.Sual);
const MODES=[['lafz','اللفظ','اكتب كلمة أو جزءًا من آية، أو اسم سورة ورقم آية','find'],['jidhr','الجذر','اكتب جذرًا أو كلمة، مثل: ع ل م، أو يعلمون','root'],['mana','المعنى','اكتب معنى تبحث عنه، مثل: بر الوالدين','meaning'],['sual','اسأل','اسأل بكلامك، مثل: فيمن نزلت عبس وتولى؟','ask'],['maraji','المراجع','اكتب كلمة لأبحث عنها في الكتب المرجعية','book']];
function slimRow(a,W,ws,at,cont){ let l=at!=null?at:Math.min(...ws), r=l; while(ws.has(r+1)&&r-l<5) r++; let n=0; for(let i=l;i<=r;i++) n+=bare(W[i]);
  for(let go=1;go;){ go=0; if(r+1<W.length&&n+bare(W[r+1])<=24){ n+=bare(W[++r]); go=1; } if(l>0&&n+bare(W[l-1])<=24){ n+=bare(W[--l]); go=1; } }
  return '<div role="button" class="res slim" data-k="'+a.s+':'+a.a+'"><div class="q">'+(l?'… ':'')+W.slice(l,r+1).map((w,i)=>ws.has(l+i)?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')+(r<W.length-1||cont?' …':'')+'</div><div class="p">'+esc(name(a.s))+' '+AR(num(a))+'<br>'+hnum(a)+'صفحة '+AR(C().pageOf(a))+'</div></div>'; }
/* the window «قصص القرآن وخرائطه» is found from the search box by what it holds, and by «مدارات», the name of the app its idea came from: he looked for it by that name (Jan 1 2027). [words, tab] */
const TOOLW=[['مدارات القران',''],['قصص القران',''],['قصص الانبياء',''],['قصه',''],['خرائط القران','t-m'],['خريطه القران','t-m'],['اماكن القران','t-m'],['احصاءات القران','t-h'],['احصائيات القران','t-h'],['احصاء','t-h']];
function toolFor(v){ const w=String(v).replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[«»"]/g,'').replace(/\s+/g,' ').trim().replace(/^ال/,''); if(w.length<3) return null;
  const x=/^قصه /.test(w)?TOOLW[0]:TOOLW.find(x=>x[0]===w||x[0].split(' ')[0]===w||(w.length>3&&x[0].startsWith(w))); return x?{k:x[1]}:null; }
function openSearch(o){ if(!window.Bahth){ const x=document.createElement('script'); x.src='bahth.js?v=3'; x.onload=()=>openSearch(o); document.head.appendChild(x); return; } const d=dialog('adwSrch','البحث في المصحف'), b=d.querySelector('.bd');
  if(!b.dataset.ok){ b.dataset.ok=1;
    b.innerHTML='<input type="search" id="adwQ" placeholder="اكتب كلمة أو جزءًا من آية، أو اسم سورة ورقم آية" aria-label="ابحث في المصحف" autocomplete="off"><div class="chips" id="adwK" style="margin-top:8px"></div><div class="small" id="adwN" style="margin:8px 2px">يبحث في نص المصحف كله بلا تشكيل، ويطابق الرسم العثماني والرسم المعتاد معًا.</div><div id="adwR"></div>';
    let t=0, md='lafz', sq=0; const q=b.querySelector('#adwQ'), K=b.querySelector('#adwK');
    b.mode=m=>{ md=MODES.some(x=>x[0]===m&&MOK(m))?m:'lafz'; K.innerHTML=MODES.filter(x=>MOK(x[0])).map(x=>'<button type="button" data-k-mode="'+x[0]+'" aria-pressed="'+(x[0]===md)+'">'+Rmz.svg(x[3],null,20)+x[1]+'</button>').join(''); q.placeholder=MODES.find(x=>x[0]===md)[2]; };
    K.onclick=e=>{ const x=e.target.closest('[data-k-mode]'); if(!x) return; b.mode(x.dataset.kMode); run(); };
    q.oninput=()=>{ clearTimeout(t); t=setTimeout(run,md==='sual'&&q.value.trim()?700:180); };
    q.onkeydown=e=>{ if(e.key==='Enter'){ clearTimeout(t); if(md==='sual') window.Sual.keep(q.value); run(); } };
    b.querySelector('#adwR').onclick=e=>{ const u=e.target.closest('[data-toask]'); if(u){ window.Sual.keep(q.value); b.mode('sual'); run(); return; } const tl=e.target.closest('[data-tool]'); if(tl){ rememberQ(q.value); d.close(); window.QISAS().then(x=>x.open(tl.dataset.tool||undefined),()=>Say('تعذّر التحميل، فتأكد من الاتصال ثم أعد المحاولة.')); return; } const g=e.target.closest('[data-pg]'); if(g){ rememberQ(q.value); d.close(); C().go(+g.dataset.pg); return; } const r=e.target.closest('[data-k]'); if(!r) return; const a=C().idx()[r.dataset.k]; if(!a) return; rememberQ(q.value); d.close(); goAyah(a); };
    function other(v,R,N){ const my=sq, live=()=>my===sq; b.refit=null;
      if(md==='sual'){ N.textContent=''; window.Sual.run(v,{R,b,d,q,live,run,i:b.ask}); return; }
      if(md==='maraji'){ N.textContent=''; window.Maraji.find(v,R); return; }
      if(md==='jidhr'){ N.textContent=''; window.Bahth.into(R,v,{live,set,refit:f=>{ b.refit=f; },list:(box,L,row)=>{ box.innerHTML=''; b.refit=pager(d,box,L,row,100,()=>q.blur()); }}); return; }
      N.textContent='يبحث في كلام «التفسير الميسر» (مجمع الملك فهد) على الآية، لا في لفظها.'; if(!v||mfold(v).length<2){ R.innerHTML=''; return; }
      if(!MN){ R.innerHTML='<div class="small">جارٍ تجهيز البحث بالمعنى، أول مرة فقط: <span id="adwM">٠</span> من ١١٤ سورة</div>'; meanLoad(n=>{ const e=document.getElementById('adwM'); if(e) e.textContent=AR(n); }).then(()=>{ if(live()) run(); },()=>{ if(live()){ R.innerHTML='<div class="small">تعذّر التجهيز الآن. تأكد من الاتصال بالإنترنت.</div><button type="button" class="sec" style="margin-top:8px">أعد المحاولة</button>'; R.querySelector('button').onclick=e=>{ e.stopPropagation(); run(); }; } }); return; }
      const L=Bahth.keep(searchMean(v)); R.innerHTML=Bahth.scope(); if(!L||!L.length){ N.textContent=L?'لا توجد آية بهذا المعنى في كلام «التفسير الميسر». جرّب كلمة أخرى تؤدي المعنى.':'اكتب كلمة أوضح للمعنى الذي تريده.'; return; }
      N.textContent='أقرب الآيات إلى هذا المعنى في كلام «التفسير الميسر»، والأقرب أولًا.';
      b.refit=pager(d,R,L,x=>'<div role="button" class="res slim" data-k="'+x.a.s+':'+x.a.a+'"><div class="q">'+esc(cutA(x.a.u,64))+'</div><div class="p">'+esc(name(x.a.s))+' '+AR(num(x.a))+'<br>'+hnum(x.a)+'صفحة '+AR(C().pageOf(x.a))+'</div></div>',62,()=>q.blur()); }
    const set=x=>{ q.value=x; q.blur(); run(); };
    function run(){ const v=q.value.trim(), R=b.querySelector('#adwR'), N=b.querySelector('#adwN'); sq++; if(md!=='lafz') return other(v,R,N);
      if(!v){ N.textContent='يبحث في نص المصحف كله بلا تشكيل، ويطابق الرسم العثماني والرسم المعتاد معًا.'; R.innerHTML=Bahth.scope()+recentHTML(); return; }
      const pl=parsePlace(v), ref=pl||parseRef(v); let h=''; if(!ref&&window.Sual&&window.Sual.isQ(v)) h='<div role="button" class="res" data-toask="1"><div class="p">هذا سؤال؟ اضغط لترى جوابه من الكتب</div></div>';
      if(pl) h+=pl.say?'<p class="small">'+pl.say+'</p>':'<div role="button" class="res" data-pg="'+pl.p+'"><div class="p">انتقل إلى '+pl.t+(pl.a?'، صفحة '+AR(pl.p):'')+'</div>'+(pl.a?'<div class="q">'+esc(cutA(pl.a.u,140))+'</div>':'')+'</div>'; else
      if(ref){ const a=C().idx()[ref.s+':'+ref.a], o=byNum(ref.s,ref.a), go=a=>'<div role="button" class="res" data-k="'+a.s+':'+a.a+'"><div class="p">انتقل إلى '+esc(place(a))+'، صفحة '+AR(C().pageOf(a))+'</div><div class="q">'+esc(cutA(a.u,140))+'</div></div>'; if(a||o) h+=(o&&o!==a?go(o):'')+(a?go(a):''); else { const nm=C().D().names[ref.s-1], n=nm&&C().ayat().filter(x=>x.s===ref.s).length; h+='<p class="small">'+(nm?'عدد آيات سورة '+esc(nm)+' '+AR(n)+(nm&&n&&num(C().ayat().filter(x=>x.s===ref.s).pop())!==n?' بعدّ حفص':'')+'.':'عدد سور القرآن ١١٤.')+'</p>'; } }
      const S=Bahth.lafz(v,search,R,run,set), tl=window.QISAS&&toolFor(v); if(tl) h+='<div role="button" class="res" data-tool="'+tl.k+'" style="display:flex;align-items:center;gap:8px;color:var(--green);font-weight:700;font-size:17px;min-height:48px">'+Rmz.svg('stories',null,24)+'<span>افتح «قصص القرآن وخرائطه»</span></div>'; if(!h&&!ref&&!S.n&&window.Sual&&window.Sual.isQ(v,1)) h='<div role="button" class="res" data-toask="1"><div class="p">هذا سؤال؟ اضغط لترى جوابه من الكتب</div></div>';
      const cnt=n=>n===1?'آية واحدة':n===2?'آيتين':AR(n)+(n%100>=3&&n%100<=10?' آيات':' آية'); N.textContent=S.n?(S.full&&S.full<S.n?'اللفظ كلمةً كاملة في '+cnt(S.full)+(S.near?'، وما يقاربه في ':'، وجزءًا من كلمة في ')+cnt(S.n-S.full)+'.':'وُجد في '+cnt(S.n)+'.'):(ref?'':norm(v).length<2||soft(norm(v)).length<2?'اكتب حرفًا آخر على الأقل ليبدأ البحث.':'لا توجد آية بهذا اللفظ. جرّب كلمة أقصر أو كلمة أخرى من الآية.'); if(S.note) N.textContent=S.note; if(tl&&!S.n) N.textContent='';
      // many results: one line each, the words around the match and the place beside them
      const many=S.list.length>4;
      const slim=x=>slimRow(x.a,x.W,x.ws,x.at,x.cont);
      const row=x=>{ if(x.html) return x.html(); if(many) return slim(x); const a=x.a; let txt=x.W.map((w,i)=>x.ws.has(i)?'<mark>'+esc(w)+'</mark>':esc(w));
        const f=x.at!=null?x.at:Math.min(...x.ws); if(x.W.length>26){ const s0=Math.max(0,f-8), s1=Math.min(x.W.length,f+18); txt=(s0?['…']:[]).concat(txt.slice(s0,s1)).concat(s1<x.W.length?['…']:[]); }
        return '<div role="button" class="res" data-k="'+a.s+':'+a.a+'"><div class="q">'+txt.join(' ')+(x.cont?' …':'')+'</div><div class="p">'+esc(place(a))+(x.cont?' وما بعدها':'')+'، صفحة '+AR(C().pageOf(a))+'</div></div>'; }
      R.innerHTML=h; Bahth.bar(R,S); if(S.list.length) b.refit=pager(d,R,S.list,row,76,()=>q.blur()); else b.refit=null; } b.run=run;
  }
  o=o&&o.mode?o:{}; b.ask=o.i!=null?o.i:null; b.mode(o.mode||'lafz'); b.querySelector('#adwQ').value=o.q||''; b.run(); show(d); b.run(); setTimeout(()=>{ const q=b.querySelector('#adwQ'); q.focus(); q.select(); },60); }
function rememberQ(v){ v=v.trim(); if(!v) return; const L=LS.get('mus.srch',[]).filter(x=>x!==v); L.unshift(v); LS.set('mus.srch',L.slice(0,25)); }
function recentHTML(){ const L=LS.get('mus.srch',[]); if(!L.length) return ''; return '<div class="small" style="margin:6px 2px">آخر ما بحثت عنه:</div><div class="chips">'+L.slice(0,10).map(v=>'<button type="button" data-rq="'+esc(v)+'">'+esc(v)+'</button>').join('')+'</div>'; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-rq]'); if(!b) return; const q=document.getElementById('adwQ'); if(q){ q.value=b.dataset.rq; q.dispatchEvent(new Event('input')); } });

// ---------- ٢) العلامات والملاحظات ----------
const MK='mus.marks';
const marks=()=>LS.get(MK,{});
function isMarked(k){ return !!marks()[k]; }
// a mark has one of five colours, chosen after it is put (as in «بركة»); gold is the first and is not written
const MKC=[['#d9a400','ذهبي'],['#2e9e5b','أخضر'],['#2f74d0','أزرق'],['#d0453b','أحمر'],['#8a4fc4','بنفسجي']];
const mkc=o=>MKC[o&&o.c||0]||MKC[0], starH=o=>o.star?'<span style="color:'+mkc(o)[0]+'">★</span> ':'';
function setColour(a,c){ const M=marks(), o=M[a.s+':'+a.a]; if(!o) return; if(c) o.c=c; else delete o.c; LS.set(MK,M); }
function toggleMark(a){ const M=marks(), k=a.s+':'+a.a; if(M[k]&&!M[k].note) delete M[k]; else if(M[k]) M[k].star=!M[k].star; else M[k]={t:Date.now(),star:true}; if(M[k]&&!M[k].star&&!M[k].note) delete M[k]; LS.set(MK,M); }
function setNote(a,txt){ const M=marks(), k=a.s+':'+a.a; txt=String(txt||'').trim(); const o=M[k]||{t:Date.now(),star:false}; o.note=txt; o.t=Date.now(); if(!o.note&&!o.star) delete M[k]; else M[k]=o; LS.set(MK,M); }
// شريط في لوحة الآية: علامة، ملاحظة، استمع من هنا، مشاركة صورة
// a note being written is never lost: it is kept when the panel closes, when another word opens in it, and when he leaves the program
function keepNote(ed){ const k=ed.dataset.ak, a=C().idx()[k], v=ed.querySelector('textarea').value.trim(); if(a&&v&&v!==((marks()[k]||{}).note||'')){ setNote(a,v); return true; } }
document.addEventListener('close',e=>{ const ed=e.target&&e.target.querySelector&&e.target.querySelector('.anoteE'); if(ed){ if(keepNote(ed)) toast('حُفظت ملاحظتك.'); ed.remove(); } },true);
document.addEventListener('visibilitychange',()=>{ const ed=document.hidden&&document.querySelector('.anoteE'); if(ed) keepNote(ed); });
function bar(a){ style(); const k=a.s+':'+a.a;
  const ed=document.querySelector('.anoteE'); if(ed&&ed.dataset.ak!==k) keepNote(ed); else if(ed){ const v=ed.querySelector('textarea').value; setTimeout(()=>{ if(document.querySelector('.anoteE')) return; const n=document.querySelector('.abar[data-ak="'+k+'"] [data-act="note"]'); if(n){ n.click(); const t=document.querySelector('.anoteE textarea'); if(t) t.value=v; } },0); }   // the panel is drawn again while he writes
  const o=marks()[k]||{};
  const n=window.Tadabbur?Tadabbur.count(a.s,a.a):null, B=(act,ic,t,full,on,x)=>'<button type="button" data-act="'+act+'" aria-label="'+full+'"'+(on?' class="on"':'')+'>'+ic+'<span>'+t+'</span>'+(x||'')+'</button>', I=x=>Rmz.svg(x,null,24);
  return '<div class="abar" data-ak="'+k+'">'+B('mark',o.star?I('star').replace(/#F6B838/g,mkc(o)[0]):Rmz.svg('star','').replace(/ fill="#F6B838"/g,''),'علامة',o.star?'الآية معلَّمة، اضغط لإزالة العلامة':'علِّم الآية',o.star)+B('note',I('note'),'ملاحظة',o.note?'ملاحظتك على الآية':'أضف ملاحظة',o.note)+B('listen',I('sound'),'استمع','استمع من هنا')+B('share',I('sharing'),'شارك','مشاركة الآية')+(window.Sual?B('ask',I('ask'),'اسأل','اسأل عن الآية'):'')+B('tad',I('ponder'),'تدبّر','وقفات وتدبر'+(n!=null?' ('+AR(n)+')':''),0,n?'<em>'+AR(n)+'</em>':'')+(window.Hifz&&Hifz.create?B('plan',I('plan'),'خطة','خطة حفظ السورة'):'')+'</div>'
    +(o.note?'<div class="anote">'+esc(o.note)+'</div>':'')
    +(o.star?'<div class="mkcs" data-ak="'+k+'" role="group" aria-label="لون العلامة">'+MKC.map((m,i)=>'<button type="button" data-c="'+i+'" aria-label="'+m[1]+'" aria-pressed="'+((o.c||0)===i)+'"><i style="background:'+m[0]+'"></i></button>').join('')+'</div>':''); }
document.addEventListener('click',e=>{ const b=e.target.closest('.mkcs [data-c]'); if(!b) return; const m=b.closest('.mkcs'), a=C().idx()[m.dataset.ak], bx=document.querySelector('.abar[data-ak="'+m.dataset.ak+'"]'); if(!a||!bx) return; setColour(a,+b.dataset.c); refreshBar(bx,a); });
document.addEventListener('click',e=>{ const btn=e.target.closest('.abar [data-act]'); if(!btn) return; const box=btn.closest('.abar'), a=C().idx()[box.dataset.ak]; if(!a) return; const act=btn.dataset.act;
  if(act==='mark'){ toggleMark(a); refreshBar(box,a); }
  else if(act==='plan'){ const w=document.getElementById('wd'); if(w&&w.open) w.close(); Hifz.create({name:'حفظ سورة '+C().D().names[a.s-1],from:a.s,to:a.s,dir:'f'}); }
  else if(act==='note'){ const old=(marks()[box.dataset.ak]||{}).note||''; const nx=box.nextElementSibling; if(nx&&nx.classList.contains('anoteE')) return;
    const ed=document.createElement('div'); ed.className='anoteE'; ed.dataset.ak=box.dataset.ak; ed.innerHTML='<textarea rows="3" style="font:inherit;font-size:17px;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px">'+esc(old)+'</textarea><div class="abar"><button type="button" data-n="save">احفظ الملاحظة</button>'+(old?'<button type="button" data-n="del">احذفها</button>':'')+'<button type="button" data-n="x">إلغاء</button></div>';
    const an=box.nextElementSibling; if(an&&an.classList.contains('anote')) an.remove(); box.after(ed); const ta=ed.querySelector('textarea'); ta.focus();
    ed.onclick=ev=>{ const n=ev.target.closest('[data-n]'); if(!n) return; if(n.dataset.n==='save') setNote(a,ta.value); else if(n.dataset.n==='del') setNote(a,''); else if(((marks()[a.s+':'+a.a]||{}).note||'')!==old) setNote(a,old); const bx=ed.previousElementSibling; ed.remove(); refreshBar(bx&&bx.classList.contains('abar')?bx:box,a); }; }
  else if(act==='listen'){ const w=document.getElementById('wd'); if(w&&w.open) w.close(); openListen(a); }
  else if(act==='ask') openSearch({mode:'sual',i:C().ayat().indexOf(a)});
  else if(act==='share') AyahShare.open(a);
  else if(act==='tad'&&window.Tadabbur) Tadabbur.open(a); });
function refreshBar(box,a){ let nx; while((nx=box.nextElementSibling)&&(nx.classList.contains('anote')||nx.classList.contains('mkcs'))) nx.remove(); box.outerHTML=bar(a); }
// what he deletes from the list («لو عاوز امسح العلامات», Dec 25): it goes at his press alone, and is kept seven days so that he can take it back, the newest first; a note is his own writing
const KB='mus.mkz', mkBin=()=>LS.get(KB,[]).filter(z=>z&&z.v&&Date.now()-z.t<7*864e5);
function mkDrop(K){ const M=marks(), v={}; for(const k of K) if(M[k]) v[k]=M[k]; if(!Object.keys(v).length) return false; const B=mkBin(); B.push({t:Date.now(),v}); LS.set(KB,B,1);
  if(JSON.stringify(LS.get(KB,[]))!==JSON.stringify(B)){ toast('لا مساحة في الجهاز لحفظ ما يُمسح، فلم أمسح شيئًا.'); return false; }   // nothing goes unless it can be brought back
  for(const k in v) delete M[k]; LS.set(MK,M); return true; }
// what he marked or wrote on the same ayah since stays with it
function mkBack(){ const B=mkBin(), z=B.pop(); if(!z) return; const M=marks(); for(const k in z.v){ const o=z.v[k], n=M[k]; if(!n) M[k]=o; else { if(o.star&&!n.star){ n.star=true; if(o.c) n.c=o.c; } if(o.note&&o.note!==n.note) n.note=n.note?o.note+'\n'+n.note:o.note; } }
  LS.set(MK,M); if(B.length) LS.set(KB,B); else localStorage.removeItem(KB); }
const mkN=(n,w)=>n===1?w[0]:n===2?w[1]:AR(n)+' '+(n%100>=3&&n%100<=10?w[2]:w[3]);
function mkSay(O,nom){ const s=O.filter(o=>o.star).length, n=O.filter(o=>o.note).length, e=nom?'ان':'ين'; return [s&&mkN(s,['علامة واحدة','علامت'+e,'علامات','علامة']),n&&mkN(n,['ملاحظة واحدة','ملاحظت'+e,'ملاحظات','ملاحظة'])].filter(Boolean).join(' و'); }
function mkGone(z){ const K=Object.keys(z.v), O=Object.values(z.v), a=K.length===1&&C().idx()[K[0]]; return 'مُسحت '+(a?(O[0].star?'علامة ':'ملاحظة ')+name(a.s)+' '+AR(num(a))+(O[0].star&&O[0].note?' وملاحظتها':''):mkSay(O,true))+'.'; }
const mkDel=Rmz.svg('trash','',24);   // the one sign of deleting here
let mkT=0, mkAt=0;   // when the list was opened, and when something last went from it
function openMarks(F,from){ if(typeof F!=='number') F=-1; if(F>=0&&!Object.values(marks()).some(o=>o.star&&(o.c||0)===F)) F=-1; const d=dialog('adwMarks','العلامات والملاحظات'), b=d.querySelector('.bd'), M=marks(), I=C().idx();
  if(!d.open) mkT=Date.now();
  const L=Object.entries(M).map(([k,o])=>({k,o,a:I[k]})).filter(x=>x.a&&(F<0||x.o.star&&(x.o.c||0)===F)).sort((x,y)=>(C().ayat().indexOf(x.a))-(C().ayat().indexOf(y.a)));
  let h='';
  // the page now open is not worth a row: the last page he recited to the program is
  const lp=[...Object.entries(LS.get('mus.pscore',{})),...Object.entries(LS.get('mus.tas',{}))].map(([p,x])=>[+p,((x&&x[x.length-1])||{}).t||0]).sort((x,y)=>y[1]-x[1])[0]; if(lp&&lp[0]!==C().page()) h+='<div role="button" class="res slim" data-pg="'+lp[0]+'"><div style="font-size:16px">آخر صفحة تلوتها على المصحِّح</div><div class="p">صفحة '+AR(lp[0])+'</div></div>';
  const used=[...new Set(Object.values(M).filter(o=>o.star).map(o=>o.c||0))].sort(); if(used.length>1) h+='<div class="mkf" role="group" aria-label="لون العلامات"><button type="button" data-mf="-1" aria-pressed="'+(F<0)+'">الكل</button>'+used.map(c=>'<button type="button" data-mf="'+c+'" aria-label="'+MKC[c][1]+'" aria-pressed="'+(F===c)+'"><i style="background:'+MKC[c][0]+'"></i></button>').join('')+'</div>';
  if(!L.length) h+='<div class="ok" style="margin-top:10px">لا علامات ولا ملاحظات. اضغط مطوَّلًا على رقم الآية في المصحف، ثم «علامة» أو «ملاحظة». ولتمسحها اضغط سلة الحذف بجانبها هنا.</div>';
  else { h+='<div class="small" style="margin:8px 2px">'+(L.length===1?'آية واحدة':L.length===2?'آيتان':AR(L.length)+(L.length%100>=3&&L.length%100<=10?' آيات':' آية'))+'، مرتبة بترتيب المصحف.</div><div id="adwML"></div>'; }
  const del=x=>'<button type="button" class="mkD" data-del="'+x.k+'" aria-label="امسح '+(x.o.star?'علامة ':'ملاحظة ')+esc(place(x.a))+'">'+mkDel+'</button>';
  const row=x=>{ if(L.length>3){ const W=x.a.u.split(' '); let i=0, n=0; while(i<W.length&&(n+=bare(W[i]))<=24) i++; i=i||1;   // many marks: one line each, with the first words of the ayah, and his note under it
      return '<div role="button" class="res slim mk" style="flex-wrap:wrap;row-gap:0" data-k="'+x.k+'"><div class="q">'+esc(W.slice(0,i).join(' '))+(i<W.length?' …':'')+'</div><div class="p">'+starH(x.o)+esc(name(x.a.s))+' '+AR(num(x.a))+'<br>'+hnum(x.a)+'صفحة '+AR(C().pageOf(x.a))+'</div>'+del(x)+(x.o.note?'<div class="anote" style="flex:1 1 100%;margin:0 0 4px;padding:2px 8px;line-height:1.5">'+esc(x.o.note)+'</div>':'')+'</div>'; }
    return '<div role="button" class="res mk" data-k="'+x.k+'"><div class="mkR"><div class="p">'+starH(x.o)+esc(place(x.a))+'، صفحة '+AR(C().pageOf(x.a))+'</div>'+del(x)+'</div><div class="q">'+esc(cutA(x.a.u,120))+'</div>'+(x.o.note?'<div class="anote" style="margin:6px 0 0">'+esc(x.o.note)+'</div>':'')+'</div>'; };
  const z=mkBin().pop(); if(z&&(z.t>=mkT||!L.length||Object.keys(z.v).length>1||Object.values(z.v).some(o=>o.note))) h+='<div class="mkU" role="status"><span>'+esc(mkGone(z))+'</span><button type="button" id="mkU">تراجع</button></div>';
  if(L.length) h+='<div class="row" style="justify-content:space-between"><button class="sec" id="adwExp">صدِّر العلامات والملاحظات</button>'+(L.length>1?'<button class="sec del" id="mkAll">'+(F<0?'امسح الكل':'امسح هذا اللون')+'</button>':'')+'</div>';
  const at=()=>{ const R=b.querySelector('#adwML'); return R&&R.at?R.at():null; };
  // asked once, with what goes; under a colour only that colour goes, and the question says so
  const ask=()=>{ const O=L.map(x=>x.o), nt=O.some(o=>o.note), st=O.some(o=>o.star), was=at(), cl=['الذهبية','الخضراء','الزرقاء','الحمراء','البنفسجية'][F]; b.refit=null;
    b.innerHTML='<div class="mkQ"><b>'+(F<0?'هل أمسح '+(st&&nt?'العلامات والملاحظات':st?'العلامات':'الملاحظات')+' كلها؟':'هل أمسح العلامات '+cl+' وحدها؟')+'</b><span>أمسح '+mkSay(O)+(nt?' من كتابتك':'')+(F<0?'':'، ويبقى ما عداها كما هو')+'.</span><span style="font-size:15.5px;color:#5a6b61">ويمكنك التراجع خلال سبعة أيام.</span><button type="button" class="yes" id="mkY">نعم، امسحها</button><button type="button" id="mkNo">لا</button></div>'; d.scrollTop=0;
    b.onclick=e=>{ if(e.target.id==='mkNo') openMarks(F,was); else if(e.target.id==='mkY'){ mkDrop(L.map(x=>x.k)); mkAt=Date.now(); openMarks(F); } }; };
  b.innerHTML=h;
  b.onclick=e=>{ const x=e.target.closest('[data-del]'); if(Date.now()-mkAt<450) return;   // a second touch of the same finger does not take the row that rose in its place
    if(x){ if(mkDrop([x.dataset.del])){ mkAt=Date.now(); openMarks(F,at()); } return; } if(e.target.id==='mkU'){ mkBack(); mkAt=Date.now(); openMarks(F,at()); return; } if(e.target.id==='mkAll'){ ask(); return; }
    const r=e.target.closest('[data-k]'), p=e.target.closest('[data-pg]'), mf=e.target.closest('[data-mf]'); if(mf){ openMarks(+mf.dataset.mf); return; }
    if(r){ d.close(); goAyah(I[r.dataset.k]); } else if(p){ d.close(); C().go(+p.dataset.pg); }
    else if(e.target.id==='adwExp'){ const txt=L.map(x=>place(x.a)+(x.o.star?' ★':'')+'\n'+x.a.u+(x.o.note?'\nملاحظتي: '+x.o.note:'')).join('\n\n'); window.GiveFile(new Blob([txt],{type:'text/plain'}),'alamati.txt','علاماتي وملاحظاتي'); } };
  show(d); d.scrollTop=0; b.refit=L.length?pager(d,b.querySelector('#adwML'),L,row,null,null,from):null; }

// ---------- ٣) الاستماع والتكرار (للحفظ والمراجعة) ----------
// حفص: ملفات آية آية من everyayah.com. الروايات الأخرى: السورة كاملة من mp3quran.net مع توقيت كل آية من الموقع نفسه.
const REC=[
  ['e:Husary_128kbps','الحصري (مرتل)','hafs'],['e:Husary_Muallim_128kbps','الحصري (المعلم، مع ترديد الأطفال)','hafs'],['e:Minshawy_Murattal_128kbps','المنشاوي (مرتل)','hafs'],['e:Ayman_Sowaid_64kbps','أيمن سويد','hafs'],
  ['m:258:abdulrasheed-sufi/r3','عبد الرشيد صوفي','hafs'],['m:39:saber-abdulhakam/r1','صابر عبد الحكم','hafs'],['m:289:ahmad-masarawi/r1','أحمد عيسى المعصراوي','hafs'],['a:ia:abdm','محمود عبد الملك','hafs'],
  ['m:120:mahmoud-husary/r3','الحصري (رواية ورش)','warsh'],['m:270:mahmoud-husary/r5','الحصري (رواية قالون)','qalun'],['m:269:mahmoud-husary/r4','الحصري (رواية الدوري)','duri_abi_amr'],
  ['m:305:ali-hudhaifi/r3','الحذيفي (رواية شعبة)','shuba'],['m:65:abdulrasheed-sufi/r2','عبد الرشيد صوفي (رواية السوسي)','susi']];
const p3=n=>String(n).padStart(3,'0');
const numL=a=>{ const c=C(); return c.num?c.num(a):a.a; };   // the ayah's number as the mushaf on the page has it
const TIMES=n=>n===1?'مرة واحدة':n===2?'مرتان':n%100>=3&&n%100<=10?AR(n)+' مرات':AR(n)+' مرة';
const TIM=new Map();
async function timing(id,s){ const k=id+':'+s; if(TIM.has(k)) return TIM.get(k); const u='https://mp3quran.net/api/v3/ayat_timing?surah='+s+'&read='+id; let j; if(window.Rec) j=await Rec.json(u); else { const r=await fetch(u); if(!r.ok) throw new Error('t'); j=await r.json(); } TIM.set(k,j); return j; }
let LP=null; // الحالة الجارية للاستماع
function openListen(from){ const c=C(); const a0=from||c.sel()||c.ayahsOfPage(c.page()).find(x=>x.s>0); if(!a0) return;
  const d=dialog('adwListen','الاستماع والتكرار'), b=d.querySelector('.bd'), st=LS.get('mus.listen',{}), riw=(()=>{ try{ return c.riw(); }catch(e){ return 'hafs'; } })();
  const recs=REC.filter(r=>r[2]===riw); const list=recs.length?recs:REC.filter(r=>r[2]==='hafs');
  const recSel=list.some(r=>r[0]===st.rec)?st.rec:list[0][0];
  const sAy=c.ayat().filter(x=>x.s===a0.s), pgEnd=c.ayahsOfPage(c.pageOf(a0)).filter(x=>x.s===a0.s).pop()||a0;
  b.innerHTML='<div class="small">من '+esc(place(a0))+'</div>'
    +(recs.length?'':'<div class="small" style="color:var(--amber)">لا يوجد عندي قارئ برواية '+esc(c.riwName())+' له توقيت للآيات، فاخترت لك قراء رواية حفص.</div>')
    +'<div class="row"><label class="f">القارئ<select id="lsRec">'+list.map(r=>'<option value="'+r[0]+'"'+(r[0]===recSel?' selected':'')+'>'+esc(r[1])+'</option>').join('')+'</select></label></div>'
    +'<div class="row"><label class="f">إلى الآية<select id="lsTo">'+sAy.filter((x,i)=>x.a>=a0.a&&(!sAy[i+1]||(c.num?c.num(sAy[i+1],0):0)!==numL(x))).map((x,i,L)=>{ const e=x===L.find(z=>z.a>=pgEnd.a); return '<option value="'+x.a+'"'+(e?' selected':'')+'>'+AR(numL(x))+(e?' (آخر الصفحة)':'')+'</option>'; }).join('')+'</select></label>'
    +'<label class="f">تكرار كل آية<select id="lsRep">'+[1,2,3,5,7,10,20].map(n=>'<option value="'+n+'"'+(n===(st.rep||1)?' selected':'')+'>'+(TIMES(n))+'</option>').join('')+'</select></label></div>'
    +'<div class="row"><label class="f">تكرار المقطع كله<select id="lsAll">'+[1,2,3,5,10].map(n=>'<option value="'+n+'"'+(n===(st.all||1)?' selected':'')+'>'+(TIMES(n))+'</option>').join('')+'</select></label>'
    +'<label class="f">السرعة<select id="lsSp">'+[0.75,0.9,1,1.15,1.25,1.5].map(n=>'<option value="'+n+'"'+(n===(st.sp||1)?' selected':'')+'>'+AR(String(n).replace('.','٫'))+'×</option>').join('')+'</select></label></div>'
    +'<div class="row"><label class="f">بعد كل آية<select id="lsGap"><option value="0">لا مهلة</option><option value="1"'+(st.gap===1?' selected':'')+'>مهلة بقدر الآية لأردّدها</option></select></label></div>'
    +'<div class="row"><button class="pri" id="lsGo"><span style="display:inline-flex;align-items:center;gap:6px">'+Rmz.svg('play','',20)+'ابدأ الاستماع</span></button></div><div class="small">تُعلَّم الآية التي يقرؤها الشيخ بالأخضر، والكلمة التي ينطقها الآن بالأزرق، بلون حبرها نفسه، وتُقلب الصفحات وحدها.</div>';
  const warm=()=>{ const q=b.querySelector('#lsRec').value.split(':'); if(q[0]==='a'){ c.cmp().placeOf(a0,q.slice(1).join(':')).then(z=>z&&window.Kept&&Kept.url(z.url)).catch(()=>{}); return; } if(window.Rec&&Rec.WEB&&q[0]==='m') Rec.real('https://cdn.mp3quran.net/audio/'+q[2]+'/'+p3(a0.s)+'.mp3'); }; warm(); b.querySelector('#lsRec').addEventListener('change',warm);   // a browser needs the saved copy ready before the press
  b.querySelector('#lsGo').onclick=()=>{ const o={rec:b.querySelector('#lsRec').value,rep:+b.querySelector('#lsRep').value,all:+b.querySelector('#lsAll').value,sp:+b.querySelector('#lsSp').value,gap:+b.querySelector('#lsGap').value};
    LS.set('mus.listen',o); const to=+b.querySelector('#lsTo').value; d.close(); startListen(sAy.filter(x=>x.a>=a0.a&&x.a<=to),o); };
  show(d); }
function lsPP(on){ const b=document.getElementById('lsPP'); if(b){ b.innerHTML=Rmz.svg(on?'pause':'play','',22); b.setAttribute('aria-label',on?'إيقاف مؤقت':'متابعة'); } }
function lsBar(txt){ style(); let el=document.getElementById('lsbar');
  if(!el){ el=document.createElement('div'); el.id='lsbar'; el.className='lsbar'; el.innerHTML='<button id="lsPP" aria-label="إيقاف مؤقت">'+Rmz.svg('pause','',22)+'</button><span class="t"></span><button id="lsX" aria-label="إيقاف الاستماع">✕</button>'; document.body.appendChild(el);
    el.querySelector('#lsX').onclick=stopListen; el.querySelector('#lsPP').onclick=()=>{ if(!LP) return; if(LP.paused||(LP.au.paused&&!LP.next)){ LP.paused=false; lsPP(1); if(LP.next){ const f=LP.next; LP.next=null; f(); } else LP.au.play().catch(()=>{}); } else { LP.paused=true; LP.au.pause(); clearTimeout(LP.gapT); lsPP(0); } }; }
  el.hidden=false; el.querySelector('.t').textContent=txt; }
let wl=null, wlWant=false; async function wake(on){ wlWant=on; try{ if(on&&!wl&&navigator.wakeLock){ const w=await navigator.wakeLock.request('screen'); if(!wlWant||wl){ w.release(); return; } wl=w; if(w.addEventListener) w.addEventListener('release',()=>{ if(wl===w) wl=null; }); } else if(!on&&wl){ const w=wl; wl=null; await w.release(); } }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&wlWant) wake(true); });
// ---------- تعليم الكلمة أثناء الاستماع، وتلوين المتشابهات: حبر الكلمة نفسه يتلوّن، بلا مربعات ----------
let LW=null; // الكلمة التي ينطقها الشيخ الآن: {a,w}
const WT=new Map(); // أزمنة كلمات الآية في تسجيل الشيخ، يقيسها المحرك نفسه
function wordTimes(a,rid){ const k=rid+'/'+a.s+':'+a.a; if(WT.has(k)) return WT.get(k);
  const p=(async()=>{ const c=C(), cm=c.cmp&&c.cmp(); if(!cm||!cm.sheikh0||!(c.ready()||rid.startsWith('ia:'))) return null;
    if(rid.startsWith('ia:')){ const z=await cm.placeOf(a,rid); return z&&(await cm.heardWords(a,rid)).map(x=>[z.t0+x[0],z.t0+x[1],x[2]]); }
    const sh=await cm.sheikh0(a,rid), tm=await cm.judgeTiming(a,sh.x); if(!tm) return null;
    const off=sh.off||0; return cm.words(a,tm).map(x=>x.t0==null?null:[off+x.t0,off+x.t1]); })().catch(()=>null);
  WT.set(k,p); if(WT.size>60) WT.delete(WT.keys().next().value); return p; }
const MUT={on:LS.get('mus.mutOn',false)}, MS=new Map(); let DAWM=null, DAWP=null;
// مواضع المتشابهات: ما جمعه السخاوي في «هداية المرتاب» (ملف الضوابط)، وما يشترك فيه خمس كلمات متتالية فأكثر مع ثلاثة مواضع أخرى على الأكثر
function loadDaw(){ if(DAWP) return DAWP; DAWP=(window.Dawabit?Dawabit.load():fetch('data/dawabit.json?v=3').then(r=>r.json())).then(j=>{ const m=new Map(); for(const t of (j.t||[])) for(const q of (t.p||[])){ const k=q[0]+':'+q[1]; if(!m.has(k)) m.set(k,[]); m.get(k).push(q[2]); } DAWM=m; MS.clear(); if(MUT.on) C().redraw(); return m; }).catch(()=>{ DAWP=null; DAWM=new Map(); return DAWM; }); return DAWP; }
function mutSet(a){ const k=a.s+':'+a.a; let S=MS.get(k); if(S) return S; S=new Set(); const c=C();
  try{ const n=a.u.split(' ').length, cnt=new Array(n).fill(0);
    for(const r of c.mutFind(a)) if(r.len>=5) for(let w=r.here[0];w<r.here[1];w++) cnt[w]++;
    cnt.forEach((v,w)=>{ if(v>=1&&v<=3) S.add(w); });
    const ph=DAWM&&DAWM.get(k), st=window.Mutashabih&&Mutashabih.strip;
    if(ph&&st){ const W=a.u.split(' ').map(st); for(const p of ph) for(const seg of p.split('…')){ const P=seg.trim().split(/\s+/).map(st).filter(Boolean); if(!P.length) continue;
        for(let i=0;i+P.length<=W.length;i++){ if(P.every((x,j)=>W[i+j]===x)){ for(let j=0;j<P.length;j++) S.add(i+j); break; } } } }
  }catch(e){ console.warn(e); DBG.err=String(e&&e.stack||e).slice(0,300); }
  MS.set(k,S); return S; }
const DBG={err:''}; // ?dbg=adw: حال تلوين المتشابهات والاستماع على الشاشة (للفحص فقط)
if(/dbg=adw/.test(location.search)) setInterval(()=>{ let el=document.getElementById('adwDbg'); if(!el){ el=document.createElement('pre'); el.id='adwDbg'; el.style.cssText='position:fixed;top:0;left:0;z-index:99;background:#fff;border:1px solid #999;font-size:11px;max-width:420px;white-space:pre-wrap;direction:ltr;margin:0;padding:4px'; document.body.appendChild(el); }
  const c=window.MushafCtx; let f='';
  try{ const a=c.ayat().find(x=>x.s===2&&x.a===40); f=JSON.stringify(c.mutFind(a).slice(0,2).map(r=>[r.other,r.len,r.here])); }catch(e){ f='ERR '+e; }
  el.textContent='mut='+MUT.on+' XON='+XON+' MS='+MS.size+' DAWM='+(DAWM?DAWM.size:'-')+' LW='+(LW?LW.w:'-')+' setX='+!!(c&&c.setX)+'\nfind(2:40)='+f+'\nset(2:40)='+(()=>{ try{ return [...mutSet(c.ayat().find(x=>x.s===2&&x.a===40))].join(','); }catch(e){ return 'ERR '+e; } })()+'\nerr='+DBG.err+'\nink='+JSON.stringify(window.__ink||null); },2000);
function xmark(a,w){ if(LW&&LW.a===a&&LW.w===w) return 'lw'; if(MUT.on&&a.s>0&&mutSet(a).has(w)) return 'lm'; return ''; }
let XON=false; function ensureX(){ const c=C(); if(XON||!c||!c.setX) return !!XON; c.setX(xmark); XON=true; return true; }
function toast(t){ style(); let el=document.getElementById('adwToast'); if(!el){ el=document.createElement('div'); el.id='adwToast'; el.className='atoast'; el.setAttribute('role','status'); document.body.appendChild(el); el.onclick=()=>{ el.hidden=true; }; }
  const h=[...document.querySelectorAll('dialog[open]')].pop()||document.body; if(el.parentNode!==h) h.appendChild(el);   // inside the open window, or it would be hidden behind it
  el.textContent=t; el.hidden=false; clearTimeout(el._t); el._t=setTimeout(()=>{ el.hidden=true; },6500); }
function mutLabel(){ const b=document.getElementById('adwMu'); if(b){ const t=b.querySelector('.t'); if(t) t.textContent=MUT.on?'إخفاء تلوين المتشابهات':'تلوين المتشابهات في الصفحة'; b.setAttribute('aria-pressed',String(MUT.on)); } }
function toggleMut(){ MUT.on=!MUT.on; LS.set('mus.mutOn',MUT.on); mutLabel(); if(MUT.on){ loadDaw(); toast('الكلمات البنفسجية تشترك مع آيات أخرى في لفظها. اضغط مطوَّلًا على الكلمة، ثم «افتح الآية كلها»، لترى مواضعها وضابطها.'); } ensureX(); C().redraw(); }
(function bootX(){ let n=0; const t=setInterval(()=>{ const c=window.MushafCtx; if(c&&c.setX&&c.ayat&&c.ayat()&&c.ayat().length){ clearInterval(t); mutLabel(); if(MUT.on){ loadDaw(); ensureX(); c.redraw(); } } else if(++n>240) clearInterval(t); },500); })();
function stopListen(){ if(LP){ try{ navigator.mediaSession.metadata=null; }catch(e){} LP.stop=true; clearTimeout(LP.gapT); cancelAnimationFrame(LP.raf); try{ LP.au.pause(); }catch(e){} LP=null; } if(LW){ LW=null; try{ C().redraw(); }catch(e){} } const el=document.getElementById('lsbar'); if(el) el.hidden=true; wake(false); }
function startListen(list,o){ stopListen(); try{ if(C().isLive()) C().stopLive(); }catch(e){} if(window.hush) hush('listen'); if(!list.length) return; const c=C(); const au=new Audio(); au.preload='auto';
  const r=REC.find(x=>x[0]===o.rec)||REC[0], isE=r[0].startsWith('e:'), isA=r[0].startsWith('a:'), parts=r[0].split(':'), kept=u=>window.Kept?Kept.url(u):u;
  LP={au,stop:false,paused:false,gapT:0}; const me=LP; wake(true); ensureX();
  const rid=isE?parts[1]:isA?r[0].slice(2):'mq:'+parts[1];
  // الكلمة الجارية: أزمنة الكلمات من المحرك، والموضع من وقت التشغيل نفسه، فتتبع السرعة المختارة
  const tick=()=>{ if(me.stop) return; me.raf=requestAnimationFrame(tick); if(me.over) me.over(); const T=me.tw; if(!T||T.a!==me.cur||au.paused) return; const t=au.currentTime; let w=-1;
    for(let j=0;j<T.W.length;j++){ const x=T.W[j]; if(x&&t>=x[0]-0.06) w=x[2]!=null?x[2]:j; }
    const cw=LW&&LW.a===T.a?LW.w:-1; if(w!==cw){ LW=w>=0?{a:T.a,w}:null; c.redraw(); } };
  me.raf=requestAnimationFrame(tick);
  // his recording is numbered by the rawi's own count: two of these ayat may be one ayah in it, which is heard once
  const RW=new Map(), ownCount=async()=>{ if(isE) return; if(isA){ const M=[]; for(const a of list) if(await c.cmp().placeOf(a,rid)){ M.push(a); RW.set(a,[a.a,a.a]); } const n=list.length-M.length; if(me.stop) return; if(!M.length){ stopListen(); toast('هذا الموضع ليس كاملًا في تسجيل الشيخ '+r[1]+'. اختر قارئًا آخر.'); return; } if(n) toast('في هذا المقطع '+(n===1?'آية واحدة':n===2?'آيتان':AR(n)+(n<11?' آيات':' آية'))+' لم تُسمع كاملة في تسجيل الشيخ، فتُركت.'); list=M; return; } const L=[]; let s=0, z=0; for(const a of list){ if(a.s===1&&a.a===1&&list.length>1&&(await c.cmp().rows(r[2],1,2))[0]===1) continue; let [x,y]=await c.cmp().rows(r[2],a.s,a.a); if(a.s!==s){ s=a.s; z=0; } if(y<=z) continue; if(x<=z) x=z+1; RW.set(a,[x,y]); z=y; L.push(a); } list=L; };
  const follow=a=>{ me.cur=a; me.tw=null; if(LW){ LW=null; } wordTimes(a,rid).then(W=>{ if(!me.stop&&me.cur===a&&W) me.tw={a,W}; });
    const nx=list[list.indexOf(a)+1]; if(nx) setTimeout(()=>{ if(!me.stop) wordTimes(nx,rid); },1500); };
  let pass=0, i=0, k=0;
  const label=a=>name(a.s)+' '+AR(num(a))+(o.rep>1?' — '+AR(k+1)+' من '+AR(o.rep):'')+(o.all>1?' (الدورة '+AR(pass+1)+')':'');
  const mark=a=>{ follow(a); c.select(a,true); lsBar(label(a)); try{ navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+name(a.s)+'، الآية '+AR(numL(a)),artist:r[1]}); }catch(e){} };
  async function src(a){ if(isE) return {url:'https://everyayah.com/data/'+parts[1]+'/'+p3(a.s)+p3(a.a)+'.mp3'}; if(isA){ const z=await c.cmp().placeOf(a,rid); return z?{url:await kept(z.url),t0:z.t0,t1:z.t1}:null; }
    const T=await timing(parts[1],a.s), [n0,n1]=RW.get(a)||[a.a,a.a], t=(Array.isArray(T)?T:[]).find(x=>+x.ayah===n0), tz=(Array.isArray(T)?T:[]).find(x=>+x.ayah===n1)||t; if(!t) throw new Error('t');
    const s0=(t.start_time!=null?t.start_time:t.startTime)/1000, e0=(tz.end_time!=null?tz.end_time:tz.endTime)/1000;
    const u='https://cdn.mp3quran.net/audio/'+parts[2]+'/'+p3(a.s)+'.mp3'; return {url:window.Rec?await Rec.real(u):u,t0:Math.max(0,s0-0.1),t1:e0+0.15}; }   // the copy saved on the device, when there is one (recit.js)
  function playOne(a,done){ if(me.stop) return; src(a).then(S=>{ if(me.stop) return; mark(a);
      const begin=()=>{ au.playbackRate=o.sp; au.play().catch(()=>{ lsBar('اضغط ▶ للمتابعة'); lsPP(0); }); };
      let t0=0; const fin=()=>{ au.onended=null; au.ontimeupdate=null; me.over=null; const dur=Math.max(1,((S.t1||au.duration||3)-(S.t0||0))/o.sp); if(o.gap){ me.next=done; me.gapT=setTimeout(()=>{ if(!me.stop&&!me.paused&&me.next){ me.next=null; done(); } },dur*1000+400); } else done(); };
      if(S.t1!=null){ const over=()=>{ if(!au.paused&&au.currentTime>=S.t1){ au.pause(); fin(); } }; au.ontimeupdate=me.over=over; }   // at every frame too: the browser's own signal comes up to four times a second, and the head of the next ayah was heard
      au.onended=fin;
      if(au.src!==S.url||au.error){ au.src=S.url; au.onloadedmetadata=()=>{ au.onloadedmetadata=null; if(S.t0!=null) au.currentTime=S.t0; begin(); }; au.load(); }
      else { if(S.t0!=null) au.currentTime=S.t0; else au.currentTime=0; begin(); } })
    .catch(()=>{ if(!me.stop){ lsBar('انقطع الصوت. اضغط ▶ لإعادة المحاولة.'); me.paused=true; me.next=()=>playOne(a,done); lsPP(0); } }); }
  // البسملة قبل أول السورة (ما عدا الفاتحة والتوبة) لقراء ملفات الآيات
  function step(){ if(me.stop) return; if(!isE&&!RW.size){ ownCount().then(step,()=>{ if(me.stop) return; lsBar('انقطع الصوت. اضغط ▶ لإعادة المحاولة.'); me.paused=true; me.next=step; lsPP(0); }); return; } const a=list[i];
    if(isE&&a.a===1&&a.s!==1&&a.s!==9&&k===0&&!me.basm){ me.basm=true; lsBar('البسملة'); au.src='https://everyayah.com/data/'+parts[1]+'/001001.mp3'; au.onloadedmetadata=null; au.ontimeupdate=null; au.onended=()=>{ au.onended=null; step(); }; au.playbackRate=o.sp; au.play().catch(()=>{}); return; }
    playOne(a,()=>{ k++; if(k<o.rep) return step(); k=0; me.basm=false; i++; if(i<list.length) return step(); i=0; pass++; if(pass<o.all) return step(); stopListen(); }); }
  // الهاتف لا يسمح بتشغيل الصوت إلا بلمسة: نفتح الصوت صامتًا في لحظة الضغط على «ابدأ»، ثم نبدأ
  const a0=list[0], first=isE?'https://everyayah.com/data/'+parts[1]+'/'+(a0.a===1&&a0.s!==1&&a0.s!==9?'001001':p3(a0.s)+p3(a0.a))+'.mp3':(u=>window.Rec?Rec.now(u):u)('https://cdn.mp3quran.net/audio/'+parts[2]+'/'+p3(a0.s)+'.mp3');
  au.onerror=()=>{ if(me.stop) return; lsBar('انقطع الصوت. اضغط ▶ لإعادة المحاولة.'); me.paused=true; me.next=step; lsPP(0); };
  let F1=first; if(isA){ F1=''; const z=c.cmp().placeNow(a0,rid); if(z) F1=window.Kept?Kept.now(z):z; }
  if(F1) au.src=F1; au.muted=true; let un; try{ un=au.play(); }catch(e){ un=null; }
  Promise.resolve(un).then(()=>{ au.pause(); },()=>{}).finally(()=>{ au.muted=false; step(); }); }

// ---------- ٤) اختبار الحفظ: مواضع عشوائية من محفوظك، تبدأ منها والنص مخفي ----------
let TS=null, VOICE=false;   // VOICE: the reciter opens each question and the next one comes by itself (fath.js)
function juzOfAyah(a){ return C().juzOf?C().juzOf(C().pageOf(a)):0; }
function openTest(){ const c=C(), d=dialog('adwTest','اختبار الحفظ'), b=d.querySelector('.bd'), st=LS.get('mus.test',{}), N=c.D().names;
  const opt=(v,t,cur)=>'<option value="'+v+'"'+(v===cur?' selected':'')+'>'+t+'</option>';
  b.innerHTML='<div class="small">يضعك البرنامج في مواضع عشوائية مما حفظت، والنص مخفي، فتبدأ القراءة من الموضع المطلوب بلا سياق قبله، ويُحسب لك كل خطأ.</div>'
    +'<div class="row"><div class="chips" id="tsBy"><button type="button" data-by="s" aria-pressed="'+(st.by!=='j')+'">بالسور</button><button type="button" data-by="j" aria-pressed="'+(st.by==='j')+'">بالأجزاء</button></div></div>'
    +'<div class="row" id="tsS"><label class="f">من سورة<select id="tsS0">'+N.map((n,i)=>opt(i+1,AR(i+1)+' '+esc(n),st.s0||67)).join('')+'</select></label><label class="f">إلى سورة<select id="tsS1">'+N.map((n,i)=>opt(i+1,AR(i+1)+' '+esc(n),st.s1||114)).join('')+'</select></label></div>'
    +'<div class="row" id="tsJ"><label class="f">من الجزء<select id="tsJ0">'+Array.from({length:30},(_,i)=>opt(i+1,'الجزء '+AR(i+1),st.j0||30)).join('')+'</select></label><label class="f">إلى الجزء<select id="tsJ1">'+Array.from({length:30},(_,i)=>opt(i+1,'الجزء '+AR(i+1),st.j1||30)).join('')+'</select></label></div>'
    +'<div class="row"><label class="f">عدد الأسئلة<select id="tsN">'+[3,5,10,15,20].map(n=>opt(n,AR(n),st.n||5)).join('')+'</select></label><label class="f">طول السؤال<select id="tsL">'+[1,2,3,5].map(n=>opt(n,n===1?'آية واحدة':n===2?'آيتان':AR(n)+' آيات',st.l||2)).join('')+'</select></label></div>'
    +'<div class="row"><button class="pri" id="tsGo">ابدأ الاختبار</button>'+(window.Fath?'<button id="tsGoV">بصوت القارئ، بلا لمس</button>':'')+'</div><div id="tsH"></div>';
  const by=()=>b.querySelector('#tsBy [aria-pressed=true]').dataset.by, sync=()=>{ b.querySelector('#tsS').hidden=by()!=='s'; b.querySelector('#tsJ').hidden=by()!=='j'; };
  b.querySelector('#tsBy').onclick=e=>{ const x=e.target.closest('[data-by]'); if(!x) return; b.querySelectorAll('#tsBy button').forEach(y=>y.setAttribute('aria-pressed',String(y===x))); sync(); }; sync();
  b.querySelector('#tsH').innerHTML=testHist();
  const tv=b.querySelector('#tsGoV'); if(tv) tv.onclick=()=>{ VOICE=true; b.querySelector('#tsGo').onclick(); };
  b.querySelector('#tsGo').onclick=()=>{ const vo=VOICE; VOICE=false; const o={by:by(),s0:+b.querySelector('#tsS0').value,s1:+b.querySelector('#tsS1').value,j0:+b.querySelector('#tsJ0').value,j1:+b.querySelector('#tsJ1').value,n:+b.querySelector('#tsN').value,l:+b.querySelector('#tsL').value};
    if(o.s0>o.s1) [o.s0,o.s1]=[o.s1,o.s0]; if(o.j0>o.j1) [o.j0,o.j1]=[o.j1,o.j0]; LS.set('mus.test',o);
    const pool=c.ayat().filter(a=>a.s>0&&(o.by==='s'?a.s>=o.s0&&a.s<=o.s1:(j=>j>=o.j0&&j<=o.j1)(c.juzOf(c.pageOf(a)))));
    // لا نبدأ من أول سورة إلا نادرًا، ولا من آية لا يتسع ما بعدها لطول السؤال
    const ok=pool.filter(a=>{ const nx=c.ayat()[c.ayat().indexOf(a)+o.l-1]; return nx&&nx.s===a.s; });
    if(!ok.length){ Say('النطاق قصير جدًّا لهذا الطول. اختر نطاقًا أوسع.'); return; }
    const Q=[], used=new Set(); let guard=0; while(Q.length<o.n&&guard++<5000){ const a=ok[Math.floor(Math.random()*ok.length)], ai=c.ayat().indexOf(a); if([...used].some(u=>Math.abs(u-ai)<o.l+1)) continue; used.add(ai); Q.push(ai); }
    d.close(); startTest(Q,Object.assign({},o,{voice:vo})); if(Q.length<o.n) toast('النطاق يتسع '+(Q.length===1?'لسؤال واحد':Q.length===2?'لسؤالين':'لـ'+AR(Q.length)+(Q.length<=10?' أسئلة':' سؤالًا'))+' بهذا الطول.'); };
  show(d); }
function testHist(){ const H=LS.get('mus.testH',[]); if(!H.length) return '';
  return '<h3 style="color:var(--green);margin:8px 0 2px">نتائجك السابقة</h3>'
    +H.slice(-6).reverse().map(x=>'<div style="display:flex;justify-content:space-between;gap:8px;font-size:15px;line-height:1.6;padding:2px;border-bottom:1px solid var(--line)"><span>'+new Date(x.t).toLocaleDateString('ar-EG',{day:'numeric',month:'long'})+': '+esc(x.r)+'</span><span style="flex:none">'+(x.n===1?'سؤال واحد':x.n===2?'سؤالان':AR(x.n)+(x.n<=10?' أسئلة':' سؤالًا'))+'، <b>'+AR(x.sc)+'</b>٪</span></div>').join(''); }
function tsBar(html){ style(); let el=document.getElementById('tsbar'); if(!el){ el=document.createElement('div'); el.id='tsbar'; el.className='tsbar'; document.body.appendChild(el);
    el.onclick=e=>{ const x=e.target.closest('[data-ts]'); if(!x||!TS) return; if(x.dataset.ts==='next') nextQ(); else if(x.dataset.ts==='peek') peekQ(); else if(x.dataset.ts==='end') endTest(); }; }
  el.hidden=false; el.innerHTML=html; }
function startTest(Q,o){ const c=C(); TS={Q,o,i:-1,res:[],t:Date.now(),peek:0,hid:!c.hidden()}; if(TS.hid) c.toggleHide(); nextQ(); }
function scoreQ(end){ const c=C(); if(!TS||TS.i<0) return; const ai=TS.Q[TS.i], E=c.lastErrs(); let red=0, yel=0, said=0;
  for(let j=0;j<TS.o.l;j++){ const a=c.ayat()[ai+j]; const e=E[a.s+':'+a.a]; if(e&&!e.some(x=>x.ayah)){ said++; for(const x of e){ if(x.sev==='red') red++; else yel++; } } }
  if(end&&!said&&!TS.peek) return;   // he ended the test at a question he had not begun: it is not one of those he is marked on
  TS.res.push({ai,red,yel,said,peek:TS.peek}); TS.peek=0; }
async function nextQ(){ const c=C(); if(!TS||TS.wait) return; if(TS.i>=0&&c.looks){ TS.wait=1; await c.looks(); if(!TS) return; TS.wait=0; } scoreQ(); TS.i++; if(TS.i>=TS.Q.length) return endTest();
  const a=c.ayat()[TS.Q[TS.i]], E=c.lastErrs(); for(let j=0;j<TS.o.l;j++){ const x=c.ayat()[TS.Q[TS.i]+j]; delete E[x.s+':'+x.a]; if(c.unsee) c.unsee(x.s+':'+x.a); }
  c.select(a,true); const vo=TS.o.voice&&window.Fath; if(vo){ const T0=TS, i=TS.i; Fath.ask(TS.Q[i],TS.o.l,()=>{ if(TS===T0&&TS.i===i) nextQ(); },()=>{ if(TS===T0&&TS.i===i) TS.peek++; }); } else if(!c.isLive()&&c.ready()) c.startLive();
  const W=a.u.split(' '), cue=a.a===1?'أول سورة '+name(a.s):esc('سورة '+name(a.s)+'، الآية '+AR(num(a,0)));
  tsBar('<div class="small">السؤال '+AR(TS.i+1)+' من '+AR(TS.Q.length)+' — اقرأ '+(TS.o.l===1?'آية واحدة':TS.o.l===2?'آيتين':AR(TS.o.l)+' آيات')+' من:</div><div class="q">'+cue+'</div>'
    +(c.ready()?'':'<div class="small" style="color:var(--amber)">محرك السماع غير جاهز، فلن تُحسب الأخطاء. اختر ملف المحرك من «الإعدادات».</div>')
    +'<div class="row"><button class="pri" data-ts="next">'+(TS.i+1<TS.Q.length?'السؤال التالي':'أنهِ وأظهر النتيجة')+'</button><button data-ts="peek">أول كلمة</button><button data-ts="end">إنهاء</button></div>'); TS.W=W; }
function peekQ(){ if(!TS||TS.W&&TS.peek>=Math.min(3,TS.W.length)) return; TS.peek++; const el=document.getElementById('tsbar'); const q=el&&el.querySelector('.q'); if(q&&TS.W) q.innerHTML+=' <span style="color:var(--gold)">«'+esc(TS.W.slice(0,Math.min(TS.peek,3)).join(' '))+'»</span>'; }
async function endTest(){ const c=C(); if(!TS||TS.wait) return; TS.wait=1; const el=document.getElementById('tsbar'); if(el) el.hidden=true; if(c.isLive()) await c.stopLive(); if(TS.res.length<=TS.i&&TS.i>=0&&TS.i<TS.Q.length) scoreQ(1); const T=TS; TS=null; if(T.hid&&c.hidden()) c.toggleHide();   // النص يعود كما كان قبل الاختبار
  if(!T.res.length){ toast('انتهى الاختبار قبل أن أسمع شيئًا، فلا درجة له.'); return; }
  const some=T.res.some(r=>r.said), per=T.res.map(r=>Math.max(0,10*r.said/T.o.l-2*r.red-0.5*r.yel-1*r.peek)), sc=Math.round(per.reduce((x,y)=>x+y,0)/T.res.length*10);
  const rg=T.o.by==='s'?(T.o.s0===T.o.s1?'سورة '+name(T.o.s0):'من '+name(T.o.s0)+' إلى '+name(T.o.s1)):(T.o.j0===T.o.j1?'الجزء '+AR(T.o.j0):T.o.j1===T.o.j0+1?'الجزآن '+AR(T.o.j0)+' و'+AR(T.o.j1):'الأجزاء '+AR(T.o.j0)+' إلى '+AR(T.o.j1));
  if(some){ const H=LS.get('mus.testH',[]); H.push({t:Date.now(),r:rg,n:T.res.length,sc}); LS.set('mus.testH',H.slice(-50)); }
  const d=dialog('adwTestR','نتيجة اختبار الحفظ'), b=d.querySelector('.bd');
  const cn=(n,o,t,p,s)=>n===1?o:n===2?t:AR(n)+' '+(n<=10?p:s), L=T.o.l;
  b.innerHTML=(some?'<div class="ok" style="font-size:20px">درجتك: '+AR(sc)+' من ١٠٠</div><div class="small" style="margin:8px 2px">'+esc(rg)+'. '+(T.res.length<T.Q.length?'أجبتَ عن '+(T.res.length===1?'سؤال واحد':T.res.length===2?'سؤالين':AR(T.res.length)+(T.res.length<=10?' أسئلة':' سؤالًا'))+' من '+AR(T.Q.length)+'، والدرجة عليها وحدها. ':'')+'لكل سؤال عشر درجات: الخطأ الأحمر يُنقص درجتين، والتنبيه الأصفر نصف درجة، والاستعانة بأول كلمة درجة، وما لم يُقرأ من الآيات يُنقص نصيبه. وبجوار كل موضع عدد أخطائه بالأحمر وتنبيهاته بالأصفر.</div>':'<div style="font-size:18px;margin:6px 2px 10px">لم يُسمع شيء، فلا درجة لهذا الاختبار.</div>')
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'+T.res.map(r=>{ const a=c.ayat()[r.ai], w=[r.red?cn(r.red,'خطأ واحد','خطآن','أخطاء','خطأً'):'',r.yel?cn(r.yel,'تنبيه واحد','تنبيهان','تنبيهات','تنبيهًا'):''].filter(Boolean).join('، ')||'بلا خطأ';
      return '<button type="button" class="sec" style="padding:4px 8px;min-height:40px;display:flex;justify-content:space-between;align-items:center;gap:4px;text-align:start;line-height:1.3" data-k="'+a.s+':'+a.a+'" aria-label="'+esc(place(a))+(some?'، '+(r.said?w:'لم تكتمل'):'')+'"><span>'+esc(name(a.s))+' '+AR(num(a,0))+'</span>'+(some?'<small>'+(r.said?(r.said<L?AR(r.said)+' من '+AR(L)+' ':'')+(r.red?'<b style="color:#c0392b">'+AR(r.red)+'</b> ':'')+(r.yel?'<b style="color:#a8780c">'+AR(r.yel)+'</b>':'')+(r.red||r.yel?'':'✓'):'لم تكتمل')+'</small>':'')+'</button>'; }).join('')+'</div>'
    +(T.res.some(r=>r.red)?'<div class="small" style="margin-top:8px">الأخطاء الحمراء حُفظت أيضًا في «أخطائي» لتعود إليك في المراجعة.</div>':'');
  b.onclick=e=>{ const x=e.target.closest('[data-k]'); if(!x) return; d.close(); goAyah(c.idx()[x.dataset.k]); };
  show(d); }

// ---------- ٥) مشاركة الآية: في share.js ----------

// ---------- ٦) كلمات التذكير في التسميع: تُحفظ لتراجعها ----------
function peek(a,wd,w){ const L=LS.get('mus.peek',[]); L.push({k:a.s+':'+a.a,w:wd,word:w,t:Date.now()}); LS.set('mus.peek',L.slice(-200)); }
// the words he was reminded of, the latest first: {k, w, word, n, t}
function peeks(){ const I=C().idx(), by=new Map(); for(const x of LS.get('mus.peek',[])){ const k=x.k+':'+x.w, o=by.get(k)||{k:x.k,w:x.w,word:x.word,n:0,t:0}; o.n++; o.t=Math.max(o.t,x.t); by.set(k,o); } return [...by.values()].filter(o=>I[o.k]).sort((x,y)=>y.t-x.t); }

// ---------- ٧) سجل جلسات التسميع: تسجيل كل جلسة وما فيها من أخطاء (آخر ٢٠ جلسة، على الجهاز فقط) ----------
function sdb(){ return new Promise((res,rej)=>{ const r=indexedDB.open('musahhih-sess',1); r.onupgradeneeded=()=>r.result.createObjectStore('s'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function sAll(){ const db=await sdb(); return new Promise(res=>{ const out=[]; const c=db.transaction('s').objectStore('s').openCursor(); c.onsuccess=()=>{ const x=c.result; if(x){ out.push({k:x.key,v:x.value}); x.continue(); } else res(out); }; c.onerror=()=>res(out); }); }
// each reciter has his own twenty (hasad.js: «طلابي»); a recording with no name on it is the owner's
const whoNow=()=>window.HasadWho?HasadWho.get().cur:'me', whose=x=>x.v&&x.v.rep&&x.v.rep.who||'me';
async function keepSess(blob,rep){ try{ if(!blob||!blob.size) return; const db=await sdb(), k=Date.now(); await new Promise(r=>{ const t=db.transaction('s','readwrite'); t.objectStore('s').put({blob,rep},k); t.oncomplete=r; t.onerror=r; t.onabort=()=>{ try{ toast('لم تتسع ذاكرة الجهاز لتسجيل هذه الجلسة. احذف جلسات قديمة من «أخطائي».'); }catch(e){} r(); }; });
    const L=(await sAll()).filter(x=>whose(x)===((rep&&rep.who)||'me')); if(L.length>20){ const t=db.transaction('s','readwrite'); for(const x of L.slice(0,L.length-20)) t.objectStore('s').delete(x.k); } }catch(e){} }
// the list of the recitations, their sound and what is done with them: drawn by natija.js
const sess={ list:async()=>{ try{ const w=whoNow(); return (await sAll()).filter(x=>whose(x)===w).reverse(); }catch(e){ return []; } },
  del:async k=>{ const db=await sdb(); await new Promise(r=>{ const t=db.transaction('s','readwrite'); t.objectStore('s').delete(k); t.oncomplete=r; t.onerror=r; }); },
  // a student taken off the list: his recordings go with him
  forget:async w=>{ try{ for(const x of await sAll()) if(w!=='me'&&whose(x)===w) await sess.del(x.k); }catch(e){} },
  put:async(k,v)=>{ const db=await sdb(); await new Promise(r=>{ const t=db.transaction('s','readwrite'); t.objectStore('s').put(v,k); t.oncomplete=r; t.onerror=t.onabort=r; }); }, share:v=>SessRec.sendOne(v) };

window.Adawat={style,toast,pager,bare,setNote,toggleMut,keepSess,sess,peeks,clearPeeks:()=>LS.set('mus.peek',[]),openSearch,openMarks,openListen,openTest,bar,peek,stopListen,norm,search,parseRef,isMarked,_:{fold,mfold,stem,SYN,rasm,meanLoad,searchMean}};
})();
document.addEventListener('click',e=>{ const b=e.target.closest('#adwS,#adwS2,#adwM,#adwL,#adwT,#adwMu'); if(!b||!window.MushafCtx||!MushafCtx.ayat) return; const A=window.Adawat;
  ({adwS:A.openSearch,adwS2:A.openSearch,adwM:A.openMarks,adwL:()=>A.openListen(),adwT:A.openTest,adwMu:A.toggleMut})[b.id](); });
