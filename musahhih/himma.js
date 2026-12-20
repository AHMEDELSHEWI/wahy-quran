// همّتي: الأوراد، والنشاط، والأوسمة، وإتقان كل آية من نتائج التسميع. كل شيء محفوظ في الجهاز.
const Himma=(()=>{
  let C={ayat:[],D:{names:[],pages:[]}}; const $=id=>document.getElementById(id);
  const DAY=864e5, KS='mus.hm', KL='mus.hml', KG='mus.goals', KF='mus.fb';
  const N=6236, COL={g:'#3fae68',y:'#e9c03a',o:'#ef8f3c',r:'#dc4a44',n:'#e3e9e5'};
  const ARn=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ld=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))||d; }catch(e){ return d; } }, sv=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
  const dayNo=t=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/DAY);   // local day number
  const today=()=>dayNo(Date.now());
  const dkey=n=>{ const d=new Date(n*DAY); return d.toISOString().slice(0,10); };
  let S=ld(KS,{d:{},m:'',best:0,bad:[]});            // d: day -> {t sec, a C.ayat, l letters, p pages[]}; m: mastery string (one letter per ayah)
  if(!S.m||S.m.length!==N) S.m='0'.repeat(N);
  let L=ld(KL,null); if(!Array.isArray(L)||L.length!==N) L=new Array(N).fill(0);   // last day each ayah was recited
  let FB=Object.assign({snd:1,kind:'nqr',vib:1,det:1,har:1},ld(KF,{}));
  const save=()=>{ sv(KS,S); sv(KL,L); };
  const gid=a=>{ const i=C.ayat.indexOf(a); return i; };
  const letters=u=>(u.match(/[\u0621-\u063A\u0641-\u064A\u0671]/g)||[]).length;
  const day=n=>S.d[n]||(S.d[n]={t:0,a:0,l:0,p:[]});

  // ---------- an ayah finished: count it, and set its mastery colour ----------
  function ayah(a,errs){ try{ if(!a||a.s<1) return; const i=gid(a); if(i<0) return;
    const red=errs.filter(e=>e.sev==='red').length, yel=errs.length-red;
    const c=red>=2?'r':red===1?'o':yel?'y':'g'; S.m=S.m.slice(0,i)+c+S.m.slice(i+1);
    const t=today(), D0=day(t); if(L[i]!==t){ D0.a++; D0.l+=letters(a.u); } L[i]=t;
    const pg=C.pageOf(a); if(!D0.p.includes(pg)) D0.p.push(pg);
    save(); newBadges(); chip(); }catch(e){ console.warn(e); } }
  // ---------- time spent reciting ----------
  let t0=0, flushT=0;
  function on(){ t0=Date.now(); clearInterval(flushT); flushT=setInterval(flush,30000); }
  function flush(){ if(!t0) return; const now=Date.now(), s=Math.min(600,Math.round((now-t0)/1000)); t0=now; if(s>0){ day(today()).t+=s; save(); chip(); } }
  function off(){ flush(); t0=0; clearInterval(flushT); }

  // ---------- feedback on a mistake: a soft sound and a short vibration ----------
  let AC=null;
  const SND={nqr:'نقرة خفيفة',jrs:'جرس هادئ',qtr:'قطرة',khs:'خشب',ngm:'نغمتان'};
  function tone(f,dur,type,vol,at,slide){ const t=AC.currentTime+(at||0), o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.18,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+dur+0.02); }
  function play(k){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume();
    k=k||FB.kind; if(k==='nqr') tone(880,0.08,'sine',0.15); else if(k==='jrs'){ tone(660,0.9,'sine',0.12); tone(1320,0.6,'sine',0.05); }
    else if(k==='qtr') tone(1200,0.18,'sine',0.14,0,500); else if(k==='khs') tone(320,0.09,'triangle',0.22); else { tone(520,0.14,'sine',0.13); tone(390,0.2,'sine',0.13,0.13); } }catch(e){} }
  let lastFb=0;
  function mistake(){ const now=Date.now(); if(now-lastFb<700) return; lastFb=now; if(FB.snd) play(); if(FB.vib&&navigator.vibrate) try{ navigator.vibrate(120); }catch(e){} }
  // what the reader chose to be told about
  function filter(errs){ if(!FB.det) return []; return FB.har?errs:errs.filter(e=>e.kind!=='haraka'); }

  // ---------- streaks and stats ----------
  const active=n=>{ const d=S.d[n]; return !!(d&&(d.a>0||d.t>=60)); };
  function streak(){ let n=today(), c=0; if(!active(n)) n--; while(active(n)){ c++; n--; } if(c>(S.best||0)){ S.best=c; save(); } return c; }
  function totals(){ let t=0,a=0,l=0,days=0; for(const k in S.d){ const d=S.d[k]; t+=d.t; a+=d.a; l+=d.l; if(active(+k)) days++; } let seen=0; for(const v of L) if(v) seen++;
    const m={g:0,y:0,o:0,r:0}; for(const ch of S.m) if(m[ch]!=null) m[ch]++; return {t,a,l,days,seen,m}; }
  const hm=s=>{ const h=Math.floor(s/3600), m=Math.floor(s%3600/60); return h?ARn(h)+' س '+ARn(m)+' د':ARn(m)+' د'; };

  // ---------- ranges: surah, juz, hizb ----------
  let META=null; fetch('data/meta.json?v=1').then(r=>r.json()).then(j=>META=j).catch(()=>{});
  const surahRange=s=>{ let a=-1,b=-1; for(let i=0;i<N;i++){ if(C.ayat[i].s===s){ if(a<0) a=i; b=i; } else if(a>=0) break; } return [a,b]; };
  function range(kind,from,to){ if(kind==='surah'){ const A=surahRange(from), B=surahRange(to||from); return [A[0],B[1]]; }
    if(kind==='all') return [0,N-1];
    const st=META&&(kind==='juz'?META.juz:META.hizb); if(!st) return [0,-1]; const n=st.length; return [st[from-1]-1,(to<n?st[to]-1:N)-1]; }
  function strip(a,b){ const n=b-a+1; if(n<=0) return ''; const B=Math.min(n,48), seg=[]; for(let k=0;k<B;k++){ const i0=a+Math.floor(k*n/B), i1=a+Math.floor((k+1)*n/B); const c={g:0,y:0,o:0,r:0};
      let any=0; for(let i=i0;i<Math.max(i1,i0+1);i++){ const ch=S.m[i]; if(c[ch]!=null){ c[ch]++; any++; } } let best='n'; if(any) best=c.r*3>=any?'r':(c.r+c.o)*3>=any?'o':(c.r+c.o+c.y)*3>=any?'y':'g';
      seg.push(COL[best]+' '+(k*100/B).toFixed(2)+'% '+((k+1)*100/B).toFixed(2)+'%'); }
    return '<i class="hmStrip" style="background:linear-gradient(to left,'+seg.join(',')+')"></i>'; }

  // ---------- goals (أوراد) ----------
  let G=ld(KG,[]); const saveG=()=>sv(KG,G); if(G.some(g=>!g.id)){ G.forEach(g=>{ if(!g.id) g.id=Math.random().toString(36).slice(2,9); }); saveG(); }
  // ---------- a wird or khatma in a chosen qira'a, riwaya and tariq; each keeps its own last page ----------
  const KC='mus.hmCur'; let CUR=(()=>{ try{ return localStorage.getItem(KC)||''; }catch(e){ return ''; } })();
  const setCur=id=>{ CUR=id||''; try{ if(CUR) localStorage.setItem(KC,CUR); else localStorage.removeItem(KC); }catch(e){} bar(); };
  const curG=()=>CUR?G.find(g=>g.id===CUR&&!g.arch):null;
  const DUR=['ibn_wardan','ibn_jammaz','ruways','rawh','khalaf_al_ashir'];
  const RW=()=>C.Riw||null;
  const GEN=n=>String(n).replace(/^أبو /,'أبي ');   // after «عن» and «بقراءة»
  function imamOf(k){ const r=RW(); if(!r) return ''; for(const [nm,ks] of r.IM) if(ks.includes(k)) return GEN(nm); return ''; }
  function tqName(k){ return DUR.includes(k)?'من طريق الدرة':k==='warsh'?'من طريق الأزرق، من الشاطبية':'من طريق الشاطبية'; }
  function wajhLine(k,w){ const W=window.RiwX&&RiwX.AWJUH[k]; if(!W||!w) return ''; const out=[]; for(const [id,title,,opts] of W){ const c=opts.find(x=>x[0]===w[id]); if(c) out.push(title.split(' (')[0]+' ب'+c[1].split(' (')[0]); } return out.join('، '); }
  function qLine(g){ const r=RW(); if(!g.riw||!r) return ''; const k=g.riw;
    let t='بقراءة '+imamOf(k)+' '+(g.sk==='ishaq'?'برواية إسحاق':g.sk==='idris'?'برواية إدريس':k==='khalaf_al_ashir'?'من روايتي إسحاق وإدريس':'برواية '+r.SN[k])+' '+tqName(k); const wl=wajhLine(k,g.wajh); return t+(wl?'، '+wl:'، بكل الأوجه'); }
  function pgRange(g){ const [a,b]=range(g.kind,g.from,g.to); if(b<a) return null; return [C.pageOf(C.ayat[a]),C.pageOf(C.ayat[b])]; }
  // the page the reader is on now: kept in the open khatma, if it is in its range and its riwaya is the one chosen
  function onPage(p){ const g=curG(); if(!g){ bar(); return; } const r=pgRange(g); const same=!g.riw||!RW()||RW().cur()===g.riw;
    if(r&&same&&p>=r[0]&&p<=r[1]&&g.pos!==p){ g.pos=p; saveG(); } bar(); }
  function bar(){ let el=document.getElementById('hmCurBar'); const g=curG();
    if(!g){ if(el) el.hidden=true; return; }
    if(!el){ const row=document.querySelector('.pirow'); if(!row) return; el=document.createElement('div'); el.id='hmCurBar'; el.className='hmCur'; row.insertAdjacentElement('afterend',el); }
    const r=pgRange(g), same=!g.riw||!RW()||RW().cur()===g.riw;
    if(g.ser&&r&&g.pos===r[1]){ const n=serNext(g.sk), e=n&&entry(n); el.innerHTML='<button class="hmCurT" data-hmcur="open"><b>بلغتَ آخر '+E(serName(g).split(':')[0])+'</b><span>'+(e?'والتالية برواية '+E(e.lab):'وهي آخر ختمات القراءات')+'</span></button>'+(e?'<button class="main" data-hmcur="next">ابدأ الختمة رقم '+ARn(serNo(n))+'</button>':'<button class="main" data-hmcur="fin">أتممتُها</button>'); el.hidden=false; return; }
    el.innerHTML='<button class="hmCurT" data-hmcur="open"><b>'+E(g.ser?serName(g):g.name)+'</b>'+(g.riw?' <span>'+E(qLine(g))+'</span>':'')+'<span>'+(same?(g.pos&&r?'صفحة '+ARn(g.pos)+' من '+ARn(r[1]):'لم تبدأ بعد'):'متوقفة: الرواية المختارة الآن غير روايتها')+'</span></button>'
      +(same?'':'<button data-hmcur="back">تابعها</button>')+'<button data-hmcur="end" aria-label="الخروج من الختمة">خروج</button>';
    el.hidden=false; }
  const VERB={hfz:'أحفظ',qr:'أقرأ',rj:'أراجع'}, EVERY={once:'مرة واحدة',day:'كل يوم',fri:'كل جمعة',night:'كل ليلة',week:'كل أسبوع'};
  const SHEIKH={Husary_128kbps:'الشيخ محمود خليل الحصري',Minshawy_Murattal_128kbps:'الشيخ محمد صديق المنشاوي',Ayman_Sowaid_64kbps:'الشيخ أيمن سويد'};
  function periodStart(g){ const t=today(); if(g.every==='day'||g.every==='night') return t; if(g.every==='week') return t-6;
    if(g.every==='fri'){ const wd=new Date(t*DAY).getUTCDay(); return t-((wd-5+7)%7); } return g.start; }
  // ---------- «ختمات القراءات»: one khatma in each riwaya, one after another, in the Shatibiyya's order then the Durrah's ----------
  const KS2='mus.hmSer'; let SER=ld(KS2,null); const saveS=()=>sv(KS2,SER);
  function entries(){ const r=RW(); if(!r) return []; const out=[]; for(const [im,ks] of r.IM) for(const k of ks){
      if(k==='khalaf_al_ashir'){ out.push({k:'ishaq',riw:k,lab:'إسحاق عن خلف العاشر',im}); out.push({k:'idris',riw:k,lab:'إدريس عن خلف العاشر',im}); }
      else out.push({k,riw:k,lab:r.SN[k]+' عن '+GEN(im),im}); }
    return out; }   // the ten imams in order: the Shatibiyya's fourteen rawis first, then the Durrah's six
  const entry=k=>entries().find(e=>e.k===k);
  const grp=e=>DUR.includes(e.riw)?'الدرة':'الشاطبية';
  function serList(){ return SER?SER.order.filter(k=>!SER.skip[k]):[]; }
  function serNo(k){ return serList().indexOf(k)+1; }
  function serName(g){ const e=entry(g.sk); if(!e) return g.name; return 'الختمة رقم '+ARn(serNo(g.sk))+' من '+ARn(serList().length)+': برواية '+e.lab; }
  function serNext(k){ const L=serList(), i=L.indexOf(k); return i>=0&&i+1<L.length?L[i+1]:null; }
  function serGoal(k){ let g=G.find(x=>x.ser&&x.sk===k&&!x.done); if(!g){ const e=entry(k); g={id:Math.random().toString(36).slice(2,9),ser:true,sk:k,riw:e.riw,name:'ختمة برواية '+e.lab,verb:'qr',kind:'all',from:1,to:1,every:'once',start:today(),due:today()+30}; G.push(g); saveG(); } return g; }
  function serStart(k){ if(!SER) SER={order:entries().map(e=>e.k),skip:{},at:''}; SER.at=k; saveS(); startGoal(serGoal(k)); }
  function serDone(g){ g.done=today(); saveG(); const n=serNext(g.sk); if(SER){ SER.at=n||''; saveS(); } return n; }
  function progress(g){ const [a,b]=range(g.kind,g.from,g.to); if(b<a) return {p:0,done:0,n:0};
    if(g.every==='once'&&g.pos){ const r=pgRange(g); if(r){ const n=r[1]-r[0]+1, d=Math.max(0,Math.min(n,g.pos-r[0]+1)); return {p:d/n,done:d,n,a,b,pg:1}; } } const ps=periodStart(g); let d=0; for(let i=a;i<=b;i++) if(L[i]>=ps) d++; const n=b-a+1; return {p:d/n,done:d,n,a,b}; }
  function rangeName(g){ if(g.kind==='all') return 'القرآن كله'; const nm=g.kind==='surah'?(x=>'سورة '+C.D.names[x-1]):g.kind==='juz'?(x=>'الجزء '+ARn(x)):(x=>'الحزب '+ARn(x));
    return (!g.to||g.to===g.from)?nm(g.from):nm(g.from)+' إلى '+(g.kind==='surah'?'سورة '+C.D.names[g.to-1]:ARn(g.to)); }
  function plan(g){ const [a,b]=range(g.kind,g.from,g.to); if(b<a) return null; const pa=C.pageOf(C.ayat[a]), pb=C.pageOf(C.ayat[b]), pages=pb-pa+1;
    if(g.every!=='once') return {pages,txt:'نحو '+ARn(pages)+' صفحة '+EVERY[g.every]+'.'};
    const days=Math.max(1,Math.ceil((g.due-today())+1)); const per=pages/days;
    return {pages,days,txt:ARn(pages)+' صفحة في '+ARn(days)+' يومًا: نحو '+(per>=1?ARn(Math.round(per*10)/10).replace('.','٫'):'نصف')+' صفحة كل يوم، في '+ARn(days)+' جلسة.'}; }

  const SUG=[
    {name:'ختمة في شهر',verb:'qr',kind:'all',from:1,to:1,every:'once',days:30,ic:'📖'},
    {name:'ختمة برواية ورش عن نافع',verb:'qr',kind:'all',from:1,to:1,every:'once',days:60,riw:'warsh',ic:'📗'},
    {name:'ختمة برواية قالون عن نافع',verb:'qr',kind:'all',from:1,to:1,every:'once',days:60,riw:'qalun',ic:'📘'},
    {name:'سورة الكهف كل جمعة',verb:'qr',kind:'surah',from:18,to:18,every:'fri',ic:'🕌'},
    {name:'سورة الملك كل ليلة',verb:'qr',kind:'surah',from:67,to:67,every:'night',ic:'🌙'},
    {name:'حفظ جزء عمّ',verb:'hfz',kind:'juz',from:30,to:30,every:'once',days:60,ic:'🌱'},
    {name:'مراجعة جزء كل يوم',verb:'rj',kind:'juz',from:1,to:1,every:'day',ic:'🔁'},
    {name:'اعرض تلاوتك على الشيخ الحصري: سورة الملك',verb:'qr',kind:'surah',from:67,to:67,every:'once',days:7,rec:'Husary_128kbps',ic:'🎧'},
    {name:'اعرض تلاوتك على الشيخ المنشاوي: سورة الكهف',verb:'qr',kind:'surah',from:18,to:18,every:'once',days:7,rec:'Minshawy_Murattal_128kbps',ic:'🎧'},
    {name:'اعرض تلاوتك على الشيخ أيمن سويد: جزء عمّ',verb:'qr',kind:'juz',from:30,to:30,every:'once',days:14,rec:'Ayman_Sowaid_64kbps',ic:'🎧'}];

  // ---------- badges tied to real milestones ----------
  const BAD=[
    ['first','أول آية','سمّعتَ أول آية',()=>totals().seen>=1],
    ['fatiha','أم الكتاب','سمّعتَ الفاتحة كلها بلا خطأ',()=>allG(1)],
    ['mulk','المنجية','سمّعتَ سورة الملك كلها',()=>allSeen(67)],
    ['kahf','نور الجمعة','سمّعتَ سورة الكهف كلها',()=>allSeen(18)],
    ['yasin','يس','سمّعتَ سورة يس كلها',()=>allSeen(36)],
    ['baqara','البقرة','سمّعتَ سورة البقرة كلها',()=>allSeen(2)],
    ['amma','جزء عمّ','سمّعتَ جزء عمّ كله',()=>{ const [a,b]=range('juz',30,30); return b>=a&&L.slice(a,b+1).every(Boolean); }],
    ['page','صفحة متقنة','صفحة كاملة كل آياتها خضراء',()=>{ for(let p=1;p<=604;p++){ const a=C.D.pages[p]-1, b=(p<604?C.D.pages[p+1]:N+1)-2; let ok=true; for(let i=a;i<=b;i++) if(S.m[i]!=='g'){ ok=false; break; } if(ok) return true; } return false; }],
    ['s3','ثلاثة أيام','ثلاثة أيام متتالية',()=>Math.max(streak(),S.best||0)>=3],
    ['s7','أسبوع','سبعة أيام متتالية',()=>Math.max(streak(),S.best||0)>=7],
    ['s30','شهر','ثلاثون يومًا متتالية',()=>Math.max(streak(),S.best||0)>=30],
    ['h1','ساعة','ساعة كاملة مع القرآن',()=>totals().t>=3600],
    ['h10','عشر ساعات','عشر ساعات مع القرآن',()=>totals().t>=36000],
    ['a100','مئة آية','مئة آية مسمَّعة',()=>totals().seen>=100],
    ['a1000','ألف آية','ألف آية مسمَّعة',()=>totals().seen>=1000],
    ['khatma','ختمة','سمّعتَ القرآن كله',()=>totals().seen>=N]];
  function allSeen(s){ const [a,b]=surahRange(s); return a>=0&&L.slice(a,b+1).every(Boolean); }
  function allG(s){ const [a,b]=surahRange(s); return a>=0&&S.m.slice(a,b+1).split('').every(c=>c==='g'); }
  let toastT=0;
  function newBadges(){ const got=new Set(S.bad||[]); const fresh=[]; for(const [id,nm,why,f] of BAD){ if(got.has(id)) continue; let ok=false; try{ ok=f(); }catch(e){} if(ok){ got.add(id); fresh.push([nm,why]); } }
    if(!fresh.length) return; S.bad=[...got]; save(); const t=document.getElementById('hmToast'); if(!t) return; t.innerHTML='<b>وسام جديد: '+E(fresh[0][0])+'</b><br>'+E(fresh[0][1])+'. بارك الله فيك.'; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true,5000); }

  // ---------- the little streak chip on the bar ----------
  function chip(){ const b=document.getElementById('hmBtn'); if(!b) return; const s=streak(); b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-2.2-1.4-5-1.8-8-1.4v8.6c3-.4 5.8 0 8 1.4 2.2-1.4 5-1.8 8-1.4V5.6c-3-.4-5.8 0-8 1.4z"/><path d="M12 7v8.6"/><path d="M6 21l6-5.4 6 5.4"/></svg> '+'<span>وِردي</span>'+(s?'<em class="bd g" title="أيام متتالية">'+ARn(s)+'</em>':''); }

  // ---------- the panel ----------
  let tab='w';
  function open(t){ if(t) tab=t; render(); document.getElementById('hmD').showModal(); }
  function render(){ const b=document.getElementById('hmBody'); if(!b) return;
    document.querySelectorAll('#hmD .tabs button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.t===tab)));
    b.innerHTML=tab==='w'?wird():tab==='n'?activity():tab==='b'?badges():family(); }
  function wird(){ let h='<div class="hmHadith">«أحبُّ الأعمالِ إلى اللهِ أدومُها وإن قلّ»<small>متفق عليه، من حديث عائشة رضي الله عنها</small></div>';
    h+=serCard();
    h+='<h3>وِرد أو ختمة تختار لها روايتها</h3><button class="main hmNew" data-hm="new">+ ورد جديد</button>';
    const cur=G.filter(g=>!g.arch&&!g.ser);
    if(cur.length){ h+='<h3>أورادي</h3>'; cur.forEach((g,i)=>{ const pr=progress(g), pct=Math.round(pr.p*100), [a,b]=range(g.kind,g.from,g.to);
      h+='<div class="hmGoal'+(g.id===CUR?' on':'')+'"><button class="hmGo" data-hmgo="'+G.indexOf(g)+'"><b>'+E(g.name)+(g.id===CUR?' <em class="hmNow">مفتوحة الآن</em>':'')+'</b>'+(g.riw?'<span class="hmQ">'+E(qLine(g))+'</span>':'')+'<span class="small">'+VERB[g.verb]+' '+E(rangeName(g))+'، '+EVERY[g.every]+(g.every==='once'&&g.due?'، حتى '+new Date(g.due*DAY).toLocaleDateString('ar-SA-u-nu-arab-ca-gregory',{day:'numeric',month:'long'}):'')+'</span>'
        +'<span class="hmBar"><i style="width:'+pct+'%"></i></span><span class="small">'+(pct>=100?'تمّ بحمد الله ✓':pr.pg?'وصلتَ إلى صفحة '+ARn(g.pos)+'، أنجزتَ '+ARn(pct)+'٪ ('+ARn(pr.done)+' من '+ARn(pr.n)+' صفحة)':'أنجزتَ '+ARn(pct)+'٪ ('+ARn(pr.done)+' من '+ARn(pr.n)+' آية)')+(g.rec?' · يعرض تلاوتك على '+E(SHEIKH[g.rec]||'الشيخ'):'')+'</span>'+(b>=a?strip(a,b):'')+'</button>'
        +'<button class="hmX" data-hmdel="'+G.indexOf(g)+'" aria-label="إزالة الورد">×</button></div>'; }); }
    else h+='<p class="small">لا ورد لك بعد. اختر واحدًا من هذه، أو أنشئ وردك بنفسك.</p>';
    h+='<h3>اقتراحات</h3><div class="hmSug">'+SUG.map((s,i)=>'<button data-hmsug="'+i+'"><span class="hmIc">'+s.ic+'</span><span>'+E(s.name)+'</span></button>').join('')+'</div>';
    h+='<h3>التذكير اليومي</h3><div class="small">أضف موعدًا يوميًا في تقويم هاتفك يذكّرك بوردك، ويعمل بلا إنترنت.</div><div class="hmRow"><label for="hmTime">الوقت</label><input type="time" id="hmTime" value="'+E(localStorage.getItem('mus.remT')||'20:00')+'"><button data-hm="ics">أضف التذكير إلى التقويم</button></div>';
    return h; }
  function serCard(){ const E2=entries(); if(!E2.length) return '';
    let h='<div class="hmSer"><h3>ختمات القراءات</h3>';
    if(!SER||!SER.at){ const done=G.filter(g=>g.ser&&g.done).length;
      if(SER&&!SER.at&&done) h+='<p>أتممتَ ختمات القراءات كلها، تقبّل الله منك. ويمكنك أن تبدأها من جديد.</p>';
      else h+='<p class="small">ختمة بعد ختمة، كل واحدة برواية: تبدأ برواة الشاطبية الأربعة عشر بترتيبها، ثم رواة الدرة الستة، فتتمّ القراءات العشر الصغرى في عشرين ختمة. ويضبط البرنامج الرواية في كل ختمة، ويحفظ صفحتها.</p>';
      return h+'<div class="hmRow"><button class="main" data-hms="go">ابدأ الختمة رقم ١: برواية '+E((SER?entry(serList()[0]):E2[0]).lab)+'</button><button data-hms="ord">الترتيب والتخطي</button></div></div>'; }
    const g=serGoal(SER.at), e=entry(SER.at), r=pgRange(g), pr=progress(g), pct=Math.round(pr.p*100), n=serNext(SER.at), en=n&&entry(n);
    h+='<button class="hmGo hmSerC" data-hms="go"><b>'+E(serName(g))+'</b><span class="hmQ">'+E(qLine(g))+'</span><span class="small">من طرق '+grp(e)+'</span>'
      +'<span class="hmBar"><i style="width:'+pct+'%"></i></span><span class="small">'+(g.pos?'وصلتَ إلى صفحة '+ARn(g.pos)+' من '+ARn(r[1])+'، أنجزتَ '+ARn(pct)+'٪':'لم تبدأ هذه الختمة بعد')+'</span>'
      +'<span class="small">'+(en?'التالية: الختمة رقم '+ARn(serNo(n))+' برواية '+E(en.lab)+(grp(en)!==grp(e)?'، من طرق '+grp(en):''):'وهذه آخر ختمات القراءات')+'</span></button>';
    const L=serList(), done=G.filter(x=>x.ser&&x.done);
    h+='<div class="hmSerL">'+L.map((k,i)=>{ const d=done.some(x=>x.sk===k), c=k===SER.at; return '<span class="'+(d?'d':c?'c':'')+'" title="'+E(entry(k).lab)+'">'+ARn(i+1)+'</span>'; }).join('')+'</div>';
    return h+'<div class="hmRow"><button class="main" data-hms="go">'+(g.pos?'تابع القراءة':'ابدأ القراءة')+'</button><button data-hms="ord">الترتيب والتخطي</button></div></div>'; }
  function serOrder(){ const B=document.getElementById('hmBody'); const ord=SER?SER.order.slice():entries().map(e=>e.k); const sk=Object.assign({},SER?SER.skip:{});
    entries().forEach(e=>{ if(!ord.includes(e.k)) ord.push(e.k); });
    const draw=()=>{ let n=0, prev='';
      B.innerHTML='<h3>ترتيب ختمات القراءات</h3><p class="small">رتّب الروايات كما تحب، واترك ما لا تريده الآن، واختر الختمة التي تبدأ منها.</p><div class="hmOrd">'+ord.map((k,i)=>{ const e=entry(k); if(!e) return ''; const g=grp(e); const hd=g!==prev?'<div class="hmOrdH">من طرق '+g+'</div>':''; prev=g; const on=!sk[k]; if(on) n++;
        return hd+'<div class="hmOrdR'+(on?'':' off')+'"><b>'+(on?ARn(n):'—')+'</b><span>'+E(e.lab)+'</span><button data-o="up" data-i="'+i+'" aria-label="قدّمها">▲</button><button data-o="dn" data-i="'+i+'" aria-label="أخّرها">▼</button><label><input type="checkbox" data-o="sk" data-i="'+i+'"'+(on?'':' checked')+'> اتركها</label>'+(on?'<button data-o="st" data-i="'+i+'">ابدأ منها</button>':'')+'</div>'; }).join('')+'</div>'
        +'<div class="hmRow"><button class="main" data-o="save">احفظ الترتيب</button><button data-o="def">الترتيب الأصلي</button><button data-hm="back">رجوع</button></div>'; };
    B.onclick=ev=>{ const x=ev.target.closest('[data-o]'); if(!x) return; const o=x.dataset.o, i=+x.dataset.i;
      if(o==='up'&&i>0){ [ord[i-1],ord[i]]=[ord[i],ord[i-1]]; draw(); }
      else if(o==='dn'&&i<ord.length-1){ [ord[i+1],ord[i]]=[ord[i],ord[i+1]]; draw(); }
      else if(o==='sk'){ if(x.checked) sk[ord[i]]=1; else delete sk[ord[i]]; draw(); }
      else if(o==='def'){ ord.splice(0,ord.length,...entries().map(e=>e.k)); for(const k in sk) delete sk[k]; draw(); }
      else if(o==='save'||o==='st'){ const at=o==='st'?ord[i]:(SER&&SER.at&&!sk[SER.at]?SER.at:(ord.find(k=>!sk[k])||'')); SER={order:ord.slice(),skip:sk,at:SER?SER.at:''}; saveS(); B.onclick=null;
        if(o==='st'){ serStart(at); } else { if(SER.at&&sk[SER.at]) { SER.at=at; saveS(); } tab='w'; render(); } } };
    draw(); }
  function form(g){ g=g||{name:'',verb:'hfz',kind:'surah',from:1,to:1,every:'once',due:today()+30};
    const opt=(n,sel,lab)=>'<option value="'+n+'"'+(n==sel?' selected':'')+'>'+lab+'</option>';
    const list=k=>k==='surah'?C.D.names.map((n,i)=>opt(i+1,null,ARn(i+1)+'. '+n)).join(''):Array.from({length:k==='juz'?30:60},(_,i)=>opt(i+1,null,(k==='juz'?'الجزء ':'الحزب ')+ARn(i+1))).join('');
    let h='<h3>ورد جديد</h3><div class="hmForm"><label>اسم الورد<input id="fName" value="'+E(g.name)+'" placeholder="مثلًا: عهدي مع الله"></label>'
      +'<label>نيتي<select id="fVerb">'+opt('hfz',g.verb,'أنوي أن أحفظ')+opt('qr',g.verb,'أنوي أن أقرأ')+opt('rj',g.verb,'أنوي أن أراجع')+'</select></label>'
      +'<label>المقدار<select id="fKind">'+opt('surah',g.kind,'سورة')+opt('juz',g.kind,'جزء')+opt('hizb',g.kind,'حزب')+opt('all',g.kind,'القرآن كله')+'</select></label>'
      +'<div class="hmRow" id="fRange"><label>من<select id="fFrom">'+list(g.kind)+'</select></label><label>إلى<select id="fTo">'+list(g.kind)+'</select></label></div>'
      +qForm(g.riw==null?(RW()?RW().cur():'hafs'):g.riw,g.wajh||{})
      +'<label>التكرار<select id="fEvery">'+Object.entries(EVERY).map(([k,v])=>opt(k,g.every,v)).join('')+'</select></label>'
      +'<label id="fDueL">أُتمّه قبل<input type="date" id="fDue" value="'+dkey(g.due||today()+30)+'"></label>'
      +'<div class="hmPlan" id="fPlan"></div><div class="hmRow"><button class="main" data-hm="save">احفظ الورد</button><button data-hm="back">رجوع</button></div></div>';
    return h; }
  function qForm(k,w){ const r=RW(); if(!r) return ''; const im=(r.IM.find(x=>x[1].includes(k))||r.IM[4])[0];
    let h='<fieldset class="hmQF"><legend>القراءة التي تختم بها</legend><label>القراءة<select id="fImam">'+r.IM.map(([nm])=>'<option'+(nm===im?' selected':'')+'>'+nm+'</option>').join('')+'</select></label>';
    const ks=(r.IM.find(x=>x[0]===im)||r.IM[4])[1];
    h+='<label>الرواية<select id="fRiw">'+ks.map(x=>'<option value="'+x+'"'+(x===k?' selected':'')+'>'+E(x==='khalaf_al_ashir'?'إسحاق وإدريس':r.SN[x])+'</option>').join('')+'</select></label>';
    h+='<label>الطريق<select id="fTq"><option>'+E(tqName(k).replace('من طريق ',''))+'</option>'+(k==='warsh'?'<option disabled>الأصبهاني (لم يُدعم بعد)</option>':'')+'<option disabled>طيبة النشر (لم تُدعم بعد)</option></select></label>';
    const W=window.RiwX&&RiwX.AWJUH[k]; if(W) h+=W.map(([id,title,,opts])=>'<label>'+E(title)+'<select class="fWj" data-wi="'+id+'">'+[['','كل الأوجه']].concat(opts.map(o=>[o[0],o[1]])).map(([v,l])=>'<option value="'+v+'"'+((w[id]||'')===v?' selected':'')+'>'+E(l)+'</option>').join('')+'</select></label>').join('');
    return h+'<div class="small">تُفتح الختمة على هذه الرواية وبهذه الأوجه، ويصحّح البرنامج تلاوتك عليها، ولكل ختمة صفحتها التي وقفتَ عندها.</div></fieldset>'; }
  function readForm(){ const v=id=>document.getElementById(id).value; const kind=v('fKind'); let from=+v('fFrom')||1, to=+v('fTo')||from; if(to<from) [from,to]=[to,from];
    const due=Math.floor(new Date(v('fDue')).getTime()/DAY)||today()+30;
    const riw=document.getElementById('fRiw')?v('fRiw'):null, wajh={}; document.querySelectorAll('#hmBody .fWj').forEach(x=>{ if(x.value) wajh[x.dataset.wi]=x.value; });
    const g={id:Math.random().toString(36).slice(2,9),name:v('fName').trim(),verb:v('fVerb'),kind,from,to,every:v('fEvery'),due,start:today()}; if(riw){ g.riw=riw; g.wajh=wajh; }
    if(!g.name) g.name=riw&&RW()?(kind==='all'?'ختمة ':'وِرد ')+(riw==='khalaf_al_ashir'?'خلف العاشر':'برواية '+RW().SN[riw]):'وردي'; return g; }
  function wireForm(pre){ const B=document.getElementById('hmBody'); B.innerHTML=form(pre);
    if(pre){ document.getElementById('fFrom').value=pre.from; document.getElementById('fTo').value=pre.to; }
    const upd=()=>{ const g=readForm(); document.getElementById('fRange').hidden=g.kind==='all'; document.getElementById('fDueL').hidden=g.every!=='once'; const p=plan(g); document.getElementById('fPlan').textContent=p?'خطتك: '+p.txt:''; };
    const reQ=(k)=>{ const keep=readForm(), nm=document.getElementById('fName').value; keep.riw=k; keep.wajh={}; wireForm(keep); document.getElementById('fName').value=nm; };
    const fi=document.getElementById('fImam'); if(fi) fi.onchange=()=>{ const r=RW(); reQ((r.IM.find(x=>x[0]===fi.value)||r.IM[4])[1].slice(-1)[0]); };
    const fr=document.getElementById('fRiw'); if(fr) fr.onchange=()=>reQ(fr.value);
    document.getElementById('fKind').onchange=()=>{ const k=document.getElementById('fKind').value, keep=readForm(); keep.kind=k; keep.from=1; keep.to=1; const nm=keep.name; wireForm(keep); document.getElementById('fName').value=nm; };
    ['fFrom','fTo','fEvery','fDue','fVerb'].forEach(id=>document.getElementById(id).onchange=upd); upd();
    B.dataset.pre=pre&&pre.rec?pre.rec:''; }
  function activity(){ const T=totals(), s=streak(), t=today(); const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    let h='<div class="hmStreak"><div class="hmFire"><b>'+ARn(s)+'</b><span>'+(s===1?'يوم':'أيام')+' متتالية</span></div><div class="hmWeek">';
    for(let k=6;k>=0;k--){ const n=t-k, on=active(n); h+='<span class="'+(on?'on':'')+(k===0?' now':'')+'"><i>'+(on?'✓':'')+'</i>'+WD[new Date(n*DAY).getUTCDay()]+'</span>'; }
    h+='</div><div class="small">أطول مداومة: '+ARn(Math.max(S.best||0,s))+' يومًا</div></div>';
    // heat map: last 18 weeks, one column per week
    const W=18, end=t; let start=end-W*7+1; start-=(new Date(start*DAY).getUTCDay()-6+7)%7; let mx=1; for(let n=start;n<=end;n++){ const d=S.d[n]; if(d) mx=Math.max(mx,d.a); }
    h+='<h3>سجلّ الأيام</h3><div class="hmHeat">'; for(let w=0;w<W+1;w++){ h+='<div>'; for(let r=0;r<7;r++){ const n=start+w*7+r; if(n>end){ h+='<i class="x"></i>'; continue; } const d=S.d[n], v=d?d.a/mx:0; h+='<i title="'+dkey(n)+'" style="background:'+(v?'rgba(47,150,90,'+(0.25+0.75*v).toFixed(2)+')':'#edf2ee')+'"></i>'; } h+='</div>'; } h+='</div>';
    // last 7 days: pages and minutes
    const bars=(f,lab,unit)=>{ let mxx=1; const v=[]; for(let k=6;k>=0;k--){ const x=f(S.d[t-k]); v.push([x,WD[new Date((t-k)*DAY).getUTCDay()]]); mxx=Math.max(mxx,x); }
      return '<h3>'+lab+' (آخر ٧ أيام)</h3><div class="hmBars">'+v.map(([x,d])=>'<div><b style="height:'+Math.round(x/mxx*80)+'px"></b><span>'+ARn(Math.round(x))+'</span><small>'+d+'</small></div>').join('')+'</div>'; };
    h+=bars(d=>d?d.p.length:0,'الصفحات'); h+=bars(d=>d?d.t/60:0,'الدقائق');
    h+='<h3>إحصاءات</h3><div class="hmStats">'
      +'<div><b>'+hm(T.t)+'</b><span>وقتك مع القرآن</span></div>'
      +'<div><b>'+ARn(Math.round(T.seen/N*1000)/10).replace('.','٫')+'٪</b><span>من الختمة سمّعتَه</span></div>'
      +'<div><b>'+ARn(T.seen)+'</b><span>آية سمّعتَها</span></div>'
      +'<div><b>'+ARn(T.days)+'</b><span>يوم قرأتَ فيه</span></div>'
      +'<div><b>'+ARn((S.bad||[]).length)+'</b><span>وسامًا</span></div>'
      +'<div><b>'+ARn(T.l)+'</b><span>حرفًا قرأتَه</span></div></div>';
    h+='<div class="hmHadith">«من قرأ حرفًا من كتاب الله فله به حسنة، والحسنة بعشر أمثالها»<small>سنن الترمذي (٢٩١٠)، وقال: حسن صحيح غريب</small></div>';
    h+='<h3>إتقانك</h3><div class="hmLeg"><span><i style="background:'+COL.g+'"></i>متقن '+ARn(T.m.g)+'</span><span><i style="background:'+COL.y+'"></i>للمراجعة '+ARn(T.m.y)+'</span><span><i style="background:'+COL.o+'"></i>خطأ واحد '+ARn(T.m.o)+'</span><span><i style="background:'+COL.r+'"></i>أكثر من خطأ '+ARn(T.m.r)+'</span></div><div class="small">ألوان كل سورة وجزء وحزب تراها في الفهرس.</div>';
    return h; }
  function badges(){ const got=new Set(S.bad||[]); return '<p class="small">تُمنح الأوسمة على أعمال حقيقية في التسميع.</p><div class="hmBadges">'+BAD.map(([id,nm,why])=>'<div class="'+(got.has(id)?'on':'')+'"><i>'+(got.has(id)?'★':'🔒')+'</i><b>'+E(nm)+'</b><small>'+E(why)+'</small></div>').join('')+'</div>'; }
  function family(){ const T=totals(), s=streak(); let wk=0, wa=0; for(let k=0;k<7;k++){ const d=S.d[today()-k]; if(d){ wk+=d.t; wa+=d.a; } }
    const msg='حصاد أسبوعي مع القرآن: سمّعتُ '+ARn(wa)+' آية في '+hm(wk)+'، ومداومتي '+ARn(s)+' أيام. «خيركم من تعلّم القرآن وعلّمه». شاركوني وردكم.';
    return '<p>شارك أسرتك أو حلقتك حصادك الأسبوعي. تُرسَل الرسالة من هاتفك، ولا يُرفع شيء من تلاوتك.</p><div class="hmMsg">'+E(msg)+'</div><div class="hmRow"><button class="main" data-hm="share">شارك الحصاد</button><button data-hm="copy">انسخ الرسالة</button></div>'
      +'<h3>مجموعة خاصة</h3><p class="small">لوحة المجموعة المشتركة تحتاج خادمًا، وستُضاف لاحقًا بإذن الله. وتكفي الآن الرسالة الأسبوعية.</p>'; }
  function ics(){ const t=(document.getElementById('hmTime').value||'20:00').replace(':',''); localStorage.setItem('mus.remT',document.getElementById('hmTime').value);
    const d=new Date(); const ds=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
    const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//musahhih//ar','BEGIN:VEVENT','UID:wird-'+Date.now()+'@musahhih','DTSTAMP:'+ds+'T000000Z','DTSTART:'+ds+'T'+t+'00','DURATION:PT20M','RRULE:FREQ=DAILY','SUMMARY:وِردي من القرآن','DESCRIPTION:افتح مصحِّح التلاوة: https://ahmedelshewi.github.io/wahy-quran/musahhih/','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:حان وقت وِردك','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'})); a.download='wird.ics'; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),1000); }

  function startGoal(g){ const [a]=range(g.kind,g.from,g.to); if(a<0) return; if(g.rec) try{ C.Cmp.setRec(g.rec); }catch(e){}
    const r=RW(); if(g.riw&&r){ try{ r.set(g.riw); if(g.wajh) for(const [id] of (RiwX.AWJUH[g.riw]||[])) r.wajh(g.riw,id,g.wajh[id]||''); }catch(e){ console.warn(e); } }
    const d=document.getElementById('hmD'); if(d&&d.open) d.close(); setCur(g.id); const A=C.ayat[a];
    if(g.pos){ C.go(g.pos); const el=document.getElementById('selInfo'); if(el) el.textContent='تابع '+(g.ser?serName(g):g.name)+' من صفحة '+ARn(g.pos)+'.'; return; }
    if(g.ser){ C.go(1); const el=document.getElementById('selInfo'); if(el) el.textContent=serName(g)+'، '+tqName(g.riw)+'. تبدأ من سورة الفاتحة.'; return; }
    C.select(A); C.go(C.pageOf(A)); const el=document.getElementById('selInfo'); if(el) el.textContent=g.rec?'ابدأ التسميع من هنا، ثم اضغط على أي آية واختر «قارن بالشيخ» لتعرض تلاوتك على '+(SHEIKH[g.rec]||'الشيخ')+'.':'وردك يبدأ من هنا: سورة '+C.D.names[A.s-1]+'، الآية '+ARn(A.a)+'.'; }

  document.addEventListener('click',ev=>{ const y=ev.target.closest&&ev.target.closest('[data-hmcur]'); if(!y) return; const k=y.dataset.hmcur, g=curG();
    if(k==='end') setCur(''); else if(k==='back'&&g) startGoal(g); else if(k==='open') open('w');
    else if((k==='next'||k==='fin')&&g&&g.ser){ const n=serDone(g); if(n) serStart(n); else { setCur(''); open('w'); } } });
  document.addEventListener('click',ev=>{ const x=ev.target.closest&&ev.target.closest('[data-hm],[data-hms],[data-hmgo],[data-hmdel],[data-hmsug],#hmD .tabs button'); if(!x||!x.closest('#hmD')) return;
    if(x.matches('#hmD .tabs button')){ tab=x.dataset.t; render(); return; }
    if(x.dataset.hmgo!=null) return startGoal(G[+x.dataset.hmgo]);
    if(x.dataset.hms==='go'){ return serStart(SER&&SER.at?SER.at:(SER?serList()[0]:entries()[0].k)); }
    if(x.dataset.hms==='ord') return serOrder();
    if(x.dataset.hmdel!=null){ if(confirm('أأزيل هذا الورد؟')){ const gd=G[+x.dataset.hmdel]; if(gd&&gd.id===CUR) setCur(''); G.splice(+x.dataset.hmdel,1); saveG(); render(); } return; }
    if(x.dataset.hmsug!=null){ const s=SUG[+x.dataset.hmsug]; const g=Object.assign({},s); g.due=today()+(s.days||30); delete g.ic; delete g.days; return wireForm(g); }
    const k=x.dataset.hm;
    if(k==='new') wireForm(); else if(k==='back') render();
    else if(k==='save'){ const g=readForm(), rec=document.getElementById('hmBody').dataset.pre; if(rec) g.rec=rec; G.push(g); saveG(); tab='w'; render(); }
    else if(k==='ics') ics();
    else if(k==='share'||k==='copy'){ const m=document.querySelector('#hmD .hmMsg').textContent; if(k==='share'&&navigator.share) navigator.share({text:m}).catch(()=>{}); else { navigator.clipboard&&navigator.clipboard.writeText(m); x.textContent='نُسخت ✓'; } } });

  // ---------- settings: feedback and what to detect ----------
  function settings(){ const el=document.getElementById('fbSet'); if(!el) return;
    el.innerHTML='<label><input type="checkbox" id="fbDet"'+(FB.det?' checked':'')+'> كشف الأخطاء أثناء التسميع</label>'
      +'<label><input type="checkbox" id="fbHar"'+(FB.har?' checked':'')+'> كشف أخطاء التشكيل (الحركات)</label>'
      +'<label><input type="checkbox" id="fbSnd"'+(FB.snd?' checked':'')+'> صوت خفيف عند الخطأ</label>'
      +'<div class="hmRow"><label for="fbKind">الصوت</label><select id="fbKind">'+Object.entries(SND).map(([k,v])=>'<option value="'+k+'"'+(k===FB.kind?' selected':'')+'>'+v+'</option>').join('')+'</select><button id="fbTry">اسمعه</button></div>'
      +'<label><input type="checkbox" id="fbVib"'+(FB.vib?' checked':'')+'> اهتزاز الهاتف عند الخطأ</label>';
    const s=()=>{ FB={det:+$('fbDet').checked,har:+$('fbHar').checked,snd:+$('fbSnd').checked,kind:$('fbKind').value,vib:+$('fbVib').checked}; sv(KF,FB); };
    ['fbDet','fbHar','fbSnd','fbKind','fbVib'].forEach(id=>$(id).onchange=s); $('fbTry').onclick=()=>play($('fbKind').value); }

  function init(ctx){ if(ctx) C=ctx; chip(); settings(); newBadges(); bar(); }
  return {ayah,on,off,mistake,filter,open,init,strip,range,chip,COL,onPage};
})();
