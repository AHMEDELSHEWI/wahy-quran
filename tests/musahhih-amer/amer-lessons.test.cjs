// Run from the repository root: node --test tests/musahhih-amer/amer-lessons.test.cjs
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs'), vm = require('node:vm')
const read = name => fs.readFileSync('musahhih/'+name,'utf8')
async function fixture(riw='hafs', withOther=false) {
  const files=[]
  const ctx = {document:{addEventListener(){}}, Riw:{cur:()=>riw}, fetch:async path=>{
    files.push(path)
    if(path.includes('talks')) return {json:()=>({items:{}})}
    if(path.includes('amer')) return {json:()=>({})}
    if(path.includes('shuruh')) return {json:()=>({t:[],l:{}})}
    const one=path.includes('suwaid')?['orig1',1,1,'']:['orig2',3,1,1,7]
    return {json:()=>({eps:withOther?[one]:[]})}
  }}
  ctx.window=ctx
  vm.runInNewContext(read('durus.js'),ctx)
  const d=ctx.Durus
  await d.load()
  const html=(s,a,w='')=>d.wordHTML({s,a},1,w)
  return {ctx,d,html,files}
}
const teacher='الشيخ أحمد عامر'
const ref=(v)=>'https://way2allah.com/khotab-item-'+v+'.htm'
test('Fatiha lesson and verse-specific sources, without invented cue points',async()=>{
  const {html}=await fixture()
  for (const [s,a,id,video] of [[1,6,39603,'Gwe3-xpLgmM'],[2,24,51598,'qlixMr4fNEE'],[2,36,41540,'urZuynqFidM'],[2,57,42321,null]]){
    const h=html(s,a)
    assert.ok(h.includes(teacher),s+'/'+a)
    assert.ok(h.includes(ref(id)))
    if (video) assert.ok(h.includes('watch?v='+video))
    assert.doesNotMatch(h,/&t=|data-ada|<iframe|<audio|<video|تصحيح الشيخ|اسمع الشيخ/)
    assert.ok(h.includes('حلقة') || h.includes('الحلقة'))
  }
  assert.ok(html(1,6).includes(ref(70771)))
})
test('title ranges and gaps from the independent episode index, including 2/57 vs 2/281',async()=>{
  const {html}=await fixture()
  const ranges=[[1,5,50559],[6,20,51253],[21,25,51598],[26,33,41173],[34,43,41540],[44,54,68809],[55,59,42321],[67,74,42752],[84,91,43174],[255,255,42617]]
  for(let a=1;a<=286;a++){
    const h=html(2,a,'يظلمون')
    const ids=[...h.matchAll(/khotab-item-(\d+)\.htm/g)].map(m=>Number(m[1]))
    assert.deepEqual(ids,ranges.filter(([l,r])=>a>=l&&a<=r).map(x=>x[2]),String(a))
  }
  for(const [a,id,from,to] of [[8,'qlixMr4fNEE',21,24],[12,'urZuynqFidM',34,37]]){
    for(const x of [from-1,from,to,to+1])assert.equal(html(2,x).includes(id),x>=from&&x<=to,'ep '+a)
  }
  for(const [s,a] of [[1,0],[1,8],[3,24],[2,null],[2,2.5],[2,'24'],[2,281]])assert.ok(!html(s,a).includes(teacher))
})
test('no inference outside explicit Hafs selection',async()=>{
  const {ctx,html,d}=await fixture()
  for (const name of ['warsh','qalun','unknown','',null]) {
    ctx.Riw.cur=()=>name
    assert.ok(!html(1,6).includes(teacher))
    assert.ok(!d.pageHTML(1,[{s:1,a:6}]).includes(teacher))
  }
  ctx.Riw.cur=()=>{throw Error('no reciter')}
  assert.ok(!html(1,6).includes(teacher))
  delete ctx.Riw
  assert.ok(!html(1,6).includes(teacher))
})
test('deduplicated page links, separate from existing teachers and corrections',async()=>{
  const {d,html,files}=await fixture('hafs',true)
  const a={s:1,a:6}
  const h=d.pageHTML(1,[a,a,{s:1,a:7}])
  assert.equal(h.split(ref(39603)).length-1,1)
  assert.equal(h.split('Gwe3-xpLgmM').length-1,1)
  assert.equal(h.split('name="durS" open').length-1,1)
  for(const part of [h,html(1,6)]) for(const name of ['أيمن سويد','صابر عبد الحكم',teacher])assert.ok(part.includes(name))
  assert.equal(d.noteFor(a,'المستقيم','letter'),null)
  assert.equal(d.pit(a,'المستقيم','letter'),false)
  assert.equal(d.talkRows(a,'المستقيم').length,0)
  assert.equal(files.length,5)
  assert.ok(files.every(p=>p.startsWith('data/')))
})
test('only explicit links, no automatic external requests or student data',async()=>{
  const {d}=await fixture()
  const all=d.pageHTML(1,[...Array.from({length:286},(_,i)=>({s:2,a:i+1})),{s:1,a:1}])
  const anchors=[...all.matchAll(/<a\b[^>]+>/g)].map(m=>m[0])
  assert.equal(anchors.length,16)
  for(const tag of anchors){
    assert.match(tag,/href="https:\/\/(way2allah\.com\/khotab-item-\d+\.htm|www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11})"/)
    assert.match(tag,/rel="noopener noreferrer"/)
    assert.match(tag,/target="_blank"/)
  }
})
test('existing shell references same updated lesson script and no false app upgrade',()=>{
  const v=read('index.html').match(/durus\.js\?v=(\d+)/)[1]
  assert.ok(+v>=29 && read('sw.js').includes('durus.js?v='+v+"'"))
  assert.ok(+read('sw.js').match(/shell-v(\d+)/)[1]>=998)
  const j=JSON.parse(read('data/jadid.json'))
  assert.ok(j.news.some(t=>t.includes(teacher)))
  assert.ok(j.app>=39)
})
