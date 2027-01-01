// علوم السورة، والسورة كلها آيةً آية: وجهان آخران لصفحة الموسوعة (mawsua.html)، إلى جانب وجه الآية الواحدة.
// طلب الشيخ أحمد ٢٤ ديسمبر ٢٠٢٦: الاستفادة مما في تطبيق «سورة». الفكرة وحدها، والمادة كلها من كتب مطبوعة تُعرض صفحتها نفسها:
//   عدد الآي والمكي والمدني وترتيب النزول: «البيان في عدّ آي القرآن» للداني؛ المقصد: «مصاعد النظر» للبقاعي؛
//   الفضائل: «موسوعة فضائل سور وآيات القرآن، القسم الصحيح» للطرهوني؛ الأسماء: «أسماء سور القرآن وفضائلها» لمنيرة الدوسري.
// data/sura-ilm.json يبنيه quran-corrector/sura-ilm/build.py: وفيه الصفحة والعدد فقط، لا نص الكتاب.
// الإحصاء يحسبه البرنامج هنا من نص المصحف، ويقول ذلك وطريقته.
window.Sura=(function(){
'use strict';
const V={a:'الآية',w:'السورة كلها',i:'علوم السورة'};
let view='a', part=LS.get('maw.ilm','t'), layer=LS.get('maw.layer','m'), fs=Math.min(44,Math.max(20,+LS.get('maw.fs',28)||28)), IL=null, ILP=null, s0=0, seq=0;
const css=document.createElement('style'); css.textContent=
 '.seg{display:flex;gap:0;border:1px solid #b9c9bd;border-radius:14px;overflow:hidden;margin:4px 0 8px}.seg button{flex:1;border:0;background:#fff;color:#1d3b28;padding:7px 4px;font-size:17px;line-height:1.5}.seg button+button{border-inline-start:1px solid #dbe6de}.seg button[aria-pressed=true]{background:var(--green);color:#fff}'
+'.sn{display:flex;align-items:center;gap:6px;margin:2px 0 6px}.sn b{flex:1;text-align:center;font-size:21px;color:var(--green);font-weight:700;line-height:1.5}.sn b small{display:block;font-size:14px;font-weight:400;color:var(--soft);line-height:1.4}.sn button{width:46px;height:44px;border:1px solid #cfdcd3;border-radius:12px;background:#fff;color:#1d6b3a;font-size:20px;flex:none}.sn button:disabled{opacity:.3}'
+'.chs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.chs .chip{padding:3px 11px}.chs.five{gap:4px;flex-wrap:nowrap}.chs.five .chip{flex:1 1 auto;padding:4px 2px;font-size:15px;white-space:nowrap}'
+'.kv{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;margin:6px 0;line-height:1.75}.kv dt{color:var(--soft);font-size:16px}.kv dd{margin:0;font-size:18px}'
+'.pgb{font:inherit;font-size:15px;color:#1d6b3a;background:none;border:0;padding:4px 0;text-decoration:underline;text-underline-offset:4px}.nms{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.nms button{font-size:17px;border:1px solid #d8cfa8;background:#fffdf5;border-radius:10px;padding:2px 10px;color:#5b4410}'
+'.six{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}.six div{border:1px solid var(--line);border-radius:12px;text-align:center;padding:4px 2px;line-height:1.5}.six b{display:block;font-size:22px}.six span{font-size:14px;color:var(--soft)}.six .on{border:2px solid var(--green);background:var(--pale)}.six .on span{color:var(--green)}'
+'.df1{display:flex;align-items:baseline;gap:8px;border-bottom:1px dashed var(--line);padding:3px 0;line-height:1.7}.df1 .q{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:25px;flex:1}.df1 .q b{color:#b0620a;font-weight:400}.df1 .n{font-size:14px;color:var(--soft);flex:none}.df1 .y{font-size:15px;flex:none;max-width:46%;text-align:end}'
+'.wa{padding:8px 2px 10px;border-bottom:1px solid var(--line);cursor:pointer;content-visibility:auto;contain-intrinsic-size:auto 110px}.wa.on{background:#fffdf3}.wa .u{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;line-height:2.1;text-align:right}.wa .u .n{color:var(--gold);font-size:.75em;white-space:nowrap}.wa .l{font-size:17px;line-height:1.85}.wa .l .w,.wa .l .qr .w{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;color:#7a4b00;font-size:24px}.wa .l .qr{padding:2px 0}'
+'.fsr{display:flex;align-items:center;gap:10px;margin:2px 0 4px;color:var(--soft);font-size:15px}.fsr input{flex:1;accent-color:#0f6b4f}'; document.head.append(css);

// ---------- الكتب المصوَّرة: صفحة الكتاب المطبوع نفسه من أرشيف الإنترنت ----------
const B=TafScan.BOOKS, add=(k,o)=>B[k]=Object.assign({pg:1,br:[]},o);
add('si-dani',{item:'0213Pdf',off:14,last:378,name:'البيان في عدّ آي القرآن',ed:'أبو عمرو الداني، تحقيق غانم قدوري الحمد، مركز المخطوطات والتراث والوثائق بالكويت'});
add('si-names',{item:'alfirdwsiy2018_gmail_301_201809',off:-1,last:766,name:'أسماء سور القرآن وفضائلها',ed:'منيرة محمد ناصر الدوسري، دار ابن الجوزي'});
[['01_81578',501],['02_81579',502],['03_81580',527]].forEach(([f,n],i)=>add('si-mq'+(i+1),{item:'0081578/'+f,v:i+1,off:-1,last:n,name:'مصاعد النظر للإشراف على مقاصد السور',ed:'برهان الدين البقاعي، تحقيق عبد السميع محمد أحمد حسنين، مكتبة المعارف بالرياض'}));
add('si-fd1',{item:'20250926_20250926_1233',v:1,off:-1,last:375,name:'موسوعة فضائل سور وآيات القرآن، القسم الصحيح',ed:'محمد بن رزق بن طرهوني'});
add('si-fd2',Object.assign({},B['si-fd1'],{v:2,off:376,last:525}));
const pgBtn=(k,p,t)=>'<button type="button" class="pgb" data-sp="'+k+':'+p+'">'+t+'، صفحة الكتاب <bdi>pdf</bdi></button>';

const load=()=>IL?Promise.resolve(IL):ILP||(ILP=getJSON('data/sura-ilm.json?v=3').then(j=>IL=j).catch(e=>{ ILP=null; throw e; }));
const range=s=>{ const f=idx[s+':1']; let e=f; while(e+1<D.ayat.length&&D.ayat[e+1].s===s) e++; return [f,e]; };
const ayT=n=>n===1?'آية واحدة':n===2?'آيتان':AR(n)+(n%100>=3&&n%100<=10?' آيات':' آية');
const tabs=()=>'<div class="seg" role="group" aria-label="ما يُعرض">'+Object.keys(V).map(k=>'<button type="button" data-sv="'+k+'" aria-pressed="'+(k===view)+'">'+V[k]+'</button>').join('')+'</div>';
const head=(s,sub)=>'<div class="sn"><button type="button" data-ss="-1" aria-label="السورة السابقة"'+(s===1?' disabled':'')+'>→</button><b>سورة '+esc(D.names[s-1])+'<small>'+sub+'</small></b><button type="button" data-ss="1" aria-label="السورة التالية"'+(s===114?' disabled':'')+'>←</button></div>';

function draw(){ const s=D.ayat[cur].s; seq++; if(view==='w') whole(s); else ilm(s); }

// ---------- السورة كلها ----------
const LAY=[['n','النص'],['m','المعاني'],['q','القراءات']];
let IO=null;
function whole(s){ const [f,e]=range(s), again=s0===s&&document.querySelector('.wa'); s0=s; if(IO) IO.disconnect();
  $('main').innerHTML=tabs()+head(s,ayT(e-f+1)+' بعدّ الكوفيين، برواية حفص')
    +'<div class="chs">'+LAY.map(x=>'<button type="button" class="chip'+(x[0]===layer?' on':'')+'" data-sl="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'
    +'<label class="fsr">حجم الخط<input type="range" min="20" max="44" step="1" value="'+fs+'" id="fsR" aria-label="حجم الخط"></label>'
    +'<div id="wL" style="--fs:'+fs+'px">'+D.ayat.slice(f,e+1).map((a,i)=>'<div class="wa'+(f+i===cur?' on':'')+'" role="button" data-wa="'+(f+i)+'"><div class="u" style="font-size:var(--fs)">'+esc(a.u)+' <span class="n">﴿'+AR(a.a)+'﴾</span></div><div class="l"></div></div>').join('')+'</div>'
    +'<div class="src">'+(layer==='m'?'معاني الكلمات من كتب غريب القرآن، واسم الكتاب وصفحته في وجه «الآية». ':layer==='q'?'فرش الحروف للقراء العشرة من طريقي الشاطبية والدرة، وأحكام الأصول في وجه «الآية». ':'')+'اضغط على الآية لتفتحها.</div>';
  if(layer!=='n'){ IO=new IntersectionObserver(E=>E.forEach(x=>{ if(x.isIntersecting){ IO.unobserve(x.target); fillL(x.target.parentNode,+x.target.parentNode.dataset.wa); } }),{rootMargin:'600px'}); document.querySelectorAll('.wa .l').forEach(x=>IO.observe(x)); }
  $('fsR').oninput=ev=>{ fs=+ev.target.value; LS.set('maw.fs',fs); $('wL').style.setProperty('--fs',fs+'px'); };
  if(!again){ const on=cur>f&&document.querySelector('.wa.on'); if(on) requestAnimationFrame(()=>window.scrollTo(0,Math.max(0,on.getBoundingClientRect().top+scrollY-innerHeight*.3))); else window.scrollTo(0,0); } }
async function fillL(box,i){ const my=seq, el=box.querySelector('.l'), a=D.ayat[i];
  try{ if(layer==='m'){ const U=wordsOf(a,await Gharib.load()); if(my!==seq) return; el.innerHTML=U.map(x=>'<span class="w">'+esc(x.t)+'</span>: '+esc(x.m)).join('<br>'); }
    else { if(!PUB) await pubGet(); if(my!==seq) return; if(!PUB){ el.innerHTML='<span class="small">تعذّر فتح القراءات. تأكد من الاتصال بالإنترنت.</span>'; return; } const r=PUB.pubReadings(a.s,a.a), B=r.none||r.error?{farsh:[]}:PUB.brief(r,esc); el.innerHTML=B.farsh.join(''); }
  }catch(e){ if(my===seq) el.innerHTML='<span class="small">تعذّر الفتح الآن. تأكد من الاتصال بالإنترنت.</span>'; } }

// ---------- علوم السورة ----------
const PARTS=[['t','التعريف'],['c','عدد الآي'],['m','المقصد'],['f','الفضائل'],['h','الإحصاء']];
const SCH=['المدني الأول','المدني الأخير','المكي','الكوفي','البصري','الشامي'];
// بلد القارئ: عدد أهله هو المنسوب إليه
const TOWN={nafi:[[0,1],'نافع مدني'],abu_jafar:[[0,1],'أبو جعفر مدني'],ibn_kathir:[[2],'ابن كثير مكي'],abu_amr:[[4],'أبو عمرو بصري'],yaqub:[[4],'يعقوب بصري'],ibn_amir:[[5],'ابن عامر شامي'],kufa:[[3],'']};
const IMAM={qalun:'nafi',warsh:'nafi',ibn_wardan:'abu_jafar',ibn_jammaz:'abu_jafar',bazzi:'ibn_kathir',qunbul:'ibn_kathir',duri_abi_amr:'abu_amr',susi:'abu_amr',ruways:'yaqub',rawh:'yaqub',hisham:'ibn_amir',ibn_dhakwan:'ibn_amir'};
function town(){ let k='hafs'; try{ k=localStorage.getItem('mus.riw')||'hafs'; }catch(e){} const t=TOWN[IMAM[k]||'kufa']; return {on:t[0],t:'المظلَّل عدد '+(t[0][0]===3?'أهل الكوفة، وهو المعمول به في رواية '+(RN[k]||'حفص'):{0:'أهل المدينة',2:'أهل مكة',4:'أهل البصرة',5:'أهل الشام'}[t[0][0]]+'، بلد قارئ روايتك ('+(RN[k]||k)+')، ف'+t[1])}; }
const who=m=>{ const L=[]; if((m&3)===3) L.push('المدنيان'); else { if(m&1) L.push(SCH[0]); if(m&2) L.push(SCH[1]); } for(let i=2;i<6;i++) if(m&(1<<i)) L.push(SCH[i]); return L; };
const bits=m=>{ let n=0; for(;m;m&=m-1) n++; return n; };
function ilm(s){ const [f,e]=range(s), my=seq; if(!PARTS.some(x=>x[0]===part)) part='t'; s0=0;
  $('main').innerHTML=tabs()+head(s,'السورة '+AR(s)+' في ترتيب المصحف')+'<div class="chs five">'+PARTS.map(x=>'<button type="button" class="chip'+(x[0]===part?' on':'')+'" data-si="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><div id="ilT"><div class="small">جارٍ الفتح…</div></div>'; window.scrollTo(0,0);
  load().then(()=>{ if(my===seq) ({t:tarif,c:adad,m:maqsad,f:fadail,h:ihsa})[part]($('ilT'),s,IL[s-1],f,e); near(); },()=>{ if(my===seq){ $('ilT').innerHTML='<div class="small">تعذّر فتح بيانات السور. تأكد من الاتصال بالإنترنت.</div><button type="button" class="chip">أعد المحاولة</button>'; $('ilT').querySelector('button').onclick=()=>ilm(s); } }); }
// the book pages these buttons lead to are made ready while he reads (the nearest ones, one after another), and at once when a finger comes down on one
const spOf=b=>{ const i=b.dataset.sp.lastIndexOf(':'), k=b.dataset.sp.slice(0,i); return [k,+b.dataset.sp.slice(i+1)+B[k].off]; };
async function near(){ const my=seq, S=new Set(); if(!TafScan.warm) return; for(const b of [...$('ilT').querySelectorAll('.pgb[data-sp]'),...$('ilT').querySelectorAll('.nms [data-sp]')]) S.add(b.dataset.sp); let n=0; for(const x of S){ if(my!==seq||++n>10) return; await TafScan.warm(...spOf({dataset:{sp:x}}),2); } }
document.addEventListener('pointerdown',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-sp]'); if(b&&TafScan.warm) TafScan.warm(...spOf(b),0); },{passive:true});
const kv=L=>'<dl class="kv">'+L.filter(Boolean).map(x=>'<dt>'+x[0]+'</dt><dd>'+x[1]+'</dd>').join('')+'</dl>';
function tarif(el,s,r,f,e){ const p0=pageOf(f), p1=pageOf(e), j0=partOf(META.juz,f), j1=partOf(META.juz,e), to=(a,b)=>a===b?AR(a):AR(a)+' إلى '+AR(b);
  el.innerHTML=kv([['النزول',r.nz+' '+pgBtn('si-dani',r.ds,'الداني')],
     ['ترتيب نزولها',r.o?AR(r.o)+' من ١١٣ في رواية جابر بن زيد '+pgBtn('si-dani',135,'الداني'):'لم تُذكر الفاتحة في رواية جابر بن زيد التي ساقها الداني '+pgBtn('si-dani',135,'الداني')],
     ['موضعها','الصفحة '+to(p0,p1)+'، الجزء '+to(j0,j1)],
     ['بم افتُتحت',r.op+' <span class="small">(الأنواع العشرة في «الإتقان»، النوع الستون)</span>']])
    +'<h2 style="margin-top:8px">أسماؤها</h2>'+(r.nm.length?'<div class="small">أسماؤها الأخرى كما جمعتها منيرة الدوسري؛ اضغط على الاسم لترى دليله ودرجته في صفحة الكتاب.</div><div class="nms">'+r.nm.map(x=>'<button type="button" data-sp="si-names:'+x[1]+'">'+esc(x[0])+'</button>').join('')+'</div>':'<div class="small">لم يذكر لها كتاب «أسماء سور القرآن وفضائلها» اسمًا آخر في فهرسه.</div>')
    +pgBtn('si-names',r.np,'أسماء سور القرآن وفضائلها'); }
function adad(el,s,r){ const T=town(), mn=Math.min(...r.c), mx=Math.max(...r.c), N=9;
  const row=d=>{ const a=D.ayat[idx[s+':'+d[0]]], W=a.u.split(' '), w=d[1], l=Math.max(0,w-2), n=bits(d[2]), not=n>3; return '<div class="df1"><span class="q">'+(l?'… ':'')+W.slice(l,w).map(esc).join(' ')+' <b>'+esc(W[w])+'</b></span><span class="n">'+AR(d[0])+'</span><span class="y">'+(not?'لم يعدّها: '+who(63&~d[2]).join('، '):'عدّها: '+who(d[2]).join('، '))+(d[3]?' <button type="button" class="pgb" style="padding:0" data-note="'+esc(d[3])+'">*</button>':'')+'</span></div>'; };
  el.innerHTML='<div class="six">'+r.c.map((n,i)=>'<div'+(T.on.includes(i)?' class="on"':'')+'><b>'+AR(n)+'</b><span>'+SCH[i]+'</span></div>').join('')+'</div><div class="small">'+T.t+'.</div>'
    +(r.d.length?'<h2 style="margin-top:8px">المواضع المختلف في عدّها ('+AR(r.d.length)+')</h2><div class="small">الكلمة الملوَّنة هي رأس الآية عند من عدّها، والرقم آيتها في عدّ الكوفيين.</div>'+r.d.slice(0,N).map(row).join('')+(r.d.length>N?'<details><summary class="more">بقية المواضع ('+AR(r.d.length-N)+')</summary>'+r.d.slice(N).map(row).join('')+'</details>':''):'<p>اتفق أهل العدد كلهم على عدد آيها ومواضع رؤوسها.</p>')
    +(mn===mx&&r.d.length?'<div class="small">فالعدد واحد عند الجميع، والخلاف في المواضع.</div>':'')+pgBtn('si-dani',r.ds,'البيان في عدّ آي القرآن للداني'); }
const book=(el,k,p,t)=>{ el.innerHTML='<div class="small">'+t+'</div><div id="bkP"></div>'; TafScan.page($('bkP'),k,p+B[k].off); };
function maqsad(el,s,r){ book(el,'si-mq'+r.mq[0],r.mq[1],'مقصود السورة عند البقاعي، تحت عنوان «مقصودها» في هذه الصفحة. اضغط على الصفحة لتكبيرها وتقليب ما بعدها.'); }
function fadail(el,s,r){ book(el,'si-fd'+r.fd[0],r.fd[1],'ما صحّ في فضلها مع تخريجه عند الطرهوني، يبدأ من هذه الصفحة. والسور التي لم يصح في فضلها حديث يخصها يذكرها مع أخواتها في باب واحد.'); }

// ---------- إحصاء يحسبه البرنامج ----------
const MRK=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g, LTR='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
const plain=w=>w.replace(MRK,'').replace(/[^\u0621-\u064A\u0671]/g,''), one=w=>plain(w).replace(/[ٱأإآ]/g,'ا').replace(/ى|ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ت').replace(/ء/g,'');
const JL=/^(?:ا|و|ف|ءا|ا?ف|ا?و)?[بتل]?(?:ا?لله)م?$/;
function count(f,e){ const n={}, end={}; let W=0, L=0, al=0, lo=f, sh=f, lw=0, sw=1e9; const rep=new Map();
  for(let i=f;i<=e;i++){ const ws=D.ayat[i].u.split(' ').filter(w=>plain(w)); W+=ws.length; if(ws.length>lw){ lw=ws.length; lo=i; } if(ws.length<sw){ sw=ws.length; sh=i; }
    for(const w of ws){ L+=plain(w).length; const o=one(w); for(const c of o) n[c]=(n[c]||0)+1; if(JL.test(o)) al++; }
    const t=one(ws[ws.length-1]), c=t[t.length-1]; end[c]=(end[c]||0)+1; const k=ws.map(plain).join(' '); rep.set(k,(rep.get(k)||[]).concat(D.ayat[i].a)); }
  return {W,L,n,end,al,lo,lw,sh,sw,rep:[...rep.values()].filter(x=>x.length>1)}; }
const NM={'ا':'الألف','ب':'الباء','ت':'التاء','ث':'الثاء','ج':'الجيم','ح':'الحاء','خ':'الخاء','د':'الدال','ذ':'الذال','ر':'الراء','ز':'الزاي','س':'السين','ش':'الشين','ص':'الصاد','ض':'الضاد','ط':'الطاء','ظ':'الظاء','ع':'العين','غ':'الغين','ف':'الفاء','ق':'القاف','ك':'الكاف','ل':'اللام','م':'الميم','ن':'النون','ه':'الهاء','و':'الواو','ي':'الياء'};
const mara=n=>n===1?'مرة واحدة':n===2?'مرتين':AR(n)+(n%100>=3&&n%100<=10?' مرات':' مرة'), kal=n=>n===1?'كلمة واحدة':n===2?'كلمتان':AR(n)+(n%100>=3&&n%100<=10?' كلمات':' كلمة');
function ihsa(el,s,r,f,e){ const c=count(f,e), top=Object.entries(c.n).sort((a,b)=>b[1]-a[1]).slice(0,3), no=LTR.filter(x=>!c.n[x]), en=Object.entries(c.end).sort((a,b)=>b[1]-a[1]), N=e-f+1;
  const go=i=>'<button type="button" class="pgb" style="padding:0" data-wa="'+i+'">الآية '+AR(D.ayat[i].a)+'</button>';
  el.innerHTML=kv([['الكلمات',AR(c.W)],['الحروف',AR(c.L)],['لفظ الجلالة',c.al?mara(c.al):'لم يرد'],
     ['أكثر الحروف',top.map(x=>NM[x[0]]+' ('+AR(x[1])+')').join('، ')],
     ['حروف لم ترد',no.length?no.map(x=>NM[x]).join('، '):'وردت الحروف كلها'],
     ['أواخر الآي',en.slice(0,3).map(x=>NM[x[0]]+' ('+AR(x[1])+')').join('، ')+(en.length>3?'، وغيرها':'')],
     N>1&&['أطول آية',go(c.lo)+'، '+kal(c.lw)],N>1&&['أقصر آية',go(c.sh)+'، '+kal(c.sw)],
     c.rep.length&&['آيات تكررت',c.rep.slice(0,4).map(L=>L.length>4?'آية تكررت '+mara(L.length)+' (أولها '+AR(L[0])+')':(L.length===2?'الآيتان ':'الآيات ')+L.map(AR).join('، ')).join('؛ ')+(c.rep.length>4?'، وغيرها':'')]])
   +'<div class="src">هذا حساب البرنامج، لا نقل عن كتاب: من نص المصحف برواية حفص وعدّ الكوفيين، والحرف ما رُسم في المصحف دون الألف الخنجرية والحروف الصغيرة، والبسملة لا تُحسب إلا في الفاتحة. وصور الألف والهمزة على الألف كلها ألف، والتاء المربوطة تاء. وعدّ الأقدمين للكلم والحروف يختلف باختلاف طريقتهم.</div>'; }

// ---------- الضغطات ----------
document.addEventListener('click',ev=>{ const t=ev.target.closest('[data-sv],[data-ss],[data-sl],[data-si],[data-sp],[data-note],[data-wa]'); if(!t) return;
  if(t.dataset.sv){ if(t.dataset.sv!==view){ noteNow(); view=t.dataset.sv; show(cur); } return; }
  if(t.dataset.ss){ show(idx[(D.ayat[cur].s+ +t.dataset.ss)+':1']); return; }
  if(t.dataset.sl){ layer=t.dataset.sl; LS.set('maw.layer',layer); draw(); return; }
  if(t.dataset.si){ part=t.dataset.si; LS.set('maw.ilm',part); draw(); return; }
  if(t.dataset.sp){ const i=t.dataset.sp.lastIndexOf(':'), k=t.dataset.sp.slice(0,i); TafScan.zoom(k,+t.dataset.sp.slice(i+1)+B[k].off); return; }
  if(t.dataset.note){ const n=t.closest('.df1'); if(n.nextElementSibling&&n.nextElementSibling.className==='tip') n.nextElementSibling.remove(); else n.insertAdjacentHTML('afterend','<div class="tip" style="font-size:16px">'+esc(t.dataset.note)+'</div>'); return; }
  if(t.dataset.wa!=null){ view='a'; show(+t.dataset.wa); } });
return {tabs,draw,get view(){ return view; },set view(v){ view=V[v]?v:'a'; },set part(p){ part=p; },count,load}; })();
