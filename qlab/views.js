'use strict'; globalThis.addEventListener=()=>{}; const J=require('../engine-lab/judge'),{L}=J,E=L.prep(L.engine(L.M+'/engine.js')),D=L.D; const S={};
const near=(e,X)=>X.some(z=>z.uth&&z.uth[0]<=e.uth[1]+1&&z.uth[1]>=e.uth[0]-1);
for(const r of J.load()){ if(!r.v||!/qdat/.test(r.set)) continue; const ay=L.idx[r.a],T=J.truthOf(E,ay,r.g0,r.truth),V={}; for(const k of ['int8@base','int8@x0.93','int8@x1.08']){ const o=L.unpack(r.v[k]); V[k]=(E.recheck(ay,r.g0,o.lp,o.T,o.V,D.vocab)||[]).filter(e=>e.uth); }
 const A=V['int8@base'],B=V['int8@x0.93'],C=V['int8@x1.08']; const down=(X,t)=>X.map(e=>e.sev==='red'&&!t(e)?{...e,sev:'yellow'}:e);
 const M={base:A,'agree .93':down(A,e=>near(e,B)),'agree 1.08':down(A,e=>near(e,C)),'agree both':down(A,e=>near(e,B)&&near(e,C)),'agree either':down(A,e=>near(e,B)||near(e,C)),
  'agree .93 +add':down(A,e=>near(e,B)).concat(B.filter(e=>!near(e,A)&&near(e,C)).map(e=>({...e,sev:'yellow'})))};
 M['drop none .93']=A.filter(e=>near(e,B)||near(e,C)||e.byTime).map(e=>e.sev==='red'&&!near(e,B)?{...e,sev:'yellow'}:e);
 for(const m in M){ const n=m+' ['+r.c+']'; J.score(S[n]=S[n]||J.fresh(),ay,r.g0,M[m],T,E); } }
for(const n of Object.keys(S).sort((a,b)=>a.split('[')[1]<b.split('[')[1]?-1:1)) console.log(J.line(n,S[n]));
