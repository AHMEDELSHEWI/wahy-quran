// متون التجويد والقراءات: للقراءة والحفظ والمراجعة (كان القسم الأول من fawaid.js، ثم زيد عليه في ٢٤ ديسمبر ٢٠٢٦ بعد طلبه «استفد كذلك من تطبيق متون باللغة العربية والإنجليزية»).
// النصوص من المكتبة الشاملة؛ والخاقانية من مطبوعتها مقابلةً على متن شرح الداني؛ والسلسبيل الشافي (ناظمه متأخر) لا نص له هنا: يُرسم كل بيت من صورة صفحته المطبوعة.
// الحفظ في mus.mutun كما كان، وما زيد (عدد كل يوم، وآخر بيت، والملاحظات) في mus.mtn. ما حُفظ اليوم يُعدّ من تاريخ الحفظ نفسه.
(function(){
'use strict';
const F=()=>window.Fawaid._, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>F().esc(s), strip=s=>F().strip(s), cnt=(n,k,ob)=>F().cnt(n,k,ob), toast=t=>F().toast(t), LS={get:(k,d)=>F().LS.get(k,d),set:(k,v)=>F().LS.set(k,v)}, DAY=864e5;
const MATN=[
  {k:'shatibiyya',t:'الشاطبية',d:'في القراءات السبع، للشاطبي',c:1173},
  {k:'durrah',t:'الدرة المضية',d:'في القراءات الثلاث، لابن الجزري',c:241},
  {k:'tayyiba',t:'طيبة النشر',d:'في القراءات العشر، لابن الجزري',c:1015},
  {k:'jazariyya',t:'المقدمة الجزرية',d:'في التجويد، لابن الجزري',c:107},
  {k:'tuhfa',t:'تحفة الأطفال',d:'في التجويد، للجمزوري',c:61},
  {k:'khaqaniyya',t:'الخاقانية',d:'في حسن الأداء، لأبي مزاحم الخاقاني',c:51},
  {k:'salsabil',t:'السلسبيل الشافي',d:'في التجويد، لعثمان مراد',c:265}];
const CSS=`
.fw .mL{display:grid;gap:6px;margin-top:6px}.fw .mL button{font:inherit;text-align:start;padding:7px 12px;border-radius:12px;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28;line-height:1.5;display:block;width:100%}
.fw .mL .a{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.fw .mL b{font-size:17.5px}.fw .mL .a span,.fw .mL small{font-size:13.5px;color:var(--soft)}.fw .mL small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fw .mL small.on{color:#1f5f35}
.fw .mT{position:sticky;top:var(--mt,46px);z-index:2;background:#fff;display:flex;gap:6px;align-items:center;padding:6px 0;margin:0}.fw .mT button{font:inherit;font-size:15px;min-height:38px;padding:4px 12px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28;white-space:nowrap}.fw .mT button.pri{flex:1;min-width:0;background:var(--green);border-color:var(--green);color:#fff;font-weight:700}
.fw .mR .h{gap:5px}.fw .mR .h button,.fw .mR .h .shY{padding:4px 9px}.fw .mR .h .pn{padding:4px 7px;line-height:1}.fw .mR .h .pn svg{width:17px;height:17px;vertical-align:-4px}.fw .sndw{display:inline-flex;align-items:center;gap:5px}.fw .sndx{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--soft);flex-wrap:wrap}.fw .sndx:not(:empty){margin:6px 0 2px}.fw .sndx button{font:inherit;font-size:14px;padding:4px 10px;border-radius:16px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}.fw .mR .h{flex-wrap:wrap}.fw .mR .h .pn.on{background:#fff6dc;border-color:#e2c36b}
.fw .mV{font-size:14px;color:var(--soft);line-height:1.7}.fw .mE{direction:ltr;text-align:left;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#24403a;margin:4px 0 2px}
.fw .mN{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;line-height:1.7;margin:6px 0 2px;padding:6px 10px;border:1px solid #e2c36b;border-radius:10px;background:#fff;color:var(--ink);resize:none;overflow:hidden}
.fw .sh canvas{display:block;height:auto;max-width:100%}.fw .sh.hid canvas{visibility:hidden}.fw .sh.im{line-height:0;padding:0}.fw .sh.im.a canvas{margin-inline-start:auto}
.fw .sh .w.x{color:transparent;background:linear-gradient(#dfebe4,#dfebe4) center/100% 56% no-repeat;cursor:pointer;user-select:none}
.fw .mG{display:flex;align-items:center;gap:8px;font-size:16px}.fw .mG .sp{flex:1}.fw .mG button{font:inherit;font-size:20px;line-height:1;width:40px;height:36px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}.fw .mG b{min-width:62px;text-align:center}
.fw .mC{border:1px solid var(--line);border-radius:14px;padding:8px 12px;margin:8px 0}.fw .mC .sh{font-size:25px}
.fw .mS{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:8px 0 0}.fw .mS.c3{grid-template-columns:repeat(3,minmax(0,1fr))}.fw .mS button{font:inherit;font-size:14.5px;min-height:38px;padding:2px;border-radius:10px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35;white-space:nowrap}.fw .mS button[aria-pressed=true]{background:#e3f1e8;border-color:var(--green);font-weight:700}
.fw .mB{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:6px;margin:8px 0}.fw .mB button{font:inherit;font-size:16px;min-height:46px;padding:4px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}.fw .mB button.pri{min-width:0;background:var(--green);border-color:var(--green);color:#fff;font-weight:700}.fw .mB button:disabled{opacity:.35}
@media(max-height:700px){.fw .mL{gap:4px}.fw .mL button{padding:4px 12px;line-height:1.4}.fw .mL b{font-size:16.5px}}
`;
let styled=0; function style(){ if(styled) return; styled=1; const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }
const PEN='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>';

// ---------- ما يُحفظ على الجهاز ----------
const mst=()=>LS.get('mus.mutun',{mem:{},mode:'r',cur:{}}), IV=[1,2,4,8,16,32,64];   // أيام المراجعة بعد كل تذكّر
const memOf=k=>mst().mem[k]||{};
function setMem(k,n,v){ const s=mst(); s.mem[k]=s.mem[k]||{}; if(v) s.mem[k][n]=v; else delete s.mem[k][n]; LS.set('mus.mutun',s); }
function dueList(k){ const m=memOf(k), t=new Date().setHours(23,59,59,999); return Object.keys(m).map(Number).filter(n=>(m[n].due||0)<=t).sort((a,b)=>a-b); }
const xst=()=>{ const s=LS.get('mus.mtn',{}); for(const x of ['goal','last','at','note']) if(!s[x]||typeof s[x]!=='object') s[x]={}; return s; };
const setX=(f,k,v)=>{ const s=xst(); if(v==null) delete s[f][k]; else s[f][k]=v; LS.set('mus.mtn',s); };
const goalOf=k=>Math.min(50,Math.max(1,+xst().goal[k]||3));
const doneToday=k=>{ const m=memOf(k), t=new Date().setHours(0,0,0,0); return Object.values(m).filter(x=>(x.at||0)>=t).length; };
const newMem=()=>({box:0,due:Date.now()+DAY,at:Date.now()});

// ---------- النصوص ----------
const MT={};
async function load(k){ if(MT[k]) return MT[k]; const r=await fetch('data/mutun/'+k+'.json?v=7'); if(!r.ok) throw new Error('http '+r.status);
  const j=await r.json(); let n=0; j.flat=[]; j.chapters.forEach((c,ci)=>{ c.t=String(c.t).replace(/\s*\([٠-٩0-9]+\)\s*/g,' ').replace(/\s+:\s+/,'، ').replace(/^\s*[ًٌٍَُِّْ]+/,'').trim(); c.from=n+1; c.b.forEach(b=>{ n++; j.flat.push(j.img?{n,ci,s:'',a:'',im:b}:{n,ci,s:b[0],a:b[1]}); }); c.to=n; }); return MT[k]=j; }
let EN=null; const loadEn=()=>EN?Promise.resolve(EN):fetch('data/mutun-en.json?v=1').then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }).then(j=>EN=j);
const hasEn=k=>k==='tuhfa'||k==='jazariyya'||k==='khaqaniyya';
const hasSharh=(k,n)=>!!(window.TafScan&&TafScan.hasSharh&&TafScan.hasSharh(k)&&!(k==='khaqaniyya'&&n>31));   // (al-Dani's commentary: its only manuscript stops at the 31st bayt)

