'use strict'; const L=require('../engine-lab/lib'),{fs,D}=L,zlib=require('zlib'); const E=L.prep(L.engine(L.M+'/engine.js'));
const P=JSON.parse(fs.readFileSync(__dirname+'/places.json')), R=JSON.parse(fs.readFileSync(L.M+'/data/jam.json')).R, by={}; for(const p of P) (by[p.k]=by[p.k]||[]).push(p);
const DIR=process.argv[2]; const S={}; const rows=[];
for(const f of fs.readdirSync(DIR).filter(f=>/gz$/.test(f))) for(const l of zlib.gunzipSync(fs.readFileSync(DIR+'/'+f)).toString().split('\n')){ if(!l||l[0]!=='{') continue; const r=JSON.parse(l); if(!r.v||r.alt||!by[r.a]) continue;
  const o=L.unpack(r.v), ay=L.idx[r.a], v=E.recheck(ay,0,o.lp,o.T,o.V,D.vocab); if(!v||!v.tm) continue; const bit=1<<R.indexOf(r.riw);
  const dec=E.ctcGreedy(o.lp,o.T,o.V,D.vocab), all=E.explain(ay,dec.text,dec.probs);
  const X=by[r.a].filter(p=>p.mask&bit); const seen=new Set();
  for(const p of by[r.a]){ const said=!!(p.mask&bit); if(!said&&(X.some(q=>q.w===p.w)||seen.has(p.g+p.to))) continue; if(!said&&r.riw!=='hafs'&&r.riw!=='shuba') continue; seen.add(p.g+p.to);
    const V='َُِ', ref=p.ref, alt=V.includes(p.to)?(V.includes(ref.slice(-1))?ref.slice(0,-1):ref)+p.to:ref.slice(0,-1);
    const m=E.weigh({g:p.g,op:'replace',hg:alt},v.tm,o.lp,o.V,o.T,D.vocab), raw=all.find(e=>e.g===p.g), out=v.find(e=>e.g===p.g);
    rows.push({id:r.id,riw:r.riw,k:p.k,w:p.word,alt:p.alt,ref,al:alt,said,end:p.end,m:m==null?null:+m.toFixed(1),raw:raw?raw.got||raw.kind:'',out:out?out.sev:'',q:+(v.quality||0).toFixed(2)}); } }
fs.writeFileSync('/tmp/an1.json',JSON.stringify(rows)); const c=(F)=>{ const z=rows.filter(F); return z.length+' red '+z.filter(x=>x.out==='red').length+' yel '+z.filter(x=>x.out==='yellow').length+' heard-not-shown '+z.filter(x=>x.raw&&!x.out).length+' not in decode '+z.filter(x=>!x.raw).length; };
console.log('said mid',c(x=>x.said&&!x.end)); console.log('said end',c(x=>x.said&&x.end)); console.log('not said',c(x=>!x.said));
const h=F=>{ const z=rows.filter(F).map(x=>x.m).filter(x=>x!=null).sort((a,b)=>a-b); return [0,.05,.1,.25,.5,.75,.9,.95,1].map(q=>z[Math.floor(q*(z.length-1))]).join(' '); }; console.log('m said mid',h(x=>x.said&&!x.end)); console.log('m not said',h(x=>!x.said));
for(const x of rows.filter(x=>/سَبُ|سَبَن/.test(x.w)&&/حْسَ/.test(x.w))) console.log(JSON.stringify(x));
