// أدوات القارئ: البحث في المصحف، العلامات والملاحظات، الاستماع والتكرار، اختبار الحفظ، مشاركة الآية صورة، وكلمات التذكير.
// يعمل فوق الصفحة الرئيسية من خلال window.MushafCtx، ولا يغيّر محرك السماع.
(function(){
'use strict';
const C=()=>window.MushafCtx;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }};
const name=s=>C().D().names[s-1]||'';
const place=a=>'سورة '+name(a.s)+'، الآية '+AR(a.a);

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
.adw .res .q{font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:21px;line-height:1.9;color:var(--ink)}
.adw .res .p{font-size:14px;color:var(--soft)}
.adw .res.slim{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 2px;min-height:40px}.adw .res.slim .q{font-size:19px;line-height:1.75}.adw .res.slim .p{flex:none;font-size:13px;line-height:1.35;text-align:end}
.adw .srP{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;font-size:15px;color:var(--soft)}
.adw .srP button{min-width:92px}.adw .srP button:disabled{opacity:.35}
.adw .res mark{background:#fff2c2;color:inherit;border-radius:4px}
.adw .chips{display:flex;flex-wrap:wrap;gap:6px}
.adw .chips button{font:inherit;font-size:15px;padding:6px 12px;border-radius:20px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35}
.adw .chips button[aria-pressed=true]{background:var(--green);color:#fff;border-color:var(--green)}
.adw table{border-collapse:collapse;width:100%;font-size:15px}.adw td,.adw th{border-bottom:1px solid var(--line);padding:7px 4px;text-align:start}
.abar{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px}
.abar button{font:inherit;font-size:15px;padding:7px 12px;border-radius:20px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35}
.abar button.on{background:#fff6dc;border-color:var(--gold);color:#6b4d10}
.atoast{position:fixed;left:12px;right:12px;bottom:88px;z-index:60;background:#fff;border:1px solid #d9cdea;border-radius:12px;padding:12px 14px;font-size:16px;box-shadow:0 6px 24px rgba(0,0,0,.12);color:#2b1f3d}.atoast[hidden]{display:none!important}
.anote{background:#fffbea;border:1px solid #ecd89a;border-radius:10px;padding:8px 10px;margin:0 0 10px;font-size:16px;white-space:pre-wrap}
.lsbar{position:fixed;inset-inline:8px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:40;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.12);padding:8px 10px;display:flex;align-items:center;gap:8px}
.lsbar .t{flex:1;font-size:15px;color:var(--ink);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.lsbar button{font:inherit;font-size:16px;min-width:44px;min-height:40px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
.lsbar[hidden],.tsbar[hidden],.adw [hidden]{display:none!important}
.tsbar{position:fixed;inset-inline:8px;top:calc(8px + env(safe-area-inset-top));z-index:40;background:#fff;border:2px solid var(--gold);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.12);padding:10px 12px}
.tsbar .q{font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:22px;color:var(--green)}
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

// ---------- ١) البحث في المصحف (بلا تشكيل، وبرسم المصحف أو بالرسم المعتاد) ----------
// يوحّد الرسم العثماني والرسم المعتاد: يحذف التشكيل وعلامات الضبط، ويوحّد الهمزات، ويُسقط الألف والمسافات،
// فتطابق «الصلاة» «ٱلصَّلَوٰةَ»، و«يسألون» «يَسْـَٔلُونَ»، و«الكتاب» «ٱلْكِتَـٰبُ».
function norm(s){ s=String(s); const tsh=/[\u064B-\u0652]/.test(s);   // نص مشكول (المصحف) أو بلا تشكيل (ما يكتبه القارئ)
  return s
  .replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660))
  .replace(/([\u064B\u064E])ى(?![\u0670\u064B-\u0652])/g,'$1').replace(/ى(?=[\u0670])/g,'').replace(/ى/g,tsh?'ي':'')   // «موسى، على، هدى» تُكتب بالألف المقصورة: تُسقط كالألف
  .replace(/وٰ/g,'ا').replace(/\u0670/g,'ا')
  .replace(/[ٱأإآ]/g,m=>m==='آ'?'ءا':m==='ٱ'?'ا':'ء').replace(/[ؤئ\u0654\u0655]/g,'ء')
  .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g,'')
  .replace(/ة/g,'ه')
  .replace(/ا/g,'').replace(/[^\u0621-\u064A0-9]/g,''); }
// what is typed without its hamza (الارض، امنوا، ال عمران) is looked for without it on both sides
const soft=s=>s.replace(/ء/g,'');
let NX=null, NS2=null;
function indexSoft(){ if(NS2) return NS2; NS2=index().map(r=>{ let s='', st=[]; for(const w of r.W){ st.push(s.length); s+=soft(norm(w)); } return {a:r.a,s,st,W:r.W}; }); return NS2; }
function index(){ if(NX) return NX; const ay=C().ayat(); NX=ay.map(a=>{ const W=a.u.split(' '); let s='', st=[]; for(const w of W){ st.push(s.length); s+=norm(w); } return {a,s,st,W}; }); return NX; }
const SURAS=()=>C().D().names.map((n,i)=>({i:i+1,n:norm(n)}));
function parseRef(q){ q=q.replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660)).trim();
  let m=q.match(/^(\d{1,3})\s*[:：\/\-،, ]\s*(\d{1,3})$/); if(m) return {s:+m[1],a:+m[2]};
  m=q.match(/^(?:سوره|سورة)?\s*(.+?)\s*(\d{1,3})?$/); if(!m) return null; const nq=norm(m[1]); if(!nq) return null;
  const S=SURAS(), sq=soft(nq); const s=S.find(x=>x.n===nq||x.n==='ل'+nq)||(sq.length>1&&S.find(x=>soft(x.n)===sq||soft(x.n)==='ل'+sq)); if(s) return {s:s.i,a:m[2]?+m[2]:1}; return null; }
function search(q){ const S=find(norm(q),index()); if(S.n&&/[ءأإآؤئ]/.test(q)) return S; const T=find(soft(norm(q)),indexSoft()); return T.n>S.n?T:S; }
function find(nq,X){ if(nq.length<2) return {n:0,list:[]}; const out=[]; let n=0;
  for(let ri=0;ri<X.length;ri++){ const r=X[ri]; let i=r.s.indexOf(nq);
    if(i<0){ const nx=X[ri+1]; if(nx&&nx.a.s===r.a.s){ const j=(r.s+nx.s).indexOf(nq); if(j>=0&&j<r.s.length&&j+nq.length>r.s.length){ n++; { const ws=new Set(); for(let w=0;w<r.st.length;w++) if(r.st[w]+1>j||w+1<r.st.length&&r.st[w+1]>j) ws.add(w); out.push({a:r.a,ws,W:r.W,cont:nx.a}); } } } continue; } n++; { const ws=new Set(); while(i>=0){ for(let w=0;w<r.st.length;w++){ const b=r.st[w], e=w+1<r.st.length?r.st[w+1]:r.s.length; if(b<i+nq.length&&e>i) ws.add(w); } i=r.s.indexOf(nq,i+1); } const i0=r.s.indexOf(nq), e0=i0+nq.length; out.push({a:r.a,ws,W:r.W,rk:(r.st.includes(i0)?1:0)+(r.st.includes(e0)||e0===r.s.length?1:0)}); } }
  out.sort((x,y)=>(y.rk||0)-(x.rk||0));   // الكلمة كاملة أولًا، ثم ما كانت جزءًا من كلمة
  return {n,full:out.filter(x=>x.rk===2).length,list:out}; }
function openSearch(){ const d=dialog('adwSrch','البحث في المصحف'), b=d.querySelector('.bd');
  if(!b.dataset.ok){ b.dataset.ok=1;
    b.innerHTML='<input type="search" id="adwQ" placeholder="اكتب كلمة أو جزءًا من آية، أو اسم سورة ورقم آية" aria-label="ابحث في المصحف" autocomplete="off"><div class="small" id="adwN" style="margin:8px 2px">يبحث في نص المصحف كله بلا تشكيل، ويطابق الرسم العثماني والرسم المعتاد معًا.</div><div id="adwR"></div>';
    let t=0; const q=b.querySelector('#adwQ');
    q.oninput=()=>{ clearTimeout(t); t=setTimeout(run,180); };
    q.onkeydown=e=>{ if(e.key==='Enter'){ clearTimeout(t); run(); } };
    b.querySelector('#adwR').onclick=e=>{ const r=e.target.closest('[data-k]'); if(!r) return; const a=C().idx()[r.dataset.k]; if(!a) return; rememberQ(q.value); d.close(); goAyah(a); };
    function run(){ const v=q.value.trim(), R=b.querySelector('#adwR'), N=b.querySelector('#adwN');
      if(!v){ N.textContent='يبحث في نص المصحف كله بلا تشكيل، ويطابق الرسم العثماني والرسم المعتاد معًا.'; R.innerHTML=recentHTML(); return; }
      const ref=parseRef(v); let h='';
      if(ref){ const a=C().idx()[ref.s+':'+ref.a]; if(a) h+='<div class="res" data-k="'+a.s+':'+a.a+'"><div class="p">انتقل إلى '+esc(place(a))+'، صفحة '+AR(C().pageOf(a))+'</div><div class="q">'+esc(a.u.length>140?a.u.slice(0,140)+' …':a.u)+'</div></div>'; }
      const S=search(v);
      const cnt=n=>n===1?'آية واحدة':n===2?'آيتين':AR(n)+(n%100>=3&&n%100<=10?' آيات':' آية'); N.textContent=S.n?(S.full&&S.full<S.n?'اللفظ كلمةً كاملة في '+cnt(S.full)+'، وجزءًا من كلمة في '+cnt(S.n-S.full)+'.':'وُجد في '+cnt(S.n)+'.'):(ref?'':norm(v).length<2||soft(norm(v)).length<2?'اكتب حرفًا آخر على الأقل ليبدأ البحث.':'لا توجد آية بهذا اللفظ. جرّب كلمة أقصر أو كلمة أخرى من الآية.');
      // many results: one line each, the words around the match and the place beside them
      const many=S.list.length>4, bare=w=>w.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').length+1;
      const slim=x=>{ const a=x.a, W=x.W; let l=Math.min(...x.ws), r=l; while(x.ws.has(r+1)&&r-l<5) r++; let n=0; for(let i=l;i<=r;i++) n+=bare(W[i]);
        for(let go=1;go;){ go=0; if(r+1<W.length&&n+bare(W[r+1])<=24){ n+=bare(W[++r]); go=1; } if(l>0&&n+bare(W[l-1])<=24){ n+=bare(W[--l]); go=1; } }
        return '<div class="res slim" data-k="'+a.s+':'+a.a+'"><div class="q">'+(l?'… ':'')+W.slice(l,r+1).map((w,i)=>x.ws.has(l+i)?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')+(r<W.length-1||x.cont?' …':'')+'</div><div class="p">'+esc(name(a.s))+' '+AR(a.a)+'<br>صفحة '+AR(C().pageOf(a))+'</div></div>'; };
      const row=x=>{ if(many) return slim(x); const a=x.a; let txt=x.W.map((w,i)=>x.ws.has(i)?'<mark>'+esc(w)+'</mark>':esc(w));
        const f=Math.min(...x.ws); if(x.W.length>26){ const s0=Math.max(0,f-8), s1=Math.min(x.W.length,f+18); txt=(s0?['…']:[]).concat(txt.slice(s0,s1)).concat(s1<x.W.length?['…']:[]); }
        return '<div class="res" data-k="'+a.s+':'+a.a+'"><div class="q">'+txt.join(' ')+(x.cont?' …':'')+'</div><div class="p">'+esc(place(a))+(x.cont?' وما بعدها':'')+'، صفحة '+AR(C().pageOf(a))+'</div></div>'; }
      // one screen at a time, as many whole results as fit (his rule: no list longer than the screen)
      R.innerHTML=h; if(!S.list.length) return; const L=S.list, box=document.createElement('div'), nav=document.createElement('div'); nav.className='srP'; R.append(box,nav);
      const st=[0]; let p=0, end=0;
      const room=()=>{ const vv=window.visualViewport, H=Math.min(innerHeight,vv?vv.height:innerHeight), m=parseFloat(getComputedStyle(d).maxHeight); return Math.min(H-8,m>0?m:H)-(box.getBoundingClientRect().top-d.getBoundingClientRect().top+d.scrollTop)-62; };
      const draw=()=>{ box.innerHTML=''; nav.innerHTML=''; const max=room(); let i=st[p]; for(;i<L.length;i++){ box.insertAdjacentHTML('beforeend',row(L[i])); if(i>st[p]&&box.offsetHeight>max){ box.lastElementChild.remove(); break; } } end=i;
        if(p||end<L.length) nav.innerHTML='<button type="button" class="sec" data-sp="-1"'+(p?'':' disabled')+'>السابقة</button><span>'+AR(st[p]+1)+(end>st[p]+1?' إلى '+AR(end):'')+' من '+AR(L.length)+'</span><button type="button" class="sec" data-sp="1"'+(end<L.length?'':' disabled')+'>التالية</button>'; };
      nav.onclick=e=>{ const x=e.target.closest('[data-sp]'); if(!x) return; e.stopPropagation(); if(x.dataset.sp==='1'){ if(end>=L.length) return; st[p+1]=end; p++; } else if(p) p--; q.blur(); draw(); };
      b.refit=()=>{ if(!d.open||!box.isConnected) return; const f=st[p]; st.length=0; st.push(0); p=0; if(f){ st.push(f); p=1; } draw(); }; draw(); }
    let rt=0; addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(()=>b.refit&&b.refit(),200); }); }
  b.querySelector('#adwR').innerHTML=recentHTML(); show(d); setTimeout(()=>{ const q=b.querySelector('#adwQ'); q.focus(); q.select(); },60); }
function rememberQ(v){ v=v.trim(); if(!v) return; const L=LS.get('mus.srch',[]).filter(x=>x!==v); L.unshift(v); LS.set('mus.srch',L.slice(0,25)); }
function recentHTML(){ const L=LS.get('mus.srch',[]); if(!L.length) return ''; return '<div class="small" style="margin:6px 2px">آخر ما بحثت عنه:</div><div class="chips">'+L.slice(0,10).map(v=>'<button type="button" data-rq="'+esc(v)+'">'+esc(v)+'</button>').join('')+'</div>'; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-rq]'); if(!b) return; const q=document.getElementById('adwQ'); if(q){ q.value=b.dataset.rq; q.dispatchEvent(new Event('input')); } });

// ---------- ٢) العلامات والملاحظات ----------
const MK='mus.marks';
const marks=()=>LS.get(MK,{});
function isMarked(k){ return !!marks()[k]; }
function toggleMark(a){ const M=marks(), k=a.s+':'+a.a; if(M[k]&&!M[k].note) delete M[k]; else if(M[k]) M[k].star=!M[k].star; else M[k]={t:Date.now(),star:true}; if(M[k]&&!M[k].star&&!M[k].note) delete M[k]; LS.set(MK,M); }
function setNote(a,txt){ const M=marks(), k=a.s+':'+a.a; txt=String(txt||'').trim(); const o=M[k]||{t:Date.now(),star:false}; o.note=txt; o.t=Date.now(); if(!o.note&&!o.star) delete M[k]; else M[k]=o; LS.set(MK,M); }
// شريط في لوحة الآية: علامة، ملاحظة، استمع من هنا، مشاركة صورة
function bar(a){ style(); const k=a.s+':'+a.a, o=marks()[k]||{};
  return '<div class="abar" data-ak="'+k+'"><button type="button" data-act="mark"'+(o.star?' class="on"':'')+'>'+(o.star?'★ معلَّمة':'☆ علِّم الآية')+'</button><button type="button" data-act="note"'+(o.note?' class="on"':'')+'>'+(o.note?'✎ ملاحظتك':'✎ أضف ملاحظة')+'</button><button type="button" data-act="listen">▶ استمع من هنا</button><button type="button" data-act="share">مشاركة الآية صورة</button><button type="button" data-act="tad">وقفات وتدبر'+(window.Tadabbur&&Tadabbur.count(a.s,a.a)!=null?' ('+AR(Tadabbur.count(a.s,a.a))+')':'')+'</button></div>'
    +(o.note?'<div class="anote">'+esc(o.note)+'</div>':''); }
document.addEventListener('click',e=>{ const btn=e.target.closest('.abar [data-act]'); if(!btn) return; const box=btn.closest('.abar'), a=C().idx()[box.dataset.ak]; if(!a) return; const act=btn.dataset.act;
  if(act==='mark'){ toggleMark(a); refreshBar(box,a); }
  else if(act==='note'){ const old=(marks()[box.dataset.ak]||{}).note||''; const nx=box.nextElementSibling; if(nx&&nx.classList.contains('anoteE')) return;
    const ed=document.createElement('div'); ed.className='anoteE'; ed.innerHTML='<textarea rows="3" style="font:inherit;font-size:17px;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px">'+esc(old)+'</textarea><div class="abar"><button type="button" data-n="save">احفظ الملاحظة</button>'+(old?'<button type="button" data-n="del">احذفها</button>':'')+'<button type="button" data-n="x">إلغاء</button></div>';
    const an=box.nextElementSibling; if(an&&an.classList.contains('anote')) an.remove(); box.after(ed); const ta=ed.querySelector('textarea'); ta.focus();
    ed.onclick=ev=>{ const n=ev.target.closest('[data-n]'); if(!n) return; if(n.dataset.n==='save') setNote(a,ta.value); else if(n.dataset.n==='del') setNote(a,''); ed.remove(); refreshBar(box,a); }; }
  else if(act==='listen'){ const w=document.getElementById('wd'); if(w&&w.open) w.close(); openListen(a); }
  else if(act==='share') shareImage(a);
  else if(act==='tad'&&window.Tadabbur) Tadabbur.open(a); });
function refreshBar(box,a){ const nx=box.nextElementSibling; if(nx&&nx.classList.contains('anote')) nx.remove(); box.outerHTML=bar(a); }
function openMarks(){ const d=dialog('adwMarks','العلامات والملاحظات'), b=d.querySelector('.bd'), M=marks(), I=C().idx();
  const L=Object.entries(M).map(([k,o])=>({k,o,a:I[k]})).filter(x=>x.a).sort((x,y)=>(C().ayat().indexOf(x.a))-(C().ayat().indexOf(y.a)));
  let h='';
  const lp=LS.get('mus.page',null); if(lp) h+='<div class="res" data-pg="'+(+lp)+'"><div class="p">آخر صفحة قرأتها</div><div style="font-size:18px">الصفحة '+AR(+lp)+'</div></div>';
  if(!L.length) h+='<div class="ok" style="margin-top:10px">لا علامات بعد. اضغط على أي آية في المصحف، ثم «علِّم الآية» أو «أضف ملاحظة».</div>';
  else { h+='<div class="small" style="margin:8px 2px">'+(L.length===1?'آية واحدة':L.length===2?'آيتان':AR(L.length)+(L.length%100>=3&&L.length%100<=10?' آيات':' آية'))+'، مرتبة بترتيب المصحف.</div>';
    for(const x of L) h+='<div class="res" data-k="'+x.k+'"><div class="p">'+(x.o.star?'★ ':'')+esc(place(x.a))+'، صفحة '+AR(C().pageOf(x.a))+'</div><div class="q">'+esc(x.a.u.length>120?x.a.u.slice(0,120)+' …':x.a.u)+'</div>'+(x.o.note?'<div class="anote" style="margin:6px 0 0">'+esc(x.o.note)+'</div>':'')+'</div>'; }
  if(L.length) h+='<div class="row"><button class="sec" id="adwExp">صدِّر العلامات والملاحظات</button></div>';
  b.innerHTML=h;
  b.onclick=e=>{ const r=e.target.closest('[data-k]'), p=e.target.closest('[data-pg]');
    if(r){ d.close(); goAyah(I[r.dataset.k]); } else if(p){ d.close(); C().go(+p.dataset.pg); }
    else if(e.target.id==='adwExp'){ const txt=L.map(x=>place(x.a)+(x.o.star?' ★':'')+'\n'+x.a.u+(x.o.note?'\nملاحظتي: '+x.o.note:'')).join('\n\n'); window.GiveFile(new Blob([txt],{type:'text/plain'}),'alamati.txt','علاماتي وملاحظاتي'); } };
  show(d); }

// ---------- ٣) الاستماع والتكرار (للحفظ والمراجعة) ----------
// حفص: ملفات آية آية من everyayah.com. الروايات الأخرى: السورة كاملة من mp3quran.net مع توقيت كل آية من الموقع نفسه.
const REC=[
  ['e:Husary_128kbps','الحصري (مرتل)','hafs'],['e:Husary_Muallim_128kbps','الحصري (المعلم، مع ترديد الأطفال)','hafs'],['e:Minshawy_Murattal_128kbps','المنشاوي (مرتل)','hafs'],['e:Ayman_Sowaid_64kbps','أيمن سويد','hafs'],
  ['m:258:abdulrasheed-sufi/r3','عبد الرشيد صوفي','hafs'],['m:39:saber-abdulhakam/r1','صابر عبد الحكم','hafs'],['m:289:ahmad-masarawi/r1','أحمد عيسى المعصراوي','hafs'],
  ['m:120:mahmoud-husary/r3','الحصري (رواية ورش)','warsh'],['m:270:mahmoud-husary/r5','الحصري (رواية قالون)','qalun'],['m:269:mahmoud-husary/r4','الحصري (رواية الدوري)','duri_abi_amr'],
  ['m:305:ali-hudhaifi/r3','الحذيفي (رواية شعبة)','shuba'],['m:65:abdulrasheed-sufi/r2','عبد الرشيد صوفي (رواية السوسي)','susi']];
const p3=n=>String(n).padStart(3,'0');
const TIMES=n=>n===1?'مرة واحدة':n===2?'مرتان':n<=10?AR(n)+' مرات':AR(n)+' مرة';
const TIM=new Map();
async function timing(id,s){ const k=id+':'+s; if(TIM.has(k)) return TIM.get(k); const r=await fetch('https://mp3quran.net/api/v3/ayat_timing?surah='+s+'&read='+id); if(!r.ok) throw new Error('t'); const j=await r.json(); TIM.set(k,j); return j; }
let LP=null; // الحالة الجارية للاستماع
function openListen(from){ const c=C(); const a0=from||c.sel()||c.ayahsOfPage(c.page()).find(x=>x.s>0); if(!a0) return;
  const d=dialog('adwListen','الاستماع والتكرار'), b=d.querySelector('.bd'), st=LS.get('mus.listen',{}), riw=(()=>{ try{ return c.riw(); }catch(e){ return 'hafs'; } })();
  const recs=REC.filter(r=>r[2]===riw); const list=recs.length?recs:REC.filter(r=>r[2]==='hafs');
  const recSel=list.some(r=>r[0]===st.rec)?st.rec:list[0][0];
  const sAy=c.ayat().filter(x=>x.s===a0.s), pgEnd=c.ayahsOfPage(c.pageOf(a0)).filter(x=>x.s===a0.s).pop()||a0;
  b.innerHTML='<div class="small">من '+esc(place(a0))+'</div>'
    +(recs.length?'':'<div class="small" style="color:var(--amber)">لا يوجد عندي قارئ برواية '+esc(c.riwName())+' له توقيت للآيات، فاخترت لك قراء رواية حفص.</div>')
    +'<div class="row"><label class="f">القارئ<select id="lsRec">'+list.map(r=>'<option value="'+r[0]+'"'+(r[0]===recSel?' selected':'')+'>'+esc(r[1])+'</option>').join('')+'</select></label></div>'
    +'<div class="row"><label class="f">إلى الآية<select id="lsTo">'+sAy.filter(x=>x.a>=a0.a).map(x=>'<option value="'+x.a+'"'+(x===pgEnd?' selected':'')+'>'+AR(x.a)+(x===pgEnd?' (آخر الصفحة)':'')+'</option>').join('')+'</select></label>'
    +'<label class="f">تكرار كل آية<select id="lsRep">'+[1,2,3,5,7,10,20].map(n=>'<option value="'+n+'"'+(n===(st.rep||1)?' selected':'')+'>'+(TIMES(n))+'</option>').join('')+'</select></label></div>'
    +'<div class="row"><label class="f">تكرار المقطع كله<select id="lsAll">'+[1,2,3,5,10].map(n=>'<option value="'+n+'"'+(n===(st.all||1)?' selected':'')+'>'+(TIMES(n))+'</option>').join('')+'</select></label>'
    +'<label class="f">السرعة<select id="lsSp">'+[0.75,0.9,1,1.15,1.25,1.5].map(n=>'<option value="'+n+'"'+(n===(st.sp||1)?' selected':'')+'>'+AR(String(n).replace('.','٫'))+'×</option>').join('')+'</select></label></div>'
    +'<div class="row"><label class="f">بعد كل آية<select id="lsGap"><option value="0">لا مهلة</option><option value="1"'+(st.gap===1?' selected':'')+'>مهلة بقدر الآية لأردّدها</option></select></label></div>'
    +'<div class="row"><button class="pri" id="lsGo">▶ ابدأ الاستماع</button></div><div class="small">تُعلَّم الآية التي يقرؤها الشيخ بالأخضر، والكلمة التي ينطقها الآن بالأزرق، بلون حبرها نفسه، وتُقلب الصفحات وحدها.</div>';
  b.querySelector('#lsGo').onclick=()=>{ const o={rec:b.querySelector('#lsRec').value,rep:+b.querySelector('#lsRep').value,all:+b.querySelector('#lsAll').value,sp:+b.querySelector('#lsSp').value,gap:+b.querySelector('#lsGap').value};
    LS.set('mus.listen',o); const to=+b.querySelector('#lsTo').value; d.close(); startListen(sAy.filter(x=>x.a>=a0.a&&x.a<=to),o); };
  show(d); }
function lsBar(txt){ style(); let el=document.getElementById('lsbar');
  if(!el){ el=document.createElement('div'); el.id='lsbar'; el.className='lsbar'; el.innerHTML='<button id="lsPP" aria-label="إيقاف مؤقت">❚❚</button><span class="t"></span><button id="lsX" aria-label="إيقاف الاستماع">✕</button>'; document.body.appendChild(el);
    el.querySelector('#lsX').onclick=stopListen; el.querySelector('#lsPP').onclick=()=>{ if(!LP) return; if(LP.paused||(LP.au.paused&&!LP.next)){ LP.paused=false; el.querySelector('#lsPP').textContent='❚❚'; if(LP.next){ const f=LP.next; LP.next=null; f(); } else LP.au.play().catch(()=>{}); } else { LP.paused=true; LP.au.pause(); clearTimeout(LP.gapT); el.querySelector('#lsPP').textContent='▶'; } }; }
  el.hidden=false; el.querySelector('.t').textContent=txt; }
let wl=null, wlWant=false; async function wake(on){ wlWant=on; try{ if(on&&!wl&&navigator.wakeLock){ const w=await navigator.wakeLock.request('screen'); if(!wlWant||wl){ w.release(); return; } wl=w; if(w.addEventListener) w.addEventListener('release',()=>{ if(wl===w) wl=null; }); } else if(!on&&wl){ const w=wl; wl=null; await w.release(); } }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&wlWant) wake(true); });
// ---------- تعليم الكلمة أثناء الاستماع، وتلوين المتشابهات: حبر الكلمة نفسه يتلوّن، بلا مربعات ----------
let LW=null; // الكلمة التي ينطقها الشيخ الآن: {a,w}
const WT=new Map(); // أزمنة كلمات الآية في تسجيل الشيخ، يقيسها المحرك نفسه
function wordTimes(a,rid){ const k=rid+'/'+a.s+':'+a.a; if(WT.has(k)) return WT.get(k);
  const p=(async()=>{ const c=C(), cm=c.cmp&&c.cmp(); if(!cm||!cm.sheikh0||!c.ready()) return null;
    const sh=await cm.sheikh0(a,rid), tm=await cm.judgeTiming(a,sh.x); if(!tm) return null;
    const off=sh.off||0; return cm.words(a,tm).map(x=>x.t0==null?null:[off+x.t0,off+x.t1]); })().catch(()=>null);
  WT.set(k,p); if(WT.size>60) WT.delete(WT.keys().next().value); return p; }
