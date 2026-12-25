// البحث اللغوي داخل صندوق البحث الواحد (adawat.js): شروط الكلمة، وكلمتان معًا أو متتاليتان، وأول الآية وآخرها، والصيغ والسور، والبحث داخل النتائج.
// طلب الشيخ أحمد ٢٤ ديسمبر ٢٠٢٦ «استفد كذلك من تطبيق باحوث إن أمكن». البيانات: المدونة القرآنية العربية (morph.js)؛ لا نص ولا بيانات من ذلك التطبيق.
// كل عدد يُحسب على الجهاز: الكلمة هي ما بين فراغين في رسم المصحف (٧٧٬٤٣٣ كلمة)، والآية بالعدّ الكوفي على رواية حفص.
window.Bahth=(function(){
'use strict';
const C=()=>window.MushafCtx, M=()=>window.Morph;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }};
const pl=(n,one,two,few,many)=>n===1?one:n===2?two:AR(n)+' '+(n%100>=3&&n%100<=10?few:many);
const nWord=n=>pl(n,'كلمة واحدة','كلمتان','كلمات','كلمة'), inAya=n=>pl(n,'آية واحدة','آيتين','آيات','آية'), inSur=n=>pl(n,'سورة واحدة','سورتين','سور','سورة'), nAya=n=>pl(n,'آية واحدة','آيتان','آيات','آية');

// ---------- شروط الكلمة: لا يُعرض شرط إلا إذا علّمته المدونة؛ في كل سطر يُختار واحد ----------
const COND=[
  ['النوع',[['ism','اسم','اسم'],['fil','فعل','فعل']]],
  ['زمن الفعل',[['madi','ماضٍ','فعل ماضٍ'],['mudari','مضارع','فعل مضارع'],['amr','أمر','فعل أمر']]],
  ['بناؤه',[['majhul','للمجهول','فعل مبني للمجهول']]],
  ['فاعله',[['mutk','متكلم','فعل للمتكلم'],['mukh','مخاطب','فعل للمخاطب'],['ghaib','غائب','فعل للغائب']]],
  ['المشتق',[['fail','اسم فاعل','اسم فاعل'],['mafuul','اسم مفعول','اسم مفعول']]],
  ['آخره وأوله',[['al','بأل','معرّفة بأل'],['nun','منوَّن','منوّنة']]],
  ['العدد',[['muth','مثنى','مثنى'],['jam','جمع','جمع']]],
  ['الإعراب',[['raf','مرفوع','مرفوعة'],['nasb','منصوب','منصوبة'],['jarr','مجرور','مجرورة'],['jazm','مجزوم','مجزومة']]]];
const BIT={}, CT={}, GRP={}; { let b=0; for(const [g,L] of COND) for(const [k,t,s] of L){ BIT[k]=1<<b++; CT[k]={t,s}; GRP[k]=L.map(x=>x[0]); } }
const NOUN=new Set('N PN ADJ LOC T PRON DEM REL IMPN'.split(' '));
// جموع تكسير لم تعلّمها المدونة جمعًا
const JAM=new Set(['أكنة','غيوب','خضر','كسالي','فردي','شهب','صياصي','معاذير','أقاويل','بدن','حجور','رعاء','ذلل','نذور','رجوم']);
const bare=s=>String(s).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/ى/g,'ي').replace(/ة$/,'ة');
function bits(wd){ if(wd.b!=null) return wd.b; let b=0; const S=wd.seg.filter(x=>x.k==='STEM'), x=S.find(q=>q.F.some(f=>f.startsWith('ROOT:')))||S[S.length-1], on=k=>{ b|=BIT[k]; };
  if(x){ const F=x.F, has=f=>F.includes(f), pg=F.find(f=>/^[123][MF]?[SDP]$/.test(f))||'';
    if(x.t==='V'){ on('fil'); if(has('PERF')) on('madi'); if(has('IMPF')) on('mudari'); if(has('IMPV')) on('amr'); if(has('PASS')) on('majhul');
      if(pg[0]==='1') on('mutk'); if(pg[0]==='2') on('mukh'); if(pg[0]==='3') on('ghaib');
      if(has('IMPF')){ const nis=/^[23]FP$/.test(pg), tawk=wd.seg.some(q=>q.F[1]==='+n:EMPH')&&/^(?:[123]MS|3FS|1S|1P)$/.test(pg);   // مبني مع نون النسوة ونون التوكيد المباشرة، كما في morph.js
        if(!nis&&!tawk) on(has('MOOD:JUS')?'jazm':has('MOOD:SUBJ')?'nasb':'raf'); } }
    else { if(wd.root||NOUN.has(x.t)) on('ism'); if(has('PCPL')) on(has('ACT')?'fail':'mafuul');
      if(wd.seg.some(q=>q.F[1]==='Al+')) on('al'); if(/[ًٌٍ]/.test(M().ar(x.f))) on('nun');
      const g=F.find(f=>/^[MF]?[DP]$/.test(f)); if(g) on(/D$/.test(g)?'muth':'jam'); else if(wd.lem&&JAM.has(bare(wd.lem))) on('jam');
      if(has('NOM')) on('raf'); if(has('ACC')) on('nasb'); if(has('GEN')) on('jarr'); } }
  return wd.b=b; }
const okc=(b,c)=>{ for(const k in c) if(c[k]>0?!(b&BIT[k]):(b&BIT[k])) return false; return true; };

// ---------- الكلمة المكتوبة ← مواضعها ----------
let DB=null; const W=(s,a,w)=>DB.W.get(s+':'+a)[w];
function words(q){ const t=String(q||'').trim().split(/[\s،,+]+/).filter(Boolean); if(t.length>1&&t.every(x=>M().sk(x).length<=1)) return [t.join('')]; return t.slice(0,4); }   // «ع ل م» جذر واحد
function token(txt,pick){ const r=M().rootsFor(DB,txt); if(!r) return {txt,none:1,occ:[]}; if(r.r){ const k=r.r.includes(pick)?pick:r.r[0], L=DB.roots.get(k); return {txt,root:k,disp:L.disp,alt:r.r.slice(0,6),occ:L}; }
  const f=M().LV[r.lv], occ=[]; for(const [k,A] of DB.W){ const p=k.split(':'); A.forEach((wd,i)=>{ if(wd&&(f(wd.form)===r.t||f(wd.lem)===r.t)) occ.push({s:+p[0],a:+p[1],w:i,lem:wd.lem,pos:wd.pos}); }); } return {txt,disp:txt,noroot:r.pos||'كلمة',occ}; }