// أبيات تُرسم من صورة الصفحة: الصورة تُحمَّل مرة، ثم يُنقل منها كل شطر إلى لوحة صغيرة
const PG=new Map();
const pgUrl=(g,l)=>'https://archive.org/download/'+g.src+'/'+[g.stem+'_jp2.zip',g.stem+'_jp2',g.stem+'_'+String(l).padStart(4,'0')+'.jp2'].map(encodeURIComponent).join('/')+'&ext=jpg&reduce=0';
function pg(g,l){ const u=pgUrl(g,l); if(!PG.has(u)){ PG.set(u,new Promise((r,x)=>{ const i=new Image(); i.crossOrigin='anonymous'; i.onload=()=>r(i); i.onerror=()=>{ PG.delete(u); x(new Error('img')); }; i.src=u; })); while(PG.size>3) PG.delete(PG.keys().next().value); } return PG.get(u); }
const cv=(f,g,a)=>{ const [l,y,h,m,r]=f.im, x=a?g.x:m, w=a?m-g.x:r-m; return '<canvas data-p="'+[l,x,y,w,h]+'" width="'+w+'" height="'+h+'" style="width:'+(w/7.44).toFixed(1)+'%" role="img" aria-label="'+(a?'الشطر الثاني':'الشطر الأول')+' من البيت '+AR(f.n)+'"></canvas>'; };
function paint(el,j){ if(!j.img) return; const L={}; el.querySelectorAll('canvas[data-p]').forEach(c=>{ const p=c.dataset.p.split(',').map(Number); c.removeAttribute('data-p'); (L[p[0]]=L[p[0]]||[]).push([c,p]); });
  Object.keys(L).forEach(l=>pg(j.img,+l).then(i=>L[l].forEach(([c,p])=>c.getContext('2d').drawImage(i,p[1],p[2],p[3],p[4],0,0,p[3],p[4])),()=>{ const c=L[l][0][0], h=c.closest('.bt,.mC'); if(h&&!h.querySelector('.mV')) h.insertAdjacentHTML('afterbegin','<div class="mV">تحتاج صورة هذه الصفحة إلى الإنترنت أول مرة.</div>'); }));
  if(!j.got&&!(navigator.connection&&navigator.connection.saveData)){ j.got=1; let l=j.img.from; const go=()=>{ if(l>j.img.to) return; const i=new Image(); i.crossOrigin='anonymous'; i.onload=i.onerror=()=>setTimeout(go,400); i.src=pgUrl(j.img,l++); }; setTimeout(go,4000); } }   // (then every page is kept on the device, one after the other)