const MUT={on:LS.get('mus.mutOn',false)}, MS=new Map(); let DAWM=null, DAWP=null;
// مواضع المتشابهات: ما جمعه السخاوي في «هداية المرتاب» (ملف الضوابط)، وما يشترك فيه خمس كلمات متتالية فأكثر مع ثلاثة مواضع أخرى على الأكثر
function loadDaw(){ if(DAWP) return DAWP; DAWP=fetch('data/dawabit.json?v=2').then(r=>r.json()).then(j=>{ const m=new Map(); for(const t of (j.t||[])) for(const q of (t.p||[])){ const k=q[0]+':'+q[1]; if(!m.has(k)) m.set(k,[]); m.get(k).push(q[2]); } DAWM=m; MS.clear(); if(MUT.on) C().redraw(); return m; }).catch(()=>{ DAWM=new Map(); return DAWM; }); return DAWP; }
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
function toast(t){ style(); let el=document.getElementById('adwToast'); if(!el){ el=document.createElement('div'); el.id='adwToast'; el.className='atoast'; document.body.appendChild(el); el.onclick=()=>{ el.hidden=true; }; }
  el.textContent=t; el.hidden=false; clearTimeout(el._t); el._t=setTimeout(()=>{ el.hidden=true; },6500); }
function mutLabel(){ const b=document.getElementById('adwMu'); if(b){ const t=b.querySelector('.t'); if(t) t.textContent=MUT.on?'إخفاء تلوين المتشابهات':'تلوين المتشابهات في الصفحة'; b.setAttribute('aria-pressed',String(MUT.on)); } }
function toggleMut(){ MUT.on=!MUT.on; LS.set('mus.mutOn',MUT.on); mutLabel(); if(MUT.on){ loadDaw(); toast('الكلمات البنفسجية تشترك مع آيات أخرى في لفظها. المس الكلمة لترى مواضعها وضابطها.'); } ensureX(); C().redraw(); }
(function bootX(){ let n=0; const t=setInterval(()=>{ const c=window.MushafCtx; if(c&&c.setX&&c.ayat&&c.ayat()&&c.ayat().length){ clearInterval(t); mutLabel(); if(MUT.on){ loadDaw(); ensureX(); c.redraw(); } } else if(++n>240) clearInterval(t); },500); })();
function stopListen(){ if(LP){ LP.stop=true; clearTimeout(LP.gapT); cancelAnimationFrame(LP.raf); try{ LP.au.pause(); }catch(e){} LP=null; } if(LW){ LW=null; try{ C().redraw(); }catch(e){} } const el=document.getElementById('lsbar'); if(el) el.hidden=true; wake(false); }
function startListen(list,o){ stopListen(); if(window.hush) hush('listen'); if(!list.length) return; const c=C(); const au=new Audio(); au.preload='auto';
  const r=REC.find(x=>x[0]===o.rec)||REC[0], isE=r[0].startsWith('e:'), parts=r[0].split(':');
  LP={au,stop:false,paused:false,gapT:0}; const me=LP; wake(true); ensureX();
  const rid=isE?parts[1]:'mq:'+parts[1];
  // الكلمة الجارية: أزمنة الكلمات من المحرك، والموضع من وقت التشغيل نفسه، فتتبع السرعة المختارة
  const tick=()=>{ if(me.stop) return; me.raf=requestAnimationFrame(tick); const T=me.tw; if(!T||T.a!==me.cur||au.paused) return; const t=au.currentTime; let w=-1;
    for(let j=0;j<T.W.length;j++){ const x=T.W[j]; if(x&&t>=x[0]-0.06) w=j; }
    const cw=LW&&LW.a===T.a?LW.w:-1; if(w!==cw){ LW=w>=0?{a:T.a,w}:null; c.redraw(); } };
  me.raf=requestAnimationFrame(tick);
  const follow=a=>{ me.cur=a; me.tw=null; if(LW){ LW=null; } wordTimes(a,rid).then(W=>{ if(!me.stop&&me.cur===a&&W) me.tw={a,W}; });
    const nx=list[list.indexOf(a)+1]; if(nx) setTimeout(()=>{ if(!me.stop) wordTimes(nx,rid); },1500); };
  let pass=0, i=0, k=0;
  const label=a=>name(a.s)+' '+AR(a.a)+(o.rep>1?' — '+AR(k+1)+' من '+AR(o.rep):'')+(o.all>1?' (الدورة '+AR(pass+1)+')':'');
  const mark=a=>{ follow(a); c.select(a,true); lsBar(label(a)); };
  async function src(a){ if(isE) return {url:'https://everyayah.com/data/'+parts[1]+'/'+p3(a.s)+p3(a.a)+'.mp3'};
    const T=await timing(parts[1],a.s); const t=(Array.isArray(T)?T:[]).find(x=>+x.ayah===a.a); if(!t) throw new Error('t');
    const s0=(t.start_time!=null?t.start_time:t.startTime)/1000, e0=(t.end_time!=null?t.end_time:t.endTime)/1000;
    return {url:'https://cdn.mp3quran.net/audio/'+parts[2]+'/'+p3(a.s)+'.mp3',t0:Math.max(0,s0-0.1),t1:e0+0.15}; }
  function playOne(a,done){ if(me.stop) return; src(a).then(S=>{ if(me.stop) return; mark(a);
      const begin=()=>{ au.playbackRate=o.sp; au.play().catch(()=>{ lsBar('اضغط ▶ للمتابعة'); document.getElementById('lsPP').textContent='▶'; }); };
      let t0=0; const fin=()=>{ au.onended=null; au.ontimeupdate=null; const dur=Math.max(1,((S.t1||au.duration||3)-(S.t0||0))/o.sp); if(o.gap){ me.next=done; me.gapT=setTimeout(()=>{ if(!me.stop&&!me.paused&&me.next){ me.next=null; done(); } },dur*1000+400); } else done(); };
      if(S.t1!=null){ au.ontimeupdate=()=>{ if(au.currentTime>=S.t1){ au.pause(); fin(); } }; }
      au.onended=fin;
      if(au.src!==S.url||au.error){ au.src=S.url; au.onloadedmetadata=()=>{ au.onloadedmetadata=null; if(S.t0!=null) au.currentTime=S.t0; begin(); }; au.load(); }
      else { if(S.t0!=null) au.currentTime=S.t0; else au.currentTime=0; begin(); } })
    .catch(()=>{ if(!me.stop){ lsBar('تعذّر تحميل صوت '+place(a)+'. تأكد من الاتصال بالإنترنت، ثم اضغط ▶.'); me.paused=true; me.next=()=>playOne(a,done); document.getElementById('lsPP').textContent='▶'; } }); }
  // البسملة قبل أول السورة (ما عدا الفاتحة والتوبة) لقراء ملفات الآيات
  function step(){ if(me.stop) return; const a=list[i];
    if(isE&&a.a===1&&a.s!==1&&a.s!==9&&k===0&&!me.basm){ me.basm=true; lsBar('البسملة'); au.src='https://everyayah.com/data/'+parts[1]+'/001001.mp3'; au.onloadedmetadata=null; au.ontimeupdate=null; au.onended=()=>{ au.onended=null; step(); }; au.playbackRate=o.sp; au.play().catch(()=>{}); return; }
    playOne(a,()=>{ k++; if(k<o.rep) return step(); k=0; me.basm=false; i++; if(i<list.length) return step(); i=0; pass++; if(pass<o.all) return step(); stopListen(); }); }
  // الهاتف لا يسمح بتشغيل الصوت إلا بلمسة: نفتح الصوت صامتًا في لحظة الضغط على «ابدأ»، ثم نبدأ
  const a0=list[0], first=isE?'https://everyayah.com/data/'+parts[1]+'/'+(a0.a===1&&a0.s!==1&&a0.s!==9?'001001':p3(a0.s)+p3(a0.a))+'.mp3':'https://cdn.mp3quran.net/audio/'+parts[2]+'/'+p3(a0.s)+'.mp3';
  au.onerror=()=>{ if(me.stop) return; lsBar('تعذّر تحميل صوت الشيخ. تأكد من الاتصال بالإنترنت، ثم اضغط ▶.'); me.paused=true; me.next=step; document.getElementById('lsPP').textContent='▶'; };
  au.src=first; au.muted=true; let un; try{ un=au.play(); }catch(e){ un=null; }
  Promise.resolve(un).then(()=>{ au.pause(); },()=>{}).finally(()=>{ au.muted=false; step(); }); }