// الصيغة بحركاتها: كما في المصحف بلا علامات الوقف والمد وما يجلبه وصلها بما قبلها وبعدها
const FN=new Map(), clean=w=>{ let v=FN.get(w); if(v==null){ v=w.replace(/[\u06D6-\u06DE\u06E0-\u06E4\u06E7-\u06EF\u0653\u0640\u08D3-\u08EF]/g,'').replace(/[\u08F0-\u08F2]/g,c=>({'\u08F0':'\u064B','\u08F1':'\u064C','\u08F2':'\u064D'}[c])).replace(/^([\u0621-\u064A])([\u064E-\u0650]?)\u0651/,'$1$2').replace(/([\u064E-\u0650])\u0651/g,'\u0651$1'); FN.set(w,v); } return v; };
const TK=new Map(); function toks(a){ const k=a.s+':'+a.a; let t=TK.get(k); if(!t){ const U=a.u.split(' '), at=[]; U.forEach((x,i)=>{ if(!/^[\u06D6-\u06ED\u06DD]+$/.test(x)) at.push(i); }); TK.set(k,t={U,at}); } return t; }
const form=o=>{ const a=C().idx()[o.s+':'+o.a], t=a&&toks(a); return t?clean(t.U[t.at[o.w]]||''):''; };

// ---------- الحالة ----------
const REL=[['seq','متتاليتان'],['ord','الأولى ثم الثانية'],['any','في آية واحدة'],['not','الأولى دون الثانية'],['ends','أول الآية وآخرها']], POS=[['any','أي موضع'],['first','أول الآية'],['last','آخر الآية']];
const fresh=q=>({q:q||'',c:[{},{},{},{}],lem:['','','',''],frm:['','','',''],pick:['','','',''],rel:'',pos:'any',sura:0});
let S=fresh(''), SC=null, panel='', cur=0, O=null, T=[];      // SC: نطاق «في هذه النتائج» {keys,say,n}
const filt=(i,x)=>{ const c=S.c[i], l=S.lem[i], f=S.frm[i]; return T[i].occ.filter(o=>(!SC||SC.keys.has(o.s+':'+o.a))&&(!x||x!=='c')&&okc(bits(W(o.s,o.a,o.w)),c)&&(x==='l'||!l||o.lem===l)&&(x==='l'||x==='f'||!f||form(o)===f)); };
const byAya=L=>{ const m=new Map(); for(const o of L){ const k=o.s+':'+o.a, e=m.get(k); if(e) e.push(o.w); else m.set(k,[o.w]); } return m; };
const len=k=>DB.W.get(k).length;
// يوزّع الكلمات على مواضع مختلفة (كلمتان من جذر واحد لا تقعان على كلمة واحدة)
function apart(P,i,used){ if(i>=P.length) return true; for(const w of P[i]) if(!used.has(w)){ used.add(w); if(apart(P,i+1,used)) return true; used.delete(w); } return false; }
// آيات تجمع الكلمات بالعلاقة المطلوبة: مفتاح الآية ← {ws, at}
function combine(maps,rel){ const out=new Map(), n=maps.length;
  if(rel==='not'){ for(const [k,w] of maps[0]) if(maps.slice(1,-1).every(m=>m.has(k))&&!maps[n-1].has(k)) out.set(k,{ws:w,at:w[0]}); return out; }
  for(const [k,w0] of maps[0]){ const P=maps.map(m=>m.get(k)); if(P.some(x=>!x)) continue;
    if(rel==='any'){ if(apart(P,0,new Set())){ const ws=[...new Set(P.flat())].sort((x,y)=>x-y); out.set(k,{ws,at:ws[0]}); } }
    else if(rel==='seq'){ const runs=w0.filter(w=>P.every((x,i)=>x.includes(w+i))); if(runs.length) out.set(k,{ws:runs.flatMap(w=>P.map((_,i)=>w+i)),at:runs[0],runs}); }
    else if(rel==='ord'){ let b=null; for(const w of w0){ const r=[w]; for(let i=1;i<n;i++){ const y=P[i].find(v=>v>r[i-1]); if(y==null) break; r.push(y); } if(r.length===n&&(!b||r[n-1]-r[0]<b[n-1]-b[0])) b=r; } if(b) out.set(k,{ws:b,at:b[0]}); }
    else if(rel==='ends'){ const e=len(k)-1; if(n===2&&e>0&&w0.includes(0)&&P[1].includes(e)) out.set(k,{ws:[0,e],at:0}); } }
  return out; }
function place(res,pos,n){ if(pos==='any') return res; const out=new Map(); for(const [k,x] of res){ const e=len(k)-1, st=x.runs||x.ws, w=st.filter(v=>pos==='first'?v===0:v+n-1===e); if(w.length) out.set(k,{ws:w.flatMap(v=>Array.from({length:n},(_,i)=>v+i)),at:w[w.length-1],runs:x.runs&&w}); } return out; }
const posable=()=>T.length===1||S.rel==='seq';
function calc(){ const maps=T.map((_,i)=>byAya(filt(i))), n=T.length, R={rels:{},poss:{}}; let base;
  if(n===1){ base=new Map([...maps[0]].map(([k,w])=>[k,{ws:w,at:w[0]}])); }
  else { const all={}; for(const [r] of REL){ if(r==='ends'&&n!==2) continue; all[r]=combine(maps,r); R.rels[r]=all[r].size; } if(!S.rel) S.rel=R.rels.seq?'seq':R.rels.any?'any':'seq'; base=all[S.rel]||new Map(); }
  if(posable()) for(const [p] of POS) R.poss[p]=place(base,p,n).size; else S.pos='any';
  R.res=place(base,S.pos,n); R.sur=new Map(); for(const k of R.res.keys()){ const s=+k.split(':')[0]; R.sur.set(s,(R.sur.get(s)||0)+1); }
  if(S.sura){ if(!R.sur.has(S.sura)) S.sura=0; else for(const k of [...R.res.keys()]) if(+k.split(':')[0]!==S.sura) R.res.delete(k); }
  return R; }
