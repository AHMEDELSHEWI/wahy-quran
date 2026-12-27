// Fixed synthetic decoder outputs. Lock pre-lesson audio behaviour, without measuring acoustic accuracy.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(process.env.MUS_ROOT||'musahhih'), code=src=>fs.readFileSync(path.join(root,src),'utf8');
const ctx={Riw:{cur:()=>'hafs'},document:{addEventListener(){}},fetch:async u=>({json:async()=>JSON.parse(code(u.split('?')[0]))})};ctx.window=ctx;
for(const name of ['hafs.js','engine.js','durus.js'])vm.runInNewContext(code(name),ctx);
const q=JSON.parse(fs.readFileSync(process.env.HAFS_FIXTURE||path.join(root,'data/hafs-p.json'),'utf8'));
const E=ctx.Engine,D=ctx.Hafs.read(q), vocab=D.vocab,V=vocab.length+1; E.setAlphabet(q.chunk_re,q.harakat,q.residuals);
const html=code('index.html');
// Use the app's actual word slicing and callback, no WebView or microphone.
const plain=html.match(/^function wordPlain\(a,pos\).*$/m)[0], hook=html.match(/if\(Engine.setPit\) Engine.setPit\(.*?\);/)[0];
vm.runInNewContext(plain+'\n'+hook,ctx);
function probe(ayah,from,to,delta){
  const a=D.ayat[ayah-1], str=a.p.replace(from,to), T=a.p.length*3+1;
  assert.equal(str.length,a.p.length); assert.notEqual(str,a.p);
  const lp=new Float32Array(T*V).fill(-37);
  for(let t=0;t<T;t++)lp[t*V]=0;
  for(let i=0;i<str.length;i++){
    const col=vocab.indexOf(str[i])+1,ref=vocab.indexOf(a.p[i])+1,t=3*i+1;assert.ok(col&&ref);
    lp[t*V]=-37;lp[t*V+col]=0;
    if(col!==ref){const z=Math.log1p(Math.exp(-delta));lp[t*V+col]=-z;lp[t*V+ref]=-z-delta;}
  }
  const out=E.verify(a,E.explain(a,str),lp,T,V,vocab);
  return out.map(x=>[x.kind,x.exp,x.got,x.sev,x.pit||0,x.weight]);
}
(async()=>{
 await ctx.Durus.load(); let errors=0;
 for(const [a,x,y,want] of [[6,'قِ','كِ',true],[6,'ستَ','سطَ',true],[6,'ستَ','صتَ',true],[4,'كِ','كَ',false],[4,'مَ','مُ',false]]){
   const lo=probe(a,x,y,3), mid=probe(a,x,y,6.25), hi=probe(a,x,y,16);
   const good=lo.length===0 && (want?mid.length===1&&mid[0][3]==='yellow'&&mid[0][4]===1:mid.length===0) && hi.length===1 && hi[0][3]==='red';
   console.log(good?'OK':'CHECK','1:'+a,x,y,JSON.stringify({lo,mid,hi})); if(!good)errors++;
 }
 console.log('5 scenarios, 3 margins each. Failed scenarios:',errors); if(errors)process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});
