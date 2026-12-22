// the same sessions in two result folders, side by side
const fs=require('fs');const rd=d=>fs.readdirSync(d).filter(f=>/^live-.*jsonl$/.test(f)).flatMap(f=>fs.readFileSync(d+'/'+f,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch(e){return {}}})).filter(r=>r.sess&&(r.en==='new'||!process.argv[4]));
const A=rd(process.argv[2]).filter(r=>r.en==='new'),B=rd(process.argv[3]).filter(r=>r.en==='new'),k=r=>r.sess+'|'+r.c+'|'+r.op,M=new Map(A.map(r=>[k(r),r]));const S=(r)=>{const red=r.done.reduce((z,d)=>z+d[2].filter(e=>e[0]==='r').length,0);const v=r.del.slice().sort((a,b)=>a-b);return [new Set(r.done.map(d=>d[0])).size+'/'+r.n,'lost',r.loc.filter(l=>l[0]==='lost').length,'red',red,'p90',v[Math.floor(.9*(v.length-1))]].join(' ')};
let n=0;const T=[[0,0,0,0,0],[0,0,0,0,0]];const add=(t,r)=>{t[0]+=new Set(r.done.map(d=>d[0])).size;t[1]+=r.n;t[2]+=r.loc.filter(l=>l[0]==='lost').length;t[3]+=r.done.reduce((z,d)=>z+d[2].filter(e=>e[0]==='r').length,0);t[4]+=r.words};
for(const b of B){const a=M.get(k(b));if(!a)continue;n++;add(T[0],a);add(T[1],b);console.log(k(b).slice(3).padEnd(58),S(a).padEnd(34),'=>',S(b));}
console.log(n,'sessions: done/of, lost, red, words',T.map(t=>t.join(' ')).join('  =>  '));
if(process.env.LOST)for(const b of B)for(const l of b.loc)if(l[0]==='lost')console.log(k(b).slice(3),l[1],l[2]);
