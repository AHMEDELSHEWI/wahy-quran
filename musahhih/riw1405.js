/* The sharp 1405 mushaf in a riwaya (his ask, Dec 24 2026: «منه نسخة لكل قراءة ورواية», beginning with Shu'ba; his yes the same day to have it in the
   program with the statement that no sheikh had reviewed it. Dec 26 2026, his ask: every one of the 36 was compared word by word with al-Ma'sarawi's two
   books, al-Kamil al-Mufassal and al-Shamil; the differences: hamish.js. Jan 1 2027, his word: nothing of that is written on the screen («ماتكتبش هذا الكلام»),
   nor the riwaya's name at the foot of the page, since the button under it says it; and it is never said that a sheikh reviewed it).
   vec1405.js draws the Hafs page; here the words that the rawi reads or writes otherwise are put in their places (data/riw1405/<riwaya>.json):
   - a word that stands somewhere else in the same mushaf in exactly this form is taken from there, its shape untouched;
   - any other is written in the Complex's own font of that riwaya (fonts/riw, file untouched) at the page's size and weight.
   No letter is cut or put together: the fonts' licence forbids altering them. The line keeps its width: what a word gains or loses
   goes evenly into the spaces of its line.
   Riw1405.words(D, opt)  the function for Vec1405.make;   Riw1405.open(key)  the drawer of a riwaya, once its words and its font are here
   In the program Vec1405 stays one object: its pages are the riwaya's when Riw1405.cur() names one that is here, and Hafs's otherwise */