// شطر: نصًّا أو صورة، ظاهرًا أو مخفيًّا، أو بعض كلماته مخفية (w = أول كلمة تُخفى)
const half=(f,j,a,hid,w)=>{ if(!f.im&&a&&!f.a) return ''; const c=f.im?cv(f,j.img,a):w!=null&&!hid?(a?f.a:f.s).split(/\s+/).map((x,i)=>(i+w+(a?1:0))%3===0?'<span class="w x">'+esc(x)+'</span>':esc(x)).join(' '):esc(a?f.a:f.s); return '<div class="sh'+(a?' a':'')+(f.im?' im':'')+(hid?' hid':'')+'">'+c+'</div>'; };

const D=()=>F().dialog('fwMutun','متون التجويد والقراءات');
async function open(k,n,to){ style(); const d=D(), b=d.querySelector('.bd'); F().show(d); if(d._sc){ d.removeEventListener('scroll',d._sc); d._sc=null; } b.oninput=b.onchange=b.onclick=null;
  d.style.setProperty('--mt',d.querySelector('.top').offsetHeight+'px');
  if(!k){ b.innerHTML='<div class="small">تقرؤها، وتحفظ منها كل يوم ما تختار، وتراجع ما حفظته.</div><div class="mL">'+MATN.map(m=>{ const c=Object.keys(memOf(m.k)).length, du=dueList(m.k).length, l=xst().last[m.k];
      return '<button type="button" data-k="'+m.k+'"><span class="a"><b>'+esc(m.t)+'</b><span>'+cnt(m.c,'bayt')+'</span></span><small'+(c||l>1?' class="on"':'')+'>'+(c||l>1?[c?'حفظت '+cnt(c,'bayt',1):'',du?'للمراجعة '+AR(du):'',l>1?'وقفت عند البيت '+AR(l):''].filter(Boolean).join('، '):esc(m.d))+'</small></button>'; }).join('')+'</div>';
    b.onclick=e=>{ const x=e.target.closest('[data-k]'); if(x) open(x.dataset.k); }; d.scrollTop=0; return; }
  b.innerHTML='<div class="small">جارٍ تحميل النص…</div>';
  let j; try{ j=await load(k); }catch(e){ F().failed(b,'تعذّر تحميل النص الآن.',()=>open(k,n,to),['→ المتون',()=>open()]); return; }
  const meta=MATN.find(x=>x.k===k), s=mst(); d.querySelector('.top b').textContent=meta.t;
  if(k==='tayyiba'&&!s.t2&&j.chapters.length>63){ if(s.cur&&s.cur.tayyiba>=11) s.cur.tayyiba++; s.t2=1; LS.set('mus.mutun',s); }   /* the Tayyiba's sakt bab is now a chapter of its own, the twelfth: a chapter saved by its number moves with it */
  if(hasEn(k)) await loadEn().catch(()=>{});
  if(to==='h') return hifz(d,b,k,j,n); reader(d,b,k,j,n); }

