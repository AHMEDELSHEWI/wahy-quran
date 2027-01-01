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
async function raw(){ let res=null, c=null; try{ c=await caches.open(CACHE); res=await c.match(FILE); }catch(e){}
  if(!res){ res=await fetch(FILE); if(!res.ok) throw new Error('http '+res.status); if(c) try{ await c.put(FILE,res.clone()); }catch(e){} }
  const buf=await res.arrayBuffer(), u=new Uint8Array(buf); if(u[0]!==0x1f||u[1]!==0x8b){ const t=new TextDecoder().decode(buf); if(t.includes('(1:1:1:1)')) return t; try{ await (await caches.open(CACHE)).delete(FILE); }catch(x){} throw new Error('not the file'); }   // a network's sign-in page kept once is not read as an empty analysis for good
  if(typeof DecompressionStream==='undefined') throw new Error('old');
  try{ return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }catch(e){ try{ await (await caches.open(CACHE)).delete(FILE); }catch(x){} throw e; } }
const FIX='IND=2:87:22 2:272:28 2:279:17 2:281:15 3:5:4 3:23:16 3:25:15 3:161:21 4:49:13 4:77:47 4:108:14 4:124:15 4:127:9 5:70:14 5:106:45 6:160:11 6:160:16 7:203:12 8:60:33 9:32:7 9:94:17 9:96:11 9:105:3 9:127:10 10:15:30 10:47:12 10:54:21 10:104:21 10:109:3 11:12:5 11:27:8 11:27:13 11:84:19 11:88:20 11:91:9 11:105:2 12:36:8 12:36:14 12:36:25 12:78:13 12:111:11 14:38:9 16:59:1 16:70:4 16:90:9 16:111:15 17:13:12 17:18:16 17:71:14 17:107:14 18:110:6 20:107:2 22:30:16 22:46:16 23:37:7 23:62:12 24:40:23 24:47:7 26:218:2 28:20:6 28:53:2 28:57:14 28:80:14 28:84:11 29:51:7 32:11:2 33:2:3 33:34:3 34:6:1 35:18:30 35:28:9 35:36:7 36:20:6 36:78:8 38:70:2 39:7:8 39:10:17 39:42:2 39:69:15 40:16:5 40:28:7 40:40:5 40:67:23 41:6:6 41:35:2 41:35:7 45:22:13 45:24:8 45:34:3 46:9:18 46:19:9 46:25:8 50:17:2 50:41:3 53:4:5 53:12:4 53:26:18 53:35:5 53:40:4 53:41:2 55:27:1;NOM=4:8:6 4:8:7 7:160:18 9:2:13 9:10:10 9:51:10 9:67:2 9:71:2 9:73:8 9:95:13 10:57:12 11:41:6 11:41:7 13:18:24 13:29:5 16:29:7 17:94:8 18:46:6 18:46:7 18:55:8 19:76:6 19:76:7 22:13:8 22:78:40 22:78:42 24:43:35 24:57:8 27:2:1 27:77:2 28:36:11 29:25:22 29:53:5 29:68:16 33:37:19 34:43:23 37:48:2 38:31:5 38:52:2 39:23:22 39:32:14 39:38:22 39:38:29 39:60:13 41:44:15 41:44:25 43:63:3 44:41:4 45:11:2 45:21:13 45:34:9 46:32:14 47:12:21 47:25:11 47:32:15 49:9:2 53:23:25 55:12:4 55:54:7 57:13:4 57:15:10 57:15:13;GEN=3:87:9 3:124:13 3:125:15 6:130:21 8:9:11 8:42:7 8:67:14 9:2:9 9:3:26 9:31:10 9:52:7 9:113:12 10:10:9 10:21:7 11:10:5 11:17:13 11:24:2 11:60:4 11:97:6 11:97:9 11:119:15 12:20:4 12:38:4 12:46:15 12:58:3 12:94:9 12:100:12 13:8:6 14:6:13 14:37:8 16:30:13 16:90:7 16:90:8 16:97:7 17:1:11 17:15:15 17:26:3 17:70:4 18:33:2 18:82:5 18:93:5 18:96:8 20:110:4 21:28:4 22:76:4 23:17:5 23:27:17 23:50:3 23:50:9 24:13:5 26:11:2 26:44:6 26:48:2 26:48:3 26:61:6 26:95:2 26:197:8 26:198:5 27:61:13 28:3:5 28:3:6 28:7:4 28:8:3 28:9:3 28:10:4 28:27:7 28:28:6 28:38:23 28:42:4 28:76:6 30:38:3 30:50:14 31:22:11 32:21:4 33:13:6 33:33:8 34:9:6 34:13:7 35:1:12 35:1:13 35:18:5 35:18:18 36:9:4 36:45:7 36:60:5 37:8:5 37:46:1 37:114:5 37:120:4 38:45:7 38:69:7 39:7:19 39:10:11 39:28:4 39:37:11 40:3:7 40:24:3 40:28:6 40:37:6 40:37:20 40:40:14 40:45:8 40:46:11 41:14:6 41:25:8 41:39:17 41:50:7 42:20:14 43:38:9 43:51:10 43:57:4 44:17:5 46:12:4 46:30:9 48:10:10 48:16:8 48:26:19 49:1:7 49:13:7 51:7:2 53:7:3 53:9:3 53:27:9 53:38:5 53:49:4 53:56:5 54:41:4 55:17:2 55:17:4 55:78:4 56:18:2 57:12:8 57:27:9 58:9:14 58:12:10 58:13:5 58:13:6;ACC=2:38:11 2:260:8 3:152:24 4:161:2 6:36:5 7:117:6 9:40:36 9:49:13 9:52:6 9:78:7 9:101:17 9:107:20 10:2:3 10:93:3 11:40:12 11:40:13 11:50:3 11:61:3 11:68:7 11:84:3 11:96:3 11:102:6 11:110:3 11:117:5 11:119:11 12:5:5 12:21:8 12:23:19 12:30:8 12:43:14 12:63:12 12:65:19 12:69:7 12:76:17 12:80:11 12:111:20 13:3:14 13:3:15 13:14:18 14:5:3 14:29:1 14:33:5 14:35:10 14:39:9 15:43:2 16:7:7 16:28:4 16:62:10 16:64:11 16:76:4 16:89:21 16:89:23 17:2:2 17:4:10 17:8:9 17:16:7 17:18:15 17:55:14 17:59:12 17:60:10 17:63:7 17:69:7 17:70:3 17:101:3 17:101:8 18:1:11 18:18:6 18:18:8 18:32:7 18:100:2 18:102:12 21:3:4 21:29:10 21:48:3 21:60:3 21:72:3 21:72:4 21:78:1 21:78:2 21:79:2 21:83:1 21:84:15 21:85:2 21:89:1 21:90:5 22:11:20 23:27:18 23:45:3 23:45:4 23:49:3 23:64:4 25:22:5 25:35:3 25:35:7 25:38:2 25:53:4 26:10:4 26:17:4 26:19:2 26:22:7 26:36:3 26:51:7 26:65:2 27:10:2 27:15:3 27:15:4 27:36:3 27:45:5 27:60:13 27:80:4 28:15:10 28:23:14 28:27:6 28:31:3 28:43:3 28:43:10 28:43:13 28:54:4 28:59:16 28:76:2 29:12:9 29:27:3 29:27:4 29:36:3 29:39:1 29:51:13 29:54:4 30:52:4 31:3:1 31:12:3 32:13:6 32:13:12 32:23:3 32:23:12 33:30:11 33:31:10 33:40:4 33:48:6 33:53:16 33:68:3 33:69:8 34:10:3 34:16:8 34:18:8 34:37:8 34:46:8 34:46:9 35:1:9 35:42:9 36:12:4 36:14:4 37:59:3 37:105:3 37:123:2 37:139:2 38:25:7 38:26:13 38:30:3 38:34:3 38:40:4 38:41:3 38:43:8 38:45:4 38:45:5 38:45:6 38:56:1 38:85:2 39:21:29 39:23:7 39:42:17 40:11:4 40:11:6 40:23:3 40:26:5 40:53:3 40:53:4 40:53:6 40:54:1 40:54:2 40:60:12 40:67:28 40:81:3 41:17:5 41:45:3 42:9:11 42:17:6 42:45:19 43:46:3 43:80:7 44:56:7 45:16:3 46:33:16 47:19:14 48:6:19 48:27:5 50:8:2 50:37:4 51:49:5 53:13:4 53:19:3 53:20:1 53:20:3 53:41:4 53:42:4 53:45:3 53:45:5 53:47:4 53:50:4 53:51:1 56:62:4 57:28:9 69:25:10;IND PASS=21:47:7 36:54:3;-PASS=3:159:5 6:80:4 16:88:7 17:35:4 17:97:26 18:13:10 23:35:4 23:82:3 26:21:4 29:18:2 37:16:2 37:53:2 39:73:18 50:3:2 56:47:4;PASS=4:140:11 9:35:2 9:35:7 11:18:9 13:4:13 14:16:4 18:29:20 21:43:14 33:19:12 37:47:7 40:46:2 42:45:2 46:20:2 46:34:2;PERF 3MP=2:167:11 7:38:21 48:25:34 59:9:2;PERF 3MS=7:190:2 7:190:8 9:74:20 9:75:6 65:7:20 79:32:2;PERF 3MD=26:61:2;PERF=7:189:13 59:7:29;IMPF=79:22:3;IMPV 2MP -PASS=11:55:3;IMPV=12:101:18;1S=7:17:2;MOOD:JUS=2:85:16 2:85:18 2:233:23 2:282:112 5:41:39 8:73:7 9:8:3 9:39:2 9:40:2 9:50:8 9:50:14 9:74:26 9:74:31 9:96:6 11:14:2 11:38:13 14:8:4 14:31:5 14:31:7 14:34:7 15:3:2 15:3:3 16:18:2 17:25:7 17:53:3 17:110:9 18:20:3 18:20:5 18:20:7 18:29:19 18:82:33 22:27:5 22:29:2 24:32:9 24:49:5 24:54:7 24:54:16 24:54:17 26:37:1 33:20:8 33:54:2 33:54:5 35:4:2 35:14:2 35:16:4 39:7:2 39:7:12 40:12:11 43:83:2 43:83:3 45:14:4 47:36:7 47:36:8 47:37:4 47:38:22 48:16:15 48:16:21 49:14:16 52:44:2 52:44:7 54:2:2 54:2:4 54:2:5 62:3:4;MOOD:SUBJ=4:3:28 4:65:12 4:97:21 7:169:26 9:120:15 17:68:13 17:69:18 17:93:8 26:3:5 28:86:5 33:37:25 57:23:7 74:52:7';
const SETS=[/^(NOM|ACC|GEN)$/,/^(PERF|IMPF|IMPV)$/,/^[123][MF]?[SDP]$/];
function amend(F,y){ const drop=r=>{ for(let i=F.length-1;i>0;i--) if(r.test(F[i])) F.splice(i,1); }; if(y==='-PASS') return drop(/^PASS$/); if(y==='IND') return drop(/^MOOD:/); if(y.startsWith('MOOD:')) drop(/^MOOD:/); const r=SETS.find(r=>r.test(y)); if(r) drop(r); if(y==='PERF'||y==='IMPV') drop(/^MOOD:/); F.push(y); }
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
    /* marks of the corpus that the word's own ending or vowels contradict (a dual in -ayni marked nominative, «يُظْلَمُونَ» marked jussive, «زِدْنَٰهُمْ» marked passive …):
       put right here in memory only, the file itself stays as it is. Found by comparing every mark with the word's own shape and with a second, independent
       annotation (MASAQ, Sawalha et al.), Dec 24 2026; list and method: quran-corrector/bahth/ */
    for(const g of FIX.split(';')){ const [o,L]=g.split('='); for(const q of L.split(' ')){ const [s,a,w]=q.split(':'), wd=(W.get(s+':'+a)||[])[w-1]; if(!wd) continue; for(const x of wd.seg) if(x.k==='STEM') for(const y of o.split(' ')) amend(x.F,y); } }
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

