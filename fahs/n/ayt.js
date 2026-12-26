const {fs,R,J,cnt}=require('./base.js');
for(const f of fs.readdirSync(R+'/data/ayt')){ const T=J('data/ayt/'+f); const bad=[]; let nul=0,ord=0;
 for(let s=1;s<=114;s++){const L=T[s]; if(!L){bad.push(s+':none');continue;} if(L.length!==cnt[s]) bad.push(s+':'+L.length+'/'+cnt[s]); let z=-1; L.forEach((x,i)=>{ if(!x) nul++; else {if(x[0]<z-50) ord++; z=x[1]; if(x[1]-x[0]<400) nul++;} }); }
 console.log(f,'bad',bad.join(' '),'nul',nul,'order',ord);}
