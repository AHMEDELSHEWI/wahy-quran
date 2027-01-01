/* «اسأل»: سؤال بكلام القارئ، بالفصحى أو بالعامية، وجوابه كلام الكتب نفسها مع صفحتها (طلب الشيخ أحمد ٢٤ ديسمبر ٢٠٢٦، بعد تطبيق qaf).
   لا يؤلف البرنامج جوابًا، ولا يرسل السؤال إلى أحد: يفهم هنا على الجهاز ثلاثة أشياء: أي باب يُسأل عنه، وأي آية أو سورة، وأي كلمة.
   ثم يعرض موضعه في الكتب التي في البرنامج. وإذا لم يعرف الموضع قال ذلك، ولم يعرض موضعًا بعيدًا كأنه الجواب.
   القسم الأول (SualCore) فهم السؤال وحده، بلا صفحة ولا شبكة، ليُختبر وحده؛ والثاني العرض داخل نافذة البحث (adawat.js). */
(function(root){
'use strict';
const HAR=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200c-\u200f]/g;
const dig=s=>String(s).replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660));
/* the letters as people type them: no marks, one alef, one ya, final ta marbuta as ha, no lone hamza */
const fold=s=>String(s).replace(/\u0670/g,'ا').replace(HAR,'').replace(/[أإآٱ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي');

root.SualCore=function(env){
  /* env: ayat [{s,a,u}], names, norm (adawat.js: letters without alef, one key for the mushaf's spelling and ours) */
  const A=env.ayat, NM=env.names, first={}, len={}; A.forEach((x,i)=>{ if(first[x.s]==null) first[x.s]=i; len[x.s]=x.a; });
  const at=(s,a)=>{ const i=first[s]+a-1; return A[i]&&A[i].s===s?i:-1; };
  /* the loose key of a word: no hamza, no last ya (people type ي for ى and ى for ي), no doubled weak letters */
  const LK=new Map(), lk=w=>{ let v=LK.get(w); if(v==null) LK.set(w,v=env.norm(w).replace(/ء/g,'').replace(/([وي])\1+/g,'$1').replace(/(.)ي$/,'$1')); return v; };
  let G='', WP=[], WA=[], WI=[], BND=null, DF=new Map(), byW=new Map();
  function build(){ if(BND) return; const parts=[]; let n=0; A.forEach((x,i)=>x.u.split(' ').forEach((w,j)=>{ const k=lk(w); if(!k) return; WP.push(n); WA.push(i); WI.push(j); parts.push(k); n+=k.length; if(!byW.has(k)) byW.set(k,[]); byW.get(k).push(WP.length-1); }));
    G=parts.join(''); BND=new Map(WP.map((p,i)=>[p,i])); BND.set(n,WP.length); for(const [k,L] of byW) DF.set(k,L.length); }
  /* every place where these words stand in this order, whole words only, inside one surah: [first word, last word] of the mushaf's list */
  function places(key,pre){ build(); const out=[]; if(key.length<2) return out; for(let p=G.indexOf(key);p>=0&&out.length<400;p=G.indexOf(key,p+1)){ let i=BND.get(p); const j=BND.get(p+key.length); if(j==null) continue; if(i==null){ if(!pre) continue; for(let d=1;d<=3&&i==null;d++){ const z=BND.get(p-d); if(z!=null){ if(/^[وفبلك]{1,2}ل?$/.test(G.slice(p-d,p))) i=z; else break; } } if(i==null||j<=i+1) continue; } if(A[WA[i]].s!==A[WA[j-1]].s) continue; out.push([i,j-1]); } return out; }

  // ---------- the names of the surahs, as people write them ----------
  const ALT={9:['براءه','براه'],17:['بني اسراييل','سبحان'],20:['طه'],32:['الم السجده','السجده'],35:['الملايكه'],36:['ياسين'],38:['صاد'],40:['المومن'],41:['حم السجده'],47:['القتال'],50:['قاف'],58:['المجادله'],65:['النساء الصغري'],67:['تبارك','الملك'],68:['نون','ن'],69:['الحاقه'],70:['سال سايل'],76:['الدهر','الانسان'],78:['عم','النبا'],80:['عبس'],81:['التكوير','كورت'],82:['الانفطار'],83:['المطففين','المطففون'],84:['الانشقاق'],94:['الانشراح','الم نشرح','الشرح'],96:['اقرا','العلق'],98:['لم يكن','البينه'],99:['الزلزال','الزلزله'],107:['ارايت','الماعون'],110:['النصر'],111:['تبت','اللهب','المسد'],112:['الاخلاص','الصمد'],1:['الفاتحه','ام الكتاب','ام القران','الحمد'],3:['ال عمران'],14:['ابراهيم'],34:['سبا']};
  const SN=[]; NM.forEach((n,i)=>{ const L=new Set([fold(n)].concat((ALT[i+1]||[]).map(fold))); for(const x of [...L]) if(/^ال/.test(x)&&x.length>4&&!/^ال /.test(x)) L.add(x.slice(2)); for(const x of L) SN.push([x.split(' '),i+1,x]); }); SN.sort((x,y)=>y[0].length-x[0].length||y[2].length-x[2].length);
  const nameAt=(F,i)=>{ for(const [W,s] of SN) if(W.every((w,k)=>F[i+k]===w)) return [s,W.length]; return null; };
  /* names that are also a common word or a man's name count without «سورة» only beside a number or in a question about a whole surah */
  const PERSON=new Set([4,10,11,12,14,19,22,24,25,31,47,57,63,65,67,71,72,75,76,89,90,91,92,97,103,114,21,26,39,43,49,60,61,62,64,66,108,112]);

  // ---------- ayat known by a name ----------
  const KNOWN=[[/ايه الكرسي|الايه الكرسي/,2,255],[/ايه الدين|ايه المداينه/,2,282],[/ايه النور/,24,35],[/ايه المباهله/,3,61],[/ايه الوضو/,5,6],[/ايه التيمم/,4,43],[/ايه السيف/,9,5],[/ايه التطهير/,33,33],[/ايه الحجاب/,33,53],[/ايه القوامه/,4,34],[/ايات? المواريث|ايه الميراث/,4,11],[/ايات? الافك/,24,11],[/ايات? اللعان/,24,6],[/ايات? الظهار/,58,1],[/ايه البر(?= |$)/,2,177],[/ايات? الصيام/,2,183],[/ايه الربا/,2,275],[/ايه الجزيه/,9,29],[/ايه الاستخلاف/,24,55],[/ايات? الاستيذان/,24,27],[/ايات? تحويل القبله/,2,142],[/ايه المودات|ايه المده/,2,240],[/ايه الصدقات|ايه مصارف الزكاه/,9,60],[/ايه الكلاله/,4,176],[/ايه الامانه/,33,72],[/ايه الشهاده/,3,18],[/ايه الاعراف|ايه الميثاق|ايه الذر/,7,172],[/خواتيم (?:سوره )?البقره|اواخر (?:سوره )?البقره|اخر ايتين (?:في|من) (?:سوره )?البقره|(?:الايتين|الايتان) الاخيرتي?ا?ن (?:من|في) (?:سوره )?البقره/,2,285]];

  // ---------- which door the question knocks at ----------
  /* order matters: the first that fits wins; each regex runs on the folded question between two spaces */
  const RULES=[ /* [key, name, pattern, matn verses {matn:[numbers]}, ids of the engine's rules] */
    ['iqlab','الإقلاب',/اقلاب/,{tuhfa:[13]},[15]],
    ['izharM','الإظهار الشفوي',/اظهار شفوي|الاظهار الشفوي/,{tuhfa:[22,23]},[17]],['idghamM','إدغام المثلين الصغير (الشفوي)',/ادغام (?:شفوي|مثلين)|الادغام الشفوي/,{tuhfa:[21]},[18]],['ikhfaM','الإخفاء الشفوي',/اخفا (?:ال)?شفوي|الاخفا الشفوي/,{tuhfa:[20]},[19]],
    ['mimS','أحكام الميم الساكنة',/ميم (?:ال)?ساكنه/,{tuhfa:[18,19]},[17,18,19]],
    ['nunS','أحكام النون الساكنة والتنوين',/نون (?:ال)?ساكنه|التنوين/,{tuhfa:[6]},[13,14,15,16,22]],
        ['irkab','«اركب معنا»: إدغام الباء في الميم',/اركب معنا/,{shatibiyya:[284]},[]],['nakhluq','«نخلقكم»: إدغام القاف في الكاف',/نخلقكم/,{jazariyya:[46]},[]],['firq','راء «فرق»',/(?:^| )فرق كالطود|(?:^| )(?:فرق|الرا) .*كالطود/,{jazariyya:[42,43]},[]],
    ['idgham','الإدغام بغنة وبغير غنة',/ادغام/,{tuhfa:[9,10,12]},[14,22]],
    ['izhar','الإظهار الحلقي',/اظهار/,{tuhfa:[7,8]},[13]],['ikhfa','الإخفاء الحقيقي',/اخفا(?= |$)|الاخفا/,{tuhfa:[14,15,16]},[16]],
    ['shadd','الغنة في النون والميم المشددتين',/مشدد|(?:ال)?غنه/,{tuhfa:[17]},[20,21]],
    ['qalqala','القلقلة',/قلقله|مقلقل/,{jazariyya:[24,39]},[29]],
    ['lazim','المد اللازم',/مد (?:ال)?لازم|المد الازم|ست حركات|6 حركات/,{tuhfa:[47,48]},[2]],['muttasil','المد المتصل',/متصل/,{tuhfa:[43]},[5]],['munfasil','المد المنفصل',/منفصل/,{tuhfa:[44]},[4]],['aarid','المد العارض للسكون',/عارض/,{tuhfa:[45]},[7]],
    ['badal','مد البدل',/مد (?:ال)?بدل|البدل/,{tuhfa:[46]},[41]],['leen','مد اللين',/(?:^| )(?:ال)?لين(?= |$)/,{tuhfa:[41]},[6]],['tabii','المد الطبيعي',/طبيعي|المد الاصلي|مد اصلي/,{tuhfa:[35,36]},[1]],['silah','صلة الهاء',/صله|ها الكنايه|ها الضمير/,{shatibiyya:[158,159]},[]],
    ['madd','أقسام المد',/(?:انواع|اقسام|احكام) (?:ال)?مد|(?:^| )ال?مدود|(?:^| )ال?مد(?= |$)/,{tuhfa:[35,42]},[]],
    ['ra','الراءات: التفخيم والترقيق',/(?:^| )ال?را(?:ات)?(?= |$).*|ترقيق ال?را|تفخيم ال?را/,{jazariyya:[41,42]},[]],['lamJ','لام لفظ الجلالة',/لام (?:لفظ )?(?:ال)?جلال|لفظ الجلاله/,{jazariyya:[44]},[]],['tafkhim','حروف الاستعلاء والتفخيم',/استعلا|تفخيم|مفخم|ترقيق|مرقق/,{jazariyya:[45]},[]],
    ['lamT','لام التعريف: القمرية والشمسية',/قمري|شمسي|لام (?:ال)?تعريف|لام ال(?= |$)/,{tuhfa:[24,26,28]},[]],['mithl','المتماثلان والمتقاربان والمتجانسان',/متماثل|متقارب|متجانس/,{tuhfa:[30]},[]],
    ['makhraj','مخارج الحروف',/مخرج|مخارج/,{jazariyya:[9]},[]],['sifat','صفات الحروف',/صفات? (?:ال)?حر|همس|جهر|استطاله|صفير|تفشي/,{jazariyya:[20]},[]],['zaa','الظاءات والفرق بين الضاد والظاء',/(?:^| )(?:ال)?ظا(?:ات)?(?= ).*ضاد|ضاد.* و?(?:ال)?ظا(?:ات)?(?= )|الظاات/,{jazariyya:[52]},[]],
    ['hukmT','حكم الأخذ بالتجويد',/(?:حكم|فضل|وجوب) (?:تعلم )?(?:ال)?تجويد(?! (?:كلمه|لفظ|قوله|في|دي|هذه|ال))|تجويد (?:\S+ )?(?:فرض|واجب|لازم|سنه|ضروري)|(?:فرض|واجب|لازم|يجب|ضروري) (?:تعلم )?(?:ال)?تجويد|اخذ بالتجويد/,{jazariyya:[27,28]},[]],['wasl','همزة الوصل',/همزه (?:ال)?وصل/,{jazariyya:[101]},[]],['maqtu','المقطوع والموصول',/مقطوع|موصول/,{jazariyya:[79]},[]],['taat','التاءات المفتوحة',/تا(?:ات)? (?:ال)?مفتوح|تا(?:ات)? (?:ال)?مبسوط/,{jazariyya:[94]},[]],['waqfK','أنواع الوقف',/(?:انواع|اقسام) (?:ال)?وقف|وقف (?:ال)?(?:تام|كافي|حسن|قبيح)|الوقف التام/,{jazariyya:[73,74]},[]],['rawm','الروم والإشمام',/(?:ال)?روم و|اشمام/,{jazariyya:[104,105]},[]],['tajwid','حكم التجويد',/(?:ال)?اخذ بالتجويد|حكم (?:ال)?(?:قرا\S* (?:ب|من غير |بدون )?)?ال?تجويد/,{jazariyya:[27]},[]],
    ['imala','الفتح والإمالة',/اماله|تقليل/,{shatibiyya:[291]},[]],['naql','النقل',/(?:^| )(?:ال)?نقل(?= |$)/,{shatibiyya:[226]},[]],['sakt','السكت',/(?:^| )(?:ال)?سكت/,{shatibiyya:[227]},[]],['saktH','سكتات حفص الأربع',/$^/,{shatibiyya:[830,831]},[]],['hamzatain','الهمزتان من كلمة',/همزتين|همزتان/,{shatibiyya:[183]},[]],['baraa','ترك البسملة أول براءة',/(?:براءه|برااه|براه|توبه) .*(?:بسمل|بسم الله)|(?:بسمل\S*|بسم الله) .*(?:براءه|برااه|براه|توبه)/,{shatibiyya:[105]},[]],['rumuz','رموز القراء (أبجد)',/رموز|ابجد|ابج |ابا جاد/,{shatibiyya:[45]},[]],['basmala','البسملة',/بسمله/,{shatibiyya:[100]},[]],['istiadha','الاستعاذة',/استعاذ/,{shatibiyya:[95]},[]]];
  const MATN=[['tuhfa',/تحفه/],['jazariyya',/جزري/],['shatibiyya',/شاطبي|حرز الاماني/],['durrah',/(?:^| )ال?دره(?= |$)/],['tayyiba',/طيبه/]];
  const RD=[['warsh','ورش',/ورش/],['qalun','قالون',/قالون/],['nafi','نافع',/نافع/],['bazzi','البزي',/بزي/],['qunbul','قنبل',/قنبل/],['ibn_kathir','ابن كثير',/ابن كثير/],['duri','الدوري',/دوري/],['susi','السوسي',/سوسي/],['abu_amr','أبو عمرو',/(?:ابو|ابي|لابي) عمرو/],['hisham','هشام',/هشام/],['ibn_dhakwan','ابن ذكوان',/ذكوان/],['ibn_amir','ابن عامر',/ابن عامر/],['shuba','شعبة',/شعبه/],['hafs','حفص',/حفص/],['asim','عاصم',/عاصم(?= |$)/],['khalaf','خلف',/(?:^| )خلف(?= |$)/],['khallad','خلاد',/خلاد/],['hamza','حمزة',/(?:^| )ل?حمزه(?= |$)/],['kisai','الكسائي',/كسايي|كساي/],['abu_jafar','أبو جعفر',/(?:ابو|ابي|لابي) جعفر/],['yaqub','يعقوب',/قراء?ه يعقوب|يعقوب الحضرمي|رويس|(?:^| )روح(?= عن)/]];
  const K=[
    ['hadith',/(?:صح[هت]|درجه|تخريج|تصحيح|ضعيف|موضوع|سند|صحيح).{0,12}حديث|حديث .{0,60}(?:صحيح|ضعيف|موضوع|صح ولا|درجته)/],
    ['fatwa',/(?:^| )(?:جنيه|ريال|دولار)(?= )|(?:بياذن|ياذن|اذن) (?:امتي|متي|الساعه)|(?:^| )(?:سعر|اسعار|الطقس|ماتش|مباراه|وصفه)(?= )|(?:كم|كام|عدد) ركع|نصاب|زكاه (?:ال)?(?:مال|دهب|ذهب|فطر|الشقه|عروض)|(?:ازكي|اطلع زكاه)|(?:سنن|ركعات?|عدد ركع) ?(?:ال)?(?:مغرب|فجر|ظهر|عصر|عشا|صلاه|سنه|تراويح)|سنه المغرب|مواقيت|مواعيد (?:ال)?صلا|(?:ميعاد|موعد|وقت|معاد) (?:صلاه|اذان|ال?فجر|ال?مغرب|ال?عصر|ال?ظهر|ال?عشا)|اذان ال|اتجاه القبله|القبله منين|فتوي|سجود السهو|(?:^| )حلم|حلمت|رويا في المنام|تفسير (?:ال)?احلام|في (?:ال)?منام(?: |$)/],
    ['order',/(?:نزلت?|انزلت?) .{0,12}(?:ترتيب|الكام)|ترتيب .{0,24}(?:نزول|نزل)|(?:اول|اخر) (?:سوره|ما|حاجه|ايه|شي) (?:اللي )?(?:نزل|انزل|اتنزل)|(?:اول|اخر) (?:سوره|ما) .{0,10}نزول|سوره .{0,6}(?:نزلت|انزلت) (?:بعد|قبل)/],
    ['asbab',/(?:حادثه|واقعه|موقف|غزوه|مناسبه) (?:نزلت?|انزلت?)|(?:ال)?(?:ايه|ايات) (?:اللي|التي) (?:نزلت|انزلت) (?:في|بسبب|بحق)|(?:سبب|اسباب|مناسبه|ظروف|قصه|حكايه) ?(?:ال)?نزول|(?:فيمن|في من|في مين|فمين|لمين|علشان مين|عشان مين|بحق من|في حق من|في شان من|بشان من|فيم|ليه|لماذا|لم|امتي|متي|ازاي|كيف|عشان ايه|علشان ايه|بسبب ايه) (?:كانت |ربنا |الله |هي |السوره دي |الايه دي )?(?:نزل|انزل|اتنزل|اتنزلت)|(?:نزلت?|انزلت?|انزل الله)(?: \S+){0,14} (?:في مين|فيمن|في من|عشان مين|علشان مين|ليه|لماذا|امتي|متي|بسبب|سبب|بمناسبه)|(?:ايه|ما|ايش) (?:ال)?(?:موقف|حادثه|قصه|مناسبه|واقعه|سبب) (?:\S+ ){0,3}(?:نزل|انزل)|(?:سبب|مناسبه|الحادثه|الواقعه|القصه|الموقف|الشخص|الصحابي|الصحابيه|المراه|الست|الرجل) (?:\S+ ){0,3}(?:نزلت?|انزلت?) (?:فيه|فيها|بسببه|بسببها|بسبب|عنده|عندها)|الذي نزلت?|التي نزلت? فيها|نزلت (?:هذه |هذا |دي )?(?:ايه|الايه|ايات|الايات)/],
    ['makki',/ ب(?:مكه|المدينه) |(?:^| )(?:ال)?مكيه?|(?:^| )(?:ال)?مدنيه?|نزلت (?:في|ب) ?(?:مكه|المدينه)|قبل الهجره|بعد الهجره|(?:فين|اين) نزلت|نزلت (?:فين|اين)/],
    ['story',/(?:^| )(?:(?:ال)?(?:قصه|حكايه)|قصص|حكايات)(?= )(?!.{0,12} نزول)|(?:ماذا|ايه (?:اللي )?) ?(?:حدث|حصل|جري) |(?:حدث|حصل|جري) (?:ايه|ل)/],
    ['adad',/(?:كم|كام|عدد) (?:عدد )?(?:هي )?(?:ايه|ايات|اياتها|الايات|اي)(?= |$)|عدد .{0,8}(?:ايات|اي )|(?:ايات|ايه)(?:ها)? كام|كام ايه|عد (?:ال)?اي|اياتها (?:كام|كم)/],
    ['asma',/(?:ال)?اسما (?:ال)?(?:اخري|تانيه)|(?:اسما|اسامي|اسم) (?:تانيه? |اخري |اخر |التانيه )?(?:ل)?(?:سوره|السوره)|(?:سمي|سميت|اتسمت|تسمي|تسميه|تسميتها|اسمها|بتتسمي|مسميه|سموها|سمو)/],
    ['maqsad',/مقصد|مقاصد|(?:موضوع|موضوعات|محور|مواضيع|اهداف|هدف|غرض) ?(?:ال)?(?:سوره|العام)?|(?:بتتكلم|تتحدث|تتكلم|بتحكي|يدور|تدور) (?:عن|في|حول|علي)? ?(?:ايه|ماذا|ما)|عن (?:ايه|ماذا) (?:بتتكلم|تتحدث|تتكلم)/],
    ['fadl',/(?:^| )(?:ال)?(?:فضل|فضلها|فضله|فضايل|فضيله|ثواب|اجر|فايده|فوايد)(?= |$)/],
    ['irab',/اعراب|اعرب|(?:^| )ا?تعرب|موقعها? من|(?:مبتدا|مفعول|فاعل|منصوب|مرفوع|مجرور)/],
    ['where',/(?:^| )(?:كم|كام) مره|(?:اين|فين) (?:ذكر|ورد|وردت|ذكرت|جاء|جات|موجوده?|الاقي|نجد|توجد|يوجد|ايه|الايه|قوله|قول|اتذكر\S*|موضع)|(?:في|ف|من) (?:اي|انهي|اني|انهو|انه) سوره|(?:اي|انهي|اني) سوره (?:فيها|وردت|ذكر|اللي|التي|قال)|رقم (?:ال)?ايه (?!\d|\S+ \d)(?=\S+ \S)|(?:رقم|مكان|موضع|اسم) (?:ال)?(?:سوره|ايه).{0,20}(?:اللي|التي) فيها|موجوده? (?:فين|في اي|في انهي)|مكانها فين|من (?:اي|انهي|اني) سوره|سوره ايه(?= |$)/],
    ['muta',/(?:فين|اين) \S+ و(?:فين|اين) |(?:احفظ|افرق|اميز)(?:هم|هما|ها)? |كل واحده? (?:فين|في)|انهي .{0,24}(?:وانهي|ولا)|(?:متي|امتي) (?:\S+ )?(?:تزاد|تيجي|بتيجي|تاتي)|(?:^| )(?:تزاد|بزياده)|وفي (?:ال)?(?:موضع|مكان|ايه) (?:اخر|اخري|تاني|تانيه)|(?:^| )(?:ايه|ايات|الايات|اللي|التي|الايه)(?: اللي| التي)? زي(?= )|متشابه|المتشابه|مشابهه?|شبيه|شبهها?|تشبه|زيها|مثلها|(?:ال)?فرق (?:بين|ما بين)|(?:^| )(?:ال)?فرق(?= )|تكرر|اتكرر|بتتكرر|(?:بتتلخبط|بتلخبط|اتلخبط|بتلغبط|اتلغبط|لخبطه|التبس|بتوه|تلتبس)|(?:قدم|تقديم|اخر|تاخير) .{0,40}(?:علي|هنا|وفي|هناك)|(?:هنا|مره|في موضع) .{0,60}(?:هناك|مره|وفي موضع)|وفي سوره .{3,}|(?:مواضع|ايات) (?:اخري|تانيه)/],
    ['bayt',/(?:^| )(?:ال)?(?:بيت|شاهد|ابيات|نظم|متن)(?= )|(?:دليل|شاهد|دليله|بيقول|قال|يقول|قول) (?:\S+ ){0,3}(?:من |في )?(?:ال)?(?:شاطبيه?|تحفه|جزريه?|جزري|طيبه|دره|جمزوري|ناظم)|من (?:ال)?(?:شاطبيه|تحفه|جزريه|طيبه|دره)/],
    ['waqf',/(?:^| )(?:ا|ي|ن|ت|بي|هي|نت|ات)?(?:وقف|قف|وقفت|وقفنا|وقفه)(?= |$)|(?:^| )(?:ال|بال|لل|و)?وقف(?= |$)|(?:^| )(?:ال)?(?:ابتدا|ابدا|ابتدي|نبدا)(?= )|(?:لازم|اصل|نصل|اوصل|الوصل) (?:\S+ ){0,4}(?:وقف|اقف)/],
    ['qiraat',/(?:مين|من|حفص|ورش|حمزه|الكسايي|نافع|شعبه|قالون) (?:اللي )?(?:بي|ي|بت|ت)(?:سهل|حقق|بدل|ميل|مال|دغم|شم|ضم|كسر|فتح|شدد|خفف)\S*(?= )|(?:^| )(?:ال|ب)?قراه (?!(?:ال)?(?:سور|قران|ايه ))|(?:^| )(?:ا|ن|ي|ت|بي)?قرا .{0,30} (?:بضم|بفتح|بكسر|بال|بدل)|(?:^| )(?:كم|كام) (?:وجه|قراه|قراة|طريقه)|(?:^| )(?:ال|لل|بال|و)?قراء?(?:ات|اتها|اته)(?= |$)|(?:^| )قراء?ه (?:ال)?(?:عشره|سبعه|\S+ (?:في|ل))|(?:بي|ي|ت|ن|بت)قر[او]\S* (?:\S+ ){0,3}(?:ازاي|كيف)|(?:كيف|ازاي|من|مين|اللي|الذي|الذين) (?:\S+ ){0,2}(?:بي|ي|ت|ن|بت)?قر(?:ا|اها|اوا|يت|يها|وها|اوها|و)(?= |$)|(?:من|مين) (?:قرا|القرا|اللي قرا|يقرا|بيقرا)|(?:ال)?قرا(?=ء? (?:في|اختلفوا|العشره|السبعه))|برواي|روايه|رواه|اوجه (?:ال)?قرا/],
    ['tajwid',/(?:^| )(?:لا |ما )?(?:بي|ي|ت|ن|بت)?(?:دغم|قلقل)\S*(?= )|تجويد|(?:حكم|احكام) (?:ال)?(?:نون|ميم|را|لام|مد|تنوين|كلمه|حرف|غنه|ها|همزه)|(?:كم|كام) حركه|(?:بي|ي|ت|ن|ات|بت)?(?:تمد|يمد|نمد|امد|بنمد|بتمد|بيتمد|تتمد)(?= )|مقدار (?:ال)?(?:مد|غنه)|مخرج|مخارج|ساكنه/],
    ['sarf',/(?:^| )(?:ال)?جذر|مشتق|تصريف|(?:اصل|وزن) (?:ال)?كلمه|اصلها (?:اللغوي|ايه)/],
    ['verses',/(?:^| )ايات (?!سوره|ال?متشابه|\d|القران |الله )(?:ال)?\S{3,} |(?:^| )(?:ال)?ايات (?:عن|علي|في(?! سوره)|بتتكلم|تتحدث|تتكلم|تدل|ذكر|ورد)|الايات (?:اللي|التي)|ايه (?:تدل|بتتكلم|عن|بخصوص|بتقول|تقول) |(?:^| )صف(?:ات|ه) (?!(?:ال)?حر)|ايات قرانيه/],
    ['word',/(?:معني|معاني|يعني ايه|المقصود ب|المراد ب|تفسير|مدلول|دلاله) ?(?:ال)?(?:كلمه|لفظ|لفظه)|(?:^| )(?:ال)?(?:كلمه|لفظ|لفظه) .{0,40}(?:معني|معناها|يعني|تعني|المراد|المقصود)|(?:ما|ايه|ايش) (?:ال)?(?:مراد|مقصود|معني) (?:ب|من )?(?:ال)?كلمه/],
    ['tafsir',/تفسير|فسر|اشرح|شرح|وضح|بيان|معني|معاني|معناها?|معناهم|يعني|تعني|المراد|المقصود|مقصود|يقصد|نفهم|افهم|فهم/]];
  /* words that carry the question, not what is asked about */
  const FR=new Set(('ما ماذا من مين هو هي هم هن هما ايه اي ايش شو هل كيف ازاي ليه لماذا متي امتي اين فين كم كام الذي التي اللي الذين الي في عن علي مع او و يا انا انت احنا نحن هذا هذه هذي ذلك تلك ده دي دول كده بقي طب طيب لو سمحت سمحتم ممكن فضلك حضرتك شيخ شيخنا عايز عاوز عايزه عاوزه اريد ابغي محتاج نفسي اعرف اعرفه قول قل لي قولي قولولي قولنا وضح وضحلي وضحي اشرح اشرحلي اشرحي شرح فسر فسري فسرلي تفسير معني معاني معناها معناه معناهم المعني المراد المقصود مقصود يقصد يعني تعني بيعني نعني افهم فهم نفهم مش عارف عارفه مكتوب مكتوبه بقوله بقولها قايل سكته سكتات خفيفه احفظهم الخبط اميز اسهل بتاعه بتاعت سمعت شيخ جماعه الجماعه ياجماعه صح غلط كيفيه رايك رايكم احفظ دلاله مدلول الاربعه الاربع واحده واحد كامل ناقص اخر موضع انهي وانهي بدل بضم بفتح بكسر بنصب برفع بجر بتشديد بتخفيف القران بالقران سيدنا قصه القصه قصص اذكر اكتب هات هاتلي اعطني اعطيني النظم ناظم حكايه حكايات حكايتها حكايته اجد الاقي القي تتحدث تتكلم بتتكلم مناسبه ظروف حادثه الحادثه موقف الموقف اختلاف خلاف اختلف اختلفوا القراء قراء حد يعرف زي بتقول تقول بيقول حدث حصل ماحدث مقدار سموا سمو صفات صفه بالنصب بالرفع بالجر بالتشديد بالتخفيف بالهمز بالضم بالكسر بالفتح بالياء بالتاء بالنون بالسين بالصاد بالالف بدون الهاء الف نوع نوعه حكم حكمه وجه هناك فعلا بالظبط بالضبط بخصوص بالنسبه بالقران بتاع بتاعه بتاعت كلمه الكلمه كلمات لفظ لفظه اللفظ قوله قولو تعالي سبحانه وتعالي ربنا جل عز وجل عزوجل سوره السوره بسوره وسوره ايه الايه الايات ايات ايتين بايه اللي دا جات جت وردت ورد جاء جاءت ذكر ذكرت المذكوره موجوده موجود كان كانت يكون تكون بالظبط بالضبط يقول بيقول قال قالت لما عند اما بين الفرق فرق حكم الحكم احكام سبب السبب اسباب نزول النزول نزلت نزل انزلت بيتقال ازاى علشان عشان بسبب لسبب جزاك جزاكم خيرا شكرا سوال سوالي عندي الكريمه الكريم القران المصحف القراني صح يصح ينفع يجوز اقدر لازم هنا هناك مره اخر اول ثم بعد قبل كل بعض غير حد يقولي ياريت يا ريت رجاء برجاء ارجو كيفيه بها به فيها فيه منها منه لها له عليها عليه عنها عنه بيها بيه رقم وما وهل ومن وفي ولا ام وايه وليه').split(' ').map(fold));
  const VERB=/^(?:و|ف)?(?:ا|ي|ن|ت|ب|بي|بت|بن|هي|نت|ات|مت|لل|ال|بال)?(?:وقف|قف|وقفت|قرا|قراه|قرات|قراات|قراها|قروها|قراوها|قرو|قروا|نطق|نطقها|تمد|مد|يتمد|رقق|رققها|فخم|فخمها)$/, LET=/^(?:و|ب|وب)?(?:ال)?(?:الف|با|تا|ثا|جيم|حا|خا|دال|ذال|را|زاي|زين|سين|شين|صاد|ضاد|طا|ظا|عين|غين|فا|قاف|كاف|لام|ميم|نون|ها|واو|يا|همزه|همز|ضمه?|فتحه?|كسره?|نصب|رفع|جر|جزم|سكون|تشديد|تخفيف|مد|قصر)$/;

  function parse(q0,ctx){ ctx=ctx||{}; build(); const q=dig(String(q0||'')).replace(/[\u200b-\u200f\u202a-\u202e]/g,'').trim(), R={q:q0,kind:'',words:[],s:0,at:[],w:'',rule:null,matn:'',rd:[],why:''}; if(!q) return R;
    /* what stands between quotation marks, or after «قوله تعالى», is most likely the mushaf's own words */
    const marked=[]; q.replace(/[«"“”'‘’﴿{(\[]\s*([^«»"“”'‘’﴿﴾{}()\[\]]{2,160})\s*[»"“”'‘’﴾})\]]/g,(m,x)=>{ marked.push(x.trim()); return m; });
    const T=q.replace(/(\d+)\s*[:：\/]\s*(\d+)/g,' $1 : $2 ').replace(/([\u0621-\u064A])(\d)/g,'$1 $2').replace(/(\d)([\u0621-\u064A])/g,'$1 $2').replace(/[^\u0621-\u065F\u0670\u0671\u06D6-\u06ED0-9:\s]/g,' ').replace(/(^|\s)يا\s+(?=[\u0621-\u064A])/g,'$1يا').split(/\s+/).filter(Boolean);
    const F=T.map(fold), S=' '+F.join(' ')+' ', used=F.map(()=>0);
    // --- the reference in numbers and names ---
    const num=i=>/^\d{1,3}$/.test(F[i]||'')?+F[i]:0; let sura=0, ay=0, ay2=0, sAt=-1, sN=0, sure=0;
    { let c=S.match(/ (\d{1,3}) : (\d{1,3}) /); if(c&&+c[1]<=114&&at(+c[1],+c[2])>=0){ sura=+c[1]; ay=+c[2]; sure=1; F.forEach((w,i)=>{ if(/^[\d:]+$/.test(w)) used[i]=1; }); } }
    const suraWord=/^(?:و|ف|ب|ل)?(?:ال)?سور(?:ه|ت|تي)$/;
    if(!sura){ const S2=[]; for(let i=0;i<F.length;i++) if(suraWord.test(F[i])){ const n=nameAt(F,i+1)||nameAt(F.map(w=>w.replace(/^(?:ال)?/,'')),i+1); if(n&&(n[1]>0)) S2.push([n[0],i,n[1]+1]); else if(num(i+1)&&num(i+1)<=114) S2.push([num(i+1),i,2]); }
      if(S2.length){ [sura,sAt,sN]=S2[0]; sure=1; R.suras=S2.map(x=>x[0]); for(const [,i,n] of S2) for(let k=0;k<n;k++) used[i+k]=1; } }
    // --- the kind ---
    let kind=''; for(const [k,re] of K) if(re.test(S)){ kind=k; break; }
    if(kind==='muta'&&/ (?:ب|في|ال)?(?:قراه|قراات|القراات|القراه|روايه|بروايه) /.test(S)) kind='qiraat';
    const has=k=>K.find(x=>x[0]===k)[1].test(S);
    for(const [k,n,re] of RD) if(re.test(S)) R.rd.push([k,n]);
    let rule=RULES.find(r=>r[2].test(S)); for(const [m,re] of MATN) if(re.test(S)){ R.matn=m; break; }
    if(!sura){ // a surah named without the word «سورة»
      const whole=/^(?:makki|adad|asma|maqsad|fadl|order)$/.test(kind);
      for(let i=0;i<F.length&&!sura;i++){ let j=i, w=F[i], pre=0; let n=nameAt(F,i); if(!n){ const G2=F.slice(); G2[i]=w.replace(/^(?:ب|ل|و|ف)(?=ال)|^لل/,m=>m==='لل'?'ال':''); if(G2[i]!==w){ n=nameAt(G2,i); pre=1; } } if(!n) continue; const [s,l]=n, nx=num(i+l)||(/^(?:ايه|الايه|رقم)$/.test(F[i+l]||'')?num(i+l+1)||num(i+l+2):0), pv=F[i-1]||'', full=/^ال/.test(fold(NM[s-1]))?/^ال/.test(F[i].replace(/^[بلوف]/,'')):1;
        const byNum=nx&&nx<=len[s], back=num(i-1)&&/^(?:ايه|الايه|رقم)$/.test(F[i-2]||'')||num(i-2)&&/^(?:من|في|ب)$/.test(pv)&&/^(?:ايه|الايه|رقم)$/.test(F[i-3]||'');
        const edge=/^(?:اول|اخر|بدايه|نهايه|ختام|مطلع|خواتيم|اواخر|اوايل)$/.test(pv);
        if((byNum||back||edge)&&full||whole&&full&&(!PERSON.has(s)||F.length<=5)||full&&/^(?:في|من|ف|ب|وفي|ايه|ايات|وايه)$/.test(pv)&&!PERSON.has(s)&&l>=1&&fold(NM[s-1]).length>3&&(pv!=='من'||i+l===F.length||/^(?:و|ولا|وال)/.test(F[i+l]||''))){ sura=s; sAt=i; sN=l; sure=byNum||back||edge||whole?1:.5; for(let k=0;k<l;k++) used[i+k]=1; } } }
    // numbers of ayat
    if(sura&&!ay){ for(let i=0;i<F.length;i++){ if(!num(i)||used[i]) continue; const p=F[i-1]||'', p2=F[i-2]||''; if(/^(?:و|ب|ل|ف)?(?:ال)?(?:ايه|ايات|ايتين)$/.test(p)||/^رقم$/.test(p)&&/اي/.test(p2)||i===sAt+sN||/^(?:من|الي|لحد|و)$/.test(p)&&ay||/^من$/.test(p)){ if(!ay) ay=num(i); else if(!ay2) ay2=num(i); used[i]=1; } } if(ay&&at(sura,ay)<0){ R.badA=ay; ay=0; } }
    if(sura&&!ay){ const o={'الاولي':1,'الاول':1,'التانيه':2,'الثانيه':2,'التالته':3,'الثالثه':3,'الرابعه':4,'الخامسه':5,'السادسه':6,'السابعه':7,'التامنه':8,'الثامنه':8,'التاسعه':9,'العاشره':10}; F.forEach((w,i)=>{ if(!ay&&o[w]&&/اي/.test(F[i-1]||'')&&o[w]<=len[sura]){ ay=o[w]; used[i]=1; } });
      if(!ay&&/ (?:اول|بدايه|مطلع|اوايل|افتتاحيه)(?: ايه| ايات)?(?: من| في)?(?: سوره)? /.test(S)&&/^(?:اول|بدايه|مطلع|اوايل|افتتاحيه|ايه|ايات|من|في)$/.test(F[sAt-1]||'')){ ay=1; R.edge=1; } if(!ay&&/ (?:اخر|نهايه|ختام|خاتمه|خواتيم|اواخر)(?: ايه| ايات| ايتين)?(?: من| في)?(?: سوره)? /.test(S)&&/^(?:اخر|نهايه|ختام|خاتمه|خواتيم|اواخر|ايه|ايات|من|في)$/.test(F[sAt-1]||'')){ ay=len[sura]; R.edge=-1; } }
    if(!ay) for(const [re,s,a] of KNOWN) if(re.test(S)){ const m=re.exec(S); if(sura&&sura!==s) continue; sura=s; ay=a; sure=2; R.known=1; const L=m[0].trim().split(' '); F.forEach((w,i)=>{ if(L.includes(w)) used[i]=1; }); break; }
    if(!sura&&!ay&&ctx.s){ const n=S.match(/ (?:ال)?ايه (?:رقم )?(\d{1,3}) /); if(n&&at(ctx.s,+n[1])>=0){ sura=ctx.s; ay=+n[1]; R.ctx=1; F.forEach((w,i)=>{ if(w===n[1]) used[i]=1; }); } }
    // --- the mushaf's own words inside the question ---
    const kre=K.find(x=>x[0]===kind), km=kre&&kre[1].exec(S), cue=F.map(()=>0); if(km){ const a0=km.index, b0=a0+km[0].length; let p=1; F.forEach((w,i)=>{ if(p<b0&&p+w.length>a0) cue[i]=1; p+=w.length+1; }); }
    const cw=F.map((w,i)=>used[i]||/^[\d:]+$/.test(w)||FR.has(w)||/^و/.test(w)&&FR.has(w.slice(1))&&w.length>3||VERB.test(w)||(cue[i]&&(!/^(?:muta|where|asbab|qiraat|waqf|tajwid|bayt|irab|sarf|verses|story)$/.test(kind)||/متشاب|فرق|شبيه|تشبه|نزل|نزول|سوره|سبب|تجويد|شاهد|دليل|جذر|اشتقاق|ساكن|مخرج|مخارج|^(?:ال)?ايات|^ايه|قصه|حدث|حصل|جري/.test(w)))?0:1);
    { const names=R.rd.map(x=>RD.find(y=>y[0]===x[0])[2]); if(kind==='qiraat'||kind==='bayt'||kind==='tajwid'||R.rd.length) F.forEach((w,i)=>{ if(names.some(re=>{ const p=' '+(F[i-1]||'')+' ', x=' '+(F[i+1]||'')+' '; return re.test(' '+w+' ')||!re.test(p)&&re.test(p+w+' ')||!re.test(x)&&re.test(' '+w+x); })||/^(?:ل|ب|عند|عن)?(?:ال)?(?:امام|شاطبيه|تحفه|جزريه|طيبه|دره|حرف|حركه|حركات|تجويد|التجويد|تجويدي|روايه|بروايه|قراه|القرا)$/.test(w)) cw[i]=0; }); }
    if(/^(?:qiraat|tajwid|bayt)$/.test(kind)||rule) F.forEach((w,i)=>{ if(/^(?:و|ب|وب)?ال|^بال/.test(w)&&LET.test(w)) cw[i]=0; if(/^(?:ال)?(?:بيت|ابيات)$/.test(w)&&(kind==='bayt'||rule)||(rule||kind==='bayt')&&/^(?:جمع|جمعت|يجمع|ابن|ناظم|الامام|الشيخ|(?:ال)?جزري|(?:ال)?شاطبي|(?:ال)?جمزوري|(?:و|ب|ل|ال)*(?:حرف|حروف)\S*|عند\S*|(?:ال)?اول|كامل|ناقص|(?:ال)?(?:حقيقي|شفوي|مطلق|حلقي)|لحفص|اسم|نوع|مثال|امثله|انواع|اقسام|شروط|مراتب|(?:ال)?(?:استعلا|استفال|اطباق|همس|جهر|شده|رخاوه|صفير|تفشي|استطاله|تفخيم|ترقيق|غنه|اماله|ادغام|اظهار|اخفا|اقلاب|قلقله|روم|اشمام))$/.test(w)) cw[i]=0; });
    const content=cw.reduce((a,b)=>a+b,0), key=(i,j)=>{ let k=''; for(let x=i;x<=j;x++) k+=lk(T[x]); return k.replace(/^ال(?=.{3})/,m=>m); };
    const idf=w=>Math.log(1+77433/(1+(DF.get(w)||0)));
    const wins=[]; for(let i=0;i<T.length;i++){ if(used[i]&&!(sure<1)) continue; let k=''; for(let j=i;j<T.length&&j<i+24;j++){ if(/^[\d:]+$/.test(F[j])||used[j]&&sure>=1) break; k+=lk(T[j]); let n=0, sc=0; for(let x=i;x<=j;x++) if(cw[x]){ n++; sc+=idf(lk(T[x])); } if(j===i&&!n) continue; if(k.length<2) continue; let L=places(k); if(!L.length&&n>=2) L=places(k,1); if(!L.length&&n>=2&&/^[بلو]/.test(F[i])&&F[i].length>4){ const k0=lk(T[i]), k1=lk(T[i].replace(/^[بلو]/,'')), kk=k1+k.slice(k0.length); L=places(kk,1); } if(!L.length){ if(k.length>14&&G.indexOf(k)<0) break; continue; } wins.push({i,j,n,sc,k,L,m:j-i+1}); } }
    /* the quoted piece: the most telling words; a frame word at either end adds nothing by itself */
    const quoted=(i,j)=>marked.some(x=>{ const m=fold(x).replace(/[^\u0621-\u064A ]/g,' ').split(/\s+/).filter(Boolean); return m.length&&F.slice(i,j+1).join(' ').includes(m.slice(0,j-i+1).join(' ')); }), after=i=>/^(?:قوله|تعالي|قول|ربنا|قال|الايه|ايه|كلمه|لفظ|لفظه|وجل|بقوله|سبحانه|علي)$/.test(F[i-1]||'');
    const inS=L=>sura?L.filter(x=>A[WA[x[0]]].s===sura):L;
    const best=(skip)=>{ let b=null; for(const x of wins){ if(skip&&!(x.j<skip.i||x.i>skip.j)) continue; x.v=x.sc+(sura&&x.m>=2&&inS(x.L).length===1?4:0)+(x.n>=2||x.m>=4?x.k.length*.25+(x.m-x.n)*.4:0); if(!b||x.v>b.v||x.v===b.v&&x.m<b.m) b=x; } return b; };
    let b=best(), b2=null; const okQ=x=>x&&(x.n>=3||x.n>=2&&x.L.length===1||x.n>=1&&x.m>=2&&kind&&kind!=='story'&&kind!=='verses'&&(x.L.length===1||sura&&inS(x.L).length===1)||x.m>=4&&(quoted(x.i,x.j)||after(x.i))||x.n===2&&(quoted(x.i,x.j)||after(x.i)||x.n/Math.max(1,content)>=.6||inS(x.L).length&&sura||kind==='waqf'||kind==='muta'||kind==='where'||kind==='asbab'&&x.L.length<4)||x.n>=1&&x.m>=3&&(quoted(x.i,x.j)||after(x.i)||x.n===content));
    const refs=x=>{ let L=x.L; if(sura&&sure){ const M=inS(L); if(M.length) L=M; else if(sure>=1&&!(R.suras&&R.suras.length>1)) return null; } return L; };
    if(b&&kind==='muta'&&b.j<T.length-1&&/^و/.test(F[b.j])&&b.L.every(x=>WA[x[0]]!==WA[x[1]])){ const c=wins.find(x=>x.i===b.i&&x.j===b.j-1); if(c&&c.n>=2) b=c; }
    if(b&&okQ(b)){ const L=refs(b); if(L){ R.quote={i:b.i,j:b.j,t:T.slice(b.i,b.j+1).join(' '),k:b.k,n:b.n}; R.hits=L; if(kind==='muta'){ b2=best(b); if(b2&&okQ(b2)) R.quote2={t:T.slice(b2.i,b2.j+1).join(' '),L:b2.L}; } } else b=null; } else b=null;
    // --- a single word ---
    const oneWord=()=>{ const c=[]; const pref=F.findIndex((w,i)=>/^(?:ب|ل|و|ال)?(?:كلمه|لفظ|لفظه|مفرده)$/.test(w)&&i<F.length-1); F.forEach((w,i)=>{ if(cw[i]&&!(R.quote&&i>=R.quote.i&&i<=R.quote.j)&&!(sura&&i>=sAt&&i<sAt+sN)) c.push(i); }); if(sura&&c.length>1){ const z=c.filter(i=>!(/^ال/.test(F[i])&&nameAt(F,i)&&/^(?:في|من|و|وفي|ومن)$/.test(F[i-1]||''))); if(z.length){ c.length=0; c.push(...z); } } let i=pref>=0&&!used[pref+1]&&!/^(?:في|من|دي|هذه)$/.test(F[pref+1])?pref+1:-1; if(i<0){ const z=F.findIndex((w,i)=>/^بدل$/.test(w)&&i>0&&i<F.length-1), y=z<0?-1:/^(?:من|ما)$/.test(F[z+1])?z+2:z+1; if(y>0&&F[y]&&!used[y]&&wordAt(T[y]).some(o=>o[2]<=1)) i=y; } const mk=marked.find(x=>!/\s/.test(x)); if(i<0&&mk) i=F.indexOf(fold(mk)); const top=kind==='qiraat'?9:3, ok=i=>wordAt(T[i]).some(o=>o[2]<=top);
      if(i<0&&c.length===1) i=c[0]; if(i<0&&!R.quote&&/^(?:qiraat|waqf|irab|sarf|tajwid|word|bayt)$/.test(kind||rule&&'tajwid')){ const L=c.filter(ok), aft=L.filter(j=>/^(?:في|علي|ب|عند)$/.test(F[j-1]||'')); const P=aft.length?aft:L; const cnt=j=>wordAt(T[j]).filter(o=>o[2]<=top).length; i=P.length?P.reduce((a,b)=>idf(lk(T[b]))>idf(lk(T[a]))?b:a):-1; if(i>=0&&cnt(i)>15){ const z=L.filter(j=>cnt(j)<=2); if(z.length===1) i=z[0]; } } if(i<0&&!R.quote&&/^(?:qiraat|waqf|irab)$/.test(kind)) i=F.findIndex((w,z)=>!used[z]&&/^(?:عليهم|اليهم|لديهم|عليه|اليه|فيه|منه|و?هو|و?هي|انا|الذين|هولا|عليهما)$/.test(w)); if(i<0) return null; return ok(i)?{i,t:T[i]}:null; };
    if(R.rd.length&&!rule&&(!kind||kind==='tafsir'||kind==='maqsad')&&!/ تفسير ابن كثير /.test(S)) kind='qiraat';
    let w1=null; if(!kind&&!sura){ const m=/ (?:هو|هي) ايه (\S+) (?:ده|دي|دا) /.exec(S), i=m?F.indexOf(m[1]):-1; if(i>=0&&wordAt(T[i]).filter(o=>o[2]<=2).length&&wordAt(T[i]).filter(o=>o[2]<=2).length<=3){ kind='word'; R.quote=null; R.hits=null; w1={i,t:T[i]}; } }
    w1=w1||oneWord(); if(w1){ R.w=w1.t; }
    let S3=S; if(R.quote){ S3=' '+F.filter((w,i)=>i<R.quote.i||i>R.quote.j).join(' ')+' '; const k2=K.find(x=>x[1].test(S3)); if(k2) kind=k2[0]; else if(kind!=='where') kind=''; rule=RULES.find(r=>r[2].test(S3)); if(rule&&rule[0]==='idgham'&&/ اركب معنا /.test(S)) rule=RULES.find(r=>r[0]==='irkab'); if(rule&&/^(?:ra|tafkhim)$/.test(rule[0])&&/ فرق كالطود /.test(S)) rule=RULES.find(r=>r[0]==='firq'); }
    if(ay&&R.known&&(kind==='verses'||kind==='story')) kind='';
    if(kind==='bayt'&&!rule&&/ (?:ال)?وقف /.test(S)) rule=RULES.find(r=>r[0]==='waqfK');
    if(rule&&/^(?:madd|sifat)$/.test(rule[0])&&(R.quote||R.w)&&kind!=='bayt') rule=null;   // the length of the madd in a word he names: the word itself is the answer's place
    if(kind==='muta'&&/قراه|قراات|برواي|روايه/.test(S3)) kind='qiraat';
    if(!R.quote&&!ay&&!R.w&&content>=2&&!/^(?:where|verses|story|makki|order|adad|asma|maqsad|fadl|fatwa|hadith|bayt)$/.test(kind)){ const M=new Map(); let tot=0; const seen=new Set(); F.forEach((w,i)=>{ if(!cw[i]||seen.has(w)) return; seen.add(w); const L=wordAt(T[i],sura).filter(o=>o[2]<=3), v=idf(lk(T[i])); tot++; for(const x of new Set(L.map(o=>o[0]))){ const m=M.get(x)||[0,0]; m[0]++; m[1]+=v; M.set(x,m); } });
      const L=[...M].sort((a,b)=>b[1][0]-a[1][0]||b[1][1]-a[1][1]), t=L[0]; if(t&&(t[1][0]>=3&&t[1][0]/tot>=.7||sura&&t[1][0]>=2&&t[1][0]/tot>=.6)&&!(L[1]&&L[1][1][0]===t[1][0]&&Math.abs(L[1][0]-t[0])>1&&!sura)){ R.bag=t[0]; if(!kind) kind='tafsir'; } }
    // --- settle the kind ---
    const wants=['qiraat','tajwid','waqf','irab','sarf','bayt'];
    if(rule&&(!kind||kind==='tafsir'||kind==='tajwid'||kind==='word'||kind==='muta'&&!R.quote||kind==='bayt'||kind==='waqf'&&rule[0]==='waqfK')){ const nm=rule[2].exec(S3); { if(!(sura&&!/tajwid|bayt/.test(kind)&&/^(?:sifat|badal|leen|zaa|naql|ra|madd)$/.test(rule[0]))){ R.rule=rule; if(kind!=='bayt') kind='tajwid'; if(R.w&&nm){ const z=fold(R.w).replace(/^(?:ب|ل|و|ف)?ال|^لل/,''); if((' '+nm[0]+' ').includes(z)||!R.quote&&(kind==='bayt'&&!wordAt(R.w).some(o=>!o[2])||/^(?:بيت|ابيات|حقيقي|شفوي|شفوى|كامل|ناقص|مطلق|كلمي|حرفي|مثقل|مخفف|لازم|احكام|انواع|حروف|شروط|اقسام|مراتب)$/.test(z))) R.w=''; } } } }
    if(kind==='bayt'&&!R.rule&&(R.quote||R.w||R.rd.length)) kind=R.rd.length||R.quote||R.w?'qiraat':kind, R.wantB=1;
    if(R.rd.length&&(!kind||kind==='tafsir'||kind==='maqsad')&&!/ تفسير ابن كثير /.test(S)) kind='qiraat';
    if(!R.quote&&!ay&&!sura&&!rule&&/^ (?:هل |هو |يعني |حكم )?(?:ال)?\S+(?: \S+){0,3} (?:فرض|واجبه?|سنه|مكروهه?|مستحبه?|حرام|حلال|بدعه|جايزه?)(?: (?:ولا|ام|او) \S+)? $/.test(S)&&!/ (?:ال)?(?:كلمه|معني|يعني ايه|وقف|مد|غنه|ادغام|بسمله|استعاذه|تجويد|سكت|تلاوه|قراه) /.test(S)) kind='fatwa';
    if(kind==='fatwa'||kind==='hadith'){ R.kind='out'; R.out=kind; return R; }
    if((kind==='fadl'||kind==='maqsad'||kind==='asma'||kind==='adad'||kind==='makki'||kind==='order')&&!sura&&!/^(?:order)$/.test(kind)){ // no surah named: the open one if he points at it, else a subject
      if(ctx.s&&/ (?:السوره|سوره) (?:دي|هذه|ده)|(?:هذه|هذي) (?:ال)?سوره /.test(S)){ sura=ctx.s; R.ctx=1; } else { if(kind==='makki'&&R.quote&&R.hits.length){ sura=A[WA[R.hits[0][0]]].s; } else kind=kind==='asma'||kind==='adad'?kind:has('tafsir')?'tafsir':''; } }
    if(kind==='asbab'&&sura&&!ay&&!R.quote&&/ (?:فين|اين|مكه|المدينه) /.test(S)) kind='makki';
    if(kind==='tajwid'&&rule&&rule[0]==='sakt'&&!R.w&&!R.quote&&!R.rd.some(x=>/hamza|khalaf|khallad/.test(x[0]))) R.sakt=1;
    // --- the ayah ---
    if(ay&&R.edge&&(R.w||R.quote)){ const L=R.quote?[]:wordAt(R.w,sura).filter(o=>o[2]<4); if(R.quote||L.length){ ay=0; if(L.length){ const o=R.edge>0?L.reduce((a,b)=>b[0]<a[0]?b:a):L.reduce((a,b)=>b[0]>a[0]?b:a); R.pick=o; } } }
    if(R.sakt){ R.at=[[18,1,-1],[36,52,2],[75,27,1],[83,14,1]].map(([s,a])=>[at(s,a),at(s,a)]); R.sure=1; R.many=1; }
    else if(R.rule&&R.rule[0]==='firq'){ R.at=[[at(26,63),at(26,63)]]; R.sure=1; } else if(R.rule&&R.rule[0]==='nakhluq'){ R.at=[[at(77,20),at(77,20)]]; R.sure=1; }
    else if(R.bag!=null){ R.at=[[R.bag,R.bag]]; R.sure=.7; }
    else if(R.pick){ const o=R.pick; R.at=[[o[0],o[0],o[1],o[1]]]; R.sure=1; }
    else if(ay){ const i=at(sura,ay); R.at=[[i,ay2>ay&&at(sura,ay2)>=0?at(sura,ay2):i]]; R.sure=1; if(R.quote){ const h=R.hits.filter(x=>WA[x[0]]===i); if(h.length) R.hits=h; else { R.quote=null; R.hits=null; } } }
    else if(R.quote){ let L=R.hits; const seen=new Set(), out=[]; for(const [x,y] of L){ const p=[WA[x],WA[y]]; if(!seen.has(p[0])){ seen.add(p[0]); out.push([p[0],p[1],WI[x],WI[y],x,y]); } }
      /* the same letters, but not the same word: those whose own spelling is what he typed come first */
      const Q=R.quote.t.split(' ').map(fold).join(''); if(out.length>1){ const sp=o=>{ const W=[]; for(let z=o[4];z<=o[5];z++) W.push(A[WA[z]].u.split(' ')[WI[z]]); const f=[fold(env.rasm?env.rasm(W.join('')):W.join('')),fold(W.join('').replace(/\u0670/g,''))]; return f.includes(Q)?2:0; }; out.forEach(o=>o.push(sp(o))); const mx=Math.max(...out.map(o=>o[6])); const f2=out.filter(o=>o[6]===mx); out.length=0; out.push(...f2); }
      if(ctx.i!=null){ const k=out.findIndex(o=>o[0]<=ctx.i&&ctx.i<=o[1]); if(k>0) out.unshift(...out.splice(k,1)); if(k>=0) R.near=1; }
      R.at=out.map(o=>[o[0],o[1],o[2],o[3]]); R.sure=out.length===1||R.near?1:0; }
    else if(R.w){ R.at=wordAt(R.w,sura).map(o=>[o[0],o[0],o[1],o[1]]); if(ctx.i!=null){ const k=R.at.findIndex(o=>o[0]===ctx.i); if(k>0) R.at.unshift(...R.at.splice(k,1)); if(k>=0) R.near=1; } if(!R.at.length&&sura) R.at=wordAt(R.w).map(o=>[o[0],o[0],o[1],o[1]]); }
    if(!R.at.length&&ctx.i!=null&&(/ (?:ال)?(?:ايه|ايات) (?:دي|هذه|ده|الكريمه)|(?:هذه|هذي|دي|تلك) (?:ال)?ايه /.test(S)||ctx.ask&&!content)){ R.at=[[ctx.i,ctx.i]]; R.sure=1; R.ctx=1; }
    if(R.w&&R.at.length&&R.at[0][2]==null){ if(ay&&!R.at.some(o=>wordIn(R.w,o[0],o[1]))){ const z=T.find((w,i)=>cw[i]&&R.at.some(o=>wordIn(w,o[0],o[1]))); if(z) R.w=z; } for(const o of R.at){ const m=wordIn(R.w,o[0],o[1]); if(m){ o[2]=o[3]=m[1]; o[0]=o[1]=m[0]; break; } } }
    if(sura) R.s=sura; if(sura&&/^(?:makki|adad|asma|maqsad|fadl|order)$/.test(kind)&&!ay){ R.at=[]; R.w=''; R.quote=null; }
    R.words=T.filter((w,i)=>cw[i]&&!(R.quote&&i>=R.quote.i&&i<=R.quote.j)); R.all=T.filter((w,i)=>cw[i]);
    if(!kind&&!R.quote&&!ay&&!R.ctx){ const sb=subject(q); if(sb&&sb.cov===1){ kind='topic'; R.at=[]; } }
    if((!kind||kind==='tafsir'||kind==='word'||kind==='story')&&!R.quote&&!R.w&&!ay&&!R.ctx){ let b=null; const sb=subject(q); F.forEach((w,i)=>{ if(!cw[i]||/^ال/.test(w)&&/^(?:في|وفي)$/.test(F[i-1]||'')&&nameAt(F,i)) return; const ask=/^(?:هو|هي|ماهو|ماهي)$/.test(F[i-1]||'')||F[i-1]==='ايه'&&/^(?:هو|هي|يعني)$/.test(F[i-2]||'')||i===0&&/^ال/.test(w)||/^(?:معني|معناه|بمعني|كلمه)$/.test(F[i-1]||''), L=wordAt(T[i]).filter(o=>o[2]<=(ask?3:2)); if(L.length&&L.length<=6&&(ask||kind&&kind!=='story'&&!(sb&&sb.cov>=.5)||!sb&&content<=2)&&!(sb&&subject(T[i]))&&(!b||(ask&&!b.ask)||ask===b.ask&&L.length<b.L.length)) b={i,L,ask}; }); if(b){ R.w=T[b.i]; R.at=(sura&&b.L.some(o=>A[o[0]].s===sura)?b.L.filter(o=>A[o[0]].s===sura):b.L).map(o=>[o[0],o[0],o[1],o[1]]); R.rare=1; kind='word'; } }
    if(!kind&&R.quote&&R.quote.n<=2&&R.words.length&&!(R.at.length===1&&R.quote.n===2&&!sura&&!subject(q))||!kind&&R.w&&!R.quote&&!R.ctx&&(wordAt(R.w)[0]||[0,0,9])[2]>1){ kind='topic'; R.at=[]; }
    if(!kind){ kind=R.at.length&&(R.quote||ay)&&R.words.length<=1?(R.w&&!R.quote?'word':'tafsir'):R.at.length&&R.w&&content===1?'word':'topic'; }
    if((kind==='tafsir'||kind==='word')&&!R.quote&&!ay&&!R.ctx&&!R.edge&&R.bag==null){ kind=R.w&&R.at.length?'word':sura&&!R.words.length?'maqsad':'topic'; }
    if(kind==='word'&&!R.w&&R.quote) kind='tafsir';
    if(kind==='tafsir'&&R.w&&R.at.length&&/ (?:كلمه|لفظ|لفظه|مفرده) /.test(S)) kind='word'; if(kind==='tafsir'&&ay&&R.w&&!R.quote&&R.at.length&&R.at[0][2]!=null&&/ (?:معني|يعني) /.test(S)) kind='word';
    if(kind==='asbab'&&!R.at.length) kind=sura&&!R.words.length?'asbabS':'topic', R.asb=1;
    if(kind==='tajwid'&&!R.rule&&!R.at.length) kind='topic';
    if((kind==='qiraat'||kind==='waqf'||kind==='irab'||kind==='sarf')&&!R.at.length&&!(kind==='waqf'&&R.rule)) kind=R.words.length?'topic':'ask', R.need=1;
    if(kind==='muta'&&!R.at.length&&R.words.length){ const W=[]; for(const w of R.words){ const L=wordAt(w).filter(o=>o[2]<=1); if(L.length&&L.length<60) W.push([w,L]); } if(W.length){ W.sort((a,b)=>a[1].length-b[1].length); const V=W.slice(0,2); R.w=V[0][0]; R.at=V.flatMap(([w,L])=>L.slice(0,6).map(o=>[o[0],o[0],o[1],o[1]])).sort((a,b)=>a[0]-b[0]); R.sure=0; } }
    if(kind==='muta'&&!R.at.length) kind=R.words.length?'topic':'ask';
    if(kind==='muta'&&R.quote2&&R.quote&&R.at.length){ const f=L=>L.slice(0,2).map(([x,y])=>[WA[x],WA[y],WI[x],WI[y]]), p=f(R.hits), q=f(R.quote2.L).filter(o=>!p.some(z=>z[0]===o[0])); if(q.length) R.both=[{t:R.quote.t,at:p,more:R.hits.length>2},{t:R.quote2.t,at:q,more:R.quote2.L.length>2}]; if(b2){ if(b2.i<R.quote.i) R.both.reverse(); R.both[1].t=R.both[1].t.replace(/^و(?=ا|إ|أ)/,''); } }
    if(kind==='muta'&&R.quote2&&R.quote&&R.at.length<=4){ for(const [x,y] of R.quote2.L.slice(0,4)) if(!R.at.some(o=>o[0]===WA[x])) R.at.push([WA[x],WA[y],WI[x],WI[y]]); }
    if(kind==='bayt'&&!R.rule) kind='ask';
    if((kind==='fadl'||kind==='maqsad'||kind==='makki')&&!sura) kind='topic';
    if((kind==='adad'||kind==='asma')&&!sura) kind='ask';
    if(kind==='where'&&!R.at.length) kind='topic';
    if(kind==='verses'||kind==='story'){ kind='topic'; if(!(R.quote&&R.sure)) R.at=[]; }
    if(kind==='topic'&&R.quote&&R.at.length===1&&!subject(q)&&(R.quote.n>=3||R.quote.n===2&&R.quote.j-R.quote.i===1)) kind=R.w&&/ (?:كلمه|لفظ|لفظه|مفرده) /.test(S)&&R.at[0][2]!=null?'word':'tafsir';
    /* what was not understood is never answered as if it had been (fault round 4, c13): an ayah the surah does not have, whatever is asked of it; and an answer that rests on one
       word of the mushaf alone while the question is of another kind (متى، من، كم، كيف، هل) or holds words that the mushaf does not know. It says «لم أجد» then, with the nearest ayat */
    if(R.badA&&!R.at.length||R.badA&&R.s){ R.kind='ask'; R.at=[]; return R; }
    if(R.w&&!R.quote&&!ay&&!R.ctx&&!R.bag&&/^(?:word|qiraat|tajwid|bayt|waqf|muta)$/.test(kind)&&!subject(q)){ const ask=/^ (?:و|ف)?(?:متي|امتي|كم|كام|من|مين|كيف|ازاي|هل|لماذا) /.test(S), own=K.find(x=>x[0]===kind), un=R.words.filter(w=>w!==R.w&&!LET.test(fold(w))&&!/سكت|نطق|دغم|اوجه|لحفص|تانيه?$/.test(fold(w))&&!wordAt(w).some(o=>o[2]<4)), nx=T[T.indexOf(R.w)+1];
      const nm=(R.rd.length||/نطق/.test(S))&&R.w===T[T.length-1];   // «كيف ينطق حفص مجراها»: قارئ مسمّى وكلمة من المصحف
    R.left=un; if(ask&&!nm&&(!own||!own[1].test(S))||/^ (?:و|ف)?(?:متي|امتي) /.test(S)&&kind!=='muta'||un.length&&!nm&&(kind!=='word'||!(own&&own[1].test(S))&&un.includes(nx))||kind==='qiraat'&&R.wantB&&!R.rd.length&&LET.test(F[T.indexOf(R.w)-1]||'')) { R.lost=1; kind='topic'; R.at=[]; R.w=''; R.rule=null; } }
    if(kind==='waqf'&&R.w&&R.rd.some(x=>x[0]!=='hafs')) kind='qiraat';   // كيف يقف حمزة على «شيء»: قراءته عند الوقف، لا علامات الوقف
    R.kind=kind; return R; }

  // ---------- one word of the mushaf ----------
  const PF=/^(?:[وف])?(?:[بلك])?(?:ال|ل(?=.{3}))?/;
  const strips=w=>{ const out=new Set([w]), m=PF.exec(w)[0]; for(let n=1;n<=m.length;n++) if(w.length-n>=3||w.length-n===2&&/^[وف]$|ال$|لل?$/.test(w.slice(0,n))) out.add(w.slice(n)); return out; };
  let BYF=null; function byFold(){ if(BYF) return BYF; build(); BYF=new Map(); const put=(k,x,r)=>{ if(!BYF.has(k)) BYF.set(k,[]); BYF.get(k).push([x,r]); }; for(let x=0;x<WP.length;x++){ const w=A[WA[x]].u.split(' ')[WI[x]], r=env.rasm?env.rasm(w):w, K1=new Set([fold(r).replace(/[^\u0621-\u064A]/g,''),fold(r.replace(/\u0670/g,'')).replace(/[^\u0621-\u064A]/g,''),fold(r.replace(/و\u0670/g,'ا')).replace(/[^\u0621-\u064A]/g,''),fold(r.replace(/\u064B[\u0651\u06D6-\u06ED]*ا(?=[\u06D6-\u06ED]*$)/,'')).replace(/[^\u0621-\u064A]/g,'')]); const S2=new Map(); for(const k of [...K1]){ const y=k.replace(/(?:هما|كما|هم|هن|كم|ها|نا|ه|ك)$/,''); if(y!==k&&y.length>=3){ for(const z of strips(y)) if(!S2.has(z)) S2.set(z,2); } } for(const k of K1) for(const z of strips(k)) if(!S2.has(z)||S2.get(z)===2||z===k) S2.set(z,z===k?0:1); for(const [z,r2] of S2) put(z,x,r2); } return BYF; }
  /* another reading typed as it is read: the same bones without the dots (فتثبتوا and فتبينوا) */
  let SKM=null; const SKN={'ب':'ٮ','ت':'ٮ','ث':'ٮ','ن':'ٮ','ي':'ٮ','ج':'ح','خ':'ح','ذ':'د','ز':'ر','ش':'س','ض':'ص','ظ':'ط','غ':'ع','ق':'ف','ا':''}; const skel=w=>w.replace(/[\u0621-\u064A]/g,(c,i)=>i===0&&c==='ا'?'ا':SKN[c]!=null?SKN[c]:c);
  /* places of a word: its own spelling first, then with a joined letter, then by the loose key */
  function wordAt(t,s){ const B=byFold(), f=fold(t).replace(/[^\u0621-\u064A]/g,''); if(f.length<2) return []; let L=[]; const seen=new Set(), add=(x,r)=>{ if(seen.has(x)) return; seen.add(x); L.push([WA[x],WI[x],r]); };
    for(const z of strips(f)) for(const [x,r] of B.get(z)||[]) add(x,(z===f?0:1)+r);
    if(!L.length) for(const z of [f.replace(/ي$/,'ا'),f.replace(/ا$/,'ي'),f+'ا',f.replace(/ه$/,'ت'),f.replace(/ه$/,'')]) if(z.length>2) for(const [x,r] of B.get(z)||[]) add(x,2+r);
    if(!L.length){ const k=lk(t), k2=lk(t.replace(/^(?:ال)/,'')); for(const q of [k,k2]) if(q.length>2) for(const x of byW.get(q)||[]) add(x,3); }
    if(!L.length) for(const z of [...strips(f.replace(/^([بلوف]?(?:ال)?)[سز]/,'$1ص')),...(/[ضظ]/.test(f)?strips(f.replace(/[ضظ]/g,c=>c==='ض'?'ظ':'ض')):[])]) for(const [x,r] of B.get(z)||[]) add(x,4+r);
    if(!L.length&&f.length>3){ const q=skel(f), q2=skel(f.replace(/^ال/,'')); if(!SKM){ SKM=new Map(); for(let x=0;x<WP.length;x++){ const k=skel(fold(A[WA[x]].u.split(' ')[WI[x]].replace(/\u0670/g,''))); for(const z of [k,k.replace(/^الا?/,'')]) if(z.length>2){ if(!SKM.has(z)) SKM.set(z,[]); SKM.get(z).push(x); } } } for(const k of [q,q2]) if(k.length>3&&(SKM.get(k)||[]).length<40) for(const x of SKM.get(k)||[]) add(x,4); }
    if(s) L=L.filter(o=>A[o[0]].s===s); return L.sort((x,y)=>x[2]-y[2]||x[0]-y[0]); }
  function wordIn(t,i,j){ const L=wordAt(t).filter(o=>o[0]>=i&&o[0]<=j); return L[0]||null; }

  // ---------- the nearest ayat to a subject ----------
  /* docs: for each ayah the words of short tafsirs and of the headings of its passage; the rare word counts more, and neighbours lend each other a little */
  const ST=new Map(), stem=w=>{ let v=ST.get(w); if(v==null) ST.set(w,v=env.stem(w)); return v; };
  const STOP=new Set('ان انه انها لا ثم قد كل حتي اذا كان كانت كانوا لكن ولكن بين عند بعد قبل غير حول الله لله بالله ربنا القران قران بالقران الكريم'.split(' ')); let TX=null; function topicIndex(docs){ if(TX&&TX.docs===docs) return TX; const inv=new Map(), LN=new Float32Array(A.length); let tot=0; A.forEach((x,i)=>{ const D=docs(i), tf=new Map(); let n=0; for(const [t,wt] of D) for(const w of t.split(' ')){ if(w.length<2) continue; const k=stem(w); tf.set(k,(tf.get(k)||0)+wt); n+=wt; } LN[i]=n; tot+=n; for(const [k,v] of tf){ let L=inv.get(k); if(!L) inv.set(k,L=[]); L.push(i,v); } }); return TX={docs,inv,LN,av:tot/A.length}; }
  function topic(words,docs,o){ o=o||{}; const X=topicIndex(docs), N=A.length, sc=new Float32Array(N), cov=new Map(); const W=cont(words).map(w=>{ if(X.inv.has(stem(w))) return w; for(const [a,b] of [['د','ذ'],['ت','ث'],['ض','ظ'],['س','ث'],['ز','ذ'],['ء','']]) if(w.includes(a)){ const z=w.replace(a,b); if(X.inv.has(stem(z))) return z; } return w; }); const Q=[...new Set(W.map(stem))].filter(k=>k.length>1); if(!Q.length) return [];
    const wt=[]; for(const k of Q){ const near=(env.syn?env.syn(k):[]).filter(z=>z!==k); let L=X.inv.get(k)||[], id=Math.log(1+N/(1+L.length/2)); const hit=new Map(); for(const [z,f] of [[k,1],...near.map(z=>[z,.6])]){ const M=X.inv.get(z)||[]; for(let i=0;i<M.length;i+=2){ const v=f*M[i+1]*2.2/(M[i+1]+1.2*(.4+.6*X.LN[M[i]]/X.av)); if(v>(hit.get(M[i])||0)) hit.set(M[i],v); } } if(!L.length&&hit.size) id=Math.log(1+N/(1+hit.size)); wt.push(hit.size?id:Math.log(1+N)); for(const [i,v] of hit){ sc[i]+=id*v; let c=cov.get(i); if(!c) cov.set(i,c=new Set()); c.add(k); } }
    const full=wt.reduce((a,b)=>a+b,0)+1e-6, out=[]; const mx=Q.length; for(const [i,c] of cov){ let s=sc[i], u=new Set(c); for(const d of [-2,-1,1,2]){ const j=i+d; if(A[j]&&A[j].s===A[i].s){ s+=sc[j]*(Math.abs(d)===1?.35:.2); if(cov.has(j)) for(const k of cov.get(j)) u.add(k); } } let cw=0; Q.forEach((k,z)=>{ if(u.has(k)) cw+=wt[z]; }); out.push({i,sc:s*(cw/full)*(o.boost?o.boost(i):1),cov:cw/full,n:u.size,of:mx}); }
    out.sort((x,y)=>y.sc-x.sc); /* one of each neighbourhood */ const R=[]; for(const x of out){ if(R.some(y=>A[y.i].s===A[x.i].s&&Math.abs(y.i-x.i)<=(o.gap||6))) continue; R.push(x); if(R.length>=(o.max||5)) break; } return R; }

  /* subjects people ask about most, and where the mushaf speaks of them: set by the program (each place read against its text), shown as places, not as an answer */
  const TOPICS=`بر الوالدين/عقوق الوالدين/حق الام/بر الام/طاعه الوالدين=17:23-24 31:14-15 46:15
الصبر/الصابرين/الصبر علي البلاء/الابتلاء/البلاء=2:155-157 3:200 39:10
الصبر علي المصيبه/المصيبه=2:155-157 64:11 57:22-23
الصلاه/اقامه الصلاه=2:238 4:103 20:14
الصلاه الوسطي=2:238
مواقيت الصلاه في القران/اوقات الصلاه في القران=17:78 11:114 4:103
صلاه الجمعه=62:9-10
صلاه الخوف=4:101-102
قصر الصلاه=4:101
قيام الليل/التهجد/صلاه الليل=73:1-6 17:79 32:16
الخشوع/الخشوع في الصلاه/الخاشعين=23:1-2 2:45-46 57:16
الوضوء/كيفيه الوضوء=5:6
التيمم=5:6 4:43
الغسل/الجنابه=5:6 4:43
القبله/تحويل القبله=2:142-150
الصيام/الصوم/رمضان/صيام رمضان=2:183-187
ليله القدر=97:1-5 44:3-4
الزكاه/مصارف الزكاه/مستحقي الزكاه/مستحقو الزكاه/توزيع الزكاه=9:60 9:103
الحج/مناسك الحج/العمره=2:196-203 22:26-37 3:97
الصفا والمروه=2:158
الصدقه/الانفاق/الانفاق في سبيل الله/صدقه السر=2:261-274 3:92 63:10
البخل/الشح/البخلاء=3:180 4:37 59:9
الاسراف/التبذير=17:26-29 7:31 25:67
الربا/تحريم الربا=2:275-281 3:130
الدين/كتابه الدين/المداينه=2:282-283
الميراث/المواريث/الفرائض/نصيب الابناء=4:7-12 4:176
الوصيه/الوصايا=2:180-182 5:106-108 4:11-12
الخمر/تحريم الخمر/الميسر/القمار=5:90-91 2:219 4:43
الميته/الدم ولحم الخنزير/المحرمات من الطعام/لحم الخنزير/اكل الميته/الاكل الحرام/الطعام المحرم=5:3 2:173 6:145 16:115
ذبائح اهل الكتاب/طعام اهل الكتاب=5:5
الصيد=5:94-96 5:1-4
كفاره اليمين/اليمين/الحلف=5:89 2:224-225
كفاره القتل/القتل الخطا/قتل الخطا=4:92
القتل العمد/قتل المومن/قتل النفس=4:93 5:32 17:33
القصاص=2:178-179 5:45
السرقه/السارق/عقوبه السارق/حد السرقه=5:38-39
الزنا/حد الزنا/عقوبه الزاني/الزاني=24:2-3 17:32 25:68-70
القذف/قذف المحصنات=24:4-5 24:23
اللعان=24:6-9
الظهار=58:1-4
الايلاء=2:226-227
الطلاق/احكام الطلاق=2:228-232 65:1-7 33:49
الخلع=2:229
العده/عده المطلقه/عده الطلاق=2:228 65:4 33:49 65:1
عده الارمله/عده المتوفي عنها زوجها/عده المتوفي=2:234
الحيض/المحيض=2:222
الرضاع/الرضاعه/مده الرضاعه=2:233 65:6 31:14
المحرمات من النساء/المحارم/التي يحرم الزواج=4:22-24
الزواج/النكاح/تعدد الزوجات/التعدد في الزواج/التعدد=4:3 30:21 24:32
العدل بين الزوجات=4:3 4:129
المهر/الصداق=4:4 4:20-21 2:236-237
الموده والرحمه/العلاقه بين الزوجين=30:21 2:187 4:19
معاشره الزوجات/عشره النساء=4:19
النشوز/الناشز/الخلاف بين الزوجين/الاصلاح بين الزوجين=4:34-35 4:128
الحجاب/حجاب المراه/الجلباب/الخمار/لباس المراه=24:31 33:59 33:53
غض البصر=24:30-31
الاستئذان/دخول البيوت=24:27-29 24:58-59
الغيبه/النميمه/سوء الظن/التجسس=49:12 104:1 68:10-11
السخريه/التنابز بالالقاب=49:11
التثبت من الاخبار/نقل الاخبار=49:6 4:94
الاصلاح بين الناس/الصلح=49:9-10 4:114
الاخوه/اخوه المومنين=49:10 3:103
الكذب/الكاذبين=16:105 39:3 40:28
الصدق/الصادقين=9:119 33:23 5:119
الامانه/اداء الامانه=4:58 33:72 8:27
العدل/العدل والاحسان=16:90 4:135 5:8
الظلم/الظالمين/عاقبه الظلم=14:42-43 11:102 42:42
الاحسان=16:90 2:195 55:60
البر/معني البر/انواع البر=2:177 3:92 2:189
التقوي/صفات المتقين/المتقين/المتقون=2:2-5 3:133-135 51:15-19
صفات المومنين/المومنون/المومنين=23:1-11 8:2-4 25:63-76
عباد الرحمن/صفات عباد الرحمن=25:63-76
صفات المنافقين/المنافقين/المنافقون/النفاق=2:8-20 63:1-8 4:142-145
التوبه/قبول التوبه=66:8 39:53 4:17-18 25:70-71
الاستغفار/فضل الاستغفار=71:10-12 11:3 3:135
رحمه الله/سعه رحمه الله/اليأس/القنوط/عدم اليأس/سعه رحمه الله=39:53 12:87 15:56 7:156
الدعاء/استجابه الدعاء/اجابه الدعاء/قرب الله من عباده/ربنا قريب عباده/قريب من عباده=2:186 40:60 7:55-56
الذكر/ذكر الله=13:28 33:41-42 2:152
الشكر/شكر النعمه/النعمه/نعم الله=14:7 16:18 31:12
التوكل/التوكل علي الله=65:3 3:159 8:2
الرزق/سعه الرزق/طلب الرزق=65:2-3 51:22 11:6
الخوف من الله/خشيه الله=35:28 79:40-41 55:46
التواضع/الكبر/التكبر/المتكبرين=31:18-19 17:37 7:146
الغضب/كظم الغيظ/العفو/العفو عن الناس/التسامح=3:134 42:37-43 41:34-35
حسن الخلق/الاخلاق/الادب=31:17-19 49:11-12 68:4
الكلام الطيب/القول الحسن/الكلمه الطيبه=14:24-26 2:83 17:53
العلم/فضل العلم/العلماء=58:11 39:9 35:28
الشوري=42:38 3:159
الامر بالمعروف/النهي عن المنكر/الامر بالمعروف والنهي عن المنكر=3:104 3:110 9:71
طاعه الرسول/طاعه الله والرسول/السنه/اتباع السنه/اتباع الرسول=59:7 4:80 3:31 4:59
محبه الله/حب الله=3:31 5:54 2:165
الشرك/الشرك بالله=4:48 31:13 4:116
التوحيد/وحدانيه الله=112:1-4 2:163-164 21:22
السحر/هاروت وماروت/السحره=2:102 20:69 10:81
الحسد/الحاسد/العين=113:1-5 4:54 68:51
الشيطان/عداوه الشيطان/وسوسه الشيطان/ابليس/خطوات الشيطان=35:6 7:11-27 114:1-6 2:168
الجن/استماع الجن/ايمان الجن/خلق الجن=72:1-15 46:29-32 55:15
الملائكه=35:1 66:6 2:97-98 82:10-12
الروح=17:85
القدر/القضاء والقدر=54:49 57:22-23 9:51
الموت/سكرات الموت/قبض الروح=3:185 50:19 39:42 32:11
البرزخ/عذاب القبر=23:99-100 40:45-46
القيامه/يوم القيامه/علامات الساعه/علامات القيامه/اهوال القيامه/موعد القيامه/موعد الساعه/اشراط الساعه=7:187 47:18 22:1-2 81:1-14
البعث/احياء الموتي/الدليل علي البعث=36:77-83 2:259-260 22:5-7
الحساب/الميزان=21:47 99:7-8 101:6-11
الشفاعه/الشفعاء=2:255 20:109 21:28 53:26
الجنه/نعيم الجنه/وصف الجنه/صفه الجنه/اهل الجنه=47:15 55:46-78 76:5-22 56:10-40
النار/جهنم/عذاب النار/اهل النار/وصف النار=4:56 22:19-22 74:26-31 67:6-11
الحور العين=56:22-24 44:54 55:70-76
الاعراف/اصحاب الاعراف=7:46-49
الشهداء/الشهيد/الشهاده في سبيل الله=3:169-171 2:154
الجهاد/القتال/القتال في سبيل الله=2:190-194 9:38-41 22:39-40
السلم/السلام/المعاهده=8:61 4:90 2:208
الاسري/الغنائم/الغنيمه/الانفال=8:41 8:67-70 47:4
حريه الاعتقاد/الاكراه في الدين/لا اكراه في الدين/حريه الدين=2:256 10:99 18:29
الرده/المرتد/الارتداد عن الدين=2:217 5:54 3:86-91
معامله غير المسلمين/معامله اهل الكتاب/البر بغير المسلمين=60:8-9 29:46 5:5
مجادله اهل الكتاب=29:46 16:125
الدعوه الي الله/الدعوه=16:125 12:108 41:33
اليتيم/اليتامي/مال اليتيم/حقوق اليتيم/كفاله اليتيم=4:2-10 93:9 17:34 107:1-3
الجار/حق الجار/حقوق الجار=4:36
صله الرحم/قطع الرحم/قطيعه الرحم=4:1 47:22-23 13:21-25
المال والبنون/فتنه المال/حب المال=18:46 64:15 63:9
الحياه الدنيا/الدنيا/مثل الدنيا=57:20 18:45 10:24 3:14
الشيب=73:17 19:4 30:54
العسل/النحل/النحله=16:68-69
الشفاء/شفاء القران=17:82 10:57 41:44 16:69
خلق الانسان/اطوار خلق الانسان/اطوار الجنين/مراحل خلق الانسان/الجنين=23:12-14 22:5 96:2 76:2
خلق السماوات والارض/خلق السموات والارض/سته ايام=41:9-12 7:54 21:30
الماء/المطر/خلق من الماء=21:30 24:43 30:48
الجبال=78:7 27:88 31:10
النجوم/الكواكب=6:97 37:6-7 56:75-76
الشمس والقمر/حركه الشمس=36:38-40 10:5 21:33
الابل=88:17
الذباب=22:73
العنكبوت=29:41
النمل/النمله=27:18-19
الهدهد=27:20-28
الاشهر الحرم/عدد الشهور=9:36-37 2:217
الاسراء/الاسراء والمعراج/المعراج=17:1 53:1-18
الهجره=9:40 4:97-100 8:30
غزوه بدر/بدر=3:123-127 8:5-19 8:41-44
غزوه احد/احد=3:121-122 3:152-155 3:165-168
غزوه الاحزاب/غزوه الخندق/الخندق=33:9-27
غزوه حنين/حنين=9:25-27
غزوه تبوك/تبوك=9:38-49 9:117-118
الحديبيه/صلح الحديبيه/بيعه الرضوان=48:1-4 48:18-27
بني النضير/بنو النضير=59:2-6
حادثه الافك/الافك/عائشه=24:11-26
زوجات النبي/نساء النبي/امهات المومنين=33:28-34 33:6 66:1-5
الثلاثه الذين خلفوا=9:118
مسجد الضرار=9:107-110
المسجد الاقصي=17:1 17:4-8
الكعبه/بناء الكعبه/البيت الحرام=2:125-129 3:96-97 22:26
قصه ادم/ادم/ادم وابليس/خلق ادم=2:30-39 7:11-27 20:115-123
ابني ادم/ابن ادم اللي قتل اخوه/قابيل وهابيل/هابيل/الغراب=5:27-32
قارون=28:76-82 29:39
اصحاب الجنه اللي جنينتهم/اصحاب الجنه الذين منعوا/جنينتهم=68:17-33
طايفتين من المومنين/طايفتان من المومنين/اقتتال المومنين=49:9-10
قصه ادريس/ادريس=19:56-57 21:85-86
قصه نوح/نوح/قوم نوح/الطوفان/سفينه نوح=11:25-49 71:1-28 54:9-16
كم لبث نوح/دعوه نوح/مده دعوه نوح/عمر نوح=29:14
ابن نوح=11:42-47
قصه هود/قوم عاد/هلاك عاد/عاد=11:50-60 46:21-26 69:6-8
قصه صالح/قوم ثمود/ثمود/ناقه صالح/هلاك ثمود=11:61-68 7:73-79 26:141-159
قصه ابراهيم/ابراهيم=21:51-70 6:74-83 37:83-111
ابراهيم والنمرود/النمرود=2:258
ابراهيم والطير/ابراهيم الطيور=2:260
اسماعيل/الذبيح/ذبح اسماعيل=37:100-111 19:54-55
ضيف ابراهيم=51:24-30 11:69-76
قصه لوط/قوم لوط/لوط/المثليه=11:77-83 7:80-84 26:160-175
قصه يوسف/يوسف=12:4-101
يوسف وامراه العزيز/امراه العزيز/زليخا=12:23-34 12:50-53
السجن يوسف/دخل السجن/سجن يوسف/نبي دخل السجن=12:33-42
رويا الملك/السبع بقرات=12:43-49
قصه شعيب/شعيب/مدين/اهل مدين=11:84-95 7:85-93 26:176-191
قصه ايوب/ايوب/صبر ايوب/نبي المعروف بالصبر=38:41-44 21:83-84
قصه يونس/يونس/ذي النون/ذو النون/صاحب الحوت/الحوت=37:139-148 21:87-88 68:48-50
قصه موسي/موسي وفرعون/موسي/فرعون=20:9-98 28:3-43 7:103-137
ام موسي/ولاده موسي/طفوله موسي=28:7-13 20:37-40
هارون/اخو موسي/اخ موسي=20:29-36 28:34-35 7:142
معجزات موسي/ايات موسي/عصا موسي=20:17-23 17:101 7:107-108 7:130-133
سحره فرعون=20:57-73 7:111-126 26:38-51
غرق فرعون/شق البحر/انشقاق البحر=10:90-92 26:52-68 20:77-79
السامري/العجل/عباده العجل=20:85-97 7:148-154
موسي والخضر/الخضر/العبد الصالح/سيدنا الخضر=18:60-82
الغلام الذي قتله الخضر/قتل الغلام=18:74 18:80-81
بقره بني اسرائيل/ذبح البقره/البقره بني اسرائيل=2:67-73
المن والسلوي/التيه=2:57-61 5:20-26
اصحاب السبت=7:163-166 2:65-66
قارون=28:76-82
طالوت وجالوت/طالوت/جالوت=2:246-251
داود=38:17-26 21:78-80 34:10-11
سليمان/ملك سليمان=27:15-44 38:30-40 34:12-14
موت سليمان=34:14
بلقيس/ملكه سبا=27:20-44
سبا/قوم سبا/سيل العرم=34:15-19
عزير/مر علي قريه/الذي اماته الله مائه عام=2:259 9:30
زكريا/زكريا ويحيي/يحيي=19:2-15 3:37-41 21:89-90
مريم/قصه مريم/ولاده عيسي/ولاده المسيح=19:16-34 3:35-47
عيسي/المسيح/عيسي ابن مريم=3:45-59 5:110-118 19:30-36
صلب المسيح/رفع عيسي/موت المسيح/قتل عيسي/مات المسيح/المسيح لم يصلب=4:157-158 3:55
معجزات عيسي=3:49 5:110
الحواريين/الحواريون/المائده من السماء/مائده السماء=5:111-115 61:14 3:52-53
لقمان/وصايا لقمان/نصائح لقمان=31:12-19
ذي القرنين/ذو القرنين/ياجوج وماجوج/ياجوج=18:83-98 21:96
اصحاب الكهف/اهل الكهف/فتيه الكهف=18:9-26
صاحب الجنتين/الجنتين=18:32-44
اصحاب الجنه الذين منعوا/اصحاب الجنه القلم/اصحاب الحديقه=68:17-33
اصحاب الاخدود=85:4-10
اصحاب الفيل/ابرهه=105:1-5
اصحاب القريه/مومن ياسين/حبيب النجار=36:13-27
مومن ال فرعون=40:28-45
امراه فرعون/اسيه=66:11 28:9
اصحاب الايكه=26:176-191 15:78-79
اصحاب الرس=25:38 50:12
قوم تبع=44:37 50:14
ابو لهب/ابي لهب=111:1-5
زيد/زينب=33:37
اسماء الله الحسني=59:22-24 7:180 17:110
حفظ القران/تحريف القران/تغيير القران=15:9 41:41-42
اعجاز القران/التحدي/تحدي القران/تاليف القران=2:23-24 17:88 10:37-38 11:13-14
لغه القران/عربي/القران عربي=12:2 26:192-195 41:3
نزول القران=97:1 17:106 25:32
تدبر القران/التدبر=4:82 38:29 47:24
ترتيل القران/الترتيل=73:4 25:32
الاستماع للقران/الانصات=7:204 46:29
النسخ/الناسخ والمنسوخ/الايات المنسوخه=2:106 16:101 22:52
تحريف التوراه/تحريف الانجيل/تحريف الكتب=2:75-79 5:13 4:46
خاتم النبيين/ختم النبوه/خاتم الانبياء=33:40
اولو العزم=46:35 33:7
خلق النبي/اخلاق النبي/صفات النبي/صفات الرسول/اخلاق الرسول=68:4 9:128 3:159 33:21
الصلاه علي النبي=33:56
الصحابه/المهاجرين والانصار/المهاجرين/الانصار=9:100 48:29 59:8-10
الوفاء بالعهد/العهد/الوفاء بالوعد/نقض العهد=5:1 17:34 16:91-92
التعاون=5:2
الوحده/الاعتصام/التفرق=3:103-105 8:46
الغش/التطفيف/الميزان والكيل/الكيل=83:1-6 17:35 11:85
الرشوه/اكل اموال الناس/اكل المال بالباطل=2:188 4:29
التجاره/البيع=4:29 2:275 24:37
الشهاده/كتمان الشهاده/شهاده الزور=2:282-283 4:135 25:72
الاعمي/ابن ام مكتوم=80:1-10 24:61
الانتحار=4:29 2:195
النبي الياس/قصه الياس/سيدنا الياس/الياسين=37:123-132 6:85
النفس/انواع النفس/النفس المطمئنه/النفس اللوامه/النفس الاماره=89:27-30 75:2 12:53 91:7-10
القلب/القلوب/قسوه القلب/القلب السليم=26:88-89 2:74 22:46 57:16
النوم=39:42 78:9 30:23
الليل والنهار=17:12 25:62 28:71-73
التفكر/التفكر في الخلق=3:190-191 30:8 45:13
الهدايه=1:6 28:56 2:2
النصر/نصر الله/اسباب النصر=47:7 3:160 8:45-46 22:40-41
الفرج/اليسر بعد العسر/الهم والحزن/الحزن/الاكتئاب=94:5-6 65:7 9:40 13:28
الامل/التفاول/حسن الظن بالله=39:53 65:1-3 94:5-6
البشارات/بشري المومنين=10:62-64 41:30-32 2:25
اولياء الله=10:62-64
الحياء=28:25 33:53
الايثار=59:9 76:8-9
السفر=2:283-285 4:101 29:20
المساواه بين الرجل والمراه/المساواه=49:13 33:35 4:124 16:97
حقوق المراه/المراه=4:19 4:32 2:228
القوامه=4:34
السباع/قتل الاولاد/واد البنات/المووده=81:8-9 17:31 6:151 16:58-59
الانبياء/الانبياء المذكورون/اسماء الانبياء=6:83-86 4:163-164 21:85-86
هلاك الامم/الامم السابقه=29:38-40 69:4-10
الصلب=5:33
الحرابه/قطاع الطرق=5:33-34
المسكين/الفقراء/الفقير=9:60 2:273 107:1-3
الاكل والشرب/الطعام والشراب=7:31 2:168
الزينه/اللباس/الملابس=7:26 7:31-32
التفسح/المجالس/اداب المجلس=58:11
السلام/التحيه/رد السلام=4:86 24:27 24:61
الحياه الطيبه/السعاده=16:97 13:28
الحكمه=2:269 31:12
الهوي/اتباع الهوي=45:23 38:26 79:40-41
السمع والبصر=17:36 67:23
الكافرون/الكفار/صفات الكافرين=2:6-7 109:1-6
بنو اسرائيل/بني اسرائيل=2:40-61 17:4-8
القسم/قسم القران=56:75-77 91:1-8 103:1`;
  let TP=null; function subjects(){ if(TP) return TP; TP=[]; for(const l of TOPICS.split('\n')){ const [n,p]=l.split('='); const P=p.split(' ').map(x=>{ const m=x.match(/^(\d+):(\d+)(?:-(\d+))?$/); return [at(+m[1],+m[2]),at(+m[1],+(m[3]||m[2]))]; }); for(const k of n.split('/')) TP.push({k:[...new Set(fold(k).split(' ').filter(w=>w!=='في'&&w!=='من'&&w!=='علي'&&w!=='الذي').map(stem))],n:k,P}); } return TP; }
  /* what a question about a subject leaves after its frame */
  const TF=new Set('هل عدم مع دون وجود سيدنا نبي النبي الرسول رسول محمد عليه عليهم السلام وسلم صلي يجوز تجوز عقوبه جزا جزاء احداث الاحداث المتعلقه متعلقه تتحدث يتحدث تحدثت تحدث موضوع دلايل الدلايل دليل اشاره اشارات الاشارات اشار ذكر ذكروا المذكورون المذكوره ذكرت انواع اسباب فضل اهميه حقيقه امر اسلام الاسلام المسلمون المسلمين سيره اسم كيفيه وجوب عن الناس شخص يوم'.split(' '));
  const cont=words=>{ const W=[...new Set(words.flatMap(w=>fold(w).replace(/[^\u0621-\u064A ]/g,'').split(' ')).filter(w=>w.length>1&&!FR.has(w)&&!STOP.has(w)))]; const X=W.filter(w=>!TF.has(w)&&!TF.has(w.replace(/^[وبلف]/,''))); return X.length?X:W; };
  function subject(q){ const F=fold(q).replace(/[^\u0621-\u064A ]/g,' ').split(/\s+/).filter(Boolean), Q=new Set(F.map(stem)); const C=cont(F), CS=[...new Set(C.map(stem))]; let b=null; for(const t of subjects()){ if(!t.k.every(k=>Q.has(k))) continue; const c=CS.filter(k=>t.k.includes(k)).length, v=t.k.length+c*2; if(!b||v>b.v) b={v,t,c,of:CS.length}; } if(!b||b.of&&b.c/b.of<(/^(?:قارون|هامان|طالوت|جالوت|لقمان|هابيل|الخضر)/.test(b.t.n)?.24:.34)) return null; return {n:b.t.n,at:b.t.P,cov:b.of?b.c/b.of:1}; }

  return {parse,subject,subjects,cont,wordAt,wordIn,places,topic,stem,fold,at,A,len,RULES,FR,_:{lk,G:()=>G,word:x=>[WA[x],WI[x]]}};
};

