// For every place of a tajweed rule: how much the sound supports the usual slip there against the right sound (nats), split by whether the learner really slipped.
'use strict'; const path=require('path'); process.env.RES=path.resolve(process.env.RES||'.'); globalThis.addEventListener=()=>{}; const J=require('../engine-lab/judge'),{L}=J,E=L.prep(L.engine(L.M+'/engine.js')),D=L.D;
const V='َُِ'; const QLQ=/ڇ/;
function slips(g,nx,R){ const o=[],b=g[0],last=g[g.length-1],v=V.includes(last)?last:''; const has=q=>R.some(x=>x[0]===q);
  if(/^ں+$/.test(g)) o.push(['ikhfa','ن'],['ikhfa','ں'],['ikhfa','م']); else if(/^۾+$/.test(g)) o.push(['ikhfaM','م']);
  else if(/^[نم]/.test(g)&&g.length>=4) o.push(['ghunnahN',b+v],['ghunnahN',b+b+v]);
  else if(/^[يو]/.test(b)&&g.length>=3&&v) o.push(['idgham',b+v],['idgham',b+b+v]);
  else if(QLQ.test(g)) o.push(['qalqala',g.replace('ڇ','')]);
  else if(g.length===3&&g[0]===g[1]&&v&&!/[اۥۦ]/.test(b)) o.push(['shadda',b+v]);
  return o; }
const S=(process.env.SET||'qdat'),C=process.env.COND||'clean'; const pos={},neg={};
for(const r of J.load()){ if(!r.v||r.set.indexOf(S)<0||r.c!==C||!r.a) continue; const ay=L.idx[r.a],G=E.chunk(ay.p),part=r.g0>0?E.subAyah(ay,r.g0,G.length,G):ay,o=L.unpack(r.v['int8@base']),tm=E.timing(part,o.lp,o.T,o.V,D.vocab); if(!tm) continue; const T=J.truthOf(E,ay,r.g0,r.truth); const errG=new Map(); for(const e of T) if(e.g!=null) errG.set(e.g,e);
  tm.groups.forEach((g,k)=>{ if(tm.onset(k)<0||tm.pause.has(k)||k===tm.groups.length-1||k===0) return; const al=slips(g,tm.groups[k+1],part.r[k]||[]); if(!al.length) return; let best=-99,h=''; for(const [n,x] of al){ const w=E.weigh({g:k,op:'replace',hg:x,exp:g},tm,o.lp,o.V,o.T,D.vocab); if(w!=null&&w>best){best=w;h=x;} } if(best===-99) return; const n=al[0][0],t=errG.get(k); (t?(pos[n]=pos[n]||[]):(neg[n]=neg[n]||[])).push(+best.toFixed(1)); }); }
const q=(v,p)=>v.length?v[Math.min(v.length-1,Math.floor(p*v.length))]:'-'; for(const n of new Set([...Object.keys(pos),...Object.keys(neg)])){ const p=(pos[n]||[]).sort((a,b)=>a-b),z=(neg[n]||[]).sort((a,b)=>a-b); console.log(n.padEnd(9),'slip n',p.length,'p10..90',[.1,.25,.5,.75,.9].map(x=>q(p,x)).join(' '),'| right n',z.length,'p50..99',[.5,.75,.9,.95,.98,.99].map(x=>q(z,x)).join(' '),'|',[-6,-4,-2,0,2,4].map(t=>t+': '+(100*p.filter(x=>x>t).length/(p.length||1)).toFixed(0)+'/'+(100*z.filter(x=>x>t).length/(z.length||1)).toFixed(1)).join('  ')); }
