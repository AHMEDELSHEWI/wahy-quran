// Chrome over its own debugging protocol. wrap = a command the browser runs under (cgroup limits); UA is the browser's own unless given.
const {spawn}=require('child_process'), http=require('http'), fs=require('fs'), path=require('path'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const {serve}=require('./cdp0.js');
async function connect(port,match,tries=100){ let L=null; for(let i=0;i<tries&&!L;i++){ await sleep(300); try{ L=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json(); if(!L.find(match)) L=null; }catch(e){} } if(!L) throw new Error('no page on '+port);
  return session(L.find(match).webSocketDebuggerUrl); }
async function session(url){ const ws=new WebSocket(url); await new Promise((r,j)=>{ ws.onopen=r; ws.onerror=j; }); let id=0; const P=new Map(), logs=[], net=new Map(); let onev=null;
  ws.onclose=()=>{ logs.push('CLOSED'); for(const p of P.values()) p[1](new Error('closed')); P.clear(); };
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id){ const p=P.get(d.id); if(!p) return; P.delete(d.id); d.error?p[1](new Error(JSON.stringify(d.error))):p[0](d.result); return; } const q=d.params;
    if(d.method==='Runtime.exceptionThrown'){ const x=q.exceptionDetails; logs.push('EXC '+String(x.exception&&x.exception.description||x.text).slice(0,300)+' @'+(x.url||'').split('/').pop()+':'+x.lineNumber+':'+x.columnNumber); }
    if(d.method==='Runtime.consoleAPICalled'&&/error|warning/.test(q.type)) logs.push(q.type.toUpperCase()+' '+q.args.map(a=>a.value||a.description||'').join(' ').slice(0,300));
    if(d.method==='Inspector.targetCrashed') logs.push('CRASHED');
    if(d.method==='Page.javascriptDialogOpening'){ logs.push('DIALOG '+q.message); cmd('Page.handleJavaScriptDialog',{accept:false}).catch(()=>{}); }
    if(d.method==='Network.requestWillBeSent') net.set(q.requestId,{u:q.request.url,n:0}); if(d.method==='Network.responseReceived'){ const x=net.get(q.requestId); if(x){ x.st=q.response.status; x.enc=q.response.headers['content-encoding']||q.response.headers['Content-Encoding']||''; x.sw=q.response.fromServiceWorker; } }
    if(d.method==='Network.loadingFinished'){ const x=net.get(q.requestId); if(x) x.n=q.encodedDataLength; } if(onev) onev(d); };
  const cmd=(method,params={},ms=120000)=>new Promise((a,b)=>{ const k=++id; P.set(k,[a,b]); ws.send(JSON.stringify({id:k,method,params})); setTimeout(()=>{ if(P.delete(k)) b(new Error('timeout '+method)); },ms); });
  await cmd('Page.enable').catch(()=>{}); await cmd('Runtime.enable'); await cmd('Inspector.enable').catch(()=>{});
  const js=async(e,ms)=>{ const r=await cmd('Runtime.evaluate',{expression:'(async function(){return ('+e+')})()',awaitPromise:true,returnByValue:true},ms); if(r.exceptionDetails) throw new Error((r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text)+' in '+e.slice(0,120)); return r.result.value; };
  const until=async(e,ms=30000)=>{ const t=Date.now(); for(;;){ let v; try{ v=await js(e); }catch(x){ v=0; } if(v) return Date.now()-t; if(Date.now()-t>ms||logs.includes('CRASHED')||logs.includes('CLOSED')) return -1; await sleep(100); } };
  const shot=async name=>{ try{ const r=await cmd('Page.captureScreenshot',{format:'jpeg',quality:80}); fs.writeFileSync('out/'+name+'.jpg',Buffer.from(r.data,'base64')); }catch(e){ console.log('shot '+name+' '+e.message); } };
  return {ws,cmd,js,until,shot,logs,net,on:f=>{ const o=onev; onev=d=>{ if(o) o(d); f(d); }; }}; }
async function chrome({bin='google-chrome',w=384,h=785,dpr=2,wrap=[],port=9333,ua='',args=[],dir}={}){ dir=dir||fs.mkdtempSync('/tmp/ch-'); const c=spawn((wrap[0]||bin),[...wrap.slice(1),...(wrap.length?[bin]:[]),'--headless=new','--no-sandbox','--no-first-run','--disable-gpu','--remote-debugging-port='+port,'--remote-allow-origins=*','--user-data-dir='+dir,'--touch-events=enabled','--hide-scrollbars','--lang=ar',...args,'about:blank'],{stdio:['ignore',fs.openSync('/tmp/chrome-'+port+'.log','a'),fs.openSync('/tmp/chrome-'+port+'.log','a')]});
  const C=await connect(port,t=>t.type==='page'); await C.cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile:true}); await C.cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5}); if(ua) await C.cmd('Emulation.setUserAgentOverride',{userAgent:ua,platform:'Android'});
  C.go=async u=>{ await C.cmd('Page.navigate',{url:u}); await sleep(500); await C.until('document.readyState==="complete"',90000); }; C.dir=dir; C.close=()=>{ try{ require('child_process').execSync('pkill -f -- "--remote-debugging-port='+port+'" || true'); }catch(e){} }; return C; }
module.exports={serve,chrome,connect,session,sleep};