// ====================== القسم الثاني: عرض الجواب من الكتب، داخل نافذة البحث (وضع «اسأل») ======================
if(!root.document) return;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const C=()=>root.MushafCtx, KEY='mus.sual', $=id=>document.getElementById(id);
const last=()=>{ try{ const L=JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(L)?L:[]; }catch(e){ return []; } };
const keep=q=>{ q=String(q||'').trim(); if(q.length<3) return; try{ localStorage.setItem(KEY,JSON.stringify([q].concat(last().filter(x=>x!==q)).slice(0,8))); }catch(e){} };
const css=()=>{ if($('sxCss')) return; const c=document.createElement('style'); c.id='sxCss'; c.textContent=
 '.sx{line-height:1.6;color:#1a1a1a}.sx button{font:inherit}.sx .sxp{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding:0 2px 6px}.sx .sxa{flex:1;min-width:0;cursor:pointer}.sx .sxa b{color:#1d6b3a;font-size:16px}.sx .sxa .u{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:24px;line-height:1.75;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.sx .sxa mark{background:none;color:#b0620a}'
+'.sx .sxn{display:flex;align-items:center;gap:4px;font-size:14px;color:#4d5b53;white-space:nowrap}.sx .sxn button{width:36px;height:38px;border:1px solid #cfdcd3;border-radius:10px;background:#fff;color:#1d6b3a;font-size:18px;padding:0}'
+'.sx .sxk{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0}.sx .sxk button{font-size:14.5px;padding:4px 7px;min-height:34px;border-radius:18px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}.sx .sxk button[aria-pressed=true]{background:var(--green);color:#fff;border-color:var(--green)}'
+'.sx .sxc{padding:6px 2px 4px;border-bottom:1px solid #eef2ef}.sx .sxt{font-size:18px;line-height:1.75;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--lc,7);overflow:hidden}.sx .sxt .w{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;color:#7a4b00;font-size:24px}.sx .sxt.v{display:block;overflow:visible;text-align:center;font-size:19px}.sx .sxb{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 10px;font-size:14.5px;color:#4d5b53}.sx .sxb button,.sx .lnk{border:0;background:none;color:#1d6b3a;text-decoration:underline;text-underline-offset:4px;font-size:15px;padding:6px 0;min-height:36px}'
+'.sx .sxs{font-size:14px;color:#4d5b53;margin:7px 2px 0}.sx .sxh{font-size:16px;color:#1d3b28;margin:10px 2px 4px;display:flex;justify-content:space-between;align-items:baseline}.sx .sxm{font-size:18px;line-height:1.75;margin:10px 2px}.sx .sxg .tsn{display:none}.sxg{overflow:hidden;max-height:var(--ph,300px);border-bottom:1px solid #eef2ef;cursor:pointer;position:relative}'
+'.sx .sxl{display:flex;gap:10px;align-items:baseline;border:0;border-bottom:1px solid #eef2ef;background:#fff;width:100%;text-align:start;padding:6px 2px;cursor:pointer;color:#1a1a1a}.sx .sxl .q{flex:1;min-width:0;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:24px;line-height:1.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sx .sxl .p{font-size:14.5px;color:#1d6b3a;white-space:nowrap}.sx .sxq{display:flex;flex-direction:column}.sx .sxq button{border:0;border-bottom:1px solid #eef2ef;background:#fff;text-align:start;padding:8px 2px;font-size:17px;color:#1d3b28;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sx .six{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.sx .six div{border:1px solid var(--line);border-radius:10px;text-align:center;font-size:14px;color:#4d5b53}.sx .six b{display:block;font-size:21px;color:#1a1a1a}.sx .qr{padding:3px 0}.sx .qr .w{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;color:#7a4b00;font-size:24px}.sx .qr .k{display:inline-block;font-size:14px;color:#4d5b53;margin-inline-start:6px}.sx .mq{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:24px;line-height:1.8}.sx .mq .df{color:#b3261e}'; document.head.append(c); };

