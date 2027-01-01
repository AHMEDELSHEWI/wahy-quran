// مُصحِّح التلاوة — the files he picked himself (his own books, and the matn's recording), each picked once and kept for good.
// His words, Jan 1 2027: «ملفات كتبي انا عايز اعملها مره واحده فقط … اعملها مره واحده وخلاص», «ما عدتش تعملها تاني».
// Where a file is kept: in the Android app, in the app's own folder (Own.java, from app 15 on); in a browser, in IndexedDB. What was kept in the app's
// IndexedDB before is moved to that folder by itself, a little at a time, and is taken out of IndexedDB only when the copy is whole.
//   OwnLib.get(k)     the file (a Blob, or one that reads like a Blob: slice, arrayBuffer, text, size, name; .href = its address in the app), or null
//   OwnLib.read(k)    as get, but a store that could not be read is an error, never «nothing there»
//   OwnLib.put(k,v)   keeps it, and returns only when it is whole; throws when there is no room
//   OwnLib.del(k), .keys()
//   OwnLib.why(k)     after get() gave null: '' = he never picked it, 'busy' = it is kept but could not be read now, 'gone' = it was kept and is no longer there
//                     (said once: after it the key counts as never picked). Before asking him for a file, ask this first: only '' may show the picker as if for the first time
//   OwnLib.here       true in the app that keeps the files itself
// Nothing of this leaves the device.
window.OwnLib=(()=>{ 'use strict';
const LIB=window.MusahhihLib, NAT=LIB&&typeof LIB.ownList==='function'?LIB:null, nap=ms=>new Promise(r=>setTimeout(r,ms)), DBN='mus-ownlib', LIST='mb:list';
// ---------- the browser's store. Android can end the process that holds it while the page lives on: every later read then failed, and a kept file looked as if it was not there.
// The connection is opened again, and a read or a write that failed is done once more ----------
let dbp=null; const db=()=>dbp||(dbp=new Promise((ok,no)=>{ const r=indexedDB.open(DBN,1); r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains('f')) r.result.createObjectStore('f'); }; r.onsuccess=()=>{ const d=r.result; d.onclose=()=>{ dbp=null; }; d.onversionchange=()=>{ d.close(); dbp=null; }; ok(d); }; r.onerror=()=>no(r.error); r.onblocked=()=>{}; }).catch(e=>{ dbp=null; throw e; }));
const once=async(m,f)=>{ const D=await db(); return new Promise((ok,no)=>{ const t=D.transaction('f',m), q=f(t.objectStore('f')); t.oncomplete=()=>ok(q&&q.result); t.onerror=()=>no(t.error||new Error('store')); t.onabort=()=>no(t.error||new Error('abort')); }); };
const full=e=>/quota/i.test(String(e&&e.name)+(e&&e.message));
const tx=async(m,f)=>{ for(let n=0;;n++) try{ return await once(m,f); }catch(e){ if(full(e)||n>1) throw e; if(!/Abort|Constraint|DataClone/.test(e&&e.name||'')) dbp=null; await nap(250*(n+1)); } };
// ---------- the app's own folder ----------
const B8=new TextEncoder(), nk=k=>{ let s=''; for(const b of B8.encode(k)) s+=(b>47&&b<58)||(b>64&&b<91)||(b>96&&b<123)||b===45?String.fromCharCode(b):'_'+b.toString(16).padStart(2,'0'); if(s.length<=190) return s; let h=5381,g=52711; for(const b of B8.encode(k)){ h=(h*33^b)>>>0; g=(g*31^b)>>>0; } return s.slice(0,150).replace(/_.?$/,'')+'-h'+h.toString(36)+g.toString(36); };
const kn=s=>{ try{ return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(s.match(/_[0-9a-f]{2}|[^_]/g)||[],c=>c.length>1?parseInt(c.slice(1),16):c.charCodeAt(0))); }catch(e){ return s; } };
let HAVE=null; const have=()=>{ if(!NAT) return {}; if(!HAVE) try{ HAVE=JSON.parse(NAT.ownList())||{}; }catch(e){ return {}; } return HAVE; };
async function bytes(u,a,z){ let why=''; for(let n=0;n<4;n++){ if(n) await nap(200*n); try{ const q=await fetch(u,{headers:{Range:'bytes='+a+'-'+(z-1)},cache:'no-store'}); if(q.status!==206&&!(q.status===200&&a===0)){ why=q.status; if(q.body) q.body.cancel().catch(()=>{}); continue; } const b=await q.arrayBuffer(); if(b.byteLength===z-a) return b; if(q.status===200&&b.byteLength>z-a) return b.slice(0,z-a); why='short '+b.byteLength; }catch(e){ why=e&&e.message||e; } } throw new Error('read: '+why); }
class OFile extends Blob { constructor(u,size,name,type,from){ super([]); const s={href:u,size,name,type,_a:from||0,lastModified:0}; for(const k in s) Object.defineProperty(this,k,{value:s[k]}); }
  slice(a=0,z=this.size,t){ const N=this.size, f=v=>v<0?Math.max(0,N+v):Math.min(N,v), x=f(a), y=Math.max(x,f(z)); return new OFile(this.href,y-x,this.name,t||this.type,this._a+x); }
  async arrayBuffer(){ const N=this.size, S=8<<20; if(!N) return new ArrayBuffer(0); if(N<=S) return bytes(this.href,this._a,this._a+N); const o=new Uint8Array(N); for(let i=0;i<N;i+=S) o.set(new Uint8Array(await bytes(this.href,this._a+i,this._a+Math.min(N,i+S))),i); return o.buffer; }
  async text(){ return new TextDecoder().decode(await this.arrayBuffer()); }
  stream(){ const me=this; let i=0; return new ReadableStream({async pull(c){ if(i>=me.size) return c.close(); const z=Math.min(me.size,i+(1<<20)); c.enqueue(new Uint8Array(await me.slice(i,z).arrayBuffer())); i=z; }}); } }
