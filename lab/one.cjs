const L=require('./lib.cjs'),{M,D,idx,model,engine,prep,pcm}=L; const [,,k]=process.argv.map(Number);
const B='https://storage.cms.itqan.dev/media/uploads/assets/', u=(a,s)=>B+a+'/recitations/'+L.p3(s)+'.mp3';
const lcs=(a,b)=>{ let p=new Uint16Array(b.length+1); for(const x of a){ const n=new Uint16Array(b.length+1); for(let j=0;j<b.length;j++) n[j+1]=x===b[j]?p[j]+1:Math.max(p[j+1],n[j]); p=n; } return p[b.length]; };
(async()=>{ const E=prep(engine(M+'/engine.js')), run=await model('int8'); const hear=async(f,a,b)=>{ const x=pcm(f,a,b), o=await E.inferLong(x,run), g=E.ctcGreedy(o.lp,o.T,o.V,D.vocab); return [...g.text].join(''); };
 if(k===0) for(const [a,s,f,t] of [[24,1,0,50],[25,1,0,50],[24,96,0,60],[25,96,0,60],[24,10,60,110],[25,10,60,110],[24,107,0,40],[33,1,0,55],[30,1,0,45],[24,112,0,30],[25,112,0,30]]) console.log('H',a,s,await hear(u(a,s),f,t).catch(e=>'ERR '+e.message));
 const first=Array.from({length:114},(_,i)=>{ let t=''; for(let a=1;a<4&&t.length<70;a++) t+=idx[(i+1)+':'+a]?idx[(i+1)+':'+a].p.replace(/ /g,''):''; return t.slice(0,70); }), bas=idx['1:1'].p.replace(/ /g,'');
 for(let s=1+k;s<=114;s+=4){ const h=await hear(u(25,s),0,20).catch(e=>'ERR '+e.message); let z=s===1||s===9?h:h.slice(Math.floor(bas.length*.75)); const R=first.map((t,i)=>[lcs(z.slice(0,70),t)/Math.min(70,z.length,t.length),i+1]).sort((a,b)=>b[0]-a[0]); console.log('S',s,R[0][1]===s?'ok':'?? '+R.slice(0,3).map(r=>r[1]+':'+r[0].toFixed(2)).join(' '),R[0][0].toFixed(2),R[0][1]===s?'':h.slice(0,90)); }
})().catch(e=>console.log('FATAL',e.stack)).finally(()=>process.exit(0));
