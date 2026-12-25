import {go,URL0,srv,tick} from './env.mjs'; import fs from 'fs';
const dir='/tmp/p-'+process.argv[2]; fs.rmSync(dir,{recursive:true,force:true}); let {c,p}=await go(dir); await p.goto(URL0+'?myfiles=1'); await p.waitForFunction(()=>window.MyBooks&&MushafCtx.D()&&document.querySelector('#mbZ[open]'),null,{timeout:60000});
await p.screenshot({path:'out/'+process.argv[2]+'-s0.png'}); const L=fs.readdirSync('f/'+process.argv[2]).map(x=>'f/'+process.argv[2]+'/'+x); const t=Date.now();
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#mbZ [data-a=add],#mbZ [data-a=for][data-v=""]')]); console.log('multiple',fc.isMultiple()); await fc.setFiles(L); await tick(700); await p.screenshot({path:'out/'+process.argv[2]+'-s1.png'});
await p.waitForFunction(()=>MyBooks._.list&&MyBooks._.list.length&&!document.querySelector('.mbp'),null,{timeout:180000}); console.log('ms',Date.now()-t);
const out=await p.evaluate(()=>({l:MyBooks._.list.map(f=>[f.name,f.n,f.book,f.off,f.juz,f.by].join(' | ')),err:MyBooks.err,t:document.querySelector('.mbB').innerText,sc:[document.querySelector('.mbB').scrollHeight,document.querySelector('.mbB').clientHeight]})); console.log(out.l.join('\n')); console.log(out.err,out.sc,'\n'+out.t); await p.screenshot({path:'out/'+process.argv[2]+'-s2.png'});
const bad=await p.evaluate(()=>{ const r={}; for(const b of ['huffaz','Quran21s','Quran22s']){ const m=[]; for(let q=1;q<=604;q++) if(!MyBooks.find(b,q)) m.push(q); r[b]=[MyBooks.count(b),m.length,m[0],m[m.length-1]]; } return r; }); console.log(JSON.stringify(bad));
await c.close(); srv.close();
