// فوائد من البرامج القرآنية الأخرى (طلب الشيخ أحمد، ٢١ ديسمبر ٢٠٢٦): أُعيد بناء الفكرة لا نقل المحتوى.
// ١) متون التجويد والقراءات (كبرنامج «متون»): في ملف mutun.js، ويُفتح من هنا.
// ٢) خطة الحفظ والمراجعة (كبرنامج «مُفصّل» و«بركة»): مقدار وأيام وتاريخ ختام، من الأول أو من الآخر، مراجعة قريبة وبعيدة، وتأجيل يعيد الجدولة.
// ٣) الإذاعات ومكتبة القرّاء (كإذاعة القرآن الكريم وTvQuran والمنشاوي): بث مباشر وسور كاملة من mp3quran.net، بلا إعلانات.
// ٤) معاني الكلمات: تعلّم واختبر (كبرنامج «غريب»): مراحل لكل سورة، بطاقات ثم أسئلة، ومراجعة ما أخطأت فيه.
// يعمل فوق الصفحة من خلال window.MushafCtx، ويضيف أزراره إلى قائمة «المزيد» بنفسه.
(function(){
'use strict';
const C=()=>window.MushafCtx;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }};
const sname=s=>{ try{ return C().D().names[s-1]||''; }catch(e){ return ''; } };
const strip=s=>String(s||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const DAY=864e5;
const ymd=d=>{ const x=new Date(d); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
const today=()=>ymd(Date.now());
const parseD=s=>{ const [y,m,d]=String(s).split('-').map(Number); return new Date(y,m-1,d); };
function dateAr(s){ const d=parseD(s); let g='',h='';
  try{ g=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d); }catch(e){ g=s; }
  try{ h=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(d); }catch(e){}
  return g+(h?'، '+h:''); }
function dayAr(s,w){ try{ return new Intl.DateTimeFormat('ar-EG',Object.assign({day:'numeric',month:'long'},w?{weekday:'long'}:{},s.slice(0,4)===today().slice(0,4)?{}:{year:'numeric'})).format(parseD(s)); }catch(e){ return AR(s); } }   // يوم وشهر، والسنة إن كانت غير هذه السنة، واسم اليوم إن طُلب
// العدد مع المعدود بالفصحى: آية واحدة، آيتان، ثلاث آيات، إحدى عشرة آية
const N={aya:['آية واحدة','آيتان','آيات','آية'],hissa:['حصة واحدة','حصتان','حصص','حصة'],page:['صفحة واحدة','صفحتان','صفحات','صفحة'],bayt:['بيت واحد','بيتان','أبيات','بيتًا'],kalima:['كلمة واحدة','كلمتان','كلمات','كلمة'],marhala:['مرحلة واحدة','مرحلتان','مراحل','مرحلة'],yawm:['يوم واحد','يومان','أيام','يومًا']};
// ob: 1 بعد فعل ينصبه (حفظت بيتين، بيتًا واحدًا)، 2 بعد حرف جر (في يومين)
const cnt=(n,k,ob)=>{ const w=N[k]; return n===1?(ob===1?w[0].replace(/^(\S+) واحد$/,'$1ًا واحدًا'):w[0]):n===2?(ob?w[1].replace(/ان$/,'ين'):w[1]):(n%100>=3&&n%100<=10)?AR(n)+' '+w[2]:AR(n)+' '+(n%100>=11?w[3]:w[3].replace(/ًا$/,'')); };
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

// ---------- واجهة مشتركة ----------
const CSS=`
.fw .bt{border-bottom:1px solid var(--line);padding:10px 2px 8px}
.fw .bt .h{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--soft)}
.fw .bt .n{min-width:34px;height:26px;border-radius:13px;background:#f4faf6;border:1px solid #cfe3d6;color:#1f5f35;display:inline-flex;align-items:center;justify-content:center;font-weight:700}
.fw .bt .n.m{background:var(--green);color:#fff;border-color:var(--green)}
.fw .bt .h button{font:inherit;font-size:14px;padding:4px 10px;border-radius:16px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}
.fw .bt .h .sp{flex:1}
.fw .bt.now{background:#f1f9f4}
.fw .bt .h .shY{font-size:14px;padding:4px 10px;border-radius:16px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35;text-decoration:none}
.fw .sh{font-family:"Amiri Quran Local","KFGQPC Local",serif;font-size:24px;line-height:2.05;color:var(--ink);margin:2px 0}
.fw .sh.a{padding-inline-start:28px}
.fw .sh.hid{color:transparent;background:repeating-linear-gradient(90deg,#eef3ef 0 14px,#f7faf8 14px 18px);border-radius:8px;cursor:pointer;user-select:none;min-height:38px}
.fw .ct{font-size:19px;font-weight:700;color:var(--green);margin:14px 0 4px}
.fw .card{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0;background:#fff}
.fw .card h4{margin:0 0 6px;font-size:18px;color:var(--green)}
.fw .card .q{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:25px;line-height:1.9}
.fw .big{font-size:26px;font-weight:700;color:var(--green)}
.fw .bar{height:10px;border-radius:5px;background:#eef3ef;overflow:hidden;margin:6px 0}.fw .bar i{display:block;height:100%;background:var(--green)}
.fw .lst{display:flex;flex-direction:column;gap:8px}
.fw .lst>button{font:inherit;text-align:start;padding:12px 14px;border-radius:14px;border:1px solid #cfe3d6;background:#f4faf6;color:#1d3b28;font-size:17px}
.fw .lst>button small{display:block;color:var(--soft);font-size:14px;margin-top:2px}
.fw .opt{display:block;width:100%;font:inherit;font-size:17px;text-align:start;padding:12px 14px;margin:8px 0;border-radius:12px;border:1px solid #cfe3d6;background:#fff;color:var(--ink);line-height:1.7}
.fw .opt.ok{background:#e8f6ec;border-color:#2e7d32}.fw .opt.no{background:#fdecec;border-color:#c62828}
.fw .stg{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.fw .stg button{font:inherit;font-size:15px;padding:10px 4px;border-radius:12px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35;min-height:58px}
#fwGh .stk{margin-top:0;padding:6px 0}#fwGh .gwr{padding:1px 0}#fwGh .ghT .sec{padding-block:7px}.fw .gwr{display:grid;grid-template-columns:32% minmax(0,1fr) auto;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:3px 0;font-size:15.5px;line-height:1.5}.fw .gwr b{display:block;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-weight:400;font-size:23px;line-height:1.8}.fw .gwr small{color:var(--soft);font-size:13px}.fw .gwr .gl{font:inherit;font-size:13px;line-height:1.2;color:#1f5f35;background:none;border:0;display:block;min-height:24px;padding:0;margin-inline-start:auto;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#b9d3c2;white-space:nowrap}.fw .stk{position:sticky;bottom:0;background:#fff;margin:0;padding:8px 0}.fw .stk .pri{padding:9px 18px}
.fw .stg.mny{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.fw .stg.six{grid-template-columns:repeat(6,minmax(0,1fr))}.fw .stg.mny button{min-height:42px;padding:2px 1px;line-height:1.25}.fw .stg.mny small{font-size:13px;white-space:nowrap}
.fw .stg button.d{background:#fff6dc;border-color:#e2c36b;color:#6b4d10}
.fw .tabs2{display:flex;gap:6px;margin:6px 0 10px}.fw .tabs2 button{flex:1;font:inherit;font-size:16px;padding:9px 6px;border-radius:12px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}
.fw .tabs2 button[aria-selected=true]{background:var(--green);color:#fff;border-color:var(--green)}
.fw .rad{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid var(--line)}
.fw .rad .t{flex:1;font-size:17px}.fw .rad .t small{display:block;color:var(--soft);font-size:13px}
.fw .rad button{font:inherit;font-size:15px;min-width:64px;padding:8px 10px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
.fw .rad.on{background:#f4faf6}
.fw .stars button{font-size:15px}
.fw .rad[hidden]{display:none}.fw .fwPg{align-items:center;justify-content:space-between;margin-top:6px}.fw .fwPg button{min-height:42px;min-width:84px}.fw .fwPg button:disabled{opacity:.35}.fw .ltb button{white-space:nowrap}
.fw .srg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}.fw .srg .rad{border:1px solid #d8e6dc;border-radius:7px;padding:0 2px;min-height:23px;justify-content:center;cursor:pointer;gap:0}.fw .srg .rad b{font-size:13px;font-weight:600;color:#1f5f35;white-space:nowrap}.fw .srg .rad.on{background:var(--green);border-color:var(--green)}.fw .srg .rad.on b{color:#fff}
.fw .srg .rad.sv{background:#e8f6ec;border-color:#7fb893}.fw .srg .rad.sv b::before{content:"✓ ";color:#2e7d32}.fw .srg .rad.qd{background:#fffbe9;border-color:#e2c36b}.fw .srg .rad.dl{background:#fff2c2;border-color:#b98a1c}.fw .srg .rad.on{background:var(--green);border-color:var(--green)}.fw .srg .rad.on b::before{color:#fff}
.fw .srg .rad small{display:block;font-size:10.5px;line-height:1.1;color:var(--soft)}.fw .srg.sz .rad{flex-direction:column;padding:1px}.fw .srg.sz .rad b{font-size:12px;line-height:1.25}
.fw .rcm{display:flex;gap:5px;margin:6px 0}.fw .rcm button{flex:1;font:inherit;font-size:15px;padding:5px 4px;border-radius:10px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35;white-space:nowrap}.fw .rcm button[aria-pressed=true]{background:#e3f1e8;border-color:var(--green);font-weight:700}
.fw .rgo{display:flex;gap:6px;align-items:center;margin:4px 0 6px}.fw .rgo .m{flex:1;font-size:14.5px;line-height:1.45}.fw .rgo button{font:inherit;font-size:15px;padding:6px 12px;min-height:36px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28;white-space:nowrap}.fw .rgo button.p{background:var(--green);border-color:var(--green);color:#fff}.fw .rgo button.r{border-color:#c62828;color:#b3261e}
.fw .pb{height:6px;border-radius:3px;background:#eef3ef;overflow:hidden;margin:2px 0 5px}.fw .pb i{display:block;height:100%;background:var(--green)}
.fw .ofr{display:flex;align-items:center;gap:7px;border-bottom:1px solid var(--line);min-height:35px}.fw .ofc{flex:0 0 37%;min-width:0;align-self:stretch;display:flex;align-items:center;gap:7px;cursor:pointer}.fw .ofr input{width:21px;height:21px;margin:0;accent-color:#0F6B4A;flex:none}
.fw .ofr .n{flex:1;min-width:0;font-size:14.5px;font-weight:700;color:#1d3b28;line-height:1.25}.fw .ofr .q{flex:1;min-width:0;font:inherit;font-size:14px;text-align:start;padding:4px 8px;border-radius:9px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fw .ofr .z{flex:0 0 25%;font:inherit;font-size:13px;text-align:start;border:0;background:none;color:var(--soft);padding:4px 0;line-height:1.25}.fw .ofr .z.d{color:#2e7d32;font-weight:700}
.fw .ofk{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}.fw .ofk button{font:inherit;font-size:14.5px;text-align:start;padding:6px 9px;border-radius:10px;border:1px solid #cfe3d6;background:#fff;color:#1d3b28;line-height:1.35}.fw .ofk button[aria-pressed=true]{background:#e3f1e8;border-color:var(--green)}.fw .ofk small{display:block;color:var(--soft);font-size:12.5px}
.fw .tabs2.t3 button{font-size:14.5px;padding:8px 3px}
/* شاشتا «دون إنترنت» وصفحة القارئ: كل ما فيهما في شاشة واحدة */
.fw.fit[open]{display:flex;flex-direction:column;height:calc(100dvh - 8px - env(safe-area-inset-top));max-height:none}.fw.fit>*{flex:none}.fw.fit>.bd{flex:1 1 0;min-height:0;max-height:none!important;overflow:auto;display:flex;flex-direction:column;padding:4px 10px 6px}
.fw.fit .top{padding:3px 12px}.fw.fit .top button{min-height:36px;padding:2px 12px;font-size:15px}.fw.fit .bd>.tb,.fw.fit #fwQl{flex:1 0 auto;display:flex;flex-direction:column}.fw.fit .tb>*,.fw.fit #fwQl>*{flex:none}.fw.fit .tb>#fwQl{flex:1 0 auto}
.fw.fit .tabs2{margin:2px 0 4px}.fw.fit .tabs2 button{min-height:36px;padding:3px}.fw.fit.su .tabs2,.fw.fit .bd>.small{display:none}.fw.fit .small{font-size:12.5px;line-height:1.5}
.fw.fit .rcm{margin:4px 0 2px}.fw.fit .rcm button{min-height:34px;padding:2px 4px;font-size:14.5px}.fw.fit .rgo{margin:3px 0}.fw.fit .rgo .m{font-size:13.5px;line-height:1.35}.fw.fit .rgo button{min-height:34px;padding:2px 10px;font-size:14px}
.fw.fit .tb .srg,.fw.fit #fwQl>.srg{flex:1 1 0;min-height:calc(var(--rw,19)*23px);max-height:calc(var(--rw,19)*42px);grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:minmax(21px,1fr);align-content:stretch;gap:2px 3px}.fw.fit .srg .rad{min-height:0;position:relative;padding:0 1px;overflow:hidden}.fw.fit .srg .rad b{font-size:12.5px;line-height:1.15}.fw.fit .srg.sz .rad{padding:0}.fw.fit .srg.sz .rad b{font-size:12px;line-height:1.15}.fw.fit .srg .rad small{font-size:10px;line-height:1}
.fw.fit .srg .rad.sv b::before{content:none}.fw.fit .srg .rad.sv::after{content:"✓";position:absolute;top:-1px;inset-inline-end:2px;font-size:10px;line-height:1.2;font-weight:700;color:#2e7d32}.fw.fit .srg .rad.sv.on::after{color:#fff}
.fw.fit .ofr{flex:1 1 34px!important;max-height:46px;min-height:30px}.fw.fit .ofr .n{font-size:13px;line-height:1.15}.fw.fit .ofr .q{min-height:28px;font-size:12.5px;line-height:1.1;padding:1px 6px;white-space:normal}.fw.fit .ofr .z{flex:0 0 19%;white-space:nowrap;min-height:28px;font-size:12px;padding:0}.fw.fit .ofr .z.d{flex-basis:48px}.fw.fit .ofk button{min-height:38px;padding:4px 9px}
.fw>.fwbar{position:relative;inset:auto;bottom:auto;margin:0;padding:4px 10px;height:54px;box-sizing:border-box;flex:none;box-shadow:none;border:0;border-top:1px solid #bfdcf7;border-radius:0;background:#eef5fd}
.fw.aud .bd{overflow:hidden}.fw.aud .bd>.tb{flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:7px}.fw.fit.aud .tb>.alist.alist,.fw.fit.aud #fwQl.alist{flex:1 1 0;min-height:0;overflow:hidden;display:block}.fw.fit.aud .bd>.src{display:block}.fw .src{text-align:center;padding-top:3px;line-height:1.4!important;font-size:12px!important}.fw.aud .akw:empty{display:none}
.fw .rqt button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px!important;font-weight:700}.fw .rqt button[aria-selected=true]{background:#e7f1fc;border-color:#1b62b0;color:#174f8d}
.fw .aof{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fw .ao{display:flex;align-items:center;gap:8px;min-height:60px;padding:6px 8px;border:1.5px solid #bfdcf7;border-radius:14px;background:#fff;font:inherit;color:#174f8d;text-align:start}.fw .ao .n{flex:1;min-width:0;font-size:17px;font-weight:700;line-height:1.25}.fw .ao small{display:block;font-size:13px;font-weight:400;color:#5a6b7a;white-space:nowrap}
.fw .rqg,.fw .rqg2{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;flex:none;color:#174f8d;background:#e7f1fc}.fw .rqg2{border-radius:10px}.fw .on>.rqg{color:#fff!important;background:#1b62b0!important}
.fw .rqs{display:flex;align-items:center;gap:6px;border:1px solid #d3dfe6;border-radius:12px;padding:0 10px;min-width:0;background:#fff}.fw .rqs input{flex:1;min-width:0;width:100%;border:0!important;outline:0;background:none;box-shadow:none!important;font:inherit;font-size:15.5px;padding:4px 0!important;min-height:36px;margin:0}.fw .rqs:focus-within{border-color:#1b62b0;box-shadow:0 0 0 1px #1b62b0}
.fw .akn{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px}.fw .akn button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 0 4px;border:1.5px solid transparent;border-radius:12px;background:none;font:inherit;font-size:13px;font-weight:700;line-height:1.3;color:#33433a;white-space:nowrap}.fw .akn button[aria-pressed=true]{background:var(--b);border-color:var(--c);color:var(--c)}
.fw .apg{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;margin-bottom:7px}.fw .apg button{height:34px;min-height:34px;padding:0 1px;border:1px solid #d3dfe6;border-radius:10px;background:#fff;font:inherit;font-size:13px;font-weight:700;line-height:1.1;color:#33433a;overflow:hidden}.fw .apg button[aria-pressed=true]{background:#45566a;border-color:#45566a;color:#fff}
.fw.fit.aud .alist.alist{position:relative}.fw .apn{position:absolute;inset:auto 0 0;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14.5px;color:#44574b}.fw .apn button{min-height:38px;min-width:88px;padding:2px 12px;border:1px solid #d3dfe6;border-radius:10px;background:#fff;font:inherit;font-size:15px;font-weight:700;color:#33433a}.fw .apn button:disabled{opacity:.35}.fw .acg{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));grid-auto-rows:var(--rh);gap:5px}.fw .rqc{display:flex;align-items:center;gap:8px;min-width:0;padding:2px 7px;border:1px solid #dfe8e3;border-radius:12px;background:#fff;font:inherit;text-align:start;color:#1d2b24}.fw .rqc .n{flex:1;min-width:0;font-size:14.5px;font-weight:700;line-height:1.3;overflow-wrap:break-word}.fw .rqc .rmzL{display:block;width:fit-content;max-width:100%;white-space:normal;font-size:12px;line-height:1.4}.fw .rqc.on,.fw .ap.on,.fw .ao.on{border-color:#1b62b0;background:#f3f8fe}
.fw .ash{display:grid;gap:6px}.fw .as{display:grid;grid-template-columns:104px minmax(0,1fr);align-items:center;gap:8px;border:1px solid #dfe8e3;border-radius:14px;padding:5px 9px 5px 6px;padding-inline:9px 6px}.fw .as>b{font-size:15.5px;line-height:1.35;color:#17603a}.fw .as>div{display:flex;flex-wrap:wrap;gap:5px}.fw .acg.sm .rqc{gap:5px;padding:1px 4px;border-radius:10px}.fw .acg.sm .n{font-size:13.5px;line-height:1.2}.fw .acg.sm .rqg,.fw .acg.sm .rqg2{width:24px;height:24px}.fw .acg.sm .rqg svg{width:13px;height:13px}.fw .acg.sm .rqg2 svg{width:16px;height:16px}.fw .acg.sm .rmzL{font-size:10.5px;padding:0 4px;line-height:1.35}.fw .ap{display:flex;align-items:center;gap:5px;min-height:40px;padding:2px 11px 2px 4px;border:1px solid #dfe8e3;border-radius:22px;background:#fff;font:inherit;font-size:14px;font-weight:700;color:#1d2b24;padding-inline:4px 9px}.fw .ap .rqg,.fw .ap .rqg2{width:30px;height:30px}
.fw .aqf{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:8px}.fw .arw{display:flex;align-items:center;gap:7px;min-height:42px;padding:2px 9px;border:1.5px solid #d9caf6;border-radius:12px;background:#fff;color:#5a34a0;font:inherit;font-size:14.5px;font-weight:700;line-height:1.25;text-align:start}.fw .arw span{flex:1;min-width:0}
.fw .arg{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:5px;height:100%}.fw .arg button{display:flex;align-items:center;gap:6px;min-height:0;padding:2px 10px;border:1px solid #e3daf5;border-radius:12px;background:#fff;font:inherit;font-size:14px;font-weight:700;line-height:1.2;color:#3d2a66;text-align:start}.fw .arg span{flex:1;min-width:0}.fw .arg small{color:#6a3fb5;background:#f1ebfc;border-radius:8px;padding:0 7px;font-size:12.5px}.fw .arg button[aria-pressed=true]{background:#f1ebfc;border-color:#6a3fb5}
.fw .rcm button{display:flex;align-items:center;justify-content:center;gap:5px}
@media(max-height:700px){.fw.fit .srg.sz .rad b{font-size:11px;line-height:1}.fw.fit .srg.sz .rad small{font-size:9px;line-height:.9}.fw .as{padding-block:3px}.fw .as>b{font-size:15px}.fw .ap{min-height:36px}.fw .ash{gap:5px}.fw .ao{min-height:52px}.fw.aud .bd>.tb{gap:5px}}
.fwIdle{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;height:54px;box-sizing:border-box;border-top:1px solid #dfe8e3;color:#5a6b7a;font-size:14px}.fwIdle[hidden]{display:none}.fw:not(.fit) .fwIdle,.fw.su .fwIdle{display:none}@media(max-height:760px){.fw.fit:not(.aud) .fwIdle{display:none}}@media(max-height:700px){.fw.fit .ofnt,.fw.fit .mra{display:none}.fw.fit .ofr{flex-basis:31px!important}.fw.fit:not(.aud) .bd>.small{font-size:12px!important}}@media(max-height:700px){.fw.fit.su>.fwbar{height:42px;padding:1px 10px}.fw.fit>#fwBar.trk{height:50px;padding-top:12px}.fw>#fwBar.trk button{min-height:34px;height:34px}.fw.fit.su>.fwbar button{min-height:36px;width:36px;min-width:36px}.fw.fit.su #fwQl>.srg{min-height:calc(var(--rw,19)*21px);grid-auto-rows:minmax(19px,1fr)}.fw.fit.su .rgo,.fw.fit.su .rcm{margin:1px 0}.fw.fit.su .top{padding-block:0}}
.fwbar{position:fixed;inset-inline:8px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:41;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.12);padding:8px 10px;display:flex;align-items:center;gap:8px}
.fwbar .t{flex:1;min-width:0;font-size:15px;line-height:1.3;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.fwbar .t>b{display:block;overflow:hidden;text-overflow:ellipsis;font-size:15px;color:#1d2b24}.fwbar .t>small{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#1b62b0;font-weight:700}
.fwbar .eq{display:none;align-items:flex-end;gap:2px;height:11px}.fwbar.run .eq{display:flex}.fwbar .eq u{width:3px;height:100%;border-radius:2px;background:#d98a00;transform-origin:bottom;animation:fwEq 1s ease-in-out infinite alternate}.fwbar .eq u:nth-child(2){animation-duration:.7s}.fwbar .eq u:nth-child(3){animation-duration:1.2s}@keyframes fwEq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}@media(prefers-reduced-motion:reduce){.fwbar .eq u{animation:none}}
#fwBar button{display:grid;place-items:center;padding:0;border:0;background:#fff;color:#1b62b0;border-radius:50%;min-width:40px;width:40px}#fwBar .pp{background:#1b62b0;color:#fff}body>#fwBar .ic0 .rmzT{zoom:.88}
#fwBar .sk{display:none;background:none;min-width:36px;width:36px}#fwBar.trk .sk{display:grid}#fwBar #fwR{display:none}#fwBar #fwC{display:none}#fwBar.trk.tm #fwC{display:inline;font-variant-numeric:tabular-nums;white-space:nowrap}#fwBar.hs .t{cursor:pointer}
#fwBar.trk{padding-top:13px}.fw>#fwBar.trk{height:64px}#fwBar.trk #fwR{display:block;position:absolute;inset:0 0 auto;width:100%;height:16px;margin:0;padding:0 8px;box-sizing:border-box;-webkit-appearance:none;appearance:none;background:none;cursor:pointer;touch-action:none;--d:left}[dir=ltr] #fwBar.trk #fwR{--d:right}
#fwBar #fwR::-webkit-slider-runnable-track{height:5px;border-radius:3px;background:linear-gradient(to var(--d),#1b62b0 var(--p,0%),#c3d8ee var(--p,0%))}#fwBar #fwR::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-5.5px;border:0;border-radius:50%;background:#1b62b0}#fwBar #fwR::-moz-range-track{height:5px;border-radius:3px;background:#c3d8ee}#fwBar #fwR::-moz-range-progress{height:5px;border-radius:3px;background:#1b62b0}#fwBar #fwR::-moz-range-thumb{width:16px;height:16px;border:0;border-radius:50%;background:#1b62b0}
@media(max-width:480px){#fwBar.trk .ic0{display:none}#fwBar.trk{gap:5px}}[dir=ltr] #fwBar .sk svg{transform:scaleX(-1)}
.fw .ofr .qq{flex:1;min-width:0;display:flex;align-self:stretch;align-items:center;gap:3px}.fw .ofr .q,.fw .omr .q{display:flex;align-items:center;gap:6px}.fw .ofr .q>span{flex:1;min-width:0}.fw .q .rqg{width:22px;height:22px}.fw .q.on{border-color:#1b62b0!important;background:#f3f8fe!important;color:#174f8d!important}.fw .ofr .qc{flex:none;display:grid;place-items:center;width:28px;min-height:28px;padding:0;border:0;background:none;color:#5a7363}.fw .ofr .qc:disabled{opacity:.3}
.fw .omr{display:flex;align-items:center;gap:8px;margin-top:3px}.fw .omr .q{flex:1;min-width:0;min-height:32px;padding:1px 6px;border:1px solid #cfe3d6;border-radius:9px;background:#f4faf6;color:#1f5f35;font:inherit;font-size:13px;text-align:start}.fw .omr .z{flex:0 0 24%;min-height:32px;border:0;background:none;color:#2e7d32;font:inherit;font-size:12px;font-weight:700;text-align:start;white-space:nowrap;padding:0}
.fwbar button{font:inherit;font-size:16px;min-width:44px;min-height:40px;border-radius:10px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
.fwbar[hidden],.fw [hidden]{display:none!important}
.fw .hfl{display:grid;gap:6px;align-content:start;margin-top:4px}.fw .hfc{min-height:50px;text-align:start}.fw .hfc small{display:block;font-weight:400;font-size:13px;color:var(--soft)}.fw .hfc.sv{background:#e8f6ec;border-color:#7fb893}.fw .hfc.dl{background:#fff2c2;border-color:#b98a1c}.fw .hfn{position:static;margin-top:2px}.fw.fit .srg.hfg.hfg{grid-template-columns:repeat(5,minmax(0,1fr));max-height:calc(var(--rw,19)*46px)}.fw.fit .srg.hfg .rad{flex-direction:column}@media(max-height:600px){.fw.fit .srg.hfg .rad small{display:none}}
/* نموذج الخطة: الحقول اثنان اثنان في شاشة واحدة */
.fw .hpf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3px 8px;align-items:end}.fw .hpf>*{grid-column:1/-1;margin:0;min-width:0}.fw .hpf>label.f{grid-column:auto}.fw .hpf>label.w2{grid-column:1/-1}.fw .hpf label.f{gap:1px;font-size:14.5px;line-height:1.35}.fw .hpf input,.fw .hpf select{font:inherit;font-size:16px;padding:3px 8px;min-height:38px;width:100%;min-width:0;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink)}.fw .hpf .small{line-height:1.4}
.fw .hpf .tp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.fw .hpf .tp button{font-size:14px;line-height:1.3;padding:3px 8px;min-height:38px;border-radius:12px}.fw .hpf #hfW{flex-wrap:nowrap;gap:3px}.fw .hpf #hfW button{flex:1 1 auto;font-size:13px;padding:0;min-height:36px;border-radius:10px;white-space:nowrap}.fw .hpf .card{padding:4px 10px;font-size:14px;line-height:1.45}.fw .hpf details .row{margin:4px 0 0;flex-wrap:nowrap}.fw .hpf .pri{padding:7px 18px}
@media(max-width:374px){.fw .hpf{gap:2px 6px}.fw .hpf input,.fw .hpf select,.fw .hpf .tp button{min-height:34px;padding-top:1px;padding-bottom:1px}}
.fw .hpS{padding:0;margin:6px 0}.fw .hpS>summary{padding:7px 12px;font-size:17px;font-weight:700;color:var(--green);cursor:pointer}.fw .hpS>div{padding:0 12px 8px}.fw .hpS .row{margin:6px 0}.fw .one>.hpS:not([open]),.fw .one>.hpB{display:none}.fw .hpB{gap:6px;margin:6px 0}.fw .hpB .sec{padding:7px 10px;font-size:15px}
.fw .hpg{display:grid;gap:4px;margin:4px 0}.fw .hpg.c2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.fw .hpg.c4{grid-template-columns:repeat(4,minmax(0,1fr))}.fw .hpg button{font:inherit;font-size:14.5px;line-height:1.35;min-height:38px;padding:3px 6px;border-radius:10px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35}.fw .hpg.c4 button{padding:3px 1px;font-size:14px}.fw .hpg small,.fw .hpl small{display:block;color:var(--soft);font-size:13px}
.fw .hpl{display:grid;grid-template-columns:minmax(0,1fr) 66px 50px 46px;gap:4px;align-items:center;padding:3px 0;border-bottom:1px solid var(--line);font-size:14.5px;line-height:1.35}
.fw .hl{background:#fff2c2;border-radius:4px}
.fw .ghT{margin-top:0;flex-wrap:nowrap;align-items:center}.fw .ghT .sec{white-space:nowrap}.fw .gp{flex:1;min-width:0;font-size:14.5px;color:var(--soft);line-height:1.4}.fw .gp .bar{margin:0 0 3px;height:8px}.fw .ghA{margin:8px 0}.fw .ghN{margin-top:8px}.fw .stg button.pg{box-shadow:inset 0 0 0 2px var(--green)}
.fw .ghQ{flex-wrap:nowrap}.fw .ghQ{gap:6px}.fw .ghQ button{padding:9px 8px;font-size:16px;white-space:nowrap}.fw .ghQ .pri{flex:1}
.fw .gay{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:23px;line-height:2;color:#444}.fw .opt.ok::before{content:"✓ ";color:#2e7d32}.fw .opt.no::before{content:"✗ ";color:#c62828}
.fw .ghG{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}.fw .ghG button{font:inherit;font-size:13px;line-height:1.1;padding:0;min-height:29px;border-radius:7px;border:1px solid #cfe3d6;background:#fff;color:#1d3b28;white-space:nowrap;overflow:hidden}.fw .ghG button.d{background:#fff6dc;border-color:#e2c36b}.fw .ghG button.on{box-shadow:inset 0 0 0 2px var(--green)}
@media(max-height:730px){.fw .ghG button{min-height:24px}.fw .stg:not(.mny) button{min-height:46px;padding:5px 4px}#fwGh .opt{padding:7px 12px;margin:6px 0}#fwGh .card{padding:8px 12px;margin:6px 0}.fw .gay{line-height:1.8}}
`;
let styled=false;
function style(){ if(styled) return; styled=true; try{ window.Adawat&&Adawat.style(); }catch(e){} const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }
function dialog(id,title){ style(); let d=document.getElementById(id);
  if(!d){ d=document.createElement('dialog'); d.id=id; d.className='idx wd adw fw'; d.setAttribute('aria-label',title);
    d.innerHTML='<div class="top"><b></b><button class="x">إغلاق</button></div><div class="bd"></div>';
    d.querySelector('.x').onclick=()=>d.close(); document.body.appendChild(d); }
  d.querySelector('.top b').textContent=title; return d; }
function show(d){ try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } }
function toast(t){ let el=document.getElementById('fwToast'); if(!el){ style(); el=document.createElement('div'); el.id='fwToast'; el.className='atoast'; document.body.appendChild(el); el.onclick=()=>{ el.hidden=true; }; }
  const h=[...document.querySelectorAll('dialog[open]')].pop()||document.body; if(el.parentNode!==h) h.appendChild(el);   // داخل الورقة المفتوحة وإلا اختفت وراءها
  el.textContent=t; el.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(()=>el.hidden=true,3500); }

