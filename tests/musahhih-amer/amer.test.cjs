// node --test tests/musahhih-amer/amer.test.cjs with MUS_ROOT pointing to the musahhih directory
const test=require('node:test'), assert=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs'), vm=require('node:vm');
const root=path.resolve(process.env.MUS_ROOT||'musahhih');
const get=f=>fs.readFileSync(path.join(root,f),'utf8');
const src=get('durus.js'), id='Gwe3-xpLgmM';
const words=require('./words.json'), at=k=>{let [s,a]=k.split(':').map(Number);return {s,a,u:words[k]||''}};
const has=x=>x.includes('data-amer=');
function env(r='hafs', broken=false) {
  let selected=r;const calls=[];
  const ctx={document:{addEventListener(){}}, Riw:{cur:()=>selected}, fetch:async url=>{
    calls.push(url); assert.match(url,/^data\/(saber|suwaid|talks|shuruh|amer)\.json\?v=\d+$/);
    if(broken&&url.includes('talks.'))throw Error('offline');
    return {json:async()=>JSON.parse(get(url.split('?')[0]))};}};
  ctx.window=ctx;vm.runInNewContext(src,ctx);const d=ctx.Durus;
  const clip=(key,kind,exp,word=words[key],x={})=>d.clipHTML(at(key),word,kind,'box',['الفاتحة','البقرة'],{kind,exp,got:'ص',...x});
  return {ctx,d,calls,clip,select:k=>selected=k};
}
const lessons=[['Gwe3-xpLgmM',1,1,7],['qlixMr4fNEE',2,21,24],['urZuynqFidM',2,34,37],['3Tflt06oANU',2,54,57]];
test('1:6 links directly to the pronunciation discussion in episode 2',async()=>{
  const {d,clip}=env();await d.load();const h=d.wordHTML(at('1:6'),1,words['1:6']);
  assert.ok(has(h)); assert.ok(h.includes(id+'&t=1096s'));assert.ok(has(clip('1:6','letter','تَ')));
});
test('whole-lesson ranges include both ends, never adjacent ayahs',async()=>{
  const {d}=env();await d.load();
  for(const [v,s,f,l] of lessons)for(let i=f-1;i<=l+1;i++){
    const h=d.pageHTML(1,[at(s+':'+i)]);assert.equal(h.includes('watch?v='+v),i>=f&&i<=l,v+' at '+i);
  }
});
test('one full-lesson link per page even when the range repeats',async()=>{
  const {d}=env();await d.load();const h=d.pageHTML(4,[21,22,23,24,24].map(x=>at('2:'+x)));
  assert.equal(h.split('watch?v=qlixMr4fNEE"').length-1,1);
});
test('written source stays separate from caller, media and engine records',async()=>{
  const {d,clip}=env();await d.load();const h=clip('2:75','letter','تَ');
  assert.ok(has(h)&&h.includes('البيان'));assert.ok(!d.talkRows(at('2:75'),'').some(r=>String(r).includes('البيان')));
  assert.ok(!d.pageHTML(12,[at('2:75')]).includes('watch?v='+id));
});
test('no cross-reading leakage, including absent or throwing selector',async()=>{
  const {d,select,ctx,clip}=env();await d.load();assert.ok(has(clip('1:6','letter','س')));
  for(const r of ['warsh','qalun','shuba','duri_abi_amr','unknown','',null]){
    select(r);assert.ok(!has(d.wordHTML(at('1:6'),1,words['1:6'])));assert.ok(!has(clip('1:6','letter','س')));assert.ok(!has(d.pageHTML(1,[at('1:6')])));
  }
  delete ctx.Riw;assert.ok(!has(clip('1:6','letter','س')));ctx.Riw={cur(){throw Error('not ready')}};assert.ok(!has(clip('1:6','letter','س')));
});
test('exact vocalization, verse, letter and error class are all required',async()=>{
  const {clip}=env();
  for(const [k,t,x,w] of [['2:281','letter','ل',words['2:57']],['2:57','letter','ل',words['2:281']],['2:24','letter','ن',words['2:81']],['2:81','letter','ن',words['2:24']],['1:6','letter','ت','المستقيم'],['1:6','letter','م'],['1:6','ghunnah','ت'],['1:6','madd','ي'],['1:6','delete','ت'],['1:6','letter',''],['1:6','letter','س','<img>'],['1:6','letter','س',words['1:6']+'ز']]) assert.ok(!has(clip(k,t,x,w)),k+' '+t+' '+x);
  for(const key of ['bare','talk','words','ayah'])assert.ok(!has(clip('1:6','letter','ت',undefined,{[key]:1})));
});
test('no autoplay, off-site request, user data or invented timestamp',async()=>{
  const {d,clip,calls}=env('hafs',true);await d.load();const h=clip('1:6','letter','ت');
  assert.ok(has(h));assert.ok(!/<(?:iframe|audio|video)|autoplay|<script/.test(h));assert.match(h,/rel="noopener/);
  assert.equal(calls.length,5);assert.ok(d.ready());assert.ok(!d.pit(at('1:6'),words['1:6'],'letter'));
});
test('previous data providers still load, shell and lesson URLs agree',async()=>{
  const {d,calls}=env();await d.load();await d.load();assert.equal(calls.length,5);
  assert.ok(d.swPage(1).length);assert.ok(d.sbAyah(1,6).length);assert.ok(d.talkRows(at('1:6'),'').length>=17);
  const sw=get('sw.js'), index=get('index.html');const v=+index.match(/durus\.js\?v=(\d+)/)[1];
  assert.ok(v>=29 && sw.includes("durus.js?v="+v+"'"));
  assert.ok(!index.includes('durus.js?v=26')&&!sw.includes('durus.js?v=26'));assert.ok(+sw.match(/shell-v(\d+)/)[1]>=998);
  const j=JSON.parse(get('data/jadid.json'));assert.ok(j.app>=39);assert.ok(j.news.some(line=>line.includes('أحمد عامر')));
});
test('a past correction of taa is not shown as an explanation of qaaf in 1:6',async()=>{
  const {d,clip}=env();await d.load(); const a=at('1:6'), w=words['1:6'];
  assert.ok(!clip('1:6','letter','قِ').includes('uCbDzQaOPMM'));
  assert.ok(!clip('1:6','letter','قِ').includes('jSGmatP0EX4'));
  // since Dec 29 his own correction of the seen and the taa (short series, 9:19) comes first; never for the qaaf
  assert.ok(!/FyM59ynA4xs&(?:amp;)?t=5/.test(clip('1:6','letter','قِ')));
  for(const x of ['س','تَ']) assert.match(clip('1:6','letter',x),/FyM59ynA4xs|jSGmatP0EX4|uCbDzQaOPMM/);
});
test('the spelling alias for kaaf explains an existing mistake without raising an alert in 1:4',async()=>{
  const {d,clip}=env();await d.load(); const a=at('1:4'), w=words['1:4'];
  assert.equal(d.pit(a,w,'haraka',{kind:'haraka',exp:'مَ'}),false);
  assert.equal(d.pit(a,w,'haraka',{kind:'haraka',exp:'كِ'}),false);
  assert.ok(!clip('1:4','haraka','مَ').includes('svIIQSRlnzk'));
  assert.ok(clip('1:4','haraka','كِ').includes('svIIQSRlnzk'));
});

test('lesson selection is downstream of the existing audio hook',async()=>{
  const {d,clip}=env(); await d.load();
  const a=at('1:4'), w=words['1:4'];
  assert.ok(!d.pit(a,w,'haraka'));
  assert.ok(has(clip('1:4','haraka','كِ')));
  assert.ok(!d.pit(a,w,'haraka'));
  const hook=get('index.html').match(/if\(Engine.setPit\) Engine.setPit\(.*?\);/)[0];
  assert.ok(hook.includes('Durus.pit(ay,wordPlain(ay,e.uth[0]),e.kind)'));
});
