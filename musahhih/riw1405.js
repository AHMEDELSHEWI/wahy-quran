/* The sharp 1405 mushaf in a riwaya (his ask, Dec 24 2026: «منه نسخة لكل قراءة ورواية», beginning with Shu'ba; his yes the same day to have it in the
   program with the statement that no sheikh has reviewed it yet: that statement is on every page and in the choice sheet; it goes only after a review).
   vec1405.js draws the Hafs page; here the words that the rawi reads or writes otherwise are put in their places (data/riw1405/<riwaya>.json):
   - a word that stands somewhere else in the same mushaf in exactly this form is taken from there, its shape untouched;
   - any other is written in the Complex's own font of that riwaya (fonts/riw, file untouched) at the page's size and weight.
   No letter is cut or put together: the fonts' licence forbids altering them. The line keeps its width: what a word gains or loses
   goes evenly into the spaces of its line.
   Riw1405.words(D, opt)  the function for Vec1405.make;   Riw1405.open(key)  the drawer of a riwaya, once its words and its font are here
   In the program Vec1405 stays one object: its pages are the riwaya's when Riw1405.cur() names one that is here, and Hafs's otherwise */
(function(G0){
  const K0=1148/57800, FS=74, SW=0.9, GL=492, GR=-60;
  const LIST={shuba:{nm:'شعبة',family:'KFGQPC SHOUBA Uthmanic Script',data:'data/riw1405/shuba.json?v=3',font:'fonts/riw/shuba.woff2?v=1'}};
  function words(D,opt){ opt=opt||{}; const col=opt.mark||'#000', fam=opt.family||LIST[D.riwaya].family;
    // a: attributes from the page view for a word drawn over the page (its colour, its opacity)
    const at=(a,n,d)=>{ const m=a&&new RegExp('(?:^| )'+n+'="([^"]*)"').exec(a); return m?m[1]:d; };
    const path=(d,x,y,kx,k,c,a)=>'<path '+(a||(c?'fill="'+c+'" ':''))+'transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+kx.toFixed(6)+' '+k.toFixed(6)+')" d="'+d+'"/>';
    return async (p,o,load0)=>{ const G=o.G.slice(), L=[]; let font=false, any=false;
      const put=g=>{ G.push(g); return G.length-1; };
      for(const l of o.L){ if(!Array.isArray(l[0])||!l.some(g=>g[1]==='w'&&D.words[g[2]+':'+g[3]+':'+g[4]])){ L.push(l); continue; }
        any=true; const old=l.reduce((s,g)=>s+G[g[0]].adv,0), row=[]; let drop=null;   // row: {g, q (shape), adv, draw(x,y,k,sx)}
        for(const g of l){ if(g[1]==='s'&&drop===g[2]+':'+g[3]+':'+g[4]){ drop=null; continue; } const key=g[2]+':'+g[3]+':'+g[4], e=g[1]==='w'?D.words[key]:null, was=G[g[0]];
          if(!e){ row.push({g,q:was,adv:was.adv}); continue; }
          if(e.g){ const q=(await load0(e.g[0])).G[e.g[1]]; row.push({g,q,adv:q.adv,c:col,ch:1}); }
          else { const em=FS/K0, x0=e.x[0]*em, x1=e.x[1]*em, q={C:[],B:[],d:'',b:[GL,e.y[0]*em,GL+x1-x0,e.y[1]*em]}; font=true; row.push({g,q,adv:x1-x0+GL+GR,ch:1,txt:e.k||e.t,x0,sx:1}); }
          if(e.drop) drop=key;
          if(e.sign){ const q=(await load0(e.sign[0])).G[e.sign[1]]; row.push({g:[0,'s',...g.slice(2)],q,adv:q.adv,c:col}); } }
        const ws=row.filter(r=>r.g[1]!=='s'), n=Math.max(1,ws.length-1), sum=()=>row.reduce((s,r)=>s+r.adv,0); let all=1, per=(old-sum())/n; const lim=-0.6/K0;
        if(per<lim){ const F=row.filter(r=>r.txt), tw=F.reduce((s,r)=>s+r.adv,0), f=tw?Math.max(0.93,1-(lim-per)*n/tw):1; for(const r of F){ r.adv*=f; r.sx=f; } per=(old-sum())/n;   // too long: the font's word a little narrower,
          if(per<lim){ all=(old-lim*n)/sum(); per=lim; } }                                                                                                                       // then the whole line, evenly
        let c=0; L.push(row.map(r=>{ const s=r.g[1]!=='s'&&c<n?(c++,per):0, w=r.adv*all+s, q=r.q, kx=all*(r.sx||1);
          const z={adv:w,b:q.b,C:q.C,B:q.B,d:q.d}; const num=r.g[1]==='n';
          if(r.txt) z.draw=(x,y,k,a)=>{ const f=at(a,'fill',col), op=at(a,'opacity',''), sw=at(a,'stroke','')?1.1:0; return '<text transform="translate('+(x+s*k+(GL-r.x0)*kx*k).toFixed(2)+' '+y.toFixed(2)+')'+(kx!==1?' scale('+kx.toFixed(4)+' 1)':'')+'" direction="rtl" text-anchor="start" xml:lang="ar" style="font-family:\''+fam+'\'" font-size="'+(FS*k/K0).toFixed(2)+'" fill="'+f+'"'+(op?' opacity="'+op+'"':'')+' stroke="'+f+'" stroke-width="'+(SW*k/K0+sw).toFixed(2)+'" stroke-linejoin="round">'+r.txt+'</text>'; };
          else if(num) z.shift=s; else if(s||all!==1||r.c) z.draw=(x,y,k,a)=>path(q.d,x+s*k,y,k*all,k,r.c,a);
          return [put(z),...r.g.slice(1)]; })); }
      // the ayah's number stands at the right of its own room
      for(const l of L) if(Array.isArray(l[0])) for(const g of l){ const z=G[g[0]]; if(z.shift){ z.C=z.C.map(C=>C.map((v,i)=>i%3?v:v+z.shift/2)); z.B=z.B.map(b=>[b[0]+z.shift,b[1],b[2]+z.shift,b[3]]); z.b=[z.b[0]+z.shift,z.b[1],z.b[2]+z.shift,z.b[3]]; } }
      return {L,G,css:font?opt.css||'':'',foot:opt.foot&&((W,y)=>opt.foot(W,y,any))}; }; }
  // the words that differ from Hafs in red or in black, as the reader chose (his ask, Dec 24: «لك الاختيار أن تكون بالأحمر أو تكون بالأسود», for every
  // riwaya, so it belongs to no one of them). R.red(p), given by the program, says whether page p shows them red now: never while reciting, over a
  // hidden page or beside the marks of a recitation, where red means a mistake
  const RED='#c0231a', CK='mus.diffCol'; const colour=v=>{ try{ if(v){ localStorage.setItem(CK,v); return v; } return localStorage.getItem(CK)==='black'?'black':'red'; }catch(e){ return v||'red'; } };
  // a picture of a page (an svg in an <img>) sees none of the page's fonts, so the font goes inside it, and only where a word needs it
  const OPEN={}, b64=u=>{ let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
  const foot=(nm,red)=>(W,y,any)=>(red&&any?'<text x="34" y="'+(y+11).toFixed(1)+'" direction="rtl" text-anchor="end" xml:lang="ar" font-family="system-ui,\'Noto Naskh Arabic\',sans-serif" font-size="33" fill="'+RED+'">الأحمر: ما خالف حفصًا</text>':'')+'<text x="'+(W-34)+'" y="'+(y+11).toFixed(1)+'" direction="rtl" text-anchor="start" xml:lang="ar" font-family="system-ui,\'Noto Naskh Arabic\',sans-serif" font-size="33" fill="#555">رواية '+nm+'، لم يراجعها شيخ بعد</text>';
  function open(key){ const c=LIST[key]; if(!c) return Promise.reject(new Error('riw1405')); const e=OPEN[key]; if(e) return e.q; const o=OPEN[key]={}, get=async u=>{ const r=await fetch(u); if(!r.ok) throw new Error('http '+r.status); return r; };
    o.q=Promise.all([get(c.data).then(r=>r.json()),get(c.font).then(r=>r.arrayBuffer())]).then(async([D,B])=>{ const F=await new FontFace(c.family,B.slice(0)).load(); document.fonts.add(F); o.D=D;
      const css='@font-face{font-family:"'+c.family+'";src:url(data:font/woff2;base64,'+b64(new Uint8Array(B))+') format("woff2")}', mk=r=>G0.Vec1405.make(words(D,{foot:foot(c.nm,r),mark:r?RED:'',css})); return o.v=[mk(false),mk(true)]; }).catch(x=>{ delete OPEN[key]; throw x; });
    return o.q; }
  const has=k=>!!(LIST[k]&&G0.Vec1405&&G0.Vec1405.ok);
  const R=G0.Riw1405={words,open,has,LIST,colour,RED,cur:()=>'',red:()=>false};
  if(typeof document==='undefined'||!G0.Vec1405) return;
  // the words of an ayah for the share picture, the names and the bands stay those of Vec1405 itself
  const V=G0.Vec1405, O=Object.assign({},V), k=()=>{ const c=R.cur(); return has(c)?c:''; };
  for(const f of ['load','layout','page','pic']) V[f]=(...a)=>{ const c=k(); return c?open(c).then(v=>v[+!!R.red(a[0])][f](...a)):O[f](...a); };
  V.ready=(...a)=>{ const c=k(); if(!c) return O.ready(...a); const v=OPEN[c]&&OPEN[c].v; return v?v[+!!R.red(a[0])].ready(...a):null; };
  V.trim=(...a)=>{ O.trim(...a); for(const c in OPEN) if(OPEN[c].v) OPEN[c].v.forEach(v=>v.trim(...a)); };
  V.rk=p=>{ const c=k(); return (c||'hafs')+(c&&p&&R.red(p)?'!':''); };
  // a word that the rawi has otherwise than Hafs, written in his own font (the word sheets, whose books follow Hafs): '' where the two agree
  R.word=(s,a,w)=>{ const c=k(), e=c&&OPEN[c]&&OPEN[c].D&&OPEN[c].D.words[s+':'+a+':'+w]; return e?'<span style="font-family:\''+LIST[c].family+'\'">'+e.t+'</span>':''; };
})(typeof window!=='undefined'?window:globalThis);