// ما في البطاقة: تُقرأ المدونة لها بجانب الصفحة لا فيها (far.js)، فلا تقف الشاشة على الهاتف الضعيف
async function card0(k,wi,word){ const db=await load(), A=db.W.get(k), i=wordAt(A,wi,word); if(i<0) return null; const wd=A[i];
  return {parts:describe(wd),root:wd.root,lem:wd.lem,rc:wd.root?(db.roots.get(rk(wd.root))||[]).length:0,lc:wd.lem?db.lems.get(wd.lem)||0:0}; }
// بطاقة في نافذة الكلمة
async function mount(el,a,wi,word){ if(!el) return; el.innerHTML='<div class="small">جارٍ تحميل التحليل الصرفي…</div>';
  let wd=null; try{ const q=[a.s+':'+a.a,wi,word]; wd=await (DB||!window.Far?card0(...q):Far.ask('morph',q).catch(e=>{ if(e&&e.net) throw e; return card0(...q); })); }catch(e){ el.innerHTML=''; return; } if(!el.isConnected) return;
  if(!wd){ el.innerHTML=''; return; } const {parts,rc,lc}=wd;
  el.innerHTML='<div class="mrph" style="border:1px solid #cfe3d6;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fbfdfb">'
    +'<div style="font-weight:700;color:var(--green);margin-bottom:4px">التحليل الصرفي</div>'
    +'<div style="line-height:1.9">'+parts.map(esc).join('<br>')+'</div>'
    +(wd.root?'<div style="margin-top:6px">الجذر: <b>'+esc(spaced(wd.root))+'</b>، ورد '+cnt(rc,'mara')+(wd.lem?'، والكلمة «'+esc(wd.lem)+'» '+cnt(lc,'mara'):'')+'</div>'
      +'<button type="button" class="mrRoot" style="font:inherit;font-size:15px;margin-top:8px;padding:7px 12px;border-radius:18px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35">كل مشتقات الجذر في القرآن</button>':'')
    +'<div class="small" style="margin-top:6px">المصدر: المدونة القرآنية العربية، corpus.quran.com</div></div>';
  const b=el.querySelector('.mrRoot'); if(b) b.onclick=()=>{ try{ document.getElementById('wd').close(); }catch(e){} open(wd.root); }; }

