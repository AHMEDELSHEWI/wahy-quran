// as lib2, with the sound drawn out in time (st): the mel frames are stretched, the pitch stays
'use strict'; const SR=16000, NM=80;
const wide=(d,T,st)=>{ if(st===1) return [d,T]; const N=Math.min(3000,Math.floor(T*st/2)*2), M=d.length/T, o=new Float32Array(M*N); for(let t=0;t<N;t++){ const x=Math.min(T-1,t/st), a=x|0, b=Math.min(T-1,a+1), f=x-a; for(let m=0;m<M;m++) o[m*N+t]=d[m*T+a]*(1-f)+d[m*T+b]*f; } return [o,N]; };
exports.wide=wide;
exports.decode=async function(E,run,vocab,x,o={}){ const S=new E.Stream(), out=[], ST=o.st||[1]; let p=0,pos=0; const LAP=0.7, W=o.win||8;
  const step=async end=>{ const to=S.end, inp=S.window(Math.max(0,pos-LAP*SR),to), cut=end?1e15:to-0.5*SR, R=[]; for(const st of ST){ const [dd,TT]=wide(inp.data,inp.T,st), r=await run(dd,TT), d=E.ctcGreedy(r.lp,r.T,r.V,vocab), G=E.chunk(d.text); let k=0; const q=[]; for(const g of G){ const t=(inp.t0-inp.lead+2*d.times[k]/st)*160; k+=g.length; if(t>=pos&&t<cut) q.push(g[0]); } R.push(q.join('')); } out.push([+(pos/SR).toFixed(2),+(Math.min(to,cut)/SR).toFixed(2),...R]); pos=Math.min(to,cut); S.drop(pos-2*SR); };
  while(p<x.length){ const n=Math.min(x.length,p+SR/4); S.push(x.subarray(p,n)); p=n; const have=(S.end-pos)/SR, quiet=S.level(S.end-0.35*SR,S.end)<0.18*S.level(pos,S.end); if(have>=W||have>=3&&quiet) await step(false); }
  S.push(new Float32Array(0.4*SR)); await step(true); return out; };
