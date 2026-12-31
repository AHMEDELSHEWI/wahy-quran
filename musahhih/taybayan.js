/* مُصحِّح التلاوة — بيان مصحف التيسير (his ask Dec 31 2026: «انتبه بتدخل مصاحف التيسير في مصاحف الشيخ ضمرة وخصوصا في الصفحات ماقبل سورة الفاتحة … يكون ماقبل الفاتحة في
   مصاحف التيسير مقدمة كل مصحف أو رواية وطريقة العلامات … ولو مفيش مصحف بالوجه ده … اكتب لا يوجد مصحف او تكتب المصحف موجود في الهامش بقراءة … بحيث اللي يقرا يعرف هو بيقرا
   قراءة ايه ومن أي رواية ومن أي وجه ومن أي طريق»).
   1. front(key): the leaves before al-Fatiha are the file's own: its four first leaves, then, from the appendix at its end, the introduction, the chain (tariq, and whose readings
      stand in the margin), the signs and colours, the awjuh it puts first, and the signs of stopping. Where they stand is read from the file's own outline (learn), once for each file.
      Nothing of them is copied here: the publisher allows no copy on any site, so they are drawn from the reader's own file only.
   2. about(rawi): what the file is, as its own appendix says (the 18 files read Dec 31, printed pages 615 to 645): text, margin, tariq, wajh; and whether the wajh he chose has a mushaf.
   3. cap(): the line under the page */
