// حبر الصفحة: every piece of ink on a page of a printed mushaf, given to its word and its letter (his report Dec 24: letters cut at the edge of
// the cover, blank places inside what he had read, colour on the wrong piece of the word).
// The page used to be cut into upright rectangles, one for each word; but the letters of this script reach over and under their neighbours, so a
// rectangle always cut some of them. Here the page is taken apart into its connected pieces of ink. The letters stand on the line of writing; each
// word is known to be written in so many joined pieces (a letter such as ا د ر و is not joined to the next), so the words are laid on the pieces
// by their number and width; dots, vowels and stop signs go to the letter they stand by; and the paper between is parted at equal distance, so
// that uncovering one word cuts through no letter of another. Runs in the worker of hidemap.js, on the picture it has already read.
(function(){
function inkmap(D,o){ const {data,W,H}=D, [fl,ft,fr,fb]=o.frame.map((v,i)=>v*(i%2?H:W)), N=W*H;
  const L0=Math.max(0,Math.floor(fl)+1), R0=Math.min(W-1,Math.ceil(fr)-1), T0=Math.max(0,Math.floor(ft)), B0=Math.min(H-1,Math.ceil(fb));
  const h=new Uint32Array(256); let n=0; const lum=i=>(data[i]*3+data[i+1]*6+data[i+2])/10; for(let y=T0;y<B0;y+=2) for(let x=L0;x<R0;x+=2){ h[lum((y*W+x)*4)|0]++; n++; } let paper=240,c=0; for(let v=255;v>=0;v--){ c+=h[v]; if(c>n*0.35){ paper=v; break; } }
  const ink=new Uint8Array(N); for(let y=T0;y<=B0;y++) for(let x=L0;x<=R0;x++){ const i=(y*W+x)*4, l=lum(i), s=Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2]); if(l<paper-75||(s>95&&l<paper-35)) ink[y*W+x]=1; }
  // the frame's own inner rule, where it lies inside the measured edge: columns (rows) of ink running nearly the whole height (width)
  const colN=x=>{ let q=0; for(let y=T0;y<=B0;y+=2){ const j=y*W+x; q+=ink[j]|ink[j-1]|ink[j+1]|ink[j-2]|ink[j+2]; } return q/((B0-T0)/2); }, rowN=y=>{ let q=0; for(let x=L0;x<=R0;x+=2){ const j=y*W+x; q+=ink[j]|ink[j-W]|ink[j+W]|ink[j-2*W]|ink[j+2*W]; } return q/((R0-L0)/2); };
  let l=L0,r=R0,t=T0,b=B0,topRule=0; const lim=(B0-T0)/15; const G=Math.round((R0-L0)*0.03); for(let k=0;k<G;k++){ if(colN(L0+k)>0.6) l=L0+k+3; if(colN(R0-k)>0.6) r=R0-k-3; } const kt=Math.min(G*2.4,...(o.ban||[]).map(z=>z[0]*H-T0-4).filter(v=>v>-lim)); for(let k=0;k<kt;k++){ if(rowN(T0+k)>0.8){ t=T0+k+3; topRule=1; } } for(let k=0;k<G;k++) if(rowN(B0-k)>0.8) b=B0-k-3;
  for(let y=T0;y<=B0;y++) for(let x=L0;x<=R0;x++) if(x<l||x>r||y<t||y>b) ink[y*W+x]=0;
  // printed ayah numbers: taken out of the ink; they part the words
  const rings=(o.orn||[]).map(q=>{ const cx=q[0]*W, cy=q[1]*H, rx=q[2]*W*o.sil.w/2, ry=q[3]*H*o.sil.h/2; return {cx,cy,rx,ry}; });
  const inRing=(x,y)=>{ for(const q of rings){ const u=Math.round((x-q.cx)/(q.rx*2)*o.sil.w+o.sil.w/2-.5), v=Math.round((y-q.cy)/(q.ry*2)*o.sil.h+o.sil.h/2-.5); if(u>=0&&v>=0&&u<o.sil.w&&v<o.sil.h&&o.sil.k[v*o.sil.w+u]) return true; } return false; };
  for(const q of rings) for(let y=Math.max(0,Math.floor(q.cy-q.ry-1));y<=Math.min(H-1,q.cy+q.ry+1);y++) for(let x=Math.max(0,Math.floor(q.cx-q.rx-1));x<=Math.min(W-1,q.cx+q.rx+1);x++) if(ink[y*W+x]&&inRing(x,y)) ink[y*W+x]=0;
  for(const z of (o.ban||[]).concat(o.bas||[])) for(let y=Math.max(0,Math.floor(z[0]*H));y<=Math.min(H-1,z[1]*H);y++) for(let x=L0;x<=R0;x++) ink[y*W+x]=0;
  // the lines: even, their ink densest on the line of writing (the baseline). The printed numbers stand in the middles of their lines
  const NL=o.lines.length, pr=new Float32Array(H); for(let y=t;y<=b;y++){ let q=0; for(let x=l;x<=r;x++) q+=ink[y*W+x]; pr[y]=q/(r-l); }
  const sm=new Float32Array(H); for(let y=2;y<H-2;y++) sm[y]=(pr[y-2]+pr[y-1]*2+pr[y]*3+pr[y+1]*2+pr[y+2])/9;
  const txt=o.lines.map(ln=>!ln.banner), h0=(b-t)/NL; let best=null; const at=y=>{ y=Math.round(y); return y>=0&&y<H?sm[y]:0; };
  for(let lh=h0*0.94;lh<=h0*1.02;lh+=0.1) for(let s=t+lh*0.35;s<=t+lh*1.05;s+=1){ let v=0; for(let i=0;i<NL;i++) if(txt[i]) v+=Math.min(0.5,at(s+i*lh))-0.6*at(s+i*lh+lh*0.42); for(const q of rings){ const e=(q.cy-(s-lh*0.12))/lh, d=Math.abs(e-Math.round(e)); v-=d*0.35; } if(!best||v>best[0]) best=[v,s,lh]; }
  const lh=best[2], base=[]; for(let i=0;i<NL;i++){ const y0=best[1]+i*lh; let m=0,k=y0; if(txt[i]) for(let y=Math.round(y0-lh*0.14);y<=y0+lh*0.14;y++) if(at(y)-Math.abs(y-y0)/lh*0.1>m){ m=at(y)-Math.abs(y-y0)/lh*0.1; k=y; } base.push(k); }
  // connected pieces
  const lab=new Int32Array(N), P=[null], st=new Int32Array(N); const comp=(j0,mask)=>{ const id=P.length; let sp=0; st[sp++]=j0; lab[j0]=id; let n=0,x0=W,x1=0,y0=H,y1=0,sx=0,sy=0; while(sp){ const j=st[--sp], x=j%W, y=(j/W)|0; n++; sx+=x; sy+=y; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const X=x+dx,Y=y+dy; if(X<0||Y<0||X>=W||Y>=H) continue; const k=Y*W+X; if(ink[k]&&!lab[k]){ lab[k]=id; st[sp++]=k; } } } P.push({id,n,x0,x1,y0,y1,cx:sx/n,cy:sy/n}); };
  for(let y=t;y<=b;y++) for(let x=l;x<=r;x++){ const j=y*W+x; if(ink[j]&&!lab[j]) comp(j); }
  // a piece that runs over two lines (a tail touching a letter below it) is cut where it is thinnest between them
  const cutY=[]; for(let id=1;id<P.length;id++){ const p=P[id]; if(p.y1-p.y0<lh*1.05) continue; const hit=base.map((y,i)=>[y,i]).filter(([y,i])=>txt[i]&&y>p.y0+lh*0.1&&y<=p.y1+1); if(hit.length<2) continue; for(let k=0;k<hit.length-1;k++){ const a=hit[k][0],z=hit[k+1][0]; let bv=1e9,by=0; for(let y=Math.round(a+lh*0.2);y<z-lh*0.25;y++){ let q=0; for(let x=p.x0;x<=p.x1;x++) if(lab[y*W+x]===id) q++; if(q+Math.abs(y-(a+z)/2-lh*0.02)*0.05<bv){ bv=q+Math.abs(y-(a+z)/2)*0.05; by=y; } } cutY.push([id,by]); } }
  if(cutY.length){ const ids=new Set(cutY.map(q=>q[0])); for(const [id,y] of cutY) for(let x=P[id].x0;x<=P[id].x1;x++) if(lab[y*W+x]===id){ ink[y*W+x]=0; lab[y*W+x]=0; } for(const id of ids){ const p=P[id], js=[]; for(let y=p.y0;y<=p.y1;y++) for(let x=p.x0;x<=p.x1;x++) if(lab[y*W+x]===id){ lab[y*W+x]=0; js.push(y*W+x); } p.dead=1; for(const j of js) if(ink[j]&&!lab[j]) comp(j); } }
  // letters stand on the line of writing; what does not touch it (dots, vowels, stop signs) is a mark of some letter
  const cross=(p,ya,yb)=>{ let q=0; for(let y=Math.max(p.y0,Math.round(ya));y<=Math.min(p.y1,yb);y++) for(let x=p.x0;x<=p.x1;x++) if(lab[y*W+x]===p.id) q++; return q; };
  const bodies=base.map(()=>[]); for(let id=1;id<P.length;id++){ const p=P[id]; if(p.dead) continue; if(p.n<4||((p.x0<=l+3||p.x1>=r-3)&&p.y1-p.y0>lh*0.4&&p.x1-p.x0<lh*0.13)||((p.y0<=t+2||p.y1>=b-2)&&p.x1-p.x0>lh&&p.y1-p.y0<lh*0.1)){ p.speck=1; continue; } let i=-1,bq=0; for(let k=0;k<NL;k++){ if(!txt[k]||p.y1<base[k]-lh*0.2||p.y0>base[k]+lh*0.12) continue; const q=cross(p,base[k]-lh*0.16,base[k]+lh*0.05); if(q>bq){ bq=q; i=k; } } const ph=p.y1-p.y0+1, pw=p.x1-p.x0+1; if(i>=0&&bq>=Math.max(3,lh*0.09)&&(ph>lh*0.15||pw>lh*0.25)&&p.n>lh*lh*0.009){ p.li=i; p.body=1; p.small=ph<lh*0.175&&pw<lh*0.18?1:0; bodies[i].push(p); } }
  // each line: its words laid on its pieces, right to left, by how many pieces each word is written in and how wide it is
  const NOL='اأإآٱدذرزوؤء', isL=c=>/[\u0621-\u063A\u0641-\u064A\u0671]/.test(c)&&c!=='\u0640', WD={'ا':.42,'أ':.42,'إ':.42,'آ':.55,'ٱ':.42,'ل':.6,'ب':.65,'ت':.65,'ث':.65,'ن':.65,'ي':.7,'ئ':.65,'س':1.35,'ش':1.35,'ص':1.5,'ض':1.5,'ط':1.3,'ظ':1.3,'ع':.9,'غ':.9,'ف':.8,'ق':.85,'ك':1.9,'م':.8,'ه':.95,'ة':.8,'د':.8,'ذ':.8,'ر':.65,'ز':.65,'و':.8,'ؤ':.8,'ى':.7,'ح':1.1,'ج':1.1,'خ':1.1,'ء':.5}, FIN={'ن':1.25,'ب':1.7,'ت':1.7,'ث':1.7,'س':2,'ش':2,'ص':2.3,'ض':2.3,'ق':1.4,'ف':1.8,'ى':1.35,'ي':1.35,'ل':1.05,'ك':1.4,'ع':1.1,'ح':1.1,'م':.9};
  const paws=u=>{ const out=[]; let cur=null; [...u].forEach((ch,i)=>{ if(!isL(ch)) return; if(ch==='ء'||!cur){ cur=[]; out.push(cur); } cur.push({ch,i}); if(NOL.includes(ch)) cur=null; }); for(const p of out) p.forEach((q,k)=>q.w=k===p.length-1&&FIN[q.ch]?FIN[q.ch]:WD[q.ch]||.8); return out; };
  const TK=[], stat={cost:[],bad:[],miss:0,cut:0}, INF=1e9;
  const solve=(O,T,unit)=>{ const m=O.length, nT=T.length, dp=Array.from({length:nT+1},()=>new Float64Array(m+1).fill(INF)), fr=Array.from({length:nT+1},()=>new Int32Array(m+1).fill(-1)); dp[0][0]=0;
    for(let a=0;a<=nT;a++) for(let j=0;j<=m;j++){ const v=dp[a][j]; if(v>=INF) continue; const put=(A,J,c,f)=>{ if(v+c<dp[A][J]){ dp[A][J]=v+c; fr[A][J]=f; } };
        if(j<m&&O[j].ring) put(a,j+1,5,1); if(a===nT) continue; const z=T[a]; if(z.m){ if(j<m&&O[j].ring) put(a+1,j+1,0,2); put(a+1,j,5,3); continue; }
        put(a+1,j,9,3); let x1=-1,x0=1e9,sm2=0; for(let q=1;q<=z.n1+4&&j+q<=m&&!O[j+q-1].ring;q++){ const e=O[j+q-1]; x1=Math.max(x1,e.x1); x0=Math.min(x0,e.x0); if(e.small) sm2++; const lo=q-Math.min(sm2,z.xs), d=lo<z.n0?z.n0-lo:lo>z.n1?lo-z.n1:0, ex=z.s*unit, wr=Math.log((x1-x0+1)/ex); const nx=O[j+q], ov=nx&&!nx.ring?Math.max(0,nx.x1-x0-lh*0.12)/lh:0, af=(z.af!==!!O[j].al?1.6:0)+(z.al!==!!e.al?1.6:0); put(a+1,j+q,af+d*3+Math.min(5,wr*wr*2.2)+Math.min(1.5,ov),3+q); } }
    return {c:dp[nT][m],fr}; };
  const lone=p=>!!p&&p.length===1&&'اأإآٱ'.includes(p[0].ch), thin=p=>p.x1-p.x0<lh*0.22&&p.y1-p.y0>lh*0.24&&p.y1-p.y0>(p.x1-p.x0)*1.7;   /* an alif standing alone */
  const order=(a,b)=>(b.x1+b.x0*0.25)-(a.x1+a.x0*0.25);
  o.lines.forEach((ln,i)=>{ if(ln.banner) return; let O=bodies[i].map(p=>({p,x0:p.x0,x1:p.x1,small:p.small,al:thin(p)})).concat(rings.filter(q=>Math.abs(q.cy-(base[i]-lh*0.12))<lh*0.5).map(q=>({ring:q,x0:q.cx-q.rx,x1:q.cx+q.rx}))).sort(order);
    const T=ln.items.map(z=>z.m?{m:1,k:z.k}:(()=>{ const pw=paws(z.u); return {k:z.k,w:z.w,pw,n1:pw.length,n0:Math.max(1,pw.filter(p=>p[0].ch!=='ء').length),xs:(z.u.match(/[كۥۦ\u0654\u0640]/g)||[]).length,af:lone(pw[0]),al:lone(pw[pw.length-1]),s:pw.reduce((a,p)=>a+p.reduce((x,q)=>x+q.w,0),0)+pw.length*.12}; })());
    const nT=T.length, ringW=O.reduce((a,q)=>a+(q.ring?q.x1-q.x0:0),0), tot=T.reduce((a,z)=>a+(z.s||0),0)||1, unit=(r-l-ringW)/tot*0.93; let S=solve(O,T,unit);
    // two words printed touching each other are one piece: where the line does not fit, a piece is tried cut at its thinnest place
    for(let it=0;it<3&&S.c>3.5;it++){ let bs=null; for(const e of O){ if(e.ring||e.x1-e.x0<lh*0.4) continue; const p=e.p, wd=p.x1-p.x0+1, cn=new Float32Array(wd); for(let y=p.y0;y<=p.y1;y++) for(let x=p.x0;x<=p.x1;x++) if(lab[y*W+x]===p.id) cn[x-p.x0]++; const cs=[]; for(let x=Math.round(lh*.1);x<wd-lh*.1;x++){ const v=cn[x]; if(v>lh*0.13) continue; let ok=1; for(let q=-3;q<=3;q++) if(cn[x+q]!=null&&(cn[x+q]<v||(cn[x+q]===v&&q<0))) ok=0; if(ok) cs.push([v,x+p.x0]); } cs.sort((a,b)=>a[0]-b[0]);
          for(const [v,c] of cs.slice(0,6)){ const O2=O.filter(q=>q!==e).concat([{p,x0:c,x1:p.x1,cut:c,part:1},{p,x0:p.x0,x1:c-1,cut:c,part:2}]).sort(order), s2=solve(O2,T,unit); if(s2.c+2+v/lh*4<(bs?bs.s:S.c)) bs={s:s2.c+2+v/lh*4,S:s2,O:O2,p,c}; } }
      if(!bs) break; const p=bs.p, id=P.length, q={id,n:0,x0:p.x0,x1:bs.c-1,y0:H,y1:0,cx:0,cy:0,li:i,body:1}; let y0=H,y1=0,n=0,sx=0,sy=0; for(let y=p.y0;y<=p.y1;y++) for(let x=p.x0;x<=p.x1;x++){ const j=y*W+x; if(lab[j]!==p.id) continue; if(x<bs.c){ lab[j]=id; q.n++; q.cx+=x; q.cy+=y; if(y<q.y0)q.y0=y; if(y>q.y1)q.y1=y; } else { n++; sx+=x; sy+=y; if(y<y0)y0=y; if(y>y1)y1=y; } }
      q.cx/=q.n||1; q.cy/=q.n||1; P.push(q); Object.assign(p,{n,x0:bs.c,y0,y1,cx:sx/n,cy:sy/n}); O=bs.O.map(z=>z.p===p?{p:z.part===2?q:p,x0:z.x0,x1:z.x1}:z); bodies[i].push(q); S=bs.S; stat.cut++; }
    const m=O.length, fr=S.fr; if(S.c>=INF){ stat.bad.push(i); return; } stat.cost[i]=+(S.c/Math.max(1,nT)).toFixed(2); const seq=[]; for(let a=nT,j=m;a>0||j>0;){ const f=fr[a][j]; if(f===1){ j--; } else if(f===2){ seq.push([a-1,j-1,1]); a--; j--; } else { const q=f-3; seq.push([a-1,j-q,q]); a--; j-=q; } }
    seq.reverse().forEach(([a,j,q])=>{ const z=T[a], tk={k:z.k,w:z.m?-1:z.w,li:i,ps:[]}; TK.push(tk); const id=TK.length-1; if(z.m){ if(q){ O[j].ring.tk=id; tk.ring=O[j].ring; } return; } if(!q) stat.miss++; for(let e=0;e<q;e++){ O[j+e].p.tk=id; tk.ps.push(O[j+e].p); } tk.pw=z.pw; }); });
  // marks: each goes to the letter it stands by; one that stands over another mark (a stop sign over a vowel) follows that one
  const RM=Math.round(lh*0.55), near=p=>{ const o=new Map(), xa=Math.max(l,p.x0-RM), xb=Math.min(r,p.x1+RM), ya=Math.max(t,p.y0-RM), yb=Math.min(b,p.y1+RM); const own=[]; for(let y=p.y0;y<=p.y1;y++) for(let x=p.x0;x<=p.x1;x++){ const j=y*W+x; if(lab[j]===p.id&&(lab[j-1]!==p.id||lab[j+1]!==p.id||lab[j-W]!==p.id||lab[j+W]!==p.id)) own.push(x,y); }
    for(let y=ya;y<=yb;y++) for(let x=xa;x<=xb;x++){ const q=lab[y*W+x]; if(!q||q===p.id||(lab[y*W+x-1]===q&&lab[y*W+x+1]===q&&lab[y*W-W+x]===q&&lab[y*W+W+x]===q)) continue; let d=1e9; for(let k=0;k<own.length;k+=2){ const u=own[k]-x, v=own[k+1]-y, e=u*u+v*v; if(e<d) d=e; } const c=o.get(q); if(c==null||d<c) o.set(q,d); } return o; };
  const free=P.filter(p=>p&&!p.dead&&p.tk==null), E=[]; for(const p of free){ for(const [q,d] of near(p)) E.push([p,P[q],Math.sqrt(d)]); }
  const by=new Map(); for(const e of E){ if(!by.has(e[1].id)) by.set(e[1].id,[]); by.get(e[1].id).push(e); }
  const val=([p,q,d])=>{ const B=q.body?q:q.to, off=Math.max(0,B.x0-p.cx,p.cx-B.x1), y=(p.cy-base[B.li])/lh; return d+off*0.7+(y>0.34?(y-0.34)*lh*2:0)+(y<-0.88?(-0.88-y)*lh*2:0)+(q.body?0:lh*0.03); };
  const heap=[]; const push=q=>{ for(const e of by.get(q.id)||[]) if(e[0].tk==null) heap.push([val(e),e]); }; for(const p of P) if(p&&p.tk!=null) push(p);
  while(heap.length){ let k=0; for(let i=1;i<heap.length;i++) if(heap[i][0]<heap[k][0]) k=i; const [,[p,q]]=heap[k]; heap[k]=heap[heap.length-1]; heap.pop(); if(p.tk!=null) continue; p.tk=q.tk; p.to=q.body&&q.tk!=null?q:q.to||q; p.li=p.to.li; push(p); }
  // each word's letters on its pieces: joined letters share a piece by their widths, parted where the stroke is thinnest
  for(const tk of TK){ if(!tk.pw||!tk.ps.length) continue; const ps=tk.ps, pw=tk.pw, m=ps.length, nP=pw.length, wP=pw.map(p=>p.reduce((a,q)=>a+q.w,0)+.1), sp=ps.map(p=>p.x1-p.x0+lh*.06), un=sp.reduce((a,v)=>a+v,0)/wP.reduce((a,v)=>a+v,0);
    const dp=Array.from({length:m+1},()=>new Float64Array(nP+1).fill(1e9)), fr=Array.from({length:m+1},()=>new Int32Array(nP+1)); dp[0][0]=0; for(let i=0;i<m;i++) for(let j=0;j<=nP;j++){ if(dp[i][j]>=1e9) continue; let s=0; for(let q=0;q<=4&&j+q<=nP;q++){ if(q) s+=wP[j+q-1]; const c=q?Math.pow(Math.log(sp[i]/(s*un)),2)+(q-1)*.6:(ps[i].small?.4:1.5); if(dp[i][j]+c<dp[i+1][j+q]){ dp[i+1][j+q]=dp[i][j]+c; fr[i+1][j+q]=q; } } }
    tk.L=[]; if(dp[m][nP]>=1e9) continue; const cut=[]; for(let i=m,j=nP;i>0;i--){ const q=fr[i][j]; cut.unshift([i-1,j-q,q]); j-=q; }
    for(const [i,j,q] of cut){ if(!q){ const z=tk.L[tk.L.length-1]; if(z) tk.L.push([z[0],ps[i].id,ps[i].x0,ps[i].x1]); continue; } const p=ps[i], ls=pw.slice(j,j+q).flat(), tw=ls.reduce((a,z)=>a+z.w,0), wd=p.x1-p.x0+1; let x=p.x1, ac=0;
      ls.forEach((z,k)=>{ ac+=z.w; let xe=p.x1-wd*ac/tw; if(k<ls.length-1){ const rg=wd*Math.min(z.w,ls[k+1].w)/tw*.3; let bv=1e9,bx=xe; for(let c=Math.round(xe-rg);c<=xe+rg;c++){ let y0=1e9,y1=-1,n=0; for(let y=p.y0;y<=p.y1;y++) if(lab[y*W+c]===p.id){ n++; if(y<y0)y0=y; if(y>y1)y1=y; } const v=n+Math.abs(c-xe)*.25; if(v<bv){ bv=v; bx=c; } } xe=bx; } else xe=p.x0; tk.L.push([z.i,p.id,Math.round(xe),Math.round(x)]); x=xe; }); } }
  // the paper is parted among the pieces: every spot belongs to the piece nearest to it, so that opening a word cuts through no letter
  const reg=new Int32Array(N), qx=new Int32Array(N); let a0=0,a1=0; const dist=new Uint16Array(N).fill(65535); { // two sweeps (chamfer 3-4)
    const X0=L0,X1=R0,Y0=T0,Y1=B0; for(let y=Y0;y<=Y1;y++) for(let x=X0;x<=X1;x++){ const j=y*W+x; if(lab[j]&&!P[lab[j]].speck||lab[j]&&P[lab[j]].tk!=null){ reg[j]=lab[j]; dist[j]=0; } else if(o.orn&&inRing(x,y)){ reg[j]=-1; dist[j]=0; } }
    const rel=(j,k,c)=>{ if(dist[k]+c<dist[j]){ dist[j]=dist[k]+c; reg[j]=reg[k]; } };
    for(let y=Y0;y<=Y1;y++) for(let x=X0;x<=X1;x++){ const j=y*W+x; if(!dist[j]) continue; if(x>X0) rel(j,j-1,3); if(y>Y0){ rel(j,j-W,3); if(x>X0) rel(j,j-W-1,4); if(x<X1) rel(j,j-W+1,4); } }
    for(let y=Y1;y>=Y0;y--) for(let x=X1;x>=X0;x--){ const j=y*W+x; if(!dist[j]) continue; if(x<X1) rel(j,j+1,3); if(y<Y1){ rel(j,j+W,3); if(x<X1) rel(j,j+W+1,4); if(x>X0) rel(j,j+W-1,4); } } }
  return {W,H,l,r,t,b,lh,base,P,lab,TK,rings,stat,ink,bodies,reg,box:[L0,T0,R0,B0],topRule,paper}; }