let CORE=null; function core(){ if(CORE) return CORE; const A=C().ayat(), X=root.Adawat, _=X._; return CORE=root.SualCore({ayat:A,names:C().D().names,norm:X.norm,rasm:_.rasm,stem:_.stem,syn:k=>_.SYN.filter(g=>g.includes(k)).flat()}); }
const place=a=>'سورة '+C().D().names[a.s-1]+' '+(C().bism(a)?'البسملة':C().num2(a.s,a.a)), ayT=n=>n===1?'آية واحدة':n===2?'آيتان':AR(n)+(n%100>=3&&n%100<=10?' آيات':' آية'), cut=(u,n)=>u.length>n?u.slice(0,n).replace(/\s+\S*$/,'')+' …':u;
const ayW=a=>a.u.split(' ');

// ---------- الكتب التي ليست في فهرس tafscan.js ----------
function books(){ const B=root.TafScan&&TafScan.BOOKS; if(!B||B['si-wahidi']) return B; const add=(k,o)=>{ if(!B[k]) B[k]=Object.assign({pg:1,br:[]},o); };
  add('si-dani',{item:'0213Pdf',off:14,last:378,name:'البيان في عدّ آي القرآن',ed:'أبو عمرو الداني، تحقيق غانم قدوري الحمد، مركز المخطوطات والتراث والوثائق بالكويت'});
  add('si-names',{item:'alfirdwsiy2018_gmail_301_201809',off:-1,last:766,name:'أسماء سور القرآن وفضائلها',ed:'منيرة محمد ناصر الدوسري، دار ابن الجوزي'});
  [['01_81578',501],['02_81579',502],['03_81580',527]].forEach(([f,n],i)=>add('si-mq'+(i+1),{item:'0081578/'+f,v:i+1,off:-1,last:n,name:'مصاعد النظر للإشراف على مقاصد السور',ed:'برهان الدين البقاعي، تحقيق عبد السميع محمد أحمد حسنين، مكتبة المعارف بالرياض'}));
  add('si-fd1',{item:'20250926_20250926_1233',v:1,off:-1,last:375,name:'موسوعة فضائل سور وآيات القرآن، القسم الصحيح',ed:'محمد بن رزق بن طرهوني'}); add('si-fd2',Object.assign({},B['si-fd1'],{v:2,off:376,last:525}));
  add('si-wahidi',{item:'asbab_nozol',off:-1,last:480,name:'أسباب النزول',ed:'الواحدي، تحقيق عصام الحميدان'}); return B; }
