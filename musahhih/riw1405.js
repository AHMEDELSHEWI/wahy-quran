/* The sharp 1405 mushaf in a riwaya (his ask, Dec 24 2026: «منه نسخة لكل قراءة ورواية», beginning with Shu'ba). SAMPLE, not reviewed by a sheikh.
   vec1405.js draws the Hafs page; here the words that the rawi reads or writes otherwise are put in their places (data/riw1405/<riwaya>.json):
   - a word that stands somewhere else in the same mushaf in exactly this form is taken from there, its shape untouched;
   - any other is written in the Complex's own font of that riwaya (fonts/riw, file untouched) at the page's size and weight.
   No letter is cut or put together: the fonts' licence forbids altering them. The line keeps its width: what a word gains or loses
   goes evenly into the spaces of its line.
   Riw1405.make(source of vec1405.js, words) -> function to give Vec1405 as window.VecRiw; Riw1405.patch(source) -> the source with the hook */
(function(G0){
  const K0=1148/57800, FS=74, SW=0.9, GL=492, GR=-60, FAM={shuba:'KFGQPC SHOUBA Uthmanic Script'};
  const once=(s,a,b)=>{ if(s.split(a).length!==2) throw new Error('riw1405: '+a.slice(0,40)); return s.replace(a,()=>b); };
  function patch(s){ s=once(s,"then(o=>as1405(p,o))).p;","then(o=>as1405(p,o)).then(o=>window.VecRiw?window.VecRiw(p,o,load0):o)).p, load0=p=>keepOne('h'+p,()=>bytes(String(p).padStart(3,'0')+'.bin').then(parse).then(o=>as1405(p,o))).p;");
    return once(s,":at(it.x,it.y,o.k,g.d,''); }",":g.draw?g.draw(it.x,it.y,o.k):at(it.x,it.y,o.k,g.d,''); }"); }
  function make(D,opt){ opt=opt||{}; const col=opt.mark||'#000', fam=opt.family||FAM[D.riwaya], path=(d,x,y,kx,k,c)=>'<path '+(c?'fill="'+c+'" ':'')+'transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+kx.toFixed(6)+' '+k.toFixed(6)+')" d="'+d+'"/>';
    return async (p,o,load0)=>{ const G=o.G.slice(), L=[];
      const put=g=>{ G.push(g); return G.length-1; };
      for(const l of o.L){ if(!Array.isArray(l[0])||!l.some(g=>g[1]==='w'&&D.words[g[2]+':'+g[3]+':'+g[4]])){ L.push(l); continue; }
        const old=l.reduce((s,g)=>s+G[g[0]].adv,0), row=[]; let drop=null;   // row: {g, q (shape), adv, draw(x,y,k,sx)}
        for(const g of l){ if(g[1]==='s'&&drop===g[2]+':'+g[3]+':'+g[4]){ drop=null; continue; } const key=g[2]+':'+g[3]+':'+g[4], e=g[1]==='w'?D.words[key]:null, was=G[g[0]];
          if(!e){ row.push({g,q:was,adv:was.adv}); continue; }
          if(e.g){ const q=(await load0(e.g[0])).G[e.g[1]]; row.push({g,q,adv:q.adv,c:col,ch:1}); }
          else { const em=FS/K0, x0=e.x[0]*em, x1=e.x[1]*em, q={C:[],B:[],d:'',b:[GL,e.y[0]*em,GL+x1-x0,e.y[1]*em]}; row.push({g,q,adv:x1-x0+GL+GR,ch:1,txt:e.k||e.t,x0,sx:1}); }
          if(e.drop) drop=key;
          if(e.sign){ const q=(await load0(e.sign[0])).G[e.sign[1]]; row.push({g:[0,'s',...g.slice(2)],q,adv:q.adv,c:col}); } }
        const ws=row.filter(r=>r.g[1]!=='s'), n=Math.max(1,ws.length-1), sum=()=>row.reduce((s,r)=>s+r.adv,0); let all=1, per=(old-sum())/n; const lim=-0.6/K0;
        if(per<lim){ const F=row.filter(r=>r.txt), tw=F.reduce((s,r)=>s+r.adv,0), f=tw?Math.max(0.93,1-(lim-per)*n/tw):1; for(const r of F){ r.adv*=f; r.sx=f; } per=(old-sum())/n;   // too long: the font's word a little narrower,
          if(per<lim){ all=(old-lim*n)/sum(); per=lim; } }                                                                                                                       // then the whole line, evenly
        let c=0; L.push(row.map(r=>{ const s=r.g[1]!=='s'&&c<n?(c++,per):0, w=r.adv*all+s, q=r.q, kx=all*(r.sx||1);
          const z={adv:w,b:q.b,C:q.C,B:q.B,d:q.d}; const num=r.g[1]==='n';
          if(r.txt) z.draw=(x,y,k)=>'<text transform="translate('+(x+s*k+(GL-r.x0)*kx*k).toFixed(2)+' '+y.toFixed(2)+')'+(kx!==1?' scale('+kx.toFixed(4)+' 1)':'')+'" direction="rtl" text-anchor="start" xml:lang="ar" font-family="'+fam+'" font-size="'+(FS*k/K0).toFixed(2)+'" fill="'+col+'" stroke="'+col+'" stroke-width="'+(SW*k/K0).toFixed(2)+'" stroke-linejoin="round">'+r.txt+'</text>';
          else if(num) z.shift=s; else if(s||all!==1||r.c) z.draw=(x,y,k)=>path(q.d,x+s*k,y,k*all,k,r.c);
          return [put(z),...r.g.slice(1)]; })); }
      // the ayah's number stands at the right of its own room
      for(const l of L) if(Array.isArray(l[0])) for(const g of l){ const z=G[g[0]]; if(z.shift){ z.C=z.C.map(C=>C.map((v,i)=>i%3?v:v+z.shift/2)); z.B=z.B.map(b=>[b[0]+z.shift,b[1],b[2]+z.shift,b[3]]); z.b=[z.b[0]+z.shift,z.b[1],z.b[2]+z.shift,z.b[3]]; } }
      return {L,G}; }; }
  G0.Riw1405={patch,make,FAM};
})(typeof window!=='undefined'?window:globalThis);