const enOn=k=>hasEn(k)&&xst().en===1, flipEn=()=>{ const s=xst(); s.en=s.en?0:1; LS.set('mus.mtn',s); };
const enOf=(k,n)=>{ if(!enOn(k)) return ''; const t=EN&&EN[k]&&EN[k][n]; return t?'<div class="mE" lang="en">'+esc(t)+'</div>':'<div class="mV">'+(EN?'لم يُكتب معنى هذا البيت بعد.':'تعذّر تحميل المعنى الآن.')+'</div>'; };
const EN_NOTE='المعنى بالإنجليزية موجزٌ وضعه البرنامج، وليس ترجمة كتاب، ولم يراجعه شيخ.';
const noteOf=(k,n)=>(xst().note[k]||{})[n]||'';
const setNote=(k,n,t)=>{ const o=xst().note[k]||{}; if(t.trim()) o[n]=t; else delete o[n]; setX('note',k,Object.keys(o).length?o:null); };
const grow=t=>{ t.style.height='auto'; t.style.height=t.scrollHeight+2+'px'; };
const noteBox=(k,n,on)=>{ const t=noteOf(k,n); return t||on?'<textarea class="mN" rows="1" data-note="'+n+'" aria-label="ملاحظتك على البيت '+AR(n)+'" placeholder="ملاحظتك على البيت">'+esc(t)+'</textarea>':''; };
const variant=(j,n)=>j.v&&j.v[n]?'<div class="mV">'+esc(j.v[n])+'</div>':'';
const putSharh=(h,k,n,a)=>{ const o=h.querySelector('bayt-sharh'); if(o) o.remove(); else { const x=document.createElement('bayt-sharh'); x.setAttribute('m',k); x.setAttribute('n',n); h.appendChild(x); } a.setAttribute('aria-pressed',!o); };   // (the commentary's own scanned page at this bayt, tafscan.js; a second press puts it away)