const J={}, json=u=>J[u]||(J[u]=fetch(u).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e=>{ delete J[u]; throw e; }));

// ---------- سطر من نص الكتاب: أقرب جمله إلى السؤال، بلفظه ----------
const plain=t=>String(t||'').replace(/^\s*تسمية السورة[\s\S]*(?:\[\s*التفسير\s*\]|\n\s*•[^\n]*\n)/,' ').replace(/\[\[[\s\S]*?\]\]/g,'').replace(/\(p-[^)]*\)/g,'').replace(/^\s*\{?\(?[\d\u0660-\u0669\s:ـ–-]+\)?\}?\s*/,'').replace(/\*/g,' ').replace(/[ \t]+/g,' ').trim();
const sent=t=>{ const out=[]; for(const p of t.split(/\n+/)) for(const x of p.split(/(?<=[.؟!؛])\s+/)) if(x.trim()) out.push(x.trim()); return out; };
const foldT=x=>root.Adawat._.mfold(x);
function pick(t,words,max,must){ const S=sent(plain(t)); if(!S.length) return ''; const Q=[...new Set((words||[]).map(w=>core().stem(fold(w))).filter(x=>x.length>2))]; let b=-1, bs=-1;
  S.forEach((x,i)=>{ if(must&&!must.test(foldT(x))) return; const W=new Set(foldT(x).split(' ').map(core().stem)); let n=0; for(const q of Q) if(W.has(q)) n++; n=n*10-i*.2; if(n>bs||b<0){ bs=n; b=i; } }); if(b<0) return '';
  if(!Q.length&&!must){ b=0; while(b<S.length-1&&/^(?:تفسير )?(?:سوره|وهي|بسم|مكيه|مدنيه)/.test(foldT(S[b]))&&S[b].length<90) b++; }
  let i=b, j=b, o=S[b]; if(must) while(i>0&&(S[i-1].length+o.length<max*.8)&&(/^(?:ف|ثم|و)/.test(fold(S[i]))||S[i].length<60)){ i--; o=S[i]+' '+o; } while(j+1<S.length&&o.length+S[j+1].length<max) o+=' '+S[++j];
  const h=i>0?'… ':''; if(o.length>max+60){ if(must){ const p=fold(o).search(must); if(p>max*.7){ const z=o.slice(Math.max(0,Math.floor(o.length*p/fold(o).length)-max*.6)).replace(/^\S*\s/,''); return '… '+cut(z,max); } } o=cut(o,max); return h+o; } return h+o+(j<S.length-1&&!/[.؟!]$/.test(o)?' …':''); }