// what is kept of it: for every second row, which piece each stretch of the row belongs to; and each word with its pieces and letters
function inkpack(D,o){ const M=inkmap(D,o), {W,H,P,TK,reg,lab,lh,base}=M, words=TK.filter(t=>t.w>=0), cost=M.stat.cost.filter(v=>v!=null), avg=cost.reduce((a,v)=>a+v,0)/Math.max(1,cost.length), exact=words.filter(t=>t.pw&&t.ps.length===t.pw.length).length/Math.max(1,words.length);
  const st={avg:+avg.toFixed(2),exact:+exact.toFixed(2),miss:M.stat.miss,bad:M.stat.bad.length,cut:M.stat.cut,max:Math.max(0,...cost)}, ok=words.length>8&&!st.miss&&!st.bad&&avg<0.7&&exact>0.75; if(!ok) return {no:1,st};
  const ID=new Map(), n2=id=>{ let q=ID.get(id); if(!q) ID.set(id,q=ID.size+1); return q; }, [X0,Y0,X1,Y1]=M.box, runs=[]; for(let y=Y0;y<=Y1;y+=2){ let c=-9,s=X0; for(let x=X0;x<=X1+1;x++){ const v=x>X1?-9:reg[y*W+x]; if(v===c) continue; if(x>X0) runs.push(c<0?65535:c&&P[c].tk!=null?n2(c):0,x-s); c=v; s=x; } }
  const mk=[]; for(const p of P) if(p&&!p.dead&&p.tk!=null&&!p.body&&ID.has(p.id)) mk.push([ID.get(p.id),p.to&&ID.get(p.to.id)||0,Math.round(p.cx),p.tk]);
  const byT=new Map(); for(const m of mk){ if(!byT.has(m[3])) byT.set(m[3],[]); byT.get(m[3]).push(m.slice(0,3)); }
  const red=t=>{ let n=0,r=0; for(const p of t.ps) for(let y=p.y0;y<=p.y1;y+=2) for(let x=p.x0;x<=p.x1;x+=2) if(lab[y*W+x]===p.id){ const i=(y*W+x)*4; n++; if(D.data[i]>D.data[i+1]+70&&D.data[i]>D.data[i+2]+50) r++; } return n&&r/n>0.45?1:0; };
  return {W,H,x0:X0,y0:Y0,w:X1-X0+1,h:Math.floor((Y1-Y0)/2)+1,runs:Uint16Array.from(runs),n:ID.size,top:M.topRule?M.t-2:0,st,
    items:TK.map((t,i)=>{ const b=base[t.li], y0=Math.round(b-lh*.72), y1=Math.round(b+lh*.28); if(t.w<0) return t.ring?[t.k,-1,Math.round(t.ring.cx-t.ring.rx),Math.round(t.ring.cx+t.ring.rx),y0,y1]:null; return [t.k,t.w,Math.min(...t.ps.map(p=>p.x0)),Math.max(...t.ps.map(p=>p.x1))+1,y0,y1,t.ps.map(p=>ID.get(p.id)||0),byT.get(i)||[],(t.L||[]).map(z=>[z[0],ID.get(z[1])||0,z[2],z[3]]),red(t)]; }).filter(Boolean)}; }
