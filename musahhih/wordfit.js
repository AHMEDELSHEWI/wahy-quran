// wordfit.js: where each word of a printed line begins and ends, from the joined pieces of ink themselves.
// An Arabic word is a known number of joined pieces (a piece ends at ا د ذ ر ز و ة ء ...), so a line's pieces of ink, counted from the
// right, are shared among its words by that number and by the width each word should take. Used by the 1405 print.
(function(root){
  const FWD=new Set('اأإآٱدذرزوؤةىء'); // letters not joined to the next one
  // widths of the letters in this hand, in thousandths of the line pitch: [joined to the next, not joined to the next]
  const WD={'ا':[90,90],'ء':[120,120],'د':[200,200],'ر':[190,190],'و':[210,210],'ب':[120,420],'ن':[120,290],'ي':[120,340],'ى':[120,340],'ة':[190,190],'ه':[230,200],'س':[270,520],'ص':[330,560],'ط':[320,360],'ع':[210,300],'ف':[160,440],'ق':[170,310],'ك':[230,400],'ل':[90,260],'م':[170,200],'ح':[230,300]};
  const NORM={'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ذ':'د','ز':'ر','ؤ':'و','ت':'ب','ث':'ب','ئ':'ي','ش':'س','ض':'ص','ظ':'ط','غ':'ع','ج':'ح','خ':'ح'};
  function shape(w){ // number of joined pieces and expected width
    const L=[...w].filter(c=>/[\u0621-\u063A\u0641-\u064A\u0671]/.test(c)); let n=0, s=0, ham=0;
    for(let i=0;i<L.length;i++){ const c=L[i], end=i===L.length-1||FWD.has(c)&&c!=='ى'||L[i+1]==='ء', k=NORM[c]||c; s+=(WD[k]||[180,280])[end?1:0]; if(end){ if(c==='ء') ham++; else n++; s+=45; } }
    return {n:Math.max(1,n),ham,s:Math.max(120,s)}; }
  function pieces(L,W,x0,x1,y0,y1,TH){ // joined pieces of ink of a line, right to left; the vowel signs and dots are left out
    const w=x1-x0+1, h=y1-y0+1, lab=new Int32Array(w*h), out=[], st=[]; let id=0;
    const rows=new Int32Array(h); for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(L[(y+y0)*W+x+x0]<TH) rows[y]++;
    let base=0,bv=-1; for(let y=Math.round(h*0.35);y<Math.round(h*0.85);y++){ const v=rows[y]+(rows[y-1]||0)+(rows[y+1]||0); if(v>bv){ bv=v; base=y; } }
    for(let i=0;i<w*h;i++){ const X=i%w, Y=(i/w)|0; if(lab[i]||L[(Y+y0)*W+X+x0]>=TH) continue; id++; lab[i]=id; st.push(i); let a=0,mx=X,Mx=X,my=Y,My=Y;
      while(st.length){ const p=st.pop(), px=p%w, py=(p/w)|0; a++; if(px<mx) mx=px; if(px>Mx) Mx=px; if(py<my) my=py; if(py>My) My=py;
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const nx=px+dx, ny=py+dy; if(nx<0||ny<0||nx>=w||ny>=h) continue; const q=ny*w+nx; if(!lab[q]&&L[(ny+y0)*W+nx+x0]<TH){ lab[q]=id; st.push(q); } } }
      out.push({x0:mx+x0,x1:Mx+x0,y0:my,y1:My,a}); }
    const u=h/48; // the line pitch the numbers below were set at
    let keep=out.filter(c=>c.y0<=base+1*u&&c.y1>=base-6*u&&c.a>=18*u*u&&(c.y1-c.y0)>=6*u&&!(c.y1<base-2*u&&(c.y1-c.y0)<11*u));
    keep.sort((p,q)=>q.x1-p.x1||q.x0-p.x0);
    keep=keep.filter(c=>!((c.y1-c.y0)<18*u&&keep.some(q=>q!==c&&q.x0<=c.x0&&q.x1>=c.x1&&q.a>c.a*1.3)));   // a sign lying wholly over or under one piece
    for(const c of keep) c.id=0; { const at=new Map(keep.map(c=>[c,1])); out.forEach((c,i)=>{ if(at.has(c)) c.id=i+1; }); }
    // the star of a quarter of a hizb is no letter: alike from right to left and from top to bottom, as no letter is
    const c=keep[0]; if(c&&keep.length>1){ const cw=c.x1-c.x0, ch=c.y1-c.y0, id2=c.id;
      if(id2&&Math.abs(cw-ch)<=0.2*Math.max(cw,ch)&&ch>=14*u&&ch<=30*u){ let a=0,b=0,t=0; for(let y=0;y<=ch;y++) for(let x=0;x<=cw;x++){ if(lab[(c.y0+y)*w+c.x0-x0+x]!==id2) continue; t++; if(lab[(c.y0+y)*w+c.x1-x0-x]===id2) a++; if(lab[(c.y1-y)*w+c.x0-x0+x]===id2) b++; } if(a>0.72*t&&b>0.72*t) keep.shift(); } }
    // where a piece may be two that touch: its thinnest columns
    const thin=c=>{ const n=c.x1-c.x0+1, v=[]; for(let x=0;x<n;x++){ let k=0; for(let y=c.y0;y<=c.y1;y++) if(lab[y*w+c.x0-x0+x]===c.id) k++; v.push(k); } const r=[]; for(let x=Math.round(4*u);x<n-4*u;x++) if(v[x]<=11*u&&v[x]<=v[x-1]&&v[x]<=v[x+1]) { let at=0; for(let y=Math.max(c.y0,base-3*u|0);y<=Math.min(c.y1,base+2*u);y++) if(lab[y*w+c.x0-x0+x]===c.id) at++; r.push([c.x0+x,v[x]<=4*u+1&&at>=v[x]-1?2:0]); } return r; };   // [column, 2 = the ordinary join of two letters on the line, less likely a touch]
    return {list:keep,base:base+y0,u,thin}; }
  // words: strings of one run (no ayah number between them), in reading order; returns [[x0,x1],...] or null
  function fit(L,W,x0,x1,y0,y1,words,TH){ TH=TH||128; const n=words.length; if(!n) return [];
    const P=pieces(L,W,x0,x1,y0,y1,TH), C=P.list; if(!C.length) return null; if(n===1) return [[x0,x1]];
    const S0=words.map(shape); let best=C.length>=n?solve(C,S0,y1-y0+1):null;
    // two pieces of neighbouring words that touch are read as one: such a piece is cut at a thin place when that makes the whole line agree better
    for(let r=0;r<3;r++){ const cur=best?best.C:C, c0=best?best.cost:1e9; let bb=null; if(best&&c0<n*0.35) break; for(let i=0;i<cur.length;i++){ const c=cur[i]; if(c.x1-c.x0<14*P.u||!c.id) continue; const T=P.thin(c); let last=-99; for(const [x,pn] of T){ if(x-last<2*P.u) continue; last=x;
        const N=cur.slice(); N.splice(i,1,Object.assign({},c,{x0:x+1}),Object.assign({},c,{x1:x})); const q=N.length>=n?solve(N,S0,y1-y0+1):null; if(q) q.cost+=pn; if(q&&(!bb||q.cost<bb.cost)) bb=q; } }
      if(bb&&bb.cost<c0-2.6) best=bb; else break; }
    if(!best) return null; const B=best.B;
    for(let i=0;i+1<n;i++){ const a=B[i], b=B[i+1]; if(a[0]-b[1]<2) continue; if(/^ء/.test(words[i+1])&&!/[ۥۦ]/.test(words[i])) b[1]=a[0]-1; else if(/[ۥۦ][^\u0621-\u064A]*$/.test(words[i])) a[0]=b[1]+1; }
    if(/^ء/.test(words[0])) B[0][1]=x1; if(/[ۥۦ][^\u0621-\u064A]*$/.test(words[n-1])) B[n-1][0]=x0;
    return Object.assign(B,{cost:best.cost,cut:best.cut,C:best.C}); }
  function solve(C,S,h){ const n=S.length, m=C.length;
    const tot=S.reduce((s,q)=>s+q.s,0), LWid=C[0].x1-Math.min(...C.map(c=>c.x0)), k=LWid/tot;
    const INF=1e12, dp=[], fr=[]; for(let i=0;i<=n;i++){ dp.push(new Float64Array(m+1).fill(INF)); fr.push(new Int32Array(m+1).fill(-1)); } dp[0][0]=0;
    for(let i=1;i<=n;i++){ const q=S[i-1], ex=q.s*k;
      for(let j=i;j<=m-(n-i);j++) for(let a=j-1;a>=i-1&&a>=j-q.n-3;a--){ if(dp[i-1][a]>=INF) continue; let l=1e9,r=-1; for(let c=a;c<j;c++){ if(C[c].x0<l) l=C[c].x0; if(C[c].x1>r) r=C[c].x1; }
        const cnt=j-a, wd=r-l, dw=(wd-ex)/(h*0.12+ex*(wd>ex?0.3:0.17)); let cost=Math.min(9,dw*dw)+(cnt>q.n?Math.max(0,cnt-q.n-q.ham)*2.2+Math.min(q.ham,cnt-q.n)*0.1:(q.n-cnt)*2.2);
        if(j<m){ let nr=C[j].x1; const g=l-nr; cost-=Math.max(-1.5,Math.min(1.5,g/(h*0.06)))*0.55; }
        const v=dp[i-1][a]+cost; if(v<dp[i][j]){ dp[i][j]=v; fr[i][j]=a; } } }
    if(dp[n][m]>=INF) return null; const cut=[]; for(let i=n,j=m;i>0;i--){ const a=fr[i][j]; cut.unshift([a,j]); j=a; }
    const B=cut.map(([a,j])=>{ let l=1e9,r=-1; for(let c=a;c<j;c++){ if(C[c].x0<l) l=C[c].x0; if(C[c].x1>r) r=C[c].x1; } return [l,r]; });
    return {B,cost:dp[n][m],cut,C}; }
  root.WordFit={fit,solve,shape,pieces,WD};
})(typeof window!=='undefined'?window:globalThis);
