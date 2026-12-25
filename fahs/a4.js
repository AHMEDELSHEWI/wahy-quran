// dead line: page turns from a text page and from an image page; what open() answers
const L=require('./lib.js'); L.run(async()=>{ let MODE=''; const X=await L({port:8124,srv:{on:(p,r)=>{ if(/riw1405\/|fonts\/riw/.test(p)&&MODE==='dead'){ r.socket.destroy(); return true; } return false; }}}); const {C,J}=X;
 const say=async n=>console.log(n+' '+JSON.stringify(await J(`({page,riw:Riw.cur(),im:!!$('pimg'),again:$('pimg')&&$('pimg').dataset.again,txt:TXTPG,wt:($('page').querySelector('.vecwt')||{}).textContent||'',msg:!!$('page').querySelector('.txtmiss')})`)));
 await X.open({'mus.view4':'imgvec','mus.riw':'hafs','mus.page':'50'}); await X.sleep(1500); MODE='dead';
 await J(`(window.__t=0,Riw1405.open('susi-q').catch(e=>{ window.__e=e.name+' '+e.message; }),1)`); await X.sleep(1500); console.log('open says '+await J('window.__e||"pending"'));
 await J(`Riw.set('susi')`); for(let i=0;i<4;i++){ await X.sleep(1000); await say('set '+(i+1)+'s'); }
 await J('go(51)'); for(let i=0;i<4;i++){ await X.sleep(1000); await say('turn 51 '+(i+1)+'s'); } await J('go(1)'); for(let i=0;i<5;i++){ await X.sleep(1000); await say('go1 '+(i+1)+'s'); }
 await J(`Riw.set('hafs')`); await X.sleep(1500); await J(`Riw.set('rawh')`); await X.sleep(50); await J('go(2)'); for(let i=0;i<6;i++){ await X.sleep(1000); await say('set+turn '+(i+1)+'s'); } X.end(); });