const occ1=R=>{ let n=0; for(const x of R.res.values()) n+=x.runs?x.runs.length:x.ws.length; return n; };

// ---------- الجملة التي تقول ما يُبحث عنه ----------
function one(i,s){ s=s||S; const t=T[i], c=s.c[i]||{}, y=[], n=[]; for(const k in c) (c[k]>0?y:n).push(CT[k].s); const f=s.frm[i]||s.lem[i];
  return 'كلمة '+(t.root?'جذرها ('+esc(t.disp)+')':'('+esc(t.txt)+')')+(f?' بصيغة «'+esc(f)+'»':'')+(y.length?'، وهي '+y.join('، و'):'')+(n.length?'، وليست '+n.join('، ولا '):''); }
function say(){ const n=T.length; let t; if(n===1) t=(S.pos==='first'?'آية أولها ':S.pos==='last'?'آية آخرها ':'آية فيها ')+one(0);
  else if(S.rel==='ends') t='آية أولها '+one(0)+'، وآخرها '+one(1);
  else if(S.rel==='seq') t=(S.pos==='first'?'آية أولها ':S.pos==='last'?'آية آخرها ':'آية فيها ')+T.map((_,i)=>one(i)).join('، وبعدها مباشرة ');
  else if(S.rel==='ord') t='آية فيها '+T.map((_,i)=>one(i)).join('، ثم ');
  else if(S.rel==='not') t='آية فيها '+T.slice(0,-1).map((_,i)=>one(i)).join('، و')+'، وليس فيها '+one(n-1);
  else t='آية فيها '+T.map((_,i)=>one(i)).join('، وفيها ');
  return t+(S.sura?'، في سورة '+esc(C().D().names[S.sura-1]):''); }

// ---------- الرسم ----------
const CSS=`
.bh .bhS{border:1px solid #cfe3d6;border-radius:12px;padding:6px 10px;font-size:15px;line-height:1.6;display:flex;gap:8px;align-items:flex-start;justify-content:space-between}
.bh .bhS b{color:var(--green)}.bh .bhS button,.bhSc button{flex:none;font:inherit;font-size:14px;min-width:44px;min-height:36px;border:0;background:none;color:var(--green)}
.bh .chips{gap:5px;margin-top:6px}.bh .chips button,.bhC button{min-height:36px;padding:2px 10px;font-size:14px}.bh .chips button small,.bhC button small{font-size:13px;opacity:.75}
.bh .bhT button{background:#fff;color:#1d3b28;border-color:#b9c9bd}
.bhG{display:grid;grid-template-columns:auto 1fr;gap:5px 8px;align-items:center;margin-top:4px}.bhG>span{font-size:14px;color:var(--soft)}.bhG .chips{margin:0}
.bhC{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.bh .chips button.no,.bh .chips button.no[aria-pressed]{background:#fff;color:var(--red);border-color:var(--red)}
.bh .chips button:disabled{opacity:.35}.bh .qf{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:21px;line-height:1.6}
.bhSc{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;color:#1d3b28;border-bottom:1px solid var(--line);margin-bottom:6px}
.adw .res .bhm{font:inherit;font-size:13px;color:var(--green);background:none;border:0;padding:6px 0;text-decoration:underline}
.bhN{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 2px 2px;font-size:15px}.bhN button{flex:none;font:inherit;font-size:14px;min-height:36px;border:0;background:none;color:var(--green);text-decoration:underline}
.bhK{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px}.bhK button{flex:none}
@media (max-height:700px){.bhp #adwK,.bhp .bhS{display:none}.bh .chips{gap:4px;margin-top:2px}.bh .chips button,.bhC button{min-height:30px;padding:1px 9px;font-size:13px}.bhG{gap:3px 8px}.bh .bhS{font-size:14px;line-height:1.4;padding:0 10px}.bhS button,.bhSc button,.bhN button{min-height:30px}.bh .bhK button{padding:4px 12px}.bhN{margin:2px 2px 0}}
`;
let styled=0; function style(){ if(styled) return; styled=1; const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }
const chip=(at,on,x,cls,off)=>'<button type="button" '+at+' aria-pressed="'+!!on+'"'+(cls?' class="'+cls+'"':'')+(off?' disabled':'')+'>'+x+'</button>', num=n=>' <small>'+AR(n)+'</small>';
const scope=()=>SC?'<div class="bhSc"><span>ضمن '+inAya(SC.n)+' من بحثك السابق: '+SC.say+'</span><button type="button" data-bx="unscope">إلغاء</button></div>':'';
// سطر النتيجة: ما حول كل كلمة مطلوبة، وبينها «…»
function row(a,ws,cont,mut){ const U=a.u.split(' '), L=[...new Set(ws)].sort((x,y)=>x-y).slice(0,4), w=i=>U[i].replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').length+1, on=new Set(L); let n=L.reduce((s,i)=>s+w(i),0);
  for(let go=1;go;){ go=0; for(const i of L) for(const d of [1,-1]){ let j=i; while(on.has(j)) j+=d; if(j<0||j>=U.length||n+w(j)>25) continue; n+=w(j); on.add(j); go=1; } }
  const I=[...on].sort((x,y)=>x-y), hit=new Set(ws); let h=I[0]>0?'… ':''; I.forEach((i,x)=>{ if(x) h+=i-I[x-1]>1?' … ':' '; h+=hit.has(i)?'<mark>'+esc(U[i])+'</mark>':esc(U[i]); }); if(I[I.length-1]<U.length-1||cont) h+=' …';
  return '<div role="button" class="res slim" data-k="'+a.s+':'+a.a+'"><div class="q">'+h+'</div><div class="p">'+esc(C().D().names[a.s-1])+' '+AR(C().num?C().num(a):a.a)+'<br>'+(C().num&&C().num(a)!==a.a?'بعدّ حفص '+AR(a.a)+'<br>':'')+(mut&&like(a)?'<button type="button" class="bhm" data-bm="'+a.s+':'+a.a+':'+ws[0]+'">المتشابه</button>':'صفحة '+AR(C().pageOf(a)))+'</div></div>'; }
