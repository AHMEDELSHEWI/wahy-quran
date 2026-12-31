// the icon sheet alone: node sheet.js
const {serve,chrome,sleep}=require('./cdp.js'); (async()=>{ require('fs').mkdirSync('out',{recursive:true}); await serve('.',8099); const C=await chrome({w:900,h:1150,dpr:1.6}); await C.go('http://127.0.0.1:8099/musahhih/rmz-sheet.html'); await sleep(700); await C.shot('sheet'); console.log(C.logs.join('\n')||'ok'); process.exit(0); })();
