// the book windows: node book.js base|now WxH ; how high the page stands, what is written over it, and every way through the small list behind ⋮
const L=require('./lib'),{sleep}=L,H=require('./common'),{say,ok}=H,fs=require('fs'),{execSync}=require('child_process'); const [,,VER,WH,SEC='1234567']=process.argv,[W,Hh]=WH.split('x').map(Number), now=VER==='now';
(async()=>{ const T=H.trees(); execSync(`python3 saff-lab/mk3.py ${T[VER]}/b.pdf`); const S={root:process.cwd(),mus:T[VER],lm:new Date().toUTCString()}; await L.serve(S); const C=await H.open({w:W,h:Hh}); await C.cmd('Network.setBlockedURLs',{urls:['*sw.js*']});
 const shot=async n=>{ const r=await C.cmd('Page.captureScreenshot',{format:'png'}); fs.writeFileSync('out/'+[VER,WH,n].join('-')+'.png',Buffer.from(r.data,'base64')); };
 const LG=process.env.LG, start=async(q='',ls={})=>{ if(LG) ls['mus.lang']=LG; await C.go(L.PAGE+'data/jadid.json'); await sleep(300); await C.js('localStorage.clear()'); await C.LS({'mus.page':'8','mus.told.live':'1','mus.jadid':'9999',...ls}); await C.go(L.PAGE+'?nomodel=1&nooff=1&page=8'+q); await C.ready(); await C.seen(); await sleep(2500); };
 const geo=()=>C.js(`(()=>{ const r=e=>{ e=document.querySelector(e); if(!e||!e.getClientRects().length) return null; const b=e.getBoundingClientRect(); return [Math.round(b.top),Math.round(b.height)]; }; const V=r('#dmV')||r('#dmA'), D=document.getElementById('dmD'); let words=''; for(const e of D.querySelectorAll('.dna .dn,.dp span')) if(e.getClientRects().length) words+=e.innerText; return {page:V,share:V?+(V[1]/innerHeight*100).toFixed(1):0,head:r('#dmD .dh'),foot:r('#dmZ'),over:words,no:document.getElementById('zPg').textContent}; })()`);
 const tap=async s=>{ const p=await C.js(`(()=>{ const e=[...document.querySelectorAll(${JSON.stringify(s)})].find(e=>e.getClientRects().length); if(!e) return 0; const b=e.getBoundingClientRect(); return [b.left+b.width/2,b.top+b.height/2]; })()`); if(!p) throw new Error('no '+s); await C.cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p[0],y:p[1]}]}); await sleep(40); await C.cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(450); };
 const vis=s=>C.js(`(()=>{ const e=document.querySelector(${JSON.stringify(s)}); return !!e&&e.getClientRects().length>0; })()`), txt=s=>C.js(`(document.querySelector(${JSON.stringify(s)})||{}).innerText||''`), on=()=>C.js(`document.getElementById('dmD').classList.contains('on')`), back=async()=>{ await C.js('history.back()'); await sleep(900); };
 await start();
 if(SEC.includes('1')){
 // 1. his own file, under a name of its make
 await C.X(`(async()=>{ const b=await (await fetch('b.pdf')).blob(); await OwnLib.put('u:own:sh-ghamdi',new File([b],'كتاب_تجربة فقط_د فلان الفلاني.pdf',{type:'application/pdf'})); return 1; })()`);
 await C.js(`LibOpen('own:sh-ghamdi','متن الشاطبية، تحقيق علي الغامدي','كتب القراءات › من ملفاتك')`); await C.until(`document.querySelectorAll('#dmV .pg canvas').length>0`,30000); await sleep(800); await C.X(`(()=>{ const P=$('dmV').querySelectorAll('.pg'); $('dmV').scrollTop=P[22].offsetTop-P[0].offsetTop; return 1; })()`); await sleep(1800); let g=await geo(); say('own',g); await shot('1-own');
 if(now){ ok('nothing over the page',g.over===''); ok('page right under the title',g.page[0]-(g.head[0]+g.head[1])===0&&g.head[1]<=46,g.head); ok('title whole',await C.js(`(()=>{ const b=document.getElementById('dmT'); return b.scrollWidth<=b.clientWidth+1; })()`)||W<384);
  await tap('#dmK'); ok('list opens',await vis('#dmM')); say('list',(await txt('#dmM')).replace(/\n+/g,' / ')); await shot('1-own-list'); ok('inside the screen',await C.js(`(()=>{ const b=document.getElementById('dmM').getBoundingClientRect(); return b.left>=0&&b.right<=innerWidth&&b.bottom<innerHeight; })()`)); await back(); ok('Back closes the list alone',!(await vis('#dmM'))&&await on());
  await tap('#dmK'); await tap('#dmV'); ok('a touch on the page closes it',!(await vis('#dmM'))&&await on()); await tap('#dmK');
  { const n0=(await geo()).no; await tap('#dmZ [data-pt="1"]'); await sleep(700); const n1=(await geo()).no; ok('an arrow turns',n0!==n1,n0+' '+n1); await C.swipe(330,60); await sleep(1000); ok('a finger turns back',(await geo()).no===n0); }
  await C.js(`(()=>{ window.__pick=0; const f=document.getElementById('dmUf'); f.click=()=>{ window.__pick++; }; return 1; })()`); await tap('#dmK'); await tap('#dmU'); ok('another file is asked for',await C.js('window.__pick===1')&&!(await vis('#dmM')));
  await C.X(`(async()=>{ const b=await (await fetch('data/viewer-test.pdf')).blob(), t=new DataTransfer(); t.items.add(new File([b],'other.pdf',{type:'application/pdf'})); const f=$('dmUf'); f.files=t.files; f.dispatchEvent(new Event('change')); return 1; })()`); ok('the other file is shown',await C.until(`/من ٣/.test(document.getElementById('zPg').textContent)`,15000)>=0); await tap('#dmK'); say('now',await txt('#dmN')); await tap('#dmT');
  await C.swipe(60,330); await sleep(900); say('a finger turns',(await geo()).no); await tap('#dmZ [data-pt="1"]'); await sleep(600); say('an arrow turns',(await geo()).no); await back(); ok('Back closes the book',!(await on())); }
 else await C.click('#dmX');
 }
 if(SEC.includes('2')){ await C.js(`(()=>{ const f=document.getElementById('dmUf'); f.click=()=>{ window.__pick++; }; return 1; })()`);
 // 2. a book of his with no file yet
 await C.js(`LibOpen('own:sh-shula','شرح شعلة','كتب القراءات › من ملفاتك')`); await sleep(1200); await shot('2-nofile'); say('no file',(await txt('#dmV')).replace(/\n+/g,' / ')); if(now){ await C.js('window.__pick=0'); await tap('[data-dmu]'); ok('its button asks for the file',await C.js('window.__pick===1')); } await C.click('#dmX');
 }
 // 3. a book read from the archive, in the browser
 const id='al-budur'; const B=await C.X(`(()=>{ const s=[...document.querySelectorAll('option[value]')].map(o=>[o.value,o.textContent]).filter(x=>x[0]&&!/^(taysir|web|own|huffaz)/.test(x[0])&&x[0].length>6); return s.slice(0,400); })()`); say('books known',B.length,B[0]);
 const bk=(B.find(x=>/البدور/.test(x[1]))||B[Math.min(30,B.length-1)]||['','']); const openB=async()=>{ await C.js(`LibOpen(${JSON.stringify(bk[0])},${JSON.stringify(bk[1]+'، الجزء الأول، تحقيق جماعة من العلماء والباحثين')},'كتب القراءات')`); await C.until(`document.querySelector('#dmA img,#dmA canvas')`,30000); await sleep(1500); }; 
 if(SEC.includes('3')){
await openB(); g=await geo(); say('archive',bk[0],g); await shot('3-archive'); if(now){ ok('nothing over it',g.over===''); await tap('#dmK'); say('list',(await txt('#dmM')).replace(/\n+/g,' / ')); ok('its place on the net is there',await C.js(`/^https:..archive.org.details/.test(document.getElementById('dmO').href)`)&&await vis('#dmO')); await shot('3-archive-list'); await tap('#dmK'); } await C.click('#dmX');
 }
 if(SEC.includes('4')){
 // 4. the same in the app: being kept, stopped, done
 await start('&app=1'); await C.js(`window.__dl={s:'run',b:3e6,t:1e7}`); await openB(); await sleep(1300); g=await geo(); say('app, being kept',g); await shot('4-app-run'); if(now){ ok('a thin line alone',g.over===''&&await vis('#dmG')); await tap('#dmK'); say('list',(await txt('#dmM')).replace(/\n+/g,' / ')); await shot('4-app-list'); await tap('#dmK'); }
 await C.js(`window.__dl={s:'fail',b:3e6}`); await sleep(1500); g=await geo(); say('app, stopped',g); await shot('4-app-fail'); if(now) ok('it is said, with its button',/توقَّف/.test(g.over)&&await vis('#dmR')); await C.js(`window.__dl={s:'done',b:1e7,t:1e7}`); await sleep(1500); g=await geo(); say('app, done',g); if(now){ ok('nothing over it',g.over===''&&!(await vis('#dmG'))); await tap('#dmK'); say('list',(await txt('#dmM')).replace(/\n+/g,' / ')); ok('open from the device',await vis('#dmL')); await shot('4-app-done'); } await C.click('#dmX');
 }
 if(SEC.includes('5')){
 await openB(); await C.swipe(60,330); await sleep(2500); await C.click('#dmX');
 // 5. no connection
 await C.js('window.__dl=null'); await C.js(`Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true})`); await C.js(`LibOpen('nosuchbook12345','كتاب آخر','كتب')`); await sleep(1500); say('offline',(await txt('#dmV')).replace(/\n+/g,' / ')); await shot('5-offline'); await C.click('#dmX'); await C.js(`LibOpen(${JSON.stringify(bk[0])},${JSON.stringify(bk[1])},'كتب')`); await sleep(2200); say('offline, seen pages',await geo(),now?await txt('#dmY'):''); await shot('5-offline-seen'); await C.click('#dmX');
 }
 if(SEC.includes('6')){
 // 6. Taysir in a browser, the book kept from the library, the Huffaz window, his files
 await start(); await C.js(`LibOpen('taysir:TayseerWarsh','مصحف التيسير برواية ورش','التيسير')`); await sleep(1200); say('taysir',(await txt('#dmV')).replace(/\n+/g,' / ')); await shot('6-taysir'); await C.click('#dmX');
 await C.js(`Huffaz.open(45)`); await sleep(2500); say('huffaz',await C.js(`(()=>{ const q=s=>{ const e=document.querySelector(s); return e&&e.getClientRects().length?[Math.round(e.getBoundingClientRect().top),Math.round(e.getBoundingClientRect().height)]:null; }; return {page:q('#hzZ .ptv'),line:q('#hzZ .hzl')}; })()`)); await shot('6-huffaz'); if(now){ await tap('[data-hz=more]'); ok('huffaz list',await vis('#hzZ .hzl')); say((await txt('#hzZ .hzl')).replace(/\n+/g,' / ')); await shot('6-huffaz-list'); await tap('#hzZ .ptT b'); ok('closes',!(await vis('#hzZ .hzl'))&&await C.js(`document.getElementById('hzZ').open`)); } await C.js(`document.getElementById('hzZ').close()`); await sleep(500);
 }
 if(SEC.includes('7')){
 await C.X(`(async()=>{ const b=await (await fetch('b.pdf')).blob(); await MyBooks.take([new File([b],'كتاب تجربة في الوقف.pdf',{type:'application/pdf'})],''); return 1; })()`,60000); await C.js('MyBooks.open()'); await sleep(900); say('his files',(await txt('.mbB')).replace(/\n+/g,' / ')); await shot('7-files'); await C.click('#mbZ [data-a=every]'); await sleep(400); say((await txt('.mbB')).replace(/\n+/g,' / '));
 }
 H.end(C); })().catch(e=>{ console.log('CRASH',e.stack); process.exit(1); });
