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
  // the letter-triples of a list of words, each word on its own: the OCR does not always keep the words of a line in order
const tri=W=>{ const t=new Set(); for(const w0 of W){ const w='#'+w0+'#'; for(let i=0;i+3<=w.length;i++) t.add(w.slice(i,i+3)); } return t; };
  const upto=(W,n)=>{ const r=[]; let c=0; for(const w of W){ if(c>=n) break; r.push(w); c+=w.length; } return r; };
  const CACHE='mus-ocr-v1', RAW=new Map(), VOC=new Map();
  const TAF='https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@1.2.3/tafsir/';

  function ocrURL(S,leaf,i){ return 'https://'+S.br[i]+'.us.archive.org/BookReader/BookReaderGetTextWrapper.php?path='
    +encodeURIComponent(S.dir+'/'+S.stem+'_djvu.xml').replace(/%2F/g,'/').replace(/'/g,'%27')+'&page='+leaf; }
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
  function vocab(S,s,quran){ const k=S.vocab+'|'+s; if(!VOC.has(k)) VOC.set(k,(async()=>{ const V=new Set(quran); V.txt={}; if(!S.vocab){ V.weak=true; return V; }
      try{ const j=await fetch(TAF+S.vocab+'/'+s+'.json').then(r=>r.json()); const seen=new Set();
        for(const x of j){ V.txt[x.ayah]=x.text; if(seen.has(x.text)) continue; seen.add(x.text); for(const w of norm(x.text).split(' ')) if(w.length>1) V.add(w); } }catch(e){ V.weak=true; VOC.delete(k); }
      return V; })()); return VOC.get(k); }
  // the first words of the book's own explanation of ayah f (its paragraph marked {f} or {f ـ g}), without quoted ayat
  function talk(V,f){ const t=V&&V.txt&&V.txt[f]; if(!t) return [];
    const re=/\{\s*(\d+)(?:\s*[ـ-]\s*(\d+))?\s*\}/g; let m, at=-1;
    while((m=re.exec(t))){ const a=+m[1], b=m[2]?+m[2]:a; if(a<=f&&f<=b){ at=re.lastIndex; break; } if(a>f) break; }
    if(at<0){ if(!V.lead) return []; return upto(norm(t.slice(0,900).replace(/\[\[[\s\S]*?\]\]/g,' ')).split(' ').filter(Boolean),60); }
    return upto(norm(t.slice(at,at+600).replace(/\{[^}]*\}/g,' ')).split(' ').filter(Boolean),60); }

  // the last words of the book's explanation of ayah f (Ibn Kathir's text has no ayah marks: the whole group), notes left out
  function tail(V,f){ const t=V&&V.txt&&V.txt[f]; if(!t) return [];
    const w=norm(t.replace(/\[\[[\s\S]*?\]\]/g,' ').slice(-400)).split(' ').filter(Boolean); const r=[]; let n=0;
    for(let i=w.length-1;i>=0&&n<50;i--){ r.unshift(w[i]); n+=w[i].length; } return r; }
  // the notes at the foot of a page that a cut keeps: the editor's notes on the hadith and athar (where they are reported and
  // how their chains are judged), only those whose marks stand in the cut; the notes on the manuscripts' readings are left out
  const AD='٠١٢٣٤٥٦٧٨٩', num=x=>+String(x).replace(/[٠-٩]/g,d=>AD.indexOf(d));
  // the OCR's own letters for the notes: Persian yeh and kaf, and Persian digits, read as the Arabic ones
  const rn=t=>String(t).replace(/[یى]/g,'ي').replace(/ک/g,'ك').replace(/[۰-۹]/g,d=>AD[d.charCodeAt(0)-0x6F0]);
  const marks=r=>{ const m=[], re=/[()]\s*([٠-٩0-9]{1,4})\s*[()]/g; let x; const t=rn((r||[]).join(' ')); while((x=re.exec(t))) m.push(num(x[1])); return m; };
  const TAKH=/(الأثر|الاثر|عزاه|ذكره|المنثور|تفسير|أخرجه|اخرجه|رواه|إسناد|اسناد|سنده|إسناده|صحيح|ضعيف|حسن|منكر|موقوف|مرسل|البخاري|مسلم|الترمذي|داود|النسائي|ماجه|أحمد|احمد|الحاكم|الطبراني|البيهقي|الطبري|حاتم|حديث)/;
  // (a manuscript's sign may carry a number, as al-Tabari's Hajr edition's «ت 1، ت 2»)
  const VAR=/(ف[يى]\s+[«"]?[أابتثحخدذزسشصضفقكمنهو]{1,3}(\s*[0-9١-٩])?[»"]?(\s*[،,]\s*[«"]?[أابتثحخدذزسشصضفقكمنهو]{1,3}(\s*[0-9١-٩])?[»"]?)*\s*[:：]|سقط\s+من|ليست?\s+ف[يى]|زيادة\s+من|المعكوفتين)/;
  function notesOf(page,cut){ if(!page||!page.feet||!page.feet.length) return [];
    const F=page.feet.slice().sort((a,b)=>a.y0-b.y0||b.x1-a.x1), N=[]; let cur=null;
    for(const l of F){ const t=rn((l.r||[]).join(' ')); let m=t.match(/^\s*[()]\s*([٠-٩0-9]{1,4})\s*[()]/);
      // (the OCR may read a note's number apart from its brackets, as «١ - )» or «-١)»)
      if(!m&&/[()]/.test(t.slice(0,9))){ const d=t.slice(0,9).match(/[٠-٩0-9]{1,3}/); if(d) m=[d[0],d[0]]; }
      if(m){ cur={k:'t',n:num(m[1]),L:[l]}; N.push(cur); continue; }
      if(/^\s*\[\s*[٠-٩0-9]{1,4}\s*\]/.test(t)){ cur={k:'v',L:[l]}; N.push(cur); continue; }
      if(cur&&l.y0-cur.L[cur.L.length-1].y1<40&&!(VAR.test(t.replace(/ى/g,'ي'))&&cur.k==='t'&&!TAKH.test(t))){ cur.L.push(l); continue; }
      cur={k:null,L:[l]}; N.push(cur); }
    // a numbered note that only gives the manuscripts' readings is left out too (one that also reports the hadith stays)
    for(const n of N) if(n.k==='t'&&n.n!=null){ const t=rn(n.L.map(l=>(l.r||[]).join(' ')).join(' ')); if(VAR.test(t)&&!TAKH.test(t)) n.k='v'; }
    const body=page.filter(l=>!l.why), Mp=new Set(), Mi=new Set(); for(const l of body) for(const x of marks(l.r)) Mp.add(x); for(const l of cut) for(const x of marks(l.r)) Mi.add(x);
    const cover=body.length?cut.length/body.length:0, out=[];
    for(const n of N){ const t=rn(n.L.map(l=>(l.r||[]).join(' ')).join(' ')); if(!n.k) n.k=TAKH.test(t)&&!(VAR.test(t)&&t.length<60)?'t':'v'; if(n.k!=='t') continue;
      // (a mark the OCR missed in the text: a cut that holds the top of the page holds its first notes, one that holds the
      // bottom its last ones, about as many as its share of the page)
      let keep; if(n.n!=null&&Mp.has(n.n)) keep=Mi.has(n.n);
      else if(n.n!=null&&cut.length&&body.length&&(cut[0]===body[0]||cut[cut.length-1]===body[body.length-1])){ const nums=N.filter(x=>x.n!=null).map(x=>x.n).sort((p,q)=>p-q), r=nums.indexOf(n.n), k=Math.round(cover*nums.length);
        keep=cut[0]===body[0]?r<k:r>=nums.length-k; }
      else keep=cover>=0.5;
      if(!keep) continue;
      const r=[Math.min(...n.L.map(l=>l.x0)),Math.min(...n.L.map(l=>l.y0)),Math.max(...n.L.map(l=>l.x1)),Math.max(...n.L.map(l=>l.y1))], q=out[out.length-1];
      if(q&&r[1]-q[4]<40){ q[1]=Math.min(q[1],r[0]-14); q[3]=Math.max(q[3],r[2]+14); q[4]=r[3]+14; }
      else out.push([n.L[0].leaf,Math.max(0,r[0]-14),Math.max(0,r[1]-14),r[2]+14,r[3]+14,1]); }
    return out; }

  // the lines of one page in reading order (right column first, top to bottom), each with its words
  function lines(S,data,leaf,V,keep){
    let L=[];
    for(const p of data||[]){ const bx=p.slice(1).filter(b=>b[2]<1e9&&b[3]>=0); if(!bx.length) continue;
      const w=norm(p[0]).split(' ').filter(Boolean), W=bx.reduce((s,b)=>s+(b[2]-b[0]),0)||1; let wi=0, acc=0;
      const fn=/^\s*[\[(]\s*[٠-٩0-9]{1,4}\s*[\])]\s*[-–ـ]/.test(p[0]), RW=String(p[0]).split(/\s+/).filter(Boolean); let ri=0;
      // a paragraph's words are shared among its lines by the lines' widths
      bx.forEach((b,k)=>{ acc+=b[2]-b[0]; const up=k===bx.length-1?w.length:Math.round(w.length*acc/W);
        const ur=k===bx.length-1?RW.length:Math.round(RW.length*acc/W);
        L.push({x0:b[0],y1:b[1],x1:b[2],y0:b[3],w:w.slice(wi,up),r:RW.slice(ri,ur),fn}); wi=up; ri=ur; }); }
    const maxY=Math.max(0,...L.map(l=>l.y1));
    // columns: the text of a column is justified to its right edge, so the right edges of the long lines gather in a few places
    const xs=L.filter(l=>l.x1-l.x0>200).map(l=>l.x1).sort((a,b)=>a-b), cl=[];
    for(const x of xs){ const c=cl[cl.length-1]; if(c&&x-c[c.length-1]<=60) c.push(x); else cl.push([x]); }
    const cols=[]; for(const c of cl){ if(c.length<4) continue; const right=c[c.length>>1];
      const x0s=L.filter(l=>Math.abs(l.x1-right)<=60&&l.x1-l.x0>200).map(l=>l.x0).sort((a,b)=>a-b);
      cols.push([x0s[x0s.length>>1]??right-600,right]); }
    cols.sort((a,b)=>a[0]-b[0]);
    // (a page that holds only the last few lines of a surah or of a volume has too few of them to gather into a column: its column is as wide as they are; a title page, all short lines, has none)
    if(!cols.length){ const q=L.filter(l=>l.y1>=(S.head||0)); if(q.length&&q.length<12&&q.some(l=>l.w.length>=6&&l.x1-l.x0>700)) cols.push([Math.min(...q.map(l=>l.x0)),Math.max(...q.map(l=>l.x1))]); }
    // a book printed in one column whose OCR splits the lines in pieces with right edges apart: one column, the whole width
    if(S.onecol&&cols.length){ let a=Math.min(...cols.map(c=>c[0])), b=Math.max(...cols.map(c=>c[1]));
      // (the OCR's boxes are often only part of a line, and a page's short lines can outnumber its long ones, which would then be left out as too wide: the column's left edge is where the long lines start, not their middle)
      if(S.hq||S.qup||S.cut){ const x0s=L.filter(l=>l.x1-l.x0>200).map(l=>l.x0).sort((p,q)=>p-q); if(x0s.length) a=Math.min(a,x0s[Math.floor(x0s.length*0.1)]); }
      cols.length=0; cols.push([a,b]); }
    const colOf=l=>{ let bi=-1, bo=0; for(let i=0;i<cols.length;i++){ const [a,b]=cols[i]; if(l.x0>=a-40&&l.x1<=b+40) return i;
        const ov=Math.min(b,l.x1)-Math.max(a,l.x0); if(ov>bo){ bo=ov; bi=i; } }
      // a line that runs well past its column's edges is not the book's text: the picture of the mushaf page that some books
      // print beside the passage is wider than a column, and its lines are left out
      if(bi<0||bo<0.75*(l.x1-l.x0)) return -1; const [a,b]=cols[bi]; return bi; };
    // the picture of a mushaf page that some books print in a column: its frame is read as lines running past the column's
    // edges; every line of that column between the first and the last of them is left out
    const pic=cols.map(()=>null);
    for(const l of L){ let bi=-1, bo=0; for(let i=0;i<cols.length;i++){ const [a,b]=cols[i]; const ov=Math.min(b,l.x1)-Math.max(a,l.x0); if(ov>bo){ bo=ov; bi=i; } }
      if(bi<0||bo<0.6*(l.x1-l.x0)) continue; const [a,b]=cols[bi];
      if(l.x1-b>50||a-l.x0>50){ const p=pic[bi]||(pic[bi]={n:0,y0:1e9,y1:0}); p.n++; p.y0=Math.min(p.y0,l.y0); p.y1=Math.max(p.y1,l.y1); } }
    const inPic=l=>{ const p=pic[l.c]; if(cols.length<2||!p||p.n<4||p.y1-p.y0<400) return false; const m=(l.y0+l.y1)/2; return m>=p.y0-40&&m<=p.y1+40; };
    const hs=L.map(l=>l.y1-l.y0).sort((a,b)=>a-b), mh=hs[hs.length>>1]||60; for(const l of L) l.tall=l.y1-l.y0>1.6*mh;
    if(S.qfirst) for(const l of L) if(l.tall&&l.y0>(S.head||0)+150) l.y0=Math.round(l.y1-0.9*mh);
    // footnotes start at the first line low on the page that runs across two columns
    let foot=Infinity; for(const l of L) if(l.fn&&l.y0>maxY*0.45) foot=Math.min(foot,l.y0);
    if(cols.length>1) for(const l of L){ if(l.y0>maxY*0.6&&colOf(l)<0&&l.x1-l.x0>200) foot=Math.min(foot,l.y0); }
    // books whose footnote numbers the OCR misses: the notes stand below a wider gap, in smaller letters, at the foot of the page
    if(S.fgap&&foot===Infinity){ const Y=L.slice().sort((a,b)=>a.y0-b.y0), st=[]; for(let i=1;i<Y.length;i++) st.push(Y[i].y0-Y[i-1].y0);
      const ms=st.slice().sort((a,b)=>a-b)[st.length>>1]||75;
      for(let i=1;i<Y.length;i++){ if(Y[i].y0<maxY*0.6||Y[i].y0-Y[i-1].y0<Math.max(150,2.4*ms)) continue; const R=Y.slice(i);
        if(R.length>14||R.some(l=>l.tall)) continue; const h=R.reduce((s,l)=>s+l.y1-l.y0,0)/R.length; if(h<0.97*mh){ foot=Y[i].y0; break; } } }
    // or: the notes stand after the page's last line that starts at the column's right edge, below the widest gap there,
    // in smaller letters (the rule above them makes that gap)
    if(S.fgap){ const Y=L.slice().sort((a,b)=>a.y0-b.y0), st=[]; for(let i=1;i<Y.length;i++) st.push(Y[i].y0-Y[i-1].y0);
      const ms=st.slice().sort((a,b)=>a-b)[st.length>>1]||75, R=Y.filter(l=>l.x1-l.x0>1000).map(l=>l.x1).sort((a,b)=>a-b), medR=R[Math.floor(R.length*0.8)]||0;
      let b=-1; for(let i=0;i<Y.length;i++) if(Y[i].x1>medR-15&&Y[i].x1-Y[i].x0>300) b=i;
      for(let k=Math.max(1,b+1);k<Y.length;k++){ if(Y[k].y0<maxY*0.55||Y[k].y0-Y[k-1].y0<Math.max(110,1.5*ms)) continue; const T=Y.slice(k);
        if(T.some(l=>l.tall)) break; const h=T.reduce((s,l)=>s+l.y1-l.y0,0)/T.length;
        // a little less sure of the smaller letters: then the gap must be clear white and a line below must read like a note
        const nt=()=>T.some(l=>/برقم|سقط\s*من|زيادة\s*من|(^|\s)في\s+[خزم](?=\s|$|،|:)/.test((l.r||l.w||[]).join(' ')));
        // and the notes' first line stands a little in from the column's right edge, less than a paragraph's indent
        const ind=medR-Math.max(...T.filter(l=>l.y0<Y[k].y0+150).map(l=>l.x1));
        if(h<0.88*mh||(h<0.95*mh&&Y[k].y0-Y[k-1].y1>15&&ind>=12&&ind<=55&&nt())){ foot=Math.min(foot,Y[k].y0); break; } } }
    // or, wherever the column's edge is: below a wide gap, low on the page, only lines in smaller letters
    if(S.fgap){ const Y=L.slice().sort((a,b)=>a.y0-b.y0), st=[]; for(let i=1;i<Y.length;i++) st.push(Y[i].y0-Y[i-1].y0);
      const ms=st.slice().sort((a,b)=>a-b)[st.length>>1]||75;
      for(let k=1;k<Y.length;k++){ const d=Y[k].y0-Y[k-1].y0; if(Y[k].y0<maxY*0.6||Y[k].y0>=foot||d<Math.max(110,1.5*ms)) continue; const T=Y.slice(k);
        if(T.length>14||T.some(l=>l.tall)) continue; const h=T.reduce((s,l)=>s+l.y1-l.y0,0)/T.length;
        if(h<0.72*mh||(h<0.82*mh&&d>=Math.max(150,1.8*ms))){ foot=Y[k].y0; break; } } }
    // or: below a wide gap low on the page, lines set closer together than the text's (the notes' smaller type)
    if(S.fpitch&&foot===Infinity){ const Y=[]; for(const l of L.slice().sort((a,b)=>a.y0-b.y0)){ const q=Y[Y.length-1];
        if(q&&l.y0<q.y1-0.5*(q.y1-q.y0)){ q.y1=Math.max(q.y1,l.y1); q.tall=q.tall||l.tall; continue; } Y.push({y0:l.y0,y1:l.y1,tall:l.tall}); }
      const st=[]; for(let i=1;i<Y.length;i++) if(Y[i].y0<maxY*0.6) st.push(Y[i].y0-Y[i-1].y0);
      const P=st.sort((a,b)=>a-b)[st.length>>1]||110, med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
      for(let k=1;k<Y.length;k++){ const d=Y[k].y0-Y[k-1].y0; if(Y[k].y0<maxY*0.5||d<1.3*P) continue; const T=Y.slice(k); if(T.some(l=>l.tall)) continue;
        const ts=[]; for(let i=1;i<T.length;i++) ts.push(T[i].y0-T[i-1].y0);
        if((ts.length>=2&&med(ts)<0.82*P)||(ts.length<2&&d>=1.6*P&&T[0].y1-T[0].y0<0.9*mh)){ foot=Y[k].y0; break; } } }
    // the first note can stand close under the text: lines in the notes' smaller letters just above them belong to them
    if(S.fgap&&foot<Infinity){ const Y=L.filter(l=>l.y0<foot-8).sort((a,b)=>b.y0-a.y0);
      for(const l of Y){ if(l.y0<maxY*0.6||l.tall||l.y1-l.y0>=0.82*mh||foot-l.y0>140) break; foot=l.y0; } }
    const why=l=>{ l.c=colOf(l); if(l.c<0) return 'col'; if(inPic(l)) return 'pic'; if(l.y1<(S.head||0)) return 'head'; if(l.y0>=foot-8) return 'foot';
      const n=l.w.length; if(n>=3&&V&&!V.weak&&!(S.tall&&l.tall)){ const hit=l.w.filter(x=>V.has(x)).length; if(hit/n<0.3){ if(S.tall||S.hq){ l.noisy=true; return ''; } return 'noise'; } } return ''; };
    L.forEach(l=>l.why=why(l)); const feet=L.filter(l=>l.why==='foot'); if(!keep) L=L.filter(l=>!l.why);
    // where the text of each column starts and ends, so a passage running on into a column keeps any line the OCR missed
    for(const l of L){ const p=pic[l.c]; l.top=Math.max(S.head||0,(p&&p.n>=4&&p.y1-p.y0>=400&&p.y0<maxY*0.3)?p.y1+45:0); l.bot=(foot<Infinity?foot-(S.fgap?75:10):maxY); }
    // a book whose page OCR misses nothing at the head of a column: the column's text starts at its first line, under the running head
    if(S.ctop){ const m={}; for(const l of L) if(!l.why) m[l.c]=Math.min(m[l.c]??1e9,l.y0); for(const l of L){ const t=(m[l.c]??0)-6; l.top=Math.max(l.top,S.head&&t-S.head<150?S.head:t); } }
    L.sort((a,b)=>b.c-a.c||a.y0-b.y0); L.feet=feet;
    L.forEach(l=>l.leaf=leaf); feet.forEach(l=>l.leaf=leaf);
    return L;
  }

  // the first words of a passage, as printed at its head: its ayat (without the basmala), about 45 letters
  function anchor(AY,s,f,t){ let w=[];
    for(let a=f;a<=t&&w.join('').length<45;a++){ let x=norm(AY(s,a)||'').split(' ').filter(Boolean);
      if(a===1&&s!==1&&s!==9&&x[0]==='بسم') x=x.slice(4); w=w.concat(x); }
    return upto(w,45); }
  // how much of the passage's first words a place on the page holds (0 to 1), and the best place
  function best(L,A,lo,hi,from,to,span){ to=Math.min(L.length,to==null?L.length:to); const TA=tri(A); let r={i:-1,k:0,sc:0};
    if(TA.size<4) return r;
    for(let i=from;i<to;i++){ const l=L[i]; if(l.leaf<lo) continue; if(l.leaf>hi) break;
      let W=l.w.slice(); for(let j=1;j<(span||2)&&L[i+j];j++) W=W.concat(L[i+j].w); if(!span&&L[i+1]&&W.join('').length<80&&L[i+2]) W=W.concat(L[i+2].w);
      const T=tri(W); let n=0; for(const x of TA) if(T.has(x)) n++; const sc=n/TA.size;
      if(sc>r.sc+1e-9) r={i,k:0,sc}; }
    return r; }

  // al-Tabari's heading line: «القول في تأويل قوله تعالى» (the OCR reads its bold letters poorly: one of its words is enough)
  const hd=l=>{ const W=new Set(l.w); return W.has('القول')&&(W.has('تاويل')||W.has('تعالي')||W.has('قوله')||l.tall); };
  // how well a heading at line i holds a passage's ayat (its letters printed large, often read poorly; when the OCR missed
  // its words «القول في تأويل», a line printed large that holds the ayat): 0 when the line is no heading
  const hqScore=(L,i,TA)=>{ const l=L[i]; const h=hd(l); if(!h&&!l.tall) return 0;
    let X=l.w.slice(); for(let j=1;j<=3&&L[i+j];j++) X=X.concat(L[i+j].w); const T=tri(X); let n=0; for(const x of TA) if(T.has(x)) n++;
    const sc=n/(TA.size||1); return h?sc+0.1:sc; };
  // where a passage starts: the ayat printed at its head; found by the ayat's words, or, when those are read badly,
  // by the first words of the book's explanation just under them and then back over the lines the ayat take
  function start(S,L,V,AY,g,off,thr,from){
    const lo=g.pg+off-1, hi=g.pg+off+1, A=anchor(AY,g.s,g.f,g.t);
    if(S.hq){ const TA=tri(A); let bi=-1, bs=0;
      for(let i=from;i<L.length;i++){ const l=L[i]; if(l.leaf<lo) continue; if(l.leaf>hi) break;
        const sc=hqScore(L,i,TA); if(sc>bs+1e-9){ bs=sc; bi=i; } }
      if(bi>=0&&bs>=0.3) return {i:bi,k:0,sc:bs,how:'hq'}; return {i:-1,sc:bs}; }
    const C=talk(V,g.f); const c=C.length?best(L,C,lo,hi,from,null,4):{i:-1,sc:0};
    if(S.tall&&c.i>=0&&c.sc>=0.45){ let j=c.i; const frag=l=>l.w.join('').length<6||l.x1-l.x0<320;
      // back over the ayat printed large above the explanation, and over the bits of them the OCR read apart
      // a line of the ayat is one whose letters are mostly the passage's ayat (the OCR reads the large ayat poorly)
      let AW=[]; for(let a2=g.f;a2<=g.t;a2++) AW=AW.concat(norm(AY(g.s,a2)||'').split(' ').filter(Boolean)); const TQ=tri(AW);
      const ay=l=>{ const T=tri(l.w); if(T.size<6) return false; let n=0; for(const x of T) if(TQ.has(x)) n++; return n/T.size>=0.3; };
      for(let i=c.i-1;i>=from&&L[i].leaf>=L[c.i].leaf-1;i--){ const l=L[i]; if(l.tall||l.noisy||ay(l)) j=i; else if(!frag(l)) break; }
      // surer still: the passage before ends with its own explanation's last words, and these ayat start on the next line
      if(g.pf!=null){ const T=tri(tail(V,g.pf)); if(T.size>=8){ let bi=-1, bs=0;
          for(let i=Math.max(from,c.i-45);i<c.i;i++){ const X=tri((L[i-1]&&i-1>=from?L[i-1].w:[]).concat(L[i].w)); let n=0; for(const x of T) if(X.has(x)) n++;
            const sc=n/T.size; if(sc>bs+0.02){ bs=sc; bi=i; } }
          if(bi>=0&&bs>=0.5){ let e=bi; while(e+1<c.i&&L[e+1].leaf===L[e].leaf&&!L[e+1].tall&&L[e+1].y0-L[e].y1<30&&(L[e+1].x1-L[e+1].x0<0.55*(L[e].x1-L[e].x0)||L[e+1].w.join('').length<14)) e++;
            if(e+1<=c.i) j=e+1; } } } return {i:j,k:0,sc:c.sc,how:j<c.i?'tall':'talk'}; }
    if(c.i>=0&&c.sc>=0.35){
      const back=Math.max(from,c.i-25); const a=best(L,A,0,1e9,back,c.i+1);
      // a book that quotes the ayah's words in its explanation (al-Baghawi): the passage starts at the first line, a few above
      // the explanation's first words, that holds the ayah's own first words
      // (best() gives the first line of the window of lines that holds them, so the quote is on that line or a few below)
      if(S.qfirst){ const T=tri(C.slice(0,4));
        if(T.size>=4) for(let i=Math.max(from,c.i-1);i<=Math.min(L.length-1,c.i+4);i++){ const X=tri(L[i].w); let n=0; for(const x of T) if(X.has(x)) n++; if(n/T.size>=0.5) return {i,k:0,sc:c.sc,how:'quote'}; }
        return {i:c.i,k:0,sc:c.sc,how:'talk'}; }
      if(a.i>=0&&a.sc>=0.3) return {i:a.i,k:0,sc:c.sc,how:'both'};
      if(c.sc>=0.5){
        // the ayat's letters over the letters of a line of this column, printed larger
        let n=0; for(let a2=g.f;a2<=g.t;a2++) n+=norm(AY(g.s,a2)||'').replace(/ /g,'').length;
        const col=L.filter(l=>l.leaf===L[c.i].leaf&&l.c===L[c.i].c).map(l=>l.w.join('').length).sort((x,y)=>x-y);
        const per=Math.max(20,col[col.length>>1]||40)*0.75, up=Math.min(14,Math.ceil(n/per));
        return {i:Math.max(from,c.i-up),k:0,sc:c.sc,how:'est'}; } }
    const a=best(L,A,lo,hi,from);
    if(a.i>=0&&a.sc>=thr) return {i:a.i,k:a.k,sc:a.sc,how:'ayat'};
    return {i:-1,sc:Math.max(a.sc,c.sc)}; }

  // o: {S, AY(s,a)→text, quran: Set of the Quran's words, s, f, t, pg, nx:{s,f,t,pg}|null, thr}
  // a book whose passages each open with a heading (al-Tabari): the passage runs from its heading to the next heading.
  // Its ayat are those that share its text in the open collection; the pages are read a few at a time until the next
  // heading (the one that holds the next passage's ayat, or else the first heading followed by a whole page) is reached
  async function cutHQ(o){ const S=o.S, off=S.off, last=S.last+off, V=await vocab(S,o.s,o.quran); V.lead=!!S.lead;
    let lost=S.vocab&&V.weak?1:0; const PG={}, L=[]; let got=Math.max(0,o.pg+off-2);
    const more=async n=>{ const lv=[]; for(let lf=got+1;lf<=Math.min(last,got+n);lf++) lv.push(lf); got=Math.min(last,got+n);
      const R=await Promise.allSettled(lv.map(lf=>raw(S,lf)));
      R.forEach((r,k)=>{ if(r.status!=='fulfilled'){ lost=1; return; } const LL=lines(S,r.value,lv[k],V); PG[lv[k]]=LL; for(const l of LL) L.push(l); }); return lv.length; };
    await more(4); if(!L.length) return null;
    const txt=V.txt||{}; let t=o.f; while(txt[t+1]!=null&&txt[t+1]===txt[o.f]) t++;
    // (an index that holds the height of the passage's first line, or S.oh: a surah that opens at the head of its page: the cut starts there)
    const py=o.y!=null?L.findIndex(l=>l.leaf===o.pg+off&&l.y0>=o.y-45):-1, zn=o.nx&&o.nx.y!=null&&o.nx.s===o.s?L.findIndex(l=>l.leaf>o.nx.pg+off||l.leaf===o.nx.pg+off&&l.y0>=o.nx.y-45):-1,   // (never at the next passage's own heading, when its place is known)
      a=py>=0?{i:py,sc:1,how:'hq',k:0}:start(S,zn>0?L.slice(0,zn):L,V,o.AY,Object.assign({},o,{t}),off,o.thr||0.5,0); if(a.i<0) return {miss:true,sc:a.sc};
    const ng=txt[t+1]!=null?t+1:null; let ne=ng; if(ng) while(txt[ne+1]!=null&&txt[ne+1]===txt[ng]) ne++;
    const TN=ng?tri(anchor(o.AY,o.s,ng,ne)):null;
    // (al-Tabari often splits one passage's ayat under several headings of his own: a heading that holds this passage's ayat
    // and not the next passage's is one of these, and the passage goes on past it)
    let QW=[]; for(let x=o.f;x<=t;x++) QW=QW.concat(norm(o.AY(o.s,x)||'').split(' ').filter(Boolean)); const TQ=tri(QW);
    const HW=new Set(['القول','في','تاويل','قوله','قول','تعالي','جل','ثناوه','ذكره','عز','وجل']);
    const sub=i=>{ let X=L[i].w.slice(); if(L[i+1]) X=X.concat(L[i+1].w); const T=tri(X.filter(w=>!HW.has(w))); if(T.size<6) return false; let n=0; for(const x of T) if(TQ.has(x)) n++; return n/T.size>=0.25; };
    const isH=l=>hd(l)&&!sub(L.indexOf(l));
    // (when the index knows where the next passage is, no heading well before that page ends this one unless it holds its ayat)
    const minLeaf=o.nx&&o.nx.s===o.s&&o.nx.f===ng?o.nx.pg+off-1:-1;
    // (a very long passage: from its first pages straight to the page before the next one's, and the pages between them are shown whole)
    const skip=[]; if(S.full&&minLeaf-got>24){ for(let lf=got+1;lf<minLeaf-1;lf++) skip.push(lf); got=minLeaf-2; await more(4); }
    let end=-1;
    for(let round=0;round<8&&end<0;round++){ let first=-1;
      for(let i=a.i+1;i<L.length;i++){ const l=L[i];
        if(py>=0&&!S.gh&&o.y>300&&l.leaf===o.pg+off&&l.y0<o.y+110) continue;   // (the heading itself, read in two boxes)
        if(o.nx&&o.nx.y!=null&&(l.leaf>o.nx.pg+off||l.leaf===o.nx.pg+off&&l.y0>=o.nx.y-45)){ end=i; break; }
        if(o.f===1&&py>=0&&o.y<=300&&l.leaf===o.pg+off&&i-a.i<6&&isH(l)&&!(TN&&hqScore(L,i,TN)>=0.45)) continue;   // (a surah's name, the basmala, then its first passage's own heading: that heading does not end it, however poorly it was read)
        if(TN&&o.nx&&o.nx.y!=null&&o.nx.s===o.s&&o.nx.f===ng) continue;   // (the next passage's place is known: a line of this one's heading that reads like the next's does not end it)
        if(l.w[0]==='تفسير'&&l.w[1]==='سوره'&&!(S.oh&&py>=0&&l.leaf===o.pg+off)){ end=i; break; }
        if(isH(l)&&first<0&&l.leaf>=minLeaf) first=i;
        if(!TN){ if(isH(l)){ end=i; break; } continue; }
        // (the heading is the best such line among the next few: a line just above it may also hold some of its words)
        if(hqScore(L,i,TN)>=0.3&&!(sub(i)&&hqScore(L,i,TN)<0.45)){ let bs=0; end=i; for(let j=i;j<Math.min(L.length,i+12);j++){ const sc=hqScore(L,j,TN); if(sc>bs+0.02){ bs=sc; end=j; } } break; } }
      if(end>=0) break;
      if(first>=0&&L[L.length-1].leaf>L[first].leaf){ end=first; break; }
      if(got>=last||!(await more(6))){ if(first>=0) end=first; break; } }
    if(end<0) return {miss:true,sc:a.sc};
    const P=[];
    for(let i=a.i;i<end;i++){ const l=L[i], q=P[P.length-1];
      if(q&&q.leaf===l.leaf&&q.c===l.c){ q.y0=Math.min(q.y0,l.y0); q.x0=Math.min(q.x0,l.x0); q.x1=Math.max(q.x1,l.x1); q.y1=Math.max(q.y1,l.y1); }
      else{ if(q) q.y1=Math.max(q.y1,q.bot); P.push({leaf:l.leaf,c:l.c,x0:l.x0,y0:q?Math.min(l.y0,l.top):l.y0,x1:l.x1,y1:l.y1,bot:l.bot}); } }
    if(!P.length) return {miss:true,sc:a.sc};
    if(S.oh&&py>=0&&o.f===1&&o.y<=300) P[0].y0=Math.min(P[0].y0,o.y);
    // (the OCR may read the passage's last line into the box of the next heading: a cut takes the page down to that heading's
    // top, and when that box is printed large, the whole box, so no line of the passage is ever dropped)
    { const q=P[P.length-1], e=L[end]; if(e&&e.leaf===q.leaf&&e.c===q.c) q.y1=Math.max(q.y1,e.tall?e.y1:e.y0-20); }
    const out=[]; P.forEach((p,k)=>{ out.push([p.leaf,Math.max(0,p.x0-14),Math.max(0,p.y0-14),p.x1+14,p.y1+14]);
      if(!S.notes||(P[k+1]&&P[k+1].leaf===p.leaf)) return; const C=L.slice(a.i,end).filter(l=>l.leaf===p.leaf), B=(PG[p.leaf]||[]).filter(l=>!l.why);
      // (a page that holds only the passage's heading at its foot, or only a line or two of it, keeps no notes)
      if(B.length&&C.length/B.length<0.25&&!C.some(l=>marks(l.r).length)) return;
      for(const n of notesOf(PG[p.leaf],C)) out.push(n); });
    for(const p of out){ const PL=(PG[p[0]]||[]).concat((PG[p[0]]||{}).feet||[]).filter(l=>l.x1-l.x0>600);
      if(PL.length<3) continue; const x0s=PL.map(l=>l.x0).sort((u,v)=>u-v), x1s=PL.map(l=>l.x1).sort((u,v)=>u-v);
      p[1]=Math.max(0,Math.min(p[1],x0s[Math.floor(x0s.length*0.1)]-40)); p[3]=Math.max(p[3],x1s[x1s.length-1]+40); }
    if(skip.length) whole(out,skip,PG);
    return {pieces:out,part:lost,sc:a.sc,how:'hq',t,next:L[end].leaf,at:[L[a.i].leaf,L[a.i].c,L[a.i].y0]}; }

  // the pages of a long passage that were not read: each whole, from the height the book's pages begin at to its last line, with its notes
  function whole(out,skip,PG){ const A=Object.values(PG).filter(l=>l&&l.length>3); if(!A.length) return; const med=B=>{ const b=B.slice().sort((x,y)=>x-y); return b[b.length>>1]; }, M=Math.min, X=Math.max, z=out.length?out[out.length-1][0]:0;
    const x0=med(A.map(l=>M(...l.map(p=>p.x0)))), x1=med(A.map(l=>X(...l.map(p=>p.x1)))), y0=med(A.map(l=>M(...l.map(p=>p.y0)))), y1=X(...A.map(l=>X(...l.map(p=>p.y1),...(l.feet||[]).map(p=>p.y1))));
    for(const lf of skip){ if(lf>=z||!out.length||lf<=out[0][0]||out.some(p=>p[0]===lf)) continue; let k=out.findIndex(p=>p[0]>lf); if(k<0) k=out.length; out.splice(k,0,[lf,X(0,x0-30),X(0,y0-14),x1+30,y1+24]); } }

  async function cut(o){ const S=o.S, thr=o.thr||0.5, off=S.off; if(S.hq) return cutHQ(o);
    const lo=o.pg+off-(o.y!=null?0:1), top=o.to?o.to:Math.min(S.last+off,(o.nx?Math.max(o.nx.pg,o.pg):o.pg)+off+(o.nx&&o.nx.y!=null?0:1)), hi=Math.min(top,lo+(S.span||8));
    const leaves=[], skip=[]; for(let lf=Math.max(0,lo);lf<=hi;lf++) leaves.push(lf);
    // (S.full: a passage longer than the pages read at once, whose next passage's place is known: its first pages and its last are read, and every page between them is shown whole)
    if(S.full&&o.nx&&top>hi){ leaves.splice(-3); const h=leaves[leaves.length-1]; for(let lf=h+1;lf<top-3;lf++) skip.push(lf); for(let lf=Math.max(h+1,top-3);lf<=top;lf++) leaves.push(lf); }
    const V=await vocab(S,o.s,o.quran); V.lead=!!S.lead; const V2=o.nx&&o.nx.s!==o.s?await vocab(S,o.nx.s,o.quran):V; V2.lead=!!S.lead;
    const R=await Promise.allSettled(leaves.map(lf=>raw(S,lf)));
    const L=[], PG={}; R.forEach((r,k)=>{ if(r.status!=='fulfilled') return; const LL=lines(S,r.value,leaves[k],!S.vocab?null:leaves[k]>=(o.nx?o.nx.pg+off-1:1e9)&&V2!==V?V2:V);
      PG[leaves[k]]=LL; for(const l of LL) L.push(l); });
    if(!L.length) return null;
    // (an index that also holds the height of the passage's first line on its page: the cut starts at that line itself)
    const pin=(q,from)=>{ if(!q||q.y==null) return null; let bi=-1, bd=45; for(let i=from;i<L.length;i++) if(L[i].leaf===q.pg+off){ const d=Math.abs(L[i].y0-q.y); if(d<bd){ bd=d; bi=i; } } // (a passage that opens its page, or a height given from the page itself: the first line from there on)
      if(bi<0) for(let i=from;i<L.length;i++) if(L[i].leaf===q.pg+off&&L[i].y0>=q.y-45){ bi=i; break; }
      return bi<0?null:{i:bi,sc:1,how:'hq',k:0}; };
    const fi=o.top?L.findIndex(l=>l.leaf===o.pg+off):-1;   // (a surah that opens its own volume: from the head of the page, with its heading and its ayat)
    const a=fi>=0?{i:fi,sc:1,how:'hq',k:0}:pin(o,0)||start(S,L,V,o.AY,o,off,thr,0);
    if(a.i<0) return {miss:true,sc:a.sc};
    // (the surah's own heading, «تفسير سورة …», under which its first passage begins: a start found a few lines above it, at the end of the surah before, goes down to it, else the cut would end at once at that heading)
    const hs=i=>L[i].w[0]==='تفسير'&&L[i].w[1]==='سوره'; if(o.f===1&&o.y==null) for(let i=a.i, n=0;i<L.length&&n<400;n+=L[i].w.join('').length,i++) if(hs(i)&&L[i].leaf>=o.pg+off){ a.i=i; break; }
    // (the OCR can read one printed line as two boxes that overlap: the cut starts at the upper one, so its first line is whole)
    while(a.i>0){ const p=L[a.i-1], l=L[a.i]; if(p.leaf===l.leaf&&p.c===l.c&&!p.tall&&p.y0<l.y0&&p.y1>l.y0+15) a.i--; else break; }
    // (S.qup: the height given can stand on the second or third line of the ayat quoted at a passage's head: the cut starts at the line above it that opens with «قوله تعالى»; when it stands on such a line itself, only at one that quotes the ayah's own first words)
    let up0=null; // (read from the page's lines with none left out: the ayat in the mushaf's letters are read so badly that their line can pass for noise)
    if(S.qup&&o.y!=null&&fi<0){ const D=R[leaves.indexOf(L[a.i].leaf)], X=D&&D.status==='fulfilled'?lines(S,D.value,L[a.i].leaf,null).filter(l=>S.onecol||l.c===L[a.i].c).sort((p,q)=>p.y0-q.y0):[], W=norm(o.AY(o.s,o.f)||'').split(' ').filter(Boolean).slice(0,4), T=tri(W);
      const sc=l=>{ if(!T.size) return 0; const Y=tri(l.w); let n=0; for(const x of T) if(Y.has(x)) n++; return n/T.size; }, kw=l=>/(^| )[^ ]?قوله تعال/.test(l.w.slice(0,5).join(' ')), z0=X.findIndex(l=>Math.abs(l.y0-o.y)<45), z=z0>=0&&X[z0].leaf===o.pg+off&&X[z0].y0<=L[a.i].y0?z0:X.findIndex(l=>l.y0===L[a.i].y0);
      if(z>0){ const c=X[z], k=kw(c), c0=k?sc(c):0; for(let i=z-1;i>=Math.max(0,z-(k?7:5));i--) if(kw(X[i])&&(!k||sc(X[i])>=0.35&&sc(X[i])>=c0-0.25)){ up0=X[i]; break; } }
      // (that line's own words were misread: up over the lines whose letters are mostly those of the passage's ayat)
      if(!up0&&z>0&&!kw(X[z])){ let A=[]; for(let x=o.f;x<=(o.t||o.f);x++) A=A.concat(norm(o.AY(o.s,x)||'').split(' ').filter(Boolean)); const Q=tri(A), sh=l=>{ const Y=tri(l.w); if(Y.size<6) return 0; let n=0; for(const x of Y) if(Q.has(x)) n++; return n/Y.size; };
        for(let i=z-1;i>=Math.max(0,z-18)&&sh(X[i])>=0.3;i--) up0=X[i];
        // (or the height given stands inside a paragraph: a passage opens a paragraph, which stands off the line above it, so the cut goes up to the paragraph's first line)
        if(!up0) for(let i=z-1;i>=Math.max(0,z-6)&&X[i+1].y0-X[i].y0<=107&&X[i+1].y0-X[i].y0>40;i--){ up0=X[i]; if(kw(X[i])) break; } }
      if(window.CUTLOG) window.CUTLOG.push({y:o.y,at:L[a.i].y0,c:L[a.i].c,z,W,up:up0&&up0.y0,X:X.map(l=>[l.y0,l.c,kw(l)?1:0,+sc(l).toFixed(2),l.w.slice(0,4).join(' ')])});
      if(up0) while(a.i>0&&L[a.i-1].leaf===up0.leaf&&L[a.i-1].c===L[a.i].c&&L[a.i-1].y0>=up0.y0) a.i--; }
    let end=-1, incl=false, b=null, byLead=false;
    if(o.nx){ b=pin(o.nx,a.i+1)||start(S,L,V2,o.AY,Object.assign({pf:o.nx.s===o.s?o.f:null},o.nx),off,thr,a.i+1);
      if(b.i>a.i){ end=b.i; incl=b.k>0; } else b=null; }
    // (S.para: every ayah of the book opens an indented line: the cut goes up to that line where the height given stands inside the paragraph, and stops above the next one)
    if(S.para&&o.y!=null){ const up=i=>{ const v=L.filter(l=>l.leaf===L[i].leaf&&l.c===L[i].c).map(l=>l.x1).sort((x,y)=>x-y), R=v[Math.floor(v.length*0.8)]; for(let n=0;n<16&&i>0;n++){ const l=L[i], p=L[i-1]; if(l.x1<R-S.para||p.leaf!==l.leaf||p.c!==l.c) break; i--; } return i; };
      a.i=up(a.i); if(b&&!incl){ const e=up(end); if(e>a.i) end=e; } }
    // where the explanation's own last words stand: the passage ends on that line (the next passage's ayat start under it)
    // (not for a volume's last passage whose end is known, unless its text stops before that passage's last ayah)
    if(S.lead&&!(b&&b.how==='hq')&&!(S.vend&&o.to&&V.txt&&V.txt[o.f]!=null&&V.txt[o.f]===V.txt[o.t])){ const T=tri(tail(V,o.f)); if(T.size>=8){ let bi=-1, bs=0, got=L[a.i].w.join('').length; const to=b?b.i:L.length,
        // (words like its last ones can stand in the middle of a long explanation: less than half of its letters is never its end)
        half=skip.length?0:0.5*norm(V.txt[o.f].replace(/\[\[[\s\S]*?\]\]/g,' ')).replace(/ /g,'').length;
        for(let i=a.i+1;i<to;i++){ got+=L[i].w.join('').length; if(got<half) continue; const W=(L[i-1]?L[i-1].w:[]).concat(L[i].w), X=tri(W); let n=0; for(const x of T) if(X.has(x)) n++;
          const sc=n/T.size; if(sc>bs+0.02){ bs=sc; bi=i; } }
        if(bi>=0&&bs>=0.5){ end=bi; incl=true; byLead=true;
          // the paragraph's last, short line: its few words are often read badly, so it is taken by its place
          while(end+1<to&&L[end+1].leaf===L[end].leaf&&L[end+1].c===L[end].c&&!L[end+1].tall&&L[end+1].y0-L[end].y1<30
            &&(L[end+1].x1-L[end+1].x0<0.55*(L[end].x1-L[end].x0)||L[end+1].w.join('').length<14)) end++; } } }
    if(end<0&&o.to){ end=L.length-1; incl=true; }   // (the volume's last passage: to the end of its text)
    // (where neither was found: to the end of the page on which the next passage begins, of the one before it when that is another surah's own first page, or of this one when nothing is known of the next)
    if(end<0){ let z=o.nx?o.nx.pg+off:0; if(z&&o.nx.s!==o.s&&!L.some((l,i)=>l.leaf===z&&hs(i))) z--; z=Math.max(L[a.i].leaf,z); end=a.i; while(end+1<L.length&&L[end+1].leaf<=z) end++; incl=true; }
    // (S.blk: a surah is followed by a blank page, then by its table of ayat and the introduction to the next surah: the surah's last passage ends before the blank page)
    if(S.blk&&o.nx&&o.nx.s!==o.s) for(let lf=L[a.i].leaf+1;lf<L[end].leaf;lf++) if(PG[lf]&&PG[lf].filter(l=>l.w.length>1).length<3){ while(L[end].leaf>lf) end--; incl=true; break; }
    // a surah's heading ("تفسير سورة ...") belongs to the next surah, not to this passage
    for(let i=a.i+1;i<=end;i++){ const w=L[i].w; if(w[0]==='تفسير'&&w[1]==='سوره'&&!(S.oh&&o.y!=null&&L[i].leaf===o.pg+off)){ end=i; incl=false; break; } }
    const P=[];
    for(let i=a.i;i<(incl?end+1:end);i++){ const l=L[i], q=P[P.length-1];
      if(q&&q.leaf===l.leaf&&q.c===l.c){ q.y0=Math.min(q.y0,l.y0); q.x0=Math.min(q.x0,l.x0); q.x1=Math.max(q.x1,l.x1); q.y1=Math.max(q.y1,l.y1); }
      else{ if(q&&!S.ctop){ q.y1=Math.max(q.y1,q.bot); } P.push({leaf:l.leaf,c:l.c,x0:l.x0,y0:q?Math.min(l.y0,l.top):l.y0,x1:l.x1,y1:l.y1,bot:l.bot}); } }
    if(!P.length) return {miss:true,sc:a.sc};
    if(up0&&P[0].leaf===up0.leaf){ P[0].y0=Math.min(P[0].y0,up0.y0); P[0].x0=Math.min(P[0].x0,up0.x0); P[0].x1=Math.max(P[0].x1,up0.x1); }
    if(S.oh&&o.f===1&&o.y!=null&&o.y<=300&&P[0].leaf===o.pg+off) P[0].y0=Math.min(P[0].y0,o.y);   // (a surah that opens at the head of its page: with its heading)
    // (a short last line the OCR missed: the cut runs down to the top of the next line read on the page)
    { const q=P[P.length-1], e=L[incl?end+1:end]; if(e&&e.leaf===q.leaf&&e.c===q.c&&e.y0>q.y1) q.y1=Math.max(q.y1,e.y0-20); }
    // (S.py: heights taken from the page's own picture, not from its read text: the piece starts and ends just there, whatever was read of the lines beside)
    if(S.py&&o.y!=null){ const p=P[0], q=P[P.length-1]; if(p.leaf===o.pg+off&&p.y0>o.y) p.y0=o.y; if(o.nx&&o.nx.y!=null&&q.leaf===o.nx.pg+off&&o.nx.y-60>q.y0) q.y1=o.nx.y-50; }
    const out=[]; P.forEach((p,k)=>{ out.push([p.leaf,Math.max(0,p.x0-14),Math.max(0,p.y0-14),p.x1+14,p.y1+14]);
      if(S.notes&&(!P[k+1]||P[k+1].leaf!==p.leaf)) for(const n of notesOf(PG[p.leaf],L.slice(a.i,incl?end+1:end).filter(l=>l.leaf===p.leaf))) out.push(n); });
    // (S.tp: a book whose surahs open after a title page of their own and a blank one: these are no part of the surah before)
    if(S.tp&&o.nx&&o.nx.s!==o.s&&o.nx.y!=null&&o.nx.y<=700) for(let k=out.length-1;k>0;k--) if(out[k][0]>=o.nx.pg+off-S.tp&&(PG[out[k][0]]||[]).filter(l=>l.w.length>2).length<3) out.splice(k,1);
    if(skip.length) whole(out,skip,PG);
    // (inside a passage of several pages no line is lost: a page after the first is shown from the height at which this book's pages begin, whatever its first
    // line read, and a page between the first and the last of which nothing was read as text is shown whole)
    if(o.y!=null&&!S.gh&&S.onecol){ const med=A=>{ const B=A.slice().sort((x,y)=>x-y); return B[B.length>>1]; }, A=[]; for(const lf of leaves) if(lf!==P[0].leaf&&PG[lf]&&PG[lf].length>3) A.push(PG[lf]); const z=P[P.length-1].leaf;
      if(A.length>2||S.ttop){ const W0=A.length?Math.max(...A.flat().map(l=>l.x1-l.x0)):0, G=A.map(l=>l.find(x=>x.x1-x.x0>W0*0.7)).filter(Boolean).map(x=>x.y0), T=(S.ttop||Math.min(med(A.map(l=>l[0].y0)),...(G.length?[med(G.sort((x,y)=>x-y).slice(0,Math.ceil(G.length/2)))]:[])))-14, seen=new Set([P[0].leaf]); for(const p of out) if(!seen.has(p[0])){ seen.add(p[0]); if(!p[5]&&(p[2]>T||S.ttop&&p[4]>T+200)) p[2]=Math.max(0,T); }
        for(let lf=P[0].leaf+1;lf<z;lf++){ if(seen.has(lf)) continue; const r=R[leaves.indexOf(lf)], n=r&&r.status==='fulfilled'?(r.value||[]).map(x=>norm(x[0]||'')).join(' ').split(' ').filter(w=>w.length>1).length:99; if(n<5) continue;
          let k=out.findIndex(p=>p[0]>lf); if(k<0) k=out.length; out.splice(k,0,[lf,Math.max(0,med(A.map(l=>Math.min(...l.map(x=>x.x0))))-14),Math.max(0,T),med(A.map(l=>Math.max(...l.map(x=>x.x1))))+14,med(A.map(l=>Math.max(...l.map(x=>x.y1),...(l.feet||[]).map(x=>x.y1))))+14]); } } }
    // (and none loses its beginning or its end: a book of one column is shown at the column's whole width, as the pages around it have it, also where few words of a page were read)
    if((!S.gh||S.cw)&&S.onecol){ const X={}; for(const lf of leaves){ const PL=(PG[lf]||[]).concat((PG[lf]||{}).feet||[]).filter(l=>l.x1-l.x0>300); if(!PL.length) continue; const u=PL.map(l=>l.x0).sort((x,y)=>x-y), v=PL.map(l=>l.x1).sort((x,y)=>x-y); X[lf]=[u[Math.floor(u.length*0.1)],v[Math.ceil(v.length*0.95)-1]]; }
      const CW=S.cw||Math.max(0,...Object.values(X).map(x=>x[1]-x[0])); for(const p of out){ if(p[5]||p[3]-p[1]>CW*0.95) continue; const x=X[p[0]]||[p[1],p[3]]; let u=Math.min(p[1],x[0]-14), v=Math.max(p[3],x[1]+14);
        if(v-u<CW*0.95){ const K=Object.keys(X).filter(l=>(l-p[0])%2===0&&X[l][1]-X[l][0]>CW*0.95).map(l=>X[l]); if(K.length){ u=Math.min(u,Math.min(...K.map(x=>x[0]))-14); v=Math.max(v,Math.max(...K.map(x=>x[1]))+14); } else u=Math.min(u,v-CW-28); } p[1]=Math.max(0,u); p[3]=v; } }
    // (a table of words and meanings is shown at the page's whole width, so no column of it is cut)
    if(S.gh) for(const p of out){ const PL=(PG[p[0]]||[]).concat((PG[p[0]]||{}).feet||[]).filter(l=>l.w.join('').length>1); if(PL.length<4) continue; const u=PL.map(l=>l.x0).sort((x,y)=>x-y), v=PL.map(l=>l.x1).sort((x,y)=>x-y);
      p[1]=Math.max(0,Math.min(p[1],u[Math.floor(u.length*0.03)]-30)); p[3]=Math.max(p[3],v[Math.ceil(v.length*0.97)-1]+30); }
    // (a cut that ends where the explanation's own last words stand gives that passage's own last ayah, so a later ayah that
    // the index does not hold is reached from here, and does not get this passage in its place)
    let rt; if(byLead&&V.txt&&V.txt[o.f]!=null){ rt=o.f; while(V.txt[rt+1]!=null&&V.txt[rt+1]===V.txt[o.f]) rt++; if(o.t!=null&&rt>=o.t) rt=undefined; }
    const nl=L[incl?end+1:end];
    return {pieces:out,part:R.some(r=>r.status!=='fulfilled')||S.vocab&&(V.weak||V2.weak)?1:0,sc:a.sc,how:a.how,end:b?b.sc:0,eh:b?b.how+'@'+b.i:'lead@'+end,ai:a.i,n:L.length,t:rt,next:rt!=null?(nl?nl.leaf:L[end].leaf):undefined,
      at:[L[a.i].leaf,L[a.i].c,L[a.i].y0]}; }

  window.Cutter={cut,norm,anchor,raw,_:{lines,best,talk,vocab,tri}};
})();
