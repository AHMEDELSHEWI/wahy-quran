// tafscan.js: the tafsir books as the printed, edited edition's own scanned pages (his rule «الطبعة المصورة المحققة»), used by the
// word panel (tafsir.js) and the encyclopedia (mawsua.html) alike. The pages stay on archive.org and are kept on the phone once seen.
// A book that prints the mushaf page with its tafsir beside it shows that page; any other book shows only the passage of the ayah,
// cut out of its pages on the device (cutter.js), and a tap opens the whole page with the pages before and after it.
(function(){
  'use strict';
  const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const VOLS_BG=[[359,-1],[317,-1],[381,-1],[398,-1],[433,-1],[427,-1],[459,-1],[655,-1]];
  const VOLS_TB=[742,765,774,722,742,744,742,768,700,693,720,671,763,693,665,662,701,666,675,684,623,687,625,764].map(n=>[n,-1]);
  const VOLS_ZM=[515,441,374,369,560,560,543,556,498,459,482,510,434,394].map(n=>[n+1,0]);   // to the last page of the text itself, before each volume's table of ayat
  const VOLS_QT=[493,511,495,509,498,517,504,512,511,519,481,473,536,459,502,504,500,522,554,513,519,586].map(n=>[n,-1]);
  const VOLS_IK=[[551,-1],[531,-1],[484,-1],[404,-1],[434,-1],[510,-1],[498,-1],[482,-1],[463,-1],[534,-1],[390,-1],[369,-1],[568,-1],[538,-1],[392,-1]];
  const VOLS_AD=[545,617,797,907,960,807,946].map(n=>[n,-1]);
  const VOLS_WS=[675,392,422,360,472,444,602,597,355,450,367,374,355,487,554].map(n=>[n,-1]);
  const ALLS=Array.from({length:114},(_,i)=>i+1);
  const SCANS={
    'ar-tafsir-muyassar':{item:'ozkorallh_20181029_2134',br:['ia803101','ia903101'],dir:'/18/items/ozkorallh_20181029_2134',stem:'ar_tafseer_meesr_b',off:-1,last:604,name:'التفسير الميسر',ed:'نخبة من العلماء، طبعة مجمع الملك فهد لطباعة المصحف الشريف، بهامش مصحف المدينة'},
    'ar-tafsir-al-mukhtasar':{item:'tafseer_201605',br:['ia800807','ia600807'],dir:'/7/items/tafseer_201605',stem:'tafseer',off:-1,last:604,name:'المختصر في التفسير',ed:'مركز تفسير للدراسات القرآنية، الطبعة الثانية، بهامش مصحف المدينة'},
    // a book in several volumes: data/ibnkathir-idx.json gives, per surah, [first ayah of each passage, volume, leaf of the scan]
    // (found by ik-builder.html from the archive's own OCR of the 15 volumes and the open text of Ibn Kathir)
    'ar-tafsir-ibn-kathir':{item:'tkather13_202512',br:['ia800401'],sub:'تفسير ابن كثير - ط أولاد الشيخ',dir:'/28/items/tkather13_202512/تفسير ابن كثير - ط أولاد الشيخ',
      vols:VOLS_IK,vstem:v=>'tkather'+String(v).padStart(2,'0'),ik:'data/ibnkathir-idx.json?v=6',vend:{1:547,2:527,3:480,4:401,5:430,6:507,7:491,8:478,9:461,10:530,11:387,12:367,13:565,14:531}/* the last leaf of the text in a volume whose own last passage is not followed by another: after it stand the tables */,cut:1,vocab:'ar-tafsir-ibn-kathir',oh:1,lead:1,tall:1,fgap:1,ctop:1,notes:1,wnotes:1,span:20,head:215,
      name:'تفسير القرآن العظيم (تفسير ابن كثير)',ed:'طبعة أولاد الشيخ للتراث، محققة مع تخريج الأحاديث والآثار والحكم عليها'},
    // al-Baghawi, Dar Tayba edition: data/baghawi-idx.json made the same way by ik-builder.html?book=bg (85% of passages found)
    'ar-tafsir-al-baghawi':{item:'quran-tafsir-baghawi-pdf',br:['ia800809','ia600809'],dir:'/6/items/quran-tafsir-baghawi-pdf',
      vols:VOLS_BG,vstem:v=>'tafsir-baghawi-'+String(v).padStart(2,'0'),ik:'data/baghawi-idx.json?v=4',vend:{1:358,2:316,3:380,4:397,5:432,6:426,7:458,8:600},cut:1,vocab:'ar-tafsir-al-baghawi',oh:1,onecol:1,qfirst:1,lead:1,fgap:1,ctop:1,notes:1,span:20,head:275,
      name:'معالم التنزيل (تفسير البغوي)',ed:'تحقيق محمد عبد الله النمر وعثمان جمعة ضميرية وسليمان مسلم الحرش، دار طيبة'},
    // al-Tabari, Hajr edition ed. al-Turki (archive.org item elshandawily14829): data/tabari-idx.json by ik-builder.html?book=tb
    'ar-tafsir-al-tabari':{item:'elshandawily14829',br:['ia801600','ia601600'],dir:'/5/items/elshandawily14829',
      vols:VOLS_TB,vstem:v=>'جامع البيان عن تأويل آي القرآن تفسير الطبري المحقق عبد الله بن عبد المحسن التركي الجزء '+v+' ',ik:'data/tabari-idx.json?v=6',cut:1,vocab:'ar-tafsir-al-tabari',oh:1,onecol:1,hq:1,fpitch:1,lead:1,fgap:1,ctop:1,notes:1,span:30,head:200,
      name:'جامع البيان عن تأويل آي القرآن (تفسير الطبري)',ed:'تحقيق عبد الله بن عبد المحسن التركي، دار هجر'},
    // al-Qurtubi, al-Risala edition ed. al-Turki (archive.org item quran-tafsir-qurtubi-pdf): data/qurtubi-idx.json by ik-builder.html?book=qt
    'ar-tafseer-al-qurtubi':{item:'quran-tafsir-qurtubi-pdf',br:['ia903105','ia803105'],dir:'/14/items/quran-tafsir-qurtubi-pdf',
      vols:VOLS_QT,vstem:v=>'tafsir-qurtubi-'+String(v).padStart(2,'0'),ik:'data/qurtubi-idx.json?v=8',al:1,qup:1,oh:1,pns:{18:{2:5,3:6}},vend:{1:489,2:505,3:490,4:504,5:491,6:512,7:498,8:511,9:503,10:518,11:474,12:464,13:529,14:453,15:496,16:497,17:492,18:515,19:545,20:507,21:517,22:583},cut:1,vocab:'ar-tafseer-al-qurtubi',onecol:1,lead:1,fgap:1,ctop:1,notes:1,wnotes:1,span:30,head:235,
      name:'الجامع لأحكام القرآن (تفسير القرطبي)',ed:'تحقيق عبد الله بن عبد المحسن التركي، مؤسسة الرسالة'},
    // al-Jalalayn ed. Qabawa beside the mushaf page (archive.org item quran-tafsir-jalalayn-pdf): one page for each page of the mushaf, but the tafsir of an
    // ayah may stand on the page before or after its own; data/jalalayn-idx.json gives, per surah, [from ayah, how many pages off] (from ik-builder.html?book=jl)
    'ar-tafsir-al-jalalayn':{item:'quran-tafsir-jalalayn-pdf',br:['ia801404','ia601404'],dir:'/13/items/quran-tafsir-jalalayn-pdf',stem:'tafsir-jalalayn-tafsir',off:0,last:604,dl:'data/jalalayn-idx.json?v=1',
      name:'تفسير الجلالين',ed:'تحقيق فخر الدين قباوة، بعناية ماهر أديب حبوش، دار اللباب، بهامش المصحف'},
    // al-Wasit by Tantawi, Dar al-Ma'arif (archive.org item 01-34867): data/wasit-idx.json by ik-builder.html?book=ws (95% of passages found)
    'ar-tafsir-al-wasit':{item:'01-34867',br:['ia802809','ia902809'],dir:'/31/items/01-34867',
      vols:VOLS_WS,vstem:v=>String(v).padStart(2,'0')+'_'+(34866+v),ik:'data/wasit-idx.json?v=3',al:1,blk:1,vend:{1:662,2:383,3:413,4:354,5:463,6:434,7:580,8:589,9:349,10:443,11:359,12:366,13:353,14:485,15:550},cut:1,vocab:'ar-tafsir-al-wasit',onecol:1,lead:1,fgap:1,ctop:1,notes:1,wnotes:1,span:20,head:235,
      name:'التفسير الوسيط للقرآن الكريم',ed:'محمد سيد طنطاوي، دار المعارف'},
    // Adwa' al-Bayan, Dar Ata'at al-Ilm / Ibn Hazm (archive.org item adwaa_bayan): the author's own seven volumes, to the end of al-Mujadala; data/adwa-idx.json by ik-builder.html?book=ad
    'adwa-al-bayan':{item:'adwaa_bayan',br:['ia801404','ia601404'],dir:'/29/items/adwaa_bayan',
      vols:VOLS_AD,vstem:v=>'adwaa_'+v,ik:'data/adwa-idx.json?v=7',al:1,vend:{1:512,2:579,3:749,4:870,5:911,6:760,7:885},cut:1,vocab:'adwa-al-bayan',oh:1,tp:2,sparse:1,lastS:58,lastT:'وقف المؤلف رحمه الله في تفسيره عند آخر سورة المجادلة، فلا صفحات لهذه السورة في الكتاب. اختر تفسيرًا آخر.',onecol:1,lead:1,fgap:1,ctop:1,notes:1,wnotes:1,span:30,head:235,
      name:'أضواء البيان في إيضاح القرآن بالقرآن',ed:'محمد الأمين الشنقيطي، بإشراف بكر بن عبد الله أبو زيد، دار عطاءات العلم ودار ابن حزم'},
    // Zad al-Masir by Ibn al-Jawzi, Qatar's Ministry of Awqaf and al-Dar al-Shamiyya 2021 (archive.org item 8_20240822_20240822_2324): data/zad-idx.json by ik-builder.html?book=zm; every surah opens at the head of a page
    'tafsir-ibn-al-jawzi':{item:'8_20240822_20240822_2324',br:['ia801901','ia601901'],dir:'/16/items/8_20240822_20240822_2324',
      vols:VOLS_ZM,vstem:v=>'زاد المسير في علم التفسير '+v,ik:'data/zad-idx.json?v=2',al:1,cut:1,vocab:'tafsir-ibn-al-jawzi',nofst:1,htop:660,ttop:700,cw:2960,tend:1,onecol:1,lead:1,fgap:1,ctop:1,notes:1,wnotes:1,span:30,head:235,
      name:'زاد المسير في علم التفسير',ed:'ابن الجوزي، تحقيق مجموعة من الباحثين، وزارة الأوقاف والشؤون الإسلامية بدولة قطر والدار الشامية، الطبعة الأولى ١٤٤٣هـ'},
    // Bada'i' al-Tafsir, the tafsir of Ibn al-Qayyim gathered from his books (archive.org item BEDIUETTEFSR02…): data/ibnqayyim-idx.json by ik-builder.html?book=iq&hd=1, from the book's own headings
    // Ibn Uthaymin: each surah printed is an item of its own on the archive (73 items NN.0_20210520…): data/uthaymin-idx.json by ik-builder.html?book=ut
    'tafsir-ibn-uthaymeen':{item:'',br:[],dir:'',vj:'data/uthaymin-vols.json?v=2',vols:[],vstem:()=>'',ik:'data/uthaymin-idx.json?v=5',al:1,nopg:1,cut:1,vocab:'tafsir-ibn-uthaymeen',onecol:1,lead:1,fgap:1,pys:[2,3,4,5,6,18,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43],/* (these surahs' passages were cut beforehand from the pages' own pictures, whole pages with their notes) */ctop:1,notes:1,wnotes:1,span:60,head:235,
      gapT:'لا نجد لتفسير الشيخ ابن عثيمين لهذه السورة جزءًا مطبوعًا مصوَّرًا في الأرشيف العام. اختر تفسيرًا آخر.',
      ends:{6:53,43:45},endT:n=>'آخر ما فسّره الشيخ ابن عثيمين من هذه السورة في المطبوع هو الآية '+String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])+'. اختر تفسيرًا آخر.',
      name:'تفسير القرآن الكريم للشيخ ابن عثيمين',ed:'محمد بن صالح العثيمين'},
    // (not shown until its index is made) 
    'tafsir-ibn-al-qayyim':{item:'BEDIUETTEFSR02IbnQajjimElDewzijje',br:['ia803209','ia903209'],dir:'/27/items/BEDIUETTEFSR02IbnQajjimElDewzijje',
      vols:[[452,1],[460,-1],[470,-1]],vstem:v=>"BEDĀI'U ET-TEFSĪR   0"+v+'   -   Ibn Qajjim el-Džewzijje',ik:'data/ibnqayyim-idx.json?v=4',al:1,pick:1,sparse:1,cut:1,vocab:'tafsir-ibn-al-qayyim',onecol:1,fgap:1,ctop:1,notes:1,wnotes:1,nofst:1,py:1,ttop:520,tend:1,span:66,head:235,
      name:'بدائع التفسير الجامع لما فسّره الإمام ابن قيّم الجوزية',ed:'جمع يسري السيد محمد، راجعه صالح أحمد الشامي، دار ابن الجوزي'},
    // Sheikh Mustafa al-Adawi (his ask Dec 31 2026): his tafsir in question and answer on the whole Quran, 30 printed volumes, each a file of its own on the archive; his authentic abridgement of Ibn Kathir;
    // and his tafsir of juz Amma for the common reader. Their passages were cut beforehand from the pages' own pictures (quran-corrector/adawi); lb = the page's name as it is printed
    'tafsir-al-adawi':{item:'',br:[],dir:'',vj:'data/adawi-vols.json?v=1',vols:[],vstem:()=>'',ik:'data/adawi-idx.json?v=1',al:1,pick:1,sparse:1,cut:1,onecol:1,ctop:1,notes:1,wnotes:1,pys:ALLS,name:'التسهيل لتأويل التنزيل للشيخ مصطفى العدوي',ed:'مصطفى بن العدوي، التفسير في سؤال وجواب'},
    'adawi-ibn-kathir':{item:'20251217_20251217_1136',br:["ia601505","ia801505"],dir:'/12/items/20251217_20251217_1136',vols:[[1328,0]],vstem:()=>'مختصر صحيح تفسير ابن كثير-بالفهرس',ik:'data/adawi-ik-idx.json?v=1',al:1,pick:1,sparse:1,cut:1,onecol:1,ctop:1,notes:1,wnotes:1,pys:ALLS,lb:l=>l>616?'المجلد الثاني، صفحة '+AR(l-616):'المجلد الأول، صفحة '+AR(l),name:'مختصر صحيح تفسير ابن كثير للشيخ مصطفى العدوي',ed:'اختصار مصطفى بن العدوي'},
    'adawi-rabbaniyin':{item:'trAmma_201607',br:["ia600508","ia800508"],dir:'/1/items/trAmma_201607',vols:[[352,-1]],vstem:()=>'trAmma',solo:1,from:78,gapT:'هذا الكتاب في تفسير جزء عمّ وحده. اختر تفسيرًا آخر.',ik:'data/adawi-rb-idx.json?v=1',al:1,pick:1,sparse:1,cut:1,onecol:1,ctop:1,notes:1,wnotes:1,pys:ALLS,name:'تفسير الربانيين لعموم المؤمنين للشيخ مصطفى العدوي',ed:'مصطفى بن العدوي، جزء عمّ'},
    'ar-tafsir-as-saadi':{item:'krusalafysiar_gmail_20150224',br:['ia600107','ia800107'],dir:'/4/items/krusalafysiar_gmail_20150224',stem:'تيسير الكريم الرحمن طبعة مؤسسة الرسالة',off:-1,last:937,idx:'data/saadi-pages.json?v=2',cut:1,vocab:'ar-tafsir-as-saadi',head:270,name:'تيسير الكريم الرحمن في تفسير كلام المنان (تفسير السعدي)',ed:'تحقيق عبد الرحمن بن معلا اللويحق، مؤسسة الرسالة'}
    ,
    // a commentary on a poem: its index (data/sharh-*.json) gives, per bayt, the passage that explains it, already cut
    'sharh-taqrib':{item:'book-21273-1',br:['ia800406','ia600406'],dir:'/29/items/book-21273-1',stem:'BOOK_21273_1',off:-1,last:475,sharh:1,name:'تقريب المعاني في شرح حرز الأماني',short:'تقريب المعاني',ed:'سيد لاشين أبو الفرح وخالد بن محمد الحافظ العلمي، مكتبة دار الزمان، الطبعة الخامسة'},
    'sharh-ibnnazim':{item:'sherhaltiba_a56646ljezery',br:['ia600801','ia800801'],dir:'/13/items/sherhaltiba_a56646ljezery',stem:'sherhaltiba_aljezery',off:-1,last:344,sharh:1,name:'شرح طيبة النشر في القراءات العشر لابن الناظم',short:'شرح ابن الناظم',ed:'ضبطه وعلق عليه الشيخ أنس مهرة، دار الكتب العلمية'},
    'sharh-ghanim':{item:'alfirdwsiy2018_gmail_1928_201809',br:['ia902803','ia802803'],dir:'/28/items/alfirdwsiy2018_gmail_1928_201809',stem:'شرح المقدمة الجزرية غانم قدوري الحمد  كتاب   اقرا  اونلاين  1928',off:0,last:680,sharh:1,name:'شرح المقدمة الجزرية',short:'شرح المقدمة الجزرية',ed:'غانم قدوري الحمد، مركز الدراسات والمعلومات القرآنية بمعهد الإمام الشاطبي'},
    // al-Dani on the Khaqaniyya: the only known manuscript breaks off after the 31st bayt
    'sharh-dani':{item:'20240516_20240516_2139',br:['ia800103','ia600103'],dir:'/26/items/20240516_20240516_2139',stem:'شرح قصيدة ابي مزاحم-ابو عمرو الداني',off:-1,last:84,sharh:1,name:'شرح قصيدة أبي مزاحم الخاقاني',short:'شرح الداني',ed:'أبو عمرو الداني'},
    // the printed poem itself, opened whole from mutun.js
    'matn-salsabil':{item:'20210407_20210407_2143',br:['ia600708','ia800708'],dir:'/25/items/20210407_20210407_2143',stem:'متن السلسبيل الشافي',off:-29,last:46,sharh:1,name:'متن السلسبيل الشافي',short:'السلسبيل الشافي',ed:'عثمان بن سليمان مراد، تحقيق د. حامد بن خير الله سعيد'},
    // (al-Jamzuri's own commentary on his poem with al-Dabbaa's gloss: its file names are too long for the usual address, so its pages come by number; W = the scan's own width; tilt = how far a page was laid aslant on the scanner)
    'sharh-aqrab':{item:'20200310_20200310_1714',pg:1,W:2481,off:0,last:94,sharh:1,tilt:{45:-0.2,46:-0.4,47:0.5,48:-1.3,49:-1.6,50:0.2,51:-1.4,52:1.0,53:-1.6,54:0.6,55:-1.2,56:0.6,57:-0.4,58:0.6,60:-0.9,61:-0.2,62:-0.4,64:-1.1,65:-0.5,66:-0.3,67:0.5,68:-2.2,70:-1.3,71:-0.1,72:-1.3,73:-0.4,75:0.2,76:-1.5,77:-0.6,79:-0.2,80:-0.5,81:-0.9,82:0.1,83:-0.8,84:-0.3,85:-1.2,86:0.1,87:-0.7,88:0.1,89:-1.2,91:-0.4,92:-0.2},name:'أقرب الأقوال على فتح الأقفال شرح تحفة الأطفال',short:'فتح الأقفال مع أقرب الأقوال',ed:'سليمان الجمزوري، وحاشية علي محمد الضباع، تحقيق علي محمد توفيق النحاس، دار الماهر بالقرآن، الطبعة الثانية ١٤٣٦هـ'},
    // al-Sakhawi's poem on the look-alikes, with the editor's notes that write each place out: a piece holds one heading, its bayts and their notes
    'sharh-khatib':{item:'20231102_20231102_1739',br:['ia801803','ia601803'],dir:'/16/items/20231102_20231102_1739',stem:'شرح هداية المرتاب وغاية الحفاظ والطلاب - عبد القادر الخطيب',off:-1,last:192,sharh:1,name:'هداية المرتاب وغاية الحفاظ والطلاب في تبيين متشابه الكتاب للسخاوي',short:'هداية المرتاب',ed:'تحقيق عبد القادر الخطيب الحسني'},
    'sharh-zabidi':{item:'newi77_yahoo',br:['ia801908','ia601908'],dir:'/30/items/newi77_yahoo',stem:'الإيضاح شرح الإمام الزبيدي متن الدرة',off:-1,last:455,sharh:1,name:'الإيضاح على متن الدرة في القراءات الثلاث المتممة للعشر للزبيدي',short:'الإيضاح للزبيدي',ed:'حققه وعلق عليه عبد الرازق بن علي بن إبراهيم موسى، دار الضياء'}
  };
  // the books of the words' meanings (gharib.js gives their words; b = the book's number there): data/gharib-<b>.json, made by ik-builder.html?book=gh&gh=<b>&id=<item>&al=1, holds the
  // line where the ayah's words begin
  const GH=(b,o)=>{ SCANS['gh-'+b]=Object.assign({solo:1,vols:[[o.n,o.o==null?-1:o.o]],vstem:()=>o.st,ik:'data/gharib-'+b+'.json?v=20',al:1,cut:1,onecol:1,ctop:1,notes:1,span:4,head:200,gh:1},o); };
  // al-Siraj by al-Khudayri (King Saud University, 2nd ed. 1435): a table of ayah, word and meaning; Kalimat al-Quran by Makhluf (Dar Ibn Hazm, 1418), in colour
  GH(491,{item:'20210319_20210319_1458',br:['ia601805','ia801805'],dir:'/26/items/20210319_20210319_1458',st:'السراج في بيان غريب القرآن',n:350,o:-1,last:351,tab:[110,2770,630,4560,0,0,100,1],name:'السراج في بيان غريب القرآن',ed:'محمد بن عبد العزيز الخضيري، كرسي القرآن الكريم وعلومه بجامعة الملك سعود، الطبعة الثانية ١٤٣٥هـ'});
  GH(1424,{item:'bensaoud_gmail_1418',br:['ia801805','ia601805'],dir:'/9/items/bensaoud_gmail_1418',st:'كلمات القرآن.. تفسير وبيان - حسنين محمد مخلوف (1418) دار ابن حزم ، بالألوان',n:417,o:0,last:416,tab:[100,1850,505,2520,0,0,60,1],name:'كلمات القرآن تفسير وبيان',ed:'حسنين محمد مخلوف، دار ابن حزم، ١٤١٨هـ'});
  // Tadhkirat al-Arib by Ibn al-Jawzi (ed. Tariq Fathi al-Sayyid, Dar al-Kutub al-Ilmiyya) and al-Tibyan by Ibn al-Ha'im (ed. Dahi Abd al-Baqi, Dar al-Gharb al-Islami 2003), both with their notes
  GH(208,{item:'aakamel18_gmail_20190217_2033',br:['ia801604','ia601604'],dir:'/2/items/aakamel18_gmail_20190217_2033',st:'تذكرة الأريب في تفسير الغريب',n:480,o:-1,last:479,cw:3010,para:60,name:'تذكرة الأريب في تفسير الغريب',ed:'ابن الجوزي، تحقيق طارق فتحي السيد، دار الكتب العلمية'});
  GH(327,{item:'TMI0120',br:['ia800107','ia600107'],dir:'/16/items/TMI0120',st:'TMI0120',n:506,o:-1,last:505,cw:1010,para:40,pns:{1:Array.from({length:506},(_,l)=>l>177?l+3:0)},/* (two printed pages, 179 and 180, are missing from the scan) */rot:{78:2,86:3,87:2,166:1,209:2,215:2,224:2,239:1,288:2,310:1,360:2,361:2,382:2,385:2,386:2,387:2,390:2,392:2,393:2,395:2,396:2,397:2,400:2,407:2,409:2,410:2,411:2,415:2,416:2,419:2,421:3,425:2,426:2,428:2,433:2,439:2,443:2,447:2,448:2,449:2,451:2,455:2,459:2,461:2,463:2,464:2,469:2,476:2,477:2,479:2,480:2,481:2,485:2,486:2,487:2,490:2,491:2},name:'التبيان في تفسير غريب القرآن',ed:'ابن الهائم، تحقيق ضاحي عبد الباقي محمد، دار الغرب الإسلامي، الطبعة الأولى ٢٠٠٣م'});
  // which commentary each poem has, and its index
  // the printed books behind some of the notes of «وقفات وتدبر» (tadabbur.js): data/nt-<book>.json holds each ayah's own items, cut beforehand with the page's footnotes
  const NT=(b,o)=>{ SCANS['nt-'+b]=Object.assign({solo:1,vols:[[o.n,o.off]],vstem:()=>o.st,ik:'data/nt-'+b+'.json?v=9',al:1,sparse:1,pick:1,cut:1,onecol:1,notes:1,last:o.n-1-o.off,gh:1,tb:1},o); };
  NT('fath',{item:'1167Pdf',br:['ia600908','ia800908'],dir:'/24/items/1167Pdf',st:'1167  كتاب اقرا اونلاين    pdf  فتح الرحمن بكشف ما يلتبس في القرآن',n:646,off:8,name:'فتح الرحمن بكشف ما يلتبس في القرآن',ed:'زكريا الأنصاري، تحقيق محمد علي الصابوني، دار القرآن الكريم، ١٤٠٣هـ'});
  NT('kashf',{item:'20200903_20200903_1310',br:['ia903206','ia803206'],dir:'/15/items/20200903_20200903_1310',st:'كشف المعاني ابن جماعة',n:416,off:-1,last:383,name:'كشف المعاني في المتشابه من المثاني',ed:'بدر الدين ابن جماعة، تحقيق عبد الجواد خلف، جامعة الدراسات الإسلامية بكراتشي، ١٤١٠هـ'});
  NT('asrar',{item:'20240529_20240529_1045',br:['ia903200','ia803200'],dir:'/26/items/20240529_20240529_1045',st:'أسرار التكرار فى القرآن محمود بن حمزه الكرمانى',n:276,off:-1,last:258,name:'أسرار التكرار في القرآن',ed:'محمود بن حمزة الكرماني، تحقيق عبد القادر أحمد عطا، دار الفضيلة'});
  // al-Wahidi's «أسباب النزول» (asbab.js finds the pieces). Its scan is 3747 points wide: half of that is sharp enough here, and a quarter of the memory
  SCANS['asbab']={item:'asbab_nozol',br:['ia600803','ia800803'],dir:'/19/items/asbab_nozol',stem:'asnz',pg:1,head:400,half:1,low:1,off:-1,last:488,notes:1,wnotes:1,name:'أسباب النزول',ed:'الواحدي، تحقيق عصام الحميدان'};
  const SHARH={shatibiyya:{b:'sharh-taqrib',ix:'data/sharh-taqrib.json?v=3'},tayyiba:{b:'sharh-ibnnazim',ix:'data/sharh-tayyiba.json?v=4'},durrah:{b:'sharh-zabidi',ix:'data/sharh-durrah.json?v=4'},jazariyya:{b:'sharh-ghanim',ix:'data/sharh-jazariyya.json?v=2'},tuhfa:{b:'sharh-aqrab',ix:'data/sharh-tuhfa.json?v=1'},khaqaniyya:{b:'sharh-dani',ix:'data/sharh-khaqaniyya.json?v=2'},sakhawi:{b:'sharh-khatib',ix:'data/sharh-sakhawi.json?v=2',lb:'ضابط السخاوي من «هداية المرتاب»'}};

  // ---------- the text of the mushaf (its pages, the lengths of its surahs, its words) ----------
  let D=null, DP=null, IX=null, LEN=null, QW=null;
  function use(d){ if(d&&d.ayat&&d!==D){ D=d; IX={}; LEN={}; QW=null; d.ayat.forEach((x,i)=>{ IX[x.s+':'+x.a]=i; LEN[x.s]=Math.max(LEN[x.s]||0,x.a); }); } return D; }
  async function data(){ if(D) return D; if(!DP) DP=(window.Hafs?Hafs.load():fetch('data/hafs.json?v=3').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); })).catch(e=>{ DP=null; throw e; }); return use(await DP); }
  const suraLen=s=>LEN[s], ayText=(s,a)=>{ const x=D.ayat[IX[s+':'+a]]; return x&&x.u; };
  function pageOf(s,a){ const n=IX[s+':'+a]+1, P=D.pages; let p=1; while(p<604&&P[p+1]<=n) p++; return p; }
  function quranW(){ if(!QW){ QW=new Set(); for(const x of D.ayat) for(const w of Cutter.norm(x.u).split(' ')) QW.add(w); } return QW; }
  const IDX={}; function index(u){ if(!IDX[u]) IDX[u]=fetch(u).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e=>{ delete IDX[u]; throw e; }); return IDX[u]; }
  const keep=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }, kept=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } };
  // cuts kept by older versions are of no more use, and what could be saved is limited: they go
  try{ for(const k of Object.keys(localStorage)) if(/^mus\.cut/.test(k)&&!/^mus\.cut(79|58)\./.test(k)) localStorage.removeItem(k); localStorage.removeItem('mus.cut77.ar-tafsir-ibn-kathir#9.18:60'); }catch(e){}
  const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);

  // ---------- where the ayah's passage is, and its pieces ----------
  // al-Sa'di, printed in three columns: every passage opens with its own number, «﴿٢٣ ـ ٢٩﴾», and data/saadi-pages.json holds where each number stands, read beforehand from the pages' own pictures:
  // p = per surah [first ayah, leaf, column from the right, height], g = per leaf [how far it was laid aslant, the four edges of the columns from the right, each column's top, each column's foot].
  // A passage goes from its number to the next one, column by column, so it never begins in its middle
  async function one(slug,s,a){ const S=SCANS[slug], I=await index(S.idx); if(!I.p){ const L=I[s-1]||[], e=L.filter(x=>x[0]<=a).pop()||L[0]; return {slug,leaf:(e?e[1]:1)+S.off}; }   // (an older copy of the file, with page numbers only: the whole page)
    if(!S.tilt){ S.tilt={}; for(const l in I.g) if(I.g[l][0]) S.tilt[l]=-I.g[l][0]; }
    const L=I.p[s-1]; let k=0; for(let i=0;i<L.length;i++) if(L[i][0]<=a) k=i; const [f,l0,c0,y0]=L[k], n=L[k+1]||(I.p[s]||[])[0], P=[];
    for(let l=l0,c=c0,y=y0;;){ const G=I.g[l]; if(!G) break; const end=n&&n[1]===l&&n[2]===c, y1=end?n[3]:G[8+c]; if(y==null) y=G[5+c]; if(y1-y>30) P.push([l,G[c+2],y,G[c+1],y1]); if(end) break; y=null; if(++c>2){ c=0; l++; } if(n&&(l>n[1]||l===n[1]&&c>n[2])) break; }
    return P.length?{slug,from:f,to:L[k+1]?L[k+1][0]-1:suraLen(s),pieces:P,exact:1}:{slug,leaf:l0}; }
  // a book of several volumes: [first ayah of each passage, volume, leaf of the scan]
  function vol(slug,v){ const B=SCANS[slug], k=slug+'#'+v; if(!SCANS[k]) SCANS[k]=Object.assign({},B,{ik:null,v,stem:B.vstem(v),off:B.vols[v-1][1],last:B.vols[v-1][0]-1-B.vols[v-1][1],pn:B.pns&&B.pns[v]},B.vat?B.vat[v]:{}); return k; }
  // (a book whose every volume is an item of its own on the archive: [volume, item, servers, folder, file name, leaves, first page's shift])
  async function vats(B){ if(!B.vj||B.vat) return; const J=await index(B.vj), at={}, vs=[]; for(const x of J){ at[x[0]]={item:x[1],br:x[2].split('+'),dir:x[3],stem:x[4],s:x[7],vt:x[8],vn:x[9]}; vs[x[0]-1]=[x[5],x[6]]; } B.vols=vs; B.vat=at; }
  async function many(book,s,a,at){ const B=SCANS[book]; if(B.lastS&&s>B.lastS) return {none:B.lastT}; if(B.ends&&B.ends[s]&&a>B.ends[s]) return {none:B.endT(B.ends[s])}; await vats(B); const I=await index(B.ik), L=I[s-1]||[]; if(!L.length&&B.gapT){ const w=B.vat&&Object.keys(B.vat).find(v=>B.vat[v].s===s); return w?{slug:vol(book,+w),leaf:1,near:1}:{none:B.gapT}; } let k=-1; if(B.pick){ for(let i=0;i<L.length;i++) if(L[i][0]<=a&&a<=(L[i][4]||L[i][0])&&(k<0||L[i][0]>=L[k][0])) k=i; } else for(let i=0;i<L.length;i++){ if(L[i][0]<=a) k=i; else break; }
    // (a book that does not speak of every ayah: its own text tells whether it has words on this one, and which ayat share them)
    let ge=0;
    // (an index laid word by word along the book: each entry holds the passage's first line and its last ayah; an ayah in none of
    // them has no words in a book that is a selection, and in the others it stands within the passage before it)
    if(B.al&&k>=0&&(!B.sparse||a<=(L[k][4]||L[k][0]))) ge=B.sparse?(L[k][4]||L[k][0]):0;
    else if(B.pick) return null;
    else if(B.sparse){ const V=await Cutter._.vocab(B,s,quranW()), X=V.txt; if(!V.weak){ const x=X[a]; if(!x||!x.trim()) return null; let gs=a; while(X[gs-1]===x) gs--; ge=a; while(X[ge+1]===x) ge++;
        if(k<0||L[k][0]!==gs){ const E=L[k]||L[0]; return E?{slug:vol(book,E[1]),leaf:E[2],near:1}:null; } } }
    // (an ayah before the first one the index holds: the first page of the surah's own volume)
    if(k<0) return B.vj&&L.length?{slug:vol(book,L[0][1]),leaf:Math.min(L[0][2],2),near:1}:null;
    let [f,v,leaf]=L[k]; if(at) leaf=at[0]; const slug=vol(book,v), S=SCANS[slug]; let t=ge||(k+1<L.length?L[k+1][0]-1:(B.ends&&B.ends[s])||suraLen(s));
    let nx=null; let z=s; while(z<114&&!(I[z]&&I[z][0])) z++; const nn=k+1<L.length?[s,L[k+1]]:(I[z]&&I[z][0]?[z+1,I[z][0]]:null);   // (the next passage of the book: in a book that is a selection some surahs have none)
    if(nn&&nn[1][1]===v){ const M=I[nn[0]-1], j=M.indexOf(nn[1]); nx={s:nn[0],f:nn[1][0],t:j+1<M.length?M[j+1][0]-1:suraLen(nn[0]),pg:nn[1][2],y:nn[1][3]}; }
    // (a book whose passages were cut beforehand from its pages' pictures, line by line, each with the notes its own numbers call)
    if(L[k][5]) return {slug,from:f,to:Math.min(t,suraLen(s)),pieces:L[k][5].filter(p=>p[0]<=S.last+S.off),part:L[k][6]||0,whole:B.pys&&B.pys.includes(s)?1:0};
    // (a book printed as a table, a line for each word: the lines from the ayah's first to the next ayah's, across the page's whole width, the table's own head left out)
    if(B.tab){ const [x0,x1,y0,y1,ex]=B.tab, nq=nn&&nn[1], P=[], el=nq?nq[2]:leaf, ey=nq?(nn[0]===s?nq[3]+ex:Math.min(nq[3],nq[3]-B.tab[5])):y1; for(let l=leaf;l<=Math.min(el,leaf+4);l++){ const a0=l===leaf?(B.tab[7]?L[k][3]:Math.max(y0,L[k][3]-16)):y0, b0=l===el?Math.min(y1,ey):y1; if(b0-a0>B.tab[6]) P.push([l,x0,a0,x1,b0]); } return {slug,from:f,to:Math.min(t,suraLen(s)),pieces:P.length?P:[[leaf,x0,Math.max(y0,L[k][3]-16),x1,y1]]}; }
    // (a book cut from heading to heading gives the passage's own last ayah; when the ayah sought lies in a later passage that
    // the index does not hold, the next passage is cut from where this one ends, a few times at most)
    for(let hop=0;hop<6;hop++){ const y=hop===0?(at?at[1]:L[k][3]):null, top=!at&&y!=null&&B.vj&&k===0&&f===1&&leaf<4?1:0, key='mus.cut'+(B.gh?58:79)+'.'+slug+(y!=null?'y'+y:'')+(top?'t':'')+(at?'l'+leaf:'')+'.'+s+':'+f; let c=kept(key);
      if(!c){ let r=null; try{ r=await wait(Cutter.cut({S:Object.assign({},S,{off:0,last:S.vols[v-1][0]-1},at?{span:Math.min(S.span,10)}:{full:1}),AY:ayText,quran:quranW(),s,f,t,pg:leaf,y,top,nx,to:nx?0:S.tend?S.vols[v-1][0]-1:(S.vend||{})[v]||0,pf:k>0&&hop===0?L[k-1][0]:null}),25000); }catch(e){ LOG.push(String(e&&e.stack||e)); }
        if(!r||r.miss||!r.pieces) return {slug,leaf};
        if(S.htop&&y===200&&r.pieces[0][2]>S.htop) r.pieces[0][2]=S.htop;   // (the surah's name is drawn, not read as a line: from the head of the page)
        c={p:r.pieces,t:r.t||t,n:r.next||0}; if(!r.part) keep(key,c); }
      if(c.t>=a||!c.n||c.t>=suraLen(s)) return {slug,from:f,to:Math.min(c.t,suraLen(s)),pieces:c.p};
      f=c.t+1; leaf=c.n; nx=null; }
    return {slug,leaf}; }
  const LOG=[];
  // a book laid out page for page with the mushaf, whose tafsir may run a page ahead of the ayah or behind it; the page after it is shown too when the ayah is the last one explained on its page
  async function shifted(slug,s,a){ const S=SCANS[slug], I=await index(S.dl), at=(s,a)=>{ let d=0; for(const [f,x] of I[s-1]||[]) if(f<=a) d=x; else break; return Math.min(S.last,Math.max(1,pageOf(s,a)+d)); };
    const l=at(s,a), n=a<suraLen(s)?[s,a+1]:s<114?[s+1,1]:null; return {slug,leaf:l+S.off,page:1,more:n&&at(n[0],n[1])>l&&n[0]===s?1:0}; }
  const find=(slug,s,a,at)=>{ const S=SCANS[slug]; return S.find?S.find(slug,s,a):S.dl?shifted(slug,s,a):S.ik?many(slug,s,a,at):S.idx?one(slug,s,a):Promise.resolve({slug,leaf:pageOf(s,a)+S.off,page:1}); };

  // ---------- the pictures ----------
  // the archive's own reader gives a page at half its size in a second or two, then the scan's full size takes its place;
  // its image service and its book reader stand behind it when it does not answer
  const E=s=>encodeURIComponent(s).replace(/'/g,'%27'), pad=n=>String(n).padStart(4,'0'), inzip=(S,l)=>[...(S.sub?S.sub.split('/'):[]),S.stem+'_jp2.zip',S.stem+'_jp2',S.stem+'_'+pad(l)+'.jp2'];
  const uDL=(S,l,red)=>'https://archive.org/download/'+S.item+'/'+inzip(S,l).map(E).join('/')+'&ext=jpg&reduce='+red;
  const uII=(S,l)=>'https://iiif.archive.org/image/iiif/2/'+E(S.item+'/'+inzip(S,l).join('/'))+'/full/max/0/default.jpg';
  const uBR=(S,l,i)=>'https://'+S.br[i]+'.us.archive.org/BookReader/BookReaderImages.php?zip='+E(S.dir+'/'+S.stem+'_jp2.zip').replace(/%2F/g,'/')+'&file='+E(S.stem+'_jp2/'+S.stem+'_'+pad(l)+'.jp2').replace(/%2F/g,'/')+'&id='+S.item+'&scale=1&rotate='+[0,270,180,90][S.rot&&S.rot[l]||0];   // (S.rot: pages laid wrongly on the scanner: 1 = on their side with the head at the right, 2 = upside down, 3 = on their side with the head at the left)
  const turned=(im,r)=>new Promise((ok,no)=>{ const w=im.naturalWidth, h=im.naturalHeight, c=document.createElement('canvas'), g=c.getContext('2d'); c.width=r===2?w:h; c.height=r===2?h:w; if(r===2) g.translate(w,h); else if(r===1) g.translate(0,w); else g.translate(h,0); g.rotate(r===2?Math.PI:r===1?-Math.PI/2:Math.PI/2); g.drawImage(im,0,0); try{ c.toBlob(b=>b?ok(URL.createObjectURL(b)):no(new Error('turn')),'image/png'); }catch(e){ no(e); } });
  const PIC=new Map();
  const one1=(u,cors)=>new Promise((ok,no)=>{ const im=new Image(); if(cors) im.crossOrigin='anonymous'; im.onload=()=>im.naturalWidth>1?ok(im):no(new Error('empty')); im.onerror=()=>no(new Error('img')); im.src=u; });
  // the page's address that answered, at half size (big=0) or full size (big=1)
  // where this book stands (PageTurn.pix): written beside it above, or looked up by the name of its file; a leaf here is the number of its picture, and in the books marked pg its place in the archive's own order
  const PX=()=>window.PageTurn&&PageTurn.pix, QM=new WeakMap();
  function qOf(S){ if(QM.has(S)) return QM.get(S); const P=PX(), flat=q=>P.byNumber(q); let p;
    if(!P||!S.item) p=Promise.resolve(null); else if(S.pg) p=P.info(S.item); else { const id=S.item+'/'+(S.sub?S.sub+'/':'')+S.stem; p=P.placed(id).then(q=>q?flat(q):S.br.length&&S.dir&&!S.sub?{i:S.item,h:S.br.map(b=>b+'.us.archive.org'),d:S.dir,z:S.stem+'_jp2.zip',s:S.stem+'_jp2/'+S.stem+'_',x:'.jp2',g:[]}:P.info(id).then(flat)); }
    p=p.catch(()=>{ QM.delete(S); return null; }); QM.set(S,p); return p; }
  // (the pictures used last stay in memory; the older ones come again from the device)
  function pic(slug,l,big,pri){ const k=slug+'|'+l+'|'+big; if(PIC.size>70){ const [k0,p0]=PIC.entries().next().value; PIC.delete(k0); p0.then(x=>{ if(/^blob:/.test(x.u)) setTimeout(()=>URL.revokeObjectURL(x.u),120000); },()=>{}); }
    if(PIC.has(k)){ const p=PIC.get(k); PIC.delete(k); PIC.set(k,p); } else PIC.set(k,(async()=>{ const S=SCANS[slug]; let er; if(S.half&&big) return pic(slug,l,0,pri);
      const q=await qOf(S); if(S.vec&&big) try{ const u='https://iiif.archive.org/image/iiif/2/'+E(S.item+'/'+S.vec)+';'+(l+1)+'/full/max/0/default.jpg'; await one1(u,1); return {u,c:1,half:0}; }catch(e){ LOG.push('vec '+e); }   // (S.vec: the scan is small and the book's own file is larger: the archive draws the page from the file; the service worker keeps it)
      if(q) try{ const u=URL.createObjectURL(await PX().get(q,l,big?0:1,pri==null?(big?1:0):pri)), im=await one1(u,1); if(!q.w) q.w=im.naturalWidth*(big?1:2); if(S.rot&&S.rot[l]&&!(S.rot[l]!==2&&im.naturalWidth<im.naturalHeight)) return {u:await turned(im,S.rot[l]),c:1,half:!big}; return {u,c:1,half:!big}; }catch(e){ er=e; }
      const uPG=n=>'https://archive.org/download/'+S.item+'/page/n'+l+'_w'+n+'.jpg', w=big?2000:1000;
      for(const [u,c] of S.pg?[[uPG(w),0],[uPG(w)+'?r=1',0],[uPG(big?1800:900),0]]:[[uDL(S,l,big?0:1),1],[uII(S,l),1],...S.br.map((b,i)=>[uBR(S,l,i),0])]){ try{ const im=await one1(u,c), half=/&reduce=1$/.test(u); if(S.rot&&S.rot[l]&&(S.pg||c||!/&rotate=[1-9]/.test(u))&&!(S.rot[l]!==2&&im.naturalWidth<im.naturalHeight)) return {u:await turned(im,S.rot[l]),c:1,half}; return {u,c,half}; }catch(e){ er=e; } } throw er; })().catch(e=>{ PIC.delete(k); throw e; }));
    return PIC.get(k); }
  function put(img,p){ if(p.c) img.crossOrigin='anonymous'; else img.removeAttribute('crossorigin'); img.dataset.half=p.half?1:0; img.src=p.u; }
  // a page's (or a piece's) picture: half size first, then full size once it is near the screen
  const near=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(L=>{ for(const e of L) if(e.isIntersecting){ near.unobserve(e.target); fetchPic(e.target); } },{rootMargin:'1200px 0px'}):null;
  async function fetchPic(img){ const b=img.closest('[data-tsk]'); if(!b) return; const slug=b.dataset.tsk, l=+img.dataset.l;
    let small=null; try{ small=await pic(slug,l,0); if(img.isConnected&&img.dataset.big!=='1') put(img,small); img.closest('.tsp').classList.remove('wait'); }catch(e){}
    if(!img.isConnected) return;
    try{ const p=await pic(slug,l,1); if(img.isConnected){ img.dataset.big='1'; if(!small||p.u!==small.u) put(img,p); img.closest('.tsp').classList.remove('wait'); } }
    catch(e){ if(!small&&img.isConnected){ const t=img.closest('.tsp'); t.classList.remove('wait'); t.classList.add('fail'); t.innerHTML='<div class="tsn">لم تُفتح صورة هذه الصفحة الآن، وتحتاج إلى الإنترنت أول مرة. <button type="button" class="tsb" data-ts="again">أعد المحاولة</button></div>'; } } }
  // (inside a panel that scrolls by itself the watcher sees a page only once it shows, so the first three pages are asked for at once)
  const watch=el=>{ const S3=new Set(); el.querySelectorAll('img[data-l]').forEach(i=>{ S3.add(i.dataset.l); if(!near||S3.size<=3) fetchPic(i); else near.observe(i); }); };
  // the piece's window shows its part of the page's picture (a half-size picture is laid out at the scan's own width).
  // An edge that falls on a printed line moves to the blank between two lines, taking the line in whole: a cut never halves a line
  // and never drops one; at the head of a page it moves down, past the running head.
  function snap(img,k){ const R=img.dataset.r.split(',').map(Number); if(img.dataset.sn||img.crossOrigin!=='anonymous') return R; const [x0,y0,x1,y1]=R;
    try{ const b=img.closest('[data-tsk]'), S=SCANS[b&&b.dataset.tsk]||{}, H=img.naturalHeight*k, zz=Math.max(1,img.naturalWidth*k/1960), q=0.5/zz, W=Math.round((x1-x0)*q), note=img.parentNode.classList.contains('note');
      const rows=(a,z)=>{ a=Math.max(0,Math.round(a)); z=Math.min(H,Math.round(z)); const h=Math.round((z-a)*q), c=document.createElement('canvas'); c.width=W; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#fff'; g.fillRect(0,0,W,h);
        g.drawImage(img,x0/k,a/k,(x1-x0)/k,(z-a)/k,0,0,W,h); const d=g.getImageData(0,0,W,h).data, n=new Array(h); for(let y=0;y<h;y++){ let s=0; for(let x=0,i=y*W*4;x<W;x++,i+=4) if(d[i]+d[i+1]+d[i+2]<330) s++; n[y]=s/W; } return {a,n,at:y=>n[Math.round((y-a)*q)]}; };
      // the page's dark points between two heights, and the height of a printed rule there: a long unbroken thin line with white over and under it
      const rowsRaw=(a,z)=>{ a=Math.round(a); z=Math.round(z); const h=Math.round((z-a)*q), c=document.createElement('canvas'); c.width=W; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#fff'; g.fillRect(0,0,W,h);
        g.drawImage(img,x0/k,a/k,(x1-x0)/k,(z-a)/k,0,0,W,h); const d=g.getImageData(0,0,W,h).data, m=new Uint8Array(W*h); for(let i=0;i<m.length;i++) m[i]=d[4*i]+d[4*i+1]+d[4*i+2]<420?1:0; return {a,h,m}; };
      const ruleIn=({a,h,m})=>{ const need=Math.max(70,W*0.11); for(let y=9;y<h-9;y++){ let run=0; for(let x=0;x<=W;x++){ const on=x<W&&(m[(y-1)*W+x]||m[y*W+x]||m[(y+1)*W+x]);
            if(on){ run++; continue; } if(run>=need){ let o=0; for(let j=x-run;j<x;j++) o+=m[(y-7)*W+j]+m[(y+7)*W+j]+m[(y-5)*W+j]+m[(y+5)*W+j]; if(o<run*0.12) return a+y/q; } run=0; } } return 0; };
      const go=(y,up,dn,first)=>{ up*=zz; dn*=zz; const T=rows(y-up-6,y+Math.max(dn,S.low?64:0)+6), bl=v=>{ const r=T.at(v); return r!==undefined&&r<0.004; }; if(bl(y)&&bl(y+2)) return y;
        const U=()=>{ for(let d=2;d<=up;d+=2) if(bl(y-d)&&bl(y-d-2)) return y-d-2; }, N=()=>{ for(let d=2;d<=dn;d+=2) if(bl(y+d)&&bl(y+d+2)) return y+d+2; };
        const r=first==='u'?(U()??N()):(N()??U()); if(r===undefined&&S.low){ let m=9, q=y; for(let d=-up;d<=60;d+=2){ const v=T.at(y+d); if(v!==undefined&&v<m){ m=v; q=y+d; } } return q; }   // (no white at all between two lines that lean: where the ink is least)
        return r===undefined?y:r; };
      // a passage that runs on to the next page takes this page's text to its end: down to the short rule printed over the notes
      if(img.dataset.more==='1'&&!S.tb){ const h0=y1-20, T=rowsRaw(h0,H-30), r=ruleIn(T); if(r>0&&r>y1-20&&r-y1<H*0.6) R[3]=r-10*zz; }
      const head=!note&&S.head&&y0<S.head+40; R[1]=head?go(y0,0,60,'d'):go(y0,note?14:36,note?30:0,'u'); if(R[3]===y1) R[3]=S.tb&&!note?go(y1,90,64,'u'):go(y1,0,note?40:64,'d');
      // (a piece whose foot was left loose, so that a short last word is never lost: the white under the last line goes)
      if(S.tb){ const T=rows(R[1],R[3]); let y=T.n.length-1; while(y>20&&T.n[y]<0.0015) y--; const e=R[1]+(y+1)/q+12*zz; if(e<R[3]) R[3]=e; }
      if(R[3]-R[1]>20){ img.dataset.r=R.join(','); img.parentNode.style.aspectRatio=(x1-x0)+'/'+(R[3]-R[1]); } else return [x0,y0,x1,y1]; }catch(e){ return [x0,y0,x1,y1]; }
    img.dataset.sn=1; return R; }
  // the whole block of a page's notes: from the printed rule under the text down to the next rule (the notes on the manuscripts' readings
  // stand under a rule of their own and are left out) or to the page's last line; false when there is none
  function rulesIn(img,k,x0,x1,a,z){ const fw=img.naturalWidth*k, q=Math.min(1,980/fw), W=Math.round((x1-x0)*q), h=Math.round((z-a)*q); if(h<30) return null;
    const c=document.createElement('canvas'); c.width=W; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#fff'; g.fillRect(0,0,W,h); g.drawImage(img,x0/k,a/k,(x1-x0)/k,h/q/k,0,0,W,h);
    const d=g.getImageData(0,0,W,h).data, m=new Uint8Array(W*h), row=new Int32Array(h); for(let i=0;i<m.length;i++) if(d[4*i]+d[4*i+1]+d[4*i+2]<430){ m[i]=1; row[(i/W)|0]++; }
    const R=[], sure=new Set(), need=W*0.11; for(let y=7;y<h-7;y++){ let run=0, gap=0, hit=0; for(let x=0;x<=W&&!hit;x++){ const on=x<W&&(m[(y-1)*W+x]||m[y*W+x]||m[(y+1)*W+x]); if(on){ run+=1+gap; gap=0; continue; } if(run&&gap<2&&x<W){ gap++; continue; }
          if(run>=need){ let o=0; for(let j=x-gap-run;j<x-gap;j++) o+=m[(y-6)*W+j]+m[(y+6)*W+j]+m[(y-4)*W+j]+m[(y+4)*W+j]; if(o<run*0.12) hit=row[y-6]+row[y+6]<run*0.2?2:1; } run=0; gap=0; } if(hit){ if(!R.length||y-R[R.length-1]>10) R.push(y); else R[R.length-1]=y; if(hit===2) sure.add(R[R.length-1]); } }
    return {R,row,h,q,R2:R.slice(1).find(y=>sure.has(y)),s1:sure.has(R[0])}; }
  function notesBlock(img,k){ const [x0,y0,x1]=img.dataset.r.split(',').map(Number), H=img.naturalHeight*k; let a=y0-24, F=rulesIn(img,k,x0,x1,a,H-30); if(!F) return false;
    // (the text's last line can be read in one box with the rule under it: then the rule is sought a little higher, and only one that stands alone)
    if(!F.R.length&&y0>400){ const G=rulesIn(img,k,x0,x1,y0-170,H-30); if(G&&G.R.length&&G.s1){ a=y0-170; F=G; } }
    const {R,row,h,q,R2}=F;
    if(!R.length) return false; const top=R[0]+4, bot=R2?R2-4:h;   // (the second rule must stand alone on its height: a line of a note is not taken for one)
    let y1=bot-1; while(y1>top&&row[y1]<2) y1--; let y2=top; while(y2<y1&&row[y2]<1) y2++; if(y1-y2<8) return false;
    return [x0,Math.round(a+(y2-4)/q),x1,Math.round(a+(y1+5)/q),Math.round(a+R[0]/q)]; }
  // a passage whose place was found under the rule of its first page (a note that quotes its words, while the text begins on the next page): that page is left out
  function noteOnly(img,k){ if(!img.dataset.fst||img.crossOrigin!=='anonymous') return false; delete img.dataset.fst; const [x0,y0,x1]=img.dataset.r.split(',').map(Number); if(y0<Math.max(450,img.naturalHeight*k*0.25)) return false; let F=null; try{ F=rulesIn(img,k,x0,x1,330,y0+170); }catch(e){} if(!F||!F.R.length) return false;
    // (a rule just under the place found: only when no line of text stands between them)
    { const u=Math.round((y0-344)*F.q), v=F.R[0]-5; let ink=0; for(let y=Math.max(0,u);y<v;y++) ink+=F.row[y]; if(ink>(x1-x0)*F.q*0.8) return false; }
    const box=img.parentNode, l=img.dataset.l; for(let n=box;n;){ const x=n.nextElementSibling, end=n.classList.contains('tspn'); n.remove(); if(end) break; n=x; } LOG.push('page of notes only '+l); return true; }
  function whole(img,k){ const box=img.parentNode; let N=null; if(img.crossOrigin==='anonymous') try{ N=notesBlock(img,k); }catch(e){ LOG.push('notes '+e); }
    if(N){ const ru=N.pop(), pv=box.previousElementSibling, pi=pv&&pv.classList.contains('cutp')&&!pv.classList.contains('note')&&pv.querySelector('img'); if(pi&&pi.dataset.l===img.dataset.l){ pi.dataset.rule=ru; if(pi.dataset.sn) fit(pi); }   // (the text stops at that rule)
      img.dataset.r=N.join(','); delete img.dataset.wn; img.dataset.sn=1; box.style.aspectRatio=(N[2]-N[0])+'/'+(N[3]-N[1]); return true; }
    const F=JSON.parse(img.dataset.wn||'[]'); if(!F.length){ box.remove(); return false; }
    // (no rule found, or the picture's points cannot be read: the single notes, as the OCR placed them)
    const [bx0,,bx1]=img.dataset.r.split(',').map(Number); F.forEach(([l,a,b,c,e])=>{ const n=box.cloneNode(true), i=n.querySelector('img'); n.classList.remove('wn'); delete i.dataset.wn; i.dataset.r=[a,b,c,e].join(','); n.style.width=(100*(c-a)/(bx1-bx0)).toFixed(2)+'%'; n.style.margin='0 0 0 auto'; n.style.aspectRatio=(c-a)+'/'+(e-b); box.before(n); fetchPic(i); }); box.remove(); return false; }
  function fit(img){ const S=SCANS[(img.closest('[data-tsk]')||{dataset:{}}).dataset.tsk]||{}, k=S.W?S.W/img.naturalWidth:img.dataset.half==='1'?2:1, turn=S.tilt&&S.tilt[img.dataset.l]; if(noteOnly(img,k)) return; if(img.dataset.wn&&!whole(img,k)) return; const P=snap(img,k), ru=+img.dataset.rule||0; if(ru&&P[3]>ru-7&&ru-9>P[1]+30){ P[3]=ru-9; img.dataset.r=P.join(','); img.parentNode.style.aspectRatio=(P[2]-P[0])+'/'+(P[3]-P[1]); } const [x0,y0,x1,y1]=P, w=x1-x0, full=img.naturalWidth*k;
    // (moved by parts of the picture itself: a part of the window's height would shift the page by a line for one pixel of border)
    img.style.width=(100*full/w)+'%'; img.style.left=0; img.style.top=0; img.style.transformOrigin='0 0'; img.style.transform='translate('+(-100*x0/full)+'%,'+(-100*y0/(img.naturalHeight*k))+'%)'+(turn?' rotate('+turn+'deg)':''); }

  // ---------- on the page ----------
  function css(){ if(document.getElementById('tafscanCss')) return; const c=document.createElement('style'); c.id='tafscanCss';
    // (a book printed on cream paper in colours: the paper turns white, the thin letters stay dark)
    { const s=document.createElement('div'); s.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; s.innerHTML='<svg width="0" height="0"><filter id="ghpaper" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.08"/><feFuncG type="linear" slope="1.12"/><feFuncB type="linear" slope="1.28"/></feComponentTransfer><feComponentTransfer><feFuncR type="gamma" exponent="1.8"/><feFuncG type="gamma" exponent="1.8"/><feFuncB type="gamma" exponent="1.8"/></feComponentTransfer></filter><filter id="cyink" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.35"/><feFuncG type="linear" slope="1.35"/><feFuncB type="linear" slope="1.35"/></feComponentTransfer><feColorMatrix type="matrix" values="1 0 0 0 0 .6 1 0 0 -.6 .25 0 1 0 -.25 0 0 0 1 0"/></filter></svg>'; document.body.append(s); }
    c.textContent='.tfbox.tfscan{border:0;padding:0;background:#fff;border-radius:0}.tsbox{background:#fff;direction:rtl}.tsh{font-size:16px;font-weight:600;color:#1d6b3a;margin:2px 0 6px;line-height:1.7}'
      +'.tsp{position:relative;box-sizing:content-box;overflow:hidden;background:#fff;direction:ltr;cursor:zoom-in;margin:0 auto}.tsp img{display:block;width:100%;height:auto;max-width:none;margin:0;border:0;border-radius:0;min-height:0}.tsp.cutp img{position:absolute}'
      +'.tsp.wait:not(.cutp){min-height:120px}.tsp.wait img{visibility:hidden}.tsp.wait::after{content:"جارٍ تحميل صفحة الكتاب…";position:absolute;inset:0;display:grid;place-items:center;font-size:15px;color:#5d6b64;direction:rtl}.tsp.fail{aspect-ratio:auto!important;cursor:default}'
      +'.tsp.cutp:not(.note)+.tsp.note{border-top:1px solid #8a8a8a;margin-top:6px!important}.tspn{font-size:13px;color:#5d6b64;text-align:center;margin:2px 0 10px}.tsn{font-size:15px;color:#5d6b64;line-height:1.8;padding:8px 0;direction:rtl}'
      +'[data-tsk="sharh-ghanim"] :is(img,canvas){filter:url(#cyink)}'   // (its verses are printed in pale blue: made deep enough to read; the uploader's pale emblem turns white)
      +'[data-tsk^="gh-1424"] :is(img,canvas){filter:url(#ghpaper)}'
      +'button.ghb{font:inherit;font-size:13px;line-height:1.5;color:#1d6b3a;background:none;border:0;border-radius:0;min-height:0;padding:7px 0 9px;margin:-3px 0;cursor:pointer;text-align:start}.ghb bdi{font-family:system-ui,sans-serif;font-size:.95em}.tszm{position:absolute;right:0;width:5px;background:#c9a646;border-radius:3px;pointer-events:none}'
      +'.tsb{font:inherit;font-size:16px;padding:9px 14px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d6b3a;margin:4px 0}.tsb.w{display:block;width:100%}';
    document.head.appendChild(c); }
  const where=(S,l)=>S.lb?S.lb(l):S.vt?'مجلد '+S.vt+'، صفحة '+AR(S.vn?l+S.vn.filter(x=>x[0]<=l).pop()[1]:l-S.off):S.nopg?'سورة '+((D&&D.names&&D.names[S.s-1])||'').replace(/^الإ(?=ن[شف])/,'الا'):(S.v&&!S.solo?'المجلد '+AR(S.pv?S.pv[S.v-1]:S.v)+'، ':'')+'صفحة '+AR(S.pn&&S.pn[l]||l-S.off);
  const FIRST=3;   // a long passage shows its first pages, the rest on a tap
  function html(slug,r,s){ const S=SCANS[slug], src='<div class="tsn">'+esc(S.name)+'، '+esc(S.ed)+'.</div>';
    if(!r.pieces) return '<div class="tsbox" data-tsk="'+slug+'">'+(r.page?'':'<div class="tsh">'+esc(S.name.split(' (')[0])+'، '+where(S,r.leaf)+'</div>')
      +'<div class="tsp wait" data-ts="zoom" data-l="'+r.leaf+'"><img alt="'+esc(S.name)+'، '+where(S,r.leaf)+'" data-l="'+r.leaf+'"></div>'+(r.more?'<div class="tspn">'+where(S,r.leaf)+'، وتتمة التفسير في الصفحة التي بعدها</div><div class="tsp wait" data-ts="zoom" data-l="'+(r.leaf+1)+'"><img alt="'+esc(S.name)+'، '+where(S,r.leaf+1)+'" data-l="'+(r.leaf+1)+'"></div>':'')
      +(r.page?'':'<div class="tsn">موضع الآية في هذه الصفحة أو ما يليها.</div>')+src+'</div>';
    const G=[]; for(const p of r.pieces){ const q=G[G.length-1]; if(q&&q[0][0]===p[0]) q.push(p); else G.push([p]); }
    // (S.wnotes: a book whose notes on the manuscripts stand apart, or are few) each page keeps its whole block of notes, from the printed rule down (single notes picked by the page's
    // OCR stand in only when the picture's own points cannot be read); a page that holds just one line of the passage gets none of its own
    if(S.wnotes&&!r.whole) for(const g of G){ const T=g.filter(p=>!p[5]), N=g.filter(p=>p[5]); if(!T.length||(!N.length&&T.reduce((n,p)=>n+p[4]-p[2],0)<(T[0][3]-T[0][1])*0.1)) continue;
      const x0=Math.min(...g.map(p=>p[1])), x1=Math.max(...g.map(p=>p[3])), y=Math.max(...T.map(p=>p[4])); g.length=0; g.push(...T,[T[0][0],x0,y,x1,y+120,1,N]); }
    const BW=Math.max(...G.flat().map(p=>p[3]-p[1])), wd=w=>!S.each&&w<BW*0.97?'width:'+(100*w/BW).toFixed(2)+'%;margin:0 0 0 auto;':'';   // (every piece keeps the page's own letter size; S.each: the notes beside a mushaf are a narrow column, each piece fills the width)
    const pg=(g,gi)=>g.map(([l,x0,y0,x1,y1,nt,wn],j)=>'<div class="tsp cutp wait'+(nt?' note':'')+(wn?' wn':'')+'" data-ts="zoom" data-l="'+l+'" style="'+wd(x1-x0)+'aspect-ratio:'+(x1-x0)+'/'+(y1-y0)+'"><img alt="'+esc(S.name)+'، '+where(S,l)+'" data-l="'+l+'" data-r="'+[x0,y0,x1,y1].join(',')+'"'+(r.exact?' data-sn="1"':'')+(wn?' data-wn="'+esc(JSON.stringify(wn))+'"':'')+(S.wnotes&&!r.whole&&!S.nofst&&!gi&&!j&&G.length>1?' data-fst="1"':'')+(!nt&&S.notes&&!r.whole&&gi<G.length-1&&!(g[j+1]&&!g[j+1][5])?' data-more="1"':'')+'></div>').join('')+'<div class="tspn">'+where(S,g[0][0])+'</div>';
    const F1=r.first||FIRST, n=G.length>F1+1?F1:G.length, lbl=r.label?r.label:r.from===r.to?'الآية '+AR(r.from):'من الآية '+AR(r.from)+' إلى الآية '+AR(r.to), X=s&&window.MushafCtx, hn=X&&X.hn&&!r.label?X.hn(s,r.from)||X.hn(s,r.to):'' /* the book counts as Hafs does */, m=G.length-n;
    return '<div class="tsbox" data-tsk="'+slug+'">'+(r.bare?'':'<div class="tsh">'+(r.label?esc(r.label):esc(S.name.split(' (')[0])+': '+lbl+hn)+'</div>')+G.slice(0,n).map(pg).join('')
      +(m?'<button type="button" class="tsb w" data-ts="rest">بقية الكلام ('+(m===1?'صفحة واحدة':m===2?'صفحتان':AR(m)+' '+(m<11?'صفحات':'صفحة'))+')</button><template>'+G.slice(n).map((g,i)=>pg(g,n+i)).join('')+'</template>':'')+(r.bare?'':r.label?'<div class="tsn">'+esc(S.name)+'، '+esc(S.ed)+'.</div>':src)+'</div>'; }

  // the whole page, with the pages before and after it: a finger to the right or the left turns it (pageturn.js)
  let W=null, WS='', MK=[], MT=0, ZA=null; const zS=()=>SCANS[WS];
  function mark(b,im,l){ const M=MK.filter(p=>p[0]===l); if(!M.length) return -1; const H=im._r<0?(im.naturalHeight||im.height)*(b._w||NaN)/(im.naturalWidth||im.width):im.naturalHeight*(im._r>0?1<<im._r:im.dataset.half==='1'?2:1); if(!(H>8)) return -1; const y0=Math.min(...M.map(p=>p[2]))/H, y1=Math.max(...M.map(p=>p[4]))/H;
    b.querySelectorAll('.tszm').forEach(x=>x.remove()); const m=document.createElement('i'); m.className='tszm'; m.style.top=100*y0+'%'; m.style.height=100*(y1-y0)+'%'; b.append(m); return y0; }
  async function leafOld(l){ const slug=WS, b=document.createElement('div'), im=new Image(); b.className='ptp'; im.alt=zS().name+'، '+where(zS(),l); let p; try{ p=await pic(slug,l,0); }catch(e){ p=await pic(slug,l,1); b._full=1; } im.decoding='async'; put(im,p); await im.decode().catch(()=>{}); b.append(im); mark(b,im,l); return b; }
  // (a page laid wrongly on the scanner is turned first: it goes the older way)
  function leafEl(l,now){ const S=zS(); if(!PX()||S.rot&&S.rot[l]) return leafOld(l); const Q=qOf(S), p=PX().later(Q,l,{now,need:()=>PX().need(W&&W.V),alt:S.name+'، '+where(S,l),put:async(b,im)=>{ if(im._r<0){ const q=await Q; b._w=S.W||q&&q.w; } if(MK.length&&zS()===S) mark(b,im,l); }});
    const r=p.catch(e=>{ if(e.message==='left') throw e; return leafOld(l); }); r.hurry=p.hurry; return r; }
  function win(){ if(W) return W; css(); W=PageTurn.win('tsZ',{cls:'tszv',min:()=>0,max:()=>zS().last+zS().off,near:4,title:()=>zS().name.split(' (')[0],label:l=>where(zS(),l),el:leafEl,file:()=>qOf(zS()),left0:(k,f)=>{ const q=qOf(zS()); q.then(q=>q&&PX().leave(q,k,f)); },
      shown:(l,b)=>{ const im=b.querySelector('img,canvas'), V=W.V;
        // (the ayah's lines are marked by a thin line at the page's edge, and the page is brought to them)
        const y=MK.length&&im?mark(b,im,l):-1; if(y>=0&&MT!==l){ MT=l; V.scrollTop=Math.max(0,y*im.clientHeight-40); }
        if(!b._pix&&!b._full&&V.classList.contains('big')){ b._full=1; const slug=WS; pic(slug,l,1).then(async p=>{ const n=new Image(); put(n,p); n.alt=im.alt; await n.decode().catch(()=>{}); if(!n.naturalWidth||WS!==slug) return; im.replaceWith(n); mark(b,n,l); }).catch(()=>{ b._full=0; }); } },
      zoomed:big=>{ if(big&&W.R.el&&!W.R.el._pix) W.R.go(W.R.n,0); }}); return W; }
  // a page some button leads to, made ready before he presses it (l = its leaf)
  const warm=(slug,l,pri)=>{ const S=SCANS[slug]; if(S&&PX()&&!(S.rot&&S.rot[l])) return qOf(S).then(q=>q&&PX().warm(q,l,0,pri)); };
  const zset=(slug,mk)=>{ WS=slug; MK=mk||[]; MT=0; win().V.dataset.tsk=slug; };
  function zoom(slug,l,mk){ ZA=null; zset(slug,mk); return W.open(l); }

  document.addEventListener('load',e=>{ const im=e.target; if(im&&im.tagName==='IMG'&&im.dataset&&im.dataset.r&&im.closest('.tsp')) fit(im); },true);
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-ts]'); if(!b) return; const box=b.closest('[data-tsk]'); if(!box||b.closest('#tsZ')) return; e.stopPropagation();
    if(b.dataset.ts==='zoom'){ if(!b.classList.contains('fail')) zoom(box.dataset.tsk,+b.dataset.l); }
    else if(b.dataset.ts==='rest'){ const t=b.nextElementSibling, f=t.content.cloneNode(true), n=[...f.querySelectorAll('img[data-l]')]; b.replaceWith(f); t.remove(); n.forEach(i=>near?near.observe(i):fetchPic(i)); }
    else if(b.dataset.ts==='again'&&box._re) box._re(); },true);

  // a finger drawn sideways over a page shown in a panel: the whole page after it, or before it, opens (his words Dec 24: any swipe, in every book)
  if(window.PageTurn) PageTurn.inline('.tsp[data-ts="zoom"]:not(.fail)',(b,d)=>{ const x=b.closest('[data-tsk]'), S=x&&SCANS[x.dataset.tsk]; if(S) zoom(x.dataset.tsk,Math.max(0,Math.min(S.last+S.off,+b.dataset.l+d))); });

  // fills el with the book's own page for the ayah; ok() tells whether el still waits for this book (another may have been chosen)
  // (opt, from ihalat.js: a place another passage refers to; first = how many pages stand before «بقية الكلام», at = [leaf, height] where the place begins inside the passage, which is then cut from there on)
  async function fill(el,slug,s,a,ok,opt){ css(); ok=ok||(()=>el.isConnected); const S=SCANS[slug];
    el.innerHTML='<div class="tsn">جارٍ فتح '+esc(S.name.split(' (')[0])+'…</div>'; let r;
    try{ await data(); r=await find(slug,s,a,opt&&opt.at); }catch(e){ LOG.push(String(e&&e.stack||e)); if(ok()){ el.innerHTML='<div data-tsk="'+slug+'"><div class="tsn">يحتاج فهرس صفحات الكتاب إلى اتصال بالإنترنت أول مرة. <button type="button" class="tsb" data-ts="again">أعد المحاولة</button></div></div>'; el.firstChild._re=()=>fill(el,slug,s,a,ok,opt); } return null; }
    if(!ok()) return null;
    if(r&&r.none){ el.innerHTML='<div class="tsn">'+esc(r.none)+'</div>'; return null; }
    if(!r){ el.innerHTML='<div class="tsn">'+(S.gh?'لم نجد موضع هذه الآية في صفحات الكتاب.':S.pick?'لم نجد لهذه الآية موضعًا مستقلًا في هذا الكتاب، فهو يجمع ما تكلم عليه من الآيات. اختر تفسيرًا آخر.':'لا يوجد في هذا الكتاب كلام عن هذه الآية. اختر تفسيرًا آخر.')+'</div>'; return null; }
    if(opt&&opt.first&&r.pieces){ const T=r.pieces.filter(p=>!p[5]&&p[0]===r.pieces[0][0]), few=T.length&&T.reduce((n,p)=>n+p[4]-p[2],0)<(T[0][3]-T[0][1])*0.6; r=Object.assign({},r,{first:opt.first+(few?1:0)}); }   // (a place that opens on a page's last lines brings the next page with it)
    el.innerHTML=html(r.slug,r,s); const box=el.querySelector('.tsbox'); box._re=()=>fill(el,slug,s,a,ok,opt); watch(el); if(window.Ihalat) Ihalat.dress(el,slug,s,a,r,opt); return r; }

  // the name of a book of meanings: a tap on it opens the book's own page, whole, at the ayah (his ask Dec 22: one tap, no step in between); closing it, or the phone's back key, returns to the same word
  const ghName=(b,name,s,a)=>SCANS['gh-'+b]?(css(),'')+'<button type="button" class="ghb" data-ghb="'+b+'" data-gha="'+s+':'+a+'">'+esc(name)+'، صفحة الكتاب <bdi>pdf</bdi></button>':esc(name);
  async function zoomAt(slug,s,a){ zset(slug); const my=ZA=[]; W.text('جارٍ فتح صفحة الكتاب…'); const still=()=>ZA===my&&W.Z.open, say=x=>{ if(still()) W.text(esc(x)); }; let r=null;
    try{ await data(); r=await find(slug,s,a); }catch(e){ LOG.push(String(e&&e.stack||e)); if(still()){ W.text('يحتاج فهرس صفحات الكتاب إلى اتصال بالإنترنت أول مرة.<br><button type="button">أعد المحاولة</button>'); W.V.querySelector('button').onclick=()=>zoomAt(slug,s,a); } return; }
    if(!r||r.none){ say('لم نجد موضع هذه الآية في صفحات الكتاب.'); return; } if(!still()) return;
    const P=(r.pieces||[]).filter(p=>!p[5]); zoom(r.slug,P.length?P[0][0]:r.leaf,P); }
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-ghb]'); if(!b) return; e.stopPropagation(); e.preventDefault(); const [s,a]=b.dataset.gha.split(':').map(Number); zoomAt('gh-'+b.dataset.ghb,s,a); },true);

  // ---------- a bayt's commentary ----------
  // <bayt-sharh m="shatibiyya" q="the bayt's words, whole or half"> opens the commentary's own page at that bayt once it shows on the
  // screen; m may name two poems, and the bayt is looked for in both; n="201" gives the bayt's running number instead (n="26-28": several bayts together). What it holds (a typed text) shows only when the page has no place for it or no line.
  const nmz=s=>String(s||'').replace(/[\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u200c-\u200f]/g,'').replace(/[أإآاٱ]/g,'ا').replace(/ى|ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/[^ء-ي]/g,'');
  const tri3=s=>{ const o=new Set(); for(let i=0;i<s.length-2;i++) o.add(s.slice(i,i+3)); return o; };
  const MTN={}; function matn(k){ if(!MTN[k]) MTN[k]=index('data/mutun/'+k+'.json?v=7').then(j=>{ const L=[]; j.chapters.forEach(c=>c.b.forEach(b=>L.push({t:tri3(nmz(b[0]+b[1])),w:nmz(b[0]+b[1]),b}))); return L; }).catch(e=>{ delete MTN[k]; throw e; }); return MTN[k]; }
  // (several bayts together are parted by «/»: the first one counts; a few words of a bayt are enough when no other bayt comes near)
  async function baytNo(k,q){ const L=await matn(k), one=x=>{ const w=nmz(x), T=tri3(w); if(w.length<5) return null; const E=L.map((y,i)=>y.w.includes(w)?i+1:0).filter(Boolean); if(E.length===1) return [E[0],1]; if(T.size<5) return null;
      let b=0,bs=0,b2=0; L.forEach((y,i)=>{ let n=0; for(const g of T) if(y.t.has(g)) n++; n/=T.size; if(n>bs){ b2=bs; bs=n; b=i+1; } else if(n>b2) b2=n; }); return bs>=0.6||(bs>=0.42&&bs>=b2*1.6)?[b,bs]:null; };
    const P=String(q||'').split(/\s\/\s|\.\.+\s*\(|\(إلى/).filter(x=>nmz(x).length>4); for(const x of P){ const r=one(x); if(r) return r; } for(const x of P) for(const y of x.split(/\s{3,}|\.{3,}|…/)){ const r=one(y); if(r) return r; } const h=nmz(P[0]); return (h.length>56&&one(h.slice(0,36)))||[0,0]; }
  async function sharh(k,q,n){ const NN=String(n||'').split('-').map(Number); n=NN[0]||0; if(!n){ let bs=0; for(const m of String(k).split(' ')) if(SHARH[m]){ const [b,s]=await baytNo(m,q); if(b&&s>bs){ bs=s; n=b; k=m; } } } const B=SHARH[k]; if(!B||!n) return null; const I=await index(B.ix); let g=I.b[n-1]; if(NN[1]>n){ const W=new Set(); for(let i=n;i<=NN[1];i++) for(const x of [I.b[i-1]].flat()) if(x!=null) W.add(x); g=W.size?[...W]:null; } if(g==null) return null;
    const pieces=[]; for(const i of (Array.isArray(g)?g:[g])) for(const p of I.g[i]) pieces.push(p); if(!pieces.length) return null;
    const S=SCANS[B.b], T=pieces.filter(p=>!p[5]&&p[0]===pieces[0][0]), few=T.length&&T.reduce((n,p)=>n+p[4]-p[2],0)<(T[0][3]-T[0][1])*0.3;   // (a page that holds only the bayt's own line brings the next page with it)
    return {slug:B.b,n,pieces,first:few?2:1,label:B.lb||'شرح البيت من «'+S.short+'»'}; }
  if(window.customElements&&!customElements.get('bayt-sharh')){
    const see=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(L=>{ for(const e of L) if(e.isIntersecting){ see.unobserve(e.target); e.target.open(); } },{rootMargin:'200px 0px'}):null;
    customElements.define('bayt-sharh',class extends HTMLElement{
      connectedCallback(){ if(this._on) return; this._on=1; css(); this.style.display='block'; this._alt=document.createElement('div'); while(this.firstChild) this._alt.append(this.firstChild); this.style.minHeight='24px'; if(see) see.observe(this); else this.open(); }
      async open(){ if(this._done) return; this._done=1; this.innerHTML='<div class="tsn">جارٍ فتح صفحة الشرح…</div>'; let r=null, er=0; try{ r=await sharh(this.getAttribute('m'),this.getAttribute('q'),this.getAttribute('n')); }catch(e){ er=1; LOG.push(String(e&&e.stack||e)); }
        if(r){ this.innerHTML=html(r.slug,r); watch(this); } else { this.innerHTML=''; if(this._alt.childNodes.length) this.append(this._alt); else if(er) this.innerHTML='<div class="tsn">يحتاج الشرح إلى اتصال بالإنترنت أول مرة.</div>'; else this.style.minHeight=0; } } }); }

  // one page of a book, shown whole where it is asked for (sura.js); a tap opens it with the pages around it
  function page(el,slug,leaf){ css(); el.innerHTML='<div class="tsh">'+esc(where(SCANS[slug],leaf))+'</div>'+html(slug,{slug,leaf,page:1}); el.querySelector('.tsbox')._re=()=>page(el,slug,leaf); watch(el); }
  // a place found by another file (irab.js): {slug, pieces, label}
  function shown(el,slug,r){ css(); el.innerHTML=html(slug,r); el.querySelector('.tsbox')._re=()=>shown(el,slug,r); watch(el); }
  window.TafScan={warm,page,show:shown,ghName,sharh,hasSharh:k=>!!SHARH[k],BOOKS:SCANS,has:slug=>!!SCANS[slug],on:(slug,s)=>!SCANS[slug]||!SCANS[slug].from||s>=SCANS[slug].from,use,data,find,fill,at:zoomAt,zoom,log:LOG,_:{uDL,uII,uBR,vol,pic,vats}};
})();