const ofile=k=>{ const h=have()[nk(k)]; return h?new OFile(new URL('__lib/own/'+nk(k),document.baseURI).href,h[0],h[1],k.startsWith('a:')?'audio/mpeg':'application/pdf'):null; };
const b64=b=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).slice(String(r.result).indexOf(',')+1)); r.onerror=()=>no(r.error); r.readAsDataURL(b); });
let Q=Promise.resolve(); const lock=f=>{ const p=Q.then(f,f); Q=p.catch(()=>{}); return p; };   // the app takes one file at a time piece by piece
const noRoom=()=>Object.assign(new Error('no room'),{name:'QuotaExceededError'});
// calm: a copy made behind his reading goes slowly
async function natPut(k,b,calm){ const n=nk(k), name=b.name||'', size=b.size; let r='nofile';
  if(!calm&&b instanceof File){ r=NAT.ownTake(n,name,String(size)); if(r==='started') for(;;){ await nap(90); const s=JSON.parse(NAT.ownState(n)); if(s.s==='run') continue; r=s.s; break; } }
  if(r==='full') throw noRoom();
  if(r!=='done') r=await lock(async()=>{ const a=NAT.ownBegin(n,String(size)); if(a==='full') throw noRoom(); if(a!=='ok') return 'fail'; const S=calm?786432:3<<20; for(let i=0;i<size;i+=S){ const w=NAT.ownBytes(n,await b64(b.slice(i,i+S))); if(w==='full') throw noRoom(); if(w!=='ok') return 'fail'; if(calm){ await nap(40); while(document.body&&document.body.classList.contains('live')) await nap(3000); } } return NAT.ownEnd(n,name,String(size))==='ok'?'done':'fail'; });
  if(r!=='done') return 0; have()[n]=[size,name]; HAVE=null; const h=have()[n]; return h&&h[0]===size?1:0; }
