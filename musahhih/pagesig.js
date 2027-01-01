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
// places where fifteen even lines stand: ink in the lines' bodies, little between them. First coarsely over the whole paper, then the height and the spacing made exact
function even(I,x,y,w,h){ const P=h/R; let m=0,e=0; for(let r=0;r<R;r++){ const t=y+r*P; m+=Math.min(.3,area(I,x,t+.42*P,x+w,t+.72*P)/(P*w*.3)); e+=Math.min(.3,area(I,x,t-.04*P,x+w,t+.12*P)/(P*w*.16)); } return (m-1.4*e)/R; }
function boxes(I,want){ const {W,H}=I, L=[]; for(let w=0.97*W;w>0.26*W;w*=0.955) for(const a of [1.66,1.74,1.82]){ const h=w*a; if(h>H*0.99) continue; for(let y=0;y+h<=H+1;y+=h/75) for(let x=0;x+w<=W+1;x+=w/12){ const s=even(I,x+w*.06,y,w*.88,h); if(s>0.04) L.push([s,x,y,w,h]); } }
  for(const b of L) b[0]*=Math.pow(b[3]/W,.3); L.sort((a,b)=>b[0]-a[0]); const O=[], near=(a,b)=>Math.abs(a[1]+a[3]/2-b[1]-b[3]/2)<b[3]*.12&&Math.abs(a[4]-b[4])<b[4]*.05&&Math.abs(a[2]-b[2])<b[4]*.03;
  for(let b of L){ if(O.length>=want) break; if(O.some(o=>near(b,o)||near(b,o.from))) continue; const from=b; let [,x,y,w,h]=b, s=even(I,x+w*.06,y,w*.88,h), st=[.008,.02]; for(let k=0;k<5;k++){ let go=1,n=0; while(go&&n++<5){ go=0; for(const [dy,dh] of [[-1,0],[1,0],[0,-1],[0,1],[-1,1],[1,-1]]){ const Y=y+dy*st[0]*h, G=h*(1+dh*st[1]), v=even(I,x+w*.06,Y,w*.88,G); if(v>s){ s=v; y=Y; h=G; go=1; } } } st=st.map(v=>v*.55); } b=[s,x,y,w,h]; b.from=from; if(!O.some(o=>near(b,o))) O.push(b); } return O; }
// every way the text's width can lie on those lines
function spread(I,B){ const O=[]; for(const [,x,y,w,h] of B) { const m=x+w/2; for(let a=1.60;a<1.90;a+=.024){ const v=h/a; for(let c=-.11;c<=.111;c+=.01) O.push([0,m+c*v-v/2,y,v,h]); } } return O; }
function climb(I,t,b,s){ let st=[.02,.25/R,.03,.03]; let [x,y,w,h]=b; for(let k=0;k<7;k++){ let go=1, n=0; while(go&&n++<6){ go=0; for(let i=0;i<4;i++) for(const d of [-1,1]){ const c=[x,y,w,h]; if(i===0) c[0]+=d*st[0]*w; else if(i===1) c[1]+=d*st[1]*h; else if(i===2){ c[2]*=1+d*st[2]; } else c[3]*=1+d*st[3]; if(c[3]/c[2]<1.5||c[3]/c[2]>2.05) continue; const v=like(grid(I,c[0],c[1],c[2],c[3],G0),t); if(v>s){ s=v; [x,y,w,h]=c; go=1; } } } st=st.map(v=>v*.6); } return {s,b:[x,y,w,h]}; }
function find(D,o){ o=o||{}; const I=o.I||ink(D), {W,H}=I; let B=o.box?[]:spread(I,o.B||boxes(I,o.want||10)); if(o.box){ const [a,b,c,d]=o.box; const w=(c-a)*W, h=(d-b)*H; B=[]; for(const u of [-.02,-.01,0,.01,.02]) for(const v of [-.016,0,.016]) B.push([0,a*W+u*w,b*H+v*h,w,h]); } const K=o.near?o.near.filter(p=>p>=F&&p<F+N).map(p=>p-F):[...Array(N).keys()], best=new Map();
  for(const [,x,y,w,h] of B){ grid(I,x,y,w,h,G0); const top=[]; for(const k of K){ const s=like(G0,T[k]); if(top.length<3||s>top[2][0]){ top.push([s,k]); top.sort((a,b)=>b[0]-a[0]); top.length=Math.min(3,top.length); } } for(const [s,k] of top){ const e=best.get(k); if(!e||s>e.s) best.set(k,{s,k,b:[x,y,w,h]}); } }
  let L=[...best.values()].sort((a,b)=>b.s-a.s).slice(0,o.box?6:16); for(const e of L){ const r=climb(I,T[e.k],e.b,like(grid(I,...e.b,G0),T[e.k])); e.s0=e.s; e.s=r.s; e.b=r.b; } L.sort((a,b)=>b.s-a.s); const a=L[0]; if(!a) return null; const z=L[1];
  return {p:a.k+F,s:a.s,g:a.s-(z?z.s:0),box:[a.b[0]/W,a.b[1]/H,(a.b[0]+a.b[2])/W,(a.b[1]+a.b[3])/H],two:z&&z.k+F}; }