const LK=new Map(), like=a=>{ const k=a.s+':'+a.a; let v=LK.get(k); if(v==null){ v=0; try{ v=C().mutFind?C().mutFind(a).length:0; }catch(e){} LK.set(k,v); } return v; };
function openLike(v){ const [s,a,w]=v.split(':'); if(!window.__mus) return; try{ document.getElementById('adwSrch').close(); }catch(e){} const A=C().idx()[s+':'+a]; C().select(A); __mus.openWord(s+':'+a,+w); const b=document.querySelector('#wdBody .wtabs [data-wt="mut"]'); if(b) setTimeout(()=>b.click(),30); }
// أزرار كثيرة: صفحة صفحة بما تتسع له الشاشة، فلا تمرير
function pages(R,items,draw){ const d=R.closest('dialog'), box=document.createElement('div'), nav=document.createElement('div'); box.className='bhC'; nav.className='srP'; R.append(box,nav); const st=[0]; let p=0;
  const show=()=>{ const vv=window.visualViewport, H=Math.min(innerHeight,vv?vv.height:innerHeight), mx=parseFloat(getComputedStyle(d).maxHeight), room=Math.max(120,Math.min(H-8,mx>0?mx:H)-(box.getBoundingClientRect().top-d.getBoundingClientRect().top+d.scrollTop)-88); box.innerHTML=''; nav.innerHTML=''; let i=st[p];
    for(;i<items.length;i++){ box.insertAdjacentHTML('beforeend',draw(items[i])); if(i>st[p]&&box.offsetHeight>room){ box.lastElementChild.remove(); break; } }
    const say=()=>{ if(p||i<items.length){ nav.innerHTML='<button type="button" class="sec" data-g="-1"'+(p?'':' disabled')+'>السابقة</button><span>'+AR(st[p]+1)+' إلى '+AR(i)+' من '+AR(items.length)+'</span><button type="button" class="sec" data-g="1"'+(i<items.length?'':' disabled')+'>التالية</button>'; nav.onclick=e=>{ const b=e.target.closest('[data-g]'); if(!b) return; e.stopPropagation(); if(b.dataset.g==='1') st[++p]=i; else p--; show(); }; } };
    say(); while(d.scrollHeight>d.clientHeight+1&&i>st[p]+1){ box.lastElementChild.remove(); i--; say(); } };
  show(); return ()=>{ if(!box.isConnected) return; st.length=1; p=0; show(); }; }

const back=t=>'<div class="bhK"><span class="small">'+(t||'')+'</span><button type="button" class="sec" data-bx="back">رجوع إلى النتائج</button></div>';
const which=()=>T.length>1?'<div class="chips">'+T.map((t,i)=>chip('data-bi="'+i+'"',i===cur,esc(t.disp||t.txt))).join('')+'</div>':'';
function condPanel(R){ const L=T[cur].occ.filter(o=>!SC||SC.keys.has(o.s+':'+o.a)), c=S.c[cur], keep=L.filter(o=>(!S.lem[cur]||o.lem===S.lem[cur])&&(!S.frm[cur]||form(o)===S.frm[cur])).map(o=>bits(W(o.s,o.a,o.w))), any=keep.reduce((s,b)=>s|b,0);
  const cnt=k=>{ const d={}; for(const x in c) if(!GRP[k].includes(x)||c[x]<0&&x!==k) d[x]=c[x]; d[k]=1; return keep.filter(b=>okc(b,d)).length; };
  let h=which()+'<div class="bhG">'; for(const [g,X] of COND){ const Y=X.filter(x=>any&BIT[x[0]]&&(c[x[0]]||cnt(x[0]))); if(!Y.length) continue; h+='<span>'+g+'</span><div class="chips">'+Y.map(([k,t])=>{ const n=cnt(k), v=c[k]||0; return chip('data-bc="'+k+'"',v>0,(v<0?'غير ':'')+t+num(n),v<0?'no':'',!n&&!v); }).join('')+'</div>'; }
  R.innerHTML=h+'</div>'+back('لمسة تشترط، وثانية تستبعد، وثالثة تلغي.'); }
function formPanel(R){ const src=panel==='lem'?filt(cur,'l'):filt(cur,'f'), m=new Map(); for(const o of src){ const k=panel==='lem'?o.lem||'—':form(o), e=m.get(k); if(e) e.n++; else m.set(k,{k,n:1,i:m.size}); }
  const L=[...m.values()]; if(S.sort!=='mus') L.sort((x,y)=>y.n-x.n||x.i-y.i); const v=panel==='lem'?S.lem[cur]:S.frm[cur];
  R.innerHTML=which()+'<div class="chips">'+chip('data-bp="lem"',panel==='lem','أصول الكلمات')+chip('data-bp="frm"',panel==='frm','الصيغ بحركاتها')+'</div><div class="chips">'+chip('data-bs="n"',S.sort!=='mus','الأكثر ورودًا')+chip('data-bs="mus"',S.sort==='mus','بترتيب المصحف')+'</div>'
    +'<div class="small" style="margin-top:6px">'+(panel==='lem'?pl(L.length,'كلمة واحدة','كلمتان','كلمات','كلمة')+' من هذا الجذر':pl(L.length,'صيغة واحدة','صيغتان','صيغ','صيغة'))+'، والرقم عدد مرات الورود.</div>'; const box=document.createElement('div'); box.className='chips'; box.style.display='block'; box.style.margin='0'; R.append(box);
  R.insertAdjacentHTML('beforeend',back()); const re=pages(box,L,x=>chip('data-bf="'+esc(x.k)+'"',v===x.k,'<span class="qf">'+esc(x.k)+'</span>'+num(x.n))); return re; }