// ---------- أبواب السؤال ----------
const DOOR=[['word','الكلمة'],['tafsir','التفسير'],['asbab','النزول'],['qiraat','القراءات'],['waqf','الوقف'],['muta','المتشابه'],['tajwid','التجويد']];
const SDOOR=[['makki','النزول'],['adad','عدد الآي'],['asma','أسماؤها'],['maqsad','المقصد'],['fadl','فضلها'],['order','ترتيبها']];
const SAY='هذا نص الكتب نفسها، ولا يؤلف البرنامج جوابًا.';
let ST=null, seq=0, H=null;   // ST: السؤال كما فُهم؛ H: نافذة البحث التي نعرض فيها

const card=(t,by,acts,cls)=>'<div class="sxc"><div class="sxt'+(cls?' '+cls:'')+'">'+t+'</div>'+(by||acts?'<div class="sxb"><span>'+(by||'')+'</span>'+(acts||'')+'</div>':'')+'</div>';
let ACT=[]; const act=(label,fn)=>{ ACT.push(fn); return '<button type="button" data-sx="'+(ACT.length-1)+'">'+label+'</button>'; };
const PAGE='افتح صفحة الكتاب', opn=(slug,a)=>act(PAGE,()=>TafScan.at(slug,a.s,a.a)), msg=t=>'<div class="sxm">'+t+'</div>', off='<div class="sxm">تعذّر فتح الكتاب الآن. تأكد من الاتصال بالإنترنت، ثم أعد السؤال.</div>';
const panel=(a,w,tab)=>()=>{ if(!root.__mus) return; const k=a.s+':'+a.a; if(__mus.tab) __mus.tab(k,w==null?-1:w,tab); else __mus.openWord(k,w==null?-1:w); };
const T=(slug,a)=>Tafsir.find(slug,a.s,a.a).then(r=>r&&r.t?r:null);