// ---------- ٤) اختبار الحفظ: مواضع عشوائية من محفوظك، تبدأ منها والنص مخفي ----------
let TS=null;
function juzOfAyah(a){ return C().juzOf?C().juzOf(C().pageOf(a)):0; }
function openTest(){ const c=C(), d=dialog('adwTest','اختبار الحفظ'), b=d.querySelector('.bd'), st=LS.get('mus.test',{}), N=c.D().names;
  const opt=(v,t,cur)=>'<option value="'+v+'"'+(v===cur?' selected':'')+'>'+t+'</option>';
  b.innerHTML='<div class="small">يضعك البرنامج في مواضع عشوائية مما حفظت، والنص مخفي، فتبدأ القراءة من الموضع المطلوب بلا سياق قبله، ويُحسب لك كل خطأ.</div>'
    +'<div class="row"><div class="chips" id="tsBy"><button type="button" data-by="s" aria-pressed="'+(st.by!=='j')+'">بالسور</button><button type="button" data-by="j" aria-pressed="'+(st.by==='j')+'">بالأجزاء</button></div></div>'
    +'<div class="row" id="tsS"><label class="f">من سورة<select id="tsS0">'+N.map((n,i)=>opt(i+1,AR(i+1)+' '+esc(n),st.s0||67)).join('')+'</select></label><label class="f">إلى سورة<select id="tsS1">'+N.map((n,i)=>opt(i+1,AR(i+1)+' '+esc(n),st.s1||114)).join('')+'</select></label></div>'
    +'<div class="row" id="tsJ"><label class="f">من الجزء<select id="tsJ0">'+Array.from({length:30},(_,i)=>opt(i+1,'الجزء '+AR(i+1),st.j0||30)).join('')+'</select></label><label class="f">إلى الجزء<select id="tsJ1">'+Array.from({length:30},(_,i)=>opt(i+1,'الجزء '+AR(i+1),st.j1||30)).join('')+'</select></label></div>'
    +'<div class="row"><label class="f">عدد الأسئلة<select id="tsN">'+[3,5,10,15,20].map(n=>opt(n,AR(n),st.n||5)).join('')+'</select></label><label class="f">طول السؤال<select id="tsL">'+[1,2,3,5].map(n=>opt(n,n===1?'آية واحدة':n===2?'آيتان':AR(n)+' آيات',st.l||2)).join('')+'</select></label></div>'
    +'<div class="row"><button class="pri" id="tsGo">ابدأ الاختبار</button></div><div id="tsH"></div>';
  const by=()=>b.querySelector('#tsBy [aria-pressed=true]').dataset.by, sync=()=>{ b.querySelector('#tsS').hidden=by()!=='s'; b.querySelector('#tsJ').hidden=by()!=='j'; };
  b.querySelector('#tsBy').onclick=e=>{ const x=e.target.closest('[data-by]'); if(!x) return; b.querySelectorAll('#tsBy button').forEach(y=>y.setAttribute('aria-pressed',String(y===x))); sync(); }; sync();
  b.querySelector('#tsH').innerHTML=testHist();
  b.querySelector('#tsGo').onclick=()=>{ const o={by:by(),s0:+b.querySelector('#tsS0').value,s1:+b.querySelector('#tsS1').value,j0:+b.querySelector('#tsJ0').value,j1:+b.querySelector('#tsJ1').value,n:+b.querySelector('#tsN').value,l:+b.querySelector('#tsL').value};
    if(o.s0>o.s1) [o.s0,o.s1]=[o.s1,o.s0]; if(o.j0>o.j1) [o.j0,o.j1]=[o.j1,o.j0]; LS.set('mus.test',o);
    const pool=c.ayat().filter(a=>a.s>0&&(o.by==='s'?a.s>=o.s0&&a.s<=o.s1:(j=>j>=o.j0&&j<=o.j1)(c.juzOf(c.pageOf(a)))));
    // لا نبدأ من أول سورة إلا نادرًا، ولا من آية لا يتسع ما بعدها لطول السؤال
    const ok=pool.filter(a=>{ const nx=c.ayat()[c.ayat().indexOf(a)+o.l-1]; return nx&&nx.s===a.s; });
    if(!ok.length){ alert('النطاق قصير جدًّا لهذا الطول. اختر نطاقًا أوسع.'); return; }
    const Q=[], used=new Set(); let guard=0; while(Q.length<o.n&&guard++<5000){ const a=ok[Math.floor(Math.random()*ok.length)], ai=c.ayat().indexOf(a); if([...used].some(u=>Math.abs(u-ai)<o.l+1)) continue; used.add(ai); Q.push(ai); }
    d.close(); startTest(Q,o); };
  show(d); }
