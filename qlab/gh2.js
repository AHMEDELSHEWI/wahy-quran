'use strict'; globalThis.addEventListener=()=>{}; const J=require('../engine-lab/judge'),{L}=J,E=L.prep(L.engine(L.M+'/engine.js')),D=L.D; const cl=g=>/^ں/.test(g)?'ikhfa':/^۾/.test(g)?'ikhfaM':/^[نم]/.test(g)?'nn':/^[يو]/.test(g)?'idgh':'?'; const out=[];
for(const r of J.load()){ if(!r.v||!r.a) continue; const q=/qdat/.test(r.set),ay=L.idx[r.a],G=E.chunk(ay.p),part=r.g0>0?E.subAyah(ay,r.g0,G.length,G):ay,o=L.unpack(r.v['int8@base']),tm=E.timing(part,o.lp,o.T,o.V,D.vocab); if(!tm||!(tm.pace>0)) continue; const T=q?J.truthOf(E,ay,r.g0,r.truth):[],eg=new Map(T.filter(e=>e.g!=null).map(e=>[e.g,e]));
 const L2=E.timedLengths(part,tm); const oth=L2.filter(t=>t.kind==='ghunnah'&&!t.last).map(t=>t.est);
 for(const t of L2) if(t.kind==='ghunnah'&&!t.last){ let e=eg.get(t.k); out.push({s:q?'qdat':r.set.slice(3,12),c:r.c,h:r.half,t:cl(tm.groups[t.k]),p:tm.pace,d:tm.dur(t.k),dt:tm.durT(t.k),got:e?e.got:null}); } }
require('fs').writeFileSync('/tmp/gh2.json',JSON.stringify(out));