// ---------- القراءة والمراجعة ----------
async function reader(d,b,k,j,n){
  const meta=MATN.find(x=>x.k===k), s=mst(), X=xst(), mark=n; if(!n&&X.last[k]>1&&X.last[k]<=j.flat.length) n=X.last[k];
  let ci=Math.min(s.cur[k]||0,j.chapters.length-1); if(n){ const f=j.flat[n-1]; if(f) ci=f.ci; }
  let mode=s.mode||'r', q='', rev=false, qn=80;
  const head=()=>'<div class="mT"><button data-a="back">→ المتون</button><button class="pri" data-a="hifz">حفظ اليوم: '+AR(doneToday(k))+' من '+AR(goalOf(k))+'</button></div>'
    +'<div class="small">'+esc(j.author||'')+'، وعدد أبياتها '+AR(j.flat.length)+(k==='durrah'?' (وعدَّها الناظم ٢٤٠ بحساب الجُمَّل في البيت ٢٣٥)':'')+'. المصدر: '+AR(esc(j.source||'المكتبة الشاملة'))+'.</div>'
    +'<div class="row">'+(j.chapters.length>1?'<label class="f">الباب<select data-a="ch">'+j.chapters.map((c,i)=>'<option value="'+i+'"'+(i===ci?' selected':'')+'>'+esc(c.t)+' ('+AR(c.from)+'–'+AR(c.to)+')</option>').join('')+'</select></label>':'')
    +'<label class="f">ابحث في الأبيات<input type="search" data-a="q"'+(j.img?' inputmode="numeric" placeholder="رقم البيت"':' placeholder="كلمة من البيت أو رقمه"')+' value="'+esc(q)+'"></label></div>'
    +'<div class="chips" data-a="mode">'+[['r','قراءة'],['a','أخفِ الشطر الثاني'],['s','أخفِ الشطر الأول'],['b','أخفِ البيت كله']].map(x=>'<button type="button" data-m="'+x[0]+'" aria-pressed="'+(mode===x[0]&&!rev)+'">'+x[1]+'</button>').join('')
    +'<button type="button" data-m="rev" aria-pressed="'+rev+'">المراجعة ('+AR(dueList(k).length)+')</button>'+(hasEn(k)?'<button type="button" data-a="en" aria-pressed="'+enOn(k)+'">المعنى بالإنجليزية</button>':'')+'</div>'
    +(enOn(k)?'<div class="small" style="margin-top:6px">'+EN_NOTE+'</div>':'')+(mode==='r'||rev?'':'<div class="small" style="margin-top:6px">اضغط على الشطر المخفي لتراه.</div>');
  // (his words Dec 22: «متن الشاطبية أحمد الشافعي صوت على جهازي») the matn in his own file, shafii.js; without a file, each bayt opens the published recording at its second
  const SH=k==='shatibiyya'&&window.Shafi?window.Shafi:null; if(SH){ SH.style(); try{ await SH.data(); }catch(e){} }
  // (his words Dec 24: «شغل الاتنين وضبط الملف الصوتي كمان») the sound from his file and the sheikh's video in his YouTube app, side by side
  const sndHead=()=>{ if(!SH) return ''; const w=SH.busy(), c=SH.cur(), all=c&&c.id==='bab', h=j.chapters[ci]; if(w) return '<div class="shS" role="status">'+esc(w)+'</div>';
    if(!SH.have()) return '<div class="row"><button class="sec" data-a="spick">اختر ملف المتن بصوت أحمد الشافعي من جهازك</button></div>';
    return '<div class="row"><button class="pri" data-a="sbab">'+(all?(c.wait?'… لحظة':'■ إيقاف'):'▶ اسمع الباب كله')+'</button><button class="sec" data-a="spick">تغيير الملف</button><button class="sec" data-a="sdrop">إزالة الملف</button></div><div class="shS">'+esc(SH.state(h.from,h.to))+'</div>'; };
  let lastSnd=0; const vid=n=>{ const h=SH.yt(n); return h?h.replace(/▶ اسمع/,'▶ الفيديو').replace(/<span class="small">[\s\S]*?<\/span>/,'').replace('class="play" style="','class="shY" style="').replace('margin-top:4px',''):''; };
  const sndRow=n=>{ if(!SH) return ''; if(!SH.have()) return vid(n); const c=SH.cur(), on=c&&c.id==='b'+n; return '<button data-a="snd" aria-pressed="'+!!on+'">'+(on?(c.wait?'… لحظة':'■ إيقاف'):'▶ الصوت')+'</button>'+vid(n); };
  // the bayt he heard last can be moved by his own hand, start and end
  const sndFix=n=>SH&&SH.have()&&lastSnd===n&&!(SH.cur()&&SH.cur().wait)?'<span>البداية</span><button data-a="fx" data-d="-0.5">أبكر</button><button data-a="fx" data-d="0.5">أبعد</button><span>النهاية</span><button data-a="fx" data-d="-0.5" data-e="1">أبكر</button><button data-a="fx" data-d="0.5" data-e="1">أبعد</button>':'';
  const sndPaint=()=>{ if(!SH) return; const x=b.querySelector('[data-snd]'); if(x) x.innerHTML=sndHead(); b.querySelectorAll('.bt[data-n]').forEach(e=>{ const q=e.querySelector('.sndw'); if(q){ const h=sndRow(+e.dataset.n); if(q._h!==h){ q._h=h; q.innerHTML=h; } } const x=e.querySelector('.sndx'); if(x){ const h=sndFix(+e.dataset.n); if(x._h!==h){ x._h=h; x.innerHTML=h; } } }); };
  if(d._snd) document.removeEventListener('shafi',d._snd); if(SH){ let was=SH.have()&&!SH.busy(); d._snd=()=>{ if(!b.querySelector('[data-snd]')) return; sndPaint(); const now=SH.have()&&!SH.busy(); if(now&&!was&&d.open&&!rev) SH.prep(j.chapters[ci].from,j.chapters[ci].to); was=now; }; document.addEventListener('shafi',d._snd); if(!d._rest){ d._rest=1; d.addEventListener('close',()=>SH.rest()); } }
  const sndStep=n=>{ b.querySelectorAll('.bt.now').forEach(e=>e.classList.remove('now')); const e=n&&b.querySelector('.bt[data-n="'+n+'"]'); if(e){ e.classList.add('now'); e.scrollIntoView({block:'center',behavior:'smooth'}); } };
  const row=(f,hs,ha,m)=>'<div class="bt mR" data-n="'+f.n+'"><div class="h"><span class="n'+(m[f.n]?' m':'')+'">'+AR(f.n)+'</span><span class="sp"></span>'+(SH?'<span class="sndw">'+sndRow(f.n)+'</span>':'')+'<button data-a="mem">'+(m[f.n]?'✓ حفظته':'حفظته')+'</button>'+(j.img?'<button data-a="pg">الصفحة</button>':'<button data-a="cp">نسخ</button>')+(hasSharh(k,f.n)?'<button data-a="shr">الشرح</button>':'')+'<button class="pn'+(noteOf(k,f.n)?' on':'')+'" data-a="nt" aria-label="ملاحظة على البيت '+AR(f.n)+'">'+PEN+'</button></div>'+(SH?'<div class="sndx"></div>':'')
      +half(f,j,0,hs)+half(f,j,1,ha)+variant(j,f.n)+enOf(k,f.n)+noteBox(k,f.n)+'</div>';
  function body(){ let h=''; const m=memOf(k);
    if(rev){ const du=dueList(k);
      if(!du.length) return '<div class="card">لا أبيات للمراجعة اليوم. احفظ أبياتًا جديدة، وستعود إليك هنا بعد يوم، ثم يومين، ثم أربعة، وهكذا.</div>';
      const f=j.flat[du[0]-1]; if(!f) return '';
      return '<div class="card"><h4>بيت '+AR(f.n)+' من '+esc(j.chapters[f.ci].t)+'</h4><div class="small">بقي للمراجعة اليوم '+cnt(du.length,'bayt')+'. اقرأ الشطر الأول، وتذكّر الثاني، ثم اضغط عليه لتتأكد.</div>'
        +half(f,j,0,0)+half(f,j,1,1)
        +'<div class="row"><button class="pri" data-a="ok" data-n="'+f.n+'">تذكّرته</button><button class="sec" data-a="no" data-n="'+f.n+'">نسيته</button></div></div>'; }
    if(q){ const qq=strip(q).trim(), num=+String(q).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      const hits=num?j.flat.filter(f=>f.n===num):j.img?[]:j.flat.filter(f=>strip(f.s+' '+f.a).includes(qq));
      h+='<div class="small">'+(hits.length?'وجدت '+cnt(hits.length,'bayt',1)+'.':num?'لا بيت بهذا الرقم في هذا المتن، وعدد أبياته '+AR(j.flat.length)+'.':j.img?'أبيات هذا المتن صور، فيُبحث فيها برقم البيت.':'لم أجد بيتًا فيه هذه الكلمة.')+'</div>';
      hits.slice(0,qn).forEach(f=>{ h+='<div class="small" style="margin-top:8px">'+esc(j.chapters[f.ci].t)+'</div>'+row(f,false,false,m); }); if(hits.length>qn) h+='<div class="row"><button class="sec" data-a="qmore">اعرض بقية الأبيات ('+AR(hits.length-qn)+')</button></div>'; return h; }
    const c=j.chapters[ci]; h+='<div class="ct">'+esc(c.t)+'</div>';
    j.flat.slice(c.from-1,c.to).forEach(f=>{ h+=row(f,mode==='s'||mode==='b',mode==='a'||mode==='b',m); });
    h+='<div class="row">'+(ci>0?'<button class="sec" data-a="prev">الباب السابق</button>':'')+(ci<j.chapters.length-1?'<button class="sec" data-a="next">الباب التالي</button>':'')+'</div>';
    return h; }
  const after=el=>{ paint(el,j); el.querySelectorAll('.mN').forEach(grow); };
  const mb=()=>{ const e=b.querySelector('.mb'); e.innerHTML=body(); after(e); };
  function draw(){ if(SH&&SH.cur()) SH.stop(); b.innerHTML=head()+(SH?'<div data-snd>'+sndHead()+'</div>':'')+'<div class="mb">'+body()+'</div>'; after(b); if(SH&&SH.have()&&!rev) SH.prep(j.chapters[ci].from,j.chapters[ci].to); const s=mst(); s.cur[k]=ci; s.mode=mode; LS.set('mus.mutun',s);
    if(n){ const el=b.querySelector('.bt[data-n="'+n+'"]'); if(el){ el.scrollIntoView({block:mark?'center':'start'}); if(!mark) d.scrollTop-=d.querySelector('.top').offsetHeight+58; else el.style.background='#fffbea'; } n=0; } else d.scrollTop=0; }
  // آخر بيت وقف عنده: أول بيت ظاهر تحت الشريط
  let tm=0; d._sc=()=>{ clearTimeout(tm); tm=setTimeout(()=>{ if(q||rev||!d.open||!b.querySelector('.mR')) return; const y=d.getBoundingClientRect().top+d.querySelector('.top').offsetHeight+60; for(const e of b.querySelectorAll('.mR')) if(e.getBoundingClientRect().bottom>y+20){ setX('last',k,d.scrollTop<40&&ci===0?null:+e.dataset.n); break; } },250); }; d.addEventListener('scroll',d._sc,{passive:true});
  b.oninput=e=>{ const t=e.target; if(t.dataset.a==='q'){ q=t.value; qn=80; rev=false; mb(); } else if(t.dataset.note){ setNote(k,+t.dataset.note,t.value); grow(t); const p=t.closest('.bt').querySelector('.pn'); if(p) p.classList.toggle('on',!!t.value.trim()); } };
  b.onchange=e=>{ if(e.target.dataset.a==='ch'){ ci=+e.target.value; q=''; rev=false; setX('last',k,j.chapters[ci].from>1?j.chapters[ci].from:null); draw(); } };
  b.onclick=e=>{ const hd=e.target.closest('.hid'); if(hd){ hd.classList.remove('hid'); return; }
    const a=e.target.closest('[data-a],[data-m]'); if(!a||a.tagName!=='BUTTON') return;
    if(a.dataset.m){ if(a.dataset.m==='rev') rev=!rev; else { mode=a.dataset.m; rev=false; } q=''; const t=d.scrollTop; draw(); d.scrollTop=t; return; }
    const bt=a.closest('.bt'), nn=+(a.dataset.n||(bt&&bt.dataset.n));
    switch(a.dataset.a){
      case 'back': if(SH){ SH.stop(); SH.rest(); } open(); break;
      case 'hifz': if(SH){ SH.stop(); SH.rest(); } open(k,0,'h'); break;
      case 'en': { flipEn(); const t=d.scrollTop; draw(); d.scrollTop=t; break; }
      case 'nt': { const o=bt.querySelector('.mN'); if(o){ if(!o.value.trim()) o.remove(); else o.focus(); } else { bt.insertAdjacentHTML('beforeend',noteBox(k,nn,1)); bt.querySelector('.mN').focus(); } break; }
      case 'pg': TafScan.zoom('matn-salsabil',j.flat[nn-1].im[0]); break;
      case 'fx': { SH.stop(); SH.nudge(nn,+a.dataset.d,!!a.dataset.e).then(()=>{ const x=bt.querySelector('[data-a=snd]'); if(x) x.click(); }); break; }
      case 'snd': { const c=SH.cur(); if(c&&c.id==='b'+nn) SH.stop(); else lastSnd=nn, SH.play(nn,nn,b,n=>{ b.querySelectorAll('.bt.now').forEach(e=>e.classList.remove('now')); const e=n&&b.querySelector('.bt[data-n="'+n+'"]'); if(e) e.classList.add('now'); },'b'+nn); break; }
      case 'sbab': { const c=SH.cur(), h=j.chapters[ci]; if(c&&c.id==='bab') SH.stop(); else SH.play(h.from,h.to,b,sndStep,'bab'); break; }
      case 'qmore': { qn+=200; mb(); break; }
      case 'spick': SH.pick(); break;
      case 'sdrop': Ask('يُزال الملف من البرنامج وحده، ويبقى أصله في جهازك. أتريد إزالته؟',{yes:'نعم، أزِله',red:1}).then(ok=>{ if(ok) SH.drop(); }); break;
      case 'prev': ci--; draw(); break;
      case 'next': ci++; draw(); setX('last',k,j.chapters[ci].from); break;
      case 'mem': { const m=!memOf(k)[nn]; setMem(k,nn,m?newMem():null); a.textContent=m?'✓ حفظته':'حفظته'; bt.querySelector('.n').classList.toggle('m',m); const g=b.querySelector('[data-a=hifz]'); if(g) g.textContent='حفظ اليوم: '+AR(doneToday(k))+' من '+AR(goalOf(k)); break; }
      case 'shr': putSharh(bt,k,nn,a); break;
      case 'cp': { const f=j.flat[nn-1]; const txt=f.s+(f.a?' … '+f.a:'')+'\n('+meta.t+'، البيت '+AR(nn)+')', no=()=>toast('تعذَّر النسخ.'); try{ navigator.clipboard.writeText(txt).then(()=>toast('نسختُ البيت'),no); }catch(e){ no(); } break; }
      case 'ok': { const m=memOf(k)[nn]||{box:0}; const bx=Math.min((m.box||0)+1,IV.length-1); setMem(k,nn,{box:bx,due:Date.now()+IV[bx]*DAY,at:m.at||Date.now()}); draw(); break; }
      case 'no': { const m=memOf(k)[nn]||{}; setMem(k,nn,{box:0,due:Date.now()+DAY,at:m.at||Date.now()}); draw(); break; }
    } };
  draw();
}

