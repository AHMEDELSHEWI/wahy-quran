// B1 B2 c3 …: the pages of the riwayat, cut round the changed words
const L=require('./lib.js'); L.run(async()=>{ const [w,h]=(process.argv[2]||'384x785').split('x').map(Number); const X=await L({port:8121,w,h,dpr:3}); const {C,J}=X;
 const P=[['bazzi',203],['duri_abi_amr',1],['duri_kisai',9],['abu_al_harith',397],['duri_kisai',316],['duri_kisai',369],['khallad',147],['khalaf_al_ashir',595],['ibn_wardan',552],['khalaf_an_hamza',532],['ruways',563],['ibn_jammaz',102],['ibn_jammaz',443]];
 await X.open({'mus.view4':'imgvec','mus.riw':'bazzi','mus.page':'203'});
 const K={203:'9:100:17',1:'1:1:0',9:'2:58:17',397:'29:12:13',316:'20:73:5',369:'26:51:6',147:'6:146:18',595:'91:13:6',552:'61:14:4',532:'55:24:2',563:'67:16:0',102:'4:154:12',443:'36:49:7'};
 for(const [r,p] of P){ await J(`Riw.set('${r}')`); await X.sleep(100); await J('go('+p+')'); const t=await X.ready(); await X.sleep(500); try{ await J('UI2.hide()'); }catch(e){} await X.sleep(250);
  const [s,a,wd]=K[p].split(':'); const b=await J(`(()=>{ const im=$('pimg'),R=im.getBoundingClientRect(),v=im.__v; const L=v.items.filter(o=>o.k==='${s}:${a}'&&o.w===${wd}); return L.map(o=>[R.left+o.x0/v.W*R.width,R.top+o.y0/v.H*R.height,R.left+o.x1/v.W*R.width,R.top+o.y1/v.H*R.height]); })()`).catch(e=>e.message);
  console.log(r,p,t,JSON.stringify(b)); await X.shot(r+p); if(Array.isArray(b)&&b[0]){ const [x0,y0,x1,y1]=b[0]; const q=await C.cmd('Page.captureScreenshot',{format:'png',clip:{x:Math.max(0,Math.min(x0,x1)-60),y:y0-25,width:Math.min(300,Math.abs(x1-x0)+150),height:y1-y0+50,scale:2}}); require('fs').writeFileSync('out/z-'+r+p+'.png',Buffer.from(q.data,'base64')); } }
 X.end(); });