const SRC=inkmap.toString()+'\n'+inkpack.toString();
if(typeof module!=='undefined'){ module.exports={inkmap,inkpack}; return; }
// the words of the page's lines, right to left, with the ayah ends (an ayah end whose number opens the next line stands there)
function lines(L,idx){ const sp=window.WordMap?WordMap.spec(L,idx):null; if(!sp) return null; for(const ln of sp.lines) for(const z of ln.items||[]) if(!z.m) z.u=((idx[z.k]||{}).u||'').split(' ')[z.w]||''; return sp.lines; }
const LB=new WeakMap(); function labels(k){ let a=LB.get(k); if(a) return a; a=new Uint16Array(k.w*k.h); let p=0; for(let i=0;i<k.runs.length;i+=2){ const e=p+k.runs[i+1]; if(k.runs[i]) a.fill(k.runs[i],p,e); p=e; } LB.set(k,a); return a; }
const rgb=c=>{ const n=parseInt(c.slice(1),16); return (255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0; };
// a picture of some pieces: fill[piece] = a colour, or a list of [from, to, colour] across
function picture(k,fill){ const a=labels(k), cv=document.createElement('canvas'); cv.width=k.w; cv.height=k.h; const x=cv.getContext('2d'), I=x.createImageData(k.w,k.h), d=new Uint32Array(I.data.buffer); for(let y=0,j=0;y<k.h;y++) for(let q=0;q<k.w;q++,j++){ const f=a[j]&&fill[a[j]]; if(!f) continue; if(typeof f==='number') d[j]=f; else { const X=q+k.x0; for(const [u,v,c] of f) if(X>=u&&X<=v){ d[j]=c; break; } } } x.putImageData(I,0,0); return cv; }
const put=(x,k,cv,W,H)=>x.drawImage(cv,k.x0/k.W*W,k.y0/k.H*H,k.w/k.W*W,k.h*2/k.H*H);
const BLACK=0xff000000;
const whole=(o,fill,c)=>{ for(const p of o[6]) fill[p]=c; for(const m of o[7]) fill[m[0]]=c; };
// some letters of a word: from character i to character j of it, each with the dots and vowels that stand over or under it
function part(o,fill,i,j,c){ let hit=0; for(const [q,p,xa,xb] of o[8]){ if(q<i||q>j) continue; hit=1; if(typeof fill[p]==='number'&&fill[p]) continue; (fill[p]||(fill[p]=[])).push([xa,xb,c]); for(const m of o[7]) if(m[1]===p&&m[2]>=xa-1&&m[2]<=xb+1) fill[m[0]]=c; } return hit; }
// the cover's openings: see(k,w) = 1 the word is open, 2 only its first letter, 0 shut
function open(k,see){ const f=new Array(k.n+1).fill(0); for(const o of k.items){ if(o[1]<0) continue; const s=see(o[0],o[1]); if(s===1) whole(o,f,BLACK); else if(s===2&&o[8].length) part(o,f,o[8][0][0],o[8][0][0],BLACK); } return picture(k,f); }
// colours on the letters: list of [item, colour, i, j] (no i: the whole word)
function colours(k,L){ const f=new Array(k.n+1).fill(0); for(const [o,c,i,j] of L){ const v=rgb(c); if(i==null||!part(o,f,i,j,v)) whole(o,f,v); } return picture(k,f); }
window.InkMap={SRC,lines,open,colours,picture,put,labels,items:(k,W,H)=>k.items.map(o=>({k:o[0],w:o[1],x0:o[2]/k.W*W,x1:o[3]/k.W*W,y0:o[4]/k.H*H,y1:o[5]/k.H*H,ink:o}))};
})();
