// windows of sound, cut as the program cuts them while he reads: given to the engine once each, the letters with their times
'use strict'; const SR=16000;
exports.decode=async function(E,run,vocab,x,o={}){ const S=new E.Stream(), out=[]; let p=0,pos=0; const LAP=0.7, W=o.win||8;
  const step=async end=>{ const to=S.end, inp=S.window(Math.max(0,pos-LAP*SR),to), r=await run(inp.data,inp.T), d=E.ctcGreedy(r.lp,r.T,r.V,vocab), G=E.chunk(d.text); const cut=end?1e15:to-0.5*SR; let k=0; const q=[]; for(const g of G){ const t=(inp.t0-inp.lead+2*d.times[k])*160; k+=g.length; if(t>=pos&&t<cut) q.push(g[0]); } out.push([+(pos/SR).toFixed(2),+(Math.min(to,cut)/SR).toFixed(2),q.join('')]); pos=Math.min(to,cut); S.drop(pos-2*SR); };
  while(p<x.length){ const n=Math.min(x.length,p+SR/4); S.push(x.subarray(p,n)); p=n; const have=(S.end-pos)/SR, quiet=S.level(S.end-0.35*SR,S.end)<0.18*S.level(pos,S.end); if(have>=W||have>=3&&quiet) await step(false); }
  S.push(new Float32Array(0.4*SR)); await step(true); return out; };