(function(G0){
  if(G0.Riw1405) return;   // it was here already: the page before the program asked for it (index.html, ERLY)
  const K0=1148/57800, FS=74, SW=0.9, GL=492, GR=-60;
  const FD={family:'KFGQPC DOORI 1405',font:'fonts/riw/duri_abi_amr.woff2?v=1'};
  // two pages, munfasil short or of four, as he chose it; before he chooses, the Complex's own (own)
  // each wajh that changes the page is a mushaf of its own, and the page says which one it is (his words, Dec 24: «كل وجه من الروايات له مصحفه»): name()
  // his chosen awjuh: from riwaya.js, and before it is here from the same place it reads them
  const WJ=k=>{ try{ return (G0.RiwX?G0.RiwX.wajhOf(k):JSON.parse(G0.localStorage.getItem('mus.wajh')||'{}')[k])||{}; }catch(e){ return {}; } }, MF={q:'قصر المنفصل',t:'توسط المنفصل'};
  const two=(nm,k,own,red)=>({...FD,nm,red,books:[[MF.q,{munfasil:'qasr'}],[MF.t,{munfasil:'tawassut'}]],def:{munfasil:own==='q'?'qasr':'tawassut'},name:w=>MF[w],about:'الترقيم بعدّ هذه الرواية: ٦٢١٧ آية.',data:v=>'data/riw1405/'+k+'-'+v+'.json?v=8',ways:['q','t'],way:()=>{ const w=WJ(k); return w.munfasil==='tawassut'?'t':w.munfasil==='qasr'?'q':own; }});
  const one=(nm,k,red)=>({...FD,nm,red:red||'الأحمر: ما خالف حفصًا سوى المد والصلة',data:'data/riw1405/'+k+'.json?v=9'});
  const KU='الترقيم على العدّ الكوفي كمصحف حفص.', KI=KU+' والكلمة التي له فيها وجهان مرسومة على ما في مصحفه المطبوع.';
  const KW=KI+' وما يُمال عند الوقف وحده مكتوب بالأسود.';
  // Hamza: the sakt drawn or not is a mushaf of its own; WJ's key sakt = sakt | tark
  const HZ=(nm,k,own,T,v)=>({...FD,nm,red:'الأحمر: ما خالف حفصًا سوى المد والسكت وترك الغنة',books:[[T[0],{sakt:v[0]}],[T[1],{sakt:v[1]}]],def:{sakt:own==='s'?'sakt':'tark'},name:w=>w==='s'?T[0]:T[1],about:KU+' والسين الصغيرة علامة السكت، والنقطة بعد الصاد علامة إشمامها زايًا، وما يُمال عند الوقف وحده مكتوب بالأسود.'+(k==='khallad'?' والكلمة التي له فيها وجهان مرسومة على الوجه المقدَّم.':''),data:w=>'data/riw1405/'+k+'-'+w+'.json?v=7',ways:['s','n'],way:()=>(WJ(k).sakt||(own==='s'?'sakt':'tark'))==='sakt'?'s':'n'});
  const LIST={shuba:{nm:'شعبة',family:'KFGQPC SHOUBA Uthmanic Script',data:'data/riw1405/shuba.json?v=5',font:'fonts/riw/shuba.woff2?v=1'},
    /* Qalun (his ask, Dec 24: «ابدأ بقالون»). The page is the Complex's own print of him: munfasil short, mim al-jam' with sukun; the reader who chose tawassut or
       silah in his awjuh sees that way instead. Written in the marks of the 1405 page, so in the font of the Complex's al-Duri text, which has them all. The ayat are
       numbered in his count (6214); inside, a word keeps its Hafs address, so that a tap, the hiding and the recitation find it */
    qalun:{nm:'قالون',family:'KFGQPC DOORI 1405',data:v=>'data/riw1405/qalun-'+v+'.json?v=3',font:'fonts/riw/duri_abi_amr.woff2?v=1',ways:['qs','ts','ql','tl'],def:{munfasil:'qasr',silah:'sukun'},books:[['قصر المنفصل وسكون الميم',{munfasil:'qasr',silah:'sukun'}],['قصر المنفصل وصلة الميم',{munfasil:'qasr',silah:'silah'}],['توسط المنفصل وسكون الميم',{munfasil:'tawassut',silah:'sukun'}],['توسط المنفصل وصلة الميم',{munfasil:'tawassut',silah:'silah'}]],
      name:w=>MF[w[0]]+(w[1]==='l'?' وصلة الميم':' وسكون الميم'),about:'الترقيم بعدّ قالون: ٦٢١٤ آية. والأحمر لا يشمل المد والصلة.',
      way:()=>{ const w=WJ('qalun'); return (w.munfasil==='tawassut'?'t':'q')+(w.silah==='silah'?'l':'s'); }},
    /* Warsh by way of al-Azraq (his word, Dec 24: go on through all the rawis, each wajh a mushaf of its own). t/f: the words of ya with two wajhs, with taqlil or with
       fath; 0/1: the madda drawn on the badal or not. Badal of 2 goes with fath, of 4 with taqlil, of 6 with either (al-Budur al-Zahira 1/45); before he chooses, the
       page is the Complex's own print of Warsh (t0). His ayat are 6214 too */
    warsh:{nm:'ورش عن نافع',family:'KFGQPC DOORI 1405',data:v=>'data/riw1405/warsh-'+v+'.json?v=6',font:'fonts/riw/duri_abi_amr.woff2?v=1',ways:['t0','t1','f0','f1','aq','at'],def:{tariq:'azraq',yaa:'taqlil',munfasil:'qasr'},books:[['قصر البدل وفتح ذوات الياء',{tariq:'azraq',badal:'qasr'}],['توسط البدل وتقليل ذوات الياء',{tariq:'azraq',badal:'tawassut'}],['طول البدل وفتح ذوات الياء',{tariq:'azraq',badal:'tul',yaa:'fath'}],['طول البدل وتقليل ذوات الياء',{tariq:'azraq',badal:'tul',yaa:'taqlil'}],['الأصبهاني: قصر المنفصل',{tariq:'asbahani',munfasil:'qasr'}],['الأصبهاني: توسط المنفصل',{tariq:'asbahani',munfasil:'tawassut'}]],
      about:'الترقيم بعدّ ورش: ٦٢١٤ آية. والأحمر لا يشمل المد والصلة.',
      name:w=>{ const b=WJ('warsh').badal; return w[0]==='a'?MF[w[1]]:w==='f0'?'قصر البدل مع الفتح':w==='f1'?'طول البدل مع الفتح':w==='t1'?(b==='tul'?'طول البدل مع التقليل':'توسط البدل مع التقليل'):'تقليل ذوات الياء'; },
      way:()=>{ const w=WJ('warsh'); return w.tariq==='asbahani'?(w.munfasil==='tawassut'?'at':'aq'):!w.badal?'t0':w.badal==='qasr'?'f0':w.badal==='tul'&&w.yaa==='fath'?'f1':'t1'; }},
    /* Hafs with the munfasil shortened, by the Tayyiba: al-Misbah and Rawdat al-Mu'addal, each with the words it asks for (awjuh.js: Hidayat al-Qari 1/292-294); every
       other wajh of his is the 1405 page itself */
    hafs:{nm:'حفص عن عاصم',not:()=>!/^qasr/.test(WJ('hafs').munfasil||''),dif:'الشاطبية',family:'KFGQPC DOORI 1405',data:v=>'data/riw1405/hafs-'+v+'.json?v=1',font:'fonts/riw/duri_abi_amr.woff2?v=1',ways:['m','r'],def:{munfasil:'tawassut'},
      books:[['توسط المنفصل، الشاطبية',{munfasil:'tawassut'}],['قصر المنفصل من المصباح',{munfasil:'qasr_misbah'}],['قصر المنفصل من روضة المعدَّل',{munfasil:'qasr_rawda'}]],about:'الأحمر: ما خالف طريق الشاطبية سوى المد. رُسم من كتب القراءات، ولم نجد مصحفًا مطبوعًا بهذا الوجه نقابله به.',
      name:w=>'قصر المنفصل من '+(w==='r'?'روضة المعدَّل':'المصباح'),way:()=>WJ('hafs').munfasil==='qasr_rawda'?'r':'m'},
    // the Complex's own texts of al-Duri, al-Susi, al-Bazzi and Qunbul, which are written in the marks of the 1405 page already
    duri_abi_amr:two('الدوري عن أبي عمرو','duri_abi_amr','t','الأحمر: ما خالف حفصًا سوى المد'),
    susi:{...two('السوسي عن أبي عمرو','susi','q','الأحمر: ما خالف حفصًا سوى المد'),data:v=>'data/riw1405/susi-'+v+'.json?v=9'},
    bazzi:{...one('البزي عن ابن كثير','bazzi'),data:'data/riw1405/bazzi.json?v=10'}, qunbul:one('قنبل عن ابن كثير','qunbul'),
    // the rawis who have no text of the Complex: their readings word by word (quran-corrector/jam), in the forms its other texts have; numbered as Hafs, as their prints are
    hisham:{...two('هشام عن ابن عامر','hisham','t','الأحمر: ما خالف حفصًا سوى المد'),about:KI}, ibn_dhakwan:{...one('ابن ذكوان عن ابن عامر','ibn_dhakwan'),about:KI},
    khalaf_an_hamza:HZ('خلف عن حمزة','khalaf_an_hamza','s',['السكت على المفصول','ترك السكت على المفصول'],['sakt','tark']), khallad:HZ('خلاد عن حمزة','khallad','n',['السكت على «أل» و«شيء»','ترك السكت'],['sakt','tark']),
    abu_al_harith:{...one('أبو الحارث عن الكسائي','abu_al_harith','الأحمر: ما خالف حفصًا سوى المد'),about:KW}, duri_kisai:{...one('الدوري عن الكسائي','duri_kisai','الأحمر: ما خالف حفصًا سوى المد'),about:KW},
    ibn_wardan:{...one('ابن وردان عن أبي جعفر','ibn_wardan','الأحمر: ما خالف حفصًا سوى المد والصلة والإخفاء'),about:KI,data:'data/riw1405/ibn_wardan.json?v=9'}, ibn_jammaz:{...one('ابن جماز عن أبي جعفر','ibn_jammaz','الأحمر: ما خالف حفصًا سوى المد والصلة والإخفاء'),about:KI},
    ruways:{...two('رويس عن يعقوب','ruways','q','الأحمر: ما خالف حفصًا سوى المد'),about:KI}, rawh:{...two('روح عن يعقوب','rawh','q','الأحمر: ما خالف حفصًا سوى المد'),about:KI},
    khalaf_al_ashir:{...one('خلف العاشر','khalaf_al_ashir','الأحمر: ما خالف حفصًا سوى المد'),about:KW}};
  // the short form of the data (qalun): F the forms, W the words of an ayah as pairs [word, form*2+red], X a stop sign that goes (1) or comes, N the number of an
  // ayah's end (0: he does not end there), E the ends that are his alone
  function full(D){ if(!D.F||D.words) return D; const W=D.words={}; for(const a in D.W){ const l=D.W[a]; for(let i=0;i<l.length;i+=2){ const f=D.F[l[i+1]>>1], red=l[i+1]&1; W[a+':'+l[i]]=!f?{gone:1,red}:typeof f[0]==='number'?{g:f,t:f[2],red}:{t:f[0],x:[f[1],f[2]],y:[f[3],f[4]],k:f[5],o:f[6],red}; } } return D; }
  // signs the font has no place for, laid over the word, each [sign, dx, dy, size] in ems from the word's right end: a hamza read as ya and written on an alif
  // («فَبِأَيِّ» of al-Asbahani: a small ya and its fatha over the alif, as his printed mushaf has it), and the dot of the easing over the alif of «كأنّ» and «لأملأنّ»
  const over=(o,x,y,kx,z,f,op,fam)=>o.map(([t,dx,dy,s])=>'<text transform="translate('+(x+dx*z*kx).toFixed(2)+' '+(y+dy*z).toFixed(2)+')" direction="rtl" text-anchor="start" xml:lang="ar" style="font-family:\''+fam+'\'" font-size="'+(z*s).toFixed(2)+'" fill="'+f+'"'+(op?' opacity="'+op+'"':'')+'>'+t+'</text>').join('');
  function words(D,opt){ opt=opt||{}; full(D); const X=D.X||{}, N=D.N||{}, E=D.E||{}; const RC=opt.mark||'#000', fam=opt.family||LIST[D.riwaya].family;
    // a: attributes from the page view for a word drawn over the page (its colour, its opacity)
    const at=(a,n,d)=>{ const m=a&&new RegExp('(?:^| )'+n+'="([^"]*)"').exec(a); return m?m[1]:d; };
    const path=(d,x,y,kx,k,c,a)=>'<path '+(a||(c?'fill="'+c+'" ':''))+'transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+kx.toFixed(6)+' '+k.toFixed(6)+')" d="'+d+'"/>';
    return async (p,o,lend)=>{ const G=o.G.slice(), L=[]; let font=false;
      const put=g=>{ G.push(g); return G.length-1; };
      for(const l of o.L){ if(!Array.isArray(l[0])||!l.some(g=>{ const a=g[2]+':'+g[3], w=a+':'+g[4]; return g[1]==='w'?D.words[w]||X[w]||E[w]:g[1]==='n'&&N[a]!=null; })){ L.push(l); continue; }
        const old=l.reduce((s,g)=>s+G[g[0]].adv,0), row=[]; let drop=null;   // row: {g, q (shape), adv, draw(x,y,k,sx)}
        for(const g of l){ if(g[1]==='s'&&drop===g[2]+':'+g[3]+':'+g[4]){ drop=null; continue; } const key=g[2]+':'+g[3]+':'+g[4], e=g[1]==='w'?D.words[key]:null, was=G[g[0]], w=g[1]==='w', col=e&&e.red===0?'#000':RC;
          if(g[1]==='n'){ const n=N[g[2]+':'+g[3]]; if(n===0) continue; const q=n==null?was:Array.isArray(n)?await lend(n[0],n[1]):o.G[n]; row.push({g,q,adv:q.adv}); continue; }
          if(!e) row.push({g,q:was,adv:was.adv});
          else if(e.gone);
          else if(e.g){ const q=await lend(e.g[0],e.g[1]); row.push({g,q,adv:q.adv,c:col,ch:1}); }
          else { const em=FS/K0, x0=e.x[0]*em, x1=e.x[1]*em, q={C:[],B:[],d:'',b:[GL,e.y[0]*em,GL+x1-x0,e.y[1]*em]}; font=true; row.push({g,q,adv:x1-x0+GL+GR,ch:1,txt:e.k||e.t,o:e.o,x0,sx:1,c:col}); }
          if(e&&e.drop||w&&X[key]===1) drop=key;
          const sg=e&&e.sign||w&&Array.isArray(X[key])&&X[key]; if(sg){ const q=await lend(sg[0],sg[1]); row.push({g:[0,'s',...g.slice(2)],q,adv:q.adv,c:e&&e.sign?col:'#000'}); }
          if(w&&E[key]){ const q=await lend(E[key][0],E[key][1]); row.push({g:[0,'n',g[2],g[3],'+'],q,adv:q.adv}); drop=key; } }
        for(const r of row) r.n=r.adv;   // its width by itself, before the line is filled: what the share picture writes it with
        const ws=row.filter(r=>r.g[1]!=='s'), n=Math.max(1,ws.length-1), sum=()=>row.reduce((s,r)=>s+r.adv,0); let all=1, per=(old-sum())/n; const lim=-0.6/K0;
        if(per<lim){ const F=row.filter(r=>r.txt), tw=F.reduce((s,r)=>s+r.adv,0), f=tw?Math.max(0.93,1-(lim-per)*n/tw):1; for(const r of F){ r.adv*=f; r.sx=f; } per=(old-sum())/n;   // too long: the font's word a little narrower,
          if(per<lim){ all=(old-lim*n)/sum(); per=lim; } }                                                                                                                       // then the whole line, evenly
        let c=0; L.push(row.map(r=>{ const s=r.g[1]!=='s'&&c<n?(c++,per):0, w=r.adv*all+s, q=r.q, kx=all*(r.sx||1);
          const z={adv:w,n:r.n,b:q.b,C:q.C,B:q.B,d:q.d}; if(r.txt) z.tx={t:r.txt,o:r.o,x0:r.x0}; const num=r.g[1]==='n';
          if(r.txt) z.draw=(x,y,k,a)=>{ const f=at(a,'fill',r.c), op=at(a,'opacity',''), sw=at(a,'stroke','')?1.1:0; return '<text transform="translate('+(x+s*k+(GL-r.x0)*kx*k).toFixed(2)+' '+y.toFixed(2)+')'+(kx!==1?' scale('+kx.toFixed(4)+' 1)':'')+'" direction="rtl" text-anchor="start" xml:lang="ar" style="font-family:\''+fam+'\'" font-size="'+(FS*k/K0).toFixed(2)+'" fill="'+f+'"'+(op?' opacity="'+op+'"':'')+' stroke="'+f+'" stroke-width="'+(SW*k/K0+sw).toFixed(2)+'" stroke-linejoin="round">'+r.txt+'</text>'+(r.o?over(r.o,(x+s*k+(GL-r.x0)*kx*k),y,kx,FS*k/K0,f,op,fam):''); };
          else if(num) z.shift=s; else if(s||all!==1||r.c) z.draw=(x,y,k,a)=>path(q.d,x+s*k,y,k*all,k,r.c,a);
          return [put(z),...r.g.slice(1)]; })); }
      // the ayah's number stands at the right of its own room
      for(const l of L) if(Array.isArray(l[0])) for(const g of l){ const z=G[g[0]]; if(z.shift){ z.C=z.C.map(C=>C.map((v,i)=>i%3?v:v+z.shift/2)); z.B=z.B.map(b=>[b[0]+z.shift,b[1],b[2]+z.shift,b[3]]); z.b=[z.b[0]+z.shift,z.b[1],z.b[2]+z.shift,z.b[3]]; } }
      return {L,G,css:font?opt.css||'':''}; }; }
  // the words that differ from Hafs in red or in black, as the reader chose (his ask, Dec 24: «لك الاختيار أن تكون بالأحمر أو تكون بالأسود», for every
  // riwaya, so it belongs to no one of them). R.red(p), given by the program, says whether page p shows them red now: never while reciting, over a
  // hidden page or beside the marks of a recitation, where red means a mistake
  const RED='#c0231a', BLUE='#0b57b0', CK='mus.diffCol'; const colour=v=>{ try{ if(v){ localStorage.setItem(CK,v); return v; } return localStorage.getItem(CK)==='black'?'black':'red'; }catch(e){ return v||'red'; } };
  // a picture of a page (an svg in an <img>) sees none of the page's fonts, so the font goes inside it, and only where a word needs it
  const OPEN={}, b64=u=>{ let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
  function keep(A,B){ const S='serviceWorker' in navigator&&navigator.serviceWorker; if(!S||!('caches' in G0)) return; const go=()=>[[A,300],[B,4000]].forEach(([L,ms])=>setTimeout(async()=>{ for(const u of L) try{ if(!(await caches.match(new URL(u,location.href).href))) await (await fetch(u)).arrayBuffer(); }catch(e){} },ms)); if(S.controller) go(); else S.addEventListener('controllerchange',go,{once:true}); }
  function open(key){ const [rw,way]=key.split('-'), c=LIST[rw]; if(!c) return Promise.reject(new Error('riw1405')); const e=OPEN[key]; if(e) return e.q; const o=OPEN[key]={}, get=async u=>{ const a=new AbortController(); let t=0; const arm=()=>{ clearTimeout(t); t=setTimeout(()=>a.abort(),15000); }; arm();   // the line may be slow, not dead: fifteen seconds without a byte end it
      try{ const r=await fetch(u,{signal:a.signal}); if(!r.ok) throw new Error('http '+r.status); if(!r.body||!r.body.getReader) return r; const d=r.body.getReader(), L=[]; for(;;){ arm(); const x=await d.read(); if(x.done) break; L.push(x.value); } return new Response(new Blob(L)); } finally{ clearTimeout(t); } };
    o.q=Promise.all([get(typeof c.data==='function'?c.data(way||c.way()):c.data).then(r=>r.json()),get(c.font).then(r=>r.arrayBuffer())]).then(async([D,B])=>{ const F=await new FontFace(c.family,B.slice(0)).load(); document.fonts.add(F); o.D=D;
      const css='@font-face{font-family:"'+c.family+'";src:url(data:font/woff2;base64,'+b64(new Uint8Array(B))+') format("woff2")}', mk=r=>G0.Vec1405.make(words(D,{mark:r||'',css})); 
      keep([c.font,typeof c.data==='function'?c.data(way||c.way()):c.data],c.ways?c.ways.map(w=>c.data(w)):[]);   // the other ways of this rawi too, so that each opens without internet
      return o.v=[mk(''),mk(RED),mk(BLUE)]; }).catch(x=>{ delete OPEN[key]; throw x; });
    return o.q; }
  const has=k=>!!(LIST[k]&&!(LIST[k].not&&LIST[k].not())&&(!LIST[k].soon||/[?&]riwtest/.test(G0.location?G0.location.search:''))&&G0.Vec1405&&G0.Vec1405.ok);
  // the mushafs of a rawi, one for each wajh that changes the page: its name, the awjuh it is written in, and whether it is the one his choice opens
  const books=k=>{ const c=LIST[k]; if(!c||!c.books||c.soon&&!/[?&]riwtest/.test(G0.location?G0.location.search:'')) return []; const ch=WJ(k); return c.books.map(([t,w])=>({t,w,on:Object.keys(w).every(i=>(ch[i]||(c.def||{})[i])===w[i])})); };
  const R=G0.Riw1405={words,open,has,books,LIST,colour,RED,cur:()=>'',red:()=>false};
  if(typeof document==='undefined'||!G0.Vec1405) return;
  // the words of an ayah for the share picture, the names and the bands stay those of Vec1405 itself
  const V=G0.Vec1405, O=Object.assign({},V), k=()=>{ const c=R.cur(); return !has(c)?'':LIST[c].way?c+'-'+LIST[c].way():c; };
  // the name of the wajh in which the mushaf on the screen is written, '' where it has one only (ui2.js says it with the button)
  R.wajh=()=>{ const [r,w]=k().split('-'), L=LIST[r]; return w&&L&&L.name?L.name(w):''; };
  for(const f of ['load','layout','page','pic']) V[f]=(...a)=>{ const c=k(); return c?open(c).then(v=>v[+R.red(a[0])||0][f](...a)):O[f](...a); };
  V.ready=(...a)=>{ const c=k(); if(!c) return O.ready(...a); const v=OPEN[c]&&OPEN[c].v; return v?v[+R.red(a[0])||0].ready(...a):null; };
  V.trim=(...a)=>{ O.trim(...a); for(const c in OPEN) if(OPEN[c].v) OPEN[c].v.forEach(v=>v.trim(...a)); };
  V.rk=p=>{ const c=k(), r=c&&p?R.red(p):0; return (c||'hafs')+(r===2?'~!':r?'!':''); };
  // the rawi chosen now: his words and his font brought, and the form in which he has a word (natija.js writes the ayah as he reads it): {t text, fam its font, red differs from Hafs}, {gone}, {html} where signs are laid over it, or null
  R.openCur=()=>{ const c=k(); return c?open(c):Promise.resolve(null); };
  R.form=(s,a,w)=>{ const c=k(), e=c&&OPEN[c]&&OPEN[c].D&&OPEN[c].D.words[s+':'+a+':'+w]; if(!e) return null; if(e.gone) return {gone:1}; const red=e.red!==0; return !e.t?null:e.o?{html:R.word(s,a,w)||null,t:e.t,fam:LIST[c.split('-')[0]].family,red}:{t:e.t,fam:LIST[c.split('-')[0]].family,red}; };
  // the number that ayah a of surah s (Hafs's count) has in the rawi's count: the one that ends with it, or the one it runs into; 0 where the rawi counts as Hafs
  R.num=(s,a)=>{ const c=k(), D=c&&OPEN[c]&&OPEN[c].D; if(!D||!D.N) return 0; const e=D.num||(D.num={}); if(!e[s]){ const l=e[s]=[]; for(const x in D.N) if(D.N[x]===0){ const q=x.split(':'); if(+q[0]===s) l.push([+q[1],-1]); } for(const x in D.E){ const q=x.split(':'); if(+q[0]===s) l.push([+q[1],1]); } }
    let n=a; for(const [b,d] of e[s]) if(d>0?b<=a:b<a) n+=d; return Math.max(1,n); };
  /* A page whose picture is not on the phone, without a line, is written as text, and in the rawi's own words, the same that its picture has: never in Hafs's (Dec 31 2026).
     R.text() brings what that needs, his words and the text of the borrowed ones (data/riw1405/gtxt.json, made by mushaf1405-riwaya/text/mk.js); R.texted() says that it is here.
     R.say(s,a,w) is the word there: null as Hafs has it, {gone}, or {t, fam, html (signs laid over it), red}, and R.end(s,a,w) the number of the ayah that ends after it, 0 for none */
  R.files=()=>[...new Set(Object.values(LIST).flatMap(c=>[c.font,...(c.ways?c.ways.map(w=>c.data(w)):[c.data])]))];   // what each riwaya has of its own
  let GT=null; R.text=async()=>{ const c=k(); if(!c) return; await open(c); if(!GT){ const r=await fetch('data/riw1405/gtxt.json?v=1'); if(!r.ok) throw new Error('http '+r.status); GT=await r.json(); } };
  const dat=()=>{ const c=k(), e=c&&OPEN[c]; return e&&e.D&&e.v?e.D:null; }; R.texted=()=>!!(GT&&dat());
  const laid=(e,fam)=>{ const W=e.x[1]-e.x[0], T=(t,x,y,s)=>'<text x="'+(x/s).toFixed(3)+'em" y="'+(y/s).toFixed(3)+'em" direction="rtl" text-anchor="start" font-size="'+s+'em">'+t+'</text>';
    return '<svg aria-hidden="true" style="font-family:\''+fam+'\';width:'+W.toFixed(2)+'em;height:1em;overflow:visible;vertical-align:baseline;fill:currentColor">'+T(e.k||e.t,W,1,1)+e.o.map(([t,dx,dy,s])=>T(t,W+dx,1+dy,s)).join('')+'</svg>'; };
  const SAKT='578,33';   // the small sin over «مَنۡۜ رَاقٖ», which Khalaf's page puts on every word he stops at
  R.say=(s,a,w)=>{ const D=dat(), key=s+':'+a+':'+w, e=D&&D.words[key], X=D&&D.X&&D.X[key]; const sk=Array.isArray(X)&&String(X)===SAKT?'\u06DC':''; if(!e) return sk?{add:sk,red:false}:null; if(e.gone) return {gone:1}; const fam=e.g?'KFGQPC Local':LIST[k().split('-')[0]].family, t=e.t||e.g&&(GT[e.g[0]]||{})[e.g[1]]; if(!t) return {none:1};
    return {t:t+sk,fam,html:e.o?laid(e,fam):'',o:e.o,k:e.k,red:e.red!==0}; };
  /* for the share window (share.js), which writes the ayat in the rawi and the wajh that are open. R.key(): the mushaf of his choice, '' where it is Hafs's own page.
     R.ends(s,n): where the ayat of surah s (n of them in Hafs's count) end in this rawi's count, [ayah, word] in Hafs's addresses; null where he counts as Hafs.
     R.sign(s,a,w): the stop signs of a word that differ here: {drop: the first sign of Hafs's page goes, add: 'page,glyph' of one that comes}.  PEN: how a word of z.tx is drawn, in ems of 4096 of the page's units (z.tx.x0 is in those units) */
  R.key=()=>k(); R.fam=()=>LIST[k().split('-')[0]].family; R.PEN={fs:FS/K0/4096,sw:SW/K0/4096,gl:GL/4096};
  R.ends=(s,n)=>{ const D=dat(); if(!D||!D.N||!Object.keys(D.N).length) return null; const L=D.endL||(D.endL={}); if(L[s]) return L[s]; const E={}, o=[]; for(const x in D.E||{}){ const q=x.split(':').map(Number); if(q[0]===s) (E[q[1]]=E[q[1]]||[]).push(q[2]); }
    for(let a=1;a<=n;a++){ for(const w of (E[a]||[]).sort((x,y)=>x-y)) o.push([a,w]); if(D.N[s+':'+a]!==0) o.push([a,1e4]); } return L[s]=o; };
  R.sign=(s,a,w)=>{ const D=dat(), key=s+':'+a+':'+w, e=D&&D.words[key], X=D&&D.X&&D.X[key], g=Array.isArray(X)&&String(X)!==SAKT?X:e&&e.sign; return {drop:X===1||!!(e&&e.drop)||!!(D&&D.E&&D.E[key]),add:g?String(g):''}; };
  R.end=(s,a,w,last)=>{ const D=dat(), E=D&&D.E||{}, N=D&&D.N||{}; if(!D||!D.N||!Object.keys(N).length) return last?a:0; const key=s+':'+a; if(!E[key+':'+w]&&!(last&&N[key]!==0)) return 0;
    let L=D.ends||(D.ends={}); if(!L[s]){ L[s]=[]; for(const x in E){ const q=x.split(':'); if(+q[0]===s) L[s].push([+q[1],+q[2],1]); } for(const x in N) if(N[x]===0){ const q=x.split(':'); if(+q[0]===s) L[s].push([+q[1],1e4,-1]); } }
    let n=a; const here=E[key+':'+w]?w:1e4; if(here<1e4) n--; for(const [b,v,d] of L[s]) if(b<a||b===a&&v<=here&&d>0) n+=d; return here<1e4?n:n; };
  // a word that the rawi has otherwise than Hafs, written in his own font (the word sheets, whose books follow Hafs): '' where the two agree
  R.word=(s,a,w)=>{ const c=k(), e=c&&OPEN[c]&&OPEN[c].D&&OPEN[c].D.words[s+':'+a+':'+w]; if(e&&e.o&&e.red!==0){ const f="font-family:'"+LIST[c.split('-')[0]].family+"'", W=e.x[1]-e.x[0], T=(t,x,y,s)=>'<text x="'+(x/s).toFixed(3)+'em" y="'+(y/s).toFixed(3)+'em" direction="rtl" text-anchor="start" font-size="'+s+'em">'+t+'</text>';
      return '<svg aria-hidden="true" style="'+f+';width:'+W.toFixed(2)+'em;height:1em;overflow:visible;vertical-align:baseline;fill:currentColor">'+T(e.k,W,1,1)+e.o.map(([t,dx,dy,s])=>T(t,W+dx,1+dy,s)).join('')+'</svg>'; }
    return e&&e.t&&e.red!==0?'<span style="font-family:\''+LIST[c.split('-')[0]].family+'\'">'+e.t+'</span>':''; };
})(typeof window!=='undefined'?window:globalThis);
