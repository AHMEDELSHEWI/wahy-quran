const {core,H,_,load}=require('./env-new.js'); const Q=require(process.argv[2]||'./dev.json'); const V=process.argv[3]==='v';
const mu=load('ar-tafsir-muyassar'), mk=load('ar-tafsir-al-mukhtasar'), sa=load('ar-tafsir-as-saadi');
const strip=t=>t.replace(/^\s*تسمية السورة[\s\S]*(?:\[\s*التفسير\s*\]|\n\s*•[^\n]*\n)/,' ');
const docs=i=>{ const k=H.ayat[i].s+':'+H.ayat[i].a; return [[_.mfold(strip(mu[k]||'')),1],[_.mfold(H.ayat[i].u),1]]; };
let ok=0,bad=0,none=0; const by={};
for(const x of Q){ const [q,kind,at]=Array.isArray(x)?x:[x.q,x.kind,x.g];
  const R=core.parse(q,{s:2,i:7}); let got=R.kind, place=R.rule?'rule:'+R.rule[0]:'';
  let T=null; if(got==='topic'){ const S=core.subject(q); T=(S?S.at.map(o=>({i:o[0],cov:9})):[]).concat(core.topic(R.all.length?R.all:R.words,docs,{max:5})); }
  const A=i=>H.ayat[i].s+':'+H.ayat[i].a; const L=T?T.slice(0,3).map(t=>A(t.i)):R.at.map(o=>A(o[0])); const sL=R.at.map(o=>A(o[0])+(o[1]>o[0]?'-'+A(o[1]):''));
  const inG=(p)=>{ if(at==='*'||at==='') return true; return at.split('|').some(g=>{ if(g[0]==='s'||g[0]==='r') return false; const m=g.match(/^(\d+):(\d+)(?:-(\d+))?$/); const [s,a]=p.split(':').map(Number); return s===+m[1]&&a>=+m[2]&&a<=(+m[3]||+m[2]); }); };
  let pl=true; if(/^s\d/.test(at)) pl=R.s===+at.slice(1); else if(/^rule/.test(at)) pl=place===at; else if(at!=='*'&&at!=='') pl=L.slice(0,3).some(inG)||R.at.slice(0,3).some(o=>{for(let i=o[0];i<=o[1];i++) if(inG(A(i))) return true; return false;}); 
  const k=kind.split('|').includes(got); const g=k&&pl; ok+=g; bad+=!g; const b=by[kind.split('|')[0]]=by[kind.split('|')[0]]||[0,0]; b[0]+=g; b[1]++;
  if(!g||V) console.log(g?'✓':'✗',q,'| want',kind,at,'| got',got,place,'s'+R.s,'w='+R.w,'quote='+(R.quote?R.quote.t:''),'at',sL.slice(0,4).join(' '),'n'+R.at.length,T?'T '+T.slice(0,3).map(t=>A(t.i)+'('+t.cov.toFixed(2)+')').join(' '):'',(R.all||[]).join(','));
}
console.log(ok,'/',Q.length,JSON.stringify(by));