// ١) المتون في ملفها mutun.js
const openMutun=(k,n)=>{ if(window.Mutun) Mutun.open(k,n); };
// تعذّر التحميل: الجملة ومعها زر يعيد المحاولة
function failed(b,t,again,back){ b.innerHTML='<div class="small">'+t+' تأكد من الاتصال بالإنترنت.</div><div class="row"><button type="button" class="sec">أعد المحاولة</button>'+(back?'<button type="button" class="sec">'+back[0]+'</button>':'')+'</div>'; const B=b.querySelectorAll('.row button'); B[0].onclick=again; if(back) B[1].onclick=back[1]; }

// =====================================================================
// ٢) خطة الحفظ والمراجعة
// =====================================================================
const hst=()=>{ const s=LS.get('mus.hifz',null); return s&&Array.isArray(s.plans)?s:{plans:[],cur:null}; };
const hsave=s=>{ const t=JSON.stringify(s); try{ window.Keep?Keep.put('mus.hifz',t):localStorage.setItem('mus.hifz',t); }catch(e){} };
const PCS=new Map();
function pieces(P){ const pk=[P.from,P.to,P.dir,P.unit,P.amt].join(); if(PCS.has(pk)) return PCS.get(pk); const x=pieces0(P); if(x.length){ if(PCS.size>12) PCS.clear(); PCS.set(pk,x); } return x; }
function pieces0(P){ const c=C(), A=c.ayat(); const ss=[]; for(let s=P.from;s<=P.to;s++) ss.push(s); if(P.dir==='b') ss.reverse();
  const segs=[], len=x=>(x.u||'').length+8;
  if(P.unit==='a'){ for(const s of ss){ const L=A.filter(x=>x.s===s); const g0=[];
      for(let i=0;i<L.length;i+=P.amt) g0.push(L.slice(i,i+P.amt));
      // بقية قصيرة في آخر السورة (أقل من نصف المقدار) تُضمّ إلى ما قبلها
      if(g0.length>1&&g0[g0.length-1].length*2<P.amt) g0[g0.length-2]=g0[g0.length-2].concat(g0.pop());
      g0.forEach(g=>segs.push(g)); } }
  else { // بالصفحات: الآيات بترتيب الخطة، مقطوعة على صفحات المصحف (قد تجمع الصفحة أكثر من سورة)
    const ord=[]; ss.forEach(s=>A.forEach(x=>{ if(x.s===s) ord.push(x); }));
    const byP=[]; ord.forEach(x=>{ const p=c.pageOf(x); const last=byP[byP.length-1]; if(last&&last.p===p) last.g.push(x); else byP.push({p,g:[x]}); });
    const cut=(g,k)=>{ const out=[], tot=g.reduce((t,x)=>t+len(x),0); if(g.length<=1||k<=1) return [g];
      let cur=[],acc=0,part=1;
      g.forEach((x,i)=>{ const tgt=tot*part/k; if(cur.length&&part<k&&Math.abs(acc-tgt)<=Math.abs(acc+len(x)-tgt)&&g.length-i>=k-part){ out.push(cur); cur=[]; part++; } cur.push(x); acc+=len(x); });
      if(cur.length) out.push(cur); return out; };
    if(P.amt<1) byP.forEach(o=>segs.push(...cut(o.g,Math.round(1/P.amt))));
    else if(P.amt%1){ let cur=[],n=0; byP.forEach(o=>{ const H=cut(o.g,2); H.forEach(h=>{ cur=cur.concat(h); n+=1/H.length; if(n>=P.amt-0.01){ segs.push(cur); cur=[]; n=0; } }); }); if(cur.length) segs.push(cur); }
    else { let cur=[],n=0; byP.forEach(o=>{ cur=cur.concat(o.g); n++; if(n>=P.amt){ segs.push(cur); cur=[]; n=0; } }); if(cur.length) segs.push(cur); } }
  return segs.map(g=>({s:g[0].s,a1:g[0].a,s2:g[g.length-1].s,a2:g[g.length-1].a,pg:c.pageOf(g[0]),n:g.length,A:g})); }
// the numbers are those of the mushaf on the screen (index.html, AYN)
const segTxt=g=>{ const c=C(), I=c.idx&&c.idx()||{}, nn=(s,a,w)=>{ const x=I[s+':'+a]; return x&&c.num?c.num(x,w):a; }, n1=nn(g.s,g.a1,0), n2=nn(g.s2||g.s,g.a2); return (g.s2&&g.s2!==g.s?'من سورة '+sname(g.s)+' الآية '+AR(n1)+' إلى سورة '+sname(g.s2)+' الآية '+AR(n2):'سورة '+sname(g.s)+' '+(n1===n2?'الآية '+AR(n1):'من الآية '+AR(n1)+' إلى '+AR(n2)))+'، صفحة '+AR(g.pg); };
function isStudy(P,ds){ return P.days.includes(parseD(ds).getDay())&&!(P.skip||[]).includes(ds); }
function schedule(P,segs){ // تاريخ كل حصة باقية: تبدأ من اليوم (أو من تاريخ البدء)، في أيام الحفظ وحدها، وما فات يُعاد توزيعه تلقائيًا
  const D0=new Set(P.done.map(x=>x.i)), out=[]; let d=parseD(P.start>today()?P.start:today());
  const doneToday=P.done.some(x=>x.d===today());
  const nx=()=>{ d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1); };   // يوم التقويم لا أربع وعشرون ساعة: يوم تغيير الساعة أطول أو أقصر
  if(doneToday&&ymd(d)===today()) nx();
  let guard=0; for(let i=0;i<segs.length&&guard<20000;guard++){ if(D0.has(i)){ i++; continue; } const ds=ymd(d); if(isStudy(P,ds)){ out.push(ds); i++; } nx(); }
  return out; }
function farSlice(P,segs){ // المراجعة البعيدة: صفحات ما حُفظ قبل الحصص القريبة، دورًا بعد دور
  const near=P.near||0, doneSegs=P.done.map(x=>segs[x.i]).filter(Boolean); const old=doneSegs.slice(0,Math.max(0,doneSegs.length-near));
  let pages=[]; const c=C();
  if(P.pre){ const A=c.ayat().filter(x=>x.s>=P.pre.from&&x.s<=P.pre.to); A.forEach(x=>{ const p=c.pageOf(x); if(!pages.includes(p)) pages.push(p); }); }
  old.forEach(g=>g.A.forEach(x=>{ const p=c.pageOf(x); if(!pages.includes(p)) pages.push(p); }));
  if(!pages.length||!P.far) return null; const rv=P.rv||{pos:0}; const pos=rv.pos%pages.length; const sl=[];
  for(let i=0;i<Math.min(P.far,pages.length);i++) sl.push(pages[(pos+i)%pages.length]);
  return {pages:sl,total:pages.length,doneToday:rv.d===today()}; }
// the plan was changed: what was memorised is kept by its ayat, not by the number of the portion
function remap(P,np){ const old=pieces(P), have=new Map(); P.done.forEach(x=>((old[x.i]||{}).A||[]).forEach(y=>have.set(y,x))); Object.assign(P,np);
  P.done=pieces(P).map((g,i)=>g.A.every(y=>have.has(y))?Object.assign({},have.get(g.A[g.A.length-1]),{i}):null).filter(Boolean).sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:x.i-y.i); }
const TPL=[
  {name:'جزء عمّ من سورة الناس',from:78,to:114,dir:'b',unit:'a',amt:5,days:[0,1,2,3,4,6],near:5,far:2},
  {name:'المفصّل من الآخر (من سورة ق إلى الناس)',from:50,to:114,dir:'b',unit:'p',amt:0.5,days:[0,1,2,3,4,6],near:5,far:3},
  {name:'سورة البقرة، نصف صفحة كل يوم',from:2,to:2,dir:'f',unit:'p',amt:0.5,days:[0,1,2,3,4,5,6],near:5,far:2},
  {name:'القرآن كله، صفحة كل يوم',from:1,to:114,dir:'f',unit:'p',amt:1,days:[0,1,2,3,4,6],near:5,far:5}];
