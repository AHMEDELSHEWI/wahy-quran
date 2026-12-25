const {serve,chrome,sleep}=require('./cdp.js'), fs=require('fs'); 
module.exports=async(W=384,H=785,o={})=>{ fs.mkdirSync('out',{recursive:true}); if(!o.noserve) await serve('.',8099); const C=await chrome({w:W,h:H,dpr:o.dpr||1.5}), U='http://127.0.0.1:8099/musahhih/'; if(!fs.existsSync('musahhih/blank.html')) fs.writeFileSync('musahhih/blank.html','<p>x</p>');
 await C.cmd('Network.enable'); C.block=u=>C.cmd('Network.setBlockedURLs',{urls:['*sw.js*',...(u||[])]}); await C.block(o.block);
 await C.go(U+'blank.html'); if(!o.fresh) await C.js(`(()=>{ localStorage.clear(); const S=${JSON.stringify(Object.assign({'mus.riw':'hafs','mus.view4':'imgvec','mus.page':'150','mus.tapTold':'1'},o.ls||{}))}; for(const k in S) localStorage.setItem(k,S[k]); return 1; })()`);
 C.home=async(q='?page=150&bars=1&nooff=1')=>{ await C.go(U+q); const t=await C.until('window.UI2&&window.MushafCtx&&MushafCtx.ayat&&MushafCtx.ayat().length>6000&&document.getElementById("pimg")',60000); await sleep(1500); return t; };
 C.tile=async n=>{ await C.js(`(()=>{ [...document.querySelectorAll('dialog[open]')].reverse().forEach(d=>d.close()); UI2.show(); document.getElementById('moreBtn').click(); return 1; })()`); await sleep(200); return C.js(`(()=>{ const b=[...document.querySelectorAll('#tHome .tgt')].find(x=>x.textContent.includes(${JSON.stringify(n)})); if(!b) return 'none'; b.click(); return 'ok'; })()`); };
 C.top=()=>C.js(`(()=>{ const L=[...document.querySelectorAll('dialog[open]')]; return L.map(d=>d.id||d.className).join('>'); })()`);
 C.click=(s,i=0)=>C.js(`(()=>{ const e=[...document.querySelectorAll(${JSON.stringify(s)})].filter(x=>x.getClientRects().length)[${i}]; if(!e) return 'none'; e.click(); return e.textContent.trim().slice(0,40); })()`);
 C.U=U; C.sleep=sleep; return C; };
