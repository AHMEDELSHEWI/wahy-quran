// whose voice: each file against his own (the median of the khatma) and against the other reciters
const fs=require('fs'),P=JSON.parse(fs.readFileSync(process.env.HOME+'/abdm/P.json')); const nm=v=>{ const n=Math.hypot(...v); return v.map(x=>x/n); }, mean=L=>nm(L[0].map((_,i)=>L.reduce((t,v)=>t+v[i],0))), dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0);
const M={}; for(const r of Object.values(P)) if(r.V&&r.V.length) M[r.i]=mean(r.V); const G=Object.keys(M).filter(i=>/^G/.test(i)), C=mean(G.map(i=>M[i])), O=Object.keys(M).filter(i=>/^N/.test(i)); const sc=i=>{ const J=G.filter(j=>j!==i).map(j=>dot(M[i],M[j])).sort((a,b)=>b-a); return [dot(M[i],C),J[Math.floor(J.length/2)]||0]; };
for(const k of 'GFTSHXN'){ const L=Object.keys(M).filter(i=>i[0]===k).map(i=>[i,...sc(i)]).sort((a,b)=>a[1]-b[1]); if(L.length) console.log(k,L.length,'lowest',L.slice(0,8).map(x=>x[0]+' '+x[1].toFixed(2)+'/'+x[2].toFixed(2)).join(', '),'| highest',L.slice(-2).map(x=>x[0]+' '+x[1].toFixed(2)+'/'+x[2].toFixed(2)).join(', ')); }
// one voice figure for each recording, for pick.js
fs.writeFileSync(process.env.HOME+'/abdm/V.json',JSON.stringify(Object.fromEntries(Object.keys(M).map(i=>[i,+sc(i)[0].toFixed(3)]))));
