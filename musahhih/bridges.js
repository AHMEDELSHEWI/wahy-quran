// bridges.js: «ترجمة فاضل سليمان للقراءات العشر» (Bridges' Translation of the Ten Qira'at of the Noble Qur'an, Bridges Foundation),
// first in the English part of the tafsir (his ask Dec 22: «بجودة عالية جدا جدا»).
// The book is under copyright and its publisher forbids copying the file, so nothing of it is stored here or fetched by the program:
//  - only his own copy is shown, no outside links (his words Dec 22: «pdf», «not link»);
//  - his own PDF, picked once, stays on this device only. Its written text is read here to find each ayah's place, and the printed
//    page itself is drawn from the file, sharp at any size, with the footnotes of the ayah (the readings) under it.
(function(){
  'use strict';
  const KEY='u:bridges', IX='x:bridges', VER=3;
  const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CNT=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  const START=[]; let N=0; for(const c of CNT){ START.push(N); N+=c; }
  const gix=(s,a)=>START[s-1]+a-1;

  // ---------- where each ayah stands, read from the file's own written text ----------
  // pages: one list per page of [text, x, y from the top, width, letter size], in the order the file writes them.
  // The layout is not taken for granted: every printed number is a candidate, grouped by how it is printed (its size and what is
  // around it). The group whose numbers run 1..7, 1..286, 1..200 … best is the ayah numbers; the others are note marks and page numbers.
  const RX=/([(\[{﴿﴾]?)\s*(\d{1,3}|[٠-٩]{1,3})\s*([)\]}﴿﴾.]?)/g, num=t=>+t.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  function numbers(pages){ const out=[]; pages.forEach((P,p)=>P.forEach((it,i)=>{ const t=it[0]; if(!/[\d٠-٩]/.test(t)) return; let m; RX.lastIndex=0;
      while((m=RX.exec(t))){ const b=t[m.index-1]||'', e=t[m.index+m[0].length]||''; if(/[\d٠-٩]/.test(b)||/[\d٠-٩]/.test(e)) continue; const v=num(m[2]); if(v<1||v>286) continue;
        const alone=m[0].trim()===t.trim(); out.push({v,p,i,c:m.index,k:(m[1]||'_')+(m[3]||'_')+'|'+Math.round(it[4]*2)/2+(alone?'|1':'|0'),z:it[4]}); } })); return out; }
  // the longest run of the numbers that follows the order of the mushaf
  const BYV=[]; CNT.forEach((c,s)=>{ for(let a=1;a<=c;a++) (BYV[a]||(BYV[a]=[])).push(START[s]+a-1); });
  function run(T,lo,hi){ const tail=[], from=[], nodes=[]; for(let t=0;t<T.length;t++){ const L=BYV[T[t].v]; if(!L) continue; for(let j=L.length-1;j>=0;j--){ const g=L[j]; if(g<lo||g>hi) continue;
        let a=0,b=tail.length; while(a<b){ const m=(a+b)>>1; if(nodes[tail[m]][0]<g) a=m+1; else b=m; } nodes.push([g,t]); from.push(a?tail[a-1]:-1); tail[a]=nodes.length-1; } }
    const R=[]; let n=tail.length?tail[tail.length-1]:-1; while(n>=0){ R.push(nodes[n]); n=from[n]; } return R.reverse(); }
  // The printed page has the mushaf's text beside the translation (his picture, Jan 2 2027): its column and its numbers are left out of the reading
  const ARB=/[\u0621-\u064A\u0671-\u06D3\uFB50-\uFDFF\uFE70-\uFEFF\uE000-\uF8FF]/, LAT=/[A-Za-z]/;
  // its letters may be written in the file as Latin ones (an old font): then that side of the page holds no English word
  const EW=/^(?:the|and|of|to|you|who|they|he|is|in|that|for|them|their|his|we|it|from|with|not|are|have|will)$/i;
  function split(pages){ const E=[], A=[], far=[], zs=[]; let L=0,lw=0,R=0,rw=0;
    pages.forEach((P,p)=>{ const Z=new Map(); let ar=0; for(const t of P){ if(ARB.test(t[0])) ar=1; else if(LAT.test(t[0])) Z.set(Math.round(t[4]*2),(Z.get(Math.round(t[4]*2))||0)+t[0].length); } const z=[...Z].sort((a,b)=>b[1]-a[1])[0]; zs[p]=[ar,z?z[0]:0];
      if(!ar){ const x0=Math.min(...P.map(t=>t[1])), x1=Math.max(...P.map(t=>t[1]+t[3])), m=(x0+x1)/2; far[p]=m; for(const t of P){ const w=t[0].split(/\s+/), k=w.filter(x=>EW.test(x)).length; if(t[1]>=m-2){ R+=w.length; rw+=k; } else if(t[1]+t[3]<=m+2){ L+=w.length; lw+=k; } } } });
    const coded=R>3000&&L>3000&&lw/L>0.12&&rw/R<0.01;
    pages.forEach((P,p)=>{ const [ar,z]=zs[p]; if(!ar){ if(coded){ E.push(P.filter(t=>t[1]<far[p]-2)); A.push(P.filter(t=>t[1]>=far[p]-2&&!/^[A-ZÂÎÛÊ][A-ZÂÎÛÊ .,‘’'\-–0-9]{5,}$/.test(t[0]))); } else { E.push(P); A.push([]); } return; }
      const B=P.filter(t=>LAT.test(t[0])&&!ARB.test(t[0])&&Math.round(t[4]*2)===z); if(!B.length){ E.push(P); A.push([]); return; } const lo=Math.min(...B.map(t=>t[1])), hi=Math.max(...B.map(t=>t[1]+t[3]));
      // a number belongs to the words it stands nearest to on its line
      const H=P.filter(t=>ARB.test(t[0])), gap=(t,S)=>Math.min(1e9,...S.filter(q=>Math.abs(q[2]-t[2])<Math.max(q[4],t[4])*0.7).map(q=>Math.max(0,q[1]-t[1]-t[3],t[1]-q[1]-q[3])));
      const keep=t=>{ if(ARB.test(t[0])||/[٠-٩۰-۹]/.test(t[0])) return false; if(LAT.test(t[0])) return true; const u=gap(t,B), w=gap(t,H); return Math.min(u,w)<t[4]*4?u<=w:t[1]<=hi+2&&t[1]+t[3]>=lo-t[4]*3; }; E.push(P.filter(keep)); A.push(P.filter(t=>!keep(t))); });
    return {E,A}; }
  const plain=pages=>split(pages).E;

  // ---------- the ayah itself, in the mushaf's column (his drawing, Jan 2 2027: a gold line on the right of the ayah and on the left of its translation) ----------
  // A: the pieces of that column, page by page. Lines: [baseline, letter size, left, right, what it is]. Ends: where each ayah's number stands: [page, line, x]
  const DG=/[0-9٠-٩۰-۹]/, dg=c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)>=0?'٠١٢٣٤٥٦٧٨٩'.indexOf(c):'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)>=0?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):+c;
  // the letters alone: no vowel signs, no hamza or alif, which are written in more than one way
  const bare=t=>t.normalize('NFKC').replace(/[^\u0621-\u064A\u0671-\u06D3]/g,'').replace(/[ءأإآاٱؤئ]/g,'').replace(/[ىیے]/g,'ي').replace(/[کڪ]/g,'ك').replace(/[ةہە]/g,'ه');
  function column(A){ const LN=[], S=[]; let f=0,b=0; for(const P of A) for(const t of P){ const q=t[0].normalize('NFKC').replace(/[^\u0621-\u064A]/g,''); f+=(q.match(/لله/g)||[]).length; b+=(q.match(/هلل/g)||[]).length; } const back=b>f*2;
    A.forEach((P,p)=>{ const W=P.filter(t=>!/^\W*\d+\W*$/.test(t[0])&&t[0].trim().length>1), y0=Math.min(...W.map(t=>t[2]-t[4])), y1=Math.max(...W.map(t=>t[2]+t[4]*0.6)), Q0=lines(P.filter(t=>t[2]>=y0&&t[2]<=y1)), K=[]; LN.push(K);
      // a mark that hangs under or over its line is no line of its own
      const size=l=>l.reduce((n,t)=>n+t[0].replace(/[^\u0621-\u064A\uE000-\uFEFFA-Za-z0-9٠-٩]/g,'').length,0), Q=Q0.filter((l,i)=>size(l)>3||!Q0.some((m,j)=>j!==i&&size(m)>3&&Math.abs(m.y-l.y)<Math.max(...l.map(t=>t[4]),...m.map(t=>t[4]))*0.9)), I0=S.length;
      for(const l of Q){ const z=Math.max(...l.map(t=>t[4])), li=K.length, H=[...l].sort((a,b)=>b[1]-a[1]), txt=[]; let num=[];
        const flush=()=>{ if(!num.length) return; num.sort((a,b)=>a.x-b.x); const s=num.map(n=>n.c).join(''); if(s.length<4) S.push({n:s,p,l:li,x:num[0].x,r:num[num.length-1].x+num[num.length-1].w}); num=[]; };
        for(const t of H){ const C=[...(back?[...t[0]].reverse().join(''):t[0])], ws=C.map(c=>/[\u064B-\u065F\u0670\u06D6-\u06ED\u0610-\u061A\u08D3-\u08FF\u200c-\u200f]/.test(c)?0:/[\s]/.test(c)?0.5:1), T=ws.reduce((a,b)=>a+b,0)||1; let u=0;
          for(let i=0;i<C.length;i++){ const c=C[i]; if(DG.test(c)){ let j=i; while(j<C.length&&DG.test(C[j])) j++; const w=ws.slice(i,j).reduce((a,b)=>a+b,0)*t[3]/T, x=t[1]+t[3]-u*t[3]/T-w; if(num.length&&Math.abs(num[num.length-1].x-x-w)>z*0.45) flush(); num.push({c:C.slice(i,j).map(dg).join(''),x,w}); for(;i<j;i++) u+=ws[i]; i--; continue; }
            if(ws[i]===1){ flush(); const q=bare(c); if(q){ S.push({c:q,p,l:li,x:t[1]+t[3]-(u+1)*t[3]/T}); txt.push(q); } } u+=ws[i]; } }
        flush(); const w=txt.join(''); K.push([l.y,z,Math.min(...l.map(t=>t[1])),Math.max(...l.map(t=>t[1]+t[3])),/^بسم?ل+هلرحمنلرحيم$/.test(w)?'b':/^سوره/.test(w)?'t':w?'w':'']); if(K[li][4]==='t') for(let j=S.length-1;j>=I0&&S[j].l===li;j--) if(S[j].n) S.splice(j,1); } });
    return {LN,S}; }
  function ends(C){ const T=C.S.filter(x=>x.n), go=f=>run(T.map(x=>({v:+f(x.n)})),0,N-1), R=[go(x=>x),go(x=>[...x].reverse().join(''))].sort((a,b)=>b.length-a.length)[0], at=new Array(N).fill(0); if(R.length<N*0.4) return {at,n:0}; for(const [g,t] of R) at[g]=[T[t].p,T[t].l,T[t].x,T[t].r]; return {at,n:R.length}; }
  // a place whose number could not be read: the last letters of this ayah and the first of the next are looked for around the page of its translation
  function seek(C,at,g,p0,text){ const a=bare(text(g)).slice(-18), b=g+1<N?bare(text(g+1)).slice(0,18):'', P=a+b, m=P.length; if(m<6) return 0; let A=null,B=null; for(let h=g-1;h>=0&&h>g-40;h--) if(at[h]){ A=at[h]; break; } for(let h=g+1;h<N&&h<g+40;h++) if(at[h]){ B=at[h]; break; }
    const cut=(x,y)=>x.p-y[0]||x.l-y[1]||y[2]-x.x, S=C.S.filter(x=>x.c&&(A?cut(x,A)>0:x.p>=p0-4)&&(B?cut(x,B)<0:x.p<=p0+4)); if(!S.length||S.length>40000) return 0;
    // the cheapest place for the letters P in the column, a letter wrong, missing or too many costing one; each end keeps where the first part ended
    let D=Array.from({length:m+1},(_,i)=>i), M=new Array(m+1).fill(-1), best=null; for(let j=0;j<S.length;j++){ const d=[0], k=[-1]; for(let i=1;i<=m;i++){ const u=D[i-1]+(S[j].c===P[i-1]?0:1), v=D[i]+1, w=d[i-1]+1; if(u<=v&&u<=w){ d[i]=u; k[i]=i===a.length?j:M[i-1]; } else if(v<=w){ d[i]=v; k[i]=M[i]; } else { d[i]=w; k[i]=i===a.length?j:k[i-1]; } } D=d; M=k; const far=Math.abs(S[j].p-p0); if(!best||d[m]<best.d||(d[m]===best.d&&far<best.far)) best={d:d[m],far,e:k[m]}; }
    if(!best||best.e<0||best.d>m*0.3) return 0; const x=S[best.e]; return [x.p,x.l,x.x,x.x]; }
  // the lines of one ayah, as pieces of pages
  function ayahLines(J,s,a,p0,text){ if(!J||!J.LN||!J.LN.some(K=>K.length)) return []; const g=gix(s,a), E=h=>h<0?[0,-1,0,0]:J.at[h]||(text?seek(J,J.at,h,p0,text):0), z1=E(g), z0=E(g-1); if(!z1||!z0||z1[0]<z0[0]||z1[0]-z0[0]>3) return []; const out=[];
    for(let p=z0[0];p<=z1[0];p++){ const K=J.LN[p]; if(!K||!K.length) continue; let i=0, e=K.length-1; if(p===z0[0]){ i=Math.max(0,z0[1]); if(z0[1]>=0&&z0[2]-K[i][2]<K[i][1]*0.7) i++; } if(p===z1[0]){ e=z1[1]; if(z1[3]!==z1[2]&&K[e][3]-z1[3]<K[e][1]*0.6&&(e>i||p>z0[0])) e--; }
      const X0=Math.min(...K.map(l=>l[2])), X1=Math.max(...K.map(l=>l[3])), mid=l=>X1-l[3]>(X1-X0)*0.12&&l[2]-X0>(X1-X0)*0.12;   // a title stands in the middle
      while(a===1&&i<=e&&((i<e&&mid(K[i])&&(s!==1||K[i][4]!=='b'))||K[i][4]==='t'||(K[i][4]==='b'&&s!==1)||K[i][4]==='')) i++; if(a===1) for(let j=i;j<=e;j++) if(K[j][4]==='t'||(K[j][4]==='b'&&s!==1)) i=j+1; while(e>=i&&K[e][4]==='t') e--; if(i>e) continue;
      const G=K.slice(1).map((l,j)=>l[0]-K[j][0]).sort((x,y)=>x-y), h=G.length?G[G.length>>1]:K[i][1]*1.8; out.push({p,ar:1,r:[Math.min(...K.map(l=>l[2])),K[i][0]-h*0.68,Math.max(...K.map(l=>l[3])),K[e][0]+h*0.3]}); }
    return out; }
  const before=(x,y)=>x.p-y.p||x.i-y.i||x.c-y.c;
  function build(pages){ const Z0=new Map(); for(const P of pages) for(const it of P){ const z=Math.round(it[4]*2)/2; Z0.set(z,(Z0.get(z)||0)+it[0].length); }   // the size of the running text; the notes under it are smaller
    const body=Z0.size?[...Z0].sort((a,b)=>b[1]-a[1])[0][0]:10, FY=pages.map(P=>footTop({body},P)), all=numbers(pages).filter(x=>pages[x.p][x.i][2]-pages[x.p][x.i][4]<FY[x.p]-1), G=new Map(); for(const x of all){ if(!G.has(x.k)) G.set(x.k,[]); G.get(x.k).push(x); }
    let best=null; for(const [k,T] of G){ if(T.length<300) continue; const R=run(T,0,N-1); if(!best||R.length>best.R.length) best={k,T,R}; }
    if(!best||best.R.length<N*0.3) return {ok:0,n:best?best.R.length:0,text:all.length};
    const at=new Array(N).fill(null); for(const [g,t] of best.R) at[g]=best.T[t];
    // numbers printed another way (in the running text, after a page's turn) fill the gaps between two places already found
    for(let g=0;g<N;g++){ if(at[g]) continue; let h=g; while(h<N&&!at[h]) h++; const A=g?at[g-1]:null, B=h<N?at[h]:null, z=A||B;
      const T=all.filter(x=>(!A||before(x,A)>0)&&(!B||before(x,B)<0)&&Math.abs(x.z-z.z)<=z.z*0.35); for(const [q,t] of run(T,g,h-1)) at[q]=T[t]; g=h; }
    // a note mark may carry the same number close by: it hugs the word before it, an ayah number stands apart
    const gap=x=>{ const P=pages[x.p], it=P[x.i], q=P[x.i-1]; return q&&Math.abs(q[2]-it[2])<it[4]&&!x.c?it[1]-q[1]-q[3]:x.c?1:9; }, SAME=new Map(); for(const x of best.T){ if(!SAME.has(x.v)) SAME.set(x.v,[]); SAME.get(x.v).push(x); }
    for(let g=1;g<N-1;g++){ const A=at[g-1],B=at[g+1],o=at[g]; if(!A||!B||!o) continue; const C=SAME.get(o.v)||[]; let lo=0,hi=C.length; while(lo<hi){ const m=(lo+hi)>>1; if(before(C[m],A)>0) hi=m; else lo=m+1; }
      for(let j=lo;j<C.length&&before(C[j],B)<0;j++) if(C[j]!==at[g]&&gap(C[j])>gap(at[g])+1) at[g]=C[j]; }
    // is the number printed before its ayah or after it? the longest ayah (al-Baqara 282) tells
    const len=(x,y)=>{ if(!x||!y) return 0; let n=0; for(let p=x.p;p<=y.p;p++){ const P=pages[p], i0=p===x.p?x.i:0, i1=p===y.p?y.i:P.length-1; for(let i=i0;i<=i1;i++) n+=P[i][0].length; } return n; };
    const i=gix(2,282), pre=len(at[i],at[i+1])>=len(at[i-1],at[i]);
    // the running head stands at one height on most pages, apart from the text under it
    const Y=new Map(); let HD=0; for(const P of pages){ const L=lines(P); if(L.length>2&&L[1].y-L[0].y>body*1.7){ const y=Math.round(L[0].y); Y.set(y,(Y.get(y)||0)+1); } } for(const [y,n] of Y) if(n>pages.length*0.35&&y>HD) HD=y;
    return {ok:1,n:at.filter(Boolean).length,pre:pre?1:0,body,hd:HD,at:at.map(x=>x?[x.p,x.i,x.c]:0)}; }

  // the ayah's lines and its notes, as pieces of pages: {p, r:[x0,y0,x1,y1], note?, t?}
  function region(I,pages,s,a){ const g=gix(s,a); let A,B; const P2=(p,i)=>({p,i});
    if(I.pre){ A=I.at[g]; if(!A) return null; let h=g+1; while(h<N&&!I.at[h]) h++; B=h<N?I.at[h]:null; } else { B=I.at[g]; if(!B) return null; let h=g-1; while(h>=0&&!I.at[h]) h--; A=h>=0?I.at[h]:null; }
    const small=it=>it[4]<I.body*0.93, from=A?P2(A[0],A[1]):P2(B[0],0), to=B?P2(B[0],B[1]):P2(A[0],pages[A[0]].length-1), out=[], marks=[]; let stop=0;
    // (when the number opens the ayah, the next ayah's number belongs to the next one; its line may still hold this one's last words)
    for(let p=from.p;p<=Math.min(to.p,from.p+3)&&!stop;p++){ const P=pages[p], L=[]; const i0=p===from.p?from.i:0, i1=p===to.p?to.i:P.length-1;
      const fy=footTop(I,P);
      for(let i=i0;i<=i1;i++){ const it=P[i]; if(!it[0].trim()||it[2]>=fy||it[2]<=(I.hd||0)+2) continue; if(I.pre&&p===to.p&&i===to.i&&B&&!it[0].slice(0,B[2]).trim()) continue; if(!I.pre&&A&&p===from.p&&i===from.i&&!it[0].slice(A[2]).replace(/^[^A-Za-z]*/,'')) continue;
        L.push(it); if(small(it)||/^\s*Q\d/.test(it[0])){ const u=A&&p===A[0]&&i===A[1]?A[2]:-1, w=B&&p===B[0]&&i===B[1]?B[2]:-1; for(const m of it[0].matchAll(/Q?\d{1,3}|[*†‡]/g)){ if(m.index===u||(w>=0&&m.index>=w)||(u>=0&&m.index<u)) continue; marks.push([p,m[0]]); }
          // the book marks its notes with letters, small and raised: «leavesª»; pl, sg and dl beside a word are not notes
          const q=it[4]<I.body*0.8&&it[0].trim().length<9&&it[0].replace(/pl|sg|dl|[\s,]/g,''); if(q&&/^[a-z]{1,3}$/.test(q)&&[...q].every((c,j)=>!j||c.charCodeAt(0)===q.charCodeAt(j-1)+1)&&raised(P,i,I)) for(const c of q) marks.push([p,c]); } }
      // a surah's title is not part of the last ayah before it, nor of the first after it
      const big=L.map((it,j)=>it[4]>I.body*1.15&&it[0].trim().length>3?j:-1).filter(j=>j>=0); if(big.length){ if(I.pre&&a===CNT[s-1]){ L.length=big[0]; stop=1; } else if(!I.pre&&a===1) { L.splice(0,big[big.length-1]+1); out.length=0; } }
      // a jump back up the page is a new column
      let c=[]; const cols=[c]; for(const it of L){ const q=c[c.length-1]; if(q&&it[2]<q[2]-I.body*4){ c=[]; cols.push(c); } c.push(it); }
      for(const C of cols){ if(!C.some(t=>/[A-Za-z]/.test(t[0]))) continue; let x0=Math.min(...C.map(t=>t[1])), x1=Math.max(...C.map(t=>t[1]+t[3])); const y0=Math.min(...C.map(t=>t[2]-t[4])), y1=Math.max(...C.map(t=>t[2]));
        // the whole width of the column these lines stand in, so every ayah keeps the page's own letter size
        for(let k=0;k<2;k++) for(const t of P){ if(t[2]>=fy||t[4]>I.body*1.6) continue; const a0=t[1], a1=a0+t[3]; if(Math.min(a1,x1)-Math.max(a0,x0)>Math.min(a1-a0,x1-x0)*0.5){ x0=Math.min(x0,a0); x1=Math.max(x1,a1); } }
        // neither the tail of the line above nor the head of the line below
        let up=-1e9, dn=1e9; const l0=lines(C)[0], yb=l0.every(small)?-1e9:Math.min(...C.filter(t=>!small(t)).map(t=>t[2]).concat(y1)); for(const t of P){ if(t[2]>=fy||small(t)||!t[0].trim()||Math.min(t[1]+t[3],x1)<=Math.max(t[1],x0)) continue; if(t[2]<yb-I.body*0.6) up=Math.max(up,t[2]); if(t[2]>y1+I.body*0.6) dn=Math.min(dn,t[2]-t[4]*0.8); }
        out.push({p,r:[x0-4,yb<0?y0-3:Math.max(y0-3,Math.min(up+I.body*0.3,yb-I.body*0.8)),x1+4,Math.max(y1+I.body*0.26,Math.min(y1+I.body*0.42,dn))],z:I.body,L:rows(C,it=>{ const X=c=>it[1]+it[3]*wide(it[0].slice(0,c))/(wide(it[0])||1), u=A&&P===pages[A[0]]&&it===P[A[1]]?A[2]:-1, w=B&&P===pages[B[0]]&&it===P[B[1]]?B[2]:-1; let a0=it[1]-1e3, a1=it[1]+it[3]+1e3;
            if(u>=0) a0=I.pre?X(u+/^\s*/.exec(it[0].slice(u))[0].length):X(tail(it[0],u))+it[4]*0.25; if(w>=0) a1=I.pre?X(w+/^\s*/.exec(it[0].slice(w))[0].length):X(tail(it[0],w)); return [a0,a1]; },I.pre)}); } }
    const seen=new Set(); for(const [p,m] of marks){ const k=p+m; if(seen.has(k)) continue; seen.add(k); const n=note(I,pages[p],m); if(n) out.push({p,r:n.r,note:m,t:n.t,z:n.z,L:n.L}); }
    return {pieces:out}; }
  const raised=(P,i,I)=>{ for(const j of [i-1,i+1,i-2,i+2,i-3,i+3,i-4,i+4]){ const t=P[j]; if(t&&t[4]>=I.body*0.93&&Math.abs(t[2]-P[i][2])<I.body*0.7) return t[2]-P[i][2]>I.body*0.12; } return false; };
  const wide=s=>{ let n=0; for(const c of s) n+=/[\s.,;:'’‘ʻʼ!|()\[\]iljftrI-]/.test(c)?0.29:/[mwMW—…]/.test(c)?0.83:/[A-Z]/.test(c)?0.68:0.48; return n; };   // about how wide the letters are
  const tail=(s,c)=>c+/^[^\d٠-٩]{0,3}[\d٠-٩]+\s*[)\]}﴿﴾.]?/.exec(s.slice(c)+' ')?.[0].length||c;
  function rows(C,cut,pre){ return lines(C).map(l=>{ const b=l.reduce((m,t)=>t[4]*t[0].trim().length>m[4]*m[0].trim().length?t:m,l[0]); let a0=-1e9,a1=1e9; if(cut) for(const t of l){ const [u,v]=cut(t); if(u>=t[1]-t[4]) a0=Math.max(a0,u); if(v<=t[1]+t[3]+t[4]) a1=Math.min(a1,v); }
      return {y:b[2],z:b[4],x0:Math.min(...l.map(t=>t[1])),x1:Math.max(...l.map(t=>t[1]+t[3])),a0,a1,end:pre?0:1,hy:/[A-Za-z][-\u00ad\u2010]\s*$/.test(l[l.length-1][0])?1:0}; }); }
  // the notes stand at the page's foot, all in small letters
  function footTop(I,P){ let y=1e9; const L=lines(P); for(let i=L.length-1;i>=0;i--){ const l=L[i], w=l.filter(t=>t[0].trim().length>3), o=w.length?w:l, full=o.reduce((n,t)=>n+(t[4]>=I.body*0.93?t[0].length:0),0)/Math.max(1,o.reduce((n,t)=>n+t[0].length,0)); const len=l.reduce((n,t)=>n+t[0].trim().length,0);
      if(full<0.6) y=Math.min(...l.map(t=>t[2]-t[4])); else if(len>6) break; } return y; }
  function lines(P){ const L=[]; for(const it of [...P].filter(t=>t[0].trim()).sort((a,b)=>a[2]-b[2])){ const q=L[L.length-1]; if(q&&Math.abs(it[2]-q.y)<Math.max(3,Math.max(it[4],q.z)*0.45)){ q.push(it); if(it[4]>q.z){ q.z=it[4]; q.y=it[2]; } } else { const l=[it]; l.y=it[2]; l.z=it[4]; L.push(l); } } L.forEach(l=>l.sort((a,b)=>a[1]-b[1])); return L; }
  // the letter a note opens with, and Q before it when the note is on the readings: «Q a Nafie', Ibn Kathir … read it as»
  const lead=l=>{ const m=/^\s*(Q\s*)?([a-z])(?:\s+(?=[^a-z\s])|(?=[A-Z“"‘(]))/.exec(l.map(t=>t[0]).join(' ')); if(m) return {c:m[2],q:!!m[1]}; const z=Math.max(...l.map(t=>t[4])); let h=''; for(const t of l){ if(t[4]>=z*0.85) break; h+=t[0]; } const k=/^\s*(Q)?\s*([a-z])\s*$/.exec(h); return k?{c:k[2],q:!!k[1]}:null; };
  function letter(I,P,m){ const y=footTop(I,P), L=lines(P.filter(t=>t[2]-t[4]>=y-1)), D=L.map(lead), i=D.findIndex(k=>k&&k.c===m); if(i<0) return null; let j=i+1; while(j<L.length&&!D[j]&&!/^\W*\d{1,4}\W*$/.test(L[j].map(t=>t[0]).join(''))) j++; return cutNote(L,i,L.slice(i,j),D[i].q); }
  const txt=l=>l.map(t=>t[0]).join(' ').replace(/\s+/g,' ').trim();
  function cutNote(L,i,g,q){ const F=g.flat(), W=L.flat(), z=F.reduce((m,t)=>t[0].length>m[0].length?t:m,F[0])[4], up=i?Math.max(...L[i-1].map(t=>t[2])):-1e9; return {t:(q?'Qira’at: ':'')+g.map(txt).join(' ').replace(q?/^\s*Q\s*[a-z]\s*/:/^$/,''),z,L:rows(F),r:[Math.min(...W.map(t=>t[1]))-4,Math.max(Math.min(...F.map(t=>t[2]-t[4]))-3,Math.min(up+z*0.3,g[0].y-z*0.8)),Math.max(...W.map(t=>t[1]+t[3]))+4,Math.max(...F.map(t=>t[2]))+z*0.45]}; }
  function note(I,P,m){ if(/^[a-z]$/.test(m)) return letter(I,P,m); const y=footTop(I,P), L=lines(P.filter(t=>t[2]-t[4]>=y-1)), rx=/^\s*[(\[]?\s*(Q?\s*\d{1,3}|[*†‡])\s*[)\].:]?(?=\s|\D)/;
    let i=L.findIndex(l=>{ const k=rx.exec(txt(l)); return k&&k[1].replace(/\s/g,'')===m; }); if(i<0) return null; const g=[L[i]]; const cur=parseInt(m.replace(/\D/g,''),10);
    for(let j=i+1;j<L.length;j++){ const k=rx.exec(txt(L[j])); if(k){ const v=parseInt(k[1].replace(/\D/g,''),10); if(!cur||v===cur+1||v===1) break; } else if(/^\W*\d{1,4}\W*$/.test(txt(L[j]))) break; g.push(L[j]); }
    return cutNote(L,i,g); }

  // ---------- does a note on the readings speak of the chosen riwaya? ----------
  // «All except for Nafie', Ibn Kathir … read it as», «Hamza, Al-Kesa'i and Khalaf read it as»: the names are compared, letters only
  const IMAM={nafi:['nafie','nafi','nafe'],kathir:['ibnkathir'],amr:['abuamr'],amer:['ibnamer','ibnamir'],asem:['asem','asim'],hamza:['hamza'],kisai:['alkesai','alkisai','kesai','kisai'],jafar:['abujafar'],yaqub:['yaqub','yaqoub','yacoub','yaaqub'],khalaf:['khalaf']};
  const RAWI={hafs:['asem',['hafs']],shuba:['asem',['shuba','shubah']],qalun:['nafi',['qalun','qaloon','qaloun']],warsh:['nafi',['warsh']],bazzi:['kathir',['albazzi','bazzi']],qunbul:['kathir',['qunbul','qonbol','qumbul']],duri_abi_amr:['amr',['adduri','alduri','duri','aldoori']],susi:['amr',['assusi','alsusi','susi','alsoosi']],
    hisham:['amer',['hisham']],ibn_dhakwan:['amer',['ibndhakwan','ibnzakwan','ibnthakwan']],khalaf_an_hamza:['hamza',[]],khallad:['hamza',['khallad']],abu_al_harith:['kisai',['abualharith','allayth','allaith']],duri_kisai:['kisai',['adduri','alduri','duri','aldoori']],ibn_wardan:['jafar',['ibnwardan']],ibn_jammaz:['jafar',['ibnjammaz']],ruways:['yaqub',['ruways','ruwais']],rawh:['yaqub',['rawh','rouh']],khalaf_al_ashir:['khalaf',[]]};
  function speaks(t,rk){ const R=RAWI[rk]; if(!R||!/qira/i.test(t)) return 0; let out=0;
    // what stands between quotation marks is the reading itself; a note may name two groups of readers, one after the other
    const S=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^.*?qira.{0,3}at\W*/i,'').replace(/“[^”]*(?:”|$)/g,' ; ').replace(/"[^"]*(?:"|$)/g,' ; ');
    for(const m of S.matchAll(/([^;:.]*?)\s(?:reads?|recites?|recited)(?=\s|$)/gi)){ let h=m[1].replace(/^\W*(?:and|while|whereas|but)\s+(?=\S)/i,''); if(h.length>260) continue; const ex=/^\s*all\s*(?:of them\s*)?(?:except|but)/i.test(h);
      const W=h.replace(/^\s*all\s*(?:of them\s*)?(?:except|but)(?:\s+for)?/i,'').split(/,|\band\b/i).map(x=>x.toLowerCase().replace(/\bin one of (?:his|their) narrations?\b/,'§').replace(/[^a-z§]/g,'')).filter(Boolean); if(!W.length) continue;
      if(W.some(w=>w.includes('§')&&[...IMAM[R[0]],...R[1]].some(n=>w.startsWith(n)))){ out=out||2; continue; } const named=W.some(w=>IMAM[R[0]].includes(w)||R[1].includes(w)); if(named!==ex) out=1; }
    return out; }
  const riw=()=>{ try{ return localStorage.getItem('mus.riw')||'hafs'; }catch(e){ return 'hafs'; } }, riwName=()=>{ try{ if(window.Riw) return Riw.name(); }catch(e){} return ''; };

  // ---------- the file on this device ----------
  // A phone may close the store while the program sleeps: it is opened again and asked once more. «The store did not answer» is never
  // taken for «there is no file», or the book would be asked for again and again (his words, Jan 2 2027: «اعملها مره واحده وبس وخلاص»).
  let dbp=null; const db=()=>dbp||(dbp=new Promise((res,rej)=>{ const r=indexedDB.open('mus-ownlib',1); r.onupgradeneeded=()=>r.result.createObjectStore('f'); r.onerror=()=>rej(r.error);
    r.onsuccess=()=>{ const d=r.result; d.onclose=()=>{ dbp=null; }; d.onversionchange=()=>{ d.close(); dbp=null; }; res(d); }; }).catch(e=>{ dbp=null; throw e; }));
  const tx1=async(m,f)=>{ const D=await db(); return new Promise((res,rej)=>{ const t=D.transaction('f',m), q=f(t.objectStore('f')); t.oncomplete=()=>res(q&&q.result); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); }); };
  const tx=async(m,f)=>{ try{ return await tx1(m,f); }catch(e){ if(e&&e.name==='QuotaExceededError') throw e; dbp=null; await new Promise(r=>setTimeout(r,300)); return tx1(m,f); } };
  const read=k=>window.OwnLib?OwnLib.read(k):tx('readonly',o=>o.get(k)), get=k=>read(k).catch(()=>null), put=(k,v)=>window.OwnLib?OwnLib.put(k,v).catch(()=>tx('readwrite',o=>o.put(v,k))):tx('readwrite',o=>o.put(v,k)), del=k=>window.OwnLib?OwnLib.del(k):tx('readwrite',o=>o.delete(k));
  const mem=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; }, HAD='mus.br.had';   // HAD: the file was kept here once
  // the book chosen with his others in «ملفات كتبي» is the same book: it is known there by its name, or by its own words
  const BYN=/bridges?\W.*(?:trans|qur)|ترجم.*فاضل|فاضل.*ترجم/i;
  async function among(){ const L=await read('mb:list'); if(Array.isArray(L)) for(const f of L) if(f&&(f.book==='bridges'||BYN.test(String(f.name||'').replace(/_/g,' ')))){ const b=await read('mb:f:'+f.k); if(b) return b; } return null; }
  const PJ='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/'+(Promise.withResolvers&&URL.parse?'':'legacy/')+'build/'; let PJS=null, DOC=null, CUR=null, OPEN=null;
  const pdfjs=()=>window.PageTurn.pix.pdfjs();   // (one reader of PDF files for the whole program: pageturn.js)

  async function openDoc(blob){ if(DOC&&DOC.b===blob.size&&DOC.g===PageTurn.pix.gen()) return DOC.d; const g0=PageTurn.pix.gen(); const pj=await pdfjs(); const T=new pj.PDFDataRangeTransport(blob.size,null); T.requestDataRange=(b,e)=>{ blob.slice(b,e).arrayBuffer().then(x=>T.onDataRange(b,new Uint8Array(x))).catch(()=>{}); };
    const d=await pj.getDocument({range:T,length:blob.size,rangeChunkSize:1<<19,disableAutoFetch:true,isEvalSupported:false,cMapUrl:PJ.replace(/(?:legacy\/)?build\/$/,'cmaps/'),cMapPacked:true,standardFontDataUrl:PJ.replace(/(?:legacy\/)?build\/$/,'standard_fonts/')}).promise; DOC={b:blob.size,d,g:g0}; return d; }
  async function pageText(d,p){ const g=await d.getPage(p+1), v=g.getViewport({scale:1}), c=await g.getTextContent(); const out=[]; for(const t of c.items){ if(!t.str||!t.str.trim()) continue; const m=t.transform, z=Math.hypot(m[2],m[3])||t.height, q=v.convertToViewportPoint(m[4],m[5]); out.push([t.str,Math.round(q[0]*10)/10,Math.round(q[1]*10)/10,Math.round(t.width*10)/10,Math.round(z*10)/10]); } return out; }
  // the whole book is read once (a few hundred pages), then its map is kept beside the file
  async function load(say){ if(CUR) return CUR; if(OPEN) return OPEN; return OPEN=(async()=>{ const f=await file(); if(!f) return null; const d=await openDoc(f); let x=await get(IX);
      if(!x||x.ver!==VER||x.size!==f.size){ let pages=x&&x.size===f.size&&(x.ver===1||x.A)&&Array.isArray(x.pages)&&x.pages.length===d.numPages?(x.A?x.pages.map((P,i)=>P.concat(x.A[i]||[])):x.pages):null; if(!pages){ pages=[]; for(let p=0;p<d.numPages;p++){ pages.push(await pageText(d,p).catch(()=>[])); if(say&&p%6===0) say(Math.floor(p*100/d.numPages)); } }
        const Q=split(pages); x={ver:VER,size:f.size,pages:Q.E,A:Q.A,I:build(Q.E)}; try{ await put(IX,x); }catch(e){} }
      let J=null; try{ J=column(x.A||[]); Object.assign(J,ends(J)); }catch(e){ API.err=String(e&&e.stack||e); }
      return CUR={d,I:x.I,J,pages:x.pages,n:d.numPages,name:f.name||''}; })().finally(()=>{ OPEN=null; }); }
  // the file's bytes are read at once and kept in the program's own store (a file picked on a phone may not be readable later);
  // what was kept is read back before it is trusted. API.lost says that it is shown for this visit only.
  let NOW=null; async function file(){ if(NOW) return NOW; let f=await read(KEY)||await among(); if(!f&&window.OwnLib) f=await OwnLib.get(KEY); if(f) mem(HAD,'1'); return NOW=f instanceof ArrayBuffer?new Blob([f],{type:'application/pdf'}):f||null; }
  async function take(f){ const head=new TextDecoder('latin1').decode(await f.slice(0,1024).arrayBuffer()); if(!head.includes('%PDF')) return -1;
    const buf=f.size<4e8?await f.arrayBuffer():null, b=buf?new Blob([buf],{type:'application/pdf'}):f; CUR=null; NOW=b; if(DOC){ try{ DOC.d.destroy(); }catch(e){} DOC=null; } API.err=''; let kept=0;
    try{ if(navigator.storage&&navigator.storage.persist) await Promise.race([navigator.storage.persist(),new Promise(r=>setTimeout(r,1500))]); }catch(e){}
    try{ await del(IX); }catch(e){} for(const v of [b,buf]){ if(!v||kept) continue; try{ await put(KEY,v); const q=await read(KEY)||(window.OwnLib?await OwnLib.get(KEY):null); kept=q&&(q.size||q.byteLength)===f.size?1:0; }catch(e){ API.err+=(e&&(e.name+' '+e.message))+' / '; } }
    API.lost=!kept; if(kept) mem(HAD,'1'); return kept; }
  // what is open is let go, so that the next try begins from the file itself
  function reset(){ CUR=NOW=null; if(DOC){ try{ DOC.d.destroy(); }catch(e){} DOC=null; } }

  // ---------- drawing ----------
  async function paint(cv,p,r,cssW){ const g=await CUR.d.getPage(p+1), dpr=Math.min(4,Math.max(2,window.devicePixelRatio||1)), v1=g.getViewport({scale:1}); r=r||[0,0,v1.width,v1.height]; let k=cssW*dpr/(r[2]-r[0]); k=Math.min(k,4000/(r[2]-r[0]),Math.sqrt(16e6/((r[2]-r[0])*(r[3]-r[1]))));
    const v=g.getViewport({scale:k,offsetX:-r[0]*k,offsetY:-r[1]*k}); cv.width=Math.round((r[2]-r[0])*k); cv.height=Math.round((r[3]-r[1])*k); const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height); await g.render({canvasContext:c,viewport:v}).promise; }
  // on a narrow screen a whole printed line would come out too small to read: the book's own printed words, as they are, are set
  // one after another at a readable size, from the ayah's first word to its last
  // a narrow column is shown as it is printed: the words of the ayah before, on the first line, and of the ayah after, on the last, are left white
  function alone(cv,x){ const L=x.L||[], k=cv.width/(x.r[2]-x.r[0]), c=cv.getContext('2d'), n=L.length-1; if(n<0) return; c.save(); c.setTransform(1,0,0,1,0,0); c.fillStyle='#fff';
    const band=(l,i,u,v)=>{ const q=L[i-1], m=L[i+1], t=Math.max(l.y-l.z*0.98,q?q.y+q.z*0.3:-1e9,x.r[1]), b=Math.min(l.y+l.z*0.42,m?m.y-m.z*0.9:1e9,x.r[3]); if(v>u&&b>t) c.fillRect(Math.floor((u-x.r[0])*k),Math.floor((t-x.r[1])*k),Math.ceil((v-u)*k),Math.ceil((b-t)*k)+1); };
    const f=L[0], e=L[n]; if(!(f.a0>f.x0+f.z*0.4)) band(f,0,x.r[0],f.x0-f.z*0.08); if(!(e.a1<e.x1-e.z*0.4)) band(e,n,e.x1+e.z*0.12,x.r[2]); c.restore(); }
  async function flow(cv,x,cssW,px){ const g=await CUR.d.getPage(x.p+1), dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1)), r=x.r; let k=px*dpr/x.z; k=Math.min(k,8000/(r[2]-r[0]),Math.sqrt(3e7/((r[2]-r[0])*(r[3]-r[1])))); const em=x.z*k, W=Math.round(cssW*em/px), T=document.createElement('canvas');
    const v=g.getViewport({scale:k,offsetX:-r[0]*k,offsetY:-r[1]*k}); T.width=Math.round((r[2]-r[0])*k); T.height=Math.round((r[3]-r[1])*k); const c=T.getContext('2d',{willReadFrequently:true}); c.fillStyle='#fff'; c.fillRect(0,0,T.width,T.height); await g.render({canvasContext:c,viewport:v}).promise;
    const words=[]; x.L.forEach((l,i)=>{ const q=x.L[i-1], n=x.L[i+1], base=(l.y-r[1])*k; let t0=base-l.z*k*0.98, t1=base+l.z*k*0.3; if(q&&q.y<l.y) t0=Math.max(t0,(q.y+q.z*0.27-r[1])*k); if(n&&n.y>l.y) t1=Math.min(t1,Math.max(base+l.z*k*0.2,(n.y-n.z*0.98-r[1])*k)); t0=Math.max(0,Math.floor(t0)); t1=Math.min(T.height,Math.ceil(t1)); if(t1-t0<2) return;
      const D=c.getImageData(0,t0,T.width,t1-t0).data, w4=T.width*4, X0=Math.max(0,Math.floor((l.x0-r[0]-l.z*0.12)*k)), X1=Math.min(T.width,Math.ceil((l.x1-r[0]+l.z*0.12)*k)), need=Math.max(2,l.z*k*0.16); let a=-1,e=-1; const W1=[];
      for(let X=X0;X<=X1;X++){ let ink=0; if(X<X1) for(let o=X*4;o<D.length;o+=w4) if(D[o]<170||D[o+1]<170||D[o+2]<170){ ink=1; break; } if(ink){ if(a<0) a=X; e=X; } else if(a>=0&&(X-e>need||X===X1)){ W1.push([a,e+1]); a=-1; } }
      const near=(v,e)=>W1.reduce((m,s,j)=>Math.abs(s[e]/k+r[0]-v)<Math.abs(W1[m][e]/k+r[0]-v)?j:m,0); if(!W1.length) return; let f=0,z=W1.length; if(l.a0>-1e8) f=near(l.a0,0); if(l.a1<1e8) z=l.end?near(l.a1,1)+1:near(l.a1,0);
      for(let j=f;j<z;j++){ const [u,w]=W1[j]; words.push({x:Math.max(0,u-1),w:w-u+2,y:t0,h:t1-t0,b:base-t0,s:j===f?(j===0&&q&&q.hy?0:em*0.3):Math.max(em*0.1,Math.min(em*0.34,u-W1[j-1][1]))}); } });
    if(!words.length) return paint(cv,x.p,x.r,cssW); const pad=Math.round(em*0.25), lh=Math.round(em*1.62); let X=pad, n=0; for(const w of words){ if(X>pad) X+=w.s; if(X>pad&&w.s>=em*0.2&&X+w.w>W-pad){ n++; X=pad; } w.X=Math.round(X); w.n=n; X+=w.w; }
    cv.width=W; cv.height=lh*(n+1); const o=cv.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,W,cv.height); o.globalCompositeOperation='multiply'; for(const w of words) o.drawImage(T,w.x,w.y,w.w,w.h,w.X,Math.round(w.n*lh+em*1.16-w.b),w.w,w.h); cv.parentNode.style.aspectRatio=W+'/'+cv.height; T.width=T.height=1; cv._n=words.length; }
  function css(){ if(document.getElementById('brCss')) return; const c=document.createElement('style'); c.id='brCss';
    c.textContent='.brb{background:#fff;direction:rtl}.brh{font-size:16px;font-weight:600;color:#1d6b3a;margin:2px 0 6px;line-height:1.7}.brn{font-size:15px;color:#5d6b64;line-height:1.8;padding:6px 0;direction:rtl}.brr{font-size:16px;color:#1d3b28;line-height:1.8;padding:4px 0 8px;direction:rtl}'
      +'.brc{position:relative;direction:ltr;cursor:zoom-in;background:#fff}.brc canvas{display:block;width:100%;height:auto}.brc.note{border-top:1px solid #8a8a8a;margin-top:6px}.brc.note+.brc.note{border-top:0;margin-top:0}.brc.mine::before,.brm{content:"";position:absolute;right:0;top:0;bottom:0;width:5px;background:#c9a646;border-radius:3px}'
      +'.bra{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:17px;line-height:1.6;text-align:center;text-decoration:none;padding:11px 14px;margin:8px 0;border-radius:12px;border:1px solid #1d6b3a;background:#fff;color:#1d6b3a;cursor:pointer}.bra.on{background:#1d6b3a;color:#fff}.brp{margin:4px 0 8px;aspect-ratio:17/22}.brw{color:#9c2b1b}.brt{display:flex;align-items:center;justify-content:space-between;gap:8px}.brk{font:inherit;font-size:22px;line-height:1;color:#1d6b3a;background:none;border:0;min-width:44px;min-height:44px;cursor:pointer}.brv[hidden]{display:none}';
    document.head.appendChild(c); }
  const NAME='ترجمة فاضل سليمان للقراءات العشر', head='<div class="brh brt"><span>'+NAME+'</span><button type="button" class="brk" data-br="more" aria-label="ملف الكتاب">⋮</button></div><div class="brv" hidden><button type="button" class="bra" data-br="pick">تغيير ملف الكتاب</button></div>', pick='<input type="file" accept="application/pdf,.pdf" data-br="file" hidden>';
  const lost=()=>API.lost?'<div class="brr brw">لم يُحفظ الملف لضيق مساحة الجهاز، فهو معروض الآن فقط. أفرغ مساحة ثم اختره مرة أخرى.</div>':'';
  // seen only when this copy of the program holds no file of the book
  function empty(el){ const was=mem(HAD), app=!!window.MusahhihLib||(window.matchMedia&&matchMedia('(display-mode:standalone)').matches); mem(HAD,null);
    el.innerHTML='<div class="brb"><div class="brh">'+NAME+'</div>'+(was?'<div class="brr brw">لم يعد ملف الكتاب محفوظًا في البرنامج. اختره مرة أخرى ليعود.</div>':'')+(window.OwnLib&&OwnLib.appBtn||'')+'<button type="button" class="bra on" data-br="pick">اختر ملف الكتاب من جهازك</button>'+pick
      +'<div class="brn">تختاره مرة واحدة، ثم لا تظهر هذه الشاشة.'+(app?'':' وإن كنت اخترته في التطبيق فافتح البرنامج من أيقونته.')+'</div></div>'; }
  const retry=(el,t)=>{ el.innerHTML='<div class="brb">'+head+'<div class="brn">'+t+'</div><button type="button" class="bra on" data-br="again">أعد المحاولة</button>'+pick+'</div>'; };
  // the mushaf's own words, to find an ayah whose printed number the file does not give
  let TX=null; const words=()=>{ if(TX) return TX; try{ const L=MushafCtx.ayat().filter(x=>x.s>0); if(L.length===N) return TX=g=>L[g].u||''; }catch(e){} return null; };
  // the gold line: on the left of the translation, on the right of the ayah
  const bar=(x,v,d)=>{ const m=document.createElement('i'); m.className='brm'; m.style.cssText='bottom:auto;right:auto;left:'+(x.ar?Math.min(98.5,100*(x.r[2]+d)/v.width):Math.max(0,100*(x.r[0]-d-2)/v.width))+'%;width:'+(d>5?3:4)+'px;top:'+100*x.r[1]/v.height+'%;height:'+100*(x.r[3]-x.r[1])/v.height+'%'; return m; };
  async function fill(el,s,a,ok){ css(); ok=ok||(()=>el.isConnected); el._br=[s,a,ok]; el.setAttribute('dir','rtl'); el.innerHTML='<div class="brn">جارٍ الفتح…</div>';
    if(!CUR) try{ if(!(await file())){ if(ok()) empty(el); return 'none'; } }catch(e){ API.err=String(e&&e.stack||e); if(ok()) retry(el,'ملفك محفوظ، وتعذّر الوصول إليه الآن.'); return 'late'; }
    const say=n=>{ if(ok()) el.innerHTML='<div class="brn">يُقرأ الكتاب أول مرة ليُعرف موضع كل آية: '+AR(n)+'٪</div>'; };
    let C; try{ C=await load(say).catch(()=>{ reset(); return load(say); }); }catch(e){ API.err=String(e&&e.stack||e); reset(); if(ok()) retry(el,'تعذّر فتح ملف الكتاب الآن.'); return 'bad'; }
    if(!ok()) return ''; if(!C){ empty(el); return 'none'; }
    const R=C.I.ok?region(C.I,C.pages,s,a):null, sheet=p=>'<div class="brc brp" data-br="full" data-p="'+p+'"><canvas data-s="'+p+'"></canvas></div>';
    // the printed page itself, with a gold line beside the ayah
    const sheets=async P=>{ const w=el.clientWidth||Math.min(innerWidth-32,760); for(const cv of el.querySelectorAll('canvas[data-s]')){ if(!ok()) return; const p=+cv.dataset.s, v=(await CUR.d.getPage(p+1)).getViewport({scale:1}); cv.parentNode.style.aspectRatio=v.width+'/'+v.height; try{ await paint(cv,p,null,w); }catch(e){ API.err=String(e&&e.stack||e); }
        for(const x of P) if(x.p===p&&!x.note) cv.parentNode.append(bar(x,v,6)); } };
    if(!R||!R.pieces.some(x=>!x.note)){ el.innerHTML='<div class="brb">'+head+lost()+'<div class="brn">'+(C.I.ok?'أقرب صفحة إلى الآية:':'الصفحة تقديرية، فأرقام الآيات في هذا الملف لا تُقرأ. اضغطها لتكبيرها وتقليب ما حولها.')+'</div>'+sheet(C.I.ok?near(C.I,s,a):guess(C,s,a))+pick+'</div>'; el._pieces=[]; await sheets([]); return 'miss'; }
    const rk=riw(), mine=x=>x.note&&rk!=='hafs'?speaks(x.t,rk):0, M=R.pieces.filter(mine), T=R.pieces.filter(x=>!x.note), nm=riwName(); let Y=[]; try{ Y=ayahLines(C.J,s,a,T[0].p,words()); }catch(e){ API.err=String(e&&e.stack||e); }
    const line=rk==='hafs'||!nm?'':M.length?'رواية '+esc(nm)+' هنا بمعنى آخر، وترجمتها في الحاشية المعلَّمة بخط ذهبي'+(M.every(x=>speaks(x.t,rk)===2)?' (في أحد الوجهين)':'')+'.':'';
    el.innerHTML='<div class="brb">'+head+lost()+(line?'<div class="brr">'+line+'</div>':'')+[...new Set(T.concat(Y).map(x=>x.p))].sort((x,y)=>x-y).map(sheet).join('')
      +'<div class="brn">الآية عند الخط الذهبي، وهي هنا مكبّرة بحواشيها:</div>'+R.pieces.map((x,i)=>'<div class="brc'+(x.note?' note':'')+(mine(x)?' mine':'')+'" data-br="full" data-p="'+x.p+'" style="aspect-ratio:'+(x.r[2]-x.r[0]).toFixed(1)+'/'+(x.r[3]-x.r[1]).toFixed(1)+'"><canvas data-i="'+i+'"></canvas></div>').join('')+pick+'</div>';
    el._pieces=R.pieces.concat(Y); await sheets(el._pieces); const w=el.clientWidth||Math.min(innerWidth-32,760); for(const cv of el.querySelectorAll('canvas[data-i]')){ if(!ok()) return ''; const x=R.pieces[+cv.dataset.i]; try{ const big=x.note?16:18; if(x.L&&x.L.length&&x.z*w/(x.r[2]-x.r[0])<big*0.78) await flow(cv,x,w,big); else { await paint(cv,x.p,x.r,w); if(!x.note) alone(cv,x); } }catch(e){ API.err=String(e&&e.stack||e); } }
    return 'ok'; }
  // where the ayah should stand in a file whose numbers can't be read: as far into the book as its page is into the mushaf
  function guess(C,s,a){ let p=0; try{ p=MushafCtx.page()|0; }catch(e){} return Math.max(0,Math.min(C.n-1,Math.round(C.n*(p>0?p/604:gix(s,a)/N)))); }
  function near(I,s,a){ let g=gix(s,a); while(g>0&&!I.at[g]) g--; return I.at[g]?I.at[g][0]:0; }

  // the whole page, with the pages before and after it
  let W=null, MK=[], first=0;
  async function leaf(p){ const b=document.createElement('div'), cv=document.createElement('canvas'); b.className='ptp'; await paint(cv,p,null,(W.V.clientWidth||innerWidth)*2.2/Math.min(2,window.devicePixelRatio||1)); b.append(cv);
    const v=(await CUR.d.getPage(p+1)).getViewport({scale:1}); MK.filter(x=>x.p===p&&!x.note).forEach(x=>{ b.append(bar(x,v,5)); if(b._y==null){ b._y=x.r[1]/v.height; b._x=x.r[0]/v.width; } }); return b; }
  function full(p,marks){ css(); MK=marks||[]; first=1; if(!W) W=PageTurn.win('brZ',{cls:'brzv',min:()=>0,max:()=>CUR.n-1,near:1,left:1,title:()=>NAME,label:p=>'صفحة '+AR(p+1)+' من '+AR(CUR.n),el:leaf,drop:b=>{ const c=b.querySelector('canvas'); if(c) c.width=c.height=0; },
      // it opens enlarged at the ayah
      shown:(p,b)=>{ if(!first) return; first=0; const V=W.V, c=b.querySelector('canvas'); V.classList.add('big'); V.scrollLeft=b._x!=null?Math.max(0,b._x*c.clientWidth-12):0; V.scrollTop=Math.max(0,(b._y||0)*c.clientHeight-40); }});
    return W.open(Math.max(0,Math.min(CUR.n-1,p))); }

  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-br]'); if(!b||b.closest('#brZ')) return; const k=b.dataset.br; if(k==='file') return; e.stopPropagation(); const el=box(b);
    if(k==='pick'){ const f=el&&el.querySelector('input[data-br=file]'); if(f) f.click(); } else if(k==='more'){ const v=el&&el.querySelector('.brv'); if(v) v.hidden=!v.hidden; } else if(k==='again'){ if(el){ reset(); fill(el,...el._br); } } else if(k==='full'&&CUR) full(+b.dataset.p,el&&el._pieces); },true);
  const box=n=>{ while(n&&!n._br) n=n.parentNode; return n; };
  document.addEventListener('change',async e=>{ const f=e.target; if(!f.dataset||f.dataset.br!=='file') return; e.stopPropagation(); const x=f.files&&f.files[0], el=box(f); f.value=''; if(!x||!el) return;
    const [s,a,ok]=el._br; el.innerHTML='<div class="brn">جارٍ حفظ الكتاب…</div>'; let k; try{ k=await take(x); }catch(err){ API.err=String(err); k=-2; }
    if(k<0){ empty(el); el.querySelector('.brn').insertAdjacentHTML('beforebegin','<div class="brr brw">'+(k===-1?'هذا الملف ليس بصيغة PDF، فاختر ملف الكتاب.':'تعذّرت قراءة الملف من الجهاز، فاختره مرة أخرى.')+'</div>'); return; } fill(el,s,a,ok); },true);

  const API=window.Bridges={NAME,fill,take,load,full,has:async()=>{ try{ return !!(await file()); }catch(e){ return true; } },forget:async()=>{ reset(); mem(HAD,null); await del(KEY); await del(IX); },_:{build,plain,split,column,ends,seek,ayahLines,bare,region,speaks,numbers,gix,N,flow,reset,use:c=>CUR=c}};
  // «ملفات كتبي» knows the book among others picked at once, and keeps it as this one
  const here=async()=>{ if(!(await load())) return; let k=null; try{ k=MushafCtx.ayahsOfPage(MushafCtx.page()).find(a=>a.s); }catch(e){} const R=k&&CUR.I.ok&&region(CUR.I,CUR.pages,k.s,k.a), P=R?R.pieces.filter(x=>!x.note):[]; full(P.length?P[0].p:k?CUR.I.ok?near(CUR.I,k.s,k.a):guess(CUR,k.s,k.a):0,R?R.pieces:[]); };
  const tell=()=>{ if(window.MyBooks) MyBooks.register({id:'bridges',name:NAME,short:'ترجمة فاضل سليمان',mus:false,file:/bridges? .*(?:trans|qur)|ترجم.*فاضل|فاضل.*ترجم/,say:['bridgestranslation'],open:()=>here().catch(()=>{})}); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',tell); else tell();
})();