function surPanel(R,sur){ const N=C().D().names, L=[...sur].sort((x,y)=>S.sort==='mus'?x[0]-y[0]:y[1]-x[1]||x[0]-y[0]);
  R.innerHTML='<div class="chips">'+chip('data-bs="n"',S.sort!=='mus','الأكثر آيات')+chip('data-bs="mus"',S.sort==='mus','بترتيب المصحف')+'</div><div class="small" style="margin-top:6px">في '+inSur(L.length)+'، والرقم عدد الآيات في كل سورة.</div>'; const box=document.createElement('div'); box.className='chips'; box.style.display='block'; box.style.margin='0'; R.append(box);
  R.insertAdjacentHTML('beforeend',back()); const re=pages(box,(S.sura?[[0,0]]:[]).concat(L),x=>x[0]?chip('data-bu="'+x[0]+'"',S.sura===x[0],esc(N[x[0]-1])+num(x[1])):chip('data-bu="0"',0,'كل السور')); return re; }
// ما يكثر مع الكلمة: بعدها مباشرة، وفي آياتها (بقدر ما يزيد على المعتاد، فلا يتصدر الشائع في كل القرآن)
let DF=null; function pairPanel(R){ const L=filt(0), nx=new Map(), co=new Map(), me=T[0].root, seen=new Set();
  if(!DF){ DF=new Map(); for(const A of DB.W.values()) for(const r of new Set(A.map(w=>w&&w.root?M().rk(w.root):'').filter(Boolean))) DF.set(r,(DF.get(r)||0)+1); }
  const up=(m,r)=>m.set(r,(m.get(r)||0)+1); const nxs=new Set();
  for(const o of L){ const k=o.s+':'+o.a, A=DB.W.get(k), y=A[o.w+1]; if(y&&y.root){ const r=M().rk(y.root); if(!nxs.has(k+r)){ nxs.add(k+r); up(nx,r); } } if(!seen.has(k)){ seen.add(k); for(const r of new Set(A.map(w=>w&&w.root?M().rk(w.root):''))) if(r&&r!==me) up(co,r); } }
  const n=seen.size, tot=DB.W.size, N1=[...nx].sort((x,y)=>y[1]-x[1]).slice(0,10), N2=[...co].filter(x=>x[1]>1).sort((x,y)=>y[1]*Math.log(y[1]*tot/(n*DF.get(y[0])))-x[1]*Math.log(x[1]*tot/(n*DF.get(x[0])))).slice(0,16), b=(r,k)=>chip('data-b2="'+k+':'+esc(DB.roots.get(r[0]).disp)+'"',0,esc(DB.roots.get(r[0]).disp)+num(r[1]));
  R.innerHTML='<div class="small" style="margin:8px 2px 0">اكتب الكلمتين معًا في خانة البحث، أو اختر جذرًا يصحب هذه الكلمة. والرقم عدد الآيات.</div>'
    +(N1.length?'<div class="small" style="margin:10px 2px 0"><b>بعدها مباشرة</b></div><div class="chips">'+N1.map(r=>b(r,'seq')).join('')+'</div>':'')+(N2.length?'<div class="small" style="margin:10px 2px 0"><b>معها في الآية</b></div><div class="chips">'+N2.map(r=>b(r,'any')).join('')+'</div>':'')+back(); }

const EX=[['آخرها «غفور رحيم»',{q:'غفر رحم',rel:'seq',pos:'last'}],['أولها فعل أمر من «قال»',{q:'قول',pos:'first',c:[{amr:1}]}],['فيها الصبر والصلاة',{q:'صبر صلو',rel:'any'}]];
function empty(R){ const L=LS.get('mus.bahth',[]); T=[]; S=fresh('');
  R.innerHTML=scope()+'<div class="small">اكتب جذرًا أو كلمة من القرآن، أو كلمتين معًا، ثم اشترط ما تريد باللمس.</div>'+(L.length?'<div class="small" style="margin-top:8px">آخر ما بحثت عنه:</div><div class="chips">'+L.slice(0,5).map((x,i)=>'<button type="button" data-bh="'+i+'">'+x.t+'</button>').join('')+'</div>':'')
    +'<div class="small" style="margin-top:8px">أمثلة، آيات:</div><div class="chips">'+EX.map((x,i)=>'<button type="button" data-be="'+i+'">'+x[0]+'</button>').join('')+'</div>'; bind(R); }
const restore=x=>Object.assign(fresh(x.q),{rel:x.rel||'',pos:x.pos||'any',sura:x.sura||0},{c:fresh('').c.map((_,i)=>Object.assign({},x.c&&x.c[i])),lem:['','','',''].map((_,i)=>x.lem&&x.lem[i]||''),frm:['','','',''].map((_,i)=>x.frm&&x.frm[i]||''),pick:['','','',''].map((_,i)=>x.pick&&x.pick[i]||'')});
// يُحفظ البحث حين تُفتح منه آية أو يُبحث في نتائجه
function remember(){ if(!T.length||!S.q) return; const x={q:S.q,rel:S.rel,pos:S.pos,sura:S.sura,c:S.c,lem:S.lem,frm:S.frm,pick:S.pick}, k=JSON.stringify(x), t=say().replace(/^آية /,'').replace(/كلمة جذرها /g,'').replace(/كلمة /g,''); LS.set('mus.bahth',[{...x,t}].concat(LS.get('mus.bahth',[]).filter(y=>{ const {t:_,...z}=y; return JSON.stringify(z)!==k; })).slice(0,8)); }

