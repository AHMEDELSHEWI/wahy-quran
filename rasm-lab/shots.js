// node rasm-lab/shots.js ROOT NAME FILTER
const {serve,chrome,sleep}=require('./cdp.js'),fs=require('fs'),path=require('path');
const [,,root,name,flt]=process.argv; const RE=flt?new RegExp(flt):/./;
const AUD=fs.readFileSync(__dirname+'/audit.js','utf8'), S=require('./screens.js');
(async()=>{ fs.mkdirSync('out',{recursive:true}); await serve(root,8097); const C=await chrome({w:+(process.env.W||384),h:+(process.env.H||785),dpr:2}), B='http://127.0.0.1:8097/musahhih/';
 const RES={}; let first=1; const T0=Date.now();
 await C.go(B+'index.html?page=50'); await C.until("window.MushafCtx&&MushafCtx.ayat&&MushafCtx.ayat().length>6000",90000); await sleep(1500);
 const setP=on=>C.js('(async()=>{ const v='+JSON.stringify(on?JSON.stringify(require('./priv-demo.js')):null)+'; const db=await new Promise((a,b)=>{ const r=indexedDB.open("musahhih",1); r.onupgradeneeded=()=>r.result.createObjectStore("f"); r.onsuccess=()=>a(r.result); r.onerror=b; }); await new Promise(a=>{ const t=db.transaction("f","readwrite"), o=t.objectStore("f"); v?o.put(v,"qiraat"):o.delete("qiraat"); t.oncomplete=a; }); db.close(); return 1; })()');
 for(const s of S){ if(!RE.test(s.n)) continue; const t=Date.now(); try{ if(s.priv!=null) await setP(s.priv); if(s.u!=null) await C.go(B+s.u); if(s.w) { const k=await C.until(s.w,s.ms||30000); if(k<0) console.log(s.n+' waited in vain: '+s.w); } if(s.js) await C.js(s.js).catch(e=>console.log(s.n+' js '+e.message.slice(0,200))); await sleep(s.d||900);
   if(s.shot!==0) await C.shot(name+'-'+s.n);
   const r=await C.js(AUD); RES[s.n]=r; }catch(e){ console.log(s.n+' ERR '+e.message.slice(0,300)); } console.log(s.n+' '+(Date.now()-t)+' ms'); }
 fs.writeFileSync('out/'+name+'.json',JSON.stringify(RES)); console.log([...new Set(C.logs)].join('\n')||'no errors'); C.close(); process.exit(0); })().catch(e=>{ console.log('CRASH '+e.stack); process.exit(1); });
