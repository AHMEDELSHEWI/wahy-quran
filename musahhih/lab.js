/* measures the listening engine on recitations whose mistakes are known (bench-lab.html). Data is read at run time, nothing is stored in the repository.
   sets: qdat    = 159 learners reading al-Ma'idah 109, each written down by hand sound by sound (obadx/qdat_bench, Apache-2.0)
         retasy  = learners' recordings marked correct or not (RetaSy/quranic_audio_dataset)
         ref:<everyayah folder> = reference reciters                                                                        */
(function(){ 'use strict';
const $=id=>document.getElementById(id), SR=16000; let D=null, idx={}, WK=[], Q=null;
const st=t=>{ $('st').textContent=t; }, out=t=>{ $('out').textContent+=t+'\n'; };
const p3=n=>String(n).padStart(3,'0');
function idb(name,store){ return new Promise((res,rej)=>{ const r=indexedDB.open(name,1); r.onupgradeneeded=()=>r.result.createObjectStore(store); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function get(name,store,k){ try{ const db=await idb(name,store); return await new Promise(r=>{ const q=db.transaction(store).objectStore(store).get(k); q.onsuccess=()=>{ r(q.result); db.close(); }; q.onerror=()=>r(null); }); }catch(e){ return null; } }
async function put(name,store,k,v){ try{ const db=await idb(name,store); await new Promise(r=>{ const t=db.transaction(store,'readwrite'); t.objectStore(store).put(v,k); t.oncomplete=()=>{ db.close(); r(); }; t.onerror=()=>r(); }); }catch(e){} }
// ---- model workers
async function workers(n,kind){ let m=kind==='fp32'?await get('musahhih','f','model-fp32'):(await get('musahhih','f','model-int8')||await get('musahhih','f','model'));
  if(m&&!(m instanceof ArrayBuffer)) m=null;   // the program keeps it pressed since Dec 31
  if(!m){ st('تنزيل النموذج'); m=await (await fetch('https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-'+(kind||'int8')+'.onnx')).arrayBuffer(); if(kind==='fp32') await put('mus-lab','a','fp32',m); }
  const ob=new URL('ort/',document.baseURI).href;
  for(let i=0;i<n;i++){ const w=new Worker('infer-worker.js?v=2'), pend=new Map(); let seq=0;
    await new Promise((res,rej)=>{ w.onmessage=e=>e.data.t==='ok'?res():rej(new Error(e.data.msg)); w.postMessage({t:'load',buf:m.slice(0),ortUrl:ob+'ort.wasm.min.js?v=1311',paths:{mjs:ob+'ort-wasm-simd-threaded.mjs?v=1311',wasm:ob+'ort-wasm-simd-threaded.wasm?v=1311'}}); });
    w.onmessage=e=>{ const x=e.data,q=pend.get(x.id); if(!q) return; pend.delete(x.id); x.t==='out'?q[0](x):q[1](new Error(x.msg)); };
    WK.push(async(data,T)=>{ const id=++seq; const o=await new Promise((a,b)=>{ pend.set(id,[a,b]); w.postMessage({t:'run',id,data,T,riw:RIW},[data.buffer]); }); return {lp:o.data,T:o.dims[1],V:o.dims[2]}; }); } }
let RIW=0;
async function pool(items,fn){ let i=0; const t0=performance.now(); await Promise.all(WK.map(async run=>{ while(i<items.length){ const k=i++; try{ await fn(items[k],run,k); }catch(e){ out('✗ '+k+' '+(e.message||e)); } st((k+1)+' / '+items.length+'  '+Math.round((performance.now()-t0)/1000)+'s'); await new Promise(z=>setTimeout(z,0)); } })); }
// ---- audio
async function decode(buf){ const ac=new OfflineAudioContext(1,16000,16000), d=await ac.decodeAudioData(buf), n=Math.ceil(d.duration*SR), oc=new OfflineAudioContext(1,n,SR), s=oc.createBufferSource(); s.buffer=d; s.connect(oc.destination); s.start(); return (await oc.startRendering()).getChannelData(0).slice(0); }
async function audio(key,url){ let v=await get('mus-lab','a',key); if(!v){ const r=await fetch(typeof url==='function'?await url():url); if(!r.ok) throw new Error(r.status+' '+key); const x=await decode(await r.arrayBuffer()); v=new Int16Array(x.length); for(let i=0;i<x.length;i++) v[i]=Math.max(-32768,Math.min(32767,Math.round(x[i]*32767))); await put('mus-lab','a',key,v); }
  const y=new Float32Array(v.length); for(let i=0;i<v.length;i++) y[i]=v[i]/32767; return y; }
function rngf(seed){ let s=seed|0; return ()=>{ s=(Math.imul(s,1103515245)+12345)&0x7fffffff; return s/0x7fffffff*2-1; }; }
const lvl=x=>{ let e=0,n=0; const F=320; const r=[]; for(let i=0;i+F<=x.length;i+=F){ let q=0; for(let j=i;j<i+F;j++) q+=x[j]*x[j]; r.push(q/F); } r.sort((a,b)=>a-b); const c=r.slice(r.length>>1); for(const v of c){ e+=v; n++; } return Math.sqrt(e/Math.max(1,n)); };
// conditions of a real room and phone. cond = parts joined by '+': n<SNR> noise, fan<SNR>, rev<ms> echo, dull<dB> weak high sounds, tel telephone band, quiet<dB>, x<rate> speed
function condition(x,cond,seed){ if(!cond||cond==='clean') return x; let y=x.slice(0); const L=lvl(x)||1e-3;
  for(const c of cond.split('+')){ let m;
    if(m=/^x([\d.]+)$/.exec(c)){ const r=+m[1], n=Math.floor(y.length/r), z=new Float32Array(n); for(let i=0;i<n;i++){ const p=i*r, a=Math.floor(p), f=p-a; z[i]=y[a]*(1-f)+(y[a+1]||0)*f; } y=z; }
    else if(m=/^rev(\d+)$/.exec(c)){ const T=+m[1]/1000, rnd=rngf(seed+3), z=y.slice(0), taps=60; for(let k=0;k<taps;k++){ const t=0.004+T*0.6*Math.abs(rnd()), d=Math.round(t*SR), g=0.22*Math.exp(-6.9*t/T)*(rnd()>0?1:-1); for(let i=d;i<y.length;i++) z[i]+=g*y[i-d]; } y=z; }
    else if(m=/^dull(\d+)$/.exec(c)){ /* first-order shelf: high sounds weaker by that many dB */ const g=Math.pow(10,-m[1]/20), a=Math.exp(-2*Math.PI*1200/SR); let l=0; for(let i=0;i<y.length;i++){ l=a*l+(1-a)*y[i]; y[i]=l+g*(y[i]-l); } }
    else if(c==='tel'){ let l1=0,l2=0,h=0,px=0; const a=Math.exp(-2*Math.PI*3400/SR), b=Math.exp(-2*Math.PI*200/SR); for(let i=0;i<y.length;i++){ l1=a*l1+(1-a)*y[i]; l2=a*l2+(1-a)*l1; h=b*(h+l2-px); px=l2; y[i]=h; } }
    else if(m=/^(n|fan)(-?\d+)$/.exec(c)){ const nr=L/Math.pow(10,m[2]/20), rnd=rngf(seed+11); let b0=0,b1=0,b2=0,l=0,e=0; const z=new Float32Array(y.length); for(let i=0;i<z.length;i++){ const w=rnd(); b0=0.99765*b0+w*0.099; b1=0.963*b1+w*0.2965; b2=0.57*b2+w*1.0527; let v=m[1]==='n'?0.6*(b0+b1+b2+w*0.1848)*0.25+0.4*w:(l=0.9*l+0.1*w)*3+0.5*Math.sin(i*2*Math.PI*96/SR)+0.25*Math.sin(i*2*Math.PI*192/SR); z[i]=v; e+=v*v; } const k=nr/Math.sqrt(e/z.length); for(let i=0;i<y.length;i++) y[i]+=k*z[i]; }
    else if(m=/^quiet(\d+)$/.exec(c)){ const g=Math.pow(10,-m[1]/20); for(let i=0;i<y.length;i++) y[i]*=g; } }
  return y; }
// ---- sets
async function qdat(){ let R=await get('mus-lab','a','qdat-meta'); const rows=async()=>{ const o=[]; for(const f of [0,100]){ const j=await (await fetch('https://datasets-server.huggingface.co/rows?dataset=obadx%2Fqdat_bench&config=default&split=train&offset='+f+'&length=100')).json(); for(const r of j.rows) o.push(r); } return o; };
  let live=null; const src=async i=>{ live=live||rows(); return (await live)[i].row.audio[0].src; };
  if(!R){ live=rows(); R=(await live).map(r=>({i:r.row_idx,id:r.row.id,g:r.row.gender,age:r.row.age,t:r.row.phonetic_transcript,q:r.row.qalqalah})); await put('mus-lab','a','qdat-meta',R); }
  return R.map(r=>({key:'qdat:'+r.id,ay:idx['5:109'],truth:r.t,url:()=>src(r.i),half:r.i%2})); }
async function retasy(n,label){ const k='retasy-'+label+n; let R=await get('mus-lab','a',k); const page=async o=>(await (await fetch('https://datasets-server.huggingface.co/filter?dataset=RetaSy%2Fquranic_audio_dataset&config=default&split=train&where='+encodeURIComponent('"final_label"=\''+label+'\'')+'&offset='+o+'&length=100')).json());
  if(!R){ R=[]; const j0=await page(0), tot=j0.num_rows_total; out(label+' rows '+tot); const step=Math.max(1,Math.floor(tot/n)); const pages=new Map([[0,j0]]);
    for(let i=0;i<tot&&R.length<n;i+=step){ const po=Math.floor(i/100)*100; if(!pages.has(po)) pages.set(po,await page(po)); const r=pages.get(po).rows[i-po]; if(!r) continue; const x=r.row; R.push({id:r.row_idx,s:x.Surah,a:x.Aya,src:x.audio[0].src,g:x.reciter_gender,c:x.reciter_country,j:x.judgments_num,qr:x.reciter_qiraah}); } await put('mus-lab','a',k,R); }
  out(k+' '+JSON.stringify(R[0]).slice(0,300)); return R.map(r=>{ const m=/(\d+)/.exec(r.a||''); return {key:'retasy:'+r.id,ay:null,meta:r,url:r.src}; }); }
const CAL=[[2,4],[3,5],[4,2],[5,21],[6,2],[7,3],[8,1],[9,1],[10,7],[11,1],[12,3],[13,1],[14,1],[15,4],[16,1],[17,2],[18,1],[19,4],[20,10],[21,3],[22,1],[23,6],[24,1],[25,4],[26,4],[27,7],[28,8],[29,2],[30,3],[31,5]];
function refset(folder,n,where){ const L=[]; if(where==='cal') for(const x of CAL.slice(0,n)) L.push(x); else { const C=D.ayat.filter(a=>a.s>1&&a.u.split(' ').length>=6&&a.u.split(' ').length<=18); for(let i=0;i<n;i++){ const a=C[Math.floor((i+0.37)*C.length/n)]; L.push([a.s,a.a]); } }
  return L.map(([s,a])=>({key:'ea:'+folder+':'+s+':'+a,ay:idx[s+':'+a],truth:null,url:'https://everyayah.com/data/'+folder+'/'+p3(s)+p3(a)+'.mp3',half:0})); }
// ---- judging
const wordsOf=ay=>{ const W=[]; let s=0; for(let i=0;i<=ay.u.length;i++) if(i===ay.u.length||ay.u[i]===' '){ W.push([s,i]); s=i+1; } return W; };
const wordIx=(W,e)=>{ const p=e.uth?e.uth[0]:0; for(let i=0;i<W.length;i++) if(p<=W[i][1]) return i; return W.length-1; };
const cls=e=>e.kind==='madd'?'madd':(e.kind==='ghunnah'||e.kind==='shadda'||e.kind==='tajweed')?'taj':'jali';
async function live(ay,x,run,E){ const ai=D.ayat.indexOf(ay), tr=new E.Tracker({ayat:D.ayat,vocab:D.vocab,run,start:ai,prior:ai}); const pad=9600,y=new Float32Array(pad+x.length+19200); y.set(x,pad); let ev=null,lost=0;
  const take=r=>{ for(const e of r.events){ if(e.t==='ayah'&&e.ai===ai&&!ev) ev=e; if(e.t==='lost') lost++; } };
  for(let i=0;i<y.length;i+=8000){ tr.push(y.subarray(i,Math.min(y.length,i+8000))); take(await tr.step(false)); } for(let k=0;k<3&&!ev;k++) take(await tr.step(false)); if(!ev&&tr.mode==='track') take(await tr.step(true));
  return {ev,errs:ev?ev.errs:(tr.errs[ay.s+':'+ay.a]||[]),lost}; }
async function judge(E,ay,x,run,mode){ if(mode==='live'){ const L=await live(ay,x,run,E); if(!L.ev||!L.ev.audio) return {errs:L.errs,no:1,lost:L.lost}; const o=await E.inferLong(L.ev.audio,run); const extra=E.secondHearing?await E.secondHearing(ay,L.ev.g0||0,L.ev.audio,o,run,D.vocab):null; return {errs:extra||E.recheck(ay,L.ev.g0||0,o.lp,o.T,o.V,D.vocab)||L.errs,lost:L.lost,o}; }
  const o=await E.inferLong(x,run); const extra=E.secondHearing?await E.secondHearing(ay,0,x,o,run,D.vocab):null; return {errs:extra||E.recheck(ay,0,o.lp,o.T,o.V,D.vocab)||[],o}; }
function score(A,ay,errs,truth){ const W=wordsOf(ay), n=W.length; A.w+=n; A.c++; const R=errs.filter(e=>e.sev==='red'), Y=errs.filter(e=>e.sev!=='red');
  const T=truth!=null?Engine.explain(ay,truth,null).filter(e=>!(e.kind==='insert'&&(e.uth[0]<=0||e.uth[0]>=ay.u.length-1))):[];
  for(let w=0;w<n;w++){ const t=T.filter(e=>wordIx(W,e)===w), r=R.filter(e=>wordIx(W,e)===w), y=Y.filter(e=>wordIx(W,e)===w); const tk=new Set(t.map(cls)), rk=new Set(r.map(cls)), yk=new Set(y.map(cls));
    for(const k of ['jali','madd','taj']){ const a=A[k]=A[k]||{t:0,rt:0,yt:0,rf:0,yf:0}; const any=tk.size>0; if(tk.has(k)){ a.t++; if(rk.size) a.rt++; else if(yk.size) a.yt++; } if(rk.has(k)&&!tk.has(k)&&!(any)) a.rf++; if(yk.has(k)&&!any) a.yf++; }
    if(r.length&&!t.length){ A.rf++; for(const e of r){ const z=e.kind+' '+ay.u.slice(W[w][0],W[w][1])+' '+(e.exp||'')+'→'+(e.got||e.predLen||''); A.ex[z]=(A.ex[z]||0)+1; } } if(y.length&&!r.length&&!t.length) A.yf++; } }
const fresh=()=>({w:0,c:0,rf:0,yf:0,no:0,lost:0,ex:{}});
const show=(name,A)=>{ const p=(a,b)=>b?(100*a/b).toFixed(1):'-'; let s=name+' | clips '+A.c+' words '+A.w+' | falseRed/100 '+p(A.rf,A.w)+' falseYel/100 '+p(A.yf,A.w); for(const k of ['jali','madd','taj']) if(A[k]&&A[k].t) s+=' | '+k+' true '+A[k].t+' red '+p(A[k].rt,A[k].t)+'% +yel '+p(A[k].rt+A[k].yt,A[k].t)+'%'; if(A.no||A.lost) s+=' | unfinished '+A.no+' lost '+A.lost; out(s); if(Q.get('ex')) out('   '+Object.entries(A.ex).sort((a,b)=>b[1]-a[1]).slice(0,+Q.get('ex')).map(x=>x[1]+'× '+x[0]).join(' ؛ ')); };
async function main(q){ Q=q; D=await (await fetch('data/hafs.json')).json(); for(const a of D.ayat){ if(typeof a.m==='string') a.m=JSON.parse(a.m); if(typeof a.r==='string') a.r=JSON.parse(a.r); idx[a.s+':'+a.a]=a; }
  Engine.setAlphabet(D.chunk_re,D.harakat,D.residuals); Engine.setStops(await (await fetch('data/stops.json?v=1')).json()); if(q.get('p')&&Engine.setParams) Engine.setParams(JSON.parse(q.get('p')));
  const nw=+(q.get('w')||Math.max(1,Math.min(4,(navigator.hardwareConcurrency||2)-1))); st('تشغيل '+nw); await workers(nw,q.get('m')); out('cores '+navigator.hardwareConcurrency+' workers '+nw+' engine '+(q.get('e')||'live')+' p '+(q.get('p')||''));
  if(window.LabExtra) await LabExtra({D,idx,WK,pool,audio,condition,qdat,refset,retasy,out,st,Q});
  const mode=q.get('mode')||'whole', sets=(q.get('sets')||'qdat').split(','), conds=(q.get('cond')||'clean').split(','), N=+(q.get('n')||20), half=q.get('half'); const res={};
  for(const s of sets){ let items; if(s==='qdat'){ items=await qdat(); if(half!=null) items=items.filter(x=>x.half===+half); if(q.get('n')) items=items.slice(0,N); }
    else if(s.startsWith('ref:')) items=refset(s.slice(4),N,q.get('where')); else if(s.startsWith('retasy')){ items=await retasy(N,s.split(':')[1]||'correct'); continue; }
    for(const c of conds){ const A=fresh(), t0=performance.now(); let k0=0; await pool(items,async(it,run,k)=>{ let x=await audio(it.key,it.url); if(x.length>29*SR) return; x=condition(x,c,k); const r=await judge(Engine,it.ay,x,run,mode); if(r.no) A.no++; if(r.lost) A.lost++; score(A,it.ay,r.errs,it.truth); }); A.sec=Math.round((performance.now()-t0)/1000); show(s+' ['+c+'] '+mode+' '+A.sec+'s',A); } }
  document.title='LABDONE'; st('انتهى'); }
window.Lab={main}; })();
/* ?dump=1: every place where the model heard something else, with its features and whether the hand transcript says the learner really erred there */
window.LabExtra=async function(L){ const q=L.Q; if(!q.get('dump')) return; const E=Engine, D=L.D, V0=D.vocab, SR=16000;
  const views=(q.get('views')||'base,x0.93,x1.08,bright').split(','), conds=(q.get('cond')||'clean').split(','), N=+(q.get('n')||400), rows=[]; let items=[]; for(const s of (q.get('sets')||'qdat').split(',')) items=items.concat(s==='qdat'?(await L.qdat()):L.refset(s.slice(4),N,q.get('where')));
  if(q.get('half')!=null) items=items.filter(x=>x.half===+q.get('half')); items=items.slice(0,N);
  const bright=x=>{ const a=Math.exp(-2*Math.PI*1500/SR), y=new Float32Array(x.length); let l=0; for(let i=0;i<x.length;i++){ l=a*l+(1-a)*x[i]; y[i]=l+2*(x[i]-l); } return y; };
  for(const c of conds) await L.pool(items,async(it,run,k)=>{ let x=await L.audio(it.key,it.url); if(x.length>28*SR) return; x=L.condition(x,c,k); const ay=it.ay, O=[];
    for(const v of views){ const y=v==='base'?x:v==='bright'?bright(x):L.condition(x,v,k); const o=await E.inferLong(y,run); O.push({o,tm:E.timing(ay,o.lp,o.T,o.V,V0),dec:E.ctcGreedy(o.lp,o.T,o.V,V0)}); }
    const T=it.truth!=null?E.explain(ay,it.truth,null):[], cl=e=>e.kind==='madd'?'m':(e.kind==='ghunnah'||e.kind==='shadda'||e.kind==='tajweed')?'t':'j';
    const W=[]; { let s=0; for(let i=0;i<=ay.u.length;i++) if(i===ay.u.length||ay.u[i]===' '){ W.push(i); s=i+1; } } const wi=e=>W.findIndex(z=>e.uth[0]<=z);
    const b=O[0]; if(!b.tm) return; let errs=E.explain(ay,b.dec.text,b.dec.probs); errs=E.joinForms(ay,E.dropStopForms(ay,errs,b.tm)); const V=E.verify(ay,errs.map(e=>({...e})),b.o.lp,b.o.T,b.o.V,V0), qv=V.quality;
    const hears=errs.map(e=>O.slice(1).map(z=>{ const E2=E.explain(ay,z.dec.text,z.dec.probs); return E2.some(f=>f.g===e.g&&f.op===e.op)?(E2.some(f=>f.g===e.g&&f.op===e.op&&f.hg===e.hg)?2:1):0; }).join(''));
    errs.forEach((e,i)=>{ if(e.kind==='insert'&&(e.uth[0]<=0||e.uth[0]>=ay.u.length-1)) return; const w=wi(e), t=T.filter(z=>wi(z)===w), same=t.some(z=>z.g===e.g&&cl(z)===cl(e)); let c0=1; { const g=b.tm.gStart; if(e.op!=='insert') for(let j=g[e.g];j<g[e.g+1];j++) c0=Math.min(c0,b.tm.A.conf[j]); }
      const f=V.find(z=>z.g===e.g&&z.kind===e.kind&&z.op===e.op); rows.push([k,e.g,cl(e)+e.op[0],same?2:t.length?1:0,(e.exp||'')+'>'+(e.got||''),+c0.toFixed(2),+(e.conf??1).toFixed(2),+qv.toFixed(2),f?f.sev[0]:'-',O.map(z=>{ const r=z.tm?E.weigh(e,z.tm,z.o.lp,z.o.V,z.o.T,V0):null; return r==null?'x':r.toFixed(1); }).join('/'),hears[i]].join(',')); });
    for(const z of T){ if(z.kind==='insert'&&(z.uth[0]<=0||z.uth[0]>=ay.u.length-1)) continue; if(!errs.some(e=>e.g===z.g&&cl(e)===cl(z))) rows.push([k,z.g,cl(z)+z.op[0],'MISS',(z.exp||'')+'>'+(z.got||z.hg||'')].join(',')); } });
  L.out(rows.join('\n')); document.title='LABDONE '+rows.length; L.st('انتهى'); await new Promise(()=>{}); };
/* ?cap=1: how much microphone sound is lost while the screen is busy, with the old and the new way of taking it */
{ const $=id=>document.getElementById(id), prev=window.LabExtra; window.LabExtra=async L=>{ if(!L.Q.get('cap')) return prev(L); const secs=10, busy=+(L.Q.get('busy')||300); $('st').innerHTML='<button id="cg">ابدأ</button>'; await new Promise(r=>$('cg').onclick=r);
  for(const way of ['script','worklet']){ const ac=new AudioContext({sampleRate:16000}); await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,1500))]); L.out(way+' state '+ac.state);
    const n=16000*secs, b=ac.createBuffer(1,n,16000), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(i+1)/n*0.9; const s=ac.createBufferSource(); s.buffer=b; const got=[]; let c;
    if(way==='worklet') c=await Engine.capture(ac,s,x=>got.push(Float32Array.from(x))); else { const p=ac.createScriptProcessor(2048,1,1); p.onaudioprocess=e=>got.push(Float32Array.from(e.inputBuffer.getChannelData(0))); s.connect(p); p.connect(ac.destination); c={kind:'script'}; }
    s.start(); const t0=performance.now(); while(performance.now()-t0<(secs+1)*1000){ const t=performance.now(); while(performance.now()-t<busy); await new Promise(r=>setTimeout(r,700)); }
    let samples=0,holes=0,last=0; for(const x of got) for(const v of x) if(v>0){ const i=Math.round(v/0.9*n); if(last&&i>last+3) holes++; if(i>last) samples++; last=i; } L.out(way+' ('+c.kind+') heard '+(100*samples/n).toFixed(1)+'% of the sound, holes '+holes+', screen busy '+busy+' ms in every '+(700+busy)); await ac.close(); }
  document.title='LABDONE'; L.st('انتهى'); await new Promise(()=>{}); }; }
