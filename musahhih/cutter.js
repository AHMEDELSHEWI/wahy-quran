// cutter.js: shows only the part of a scanned tafsir page that holds the passage being read.
// The archive keeps, for every scanned page, the boxes of the lines its OCR read (BookReaderGetTextWrapper.php).
// A tafsir book prints the ayat of a passage first, then explains them. So the start of a passage, and the start
// of the next one, are found by the ayat's own words, and the pieces of page between them are returned in the
// scan's own pixels: [[leaf, x0, y0, x1, y1], ...]. The running head and the footnotes at the foot of the page
// (differences between manuscripts) are left out. Nothing of the book is stored in this repository: the line
// boxes are read from the archive when needed and kept in this browser.
(function(){
  const norm=s=>String(s).replace(/[یى]/g,'ي').replace(/ک/g,'ك').replace(/[ہھ]/g,'ه').replace(/[ٱأإآ]/g,'ا').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[^\u0621-\u064A ]+/g,' ').replace(/\s+/g,' ').trim();
  const tri=s=>{ const t=new Set(); for(let i=0;i+3<=s.length;i++) t.add(s.slice(i,i+3)); return t; };
  const CACHE='mus-ocr-v1', RAW=new Map(), VOC=new Map();
  const TAF='https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@1.2.3/tafsir/';

  function ocrURL(S,leaf,i){ return 'https://'+S.br[i]+'.us.archive.org/BookReader/BookReaderGetTextWrapper.php?path='
    +encodeURIComponent(S.dir+'/'+S.stem+'_djvu.xml').replace(/%2F/g,'/')+'&page='+leaf; }
  async function fetchLeaf(S,leaf){
    const key='https://ocr.local/'+encodeURIComponent(S.item+'/'+S.stem)+'/'+leaf;
    let c=null; try{ c=await caches.open(CACHE); const hit=await c.match(key); if(hit) return await hit.json(); }catch(e){}
    for(let i=0;i<S.br.length;i++){ try{
      const r=await fetch(ocrURL(S,leaf,i)); if(!r.ok) continue; const t=await r.text();
      const d=JSON.parse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')')));
      try{ if(c) await c.put(key,new Response(JSON.stringify(d),{headers:{'content-type':'application/json'}})); }catch(e){}
      return d; }catch(e){} }
    throw new Error('ocr '+leaf); }
  function raw(S,leaf){ const k=S.stem+'|'+leaf; if(!RAW.has(k)) RAW.set(k,fetchLeaf(S,leaf).catch(e=>{ RAW.delete(k); throw e; })); return RAW.get(k); }

  // words a real line of this book may hold: the book's own words for the surah (from the open text collection) and the Quran's;
  // a line made mostly of other "words" is OCR noise, such as the picture of the mushaf page some books print
  function vocab(S,s,quran){ const k=S.vocab+'|'+s; if(!VOC.has(k)) VOC.set(k,(async()=>{ const V=new Set(quran);
      try{ const j=await fetch(TAF+S.vocab+'/'+s+'.json').then(r=>r.json()); const seen=new Set();
        for(const x of j){ if(seen.has(x.text)) continue; seen.add(x.text); for(const w of norm(x.text).split(' ')) if(w.length>1) V.add(w); } }catch(e){ V.weak=true; }
      return V; })()); return VOC.get(k); }

  // the lines of one page in reading order (right column first, top to bottom), each with its words
  function lines(S,data,leaf,V){
    let L=[];
    for(const p of data||[]){ const bx=p.slice(1).filter(b=>b[2]<1e9&&b[3]>=0); if(!bx.length) continue;
      const w=norm(p[0]).split(' ').filter(Boolean), W=bx.reduce((s,b)=>s+(b[2]-b[0]),0)||1; let wi=0, acc=0;
      // a paragraph's words are shared among its lines by the lines' widths
      bx.forEach((b,k)=>{ acc+=b[2]-b[0]; const up=k===bx.length-1?w.length:Math.round(w.length*acc/W);
        L.push({x0:b[0],y1:b[1],x1:b[2],y0:b[3],w:w.slice(wi,up)}); wi=up; }); }
    const maxY=Math.max(0,...L.map(l=>l.y1));
    const mid=L.filter(l=>l.y0>maxY*0.25&&l.y1<maxY*0.75&&l.x1-l.x0>120).map(l=>[l.x0,l.x1]).sort((a,b)=>a[0]-b[0]);
    const cols=[]; for(const [a,b] of mid){ const c=cols[cols.length-1]; if(c&&a<c[1]-20) c[1]=Math.max(c[1],b); else cols.push([a,b]); }
    const colOf=l=>{ for(let i=0;i<cols.length;i++){ const [a,b]=cols[i]; const ov=Math.min(b,l.x1)-Math.max(a,l.x0); if(ov>=0.8*(l.x1-l.x0)) return i; } return -1; };
    // footnotes start at the first line low on the page that runs across two columns
    let foot=Infinity; if(cols.length>1) for(const l of L){ if(l.y0>maxY*0.6&&colOf(l)<0&&l.x1-l.x0>200) foot=Math.min(foot,l.y0); }
    L=L.filter(l=>{ l.c=colOf(l); if(l.c<0) return false; if(l.y1<(S.head||0)) return false; if(l.y0>=foot-8) return false;
      const n=l.w.length; if(n>=3&&V&&!V.weak){ const hit=l.w.filter(x=>V.has(x)).length; if(hit/n<0.3) return false; } return true; });
    L.sort((a,b)=>b.c-a.c||a.y0-b.y0);
    L.forEach(l=>l.leaf=leaf);
    return L;
  }

  // the first words of a passage, as printed at its head: its ayat (without the basmala), about 45 letters
  function anchor(AY,s,f,t){ let w=[];
    for(let a=f;a<=t&&w.join('').length<45;a++){ let x=norm(AY(s,a)||'').split(' ').filter(Boolean);
      if(a===1&&s!==1&&s!==9&&x[0]==='بسم') x=x.slice(4); w=w.concat(x); }
    return w.slice(0,12).join(''); }
  // how much of the passage's first words a place on the page holds (0 to 1), and the best place
  function best(L,A,lo,hi,from){ const TA=tri(A); let r={i:-1,k:0,sc:0};
    if(TA.size<3) return r;
    for(let i=from;i<L.length;i++){ const l=L[i]; if(l.leaf<lo) continue; if(l.leaf>hi) break;
      for(let k=0;k<Math.max(1,l.w.length);k++){
        const T=tri(l.w.slice(k).concat(L[i+1]?L[i+1].w:[],L[i+2]?L[i+2].w:[]).join('').slice(0,A.length+12));
        let n=0; for(const x of TA) if(T.has(x)) n++; const sc=n/TA.size;
        if(sc>r.sc+1e-9) r={i,k,sc}; } }
    return r; }

  // o: {S, AY(s,a)→text, quran: Set of the Quran's words, s, f, t, pg, nx:{s,f,t,pg}|null, thr}
  async function cut(o){ const S=o.S, thr=o.thr||0.5, off=S.off;
    const lo=o.pg+off-1, top=Math.min(S.last+off,(o.nx?Math.max(o.nx.pg,o.pg):o.pg)+off+1), hi=Math.min(top,lo+8);
    const leaves=[]; for(let lf=Math.max(0,lo);lf<=hi;lf++) leaves.push(lf);
    const V=await vocab(S,o.s,o.quran); const V2=o.nx&&o.nx.s!==o.s?await vocab(S,o.nx.s,o.quran):null;
    if(V2) for(const x of V2) V.add(x);
    const R=await Promise.allSettled(leaves.map(lf=>raw(S,lf)));
    const L=[]; R.forEach((r,k)=>{ if(r.status==='fulfilled') for(const l of lines(S,r.value,leaves[k],V)) L.push(l); });
    if(!L.length) return null;
    const a=best(L,anchor(o.AY,o.s,o.f,o.t),o.pg+off-1,o.pg+off+1,0);
    if(a.i<0||a.sc<thr) return {miss:true,sc:a.sc};
    let end=-1, incl=false, b=null;
    if(o.nx){ b=best(L,anchor(o.AY,o.nx.s,o.nx.f,o.nx.t),o.nx.pg+off-1,o.nx.pg+off+1,a.i+1);
      if(b&&b.sc>=thr){ end=b.i; incl=b.k>0; } else b=null; }
    if(end<0){ end=a.i; while(end+1<L.length&&L[end+1].leaf===L[a.i].leaf) end++; incl=true; }
    // a surah's heading ("تفسير سورة ...") belongs to the next surah, not to this passage
    for(let i=a.i+1;i<=end;i++){ const w=L[i].w; if(w[0]==='تفسير'&&w[1]==='سوره'){ end=i; incl=false; break; } }
    const P=[];
    for(let i=a.i;i<(incl?end+1:end);i++){ const l=L[i], q=P[P.length-1];
      if(q&&q.leaf===l.leaf&&q.c===l.c){ q.x0=Math.min(q.x0,l.x0); q.x1=Math.max(q.x1,l.x1); q.y1=Math.max(q.y1,l.y1); }
      else P.push({leaf:l.leaf,c:l.c,x0:l.x0,y0:l.y0,x1:l.x1,y1:l.y1}); }
    if(!P.length) return {miss:true,sc:a.sc};
    return {pieces:P.map(p=>[p.leaf,Math.max(0,p.x0-14),Math.max(0,p.y0-14),p.x1+14,p.y1+14]),sc:a.sc,end:b?b.sc:0,
      at:[L[a.i].leaf,L[a.i].c,L[a.i].y0]}; }

  window.Cutter={cut,norm,anchor,raw};
})();
