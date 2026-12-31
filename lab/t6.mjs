import {go,URL0,srv,tick} from './env.mjs'; import {pdf,write,juz} from './mk.mjs'; import fs from 'fs';
fs.rmSync('f/w',{recursive:true,force:true}); fs.mkdirSync('f/w',{recursive:true});
const HW='بالاسبقية بمألوف بالتوازن ضوابط', whole=(pre,n=604)=>[...Array(pre).fill(null),...Array.from({length:n},(_,i)=>i+1)];
for(const j of [4,5,6,8,30]) write(`f/w/مصحف الحفاظ الجزء ${j}.pdf`,pdf({pages:juz(j),words:HW}));
write('f/w/موسوعة المتشابهات المجلد الثاني.pdf',pdf({pages:whole(4,60),W:500})); write('f/w/xx77.pdf',pdf({pages:whole(0,30),text:false,W:470})); write('f/w/br.pdf',pdf({pages:whole(0,12),W:480}));
for(const [w,h] of [[384,785],[360,640]]){ const dir='/tmp/w'+w; fs.rmSync(dir,{recursive:true,force:true}); let {c,p}=await go(dir,{viewport:{width:w,height:h}}); await p.goto(URL0+'?myfiles=1'); await p.waitForFunction(()=>window.MyBooks&&MushafCtx.D()&&document.querySelector('#mbZ[open] .mbo'),null,{timeout:60000});
  const see=async n=>{ await tick(300); await p.screenshot({path:`out/w${w}-${n}.png`}); console.log('##',w,n,await p.evaluate(()=>{ const b=document.querySelector('.mbB'); return b.scrollHeight+'/'+b.clientHeight+' wide '+b.scrollWidth+'/'+b.clientWidth+'\n'+b.innerText; })); };
  const add=async(sel,F)=>{ const [f]=await Promise.all([p.waitForEvent('filechooser'),p.click(sel)]); await f.setFiles(F.map(x=>'f/w/'+x)); await tick(500); await p.waitForFunction(()=>!document.querySelector('.mbp'),null,{timeout:90000}); };
  await see('1first'); await p.click('[data-a=wt][data-v=b]'); await see('2bay'); await p.click('[data-a=wt][data-v=q]'); await see('3qir');
  if(w===384){ await add('[data-a=for][data-v="own:mt-rabi"]',['xx77.pdf']); await see('4odd-name'); await p.click('[data-a=need]'); await see('5need'); await p.click('[data-a=wt][data-v=""]'); 
    await add('[data-a=for][data-v=huffaz]',['4','5','6','8','30'].map(j=>`مصحف الحفاظ الجزء ${j}.pdf`)); await see('6huffaz'); await p.click('[data-a=need]'); await see('7need-huffaz');
    await add('[data-a=for][data-v=bridges]',['br.pdf']); await see('8bridges'); await p.click('[data-a=wt][data-v=b]'); await add('[data-a=for][data-v=""]',['موسوعة المتشابهات المجلد الثاني.pdf']); await see('9vol2'); await p.click('[data-a=need]'); await p.click('[data-a=wt][data-v=b]'); await see('10bay'); await p.click('[data-a=back]'); await see('11back');
    console.log(await p.evaluate(()=>MyBooks._.list.map(f=>f.name+' > '+f.book+' '+f.by).join('\n')));
    await p.reload(); await p.waitForFunction(()=>document.querySelector('#mbZ[open] .mbr'),null,{timeout:60000}); await see('12reopen'); await p.click('[data-a=need]'); await see('13need'); }
  await c.close(); }
srv.close();
