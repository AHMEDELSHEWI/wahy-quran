// a web view or a Chrome driven over its own debugging protocol
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function attach(port,pick=t=>t.type==='page'){ let L=null; for(let i=0;i<40&&!L;i++){ try{ const l=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(4000)})).json(); L=l.find(pick)||null; }catch(e){} if(!L) await sleep(700); } if(!L) throw new Error('no page at '+port);
  const ws=new WebSocket(L.webSocketDebuggerUrl.replace(/\/\/[^/]+/,'//127.0.0.1:'+port)); await new Promise((r,j)=>{ ws.onopen=r; ws.onerror=()=>j(new Error('ws')); }); let id=0; const P=new Map(), logs=[]; ws.onclose=()=>{ for(const p of P.values()) p[1](new Error('closed')); P.clear(); };
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id){ const p=P.get(d.id); P.delete(d.id); if(p) d.error?p[1](new Error(JSON.stringify(d.error))):p[0](d.result); } else if(d.method==='Runtime.exceptionThrown') logs.push('EXC '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text).slice(0,300)); };
  const cmd=(method,params={})=>new Promise((a,b)=>{ if(ws.readyState!==1) return b(new Error('closed')); const k=++id; P.set(k,[a,b]); ws.send(JSON.stringify({id:k,method,params})); setTimeout(()=>{ if(P.delete(k)) b(new Error('timeout '+method)); },60000); });
  await cmd('Page.enable'); await cmd('Runtime.enable');
  const js=async e=>{ const r=await cmd('Runtime.evaluate',{expression:'(async()=>('+e+'))()',awaitPromise:true,returnByValue:true}); if(r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description||r.exceptionDetails.text)+' in '+e.slice(0,120)); return r.result.value; };
  const until=async(e,ms=30000)=>{ const t=Date.now(); for(;;){ let v; try{ v=await js(e); }catch(x){ v=0; if(ws.readyState!==1) throw new Error('closed'); } if(v) return Date.now()-t||1; if(Date.now()-t>ms) return -1; await sleep(150); } };
  return {cmd,js,until,logs,close:()=>ws.close()}; }
module.exports={attach,sleep};