function testHist(){ const H=LS.get('mus.testH',[]); if(!H.length) return '';
  return '<h3 style="color:var(--green);margin:16px 0 6px">نتائجك السابقة</h3><table><tr><th>التاريخ</th><th>النطاق</th><th>الأسئلة</th><th>الدرجة</th></tr>'
    +H.slice(-8).reverse().map(x=>'<tr><td>'+new Date(x.t).toLocaleDateString('ar-EG')+'</td><td>'+esc(x.r)+'</td><td>'+AR(x.n)+'</td><td>'+AR(x.sc)+' من ١٠٠</td></tr>').join('')+'</table>'; }
function tsBar(html){ style(); let el=document.getElementById('tsbar'); if(!el){ el=document.createElement('div'); el.id='tsbar'; el.className='tsbar'; document.body.appendChild(el);
    el.onclick=e=>{ const x=e.target.closest('[data-ts]'); if(!x||!TS) return; if(x.dataset.ts==='next') nextQ(); else if(x.dataset.ts==='peek') peekQ(); else if(x.dataset.ts==='end') endTest(); }; }
  el.hidden=false; el.innerHTML=html; }
function startTest(Q,o){ const c=C(); TS={Q,o,i:-1,res:[],t:Date.now(),peek:0,hid:!c.hidden()}; if(TS.hid) c.toggleHide(); nextQ(); }
function scoreQ(){ const c=C(); if(!TS||TS.i<0) return; const ai=TS.Q[TS.i], E=c.lastErrs(); let red=0, yel=0, said=0;
  for(let j=0;j<TS.o.l;j++){ const a=c.ayat()[ai+j]; const e=E[a.s+':'+a.a]; if(e){ said++; for(const x of e){ if(x.sev==='red') red++; else yel++; } } }
  TS.res.push({ai,red,yel,said,peek:TS.peek}); TS.peek=0; }
