import fs from 'fs'; import path from 'path'; import vm from 'vm';
const root=process.argv[2]||'.'; process.chdir(root);
const sw=fs.readFileSync('sw.js','utf8'); const m=/const CORE = (\[[\s\S]*?\n  'ort[\s\S]*?\]);/.exec(sw); const CORE=vm.runInNewContext(m[1],{Promise:{withResolvers:1},URL:{parse:1}}).concat(vm.runInNewContext(m[1],{Promise:{},URL:{}}));
const inv=new Set(); const miss=[]; const cv=new Map();
for(const u of new Set(CORE)){ const [f,q]=u.split('?'); if(f==='./') continue; if(!fs.existsSync(f)) miss.push(u); if(q){ if(cv.has(f)&&cv.get(f)!==q) console.log('CORE twice',f,cv.get(f),q); cv.set(f,q); } }
console.log('CORE',new Set(CORE).size,'missing',miss);
// all refs of form file.ext?v=N in js/html
const seen=new Map(); const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=fs.readdirSync('.').filter(f=>/\.(js|html)$/.test(f)&&!/probe|builder|bench|check|sheet|diff|ocr|riw-next|lab|replay|find|print|long|all\.html|sample|audit|notes|damra/.test(f));
for(const f of files){ const t=fs.readFileSync(f,'utf8'); for(const x of t.matchAll(/([A-Za-z0-9_\-\/.]+\.(?:json|js|mjs|bin|svg|woff2|png|jpg|css|wasm|gz|onnx|webmanifest|html))(?![A-Za-z(])(?:\?v=(\d+))?/g)){ const k=x[1].replace(/^\.\//,''); if(!seen.has(k)) seen.set(k,new Map()); const g=seen.get(k); const v=x[2]||'-'; if(!g.has(v)) g.set(v,new Set()); g.get(v).add(f); } }
console.log('--- versions that differ'); for(const [k,g] of seen){ const V=[...g.keys()].filter(v=>v!=='-'); if(V.length>1) console.log(k,V.map(v=>v+':'+[...g.get(v)].join('|')).join('  ')); }
console.log('--- asked for, not in the folder'); for(const [k,g] of seen){ if(!fs.existsSync(k)&&!/^(https?|\/\/)/.test(k)&&!fs.existsSync('data/'+k)) console.log(k,[...g].map(([v,s])=>v+':'+[...s].join('|')).join(' ')); }
console.log('--- versioned, exists, not in CORE'); for(const [k,g] of seen){ const V=[...g.keys()].filter(v=>v!=='-'); if(V.length&&fs.existsSync(k)&&!cv.has(k)) console.log(k,(fs.statSync(k).size/1024|0)+'K',[...g].map(([v,s])=>v+':'+[...s].join('|')).join(' ')); }
console.log('--- scripts in folder not named anywhere'); for(const f of files) if(!seen.has(f)) console.log(f);
console.log('--- data files size over 0 not named'); const all=walk('data'); const txt=files.map(f=>fs.readFileSync(f,'utf8')).join('\n'); const by={}; for(const f of all){ const b=path.basename(f); if(!txt.includes(b)){ const g=path.dirname(f)+'/'+b.replace(/\d+/g,'#'); by[g]=(by[g]||0)+1; } } console.log(Object.entries(by).map(([a,b])=>a+' x'+b).join('\n'));
