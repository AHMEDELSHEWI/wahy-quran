import {chromium} from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const R0=path.resolve('..'), RO=path.resolve('../old'), T={js:'text/javascript',mjs:'text/javascript',html:'text/html',json:'application/json',css:'text/css',woff2:'font/woff2',wasm:'application/wasm',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'};
export const srv=http.createServer((q,s)=>{ let p=decodeURIComponent(q.url.split('?')[0]); if(p.endsWith('/')) p+='index.html'; if(srv.dead){ s.destroy(); return; } const R=srv.old&&!p.startsWith('/lab/')?RO:R0, f=path.join(R,p); if(!f.startsWith(R)||!fs.existsSync(f)){ s.writeHead(404); return s.end(); } s.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'}); fs.createReadStream(f).pipe(s); }).listen(8123); await new Promise(r=>srv.once('listening',r));
export const URL0='http://localhost:'+srv.address().port+'/musahhih/';
export async function go(dir='/tmp/prof'+Date.now(),o={}){ const c=await chromium.launchPersistentContext(dir,{channel:'chrome',viewport:{width:384,height:785},deviceScaleFactor:2,hasTouch:true,serviceWorkers:'block',locale:'ar',...o});
  const p=c.pages()[0]||await c.newPage(); p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,300))); return {c,p}; }
export const tick=ms=>new Promise(r=>setTimeout(r,ms));