async function nextQ(){ const c=C(); if(!TS||TS.wait) return; if(TS.i>=0&&c.looks){ TS.wait=1; await c.looks(); if(!TS) return; TS.wait=0; } scoreQ(); TS.i++; if(TS.i>=TS.Q.length) return endTest();
  const a=c.ayat()[TS.Q[TS.i]], E=c.lastErrs(); for(let j=0;j<TS.o.l;j++){ const x=c.ayat()[TS.Q[TS.i]+j]; delete E[x.s+':'+x.a]; }
  c.select(a,true); if(!c.isLive()&&c.ready()) c.startLive();
  const W=a.u.split(' '), cue=a.a===1?'أول سورة '+name(a.s):esc(place(a));
  tsBar('<div class="small">السؤال '+AR(TS.i+1)+' من '+AR(TS.Q.length)+' — اقرأ '+(TS.o.l===1?'آية واحدة':TS.o.l===2?'آيتين':AR(TS.o.l)+' آيات')+' من:</div><div class="q">'+cue+'</div>'
    +(c.ready()?'':'<div class="small" style="color:var(--amber)">محرك السماع غير جاهز، فلن تُحسب الأخطاء. اختر ملف المحرك من «الإعدادات».</div>')
    +'<div class="row"><button class="pri" data-ts="next">'+(TS.i+1<TS.Q.length?'السؤال التالي':'أنهِ وأظهر النتيجة')+'</button><button data-ts="peek">أول كلمة</button><button data-ts="end">إنهاء</button></div>'); TS.W=W; }