function planForm(b,P0,onSave,ed){ b.classList.remove('one'); const c=C(), names=c.D().names; P0=P0||{name:'',from:78,to:114,dir:'b',unit:'a',amt:5,days:[0,1,2,3,4,6],near:5,far:2,start:today(),pre:null};
  const so=v=>names.map((n,i)=>'<option value="'+(i+1)+'"'+(i+1===v?' selected':'')+'>'+AR(i+1)+'. '+esc(n)+'</option>').join('');
  const AM={a:[1,2,3,4,5,7,10,15,20],p:[0.25,0.5,1,1.5,2,3]}; const amtLbl=(u,v)=>u==='a'?cnt(v,'aya'):({0.25:'ربع صفحة',0.5:'نصف صفحة',1:'صفحة',1.5:'صفحة ونصف',2:'صفحتان',3:'ثلاث صفحات'})[v];
  b.innerHTML='<div class="hpf"><div class="small">اختر نموذجًا أو اكتب خطتك، وإذا فاتتك حصة رُتّب الجدول من جديد.</div>'
    +'<div class="chips tp"'+(P0.pre?' hidden':'')+'>'+TPL.map((t,i)=>'<button type="button" data-t="'+i+'">'+esc(t.name)+'</button>').join('')+'</div>'
    +'<label class="f">اسم الخطة<input type="search" id="hfN" value="'+esc(P0.name)+'" placeholder="مثلًا: حفظ جزء عمّ"></label>'
    +'<label class="f">تاريخ البدء'+ArDate('hfS',P0.start||today())+'</label>'
    +'<label class="f">من سورة<select id="hfF">'+so(P0.from)+'</select></label><label class="f">إلى سورة<select id="hfT">'+so(P0.to)+'</select></label>'
    +'<label class="f w2">الاتجاه<select id="hfD"><option value="f"'+(P0.dir==='f'?' selected':'')+'>من أول النطاق إلى آخره</option><option value="b"'+(P0.dir==='b'?' selected':'')+'>من آخر سورة إلى أولها (كحفظ جزء عمّ من الناس)</option></select></label>'
    +'<label class="f">مقدار كل حصة بـ<select id="hfU"><option value="a"'+(P0.unit==='a'?' selected':'')+'>الآيات</option><option value="p"'+(P0.unit==='p'?' selected':'')+'>الصفحات</option></select></label><label class="f">المقدار<select id="hfA"></select></label>'
    +'<div class="small">أيام الحفظ</div><div class="chips" id="hfW">'+WD.map((w,i)=>'<button type="button" data-d="'+i+'" aria-pressed="'+P0.days.includes(i)+'">'+w+'</button>').join('')+'</div>'
    +'<label class="f">المراجعة القريبة: آخر<select id="hfNr">'+[0,3,5,7,10].map(v=>'<option value="'+v+'"'+(v===P0.near?' selected':'')+'>'+(v?cnt(v,'hissa'):'بلا مراجعة قريبة')+'</option>').join('')+'</select></label>'
    +'<label class="f">المراجعة البعيدة كل يوم<select id="hfFr">'+[0,1,2,3,5,10,20].map(v=>'<option value="'+v+'"'+(v===P0.far?' selected':'')+'>'+(v?cnt(v,'page'):'بلا مراجعة بعيدة')+'</option>').join('')+'</select></label>'
    +'<details'+(P0.pre?' open':'')+'><summary class="small">عندي محفوظ قديم أريد مراجعته مع الخطة</summary><div class="row"><label class="f">من سورة<select id="hfPF"><option value="0">لا شيء</option>'+so(P0.pre?P0.pre.from:0)+'</select></label><label class="f">إلى سورة<select id="hfPT">'+so(P0.pre?P0.pre.to:114)+'</select></label></div></details>'
    +'<div class="card" id="hfSum"></div><div class="row"><button class="pri" id="hfOk">احفظ الخطة</button>'+(hst().plans.length?'<button class="sec" id="hfX">رجوع</button>':'')+(ed?'<button class="sec" id="hfOff" style="color:#a3261c">ألغِ الخطة</button>':'')+'</div></div>';
  const $=id=>b.querySelector('#'+id);
  function fillA(v){ const u=$('hfU').value; $('hfA').innerHTML=AM[u].map(x=>'<option value="'+x+'"'+(x===v?' selected':'')+'>'+amtLbl(u,x)+'</option>').join(''); if(!AM[u].includes(v)) $('hfA').value=u==='a'?5:0.5; }
  fillA(P0.amt);
  const read=()=>({ name:$('hfN').value.trim(), from:Math.min(+$('hfF').value,+$('hfT').value), to:Math.max(+$('hfF').value,+$('hfT').value), dir:$('hfD').value, unit:$('hfU').value, amt:+$('hfA').value,
    days:[...b.querySelectorAll('#hfW [aria-pressed=true]')].map(x=>+x.dataset.d), start:$('hfS').value||today(), near:+$('hfNr').value, far:+$('hfFr').value,
    pre:+$('hfPF').value?{from:Math.min(+$('hfPF').value,+$('hfPT').value),to:Math.max(+$('hfPF').value,+$('hfPT').value)}:null });
  function sum(){ const P=Object.assign({done:[],skip:[]},read()); if(!P.days.length){ $('hfSum').innerHTML='اختر يومًا واحدًا على الأقل.'; return; }
    const segs=pieces(P), sch=schedule(P,segs), A=segs.reduce((t,g)=>t+g.n,0);
    $('hfSum').innerHTML=cnt(segs.length,'hissa')+'، فيها '+cnt(A,'aya')+'، '+(P.days.length===7?'كل يوم':'في '+cnt(P.days.length,'yawm',2)+' من كل أسبوع')+'.<br>الختام المتوقّع: <b>'+esc(dateAr(sch[sch.length-1]||P.start))+'</b>.<br>أول حصة: '+esc(segs[0]?segTxt(segs[0]):''); }
  b.querySelector('.hpf details').ontoggle=e=>{ b.querySelector('.tp').hidden=e.target.open; };   // the old memorised part takes the place of the ready plans, so all stays on one screen
  b.onchange=e=>{ if(e.target.id==='hfU') fillA(); sum(); };
  b.onclick=e=>{ const t=e.target.closest('button'); if(!t) return;
    if(t.dataset.d!=null){ t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')!=='true'); sum(); return; }
    if(t.dataset.t!=null){ const T=TPL[+t.dataset.t]; planForm(b,Object.assign({},T,{start:today(),pre:null},ed?{id:P0.id}:null),onSave,ed); return; }
    if(t.id==='hfX'){ openPlan(); return; }
    if(t.id==='hfOff'){ askOffPlan(P0); return; }
    if(t.id==='hfOk'){ const P=read(); if(!P.days.length) return; if(!P.name) P.name='حفظ من سورة '+sname(P.from)+(P.to!==P.from?' إلى سورة '+sname(P.to):''); onSave(P); } };
  sum(); }
const rkey=()=>{ try{ return window.Riw&&Riw.cur()||'hafs'; }catch(e){ return 'hafs'; } };
function addPlan(np){ const s=hst(); np.id='h'+Date.now(); np.done=[]; np.skip=[]; np.rv={pos:0}; np.riw=rkey(); s.plans.push(np); s.cur=np.id; hsave(s); return np.id; }
// a plan cancelled is kept whole with its log (s.gone, thirty at most) and comes back as it was; its missed days are shared out again
function offPlan(id){ const s=hst(), P=s.plans.find(x=>x.id===id); if(!P) return; s.plans=s.plans.filter(x=>x!==P); if(s.cur===id) s.cur=s.plans[0]&&s.plans[0].id||null; s.gone=[Object.assign({},P,{off:today()})].concat(s.gone||[]).slice(0,30); hsave(s); }
function backPlan(id){ const s=hst(), P=(s.gone||[]).find(x=>x.id===id); if(!P) return; s.gone=s.gone.filter(x=>x!==P); delete P.off; s.plans.push(P); s.cur=id; hsave(s); }
function askOffPlan(P){ P=hst().plans.find(x=>x.id===P.id); if(!P) return; Ask('أتلغي خطة «'+P.name+'»؟ يبقى سجلّها محفوظًا، وتعيدها متى شئت.',{yes:'نعم، ألغِها',red:1}).then(ok=>{ if(!ok) return; offPlan(P.id); const d=document.getElementById('fwPlan'); if(d&&d.open) d.close(); Himma.hzOff(P,1); }); }
const editPlan=(b,P)=>planForm(b,P,np=>{ const s=hst(), Q=s.plans.find(x=>x.id===P.id); if(!Q) return openPlan(); remap(Q,np); s.cur=Q.id; hsave(s); openPlan(); },1);
const newPlan=np=>{ addPlan(np); openPlan(); };
function openPlan(){ const d=dialog('fwPlan','خطة الحفظ والمراجعة'), b=d.querySelector('.bd'); show(d); const s=hst();
  let P=s.plans.find(x=>x.id===s.cur)||s.plans[0];
  if(!P){ planForm(b,null,newPlan); return; }
  const segs=pieces(P), sch=schedule(P,segs), c=C(); const D0=new Set(P.done.map(x=>x.i)), kn=P.done.length; let k=0; while(D0.has(k)) k++;
  const ayDone=P.done.reduce((t,x)=>t+((segs[x.i]||{}).n||0),0), ayAll=segs.reduce((t,g)=>t+g.n,0), pct=ayAll?Math.floor(100*ayDone/ayAll):0;
  const tdy=today(), doneToday=P.done.filter(x=>x.d===tdy), study=isStudy(P,tdy), started=P.start<=tdy;
  let h='<div class="row" style="margin:0 0 4px"><b style="font-size:19px;color:var(--green);flex:1">'+esc(P.name)+'</b>'+(s.plans.length>1?'<select id="hpSel" style="max-width:48%">'+s.plans.map(x=>'<option value="'+x.id+'"'+(x.id===P.id?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':'')+'</div>'
    +'<div class="bar"><i style="width:'+pct+'%"></i></div><div class="small">'+(kn?'حفظت '+cnt(ayDone,'aya',1)+' من '+AR(ayAll)+' ('+AR(pct)+'٪)، وأنهيت '+cnt(kn,'hissa',1)+' من '+AR(segs.length)+'.':'في الخطة '+cnt(segs.length,'hissa')+'، فيها '+cnt(ayAll,'aya')+'.')+((P.skip||[]).length?' وأجّلت '+cnt(P.skip.length,'hissa',1)+'.':'')
    +(k<segs.length?' الختام المتوقّع: '+esc(dateAr(sch[sch.length-1])):' أتممت الخطة، فبارك الله لك.')+(P.riw&&P.riw!=='hafs'&&window.Riw?' الرواية: '+esc(Riw.SN[P.riw]||'')+'.':'')+'</div>';
  // كل قسم سطر واحد يُفتح وحده، فتبقى الخطة كلها في شاشة واحدة
  const due=k<segs.length&&study&&started&&!doneToday.length, skipT=(P.skip||[]).includes(tdy), far=farSlice(P,segs), on=k<segs.length?'d':far?'f':'l', part=(id,t,x)=>'<details class="card hpS" name="hpS" data-p="'+id+'"'+(on===id?' open':'')+'><summary>'+t+'</summary><div>'+x+'</div></details>';
  // حصة اليوم
  if(k<segs.length){ const g=segs[k];
    const when=due?'':!started?'تبدأ الخطة '+dayAr(P.start,1)+'.':(doneToday.length?'أنجزت حصة اليوم، والقادمة ':skipT?'أجّلت حصة اليوم، والقادمة ':'اليوم ليس من أيام الحفظ، والحصة القادمة ')+dayAr(sch[0],1)+'.';
    h+=part('d',due?'حصة اليوم':'الحصة القادمة',(when?'<div class="small">'+esc(when)+'</div>':'')+'<div class="big" style="font-size:20px">'+esc(segTxt(g))+'</div><div class="small">الحصة رقم '+AR(k+1)+'، '+cnt(g.n,'aya')+'. وإذا سمّعتَها كلها والنص مخفي سُجِّلت وحدها.</div>'
      +'<div class="row"><button class="sec" data-a="open" data-s="'+g.s+'" data-y="'+g.a1+'">افتح الموضع</button><button class="pri" data-a="tasmi" data-s="'+g.s+'" data-y="'+g.a1+'">سمِّع غيبًا</button></div>'
      +'<div class="row"><button class="pri" data-a="done">أنجزت هذه الحصة</button>'+(due?'<button class="sec" data-a="skip">أجّل حصة اليوم</button>':skipT?'<button class="sec" data-a="unskip">ألغِ التأجيل</button>':'')+'</div>'); }
  // المراجعة القريبة
  const near=P.done.slice(-(P.near||0)).filter(x=>x.d!==tdy).map(x=>segs[x.i]).filter(Boolean);
  if(P.near&&near.length) h+=part('n','المراجعة القريبة: آخر '+(near.length===1?'حصة':cnt(near.length,'hissa',2)),'<div class="small">اضغط الحصة لتفتح موضعها.</div><div class="hpg'+(near.length>5?' c2':'')+'">'+near.map(g=>'<button data-a="open" data-s="'+g.s+'" data-y="'+g.a1+'">'+esc(segTxt(g))+'</button>').join('')+'</div>');
  if(far) h+=part('f','المراجعة البعيدة: '+cnt(far.pages.length,'page')+(far.doneToday?' ✓':''),'<div class="small">'+(far.doneToday?'راجعت اليوم، وهذه صفحات الغد.':'صفحات اليوم من محفوظك القديم، والمراجعة تدور على '+cnt(far.total,'page',2)+'.'+' اضغط الصفحة لتفتحها.')+'</div><div class="hpg c4">'
    +far.pages.map(p=>{ const a=c.ayahsOfPage(p).find(x=>x.s>0)||{}; return '<button data-a="page" data-p="'+p+'">صفحة '+AR(p)+'<small>'+esc(sname(a.s))+'</small></button>'; }).join('')+'</div>'
    +(far.doneToday?'':'<div class="row"><button class="pri" data-a="rvdone">أنجزت المراجعة البعيدة</button></div>'));
  // السجل
  if(P.done.length) h+=part('l','سجل الحصص ('+AR(P.done.length)+')','<div class="hpl"><b>الحصة</b><b>التاريخ</b><b>التقييم</b><b>الأخطاء</b></div><div id="hpL"></div><div class="row"><button class="sec" data-a="undo">تراجع عن آخر إنجاز</button></div>');
  const rowL=x=>{ const g=segs[x.i]; return '<div class="hpl"><span>'+(g?esc(segTxt(g)):'')+(x.n?'<small>'+esc(x.n)+'</small>':'')+'</span><span>'+esc(dayAr(x.d))+'</span><span>'+esc(['','ضعيف','مقبول','جيد','جيد جدًا','ممتاز'][x.r]||'')+'</span><span>'+AR(x.e||0)+'</span></div>'; };
  h+='<div class="row hpB"><button class="sec" data-a="new">خطة جديدة</button><button class="sec" data-a="edit">عدّل الخطة</button><button class="sec" data-a="del" style="color:#b23b3b">ألغِ الخطة</button></div>';
  b.innerHTML=h;
  // قسم غير حصة اليوم يملأ الشاشة وحده، وبإغلاقه تعود حصة اليوم
  b.classList.remove('one'); b.querySelectorAll('.hpS').forEach((x,i,L)=>{ x.ontoggle=()=>{ if(x.open) L.forEach(o=>{ if(o!==x) o.open=false; }); const q=b.querySelector('.hpS[open]'), d0=b.querySelector('.hpS[data-p=d]'); b.classList.toggle('one',!!q&&q!==d0); if(!q&&d0&&d0!==x) d0.open=true; if(x.open&&x.dataset.p==='l'){ const R=b.querySelector('#hpL'); R.innerHTML=''; b.refit=Adawat.pager(d,R,P.done.slice().reverse(),rowL); } }; if(x.open) x.ontoggle(); });
  const save=()=>{ const s=hst(); const i=s.plans.findIndex(x=>x.id===P.id); if(i>=0) s.plans[i]=P; s.cur=P.id; hsave(s); };
  const sel=b.querySelector('#hpSel'); if(sel) sel.onchange=()=>{ const s=hst(); s.cur=sel.value; hsave(s); openPlan(); };
  const inRiw=()=>{ if(P.riw&&window.Riw&&Riw.cur()!==P.riw) try{ Riw.set(P.riw); }catch(e){} };   // the plan is memorised in one riwaya: its places open in it
  b.onclick=e=>{ const t=e.target.closest('[data-a]'); if(!t) return; const a=t.dataset.a;
    const goA=()=>{ const A=c.ayat().find(x=>x.s===+t.dataset.s&&x.a===+t.dataset.y); if(A){ d.close(); inRiw(); c.select(A); } return A; };
    if(a==='open') goA();
    else if(a==='page'){ d.close(); inRiw(); c.go(+t.dataset.p); }
    else if(a==='tasmi'){ if(goA()){ setTimeout(()=>{ try{ if(!c.hidden()) c.toggleHide(); }catch(e){} toast('أخفيتُ النص. اضغط زر التسميع وابدأ من أول الحصة.'); },350); } }
    else if(a==='skip'){ P.skip=(P.skip||[]).concat(today()); save(); toast('أجّلتُ حصة اليوم، وأعدتُ توزيع الباقي.'); openPlan(); }
    else if(a==='unskip'){ P.skip=P.skip.filter(x=>x!==today()); save(); openPlan(); }
    else if(a==='undo'){ P.done.pop(); save(); openPlan(); }
    else if(a==='rvdone'){ const f=farSlice(P,segs); P.rv={pos:((P.rv||{}).pos||0)+(f?f.pages.length:0),d:today()}; save(); openPlan(); }
    else if(a==='del') askOffPlan(P);
    else if(a==='new') planForm(b,null,newPlan);
    else if(a==='edit') editPlan(b,P);
    else if(a==='done') doneForm(); };
  function doneForm(){ let errN=0; try{ const L=c.lastErrs(); const g=segs[k], o=(s,a)=>s*1000+ +a; for(const q in L||{}){ const [s,a]=q.split(':').map(Number); if(o(s,a)>=o(g.s,g.a1)&&o(s,a)<=o(g.s2||g.s,g.a2)) errN+=(L[q]||[]).filter(e=>e.sev==='red').length; } }catch(e){}
    const g=segs[k]; b.innerHTML='<div class="card"><h4>'+esc(segTxt(g))+'</h4><div class="small">كيف كان حفظك؟</div><div class="chips stars" id="hdR">'+['ضعيف','مقبول','جيد','جيد جدًا','ممتاز'].map((x,i)=>'<button type="button" data-r="'+(i+1)+'" aria-pressed="'+(i===3)+'">'+x+'</button>').join('')+'</div>'
      +'<div class="row"><label class="f">عدد الأخطاء<input type="search" id="hdE" inputmode="numeric" maxlength="4" value="'+AR(errN)+'"></label></div><div class="row"><label class="f">ملاحظة<input type="search" id="hdN" placeholder="مثلًا: أخطأت في متشابه الآية ٣"></label></div>'
      +'<div class="row"><button class="pri" id="hdOk">سجّل الإنجاز</button><button class="sec" id="hdX">رجوع</button></div></div>';
    b.onclick=e=>{ const t=e.target.closest('button'); if(!t) return;
      if(t.dataset.r){ b.querySelectorAll('#hdR button').forEach(x=>x.setAttribute('aria-pressed',x===t)); return; }
      if(t.id==='hdX'){ openPlan(); return; }
      if(t.id==='hdOk'){ const r=+(b.querySelector('#hdR [aria-pressed=true]')||{dataset:{r:4}}).dataset.r;
        P.done.push({i:k,d:today(),r,e:+b.querySelector('#hdE').value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||0,n:b.querySelector('#hdN').value.trim()}); save(); toast('سجّلتُ الحصة، بارك الله في حفظك.'); openPlan(); } }; }
}

// The plan as the wird sheet and the harvest see it (himma.js, hasad.js). heard(): a portion recited whole from memory is recorded by itself,
// with the mistakes heard in it, and so is the day's far review; nothing has to be ticked.
let AIX=null; const aidx=a=>{ if(!AIX){ AIX=new Map(); C().ayat().forEach((x,i)=>AIX.set(x,i)); } return AIX.get(a); };
const nextOf=P=>{ const D=new Set(P.done.map(x=>x.i)); let k=0; while(D.has(k)) k++; return k; };
window.Hifz={ add:T=>addPlan(Object.assign({},T,{days:T.days.slice(),start:today(),pre:null})),
  drop(id){ const s=hst(); s.plans=s.plans.filter(x=>x.id!==id); if(s.cur===id) s.cur=s.plans[0]&&s.plans[0].id||null; hsave(s); },
  open(id){ const s=hst(); if(s.plans.some(x=>x.id===id)){ s.cur=id; hsave(s); } openPlan(); },
  edit(id){ const P=hst().plans.find(x=>x.id===id); if(!P) return; const d=dialog('fwPlan','خطة الحفظ والمراجعة'); show(d); editPlan(d.querySelector('.bd'),P); },
  off:offPlan, back:backPlan, gone:()=>(hst().gone||[]).map(P=>({id:P.id,name:P.name,off:P.off})),
  create(o){ const d=dialog('fwPlan','خطة الحفظ والمراجعة'); show(d); planForm(d.querySelector('.bd'),o?Object.assign({name:'',from:78,to:114,dir:'f',unit:'a',amt:5,days:[0,1,2,3,4,6],near:5,far:2,start:today(),pre:null},o):null,newPlan); },   // o: a plan begun from an ayah's own bar (adawat.js)
  lengthOf(T){ const n=pieces(T).length, w=T.days.length; return w===7?'في '+cnt(n,'yawm',2):cnt(n,'hissa')+'، '+cnt(w,'yawm')+' في الأسبوع'; },
  list:()=>hst().plans.map(P=>{ const n=pieces(P), a=n.reduce((t,g)=>t+g.n,0), d=P.done.reduce((t,x)=>t+((n[x.i]||{}).n||0),0); return {id:P.id,name:P.name,pct:a?Math.floor(100*d/a):0,end:nextOf(P)>=n.length}; }),
  due:()=>hst().plans.map(P=>{ const n=pieces(P), k=nextOf(P), t=today(), D=P.done.filter(x=>x.d===t); if(P.start>t) return null; const far=farSlice(P,n), rv=far&&!far.doneToday?'المراجعة: '+cnt(far.pages.length,'page'):'';
    if(D.length) return {id:P.id,name:P.name,done:!rv,txt:(D.length===1?'أنجزتَ حصة اليوم':'أنجزتَ '+cnt(D.length,'hissa',1)+' اليوم')+(rv?'، وبقيت '+rv:'')+'.'}; if(k>=n.length||!isStudy(P,t)) return rv?{id:P.id,name:P.name,done:false,txt:rv+'.'}:null;
    return {id:P.id,name:P.name,done:false,txt:segTxt(n[k])+(rv?'، و'+rv:'')+'.'}; }).filter(Boolean),
  byHand(o){ const S=new Set(); hst().plans.forEach(P=>{ const n=pieces(P); P.done.forEach(x=>{ if(!x.auto) ((n[x.i]||{}).A||[]).forEach(a=>{ const i=aidx(a); if(!(o[i]&2)) S.add(i); }); }); }); return S.size; },
  heard(M,riw){ if(!M.size) return; const s=hst(), t=today(), got=[]; let ch=0;
    s.plans.forEach(P=>{ if(P.riw&&P.riw!==riw) return; const n=pieces(P); for(;;){ const k=nextOf(P), g=n[k]; if(!g||!g.A.every(a=>M.has(aidx(a)))) break; const e=g.A.reduce((z,a)=>z+M.get(aidx(a)),0); P.done.push({i:k,d:t,r:e===0?5:e<=2?4:e<=5?3:2,e,n:'',auto:1}); ch=1; got.push('سجّلتُ حصة الحفظ: '+segTxt(g)+(e?'، والأخطاء '+AR(e):'، بلا أخطاء')+'.'); }
      const f=farSlice(P,n); if(f&&!f.doneToday){ const mine=new Set(); if(P.pre) C().ayat().forEach(a=>{ if(a.s>=P.pre.from&&a.s<=P.pre.to) mine.add(a); }); P.done.forEach(x=>{ if(x.d!==t) ((n[x.i]||{}).A||[]).forEach(a=>mine.add(a)); });
        const A=f.pages.flatMap(p=>C().ayahsOfPage(p).filter(a=>mine.has(a))); if(A.length&&A.every(a=>M.has(aidx(a)))){ P.rv={pos:((P.rv||{}).pos||0)+f.pages.length,d:t}; ch=1; got.push('سجّلتُ المراجعة البعيدة لليوم.'); } } });
    if(!ch) return; hsave(s); const tell=()=>{ if(C().isLive&&C().isLive()) return setTimeout(tell,1500); toast(got.slice(0,2).join(' ')); }; tell(); } };

// =====================================================================
// ٣) الإذاعات ومكتبة القرّاء (mp3quran.net، مجاني بلا إعلانات)
// شكلها منذ ٢٥ ديسمبر ٢٠٢٦ (طلبه «زود شكل الإذاعات وأيقوناتها»): أيقونة لكل نوع (rmz.js)، وبطاقة لكل قارئ، ومشايخه أولًا وتسجيلات كل شيخ معًا، والتشغيل
// والإيقاف رمزان، وما يعمل الآن في شريط ثابت أسفل الورقة، وكل صفحة من الأسماء كاملة بلا تمرير، وأزرارها أول اسم فيها بدل صف الحروف.
// =====================================================================
const NEVER=/ياسر\s*الدوسري|ديبان/;   // قاعدته: لا تُعتمد قراءة ياسر الدوسري أبدًا (إبراهيم الدوسري قارئ آخر)، ولا أحمد ديبان («مش عاوز احمد ديبان خالص»، ٢٣ ديسمبر ٢٠٢٦): لا في المكتبة ولا في الإذاعات ولا في التنزيل
const nmFix=s=>String(s||'').replace(/(^|\s)عبد(?=ال)/g,'$1عبد ').replace(/(^|\s)(?:ابراهيم|أبراهيم)(?=\s|$)/g,'$1إبراهيم').replace(/(^|\s)اسماعيل(?=\s|$)/g,'$1إسماعيل').replace(/(^|\s)اسلام(?=\s|$)/g,'$1إسلام').replace(/\s+/g,' ').trim();   // «عبدالحكم» في قائمة المصدر، و«عبد الحكم» في البرنامج كله
// لكل إذاعة أكثر من مصدر، أولها بث الإذاعة نفسها (موقعها misrquran.gov.eg، وهيئة الإذاعة والتلفزيون السعودية)، فإن سكت واحد انتقل البرنامج وحده إلى الذي بعده (قوله ١ يناير ٢٠٢٧ عن القاهرة: «مش شغالة»)
const FIXED=[{name:'إذاعة القرآن الكريم من القاهرة',short:'القاهرة',src:['https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8','https://stream.radiojar.com/8s5u5tpdtwzuv','https://radio.xecod.com/station/quran-cairo'],big:1},
  {name:'إذاعة القرآن الكريم من السعودية',short:'السعودية',src:['https://live.kwikmotion.com/sbrksaquranradiolive/ksaquranradio/chunks.m3u8','https://stream.radiojar.com/0tpy1h0kxtzuv']}].map(r=>Object.assign(r,{url:r.src[0]}));
// بث موقع القاهرة معه صورة (نحو ١٦٠ ميغابايت في الساعة)، فعلى بيانات الهاتف تُقدَّم المصادر الصوتية الخالصة
const srcOf=u=>{ const r=FIXED.find(f=>f.url===u), c=navigator.connection; return !r?u:r.big&&c&&(c.type==='cellular'||c.saveData)?r.src.slice(1).concat(r.src[0]):r.src; };
let AU=null, NOW=null;
const live=()=>!!(NOW&&NOW.k&&NOW.k.live);
// المصدر التالي لما يعمل الآن: النسخة المحفوظة ثم المصدر، أو مصادر الإذاعة واحدًا بعد واحد. يعيد false إذا نفدت
function nextSrc(){ const n=NOW; if(!n||++n.i>=n.L.length*(live()?2:1)) return false; const t=live()?0:AU.currentTime||n.at||0; n.at=t; n.t0=Date.now(); n.ct=-1; AU.src=n.L[n.i%n.L.length]; AU.play().catch(()=>{}); return true; }
function start(){ const n=NOW; n.i=0; n.t0=Date.now(); n.ct=-1; n.bad=false; AU.src=n.L[0]; AU.play().catch(()=>{}); }
function toggle(){ if(!AU||!NOW) return; if(!AU.paused&&!AU.error&&!NOW.bad){ AU.pause(); return; } if(AU.error||NOW.bad||live()){ NOW.at=live()?0:AU.currentTime||NOW.at||0; start(); return; } AU.play().catch(()=>{}); }
// التقديم والتأخير (قوله ١ يناير ٢٠٢٧: «لو عاوز أقدّم أو أأخّر»): موضع يُسحب، وعشر ثوانٍ إلى الأمام أو الخلف. ولا موضع لبث مباشر
const len=()=>AU&&!live()&&isFinite(AU.duration)&&AU.duration>0?AU.duration:0;
const clock=s=>{ s=Math.max(0,Math.floor(s||0)); const h=Math.floor(s/3600), m=Math.floor(s/60)%60, p=n=>String(n).padStart(2,'0'); return AR((h?h+':'+p(m):m)+':'+p(s%60)); };
function seek(t){ const d=len(); if(!d) return; AU.currentTime=Math.max(0,Math.min(d-.3,t)); times(); }
let DRAG=null;
function times(){ const bar=document.getElementById('fwBar'); if(!bar||!NOW) return; const d=len(), r=bar.querySelector('#fwR'), T=bar.querySelector('#fwC'), t=DRAG==null?AU.currentTime||0:DRAG*d/1000; bar.classList.toggle('trk',!!d); if(!d) return;
  if(DRAG==null){ r.value=Math.round(1000*t/d); } r.style.setProperty('--p',(r.value/10)+'%'); const x=clock(t)+' / '+clock(d); if(T.textContent!==x){ T.textContent=x; r.setAttribute('aria-valuetext',x); } }
// موضعه من كل ختمة يُحفظ، فإذا ضغط اسمها عاد إليه
let SAVED=0; function keepAt(now){ const x=NOW&&NOW.k&&NOW.k.x; if(!x||!AU||(!now&&Date.now()-SAVED<4000)||!(AU.currentTime>0)) return; SAVED=Date.now(); const o=LS.get('mus.recAt',{}); o[x.m]=[NOW.k.s,Math.floor(AU.currentTime),SAVED]; const K=Object.keys(o); if(K.length>40){ K.sort((a,b)=>o[a][2]-o[b][2]); delete o[K[0]]; } LS.set('mus.recAt',o); }
function player(){ if(AU) return AU; style(); AU=new Audio(); AU.preload='none';
  const bar=document.createElement('div'); bar.className='fwbar'; bar.id='fwBar'; bar.hidden=true;
  bar.innerHTML='<span class="ic0"></span><span class="t"><b id="fwT"></b><small><i class="eq" aria-hidden="true"><u></u><u></u><u></u></i><span id="fwS" role="status"></span><span id="fwC"></span></small></span><button id="fwB" class="sk" aria-label="تأخير ١٠ ثوانٍ">'+RZ('back10','',24)+'</button><button id="fwPP" class="pp" aria-label="إيقاف مؤقت">'+RZ('pause','',22)+'</button><button id="fwF" class="sk" aria-label="تقديم ١٠ ثوانٍ">'+RZ('fwd10','',24)+'</button><button id="fwX" aria-label="إيقاف">'+RZ('stop','',20)+'</button><input id="fwR" type="range" min="0" max="1000" step="1" value="0" aria-label="موضع التلاوة">'; document.body.appendChild(bar);
  const say=(t,on)=>{ bar.querySelector('#fwS').textContent=t; bar.classList.toggle('run',!!on); bar.classList.toggle('tm',!t); };   // tm: الوقت مكان الكلام
  const pp=bar.querySelector('#fwPP');
  pp.onclick=()=>toggle(); bar.querySelector('#fwB').onclick=()=>seek(AU.currentTime-10); bar.querySelector('#fwF').onclick=()=>seek(AU.currentTime+10);
  { const r=bar.querySelector('#fwR'); r.oninput=()=>{ DRAG=+r.value; times(); }; const drop=()=>{ if(DRAG==null) return; const v=DRAG; DRAG=null; seek(v*len()/1000); }; r.onchange=drop; r.addEventListener('pointercancel',()=>{ DRAG=null; times(); }); }
  bar.querySelector('.t').onclick=()=>{ const x=NOW&&NOW.k&&NOW.k.x; if(x) openAudio('o',x.m); };   // اسم ما يعمل: سور ختمته
  try{ const M=navigator.mediaSession, on=(k,f)=>{ try{ M.setActionHandler(k,f); }catch(e){} }; if(M){ on('seekbackward',()=>seek(AU.currentTime-10)); on('seekforward',()=>seek(AU.currentTime+10)); on('seekto',e=>seek(e.seekTime)); } }catch(e){}
  bar.querySelector('#fwX').onclick=()=>{ keepAt(1); DRAG=null; AU.pause(); AU.removeAttribute('src'); AU.load(); NOW=null; try{ navigator.mediaSession.metadata=null; }catch(e){} bar.hidden=true; mark(); place(); };
  AU.addEventListener('play',()=>{ pp.innerHTML=RZ('pause','',22); pp.setAttribute('aria-label','إيقاف مؤقت'); say(len()&&AU.readyState>2?'':'جارٍ التحميل…'); mark(); }); AU.addEventListener('pause',()=>{ pp.innerHTML=RZ('play','',22); pp.setAttribute('aria-label','متابعة'); if(NOW&&!NOW.bad) say(len()?'':'متوقف مؤقتًا'); keepAt(1); mark(); });
  AU.addEventListener('waiting',()=>{ if(NOW) say('جارٍ التحميل…'); });
  AU.addEventListener('playing',()=>{ if(NOW){ NOW.t0=Date.now(); say(live()?'مباشر الآن':len()?'':'يعمل الآن',1); times(); } });
  const fail=()=>{ if(!NOW||nextSrc()) return; NOW.bad=true; if(!AU.paused) AU.pause(); say('تعذّر التشغيل. اضغط ▶ لإعادة المحاولة'); pp.innerHTML=RZ('play','',22); pp.setAttribute('aria-label','إعادة المحاولة'); mark(); };
  AU.addEventListener('error',()=>{ if(AU.getAttribute('src')) fail(); });
  AU.addEventListener('loadedmetadata',()=>{ if(NOW&&NOW.at>0&&len()>NOW.at+1) AU.currentTime=NOW.at; if(NOW) NOW.at=0; times(); });
  AU.addEventListener('timeupdate',()=>{ times(); keepAt(); }); AU.addEventListener('durationchange',times); AU.addEventListener('seeked',()=>{ times(); if(NOW&&!AU.paused&&AU.readyState>2) say('',1); });
  AU.addEventListener('ended',()=>{ if(!NOW) return; if(live()) return fail(); if(NOW.next) NOW.next(); else { const x=NOW.k.x; if(x){ const o=LS.get('mus.recAt',{}); delete o[x.m]; LS.set('mus.recAt',o); } } });
  // إذاعة صامتة: لا خطأ من الهاتف ولا صوت. بعد اثنتي عشرة ثانية بلا تقدّم يُجرَّب المصدر التالي
  setInterval(()=>{ if(!live()||AU.paused||AU.error||NOW.bad) return; if(AU.currentTime!==NOW.ct){ if(NOW.ct>=0&&AU.currentTime>2) NOW.i%=NOW.L.length; NOW.ct=AU.currentTime; NOW.t0=Date.now(); return; } if(Date.now()-NOW.t0>12000&&navigator.onLine!==false) fail(); },1000);
  return AU; }
// شريط التشغيل داخل الورقة المفتوحة، وإلا اختفى وراءها، ثم يعود إلى الصفحة
function place(){ const bar=document.getElementById('fwBar'), d=document.getElementById('fwAudio'); if(!bar) return; const h=d&&d.open?d:document.body; if(bar.parentNode!==h) h.appendChild(bar);
  if(d&&!d.dataset.bar){ d.dataset.bar=1; d.addEventListener('close',()=>{ if(bar.parentNode===d) document.body.appendChild(bar); }); }
  if(d){ let z=d.querySelector(':scope>.fwIdle'); if(!z){ z=document.createElement('div'); z.className='fwIdle'; z.innerHTML=RZ('play','listen',20)+'<span>اضغط اسمًا لتسمعه، ويظهر هنا ما يعمل.</span>'; } d.append(z); z.hidden=!bar.hidden; } }   // مكانه محفوظ أسفل الورقة ولو لم يعمل شيء، فلا تتحرك القائمة حين يبدأ الصوت
const fit=(d,k)=>{ if(d){ d.classList.toggle('fit',!!k); d.classList.toggle('su',k==='su'); d.classList.toggle('aud',k==='aud'); } };   // aud: الإذاعات والقرّاء، قائمة تملأ ما بقي من الشاشة ولا تُمرَّر
const RZ=(n,k,z)=>window.Rmz?Rmz.svg(n,k,z):'', RC1=(n,k,z)=>window.Rmz?Rmz.chip(n,k,z):'', RL=(t,k)=>window.Rmz?Rmz.lab(esc(t),k):esc(t);
function play(url,title,next,real,k){ const a=player(); try{ if(C().isLive()) C().stopLive(); }catch(e){} try{ window.Adawat&&Adawat.stopListen&&Adawat.stopListen(); }catch(e){}
  k=k||{ic:'reciters',kind:'listen'}; keepAt(1); DRAG=null; NOW={url,title,next,L:k.src?k.src.slice():[...new Set([real||url,url])],k,at:k.at||0}; start(); const bar=document.getElementById('fwBar'); place(); bar.hidden=false; place(); bar.querySelector('#fwT').textContent=k.x&&innerWidth<480?title.replace('محمود خليل ','').replace('محمد صديق ',''):title; bar.querySelector('#fwS').textContent='جارٍ التحميل…'; bar.classList.remove('run','tm','trk'); bar.classList.toggle('hs',!!k.x); bar.querySelector('.ic0').innerHTML=RC1(k.ic,k.kind,36);
  try{ if('mediaSession' in navigator){ navigator.mediaSession.metadata=new MediaMetadata({title,artist:'مُصحّح التلاوة'}); } }catch(e){} mark(); }
function mark(){ document.querySelectorAll('.fw .rad[data-u]').forEach(r=>{ const on=NOW&&NOW.url===r.dataset.u; r.classList.toggle('on',!!on); });
  document.querySelectorAll('.fw [data-pk]').forEach(r=>{ const on=!!(NOW&&NOW.k&&NOW.k.x&&NOW.k.x.m===+r.dataset.pk), go=on&&AU&&!AU.paused&&!NOW.bad; r.classList.toggle('on',on); r.setAttribute('aria-pressed',String(on)); const g=r.querySelector('.rqg'); if(g&&g.dataset.n!==(go?'pause':'play')){ g.dataset.n=go?'pause':'play'; g.innerHTML=RZ(g.dataset.n,'',14); } });
  document.querySelectorAll('.fw [data-ru]').forEach(r=>{ const on=!!(NOW&&NOW.url===r.dataset.ru), go=on&&AU&&!AU.paused&&!AU.error&&!NOW.bad; r.classList.toggle('on',on); r.setAttribute('aria-pressed',String(on)); const g=r.querySelector('.rqg'); if(g&&g.dataset.n!==(go?'pause':'play')){ g.dataset.n=go?'pause':'play'; g.innerHTML=RZ(g.dataset.n,'',16); } }); }
let RADIOS=null, RECS=null;
// إذاعات ليست قرآنًا (حديث وسيرة وفتاوى وأذكار) تُترك، لأن البرنامج للقرآن وحده
const NOTQ=/(الفلبينية|باللغة|الفتاوى|السيرة|صحيح مسلم|صحيح البخاري|قصص الأنبياء|رياض الصالحين|الشمائل|الاختيارات الفقهية|فضل شهر|حياة الصحابة|أذكار|تكبيرات)/;
// نوع الإذاعة وروايتها. الرواية من عنوان البث نفسه، أو من قائمة mp3quran.net حين لا يكون للقارئ فيها إلا رواية واحدة (رُوجعت ٢٥ ديسمبر ٢٠٢٦)
const RSL={abdulbasit_abdulsamad_warsh:'ورش',mahmoud_khalil_alhussary_warsh:'ورش',aloyoon_alkoshi:'ورش',omar_alqazabri:'ورش',alqaria_yassen:'ورش',ali_alhuthaifi_qalon:'قالون',addokali_mohammad_alalim:'قالون',tareq_abdulgani_daawob:'قالون',qeniwa:'قالون',waleed_alnaehi:'قالون',
  alfateh_alzubair:'الدوري عن أبي عمرو',nourin_siddig:'الدوري عن أبي عمرو',muftah_alsaltany_aldori_an_abi_amr:'الدوري عن أبي عمرو',mahmood_alsheimy:'الدوري عن الكسائي',muftah_alsaltany_aldorai:'الدوري عن الكسائي',mohammad_alabdullah_aldorai:'الدوري عن الكسائي',
  mohammad_alabdullah_albizi:'البزي وقنبل',muftah_alsaltany_ibn_thakwan_an_ibn_amr:'ابن ذكوان',abdulrasheed_soufi_assosi:'السوسي',abdulrasheed_soufi_khalaf:'خلف عن حمزة',yasser_almazroyee:'رويس وروح',mohammad_abdullkarem_alasbahani:'ورش من طريق الأصبهاني'};
// ما ليس لقارئ واحد: اسمه في البرنامج، ونوعه
const RNM={mix:'تلاوات لقرّاء متعددين',salma:'تلاوات خاشعة',roqiah:'الرقية الشرعية',albaqarah:'سورة البقرة لعدد من القرّاء',tarateel:'تلاوات قصيرة مميزة',sakeenah:'آيات السكينة','surah_al-mulk':'سورة الملك'}, RTF={tafseer:'تفسير القرآن الكريم',mukhtasartafsir:'المختصر في تفسير القرآن',tabri:'الخلاصة من تفسير الطبري','gareeb-quran':'تفسير غريب القرآن'};
function radOf(r){ const u=String(r.url), t=u.split('/').pop().toLowerCase(); let n=nmFix(r.name).replace(/[-*]+/g,' ').replace(/^\s*[أإ]ذاعة/,'').replace(/^\s*(القارئ|الشيخ|شيخ)\s+(?=\S)/,'').replace(/قراءة مميزة/,'').replace(/\s+/g,' ').trim();
  if(RTF[t]||/تفسير/.test(n)) return {n:RTF[t]||n,url:u,k:'taf'}; if(RNM[t]) return {n:RNM[t],url:u,k:'mix'};
  const rw=RSL[t]||'', mj=/mojawwad|mjwd/.test(t), mu=/mo3lim|moalim|teacher/.test(t); return {n,url:u,k:rw?'riw':mj?'muj':'mur',l:rw||(mj?'مجوّد':mu?'معلّم':'مرتّل'),rw,top:rankN(n)<99}; }
async function api(path,key){ const k='mus.mq.'+key; const c=LS.get(k,null); if(c&&c.t>Date.now()-7*DAY) return c.v;
  try{ const r=await fetch('https://mp3quran.net/api/v3/'+path); if(!r.ok) throw 0; const j=await r.json(); LS.set(k,{t:Date.now(),v:j}); return j; }
  catch(e){ if(c) return c.v; throw e; } }
const AT=[['r','الإذاعات','radio'],['q','القرّاء','reciters'],['o','دون إنترنت','recoff']];
function openAudio(tab,at){ const d=dialog('fwAudio','الإذاعات والقرّاء'), b=d.querySelector('.bd'); show(d); player(); tab=tab||LS.get('mus.fwTab','r'); if(tab==='o'&&!window.Rec) tab='r'; fit(d,tab==='o'?1:'aud');
  b.innerHTML='<div class="tabs2 t3 rqt" role="tablist">'+AT.filter(x=>x[0]!=='o'||window.Rec).map(x=>'<button role="tab" data-t="'+x[0]+'" aria-selected="'+(tab===x[0])+'">'+RZ(x[2],null,22)+'<span>'+x[1]+'</span></button>').join('')+'</div><div class="tb"></div>'
    +(tab==='o'?'<div class="small" style="margin-top:8px">المصدر: mp3quran.net، ومشروع «تحبير» للشيخ صابر عبد الحكم، مجانًا بلا إعلانات.</div>':'<div class="small src">المصدر: mp3quran.net'+(tab==='r'?'، ويحتاج إلى الإنترنت.':'، ومشروع «تحبير».')+'</div>');
  b.querySelector('.tabs2').onclick=e=>{ const t=e.target.closest('[data-t]'); if(t){ LS.set('mus.fwTab',t.dataset.t); openAudio(t.dataset.t); } };
  const tb=b.querySelector('.tb'); place(); if(tab==='r') radios(tb); else if(tab==='o'&&window.Rec&&!at) offline(tb); else reciters(tb,at); mark(); }
// المشايخ المعتمدون عنده أولًا: الحصري والمنشاوي وأيمن سويد وعبد الرشيد صوفي والمعصراوي وعبد الحكيم عبد اللطيف وعامر عثمان والقاضي ورزق خليل حبة
const TOP=['الحصري','المنشاوي','سويد','صوفي','المعصراوي','محمود عبد الملك','عبدالحكيم عبداللطيف','عبد الحكيم عبد اللطيف','عامر عثمان','الفتاح القاضي','حبة','صابر عبدالحكم','صابر عبد الحكم'];
const nsp=n=>strip(n).replace(/\s+/g,'');   // «عبدالباسط» و«عبد الباسط» سواء في البحث
const rankN=n=>{ const i=TOP.findIndex(t=>n.includes(t)); return i<0?99:i; };
const byName=(a,b)=>strip(a.n).replace(/^ال(?=..)/,'').localeCompare(strip(b.n).replace(/^ال(?=..)/,''),'ar');
// صف الأنواع: أيقونة واسم، والمختار منها ملوّن الخلفية
const KN={top:['star','hifz','المفضلة'],mur:['murattal','listen','المرتّل'],muj:['mujawwad','listen','المجوّد'],mlm:['teacher','listen','المعلّم'],riw:['riwaya','qiraat','الروايات'],taf:['tafsir','fahm','التفسير'],mix:['mix','app','منوّعات']};
const kinds=(L,cur)=>'<div class="akn" role="group" aria-label="النوع" style="--n:'+L.length+'">'+L.map(k=>'<button type="button" data-kn="'+k+'" aria-pressed="'+(k===cur)+'" style="--c:'+Rmz.K[KN[k][1]][0]+';--b:'+Rmz.K[KN[k][1]][2]+'">'+RZ(KN[k][0],null,28)+'<span>'+KN[k][2]+'</span></button>').join('')+'</div>';
// قائمة من بطاقات في عمودين تملأ ما بقي من الشاشة. ما لا تسعه ينقسم صفحات، زر كل صفحة أول اسم فيها، فلا تمرير (قاعدته) ولا صف حروف
const toks=n=>String(n).replace(/(^|\s)(عبد|أبو|أبي|بو|بن|ابن|آل)\s+/g,'$1$2\u00A0').split(' ');   // كلمات الاسم، و«عبد الحكم» و«أبو بكر» كلمة واحدة
const pgNav=(p,per,n)=>'<div class="apn"><button type="button" data-pg="'+(p-1)+'"'+(p?'':' disabled')+'>السابقة</button><span>'+AR(p*per+1)+' إلى '+AR(Math.min(n,(p+1)*per))+' من '+AR(n)+'</span><button type="button" data-pg="'+(p+1)+'"'+((p+1)*per<n?'':' disabled')+'>التالية</button></div>';
const pgBar=(lb,p)=>'<div class="apg" role="group" aria-label="صفحات الأسماء" style="--n:'+(lb.length>6?Math.ceil(lb.length/Math.ceil(lb.length/6)):lb.length)+'">'+lb.map((t,i)=>'<button type="button" data-pg="'+i+'" aria-pressed="'+(i===p)+'">'+esc(t)+'</button>').join('')+'</div>';
function cards(L,items,draw,o){ o=o||{}; const sm=items.length>24, RH=sm?50:o.rh||50, GAP=5, H=Math.max(110,L.clientHeight), C2=Math.max(2,Math.floor(L.clientWidth/(sm?112:176))), rows=h=>Math.max(2,Math.floor((h+GAP)/(RH+GAP)));
  let per=rows(H)*C2, nav=false; if(items.length>per){ for(let k=1;k<3;k++){ per=rows(H-k*38-3)*C2; if(Math.ceil(items.length/per)<=k*6) break; } if(Math.ceil(items.length/per)>8){ nav=true; per=rows(H-44)*C2; } }   // أكثر من ثماني صفحات: «السابقة» و«التالية» مع العدد، كما في كل قائمة، لا صفوف من الأزرار
  const P=[]; for(let i=0;i<items.length;i+=per) P.push(items.slice(i,i+per)); let p=Math.min(L._p&&L._k===o.key?L._p:0,Math.max(0,P.length-1)); L._k=o.key;
  const w=x=>toks(x.n), lb=P.map((q,i)=>{ if(o.mix&&q[0].top) return 'المفضلة'; const a=w(q[0]), same=i&&(w(P[i-1][0])[0]===a[0]||w(P[i-1][P[i-1].length-1])[0]===a[0]); return same&&a[1]?(a[0].length>5&&a[1].length>5?a[1]:a[0]+' '+a[1]):a[0]; });
  const paint=()=>{ L._p=p; L.innerHTML=(P.length>1&&!nav?pgBar(lb,p):'')
      +(items.length?'<div class="acg'+(sm?' sm':'')+'" style="--rh:'+RH+'px;--c:'+C2+'">'+P[p].map(draw).join('')+'</div>':'<div class="small">لا نتيجة.</div>')+(nav?pgNav(p,per,items.length):''); mark(); };
  L._pg=i=>{ p=i; paint(); }; paint(); }
const playC=(r,l)=>'<button type="button" class="rqc" data-ru="'+esc(r.url)+'" data-rn="'+esc(r.n+(r.l&&r.l!=='مرتّل'?'، '+r.l:''))+'" data-rk="'+(r.k||'mur')+'"><i class="rqg" data-n="play" style="'+kc(r.k)+'">'+RZ('play','',16)+'</i><span class="n">'+esc(r.n)+(l?RL(r.l,r.rw?'qiraat':'listen'):'')+'</span></button>';
const kc=k=>{ const c=Rmz.K[(KN[k]||KN.mur)[1]]; return 'color:'+c[0]+';background:'+c[2]; };
// مشايخه: اسم الشيخ، ثم تسجيلاته في سطر واحد، كلٌّ بأيقونته واسمه
function sheikhs(L,G,pill){ const E=[...G].map(([n,x])=>'<div class="as"><b>'+esc(n)+'</b><div>'+x.slice().sort((a,b)=>'mur muj mlm riw haf'.indexOf(a.k)-'mur muj mlm riw haf'.indexOf(b.k)).map(pill).join('')+'</div></div>'), nm=[...G.keys()].map(n=>toks(n).pop());
  const put=(a,z)=>'<div class="ash">'+E.slice(a,z).join('')+'</div>'; L.innerHTML=put(0,E.length); const H=L.clientHeight, B=L.firstChild; if(B.offsetHeight<=H+1){ L._pg=()=>{}; mark(); return; }
  const h=[...B.children].map(x=>x.offsetHeight+6), P=[]; let a=0, t=0; h.forEach((v,i)=>{ if(i>a&&t+v>H-41){ P.push([a,i]); a=i; t=0; } t+=v; }); P.push([a,E.length]);   // ما لا تسعه الشاشة في صفحة ثانية، زرها أسماء من فيها
  const lb=P.map(([a,z])=>nm.slice(a,z).join('، ')); let p=Math.min(L._p||0,P.length-1); L._pg=i=>{ p=L._p=i; L.innerHTML=pgBar(lb,p)+put(...P[p]); mark(); }; L._pg(p); }
const groupN=X=>{ const G=new Map(); for(const x of X) (G.get(x.n)||G.set(x.n,[]).get(x.n)).push(x); return new Map([...G].sort((a,b)=>rankN(a[0])-rankN(b[0]))); };
const KI={mur:['murattal','listen'],muj:['mujawwad','listen'],mlm:['teacher','listen'],riw:['riwaya','qiraat'],haf:['sound','listen']};
let reT=0; addEventListener('resize',()=>{ clearTimeout(reT); reT=setTimeout(()=>{ const d=document.getElementById('fwAudio'), L=d&&d.open&&d.classList.contains('aud')&&d.querySelector('.alist'); if(L&&L._re) L._re(); },250); });
const pressPlay=e=>{ const r=e.target.closest('[data-ru]'); if(!r) return false; if(NOW&&NOW.url===r.dataset.ru){ toggle(); return true; } const k=KN[r.dataset.rk]||KN.mur; play(r.dataset.ru,r.dataset.rn,null,null,r.dataset.rk==='off'?{ic:'tower',kind:'listen',live:1,src:srcOf(r.dataset.ru)}:{ic:r.dataset.rk==='top'?'reciters':k[0],kind:k[1],live:1}); return true; };
async function radios(tb){ tb.innerHTML='<div class="aof">'+FIXED.map(r=>'<button type="button" class="ao" data-ru="'+esc(r.url)+'" data-rn="'+esc(r.name)+'" data-rk="off">'+RC1('tower',null,40)+'<span class="n">'+esc(r.short)+'<small>القرآن الكريم</small></span><i class="rqg" data-n="play">'+RZ('play','',16)+'</i></button>').join('')+'</div>'
    +'<label class="rqs">'+RZ('search','app',20)+'<input type="search" id="fwRq" placeholder="ابحث باسم القارئ أو الإذاعة" aria-label="ابحث باسم القارئ أو الإذاعة"></label><div class="akw"></div><div class="alist" id="fwRl"><div class="small">جارٍ التحميل…</div></div>';
  const L=tb.querySelector('#fwRl'), q=tb.querySelector('#fwRq'), W=tb.querySelector('.akw'); let kn=LS.get('mus.fwKn','top');
  tb.onclick=e=>{ if(pressPlay(e)) return; const p=e.target.closest('[data-pg]'); if(p){ L._pg(+p.dataset.pg); return; } const k=e.target.closest('[data-kn]'); if(k){ kn=k.dataset.kn; LS.set('mus.fwKn',kn); q.value=''; L._p=0; fill(); } };
  const fill=()=>{ if(!L.isConnected||!RADIOS) return; const s=strip(q.value).trim(); W.innerHTML=kinds(['top','mur','muj','riw','taf','mix'],s?'':kn);
    if(s) return cards(L,RADIOS.filter(r=>nsp(r.n).includes(nsp(s))||(r.rw&&nsp(r.rw).includes(nsp(s)))).sort(byName),r=>playC(r,!!r.l),{key:s,rh:60});
    if(kn==='top') return sheikhs(L,groupN(RADIOS.filter(r=>r.top)),r=>'<button type="button" class="ap" data-ru="'+esc(r.url)+'" data-rn="'+esc(r.n+'، '+r.l)+'" data-rk="'+r.k+'"><i class="rqg" data-n="play" style="'+kc(r.k)+'">'+RZ('play','',16)+'</i>'+esc(r.l)+'</button>');
    cards(L,RADIOS.filter(r=>r.k===kn).sort(byName),r=>playC(r,kn==='riw'),{key:kn,rh:kn==='riw'?60:50}); };
  L._re=fill;
  try{ if(!RADIOS){ const j=await api('radios?language=ar','radios'); RADIOS=(j.radios||[]).filter(r=>!NEVER.test(r.name)&&!/السعودية/.test(r.name)&&!NOTQ.test(r.name)).map(radOf); }
    q.oninput=()=>{ L._p=0; fill(); }; fill(); }
  catch(e){ if(L.isConnected) L.innerHTML='', failed(L,'تعذّر جلب قائمة الإذاعات.',()=>radios(tb)); }
  mark(); }
const riwOf=m=>String(m.name||'').replace(/\s+/g,' ').split(/ -\s*/)[0].replace(/^برواية /,'').trim();
const kindOf=m=>String(m.name||'').split(/\s+-\s*/).slice(1).join('، ').replace(/-+/g,'').trim()||'مرتل';
async function recs(){ if(!RECS){ const j=await api('reciters?language=ar','reciters'); RECS=(j.reciters||[]).filter(r=>!NEVER.test(r.name)).map(r=>({...r,name:nmFix(r.name)})).concat(TAHBEER); } return RECS; }
// ختمات الشيخ صابر عبد الحكم من مشروعه «تحبير القراءات العشر» (tahbeer.net)، منشورة برخصة مفتوحة CC0 عبر مجتمع إتقان، ١٢٨ كيلوبت ستيريو (قوله ٢٣ ديسمبر ٢٠٢٦: «صابر عبد الحكم معتمد في كل رواياته وقراءاته»).
// رقم المصحف = ٩٠٠٠٠٠ + رقمه عند إتقان. تُرك منها: ٢١ و٢٢ لأن ملفاتهما واحدة وقد نُشرتا باسم وجهين مختلفين، و٢٧ لأن سورة الفرقان ناقصة منها، و٣١ لأن حفصًا بالتوسط له في mp3quran.net.
const TAHBEER=[[17,'ورش عن نافع - بتوسط البدل - مرتل'],[18,'ورش عن نافع - بجمع الأوجه - مرتل'],[19,'قالون عن نافع - بالتوسط مع صلة ميم الجمع - مرتل'],[20,'قالون عن نافع - بجمع الأوجه - مرتل'],[24,'البزي عن ابن كثير - مرتل'],[25,'قنبل عن ابن كثير - مرتل'],[26,'قراءة ابن كثير بجمع البزي وقنبل - مرتل'],[28,'الدوري عن أبي عمرو - بقصر المنفصل - مرتل'],[29,'الدوري عن أبي عمرو - بجمع الأوجه - مرتل'],[30,'السوسي عن أبي عمرو - مرتل'],[32,'حفص عن عاصم - بقصر المنفصل - مرتل'],[33,'شعبة عن عاصم - مرتل'],[34,'قراءة عاصم بجمع شعبة وحفص - مرتل']]
  .map(([i,name])=>({name:'صابر عبد الحكم',moshaf:[{id:900000+i,name,server:'https://storage.cms.itqan.dev/media/uploads/assets/'+i+'/recitations/',surah_total:114,surah_list:Array.from({length:114},(_,k)=>k+1).join(',')}]}));
// ما تحتاج إليه recit.js من المصحف الواحد
const recX=(r,m)=>{ const s=String(m.surah_list||'').split(',').map(Number).filter(Boolean); return {m:+m.id,u:String(m.server||'').replace(/\/?$/,'/'),n:nmFix(r.name),r:riwOf(m),k:AR(kindOf(m)),c:s.length,s}; };
const recH=m=>{ const h=Rec.info().have[m]; return h?{m:+m,u:h.u,n:nmFix(h.n),r:h.r||'',k:h.k||'',c:h.c||h.s.length,s:h.c===114?Array.from({length:114},(_,i)=>i+1):h.s.slice()}:null; };   // من المحفوظ نفسه، حين لا إنترنت
const GB=b=>{ const g=b/1e9, m=b/1e6, f=v=>AR(String(v).replace('.','٫')); return g>=1?f(+g.toFixed(1))+' غيغابايت':f(m<10?+m.toFixed(1):Math.round(m))+' ميغابايت'; };
const surN=n=>n===1?'سورة واحدة':n===2?'سورتان':n%100>=3&&n%100<=10?AR(n)+' سور':AR(n)+' سورة';
// حال التنزيل في جملة واحدة
function recSay(I){ const c=I.cur[0], e=c&&(I.q.find(x=>x.m===c.m)||I.have[c.m]); return I.st==='net'?'انقطع الاتصال، ويُستأنف التنزيل وحده حين يعود.':I.st==='wifi'?'ينتظر التنزيل شبكة واي فاي.':I.st==='full'?'لا تكفي المساحة الباقية في الجهاز. احذف ما لا تحتاج إليه، ثم اضغط «متابعة».':I.st==='paused'?'التنزيل متوقف مؤقتًا.':I.st==='stop'?'توقّف التنزيل. اضغط «متابعة».'
  :c&&e?'يُنزَّل الآن: '+esc(e.r)+'، '+esc(e.n)+'، سورة '+esc(sname(c.s))+(c.t?' ('+AR(Math.floor(100*c.b/c.t))+'٪)':'')+'.':I.q.length?'يبدأ التنزيل…':''; }
const oldApp='<div class="small" style="color:var(--amber)">يحتاج التنزيل إلى نسخة أحدث من التطبيق: «الإعدادات»، ثم «تحديث البرنامج».</div>';
async function reciters(tb,go){ tb.innerHTML='<div class="small">جارٍ تحميل القرّاء…</div>';
  try{ await recs(); }
  catch(e){ if(window.Rec) await Rec.ready(); const any=window.Rec&&Object.keys(Rec.info().have).length;
    failed(tb,'تعذّر جلب قائمة القرّاء الآن.'+(any?' والمحفوظ على جهازك في «دون إنترنت».':''),()=>reciters(tb,go)); const g=go&&(recH(go)||baseX(go)); if(g){ tb.innerHTML='<div id="fwQl"></div>'; surahPage(tb.querySelector('#fwQl'),g,()=>openAudio('o')); } return; }
  // حفص أولًا، ثم ترتيب القراء العشرة ورواتهم
  const ORD=[/حفص عن/,/قالون/,/ورش/,/البزي عن/,/قنبل عن/,/ابن كثير/,/الدوري عن أبي عمرو/,/السوسي/,/هشام/,/ذكوان/,/شعبة عن/,/عاصم/,/خلف عن حمزة/,/خلاد/,/الحارث/,/الكسائي/,/جعفر/,/يعقوب/], rwN=x=>x.replace(/^قراءة يعقوب الحضرمي بروايتي /,'يعقوب: ').replace(/^قراءة (.*) بجمع (.*)$/,'$1: $2 معًا').replace(/^البزي وقنبل عن ابن كثير$/,'ابن كثير: البزي وقنبل').replace(/ عن نافع من طريق (أبي بكر )?/,' من طريق '), rwO=x=>{ const i=ORD.findIndex(r=>r.test(x)); return i<0?99:i; };
  const NR=new Map(); RECS.forEach(r=>(r.moshaf||[]).forEach(m=>{ const k=riwOf(m); NR.set(k,(NR.get(k)||0)+1); }));
  const allR=[...NR.keys()].sort((a,b)=>rwO(a)-rwO(b)||a.length-b.length||a.localeCompare(b,'ar'));
  const st=LS.get('mus.fwRec',{riw:''}); if(!allR.includes(st.riw)) st.riw=allR.find(x=>/حفص عن عاصم/.test(x))||allR[0]||'';
  tb.innerHTML='<div class="aqf"><button type="button" class="arw" aria-expanded="false">'+RZ('riwaya',null,24)+'<span></span>'+RZ('down','',18)+'</button><label class="rqs">'+RZ('search','app',20)+'<input type="search" id="fwQq" placeholder="ابحث بالاسم" aria-label="ابحث باسم القارئ"></label></div><div class="akw"></div><div id="fwQl" class="alist"></div>';
  const L=tb.querySelector('#fwQl'), F=tb.querySelector('.aqf'), W=tb.querySelector('.akw'), B=tb.querySelector('.arw'), q=tb.querySelector('#fwQq'), D=tb.closest('dialog'); let kn='top', pick=false, rows=[];
  const bare=k=>k.replace('المصحف المجود','مجوّد').replace('المصحف المعلم','معلّم').replace(/(^|\s)مرتل$/,'$1مرتّل').replace(/^،\s*/,'').replace(/\s*،\s*،\s*/g,'، ').replace(/^القصر/,'بالقصر').replace(/^التوسط/,'بالتوسط').replace(/^بالجمع/,'بجمع الأوجه').replace(/\s*هـ،?\s*١٩٦٧م|\s*هـ،?\s*1967م/,'').replace(/^تسجيل عام 1387/,'مرتّل، ١٣٨٧ هـ').trim();
  const list=()=>{ if(!L.isConnected) return; fit(D,'aud'); F.hidden=W.hidden=false; const s=strip(q.value).trim(), H=window.Rec?Rec.info().have:{}; B.querySelector('span').textContent=rwN(st.riw); B.setAttribute('aria-expanded',String(pick));
    if(pick){ W.innerHTML=''; L.innerHTML='<div class="arg" style="max-height:'+Math.ceil(allR.length/2)*54+'px">'+allR.map((x,i)=>'<button type="button" data-rw="'+i+'" aria-pressed="'+(x===st.riw)+'"><span>'+esc(rwN(x))+'</span><small>'+AR(NR.get(x))+'</small></button>').join('')+'</div>'; return; }
    const seen={}; rows=[]; RECS.forEach(r=>(r.moshaf||[]).forEach(m=>{ if(riwOf(m)!==st.riw||(s&&!nsp(r.name).includes(nsp(s)))) return; const n=String(r.name).replace(/\s+/g,' ').trim(), kd=kindOf(m); let l=bare(kd); const id=n+l; seen[id]=(seen[id]||0)+1; if(seen[id]>1) l+='، تسجيل '+AR(seen[id]); const h=H[m.id];
      rows.push({n,r,m,i:rows.length,top:rankN(n)<99,k:/المجود/.test(kd)?'muj':/المعلم/.test(kd)?'mlm':'mur',l,part:m.surah_total<114?surN(m.surah_total||0):'',sv:h?(h.s.length>=(m.surah_total||114)?'محفوظ':surN(h.s.length)+' محفوظة'):''}); }));
    if(/^حفص عن عاصم/.test(st.riw)&&(!s||nsp('محمد صديق المنشاوي').includes(nsp(s)))) rows.push({n:'محمد صديق المنشاوي',mns:MSETS.min,i:rows.length,top:true,k:'haf',l:'حفلات وتلاوات',part:'',sv:''});
    if(/^حفص عن عاصم/.test(st.riw)&&(!s||nsp('محمود عبد الملك').includes(nsp(s)))) rows.push({n:'محمود عبد الملك',mns:MSETS.abd,i:rows.length,top:true,k:'haf',l:'ختمة التهجد',part:'',sv:''});
    const G=['top','mur','muj','mlm'].filter(k=>k==='top'?rows.some(x=>x.top):rows.some(x=>x.k===k)), many=!s&&rows.length>16; if(!G.includes(kn)) kn=G[0]; W.innerHTML=many?kinds(G,kn):'';
    const tags=x=>(x.part?RL(x.part,'app'):'')+(x.sv?RL('✓ '+x.sv,'hifz'):''), pill=x=>'<button type="button" class="ap" data-i="'+x.i+'"><i class="rqg2" style="'+kc(x.k)+'">'+RZ(KI[x.k][0],null,20)+'</i>'+esc(x.l)+tags(x)+'</button>';
    const card=x=>'<button type="button" class="rqc" data-i="'+x.i+'"><i class="rqg2" style="'+kc(x.k)+'">'+RZ(x.top?'star':KI[x.k][0],null,20)+'</i><span class="n">'+esc(x.n)+(many&&!s?'':RL(x.l,'listen'))+tags(x)+'</span></button>';
    if(many&&kn==='top') return sheikhs(L,groupN(rows.filter(x=>x.top)),pill);
    const X=(many?rows.filter(x=>x.k===kn):rows.slice()).sort((a,b)=>many?byName(a,b):rankN(a.n)-rankN(b.n)||byName(a,b)); cards(L,X,card,{key:st.riw+kn+s,rh:many?50:X.some(x=>x.part&&x.n.split(' ').length>2)?78:60,mix:!many&&!s}); };
  L._re=list;
  const page=x=>{ F.hidden=W.hidden=true; surahPage(L,x,()=>list()); };
  tb.onclick=e=>{ const g=n=>e.target.closest('['+n+']'); let b; if((b=g('data-pg'))) return L._pg(+b.dataset.pg); if((b=g('data-kn'))){ kn=b.dataset.kn; q.value=''; L._p=0; return list(); } if(e.target.closest('.arw')){ pick=!pick; return list(); }
    if((b=g('data-rw'))){ st.riw=allR[+b.dataset.rw]; LS.set('mus.fwRec',{riw:st.riw}); pick=false; q.value=''; L._p=0; return list(); } if((b=g('data-i'))&&L.contains(b)){ const x=rows[+b.dataset.i]; if(x&&x.mns){ F.hidden=W.hidden=true; minshawi(L,()=>list(),x.mns); } else if(x) page(recX(x.r,x.m)); } };
  q.oninput=()=>{ pick=false; L._p=0; list(); };
  if(go){ for(const r of RECS) for(const m of r.moshaf||[]) if(+m.id===+go){ F.hidden=true; return surahPage(L,recX(r,m),()=>openAudio('o')); } if(recH(go)){ F.hidden=true; return surahPage(L,recH(go),()=>openAudio('o')); } }
  list(); }

// سورة من ختمة، ثم ما بعدها. at: الثانية التي تبدأ منها
async function recPlay(x,n,at){ const RC=window.Rec, S=x.s, u=x.u+String(n).padStart(3,'0')+'.mp3', i=S.indexOf(n), me=++RP;
  const real=RC?(RC.APP?RC.now(u):await RC.real(u)):u; if(me!==RP) return; play(u,'سورة '+sname(n)+'، '+x.n,i>=0&&i<S.length-1?()=>recPlay(x,S[i+1]):null,real,{ic:/المجود/.test(x.k)?'mujawwad':/المعلم/.test(x.k)?'teacher':'murattal',kind:'listen',x,s:n,at:at||0}); }
let RP=0;
// اسم الختمة في «دون إنترنت»: تبدأ من حيث وقف فيها، أو من أولها، ويقف بضغطة ثانية. وبلا إنترنت يُقرأ المحفوظ وحده
function recName(x){ if(NOW&&NOW.k&&NOW.k.x&&NOW.k.x.m===x.m){ toggle(); return; } const h=window.Rec&&Rec.info().have[x.m], off=navigator.onLine===false; if(off&&!(h&&h.s.length)){ toast('هذه الختمة غير محفوظة على الجهاز، وتحتاج إلى الإنترنت.'); return; }
  const y=off?Object.assign({},x,{s:h.s.slice()}):x, a=LS.get('mus.recAt',{})[x.m], ok=a&&y.s.includes(a[0]); recPlay(y,ok?a[0]:y.s[0],ok?Math.max(0,a[1]-3):0); }
// صفحة القارئ: استماع، وتنزيل سورة أو الختمة كلها، وحذف
function surahPage(L,x,back){ const c=C(), RC=window.Rec; let cur=0, mode='p', SZ=null, sure=0; try{ const a=c.ayahsOfPage(c.page()).find(y=>y.s>0); cur=a?a.s:0; }catch(e){}
  const S=x.s, url=n=>x.u+String(n).padStart(3,'0')+'.mp3';
  L.innerHTML='<div class="row" style="margin-top:0;align-items:center"><button class="rjb" id="fwBk">رجوع</button><div style="flex:1;line-height:1.3"><b style="color:var(--green)">'+esc(x.n)+'</b><div class="small">'+esc(x.r)+'، '+esc(x.k)+'</div></div></div>'
    +(RC?'<div class="rcm" role="group" aria-label="ما يفعله الضغط على السورة"><button data-m="p">'+RZ('play','listen',18)+'استماع</button><button data-m="d">'+RZ('save','books',18)+'تنزيل سورة</button><button data-m="x">'+RZ('trash','recite',18)+'حذف سورة</button></div><div class="rcs"></div>':'<div class="small">اضغط سورة لتسمعها، وتنتقل التلاوة إلى السورة التي بعدها تلقائيًا.</div>')
    +'<div class="srg" style="--rw:'+Math.ceil(S.length/6)+'">'+S.map(n=>'<div class="rad" data-u="'+esc(url(n))+'" data-s="'+n+'"'+(n===cur?' title="سورة الصفحة التي أنت عليها" style="border-color:var(--gold)"':'')+'><b>'+esc(sname(n))+'</b></div>').join('')+'</div>';
  fit(L.closest('dialog'),'su'); L.querySelector('#fwBk').onclick=()=>{ alive=false; fit(L.closest('dialog'),''); back(); }; let alive=true;
  const go=n=>recPlay(x,n);
  const G=L.querySelector('.srg'), box=L.querySelector('.rcs');
  const bytesOf=l=>SZ?l.reduce((t,n)=>t+(SZ[S.indexOf(n)]||0),0):0;
  let last='';
  function paint(){ if(!RC||!box) return; const I=RC.info(), h=I.have[x.m], sv=h?h.S:new Set(), e=I.q.find(q=>q.m===x.m), qd=new Set(e?e.s:[]), now=new Map(I.cur.filter(q=>q.m===x.m).map(q=>[q.s,q]));
    G.classList.toggle('sz',mode==='d'&&!!SZ);
    G.querySelectorAll('.rad').forEach(r=>{ const n=+r.dataset.s, w=now.get(n); r.classList.toggle('sv',sv.has(n)); r.classList.toggle('dl',!!w); r.classList.toggle('qd',qd.has(n)&&!w);
      let z=r.querySelector('small'); const tx=mode==='d'&&SZ&&!sv.has(n)?(w&&w.t?AR(Math.floor(100*w.b/w.t))+'٪':AR(Math.max(1,Math.round((SZ[S.indexOf(n)]||0)/1e6)))):''; if(tx){ if(!z){ z=document.createElement('small'); r.appendChild(z); } if(z.textContent!==tx) z.textContent=tx; } else if(z) z.remove(); });
    L.querySelectorAll('.rcm button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===mode)));
    const left=S.filter(n=>!sv.has(n)), all=!left.length, whole=RC.total(x.m)||bytesOf(S), need=SZ?bytesOf(left):Math.max(0,whole-(h?h.b:0)), pc=100*sv.size/S.length, gone=I.gone.filter(g=>g.startsWith(x.m+':')).map(g=>sname(+g.split(':')[1]));
    let m='', b='';
    if(RC.needNew(x)) m=oldApp;
    else if(mode==='x'){ m=sv.size?'اضغط سورة محفوظة لحذفها من الجهاز.':'لا سورة محفوظة لهذا القارئ.'; if(sv.size) b='<button class="r" data-a="del">'+(sure?'نعم، احذفها كلها':'احذف الكل ('+GB(h.b)+')')+'</button>'; }
    else if(e){ m='نُزِّلت '+AR(sv.size)+' من '+AR(S.length)+'. '+(I.st==='run'?'':recSay(I)); b=(I.st==='paused'||I.st==='full'||I.st==='stop'?'<button class="p" data-a="go">متابعة</button>':'<button data-a="pz">إيقاف مؤقت</button>')+'<button data-a="off">إلغاء</button>'; }
    else if(all) m='✓ '+(S.length===114?'الختمة كلها محفوظة':'السور كلها محفوظة')+' على الجهاز ('+GB(h.b)+')، وتعمل دون إنترنت.';
    else { m=mode==='d'?'اضغط سورة لتنزيلها.'+(SZ?' وتحت اسمها حجمها بالميغابايت.':''):sv.size?'المحفوظ: '+surN(sv.size)+'، ويعمل دون إنترنت.':'اضغط سورة لتسمعها.'; b='<button class="p" data-a="all">'+(sv.size?'نزّل الباقي':S.length===114?'نزّل الختمة':'نزّل السور كلها')+(need?' ('+GB(need)+')':'')+'</button>'; }
    if(gone.length&&!e) m+=' لا يوفّر المصدر الآن: '+esc(gone.slice(0,6).join('، '))+'.';
    const html='<div class="rgo"><span class="m">'+m+'</span>'+b+'</div>'+(e||(sv.size&&!all)?'<div class="pb"><i style="width:'+pc+'%"></i></div>':''); if(html!==last){ last=html; box.innerHTML=html; } }
  async function measure(){ if(SZ||!RC||RC.needNew(x)) return; const t=await RC.sizes(x).catch(()=>null); if(t&&t.some(v=>v)&&alive){ SZ=t; last=''; paint(); } }
  function room(l){ const I=RC.info(), n=bytesOf(l)||(l.length>=S.length?RC.total(x.m):0); if(I.free>=0&&n&&n+I.keep>I.free){ toast('لا تكفي المساحة: المطلوب '+GB(n)+'، والمتاح '+GB(Math.max(0,I.free-I.keep))+'.'); return false; } return true; }
  function get(l){ if(!room(l)) return; const r=RC.add(x,l); if(r==='bad'||r==='fail') toast('تعذّر بدء التنزيل. أعد المحاولة.'); else if(r==='full') toast('لا تكفي المساحة الباقية في الجهاز.'); }
  L.onclick=async ev=>{ const b=ev.target.closest('[data-m]'), a=ev.target.closest('[data-a]'), r=ev.target.closest('.rad[data-s]');
    if(b){ mode=b.dataset.m; sure=0; last=''; paint(); if(mode==='d') measure(); return; }
    if(a){ const k=a.dataset.a, I=RC.info(), h=I.have[x.m]; if(k==='all'){ get(S.filter(n=>!RC.has(x.m,n))); } else if(k==='pz') RC.pause(true); else if(k==='go') RC.pause(false); else if(k==='off') RC.cancel(x.m); else if(k==='del'){ if(!sure){ sure=1; } else { sure=0; await RC.remove(x.m,0); mode='p'; } } last=''; paint(); return; }
    if(!r) return; const n=+r.dataset.s;
    if(mode==='d'&&RC&&!RC.needNew(x)){ const q=RC.info().q.find(q=>q.m===x.m); if(RC.has(x.m,n)) toast('سورة '+sname(n)+' محفوظة على الجهاز.'); else if(q&&q.s.includes(n)) RC.cancel(x.m,n); else get([n]); paint(); return; }
    if(mode==='x'&&RC){ if(RC.has(x.m,n)){ await RC.remove(x.m,n); toast('حُذفت سورة '+sname(n)+' من الجهاز.'); paint(); } return; }
    if(NOW&&NOW.url===r.dataset.u){ toggle(); return; } go(n); };
  if(RC) RC.ready().then(()=>{ if(!alive) return; paint(); RC.on(()=>{ if(!alive||!L.isConnected||!G.isConnected) return false; const d=L.closest('dialog'); if(d&&!d.open) return true; paint(); }); if(!RC.total(x.m)) measure(); });
  mark(); const c0=L.querySelector('[data-s="'+cur+'"]'); if(c0) c0.scrollIntoView({block:'nearest'}); }

// ---------- حفلات الشيخ محمد صديق المنشاوي وتلاواته الإذاعية (طلبه ٢٨ ديسمبر ٢٠٢٦: «حط كل مصاحف الشيخ محمد صديق المنشاوي صوتيات ترتيل وتجويد وحفلات بدون جمهور») ----------
// القائمة في data/minshawi.json: ما قيس فلم يُسمع فيه جمهور، وصوته صوت الشيخ، ومواضعه من القرآن مسموعة لا منقولة من العنوان. الملفات تبقى في مصدرها (archive.org)، ومنه إلى الجهاز مباشرة عند الحفظ.
const MSETS={min:{f:'data/minshawi.json?v=1',n:'محمد صديق المنشاوي',s:'المنشاوي',g:[['haf','sound','الحفلات'],['izh','radio','الإذاعية'],['shu','riwaya','شعبة']]},
  // الشيخ د. محمود عبد الملك (قائمته على يوتيوب، أرسلها في ١ يناير ٢٠٢٧): ختمة من صلاة التهجد بمسجد التقوى، من أرشيف الإنترنت. لا يُعرض منها إلا ما سُمع كاملًا
  abd:{f:'data/abdmalik.json?v=1',n:'محمود عبد الملك',s:'محمود عبد الملك',g:[['khm','reciters','ختمة التهجد']]}};
const minsN=s=>{ const m=Math.round(s/60); return m<1?'أقل من دقيقة':m===1?'دقيقة':m===2?'دقيقتان':m<11?AR(m)+' دقائق':AR(m)+' دقيقة'; };
const recN=n=>n===1?'تلاوة واحدة':n===2?'تلاوتان':n%100>=3&&n%100<=10?AR(n)+' تلاوات':AR(n)+' تلاوة';
// الحفظ على الجهاز: في ذاكرة المتصفح (mns-v1)، في التطبيق وفي المتصفح سواء (قناة كتب التطبيق ترفض كل ما ليس PDF)، تلاوةً بعد تلاوة ما دام البرنامج مفتوحًا، وما بقي يُستأنف عند فتحه.
const MV=(()=>{ const CN='mns-v1', key=id=>new URL('__mns/'+id,document.baseURI).href, H=new Map(), URLS=new Map(); let q=LS.get('mus.mnsQ',[]), cur=null, run=0, st='', rd=null, wake=null; const save=()=>LS.set('mus.mnsQ',q);
  const ready=()=>rd=rd||(async()=>{ try{ const c=await caches.open(CN); for(const r of await c.keys()){ const z=await c.match(r), n=+(z.headers.get('x-size')||0); if(n) H.set(r.url.split('/').pop(),n); else await c.delete(r); } }catch(e){} if(q.length) go(); })();
  const free=async()=>{ try{ const e=await navigator.storage.estimate(); return Math.max(0,(e.quota||0)-(e.usage||0)); }catch(e){ return -1; } }, nap=ms=>new Promise(r=>{ const t=setTimeout(f,ms); function f(){ clearTimeout(t); removeEventListener('online',f); wake=null; r(); } addEventListener('online',f); wake=f; });
  async function go(){ if(run) return; run=1; let bad=0; try{ const c=await caches.open(CN); while(q.length){ if(navigator.onLine===false){ st='net'; await nap(15000); continue; } const [id,u,n]=q[0], x=cur={id,b:0,ac:new AbortController()}; st='run'; const drop=()=>{ q=q.filter(e=>e[0]!==id); save(); };
      try{ const f=await free(); if(f>=0&&f<n+3e8){ st='full'; q=[]; save(); break; } const r=await fetch(u,{signal:x.ac.signal,cache:'no-store'}); if(r.status===404||r.status===403){ drop(); st='gone'; continue; } if(r.status!==200) throw new Error('http'); const t=+r.headers.get('content-length')||n; let near=Date.now(); const dog=setInterval(()=>{ if(Date.now()-near>45000) x.ac.abort(); },5000);
        try{ await c.put(key(id),new Response(r.body.pipeThrough(new TransformStream({transform(ch,k){ x.b+=ch.length; near=Date.now(); k.enqueue(ch); },flush(k){ if(x.b!==t) k.error(new Error('short')); }})),{headers:{'content-type':'audio/mpeg','x-size':String(t)}})); }finally{ clearInterval(dog); }
        H.set(id,t); drop(); bad=0; }
      catch(e){ if(/quota/i.test(String(e&&e.name)+e)){ st='full'; q=[]; save(); break; } if(q.length&&q[0][0]===id){ bad++; if(bad>2) st='net'; cur=null; await nap(Math.min(60000,1500*2**Math.min(5,bad))); } } finally{ cur=null; } } }catch(e){} run=0; if(st==='run'||st==='net') st=''; }
  return {ready,free,has:id=>H.has(id),in:id=>q.some(e=>e[0]===id),b:id=>cur&&cur.id===id?cur.b:0,st:()=>st,busy:()=>q.length>0,add(L){ for(const e of L) if(!H.has(e[0])&&!q.some(x=>x[0]===e[0])) q.push(e); save(); st='run'; try{ navigator.storage.persist(); }catch(e){} if(wake) wake(); go(); },
    drop(I){ q=q.filter(e=>!I.includes(e[0])); save(); if(cur&&I.includes(cur.id)) cur.ac.abort(); }, async del(I){ try{ const c=await caches.open(CN); for(const id of I){ await c.delete(key(id)); H.delete(id); if(URLS.has(id)){ URL.revokeObjectURL(URLS.get(id)); URLS.delete(id); } } }catch(e){} },
    async real(id){ if(!H.has(id)) return null; if(URLS.has(id)) return URLS.get(id); try{ const r=await (await caches.open(CN)).match(key(id)); if(!r) return null; if(URLS.size>3){ const o=URLS.keys().next().value; URL.revokeObjectURL(URLS.get(o)); URLS.delete(o); } const v=URL.createObjectURL(await r.blob()); URLS.set(id,v); return v; }catch(e){ return null; } }}; })();
if(window.caches&&LS.get('mus.mnsQ',[]).length) setTimeout(()=>MV.ready(),15000);
// ما حُفظ من ملفات archive.org يُسمع من الجهاز عند الآية والكلمة أيضًا (Cmp في index.html، وadawat.js): رقم الملف من عنوانه
window.Kept=(()=>{ const id=u=>{ let h=2166136261; for(let i=0;i<u.length;i++) h=Math.imul(h^u.charCodeAt(i),16777619)>>>0; return 'k'+h.toString(36); }, U=new Map(); let last=null;
  const on=async u=>{ if(!window.caches) return false; await MV.ready(); return MV.has(id(u)); };
  return {id,on,now:u=>U.get(u)||u,async url(u){ try{ if(!await on(u)){ U.delete(u); return u; } const v=await MV.real(id(u)); if(v) U.set(u,v); return v||u; }catch(e){ return u; } },
    async bytes(u,a,b){ try{ if(!await on(u)) return null; if(!last||last[0]!==u){ const r=await (await caches.open('mns-v1')).match(new URL('__mns/'+id(u),document.baseURI).href); if(!r) return null; last=[u,await r.blob()]; } return new Uint8Array(await last[1].slice(a,b+1).arrayBuffer()); }catch(e){ return null; } }}; })();
async function minshawi(L,back,K){ K=K||MSETS.min; const urlOf=r=>'https://archive.org/download/'+K.j.i[r[5]]+'/'+r[6].split('/').map(encodeURIComponent).join('/'); const D=L.closest('dialog'), BD=L.closest('.bd')||L.parentNode; let alive=true, g=0, su=0, mode='p', sure=0, T=0, PER=8, F0=0, ERR='';
  const out=()=>{ alive=false; clearInterval(T); L.onclick=null; fit(D,''); back(); };
  L.innerHTML='<div class="small">جارٍ التحميل…</div>'; if(!K.j){ try{ K.j=await (await fetch(K.f)).json(); }catch(e){ if(L.isConnected) failed(L,'تعذّر جلب القائمة.',()=>minshawi(L,back,K),['رجوع',out]); return; } } await MV.ready();
  if(!L.isConnected) return; const R=K.j.r, G=K.g.map((x,i)=>i).filter(i=>R.some(r=>r[1]===i));
  const at=()=>R.filter(r=>r[1]===g&&(!su||r[2].includes(su))), saved=r=>MV.has(r[0]), on=r=>MV.in(r[0]), z=x=>x.reduce((t,r)=>t+r[7],0);
  const go=async(l,i)=>{ const r=l[i]; if(!r) return; const v=await MV.real(r[0]); play(urlOf(r),r[3]+'، '+K.n,i<l.length-1?()=>go(l,i+1):null,v||urlOf(r),{ic:K.g[r[1]][1],kind:r[1]===2?'qiraat':'listen'}); if(alive&&L.isConnected) setTimeout(()=>draw(),250); };
  const get=async l=>{ l=l.filter(r=>!saved(r)&&!on(r)); if(!l.length) return; ERR=''; const f=await MV.free(); if(f>=0&&z(l)+3e8>f){ toast('لا تكفي المساحة: المطلوب '+GB(z(l))+'، والمتاح '+GB(Math.max(0,f-3e8))+'.'); return; }
    const c=navigator.connection; if(c&&c.type==='cellular'&&!await Ask('أنت على بيانات الهاتف، والتنزيل '+GB(z(l))+'. هل تريد المتابعة؟',{yes:'نعم، نزِّل'})) return; MV.add(l.map(r=>[r[0],urlOf(r),r[7]])); draw(); tick(); };
  const tick=()=>{ clearInterval(T); T=setInterval(()=>{ if(!alive||!L.isConnected){ clearInterval(T); return; } if(document.hidden||!D.open) return; draw(1); if(!MV.busy()) clearInterval(T); },1000); };
  let last='';
  function draw(same){ if(!alive) return; if(!same) PER=8; for(;;){ paint(same); if(!su||PER<3||BD.scrollHeight<=BD.clientHeight+2) return; PER--; same=0; } }
  function paint(same){ const l=at(), sv=l.filter(saved), run=l.filter(on), left=l.filter(r=>!saved(r)&&!on(r)), S=MV.st(); let m='', b='';
    if(mode==='x'){ m=sv.length?'اضغط تلاوة محفوظة لحذفها.':'لا تلاوة محفوظة هنا.'; if(!su&&sv.length) m=recN(sv.length)+' محفوظة هنا.'; if(sv.length) b='<button class="r" data-a="del">'+(sure?'نعم، احذفها كلها':'احذف الكل ('+GB(z(sv))+')')+'</button>'; }
    else if(run.length){ const t=run.reduce((q,r)=>q+MV.b(r[0]),0); m=S==='net'?'انقطع الاتصال، ويُستأنف التنزيل عند عودته.':'يُنزَّل الآن: '+recN(run.length)+' ('+AR(Math.floor(100*t/Math.max(1,z(run))))+'٪). أبقِ البرنامج مفتوحًا.'; b='<button data-a="off">إلغاء</button>'; }
    else if(!left.length) m='✓ '+(l.length===1?'التلاوة محفوظة':'التلاوات كلها محفوظة')+' على الجهاز ('+GB(z(l))+').'; else { m=S==='full'?'امتلأت المساحة، فتوقف التنزيل.':su?mode==='d'?'اضغط تلاوة لتنزيلها.':'اضغط تلاوة لتسمعها.':'اضغط سورة لترى تلاواتها.'; if(mode==='d') b='<button class="p" data-a="all">نزّل '+(sv.length?'الباقي':'الكل')+' ('+GB(z(left))+')</button>'; }
    const bar='<div class="rgo"><span class="m">'+m+'</span>'+b+'</div>';
    const cnt=new Map(); if(!su) l.forEach(r=>r[2].forEach(s=>cnt.set(s,(cnt.get(s)||0)+1))); const ss=[...cnt.keys()].sort((a,b)=>a-b);
    const cl=r=>saved(r)?' sv':on(r)?' dl':'', card=(r,i)=>'<button type="button" class="rqc hfc'+cl(r)+'" data-h="'+i+'" data-ru="'+esc(urlOf(r))+'"><i class="rqg" data-n="play" style="'+kc(g===2?'riw':'muj')+'">'+RZ(mode==='d'?'save':mode==='x'?'trash':'play','',16)+'</i><span class="n">'+esc(r[3])+'<small>'+esc([r[4],mode==='d'?GB(r[7]):minsN(r[8])].filter(Boolean).join('، '))+(saved(r)?'، ✓ محفوظة':'')+'</small></span></button>';
    const pn=Math.ceil(l.length/PER), P=Math.min(Math.floor(F0/PER),Math.max(0,pn-1));
    const h='<div class="row" style="margin-top:0;align-items:center"><button class="rjb" data-a="bk">رجوع</button><div style="flex:1;line-height:1.3"><b style="color:var(--green)">'+(su?'سورة '+esc(sname(su)):K.n)+'</b><div class="small">'+(su?K.s+'، ':'')+K.g[g][2]+'، '+recN(l.length)+(su?'':'، المصدر: أرشيف الإنترنت')+'</div></div></div>'
      +(su||G.length<2?'':'<div class="akn" role="group" aria-label="النوع" style="--n:'+G.length+'">'+G.map(i=>'<button type="button" data-hg="'+i+'" aria-pressed="'+(i===g)+'" style="--c:'+Rmz.K[i===2?'qiraat':'listen'][0]+';--b:'+Rmz.K[i===2?'qiraat':'listen'][2]+'">'+RZ(K.g[i][1],i===2?'qiraat':'listen',28)+'<span>'+K.g[i][2]+'</span></button>').join('')+'</div>')
      +'<div class="rcm" role="group" aria-label="ما يفعله الضغط على التلاوة">'+[['p','play','listen','استماع'],['d','save','books','تنزيل'],['x','trash','recite','حذف']].map(x=>'<button data-m="'+x[0]+'" aria-pressed="'+(mode===x[0])+'">'+RZ(x[1],x[2],18)+x[3]+'</button>').join('')+'</div>'+bar
      +(su?'<div class="hfl">'+l.slice(P*PER,(P+1)*PER).map((r,i)=>card(r,P*PER+i)).join('')+(pn>1?'<div class="apn hfn"><button type="button" data-hp="'+(P-1)*PER+'"'+(P?'':' disabled')+'>السابقة</button><span>'+AR(P+1)+' من '+AR(pn)+'</span><button type="button" data-hp="'+(P+1)*PER+'"'+(P+1<pn?'':' disabled')+'>التالية</button></div>':'')+'</div>'
        :'<div class="srg hfg" style="--rw:'+Math.ceil(ss.length/5)+'">'+ss.map(s=>{ const q=l.filter(r=>r[2].includes(s)); return '<div class="rad'+(q.every(saved)?' sv':q.some(on)?' dl':'')+'" data-hs="'+s+'" role="button"><b>'+esc(sname(s))+'</b><small>'+AR(cnt.get(s))+'</small></div>'; }).join('')+'</div>');
    if(same&&h===last) return; last=h; L.innerHTML=h; mark(); }
  L.onclick=async e=>{ if(!alive) return; e.stopPropagation(); const q=n=>e.target.closest('['+n+']'); let b;
    if((b=q('data-a'))){ const k=b.dataset.a; if(k==='bk'){ if(su){ su=0; F0=0; } else return out(); } else if(k==='all') return get(at()); else if(k==='off') MV.drop(at().filter(on).map(r=>r[0])); else if(k==='del'){ if(!sure) sure=1; else { sure=0; await MV.del(at().filter(saved).map(r=>r[0])); mode='p'; } } return draw(); }
    if((b=q('data-m'))){ mode=b.dataset.m; sure=0; return draw(); } if((b=q('data-hg'))){ g=+b.dataset.hg; sure=0; return draw(); } if((b=q('data-hs'))){ su=+b.dataset.hs; F0=0; sure=0; return draw(); } if((b=q('data-hp'))){ F0=Math.max(0,+b.dataset.hp); return draw(); }
    if((b=q('data-h'))){ const l=at(), i=+b.dataset.h, r=l[i]; if(mode==='d'){ if(saved(r)) return toast('هذه التلاوة محفوظة على الجهاز.'); if(on(r)){ MV.drop([r[0]]); return draw(); } return get([r]); } if(mode==='x'){ if(saved(r)){ await MV.del([r[0]]); draw(); toast('حُذفت التلاوة من الجهاز.'); } return; }
      if(NOW&&NOW.url===urlOf(r)){ toggle(); return; } F0=i; go(l,i); } };
  g=G[0]; fit(D,'su'); draw(); if(MV.busy()) tick(); }

// ---------- «دون إنترنت»: ختمة لكل رواية، وما المحفوظ، وحجمه ----------
// الترتيب ترتيب رواة القراء العشرة. والقارئ المختار أولًا من مشايخه المعتمدين إن كان له فيها ختمة في المصدر، وإلا فأعلى الختمات جودة (قيست في ٢٣ ديسمبر ٢٠٢٦: الدوري عن الكسائي ١٩٢ كيلوبت، والبزي ١٢٨، وابن ذكوان ويعقوب ليس لهما إلا ختمة واحدة).
// البزي وقنبل: للشيخ صابر عبد الحكم من مشروع «تحبير» منذ ٢٣ ديسمبر ٢٠٢٦.
const OFR=[['قالون عن نافع',/^قالون/,270],['ورش عن نافع',/^ورش(?!.*الأصبهاني)/,120],['البزي عن ابن كثير',/^البزي/,900024],['قنبل عن ابن كثير',/^(البزي و)?قنبل/,900025],['الدوري عن أبي عمرو',/^الدوري عن أبي عمرو/,269],['السوسي عن أبي عمرو',/^السوسي/,65],['ابن ذكوان عن ابن عامر',/^ابن ذكوان/,196],
  ['شعبة عن عاصم',/^شعبة/,327],['حفص عن عاصم',/^حفص/,118],['خلف عن حمزة',/^خلف عن حمزة/,64],['الدوري عن الكسائي',/^الدوري عن الكسائي/,180],['رويس وروح عن يعقوب',/يعقوب/,95],['ورش من طريق الأصبهاني',/^ورش.*الأصبهاني/,210,1]];
// القرّاء المختارون أولًا، لتظهر أسماؤهم ولو لم تصل قائمة المصدر
const BASE={"116":["muhammad-abdullah/r1/","محمد عبدالحكيم سعيد العبدالله","البزي وقنبل عن ابن كثير - مرتل"],"180":["muftah-saltani/r2/","مفتاح السلطني","الدوري عن الكسائي - مرتل"],"64":["abdulrasheed-sufi/r1/","عبدالرشيد صوفي","خلف عن حمزة - مرتل"],"65":["abdulrasheed-sufi/r2/","عبدالرشيد صوفي","السوسي عن أبي عمرو - مرتل"],"95":["yasser-mazrouei/r1/","ياسر المزروعي","قراءة يعقوب الحضرمي بروايتي رويس وروح - مرتل"],"118":["mahmoud-husary/r1/","محمود خليل الحصري","حفص عن عاصم - مرتل"],"120":["mahmoud-husary/r3/","محمود خليل الحصري","ورش عن نافع - مرتل"],"151":["mahmoud-sheimy/r1/","محمود الشيمي","الدوري عن الكسائي - مرتل"],"196":["muftah-saltani/r5/","مفتاح السلطني","ابن ذكوان عن ابن عامر - مرتل"],"210":["muhammad-abdulkareem/r2/","محمد عبدالكريم","ورش عن نافع من طريق أبي بكر الأصبهاني - مرتل"],"269":["mahmoud-husary/r4/","محمود خليل الحصري","الدوري عن أبي عمرو - مرتل"],"270":["mahmoud-husary/r5/","محمود خليل الحصري","قالون عن نافع - مرتل"],"296":["okasha-kameny/r2/","عكاشة كميني","البزي عن ابن كثير - مرتل"],"327":["saber-abdulhakam/r7/","صابر عبدالحكم","شعبة عن عاصم - المصحف المجود"]};
const ALLS=Array.from({length:114},(_,i)=>i+1).join(','), baseX=m=>{ const t=TAHBEER.find(r=>r.moshaf[0].id===+m); return t?recX(t,t.moshaf[0]):BASE[m]?recX({name:BASE[m][1]},{id:m,server:'https://cdn.mp3quran.net/audio/'+BASE[m][0],name:BASE[m][2],surah_list:ALLS}):null; };
const NOFULL='لا ختمة كاملة بعدُ لهشام وخلاد وأبي الحارث وابن وردان وابن جماز وإسحاق وإدريس.';
// ما بقي في انتظار التنزيل لقارئ محذوف يُلغى، وما حُفظ يبقى حتى يحذفه بنفسه
function dropBanned(){ const RC=window.Rec; if(!RC||RC.OLD) return; for(const q of RC.info().q.slice()) if(NEVER.test(q.n||'')) RC.cancel(q.m); }
if(window.Rec) setTimeout(()=>Rec.ready().then(()=>{ Rec.read(); dropBanned(); }).catch(()=>{}),4000);
// ختمة لكل رواية لها ختمة، بالقارئ الذي اختاره في «دون إنترنت» أو بالمختار: لشاشة «نزِّل كل شيء» (kull.js)
async function khatmat(){ const RC=window.Rec; if(!RC) return []; await RC.ready(); RC.read(); dropBanned(); try{ await recs(); }catch(e){} const X=new Map(), sel=LS.get('mus.recSel',{}); for(const r of RECS||[]) for(const m of r.moshaf||[]) X.set(+m.id,recX(r,m));
  const out=[], had=new Set(); for(const r of OFR){ const g=m=>{ const x=X.get(+m)||recH(m)||baseX(m); return x&&x.c>=114&&!NEVER.test(x.n)?x:null; }, x=sel[r[0]]&&g(sel[r[0]])||g(r[2]); if(x&&!had.has(x.m)){ had.add(x.m); out.push({k:r[0],x,z:RC.total(x.m)}); } } return out; }
async function offline(tb){ let gone=false; const RC=window.Rec; tb.innerHTML='<div class="small">جارٍ التحميل…</div>'; await RC.ready(); RC.read(); dropBanned(); let net=true; try{ await recs(); }catch(e){ net=false; setTimeout(()=>{ if(tb.isConnected&&tb.closest('dialog').open&&!RECS&&!gone) recs().then(()=>{ if(tb.isConnected&&!gone) offline(tb); }).catch(()=>{}); },4000); }
  const X=new Map(); for(const r of RECS||[]) for(const m of r.moshaf||[]) X.set(+m.id,recX(r,m)); const of=m=>{ const x=X.get(m)||recH(m)||baseX(m); return x&&NEVER.test(x.n)?null:x; };
  const sel=LS.get('mus.recSel',{}), chk=new Set(LS.get('mus.recChk',null)||OFR.filter(r=>!r[3]).map(r=>r[0])); if(!LS.get('mus.recBan',0)){ LS.set('mus.recBan',1); chk.delete('قنبل عن ابن كثير'); if(LS.get('mus.recChk',null)) LS.set('mus.recChk',[...chk]); } if(!LS.get('mus.recQun',0)){ LS.set('mus.recQun',1); chk.add('قنبل عن ابن كثير'); if(LS.get('mus.recChk',null)) LS.set('mus.recChk',[...chk]); } let pick=null, last='', tl='';
  const WAS={180:151,900024:296,900025:116};   // المختار قبل ٢٣ ديسمبر: يبقى لمن بدأ تنزيله
  const midOf=r=>{ const w=WAS[r[2]], J=RC.info(), v=+sel[r[0]]||(w&&(J.have[w]||J.q.some(q=>q.m===w))?w:r[2]); return of(v)?v:r[2]; };
  const optsOf=r=>[...X.values()].filter(x=>r[1].test(x.r)&&x.c>=114&&(r[0]!=='البزي عن ابن كثير'||true)).filter(x=>r[0]!=='حفص عن عاصم'||rankN(x.n)<99).sort((a,b)=>rankN(a.n)-rankN(b.n)||(rankN(a.n)<99?(RC.total(a.m)||9e12)-(RC.total(b.m)||9e12):RC.total(b.m)-RC.total(a.m)));
  const leftOf=m=>{ const h=RC.info().have[m], t=RC.total(m); return h&&h.s.length>=114?0:Math.max(0,t-(h?h.b:0)); };
  function plan(){ const ms=new Set(); for(const r of OFR) if(chk.has(r[0])){ const m=midOf(r); if(of(m)&&leftOf(m)>0) ms.add(m); } const I=RC.info(); return [...ms].filter(m=>!I.q.some(q=>q.m===m&&(I.have[m]?I.have[m].s.length:0)+q.s.length>=114)); }
  function draw(){ const I=RC.info();
    if(pick){ const O=optsOf(pick), v=midOf(pick); const h='<div class="row" style="margin-top:0;align-items:center"><button class="rjb" data-a="bk">رجوع</button><b style="color:var(--green)">'+pick[0]+'</b></div><div class="ofk">'+O.map(x=>{ const t=RC.total(x.m), hv=I.have[x.m]; return '<button data-p="'+x.m+'" aria-pressed="'+(x.m===v)+'">'+(rankN(x.n)<99?'★ ':'')+esc(x.n)+'<small>'+esc((x.r!==pick[0]&&!/^قراءة/.test(x.r)?x.r.replace(/^(ورش|قالون) عن نافع /,'')+'، ':'')+x.k)+'، '+(t?GB(t):'يُقاس عند اختياره')+(hv?'، ✓ '+surN(hv.s.length):'')+'</small></button>'; }).join('')+'</div><div class="small" style="margin-top:8px">'+(O.some(x=>rankN(x.n)<99)?'★ من المفضلة.':'')+(/^حفص/.test(pick[0])?' وبقية قرّاء حفص في «القرّاء»، ولكلٍّ منهم زر التنزيل في صفحته.':'')+'</div>'; if(h!==last){ last=h; tb.innerHTML=h; } return; }
    const P=plan(), need=P.reduce((t,m)=>t+leftOf(m),0), used=Object.values(I.have).reduce((t,h)=>t+h.b,0), rowM=new Set(OFR.map(midOf)), ban=Object.keys(I.have).map(Number).filter(m=>NEVER.test(I.have[m].n||'')&&I.have[m].s.length), more=Object.keys(I.have).map(Number).filter(m=>!rowM.has(m)&&!NEVER.test(I.have[m].n||'')), say=RC.OLD?'':recSay(I), run=I.q.length>0;
    const qTot=run?I.q.reduce((t,q)=>t+q.s.length,0):0, qHave=run?I.q.reduce((t,q)=>t+(I.have[q.m]?I.have[q.m].s.length:0),0):0;
    const h=(RC.OLD?oldApp:'<div class="small">المحفوظ '+(used?GB(used):'لا شيء بعد')+(I.free>=0?'، والمتاح في الجهاز '+GB(I.free):'')+'.'+(RC.WEB&&(run||!OFR.every(r=>done(midOf(r))))?' التنزيل في المتصفح يستمر ما دام البرنامج مفتوحًا، وفي التطبيق يستمر بعد إغلاقه.':'')+'</div>')
      +(run?'<div class="rgo"><span class="m">'+say+'</span>'+(I.st==='paused'||I.st==='full'||I.st==='stop'?'<button class="p" data-a="go">متابعة</button>':'<button data-a="pz">إيقاف مؤقت</button>')+'<button data-a="off">'+(tl==='off'?'نعم، ألغِ الباقي':'إلغاء')+'</button></div><div class="pb"><i style="width:'+(100*qHave/Math.max(1,qHave+qTot))+'%"></i></div>':'')
      +(OFR.every(r=>done(midOf(r)))&&!run?'':'<div class="rgo"><label class="m" style="display:flex;gap:7px;align-items:center"><input type="checkbox" data-w style="width:20px;height:20px;accent-color:#0F6B4A"'+(I.wifi?' checked':'')+(RC.OLD?' disabled':'')+'>بشبكة واي فاي وحدها</label>'+(P.length&&!RC.OLD?'<button class="p" data-a="all">نزّل المحدَّد ('+GB(need)+')</button>':'')+'</div>')
      +OFR.map((r,i)=>{ const m=midOf(r), x=of(m), hv=I.have[m], n=hv?hv.s.length:0, q=I.q.find(q=>q.m===m), t=RC.total(m); return '<div class="ofr"><label class="ofc">'+(n>=114?'':'<input type="checkbox" data-c="'+i+'"'+(chk.has(r[0])?' checked':'')+(RC.OLD?' disabled':'')+'>')+'<span class="n">'+r[0]+'</span></label><span class="qq"><button class="q" data-pk="'+m+'"'+(x?'':' disabled')+'><i class="rqg" data-n="play">'+RZ('play','',14)+'</i><span>'+(x?(rankN(x.n)<99?'★ ':'')+esc(innerWidth<400?x.n.replace(/^محمود خليل /,'').replace('علي بن عبد الرحمن الحذيفي','علي الحذيفي'):x.n)+(/مرتل/.test(x.k)?'':'، '+esc(x.k.replace(/^.*المصحف ال/,'').replace('مجود','مجوّد'))):'—')+'</span></button><button class="qc" data-r="'+i+'"'+(net?'':' disabled')+' aria-label="تغيير القارئ">'+RZ('down','',16)+'</button></span><button class="z'+(n>=114?' d':'')+'" data-o="'+m+'"'+(n>=114?' aria-label="محفوظة، افتح سورها"':'')+'>'+(n>=114?'✓ السور':q&&n+q.s.length>=114?AR(n)+' من ١١٤':q?'قيد التنزيل':n?surN(n):t?GB(t):'')+'</button></div>'; }).join('')
      +(ban.length?'<div class="rgo"><span class="m">على جهازك تلاوات لأحمد ديبان ('+GB(ban.reduce((t,m)=>t+I.have[m].b,0))+').</span><button class="r" data-a="ban">'+(tl==='ban'?'نعم، احذفها':'احذفها')+'</button></div>':'')
      +(more.length?'<div class="small"><span class="mra">محفوظ أيضًا:</span> '+more.map(m=>{ const y=recH(m); return '<span class="omr"><button class="q" data-pk="'+m+'"><i class="rqg" data-n="play">'+RZ('play','',14)+'</i><span>'+esc(y.n)+'، '+esc(y.r)+'</span></button><button class="z d" data-o="'+m+'">✓ '+surN(I.have[m].s.length)+'</button></span>'; }).join('')+'</div>':'')
      +'<div class="small ofnt" style="margin-top:4px">★ من المفضلة. '+NOFULL+'</div>';
    if(h!==last){ last=h; tb.innerHTML=h; mark(); } }
  const done=m=>{ const h=RC.info().have[m]; return !!h&&h.s.length>=114; };
  tb.onclick=async e=>{ { const k=e.target.closest('[data-pk]'); if(k){ const x=of(+k.dataset.pk); if(x) recName(x); return; } } const a=e.target.closest('[data-a]'), r=e.target.closest('[data-r]'), p=e.target.closest('[data-p]'), o=e.target.closest('[data-o]'), I=RC.info();
    if(a){ const k=a.dataset.a; if(k!=='off'&&k!=='ban') tl=''; if(k==='ban'){ if(tl==='ban'){ tl=''; for(const m of Object.keys(I.have)) if(NEVER.test(I.have[m].n||'')) await RC.remove(+m,0); } else tl='ban'; } if(k==='bk') pick=null; else if(k==='pz') RC.pause(true); else if(k==='go') RC.pause(false); else if(k==='off'){ if(tl==='off'){ RC.cancel(0); tl=''; } else tl='off'; }
      else if(k==='all'){ const P=plan(), need=P.reduce((t,m)=>t+leftOf(m),0); if(I.free>=0&&need+I.keep>I.free){ toast('لا تكفي المساحة: المطلوب '+GB(need)+'، والمتاح '+GB(Math.max(0,I.free-I.keep))+'. ألغِ تحديد بعض الروايات.'); return; }
        const wait=P.filter(m=>RC.needNew(of(m))); if(wait.length) toast('يحتاج تنزيل '+wait.map(m=>of(m).r.split(' ')[0]).join(' و')+' إلى نسخة أحدث من التطبيق: «الإعدادات»، ثم «تحديث البرنامج».');
        for(const m of P){ if(wait.includes(m)) continue; const z=RC.add(of(m),of(m).s); if(z!=='ok'&&z!=='done'){ toast(z==='full'?'لا تكفي المساحة الباقية في الجهاز.':'تعذّر بدء التنزيل. أعد المحاولة.'); break; } } }
      last=''; draw(); return; }
    if(r&&!r.disabled){ pick=OFR[+r.dataset.r]; last=''; draw(); return; }
    if(p){ const m=+p.dataset.p; sel[pick[0]]=m; LS.set('mus.recSel',sel); pick=null; last=''; draw(); if(!RC.total(m)){ await RC.sizes(of(m)).catch(()=>{}); last=''; if(tb.isConnected) draw(); } return; }
    if(o){ e.preventDefault(); const m=+o.dataset.o; if(!of(m)) return; tb.onclick=tb.onchange=null; gone=true; reciters(tb,m); } };
  tb.onchange=e=>{ const c=e.target.closest('[data-c]'); if(c){ const k=OFR[+c.dataset.c][0]; if(c.checked) chk.add(k); else chk.delete(k); LS.set('mus.recChk',[...chk]); last=''; draw(); return; } if(e.target.matches('[data-w]')) RC.wifi(e.target.checked); };
  draw(); RC.on(()=>{ if(gone||!tb.isConnected) return false; const d=tb.closest('dialog'); if(d&&!d.open) return true; draw(); }); }

// =====================================================================
// ٤) معاني الكلمات: تعلّم واختبر
// =====================================================================
// المحفوظ (mus.gharQ): best أعلى درجة لكل مرحلة، w ما أخطأ فيه وموعد عودته، ok ما تعلّمه من كلمات كل سورة، run مرحلة توقّف في أثنائها
const gst=()=>Object.assign({best:{},w:{},ok:{},run:{},mg:{}},LS.get('mus.gharQ',{}));
const gsave=s=>LS.set('mus.gharQ',s);
const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const clip=(t,n)=>{ t=String(t||'').replace(/\s+/g,' ').trim(); return t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+'…':t; };
const GW=new Map(), G10=10, gk=w=>w.a+':'+Gharib.norm(w.t), wk=w=>w.s+':'+w.a+':'+w.t, inDays=n=>new Date().setHours(0,0,0,0)+n*DAY, gpass=n=>Math.min(8,Math.ceil(n*.8));   // ثمانٍ من عشر، ومثل ذلك في المرحلة القصيرة
const staged=W=>{ const L=[]; for(let i=0;i<W.length;i+=G10) L.push(W.slice(i,i+G10)); return L; };
async function surahWords(s){ await Gharib.load(); if(GW.has(s)) return GW.get(s); const out=[], seen=new Set();
  // الكلمة بنص المصحف نفسه، ولا تُقبل إلا كلمة موجودة في الآية، ومعناها من كتاب مرتّب على الكلمات (gharib.js)
  C().ayat().filter(x=>x.s===s).forEach(x=>Gharib.toAsk(s+':'+x.a,x.u).forEach(e=>{ const k=Gharib.norm(e.t); if(!k||seen.has(k)) return; seen.add(k); out.push({s,a:x.a,t:e.t,t0:e.t0,m:e.m,b:e.b,book:e.name}); }));
  if(out.length) GW.set(s,out); return out; }
// عدد كلمات كل سورة، يُحسب مرة لكل إصدار من البيانات
async function surahCounts(){ await Gharib.load(); const f=document.querySelector('script[src*="gharib-fix"]'), v=Gharib.version()+'|'+(f?f.src.split('=').pop():''), c=LS.get('mus.gharN',null); if(c&&c.v===v) return c.n;
  const n=[]; for(let s=1;s<=114;s++){ n.push((await surahWords(s)).length); if(s%4===0) await new Promise(r=>setTimeout(r)); } LS.set('mus.gharN',{v,n}); return n; }
// من تعلّم قبل هذا الحساب لا يضيع ما تعلّمه: كلمات مراحله محسوبة له إلا ما أخطأ فيه
async function carryOver(st){ let ch=false; for(const s of new Set(Object.keys(st.best).map(k=>+k.split(':')[0]))){ if(st.mg[s]) continue; const S=staged(await surahWords(s)), o=new Set(st.ok[s]||[]);
    S.forEach((g,i)=>{ if(st.best[s+':'+i]!=null) g.forEach(w=>{ if(!st.w[wk(w)]) o.add(gk(w)); }); }); st.ok[s]=[...o]; st.mg[s]=1; ch=true; } if(ch) gsave(st); }
// الكلمات المحفوظة للمراجعة تأخذ معناها المصحّح، وما أُخرج من الأسئلة يُحذف منها
async function reviewWords(st){ const by={}, L=[]; let ch=false;
  for(const k of Object.keys(st.w)){ const [ss,aa,...r]=k.split(':'), t=r.join(':'), S=+ss; if(!by[S]) by[S]=await surahWords(S);
    const w=by[S].find(x=>x.a===+aa&&x.t===t)||by[S].find(x=>x.a===+aa&&(Gharib.norm(x.t0)===Gharib.norm(t)||Gharib.sk(x.t)===Gharib.sk(t)));
    if(!w){ delete st.w[k]; ch=true; continue; } const nk=wk(w); if(nk!==k||st.w[k].m!==w.m){ const o=st.w[k]; delete st.w[k]; st.w[nk]=Object.assign(o,{m:w.m}); ch=true; }
    if(st.w[nk].due<=Date.now()&&!L.includes(w)) L.push(w); }
  if(ch) gsave(st); return L; }
// موضع الكلمة من الآية: الآية كلها إن قصرت، وإلا فما حول الكلمة، والكلمة نفسها بلون مختلف
function ayahAround(u,t){ const W=String(u).split(/\s+/), r=Gharib.locate(u,t); if(!r) return esc(clip(u,160)); let a=0, z=W.length-1;
  if(u.length>200){ a=Math.max(0,r[0]-7); z=Math.min(W.length-1,r[1]+7); if(a<=2) a=0; if(z>=W.length-3) z=W.length-1; }
  return (a?'… ':'')+W.slice(a,z+1).map((x,i)=>a+i===r[0]?'<b style="font-weight:inherit;color:var(--green)">'+esc(x)+(r[0]===r[1]?'</b>':''):a+i===r[1]?esc(x)+'</b>':esc(x)).join(' ')+(z<W.length-1?' …':''); }
// الكلمة في موضعها من صفحة المصحف، ملوّنة في آيتها، وشريط يعيده إلى حيث كان
let onPage=null; function leavePage(){ if(!onPage) return; const {bar,x,was}=onPage; onPage=null; bar.remove(); if(window.Win) Win.gone(bar); const c=C(); if(c.getX&&c.getX()===x) c.setX(was); }
function inMushaf(d,w,label){ const c=C(), a=c.ayat().find(x=>x.s===w.s&&x.a===w.a); if(!a) return; leavePage(); const r=Gharib.locate(a.u,w.t)||[-1,-1], was=c.getX?c.getX():null, x=(y,i)=>y===a&&i>=r[0]&&i<=r[1]?'lw':was?was(y,i):'';
  d.close(); c.select(a); c.setX(x);
  const bar=document.createElement('div'); bar.className='fwbar'; bar.id='fwGhB'; bar.innerHTML='<span class="t">'+(c.hidden()?'النص مخفيّ، أظهره لترى الكلمة':esc(w.t)+'، الآية '+AR(C().num(w)))+'</span><button type="button" style="padding:0 12px;background:var(--green);color:#fff;border-color:var(--green)">'+label+'</button><button type="button" aria-label="إغلاق">✕</button>'; document.body.appendChild(bar);
  const back=()=>{ leavePage(); show(d); }, B=bar.querySelectorAll('button'); B[0].onclick=back; B[1].onclick=leavePage; onPage={bar,x,was}; if(window.Win) Win.add(bar,back); }
const bookBtn=(w,t)=>{ if(!window.TafScan||!TafScan.has('gh-'+w.b)) return ''; TafScan.ghName(w.b,'',w.s,w.a); return '<button type="button" class="'+(t?'sec':'gl')+'" data-ghb="'+w.b+'" data-gha="'+w.s+':'+w.a+'">'+(t||'الكتاب')+'</button>'; };
const rowsOf=L=>L.map((w,i)=>'<div class="gwr"><b>'+esc(w.t)+'</b><div dir="rtl">'+esc(w.m)+'</div><div><button type="button" class="gl" data-pl="'+i+'" aria-label="الآية '+AR(C().num(w))+' في المصحف">الآية '+AR(C().num(w))+'</button>'+bookBtn(w)+'</div></div>').join('');

async function openGharib(s){ leavePage(); const d=dialog('fwGh','معاني الكلمات'), b=d.querySelector('.bd'); show(d); const c=C(); b.onclick=null; delete b.dataset.lock;
  if(!window.Gharib){ b.innerHTML='<div class="small">لم يُحمَّل كتاب الغريب.</div>'; return; }
  let here=[]; try{ here=c.ayahsOfPage(c.page()).filter(x=>x.s>0); }catch(e){}
  if(!s) s=here.length?here[0].s:1;
  if(!Gharib.ready()) b.innerHTML='<div class="small">جارٍ تحميل معاني الكلمات… (أول مرة فقط، ثم تعمل دون إنترنت)</div>';
  // خط المصحف قبل الكلمات، فلا تظهر كلمة ناقصة الحروف ولو لحظة
  if(document.fonts&&document.fonts.load) await Promise.race([Promise.all(['KFGQPC Local','Amiri Quran Local'].map(f=>document.fonts.load('20px "'+f+'"','طِبَاقًۭا ٱلْبَصَرَ').catch(()=>{}))),new Promise(r=>setTimeout(r,4000))]);
  let W; try{ W=await surahWords(s); }catch(e){ failed(b,'تعذّر تحميل المعاني الآن.',()=>openGharib(s)); return; }
  const st=gst(); await carryOver(st).catch(()=>{}); const RV=await reviewWords(st).catch(()=>[]), stages=staged(W), n=stages.length, many=n>15, back='<button class="rjb" id="ghBk">رجوع</button>';
  const ok=new Set(st.ok[s]||[]), got=stages.map(g=>g.filter(w=>ok.has(gk(w))).length), sum=got.reduce((x,y)=>x+y,0), run=i=>{ const r=st.run[s+':'+i]; return r&&r.q.every(k=>stages[i].some(w=>gk(w)===k))?r:null; }, left=i=>got[i]<gpass(stages[i].length);
  // مراحل الصفحة المفتوحة، ثم ما بعدها، ثم أول ما لم يُتمّ
  const pg=new Set(); stages.forEach((g,i)=>{ if(g.some(w=>here.some(x=>x.s===s&&x.a===w.a))) pg.add(i); }); const mark=n>2&&pg.size&&pg.size<n, I=stages.map((g,i)=>i), p0=mark?Math.min(...pg):0;
  let nx=I.find(i=>run(i)&&pg.has(i)); if(nx==null) nx=I.find(i=>run(i)); if(nx==null) nx=I.find(i=>i>=p0&&left(i)); if(nx==null) nx=I.find(left);
  const home=()=>openGharib(s), later=Object.keys(st.w).length-RV.length;
  b.innerHTML='<div class="row ghT"><button class="sec" id="ghS">سورة '+esc(sname(s))+' ▾</button><div class="gp"><div class="bar"><i style="width:'+(W.length?sum/W.length*100:0).toFixed(1)+'%"></i></div>'+(sum?'تعلّمت '+cnt(sum,'kalima',1)+' من '+AR(W.length):'فيها '+cnt(W.length,'kalima')+' من الغريب')+'</div></div>'
    +'<div class="row ghA">'+(nx!=null?'<button class="pri" id="ghNx">'+(run(nx)?'تابع':got[nx]?'أكمل':'ابدأ')+' المرحلة '+AR(nx+1)+'</button>':W.length?'<button class="pri" id="ghMo">أتممتها، اختر سورة أخرى</button>':'')+(RV.length?'<button class="sec" id="ghRv">راجع '+cnt(RV.length,'kalima',1)+' أخطأت فيها</button>':'')+'</div>'
    +(later&&!RV.length?'<div class="small">'+cnt(later,'kalima')+' مما أخطأت فيه '+(later===1?'تعود':later===2?'تعودان':'تعود')+' إليك في موعد المراجعة.</div>':'')
    +'<div class="stg'+(many?' mny':'')+(n>40?' six':'')+'">'+stages.map((g,i)=>{ const r=run(i); return '<button data-g="'+i+'" class="'+(left(i)?'':'d')+(mark&&pg.has(i)?' pg':'')+'"'+(many?' aria-label="المرحلة '+AR(i+1)+'"':'')+'>'+(many?'<b>':'المرحلة ')+AR(i+1)+(many?'</b>':'')+'<br><small>'+(r?'توقفتَ':got[i]?AR(got[i])+' من '+AR(g.length):many?AR(g.length):cnt(g.length,'kalima'))+'</small></button>'; }).join('')+'</div>'
    +'<div class="small ghN">'+(mark?'الإطار الأخضر: كلمات الصفحة المفتوحة. ':'')+'المعاني من '+([...new Set(W.map(w=>w.book))].map(x=>'«'+esc(x)+'»').join(' و')||'كتب الغريب')+(c.riw&&c.riw()!=='hafs'?'، على رواية حفص':'')+'.</div>';
  const on=(id,f)=>{ const x=b.querySelector(id); if(x) x.onclick=f; };
  on('#ghS',surahs); on('#ghMo',surahs); on('#ghNx',()=>start(nx)); on('#ghRv',()=>quiz(RV.slice(0,G10),null,W)); d.scrollTop=0;
  b.querySelector('.stg').onclick=e=>{ const t=e.target.closest('[data-g]'); if(t) start(+t.dataset.g); };
  function start(i){ const r=run(i); if(r) quiz(stages[i],i,W,r); else learn(i); }
  // السور كلها في شاشة واحدة، ويمتلئ مربع السورة بقدر ما تعلّمه منها
  async function surahs(){ b.innerHTML='<div class="row ghT">'+back+'<div class="gp" id="ghTot"></div></div><div class="ghG">'+c.D().names.map((x,i)=>'<button type="button" data-s="'+(i+1)+'"'+(i+1===s?' class="on"':'')+'>'+esc(x)+'</button>').join('')+'</div>';
    on('#ghBk',home); d.scrollTop=0; const G=b.querySelector('.ghG'); G.onclick=e=>{ const t=e.target.closest('[data-s]'); if(t) openGharib(+t.dataset.s); };
    const n=await surahCounts().catch(()=>null); if(!n||!G.isConnected) return; const o=gst().ok; let all=0, tot=0;
    [...G.children].forEach((x,i)=>{ const k=Math.min(n[i],(o[i+1]||[]).length); all+=k; tot+=n[i]; if(!k) return; const f=k>=n[i]?100:Math.max(6,Math.floor(k/n[i]*100)); x.classList.toggle('d',f===100); if(f<100) x.style.background='linear-gradient(to left,#cdebd6 '+f+'%,#fff '+f+'%)'; x.setAttribute('aria-label',sname(i+1)+'، '+AR(k)+' من '+AR(n[i])); });
    b.querySelector('#ghTot').textContent=all?'تعلّمت '+cnt(all,'kalima',1)+' من '+AR(tot):'في القرآن كله '+cnt(tot,'kalima')+' من الغريب'; }
  function learn(i){ const g=stages[i];
    b.innerHTML='<div class="row ghT">'+back+'<b style="color:var(--green)">سورة '+esc(sname(s))+'، المرحلة '+AR(i+1)+'</b></div>'+rowsOf(g)+'<div class="row stk"><button class="pri" id="ghGo">ابدأ الاختبار</button></div>';
    on('#ghBk',home); on('#ghGo',()=>quiz(g,i,W)); b.onclick=e=>{ const t=e.target.closest('[data-pl]'); if(t) inMushaf(d,g[+t.dataset.pl],'عد إلى الكلمات'); }; d.scrollTop=0; }
  async function quiz(g,si,pool,r){ delete b.dataset.lock; const key=s+':'+si, byK=new Map(g.map(w=>[gk(w),w])), Q=r?r.q.map(k=>byK.get(k)):shuffle(g.slice()), NEAR={}, miss=r?r.miss.map(k=>byK.get(k)).filter(Boolean):[]; let qi=r?r.n:0, score=r?r.score:0;
    const N0=g.length;   // ما بعدها إعادة لما أخطأ فيه في الاختبار نفسه، ولا يُحسب في الدرجة
    // كلمات السورة أولًا، ثم أقرب السور إليها، حتى تتم أربعة خيارات في أقصر سورة
    for(const n of new Set(g.map(w=>w.s))){ NEAR[n]=n===s?[]:[await surahWords(n)]; for(let k=1;k<=3;k++){ const P=[]; for(const x of [n-k,n+k]) if(x>=1&&x<=114) P.push(...await surahWords(x)); NEAR[n].push(P); } }
    const keep=()=>{ if(si==null) return; const z=gst(); if(qi+1>=Q.length) delete z.run[key]; else z.run[key]={q:Q.map(gk),n:qi+1,score,miss:miss.map(gk)}; gsave(z); };   // يخرج متى شاء ويعود إلى السؤال نفسه
    function one(){ if(qi>=Q.length) return end(); const w=Q[qi], re=qi>=N0; const near=[w.s===s?pool:[]].concat(NEAR[w.s]); const opts=shuffle([w.m].concat(Gharib.wrong(w,near).map(x=>x.m)));   // لا يصح من الخيارات إلا واحد (gharib.js: wrong)
      const ay=c.ayat().find(x=>x.s===w.s&&x.a===w.a);
      b.innerHTML='<div class="row ghT">'+back+'<div class="gp"><div class="bar"><i style="width:'+(qi/Q.length*100).toFixed(1)+'%"></i></div>'+(re?'إعادة ما أخطأت فيه':'السؤال '+AR(qi+1)+' من '+AR(N0)+(qi?'، أصبت في '+AR(score):''))+'</div></div><div class="card"><div class="small">ما معنى</div><div class="q" style="font-size:26px">'+esc(w.t)+'</div>'
        +(ay?'<div class="gay">'+ayahAround(ay.u,w.t)+'</div>':'')+'<div class="small" dir="rtl">سورة '+esc(sname(w.s))+'، الآية '+AR(C().num(w))+'</div></div>'
        +opts.map((o,i)=>'<button class="opt" dir="rtl" data-o="'+i+'">'+esc(o)+'</button>').join('');
      on('#ghBk',home); d.scrollTop=0;
      b.onclick=e=>{ const t=e.target.closest('.opt'); if(!t||b.dataset.lock) return; b.dataset.lock=1; const good=opts[+t.dataset.o]===w.m, id=wk(w), z=gst(), L=new Set(z.ok[w.s]||[]);
        if(good){ t.classList.add('ok'); if(!re){ score++; const o=z.w[id]; L.add(gk(w)); if(o&&(si==null||o.due<=Date.now())){ const bx=(o.box||0)+1; if(bx>=3) delete z.w[id]; else z.w[id]={m:w.m,box:bx,due:inDays(IV[bx])}; } } }
        else { t.classList.add('no'); b.querySelectorAll('.opt').forEach(x=>{ if(opts[+x.dataset.o]===w.m) x.classList.add('ok'); }); z.w[id]={m:w.m,box:0,due:inDays(1)}; L.delete(gk(w)); if(!miss.includes(w)) miss.push(w); if(Q.filter(x=>x===w).length<3) Q.push(w); }
        z.ok[w.s]=[...L]; z.mg[w.s]=z.mg[w.s]||(Object.keys(z.best).some(k=>k.startsWith(w.s+':'))?0:1); gsave(z); keep();
        const nx=document.createElement('div'); nx.className='row stk ghQ'; nx.innerHTML='<button class="pri">'+(qi<Q.length-1?'التالي':'النتيجة')+'</button><button class="sec">في المصحف</button>'+bookBtn(w,'صفحة الكتاب'); b.appendChild(nx); nx.scrollIntoView({block:'nearest'});
        const B=nx.querySelectorAll('button'); B[0].onclick=()=>{ delete b.dataset.lock; qi++; one(); }; B[1].onclick=()=>inMushaf(d,w,'عد إلى الاختبار'); }; }
    function end(){ if(si!=null){ const z=gst(); z.best[key]=Math.max(z.best[key]||0,score); z.mg[s]=1; delete z.run[key]; gsave(z); } const nxt=si!=null&&si<n-1&&score>=gpass(N0);
      b.innerHTML='<div class="card" style="text-align:center"><div class="big">'+AR(score)+' من '+AR(N0)+'</div><div>'+(!miss.length?(si!=null?'أحسنت، أتقنت هذه المرحلة.':'أحسنت، أتقنت ما راجعته.'):(miss.length===1?'هذه الكلمة تعود':miss.length===2?'هاتان الكلمتان تعودان':'هذه الكلمات تعود')+' إليك غدًا في المراجعة.')+'</div></div>'+rowsOf(miss)
        +'<div class="row stk">'+(nxt?'<button class="pri" id="ghNe">المرحلة التالية</button>':'')+'<button class="'+(nxt?'sec':'pri')+'" id="ghAg">أعد الاختبار</button>'+back+'</div>';
      on('#ghAg',()=>quiz(g,si,pool)); on('#ghBk',home); on('#ghNe',()=>openGharib(s).then(()=>{ const x=b.querySelector('[data-g="'+(si+1)+'"]'); if(x) x.click(); })); b.onclick=e=>{ const t=e.target.closest('[data-pl]'); if(t) inMushaf(d,miss[+t.dataset.pl],'عد إلى النتيجة'); }; d.scrollTop=0; }
    d.scrollTop=0; one(); }
}

// ---------- الأزرار في قائمة «المزيد» ----------
const BTN=[
  ['fwBtnMutun','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6M8 13h8M8 17h5"/></svg> متون التجويد والقراءات',()=>openMutun()],
  ['fwBtnPlan','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/></svg> خطة الحفظ والمراجعة',()=>openPlan()],
  ['fwBtnAudio','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-5"/><circle cx="8" cy="14" r="2"/><path d="M14 13h4M14 16h4"/></svg> الإذاعات ومكتبة القرّاء',()=>openAudio()],
  ['fwBtnOff','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11M8 10l4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg> تلاوات القرّاء دون إنترنت',()=>openAudio('o')],
  ['fwBtnGh','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="18" r=".5" fill="currentColor"/><circle cx="12" cy="12" r="10"/></svg> معاني الكلمات: تعلّم واختبر',()=>openGharib()],
  ['fwBtnMorph','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v7M12 10l-6 5M12 10l6 5M6 15v4M18 15v4M12 10v9"/></svg> البحث بالجذر والتحليل الصرفي',()=>{ if(window.Morph) Morph.open(); }]];
function addButtons(){ const g=document.querySelector('#toolsD .tgrid'); if(!g) return false;
  BTN.forEach(([id,html,fn])=>{ if(document.getElementById(id)) return; const b=document.createElement('button'); b.id=id; b.type='button'; b.innerHTML=html; b.onclick=()=>{ if(window.MushafCtx&&MushafCtx.ayat) fn(); }; g.appendChild(b); });
  return true; }
if(!addButtons()) document.addEventListener('DOMContentLoaded',addButtons);
setTimeout(addButtons,1500);

// ---------- نوع الإخفاء (Dec 24 2026, after his «حاسس ان فيه حاجة غلط» on the row above the buttons): the two kinds left that row. One touch on «إخفاء» hides
// at once with the kind he used last, and the two kinds show over the button itself; one touch picks the other. The list leaves by itself, or at the next touch
// anywhere. Holding the button opens it again. «باهت» was taken out on his word the same day; whoever had it on goes back to the full hiding ----------
try{ if(localStorage.getItem('mus.hideLvl')==='faint') localStorage.setItem('mus.hideLvl','full'); }catch(e){}
const HL=[['full','إخفاء كامل'],['first','أوائل الكلمات ظاهرة']];
function hideLevels(){ const btn=document.getElementById('hideBtn'); if(!btn) return false; if(document.getElementById('fwHl')) return true;
  const st=document.createElement('style'); st.textContent='#fwHl{position:fixed;z-index:60;background:#fff;border:1px solid #d5e3da;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:4px;width:214px;box-sizing:border-box}#fwHl[hidden]{display:none}'
    +'#fwHl button{display:flex;align-items:center;gap:8px;width:100%;min-height:46px;margin:0;padding:4px 10px;border:0;border-radius:10px;background:none;box-shadow:none;color:#1d2b24;font:inherit;font-size:16px;font-weight:600;text-align:start;white-space:nowrap}#fwHl button[aria-checked=true]{background:#eaf5ee;color:#17603a;font-weight:700}#fwHl button svg{width:19px;height:19px;flex:none;visibility:hidden}#fwHl button[aria-checked=true] svg{visibility:visible}'
    +'#fwHl::after{content:"";position:absolute;bottom:-7px;left:var(--tip,50%);width:12px;height:12px;margin-left:-6px;background:#fff;border:1px solid #d5e3da;border-width:0 1px 1px 0;transform:rotate(45deg)}#hideBtn{-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;touch-action:manipulation}'; document.head.append(st);
  const m=document.createElement('div'); m.id='fwHl'; m.hidden=true; m.dir='rtl'; m.setAttribute('role','menu'); m.setAttribute('aria-label','نوع الإخفاء'); document.body.append(m);
  const cur=()=>{ try{ return localStorage.getItem('mus.hideLvl')||'full'; }catch(e){ return 'full'; } }, on=()=>btn.getAttribute('aria-pressed')==='true'; let T=0, HT=0, held=0;
  const shut=()=>{ clearTimeout(T); m.hidden=true; }, open=()=>{ const r=btn.getBoundingClientRect(); if(!r.width||document.body.classList.contains('calm')) return;
    m.innerHTML=HL.map(([k,n])=>'<button type="button" role="menuitemradio" data-l="'+k+'" aria-checked="'+(cur()===k)+'"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'+n+'</button>').join('');
    m.hidden=false; const w=m.offsetWidth, c=r.left+r.width/2, x=Math.max(8,Math.min(innerWidth-w-8,c-w/2)); m.style.left=x+'px'; m.style.bottom=(innerHeight-r.top+7)+'px'; m.style.setProperty('--tip',(c-x)+'px'); clearTimeout(T); T=setTimeout(shut,6000); };
  m.addEventListener('click',e=>{ const b=e.target.closest('[data-l]'); if(!b) return; const was=cur(); try{ localStorage.setItem('mus.hideLvl',b.dataset.l); }catch(x){} shut(); if(was!==b.dataset.l) try{ C().redraw(); }catch(x){} });
  document.addEventListener('pointerdown',e=>{ if(!m.hidden&&!m.contains(e.target)&&!btn.contains(e.target)) shut(); },true);
  btn.addEventListener('click',e=>{ if(held){ held=0; e.stopImmediatePropagation(); e.preventDefault(); return; } if(e.isTrusted) setTimeout(()=>{ if(on()) open(); else shut(); },0); },true);
  btn.addEventListener('pointerdown',()=>{ held=0; clearTimeout(HT); HT=setTimeout(()=>{ if(!on()) btn.click(); held=1; open(); },480); }); for(const n of ['pointerup','pointercancel','pointerleave']) btn.addEventListener(n,()=>clearTimeout(HT)); btn.addEventListener('contextmenu',e=>e.preventDefault());
  new MutationObserver(()=>{ if(!on()) shut(); }).observe(btn,{attributes:true,attributeFilter:['aria-pressed']}); new MutationObserver(()=>{ if(!m.hidden&&document.body.classList.contains('calm')) shut(); }).observe(document.body,{attributes:true,attributeFilter:['class']}); addEventListener('resize',shut); return true; }
if(!hideLevels()){ document.addEventListener('DOMContentLoaded',hideLevels); setTimeout(hideLevels,1500); }

// رابط مباشر للتجربة: ?fw=mutun:shatibiyya:107 أو ?fw=plan أو ?fw=audio أو ?fw=gharib:78 أو ?fw=morph:علم
(function(){ const m=/[?&]fw=([^&]+)/.exec(location.search); if(!m) return; const [w,x,y]=decodeURIComponent(m[1]).split(':');
  const t=setInterval(()=>{ if(!window.MushafCtx||!MushafCtx.ayat||!MushafCtx.ayat()||!MushafCtx.ayat().length) return; clearInterval(t);
    if(w==='mutun') openMutun(x,+y||0); else if(w==='plan') openPlan(); else if(w==='audio') openAudio(x); else if(w==='gharib') openGharib(+x||0); else if(w==='morph'&&window.Morph) Morph.open(x||''); },300); })();

window.Fawaid={khatmat,NOFULL,openMutun,openPlan,openAudio,openGharib,play,_:{esc,strip,cnt,LS,dialog,show,toast,failed}};
})();