const BUILD={
  async word(a,st){ const w=st.w; if(w==null) return BUILD.tafsir(a,st); const t=ayW(a)[w], G=await Gharib.forWord(a.s,a.a,t,a.u,w), L=[], seen=new Set(); for(const e of G.hits) if(!seen.has(e.b)&&!e.h){ seen.add(e.b); L.push(e); }
    let h=L.slice(0,3).map(e=>card('<span class="w">'+esc(e.t)+'</span>: '+esc(e.m),esc(e.name)+'، '+esc(e.author||''),TafScan.has('gh-'+e.b)?opn('gh-'+e.b,a):'')).join('');
    if(L.length<2){ const m=await T('ar-tafsir-muyassar',a).catch(()=>null); if(m) h+=(L.length?'':msg('لم تفردها كتب غريب القرآن بالشرح، وهذا تفسير آيتها:'))+card(esc(pick(m.t,[],260)),'التفسير الميسر',opn('ar-tafsir-muyassar',a)); }
    return h+'<div class="sxb">'+act('افتح لوحة الكلمة',panel(a,w,'mean'))+'</div>'; },
  async tafsir(a,st){ const W=(st.R.words||[]).concat(st.asked&&st.R.quote?st.R.quote.t.split(' '):[]).filter(x=>x.length>2), one=async(slug,n,m)=>{ const r=await T(slug,a).catch(()=>null); return r?card(esc(pick(r.t,W,m)),n,opn(slug,a)):''; };
    const sd=st.asked&&/ (?:ال)?سعدي /.test(' '+fold(st.R.q||'')+' '); const L=await Promise.all([one('ar-tafsir-muyassar','التفسير الميسر',300),one('ar-tafsir-as-saadi','تفسير السعدي',300)]); if(sd) L.reverse(); const h=L.join('');
    return (h||off)+'<div class="sxs">صفحتها في غير ذلك:</div><div class="sxk">'+act(sd?'الميسر':'السعدي',()=>TafScan.at(sd?'ar-tafsir-muyassar':'ar-tafsir-as-saadi',a.s,a.a)).replace('<button','<button class="sxalt" hidden')+[['ar-tafsir-ibn-kathir','ابن كثير'],['ar-tafsir-al-tabari','الطبري'],['ar-tafsir-al-baghawi','البغوي'],['ar-tafseer-al-qurtubi','القرطبي'],['ar-tafsir-al-mukhtasar','المختصر']].map(([s,n])=>act(n,()=>TafScan.at(s,a.s,a.a))).join('')+'</div>'; },
  async asbab(a,st){ books(); const M=/(?:^| )(?:و|ف)?(?:نزلت?|انزلت?)(?: \S+){0,4} (?:في|فيه|فيها|هذه|هذا)|سبب نزول|(?:^| )فنزلت?(?= |$)|(?:^| )فانزل الله|انزل الله (?:تعالي |عز وجل )?(?:هذه|فيه)/;
    const I=await json('data/asbab-idx.json?v=8').catch(()=>null), e=I&&I.E.find(x=>x[0]===a.s&&x[1]<=a.a&&a.a<=x[2]); let h='';
    if(e) h+=card('أورد الواحدي سبب نزولها'+(e[2]>e[1]?' مع ما يتصل بها ('+(e[2]===e[1]+1?'الآيتان '+AR(e[1])+'-':'الآيات '+AR(e[1])+' إلى ')+AR(e[2])+(C().hn(a.s,e[1])||C().hn(a.s,e[2]))+')':'')+'، وتجده بأسانيده وحكم المحقق عليه في صفحة كتابه.','أسباب النزول، الواحدي',act(PAGE,()=>TafScan.zoom('si-wahidi',e[3],[])));
    const B=[['tafsir-ibn-al-jawzi','زاد المسير، ابن الجوزي'],['ar-tafsir-al-baghawi','تفسير البغوي'],['ar-tafsir-ibn-kathir','تفسير ابن كثير']], R=await Promise.all(B.map(async([s,n])=>{ const r=await T(s,a).catch(()=>null); if(!r||r.from<a.a-3&&!e) return ''; const x=pick(r.t,st.R.words,300,M); return x?card(esc(x),n,opn(s,a)):''; }));
    const X=R.filter(Boolean); h+=X.slice(0,e?2:3).join(''); return h||msg('لم يذكرها الواحدي في «أسباب النزول»، ولم نجد نصًّا على سبب نزولها عندها في زاد المسير والبغوي وابن كثير. وقد تجد خبرها في تفسيرها:')+'<div class="sxb">'+opn('ar-tafsir-ibn-kathir',a).replace(PAGE,'صفحتها في ابن كثير')+act('تفسيرها',()=>go({kind:'tafsir'}))+'</div>'; },
  async qiraat(a,st){ const P=await __mus.pub(), w=st.w, r=P.pubReadings(a.s,a.a,w==null?{}:{w}), B=r.none||r.error?null:P.brief(r,esc); let L=B?B.farsh.concat(B.usul):[]; if(w==null&&st.asked&&st.r&&st.r[1]-st.r[0]<6){ const Z=[], seen=new Set(); for(let j=st.r[0];j<=st.r[1];j++){ const q=P.pubReadings(a.s,a.a,{w:j}), b=q.none||q.error?null:P.brief(q,esc); for(const x of b?b.farsh.concat(b.usul):[]) if(!seen.has(x)){ seen.add(x); Z.push(x); } } if(Z.length) L=Z; }
    if(w!=null&&!L.length&&st.asked){ const ai=C().ayat().indexOf(a), seen=new Set([w]); for(const x of [st.R.w].concat(st.R.words||[])) if(x) for(const o of core().wordAt(x)) if(o[0]===ai&&!seen.has(o[1])){ seen.add(o[1]); const q=P.pubReadings(a.s,a.a,{w:o[1]}), b=q.none||q.error?null:P.brief(q,esc); if(b) L=L.concat(b.farsh,b.usul); } } const n=w==null?5:4;
    const h=L.length?L.slice(0,n).map(x=>'<div class="sxr">'+x+'</div>').join('')+'<div class="sxs sxmore" data-n="'+(Math.max(0,L.length-n))+'" data-t="وبقي في الآية # من مواضع الخلاف في لوحتها."></div>':msg('لا خلاف بين القراء العشرة في هذ'+(w==null?'ه الآية':'ه الكلمة')+' من طريقي الشاطبية والدرة.');
    return '<div class="sxc">'+h+'<div class="sxb"><span>من طريقي الشاطبية والدرة</span>'+act('الأبيات وصفحة شرحها',panel(a,w,'qir'))+'</div></div>'; },
  async waqf(a,st){ await Wqf.load(); const W=ayW(a); let w=st.w2!=null?st.w2:st.w; if(st.asked&&st.R.quote&&st.R.w&&st.w!=null&&st.w2!=null){ const X=root.Adawat._.rasm, k=X(st.R.w); for(let j=st.w;j<=st.w2;j++) if(X(W[j])===k) w=j; } else if(st.asked&&st.w!=null&&st.w2>st.w){ const q=j=>Wqf.head(a.s,a.a,j), z=q(st.w2); if(!z||!z.p||/ناقص/.test(z.t)) for(let j=st.w2-1;j>=st.w;j--){ const y=q(j); if(y&&y.p&&!/ناقص/.test(y.t)){ w=j; break; } } } if(w==null){ const L=[]; W.forEach((x,j)=>{ if(!/[\u0621-\u064A]/.test(x)) return; const q=Wqf.head(a.s,a.a,j); if(q&&q.p&&j<W.length-1) L.push([j,q]); });
      return L.length?'<div class="sxs">المواضع التي ذكر العلماء الوقف عليها داخل الآية؛ اضغط على الموضع لترى قولهم وصفحته.</div>'+L.slice(0,7).map(([j,q])=>{ ACT.push(()=>go({w:j,w2:j})); return '<div class="sxr"><button type="button" class="sxl" data-sx="'+(ACT.length-1)+'"><span class="q">'+esc(W.slice(Math.max(0,j-2),j+1).join(' '))+'</span><span class="p">'+esc(q.t)+'</span></button></div>'; }).join('')+'<div class="sxs sxmore" data-n="'+(Math.max(0,L.length-7))+'" data-t="وبقي منها #، تجدها بالضغط على كلماتها في المصحف."></div>':msg('لم تذكر كتب الوقف الأربعة موضع وقف داخل هذه الآية، والوقف على رأسها سنة.'); }
    return '<div class="sxs">الوقف على «<span class="w">'+esc(W[w])+'</span>»</div><div data-wq="'+w+'"></div>'; },
  async muta(a,st){ const A=C().ayat(), M=root.Mutashabih, ai=A.indexOf(a); if(C().mutFind) C().mutFind(a); const fmt=own=>({word:x=>'<span class="'+x.c+'">'+esc(ayW(A[x.i])[x.w])+'</span>',mark:n=>AR(n),dots:'…',edge:t=>'<small>('+t+')</small>'});
    let L=[]; const row=(i,sd)=>'<button type="button" class="sxl" style="display:block" data-k="'+A[i].s+':'+A[i].a+'"><span class="p">'+esc(place(A[i]))+'</span><div class="mq">'+M.line(sd,i,fmt(i))+'</div></button>', slim=o=>{ const W=ayW(A[o[0]]), f=o[2]==null?0:Math.max(0,o[2]-4), e=o[1]>o[0]?W.length:Math.min(W.length,(o[3]==null?6:o[3])+6); return '<button type="button" class="sxl" style="display:block" data-k="'+A[o[0]].s+':'+A[o[0]].a+'"><span class="p">'+esc(place(A[o[0]]))+'</span><div class="mq">'+(f?'… ':'')+W.slice(f,e).map((x,j)=>o[2]!=null&&f+j>=o[2]&&(o[1]>o[0]||f+j<=o[3])?'<span class="df">'+esc(x)+'</span>':esc(x)).join(' ')+(e<W.length?' …':'')+'</div></button>'; };
    let h=''; const P=st.asked&&st.R.at.length>1&&st.R.at.length<=6?st.R.at:null;
    const B=st.asked&&st.R.both; if(B) h=[0,1].flatMap(k=>B.map(z=>z.at[k])).filter(Boolean).map(o=>'<div class="sxr">'+slim(o)+'</div>').join('')+'<div class="sxs sxmore" data-m="2" data-n="'+(B.some(z=>z.more)?1:0)+'" data-t="وهذه أمثلة، وبقية المواضع في بحث «اللفظ»."></div>';
    else if(P) h=P.slice(0,4).map(slim).map(x=>'<div class="sxr">'+x+'</div>').join('')+'<div class="sxs sxmore" data-n="'+(Math.max(0,P.length-4))+'" data-t="ومواضع أخرى عددها #، تصل إليها بسهمي الموضع في الأعلى."></div>';
    else { L=M.find(ai,-1,40).filter(r=>r.len>=3); if(st.w!=null&&st.w2!=null&&st.w2>st.w){ const z=L.filter(r=>r.here[0]<=st.w2&&r.here[1]>=st.w); if(z.length) L=z; } if(L.length){ const s0=M.around(ai,L[0].here[0],L[0].here[1],L[0].other,L[0].there[0],L[0].there[1],3); h=[row(ai,s0.here)].concat(L.slice(0,3).map(r=>row(r.other,M.around(ai,r.here[0],r.here[1],r.other,r.there[0],r.there[1],3).there))).map(x=>'<div class="sxr">'+x+'</div>').join('')+'<div class="sxs sxmore" data-n="'+(Math.max(0,L.length-3))+'" data-t="ومواضع أخرى تشبهها عددها # في لوحة الآية."></div>'; } else h=msg('لا يشبه لفظ هذه الآية موضع آخر بثلاث كلمات متتابعة فأكثر.'); }
    const N=[['nt-fath','فتح الرحمن'],['nt-kashf','كشف المعاني'],['nt-asrar','أسرار التكرار']], S=B?B.flatMap(z=>z.at.map(o=>A[o[0]])):P?P.map(o=>A[o[0]]):[a].concat(L.slice(0,6).map(r=>A[r.other])), F=(await Promise.all(N.map(async([k,n])=>{ for(const x of S){ try{ const r=await TafScan.data().then(()=>TafScan.find(k,x.s,x.a)); if(r&&!r.none&&!r.near) return [k,n,x]; }catch(e){} } return null; }))).filter(Boolean);
    return h+(F.length?'<div class="sxs">توجيه الفرق في صفحة الكتاب:</div><div class="sxk">'+F.map(([k,n,x])=>act(n,()=>TafScan.at(k,x.s,x.a))).join('')+'</div>':'<div class="sxb">'+act('افتح لوحة المتشابه',panel(a,null,'mut'))+'</div>'); },
  async tajwid(a,st){ let h='', hit=0; const u=st.R.rule; if(a&&st.w!=null&&__mus.rules){ const key=x=>String(x).replace(/[\u064B-\u0652]/g,'').replace(/(?:^| )ال/g,' ').replace(/[^\u0621-\u064A ]/g,'').trim().split(' ')[0].replace(/^مد$/,''), k0=u?key(u[1].replace('المد ','')):'', near=x=>k0&&k0.length>2&&key(x.name.replace('المد ','')).slice(0,4)===k0.slice(0,4)?0:1; const L=__mus.rules(a,st.w).filter((x,i,Z)=>Z.findIndex(y=>y.name===x.name)===i); L.sort((x,y)=>near(x)-near(y)); hit=L.some(x=>!near(x)&&x.verse); h='<div class="sxs">أحكام «<span class="w">'+esc(ayW(a)[st.w])+'</span>»</div>'+(L.length?L.slice(0,u?2:4).map(x=>card('<b>'+esc(x.name)+'</b>'+(x.verse?'<br>'+esc(x.verse[0]):''),x.verse?esc(x.verse[1]):'',x.verse?act('شرح البيت',()=>sharh('tuhfa jazariyya',x.verse[0])):'')).join(''):msg('ليس في هذه الكلمة حكم خاص غير المخارج والصفات.')); }
    else if(a&&!u){ const D=C().D(), M=new Map(); ayW(a).forEach((x,j)=>{ if(__mus.rules) for(const r of __mus.rules(a,j)) if(r.verse){ if(!M.has(r.name)) M.set(r.name,[]); M.get(r.name).push([x,j]); } }); h=[...M].slice(0,7).map(([n,L])=>{ ACT.push(()=>go({w:L[0][1]})); return '<button type="button" class="sxl" data-sx="'+(ACT.length-1)+'"><span class="q">'+L.slice(0,4).map(x=>esc(x[0])).join('، ')+'</span><span class="p">'+esc(n)+'</span></button>'; }).join('')||msg('اضغط على الكلمة في المصحف لترى أحكامها.'); if(h) h='<div class="sxs">أحكام التجويد في الآية؛ اضغط على الحكم لترى بيته وشرحه.</div>'+h; }
    if(u) h=st.R.quote||st.R.w?(hit?h:(await bayts(u[0]==='idgham'?core().RULES.find(x=>x[0]==='mithl'):u,st.R.matn))+h):(await bayts(u,st.R.matn))+h; return h; }
};
const EXTRA={ikhfa:{jazariyya:[68],shatibiyya:[290]},iqlab:{jazariyya:[68],shatibiyya:[290]},izhar:{jazariyya:[66],shatibiyya:[289]},idgham:{jazariyya:[66,67],shatibiyya:[286,287]},nunS:{jazariyya:[65],shatibiyya:[286]},lazim:{jazariyya:[70],shatibiyya:[176]},muttasil:{jazariyya:[71],shatibiyya:[168]},munfasil:{jazariyya:[72],shatibiyya:[169]},aarid:{jazariyya:[72],shatibiyya:[176]},badal:{shatibiyya:[171]},shadd:{jazariyya:[62]},mimS:{jazariyya:[62,63,64]},ikhfaM:{jazariyya:[62,63]},izharM:{jazariyya:[64]},madd:{jazariyya:[69],shatibiyya:[168]},ra:{shatibiyya:[343]},mithl:{jazariyya:[50]}};
const MN2={tuhfa:'تحفة الأطفال، الجمزوري',jazariyya:'المقدمة الجزرية، ابن الجزري',shatibiyya:'الشاطبية',durrah:'الدرة المضية',tayyiba:'طيبة النشر'};
async function bayts(u,matn){ const own=u[3], ex=EXTRA[u[0]]||{}; let k=matn&&(own[matn]||ex[matn])?matn:Object.keys(own)[0], no=(own[k]||ex[k]), h=''; if(matn&&k!==matn) h='<div class="sxs">لم يحدد البرنامج لهذا الحكم بيتًا في '+MN2[matn]+'، وهذا بيته في غيرها.</div>';
  const M=await json('data/mutun/'+k+'.json?v=7'), B=M.chapters.flatMap(c=>c.b); return '<div class="sxs"><b>'+esc(u[1])+'</b></div>'+h+card(no.slice(0,3).map(n=>B[n-1]?esc(B[n-1][0])+' … '+esc(B[n-1][1]):'').filter(Boolean).join('<br>'),MN2[k],act('صفحة شرحه',()=>sharh(k,'',no[0])),'v'); }
