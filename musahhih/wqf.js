/* «الوقف والابتداء» (his ask Dec 22 2026: «زود الوقف والابتداء على كل كلمة في المصحف»): the ruling of stopping at the word held, in the word panel.
   A book's ruling is shown under the book's own name and in its own term; a word no book speaks of gets the rule the books state for its kind, marked as the program's inference.
   data/wqf.json (built by quran-corrector/waqf/pack.py): T = [term, kind]; X = the books' own words; R = [degree, rule, [book, leaf]]; S[surah][ayah] = [one letter for each word, {word: [[book, term, 1 = he
   reports it from another | 2 = from a range he names, leaf of the scan, words]]}, {word: the mushaf's sign}]. */
(function(){ 'use strict';
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* the books' words are stored as the builder cut them: a bracket whose partner fell outside the piece is dropped, and a piece that stops on a particle,
   on the opening of the next sentence or on a comma ends with «…», so that a cut sentence is not read as the author's whole word */
const DNG=new Set('على في من عن إلى و أو ثم أن لأن لأنه وقوله قوله والوقف وكذلك قال وقال وقيل إلا حتى بين عند كما أي إن وإن فإن إذا وأما وهو ولا لم لن قد وقد التي الذي الذين بأن كأن وأن مثل نحو يعني بل لكن ولكن أم وعلى وفي ومن وعن ولم'.split(' ')), PR={')':'(',']':'[','}':'{','»':'«'};
function tidy(x){ x=String(x||''); const st=[], lone=new Set();
  for(let i=0;i<x.length;i++){ const c=x[i]; if('([{«'.includes(c)) st.push(i); else if(PR[c]){ let j=st.length-1; while(j>=0&&x[st[j]]!==PR[c]) j--; if(j<0) lone.add(i); else { st.splice(j+1).forEach(k=>lone.add(k)); st.pop(); } } }
  st.forEach(k=>lone.add(k)); let t=''; for(let i=0;i<x.length;i++) if(!lone.has(i)) t+=x[i]; t=t.replace(/\s{2,}/g,' ').trim();
  if(/[،:؛,]$/.test(t)) return t.replace(/\s*[،:؛,]+$/,'')+' …';
  const m=t.match(/([\u0621-\u064A\u064B-\u0652\u0670]+)$/); return m&&DNG.has(m[1].replace(/[\u064B-\u0652\u0670]/g,''))?t+' …':t; }
const B=[
 {k:'wq-manar',t:'منار الهدى',by:'الأشموني',s:{item:'waq74850',br:['ia801401','ia601401'],dir:'/3/items/waq74850',stem:'74850',off:-1,last:881,name:'منار الهدى في بيان الوقف والابتدا',ed:'أحمد بن محمد الأشموني، علّق عليه شريف أبو العلا العدوي، دار الكتب العلمية، ١٤٢٢هـ'}},
 {k:'wq-muktafa',t:'المكتفى',by:'الداني',s:{item:'AAlexandrina-029052',br:['ia802804','ia902804'],dir:'/11/items/AAlexandrina-029052',stem:'029052_المكتفى_فى_الوقف_والابتدا_فى_كتاب_الله_عز_وجل',off:3,last:705,name:'المكتفى في الوقف والابتدا',ed:'أبو عمرو الداني، تحقيق يوسف المرعشلي، مؤسسة الرسالة، ١٤٠٧هـ'}},
 {k:'wq-qat',t:'القطع والائتناف',by:'النحاس',s:{item:'ozkorallh_20181020',br:['ia802804','ia902804'],dir:'/17/items/ozkorallh_20181020',stem:'46008',off:-1,last:836,name:'القطع والائتناف',ed:'أبو جعفر النحاس، تحقيق عبد الرحمن بن إبراهيم المطرودي، دار عالم الكتب، ١٤١٣هـ'}},
 {k:'wq-idah',t:'إيضاح الوقف والابتداء',by:'ابن الأنباري',s:{item:'edwaebFP',br:['ia800709','ia600709'],dir:'/14/items/edwaebFP',stem:'edwaeb',off:-1,last:1199,name:'إيضاح الوقف والابتداء في كتاب الله عز وجل',ed:'أبو بكر ابن الأنباري، تحقيق محيي الدين عبد الرحمن رمضان، مجمع اللغة العربية بدمشق، ١٣٩٠هـ'}}];
const RAS=32;   /* leaf of Manar al-Huda where it calls stopping at the ends of ayat a sunna */
const SIGN={1:['ۖ','الوصل أولى مع جواز الوقف'],2:['ۗ','الوقف أولى مع جواز الوصل'],3:['ۚ','يجوز الوقف والوصل على السواء'],4:['ۘ','الوقف لازم'],5:['ۙ','لا يوقف عليه'],6:['ۛ','تعانق الوقف: إن وقفت على أحد الموضعين فلا تقف على الآخر'],9:['','في بعض طبعات مصحف المدينة علامة وقف هنا']};
const DEF={T:'تم الكلام عنده، ولا يتعلق به ما بعده لفظًا ولا معنى.',K:'ما بعده متعلق به في المعنى دون اللفظ.',H:'يحسن الوقف عليه، ولا يحسن الابتداء بما بعده لتعلقه به لفظًا ومعنى.',J:'يجوز الوقف عليه وتركه.',
 Q:'وقف غير صحيح: لا يُعرف منه المراد، أو يُفهم منه خلافه.',N:'وقف غير صحيح: هو متصل بما بعده، فلا يُقطع عنه.',X:'لم يتم الكلام بعد، فلا يُتعمد الوقف عليه إلا لضرورة كانقطاع النفس.'};
const GEN={T:'تام',K:'كافٍ',H:'حسن',J:'جائز',V:'وقف',X:'غير تام',N:'لا يوقف عليه',Q:'قبيح'}, COL={g:'#1d6b3a',a:'#9a6a00',r:'#b3261e',n:'#4d5b53'};
let D=null, P=null;
const load=()=>P||(P=fetch('data/wqf.json?v=5').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(j=>D=j).catch(e=>{ P=null; throw e; }));
function reg(){ const K=window.TafScan&&TafScan.BOOKS; if(!K) return false; for(const b of B) if(!K[b.k]) K[b.k]=b.s; return true; }
const cell=(s,a)=>D.S[s-1][a-1], ents=(s,a,j)=>{ const c=cell(s,a); return c[1]&&c[1][j]||[]; }, sign=(s,a,j)=>{ const c=cell(s,a); return c[2]&&c[2][j]||0; };
/* the kinds the books themselves give (not what they report from others); Ibn al-Anbari knows no «kafi»: his «hasan» holds it, so it counts only where no other book speaks */
function kinds(s,a,j){ const E=ents(s,a,j), own=E.filter(e=>!(e[2]&1)), k=new Set(own.filter(e=>e[0]!==3||!/^H$/.test(D.T[e[1]][1])).map(e=>D.T[e[1]][1])); if(own.some(e=>e[0]===3&&D.T[e[1]][1]==='H')&&!['T','K','J','V'].some(x=>k.has(x))) k.add('H'); return k; }
const has=(k,L)=>[...L].some(x=>k.has(x));
/* a place to stop and begin after, that no book forbids */
function good(s,a,j,n){ if(j===n-1) return true; const g=sign(s,a,j); if(g>=2&&g<=4) return true; const k=kinds(s,a,j); return has(k,'TKJV')&&!has(k,'NQ')||(k.has('H')&&g===1); }
const head=(s,a,j)=>{ const k=kinds(s,a,j), p=['T','K','H','J','V'].filter(x=>k.has(x)&&!(x==='V'&&['T','K','H','J'].some(y=>k.has(y)))), no=k.has('Q')?'Q':k.has('N')?'N':'';
  if(p.length) return {t:p.length>2||(no&&p.length>1)?'اختلفت فيه الكتب':p.map(x=>GEN[x]).join(' أو ')+(no?'، وقيل: '+GEN[no]:''),c:no?'a':p.some(x=>x!=='H'&&x!=='J')?'g':'a',d:p.length===1&&!no?DEF[p[0]]:'',p:1,h:p.length===1&&p[0]==='H',no};
  /* one author forbids it, while another is reported to stop there or the mushaf carries a stop sign */
  if(no){ const g=sign(s,a,j); if((g>=1&&g<=4)||g===9||ents(s,a,j).some(e=>e[2]&1&&/^[TKHJV]$/.test(D.T[e[1]][1]))) return {t:GEN[no]+'، وفيه خلاف',c:'a',d:'',no}; return {t:GEN[no],c:'r',d:DEF[no],no}; } if(k.has('X')) return {t:'غير تام',c:'a',d:DEF.X,no:'X'}; return null; };
function pane(el,a,wi,W,nextA){ const s=a.s, n=W.length, c=cell(s,a.a)[0][wi], E=ents(s,a.a,wi), end=wi===n-1, g=sign(s,a.a,wi); let H=E.length?head(s,a.a,wi):null, h='', src='';
  const w3=i=>W.slice(i,i+3).join(' '), pdf=(b,l,t)=>'<button type="button" class="ghb" data-wqz="'+b+':'+l+'">'+(t?esc(t)+'، ':'')+'صفحة الكتاب <bdi>pdf</bdi></button>';
  if(E.length){ if(!H) H={t:D.T[E[0][1]][1]==='R'?'لم يرتضه المؤلف':'نُقل فيه: '+E.map(e=>D.T[e[1]][0]).filter((x,i,L)=>x!=='ردّ'&&L.indexOf(x)===i).join(' أو '),c:'a',d:'',p:0};
    /* one line for each book; what it reports from others stands apart */
    const G=[]; for(const e of E){ const k=e[0]+(e[2]&1?'r':''), q=G.find(x=>x.k===k); if(q) q.L.push(e); else G.push({k,b:e[0],r:e[2]&1?1:0,L:[e]}); }
    const O='TKHJVXNQR'; G.sort((x,y)=>(x.r-y.r)||O.indexOf(D.T[x.L[0][1]][1])-O.indexOf(D.T[y.L[0][1]][1]));
    let best=-1,bl=0; G.forEach((q,i)=>{ q.x=q.L.map(e=>e.length>4?D.X[e[4]]:'').filter((x,i,L)=>x&&!L.some((y,k)=>k!==i&&y&&(k<i?y.includes(x.slice(0,30)):y.length>x.length&&y.includes(x.slice(0,30))))); const m=q.x.join('').length*(q.r?.5:1)*(q.L[0][2]&2?.6:1); if(m>bl){ bl=m; best=i; } });
    h+='<div class="wqL">'+G.map((q,i)=>'<div class="wqR'+(q.x.length?' wqx':'')+(i===best?' on':'')+'" data-wqr="'+i+'"><b>'+q.L.map(e=>D.T[e[1]][0]).filter((x,i,L)=>L.indexOf(x)===i).map(x=>esc(x==='ردّ'?'لم يرتضه':x)).join(' / ')+'</b><span>'+esc(B[q.b].t)+'، '+esc(B[q.b].by)+(q.r?' (ينقله عن غيره)':'')+'</span>'+pdf(q.b,q.L[0][3])+'</div>').join('')+'</div>'
      +G.map((q,i)=>q.x.length?'<div class="wqX" data-wqt="'+i+'"'+(i===best?'':' hidden')+'><small>'+(q.L[0][2]&2?'مما عمّه قول ':'نص ')+esc(B[q.b].by)+':</small> '+q.x.map(x=>esc(tidy(x))).join('<br>')+'</div>':'').join('');
    if(E.some(e=>e.length>4&&/قرأ|قراءة|قرئ|القراء/.test(D.X[e[4]]))) src='قد يتغير الحكم هنا بتغير القراءة كما في النص.'; }
  else if(c==='y') { H={t:'رأس آية',c:'g',d:'',p:1}; h='<div class="wqX"><small>استنباط البرنامج:</small> لم نجد لهذا الموضع حكمًا في الكتب الأربعة، والوقف على رؤوس الآي سنة كما في منار الهدى. '+pdf(0,RAS)+'</div>'; }
  /* no book speaks of it but the mushaf carries a stop sign: the sign rules, not the program's own rule */
  else if(g>=1&&g<=4) { H={t:['','يجوز الوقف، والوصل أولى','الوقف أولى','يجوز الوقف والوصل','وقف لازم'][g],c:'g',d:'',p:1}; h='<div class="wqX"><small>من علامة مصحف المدينة:</small> لم تذكر الكتب الأربعة هذا الموضع.</div>'; }
  else if(c==='z'||g===9) { H={t:'لم تذكره الكتب الأربعة',c:'n',d:'',no:'Z'}; h='<div class="wqX"><small>لم يقطع البرنامج فيه بحكم.</small> لم يعدّه أحد منهم موضع وقف، فالأصل وصله بما بعده.</div>'; }
  else { const r=D.R[parseInt(c,36)], q=r[0]==='ق', M=/^كل كلمة/.test(r[1]); H={t:q?'قبيح':'ناقص (غير تام)',c:q?'r':'a',d:q?DEF.Q:DEF.X,no:'P'};
    h='<div class="wqX"><small>استنباط البرنامج من القاعدة، وليس نص كتاب في هذه الكلمة:</small> '+(M?esc(r[1]):'لا يوقف على '+esc(r[1]))+(/حرف الإيجاب/.test(r[1])?'، لأنه يوهم النفي المطلق قبل ذكر المستثنى':'')+'. وبعده هنا «'+esc(W[wi+1]||'')+'» من تمامه. '+pdf(r[2][0],r[2][1],B[r[2][0]].t)+'</div>'; }
  /* where to begin again: after an accepted stop, or back at the word that follows the last one */
  let b=''; const nx=end?(nextA?nextA.u.split(' ').slice(0,3).join(' '):''):w3(wi+1), ok=good(s,a.a,wi,n)||(H.p&&!H.h&&!H.no);
  let st=wi; while(st>0&&!good(s,a.a,st-1,n)) st--; let to=wi+1; while(to<n-1&&!good(s,a.a,to,n)) to++;
  const back='ارجع إلى «'+esc(w3(st).split(' ').slice(0,Math.max(2,Math.min(3,wi-st+1))).join(' '))+'»', q1=end?null:head(s,a.a,to), reach=end?'':', وأقرب وقف بعده «'+esc(W.slice(Math.max(wi+1,to-1),to+1).join(' '))+'» ('+(q1&&q1.p?q1.t.split('،')[0].replace('اختلفت فيه الكتب','على خلاف'):to===n-1?'رأس الآية':'علامة المصحف')+')';
  if(end) b=nx?'ابتدئ بالآية التي بعدها: «'+esc(nx)+'».':'هذا آخر المصحف.'; else if(ok) b='ابتدئ بما بعده: «'+esc(nx)+'».';
  else if(H.p&&H.no) b='من أخذ بالوقف ابتدأ بما بعده: «'+esc(nx)+'»، ومن منعه وصل.'; else if(H.h) b='لا تبتدئ بما بعده، بل '+back+' وصِل.'; else b='إن انقطع نفسك ف'+back+reach.replace(', ','، ')+'.';
  if(!end&&E.some(e=>e.length>4&&/^وأقبح من هذا النوع|^كأن يقف بين القول/.test(D.X[e[4]]))) b+=' ولا تبتدئ بـ«'+esc(nx)+'»، فهو ابتداء قبيح.';
  h+='<div class="wqB"><b>كيف تبتدئ</b> '+b+(end&&E.length&&H.no?' <span>والوقف على رؤوس الآي سنة كما في منار الهدى.</span>':'')+'</div>'; if(g) h+='<div class="wqB"><b>علامة المصحف</b> '+(SIGN[g][0]?'<i>◌'+SIGN[g][0]+'</i> ':'')+SIGN[g][1]+'.</div>';
  let rw='hafs'; try{ rw=localStorage.getItem('mus.riw')||'hafs'; }catch(e){} if(rw!=='hafs') src='الموضع على لفظ رواية حفص وعدّ الكوفيين، وقد يختلف الحكم في الرواية المختارة.'+(src?' '+src:'');
  el.className='wqP'; el.innerHTML='<div class="wqH" style="color:'+COL[H.c]+'">'+esc(H.t)+'</div>'+(H.d?'<div class="wqD">'+H.d+'</div>':'')+h+(src?'<div class="wqS">'+src+'</div>':''); trim(el); /* the panel may be drawn before it is shown, or grow once the mushaf font arrives */ window.requestAnimationFrame&&requestAnimationFrame(()=>trim(el)); for(const t of [150,500,1200]) setTimeout(()=>trim(el),t); }
/* the whole section stays on one screen: a long quotation is cut to the lines there is room for, and a touch on it opens the rest */
function trim(el){ const V=el.closest&&el.closest('dialog'); if(!V||!V.clientHeight||el.querySelector('.wqX[data-open]:not([hidden])')) return; const over=()=>V.scrollHeight-V.clientHeight; if(over()<4) return;
  const x=[...el.querySelectorAll('.wqX[data-wqt]')].find(q=>!q.hidden);
  if(x){ const lh=parseFloat(getComputedStyle(x).lineHeight)||27, n=Math.floor((x.offsetHeight-over())/lh); if(n>=1){ x.classList.add('cut'); x.style.webkitLineClamp=n; return; } x.hidden=true; const r=el.querySelector('.wqR.on'); if(r) r.classList.remove('on'); }
  if(over()>3) el.classList.add('wqT'); }
function css(){ if(document.getElementById('wqfCss')) return; const c=document.createElement('style'); c.id='wqfCss'; c.textContent='.wqX[hidden]{display:none!important}.wqT{line-height:1.45}.wqT .wqH{font-size:19px;line-height:1.25}.wqT .wqD{font-size:13px;margin:0}.wqT .wqL{margin:0}.wqT .wqS{font-size:13px}.wqT .wqR b{font-size:14.5px;min-width:0}.wqT .wqR span{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wqT .wqR .ghb{padding:0}.wqT .wqB{font-size:14px;line-height:1.5;margin:2px 0}.wqX.cut{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}.wqP{background:#fff;line-height:1.55;color:#1a1a1a}.wqH{font-size:25px;font-weight:700;text-align:center;line-height:1.35;margin:0}.wqD{text-align:center;font-size:14.5px;color:#4d5b53;margin:0 0 4px}.wqL{margin:4px 0}.wqR{display:flex;align-items:baseline;gap:8px;padding:1px 0;border-bottom:1px solid #eef2ef}.wqR b{font-size:17px;color:#1d3b28;min-width:62px}.wqR.on b{color:#1d6b3a}.wqR span{flex:1;font-size:14px;color:#333}.wqR .ghb{white-space:nowrap;padding:4px 0;margin:0}.wqx{cursor:pointer}.wqx b{text-decoration:underline dotted #9bb5a4;text-underline-offset:5px}.wqX{font-size:16px;line-height:1.65;margin:5px 0}.wqX small,.wqS{font-size:13px;color:#5d6b64}.wqX .ghb{padding:2px 0;margin:0;display:inline}.wqB{font-size:16px;margin:4px 0}.wqB b{color:#1d6b3a}.wqB i{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-style:normal;font-size:25px;color:#b3261e;line-height:1}.wqB span{color:#5d6b64;font-size:14px}'; document.head.append(c); }
async function fill(el,a,wi,W,nextA){ css(); try{ await load(); if(W.length!==cell(a.s,a.a)[0].length) W=a.u.split(' '); reg(); if(window.TafScan&&TafScan.ghName) TafScan.ghName(208,'',1,1); }catch(e){ if(el.isConnected) el.textContent='يحتاج هذا القسم إلى اتصال بالإنترنت أول مرة.'; return; } if(el.isConnected) pane(el,a,wi,W,nextA); }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target, z=t&&t.closest('[data-wqz]'); if(z){ e.stopPropagation(); e.preventDefault(); if(!reg()) return; const [b,l]=z.dataset.wqz.split(':').map(Number); TafScan.zoom(B[b].k,l); return; }
  const cu=t&&t.closest('.wqX.cut'); if(cu){ cu.classList.remove('cut'); cu.dataset.open='1'; return; }
  const r=t&&t.closest('.wqx[data-wqr]'); if(r){ const p=r.closest('.wqP'), i=r.dataset.wqr; p.querySelectorAll('.wqR').forEach(x=>x.classList.toggle('on',x===r)); p.querySelectorAll('[data-wqt]').forEach(x=>{ x.hidden=x.dataset.wqt!==i; if(!x.hidden) x.dataset.open='1'; }); } },true);
window.Wqf={fill,pane,load,head:(s,a,j)=>D&&head(s,a,j),BOOKS:B,tidy};
})();