let RB=null, LAST=null, WANT='';
// نافذة «الجذر» في صندوق البحث: o = {live, set(يغيّر الخانة), list(يعرض الآيات صفحة صفحة), refit}
async function into(R,q,o){ style(); O=o; RB=R; const live=o.live||(()=>true); q=String(q||'').trim(); LZ.on=0; bindScope(R); R.closest('dialog')&&R.closest('dialog').classList.remove('bhp'); R.classList.add('bh'); if(o.refit) o.refit(null);
  if(!DB) R.innerHTML='<div class="small">جارٍ تحميل بيانات الجذور… (أول مرة فقط، ثم تعمل دون إنترنت)</div>';
  try{ DB=await M().load(); }catch(e){ if(!live()) return; if(e&&e.message==='old'){ R.innerHTML='<div class="small">يحتاج هذا القسم إلى تحديث '+(window.MusahhihLib?'Android System WebView من المتجر':'المتصفح')+'.</div>'; return; } R.innerHTML='<div class="small">تعذّر تحميل البيانات الآن. تأكد من الاتصال بالإنترنت.</div><button type="button" class="sec" style="margin-top:8px">أعد المحاولة</button>'; R.querySelector('button').onclick=e=>{ e.stopPropagation(); into(R,q,o); }; return; }
  if(!live()) return; if(!q){ empty(R); return; }
  if(q!==S.q){ const w0=words(S.q), w1=words(q), n=fresh(q); let i=0; while(i<w0.length&&w0[i]===w1[i]){ n.c[i]=S.c[i]; n.lem[i]=S.lem[i]; n.frm[i]=S.frm[i]; n.pick[i]=S.pick[i]; i++; } S=n; panel=''; cur=0; }   // إضافة كلمة ثانية لا تُسقط شروط الأولى
  T=words(q).map((t,i)=>token(t,S.pick[i])); if(cur>=T.length) cur=0; if(WANT){ S.rel=WANT; WANT=''; } paint(); }
function paint(){ const R=RB; if(!R||!R.isConnected) return; const D=R.closest('dialog'); if(D) D.classList.toggle('bhp',!!panel); if(O.refit) O.refit(null);
  const no=T.find(t=>t.none); if(no){ R.innerHTML=scope()+'<div class="small">لم أجد في القرآن «'+esc(no.txt)+'» جذرًا ولا كلمة. جرّب كلمة أخرى.</div>'; bind(R); return; }
  const X=LAST=calc(), n=T.length, mod=S.c.some(c=>Object.keys(c).length)||S.lem.some(Boolean)||S.frm.some(Boolean)||S.sura||S.pos!=='any', cc=S.c.reduce((s,c)=>s+Object.keys(c).length,0);
  let h=scope()+(n===1&&T[0].alt&&T[0].alt.length>1?'<div class="chips" style="margin:0 0 6px">'+T[0].alt.map(r=>chip('data-br="'+esc(r)+'"',r===T[0].root,esc(DB.roots.get(r).disp.split('').join(' ')))).join('')+'</div>':'')
    +'<div class="bhS"><span><b>تبحث عن:</b> '+say()+'.</span>'+(mod?'<button type="button" data-bx="clear">مسح</button>':'')+'</div>';
  if(!panel){ if(n>1) h+='<div class="chips">'+REL.filter(([r])=>X.rels[r]||r===S.rel).map(([r,t])=>chip('data-bl="'+r+'"',r===S.rel,(n>2?({seq:'متتالية',ord:'بهذا الترتيب',not:'دون الأخيرة'})[r]||t:t)+num(X.rels[r]||0))).join('')+'</div>';
    if(posable()&&(X.poss.first||X.poss.last||S.pos!=='any')) h+='<div class="chips">'+POS.filter(([p])=>X.poss[p]||p===S.pos).map(([p,t])=>chip('data-bq="'+p+'"',p===S.pos,t+num(X.poss[p]))).join('')+'</div>';
    h+='<div class="chips bhT">'+chip('data-bx="cond"',0,'الشروط'+(cc?num(cc):''))+chip('data-bx="form"',0,'الصيغ')+chip('data-bx="sur"',0,'السور'+num(X.sur.size))+(n===1?chip('data-bx="pair"',0,'كلمة ثانية'):'')+'</div>'; }
  R.innerHTML=h+'<div class="bhB"></div>'; const B=R.querySelector('.bhB'); bind(R); let re=null;
  if(panel==='cond') condPanel(B); else if(panel==='lem'||panel==='frm') re=formPanel(B); else if(panel==='sur') re=surPanel(B,X.sur); else if(panel==='pair') pairPanel(B);
  if(panel){ if(O.refit) O.refit(re); return; }
  const m=X.res.size, ks=new Set([...X.res.keys()].map(k=>k.split(':')[0])).size, oc=occ1(X); B.innerHTML='<div class="bhN"><span>'+(m?(n===1||S.rel==='seq'?(n===1?nWord(oc):pl(oc,'موضع واحد','موضعان','مواضع','موضعًا'))+' في '+inAya(m):nAya(m))+(S.sura?'':' من '+inSur(ks))+'.':'لا توجد آية بهذه الشروط. خفّف شرطًا أو غيّر العلاقة بين الكلمتين.')+'</span>'+(m>1?'<button type="button" data-bx="scope">ابحث في النتائج</button>':'')+'</div><div class="mrL"></div><div class="small" style="margin-top:4px;font-size:12px">'+(C().riwKey&&C().riwKey()!=='hafs'?'العدّ والتحليل على رواية حفص. ':'')+'المصدر: المدونة القرآنية العربية، corpus.quran.com، GNU GPL</div>';
  const I=C().idx(), rows=[...X.res].map(([k,x])=>({a:I[k],x})).filter(r=>r.a).sort((p,q)=>p.a.s-q.a.s||p.a.a-q.a.a), mut=n>1||S.pos!=='any';
  if(rows.length) O.list(B.querySelector('.mrL'),rows,r=>{ const at=toks(r.a).at, w=r.x.ws.map(i=>at[i]); return row(r.a,S.pos==='last'?w.slice(-T.length):w,0,mut); }); }
