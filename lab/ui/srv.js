// 203 for the list of releases: here it stands on the program's own address, where sw.js would keep a 200 for good; the real one is another site
// the site, GitHub's list of releases and the release files, all from this machine. S: {root, app, files:{n:path}, bps, down}
const http=require('http'), fs=require('fs'), path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript','.json':'application/json','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.wasm':'application/wasm','.webmanifest':'application/manifest+json'};
module.exports=(S,port)=>new Promise(ok=>{ S.hits=[]; const X='http://localhost:'+port;
  http.createServer((q,r)=>{ if(S.down){ q.socket.destroy(); return; } let p=decodeURIComponent(q.url.split('?')[0]); S.hits.push(p);
    const send=(b,t,code=200)=>{ const h={'content-type':t||'application/octet-stream','access-control-allow-origin':'*','last-modified':new Date(S.born||0).toUTCString(),'content-length':b.length}; r.writeHead(code,h); if(!S.bps) return r.end(b); let i=0; const n=Math.max(1500,S.bps/10|0); const go=()=>{ if(r.destroyed) return; if(i>=b.length) return r.end(); const wait=S.next=Math.max(Date.now(),S.next||0)+100; r.write(b.subarray(i,i+=n)); setTimeout(go,wait-Date.now()); }; go(); };
    if(p.startsWith('/api')){ const L=Object.keys(S.files||{}).filter(n=>+n<=S.app).map(n=>({tag_name:'musahhih-v'+n,draft:false,prerelease:false,assets:[{name:'musahhih.apk',size:fs.statSync(S.files[n]).size,browser_download_url:X+'/rel/download/musahhih-v'+n+'/musahhih.apk'}]})); return send(Buffer.from(JSON.stringify(L)),'application/json',203); }
    const m=/^\/rel\/download\/musahhih-v(\d+)\/musahhih\.apk$/.exec(p); if(m){ const f=(S.files||{})[m[1]]; if(!f){ r.writeHead(404); return r.end(); } return send(fs.readFileSync(f)); }
    p=p.replace(/^\/wahy-quran/,''); if(p.endsWith('/')) p+='index.html'; fs.readFile(path.join(S.root,path.normalize(p)),(e,b)=>{ if(e){ r.writeHead(404); return r.end(); }
      if(p.endsWith('/index.html')) b=Buffer.from(b.toString().replaceAll('https://api.github.com/repos/AHMEDELSHEWI/wahy-quran/releases',X+'/api').replaceAll('https://github.com/AHMEDELSHEWI/wahy-quran/releases',X+'/rel'));
      send(b,MT[path.extname(p)]); }); }).listen(port,()=>ok()); });
