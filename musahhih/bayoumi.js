/* The books of Dr Yasser Muhammad Morsi Bayoumi on the Quran (his ask, Dec 23 2026: «كتب ياسر محمد بيومي كاملة pdf ملونة»).
   They are books on sale (Dar al-Taqwa, Dar al-Lu'lu'a): no page of any of them is in this repository or hosted by the program.
   live: a coloured scan that the public put on the Internet Archive, linked from there and read page by page; one page of the book for each page
         of the Madinah mushaf, so it opens at the ayah's page (data/mushafs.json has the shift; both seen by eye at pages 1 to 604, Dec 23).
   own:  no public copy was found; the book opens from his own PDF, kept on his device alone (OwnLib «u:»+id; its shift, when known, «o:»+id).
   For the picker that sorts his files: w = words that must all stand in the file's name (joined by _ : one after the other), w2 = another way it is written, pages = pages of the
   printed book, known = [size in bytes, shift: the PDF page is the mushaf's page + shift + 1, and where its scan lacks leaves the pieces [from page, shift] of data/mushafs.json] of the files the public has, mus = follows the mushaf's pages.
   The titles: the author's own list at the end of «توجيه القراءات», and the shops' and libraries' pages for the later ones. */
/* at, size: in his own file of both volumes (297 MB; his pictures, Jan 2 2027) the cover of volume 2 stands on leaf 634. */
window.Bayoumi=(()=>{ 'use strict';
const T='كتب الدكتور ياسر محمد مرسي بيومي';
const books=[
 {id:'Quran22s',live:1,mus:1,s:'التبيان',t:'مصحف التبيان في متشابهات القرآن',w:'تبيان متشابهات',pages:714,known:[[373848284,8]]},
 {id:'Quran21s',live:1,mus:1,s:'التبيان المفصل',t:'مصحف التبيان المفصل لمتشابهات القرآن',w:'تبيان مفصل',pages:758,known:[[406680362,8],[411970579,8],[411977258,8],[410976972,8]]},
 {id:'fpquran-gami-uolom',live:1,mus:1,s:'الجامع لعلوم القرآن',t:'المصحف الجامع لعلوم القرآن الكريم',w:'مصحف جامع علوم القرآن',w2:'جامع علوم القرآن بيومي',pages:715,known:[[1068327874,8],[1068292839,8]]},
 {id:'quran-10ashr',live:1,mus:1,s:'توجيه القراءات',t:'مصحف توجيه القراءات العشر وكشف أسرارها البلاغية والإعجازية',w:'مصحف توجيه القراءات',w2:'توجيه القراءات كشف اسرار',pages:702,known:[[143418448,14,[[1,14],[33,null],[35,12]]]]},
 {id:'own:by-takrar',mus:1,s:'أسرار التكرار',t:'المصحف المفسر لأسرار التكرار في القرآن',w:'مفسر تكرار',w2:'اسرار التكرار بيومي',pages:672},
 {id:'own:by-tarmiz',mus:1,s:'الترميز اللوني',t:'مصحف ضبط المتشابهات بالترميز اللوني للآيات',w:'ضبط المتشابهات ترميز'},
 {id:'own:by-muallim',mus:1,s:'المعلم',t:'المصحف المعلم لتيسير حفظ القرآن',w:'معلم تيسير حفظ',pages:750},
 {id:'own:by-mawduat',mus:1,s:'المفهرس',t:'المصحف المفهرس لشرح موضوعات القرآن',w:'مصحف مفهرس موضوعات'},
 {id:'own:by-mawadi',mus:1,s:'مواضيع القرآن',t:'المصحف المفهرس لمواضيع القرآن الكريم',w:'مصحف مفهرس مواضيع'},
 {id:'own:by-tafmawdu',mus:1,s:'التفسير الموضوعي',t:'مصحف التفسير الموضوعي لآيات القرآن الكريم',w:'مصحف التفسير الموضوعي'},
 {id:'own:by-kalimat',mus:1,s:'معاني الكلمات',t:'مصحف معاني كلمات القرآن الكريم',w:'مصحف_معاني_كلمات'},
 {id:'own:by-mawsua1',t:'موسوعة المتشابهات لتسهيل حفظ الآيات، المجلد الأول',w:'موسوعه المتشابهات',w2:'المتشابهات لتسهيل',pages:633,part:1},
 {id:'own:by-mawsua2',t:'موسوعة المتشابهات لتسهيل حفظ الآيات، المجلد الثاني',w:'موسوعه المتشابهات',w2:'المتشابهات لتسهيل',pages:481,part:2,at:634,size:[296.5e6,312e6]},
 {id:'own:by-fath',t:'الفتح الرباني في ضبط متشابه اللفظ القرآني',w:'فتح رباني ضبط'},
 {id:'own:by-baqara',t:'متشابهات سورة البقرة',w:'متشابهات سوره البقره'},
 {id:'own:by-wujuh',t:'تفسير الوجوه والنظائر في القرآن الكريم',w:'تفسير وجوه نظائر',w2:'وجوه نظائر بيومي',pages:726},
 {id:'own:by-ijaz1',p:'دار اللؤلؤة',t:'تفسير الإعجاز اللغوي في القرآن الكريم، المجلد الأول',w:'تفسير اعجاز لغوي',w2:'اعجاز لغوي بيومي',part:1},
 {id:'own:by-ijaz2',p:'دار اللؤلؤة',t:'تفسير الإعجاز اللغوي في القرآن الكريم، المجلد الثاني',w:'تفسير اعجاز لغوي',w2:'اعجاز لغوي بيومي',part:2},
 {id:'own:by-1700',p:'دار اللؤلؤة',t:'١٧٠٠ آية تفهم خطأ في القرآن، مع بيان المعنى والفهم الصحيح',w:'ايه تفهم خطا',pages:527},
 {id:'own:by-dalil',t:'دليل المشتاقين إلى كيفية تعلم وحفظ القرآن الكريم',w:'دليل المشتاقين'}];
// the books of the readings in his list (his pictures, Dec 24 2026) that are sold, or whose owners forbid copying, or of which no whole public copy was found: each opens from his own PDF
const NOWG=T, G2='الشاطبية وكتب القراءات', L2=[
 ['sh-ghamdi','متن الشاطبية، تحقيق علي الغامدي','الشاطبية للغامدي','شاطبيه غامدي'],
 ['tb-fikri','طيبة النشر في القراءات العشر، تحقيق إيهاب فكري','الطيبة لإيهاب فكري','طيبه فكري'],
 ['sh-tashil','التسهيل لقراءات التنزيل من الشاطبية والدرة، لمحمد فهد خاروف','التسهيل لخاروف','تسهيل لقراءات التنزيل','تسهيل خاروف',1],
 ['sh-muzhir','المزهر في شرح الشاطبية والدرة','المزهر','مزهر شاطبيه'],
 ['sh-shula','شرح شعلة على الشاطبية','شرح شعلة','شعله شاطبيه','كنز المعاني شعله'],
 ['sh-tashilusul','تسهيل الشاطبية (شرح الأصول)، لعزة عبد الرحيم سليمان','تسهيل الشاطبية','تسهيل_الشاطبيه'],
 ['sh-zuhur','الزهور الندية في شرح متن الشاطبية','الزهور الندية','زهور نديه'],
 ['sh-suyuti','شرح الشاطبية، للسيوطي','شرح السيوطي','شاطبيه سيوطي'],
 ['jm-muwaddih','الموضح في جمع الجمع','الموضح في الجمع','موضح جمع_الجمع'],
 ['mt-rabi','متن الربيع','متن الربيع','متن_الربيع'],
 ['wr-ribh','ربح المريد','ربح المريد','ربح المريد'],
 ['sh-rumuz','رموز الشاطبية والدرة','رموز الشاطبية','رموز الشاطبيه']];
for(const x of L2) books.push({id:'own:'+x[0],g:G2,t:x[1],s:x[2],w:x[3],w2:x[4],mus:x[5]});
const M=new Map(books.map(b=>[b.id,b])), get=id=>M.get(id), OWN=id=>String(id).startsWith('own:');
// a book of his that the program has no name for (myfiles.js): it is known here by its file's name, so that the ayah's page opens in it
function add(x){ const o=M.get(x.id); if(o){ Object.assign(o,x); return; } books.push(x); M.set(x.id,x); }
// the library: the four that open at once. Those that open from his own files are named there only when he has them (myfiles.js, shelf); his words, Jan 2 2027: «لأن الباقي من الكتب مش عندي اصلا»
function into(B){ B.push([NOWG,books.filter(b=>b.live).map(b=>[b.id,b.t])]); }
// the shift of his own copy: the one he or the picker set, {off} (the shift) or {front} (how many PDF pages stand before page 1); else that of a file the public has too, by its exact size
async function shift(id,blob){ const L=window.OwnLib; if(!L) return null; const o=await L.get('o:'+id); if(o&&Number.isFinite(o.off)) return o.off; if(o&&Number.isFinite(o.front)) return o.front-1; const k=blob&&((get(id)||{}).known||[]).find(x=>x[0]===blob.size); return k?k[1]:null; }
// his own mushaf-like books that are on the device with a known shift: they too open at the ayah's page
let mine=[]; async function look(){ try{ const L=window.OwnLib, ks=L?await L.keys():[], out=[]; for(const b of books) if(!b.live&&b.mus&&ks.includes('u:'+b.id)&&await shift(b.id,await L.get('u:'+b.id))!=null) out.push(b); mine=out; }catch(e){} return mine; }
const btn=b=>'<button class="go" type="button" data-tib="'+b.id+'">'+b.s+'</button>';
// the row of buttons in the word panel: where = mut | qir | taf
const AT={mut:['own:by-takrar','own:by-tarmiz','own:by-muallim'],qir:['quran-10ashr','own:sh-tashil'],taf:['fpquran-gami-uolom','own:by-tafmawdu','own:by-mawduat','own:by-mawadi','own:by-kalimat']};
const QR=/قراء|رواي|ورش|قالون|شعبة|حمزة|الكسائي/;   // a mushaf of his that the program has no name for: one of a riwaya stands with the readings
const ALLAT=new Set([].concat(...Object.values(AT)));
// his scanned commentaries on the Shatibiyya, tied to the surah and not to the ayah (myfiles.js SURA)
function chap(){ const L=['own:sh-shula','own:sh-suyuti','own:sh-zuhur'].filter(x=>window.MyBooks&&MyBooks.sura&&MyBooks.sura(x,2)).map(get); return L.length?'</div><div class="tibr"><span>باب سورتها في:</span>'+L.map(btn).join(''):''; }
function row(where){ return AT[where].map(get).filter(b=>b.live||mine.includes(b)).concat(where==='taf'?[]:mine.filter(b=>!ALLAT.has(b.id)&&QR.test(b.t)===(where==='qir'))).map(btn).join('')+(where==='qir'?chap():''); }
return {NOWG,books,get,add,into,own:OWN,shift,look,row,title:T}; })();
