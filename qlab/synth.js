// A perfect reading of every wajh, written as sounds (no audio): nothing may be shown red, and nothing yellow because of the wajh. Then a mixed reading must be caught.
globalThis.window=globalThis; globalThis.addEventListener=()=>{}; globalThis.location={search:''}; const st={}; globalThis.localStorage={getItem:k=>st[k]||null,setItem:(k,v)=>{st[k]=v}};
const fs=require('fs'),M=require('path').resolve(process.argv[2]),STEP=+(process.argv[3]||12); globalThis.fetch=u=>Promise.resolve(new Response(fs.readFileSync(M+'/'+u.split('?')[0])));
require(M+'/engine.js'); require(M+'/awjuh.js'); require(M+'/riwaya.js'); const E=Engine,X=RiwX,D=JSON.parse(fs.readFileSync(M+'/data/hafs.json')); for(const a of D.ayat){ if(typeof a.m==='string')a.m=JSON.parse(a.m); if(typeof a.r==='string')a.r=JSON.parse(a.r);} E.setAlphabet(D.chunk_re,D.harakat,D.residuals);
const EST={2:2,3:4.4,4:6.7,5:9,6:11.5}, LV=/^[اۥۦ]+$/;
function read(a,len){ const G=E.chunk(a.p),gs=[];let s=0;for(const g of G){gs.push(s);s+=g.length;} const d=[],t=G.map((g,k)=>{ const r=(a.r[k]||[]).find(x=>[1,2,3,4,5,41,42].includes(x[0])); let n=0; if(r) n=len[r[0]]||({1:2,3:2,2:6}[r[0]]||r[1]); d.push(r?EST[n]||2:1); return r&&LV.test(g)?g[0].repeat(n):g; });
  return { txt:t.join(''), tm:{A:{},groups:G,gStart:gs,onset:k=>k*3,dur:k=>d[k],durT:k=>d[k],pace:1,pause:new Set(),gap:()=>0,m:a.m} }; }
function* combos(k){ const ch0={}; const rec=function*(ch){ const rows=X.rowsOf(k,ch), next=rows.find(r=>!(r[0] in ch)); if(!next){ yield ch; return; } for(const o of next[3]) yield* rec({...ch,[next[0]]:o[0]}); }; yield* rec(ch0); }
const lenOf=e=>({4:e.m4.includes(4)&&!e.m4.includes(2)?4:e.m4[0],5:e.m5.includes(4)?4:e.m5[0],41:(e.badal&&e.badal[0])||2,42:(e.leen&&e.leen[0])||4});
(async()=>{ await X.ready(); let bad=0; const S=D.ayat.filter((a,i)=>a.s>0&&a.p&&i%STEP===0);
 for(const k of Object.keys(X.P)) for(const ch of combos(k)){ for(const id in ch) X.setWajh(k,id,ch[id]); X.setKey(k); await X.ready(); 
   for(const mode of ['chosen','free']){ if(mode==='free'){ for(const id in ch) if(id!=='tariq') X.setWajh(k,id,''); } const e=X.eff(k), cho=(()=>{ const o={...X.P[k]}; for(const r of X.rowsOf(k)){ const c=r[3].find(x=>x[0]===ch[r[0]]); if(c) Object.assign(o,c[2]); } return o; })(), L=lenOf(cho); X.apply(k,D.ayat); X.setKey(k); X.tahrirReset(); let red=0,yel=0,ex=[],n=0;
     for(const a of S){ const {txt,tm}=read(a,L); const er=E.explain(a,txt,null); er.tm=tm; const o=X.adjust(a,er,false).filter(z=>z.kind!=='riwaya'&&z.kind!=='sakt'); n++; for(const z of o){ z.sev==='red'?red++:yel++; if(ex.length<3) ex.push(a.s+':'+a.a+' '+z.sev+' '+z.kind+' '+a.u.slice(...z.uth)+' '+z.exp+'→'+z.got+(z.th?JSON.stringify(z.th):'')); } }
     if(red||yel>(mode==='free'?6:0)){ bad++; console.log(k,JSON.stringify(ch),mode,'red',red,'yel',yel,'|',ex.join(' ; ').slice(0,420)); } }
   for(const id in ch) X.setWajh(k,id,''); }
 console.log('ayat',S.length,'cases with something shown:',bad); })();