// ---------- البحث بالجذر: نافذته في bahth.js داخل صندوق البحث الواحد (adawat.js) ----------
function open(q){ window.Adawat.openSearch({mode:'jidhr',q:q||''}); }
const madA=s=>String(s||'').replace(/آ/g,'ءا'), alf=s=>madA(s).replace(/وٰ/g,'ا').replace(/\u0670/g,'ا'),
  LV=[s=>sk(madA(s)), s=>sk(alf(s)).replace(/ا/g,''), s=>sk(alf(s)).replace(/[اء]/g,''), sk2];   // الأقرب رسمًا أولًا: بحروفها كلها، ثم بلا ألف، ثم بلا ألف ولا همزة، ثم بلا حروف المد
function ixR(db,i){ db.ix=db.ix||[]; if(db.ix[i]) return db.ix[i]; const f=LV[i], M=db.ix[i]=new Map();      // يُبنى مرة واحدة عند أول حاجة إليه
  for(const [,A] of db.W) for(const wd of A){ if(!wd) continue; const r=wd.root?rk(wd.root):''; for(const t of new Set([f(wd.form),f(wd.lem)])){ if(!t) continue; let e=M.get(t); if(!e) M.set(t,e=new Map()); e.set(r,(e.get(r)||0)+1); if(!r&&!e.pos) e.pos=wd.pos; } } return M; }
// جذور كلمة كُتبت: {r:[الجذور]} أو {lv,t,pos} لما لا جذر له، أو null
function rootsFor(db,qs){ if(!sk(qs)) return null; if(db.roots.has(rk(qs))) return {r:[rk(qs)]};
  const nl=sk(qs).replace(/^[وف]?[بك]?ال(?=..)|^[وف]?لل(?=..)/,''); if(nl!==sk(qs)&&!ixR(db,0).get(LV[0](qs))){ const r=rootsFor(db,nl); if(r) return r; }
  for(let i=0;i<LV.length;i++){ const t=LV[i](qs), e=t&&ixR(db,i).get(t); if(!e) continue; const bare=e.get('')||0, L=[...e].filter(x=>x[0]).sort((x,y)=>y[1]-x[1]);
    return bare>L.reduce((s,x)=>s+x[1],0)?{lv:i,t,pos:POS[e.pos]||''}:{r:L.map(x=>x[0])}; }      // أكثرها بلا جذر: اسم علم أو حرف أو ضمير
  return null; }

return {load,mount,card0,open,rootsFor,LV,describe,ar,parse,rk,sk};
})();
