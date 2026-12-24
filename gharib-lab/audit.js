// a sample of the word-meaning questions as the quiz makes them, to be read by eye; and the number of words of every surah
const {serve,chrome,sleep}=require('./cdp.js'), fs=require('fs');
(async()=>{ await serve(process.cwd(),8099); const C=await chrome({port:9401}); await C.go('http://127.0.0.1:8099/musahhih/?page=562&noeng=1'); console.log('ready',await C.until('window.MushafCtx&&MushafCtx.ayat&&MushafCtx.ayat().length&&window.Gharib',120000));
  const r=await C.js(`(async()=>{ const t0=performance.now(); await Gharib.load(); const t1=performance.now(); const by={}; for(const x of MushafCtx.ayat()) if(x.s>0) (by[x.s]=by[x.s]||[]).push(x);
    const W={}; for(let s=1;s<=114;s++){ const out=[],seen=new Set(); by[s].forEach(x=>Gharib.toAsk(s+':'+x.a,x.u).forEach(e=>{ const k=Gharib.norm(e.t); if(!k||seen.has(k)) return; seen.add(k); out.push({s,a:x.a,t:e.t,t0:e.t0,m:e.m,b:e.b}); })); W[s]=out; }
    const t2=performance.now(); const near=n=>{ const L=[W[n]]; for(let k=1;k<=3;k++){ const P=[]; for(const x of [n-k,n+k]) if(x>=1&&x<=114) P.push(...W[x]); L.push(P); } return L; };
    const OFF=.8, S={2:40,3:18,7:18,12:14,18:16,24:12,36:14,55:12,56:12,67:8,73:8,78:10,79:8,86:6,93:4,100:5,105:3,108:2,110:2,111:3,112:2,113:4,114:3,1:5,20:10,33:10,47:8,68:8}; const Q=[]; let few=0,tot=0;
    for(let s=1;s<=114;s++) for(const w of W[s]){ tot++; if(Gharib.wrong(w,near(s)).length<3) few++; if(tot%50===0) await new Promise(r=>setTimeout(r)); }
    for(const s of Object.keys(S)){ const L=W[s], n=Math.min(S[s],L.length); for(let i=0;i<n;i++){ const w=L[Math.floor((i+OFF)*L.length/n)]; Q.push([w.s+':'+w.a,w.t,w.m,...Gharib.wrong(w,near(+s)).map(x=>x.m)]); } }
    return {load:t1-t0,words:t2-t1,n:Object.keys(W).map(s=>W[s].length),len:Object.keys(W).map(s=>JSON.stringify(W[s].map(w=>w.a+':'+Gharib.norm(w.t))).length).reduce((a,b)=>a+b),max:Math.max(...Object.values(W).flat().map(w=>w.m.length)),tot,few,Q}; })()`,600000);
  fs.writeFileSync('out/q.txt',r.Q.map(q=>q.join(' | ')).join('\n')); delete r.Q; console.log(JSON.stringify(r)); console.log(C.logs.slice(0,5).join('\n')); process.exit(0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