// ---------- الحفظ بيتًا بيتًا ----------
// يبدأ من أول بيت لم يُحفظ بعد الموضع الذي بلغه، ويُعرض وحده؛ يخفي منه ما يشاء، ثم يعلّمه فيأتي الذي بعده
function hifz(d,b,k,j,n){ const N=j.flat.length, next=x=>{ const m=memOf(k); for(let i=0;i<N;i++){ const y=(x-1+i)%N+1; if(!m[y]) return y; } return 0; };
  let at=n||next(Math.min(xst().at[k]||1,N)), hd='r', w=0, sh=0, nt=0;
  function draw(){ const g=goalOf(k), t=doneToday(k), m=memOf(k), f=at?j.flat[at-1]:null, S=j.img?[['r','ظاهر'],['a','أخفِ الثاني'],['b','أخفِ البيت']]:[['r','ظاهر'],['w','بعض الكلمات'],['a','أخفِ الثاني'],['b','أخفِ البيت']];
    if(f) setX('at',k,at);
    b.innerHTML='<div class="mT"><button data-h="read">→ القراءة</button><span class="sp" style="flex:1"></span>'+(dueList(k).length?'<button data-h="rev">المراجعة ('+AR(dueList(k).length)+')</button>':'')+'</div>'
      +'<div class="mG"><span>أبيات كل يوم</span><span class="sp"></span><button data-h="-" aria-label="أنقص">−</button><b>'+AR(g)+'</b><button data-h="+" aria-label="زد">+</button></div>'
      +'<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+g+'" aria-valuenow="'+Math.min(t,g)+'"><i style="width:'+Math.min(100,t/g*100)+'%"></i></div>'
      +'<div class="small">'+(t>=g?'أتممت أبيات اليوم ('+AR(t)+')، ولك أن تزيد.':'حفظت اليوم '+AR(t)+' من '+AR(g)+'.')+' ومجموع ما حفظت '+AR(Object.keys(m).length)+' من '+AR(N)+'.</div>'
      +(f?'<div class="mC"><div class="small">البيت '+AR(f.n)+(j.chapters.length>1?'، '+esc(j.chapters[f.ci].t):'')+(m[f.n]?'، محفوظ':'')+'</div>'+half(f,j,0,hd==='b',hd==='w'?w:null)+half(f,j,1,hd==='a'||hd==='b',hd==='w'?w:null)+variant(j,f.n)+enOf(k,f.n)+noteBox(k,f.n,nt)+'</div>'
        +'<div class="mS'+(S.length===3?' c3':'')+'">'+S.map(x=>'<button data-v="'+x[0]+'" aria-pressed="'+(hd===x[0])+'">'+x[1]+'</button>').join('')+'</div>'
        +'<div class="mB"><button data-h="p"'+(at<2?' disabled':'')+'>السابق</button><button class="pri" data-h="ok">'+(m[f.n]?'البيت الجديد':'حفظته')+'</button><button data-h="n"'+(at>=N?' disabled':'')+'>التالي</button></div>'
        +'<div class="mS c3">'+(hasSharh(k,f.n)?'<button data-h="shr" aria-pressed="false">الشرح</button>':'')+(hasEn(k)?'<button data-h="en" aria-pressed="'+enOn(k)+'">بالإنجليزية</button>':'')+'<button data-h="nt">ملاحظة</button></div>'+(enOn(k)?'<div class="small" style="margin-top:6px">'+EN_NOTE+'</div>':'')+'<div class="shx"></div>'
      :'<div class="card">حفظت المتن كله. راجعه في مواعيده ليثبت.</div>');
    paint(b,j); b.querySelectorAll('.mN').forEach(grow); if(sh&&f&&hasSharh(k,f.n)) putSharh(b.querySelector('.shx'),k,f.n,b.querySelector('[data-h=shr]')); d.scrollTop=0; }
  b.onchange=null; b.oninput=e=>{ const t=e.target; if(t.dataset.note){ setNote(k,+t.dataset.note,t.value); grow(t); } };
  b.onclick=e=>{ const x=e.target.closest('.hid,.w.x'); if(x){ x.classList.remove('hid','x'); return; } const a=e.target.closest('[data-h],[data-v]'); if(!a) return;
    if(a.dataset.v){ if(a.dataset.v==='w'&&hd==='w') w=(w+1)%3; hd=a.dataset.v; draw(); return; }
    switch(a.dataset.h){
      case 'read': setX('last',k,at>1?at:null); open(k); break;
      case 'rev': { open(k).then(()=>{ const r=b.querySelector('[data-m=rev]'); if(r) r.click(); d.scrollTop=0; }); break; }
      case '-': case '+': setX('goal',k,Math.min(50,Math.max(1,goalOf(k)+(a.dataset.h==='+'?1:-1)))); draw(); break;
      case 'p': at--; nt=0; draw(); break;
      case 'n': at++; nt=0; draw(); break;
      case 'ok': if(!memOf(k)[at]) setMem(k,at,newMem()); at=next(at); nt=0; if(hd!=='r') hd='r'; draw(); break;
      case 'en': flipEn(); draw(); break;
      case 'nt': nt=1; draw(); { const t=b.querySelector('.mN'); if(t) t.focus(); } break;
      case 'shr': sh=sh?0:1; if(sh) putSharh(b.querySelector('.shx'),k,at,a); else { b.querySelector('.shx').innerHTML=''; a.setAttribute('aria-pressed','false'); } break;
    } };
  draw(); }

window.Mutun={open,MATN,today:()=>MATN.map(m=>({k:m.k,t:m.t,done:doneToday(m.k),goal:xst().goal[m.k]||0,due:dueList(m.k).length}))};
})();