function bind(R){  if(R.dataset.bh) return; R.dataset.bh=1;
  R.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b){ if(e.target.closest('[data-k]')) remember(); return; } const d=b.dataset; const did=()=>{ e.stopPropagation(); e.stopImmediatePropagation(); };
    if(d.bm){ did(); remember(); openLike(d.bm); return; }
    if(d.bh!=null||d.be!=null){ did(); const x=d.bh!=null?LS.get('mus.bahth',[])[+d.bh]:EX[+d.be][1]; if(x){ S=restore(x); panel=''; cur=0; O.set(S.q); } return; }
    if(d.bz){ did(); LZ.pos=d.bz; LZ.run(); return; } if(d.by){ did(); LZ.rel=d.by; LZ.pos='any'; LZ.run(); return; }
    if(d.bx==='unscope'){ did(); SC=null; O&&!LZ.on?(S.q?paint():empty(R)):LZ.run(); return; }
    if(d.bx==='lscope'){ did(); SC={keys:new Set(LZ.list.map(x=>x.a.s+':'+x.a.a)),n:LZ.list.length,say:'«'+esc(LZ.q)+'»'+({first:' في أول الآية',last:' في آخر الآية'}[LZ.pos]||'')}; LZ.set(''); return; }
    if(!T.length) return; const c=S.c[cur];
    if(d.bl){ S.rel=d.bl; S.pos='any'; } else if(d.bq) S.pos=d.bq; else if(d.bi!=null) cur=+d.bi; else if(d.bp) panel=d.bp; else if(d.bs) S.sort=d.bs; else if(d.br){ S.pick[0]=d.br; S.c[0]={}; S.lem[0]=S.frm[0]=''; T[0]=token(T[0].txt,d.br); }
    else if(d.bc){ const k=d.bc, v=c[k]||0; if(!v){ for(const x of GRP[k]) if(c[x]>0) delete c[x]; c[k]=1; } else if(v>0) c[k]=-1; else delete c[k]; }
    else if(d.bf!=null){ if(panel==='lem'){ S.lem[cur]=S.lem[cur]===d.bf?'':d.bf; S.frm[cur]=''; } else S.frm[cur]=S.frm[cur]===d.bf?'':d.bf; panel=''; } else if(d.bu!=null){ S.sura=S.sura===+d.bu?0:+d.bu; panel=''; }
    else if(d.b2){ did(); const [r,x]=[d.b2.slice(0,3),d.b2.slice(4)]; WANT=r; O.set(S.q+' '+x); return; }
    else if(d.bx==='back') panel=''; else if(d.bx==='cond'){ panel='cond'; } else if(d.bx==='form') panel='lem'; else if(d.bx==='sur') panel='sur'; else if(d.bx==='pair') panel='pair'; else if(d.bx==='clear'){ const q=S.q, p=S.pick; S=fresh(q); S.pick=p; }
    else if(d.bx==='scope'){ did(); remember(); SC={keys:new Set(LAST.res.keys()),n:LAST.res.size,say:say()}; S=fresh(''); panel=''; O.set(''); return; }
    else return; did(); paint(); },true); }


// ---------- وضع «اللفظ»: أول الآية وآخرها، وكلمتان متفرقتان، فوق البحث المعتاد ----------
// تُطابَق الكلمة بحروفها (الهمزة وعلامات المد على حالها في الرسمين)، وقد تسبقها واو أو فاء، أو لام أو باء أو كاف أو «يا» إن طالت
const KEY=new Map(), hm=w=>(w.match(/[أإ]/g)||[]).join(''), plain=w=>M().sk(w.replace(/\u06E7/g,'ي').replace(/آ/g,'ا')).replace(/ء/g,'');
const SHORT=/هاذ|هالا|هاكذ|هاانت|ذال|ذانك|لاكن|لاه|رحمان|اولاك/;   // ألف خنجرية لا تُكتب في الإملاء المعتاد: هذا، ذلك، لكن، إله … أما «قٰل» و«كتٰب» فلا تُطابقان «قل» و«كتب»
const keys=w=>{ let k=KEY.get(w); if(!k){ const V=new Set(), add=x=>{ const a=plain(x.replace(/وٰا?/g,'ا').replace(/ى\u0670(?=[^\u0621-\u064A]*$)/,'ى').replace(/ى?\u0670/g,'ا')); V.add(a); if(/\u0670/.test(x)&&SHORT.test(a)) V.add(plain(x)); if(/سماوات/.test(a)) V.add(a.replace('سماوات','سموات')); };
  add(w); if(/[يى]\u06DF/.test(w)) add(w.replace(/[يى]\u06DF/,'')); if(/\u06E5.*[\u0621-\u064A]/.test(w)) add(w.replace('\u06E5','و')); if(/\u0640[\u064B-\u0652]*\u0654/.test(w)) for(const h of ['أ','ؤ','ئ']) add(w.replace(/\u0640([\u064B-\u0652]*)\u0654/,h+'$1')); KEY.set(w,k={v:[...V],h:hm(w)}); } return k; };
const typed=q=>({t:plain(q.replace(/\u0670/g,'ا')),h:hm(q)});
// نهاية المطابقة التي تبدأ عند الكلمة i، أو -1
function run(U,at,q,i){ const go=(p,j,h)=>{ if(p===q.t.length) return q.h&&h.length===q.h.length&&h!==q.h?-1:j; if(j>=at.length) return -1; const k=keys(U[at[j]]); for(const v of k.v) if(v&&q.t.startsWith(v,p)){ const r=go(p+v.length,j+1,h+k.h); if(r>=0) return r; } return -1; };
  let r=go(0,i,''); if(r>=0) return r; const k=keys(U[at[i]]); for(const v of k.v){ const m=/^(?:يا|[وف][لبك]|[وفلبك])/.exec(v); if(!m) continue; for(let n=m[0].length;n>0;n--){ if(v[0]==='ي'&&n===1) continue; if(!/[وف]/.test(v[0])||n>1) if(q.t.length<4) continue; const y=v.slice(n); if(y&&q.t.startsWith(y)){ const z=go(y.length,i+1,k.h); if(z>=0) return z; } } } return -1; }
