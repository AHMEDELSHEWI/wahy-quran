// Hears the lessons with the program's own listening engine, to learn at which second each ayah is recited in them.
// Audio is read from its own public address at run time, used once and removed. Only the sounds heard and their times are written.
'use strict'; const L=require('./lib.js'),{fs,M,D,model,engine,prep,pcm,sleep}=L, zlib=require('zlib'), path=require('path');
const [,,shard,n,proc,np]=process.argv.map(Number), cfg=JSON.parse(fs.readFileSync(__dirname+'/'+(process.env.TODO||'todo.json')));
const mine=cfg.items.filter((x,i)=>i%n===shard).filter((x,i)=>i%np===proc);
let fname=''; async function grab(u,f){ let e; for(let i=0;i<4;i++){ try{ const r=await fetch(u); if(!r.ok) throw new Error(r.status+' '+u.slice(-80)); const b=Buffer.from(await r.arrayBuffer()); if(b.length<50000) throw new Error('small '+b.length+' '+b.slice(0,80).toString()); fs.writeFileSync(f,b); fname=(/filename="?([^";]+)/.exec(r.headers.get('content-disposition')||'')||[])[1]||''; return b.length; }catch(x){ e=x; await sleep(8000*(i+1)); } } throw e; }
// a Telegram clip: its public page gives the address, good for a short time
async function tg(id){ for(let k=0;k<4;k++){ const h=await (await fetch('https://t.me/itsTheQuraan/'+id+'?embed=1',{headers:{'user-agent':'Mozilla/5.0'}})).text(); const m=/<video[^>]*src="([^"]+)"/.exec(h); if(m) return m[1].replace(/&amp;/g,'&'); await sleep(5000*(k+1)); } throw new Error('no video in the preview'); }
(async()=>{ const E=prep(engine(M+'/engine.js')), run=await model('int8'); const T0=Date.now(); await sleep(1000*(proc*9+shard*3));
  for(const it of mine){ const f='/tmp/a'+proc; let t=Date.now(); try{ let sz; try{ sz=await grab(it.tg?await tg(it.tg):it.u,f); }catch(e){ if(!it.b) throw e; sz=await grab(it.b,f); } const t1=Date.now(); const x=pcm(f,null,cfg.max||null); fs.unlinkSync(f); const o=await E.inferLong(x,run), g=E.ctcGreedy(o.lp,o.T,o.V,D.vocab);
      fs.writeFileSync('out/'+it.i+'.json.gz',zlib.gzipSync(JSON.stringify({i:it.i,f:fname,sz,d:Math.round(x.length/16000),x:[...g.text].join(''),t:g.times,p:g.probs.map(p=>Math.round(p*9)).join('')})));
      console.log(it.i,'ok',Math.round(sz/1e6)+'MB',Math.round(x.length/16000)+'s','dl',((t1-t)/1000).toFixed(0),'hear',((Date.now()-t1)/1000).toFixed(0));
    }catch(e){ console.log(it.i,'ERR',e.message); } if(Date.now()-T0>(cfg.budget||330)*60000){ console.log('budget'); break; } } })().catch(e=>console.log('FATAL',e.stack)).finally(()=>process.exit(0));
