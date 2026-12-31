// look.mjs : first look at what was heard: voice scores and loudness of pauses, by kind
import fs from 'fs'; import os from 'os'; const H=os.homedir()+'/minsh/', L=JSON.parse(fs.readFileSync(H+'meta/list.json')), R=new Map(); for(let s=0;s<8;s++) try{ for(const l of fs.readFileSync(H+'h'+s+'/h.jsonl','utf8').split('\n')) if(l){ try{ const o=JSON.parse(l); R.set(o.i,o); }catch(e){} } }catch(e){}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), mean=E=>{ const v=E[0].map((_,i)=>E.reduce((s,e)=>s+e[i],0)/E.length), n=Math.sqrt(dot(v,v)); return v.map(x=>x/n); };
const ref=k=>L.filter(x=>x.i.startsWith('MIN_'+k)).flatMap(x=>R.get(x.i)?.e||[]); const C=['r1','r2','r4'].map(k=>ref(k)).map(e=>e.length?mean(e):null), all=mean(['r1','r2','r4'].flatMap(ref));
const sc=o=>{ if(!o?.e?.length) return null; const m=mean(o.e); return [dot(m,all),...C.map(c=>c?dot(m,c):0)].map(x=>+x.toFixed(2)); };
console.log('heard',R.size,'of',L.length,'errors',[...R.values()].filter(o=>o.err).length); for(const x of L.filter(x=>x.k==='ref'||x.k==='neg')) console.log(x.i,JSON.stringify(sc(R.get(x.i))),(x.p||'').slice(-60));
for(const k of ['haf','izh','shu']){ const v=L.filter(x=>x.k===k).map(x=>sc(R.get(x.i))?.[0]).filter(x=>x!=null).sort((a,b)=>a-b); console.log(k,v.length,[0,.02,.05,.1,.25,.5,.75,1].map(p=>v[Math.min(v.length-1,Math.floor(p*v.length))])); }
export {L,R,sc,all,mean,dot};