function peekQ(){ if(!TS||TS.W&&TS.peek>=Math.min(3,TS.W.length)) return; TS.peek++; const el=document.getElementById('tsbar'); const q=el&&el.querySelector('.q'); if(q&&TS.W) q.innerHTML+=' <span style="color:var(--gold)">«'+esc(TS.W.slice(0,Math.min(TS.peek,3)).join(' '))+'»</span>'; }
async function endTest(){ const c=C(); if(!TS||TS.wait) return; TS.wait=1; const el=document.getElementById('tsbar'); if(el) el.hidden=true; if(c.isLive()) await c.stopLive(); if(TS.res.length<=TS.i&&TS.i>=0&&TS.i<TS.Q.length) scoreQ(); const T=TS; TS=null; if(T.hid&&c.hidden()) c.toggleHide();   // النص يعود كما كان قبل الاختبار
  if(!T.res.length) return;
  const per=T.res.map(r=>Math.max(0,10-(r.said?0:10)-2*r.red-0.5*r.yel-1*r.peek)), sc=Math.round(per.reduce((x,y)=>x+y,0)/T.res.length*10);
  const rg=T.o.by==='s'?(T.o.s0===T.o.s1?'سورة '+name(T.o.s0):'من '+name(T.o.s0)+' إلى '+name(T.o.s1)):(T.o.j0===T.o.j1?'الجزء '+AR(T.o.j0):'الأجزاء '+AR(T.o.j0)+'–'+AR(T.o.j1));
  const H=LS.get('mus.testH',[]); H.push({t:Date.now(),r:rg,n:T.res.length,sc}); LS.set('mus.testH',H.slice(-50));
  const d=dialog('adwTestR','نتيجة اختبار الحفظ'), b=d.querySelector('.bd');
  b.innerHTML='<div class="ok" style="font-size:20px">درجتك: '+AR(sc)+' من ١٠٠</div><div class="small" style="margin:8px 2px">'+esc(rg)+'. كل خطأ أحمر يُنقص درجتين من عشر، وكل تنبيه أصفر نصف درجة، وكل استعانة بأول كلمة درجة، والسؤال الذي لم تقرأه لا يُحسب له شيء.</div>'
    +'<table><tr><th>الموضع</th><th>أخطاء</th><th>تنبيهات</th><th></th></tr>'+T.res.map(r=>{ const a=c.ayat()[r.ai]; return '<tr><td>'+esc(place(a))+'</td><td>'+(r.said?AR(r.red):'لم تُقرأ')+'</td><td>'+(r.said?AR(r.yel):'')+'</td><td><button class="sec" data-k="'+a.s+':'+a.a+'">اذهب</button></td></tr>'; }).join('')+'</table>'
    +'<div class="small" style="margin-top:8px">الأخطاء الحمراء حُفظت أيضًا في «أخطائي» لتعود إليك في المراجعة.</div>';
  b.onclick=e=>{ const x=e.target.closest('[data-k]'); if(!x) return; d.close(); goAyah(c.idx()[x.dataset.k]); };
  show(d); }

