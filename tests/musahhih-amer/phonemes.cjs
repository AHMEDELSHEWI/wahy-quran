'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(process.env.MUS_ROOT||'musahhih'), code=src=>fs.readFileSync(path.join(root,src),'utf8');
const ctx={Riw:{cur:()=>'hafs'},document:{addEventListener(){}}};ctx.window=ctx;
for(const name of ['hafs.js','engine.js','durus.js'])vm.runInNewContext(code(name),ctx);
const q=JSON.parse(fs.readFileSync(process.env.HAFS_FIXTURE||path.join(root,'data/hafs-p.json'),'utf8'));
const E=ctx.Engine, D=ctx.Hafs.read(q); E.setAlphabet(q.chunk_re,q.harakat,q.residuals);
assert.equal(E.VERSION,49);
const cases=[
  ['1:4','كِ','كَ',true],
  ['1:5','ييَ','يَ',true],
  ['1:6','ستَ','صتَ',true],
  ['1:6','ستَ','سطَ',true],
  ['1:7','ذِ','زِ',true],
  ['2:24','ننننَ','ننَ',true],
  ['2:36','ششَ','شَ',true],
  ['2:57','ظلِ','ظلَ',true],
  ['2:75','تَط','طَط',true],
  ['1:6','قِ','كِ',false],
  ['1:6','دِ','دَ',false],
  ['1:7','لَيهِ','لَيهُ',false],
  ['2:24','رَلل','رِلل',false],
  ['2:36','طَاا','تَاا',false],
  ['2:57','يَظل','يُظل',false],
  ['2:75','عُ','عَ',false]
];
const refs=require('./words.json');let checked=new Set(), bad=0, n=0;
for(const [key,x,y,expect] of cases){
 const a=D.ayat.find(t=>t.s+':'+t.a===key);
 assert.ok(a && a.u.split(' ').includes(refs[key]),'Hafs word '+key);
 if(!checked.has(key)){assert.equal(E.explain(a,a.p).length,0,'unchanged phonemes at '+key); checked.add(key);}
 const at=a.p.indexOf(x);assert.ok(at>=0,x+' not present at '+key);
 const es=E.explain(a,a.p.replace(x,y));
 const observed=es.map(e=>{const pos=e.uth[0], start=a.u.lastIndexOf(' ',pos-1)+1,end=a.u.indexOf(' ',pos);
   const w=a.u.slice(start,end<0?a.u.length:end);
   const h=ctx.Durus.clipHTML(a,w,e.kind,'mock',D.names,e);
   return [e.kind,e.exp,e.got,w===refs[key],h.includes('data-amer="focus"')];});
 const shown=observed.some(z=>z[4]); const ok=es.length>0&&shown===expect;
 console.log(ok?'OK':'CHECK',key,x,'=>',y,JSON.stringify(observed));
 if(!ok)bad++;n++;
}
console.log('Unchanged references',checked.size,'| synthetic variants',n,'| mismatches',bad);
if(bad)process.exitCode=1;