(()=>{
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), LS=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const N={hafs:['حفص','عاصم'],shuba:['شعبة','عاصم'],qalun:['قالون','نافع'],warsh:['ورش','نافع'],bazzi:['البزي','ابن كثير'],qunbul:['قنبل','ابن كثير'],duri_abi_amr:['الدوري','أبي عمرو'],susi:['السوسي','أبي عمرو'],hisham:['هشام','ابن عامر'],
  ibn_dhakwan:['ابن ذكوان','ابن عامر'],khalaf_an_hamza:['خلف','حمزة'],khallad:['خلاد','حمزة'],abu_al_harith:['أبي الحارث','الكسائي'],duri_kisai:['الدوري','الكسائي'],ibn_wardan:['ابن وردان','أبي جعفر'],ibn_jammaz:['ابن جماز','أبي جعفر'],
  ruways:['رويس','يعقوب'],rawh:['روح','يعقوب'],khalaf_al_ashir:['','خلف العاشر']};
// t: the rawi of the text; m: the rawi whose readings stand in the margin; q: tariq; w: the wajh it is written in; ok: the awjuh of the program that it is written in;
// p: printed pages, used only while the outline has not been read: [last of the chain, signs from, to, awjuh from, to, signs of stopping] (0 = the file has no such part)
const T={
  TayseerHafs:{t:'hafs',q:'من طريق الشاطبية',w:'مد المنفصل',ok:{munfasil:['tawassut','fuwayq']},p:[616,628,635,636,636,0]},
  TayseerHafsKasr:{t:'hafs',q:'من طريق المصباح',w:'قصر المنفصل',ok:{munfasil:['qasr_misbah']},p:[617,650,658,0,0,0]},
  TayseerAsem:{t:'shuba',m:'hafs',q:'من طريق الشاطبية',w:'مد المنفصل',ok:{munfasil:['tawassut','fuwayq']},p:[616,632,638,639,640,642]},
  TayseerKaloon:{t:'qalun',q:'من طريق الشاطبية',w:'قصر المنفصل وصلة ميم الجمع',ok:{munfasil:['qasr'],silah:['silah']},p:[616,633,640,641,642,653]},
  TayseerWarsh:{t:'warsh',q:'من طريق الأزرق، من الشاطبية',w:'توسط البدل واللين وتقليل ذوات الياء',ok:{badal:['tawassut'],yaa:['taqlil'],leen:['tawassut']},p:[616,633,641,642,644,656]},
  TayseerWarshAsbhany:{t:'warsh',q:'من طريق الأصبهاني، من المصباح',w:'قصر المنفصل',ok:{munfasil:['qasr']},p:[616,633,640,0,0,652]},
  TayseerKathir:{t:'bazzi',m:'qunbul',q:'من طريق الشاطبية',w:'قصر المنفصل وصلة ميم الجمع',ok:{},p:[617,633,640,641,642,654]},
  TayseerDoryBasry:{t:'duri_abi_amr',q:'من طريق الشاطبية',w:'توسط المنفصل',ok:{munfasil:['tawassut']},p:[617,634,641,642,643,0]},
  TayseerSosy:{t:'susi',q:'من طريق الشاطبية',w:'قصر المنفصل',ok:{munfasil:['qasr']},p:[616,634,641,642,643,0]},
  TayseerHesham:{t:'hisham',q:'من طريق الشاطبية',w:'توسط المنفصل',ok:{munfasil:['tawassut']},p:[616,637,644,645,646,0]},
  TayseerThakwan:{t:'ibn_dhakwan',q:'من طريق الشاطبية',w:'توسط المنفصل',ok:{munfasil:['tawassut']},p:[616,636,643,644,645,0]},
  TayseerKhalafHamza:{t:'khalaf_an_hamza',q:'من طريق الشاطبية',w:'ترك السكت على المفصول',ok:{sakt:['tark']},p:[616,633,640,641,642,0]},
  TayseerKhalafHamzaTayeba:{t:'khalaf_an_hamza',q:'من طريق الطيبة',w:'',ok:{},p:[616,635,642,0,0,644]},
  TayseerKhallad:{t:'khallad',q:'من طريق الشاطبية',w:'ترك السكت',ok:{sakt:['tark']},p:[616,633,640,641,642,0]},
  TayseerKesay:{t:'abu_al_harith',m:'duri_kisai',q:'من طريق الشاطبية',w:'توسط المنفصل',ok:{},p:[616,633,639,0,0,642]},
  TayseerJafar:{t:'ibn_wardan',m:'ibn_jammaz',q:'من طريق الدرة',w:'قصر المنفصل وصلة ميم الجمع',ok:{},p:[616,633,640,641,641,0]},
  TayseerYakob:{t:'ruways',m:'rawh',q:'من طريق الدرة',w:'قصر المنفصل',ok:{munfasil:['qasr']},p:[616,634,641,642,642,653]},
  TayseerKhalaf10:{t:'khalaf_al_ashir',q:'من طريق الدرة',w:'توسط المنفصل',ok:{},p:[616,632,638,639,639,641]}};
const W={munfasil:{tawassut:'توسط المنفصل',fuwayq:'فويق التوسط في المنفصل',qasr:'قصر المنفصل',tul:'طول المنفصل',qasr_misbah:'قصر المنفصل من المصباح',qasr_rawda:'قصر المنفصل من روضة المعدَّل'},silah:{sukun:'سكون ميم الجمع',silah:'صلة ميم الجمع'},
  badal:{qasr:'قصر البدل',tawassut:'توسط البدل',tul:'طول البدل'},yaa:{taqlil:'تقليل ذوات الياء',fath:'فتح ذوات الياء'},leen:{tawassut:'توسط اللين',tul:'طول اللين'}};
const saktN={khalaf_an_hamza:{sakt:'السكت على المفصول',tark:'ترك السكت على المفصول'},khallad:{sakt:'السكت على «أل» و«شيء»',tark:'ترك السكت'}};
const wname=(k,id,v)=>id==='sakt'?(saktN[k]||{})[v]:(W[id]||{})[v];
const rw=k=>k==='khalaf_al_ashir'?'قراءة خلف العاشر':'رواية '+N[k][0]+' عن '+N[k][1];
/* what he reads on the Taysir page of rawi k: line = what the page is; no = what he chose and it has not (no mushaf of that wajh), or where the rawi he chose stands (margin) */
function about(k){ const t=window.RiwPage&&RiwPage.tay(k), f=t&&T[t.key]; if(!f||!N[k]) return null; const inM=f.m===k, ch=window.RiwX&&RiwX.wajhOf?RiwX.wajhOf(k):{}, rows=window.RiwX&&RiwX.rowsOf?RiwX.rowsOf(k).map(x=>x[0]):Object.keys(ch);
  const chosen=[], other=[]; for(const id of rows){ const v=ch[id], n=v&&wname(k,id,v); if(!n||!f.ok[id]) continue; (f.ok[id].includes(v)?chosen:other).push(n); }
  // where the file's own wajh is said in one word for several (Hafs, Shu'ba: the length of the munfasil is the reader's), the one he chose is said
  const w=f.w==='مد المنفصل'?(chosen[0]||'مد المنفصل'):f.w; const line=(inM?'قراءة '+N[k][1]:rw(k))+'، '+f.q+(w?'، ب'+w:'');
  let no=''; if(inM) no='المتن رواية '+N[f.t][0]+'. أما رواية '+N[k][0]+' فلا توجد لها طبعة مستقلة، وهي في هامش هذه الطبعة.';
  if(other.length) no+=(no?' ':'')+'لا توجد طبعة من التيسير ب'+other.join(' و')+'.';
  // the same in one line, for a screen where the whole line would make the page smaller
  const short=(inM?N[k][1]:N[k][0]||N[k][1])+'، '+f.q.replace(/^من طريق /,'')+(w?'، '+w:'')+(!inM&&f.m?'، وفي هامشه '+N[f.m][0]:''), sno=other.length?'لا طبعة له ب'+other.join(' و'):inM?N[k][0]+' في هامش هذه الطبعة':'';
  return {key:t.key,line,no,short,sno,margin:inM,none:other.length>0,also:!inM&&f.m?'وفي هامشه رواية '+N[f.m][0]+'.':''}; }

// ---- the leaves before al-Fatiha ----
let SV={}; try{ SV=JSON.parse(LS('mus.tayF')||'{}')||{}; }catch(e){ SV={}; }
const SEC={cover:'الغلاف',series:'عن المصحف',basm:'البسملة',title:'صفحة العنوان',intro:'المقدمة',isnad:'إسناد القراءة وطريقها',signs:'طريقة العلامات والألوان',awjuh:'الأوجه المقدَّمة',waqf:'علامات الوقف'};
const run=(a,b,s)=>{ const o=[]; for(let i=a;a&&i<=b;i++) o.push([i,s]); return o; };
const HEAD=()=>[[1,'cover'],[2,'series'],[3,'basm'],[4,'title']];
function fromTable(k){ const f=T[k]; if(!f) return HEAD(); const [i,s0,s1,a0,a1,w]=f.p, d=4; return [...HEAD(),[615+d,'intro'],...run(616+d,i+d,'isnad'),...(s0?run(s0+d,s1+d,'signs'):[]),...(a0?run(a0+d,a1+d,'awjuh'):[]),...(w?[[w+d,'waqf']]:[])].sort((x,y)=>x[0]-y[0]); }
const front=k=>SV[k]&&SV[k].v===2&&SV[k].l&&SV[k].l.length>4?SV[k].l:fromTable(k);
const at=(k,p)=>{ const L=front(k), x=L[L.length-1+p]; return x||null; };   // p = 0 the leaf before al-Fatiha, going back to the cover
const bare=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا');
// the parts of the appendix by the names its outline gives them
const KIND=[['signs',/اصطلاحات الضبط/],['isnad',/اسناد/],['awjuh',/الاوجه|اوجه/],['waqf',/علامات الوقف/],['x',/./]];
const TRIED=new Set(), wants=k=>!!T[k]&&!TRIED.has(k)&&!(SV[k]&&SV[k].v===2);
// the number of the leaf that an outline's line points to, found among the leaves after Madinah's 604 by the leaf itself: the reader's own getPageIndex counts by the branches of the
// file's list of leaves, and in the Taysir files the branches say 0 (tayfast.js), so its answer would be wrong
async function leafNo(doc,r){ if(typeof r==='number') return r+1; if(!r||r.num==null) return 0; if(doc.leaves) return doc.leaves.indexOf(r.num)+1; if(!doc._ap) doc._ap=(async()=>{ const m=new Map(); for(let n=609;n<=doc.numPages;n++){ const g=await doc.getPage(n); if(g.ref) m.set(g.ref.num,n); } return m; })(); return (await doc._ap).get(r.num)||0; }
async function learn(k,doc){ try{ if(!doc||!wants(k)) return false; TRIED.add(k); const O=await doc.getOutline(); if(!O) return false; const P=[]; let base=0;
    const pg=async o=>{ try{ let d=o.dest; if(typeof d==='string') d=await doc.getDestination(d); return d?await leafNo(doc,d[0]):0; }catch(e){ return 0; } };
    const kids=o=>o.items||[], has=o=>kids(o).some(x=>/اصطلاحات الضبط/.test(bare(x.title))), ap=O.find(has), L=ap?kids(ap):O.concat(O.flatMap(kids));   // (the appendix by what it holds: its own name differs from file to file, «الملحق التعريفي للمصحف», «التعريف بالمصحف»; seen Dec 31 in four real files)
    if(ap) base=await pg(ap);
    for(const o of L){ const n=await pg(o); if(n>604) P.push([n,(KIND.find(x=>x[1].test(bare(o.title)))||['x'])[0]]); }
    P.sort((a,b)=>a[0]-b[0]); const sg=P.find(x=>x[1]==='signs'); if(!sg) return false; const end=n=>{ const y=P.find(x=>x[0]>n); return y?y[0]-1:n; }, out=HEAD(), first=base||P[0][0], lim=(a,m)=>Math.min(end(a),a+m-1);
    const is=P.find(x=>x[1]==='isnad'); if(first&&(!is||first<is[0])) out.push([first,'intro']); if(is) out.push(...run(is[0],lim(is[0],14),'isnad')); out.push(...run(sg[0],lim(sg[0],16),'signs'));
    const aw=P.find(x=>x[1]==='awjuh'); if(aw) out.push(...run(aw[0],lim(aw[0],8),'awjuh')); const wq=P.find(x=>x[1]==='waqf'); if(wq) out.push([wq[0],'waqf']);
    const seen=new Set(), l=out.filter(x=>x[0]<=doc.numPages&&!seen.has(x[0])&&seen.add(x[0])).sort((a,b)=>a[0]-b[0]); const was=front(k); SV[k]={n:doc.numPages,v:2,l}; try{ localStorage.setItem('mus.tayF',JSON.stringify(SV)); }catch(e){} return JSON.stringify(was)!==JSON.stringify(l)&&{was,l}; }catch(e){ return false; } }

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* the line under the page: s = {taysir, k, p (≤ 0 a front leaf), wait (the file is not here: nothing is shown under it), damra: the name of Sheikh Damra's volume, back: the page he came from} */
const two=(f,q)=>'<span class="f">'+f+'</span><span class="s">'+q+'</span>';
const GO=' <button type="button" data-em="1">اعرض مصحف المدينة</button>';   // his way back to the mushaf, always under the page of an edition
function cap(s){ if(s.damra) return two('<b>طبعة الشيخ توفيق ضمرة</b>، '+esc(s.damra)+GO,GO+' <b>طبعة الشيخ توفيق ضمرة</b>'); const a=about(s.k); if(!a) return '';
  if(s.p<1){ const x=at(a.key,s.p), t=RiwPage.tay(s.k); return '<b>'+esc(x?SEC[x[1]]:'مقدمة المصحف')+'</b>، طبعة التيسير: '+esc(t.title)+(s.back?' <button type="button" data-tb="1">ارجع إلى صفحة '+AR(s.back)+'</button>':'')+GO; }
  return two('<b>طبعة التيسير</b>، '+esc(a.line)+'.'+(a.no?'<i>'+esc(a.no)+'</i>':a.also?' '+esc(a.also):'')+GO,GO+' '+(a.sno?'<i>'+esc(a.sno)+'</i> · ':'')+'<b>طبعة التيسير</b>: '+esc(a.short)); }
const introAt=k=>{ const L=front(k), i=L.findIndex(x=>x[1]==='intro'); return L.length-(i<0?0:i); };   // how many leaves back from al-Fatiha the introduction stands
const css=document.createElement('style'); css.textContent=`
.imgwrap{position:relative}.tcap{position:absolute;left:0;right:0;top:100%;padding:3px 10px 0;direction:rtl;text-align:center;font-size:12.5px;line-height:1.5;color:#46584d;pointer-events:none;box-sizing:border-box}
.tcap b{color:#17603a;font-weight:700}.tcap i{display:block;font-style:normal;color:#a3261b}.tcap button{pointer-events:auto;margin:2px 4px 0;padding:3px 12px;min-height:32px;border:1px solid #2e9e4a;border-radius:16px;background:#fff;color:#17603a;font:inherit;font-weight:700}.tcap button[data-em]{min-height:28px;padding:1px 12px;margin:0 4px;white-space:nowrap}
.tcap .s{display:none}.tcap.slim{padding-top:1px;font-size:11.5px}.tcap.slim .f{display:none}.tcap.slim .s{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tcap.slim .s i{display:inline}
.tayi{font-size:14px;line-height:1.5;color:#1d2b24}.tayi i{display:block;font-style:normal;color:#a3261b}
.tayw{height:100%;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:12px;box-sizing:border-box;direction:rtl;text-align:center}.tayw h3{margin:0;font-size:20px;line-height:1.6;color:#17603a}.tayw .tayi{font-size:15.5px;line-height:1.7}
.tayw #tayBar{position:static;box-shadow:none;border:0;padding:0;font-size:15px}.tayw #tayBar .tacts{justify-content:center}`;
document.head.append(css);
window.TayBayan={T,N,about,front,at,wants,learn,cap,introAt,sec:x=>SEC[x]||'',info:k=>{ const a=about(k); return a?esc(a.line)+'.'+(a.no?'<i>'+esc(a.no)+'</i>':a.also?' '+esc(a.also):''):''; }};
})();
