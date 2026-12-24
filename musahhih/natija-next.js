// شاشة نتيجة التسميع (قوله ٢٤ ديسمبر ٢٠٢٦: «فيه كلام كتير يتوهك قل لي الخطأ … عاوز قراءة الشيخ في الآية وقراءتي والكلمة الخطأ مني والصح من الشيخ»).
// لكل خطأ: الكلمة كما قرأها والكلمة الصحيحة، وصوته وصوت الشيخ في الكلمة نفسها، وتلاوتهما للآية. والدليل والشرح بعد ضغطة «التفاصيل».
// بطاقة واحدة لكل آية: إعادة الآية تحلّ محل ما قبلها، فلا تتكرر ولا يُحسب ما أصلحه خطأً.
window.Nat=(()=>{ 'use strict';
// the names of the program's own script (index.html), handed over by Nat.init: what changes while it runs is read through X
let X={lastErrs:{},live:null}, $=id=>document.getElementById(id), D,idx,esc,AR,disp,mutWords,wordOfChar,wordsDone,wordPlain,describe,evidence,harN,say,redN,yelN,Cmp,Riw,preName,EMSG;
const init=c=>{ X=c; ({D,idx,esc,AR,disp,mutWords,wordOfChar,wordsDone,wordPlain,describe,evidence,harN,say,redN,yelN,Cmp,Riw,preName,EMSG}=c); };
const C=new Map(), KN={madd:'المدّ',ghunnah:'الغنّة',shadda:'الشدّة',haraka:'التشكيل',delete:'حذف',insert:'زيادة',tahrir:'الوجه',sakt:'السكت',riwaya:'الرواية',tajweed:'التجويد',letter:'الحرف'};
let NOTE='', busy=0, seq=0;
const css=document.createElement('style'); css.textContent=`
#natD{border:0;padding:0;margin:0;width:100%;max-width:100%;height:100%;max-height:100%;background:#fff;color:#1d2b24}
#natD[open]{display:flex;flex-direction:column}#natD .nin{width:100%;max-width:640px;margin:0 auto;display:flex;flex-direction:column;min-height:0;flex:1}
#natD .nh{padding:8px 14px 8px;border-bottom:1px solid #e3ebe5}#natD .nh1{display:flex;align-items:center;gap:10px}#natD .nh h2{flex:1;min-width:0;margin:0;font-size:18px;color:#17603a;line-height:1.4}#natD .nh p{margin:2px 0 0;font-size:16px;line-height:1.5;color:#4b5a51;display:flex;align-items:center;flex-wrap:wrap}#natD .nh p b{color:#c8102e}#natD .nh p b.g{color:#17703c}
#natD .nh p .npc{font-size:22px;font-weight:800;color:#17603a;margin-inline-end:8px}#natD .nx{flex:none;min-height:38px;padding:2px 14px;border:1px solid #cfe3d5;border-radius:12px;background:#fff;color:#1f5f35;font-weight:700;font-size:15px}
#natD .nb{flex:1;overflow-y:auto;padding:4px 14px 18px;overscroll-behavior:contain}
#natD .na{padding:10px 0 12px;border-bottom:1px solid #e3ebe5}#natD .nq{font-family:"KFGQPC Local","Amiri Quran Local","Amiri Quran",serif;font-size:25px;line-height:1.95;text-align:center;margin:0 0 2px}#natD .nq .e-red,#natD .nw .e-red{color:#d00000}#natD .nq .an{font-family:inherit;font-size:20px;color:#8a6a1f}
#natD .ny2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#natD button.np{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;margin:0;padding:4px 10px;border:1px solid #cfe3d5;border-radius:12px;background:#f3f9f5;color:#17603a;font-weight:700;font-size:15.5px}#natD button.np[disabled]{opacity:.5}#natD button.np svg{width:17px;height:17px;flex:none}
#natD .ne{margin-top:8px;border:0;box-shadow:none;padding:0;border-radius:0}#natD .nt{display:flex;align-items:center;gap:8px;min-height:32px}#natD .nt b{font-size:16px;color:#1d2b24}#natD .nt span{flex:1;min-width:0;font-size:15px;color:#4b5a51;line-height:1.5}#natD .nt button{flex:none;border:0;background:none;color:#17603a;font-weight:700;font-size:14.5px;text-decoration:underline;text-underline-offset:4px;padding:6px 2px;min-height:36px}
#natD .nw{display:grid;grid-template-columns:1fr 1fr;gap:8px}#natD .nw button.np{background:#fff;padding:0 10px 4px;min-height:54px;justify-content:space-between}#natD .nw button.np{position:relative;padding-top:13px}#natD .nw i{position:absolute;top:3px;inset-inline-start:10px;font-style:normal;font-weight:600;font-size:12.5px;line-height:1.4;color:#5a6b61}#natD .nw button.np svg{width:15px;height:15px;opacity:.85}#natD .nw q{flex:1;quotes:none;font-family:"KFGQPC Local","Amiri Quran Local","Amiri Quran",serif;font-weight:400;font-size:26px;line-height:1.9;color:#1d2b24;text-align:center}
#natD .nm{font-size:15px;line-height:1.8;padding:6px 0 2px}#natD .nm .go{margin-top:6px}#natD .nyl{margin-top:10px}#natD .nyl>summary{cursor:pointer;color:#7a5a12;font-weight:700;font-size:15px;min-height:36px;display:flex;align-items:center;list-style:none}#natD .nyl>summary::before{content:'＋';margin-inline-end:6px}#natD .nyl[open]>summary::before{content:'－'}
#natD .nok{padding:12px 0}#natD .nok p{margin:0 0 8px;font-size:15.5px;color:#17703c;font-weight:700}#natD .nok div{display:flex;flex-wrap:wrap;gap:8px}#natD .nok button{min-width:46px;min-height:42px;border:1px solid #cfe3d5;border-radius:12px;background:#fff;color:#17603a;font-size:16px;font-weight:700;padding:2px 10px}
#natD .nr{display:flex;align-items:center;gap:8px;padding:8px 14px;border-top:1px solid #e3ebe5;font-size:14.5px;color:#4b5a51;background:#fff}#natD .nr select{flex:1;min-width:0;min-height:40px;border:1px solid #cfe3d5;border-radius:10px;background:#fff;font:inherit;color:#17603a;padding:2px 8px}#natD .nr2{padding:0 14px 10px;margin:-2px 0 0;font-size:14px;line-height:1.6;color:#17603a;background:#fff}#natD .nr2:empty{display:none}
#natD .nmsg{font-size:14.5px;color:#7a5a12;padding:4px 0 0}#natD .nmsg:empty{display:none}#natD .nn{font-size:15px;line-height:1.7;color:#4b5a51;padding:8px 0;border-bottom:1px solid #e3ebe5}
body.nato #hud{visibility:hidden}#results{display:none}`; document.head.append(css);
const PL='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>', ST='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1"/><rect x="13.5" y="5" width="4.5" height="14" rx="1"/></svg>';
const dlg=()=>{ let d=$('natD'); if(d) return d; d=document.createElement('dialog'); d.id='natD'; d.setAttribute('aria-label','نتيجة التسميع'); d.innerHTML='<div class="nin"></div>'; document.body.append(d); d.addEventListener('close',()=>{ document.body.classList.remove('nato'); Cmp.hush(); }); d.addEventListener('click',tap); d.addEventListener('change',e=>{ if(e.target.matches('[data-nrec]')){ Cmp.pick(e.target.value); Cmp.hush(); d.querySelector('.nr2').textContent=Cmp.wajhLine(); } }); return d; };
const red=c=>(X.lastErrs[c.k]||c.errs).filter(e=>e.sev==='red'&&e.uth), yel=c=>(X.lastErrs[c.k]||c.errs).filter(e=>e.sev!=='red'&&e.uth);
// ---------- the word as he read it: only the wrong letter is changed and coloured ----------
const V='َُِ';
function heardU(g){ if(!g) return ''; const c=[...g].filter(x=>x!=='ڇ'); if(!c.length) return ''; const b=c[0], l=c[c.length-1], h=V.includes(l)?l:''; if(/[اٲـ]/.test(b)) return 'ا'; if(b==='ۥ') return 'و'; if(b==='ۦ') return 'ي';
  const m={'ں':'ن','۾':'م','ء':h==='ِ'?'إ':h?'أ':'ء','ۜ':'','ؙ':'ُ','۪':'ِ'}[b]; return (m==null?b:m)+(c.filter(x=>x===b).length>1&&!/[ں۾]/.test(b)?'ّ':'')+h; }
const bounds=(a,p)=>{ const s=a.u.lastIndexOf(' ',Math.max(0,p-1))+1; let e=a.u.indexOf(' ',p); if(e<0) e=a.u.length; return [a.u[p]===' '?p+1:s,e]; };
function asRead(a,e){ const D0=disp(a), w=wordOfChar(a,e.uth[0]); let s=0; { let n=0; while(n<w){ s=a.u.indexOf(' ',s)+1; n++; } } let t=a.u.indexOf(' ',s); if(t<0) t=a.u.length;
  let p0=Math.max(s,e.uth[0]), p1=Math.min(t,Math.max(e.uth[1],p0)); if(e.kind==='madd') while(p1<t&&/[\u0653\u06E4]/.test(a.u[p1])) p1++; const R=x=>x?'<span class="e-red">'+esc(x)+'</span>':'', cut=(x,y)=>esc(D0.slice(x,y).join(''));
  const same=/^(madd|ghunnah|tahrir|sakt|riwaya)$/.test(e.kind)||(!e.got&&e.kind!=='delete');
  if(same){ if(p1<=p0) return cut(s,t); return cut(s,p0)+R(D0.slice(p0,p1).join(''))+cut(p1,t); }
  if(e.kind==='insert') return cut(s,p0)+R(heardU(e.got))+cut(p0,t);
  if(e.kind==='delete'){ let q=p1; while(q<t&&/[\u064B-\u0655\u0670\u06D6-\u06ED\u08F0-\u08F2]/.test(a.u[q])) q++; const left=cut(s,p0)+cut(q,t); return /[ء-ي]/.test(left)?left:R('لم تُسمع'); }
  let q=p1; while(q<t&&/[\u064B-\u0652]/.test(a.u[q])) q++; const h=heardU(e.got); return cut(s,p0)+R(h||D0.slice(p0,q).join(''))+cut(h?q:q,t); }
const right=(a,e)=>esc(mutWords(a)[wordOfChar(a,e.uth[0])]||'');
// one short line: only what the two words do not show by themselves
function line(e){ const L=(e.expLen||[]), want=()=>L.length===1?harN(L[0],1):L.map(AR).join(' أو ')+' حركات';
  if(e.kind==='madd'&&L.length) return 'مددتَ '+harN(e.timed!=null?e.timed:e.predLen||0,1)+'، والصواب '+want()+'.';
  if(e.kind==='ghunnah') return 'غننتَ '+harN(e.timed!=null?e.timed:e.predLen||0,1)+'، والصواب حركتان.';
  if(e.kind==='shadda') return 'قرأتَه بلا شدّة تامّة.'; if(e.kind==='haraka') return e.sila?'قرأتَ الميم ساكنة، ووجهك الصلة.':e.gotH+' بدل ال'+e.expH+'.';
  if(e.kind==='delete') return 'لم يُسمع.'; if(e.kind==='insert') return ''; if(e.kind==='letter'&&/[ء-ي]/.test(e.got||'')&&e.got[0]!==(e.exp||'')[0]) return '«'+e.got[0]+'» بدل «'+e.exp[0]+'».'; if(e.kind==='tajweed'||e.kind==='letter') return e.got?'سُمع '+say(e.got)+'.':''; if(e.kind==='sakt') return 'لم يتضح السكت.'; if(e.kind==='tahrir') return e.th&&e.th.now?'قرأتَ هنا بوجه '+e.th.now+'.':'راجِع الوجه.'; if(e.kind==='riwaya') return 'سُمعت كما يقرؤها حفص.'; return ''; }
const btn=(t,k,w,inner,cls)=>'<button type="button" class="np'+(cls||'')+'" data-np="'+t+'" data-k="'+k+'"'+(w!=null?' data-w="'+w+'"':'')+'>'+inner+'</button>';
function row(c,e){ const a=c.a, w=wordOfChar(a,e.uth[0]), i=c.errs.indexOf(e), x=describe(e), nm=(e.kind==='tajweed'&&x.r)||KN[e.kind]||'الحرف', own=Cmp.hasOwn(c.k,w);
  return '<div class="ne err" data-e="'+c.card+':'+i+'"><div class="nt"><b>'+esc(nm)+'</b><span>'+esc(line(e))+'</span><button type="button" data-nd="'+c.card+':'+i+'" aria-expanded="false">التفاصيل</button></div>'
    +'<div class="nw">'+btn('uw',c.k,w,'<i>قراءتك</i><q>'+asRead(a,e)+'</q>'+(own?PL:''),' own" aria-label="قراءتك، اسمعها')+btn('sw',c.k,w,'<i>الصواب</i><q>'+right(a,e)+'</q>'+PL,'" aria-label="الصواب بصوت الشيخ')+'</div><div class="nmsg"></div><div class="nm" hidden></div></div>'; }
function more(c,e,i){ const x=describe(e), a=c.a; return '<div>'+esc(x.d)+(x.r?' ('+esc(x.r)+')':'')+'</div>'+(e.flagged?'<div class="small">ذكرتَ من قبل أن قراءتك هنا صحيحة، فجعلتُه للمراجعة فقط.</div>':'')+evidence(e)
  +(a.s>0&&window.Durus&&Durus.clipHTML?Durus.clipHTML(a,wordPlain(a,e.uth[0]),e.kind,'clip-'+a.s+'-'+a.a+'-'+i,D.names):'')+'<button type="button" class="go okb" data-okerr="'+c.card+':'+i+'">'+ICO.check+' قراءتي صحيحة، والبرنامج مخطئ</button>'; }
function card(c,force){ const R=red(c), Y=yel(c), a=c.a, D0=disp(a); if(!R.length&&!Y.length&&!force) return '';
  const on=new Array(a.u.length).fill(0); for(const e of R) { let i=e.uth[0]; for(;i<e.uth[1]&&i<on.length;i++) on[i]=1; if(e.kind==='madd') while(/[\u0653\u06E4]/.test(a.u[i]||'')) on[i++]=1; } let h=''; for(let i=0;i<on.length;){ let j=i; while(j<on.length&&on[j]===on[i]) j++; const t=esc(D0.slice(i,j).join('')); h+=on[i]?'<span class="e-red">'+t+'</span>':t; i=j; }
  return '<section class="na" data-nk="'+c.k+'"><div class="nq">'+h+' <span class="an">﴿'+AR(a.a)+'﴾</span></div><div class="ny2">'+btn('ua',c.k,null,PL+'قراءتك')+btn('sa',c.k,null,PL+'الشيخ')+'</div><div class="nmsg"></div>'
    +R.map(e=>row(c,e)).join('')+(Y.length?'<details class="nyl"><summary>للمراجعة ('+AR(Y.length)+')</summary>'+Y.map(e=>row(c,e)).join('')+'</details>':'')+(c.a.s>0&&window.RiwX&&RiwX.placeNote?RiwX.placeNote(a):'')+'</section>'; }
const list=()=>[...C.values()].sort((x,y)=>x.n-y.n);
function head(){ const L=list(), A=L.map(c=>c.a).filter(a=>a.s>0), r=[], y=[]; let n=0; const bw=new Set(); for(const c of L){ const W=c.a.u.split(' ').length; n+=c.upto!=null?Math.min(W,wordsDone(c.a,c.upto)||1):W; for(const e of red(c)){ r.push(e); bw.add(c.k+'/'+wordOfChar(c.a,e.uth[0])); } y.push(...yel(c)); }
  let t='نتيجة التسميع';
  if(A.length){ const f=A[0], l=A[A.length-1]; t='سورة '+D.names[f.s-1]+(f===l?'، الآية '+AR(f.a):f.s===l.s&&Math.abs(f.a-l.a)===1&&A.length===2?'، الآيتان '+AR(Math.min(f.a,l.a))+' و'+AR(Math.max(f.a,l.a)):f.s===l.s?'، الآيات '+AR(Math.min(f.a,l.a))+' إلى '+AR(Math.max(f.a,l.a)):' إلى سورة '+D.names[l.s-1]); }
  return '<div class="nh1"><h2>'+esc(t)+'</h2><button type="button" class="nx" data-nx>إغلاق</button></div><p>'+(n?'<b class="npc" aria-label="نسبة الإتقان">'+AR(Math.max(0,Math.round(100*(1-bw.size/n))))+'٪</b>':'')+(r.length?'<b>'+redN(r.length)+'</b>':'<b class="g">لا أخطاء، بارك الله فيك</b>')+(y.length?'، و'+yelN(y.length):'')+'</p>'; }
function draw(){ const d=dlg(), L=list(), bad=L.filter(c=>red(c).length), chk=L.filter(c=>!red(c).length&&yel(c).length), ok=L.filter(c=>!red(c).length&&!yel(c).length);
  d.firstChild.innerHTML='<div class="nh">'+head()+'</div><div class="nb">'+(NOTE?'<div class="nn">'+NOTE+'</div>':'')+bad.map(c=>card(c)).join('')+chk.map(c=>card(c)).join('')+(ok.length?'<div class="nok"><p>'+(bad.length||chk.length?'آيات بلا خطأ:':'اضغط الآية لتسمعها بصوتك وصوت الشيخ:')+'</p><div>'+ok.map(c=>'<button type="button" data-nok="'+c.k+'">'+(c.a.s>0?AR(c.a.a):esc(preName(c.a)))+'</button>').join('')+'</div><div class="nokc"></div></div>':'')+(L.length?'':'<p style="font-size:16px">سمِّع آية، ثم تظهر نتيجتها هنا.</p>')+'</div>'
    +(L.length?'<label class="nr"><span>الشيخ</span><select data-nrec aria-label="الشيخ الذي تسمع الصواب منه">'+Cmp.options()+'</select></label><div class="nr2">'+esc(Cmp.wajhLine())+'</div>':''); }
function open(){ draw(); const d=dlg(); document.body.classList.add('nato'); if(!d.open) d.showModal(); d.querySelector('.nb').scrollTop=0; }
// ---------- sound ----------
const icon=(b,on)=>{ const s=b.querySelector('svg'); if(s) s.outerHTML=on?ST:PL; };
async function play(b){ const box=b.closest('.ne,.na,.nokc'), m=box&&box.querySelector('.nmsg'), t=b.dataset.np, k=b.dataset.k, w=b.dataset.w!=null?+b.dataset.w:null, me=++seq; if(m) m.textContent='';
  if(b.classList.contains('pl')){ Cmp.hush(); return; } Cmp.hush(); document.querySelectorAll('#natD .np.pl').forEach(x=>{ x.classList.remove('pl'); icon(x,false); });
  const end=()=>{ b.classList.remove('pl'); icon(b,false); }, go=L=>{ if(me!==seq) return; if(!L||!L.length){ if(m) m.textContent=t[0]==='u'?'لم يُحفظ صوتك في هذا الموضع.':'لم يُعثر على هذا الموضع في تسجيل الشيخ.'; return; } b.classList.add('pl'); icon(b,true); Cmp.chain(L,end); };
  if(X.live) await X.stopLive();
  if(t[0]==='u'){ go(Cmp.own(k,w)); return; }
  b.disabled=true; if(m) m.textContent='جارٍ إحضار صوت الشيخ…'; try{ const L=await Cmp.sheikhAt(k,w); if(m) m.textContent=''; b.disabled=false; go(L); }catch(e){ b.disabled=false; if(m&&me===seq) m.textContent='تعذَّر إحضار صوت الشيخ ('+EMSG(e)+').'; } }
function tap(ev){ const T=ev.target, q=s=>T.closest(s); let b; if(q('[data-nx]')){ dlg().close(); return; }
  if(b=q('[data-np]')){ play(b); return; }
  if(b=q('[data-nd]')){ const r=b.closest('.ne'), m=r.querySelector('.nm'), [cn,i]=b.dataset.nd.split(':').map(Number), c=[...C.values()].find(x=>x.card===cn); if(!c) return; if(m.hidden&&!m.innerHTML) m.innerHTML=more(c,c.errs[i],i); m.hidden=!m.hidden; b.setAttribute('aria-expanded',String(!m.hidden)); b.textContent=m.hidden?'التفاصيل':'إخفاء'; return; }
  if(b=q('[data-nok]')){ const c=C.get(b.dataset.nok), o=q('.nok').querySelector('.nokc'); if(c) o.innerHTML=o.dataset.k===c.k?'':card(c,true); o.dataset.k=o.innerHTML?c.k:''; return; }
  if(q('[data-okerr],[data-okundo]')) setTimeout(()=>{ const h=dlg().querySelector('.nh'); if(h) h.innerHTML=head(); },30); }
return {init, put(a,errs,cardN,upto,heard){ const k=a.s+':'+a.a; const old=C.get(k); C.set(k,{k,a,errs,card:cardN,upto,heard,n:old?old.n:++busy}); const d=$('natD'); if(d&&d.open) draw(); }, open, draw, note(h){ NOTE=h; const d=$('natD'); if(d&&d.open) draw(); }, clear(){ C.clear(); NOTE=''; const d=$('natD'); if(d&&d.open) d.close(); }, size:()=>C.size, asRead,
  // test hook (?errdemo=2:14): made-up mistakes in two ayat, with al-Minshawi's sound standing for the reader's; nothing of it is kept
  async demo(a){ X.DEMO=true; const G=Engine.chunk(a.p), st=[]; { let i=0; for(const g of G){ st.push(i); i+=g.length; } } const u=k=>[a.m[st[k]],a.m[st[k]+G[k].length-1]+1], used=new Set(), E=[], add=(f,mk)=>{ const k=G.findIndex((g,i)=>i>1&&!used.has(wordOfChar(a,u(i)[0]))&&f(g,i)); if(k<0) return; used.add(wordOfChar(a,u(k)[0])); E.push(Object.assign({uth:u(k),exp:G[k],rules:a.r[k]||[],conf:1,sev:'red'},mk(G[k]))); };
    add(g=>/^[اۥۦ]{4,}$/.test(g),()=>({kind:'madd',expLen:[4,5],predLen:2,timed:2})); add(g=>/^[^اۥۦںم۾]ُ$/.test(g),g=>({kind:'haraka',got:g[0]+'ِ',expH:'ضمة',gotH:'كسرة'})); add(g=>/^(نن|مم)/.test(g)||/^[ں۾]/.test(g),()=>({kind:'ghunnah',expLen:[2],predLen:1})); add(g=>/^(.)\1[َُِ]$/.test(g),g=>({kind:'shadda',got:g.slice(1),sev:'yellow',predLen:1,expLen:[2]})); add(g=>/^[تسقك]َ$/.test(g),g=>({kind:'letter',got:'ث'+g[1]})); 
    X.show(a,E,null,true); const b=X.ayat[X.ayat.indexOf(a)+1]; if(b) X.show(b,[],null,true); X.DEMO=false; open();
    try{ const v=await Cmp.sheikh0(a,'Minshawy_Murattal_128kbps'); let T=null; if(X.ready()){ const o=await Engine.inferLong(v.x,X.runModel); T=Engine.wordTimes(a,0,Engine.timing(a,o.lp,o.T,o.V,D.vocab)); } Cmp.keep(a,v.x,T); draw(); }catch(e){ console.warn(e); } }};
})();
