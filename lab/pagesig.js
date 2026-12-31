// which of the 604 pages of the Madinah mushaf (1405) a printed page shows, and where its text stands on the paper, read from the
// picture alone: no number, no file name. data/pagesig.bin holds, for pages 3 to 604, how much ink each fortieth of each of the
// fifteen lines carries (made from the program's own drawn page). Used for his own files (myfiles.js).
//   PageSig.find(imageData, {near:[pages], box:[x0,y0,x1,y1]})  {p, box:[x0,y0,x1,y1] in shares of the picture, s: likeness 0 to 1, g: how far the next page is behind} or null
(function(root){ 'use strict';
const C=40, R=15, F=3, N=602;
let T=null;   // per page: rows less their own mean, and each row's sum of squares
function load(u8){ T=[]; let i=0; for(let p=0;p<N;p++){ const v=new Float32Array(R*C), q=new Float32Array(R); for(let r=0;r<R;r++){ let m=0; for(let c=0;c<C;c++,i++){ const x=i&1?u8[i>>1]&15:u8[i>>1]>>4; v[r*C+c]=x; m+=x; } m/=C; if(!m) continue; let s=0; for(let c=0;c<C;c++){ v[r*C+c]-=m; s+=v[r*C+c]**2; } q[r]=s; } T.push({v,q,n:q.reduce((a,b)=>a+b,0)}); } }
// the ink of the picture (darker than the paper round it, whatever its colour), summed so that any rectangle is read at once
function ink(D){ const {data:d,width:W,height:H}=D, n=W*H, g=new Float32Array(n), A=new Float64Array((W+1)*(H+1)), S=new Float64Array((W+1)*(H+1)), W1=W+1;
  for(let i=0,j=0;j<n;i+=4,j++) g[j]=Math.min(d[i+1],0.3*d[i]+0.6*d[i+1]+0.1*d[i+2]);
  const sum=(I,f)=>{ for(let y=0;y<H;y++){ let r=0; for(let x=0;x<W;x++){ r+=f(y*W+x,x,y); I[(y+1)*W1+x+1]=I[y*W1+x+1]+r; } } };
  sum(A,j=>g[j]); const k=Math.max(4,Math.round(W/36));
  sum(S,(j,x,y)=>{ const a=Math.max(0,x-k), b=Math.min(W,x+k+1), c=Math.max(0,y-k), e=Math.min(H,y+k+1), m=(A[e*W1+b]-A[c*W1+b]-A[e*W1+a]+A[c*W1+a])/((b-a)*(e-c)); return Math.max(0,Math.min(1,(m*0.93-g[j])/60)); });
  return {S,W,H,W1}; }
// a rectangle with edges between pixels
const at=(I,x,y)=>{ x=x<0?0:x>I.W?I.W:x; y=y<0?0:y>I.H?I.H:y; const a=x|0, b=y|0, u=x-a, v=y-b, S=I.S, i=b*I.W1+a, r=u?1:0, d=v?I.W1:0; return (S[i]*(1-u)+S[i+r]*u)*(1-v)+(S[i+d]*(1-u)+S[i+d+r]*u)*v; };
const area=(I,x0,y0,x1,y1)=>at(I,x1,y1)-at(I,x0,y1)-at(I,x1,y0)+at(I,x0,y0);
function grid(I,x0,y0,w,h,G){ const P=h/R, q=w/C; for(let r=0;r<R;r++){ const a=y0+(r+.30)*P, b=y0+(r+.80)*P; let m=0, pa=at(I,x0,a), pb=at(I,x0,b); for(let c=0;c<C;c++){ const x=x0+(c+1)*q, na=at(I,x,a), nb=at(I,x,b), v=nb-na-pb+pa; pa=na; pb=nb; G.v[r*C+c]=v; m+=v; } m/=C; let s=0; for(let c=0;c<C;c++){ const z=G.v[r*C+c]-=m; s+=z*z; } G.q[r]=s; } return G; }
function like(G,t){ let d=0, n=0; for(let r=0;r<R;r++){ if(!t.q[r]) continue; n+=G.q[r]; let e=0; for(let i=r*C,k=i+C;i<k;i++) e+=G.v[i]*t.v[i]; d+=e; } return n>0?d/Math.sqrt(n*t.n):0; }
const G0={v:new Float32Array(R*C),q:new Float32Array(R)};
// boxes that hold fifteen even lines: ink in the lines' bodies, little between them
function boxes(I,want){ const {W,H}=I, L=[]; for(let w=0.97*W;w>0.26*W;w*=0.955) for(const a of [1.62,1.70,1.78,1.87]){ const h=w*a, P=h/R; if(h>H*0.99) continue; for(let y=0;y+h<=H+1;y+=P/5) for(let x=0;x+w<=W+1;x+=w/24){ let m=0,e=0,mn=1e9; const lo=P*w*0.3, hi=P*w*0.16;
    for(let r=0;r<R;r++){ const t=y+r*P, q=area(I,x,t+.42*P,x+w,t+.72*P)/lo, z=area(I,x,t-.04*P,x+w,t+.12*P)/hi; m+=q; e+=z; if(q<mn) mn=q; } const s=(m-1.4*e)/R; if(s>0.05) L.push([s*Math.pow(w/W,.15),x,y,w,h]); } }
  L.sort((a,b)=>b[0]-a[0]); const O=[]; for(const b of L){ if(O.some(o=>Math.abs(o[1]-b[1])<b[3]*.03&&Math.abs(o[3]-b[3])<b[3]*.03&&Math.abs(o[2]-b[2])<b[4]/R*.15&&Math.abs(o[4]-b[4])<b[4]*.02)) continue; O.push(b); if(O.length>=want) break; } return O; }
function climb(I,t,b,s){ let st=[.02,.25/R,.03,.03]; let [x,y,w,h]=b; for(let k=0;k<7;k++){ let go=1, n=0; while(go&&n++<6){ go=0; for(let i=0;i<4;i++) for(const d of [-1,1]){ const c=[x,y,w,h]; if(i===0) c[0]+=d*st[0]*w; else if(i===1) c[1]+=d*st[1]*h; else if(i===2){ c[2]*=1+d*st[2]; } else c[3]*=1+d*st[3]; if(c[3]/c[2]<1.5||c[3]/c[2]>2.05) continue; const v=like(grid(I,c[0],c[1],c[2],c[3],G0),t); if(v>s){ s=v; [x,y,w,h]=c; go=1; } } } st=st.map(v=>v*.6); } return {s,b:[x,y,w,h]}; }
function find(D,o){ o=o||{}; const I=ink(D), {W,H}=I; let B=o.box?[]:boxes(I,o.want||90); if(o.box){ const [a,b,c,d]=o.box; B=[[0,a*W,b*H,(c-a)*W,(d-b)*H]]; } const K=o.near?o.near.filter(p=>p>=F&&p<F+N).map(p=>p-F):[...Array(N).keys()], best=new Map();
  for(const [,x,y,w,h] of B){ grid(I,x,y,w,h,G0); const top=[]; for(const k of K){ const s=like(G0,T[k]); if(top.length<3||s>top[2][0]){ top.push([s,k]); top.sort((a,b)=>b[0]-a[0]); top.length=Math.min(3,top.length); } } for(const [s,k] of top){ const e=best.get(k); if(!e||s>e.s) best.set(k,{s,k,b:[x,y,w,h]}); } }
  let L=[...best.values()].sort((a,b)=>b.s-a.s).slice(0,o.box?6:14); for(const e of L){ const r=climb(I,T[e.k],e.b,e.s); e.s0=e.s; e.s=r.s; e.b=r.b; } L.sort((a,b)=>b.s-a.s); const a=L[0]; if(!a) return null; const z=L[1];
  return {p:a.k+F,s:a.s,g:a.s-(z?z.s:0),box:[a.b[0]/W,a.b[1]/H,(a.b[0]+a.b[2])/W,(a.b[1]+a.b[3])/H],two:z&&z.k+F}; }
const API={load,find,_:{ink,boxes,grid,like,climb,get T(){ return T; }}}; if(typeof module!=='undefined') module.exports=API; else root.PageSig=API;
})(typeof self!=='undefined'?self:this);