async function sharh(k,q,n){ const r=await TafScan.sharh(k,q,n||'').catch(()=>null); if(r) TafScan.zoom(r.slug,r.pieces[0][0],r.pieces.filter(p=>!p[5])); else root.Adawat.toast('لم نجد صفحة الشرح الآن. تأكد من الاتصال بالإنترنت.'); }

const SCH=['المدني الأول','المدني الأخير','المكي','الكوفي','البصري','الشامي'];
async function sura(kind,s){ const B=books(), I=await json('data/sura-ilm.json?v=3'), r=I[s-1]; let wn=0; const z=(k,p)=>{ if(wn++<4&&TafScan.warm) TafScan.warm(k,p+B[k].off,2); return ()=>TafScan.zoom(k,p+B[k].off,[]); },   /* (the first pages these lead to are made ready beforehand) */ dani=p=>['البيان في عدّ آي القرآن، الداني',act(PAGE,z('si-dani',p))];
  const pg=(k,p,t,by)=>'<div class="sxs">'+t+'</div><div class="sxg" data-pgk="'+k+'" data-pgl="'+(p+B[k].off)+'"></div><div class="sxb"><span>'+by+'</span>'+act(PAGE,z(k,p))+'</div>';
  if(kind==='makki') return card('<b>'+esc(r.nz)+'</b>',...dani(r.ds));
  if(kind==='order') return card(r.o?'ترتيبها في النزول <b>'+AR(r.o)+'</b> من ١١٣ في رواية جابر بن زيد التي ساقها الداني.':'لم تُذكر الفاتحة في رواية جابر بن زيد التي ساقها الداني.',...dani(135));
  if(kind==='adad') return card('<b>'+ayT(r.c[3])+'</b> في عدّ الكوفيين، وهو المعمول به في رواية حفص.','','')+'<div class="six">'+r.c.map((n,i)=>'<div><b>'+AR(n)+'</b>'+SCH[i]+'</div>').join('')+'</div>'+card(r.d.length?'اختلف أهل العدد في '+(r.d.length===1?'موضع واحد':r.d.length===2?'موضعين':AR(r.d.length)+(r.d.length<=10?' مواضع':' موضعًا'))+' منها.':'اتفق أهل العدد على مواضع رؤوس آيها.',...dani(r.ds));
  if(kind==='asma') return (r.nm.length?'<div class="sxs">أسماؤها الأخرى؛ اضغط على الاسم لترى دليله ودرجته في صفحة الكتاب.</div><div class="sxk">'+r.nm.slice(0,24).map(x=>act(esc(x[0]),z('si-names',x[1]))).join('')+'</div>':msg('لم يذكر لها الكتاب اسمًا آخر في فهرسه.'))+'<div class="sxb"><span>أسماء سور القرآن وفضائلها، منيرة الدوسري</span>'+act('سبب تسميتها',z('si-names',r.np))+'</div>';
  if(kind==='maqsad') return pg('si-mq'+r.mq[0],r.mq[1],'مقصودها عند البقاعي، تحت عنوان «مقصودها» في هذه الصفحة:','مصاعد النظر، البقاعي');
  return pg('si-fd'+r.fd[0],r.fd[1],'ما صحّ في فضلها وتخريجه، يبدأ من هذه الصفحة:','موسوعة فضائل سور وآيات القرآن، الطرهوني'); }