// ---------- ٥) مشاركة الآية صورة ----------
async function shareImage(a){ const W=1080, pad=80; const cv=document.createElement('canvas'); const g=cv.getContext('2d');
  const fam='"KFGQPC Local","Amiri Quran Local",serif'; try{ await document.fonts.load('48px "Amiri Quran Local"'); }catch(e){}
  let fs=a.u.length>500?40:a.u.length>250?46:54; g.font=fs+'px '+fam; g.direction='rtl';
  const words=a.u.split(' ').concat(['\u06DD'+AR(a.a)]), lines=[]; let cur='';
  for(const w of words){ const t=cur?cur+' '+w:w; if(g.measureText(t).width>W-2*pad&&cur){ lines.push(cur); cur=w; } else cur=t; } if(cur) lines.push(cur);
  const lh=fs*1.95, H=Math.max(700,Math.round(pad*2+160+lines.length*lh+110)); cv.width=W; cv.height=H;
  g.fillStyle='#ffffff'; g.fillRect(0,0,W,H); g.strokeStyle='#0f6b4f'; g.lineWidth=6; g.strokeRect(28,28,W-56,H-56); g.strokeStyle='#b8892b'; g.lineWidth=2; g.strokeRect(44,44,W-88,H-88);
  g.direction='rtl'; g.textAlign='center'; g.fillStyle='#0f6b4f'; g.font='bold 40px '+fam; g.fillText('سورة '+name(a.s),W/2,pad+70);
  g.fillStyle='#16231d'; g.font=fs+'px '+fam; let y=pad+160; for(const L of lines){ g.fillText(L,W/2,y); y+=lh; }
  g.fillStyle='#5d6b64'; g.font='30px '+fam; g.fillText('﴿ '+place(a)+' ﴾',W/2,H-pad-10);
  cv.toBlob(bl=>{ if(bl) window.GiveFile(bl,'ayah-'+a.s+'-'+a.a+'.png',place(a)); },'image/png'); }