// ---------- what he has picked, by name: so that a store that is empty or shut is never taken for a book he has not chosen ----------
const RK='mus.ownreg', lsg=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, keepS=(k,s)=>{ try{ localStorage.setItem(k,s); }catch(e){ try{ localStorage.removeItem(k); }catch(x){} } try{ if(LIB&&LIB.keep) LIB.keep(k,s); }catch(e){} }, keptS=k=>{ let a=null; try{ if(LIB&&LIB.kept) a=LIB.kept(k); }catch(e){} return a||lsg(k); };
let REG=null; const reg=()=>{ if(!REG) try{ REG=JSON.parse(keptS(RK))||{}; }catch(e){ REG={}; } return REG; }, mark=(k,v)=>{ const R=reg(); if(v) R[k]=v; else if(!(k in R)) return; else delete R[k]; keepS(RK,JSON.stringify(R)); };
const isFile=v=>v&&(v instanceof Blob?v.size:v instanceof ArrayBuffer?v.byteLength:0)>0, asBlob=v=>v instanceof ArrayBuffer?new Blob([v],{type:'application/pdf'}):v;
// the list of his books (myfiles.js) is written in two places, and either is enough
const LK='mus.mblist', join=(a,b)=>{ if(!a) return b; if(!b) return a; const K=new Set(a.map(f=>f.k)); return a.concat(b.filter(f=>!K.has(f.k))); };
async function readRaw(k){ const o=ofile(k); if(o) return o; if(k===LIST){ let m=null; try{ m=JSON.parse(keptS(LK)); }catch(e){} let x=null, er=null; try{ x=await tx('readonly',s=>s.get(k)); }catch(e){ er=e; } if(er&&!m) throw er; if(x&&!m) keepS(LK,JSON.stringify(x)); return join(x,m)||undefined; } return tx('readonly',s=>s.get(k)); }
const alias=k=>/^[uo]:/.test(k)&&window.MyBooks?MyBooks.alias(k):null;
// ---------- the same program stands twice on his phone: the app, and the browser that a link opens. Each keeps its own files and neither can see the other's, so a book chosen in
// the app was asked for again in the browser. Chrome tells a page that its app is installed (the app names this site in its manifest, from 15 on); then a button opens it ----------
const APPU='intent://open#Intent;scheme=musahhih;package=io.github.ahmedelshewi.musahhih;end';
let APQ=null; const app=()=>APQ||(APQ=(async()=>{ if(LIB||!/Android/.test(navigator.userAgent)||!navigator.getInstalledRelatedApps) return false; try{ const y=(await navigator.getInstalledRelatedApps()).some(a=>a.id==='io.github.ahmedelshewi.musahhih'); if(y) document.documentElement.classList.add('hasapp'); return y; }catch(e){ return false; } })());
{ const st=document.createElement('style'); st.textContent='.oappo{display:none}.hasapp .oappo{display:inline-block;min-height:44px;line-height:44px;box-sizing:border-box;padding:0 20px;border-radius:22px;background:#1f5f35;color:#fff!important;font-size:17px;font-weight:700;text-decoration:none}'; (document.head||document.documentElement).append(st); }
const DEF={
  here:!!NAT, OFile,
  get:k=>readRaw(k).catch(e=>{ DEF.err=String(e); return null; }).then(x=>x||alias(k)||null),
  read:k=>readRaw(k),
  async put(k,v){ if(k===LIST){ let s=''; try{ s=JSON.stringify(v); }catch(e){} if(s) keepS(LK,s); try{ await tx('readwrite',o=>o.put(v,k)); }catch(e){ if(keptS(LK)!==s) throw e; } return; }
    if(isFile(v)){ const b=asBlob(v); if(NAT){ if(await natPut(k,b)){ mark(k,[b.name||'',b.size]); tx('readwrite',o=>o.delete(k)).catch(()=>{}); return; } }
      await tx('readwrite',o=>o.put(v,k)); const q=await tx('readonly',o=>o.get(k)); if(!isFile(q)||asBlob(q).size!==b.size) throw new Error('not kept'); mark(k,[b.name||'',b.size]); return; }
    await tx('readwrite',o=>o.put(v,k)); },
  async del(k){ mark(k); if(NAT){ const n=nk(k); if(have()[n]){ NAT.ownDel(n); HAVE=null; } } await tx('readwrite',o=>o.delete(k)); },
  raw:()=>tx('readonly',s=>s.getAllKeys()).then(a=>[...new Set(a.concat(Object.keys(have()).map(kn)))]),
  keys:()=>DEF.raw().catch(()=>Object.keys(have()).map(kn)).then(a=>window.MyBooks?MyBooks.aliases().then(b=>a.concat(b)):a),
  async why(k){ if(/^u:/.test(k)&&window.MyBooks&&MyBooks.keyOf){ const a=await MyBooks.keyOf(k.slice(2)); if(a==='?') return 'busy'; if(a) k=a; } if(!(k in reg())) return ''; if(have()[nk(k)]) return 'busy'; let K; try{ K=await DEF.raw(); }catch(e){ return 'busy'; } if(K.includes(k)) return 'busy'; mark(k); return 'gone'; },
  // a file of 400 MB opens at once: only the bytes of the pages shown are read
  doc(pj,blob){ const T=new pj.PDFDataRangeTransport(blob.size,null); T.requestDataRange=(b,e)=>{ blob.slice(b,e).arrayBuffer().then(x=>T.onDataRange(b,new Uint8Array(x))).catch(()=>{}); }; return pj.getDocument({range:T,length:blob.size,rangeChunkSize:1<<19,disableAutoFetch:true,isEvalSupported:false}).promise; },
  app, appUrl:APPU, appBtn:'<a class="oappo" href="'+APPU+'">افتح التطبيق</a>',
  _:{nk,kn,have,reg,move,tx} };
// ---------- what the app's page kept before is moved to the app's folder, file by file ----------
let MV=0; async function move(){ if(!NAT||MV) return 0; MV=1; let c=0; try{ for(const k of await tx('readonly',s=>s.getAllKeys())){ if(typeof k!=='string'||k===LIST) continue; const v=await tx('readonly',s=>s.get(k)); if(!isFile(v)) continue; const b=asBlob(v); if(!have()[nk(k)]&&!await natPut(k,b,1)) continue; if(have()[nk(k)][0]!==b.size) continue; mark(k,[b.name||have()[nk(k)][1],b.size]); await tx('readwrite',s=>s.delete(k)); c++; } }catch(e){ DEF.err=String(e); } finally{ MV=0; } return c; }
// what was kept by a version that wrote no names down: written down now
async function enrol(){ try{ const R=reg(); let c=0; for(const k of await DEF.raw()) if(typeof k==='string'&&!(k in R)&&(/^(?:mb:f|u|a):/.test(k)||k==='bridges')){ R[k]=['',0]; c++; } if(c) keepS(RK,JSON.stringify(R)); }catch(e){} }
addEventListener('load',()=>{ app(); setTimeout(enrol,6000); if(NAT) setTimeout(move,25000); });
return DEF; })();
