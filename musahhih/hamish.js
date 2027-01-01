/* هامش المصحف (طلبه ٢٦ ديسمبر ٢٠٢٦: «قارن كل طبعة من ١٤٠٥ من كل رواية من كل وجه من كل طريق بما في كتاب الكامل والشامل … وإن كان هناك خلاف أو أكثر من وجه اذكره في الهامش»).
   الصفحة تملأ الشاشة ولا تُصغَّر، فالهامش في الشريط الخالي أسفلها (٤٤ نقطة)، ولا يظهر إلا والصفحة ساكنة: لا أثناء التسميع، ولا على صفحة نصها مخفي، ولا مع شريط آخر.
   في الشريط أوجه كلمات الصفحة، ولمسه يفتح الهامش كاملًا، وفيه ما هو قاعدة عامة (السكت، الإدغام الكبير، …) بكلماته في الصفحة.
   data/hamish/<المصحف>.json : S العبارات، P الصفحات: [الباب، عام؟، ["س:آ:ك"، أو "س:آ:ك+١" لكلمتين]، [[الكتاب ١ الشامل ٢ الكامل، ٠ وجه مع ما في الصفحة / ١ ليس فيه غيره، [العبارات]]]]
   العبارة التي أولها «=» صورة كلمة من نص المجمع. رقم الصفحة في الكتابين هو رقم صفحة المصحف نفسه. البناء: quran-corrector/mushaf1405-riwaya/masarawi/ (hb.py، hand.py، hmk.py) */
