// node txt.js REC.gz stemEnd leaf[-leaf] [vocabslug] : the lines as the cutter sees them
const {R,w}=(()=>{ process.argv.splice(2,0,'/home/claude/s2/musahhih/cutter.js'); return require('./replay.js'); })(); const [,,,F,ST,LV,Y0='0',Y1='9999']=process.argv; const [a,b=a]=LV.split('-').map(Number);
const S0=JSON.parse(process.env.S||'{}'); const c=Object.values(R.cases).flat().find(c=>c.RQ[0]&&c.RQ[0].q.S.stem.endsWith(ST)); const S=c.RQ[0].q.S;
for(let l=a;l<=b;l++){ const k=S.stem+'|'+l; if(!R.ocr[k]){ console.log(l+' not kept'); continue; } console.log('--- '+l); w.Cutter._.lines(S,R.ocr[k],l,null,true).sort((p,q)=>p.y0-q.y0).filter(x=>x.y0>=+Y0&&x.y0<=+Y1).forEach(x=>console.log([x.y0,x.y1,x.x0,x.x1,x.why||'-',x.tall?'T':''].join(' ')+'  '+x.w.join(' ').slice(0,110))); }
