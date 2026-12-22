'use strict'; const J=require('./judge'),{L}=J,E=L.prep(L.engine(L.M+'/engine.js')),out=[];
for(const r of J.load()){ if(!r.v||!r.a) continue; const ay=L.idx[r.a],G0=E.chunk(ay.p),part=r.g0?E.subAyah(ay,r.g0,G0.length,G0):ay,W=J.words(ay),T=J.truthOf(E,ay,r.g0,r.truth),V=L.D.vocab;
  const O={}; for(const [k,p] of Object.entries(r.v)){ const o=L.unpack(p); O[k]={o,tm:E.timing(part,o.lp,o.T,o.V,V),d:E.ctcGreedy(o.lp,o.T,o.V,V)}; }
  const b=O['int8@base']; if(!b.tm) continue; let errs=E.explain(part,b.d.text,b.d.probs); errs=E.joinForms(part,E.dropStopForms(part,errs,b.tm)); const Z=E.verify(part,errs.map(e=>({...e})),b.o.lp,b.o.T,b.o.V,V); const lo=part.m[0];
  const oth={}; for(const k in O) oth[k]=E.explain(part,O[k].d.text,O[k].d.probs);
  for(const e of errs){ if(e.kind==='insert'&&(e.uth[0]<=lo||e.uth[0]>=ay.u.length-1)) continue; const w=J.wix(W,e),t=T.filter(z=>J.wix(W,z)===w),same=t.find(z=>z.g===e.g&&J.cls(z)===J.cls(e)); const f=Z.find(z=>z.g===e.g&&z.kind===e.kind&&z.op===e.op); let c0=1; const g=b.tm.gStart; if(e.op!=='insert') for(let j=g[e.g];j<g[e.g+1];j++) c0=Math.min(c0,b.tm.A.conf[j]);
    const llr={},hear={}; for(const k in O){ llr[k]=O[k].tm?E.weigh(e,O[k].tm,O[k].o.lp,O[k].o.V,O[k].o.T,V):null; const m=oth[k].find(z=>z.g===e.g&&z.op===e.op); hear[k]=m?(m.hg===e.hg?2:1):0; }
    out.push({set:r.set,c:r.c,key:r.key,half:r.half,w,k:e.kind,cl:J.cls(e),op:e.op,exp:e.exp,got:e.got,word:ay.u.slice(...W[w]),lab:r.truth==null?0:same?2:t.length?1:0,c0,conf:e.conf??1,q:Z.quality,old:f?f.sev:'-',llr,hear}); } }
L.fs.writeFileSync(__dirname+'/results/feats.json',JSON.stringify(out)); console.log(out.length);
