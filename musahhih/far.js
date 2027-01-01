/* Heavy looking-up done beside the page, not on it (his ask Dec 25 2026: «سرعة عالية جدا حتى للموبايلات الضعيفة البطيئة»): the books of the words' meanings
   (gharib.js) and the corpus of the words' roots (morph.js) are large files, and reading them held a weak phone's screen for seconds at the first word
   touched. This one file is both ends: on the page it opens itself as a worker, and the worker reads the very same gharib.js and morph.js of this version, so
   the answers are the same letter for letter. After a while with nothing asked the worker is closed and all its memory goes back to the phone.
   Far.ask(name, args) answers a promise; it fails where a worker cannot be had, and the caller then does the work itself as before; where only the line failed (net), it does not ask again. */
(function(){
  const JOBS={ word:{js:['gharib-fix.js','gharib.js'],run:a=>Gharib.word0(...a)}, morph:{js:['morph.js'],run:a=>Morph.card0(...a)} };
  if(typeof document==='undefined'){ self.window=self; const got=new Set();
    onmessage=async e=>{ const {id,name,args,js}=e.data; try{ const L=js.filter(u=>!got.has(u)); if(L.length){ importScripts(...L); L.forEach(u=>got.add(u)); } postMessage({id,v:await JOBS[name].run(args)}); }catch(x){ postMessage({id,x:String(x&&x.message||x)}); } }; return; }
  const ME=document.currentScript.src, little=()=>navigator.deviceMemory&&navigator.deviceMemory<=2; let W=null, n=0, T=0, dead=false; const P=new Map();
  const src=f=>{ const s=[...document.scripts].find(x=>x.src.includes('/'+f+'?')); return s&&s.src; };
  const close=()=>{ if(W&&!P.size){ W.terminate(); W=null; } }, rest=()=>{ clearTimeout(T); T=setTimeout(close,little()?15e3:3e5); };
  const lost=()=>{ dead=true; for(const [,q] of P) q[1](new Error('worker')); P.clear(); if(W) W.terminate(); W=null; };
  function ask(name,args){ return new Promise((ok,no)=>{ const js=JOBS[name].js.map(src); if(dead||typeof Worker==='undefined'||js.some(x=>!x)) return no(new Error('no worker'));
    try{ if(!W){ W=new Worker(ME); W.onmessage=e=>{ const q=P.get(e.data.id); if(!q) return; P.delete(e.data.id); rest(); e.data.x?q[1](Object.assign(new Error(e.data.x),{net:/fetch|http \d|network|abort/i.test(e.data.x)})):q[0](e.data.v); }; W.onerror=lost; } P.set(++n,[ok,no]); clearTimeout(T); W.postMessage({id:n,name,args,js}); }catch(e){ no(e); } }); }
  addEventListener('visibilitychange',()=>{ if(document.hidden&&little()) close(); });
  window.Far={ask,open:()=>!!W};
})();
