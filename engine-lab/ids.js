// Lists the sheikh's free lessons on way2allah.com: titles, dates and the public file addresses. Nothing is copied but the list.
'use strict'; const fs=require('fs'); const B='https://way2allah.com', sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u,opt){ let e; for(let i=0;i<5;i++){ try{ const r=await fetch(u,opt); if(r.status===429||r.status>=500) throw new Error(r.status+''); return r; }catch(x){ e=x; await sleep(4000*(i+1)); } } throw e; }
const txt=async u=>{ await sleep(300); const r=await get(u); if(!r.ok) throw new Error(r.status+' '+u); return r.text(); };
const dec=s=>s.replace(/<[^>]*>/g,' ').replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,h)=>String.fromCodePoint(+h)).replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const links=(h,k)=>{ const o={}; for(const m of h.matchAll(/<a\b[^>]*href="([^"]*khotab-(series|item|group|mirror)-([\d-]+)\.htm)[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) if(m[2]===k){ const t=dec(m[4]); if(!o[m[3]]||t.length>o[m[3]].length) o[m[3]]=t; } return o; };
(async()=>{ const log=(...a)=>console.log(...a); const root=await txt(B+'/khotab-video-199.htm'); fs.writeFileSync('out/root.html',root);
  const main=h=>{ const i=h.search(/اخترنا لك|الأكثر تحميلا/); return i>0?h.slice(0,i):h; };
  const S={}, I={}; const add=(id,t,s)=>{ I[id]=I[id]||{t:'',s:[]}; if(t&&t.length>I[id].t.length&&!/^استماع/.test(t)) I[id].t=t; if(s&&!I[id].s.includes(s)) I[id].s.push(s); };
  const G=links(root,'group'); Object.assign(S,links(root,'series')); for(const [i,t] of Object.entries(links(main(root),'item'))) add(i,t);
  for(const g in G){ const h=main(await txt(B+'/khotab-group-'+g+'.htm')); Object.assign(S,links(h,'series')); for(const [i,t] of Object.entries(links(h,'item'))) add(i,t,'g'+g); }
  log('groups',Object.keys(G).length,'series',Object.keys(S).length,'items',Object.keys(I).length);
  for(const s in S){ const h0=await txt(B+'/khotab-series-'+s+'.htm'); if(s==='9595') fs.writeFileSync('out/series.html',h0); const h=main(h0); const L=links(h,'item'); for(const i in L) add(i,L[i],s); const tt=/<title>([\s\S]*?)<\/title>/.exec(h0); S[s]={t:dec(tt?tt[1]:''),n:Object.keys(L).length,pages:[...new Set([...h0.matchAll(/khotab-series-\d+[^"]*page[^"]*/g)].map(m=>m[0]))]}; log(s,JSON.stringify(S[s])); }
  const ids=Object.keys(I); log('all items',ids.length); let n=0;
  const one=async i=>{ try{ const h=await txt(B+'/khotab-item-'+i+'.htm'); if(!n) fs.writeFileSync('out/item.html',h); const x=I[i]; x.title=dec((/<title>([\s\S]*?)<\/title>/.exec(h)||[])[1]||''); x.dur=(/\b(\d{2}:\d{2}:\d{2})\b/.exec(main(h))||[])[1]; x.m=[];
      for(const m of h.matchAll(/khotab-mirror-(\d+-\d+)\.htm/g)) if(m[1].startsWith(i+'-')&&!x.m.some(q=>q.k===m[1])) { const c=dec(h.slice(Math.max(0,m.index-900),m.index)).slice(-160); x.m.push({k:m[1],c}); }
      for(const q of x.m){ await sleep(300); const r=await get(B+'/khotab-mirror-'+q.k+'.htm',{redirect:'manual'}); q.st=r.status; q.u=r.headers.get('location')||''; q.ct=r.headers.get('content-type'); try{ await r.body?.cancel(); }catch{} }
    }catch(e){ I[i].err=e.message; } if(++n%50===0) log(n,JSON.stringify(I[i]).slice(0,600)); };
  fs.writeFileSync('out/list.json',JSON.stringify({S,G,I},null,0)); for(const i of ids.slice(0,2)){ const t=Date.now(); await one(i); log(i,Date.now()-t,'ms',JSON.stringify(I[i])); } fs.writeFileSync('out/list.json',JSON.stringify({S,G,I},null,0)); log('done'); })().catch(e=>console.log('ERR',e.stack)).finally(()=>process.exit(0));
