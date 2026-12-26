// the ayah times found by the listening model: does each ayah's length suit its words? per surah the correlation, and per ayah the ratio to its surah's median, against the same with a shift of one
const {fs,R,J,d}=require('./base.js'); const L={}; for(const a of d.ayat) if(a.s>0) (L[a.s]=L[a.s]||[])[a.a-1]=a.p.length;
const cor=(x,y)=>{const n=x.length,mx=x.reduce((a,b)=>a+b)/n,my=y.reduce((a,b)=>a+b)/n;let a=0,b=0,c=0;for(let i=0;i<n;i++){a+=(x[i]-mx)*(y[i]-my);b+=(x[i]-mx)**2;c+=(y[i]-my)**2;}return a/Math.sqrt(b*c)};
for(const f of fs.readdirSync(R+'/data/ayt')){ const T=J('data/ayt/'+f); const low=[],odd=[]; let nn=0;
 for(let s=1;s<=114;s++){ if(!T[s]) continue; const I=T[s].map((t,i)=>t?i:-1).filter(i=>i>=0), x=I.map(i=>L[s][i]), y=I.map(i=>T[s][i][1]-T[s][i][0]); T[s].forEach((t,i)=>{if(!t){nn++;}});
  if(I.length>5){const c=cor(x,y); if(c<0.9) low.push(s+':'+c.toFixed(2)); const rt=I.map((i,j)=>y[j]/(x[j]+3)), m=[...rt].sort((a,b)=>a-b)[rt.length>>1]; I.forEach((i,j)=>{ const q=rt[j]/m; if(q<0.5||q>2.2) odd.push(s+':'+(i+1)+' '+q.toFixed(1)); }); } }
 console.log(f,'null',nn,'low',low.join(' '),'\n  odd',odd.length,odd.slice(0,40).join(', ')); }