(function(G){ 'use strict';
  const V='1', SAME={'qalun-qs':'qalun-ts','qalun-ql':'qalun-tl','warsh-t1':'warsh-t0','warsh-f1':'warsh-f0','warsh-aq':'warsh-at','duri_abi_amr-q':'duri_abi_amr-t','susi-q':'susi-t','hisham-q':'hisham-t','rawh-q':'rawh-t'};
  const BK={1:'«الشامل»',2:'«الكامل»'}, BAB={N:'السكت قبل الهمز',I:'الفتح والإمالة',K:'الإدغام الكبير',S:'الإدغام الصغير',H:'الهمز المفرد',M:'الهمزتان',G:'الإدغام والغنة',P:'ميم الجمع',L:'هاء الكناية',Q:'النون الساكنة والتنوين',F:'الفرش'};
  const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const FAM='"KFGQPC Local","Amiri Quran Local",serif', GOT={}; let W=null, now='', cv=0;
  const C=()=>G.MushafCtx, key=()=>{ try{ if(C().view()!=='imgvec'||!G.Vec1405||!Vec1405.rk) return ''; return Vec1405.rk().replace(/[~!]+$/,'')||'hafs'; }catch(e){ return ''; } };
  function get(k){ const f=SAME[k]||k; return GOT[f]||(GOT[f]=fetch('data/hamish/'+f+'.json?v='+V).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }).then(d=>GOT[f].v=d).catch(e=>{ delete GOT[f]; throw e; })); }
  // the word as this mushaf has it
  function word(s,a,w,n){ let o=[]; const ay=(C().ayat()||[]).find(x=>x.s===s&&x.a===a), u=ay?ay.u.split(' '):[]; for(let i=w;i<=w+n;i++){ let f=null; try{ f=G.Riw1405&&Riw1405.form?Riw1405.form(s,a,i):null; }catch(e){} if(f&&f.gone) continue;
      const t=f&&f.t||u[i]; if(t) o.push(f&&f.t?'<span style="font-family:\''+f.fam+'\'">'+esc(t)+'</span>':esc(t)); } return '<span class="hq">'+o.join(' ')+'</span>'; }
  const at=x=>{ const m=/^(\d+):(\d+):(\d+)(?:\+(\d+))?$/.exec(x); return [+m[1],+m[2],+m[3],+(m[4]||0)]; };
  const num=(s,a,w)=>{ try{ return AR(C().num({s,a},w)); }catch(e){ return AR(a); } };
  const say=(D,L)=>L.map(i=>{ const t=D.S[i]; return t[0]==='='?'<span class="hq">'+esc(t.slice(1))+'</span>':esc(t); }).join('، أو ');
  // what the books say of a word: [the sentence, the source]
  function tell(D,n,p){ const B=n[3], one=B.filter(b=>b[1]), two=B.filter(b=>!b[1]), out=[], pg='ص '+AR(p), eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
    const nm=l=>l.map(b=>BK[b[0]]).join(' و'); const push=(l,k)=>{ if(!l.length) return; const g=l.length===2&&eq(l[0][2],l[1][2])?[l]:l.map(b=>[b]); for(const q of g){ const t=say(D,q[0][2]), wa=/^<|^و/.test(t); out.push(k?[t+'، وليس '+(q.length>1?'فيهما':'فيه')+' غيره',nm(q)+' '+pg]:[/^و/.test(t)?t.slice(1):(wa?'ويُقرأ: ':'وجه آخر: ')+t,nm(q)+' '+pg]); } };
    push(two,0); push(one,1); return out; }
  function css(){ const st=document.createElement('style'), S='env(safe-area-inset-bottom,0px)';
    st.textContent='.hq{font-family:'+FAM+';font-size:1.3em;color:#111;line-height:1;-webkit-text-stroke:.012em}'
      +'#hmW{position:fixed;left:0;right:0;bottom:0;height:calc(44px + '+S+');padding:0 12px '+S+';margin:0;border:0;border-radius:0;z-index:26;box-sizing:border-box;background:#fff;color:#3c3a33;display:none;align-items:center;gap:8px;font-size:14px;font-weight:500;font-family:inherit;text-align:start;width:100%;min-height:0}'
      +'body.ui2.imm.calm:not(.live):not(.lsn):not(.asOn):not(.jamon)>#hmW:not([hidden]){display:flex}#hmW[data-cov]{display:none!important}'
      +'#hmW>b{flex:none;color:#8a6420;font-size:13.5px;font-weight:700}#hmW>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:40px}#hmW>i{flex:none;font-style:normal;color:#6b665a;font-size:12.5px}'
      +'#hamD .hr{padding:9px 0;border-top:1px solid #eee7d6;font-size:16.5px;line-height:1.75;color:#26241f}#hamD .hr:first-child{border-top:0}#hamD .hr .hw{font-size:1.12em}#hamD .hr small{color:#7a5a1c;font-size:14px;white-space:nowrap}#hamD .hr .no{color:#6b665a;font-size:14px;margin-inline:4px 8px}#hamD h4{margin:14px 0 2px;color:#8a6420;font-size:15.5px}#hamD .hl{font-size:15.5px;line-height:2.1}'; document.head.append(st); }
  function box(){ if(W) return W; css(); W=document.createElement('button'); W.type='button'; W.id='hmW'; W.hidden=true; W.setAttribute('aria-label','هامش الصفحة'); W.onclick=e=>{ e.stopPropagation(); open(); }; document.body.append(W); return W; }
  // another line stands in the strip: the margin waits
  const cover=()=>{ const on=['phW','mutbox','micSay','fthB','jdW','tsjW'].some(i=>{ const e=document.getElementById(i); return e&&!e.hidden; }); if(on) W.dataset.cov='1'; else delete W.dataset.cov; };
  const off=()=>{ clearInterval(cv); cv=0; now=''; if(W){ W.hidden=true; W.textContent=''; } };
  async function draw(){ let k,p; try{ k=key(); p=C().page(); if(!k||!p||C().hidden()||C().isLive()) return off(); }catch(e){ return off(); }
    let D=(GOT[SAME[k]||k]||{}).v; if(!D){ try{ D=await get(k); if(G.Riw1405&&Riw1405.openCur) await Riw1405.openCur(); }catch(e){ return off(); } if(key()!==k||C().page()!==p||C().hidden()||C().isLive()) return draw(); }
    const L=(D.P[p]||[]).filter(n=>!n[1]); if(!L.length) return off(); if(now===k+p) return; box(); now=k+p;
    const n=L[0], [s,a,w,c]=at(n[2][0]), m=L.reduce((x,y)=>x+y[2].length,0);
    const B=n[3].filter(b=>b[1]===n[3][0][1]&&JSON.stringify(b[2])===JSON.stringify(n[3][0][2])), x=say(D,n[3][0][2]);   // the strip is short: the word, its other wajh, the book and its page
    W.innerHTML='<b>الهامش</b><span>'+word(s,a,w,c)+' '+(x[0]==='<'?'ويُقرأ ':x[0]==='و'?'':'و')+x+'</span><i>'+(B.length>1?(ARB?'الشامل والكامل':'الكتابان'):BK[B[0][0]].slice(1,-1))+' ص '+AR(p)+(m>1?'، ومعه '+AR(m-1):'')+' ‹</i>'; W.hidden=false; cover(); if(!cv) cv=setInterval(cover,400); }
  let dg=null; function dlg(){ if(dg) return dg; box(); dg=document.createElement('dialog'); dg.className='idx wd'; dg.id='hamD'; dg.setAttribute('aria-label','هامش الصفحة'); dg.innerHTML='<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px;color:var(--green)">هامش الصفحة</b><button>إغلاق</button></div><div class="hmb" style="padding:4px 14px 16px"></div>'; document.body.append(dg); dg.querySelector('button').onclick=()=>dg.close(); return dg; }
  async function open(){ const k=key(), p=C().page(); if(!k||C().hidden()) return; let D; try{ D=await get(k); if(G.Riw1405&&Riw1405.openCur) await Riw1405.openCur(); }catch(e){ if(G.Say) Say('تعذّر فتح الهامش. تحقق من الاتصال.'); return; }
    const L=D.P[p]||[], d=dlg(), h=[], z=x=>{ const [s,a,w,c]=at(x); return word(s,a,w,c); }, src=t=>t.map(q=>q[0]+'. <small>'+q[1]+'</small>').join('<br>');
    for(const n of L.filter(n=>!n[1])) h.push('<div class="hr">'+n[2].map(x=>{ const [s,a,w]=at(x); return '<span class="hw">'+z(x)+'</span><span class="no">'+num(s,a,w)+'</span>'; }).join('')+'<br>'+src(tell(D,n,p))+'</div>');
    const g=L.filter(n=>n[1]); if(g.length){ h.push('<h4>وفي الصفحة من القواعد العامة</h4>'); for(const n of g) h.push('<div class="hr"><b>'+BAB[n[0]]+'</b>، '+src(tell(D,n,p))+'<div class="hl">'+n[2].map(z).join('، ')+'</div></div>'); }
    d.querySelector('.hmb').innerHTML=(h.join('')||'<div class="hr">'+NONE+'</div>'); d.showModal(); d.scrollTop=0; }
  // «قورن بالكتابين» is written nowhere (his words Jan 1 2027: «ماتكتبش هذا الكلام»): each word names its own book and page. The other languages keep the sentence they have
  const ARB=(()=>{ try{ return (localStorage.getItem('mus.lang')||'ar')==='ar'; }catch(e){ return true; } })(), NONE=ARB?'ليس في هذه الصفحة وجه آخر ولا خلاف.':'ليس في هذه الصفحة وجه آخر ولا خلاف في الكتابين.';
  let tm=0; const soon=()=>{ clearTimeout(tm); tm=setTimeout(draw,140); };
  function boot(){ const pg=document.getElementById('page'); if(!pg||!C()||!C().ayat){ setTimeout(boot,500); return; } new MutationObserver(soon).observe(pg,{childList:true,subtree:true,attributes:true,attributeFilter:['src']}); new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:['class']});
    const hb=document.getElementById('hideBtn'); if(hb) new MutationObserver(soon).observe(hb,{attributes:true,attributeFilter:['aria-pressed']}); soon(); }
  G.Hamish={open,draw,key,get}; if(document.readyState==='complete') setTimeout(boot,1200); else G.addEventListener('load',()=>setTimeout(boot,1200));
})(window);