const LZ={q:'',pos:'any',rel:'seq',on:0,list:[],run:null,set:null};
function hits(a,q){ const {U,at}=toks(a), out=[]; for(let i=0;i<at.length;i++){ const e=run(U,at,q,i); if(e>=0) out.push([i,e]); } return out; }
function lafz(v,search,R,rerun,set){ style(); bindScope(R); bind(R); R.classList.remove('bh'); LZ.on=1; LZ.run=rerun; LZ.set=set; const S0=search(v), keep=x=>!SC||SC.keys.has(x.a.s+':'+x.a.a); if(SC){ S0.list=S0.list.filter(keep); S0.n=S0.list.length; S0.full=Math.min(S0.full,S0.list.filter(x=>x.rk>=2).length); }
  if(v!==LZ.q){ LZ.q=v; LZ.pos='any'; LZ.rel='seq'; } LZ.n={}; LZ.list=S0.list; const ws=v.split(/\s+/).filter(Boolean); if(typed(v).t.length<2||/\d|[٠-٩]/.test(v)) return S0;
  const A=C().ayat().filter(a=>a.s>0&&(!SC||SC.keys.has(a.s+':'+a.a))), whole=typed(v), L={first:[],last:[]};
  for(const a of A){ const n=toks(a).at.length, e=run(toks(a).U,toks(a).at,whole,0); if(e>=0) L.first.push(mk(a,[[0,e]])); for(let i=n-1;i>=0&&i>=n-ws.length-1;i--) if(run(toks(a).U,toks(a).at,whole,i)===n){ L.last.push(mk(a,[[i,n]])); break; } }
  if(ws.length>1&&ws.length<5&&ws.every(w=>typed(w).t.length>1||w.length>1)){ const Q=ws.map(typed); L.any=[]; L.not=[]; if(ws.length===2) L.ends=[];
    for(const a of A){ const H=[]; let k=0; for(;k<Q.length;k++){ const h=hits(a,Q[k]); if(!h.length) break; H.push(h); } if(k===Q.length-1) L.not.push(mk(a,H.flat())); if(k<Q.length) continue; if(apart(H.map(h=>h.map(x=>x[0])),0,new Set())) L.any.push(mk(a,H.flat())); const n=toks(a).at.length; if(L.ends&&n>1&&H[0].some(x=>x[0]===0)&&H[1].some(x=>x[1]===n)) L.ends.push(mk(a,[H[0].find(x=>x[0]===0),H[1].find(x=>x[1]===n)])); } }
  for(const k in L) LZ.n[k]=L[k].length; LZ.n.seq=S0.n; if(!S0.n&&LZ.rel==='seq'&&L.any&&L.any.length) LZ.rel='any';
  const on=LZ.rel!=='seq'?L[LZ.rel]:LZ.pos!=='any'?L[LZ.pos]:null; if(!on) return S0; LZ.list=on;
  const W2=ws.length>1?'اللفظ كما كتبته':'الكلمة'; return {n:on.length,full:0,list:on,note:on.length?({first:W2+' في أول الآية: ',last:W2+' في آخر الآية: '}[LZ.pos]||({any:'الكلمات مجتمعة في آية واحدة، على أي ترتيب: ',not:'الآيات التي فيها ما قبل الكلمة الأخيرة وليست هي فيها: ',ends:'أول الآية «'+ws[0]+'» وآخرها «'+ws[1]+'»: '})[LZ.rel])+nAya(on.length)+'.':'لا توجد آية بهذه الصورة.'}; }
const mk=(a,H)=>{ const {U,at}=toks(a), ws=new Set(); for(const [i,e] of H) for(let j=i;j<e;j++) ws.add(at[j]); return {a,ws,W:U,html:()=>row(a,[...ws].sort((x,y)=>x-y),0,1)}; };
// الأزرار فوق نتائج «اللفظ»
function bar(R,S1){ const n=LZ.n||{}, multi=n.any!=null; let h=scope(); if(LZ.q){ const c=[];
    if(multi&&(n.any||n.not||n.ends)) for(const [k,t] of [['seq','متتابعة'],['any','في آية واحدة'],['ends','أول الآية وآخرها'],['not','دون الأخيرة']]) if(n[k]||k===LZ.rel) c.push(chip('data-by="'+k+'"',k===LZ.rel,t+num(n[k]||0)));
    const p=[]; if(LZ.rel==='seq'&&(n.first||n.last)) for(const [k,t] of POS) if(k==='any'||n[k]||k===LZ.pos) p.push(chip('data-bz="'+k+'"',k===LZ.pos,t+(k==='any'?'':num(n[k]))));
    const s=S1.n>1?chip('data-bx="lscope"',0,'ابحث في النتائج'):''; if(c.length) h+='<div class="chips">'+c.join('')+'</div>'; if(p.length||s) h+='<div class="chips">'+p.join('')+'<span class="bhT" style="display:contents">'+s+'</span></div>'; }
  if(h) R.insertAdjacentHTML('beforeend','<div class="bh" style="margin-bottom:4px">'+h+'</div>'); }
const keep=L=>L&&SC?L.filter(x=>SC.keys.has(x.a.s+':'+x.a.a)):L;
function bindScope(R){ const d=R.closest&&R.closest('dialog'); if(d&&!d.dataset.bh){ d.dataset.bh=1; d.addEventListener('close',()=>{ SC=null; panel=''; d.classList.remove('bhp'); }); } }

return {into,lafz,bar,keep,scope,bits,COND,_:{get S(){return S;},set S(x){S=x;},calc,say,token,words,get T(){return T;},set T(x){T=x;},set DB(x){DB=x;},hits,typed,keys,LZ,restore,form,clean,row}};
})();