// ---------- ٦) كلمات التذكير في التسميع: تُحفظ لتراجعها ----------
function peek(a,wd,w){ const L=LS.get('mus.peek',[]); L.push({k:a.s+':'+a.a,w:wd,word:w,t:Date.now()}); LS.set('mus.peek',L.slice(-200)); }
function peekHTML(part){ setTimeout(fillSess,0); const L=LS.get('mus.peek',[]); if(!L.length) return '<div id="adwSess"></div>'; const I=C().idx(), by=new Map();
  for(const x of L){ const k=x.k+':'+x.w; const o=by.get(k)||{k:x.k,word:x.word,n:0,t:0}; o.n++; o.t=Math.max(o.t,x.t); by.set(k,o); }
  const R=[...by.values()].sort((x,y)=>y.t-x.t).slice(0,30);
  return part('كلمات استعنت فيها بالتذكير ('+AR(R.length)+')','<div class="small">هذه مواضع توقّف فيها حفظك. اضغط الكلمة لتفتح موضعها.</div><div class="lgW">'
    +R.map(o=>{ const a=I[o.k]; return a?'<button data-logk="'+o.k+'"><i class="wq">'+esc(o.word)+'</i>'+esc(place(a).replace('سورة ','').replace('، الآية',''))+(o.n>1?'، '+(o.n===2?'مرتين':AR(o.n)+(o.n<=10?' مرات':' مرة')):'')+'</button>':''; }).join('')
    +'</div><div style="margin:8px 0 4px"><button class="go" id="peekClr">امسح هذه القائمة</button></div>')+'<div id="adwSess"></div>'; }
document.addEventListener('click',e=>{ if(e.target.id==='peekClr'){ LS.set('mus.peek',[]); const d=document.getElementById('logD'), btn=document.getElementById('logBtn'); if(d) d.close(); if(btn) btn.click(); } });

// ---------- ٧) سجل جلسات التسميع: تسجيل كل جلسة وما فيها من أخطاء (آخر ٢٠ جلسة، على الجهاز فقط) ----------
function sdb(){ return new Promise((res,rej)=>{ const r=indexedDB.open('musahhih-sess',1); r.onupgradeneeded=()=>r.result.createObjectStore('s'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function sAll(){ const db=await sdb(); return new Promise(res=>{ const out=[]; const c=db.transaction('s').objectStore('s').openCursor(); c.onsuccess=()=>{ const x=c.result; if(x){ out.push({k:x.key,v:x.value}); x.continue(); } else res(out); }; c.onerror=()=>res(out); }); }
async function keepSess(blob,rep){ try{ if(!blob||!blob.size) return; const db=await sdb(), k=Date.now(); await new Promise(r=>{ const t=db.transaction('s','readwrite'); t.objectStore('s').put({blob,rep},k); t.oncomplete=r; t.onerror=r; t.onabort=()=>{ try{ toast('لم تتسع ذاكرة الجهاز لتسجيل هذه الجلسة. احذف جلسات قديمة من «أخطائي».'); }catch(e){} r(); }; });
    const L=await sAll(); if(L.length>20){ const t=db.transaction('s','readwrite'); for(const x of L.slice(0,L.length-20)) t.objectStore('s').delete(x.k); } }catch(e){} }
let sPlay=null;
async function fillSess(){ const el=document.getElementById('adwSess'); if(!el) return; let L=[]; try{ L=(await sAll()).reverse(); }catch(e){} if(!L.length){ el.innerHTML=''; return; }
  const I=C().idx();
  const was=el.querySelector('details.durS'), op=was&&was.open;
  el.innerHTML='<details class="durS" name="logP"'+(op?' open':'')+'><summary>جلسات التسميع ('+AR(L.length)+')</summary><div><div class="small">تسجيلك في كل جلسة مع أخطائها، محفوظ على جهازك فقط (آخر ٢٠ جلسة).</div><div class="lgS">'
    +L.map(x=>{ const r=x.v.rep||{}, A=r.ayat||[], red=A.reduce((n,y)=>n+(y.errs||[]).filter(e=>e.sev==='red').length,0), a0=A[0]&&I[A[0].ayah], a1=A.length&&I[A[A.length-1].ayah];
      const d=new Date(r.at||x.k), mins=Math.max(1,Math.round((r.secs||0)/60)), en=red?(red===1?'خطأ واحد':red===2?'خطآن':AR(red)+' '+(red%100>=3&&red%100<=10?'أخطاء':'خطأ')):'بلا أخطاء حمراء';
      return '<details class="lgE'+(red?'':' yel')+'" name="lgS"><summary><span>'+d.toLocaleDateString('ar-SA-u-nu-arab-ca-gregory',{day:'numeric',month:'long'})+'، '+d.toLocaleTimeString('ar-SA-u-nu-arab-ca-gregory',{hour:'numeric',minute:'2-digit'})+'<small>'+en+'</small></span></summary>'
        +'<div>'+(a0?esc(place(a0))+(a1&&a1!==a0?' إلى '+esc(place(a1)):'')+'، ':'')+(mins===1?'دقيقة واحدة':mins===2?'دقيقتان':AR(mins)+(mins%100>=3&&mins%100<=10?' دقائق':' دقيقة'))+'.</div>'
        +'<div class="lgB"><button class="go" data-sp="'+x.k+'">▶ استمع</button> <button class="go" data-ss="'+x.k+'">مشاركة</button> <button class="go" data-sd="'+x.k+'">احذفها</button></div></details>'; }).join('')+'</div></div></details>'; }
document.addEventListener('click',async e=>{ const b=e.target.closest('[data-sp],[data-ss],[data-sd]'); if(!b) return; const L=await sAll(); const k=+(b.dataset.sp||b.dataset.ss||b.dataset.sd), x=L.find(y=>y.k===k); if(!x) return;
  if(b.dataset.sp){ if(sPlay){ sPlay.pause(); URL.revokeObjectURL(sPlay.src); const was=sPlay.dataset.k; sPlay=null; document.querySelectorAll('[data-sp]').forEach(y=>y.textContent='▶ استمع'); if(was==String(k)) return; }
    sPlay=new Audio(URL.createObjectURL(x.v.blob)); sPlay.dataset.k=String(k); b.textContent='❚❚ أوقف'; sPlay.onended=()=>{ b.textContent='▶ استمع'; if(sPlay) URL.revokeObjectURL(sPlay.src); sPlay=null; }; sPlay.play().catch(()=>{}); }
  else if(b.dataset.ss){ await SessRec.sendOne(x.v); }
  else if(b.dataset.sd){ const db=await sdb(); await new Promise(r=>{ const t=db.transaction('s','readwrite'); t.objectStore('s').delete(k); t.oncomplete=r; t.onerror=r; }); fillSess(); } });

window.Adawat={style,setNote,toggleMut,keepSess,fillSess,openSearch,openMarks,openListen,openTest,bar,peek,peekHTML,stopListen,norm,search,parseRef,isMarked};
})();
document.addEventListener('click',e=>{ const b=e.target.closest('#adwS,#adwS2,#adwM,#adwL,#adwT,#adwMu'); if(!b||!window.MushafCtx||!MushafCtx.ayat) return; const A=window.Adawat;
  ({adwS:A.openSearch,adwS2:A.openSearch,adwM:A.openMarks,adwL:()=>A.openListen(),adwT:A.openTest,adwMu:A.toggleMut})[b.id](); });