// a whole file from a few of its leaves [{i: leaf, D: picture}], all pictures of one size. The mushaf's text stands on the same place of every
// right-hand (left-hand) leaf while the notes round it change, so the lines that stay when the leaves are laid over each other are its lines.
//   file(leaves,{boxes:[places where other files of the printing have it], off: [shifts that something else speaks for], deep: how many leaves may be searched whole})
//     {off: leaf less page, box:[even pages' place, odd pages' place], n: leaves that agree, of: leaves looked at, s: likeness}; off null when it is not known
const OK=r=>r&&(r.s>.34&&r.g>.09||r.s>.29&&r.g>.14);
function file(V,o){ o=o||{}; const A=V.map(v=>({i:v.i,I:ink(v.D),o:v.i%2})), HIT=[], box=[null,null], t0=Date.now();
  const votes=()=>{ const m=new Map(); for(const h of HIT){ const k=h.i-h.r.p, e=m.get(k)||[k,0,0]; e[1]+=h.r.g; e[2]++; m.set(k,e); } return [...m.values()].sort((a,b)=>b[1]-a[1]); };
  const sure=()=>{ const v=votes(), a=v[0]; if(!a) return null; const all=v.reduce((x,e)=>x+e[1],0); return a[1]>.6*all&&(a[2]>=2||(o.off||[]).includes(a[0])||(A.length<3&&a[1]>.2))?a[0]:null; };
  const see=(a,q)=>{ const r=find(null,Object.assign({I:a.I},q)); if(OK(r)){ HIT.push({i:a.i,o:a.o,r}); box[a.o]=box[a.o]||r.box; return 1; } return 0; };
  for(const a of A){ if(sure()!=null) break; const L=box[a.o]?[box[a.o]]:o.boxes||[]; for(const b of L) if(see(a,{box:b})) break; }
  if(sure()==null){ const BX=[0,1].map(q=>{ const g=A.filter(a=>a.o===q); if(!g.length) return []; const S=new Float64Array(g[0].I.S.length); let n=0; for(const a of g) if(a.I.S.length===S.length){ n++; for(let k=0;k<S.length;k++) S[k]+=a.I.S[k]; } for(let k=0;k<S.length;k++) S[k]/=n; return boxes({S,W:g[0].I.W,H:g[0].I.H,W1:g[0].I.W1},6); });
    let left=o.deep||6; for(const q of [0,1,0,1,0,1,0,1,0,1]){ if(sure()!=null||!left) break; const a=A.find(a=>a.o===q&&!a.seen&&!HIT.some(h=>h.i===a.i)); if(!a) continue; a.seen=1; if(box[q]){ if(see(a,{box:box[q]})) continue; } left--; see(a,{B:BX[q]}); } }
  const off=sure(); if(off==null) return {off:null,hits:HIT.map(h=>[h.i,h.r.p,+h.r.s.toFixed(2),+h.r.g.toFixed(2)]),ms:Date.now()-t0};
  // the shift is known: the other leaves are looked at where it says, and each side's place is made exact
  const ok=[[],[]]; let n=0,of=0,ss=0; for(const a of A){ const p=a.i-off; if(p<F||p>=F+N) continue; let r=(HIT.find(h=>h.i===a.i&&h.i-h.r.p===off)||{}).r; if(!r){ const q=ok[p%2].length?ok[p%2][0].box:box[a.o]; r=find(null,q?{I:a.I,box:q,near:[p]}:{I:a.I,near:[p],B:boxes(a.I,8)}); } of++; if(!r||r.s<.2) continue; n++; ss+=r.s; ok[p%2].push(r); }
  const mid=L=>[0,1,2,3].map(k=>{ const v=L.map(r=>r.box[k]).sort((a,b)=>a-b); return +v[v.length>>1].toFixed(4); }); return {off,box:ok.map(L=>L.length?mid(L.filter(r=>r.s>=.3).length?L.filter(r=>r.s>=.3):L):null),n,of,s:+(ss/Math.max(1,n)).toFixed(3),ms:Date.now()-t0}; }
const API={load,find,file,_:{even,ink,boxes,grid,like,climb,get T(){ return T; }}}; if(typeof module!=='undefined') module.exports=API; else root.PageSig=API;
// away from the screen: a message {id, V, o} is answered by {id, r}
if(typeof document==='undefined'&&typeof importScripts!=='undefined'){ const at=new URL('data/pagesig.bin?v=1',root.location.href.replace(/[^/]*$/,'')).href; let L=null; const get=()=>L||(L=fetch(at).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); }).then(b=>load(new Uint8Array(b))).catch(e=>{ L=null; throw e; })); root.onmessage=async e=>{ const {id,V,o}=e.data; try{ await get(); root.postMessage({id,r:file(V,o)}); }catch(x){ root.postMessage({id,err:String(x&&x.message||x)}); } }; }
})(typeof self!=='undefined'?self:this);
