const Q=(process.argv[2]||'').split('|');
const run=t=>{ const {core,H}=require('./env-'+t+'.js'), A=i=>H.ayat[i].s+':'+H.ayat[i].a; return Q.map(q=>{ try{ const R=core.parse(q,{s:2,i:7}); return R.kind+(R.lost?' LOST':'')+(R.badA?' badA':'')+' w='+R.w+' rd='+(R.rd||[]).map(x=>x[0])+' at='+R.at.slice(0,3).map(o=>A(o[0]))+' n'+R.at.length+' s'+R.s+(R.rule?' rule:'+R.rule[0]:''); }catch(e){ return 'ERR '+e.message; } }); };
const o=run('new'), n=run('fix'); Q.forEach((q,i)=>console.log(o[i]===n[i]?'= '+q+' | '+n[i]:'≠ '+q+'\n     new '+o[i]+'\n     FIX '+n[i]));
