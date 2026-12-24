// البحث بالجذر والتحليل الصرفي (كبرنامج «باحوث» و«سورة»، طلب الشيخ أحمد ٢١ ديسمبر ٢٠٢٦).
// المصدر: المدونة القرآنية العربية (Quranic Arabic Corpus) الإصدار ٠٫٤، كايس دوكس، برخصة GNU GPL، نسخة حرفية من الملف
// (data/qac/quranic-corpus-morphology-0.4.txt.gz، مضغوط فقط دون أي تغيير)، مع ذكر المصدر ورابطه corpus.quran.com كما تشترط شروط الاستعمال.
// يُقرأ الملف عند أول حاجة، ويُحفظ في ذاكرة الجهاز فيعمل بعدها دون إنترنت.
window.Morph=(function(){
'use strict';
const C=()=>window.MushafCtx;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FILE='data/qac/quranic-corpus-morphology-0.4.txt.gz', CACHE='qac-v1';
// كتابة بكولتر الموسّعة إلى الحروف العربية (كما في توثيق المدونة)
const BW={"'":'ء','>':'أ','&':'ؤ','<':'إ','}':'ئ','A':'ا','b':'ب','p':'ة','t':'ت','v':'ث','j':'ج','H':'ح','x':'خ','d':'د','*':'ذ','r':'ر','z':'ز','s':'س','$':'ش','S':'ص','D':'ض','T':'ط','Z':'ظ','E':'ع','g':'غ','_':'ـ','f':'ف','q':'ق','k':'ك','l':'ل','m':'م','n':'ن','h':'ه','w':'و','Y':'ى','y':'ي','F':'ً','N':'ٌ','K':'ٍ','a':'َ','u':'ُ','i':'ِ','~':'ّ','o':'ْ','^':'ٓ','#':'ٔ','`':'ٰ','{':'ٱ',':':'ۜ','@':'۟','"':'۠','[':'ۢ',';':'ۣ',',':'ۥ','.':'ۦ','!':'ۨ','-':'۪','+':'۫','%':'۬',']':'ۭ'};
const ar=s=>String(s||'').split('').map(c=>BW[c]!=null?BW[c]:c).join('');
const sk=s=>String(s||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/ة/g,'ه').replace(/[^\u0621-\u064A]/g,'');
const sk2=s=>sk(s).replace(/[اويء]/g,'');   // رسم المصحف يحذف حروف المدّ أحيانًا (الصلوة/الصلاة)

let DB=null, LOADING=null;
async function raw(){ let res=null;
  try{ const c=await caches.open(CACHE); res=await c.match(FILE); if(!res){ const r=await fetch(FILE); if(!r.ok) throw new Error('http '+r.status); await c.put(FILE,r.clone()); res=r; } }
  catch(e){ if(!res){ const r=await fetch(FILE); if(!r.ok) throw e; res=r; } }
  const buf=await res.arrayBuffer(), u=new Uint8Array(buf); if(u[0]!==0x1f||u[1]!==0x8b) return new TextDecoder().decode(buf);
  if(typeof DecompressionStream==='undefined') throw new Error('old');
  try{ return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }catch(e){ try{ await (await caches.open(CACHE)).delete(FILE); }catch(x){} throw e; } }
const rk=s=>sk(s).replace(/ء/g,'ا');   // مفتاح الجذر: الهمزة بأي صورة ألف
function parse(t){ const W=new Map(), roots=new Map(), lems=new Map();
    for(const line of t.split(/\r?\n/)){ if(line.charCodeAt(0)!==40) continue; const p=line.split('\t'); const m=/^\((\d+):(\d+):(\d+):(\d+)\)/.exec(p[0]); if(!m) continue;
      const k=m[1]+':'+m[2], w=+m[3]; let A=W.get(k); if(!A){ A=[]; W.set(k,A); } let wd=A[w-1]; if(!wd){ wd=A[w-1]={seg:[],root:'',lem:'',pos:''}; }
      const F=(p[3]||'').split('|'), seg={f:p[1],t:p[2],k:F[0],F}; wd.seg.push(seg);
      if(F[0]==='STEM'){ wd.pos=p[2]; for(const x of F){ if(x.startsWith('ROOT:')) wd.root=ar(x.slice(5)).replace(/ا/g,'أ'); else if(x.startsWith('LEM:')) wd.lem=ar(x.slice(4)); } } }
    /* four ayat where the corpus writes as one word what the mushaf writes as two («بَعْدَ مَا» in البقرة ١٨١، الأنفال ٦، الرعد ٣٧; «إِلْ يَاسِينَ» in الصافات ١٣٠):
       the word is parted by its segments, so that every later word of the ayah carries the mushaf's own number */
    for(const [k,i] of [['2:181',2],['8:6',3],['13:37',7],['37:130',2]]){ const A=W.get(k), wd=A&&A[i]; if(!wd) continue; const one=wd.seg.length===1&&/ /.test(wd.seg[0].f); if(!one&&!(wd.seg.length===2&&wd.seg[1].f==='maA')) continue;
      const mk=(S,n)=>{ const o={seg:one?[Object.assign({},S[0],{f:S[0].f.split(' ')[n]})]:S,root:'',lem:'',pos:''}; for(const q of S) if(q.k==='STEM'){ o.pos=q.t; if(!one||!n) for(const x of q.F){ if(x.startsWith('ROOT:')) o.root=ar(x.slice(5)).replace(/ا/g,'أ'); else if(x.startsWith('LEM:')) o.lem=ar(x.slice(4)); } } return o; };
      A.splice(i,1,mk(one?wd.seg:wd.seg.slice(0,1),0),mk(one?wd.seg:wd.seg.slice(1),1)); }
    for(const [k,A] of W){ const [s,a]=k.split(':').map(Number); A.forEach((wd,i)=>{ if(!wd) return; wd.form=ar(wd.seg.map(x=>x.f).join(''));
      if(wd.root){ const key=rk(wd.root); let r=roots.get(key); if(!r){ r=[]; r.disp=wd.root; roots.set(key,r); } r.push({s,a,w:i,lem:wd.lem,pos:wd.pos}); }
      if(wd.lem){ const n=(lems.get(wd.lem)||0)+1; lems.set(wd.lem,n); } }); }
    return {W,roots,lems}; }
function load(){ if(DB) return Promise.resolve(DB); if(LOADING) return LOADING;
  LOADING=raw().then(t=>(DB=parse(t))).catch(e=>{ LOADING=null; throw e; });
  return LOADING; }

// ---------- وصف الكلمة بالعربية ----------
const POS={N:'اسم',PN:'اسم علم',ADJ:'صفة',IMPN:'اسم فعل أمر',PRON:'ضمير',DEM:'اسم إشارة',REL:'اسم موصول',T:'ظرف زمان',LOC:'ظرف مكان',V:'فعل',
  P:'حرف جر',EMPH:'لام التوكيد',IMPV:'لام الأمر',PRP:'لام التعليل',CONJ:'حرف عطف',SUB:'حرف مصدري',ACC:'حرف نصب',AMD:'حرف استدراك',ANS:'حرف جواب',AVR:'حرف ردع',
  CAUS:'حرف سببية',CERT:'حرف تحقيق',CIRC:'واو الحال',COM:'واو المعية',COND:'أداة شرط',EQ:'حرف تسوية',EXH:'حرف تحضيض',EXL:'حرف تفصيل',EXP:'أداة استثناء',
  FUT:'حرف استقبال',INC:'حرف ابتداء',INT:'حرف تفسير',INTG:'أداة استفهام',NEG:'حرف نفي',PREV:'حرف كافّ',PRO:'حرف نهي',REM:'حرف استئناف',RES:'أداة حصر',
  RET:'حرف إضراب',RSLT:'واقع في جواب الشرط',SUP:'حرف زائد',SUR:'حرف فجاءة',VOC:'حرف نداء',INL:'حروف مقطّعة',DET:'أداة تعريف'};
const PRE={'Al+':'ال التعريف','bi+':'باء الجر','ka+':'كاف الجر','ta+':'تاء القسم','sa+':'سين الاستقبال','ya+':'ياء النداء','ha+':'ها التنبيه',
  'A:INTG+':'همزة الاستفهام','A:EQ+':'همزة التسوية','w:CONJ+':'واو العطف','w:REM+':'واو الاستئناف','w:CIRC+':'واو الحال','w:COM+':'واو المعية','w:SUP+':'واو زائدة','w:P+':'واو القسم',
  'f:CONJ+':'فاء العطف','f:REM+':'فاء الاستئناف','f:RSLT+':'فاء واقعة في جواب الشرط','f:CAUS+':'فاء السببية','f:SUP+':'فاء زائدة',
  'l:P+':'لام الجر','l:EMPH+':'لام التوكيد','l:PRP+':'لام التعليل','l:IMPV+':'لام الأمر'};
const PER={'1':'للمتكلم','2':'للمخاطب','3':'للغائب'}, GEN={M:'مذكر',F:'مؤنث'}, NUM={S:'مفرد',D:'مثنى',P:'جمع'};
const FORM={'(I)':'','(II)':'على وزن فعَّل','(III)':'على وزن فاعَل','(IV)':'على وزن أفعَل','(V)':'على وزن تفعَّل','(VI)':'على وزن تفاعَل','(VII)':'على وزن انفعَل','(VIII)':'على وزن افتعَل','(IX)':'على وزن افعلَّ','(X)':'على وزن استفعَل','(XI)':'على وزن افعالَّ','(XII)':'على وزن افعوعَل'};
function pgn(x){ const m=/^([123])?([MF])?([SDP])?$/.exec(x); if(!m||!x) return ''; return [m[1]&&PER[m[1]],m[2]&&GEN[m[2]],m[3]&&NUM[m[3]]].filter(Boolean).join('، '); }
function pron(x){ const m=/^PRON:([123])([MF]?)([SDP])$/.exec(x); if(!m) return ''; const p=m[1], g=m[2], n=m[3];
  const T={'1S':'المتكلم','1P':'المتكلمين','2MS':'المخاطَب','2FS':'المخاطَبة','2MD':'المخاطَبَين','2FD':'المخاطَبتين','2D':'المخاطَبَين','2MP':'المخاطَبين','2FP':'المخاطَبات','3MS':'الغائب','3FS':'الغائبة','3MD':'الغائبَين','3FD':'الغائبتين','3D':'الغائبَين','3MP':'الغائبين','3FP':'الغائبات'};
  const w=T[p+g+n]||T[p+n]||''; return w?'ضمير متصل لل'+w.slice(2):'ضمير متصل'; }
function describe(wd){ const out=[];
  for(const s of wd.seg){ const F=s.F;
    if(s.k==='PREFIX'){ out.push(PRE[F[1]]||POS[s.t]||F[1]); continue; }
    if(s.k==='SUFFIX'){ out.push(F[1].startsWith('PRON:')?pron(F[1]):F[1]==='+n:EMPH'?'نون التوكيد':F[1]==='+VOC'?'حرف نداء':(POS[s.t]||F[1])); continue; }
    // الجذع
    const has=x=>F.includes(x), sp=(F.find(x=>x.startsWith('SP:'))||'').slice(3);
    let d=POS[s.t]||s.t;
    if(s.t==='V'){ d=(has('IMPV')?'فعل أمر':has('IMPF')?'فعل مضارع':'فعل ماضٍ')+(has('PASS')?' مبني للمجهول':'');
      const mood=F.find(x=>x.startsWith('MOOD:')), mh=({'MOOD:SUBJ':' في محل نصب','MOOD:JUS':' في محل جزم'})[mood]||'', nisw=has('IMPF')&&F.some(x=>/^[23]FP$/.test(x)), tawk=has('IMPF')&&!nisw&&F.some(x=>/^(?:[123]MS|3FS|1S|1P)$/.test(x))&&wd.seg.some(q=>q.F[1]==='+n:EMPH');   /* the imperfect is mabni with nun al-niswa, and with nun al-tawkid when nothing stands between it and the verb (النحو الواضح ١/ ١١٥ القاعدة ٣٦، ٢/ ١٧٨؛ إعراب القرآن وبيانه ١/ ٣٢٩، ٥/ ٢٠٤) */ if(nisw) d+='، مبني على السكون لاتصاله بنون النسوة'+mh; else if(tawk) d+='، مبني على الفتح لاتصاله بنون التوكيد'+mh; else if(mood) d+=({'MOOD:IND':'، مرفوع','MOOD:SUBJ':'، منصوب','MOOD:JUS':'، مجزوم'})[mood]||''; else if(has('IMPF')) d+='، مرفوع';
      const fm=F.find(x=>/^\(\w+\)$/.test(x)); if(fm&&FORM[fm]) d+='، '+FORM[fm]; }
    else if(s.t==='N'||s.t==='ADJ'||s.t==='PN'){ if(has('PCPL')) d=(has('ACT')?'اسم فاعل':'اسم مفعول'); else if(has('VN')) d='مصدر';
      if(s.t==='ADJ'&&has('PCPL')) d+=' (صفة)';
      const cs=has('NOM')?'مرفوع':has('ACC')?'منصوب':has('GEN')?'مجرور':''; if(cs) d+='، '+cs; if(has('INDEF')) d+='، نكرة';
      const fm=F.find(x=>/^\(\w+\)$/.test(x)); if(fm&&FORM[fm]&&has('PCPL')) d+='، من '+FORM[fm].replace('على ',''); }
    else { const cs=has('NOM')?'في محل رفع':has('ACC')?'في محل نصب':has('GEN')?'في محل جر':''; if(cs) d+='، '+cs; }
    const g=F.map(pgn).filter(Boolean)[0]; if(g&&s.t!=='PN') d+='، '+g;
    if(sp==='<in~'&&s.t==='NEG') d='لا النافية للجنس، تعمل عمل «إنّ»'; else
    if(sp) d+=({kaAn:'، من أخوات «كان»','<in~':'، من أخوات «إنّ»',kaAd:'، من أفعال المقاربة'})[sp]||'';
    out.push(d); }
  return out; }

// موضع الكلمة في بيانات المدونة: بحروفها، وأقرب موضع لرقمها في الآية (لأن أربع آيات يختلف فيها عدّ الكلمات)
function wordAt(A,wi,word){ if(!A) return -1; const t=sk2(word);
  if(t){ let best=-1, bd=1e9; A.forEach((wd,i)=>{ if(wd&&sk2(wd.form)===t&&Math.abs(i-wi)<bd){ bd=Math.abs(i-wi); best=i; } }); if(best>=0) return best; }
  return wi<A.length?wi:-1; }
const spaced=r=>r.split('').join(' ');
// العدد والمعدود بالفصحى: [مفرد، مثنى، جمع]
const N={mara:['مرة واحدة','مرتين','مرات','مرة'],sura:['سورة واحدة','سورتين','سور','سورة'],sigha:['صيغة واحدة','صيغتين','صيغ','صيغة']};
const cnt=(n,k)=>{ const w=N[k]; return n===1?w[0]:n===2?w[1]:(n%100>=3&&n%100<=10?AR(n)+' '+w[2]:AR(n)+' '+w[3]); };

// بطاقة في نافذة الكلمة
async function mount(el,a,wi,word){ if(!el) return; el.innerHTML='<div class="small">جارٍ تحميل التحليل الصرفي…</div>';
  let db; try{ db=await load(); }catch(e){ el.innerHTML=''; return; } if(!el.isConnected) return;
  const A=db.W.get(a.s+':'+a.a), i=wordAt(A,wi,word); if(i<0){ el.innerHTML=''; return; } const wd=A[i];
  const parts=describe(wd), rc=wd.root?(db.roots.get(rk(wd.root))||[]).length:0, lc=wd.lem?db.lems.get(wd.lem)||0:0;
  el.innerHTML='<div class="mrph" style="border:1px solid #cfe3d6;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fbfdfb">'
    +'<div style="font-weight:700;color:var(--green);margin-bottom:4px">التحليل الصرفي</div>'
    +'<div style="line-height:1.9">'+parts.map(esc).join('<br>')+'</div>'
    +(wd.root?'<div style="margin-top:6px">الجذر: <b>'+esc(spaced(wd.root))+'</b>، ورد '+cnt(rc,'mara')+(wd.lem?'، والكلمة «'+esc(wd.lem)+'» '+cnt(lc,'mara'):'')+'</div>'
      +'<button type="button" class="mrRoot" style="font:inherit;font-size:15px;margin-top:8px;padding:7px 12px;border-radius:18px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35">كل مشتقات الجذر في القرآن</button>':'')
    +'<div class="small" style="margin-top:6px">المصدر: المدونة القرآنية العربية، corpus.quran.com</div></div>';
  const b=el.querySelector('.mrRoot'); if(b) b.onclick=()=>{ try{ document.getElementById('wd').close(); }catch(e){} open(wd.root); }; }

// ---------- نافذة البحث بالجذر ----------
function dialog(){ let d=document.getElementById('mrfD'); if(d) return d; try{ window.Adawat&&Adawat.style(); }catch(e){}
  d=document.createElement('dialog'); d.id='mrfD'; d.className='idx wd adw'; d.setAttribute('aria-label','البحث بالجذر والتحليل الصرفي');
  d.innerHTML='<div class="top"><b>البحث بالجذر والتحليل الصرفي</b><button class="x">إغلاق</button></div><div class="bd"></div>'; d.querySelector('.x').onclick=()=>d.close(); document.body.appendChild(d); return d; }
const POSG={all:'الكل',N:'الأسماء',V:'الأفعال'};
async function open(q){ const d=dialog(), b=d.querySelector('.bd'); try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); }
  b.innerHTML='<div class="row"><label class="f">اكتب جذرًا أو كلمة<input type="search" id="mrfQ" placeholder="مثلًا: ع ل م، أو: يعلمون" value="'+esc(q||'')+'"></label></div>'
    +'<div class="chips" id="mrfP">'+Object.keys(POSG).map(k=>'<button type="button" data-p="'+k+'" aria-pressed="'+(k==='all')+'">'+POSG[k]+'</button>').join('')+'</div>'
    +'<div id="mrfR" style="margin-top:10px"></div><div class="small" style="margin-top:12px">المصدر: المدونة القرآنية العربية (Quranic Arabic Corpus) الإصدار ٠٫٤، كايس دوكس، corpus.quran.com، برخصة GNU GPL.</div>';
  const R=b.querySelector('#mrfR'), I=b.querySelector('#mrfQ'); let pf='all', tm=0;
  R.innerHTML='<div class="small">جارٍ تحميل بيانات الجذور… (أول مرة فقط، ثم تعمل دون إنترنت)</div>';
  let db; try{ db=await load(); }catch(e){ if(e&&e.message==='old'){ R.innerHTML='<div class="small">يحتاج هذا القسم إلى تحديث '+(window.MusahhihLib?'Android System WebView من المتجر':'المتصفح')+'.</div>'; return; } R.innerHTML='<div class="small">تعذّر تحميل البيانات الآن. تأكد من الاتصال بالإنترنت.</div><button type="button" class="sec" style="margin-top:8px">أعد المحاولة</button>'; R.querySelector('button').onclick=()=>open(I.value); return; }
  const c=C(), ayat=c.ayat(), find=(s,a)=>ayat.find(x=>x.s===s&&x.a===a);
  const madA=s=>String(s||'').replace(/آ/g,'ءا'), alf=s=>madA(s).replace(/وٰ/g,'ا').replace(/\u0670/g,'ا'),
    LV=[s=>sk(madA(s)), s=>sk(alf(s)).replace(/ا/g,''), s=>sk(alf(s)).replace(/[اء]/g,''), sk2];   // الأقرب رسمًا أولًا: بحروفها كلها، ثم بلا ألف، ثم بلا ألف ولا همزة، ثم بلا حروف المد
  const ixR=i=>{ db.ix=db.ix||[]; if(db.ix[i]) return db.ix[i]; const f=LV[i], M=db.ix[i]=new Map();      // يُبنى مرة واحدة عند أول حاجة إليه
    for(const [,A] of db.W) for(const wd of A){ if(!wd) continue; const r=wd.root?rk(wd.root):''; for(const t of new Set([f(wd.form),f(wd.lem)])){ if(!t) continue; let e=M.get(t); if(!e) M.set(t,e=new Map()); e.set(r,(e.get(r)||0)+1); if(!r&&!e.pos) e.pos=wd.pos; } } return M; };
  function rootsFor(qs){ if(!sk(qs)) return []; if(db.roots.has(rk(qs))) return [rk(qs)];
    for(let i=0;i<LV.length;i++){ const t=LV[i](qs), e=t&&ixR(i).get(t); if(!e) continue; const bare=e.get('')||0, L=[...e].filter(x=>x[0]).sort((x,y)=>y[1]-x[1]);
      return bare>L.reduce((s,x)=>s+x[1],0)?{no:POS[e.pos]||''}:L.map(x=>x[0]); }      // أكثرها بلا جذر: اسم علم أو حرف أو ضمير
    return []; }
  function ayahHTML(o){ const a=find(o.s,o.a); if(!a) return ''; const toks=a.u.split(' '); let n=-1;
    return toks.map(tk=>{ if(/^[\u06D6-\u06ED\u06DD]+$/.test(tk)) return esc(tk); n++; return n===o.w?'<mark style="background:#fff2c2;border-radius:4px">'+esc(tk)+'</mark>':esc(tk); }).join(' '); }
  function show(){ const qs=I.value.trim(); if(!qs){ R.innerHTML='<div class="small">اكتب جذرًا بحروفه، أو كلمة من القرآن لأعرض جذرها ومشتقاته.</div>'; return; }
    const rs=rootsFor(qs); if(rs.no!=null){ R.innerHTML='<div class="small">لا جذر لهذه الكلمة في المدونة'+(rs.no?'، فهي '+rs.no:'')+'.</div>'; return; } if(!rs.length){ R.innerHTML='<div class="small">لم أجد جذرًا بهذه الحروف، فجرّب كلمة أخرى من القرآن.</div>'; return; }
    const r=rs[0], RD=db.roots.get(r).disp; let L=db.roots.get(r).filter(o=>pf==='all'||(pf==='V'?o.pos==='V':o.pos!=='V'));
    const byLem=new Map(); L.forEach(o=>{ const k=o.lem||'—'; if(!byLem.has(k)) byLem.set(k,[]); byLem.get(k).push(o); });
    const surs=new Set(L.map(o=>o.s)).size;
    let h=(rs.length>1?'<div class="chips" style="margin-bottom:8px">'+rs.slice(0,6).map(x=>'<button type="button" data-r="'+esc(db.roots.get(x).disp)+'" aria-pressed="'+(x===r)+'">'+esc(spaced(db.roots.get(x).disp))+'</button>').join('')+'</div>':'')
      +'<div class="card" style="border:1px solid var(--line);border-radius:14px;padding:10px 12px"><div style="font-size:22px;font-weight:700;color:var(--green)">الجذر '+esc(spaced(RD))+'</div>'
      +'<div>ورد '+cnt(L.length,'mara')+' في '+cnt(surs,'sura')+'، في '+cnt(byLem.size,'sigha')+'.</div></div>';
    [...byLem.entries()].sort((x,y)=>y[1].length-x[1].length).forEach(([lem,os])=>{
      h+='<details class="res" style="cursor:default"><summary style="cursor:pointer"><span class="q" style="font-family:\'Amiri Quran Local\',serif;font-size:22px">'+esc(lem)+'</span> <span class="small">('+cnt(os.length,'mara')+')</span></summary>'
        +os.slice(0,150).map(o=>'<div role="button" class="res" data-s="'+o.s+'" data-a="'+o.a+'"><div class="q" style="font-family:\'Amiri Quran Local\',serif">'+ayahHTML(o)+'</div><div class="p">سورة '+esc(c.D().names[o.s-1])+'، الآية '+AR(o.a)+'</div></div>').join('')
        +(os.length>150?'<div class="small">وغيرها '+(m=>m===1?'موضع واحد':m===2?'موضعان':AR(m)+(m%100>=3&&m%100<=10?' مواضع':m%100>10?' موضعًا':' موضع'))(os.length-150)+'.</div>':'')+'</details>'; });
    R.innerHTML=h; }
  b.oninput=e=>{ if(e.target.id==='mrfQ'){ clearTimeout(tm); tm=setTimeout(show,250); } };
  b.onclick=e=>{ const p=e.target.closest('[data-p]'); if(p){ pf=p.dataset.p; b.querySelectorAll('#mrfP button').forEach(x=>x.setAttribute('aria-pressed',x===p)); show(); return; }
    const rr=e.target.closest('[data-r]'); if(rr){ I.value=rr.dataset.r; show(); return; }
    const res=e.target.closest('.res[data-s]'); if(res){ const a=find(+res.dataset.s,+res.dataset.a); if(a){ d.close(); c.select(a); } } };
  show(); }

return {load,mount,open,describe,ar,parse,rk,sk};
})();
