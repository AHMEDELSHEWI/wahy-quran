// همّتي: الأوراد، والنشاط، والأوسمة، وإتقان كل آية من نتائج التسميع. كل شيء محفوظ في الجهاز.
const Himma=(()=>{
  let C={ayat:[],D:{names:[],pages:[]}}; const $=id=>document.getElementById(id);
  const DAY=864e5, KS='mus.hm', KL='mus.hml', KG='mus.goals', KF='mus.fb';
  const N=6236, COL={g:'#3fae68',y:'#e9c03a',o:'#ef8f3c',r:'#dc4a44',n:'#e3e9e5'};
  const ARn=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ld=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))||d; }catch(e){ return d; } }, sv=(k,v)=>{ const t=JSON.stringify(v); try{ window.Keep?Keep.put(k,t):localStorage.setItem(k,t); }catch(e){} };
  const dayNo=t=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/DAY);   // local day number
  const today=()=>dayNo(Date.now());
  const night=()=>dayNo(Date.now()-4*36e5);   // «كل ليلة»: a night is one night until four in the morning, so midnight does not cut it in two
  const dkey=n=>{ const d=new Date(n*DAY); return d.toISOString().slice(0,10); };
  let S, L;            // S.d: day -> {t sec, a C.ayat, l letters, p pages[]}; S.m: mastery string (one letter per ayah); L: last day each ayah was recited
  const rdS=()=>{ S=ld(KS,{d:{},m:'',best:0,bad:[]}); if(Array.isArray(S)) S={}; if(!S.d) S.d={}; if(!S.m||S.m.length!==N) S.m='0'.repeat(N); }, rdL=()=>{ L=ld(KL,null); if(!Array.isArray(L)||L.length!==N) L=new Array(N).fill(0); }; rdS(); rdL();
  let FB=Object.assign({snd:1,kind:'nqr',vib:1,det:1,har:1},ld(KF,{}));
  const save=()=>{ sv(KS,S); sv(KL,L); };
  const gid=a=>{ const i=C.ayat.indexOf(a); return i; };
  const letters=u=>(u.match(/[\u0621-\u063A\u0641-\u064A\u0671]/g)||[]).length;
  const day=n=>S.d[n]||(S.d[n]={t:0,a:0,l:0,p:[]});

  // ---------- an ayah finished: count it, and set its mastery colour ----------
  function ayah(a,errs){ try{ if(!a||a.s<1) return; const i=gid(a); if(i<0) return;
    const red=errs.filter(e=>e.sev==='red').length, yel=errs.length-red;
    const c=red>=2?'r':red===1?'o':yel?'y':'g'; S.m=S.m.slice(0,i)+c+S.m.slice(i+1);
    const t=today(), D0=day(t); if(L[i]!==t&&!(D0.til||[]).includes(i)){ D0.a++; D0.l+=letters(a.u); } L[i]=t;
    const pg=C.pageOf(a); if(!D0.p.includes(pg)) D0.p.push(pg);
    save(); newBadges(); chip(); const mem=memNow(a); wirdAyah(i,a,red,mem); if(!mem&&window.Tilawa) Tilawa.whole(i); if(window.Hasad) Hasad.ayah(i,a,errs); }catch(e){ console.warn(e); } }
  // «أصبتُ» and its undo: df red marks fewer or more on this ayah. The wirds of today that counted it, and its colour, follow
  function redo(a,df,errs,at){ const i=gid(a), t=today(); if(i<0||!df||L[i]!==t||!errs&&!(at&&dayNo(at)===t)) return; const red=errs?errs.filter(e=>e.sev==='red').length:C.marks?C.marks(a).length:0, yel=errs?errs.length-red:0;
    S.m=S.m.slice(0,i)+(red>=2?'r':red===1?'o':yel?'y':'g')+S.m.slice(i+1); save(); let ch=0; G.forEach(g=>{ const d=g.dz; if(!d||d.k!==pkey(g)||!sameRiw(g)||!d.ai.includes(i)) return; d.e=Math.max(0,Math.min(d.w,d.e+df)); ch=1; }); if(ch){ saveG(); bar(); } }
  // ---------- the two kinds of wird (his words Dec 28 2026): «تلاوة» is read from the page, the text shown; «تسميع» is said from memory, the text hidden.
  // An older wird has no ty: what he meant to read is تلاوة, what he memorises or reviews is تسميع; all it had done stays. ----------
  const tyOf=g=>g.ty||(g.verb==='qr'?'tl':'ts'), TYN={tl:'التلاوة',ts:'التسميع'};
  const memNow=a=>{ try{ return window.Hasad?Hasad.mem(a):MushafCtx.hidden(); }catch(e){ return false; } };
  // ---------- time spent reciting ----------
  let t0=0, flushT=0;
  function on(){ if(window.Hasad) Hasad.on(); t0=Date.now(); clearInterval(flushT); flushT=setInterval(flush,30000); }
  function flush(){ if(!t0) return; const now=Date.now(), s=Math.min(600,Math.round((now-t0)/1000)); t0=now; if(s>0){ day(today()).t+=s; save(); chip(); } }
  function off(){ if(window.Hasad) Hasad.off(); flush(); t0=0; clearInterval(flushT); }

  // ---------- feedback on a mistake: a soft sound and a short vibration ----------
  let AC=null;
  const SND={nqr:'نقرة خفيفة',jrs:'جرس هادئ',qtr:'قطرة',khs:'خشب',ngm:'نغمتان'};
  // Heard over his own voice from a phone's small speaker (his words of Dec 28: «أكثرها مش شغال عند الخطأ»): the plain low tones of before (390 and 520 Hz at an eighth of full strength) were
  // all but lost there. Each tone now has its second and third harmonics, which such a speaker does give, and more than twice the strength; it stays short and soft at its start and end
  function tone(f,dur,type,vol,at,slide){ const t=AC.currentTime+(at||0), v=vol||0.18; for(const [k,p] of [[1,1],[2,.55],[3,.25]]){ const o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f*k,t); if(slide) o.frequency.exponentialRampToValueAtTime(slide*k,t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v*p*2.2,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+dur+0.02); } }
  function play(k){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state!=='running') AC.resume();
    k=k||FB.kind; if(k==='nqr') tone(880,0.11,'sine',0.17); else if(k==='jrs') tone(660,0.9,'sine',0.13);
    else if(k==='qtr') tone(1200,0.2,'sine',0.16,0,500); else if(k==='khs') tone(420,0.11,'triangle',0.2); else { tone(620,0.16,'sine',0.17); tone(465,0.24,'sine',0.17,0.15); } }catch(e){} }
  // opened by the tap that starts the listening, so that the first sound does not wait for it (and a browser does not refuse it)
  function warm(){ if(FB.snd&&FB.det){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state!=='running') AC.resume(); }catch(e){} quietPhone(); } }
  // The phone's silent mode does not stop the tone, which goes out as the reciters' sound does; the media sound turned down does. He is told once each time the program is opened
  let toldQuiet=0; const loud=()=>{ try{ return window.MusahhihLib&&typeof MusahhihLib.loud==='function'?+MusahhihLib.loud():-1; }catch(e){ return -1; } };
  function quietPhone(){ const l=loud(); if(toldQuiet||l<0||l>=15) return; toldQuiet=1; if(window.Say) Say(l?'صوت الوسائط في هاتفك منخفض جدًّا، فقد لا تسمع صوت الخطأ. ارفعه بزرّ الصوت.':'صوت الوسائط في هاتفك مغلق، فلن تسمع صوت الخطأ. ارفعه بزرّ الصوت.'); }
  // Chrome lets no page shake a phone that is on silent, and shakes none for an app without the permission; the app does it itself since v40 (MainActivity.buzz)
  const ownBuzz=()=>!!(window.MusahhihLib&&typeof MusahhihLib.buzz==='function');
  function shake(){ try{ if(ownBuzz()){ MusahhihLib.buzz(); return; } if(navigator.vibrate) navigator.vibrate([110,80,110]); }catch(e){} }
  let lastFb=0;
  function mistake(){ if(!FB.det) return; const now=Date.now(); if(now-lastFb<700) return; lastFb=now; if(FB.snd) play(); if(FB.vib) shake(); }
  // what the reader chose to be told about
  function filter(errs){ if(!FB.det) return []; return FB.har?errs:errs.filter(e=>e.kind!=='haraka'); }

  // ---------- streaks and stats ----------
  const active=n=>{ const d=S.d[n]; return !!(d&&(d.a>0||d.q&&Object.keys(d.q).length)); };   // a day of recitation has an ayah in it: the button left on in silence is none. d.q: wirds he marked as read outside the program («أنهيتُ التلاوة»): the day counts, its figures do not
  function streak(){ let n=today(), c=0; if(!active(n)) n--; while(active(n)){ c++; n--; } if(c>(S.best||0)){ S.best=c; save(); } return c; }
  function totals(){ let t=0,a=0,l=0,days=0; for(const k in S.d){ const d=S.d[k]; t+=d.t; a+=d.a; l+=d.l; if(active(+k)) days++; } let seen=0; for(const v of L) if(v) seen++;
    const m={g:0,y:0,o:0,r:0}; for(const ch of S.m) if(m[ch]!=null) m[ch]++; return {t,a,l,days,seen,m}; }
  const hm=s=>{ const h=Math.floor(s/3600), m=Math.floor(s%3600/60); return h?ARn(h)+' س '+ARn(m)+' د':ARn(m)+' د'; };

  // ---------- ranges: surah, juz, hizb ----------
  let META=null, metaR; const metaP=new Promise(r=>metaR=r), metaGet=n=>fetch('data/meta.json?v=1').then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(j=>{ META=j; metaR(j); }).catch(()=>{ if(n) setTimeout(()=>metaGet(n-1),4000); }); metaGet(5); addEventListener('online',()=>{ if(!META) metaGet(2); });
  const SRG=new Map(), surahRange=s=>{ let r=SRG.get(s); if(!r){ r=surahRange0(s); if(r[1]>=0) SRG.set(s,r); } return r.slice(); }, surahRange0=s=>{ let a=-1,b=-1; for(let i=0;i<N;i++){ if(C.ayat[i].s===s){ if(a<0) a=i; b=i; } else if(a>=0) break; } return [a,b]; };
  function range(kind,from,to){ if(kind==='surah'){ const A=surahRange(from), B=surahRange(to||from); return [A[0],B[1]]; }
    if(kind==='all') return [0,N-1];
    const st=META&&(kind==='juz'?META.juz:META.hizb); if(!st) return [0,-1]; const n=st.length; return [st[from-1]-1,(to<n?st[to]-1:N)-1]; }
  function strip(a,b){ const n=b-a+1; if(n<=0) return ''; const B=Math.min(n,48), seg=[]; for(let k=0;k<B;k++){ const i0=a+Math.floor(k*n/B), i1=a+Math.floor((k+1)*n/B); const c={g:0,y:0,o:0,r:0};
      let any=0; for(let i=i0;i<Math.max(i1,i0+1);i++){ const ch=S.m[i]; if(c[ch]!=null){ c[ch]++; any++; } } let best='n'; if(any) best=c.r*3>=any?'r':(c.r+c.o)*3>=any?'o':(c.r+c.o+c.y)*3>=any?'y':'g';
      seg.push(COL[best]+' '+(k*100/B).toFixed(2)+'% '+((k+1)*100/B).toFixed(2)+'%'); }
    return '<i class="hmStrip" style="background:linear-gradient(to left,'+seg.join(',')+')"></i>'; }

  // ---------- goals (أوراد) ----------
  let G=ld(KG,[]); if(!Array.isArray(G)) G=[]; const saveG=()=>{ sv(KG,G); if(typeof sync==='function') sync(); }; if(G.some(g=>!g.id)){ G.forEach(g=>{ if(!g.id) g.id=Math.random().toString(36).slice(2,9); }); sv(KG,G); }
  // ---------- a wird or khatma in a chosen qira'a, riwaya and tariq; each keeps its own last page ----------
  const KC='mus.hmCur'; let CUR=(()=>{ try{ return localStorage.getItem(KC)||''; }catch(e){ return ''; } })();
  const setCur=id=>{ { const o=G.find(g=>g.id===CUR); if(o&&o.bk&&o.id!==id){ delete o.bk; saveG(); } } CUR=id||''; try{ if(CUR) localStorage.setItem(KC,CUR); else localStorage.removeItem(KC); }catch(e){} bar(); };
  const curG=()=>CUR?G.find(g=>g.id===CUR&&!g.arch):null;
  const DUR=['ibn_wardan','ibn_jammaz','ruways','rawh','khalaf_al_ashir'];
  const RW=()=>C.Riw||null;
  const GEN=n=>String(n).replace(/^أبو /,'أبي ');   // after «عن» and «بقراءة»
  function imamOf(k){ const r=RW(); if(!r) return ''; for(const [nm,ks] of r.IM) if(ks.includes(k)) return GEN(nm); return ''; }
  function tqName(k,w){ const T=w&&window.RiwX&&(RiwX.AWJUH[k]||[]).map(([id,,,o])=>o.find(x=>x[0]===w[id])).find(c=>c&&c[3]&&c[3].tq); if(T) return T[0]==='asbahani'?'من طريق الأصبهاني، من الطيبة':'من طريق الطيبة'; return DUR.includes(k)?'من طريق الدرة':k==='warsh'?'من طريق الأزرق، من الشاطبية':'من طريق الشاطبية'; }
  function wajhLine(k,w){ const W=window.RiwX&&RiwX.rowsOf(k,w); if(!W||!w) return ''; const out=[]; for(const [id,title,,opts] of W){ if(id==='tariq') continue; /* tqName has said it */ const c=opts.find(x=>x[0]===w[id]); if(c) out.push(title.split(' (')[0].replace(/ وطريقه(ما)?$/,'')+' ب'+c[1].split(' (')[0]); } return out.join('، '); }
  function qTail(g){ const r=RW(); if(!g.riw||!r) return ''; const wl=wajhLine(g.riw,g.wajh); return tqName(g.riw,g.wajh)+(wl?'، '+wl:'، بكل الأوجه'); }
  function qLine(g){ const r=RW(); if(!g.riw||!r) return ''; const k=g.riw;
    let t='بقراءة '+imamOf(k)+' '+(g.sk==='ishaq'?'برواية إسحاق':g.sk==='idris'?'برواية إدريس':k==='khalaf_al_ashir'?'من روايتي إسحاق وإدريس':'برواية '+r.SN[k])+' '+tqName(k,g.wajh); const wl=wajhLine(k,g.wajh); return t+(wl?'، '+wl:'، بكل الأوجه'); }
  function pgRange(g){ const [a,b]=range(g.kind,g.from,g.to); if(b<a) return null; return [C.pageOf(C.ayat[a]),C.pageOf(C.ayat[b])]; }
  // the page the reader is on now: kept in the open khatma, if it is in its range and its riwaya is the one chosen
  function onPage(p){ lastP=p; clearTimeout(dwT); if(window.Tilawa) Tilawa.page(); dwT=setTimeout(()=>dwell(p),8000); const g=curG(); if(!g){ bar(); return; } const r=pgRange(g); const same=!g.riw||!RW()||RW().cur()===g.riw;
    if(r&&same&&p>=r[0]&&p<=r[1]&&(!hasPos(g)||Math.abs(p-g.pos)<=1)) setPos(g,p,r); bar(); }
  // the place moves by turning pages on from it, by reciting, or by reading two pages running (8 s each); never by a page opened for a moment
  const hasPos=g=>!!g.pos&&(g.every==='once'||g.posK===pkey(g));
  function setPos(g,p,r){ const k=pkey(g), f=p===r[1]?1:0; if(g.pos===p&&g.posK===k&&g.fin===f) return; g.pos=p; g.posK=k; g.fin=f; saveG(); }
  function bar(){ let el=document.getElementById('hmCurBar'); const g=curG();
    if(!g){ if(el) el.hidden=true; return; }
    if(!el){ const row=document.querySelector('.pirow'); if(!row) return; el=document.createElement('div'); el.id='hmCurBar'; el.className='hmCur'; row.insertAdjacentElement('afterend',el); }
    const r=pgRange(g), same=!g.riw||!RW()||RW().cur()===g.riw;
    if(g.ser&&r&&(g.hi||0)>=r[1]){ const n=inT(tyOf(g),()=>serNext(g.sk)), e=n&&entry(n); el.innerHTML='<button class="hmCurT" data-hmcur="open"><b>بلغتَ آخر '+E(serName(g).split(':')[0])+'</b><span>'+(e?'والتالية برواية '+E(e.lab):'وهي آخر ختمات القراءات')+'</span></button>'+(e?'<button class="main" data-hmcur="next">ابدأ الختمة رقم '+ARn(inT(tyOf(g),()=>serNo(n)))+'</button>':'<button class="main" data-hmcur="fin">أتممتُها</button>'); el.hidden=false; return; }
    // his words (Dec 21) «انت بتزود في الكلام ليه»: the riwaya is already in the row above, so the card holds the name and one short line only (the rest is in «وِردي»)
    const tl=same?todayLine(g):'';
    el.innerHTML='<button class="hmCurT" data-hmcur="open"><b>'+E(g.ser?serName(g):g.name)+'</b>'+(tl||'<span>'+(same?(g.pos&&r?'صفحة '+ARn(g.pos):'لم تبدأ بعد'):'متوقفة: روايتها غير المختارة الآن')+'</span>')+'</button>'
      +(same?'':'<button data-hmcur="back">تابعها</button>')+'<button data-hmcur="end" aria-label="الخروج من الختمة">خروج</button>';
    el.hidden=false; }
  const VERB={hfz:'أحفظ وأسمِّع',qr:'أتلو',rj:'أسمِّع'}, EVERY={once:'مرة واحدة',day:'كل يوم',fri:'كل جمعة',night:'كل ليلة',week:'كل أسبوع'};
  const SHEIKH={Husary_128kbps:'الشيخ محمود خليل الحصري',Minshawy_Murattal_128kbps:'الشيخ محمد صديق المنشاوي',Ayman_Sowaid_64kbps:'الشيخ أيمن سويد'};
  function periodStart(g){ if(g.rot) return pkey(g); const t=today(); if(g.every==='day') return t; if(g.every==='night') return night(); if(g.every==='week') return wkStart(t);
    if(g.every==='fri'){ const wd=new Date(t*DAY).getUTCDay(); return t-((wd-5+7)%7); } return g.start; }
  // ---------- «ختمات القراءات»: one khatma in each riwaya, one after another, in the Shatibiyya's order then the Durrah's ----------
  // two tracks, each with its own order and place: تلاوة (mus.hmSer, the only one before Dec 30 2026) and تسميع (mus.hmSer2). ST = the track in hand
  const KS2={tl:'mus.hmSer',ts:'mus.hmSer2'}, SERS={tl:ld(KS2.tl,null),ts:ld(KS2.ts,null)}; let ST='tl', SER=SERS.tl; const track=t=>{ SERS[ST]=SER; ST=t; SER=SERS[t]; }, saveS=()=>{ SERS[ST]=SER; sv(KS2[ST],SER); };
  const inT=(t,f)=>{ const o=ST; if(o===t) return f(); track(t); try{ return f(); }finally{ track(o); } };
  function entries(){ const r=RW(); if(!r) return []; const out=[]; for(const [im,ks] of r.IM) for(const k of ks){
      if(k==='khalaf_al_ashir'){ out.push({k:'ishaq',riw:k,lab:'إسحاق عن خلف العاشر',im}); out.push({k:'idris',riw:k,lab:'إدريس عن خلف العاشر',im}); }
      else out.push({k,riw:k,lab:r.SN[k]+' عن '+GEN(im),im}); }
    return out; }   // the ten imams in order: the Shatibiyya's fourteen rawis first, then the Durrah's six
  const entry=k=>entries().find(e=>e.k===k);
  const grp=e=>DUR.includes(e.riw)?'الدرة':'الشاطبية';
  function serList(){ if(!SER) return []; const L=SER.order.filter(k=>!SER.skip[k]); return L.length?L:SER.order.slice(); }
  function serNo(k){ return serList().indexOf(k)+1; }
  function serName(g){ const e=entry(g.sk); if(!e) return g.name; return inT(tyOf(g),()=>'ختمة '+TYN[ST]+' رقم '+ARn(serNo(g.sk))+' من '+ARn(serList().length)+': برواية '+e.lab); }
  function serNext(k){ const L=serList(), i=L.indexOf(k); return i>=0&&i+1<L.length?L[i+1]:null; }
  function serGoal(k){ const mine=G.filter(x=>x.ser&&x.sk===k&&!x.done&&tyOf(x)===ST); let g=mine.find(x=>!x.arch)||mine[0]; if(g&&g.arch) back(g); if(!g){ const e=entry(k); g={id:Math.random().toString(36).slice(2,9),ser:true,sk:k,riw:e.riw,name:'ختمة '+TYN[ST]+' برواية '+e.lab,ty:ST,verb:ST==='tl'?'qr':'rj',kind:'all',from:1,to:1,every:'once',start:today(),due:today()+(SER&&SER.per?Math.ceil(604/SER.per)-1:ST==='tl'?30:301)}; G.push(g); saveG(); } return g; }   // SER.per: the pages a day he chose in «تعديل», for the khatmat after it too
  function serStart(k){ if(!SER) SER={order:entries().map(e=>e.k),skip:{},at:''}; SER.at=k; delete SER.off; saveS(); go1(serGoal(k)); }
  function serDone(g){ g.done=today(); saveG(); return inT(tyOf(g),()=>{ const n=serNext(g.sk); if(SER){ SER.at=n||''; saveS(); } return n; }); }
  // ---------- a wird in a new riwaya each time (his words Jan 1 2027: «حاول تخلي سورة الكهف كل أسبوع في الورد بقراءة ورواية جديدة وحاول تخلي سورة الملك كل يوم … بقراءة ورواية جديدة») ----------
  // g.rot = {at: the rawi whose turn it is, dn: those read in this round, n: rounds finished}, in the order of «ختمات القراءات». The turn moves on only after a day (or a week)
  // in which the wird was read whole: one that he missed keeps its rawi, so none is passed over. A day lasts until four in the morning, as «كل ليلة» does; Friday's wird stays until it is read, up to the next Friday
  const lastFri=t=>t-((new Date(t*DAY).getUTCDay()-5+7)%7);
  const rotOrder=g=>{ const A=entries().map(e=>e.k), o=(inT(tyOf(g),()=>SER&&SER.order)||[]).filter(k=>A.includes(k)); return o.concat(A.filter(k=>!o.includes(k))); };
  const rotNext=g=>{ const L=rotOrder(g), R=g.rot, i=L.indexOf(R.at); for(let j=1;j<L.length;j++){ const k=L[(i+j)%L.length]; if(!R.dn[k]) return k; } return ''; };   // '': the round ends with this one
  const rotNo=g=>Object.keys(g.rot.dn).filter(k=>k!==g.rot.at).length+1, rotLab=k=>{ const e=entry(k); return e?'برواية '+e.lab:''; };
  function rotTo(g,k){ const e=entry(k); if(!e) return; g.rot.at=k; g.sk=k; g.riw=e.riw; for(const x of ['wajh','pos','posK','fin']) delete g[x]; }   // the wajh is the one he has chosen for that rawi
  function rotMove(g){ const n=rotNext(g); if(n) g.rot.dn[g.rot.at]=1; else { g.rot.dn={}; g.rot.n=(g.rot.n||0)+1; } rotTo(g,n||rotOrder(g)[0]); }
  const whole=(g,d)=>{ const r=pgRange(g); return !!(r&&d)&&verified(g,d).length>r[1]-r[0]; };
  const stamp=(g,d)=>{ if(!g.rot) return; const w=whole(g,d); if(!w) delete d.fd; else if(!d.fd) d.fd=today(); if(g.bk){ g.bk.f=w?1:0; g.bk.d=night(); } };
  // the mushaf, the page and the khatma he was in before such a wird is opened: g.bk. He comes back to them by one touch, or at the next opening once it is finished or the day is over (index.html, head)
  const viewNow=()=>C.view?C.view():'';
  function keepPlace(g){ const o=curG(), r=RW(), z=pgRange(g); if(!z) return; if(o===g){ if(g.bk) g.bk.d=night(); return; } let b; if(o&&o.rot&&o.bk){ b=o.bk; delete o.bk; } else b={c:o&&!o.rot?o.id:'',r:r?r.cur():'hafs',p:window.MushafCtx&&MushafCtx.page?MushafCtx.page():lastP||1,v:viewNow()}; g.bk={c:b.c,r:b.r,p:b.p,v:b.v,a:z[0],z:z[1],d:night(),f:0}; saveG(); }
  function goBack(){ const g=curG(), b=g&&g.bk; if(!b) return false; setCur(G.some(x=>x.id===b.c&&!x.arch&&!x.done)?b.c:''); const r=RW(); try{ if(r&&r.cur()!==b.r) r.set(b.r); if(b.v&&b.v!=='imgriw'&&b.v!==viewNow()&&C.setView) C.setView(b.v); }catch(e){ console.warn(e); } C.go(b.p); return true; }
  // the program left open in the phone's memory: looked at again on another day, or half an hour after the surah was finished
  let hidAt=0; function seenAgain(){ const g=curG(), b=g&&g.bk, f=$('fab'); if(!b||!(b.d!==night()||b.f&&hidAt&&Date.now()-hidAt>18e5)||f&&f.classList.contains('on')||document.querySelector('dialog[open]')) return; if(RW()&&RW().cur()===g.riw&&lastP>=b.a-1&&lastP<=b.z+1) goBack(); else setCur(''); }
  function progress(g){ const [a,b]=range(g.kind,g.from,g.to); if(b<a) return {p:0,done:0,n:0};
    if(g.every==='once'&&(g.pos||g.hi!=null)){ const r=pgRange(g); if(r){ const n=r[1]-r[0]+1, d=Math.max(0,Math.min(n,(g.hi!=null?g.hi:g.pos-1)-r[0]+1)); return {p:d/n,done:d,n,a,b,pg:1}; } } const ps=periodStart(g), dd=g.every!=='once'&&g.dz&&g.dz.k===ps?g.dz:null, own=dd?new Set(dd.ai):g.rot?new Set():null, vp=dd&&dd.vp||[], wd=dd&&dd.sd!=null?dd.sd:-1; let d=0; for(let i=a;i<=b;i++) if(own?i<=wd||own.has(i)||vp.includes(pgI(i)):L[i]>=ps) d++; const n=b-a+1; return {p:d/n,done:d,n,a,b}; }

  // ---------- «وِرد اليوم»: today's share of each wird. A page counts only when it was recited, all of it, with the corrector listening;
  //            pages only looked at are kept apart as «قراءة دون تسميع». Accuracy = words recited today without a red mistake. ----------
  const pgA=p=>[C.D.pages[p]-1,(p<604?C.D.pages[p+1]:N+1)-2];
  const pgI=i=>{ const P=C.D.pages, id=i+1; let lo=1, hi=604; while(lo<hi){ const m=(lo+hi+1)>>1; if(P[m]<=id) lo=m; else hi=m-1; } return lo; };
  const wkStart=t=>{ const wd=new Date(t*DAY).getUTCDay(); return t-((wd-6+7)%7); };   // the week starts on Saturday
  const pkey=g=>{ if(!g.rot) return g.every==='week'?wkStart(today()):g.every==='night'?night():today(); const k=g.every==='week'?wkStart(today()):g.every==='fri'?lastFri(today()):night(), o=g.dz&&g.dz.k; return o>k&&o<=today()+1?o:k; };   // a turn: the clock an hour or a day back (a journey west) does not begin it again
  const sameRiw=g=>!g.riw||!RW()||RW().cur()===g.riw;
  function dueToday(g){ if(!g||g.arch||g.done) return false; const r=pgRange(g); if(!r) return false;
    if(g.rot&&g.every==='fri'){ const k=pkey(g), d=g.dz&&g.dz.k===k?g.dz:null; return k>=(g.start||0)&&(today()===k||!d||!d.fd||d.fd===today()); }
    if(g.every==='fri') return new Date(today()*DAY).getUTCDay()===5;
    if(g.every==='once') return (g.hi!=null?g.hi:0)<r[1]; return true; }
  function pace(g){ const r=pgRange(g); if(!r) return 20; const n=r[1]-r[0]+1, d=Math.max(1,(g.due||today())-(g.start||today())+1); return Math.max(1,Math.ceil(n/d)); }
  const share=(g,p0)=>{ const rem=pgRange(g)[1]-p0, dl=(g.due||today())-today()+1; return rem<=0?0:dl>=1?Math.ceil(rem/dl):Math.min(rem,pace(g)); };
  function dz(g){ const k=pkey(g), r=pgRange(g); if(!r) return null;
    if(!g.dz||g.dz.k!==k){ let p0, t; if(g.rot&&g.dz&&whole(g,g.dz)) rotMove(g);
      if(g.every==='once'){ if(g.hi==null) g.hi=Math.max(r[0]-1,g.pos?g.pos-1:0); p0=Math.max(r[0]-1,g.hi); t=share(g,p0); }
      else { p0=r[0]-1; t=r[1]-r[0]+1; }
      const old=g.dz; g.dz={k,p0,t,ai:old&&g.every==='once'?old.ai.filter(i=>pgI(i)>p0):[],vp:old&&old.vp&&g.every==='once'?old.vp.filter(p=>p>p0):[],w:0,e:0,sp:[]};
      if(old&&old.sd!=null&&g.every==='once'){ const n=byWord(g,old,p0); if(n) g.wn=(g.wn||0)+n; if(pgI(old.sd)>p0) g.dz.sd=old.sd; } saveG(); }
    return g.dz; }
  // ---------- «أنهيتُ التلاوة» and «أنهيتُ التسميع» (his words Jan 1 2027: «وزود خانة أنهيت التلاوة أو أنهيت التسميع إذا قرأت من خارج البرنامج في الصلاة مثلا أو غيرها») ----------
  // d.sd = the last ayah he says he has reached, from where his day began (wFrom). It stands apart from what was heard (d.ai, d.vp): no accuracy, no mistake, no ayah in the figures, and taking it off brings all back.
  // Turning the pages still counts nothing
  const wFrom=(g,d)=>{ const a=range(g.kind,g.from,g.to)[0]; return g.every==='once'?Math.max(a,pgA(Math.min(604,d.p0+1))[0]):a; };
  const byWord=(g,d,top)=>{ if(d.sd==null) return 0; const H=new Set(verified(g,d,1)); return verified(g,d).filter(p=>!H.has(p)&&p<=(top==null?604:top)).length; };   // pages that stand by his word alone
  function setWord(g,to){ const d=dz(g), r=pgRange(g); if(!d||!r) return; if(to!=null&&!d.u) d.u=[g.pos||0,g.posK||0,g.fin||0,0]; if(to==null) delete d.sd; else d.sd=to;
    if(g.every==='once'){ const V=verified(g,d); let h=d.p0; while(V.includes(h+1)) h++; g.hi=h; }
    if(to==null){ if(d.u&&g.pos===d.u[3]) [g.pos,g.posK,g.fin]=d.u; delete d.u; } else { const p=pgI(to), n=Math.min(r[1],to>=pgA(p)[1]?p+1:p); d.u[3]=g.pos=n; g.posK=pkey(g); g.fin=n===r[1]?1:0; }
    stamp(g,d); const D0=day(today()), q=D0.q||(D0.q={}); if(to==null) delete q[g.id]; else q[g.id]=1; save(); saveG(); chip(); bar(); }
  function verified(g,d,heard){ const [a,b]=range(g.kind,g.from,g.to), have=new Set(d.ai), VP=d.vp||[], pages=new Set(d.ai.map(pgI).concat(VP)), out=[], W=!heard&&d.sd!=null?d.sd:-1, w0=W<0?0:wFrom(g,d); if(W>=w0) for(let p=pgI(w0);p<=pgI(W);p++) pages.add(p);   // vp: pages of a tilawa counted by his voice (tilawa.js)
    for(const p of pages){ if(VP.includes(p)){ out.push(p); continue; } const [x,y]=pgA(p); let ok=true; for(let i=Math.max(x,a);i<=Math.min(y,b);i++) if(!have.has(i)&&!(i>=w0&&i<=W)){ ok=false; break; } if(ok) out.push(p); }
    return out.sort((x,y)=>x-y); }
  function todayOf(g){ if(!dueToday(g)) return null; const d=dz(g); if(!d||!d.t) return null; const r=pgRange(g), V=verified(g,d);
    const lo=g.every==='once'?d.p0+1:r[0], hi=g.every==='once'?Math.min(r[1],d.p0+d.t):r[1];
    const miss=[]; for(let p=lo;p<=hi;p++) if(!V.includes(p)) miss.push(p); const done=Math.max(0,d.t-miss.length);   // only today's own pages: one recited after them never stands for one that is missing among them
    let nx=lo; while(nx<r[1]&&V.includes(nx)) nx++;
    const sil=d.sp.filter(p=>p>=lo&&p<=hi&&!V.includes(p)).length;
    return {t:d.t,done,pct:Math.floor(100*done/d.t),lo,hi,nx,miss,sil,acc:d.w?Math.max(0,Math.floor(100*(d.w-d.e)/d.w+1e-9)):-1,err:d.e,w:d.w,wd:d.sd==null?0:byWord(g,d,hi)}; }
  function wirdAyah(i,a,red,mem){ const wc=a.u.split(' ').length; let ch=0; { const g=curG(), r=g&&pgRange(g), p=pgI(i); if(r&&sameRiw(g)&&p>=r[0]&&p<=r[1]) setPos(g,p,r); }
    G.forEach(g=>{ if(!dueToday(g)||!sameRiw(g)||(tyOf(g)==='ts')!==!!mem) return; const [x,y]=range(g.kind,g.from,g.to); if(i<x||i>y) return; const d=dz(g); if(!d) return;
      if(!d.ai.includes(i)) d.ai.push(i); d.w+=wc; d.e+=red; ch=1;
      hiUp(g,d); });
    if(ch){ saveG(); bar(); sync(); const hd=$('hmD'); if(hd&&hd.open&&tab==='w'&&!inForm()) render(); } }
  const hiUp=(g,d)=>{ stamp(g,d); if(g.every!=='once') return; const V=verified(g,d); let h=d.p0; while(V.includes(h+1)) h++; if(h>(g.hi||0)) g.hi=h; };
  // ---------- tilawa: his voice was heard on these pages (tilawa.js). A page counts for each wird of تلاوة in this riwaya once enough of the part that is his was read ----------
  const since=(g,d)=>g.every==='once'?Math.max(g.start||0,g.since||0):Math.min(d.k,today()), part=(g,p)=>{ const [a,b]=range(g.kind,g.from,g.to), [x,y]=pgA(p), d=g.dz, w=d&&d.sd!=null&&Math.max(a,x)>=wFrom(g,d)?d.sd+1:0; return [Math.max(a,x,w),Math.min(b,y)]; };   // what he read of the page outside the program is not asked of him again; x past y: nothing is left
  const heardIn=(g,d,x,y)=>x>y?{n:1,k:1,gap:0,miss:[],ok:true}:Tilawa.heard(x,y,since(g,d));
  const tlOn=p=>G.filter(g=>{ if(tyOf(g)!=='tl'||!dueToday(g)||!sameRiw(g)) return false; const r=pgRange(g); return r&&p>=r[0]&&p<=r[1]; });
  let TN=new Set(), TA=new Set(), TAd=0;
  function tilHeard(P){ if(!window.Tilawa) return; let ch=0; const t=today(); if(TAd!==t){ TA=new Set(); TAd=t; for(const k in S.d) if(+k<t) delete S.d[k].til; }
    for(const p of P){ { const g=curG(), r=g&&pgRange(g); if(r&&tyOf(g)==='tl'&&sameRiw(g)&&p>=r[0]&&p<=r[1]) setPos(g,p,r); }
      for(const g of tlOn(p)){ const d=dz(g); if(!d||(d.vp||(d.vp=[])).includes(p)) continue; const [x,y]=part(g,p); if(x>y) continue; const c=heardIn(g,d,x,y); if(c.ok){ d.vp.push(p); TN.add(p); hiUp(g,d); ch=1; } }
      const [x,y]=pgA(p), pg=Tilawa.heard(x,y,t); if(pg.k){ const D0=day(t); let n=0; for(let i=x;i<=y;i++) if(!TA.has(i)&&Tilawa.heard(i,i,t).k>=0.75*C.ayat[i].u.split(' ').length){ TA.add(i); if(L[i]!==t&&!(D0.til||[]).includes(i)){ (D0.til||(D0.til=[])).push(i); D0.a++; D0.l+=letters(C.ayat[i].u); if(!D0.p.includes(p)) D0.p.push(p); n++; } if(window.Hasad&&Hasad.read) Hasad.read(i); } if(n){ save(); chip(); } } }
    if(ch){ saveG(); bar(); sync(); const hd=$('hmD'); if(hd&&hd.open&&tab==='w'&&!inForm()) render(); } }
  // how much of the page is heard, for the wird that asks for it; null: no wird asks, the whole page is taken
  function tilSpan(p){ const g=tlOn(p)[0], d=g&&dz(g); if(!d||!window.Tilawa) return null; const [a,z]=part(g,p), c=heardIn(g,d,a,z); if((d.vp||[]).includes(p)) c.ok=true; return {...c,a,z}; }
  // said when the listening ends
  function tilSum(){ const n=TN.size; TN=new Set(); if(!n) return ''; const g=G.find(g=>g.id===CUR&&tyOf(g)==='tl')||G.find(g=>tyOf(g)==='tl'&&dueToday(g)&&sameRiw(g)), T=g&&todayOf(g); return (n===1?'حُسبت لك صفحة':n===2?'حُسبت لك صفحتان':'حُسبت لك '+pgOf(n))+(T?T.done>=T.t?'، وأتممتَ وِرد التلاوة اليوم بحمد الله.':'، وبقيت '+pgN(T.t-T.done)+'.':'.'); }
  const inForm=()=>!!document.querySelector('#hmBody .hmForm,#hmBody .hmOrd');
  let lastP=0, dwT=0, seenP=0;
  function dwell(p){ if(document.hidden||p!==lastP) return; const f0=$('fab'), hearing=!!(f0&&f0.classList.contains('on')); let ch=0; { const g=curG(), r=g&&pgRange(g); if(r&&sameRiw(g)&&p>=r[0]&&p<=r[1]&&g.pos!==p&&seenP===p-1) setPos(g,p,r); seenP=p; }
    G.forEach(g=>{ if(!dueToday(g)||!sameRiw(g)) return; const r=pgRange(g); if(!r||p<r[0]||p>r[1]) return; const d=dz(g); if(d&&!hearing&&!d.sp.includes(p)){ d.sp.push(p); ch=1; } });
    if(ch){ saveG(); bar(); sync(); }
    if(!hearing&&window.Tilawa&&tlOn(p).some(g=>{ const T=todayOf(g); return T&&T.miss.includes(p); })) Tilawa.offer(p); }
  // wording: Arabic number agreement
  // العدد وتمييزه: ٣ أيام، ١١ يومًا، ١٠٠ يوم
  const WN=(n,one,two,few,many)=>{ const m=n%100; return n===1?one:n===2?two:ARn(n)+' '+(m>=3&&m<=10?few:m>10?many:many.replace(/ًا$/,'')); };
  const pgN=n=>n===1?'صفحة واحدة':n===2?'صفحتان':n%100>=3&&n%100<=10?ARn(n)+' صفحات':ARn(n)+' صفحة';
  const pgOf=n=>n===1?'صفحة':n===2?'صفحتين':n%100>=3&&n%100<=10?ARn(n)+' صفحات':ARn(n)+' صفحة';
  // pages opened and not counted: turned in silence (تلاوة), or read with the text shown (تسميع)
  const silN=(g,n)=>tyOf(g)==='tl'?(n===1?'فتحتَ صفحة بلا صوت، فلم تُحسب.':n===2?'فتحتَ صفحتين بلا صوت، فلم تُحسبا.':'فتحتَ '+pgOf(n)+' بلا صوت، فلم تُحسب.'):(n===1?'رأيتَ صفحة ولم تُسمِّعها، فلم تُحسب.':n===2?'رأيتَ صفحتين ولم تُسمِّعهما، فلم تُحسبا.':'رأيتَ '+pgOf(n)+' ولم تُسمِّعها، فلم تُحسب.');
  const errN=n=>!n?'بلا أخطاء':n===1?'خطأ واحد':n===2?'خطآن':n%100>=3&&n%100<=10?ARn(n)+' أخطاء':ARn(n)+(n%100>10?' خطأً':' خطأ');
  const fromTo=(a,b)=>a>=b?'صفحة '+ARn(a):'من صفحة '+ARn(a)+' إلى '+ARn(b);
  // what is left of today, by its own pages: one run of pages, or two or three named one by one, or the first of many
  const leftP=T=>{ const m=T.miss, n=m.length; if(!n) return ''; if(m[n-1]-m[0]===n-1) return fromTo(m[0],m[n-1]); return n<=3?(n===2?'الصفحتان ':'الصفحات ')+m.map(ARn).join(' و'):'أولها صفحة '+ARn(m[0]); };
  const qShort=g=>{ const r=RW(); if(g.rot) return rotLab(g.rot.at); return g.riw&&r&&r.SN[g.riw]?'برواية '+r.SN[g.riw]:''; };
  const wName=g=>g.ser?serName(g):g.name;
  function doneLine(g,T){ return 'أنجزتَ '+ARn(T.pct)+'٪ من وِرد اليوم ('+ARn(T.done)+' من '+pgOf(T.t)+')'+(T.acc>=0&&tyOf(g)==='ts'?'، وصحة التلاوة '+ARn(T.acc)+'٪ ('+errN(T.err)+')':''); }
  function leftLine(g,T){ return T.done>=T.t?'أتممتَ وِرد اليوم بحمد الله.':'بقيت من وِردك اليوم '+pgN(T.t-T.done)+': '+leftP(T)+(qShort(g)?' '+qShort(g):'')+'.'; }
  // under the heading «وِرد اليوم» the card says only how much is left and where; the riwaya once, not again when the name holds it
  const NXT={day:'وغدًا',night:'والليلة القادمة',fri:'والجمعة القادمة',week:'والأسبوع القادم'};
  function rotLine(g,T){ if(T.done<T.t) return rotLab(g.rot.at)+'، بقيت '+pgN(T.t-T.done)+'.'; const n=rotNext(g); return n?'أتممتَه بحمد الله، '+NXT[g.every]+' '+rotLab(n)+'.':'أتممتَ الروايات كلها بحمد الله، '+NXT[g.every]+' تبدأ من جديد '+rotLab(rotOrder(g)[0])+'.'; }
  function leftShort(g,T){ if(g.rot) return rotLine(g,T); const q=qShort(g), n=wName(g); return T.done>=T.t?'أتممتَه بحمد الله.':'بقيت '+pgN(T.t-T.done)+': '+leftP(T)+(q&&!n.includes(q.replace(/^برواية /,''))?'، '+q:'')+'.'; }
  function todayLine(g){ const T=todayOf(g); if(!T) return '';
    return '<span class="hmTd"><i class="hmTdB"><i style="width:'+T.pct+'%"></i></i>'+(g.ser?'':TYN[tyOf(g)]+': ')+'اليوم '+ARn(T.pct)+'٪'+(tyOf(g)==='ts'&&T.acc>=0?'، الصحة '+ARn(T.acc)+'٪':'')+'</span>'; }
  // two pages after each prayer: what was recited today, laid over the five
  function five(T){ const n=T.t/5; return '<span class="hm5">'+['الفجر','الظهر','العصر','المغرب','العشاء'].map((x,i)=>'<i'+(T.done>=n*(i+1)-1e-6?' class="on"':'')+'>'+x+'</i>').join('')+'</span>'; }
  // his words (Dec 28): «خلي ورد تسميع وورد تلاوة». Each kind stands under its own name with its one rule, and each wird has the button that begins it
  const RULE={tl:'تُحسب الصفحة إذا قرأتَها بصوتك والنص ظاهر، ولو أسرعتَ أو أخطأت.',ts:'تُحسب الصفحة إذا سمَّعتَها كلها من حفظك والنص مخفي.'}, TYI={tl:['mushaf','recite'],ts:['hands','hifz']};
  // the box he ticks when he read it outside the program, and beside it how far he reached when it was a part
  function wordLine(g,T,fin){ const ty=tyOf(g), has=!!(g.dz&&g.dz.sd!=null); if(fin&&!has) return ''; return '<div class="hmDn"><label><input type="checkbox" data-hmdn="'+g.id+'"'+(fin?' checked':'')+'>أنهيتُ '+TYN[ty]+'</label><button data-hmpt="'+g.id+'">'+(has?(T.wd?'سجَّلتَ '+pgOf(T.wd):'سجَّلتَ بعضه'):ty==='tl'?'قرأتُ بعضه':'سمَّعتُ بعضه')+'</button></div>'; }
  let TP=0; function todayCard(){ const L=G.filter(g=>dueToday(g)).map(g=>[g,todayOf(g)]).filter(x=>x[1]).sort((x,y)=>(tyOf(x[0])==='tl'?0:1)-(tyOf(y[0])==='tl'?0:1)); const Z=window.Hifz?Hifz.due():[]; if(!L.length&&!Z.length) return ''; let h='<h3>وِرد اليوم</h3>';
    const rows=L.map(([g,T])=>{ const ty=tyOf(g), fin=T.done>=T.t; return [ty,'<div class="hmGoal"><div class="hmTdC"><button class="hmGo hmTdGo" data-hmtd="'+g.id+'" title="'+E(doneLine(g,T))+'"><b><span>'+E(wName(g))+'</span><em>'+ARn(T.pct)+'٪'+(ty==='ts'&&T.acc>=0?'، الصحة '+ARn(T.acc)+'٪':'')+'</em></b><span class="hmQ">'+E(leftShort(g,T))+'</span>'+(g.per===5?five(T):'<span class="hmBar"><i style="width:'+T.pct+'%"></i></span>')
      +(T.sil&&!fin?'<span class="small hmSil">'+silN(g,T.sil)+'</span>':'')+'</button>'+wordLine(g,T,fin)+'</div><span class="hmTdB2">'+(fin?'':'<button class="main" data-hmst="'+g.id+'">'+(ty==='tl'?'ابدأ<br>التلاوة':'ابدأ<br>التسميع')+'</button>')+(T.err&&ty==='ts'?'<button class="hmErr" data-hmerr="1">الأخطاء</button>':'')+'<button class="hmEd" data-hmed="'+g.id+'">تعديل<br>أو إلغاء</button></span></div>']; });
    Z.forEach(z=>{ rows.push(['ts','<div class="hmGoal"><div class="hmTdC"><button class="hmGo hmTdGo" data-hmhz="'+E(z.id)+'"><b><span>'+E(z.name)+'</span><em>'+(z.done?'تمّت ✓':'')+'</em></b><span class="hmQ">'+E(z.txt)+'</span></button>'+(z.done?'':'<div class="hmDn"><label><input type="checkbox" data-hmhd="'+E(z.id)+'">أنهيتُ التسميع</label></div>')+'</div><span class="hmTdB2"><button class="hmEd" data-hmhe="'+E(z.id)+'">تعديل<br>أو إلغاء</button></span></div>']); });
    const two=innerHeight>=700&&L.some(x=>tyOf(x[0])==='tl')&&(Z.length||L.some(x=>tyOf(x[0])==='ts'))?45:0 /* both headings may stand on one page */, on=ADDED||curG()&&curG().bk, per=Math.max(on?1:2,Math.floor((innerHeight-two-(on?500:440))/108)), PG=[]; for(const r of rows){ const l=PG[PG.length-1]; if(!l||l.length>=per||innerHeight<700&&l[0][0]!==r[0]) PG.push([r]); else l.push(r); } /* a short phone: one kind to a page */ const np=PG.length; TP=Math.max(0,Math.min(TP,np-1)); let was='';
    for(const [ty,x] of PG[TP]){ if(ty!==was){ was=ty; h+='<div class="hmTy"><b>'+Rmz.svg(TYI[ty][0],TYI[ty][1],20)+TYN[ty]+'</b>'+(innerHeight<700&&h.includes('hmGoal')?'':'<span>'+RULE[ty]+'</span>')+'</div>'; } h+=x; }
    return h+(np>1?'<div class="hmOrdN"><button data-hmtp="-1"'+(TP?'':' disabled')+'>السابقة</button><span class="small">'+ARn(TP+1)+' من '+ARn(np)+'</span><button data-hmtp="1"'+(TP<np-1?'':' disabled')+'>التالية</button></div>':''); }

  // ---------- reminders: the Android app shows them itself, even when it is closed; a browser only while the page is open ----------
  const KN='mus.ntf'; let NT=Object.assign({on:1,am:'05:45',pm:'21:00',ev:1,qa:'23:00',qb:'05:00',off:{}},ld(KN,{})); if(!NT.off) NT.off={};
  const saveN=()=>{ sv(KN,NT); sync(); };
  const APK=()=>!!(window.MusahhihLib&&typeof MusahhihLib.wirdSync==='function');
  let syT=0; function sync(){ clearTimeout(syT); syT=setTimeout(syncNow,700); }
  function items(){ return G.filter(g=>!g.arch&&!g.done).map(g=>{ const r=pgRange(g); if(!r) return null; const T=dueToday(g)?todayOf(g):null, d=g.dz;
      return {id:g.id,n:wName(g),q:g.rot&&T&&T.done>=T.t?rotLab(rotNext(g)||rotOrder(g)[0]):qShort(g),on:NT.off[g.id]?0:1,k:g.every==='once'?'once':'rec',ev:g.every,s:r[0],e:r[1],due:dkey(g.due||today()),pace:pace(g),
        hi:g.hi!=null?g.hi:Math.max(r[0]-1,g.pos?g.pos-1:0),dk:d?dkey(d.k):'',p0:d?d.p0:r[0]-1,t:T?T.t:0,done:T?T.done:0,nx:T?T.nx:r[0],hiT:T?(T.miss.length?T.miss[T.miss.length-1]:T.hi):r[1],lp:T?leftP(T):'',sil:T&&tyOf(g)==='ts'?T.sil:0,acc:T&&tyOf(g)==='ts'?T.acc:-1,err:T?T.err:0}; }).filter(Boolean); }
  function syncNow(){ if(!C.ayat.length||(window.Hasad&&Hasad.student())) return;   /* the phone's reminders stay the owner's while a student recites */ try{ if(APK()) MusahhihLib.wirdSync(JSON.stringify(items()),JSON.stringify({on:NT.on,am:NT.am,pm:NT.pm,ev:NT.ev,qa:NT.qa,qb:NT.qb})); }catch(e){ console.warn(e); } }
  const mins=t=>{ const m=/^(\d\d):(\d\d)$/.exec(t||''); return m?+m[1]*60+ +m[2]:-1; };
  function quiet(m){ const a=mins(NT.qa), b=mins(NT.qb); if(a<0||b<0||a===b) return false; return a<b?(m>=a&&m<b):(m>=a||m<b); }
  function ntfState(){ if(APK()){ try{ return MusahhihLib.ntfState(); }catch(e){ return 'off'; } } return ('Notification' in window)?({granted:'on',denied:'denied',default:'ask'}[Notification.permission]||'ask'):'na'; }
  // a reminder set inside the quiet hours never comes: said beside the times
  function quietNote(){ const L=[]; if(NT.am&&quiet(mins(NT.am))) L.push('تنبيه الصباح'); if(NT.ev&&NT.pm&&quiet(mins(NT.pm))) L.push('التنبيه الآخر'); return L.length?L.join(' و')+(L.length>1?' يقعان':' يقع')+' في وقت الهدوء، فلن '+(L.length>1?'يصلاك':'يصلك')+'. غيِّر الساعة، أو قصِّر وقت الهدوء.':''; }
  function ntfHTML(){ const st=ntfState(), act=G.filter(g=>!g.arch&&!g.done);
    let h='<h3>تنبيهات الوِرد</h3><div class="fbSet hmNt">'
      +'<label><input type="checkbox" id="ntOn"'+(NT.on?' checked':'')+'> نبّهني إلى وِردي كل يوم</label>'
      +'<div class="hmRow"><label for="ntAm">تنبيه الصباح</label>'+ArTime('ntAm',E(NT.am))+'</div>'
      +'<label><input type="checkbox" id="ntEv"'+(NT.ev?' checked':'')+'> تنبيه آخر إن لم يكتمل وِرد اليوم</label>'
      +'<div class="hmRow"><label for="ntPm">في الساعة</label>'+ArTime('ntPm',E(NT.pm))+'</div>'
      +'<div class="hmRow"><label for="ntQa">لا تنبيه من</label>'+ArTime('ntQa',E(NT.qa))+'<label for="ntQb">إلى</label>'+ArTime('ntQb',E(NT.qb))+'</div>';
    if(act.length){ h+='<div class="small">الأوراد التي يصلك تنبيهها:</div>'; if(act.length>4&&innerHeight>=700) h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 10px">'; act.forEach(g=>{ h+='<label><input type="checkbox" style="flex:none" data-ntw="'+g.id+'"'+(NT.off[g.id]?'':' checked')+'> '+E(wName(g))+'</label>'; }); if(act.length>4&&innerHeight>=700) h+='</div>'; }
    h+='<div class="small" id="ntQ" style="color:#a3261c;font-weight:600">'+quietNote()+'</div><div class="small">لا يصلك تنبيه في يوم أتممتَ فيه وِردك، ولا في وقت الهدوء. وإذا ضغطتَ على التنبيه فُتح البرنامج على الصفحة التي تبدأ منها بروايتها.</div>';
    if(APK()) h+=st==='on'?'<div class="hmRow"><span class="small">التنبيهات مسموح بها في هاتفك.</span><button data-hm="ntest">جرّب التنبيه الآن</button></div>'
                         :'<div class="hmRow"><span class="small">لم تسمح للبرنامج بالتنبيهات بعد.</span><button class="main" data-hm="nask">اسمح بالتنبيهات</button></div>';
    else { h+='<div class="small">في المتصفح لا يصل التنبيه إلا والبرنامج مفتوح. ليصلك وهو مغلق ثبّت <a href="https://github.com/AHMEDELSHEWI/wahy-quran/releases/latest/download/musahhih.apk">تطبيق أندرويد</a>، أو أضف موعدًا إلى تقويم هاتفك.</div>';
      if(st==='ask') h+='<div class="hmRow"><button class="main" data-hm="nask">اسمح بالتنبيهات في المتصفح</button></div>'; else if(st==='on') h+='<div class="hmRow"><button data-hm="ntest">جرّب التنبيه الآن</button></div>'; else h+='<div class="small" style="color:#a3261c;font-weight:600">'+(st==='denied'?'التنبيهات ممنوعة لهذا الموقع في متصفحك. اسمح بها من إعداداته.':'هذا المتصفح لا يدعم التنبيهات.')+'</div>';
      h+='<div class="hmRow"><label for="hmTime">موعد في التقويم</label>'+ArTime('hmTime',E((()=>{ try{ return localStorage.getItem('mus.remT'); }catch(e){ return ''; } })()||'20:00'))+'<button data-hm="ics">أضف التذكير إلى التقويم</button></div>'; }
    return h+'</div>'; }
  // the same words as the Android notification
  function msgs(slot,test){ const out=[]; G.forEach(g=>{ if(NT.off[g.id]||g.rot&&g.every==='fri'&&pkey(g)!==today()) return; const T=todayOf(g); if(!T||T.done>=T.t) return;
      out.push({id:g.id,title:wName(g),body:(slot==='pm'?'لم يكتمل وِرد اليوم بعد. ':'')+leftLine(g,T)+(T.done?' '+doneLine(g,T)+'.':'')+(T.sil?' '+silN(g,T.sil):'')}); });
    if(test&&!out.length) out.push({id:'t',title:'وِردي',body:'لا وِرد باقٍ عليك اليوم. بارك الله فيك.'}); return out; }
  async function webShow(slot,test){ let sent=0; if(!('Notification' in window)||Notification.permission!=='granted') return 0; const M=msgs(slot,test);
    let reg=null; try{ reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration(); }catch(e){}
    for(const m of M){ const o={body:m.body,tag:'wird-'+m.id,dir:'rtl',lang:'ar',data:{wird:m.id}}; try{ if(reg) await reg.showNotification(m.title,o); else { const n=new Notification(m.title,o); n.onclick=()=>{ window.focus(); goWird(m.id); n.close(); }; } sent++; }catch(e){} } return sent; }
  function webTick(){ if(APK()||!NT.on||!('Notification' in window)||Notification.permission!=='granted') return; const now=new Date(), m=now.getHours()*60+now.getMinutes(); if(quiet(m)) return;
    const K=ld('mus.ntfShown',{}), d=today(); if(K.d!==d){ K.d=d; K.am=0; K.pm=0; }
    for(const [slot,t,ok] of [['am',NT.am,1],['pm',NT.pm,NT.ev]]){ const x=mins(t); if(!ok||x<0||K[slot]||m<x||m>x+120) continue; K[slot]=1; webShow(slot,false); }
    sv('mus.ntfShown',K); }
  // «ابدأ»: the wird's page, and the listening that counts it: the text shown and the light listening, or the text hidden and the corrector
  function go1(g){ startGoal(g); const T=todayOf(g); if(T&&T.nx) C.go(T.nx); if(tyOf(g)==='tl'&&!g.rec){ if(window.Tilawa) Tilawa.start(); return; }
    setTimeout(()=>{ try{ if(tyOf(g)==='ts'&&!MushafCtx.hidden()) $('hideBtn').click(); }catch(e){} const f=$('fab'); if(f&&!f.classList.contains('on')) f.click(); },60); }
  // opened from a notification: the wird's riwaya and the page to recite next
  function goWird(id){ const g=G.find(x=>x.id===id&&!x.arch); if(!g) return; startGoal(g); const T=todayOf(g);
    if(T&&T.nx){ C.go(T.nx); say(wName(g)+': '+leftLine(g,T)); } }
  function ntfChanged(){ const hd=$('hmD'); if(hd&&hd.open&&tab==='w'&&!inForm()) render(); sync(); }
  function rangeName(g){ if(g.kind==='all') return 'القرآن كله'; const nm=g.kind==='surah'?(x=>'سورة '+C.D.names[x-1]):g.kind==='juz'?(x=>'الجزء '+ARn(x)):(x=>'الحزب '+ARn(x));
    return (!g.to||g.to===g.from)?nm(g.from):nm(g.from)+' إلى '+(g.kind==='surah'?'سورة '+C.D.names[g.to-1]:ARn(g.to)); }
  function plan(g,left,day){ const [a,b]=range(g.kind,g.from,g.to); if(b<a) return null; const pa=C.pageOf(C.ayat[a]), pb=C.pageOf(C.ayat[b]), pages=left||pb-pa+1;   // left: pages still to read, day: what is shared out from today on (with what was read today)
    if(g.every!=='once') return {pages,txt:'نحو '+pgOf(pages)+' '+EVERY[g.every]+(g.rot?'، كل مرة برواية جديدة':'')+'.'};
    const days=Math.max(1,Math.ceil((g.due-today())+1)); let per=(day||pages)/days; if(per>=1&&Math.abs(per-Math.round(per))<0.15) per=Math.round(per);
    return {pages,days,txt:pgN(pages)+' في '+WN(days,'يوم واحد','يومين','أيام','يومًا')+': '+(per>=1?'نحو '+(Math.round(per*10)%10?ARn(Math.round(per*10)/10).replace('.','٫')+' صفحة':pgOf(Math.round(per)))+' كل يوم':per>=0.6?'أقل من صفحة كل يوم':per>=0.4?'نحو نصف صفحة كل يوم':'أقل من نصف صفحة كل يوم')+'.'}; }

  // «خطط جاهزة» (his ask Dec 24: like «مُفصّل»): one press starts it, in the riwaya chosen now, and «تراجع» takes it back.
  // hz = a memorising plan (fawaid.js, window.Hifz); per:5 = shared out after the five prayers
  const SUG=[
    {g:'تلاوة',name:'ختمة في ٣٠ يومًا',sub:'نحو جزء كل يوم',verb:'qr',kind:'all',from:1,to:1,every:'once',days:30},
    {g:'تلاوة',name:'وجهان بعد كل صلاة',sub:'ختمة في ٦١ يومًا',verb:'qr',kind:'all',from:1,to:1,every:'once',days:61,per:5},
    {g:'تلاوة',name:'ختمة خلال عام',sub:'صفحتان كل يوم',verb:'qr',kind:'all',from:1,to:1,every:'once',days:302},
    {g:'تلاوة',name:'سورة الكهف كل أسبوع',sub:'كل جمعة برواية جديدة',verb:'qr',kind:'surah',from:18,to:18,every:'fri',rot:1},
    {g:'تلاوة',name:'سورة الملك كل يوم',sub:'كل يوم برواية جديدة',verb:'qr',kind:'surah',from:67,to:67,every:'day',rot:1},
    {g:'تسميع',name:'تسميع القرآن في شهر',sub:'نحو جزء كل يوم',ty:'ts',verb:'rj',kind:'all',from:1,to:1,every:'once',days:30},
    {g:'تسميع',name:'تسميع صفحتين كل يوم',sub:'القرآن كله في ٣٠٢ يوم',ty:'ts',verb:'rj',kind:'all',from:1,to:1,every:'once',days:302},
    {g:'حفظ',name:'حفظ صفحة كل يوم',hz:{name:'حفظ القرآن، صفحة كل يوم',from:1,to:114,dir:'f',unit:'p',amt:1,days:[0,1,2,3,4,5,6],near:5,far:5}},
    {g:'حفظ',name:'حفظ عشر آيات كل يوم',hz:{name:'حفظ القرآن، عشر آيات كل يوم',from:1,to:114,dir:'f',unit:'a',amt:10,days:[0,1,2,3,4,5,6],near:5,far:5}},
    {g:'حفظ',name:'حفظ جزء عمّ من آخره',hz:{name:'حفظ جزء عمّ من سورة الناس',from:78,to:114,dir:'b',unit:'a',amt:5,days:[0,1,2,3,4,6],near:5,far:2}},
    {g:'اعرض تلاوتك على الشيخ',name:'سورة الملك مع الحصري',sub:'في أسبوع',verb:'qr',kind:'surah',from:67,to:67,every:'once',days:7,rec:'Husary_128kbps'},
    {g:'اعرض تلاوتك على الشيخ',name:'سورة الكهف مع المنشاوي',sub:'في أسبوع',verb:'qr',kind:'surah',from:18,to:18,every:'once',days:7,rec:'Minshawy_Murattal_128kbps'},
    {g:'اعرض تلاوتك على الشيخ',name:'جزء عمّ مع أيمن سويد',sub:'في أسبوعين',verb:'qr',kind:'juz',from:30,to:30,every:'once',days:14,rec:'Ayman_Sowaid_64kbps'}];
  let GP=0, ADDED=null;   // the plan just started: shown on top with «ابدأ الآن» and «تراجع»
  const newRot=s=>{ const g={id:Math.random().toString(36).slice(2,9),name:s.name,ty:'tl',verb:s.verb,kind:s.kind,from:s.from,to:s.to,every:s.every,due:today()+29,start:today(),rot:{at:'',dn:{}}}; rotTo(g,rotOrder(g)[0]); return g; };
  // the two surahs stand in his wird from the first opening of this version (once); a wird of the same surah that he had before takes the turns itself, so that nothing stands twice. Their reminder waits for him to ask for it
  function rotSeed(){ if(NT.rt||!RW()||!RW().IM||window.Hasad&&Hasad.student()) return; NT.rt=1; const t=today();
    for(const s of SUG.filter(x=>x.rot).reverse()){ const same=G.filter(g=>!g.ser&&!g.done&&!isOff(g)&&g.kind==='surah'&&g.from===s.from&&(g.to||g.from)===s.from&&!g.rec&&g.every!=='once'); if(same.some(g=>g.rot)) continue; const g=same.find(x=>tyOf(x)==='tl')||same[0];
      if(!g){ const n=newRot(s); NT.off[n.id]=1; G.push(n); continue; }
      const d=g.dz&&g.dz.k===pkey(g)&&(g.dz.ai.length||(g.dz.vp||[]).length)?g.dz:null, r0=g.riw, e0=entries().find(e=>e.riw===r0), at=d&&e0?e0.k:rotOrder(g)[0]; if(!d) delete g.dz; if(g.every==='fri') g.start=lastFri(t)===t||d?lastFri(t):t; g.rot={at,dn:{}}; if(d) d.k=pkey({...g,dz:null}); rotTo(g,at); if(d) stamp(g,d); }
    saveN(); saveG(); }
  function ready(i){ const s=SUG[i]; if(!s) return; if(s.rot){ const o=G.find(g=>g.rot&&!g.done&&g.kind==='surah'&&g.from===s.from&&(g.to||g.from)===s.from); if(o&&!isOff(o)){ Say('«'+o.name+'» في وِردك الآن.'); return; } if(o) back(o); const g=o||newRot(s); if(!o) G.push(g); saveG(); ADDED=o?null:{id:g.id,name:g.name}; if(o) Say('عاد الوِرد كما كان.'); SEC={}; render(); top(); return; } if(s.hz){ if(!window.Hifz) return; ADDED={hz:Hifz.add(s.hz),name:s.hz.name}; }
    else { const g={id:Math.random().toString(36).slice(2,9),name:s.rec?'اعرض تلاوتك: '+s.name:s.name,ty:s.ty||'tl',verb:s.verb,kind:s.kind,from:s.from,to:s.to,every:s.every,due:today()+(s.days||30)-1,start:today()}; if(s.per) g.per=s.per; if(s.rec) g.rec=s.rec;
      const r=RW(); if(r){ g.riw=s.rec?'hafs':r.cur(); const w=window.RiwX&&RiwX.wajhOf?RiwX.wajhOf(g.riw):null; if(w) g.wajh=Object.assign({},w); } G.push(g); saveG(); ADDED={id:g.id,name:g.name}; }
    SEC={}; render(); const b=$('hmBody'); if(b) b.scrollTop=0; }
  function addedHTML(){ if(!ADDED) return ''; if(ADDED.sd){ const g=G.find(x=>x.id===ADDED.sd); if(!g){ ADDED=null; return ''; } return '<div class="hmAd"><span>'+E(ADDED.txt)+'</span>'+(ADDED.part?'':'<button data-hmpt="'+g.id+'">عدِّل المقدار</button>')+'<button class="main" data-hmad="undo">تراجع</button></div>'; } if(ADDED.off||ADDED.hzOff) return '<div class="hmAd"><span>أُلغي: '+E(ADDED.name)+'.</span><button class="main" data-hmad="undo">تراجع</button></div>'; const g=ADDED.id&&G.find(x=>x.id===ADDED.id); if(ADDED.id&&!g){ ADDED=null; return ''; }
    return '<div class="hmAd"><span>أُضيفت خطة «'+E(ADDED.name)+'»'+(g&&!dueToday(g)?'، وموعدها يوم الجمعة':'')+'.</span>'+(g&&!dueToday(g)?'':'<button class="main" data-hmad="go">ابدأ الآن</button>')+'<button data-hmad="undo">تراجع</button></div>'; }
  const backHTML=()=>{ const g=curG(), b=g&&g.bk; return b?'<div class="hmAd"><span>كنتَ قبلها في صفحة '+ARn(b.p)+(RW()&&RW().SN[b.r]?' برواية '+E(RW().SN[b.r]):'')+'.</span><button class="main" data-hm="bk">عُد إليها</button></div>':''; };
  function plansHTML(){ const r=RW(); let h='', g0=''; h+='<p class="small">اضغط الخطة لتبدأ'+(r&&r.SN[r.cur()]?' برواية '+E(r.SN[r.cur()])+'، وهي المختارة الآن':'')+'.</p><div class="hmPl">';
    SUG.forEach((s,i)=>{ if(s.hz&&!window.Hifz) return; if(s.g!==g0){ g0=s.g; h+='<h4>'+E(s.g)+'</h4>'; } h+='<button data-hmsug="'+i+'">'+E(s.name)+(s.hz||s.sub?'<small>'+E(s.hz?Hifz.lengthOf(s.hz):s.sub)+'</small>':'')+'</button>'; });
    return h+'<h4>خطة من عندك</h4><button data-hm="new">تلاوة أو تسميع</button><button data-hm="newhz">حفظ</button></div>'; }

  // ---------- badges tied to real milestones ----------
  const BAD=[
    ['first','أول آية','سمّعتَ أول آية',()=>totals().seen>=1],
    ['fatiha','أم الكتاب','سمّعتَ الفاتحة كلها بلا خطأ',()=>allG(1)],
    ['mulk','المنجية','سمّعتَ سورة الملك كلها',()=>allSeen(67)],
    ['kahf','نور الجمعة','سمّعتَ سورة الكهف كلها',()=>allSeen(18)],
    ['yasin','يس','سمّعتَ سورة يس كلها',()=>allSeen(36)],
    ['baqara','البقرة','سمّعتَ سورة البقرة كلها',()=>allSeen(2)],
    ['amma','جزء عمّ','سمّعتَ جزء عمّ كله',()=>{ const [a,b]=range('juz',30,30); return b>=a&&L.slice(a,b+1).every(Boolean); }],
    ['page','صفحة متقنة','صفحة كاملة كل آياتها متقنة',()=>{ for(let p=1;p<=604;p++){ const a=C.D.pages[p]-1, b=(p<604?C.D.pages[p+1]:N+1)-2; let ok=true; for(let i=a;i<=b;i++) if(S.m[i]!=='g'){ ok=false; break; } if(ok) return true; } return false; }],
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
  const say=t=>{ const el=document.getElementById('hmToast'); if(!el) return; el.textContent=t; el.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>el.hidden=true,6000); };
  let bdT=0; function newBadges(){ if(t0||document.querySelector('dialog[open]')){ clearTimeout(bdT); bdT=setTimeout(newBadges,1500); return; }   /* never over the page while he recites (it covered the word he had asked to be reminded of), nor under the result, where he would not see it */ const got=new Set(S.bad||[]); const fresh=[]; for(const [id,nm,why,f] of BAD){ if(got.has(id)) continue; let ok=false; try{ ok=f(); }catch(e){} if(ok){ got.add(id); fresh.push([nm,why]); } }
    if(!fresh.length) return; S.bad=[...got]; save(); const t=document.getElementById('hmToast'); if(!t) return; t.innerHTML='<b>وسام جديد: '+E(fresh[0][0])+'</b><br>'+E(fresh[0][1])+'. بارك الله فيك.'; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true,5000); }

  // ---------- the little streak chip on the bar ----------
  function chip(){ const b=document.getElementById('hmBtn'); if(!b) return; const s=streak(), st=window.Hasad?Hasad.mark():''; b.innerHTML=Rmz.svg('rehal')+'<span>'+(st||'وِردي')+'</span>'+(s?'<em class="bd g" title="أيام متتالية">'+ARn(s)+'</em>':''); }

  // ---------- the panel ----------
  let tab='w';
  function open(t){ tab=t||'w'; SEC={}; ADDED=null; ED=null; if(window.Hasad) Hasad.reset(); render(); document.getElementById('hmD').showModal(); }
  function render(){ const b=document.getElementById('hmBody'); if(!b) return;
    document.querySelectorAll('#hmD .tabs button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.t===tab)));
    b.innerHTML=tab==='w'?wird():tab==='n'?activity():tab==='b'?badges():family(); b.classList.remove('one','hmF'); if(tab!=='b') fold(b); }
  // his rule (Dec 21): nothing to scroll. Each heading with what stands under it is one line that opens in place; an opened part stands alone
  // («رجوع» brings the others back). On the first tab today's wird is open from the start with the others listed under it.
  const SIC={'وِرد اليوم':'dawn','أورادي':'rehal','وِرد جديد':'plan','خطط جاهزة':'plan','ختمات القراءات':'khatma','ترتيب ختمات القراءات':'khatma','تنبيهات الوِرد':'bell','إتقانك':'target','إحصاءات':'gauge','المداومة':'steady','أداء الأسبوع':'harvest','السور':'index','نصيبك من المصحف':'mushaf','طلابي':'people','شارك حصادك الأسبوعي':'sharing'};
  let SEC={}; function fold(b){ let cur=null, n=0; for(const k of [...b.children]){ const h=k.tagName==='H3'?k:k.classList.contains('hmSer')?k.querySelector('h3'):null;
      if(h){ const nm=h.textContent.trim(); cur=document.createElement('details'); cur.className='hmSec'; cur.dataset.k=nm; const s=document.createElement('summary'); s.innerHTML=Rmz.svg(SIC[nm]||'star',null,22)+'<span>'+E(nm)+'</span>'; cur.append(s); b.insertBefore(cur,k); h.remove(); if(k!==h) cur.append(k); n++; }
      else if(cur) cur.append(k); }
    const L=[...b.querySelectorAll(':scope>.hmSec')], day=L[0]&&/^(وِرد اليوم|نصيبك من المصحف|طلابي)$/.test(L[0].dataset.k)?L[0]:null, want=SEC[tab]&&L.find(x=>x.dataset.k===SEC[tab]);
    const set=x=>{ L.forEach(y=>{ y.open=x?y===x:y===day; }); b.classList.toggle('one',!!x&&x!==day); SEC[tab]=x?x.dataset.k:''; };
    L.forEach(x=>{ x.firstChild.onclick=ev=>{ ev.preventDefault(); if(x===day){ x.open=!x.open; return; } set(x.open?null:x); }; }); set(want||null); }
  const wordAll=g=>g.every==='once'?(g.wn||0)+(g.dz?byWord(g,g.dz):0):0;
  function wird(){ let h='<div class="hmHadith">«أحبُّ الأعمالِ إلى اللهِ أدومُها وإن قلّ»<small>متفق عليه، من حديث عائشة رضي الله عنها</small></div>';
    { const day=todayCard(); h=(addedHTML()||backHTML())+(ADDED||curG()&&curG().bk||(day.match(/hmTdGo|hmTy/g)||[]).length>(innerHeight<700?0:3)?'':h)+day; } h+='<h3>خطط جاهزة</h3>'+plansHTML()+serCard();
    const cur=G.filter(g=>!g.arch&&!g.ser), HZ=window.Hifz?Hifz.list():[], OF=offs().length;
    if(cur.length||HZ.length||OF){ const rows=[]; h+='<h3>أورادي</h3>'; cur.forEach((g,i)=>{ let h=''; const pr=progress(g), rg=pgRange(g), fin=g.every==='once'&&!!rg&&(g.hi||0)>=rg[1], pct=fin?100:Math.floor(100*pr.done/(pr.n||1)), [a,b]=range(g.kind,g.from,g.to);
      h+='<div class="hmGoal'+(g.id===CUR?' on':'')+'"><button class="hmGo" data-hmgo="'+G.indexOf(g)+'"><b>'+E(g.name)+(g.id===CUR?' <em class="hmNow">مفتوحة الآن</em>':'')+'</b>'+(g.rot?'<span class="hmQ">الدور الآن: '+E(rotLab(g.rot.at))+' ('+ARn(rotNo(g))+' من '+ARn(rotOrder(g).length)+')</span>':g.riw?'<span class="hmQ">'+E(qLine(g))+'</span>':'')+'<span class="small">'+(VERB[g.verb]||'')+' '+E(rangeName(g))+'، '+EVERY[g.every]+(g.every==='once'&&g.due?'، حتى '+new Date(g.due*DAY).toLocaleDateString('ar-SA-u-nu-arab-ca-gregory',{day:'numeric',month:'long',timeZone:'UTC'}):'')+'</span>'
        +'<span class="hmBar"><i style="width:'+pct+'%"></i></span><span class="small">'+(fin||pct>=100&&!pr.pg?'تمّ بحمد الله ✓':pr.pg?'أنجزتَ '+ARn(pct)+'٪ ('+ARn(pr.done)+' من '+pgOf(pr.n)+')':'أنجزتَ '+ARn(pct)+'٪ ('+ARn(pr.done)+' من '+WN(pr.n,'آية','آيتين','آيات','آية')+')')+(wordAll(g)?' · سجَّلتَ منها بنفسك '+pgOf(wordAll(g)):'')+(g.rec?' · يعرض تلاوتك على '+E(SHEIKH[g.rec]||'الشيخ'):'')+'</span>'+(b>=a?strip(a,b):'')+'</button>'
        +edB(g.id,'ed','off')+(g.id===CUR?'<button data-hmcur="end">أغلق الوِرد</button>':'')+(fin?'<button data-hmre="'+g.id+'">أعدها</button>':'')+'</div>'; rows.push(h); });
      HZ.forEach(p=>{ rows.push('<div class="hmGoal"><button class="hmGo" data-hmhz="'+E(p.id)+'"><b>'+E(p.name)+'</b><span class="hmBar"><i style="width:'+p.pct+'%"></i></span><span class="small">خطة حفظ، '+(p.end?'أتممتَها بحمد الله ✓':'أنجزتَ '+ARn(p.pct)+'٪')+'</span></button>'+edB(E(p.id),'he','ho')+'</div>'); });
      const per=Math.max(2,Math.floor((innerHeight-230)/175)), np=Math.ceil(rows.length/per); GP=Math.max(0,Math.min(GP,np-1)); h+=rows.slice(GP*per,GP*per+per).join('');
      if(np>1) h+='<div class="hmOrdN"><button data-hmpg="-1"'+(GP?'':' disabled')+'>السابقة</button><span class="small">'+ARn(GP+1)+' من '+ARn(np)+'</span><button data-hmpg="1"'+(GP<np-1?'':' disabled')+'>التالية</button></div>'; if(OF) h+='<div class="hmRow"><button data-hm="offs">الملغاة ('+ARn(OF)+')</button></div>'; }
    if(!(window.Hasad&&Hasad.student())) h+=ntfHTML();
    return h; }
  function serCard(){ const E2=entries(); if(!E2.length) return '';
    let h='<div class="hmSer"><h3>ختمات القراءات</h3><div class="hmSk" role="group" aria-label="نوع الختمات">'+['tl','ts'].map(t=>'<button data-hmsk="'+t+'" aria-pressed="'+(ST===t)+'">'+Rmz.svg(TYI[t][0],TYI[t][1],20)+'ختمات '+TYN[t]+'</button>').join('')+'</div>';
    if(!SER||!SER.at){ const o=SER&&SER.off&&G.find(g=>g.ser&&g.sk===SER.off&&isOff(g)&&tyOf(g)===ST);
      if(o) return h+'<p>ألغيتَ '+E(serName(o))+'. '+(o.hi>0?'وبقي محفوظًا ما أتممتَه منها: '+pgN(o.hi)+'.':'')+'</p><div class="hmRow"><button class="main" data-hmback="'+o.id+'">أعِد الختمة</button><button data-hms="ord">ابدأ ختمة أخرى</button></div></div>';
      const done=G.filter(g=>g.ser&&g.done&&tyOf(g)===ST).length;
      if(SER&&!SER.at&&done) h+='<p>أتممتَ ختمات القراءات كلها، تقبّل الله منك. ويمكنك أن تبدأها من جديد.</p>';
      else h+='<p class="small">ختمة بعد ختمة، كل واحدة برواية: تبدأ برواة الشاطبية الأربعة عشر بترتيبها، ثم رواة الدرة الستة، فتتمّ القراءات العشر الصغرى في عشرين ختمة. ويضبط البرنامج الرواية في كل ختمة، ويحفظ صفحتها.</p><p class="small">'+RULE[ST]+'</p>';
      return h+'<div class="hmRow"><button class="main" data-hms="go">ابدأ الختمة رقم ١: برواية '+E((SER?entry(serList()[0]):E2[0]).lab)+'</button><button data-hms="ord">الترتيب والتخطي</button></div></div>'; }
    const g=serGoal(SER.at), e=entry(SER.at), r=pgRange(g), pr=progress(g), pct=Math.floor(100*pr.done/(pr.n||1)), n=serNext(SER.at), en=n&&entry(n);
    h+='<button class="hmGo hmSerC" data-hms="go"><b>'+E(serName(g))+'</b><span class="hmQ">'+E(qTail(g))+'</span>'
      +'<span class="hmBar"><i style="width:'+pct+'%"></i></span><span class="small">'+(g.pos||pr.done?'حُسبت لك '+ARn(pr.done)+' من '+pgOf(pr.n)+'، أنجزتَ '+ARn(pct)+'٪':'لم تبدأ هذه الختمة بعد')+(wordAll(g)?'، سجَّلتَ منها بنفسك '+pgOf(wordAll(g)):'')+'</span>'
      +'<span class="small">'+(en?'التالية: الختمة رقم '+ARn(serNo(n))+' برواية '+E(en.lab)+(grp(en)!==grp(e)?'، من طرق '+grp(en):''):'وهذه آخر ختمات القراءات')+'</span></button>';
    const L=serList(), done=G.filter(x=>x.ser&&x.done&&tyOf(x)===ST);
    h+='<div class="hmSerL">'+L.map((k,i)=>{ const d=done.some(x=>x.sk===k), c=k===SER.at; return '<span class="'+(d?'d':c?'c':'')+'" title="'+E(entry(k).lab)+'">'+ARn(i+1)+'</span>'; }).join('')+'</div>';
    if(r&&(g.hi||0)>=r[1]) return h+'<div class="hmRow"><button class="main" data-hmcur="next">'+(en?'ابدأ الختمة رقم '+ARn(serNo(n)):'أتممتُها')+'</button><button data-hms="go">افتح صفحتها</button></div></div>';
    return h+'<div class="hmRow"><button class="main" data-hms="go">'+(ST==='tl'?(g.pos?'تابع التلاوة':'ابدأ التلاوة'):g.pos?'تابع التسميع':'ابدأ التسميع')+'</button>'+(g.id===CUR?'<button data-hmcur="end">أغلق الختمة</button>':'')+'<button data-hms="ord">الترتيب والتخطي</button><button data-hmed="'+g.id+'">تعديل أو إلغاء</button></div></div>'; }
  function serOrder(){ const B=document.getElementById('hmBody'), PG=innerHeight<700?5:innerWidth<375?7:10; let pg=0; B.classList.remove('one'); B.classList.add('hmF'); const ord=SER?SER.order.slice():entries().map(e=>e.k); const sk=Object.assign({},SER?SER.skip:{});
    entries().forEach(e=>{ if(!ord.includes(e.k)) ord.push(e.k); });
    const draw=()=>{ let n=0; const np=Math.ceil(ord.length/PG); pg=Math.max(0,Math.min(pg,np-1));   // ten to a page (seven on a narrow phone), the page follows the khatma that is moved
      B.innerHTML='<h3>ترتيب ختمات '+TYN[ST]+'</h3><p class="small">رتّبها كما تحب، واترك ما لا تريده الآن، واختر ما تبدأ منه.</p><div class="hmOrd">'+ord.map((k,i)=>{ const e=entry(k); if(!e) return ''; const on=!sk[k]; if(on) n++; if(Math.floor(i/PG)!==pg) return ''; const [rw,im]=e.lab.split(/ (?=عن )/);
        return '<div class="hmOrdR'+(on?'':' off')+'"><b>'+(on?ARn(n):'—')+'</b><span>'+E(rw)+'<small>'+E((im?im+' · ':'')+grp(e))+'</small></span><button data-o="up" data-i="'+i+'" aria-label="قدّمها">▲</button><button data-o="dn" data-i="'+i+'" aria-label="أخّرها">▼</button><label><input type="checkbox" data-o="sk" data-i="'+i+'"'+(on?'':' checked')+'> اتركها</label>'+(on?'<button class="st" data-o="st" data-i="'+i+'">ابدأ منها</button>':'<i class="st"></i>')+'</div>'; }).join('')+'</div>'
        +(np>1?'<div class="hmOrdN"><button data-o="pg" data-i="-1"'+(pg?'':' disabled')+'>السابقة</button><span class="small">'+ARn(pg*PG+1)+' إلى '+ARn(Math.min(ord.length,pg*PG+PG))+' من '+ARn(ord.length)+'</span><button data-o="pg" data-i="1"'+(pg<np-1?'':' disabled')+'>التالية</button></div>':'')
        +'<div class="hmRow"><button class="main" data-o="save">احفظ الترتيب</button><button data-o="def">الترتيب الأصلي</button><button data-hm="back">رجوع</button></div>'; };
    B.onclick=ev=>{ const x=ev.target.closest('[data-o]'); if(!x) return; const o=x.dataset.o, i=+x.dataset.i;
      if(o==='pg'){ pg+=i; draw(); }
      else if(o==='up'&&i>0){ [ord[i-1],ord[i]]=[ord[i],ord[i-1]]; pg=Math.floor((i-1)/PG); draw(); }
      else if(o==='dn'&&i<ord.length-1){ [ord[i+1],ord[i]]=[ord[i],ord[i+1]]; pg=Math.floor((i+1)/PG); draw(); }
      else if(o==='sk'){ if(x.checked) sk[ord[i]]=1; else delete sk[ord[i]]; draw(); }
      else if(o==='def'){ ord.splice(0,ord.length,...entries().map(e=>e.k)); for(const k in sk) delete sk[k]; pg=0; draw(); }
      else if(o==='save'&&ord.every(k=>sk[k])) Say('أبقِ ختمة واحدة على الأقل.');
      else if(o==='save'||o==='st'){ const at=o==='st'?ord[i]:(SER&&SER.at&&!sk[SER.at]?SER.at:(ord.find(k=>!sk[k])||'')); SER=Object.assign({},SER,{order:ord.slice(),skip:sk,at:SER?SER.at:''}); saveS(); B.onclick=null;
        if(o==='st'){ serStart(at); } else { if(SER.at&&sk[SER.at]) { SER.at=at; saveS(); } tab='w'; render(); } } };
    draw(); }
  function form(g){ if(ED&&ED.g.ser) return serForm(g); g=g||{name:'',verb:'qr',kind:'surah',from:1,to:1,every:'once',due:today()+30};
    const opt=(n,sel,lab)=>'<option value="'+n+'"'+(n==sel?' selected':'')+'>'+lab+'</option>';
    const list=k=>k==='surah'?C.D.names.map((n,i)=>opt(i+1,null,ARn(i+1)+'. '+n)).join(''):Array.from({length:k==='juz'?30:60},(_,i)=>opt(i+1,null,(k==='juz'?'الجزء ':'الحزب ')+ARn(i+1))).join('');
    let h='<h3>'+(ED?'تعديل الوِرد':'وِرد جديد')+'</h3><div class="hmForm'+(ED?' hmEdF':'')+'"><label class="w2">اسم الوِرد<input id="fName" value="'+E(g.name)+'" placeholder="مثلًا: عهدي مع الله"></label>'
      +'<label>نيتي<select id="fVerb">'+opt('qr',g.verb,'تلاوة من المصحف')+opt('rj',g.verb,'تسميع ما حفظتُ')+opt('hfz',g.verb,'حفظ جديد، ثم تسميعه')+'</select></label>'
      +'<label>المقدار<select id="fKind">'+opt('surah',g.kind,'سورة')+opt('juz',g.kind,'جزء')+opt('hizb',g.kind,'حزب')+opt('all',g.kind,'القرآن كله')+'</select></label>'
      +'<div class="hmRow" id="fRange"><label>من<select id="fFrom">'+list(g.kind)+'</select></label><label>إلى<select id="fTo">'+list(g.kind)+'</select></label></div>'
      +qForm(g.riw==null?(RW()?RW().cur():'hafs'):g.riw,g.wajh||{},g)
      +'<label>التكرار<select id="fEvery">'+Object.entries(EVERY).map(([k,v])=>opt(k,g.every,v)).join('')+'</select></label>'
      +'<label id="fDueL">أُتمّه قبل'+ArDate('fDue',dkey(g.due||today()+30),dkey(today()))+'</label>'+(ED?edRows(g):'')
      +'<div class="hmPlan" id="fPlan"></div><div class="hmRow"><button class="main" data-hm="save">'+(ED?'احفظ التعديل':'احفظ الوِرد')+'</button><button data-hm="back">رجوع</button>'+(ED?'<button class="hmOff" data-hmoff="'+ED.g.id+'">ألغِ الوِرد</button>':'')+'</div></div>';
    return h; }
  function qForm(k,w,g){ const r=RW(); if(!r) return ''; const rot=g&&g.rot, im=rot?'':(r.IM.find(x=>x[1].includes(k))||r.IM[4])[0];
    let h='<fieldset class="hmQF"><legend>القراءة التي تختم بها</legend><label>القراءة<select id="fImam"><option value="rot"'+(rot?' selected':'')+'>جديدة كل مرة</option>'+r.IM.map(([nm])=>'<option'+(nm===im?' selected':'')+'>'+nm+'</option>').join('')+'</select></label>';
    if(rot) return h+'<label>الدور الآن<select id="fRiw">'+rotOrder(g).map(x=>'<option value="'+x+'"'+(x===rot.at?' selected':'')+'>'+E(entry(x).lab)+'</option>').join('')+'</select></label></fieldset>';
    const ks=(r.IM.find(x=>x[0]===im)||r.IM[4])[1];
    h+='<label>الرواية<select id="fRiw">'+ks.map(x=>'<option value="'+x+'"'+(x===k?' selected':'')+'>'+E(x==='khalaf_al_ashir'?'إسحاق وإدريس':r.SN[x])+'</option>').join('')+'</select></label>';
    const W=window.RiwX&&RiwX.rowsOf(k,w); if(!W||!W.some(x=>x[0]==='tariq')) /* one «الطريق», not two */ h+='<label>الطريق<select id="fTq"><option>'+E(tqName(k,w).replace('من طريق ',''))+'</option>'+'<option disabled>طيبة النشر (ما دُعم منها في الأوجه أدناه)</option></select></label>';
    if(W) h+=W.map(([id,title,,opts,fl])=>'<label>'+E(title)+'<select class="fWj" data-wi="'+id+'">'+(fl&&fl.one?[]:[['','كل الأوجه']]).concat(opts.map(o=>[o[0],o[1]])).map(([v,l])=>'<option value="'+v+'"'+((w[id]||'')===v?' selected':'')+'>'+E(l)+'</option>').join('')+'</select></label>').join('');
    return h+'</fieldset>'; }
  function readForm(){ const v=id=>document.getElementById(id).value; if(ED&&ED.g.ser) return Object.assign({},ED.g,{due:Math.max(today(),Math.floor(new Date(v('fDue')).getTime()/DAY)||ED.due)}); const kind=v('fKind'); let from=+v('fFrom')||1, to=+v('fTo')||from; if(to<from) [from,to]=[to,from];
    const due=Math.max(today(),Math.floor(new Date(v('fDue')).getTime()/DAY)||today()+30);
    const rot=document.getElementById('fImam')&&v('fImam')==='rot'&&entry(v('fRiw'))?v('fRiw'):'', riw=rot?entry(rot).riw:document.getElementById('fRiw')?v('fRiw'):null, wajh={}; document.querySelectorAll('#hmBody .fWj').forEach(x=>{ if(x.value) wajh[x.dataset.wi]=x.value; });
    const rec0=document.getElementById('hmBody').dataset.pre; const g={id:Math.random().toString(36).slice(2,9),...(rec0?{rec:rec0}:{}),name:v('fName').trim(),verb:v('fVerb'),ty:v('fVerb')==='qr'?'tl':'ts',kind,from,to,every:v('fEvery'),due,start:today()}; if(riw){ g.riw=riw; if(!rot) g.wajh=wajh; } if(rot){ g.rot={at:rot,dn:{}}; g.sk=rot; }
    if(!g.name) g.name=rot?autoN(g):riw&&RW()?(kind==='all'?'ختمة ':'وِرد ')+(riw==='khalaf_al_ashir'?'خلف العاشر':'برواية '+RW().SN[riw]):'وِردي'; return g; }
  function wireForm(pre){ const B=document.getElementById('hmBody'); B.classList.remove('one'); B.classList.add('hmF'); B.innerHTML=form(pre); B.scrollTop=0; if(ED&&ED.g.ser){ B.dataset.pre=''; edWire(); return; }
    if(pre){ document.getElementById('fFrom').value=pre.from; document.getElementById('fTo').value=pre.to; }
    const upd=()=>{ const g=readForm(); document.getElementById('fRange').hidden=g.kind==='all'; document.getElementById('fDueL').hidden=g.every!=='once'; if(ED){ edUpd(g); return; } const p=plan(g); document.getElementById('fPlan').textContent=p?'خطتك: '+p.txt:''; };
    const reQ=(k,rot)=>{ const keep=readForm(), nm=document.getElementById('fName').value; delete keep.rot; delete keep.sk; keep.riw=k; keep.wajh={}; if(rot!=null){ keep.rot={at:rot||rotOrder(keep)[0],dn:{}}; rotTo(keep,keep.rot.at); if(keep.every==='once') keep.every='day'; } wireForm(keep); if(!ED||ED.nmT) document.getElementById('fName').value=nm; };
    const fi=document.getElementById('fImam'); if(fi) fi.onchange=()=>{ const r=RW(); if(fi.value==='rot'){ reQ('',ED&&ED.g.rot?ED.g.rot.at:''); return; } reQ((r.IM.find(x=>x[0]===fi.value)||r.IM[4])[1].slice(-1)[0]); };
    const fr=document.getElementById('fRiw'); if(fr) fr.onchange=()=>fi.value==='rot'?reQ('',fr.value):reQ(fr.value);
    const ft=document.querySelector('#hmBody .fWj[data-wi="tariq"]'); if(ft) ft.onchange=()=>{ const keep=readForm(), nm=document.getElementById('fName').value; keep.wajh={tariq:ft.value}; wireForm(keep); if(!ED||ED.nmT) document.getElementById('fName').value=nm; };
    document.getElementById('fKind').onchange=()=>{ const k=document.getElementById('fKind').value, keep=readForm(); keep.kind=k; keep.from=1; keep.to=1; const nm=document.getElementById('fName').value; wireForm(keep); if(!ED||ED.nmT) document.getElementById('fName').value=nm; };
    ['fFrom','fTo','fEvery','fDue','fVerb'].forEach(id=>document.getElementById(id).onchange=upd); { const fe=document.getElementById('fEvery'); fe.onchange=()=>{ if(fe.value==='once'&&fi&&fi.value==='rot') reQ(readForm().riw); else upd(); }; } { const F=document.getElementById('fFrom'), O=document.getElementById('fTo'); F.onchange=()=>{ if(+O.value<+F.value) O.value=F.value; upd(); }; } if(ED) edWire(upd); upd();
    B.dataset.pre=pre&&pre.rec?pre.rec:''; }
  // ---------- a wird or khatma changed, cancelled and brought back (his ask of Dec 31 2026: «عاوز اعمل تعديل على الورد في ختمة، عاوز مثلا ألغيها») ----------
  // Cancelled: g.arch holds the day. It leaves the day's wird, the bar and the reminders; what was read and its place stay in it, and coming back its end is moved on by the days it was away
  const isOff=g=>typeof g.arch==='number'&&g.arch>1e4&&!g.done;
  const offs=()=>G.filter(isOff).map(g=>({id:g.id,name:wName(g),off:g.arch,at:g.every==='once'&&g.hi>0&&pgRange(g)&&g.hi>=pgRange(g)[0]?g.hi+1:0})).concat(window.Hifz&&Hifz.gone?Hifz.gone().map(p=>({id:p.id,name:p.name,off:Math.floor(Date.parse(p.off)/DAY)})):[]).sort((x,y)=>y.off-x.off);
  function cancel(g){ const cur=g.id===CUR; g.arch=today(); if(g.ser) inT(tyOf(g),()=>{ if(SER&&SER.at===g.sk){ SER.at=''; SER.off=g.sk; saveS(); } });
    const old=G.filter(isOff).sort((x,y)=>y.arch-x.arch).slice(30); if(old.length) G=G.filter(x=>!old.includes(x)); if(cur) setCur(''); saveG(); bar(); ADDED={off:g.id,cur,name:wName(g)}; }
  function back(g){ const n=Math.max(0,today()-g.arch); delete g.arch; if(n&&g.every==='once'){ g.start=(g.start||today()-n)+n; if(g.due) g.due+=n; } if(g.ser) inT(tyOf(g),()=>{ if(SER&&!SER.at){ SER.at=g.sk; delete SER.off; saveS(); } }); saveG(); bar(); }
  const askOff=(t,f)=>Ask(t+(f?' يبقى ما قرأتَه محفوظًا، وتعيدها متى شئت.':' يبقى ما قرأتَه محفوظًا، وتعيده متى شئت.'),{yes:f?'نعم، ألغِها':'نعم، ألغِه',red:1});
  const top=()=>{ const b=$('hmBody'); if(b) b.scrollTop=0; const d=$('hmD'); if(d) d.scrollTop=0; };
  function hzOff(p,gone){ if(!gone) Hifz.off(p.id); if(!$('hmD').open) open('w'); tab='w'; SEC={}; ADDED={hzOff:p.id,name:p.name}; render(); top(); }
  const edB=(id,ed,off)=>'<span class="hmEdB"><button data-hm'+ed+'="'+id+'">تعديل</button><button data-hm'+off+'="'+id+'">إلغاء</button></span>';
  let OP=0; function offList(){ const B=$('hmBody'), L=offs(); if(!L.length){ render(); return; } const PG=Math.max(4,Math.min(9,Math.floor((innerHeight-250)/58))), np=Math.ceil(L.length/PG); OP=Math.max(0,Math.min(OP,np-1)); B.classList.remove('one'); B.classList.add('hmF');
    B.innerHTML='<h3>الأوراد الملغاة</h3><div class="hmOrd">'+L.slice(OP*PG,OP*PG+PG).map(o=>'<div class="hmOffR"><span>'+E(o.name)+'<small>أُلغي في '+dayA(o.off)+(o.at?'، عند صفحة '+ARn(o.at):'')+'</small></span><button data-hmback="'+E(o.id)+'">أعِده</button></div>').join('')+'</div>'
      +(np>1?'<div class="hmOrdN"><button data-hmogp="-1"'+(OP?'':' disabled')+'>السابقة</button><span class="small">'+ARn(OP+1)+' من '+ARn(np)+'</span><button data-hmogp="1"'+(OP<np-1?'':' disabled')+'>التالية</button></div>':'')+'<div class="hmRow"><button data-hm="back">رجوع</button></div>'; }
  const dayA=n=>new Date(n*DAY).toLocaleDateString('ar-EG-u-nu-arab-ca-gregory',{day:'numeric',month:'long',timeZone:'UTC'});
  // his word taken: the line above says what was written, with «تراجع» beside it
  function mark(g,to,part){ const d=dz(g), b=range(g.kind,g.from,g.to)[1], was=d.sd==null?null:d.sd; if(to!=null) to=Math.min(to,b); setWord(g,to); const n=byWord(g,g.dz); ADDED={sd:g.id,was,part:to==null||part,txt:to==null?'مُحي ما سجَّلتَه من «'+wName(g)+'».':'سُجِّل لك من «'+wName(g)+'»: '+(n?pgN(n):'بعض صفحة')+'.'}; ED=null; tab='w'; SEC={}; render(); top(); }
  // how far he reached: the page, then the ayah on it (the last one unless he says another), numbered as in that riwaya
  let PT=null; const ayIn=(g,a)=>C.numIn&&g.riw?C.numIn(g.riw,a.s,a.a):a.a;
  function partForm(g){ const d=dz(g), T=todayOf(g), B=$('hmBody'); if(!d||!T) return; const w0=wFrom(g,d), b=range(g.kind,g.from,g.to)[1]; PT={g,w0,b,to:d.sd!=null?d.sd:Math.min(b,pgA(T.nx)[1])}; PT.p=pgI(PT.to); const tl=tyOf(g)==='tl', has=d.sd!=null; B.classList.remove('one'); B.classList.add('hmF');
    B.innerHTML='<h3>'+(tl?'قرأتُ بعضه':'سمَّعتُ بعضه')+'</h3><div class="hmForm hmEdF hmPt"><p class="hmSN"><b>'+E(wName(g))+'</b>'+E(qShort(g))+'</p><div class="w2 hmPtP"><span>وصلتُ إلى صفحة</span><button data-hmpp="-1" aria-label="السابقة">−</button><input id="ptP" type="text" inputmode="numeric" maxlength="3" aria-label="وصلتُ إلى صفحة"><button data-hmpp="1" aria-label="التالية">+</button></div><label class="w2">إلى الآية<select id="ptA"></select></label><div class="hmPlan" id="ptS"></div><div class="hmRow"><button class="main" data-hm="ptsave">سجِّل</button><button data-hm="back">رجوع</button>'+(has?'<button class="hmOff" data-hm="ptdel">امحُ ما سجَّلتُه</button>':'')+'</div></div>';
    $('ptP').onfocus=()=>$('ptP').select(); $('ptP').onchange=()=>partGo(+String($('ptP').value).replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g,'')||PT.p); $('ptA').onchange=()=>{ PT.to=+$('ptA').value; partSay(); }; partGo(PT.p,PT.to); top();
    if(C.adGet&&g.riw&&g.riw!=='hafs') C.adGet().then(()=>{ if(PT&&PT.g===g&&$('ptA')) partGo(PT.p,PT.to); }); }
  function partGo(p,to){ if(!PT||!$('ptA')) return; p=PT.p=Math.max(pgI(PT.w0),Math.min(pgI(PT.b),p)); const [x,y]=pgA(p), a=Math.max(x,PT.w0), z=Math.min(y,PT.b), many=C.ayat[a].s!==C.ayat[z].s; PT.to=to>=a&&to<=z?to:z; $('ptP').value=ARn(p); let h=''; for(let i=a;i<=z;i++){ const A=C.ayat[i]; h+='<option value="'+i+'"'+(i===PT.to?' selected':'')+'>'+(many?E(C.D.names[A.s-1])+' ':'')+ARn(ayIn(PT.g,A))+(i===z?' (آخر الصفحة)':'')+'</option>'; } $('ptA').innerHTML=h; partSay(); }
  function partSay(){ const p0=pgI(PT.w0), p=pgI(PT.to), end=PT.to>=Math.min(pgA(p)[1],PT.b), n=p-p0+(end?1:0); $('ptS').textContent='يُسجَّل لك: '+(n?pgN(n)+(end?'':' وبعض صفحة'):'بعض صفحة')+'، '+(p0===p?'في صفحة '+ARn(p):fromTo(p0,p))+'.'; }
  // ED: the wird in the form. g the wird itself, pl0 and due0 what the form opened with; nmT, plT: he wrote the name or the page himself
  let ED=null; const placeOf=g=>{ const r=pgRange(g); return r?Math.max(r[0],Math.min(r[1],(g.hi!=null?g.hi:g.pos?g.pos-1:0)+1)):1; };
  function edit(g){ if(!pgRange(g)) return; if(g.ser) track(tyOf(g)); todayOf(g); const pl=placeOf(g), left=pgRange(g)[1]-pl+1; ED={g,pl0:pl,pl,off:NT.off[g.id]?1:0,due:g.every==='once'&&!(g.due>=today())?today()+Math.ceil(left/pace(g))-1:g.due||today()+30}; wireForm(Object.assign({},g,{due:ED.due})); top(); }
  const sameP=g=>{ const o=ED.g; return g.kind===o.kind&&(g.kind==='all'||g.from===o.from&&(g.to||g.from)===(o.to||o.from)); }, rk=g=>g.rot?g.rot.at:'', sameD=g=>sameP(g)&&g.every===ED.g.every&&tyOf(g)===tyOf(ED.g)&&rk(g)===rk(ED.g);
  // what is still to be shared out over the days: when only the amount changes, today's share goes on from where the day began
  const restOf=g=>{ const r=pgRange(g), d=ED.g.dz; return !r?1:Math.max(1,r[1]-(sameD(g)&&ED.pl===ED.pl0&&d&&d.k===pkey(g)?d.p0:ED.pl-1)); };
  const edRows=()=>'<label id="fPlL">أتابع من صفحة<input id="fPl" type="text" inputmode="numeric" maxlength="3"></label><label id="fPerL">المقدار كل يوم<select id="fPer"></select></label><label class="hmNtL"><input type="checkbox" id="fNt"'+(ED.off?'':' checked')+'>نبِّهني إليه كل يوم</label>';
  function serForm(g){ return '<h3>تعديل الختمة</h3><div class="hmForm"><p class="hmSN"><b>'+E(serName(g))+'</b>'+E(qTail(g))+'</p><label class="w2" id="fDueL">أُتمّها قبل'+ArDate('fDue',dkey(ED.due),dkey(today()))+'</label>'+edRows()+'<div class="hmPlan" id="fPlan"></div><div class="hmRow"><button class="main" data-hm="save">احفظ التعديل</button><button data-hm="back">رجوع</button><button class="hmOff" data-hmoff="'+g.id+'">ألغِ الختمة</button></div><div class="hmRow"><button data-hms="ord">غيِّر الرواية أو الترتيب</button></div></div>'; }
  const PERS=[1,2,3,4,5,6,7,8,9,10,12,15,20,25,30,40,50,60];
  const autoN=g=>{ if(g.rot) return rangeName(g)+' '+EVERY[g.every]; const all=g.kind==='all', R=RW(), rw=g.riw&&R?(g.riw==='khalaf_al_ashir'?'خلف العاشر':'برواية '+R.SN[g.riw]):''; return g.rec||ED&&ED.g.rec?'اعرض تلاوتك: '+rangeName(g):tyOf(g)==='tl'?(all?'ختمة'+(rw?' '+rw:''):'تلاوة '+rangeName(g)):(g.verb==='hfz'?'حفظ ':'تسميع ')+(all?'القرآن كله':rangeName(g)); };
  const madeN=g=>/^سورة (الكهف كل جمعة|الملك كل ليلة)$/.test(g.name)||SUG.some(s=>s.name===g.name||'اعرض تلاوتك: '+s.name===g.name)||g.name===autoN(g)||/^(ختمة|وِرد) (برواية \S+( \S+)?|خلف العاشر)$/.test(g.name);
  function edUpd(g){ const once=g.every==='once', r=pgRange(g), pi=$('fPl'), o=ED.g; if(!r) return;
    if(!g.ser&&ED.rng!==(ED.rng=[g.kind,g.from,g.to].join())){ const r0=pgRange(o); ED.plT=0; ED.pl=sameP(g)?ED.pl0:r0&&r[0]>=r0[0]&&ED.pl0>=r[0]&&ED.pl0<=r[1]?ED.pl0:r[0]; }
    ED.pl=Math.max(r[0],Math.min(r[1],ED.pl)); pi.value=ARn(ED.pl); for(const i of ['fPlL','fPerL']) $(i).hidden=!once;
    const days=Math.max(1,g.due-today()+1), rest=restOf(g), per=rest/days, v=per<1?0:Math.ceil(per-1e-9), P=PERS.filter(x=>x<=rest); if(!P.includes(v)) P.push(v); P.sort((x,y)=>x-y);
    $('fPer').innerHTML=P.map(n=>'<option value="'+n+'"'+(n===v?' selected':'')+'>'+(n?pgN(n)+(n===20?' (جزء)':n===10?' (حزب)':''):'أقل من صفحة')+'</option>').join('');
    const p=once?plan(g,r[1]-ED.pl+1,rest):plan(g); $('fPlan').textContent=p?'خطتك: '+p.txt+(g.ser&&g.due!==ED.due?' والختمات التالية بالمقدار نفسه.':''):'';
    // a name the program made says the length or the riwaya: when these change it follows, unless he wrote his own
    if(!g.ser&&!ED.nmT&&madeN(o)){ const riw=g.riw===o.riw||!/برواية|خلف العاشر/.test(o.name); $('fName').value=sameD(g)&&(g.due===ED.due||o.rec||!once||/برواية|خلف العاشر/.test(o.name)||o.name===autoN(o))&&riw?o.name:autoN(g); } }
  function edWire(upd){ const go=upd||(()=>edUpd(readForm())), num=s=>+String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'')||0, day=n=>{ const i=$('fDue'); i.value=dkey(n); i.dispatchEvent(new Event('input',{bubbles:true})); };
    $('fPl').onfocus=()=>$('fPl').select(); $('fPl').onchange=()=>{ const n=num($('fPl').value); if(n) ED.pl=n; go(); };
    $('fPer').onchange=()=>{ const n=+$('fPer').value; if(n) day(today()+Math.ceil(restOf(readForm())/n)-1); go(); };
    $('fNt').onchange=()=>{ ED.off=$('fNt').checked?0:1; }; $('fDue').onchange=go; const nm=$('fName'); if(nm) nm.oninput=()=>{ ED.nmT=1; }; if(!upd) go(); }
  function saveEd(){ const n=readForm(), g=G.find(x=>x.id===ED.g.id); if(!g){ ED=null; render(); return; } { const x=$('fPl'); if(x) x.onchange(); } const same=sameD(n), pl=ED.pl, moved=pl!==ED.pl0, due=n.due!==g.due, done=g.rot&&g.dz&&whole(g,g.dz);
    if(g.ser){ if(n.due!==ED.due) inT(tyOf(g),()=>{ if(SER){ SER.per=Math.max(1,Math.ceil(restOf(n)/(n.due-today()+1)-1e-9)); saveS(); } }); g.due=n.due; }
    else { for(const k of ['name','verb','ty','kind','from','to','every','due']) g[k]=n[k]; if(n.riw){ g.riw=n.riw; g.wajh=n.wajh; }
      if(n.rot){ const R=g.rot||{dn:{}}; if(!same&&g.dz&&g.rot&&done) R.dn[R.at]=1; g.rot=R; if(!same) delete R.dn[n.rot.at]; rotTo(g,n.rot.at); if(!same&&g.every==='fri') g.start=Math.min(today(),Math.max(g.start||0,lastFri(today()))); } else { delete g.rot; delete g.sk; } }
    if(!same||moved&&g.every==='once'){ if(!same) delete g.wn; else if(wordAll(g)) g.wn=Math.min(wordAll(g),Math.max(0,pl-pgRange(g)[0])); for(const k of ['hi','dz','pos','posK','fin']) delete g[k]; if(g.every==='once'){ const r=pgRange(g); g.hi=pl-1; g.since=today(); if(r&&pl>r[0]){ g.pos=pl; g.posK=pkey(g); g.fin=0; } } }
    else if(due&&g.every==='once'&&g.dz&&g.dz.k===pkey(g)) g.dz.t=share(g,g.dz.p0);
    if(ED.off) NT.off[g.id]=1; else delete NT.off[g.id]; saveN(); saveG(); ED=null; tab='w'; SEC={}; bar(); render(); top(); Say('حُفظ التعديل.'); }
  function activity(){ const T=totals(), s=streak(), t=today(); const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    let h=window.Hasad?Hasad.html():''; h+='<h3>المداومة</h3><div class="hmStreak"><div class="hmFire"><b>'+ARn(s)+'</b><span>'+(s===1?'يوم':s===2?'يومان متتاليان':!s||(s%100>=3&&s%100<=10)?'أيام متتالية':s%100>=11?'يومًا متتاليًا':'يوم متتالٍ')+'</span></div><div class="hmWeek">';
    for(let k=6;k>=0;k--){ const n=t-k, on=active(n); h+='<span class="'+(on?'on':'')+(k===0?' now':'')+'"><i>'+(on?'✓':'')+'</i>'+WD[new Date(n*DAY).getUTCDay()]+'</span>'; }
    h+='</div><div class="small">أطول مداومة: '+(Math.max(S.best||0,s)?WN(Math.max(S.best||0,s),'يوم واحد','يومان','أيام','يومًا'):'لم تبدأ بعد')+'</div></div>';
    // heat map: last 18 weeks, one column per week
    const W=18, end=t; let start=end-W*7+1; start-=(new Date(start*DAY).getUTCDay()-6+7)%7; let mx=1; for(let n=start;n<=end;n++){ const d=S.d[n]; if(d) mx=Math.max(mx,d.a); }
    h+='<div class="small">سجلّ الأيام</div><div class="hmHeat">'; for(let w=0;w<W+1;w++){ h+='<div>'; for(let r=0;r<7;r++){ const n=start+w*7+r; if(n>end){ h+='<i class="x"></i>'; continue; } const d=S.d[n], v=d?d.a/mx:0; h+='<i title="'+dkey(n)+'" style="background:'+(v?'rgba(47,150,90,'+(0.25+0.75*v).toFixed(2)+')':'#edf2ee')+'"></i>'; } h+='</div>'; } h+='</div>';
    h+='<h3>إحصاءات</h3><div class="hmStats">'
      +'<div><b>'+hm(T.t)+'</b><span>وقتك مع القرآن</span></div>'
      +'<div><b>'+ARn(T.days)+'</b><span>الأيام التي قرأتَ فيها</span></div>'
      +'<div><b>'+ARn((S.bad||[]).length)+'</b><span>أوسمتك</span></div>'
      +'<div><b>'+ARn(T.l)+'</b><span>الحروف التي قرأتَها</span></div></div>';
    h+='<div class="hmHadith">«من قرأ حرفًا من كتاب الله فله به حسنة، والحسنة بعشر أمثالها»<small>سنن الترمذي (٢٩١٠)، وقال: حسن صحيح غريب من هذا الوجه</small></div>';
    h+='<h3>إتقانك</h3><div class="hmLeg"><span><i style="background:'+COL.g+'"></i>متقن '+ARn(T.m.g)+'</span><span><i style="background:'+COL.y+'"></i>للمراجعة '+ARn(T.m.y)+'</span><span><i style="background:'+COL.o+'"></i>خطأ واحد '+ARn(T.m.o)+'</span><span><i style="background:'+COL.r+'"></i>أكثر من خطأ '+ARn(T.m.r)+'</span></div><div class="small">ألوان كل سورة وجزء وحزب تراها في الفهرس.</div><div class="hmRow"><button class="main" data-hmerr="1">اعرض أخطائي</button></div>';
    return h; }
  function badges(){ const got=new Set(S.bad||[]); return '<p class="small">تُمنح الأوسمة على أعمال حقيقية في التسميع.</p><div class="hmBadges">'+BAD.map(([id,nm,why])=>'<div class="'+(got.has(id)?'on':'')+'"><i>'+Rmz.svg('medal',null,30)+'</i><b>'+E(nm)+'</b><small>'+E(why)+'</small></div>').join('')+'</div>'; }
  function family(){ const T=totals(), s=streak(); let wk=0, wa=0; for(let k=0;k<7;k++){ const d=S.d[today()-k]; if(d){ wk+=d.t; wa+=d.a; } }
    const long=n=>{ const h=Math.floor(n/3600), m=Math.floor(n%3600/60); return [h?WN(h,'ساعة واحدة','ساعتين','ساعات','ساعة'):'',m?WN(m,'دقيقة واحدة','دقيقتين','دقائق','دقيقة'):''].filter(Boolean).join(' و'); };
    const msg='حصاد أسبوعي مع القرآن: '+(wa?'قرأتُ '+WN(wa,'آية واحدة','آيتين','آيات','آية')+(wk>=60?' في '+long(wk):''):'لم أقرأ هذا الأسبوع بعد')+(s?'، ومداومتي '+WN(s,'يوم واحد','يومان','أيام','يومًا'):'')+'. «خيركم من تعلّم القرآن وعلّمه». شاركوني وِردكم.';
    return (window.Hasad?'<h3>طلابي</h3>'+Hasad.students():'')+'<h3>شارك حصادك الأسبوعي</h3><p>شارك أسرتك أو حلقتك حصادك الأسبوعي. تُرسَل الرسالة من هاتفك، ولا يُرفع شيء من تلاوتك.</p><div class="hmMsg">'+E(msg)+'</div><div class="hmRow"><button class="main" data-hm="share">شارك الحصاد</button><button data-hm="copy">انسخ الرسالة</button></div>'; }
  function ics(){ const t=(document.getElementById('hmTime').value||'20:00').replace(':',''); try{ localStorage.setItem('mus.remT',document.getElementById('hmTime').value); }catch(e){}
    const d=new Date(); const ds=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
    const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//musahhih//ar','BEGIN:VEVENT','UID:wird-'+Date.now()+'@musahhih','DTSTAMP:'+ds+'T000000Z','DTSTART:'+ds+'T'+t+'00','DURATION:PT20M','RRULE:FREQ=DAILY','SUMMARY:وِردي من القرآن','DESCRIPTION:افتح مصحِّح التلاوة: https://ahmedelshewi.github.io/wahy-quran/musahhih/','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:حان وقت وِردك','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'})); a.download='wird.ics'; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),1000); }

  function startGoal(g){ const [a]=range(g.kind,g.from,g.to); if(a<0) return; if(g.rot){ dz(g); keepPlace(g); } if(g.rec) try{ C.Cmp.setRec(g.rec); }catch(e){}
    const r=RW(); if(g.riw&&r){ try{ r.set(g.riw); if(g.wajh) for(const [id] of (RiwX.AWJUH[g.riw]||[])) r.wajh(g.riw,id,g.wajh[id]||''); }catch(e){ console.warn(e); } }
    const d=document.getElementById('hmD'); if(d&&d.open) d.close(); setCur(g.id); const A=C.ayat[a];
    if(hasPos(g)){ C.go(g.pos); say('تابع '+(g.ser?serName(g):g.name)+' من صفحة '+ARn(g.pos)+'.'); return; }
    if(g.ser){ C.go(1); say(serName(g)+'، '+tqName(g.riw)+'. تبدأ من سورة الفاتحة.'); return; }
    if(g.rot){ C.go(C.pageOf(A)); say(rangeName(g)+'، '+rotLab(g.rot.at)+'، '+tqName(g.riw,window.RiwX&&RiwX.wajhOf?RiwX.wajhOf(g.riw):null)+'.'); return; }
    C.select(A); C.go(C.pageOf(A)); say(g.rec?'ابدأ التسميع من هنا. وفي نتيجة التسميع تسمع تلاوتك بجوار تلاوة '+(SHEIKH[g.rec]||'الشيخ')+'.':'وِردك يبدأ من هنا: سورة '+C.D.names[A.s-1]+'، الآية '+ARn(window.MushafCtx&&MushafCtx.num?MushafCtx.num(A):A.a)+'.'); }

  document.addEventListener('click',ev=>{ const y=ev.target.closest&&ev.target.closest('[data-hmcur]'); if(!y) return; const k=y.dataset.hmcur, g=(k==='next'||k==='fin')&&y.closest('.hmSer')&&SER&&SER.at?serGoal(SER.at):curG();
    if(k==='end'){ if(!goBack()) setCur(''); if($('hmD')&&$('hmD').open) render(); } else if(k==='back'&&g) startGoal(g); else if(k==='open') open('w');
    else if((k==='next'||k==='fin')&&g&&g.ser){ track(tyOf(g)); const n=serDone(g); if(n) serStart(n); else { setCur(''); open('w'); } } });
  document.addEventListener('click',ev=>{ const x=ev.target.closest&&ev.target.closest('[data-hm],[data-hms],[data-hmgo],[data-hmtd],[data-hmst],[data-hmtp],[data-hmsk],[data-hmerr],[data-hmed],[data-hmoff],[data-hmhe],[data-hmho],[data-hmback],[data-hmogp],[data-hmsug],[data-hmad],[data-hmpt],[data-hmpp],[data-hmhz],[data-hmre],[data-hmpg],[data-hss],[data-hsp],[data-hsw],[data-hsg],[data-hsadd],[data-hsu],[data-hsx],#hmD .tabs button'); if(!x||!x.closest('#hmD')) return;
    if(x.matches('#hmD .tabs button')){ tab=x.dataset.t; ADDED=null; if(window.Hasad) Hasad.reset(); render(); return; }
    if(x.dataset.hmgo!=null) return startGoal(G[+x.dataset.hmgo]);
    if(x.dataset.hmtd!=null) return goWird(x.dataset.hmtd);
    if(x.dataset.hmst!=null){ const g=G.find(z=>z.id===x.dataset.hmst); if(g) go1(g); return; }
    if(x.dataset.hmtp){ TP+=+x.dataset.hmtp; render(); return; }
    if(x.dataset.hmsk){ track(x.dataset.hmsk); SEC[tab]='ختمات القراءات'; render(); return; }
    if(x.dataset.hmerr!=null){ $('hmD').close(); const lb=$('logBtn'); if(lb) lb.click(); return; }
    if(x.dataset.hms==='go'){ return serStart(SER&&SER.at?SER.at:(SER?serList()[0]:entries()[0].k)); }
    if(x.dataset.hms==='ord'){ ED=null; return serOrder(); }
    if(x.dataset.hmed){ const g=G.find(z=>z.id===x.dataset.hmed); if(g) edit(g); return; }
    if(x.dataset.hmoff){ const g=G.find(z=>z.id===x.dataset.hmoff); if(g) askOff(g.ser?'أتلغي '+serName(g)+'؟':'أتلغي وِرد «'+g.name+'»؟',!!g.ser).then(ok=>{ if(ok&&G.includes(g)){ cancel(g); ED=null; SEC={}; tab='w'; render(); top(); } }); return; }
    if(x.dataset.hmhe){ $('hmD').close(); Hifz.edit(x.dataset.hmhe); return; }
    if(x.dataset.hmho){ const p=Hifz.list().find(z=>z.id===x.dataset.hmho); if(p) askOff('أتلغي خطة «'+p.name+'»؟',true).then(ok=>{ if(ok) hzOff(p); }); return; }
    if(x.dataset.hmback){ const id=x.dataset.hmback, g=G.find(z=>z.id===id&&isOff(z)); if(g) back(g); else if(window.Hifz&&Hifz.back) Hifz.back(id); ADDED=null; SEC={}; render(); top(); Say('عاد الوِرد كما كان.'); return; }
    if(x.dataset.hmogp){ OP+=+x.dataset.hmogp; offList(); return; }
    if(x.dataset.hmsug!=null) return ready(+x.dataset.hmsug);
    if(x.dataset.hmad){ const A=ADDED; ADDED=null; if(!A) return; if(x.dataset.hmad==='undo'){ if(A.sd){ const g=G.find(z=>z.id===A.sd); if(g) setWord(g,A.was); } else if(A.off){ const g=G.find(z=>z.id===A.off); if(g){ back(g); if(A.cur) setCur(g.id); } } else if(A.hzOff) Hifz.back(A.hzOff); else if(A.hz) Hifz.drop(A.hz); else { if(CUR===A.id) setCur(''); G=G.filter(g=>g.id!==A.id); saveG(); } SEC={}; render(); return; }
      if(A.hz){ $('hmD').close(); Hifz.open(A.hz); return; } const g=G.find(z=>z.id===A.id); if(g) go1(g); return; }
    if(x.dataset.hmpt){ const g=G.find(z=>z.id===x.dataset.hmpt); ADDED=null; if(g) partForm(g); return; }
    if(x.dataset.hmpp){ partGo(PT.p+ +x.dataset.hmpp); return; }
    if(x.dataset.hmpg){ GP+=+x.dataset.hmpg; render(); return; }
    if(x.dataset.hmhz){ $('hmD').close(); Hifz.open(x.dataset.hmhz); return; }
    if(x.dataset.hmre){ const g=G.find(z=>z.id===x.dataset.hmre); if(g){ const n=Math.max(1,(g.due||0)-(g.start||0)); g.start=today(); g.due=g.start+n; for(const k of ['hi','dz','pos','posK','fin','done','wn']) delete g[k]; saveG(); bar(); SEC={}; render(); } return; }
    if(window.Hasad&&(x.dataset.hss||x.dataset.hsp||x.dataset.hsw!=null||x.dataset.hsg!=null)) return Hasad.click(x,()=>{ if($('hmD').open&&tab==='n') render(); });
    if(window.Hasad&&(x.dataset.hsadd||x.dataset.hsu||x.dataset.hsx)) return Hasad.sClick(x,()=>render());
    const k=x.dataset.hm;
    if(k==='bk'){ $('hmD').close(); goBack(); return; } if(k==='ptsave'||k==='ptdel'){ const P=PT; PT=null; if(P) mark(P.g,k==='ptdel'?null:P.to,1); return; }
    if(k==='new'){ ED=null; wireForm(); } else if(k==='offs'){ OP=0; offList(); } else if(k==='newhz'){ $('hmD').close(); Hifz.create(); } else if(k==='back'){ ED=null; render(); }
    else if(k==='save'&&ED) saveEd(); else if(k==='save'){ const g=readForm(), rec=document.getElementById('hmBody').dataset.pre; if(rec) g.rec=rec; G.push(g); saveG(); tab='w'; SEC={}; render(); }
    else if(k==='ics') ics();
    else if(k==='ntest'){ const say2=ok=>{ x.textContent=ok?'أُرسل التنبيه ✓':'لم يصل التنبيه. اسمح به من إعدادات '+(APK()?'الهاتف.':'المتصفح.'); }; if(APK()){ let r=''; try{ r=MusahhihLib.wirdTest(); }catch(e){} say2(r==='ok'); } else webShow('am',true).then(say2); }
    else if(k==='nask'){ if(APK()){ try{ MusahhihLib.ntfAsk(); }catch(e){} } else if('Notification' in window) Notification.requestPermission().then(()=>render()); }
    else if(k==='share'||k==='copy'){ const m=document.querySelector('#hmD .hmMsg').textContent; if(k==='share'){ const A=window.MusahhihLib; try{ if(A&&typeof A.shareText==='function'&&A.shareText(m,'حصادي الأسبوعي')==='ok') return; }catch(e){} if(navigator.share){ navigator.share({text:m}).catch(()=>{}); return; } }
      const no=()=>{ x.textContent='تعذَّر النسخ'; }; try{ navigator.clipboard.writeText(m).then(()=>{ x.textContent='نُسخت ✓'; },no); }catch(e){ no(); } } });

  document.addEventListener('change',ev=>{ const x=ev.target; if(!x||!x.closest||!x.closest('#hmD')) return;
    if(x.dataset&&x.dataset.hmdn){ const g=G.find(z=>z.id===x.dataset.hmdn), T=g&&todayOf(g); if(T) mark(g,x.checked?(g.every==='once'?pgA(T.hi)[1]:range(g.kind,g.from,g.to)[1]):null); return; }
    if(x.dataset&&x.dataset.hmhd){ $('hmD').close(); Hifz.open(x.dataset.hmhd); setTimeout(()=>{ const b=document.querySelector('#fwPlan [data-a="done"],#fwPlan [data-a="rvdone"]'); if(b) b.click(); },350); return; }
    if(x.dataset&&x.dataset.ntw){ if(x.checked) delete NT.off[x.dataset.ntw]; else NT.off[x.dataset.ntw]=1; return saveN(); }
    const M={ntOn:['on',1],ntEv:['ev',1],ntAm:['am'],ntPm:['pm'],ntQa:['qa'],ntQb:['qb']}[x.id]; if(!M) return; setTimeout(()=>{ const q=document.getElementById('ntQ'); if(q) q.textContent=quietNote(); },0);
    NT[M[0]]=M[1]?(x.checked?1:0):(x.value||NT[M[0]]); saveN(); if(x.id==='ntOn'&&x.checked&&ntfState()==='ask'){ if(APK()){ try{ MusahhihLib.ntfAsk(); }catch(e){} } else if('Notification' in window) Notification.requestPermission().then(()=>render()); } });
  // ---------- settings: feedback and what to detect ----------
  function settings(){ const el=document.getElementById('fbSet'); if(!el) return;
    el.innerHTML='<label><input type="checkbox" id="fbDet"'+(FB.det?' checked':'')+'> كشف الأخطاء أثناء التسميع</label>'
      +'<label><input type="checkbox" id="fbHar"'+(FB.har?' checked':'')+'> كشف أخطاء التشكيل (الحركات)</label>'
      +'<div class="fbS"><label><input type="checkbox" id="fbSnd"'+(FB.snd?' checked':'')+'> صوت خفيف عند الخطأ</label>'
      +'<span class="fbK"><select id="fbKind" aria-label="الصوت">'+Object.entries(SND).map(([k,v])=>'<option value="'+k+'"'+(k===FB.kind?' selected':'')+'>'+v+'</option>').join('')+'</select><button type="button" id="fbTry" aria-label="اسمعه">'+Rmz.svg('sound',null,22)+'</button></span></div>'
      +'<label><input type="checkbox" id="fbVib"'+(FB.vib?' checked':'')+'> اهتزاز الهاتف عند الخطأ</label><div id="fthFix"></div><div class="small" id="fbNote"></div>'; note();
    const s=()=>{ FB={det:+$('fbDet').checked,har:+$('fbHar').checked,snd:+$('fbSnd').checked,kind:$('fbKind').value,vib:+$('fbVib').checked}; sv(KF,FB); note(); };
    ['fbDet','fbHar','fbSnd','fbKind','fbVib'].forEach(id=>$(id).onchange=s); $('fbTry').onclick=()=>{ play($('fbKind').value); note(); };
    $('fbVib').onchange=()=>{ s(); if(FB.vib) shake(); }; $('fbSnd').onchange=()=>{ s(); if(FB.snd) play(); }; $('fbKind').onchange=()=>{ s(); play(); }; }
  // what keeps a chosen option from being heard or felt on this phone, in a line under the options; nothing when all is well
  function note(){ const n=document.getElementById('fbNote'); if(!n) return; const l=loud(), t=[]; if(!FB.det) t.push('كشف الأخطاء مغلق، فلا صوت ولا اهتزاز.');
    else { if(FB.snd&&l>=0&&l<15) t.push(l?'صوت الوسائط في هاتفك منخفض جدًّا، فارفعه بزرّ الصوت.':'صوت الوسائط في هاتفك مغلق، فارفعه بزرّ الصوت.');
      if(FB.vib&&!ownBuzz()) t.push(window.MusahhihLib?'الاهتزاز يحتاج إلى تحديث التطبيق.':'في المتصفّح لا يهتزّ الهاتف وهو على الوضع الصامت.'); } n.textContent=t.join(' '); n.hidden=!t.length; }

  function init(ctx){ if(ctx) C=ctx; if(window.Hasad){ Hasad.init(C); const st=Hasad.student(); if(st) setTimeout(()=>say('البرنامج الآن مع «'+st.n+'». وللعودة إلى ملفك اضغط اسمه في الشريط السفلي، ثم «طلابي وأسرتي».'),1200); } try{ rotSeed(); }catch(e){ console.warn(e); } chip(); settings(); newBadges(); bar(); sync(); setInterval(webTick,60000); setTimeout(webTick,4000);
    try{ const u=new URL(location.href), w=u.searchParams.get('wird'); if(w&&/^[a-z0-9]{1,16}$/.test(w)){ u.searchParams.delete('wird'); history.replaceState(null,'',u.pathname+u.search+u.hash); setTimeout(()=>goWird(w),1500); } }catch(e){}
    // test hook: ?wsim=67:1-67:12,2 counts those ayat as recited now, the first 2 with one red mistake each
    try{ const ws=new URL(location.href).searchParams.get('wsim'), m=ws&&/^(\d+):(\d+)-(\d+):(\d+)(?:,(\d+))?$/.exec(ws); if(m) setTimeout(()=>{ const f=C.ayat.findIndex(a=>a.s==+m[1]&&a.a==+m[2]), t=C.ayat.findIndex(a=>a.s==+m[3]&&a.a==+m[4]); let red=+(m[5]||0); if(f>=0) for(let i=f;i<=t;i++) ayah(C.ayat[i],red-->0?[{sev:'red'}]:[]); },3000); }catch(e){}
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ seenAgain(); bar(); sync(); } else hidAt=Date.now(); });
    // the program open twice: what the other one saved is read again, so that neither wipes the other's days and wirds
    addEventListener('storage',e=>{ const k=e.key; if(k===KS) rdS(); else if(k===KL) rdL(); else if(k===KG){ G=ld(KG,[]); if(!Array.isArray(G)) G=[]; } else return; chip(); bar(); }); }
  return {ayah,hzOff,tilHeard,tilSpan,tilSum,toast:t=>say(t),redo,det:()=>!!FB.det,har:()=>!!FB.har,on,off,mistake,warm,filter,open,init,strip,range,chip,COL,onPage,goWird,ntfChanged,meta:metaP,todayOf:id=>todayOf(G.find(g=>g.id===id))};
})();
