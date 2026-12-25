// detection off, then on again within five minutes; a riwaya changed in the middle; mistakes told; a page read in two goes
(async()=>{ const [w,h]=[+process.argv[2],+process.argv[3]]; const X=await require('./h.js')('n2',w,h,8101), {J,log,click,txt,shot,boot,sleep,until,HELP}=X; const shut=()=>J('document.querySelectorAll("dialog[open]").forEach(d=>d.close())'); X.run(async()=>{
 await boot(); await J('localStorage.clear()'); await boot(); await J(HELP);
 const det=v=>J(`(()=>{ const c=document.getElementById('fbDet'); c.checked=${v}; c.onchange(); return 1; })()`);
 await det(false); await J(`recite([['2:6',mkE('2:6',[1])]])`); await det(true); await J(`(()=>{ SESS=Date.now()+Math.random(); for(const [k,E] of [['2:7',mkE('2:7',[2])],['2:8',[]]]){ sawAll(idx[k]); show(idx[k],E,null,true); } Nat.open(); return 1; })()`); await sleep(500); log('off then on, one red now: ',await txt('#natD .npc'),'|',(await txt('#natD')||'').slice(0,200)); await shot('nd1'); await shut();
 await J('Nat.clear()'); await det(false); await J(`recite([['2:6',mkE('2:6',[1])]])`); await det(true); await J(`(()=>{ SESS=Date.now()+Math.random(); for(const [k,E] of [['2:7',[]],['2:8',[]]]){ sawAll(idx[k]); show(idx[k],E,null,true); } Nat.open(); return 1; })()`); await sleep(500); log('off then on, clean now: ',(await txt('#natD .nfn')||'').slice(0,240)); await shot('nd2'); await shut();
 // the riwaya set to the same one keeps the marks
 await J('Nat.clear()'); await J(`recite([['2:7',mkE('2:7',[2])]])`); await J(`Riw.set('hafs')`); log('same riwaya: marks kept',await J('Object.keys(lastErrs).length'));
 // Ask and Say
 await J(`(()=>{ Say('جملة للتجربة'); return 1; })()`); await sleep(300); log('toast',await txt('#adwToast'));
 // a full store: a mark after the first notice
 // two copies of zero, the first a week old
 await J(`(()=>{ const old=Date.now()-8*864e5; localStorage.setItem('mus.zero',JSON.stringify([{t:old,n:3,v:{'mus.log':'{}'}}])); return 1; })()`); log('old copy only: kept',await J('Zero.kept()'),'left',await J(`localStorage.getItem('mus.zero')`));
 await J(`(()=>{ localStorage.setItem('mus.zero',JSON.stringify({t:Date.now()-1000,n:2,v:{'mus.log':localStorage.getItem('mus.log')||'{}'}})); return 1; })()`); log('single old-form copy: kept',await J('!!Zero.kept()'));
 // hidden page percentages: read in two halves
 await J(`(()=>{ localStorage.removeItem('mus.pscore'); return 1; })()`); await J(`(()=>{ const A=ayahsOfPage(10).filter(a=>a.s>0); const h=A.length>>1; clearMarks(false); Nat.clear(); SESS=Date.now()+Math.random(); for(const a of A.slice(0,h)){ sawAll(a); show(a,[],null,true); } PScore.finish(10); SESS=Date.now()+Math.random(); clearMarks(false); for(const a of A.slice(h)){ sawAll(a); show(a,[],null,true); } PScore.finish(10); return 1; })()`); log('page 10 in two halves',await J('JSON.stringify(PScore.all())'));
 // whole page, number against the page's words
 log('words of a page counted alike on all pages: bad',await J(`(()=>{ const bad=[]; for(let p=1;p<=604;p++){ const A=ayahsOfPage(p).filter(a=>a.s>0); clearMarks(false,true); for(const a of A) sawAll(a); for(const a of A){ lastErrs[a.s+':'+a.a]=[]; doneUpto[a.s+':'+a.a]=a.u.length; } const st=pageStat(p); const W=A.reduce((n,a)=>n+a.u.split(' ').length,0); if(st.n!==W) bad.push([p,st.n,W]); } return JSON.stringify([bad.length,bad.slice(0,8)]); })()`));
 log('rows Warsh 1:1,1:2,1:7,2:1,2:2,2:255',await J(`Promise.all([[1,1],[1,2],[1,7],[2,1],[2,2],[2,255]].map(([s,a])=>Cmp.rows('warsh',s,a))).then(JSON.stringify)`));
}); })();