// ---------- موضوع: مواضعه في المصحف ----------
const line=(a,b)=>{ ACT.push(()=>go({i:C().ayat().indexOf(a),w:null,w2:null,kind:'tafsir',R:Object.assign({},ST.R,{at:[],words:[]}),asked:0,from:ST})); return '<button type="button" class="sxl" data-sx="'+(ACT.length-1)+'"><span class="q">'+esc(cut(a.u,70))+'</span><span class="p">'+esc(b&&b.a>a.a?'سورة '+C().D().names[a.s-1]+' '+AR(C().num(a,0))+' إلى '+AR(C().num(b)):'سورة '+C().D().names[a.s-1]+' '+(C().bism(a)?'البسملة':AR(C().num(a))))+'</span></button>'; };
async function topic(R,live){ const A=C().ayat(), c=core(), S=c.subject(R.q), L=[]; const has=i=>L.some(x=>A[x[0]].s===A[i].s&&i>=x[0]-2&&i<=x[1]+2); if(R.at&&R.at.length&&R.sure) R.at.slice(0,2).forEach(o=>L.push([o[0],o[1]])); if(S) for(const o of S.at) if(!has(o[0])) L.push(o);
  let near=0; if(!S||S.cov<1){ const X=root.Adawat._; let M=null; const box=$('sxB'); if(box&&!L.length) box.innerHTML=msg('جارٍ تجهيز البحث في معاني الآيات، أول مرة فقط: <span id="sxM">٠</span> من ١١٤ سورة'); try{ if(!L.length||S.cov<.6) M=await X.meanLoad(n=>{ const e=$('sxM'); if(e) e.textContent=AR(n); }); }catch(e){ if(!L.length) return off; } if(!live()) return '';
    if(M){ if(!topic.docs){ const D=await json('data/mawdu.json?v=1').catch(()=>null), hd=i=>{ const L=D&&D.s[A[i].s-1]; if(!L) return ''; let t=''; for(const y of L){ if(y[0]>A[i].a) break; t=y[2]||''; } return X.mfold(t); }; topic.docs=i=>[[M.get(A[i].s+':'+A[i].a)||'',1],[X.mfold(A[i].u),1],[hd(i),1]]; } const docs=topic.docs; const Z=c.topic(R.all&&R.all.length?R.all:R.words||[],docs,{max:6}); for(const t of Z) if(t.cov>=(L.length?.75:.55)&&!has(t.i)&&L.length<6){ L.push([t.i,t.i]); if(t.cov<.8) near=1; } } }
  if(R.lost) L.length=0;
  if(!L.length&&topic.docs){ const Z=c.topic(R.all&&R.all.length?R.all:R.words||[],topic.docs,{max:3}).filter(t=>t.cov>=.3); if(Z.length) return msg('لم أجد في كتب البرنامج موضعًا يوافق سؤالك تمامًا، وهذه أقرب الآيات إلى ألفاظه:')+Z.map(t=>line(A[t.i],A[t.i])).join(''); }
  if(!L.length) return msg('لم أجد في كتب البرنامج موضعًا يوافق سؤالك. اذكر لفظًا من الآية، أو السورة ورقم الآية، أو اسأل بكلمة أوضح.')+'<div class="sxb">'+act('ابحث باللفظ',()=>{ H.b.mode('lafz'); H.run(); })+act('ابحث بالمعنى',()=>{ H.b.mode('mana'); H.run(); })+(root.Maraji?act('ابحث في المراجع',()=>{ H.b.mode('maraji'); H.run(); }):'')+'</div>';
  return '<div class="sxs">'+(near&&!S?'أقرب الآيات إلى سؤالك في كلام «التفسير الميسر»، وقد لا يكون فيها جوابه:':'من مواضعه في المصحف؛ اضغط على الموضع لتقرأ تفسيره من الكتب:')+'</div>'+L.slice(0,7).map(o=>line(A[o[0]],A[o[1]])).join(''); }

// ---------- الشاشة ----------
function go(o){ const back=ST; ST=Object.assign({},ST,o); if(o.from) ST.from=back; draw(); }
function fit(){ const x=$('sxW'); if(!x||!H||!H.d.open) return; const d=H.d, over=()=>d.scrollHeight-d.clientHeight>2; let n=7; x.style.setProperty('--ph','300px'); x.style.setProperty('--lc',n); x.querySelectorAll('.sxc[hidden],.sxr[hidden]').forEach(e=>e.hidden=false); const mo=x.querySelector('.sxmore'), more=()=>{ if(mo){ const k=+mo.dataset.n+x.querySelectorAll('.sxr[hidden]').length; mo.hidden=!k; if(k) mo.textContent=mo.dataset.t.replace('#',AR(k)); } }; more(); while(over()&&n>3) x.style.setProperty('--lc',--n); let p=300; while(over()&&p>120&&x.querySelector('.sxg')) x.style.setProperty('--ph',(p-=30)+'px'); const L=[...x.querySelectorAll('.sxc')]; for(let i=L.length-1;i>0&&over();i--) L[i].hidden=true; const Z=[...x.querySelectorAll('.sxr')]; for(let i=Z.length-1,m=+(mo&&mo.dataset.m)||1;i>=m&&over();i--){ Z[i].hidden=true; more(); } const al=x.querySelector('.sxalt'); if(al) al.hidden=!(L.length>1&&L[1].hidden); if(L.some(e=>e.hidden)) while(n<14&&!over()) x.style.setProperty('--lc',++n); if(over()&&n>2) x.style.setProperty('--lc',--n); if(over()&&n>2) x.style.setProperty('--lc',2); }
async function draw(){ const my=++seq, live=()=>my===seq&&H&&H.live(), st=ST, R=st.R, A=C().ayat(); ACT=[]; const box=H.R; const a=st.i!=null?A[st.i]:null, ayK=DOOR.some(x=>x[0]===st.kind), suK=SDOOR.some(x=>x[0]===st.kind); let h='';
  if(ayK&&a){ const W=ayW(a), P=R.at&&st.asked?R.at:[], f=st.w!=null&&st.w>8?st.w-4:0, N=P.length; h='<div class="sxp"><div class="sxa" data-k="'+a.s+':'+a.a+'"><b>'+esc(place(a))+'</b><div class="u">'+(f?'… ':'')+W.slice(f,f+30).map((x,j)=>st.w!=null&&f+j>=st.w&&f+j<=(st.w2==null?st.w:st.w2)?'<mark>'+esc(x)+'</mark>':esc(x)).join(' ')+(W.length>f+30?' …':'')+'</div></div>'
      +(N>1?'<div class="sxn">'+act('‹',()=>mv(-1)).replace('type="button"','type="button" aria-label="الموضع السابق"')+'<span>'+AR(st.p+1)+' من '+AR(N)+'</span>'+act('›',()=>mv(1)).replace('type="button"','type="button" aria-label="الموضع التالي"')+'</div>':st.from?'<div class="sxn">'+act('↩',()=>{ ST=st.from; draw(); }).replace('type="button"','type="button" aria-label="رجوع إلى المواضع"')+'</div>':'')+'</div>'
      +'<div class="sxk">'+DOOR.filter(x=>x[0]!=='word'||st.w!=null).map(([k,t])=>act(t,()=>go({kind:k})).replace('<button','<button aria-pressed="'+(k===st.kind)+'"')).join('')+'</div>'; }
  else if(suK&&R.s) h='<div class="sxp"><div class="sxa" data-k="'+R.s+':1"><b style="font-size:20px">سورة '+esc(C().D().names[R.s-1])+'</b></div></div><div class="sxk">'+SDOOR.map(([k,t])=>act(t,()=>go({kind:k})).replace('<button','<button aria-pressed="'+(k===st.kind)+'"')).join('')+'</div>';
  const n0=ACT.length; box.innerHTML='<div class="sx" id="sxW">'+h+'<div id="sxB"><div class="sxm">جارٍ الفتح…</div></div></div>'; fit(); let t='';
  try{ if(ayK&&(a||st.kind==='tajwid')) t=await BUILD[st.kind](a,st); else if(suK) t=await sura(st.kind,R.s); else t=await rest(st,live); }catch(e){ console.warn('sual',e); t=off; } if(!live()) return;
  const b=$('sxB'); if(!b) return; b.innerHTML=t+(/^(?:out|ask)$/.test(st.kind)||/sxl|sxc|sxg|data-wq/.test(t)===false?'':'<div class="sxs">'+(st.kind==='topic'||st.kind==='where'?'الاختيار والترتيب من البرنامج، والنص من المصحف والكتب.':SAY)+'</div>');
  const wq=b.querySelector('[data-wq]'); if(wq) Wqf.fill(wq,a,+wq.dataset.wq,ayW(a),(x=>x&&x.s===a.s?x:null)(A[st.i+1])).then(fit).catch(()=>{});
  const pg=b.querySelector('[data-pgk]'); if(pg) TafScan.page(pg,pg.dataset.pgk,+pg.dataset.pgl); fit(); [120,500].forEach(z=>setTimeout(()=>live()&&fit(),z)); }
function mv(d){ const P=ST.R.at, n=P.length, p=(ST.p+d+n)%n, o=P[p]; go({p,i:o[0],w:o[2]==null?null:o[2],w2:o[1]===o[0]?o[3]:null}); }
async function rest(st,live){ const R=st.R, A=C().ayat();
  if(st.kind==='out') return msg(R.out==='hadith'?'لا يحكم البرنامج على الأحاديث، ولا يجيب إلا من كتب القرآن وعلومه. راجع كتب التخريج أو أهل الحديث.':'هذا خارج كتب البرنامج، فهي في القرآن وعلومه وحدها: المعاني والتفسير وأسباب النزول والقراءات والوقف والتجويد والمتشابه.')+ready();
  if(st.kind==='ask') return msg(R.badA?'ليس في هذه السورة آية رقمها '+AR(R.badA)+'، وعدد آياتها '+AR(core().len[R.s])+C().hn(R.s,core().len[R.s])+'.':'لم يتبين لي الموضع الذي تسأل عنه. اذكر الكلمة أو جزءًا من الآية، أو السورة ورقم الآية.')+ready();
  if(st.kind==='order') return card('أول ما ذُكر في رواية جابر بن زيد: «اقرأ باسم ربك»، ثم «ن والقلم»، ثم «يا أيها المزمل». وترتيب السور كلها في هذه الصفحة.','البيان في عدّ آي القرآن، الداني',act(PAGE,()=>{ const B=books(); TafScan.zoom('si-dani',135+B['si-dani'].off,[]); }));
  if(st.kind==='where'){ const P=R.at, n=new Set(P.map(o=>o[0])).size, q=R.quote?R.quote.t:R.w; return '<div class="sxs">'+(P.length===1?'ورد في موضع واحد:':'ورد '+(P.length===2?'مرتين':AR(P.length)+(P.length%100>=3&&P.length%100<=10?' مرات':' مرة'))+(n<P.length?' في '+ayT(n):'')+(R.w&&!R.quote?'، بلفظه أو متصلًا بغيره':'')+':')+'</div>'+P.slice(0,6).map(o=>line(A[o[0]])).join('')+(P.length>1?'<div class="sxb">'+act('كل المواضع في البحث باللفظ',()=>{ H.q.value=q; H.b.mode('lafz'); H.run(); })+'</div>':''); }
  if(st.kind==='irab'||st.kind==='sarf'){ const o=R.at[0], a=A[o[0]], w=o[2]; return '<div class="sxp"><div class="sxa" data-k="'+a.s+':'+a.a+'"><b>'+esc(place(a))+'</b><div class="u">'+esc(cut(a.u,110))+'</div></div></div>'+msg(st.kind==='irab'?(root.Irab?'إعرابها في «الجدول في إعراب القرآن وصرفه» لمحمود صافي، في هذه الصفحة:':'في لوحة الكلمة صرفها ونوعها.'):'تجد جذر الكلمة وصرفها في لوحتها، ومشتقاتها في البحث بالجذر.')+'<div class="sxb">'+(st.kind==='irab'&&root.Irab?act(PAGE,async()=>{ const x=w!=null&&await Irab.word(a.s,a.a,w).catch(()=>null)||await Irab.find(a.s,a.a).catch(()=>null); if(x&&x.pieces) TafScan.zoom(x.slug,x.pieces[0][0],x.pieces); else root.Adawat.toast('لم نجد صفحة الإعراب الآن.'); }):'')+act('افتح لوحة الكلمة',panel(a,w==null?0:w,'mean'))+(w!=null?act('مشتقات جذرها',()=>{ H.q.value=R.w||ayW(a)[w].replace(HAR,''); H.b.mode('jidhr'); H.run(); }):'')+'</div>'; }
  return topic(R,live); }

// ---------- قبل السؤال: أسئلة جاهزة للآية، وآخر ما سُئل ----------
const RQ=[['ما معناها؟','tafsir'],['ما سبب نزولها؟','asbab'],['ما قراءاتها؟','qiraat'],['أين أقف فيها؟','waqf'],['ما الذي يشبهها؟','muta'],['ما أحكام تجويدها؟','tajwid']];
function here(){ if(H&&H.i!=null) return H.i; const s=C().sel&&C().sel(); if(s&&s.a>0) return C().ayat().indexOf(s); const L=C().ayahsOfPage?C().ayahsOfPage(C().page()):[]; const a=L.find(x=>x.a>0); return a?C().ayat().indexOf(a):-1; }
function ready(){ const i=here(); if(i<0) return ''; const a=C().ayat()[i]; return '<div class="sxh"><span>عن '+esc(place(a))+'</span></div><div class="sxk">'+RQ.map(([t,k])=>act(t,()=>{ ST={kind:k,i,w:null,w2:null,p:0,asked:0,R:{q:'',at:[],words:[]}}; draw(); })).join('')+'</div>'; }
const EX=['ما معنى كلمة «سجيل»؟','فيمن نزلت عبس وتولى؟','من قرأ مالك يوم الدين بغير ألف؟','ما بيت التحفة في الإقلاب؟'];
function home(){ ACT=[]; const L=last(), ask=q=>act(esc(q),()=>{ H.q.value=q; keep(q); H.run(); }); H.R.innerHTML='<div class="sx" id="sxW"><div class="sxs">اكتب سؤالك بكلامك، فصيحًا أو عاميًا. الجواب نص الكتب نفسها ومعه صفحة الكتاب، ولا يؤلف البرنامج جوابًا.</div>'+ready()
    +(L.length?'<div class="sxh"><span>آخر أسئلتك</span>'+act('امسحها',()=>{ try{ localStorage.removeItem(KEY); }catch(e){} home(); }).replace('<button','<button class="lnk"')+'</div><div class="sxq">'+L.slice(0,5).map(ask).join('')+'</div>':'<div class="sxh"><span>أمثلة</span></div><div class="sxq">'+EX.map(ask).join('')+'</div>')+'</div>'; fit(); }

function run(v,h){ css(); H=h; seq++; h.b.refit=fit; if(!h.R._sx){ h.R._sx=1; h.R.addEventListener('click',e=>{ const t=e.target.closest('[data-sx]'); if(!t||!h.R.contains(t)) return; e.stopPropagation(); e.preventDefault(); const f=ACT[+t.dataset.sx]; if(H&&H.q.value) keep(H.q.value); if(f) f(); },true); }
  if(!v){ home(); return; } const i=here(), a=i>=0?C().ayat()[i]:null, R=core().parse(v,{s:a?a.s:0,i:i>=0&&H.i!=null?i:null}); if(R.ctx==null&&!R.at.length&&i>=0&&/ (?:ال)?(?:ايه|ايات) (?:دي|هذه|ده)|(?:هذه|هذي|دي) (?:ال)?ايه /.test(' '+fold(v)+' ')) Object.assign(R,core().parse(v,{s:a.s,i}));
  const o=R.at&&R.at[0]; ST={R,kind:R.kind==='asbabS'?'asbab':R.kind==='bayt'?'tajwid':R.kind,i:o?o[0]:null,w:o&&o[2]!=null?o[2]:null,w2:o&&o[3]!=null&&o[1]===o[0]?o[3]:null,p:0,asked:1}; if(R.sakt||R.rule&&R.rule[0]==='sakt'&&o&&!R.rd.some(x=>/hamza|khalaf|khallad/.test(x[0]))) R.rule=core().RULES.find(x=>x[0]==='saktH')||R.rule;
  if(R.quote&&R.w&&o&&/^(?:word|waqf|tajwid|qiraat)$/.test(ST.kind)) for(const y of R.at){ const m=core().wordIn(R.w,y[0],y[1]); if(m) y[2]=y[3]=m[1]; } if(o&&o[1]===o[0]&&o[2]!=null){ ST.w=o[2]; ST.w2=o[3]; } if(ST.kind==='waqf'&&!R.w&&/ (?:اين|فين) .{0,8}قف /.test(' '+fold(v)+' ')) ST.w=ST.w2=null;
  if(R.kind==='asbabS'){ ST.i=core().at(R.s,1); R.at=[]; } if(ST.kind==='qiraat'&&ST.w2!=null&&ST.w2>ST.w){ ST.r=[ST.w,ST.w2]; ST.w=null; } if(ST.kind==='order'&&R.s===0) ST.kind='order'; draw(); }
/* a question typed in the box that looks for wording: only when it is plainly a question */
function isQ(v,any){ if(!C()||!C().ayat||!C().ayat()||String(v).trim().split(/\s+/).length<3) return false; const F=' '+fold(v).replace(/[^\u0621-\u064A ]/g,' ').replace(/\s+/g,' ')+' '; if(!any&&!/ (?:ما|ماذا|من|مين|فيمن|بماذا|ايه|ليه|لماذا|كيف|ازاي|هل|اين|فين|متي|امتي|كم|كام|يعني|معني|تفسير|سبب|حكم|فسر|اشرح|الفرق|فضل|ايات) /.test(F)) return false; const R=core().parse(v,{}); return R.kind&&R.kind!=='ask'&&!(R.quote&&R.quote.t.split(' ').length===v.trim().split(/\s+/).length); }
root.Sual={run,isQ,keep,parse:v=>core().parse(v,{}),_:{core,state:()=>ST,fit,pick}};
})(typeof window!=='undefined'?window:globalThis);
