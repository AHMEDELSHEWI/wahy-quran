// the recordings to hear -> list.json
const fs=require('fs'),O=JSON.parse(fs.readFileSync(process.env.HOME+'/abdm/meta/files.json')),L=[],seen=new Map();
const K={G:'002_20220921_202209',F:'mahmoud-abdel-malek',T:'tlawat-dr_m-abd-almalk',S:'004s0425_202104',H:'TheHolyQuran_SheikhMahmoudAbdulMalik'};
const TN={swra_albkra_:2,swra_almaeada:5,swra_alnsaa:4,swra_alan3am:6}; 
const u=(it,f)=>'https://archive.org/download/'+it+'/'+f.split('/').map(encodeURIComponent).join('/');
const add=(i,k,s,it,f)=>{ const key=f[1]+'|'+f[2]; if(f[2]<15||seen.has(key)) return; seen.set(key,i); L.push({i,k,s,it,f:f[0],u:u(it,f[0]),b:f[1],d:f[2]}); };
for(const k in K) for(const f of O[K[k]].f.filter(f=>f[4]==='original')){ const m=/^(\d{1,3})([AB]?)\b/.exec(f[0]); const s=m?[+m[1]]:0; let S=s; if(k==='G'&&s){ if(s[0]===58) S=[58,59,60,61,62,63,64,65,66]; if(s[0]===67) S=[67,68,69,70,71,72,73,74,75,76,77]; if(s[0]===78) S=Array.from({length:37},(_,i)=>78+i); if(s[0]===100) S=0; }
  if(k==='T'){ const n=f[0].replace('.mp3',''); S=TN[n]?[TN[n]]:null; if(!S) continue; } add(k+(m?m[1]+m[2]:L.length),k,S,K[k],f); }
for(const id of ['abdo_188','abdo_181','abdo_482','abdo_522','abdo_627','Unknown2016.07.0213.31']) O[id].f.filter(f=>f[4]==='original').forEach((f,i)=>add('X'+id.slice(-3)+'_'+i,'X',0,id,f));
for(const id of ['mohm_24387_yahoo_069']) O[id].f.filter(f=>f[4]==='original').slice(0,3).forEach((f,i)=>add('NOMAR'+i,'N',0,id,f));
// the same performance in another copy is heard once
for(let i=L.length-1;i>=0;i--){ const x=L[i]; if((x.k==='H'||x.k==='T')&&L.some(y=>y.k==='F'&&String(y.s)===String(x.s)&&Math.abs(y.d-x.d)<=1)) L.splice(i,1); }
for(const [n,p] of [['HUSARY','mahmoud-husary/r1/'],['SUFI','abdulrasheed-sufi/r1/'],['SALTANI','muftah-saltani/r2/'],['MAZROUEI','yasser-mazrouei/r1/'],['SHEIMY','mahmoud-sheimy/r1/']]) for(const s of ['036','067']) L.push({i:'N'+n+s,k:'N',s:[+s],u:'https://cdn.mp3quran.net/audio/'+p+s+'.mp3',d:600,max:600});
fs.writeFileSync('list.json',JSON.stringify(L)); console.log(L.length,Math.round(L.reduce((t,x)=>t+x.d,0)/3600)+'h'); for(const k of 'GFTSHXN') console.log(k,L.filter(x=>x.k===k).map(x=>x.i+':'+x.d).join(' '));
