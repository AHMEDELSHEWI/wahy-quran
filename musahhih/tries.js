/* كل مرة قال فيها الكلمة (قوله ٢ يناير ٢٠٢٧: «احفظ التسجيلات كلها السابقة للكلمة، مش بس آخر تسجيل»).
   Every time he said a word that is among his mistakes: the sound of the word alone, when, and whether it was wrong (0), right (1) or not known (null).
   Kept on this phone only, in a place of its own (IndexedDB mus-tries); it goes when the word leaves his list. Filled by index.html (tellSoon, keepTries), shown by natija.js. */
window.Tries=(()=>{ 'use strict';
const SR=16000, KEY='mus.tries', PER=12, M=new Map(), ASKED=new Map(); let HOLD=new Set(), Q=Promise.resolve();
const tight=()=>{ try{ return !!(window.Phone&&Phone.tight&&Phone.tight()); }catch(e){ return false; } }, CAP=()=>tight()?2e6:9e6;
// what is kept, known without opening it: id -> [bytes, when last written]
let IX=null; const ix=()=>{ if(!IX) try{ IX=JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ IX={}; } return IX; }, saveIx=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(IX)); }catch(e){} };
let DB=null; const db=()=>DB||(DB=new Promise((ok,no)=>{ const q=indexedDB.open('mus-tries',1); q.onupgradeneeded=()=>q.result.createObjectStore('t'); q.onsuccess=()=>{ q.result.onversionchange=()=>{ q.result.close(); DB=null; }; ok(q.result); }; q.onerror=()=>{ DB=null; no(q.error); }; }));
const tx=async(m,f)=>{ const D=await db(); return new Promise((ok,no)=>{ const t=D.transaction('t',m), q=f(t.objectStore('t')); t.oncomplete=()=>ok(q&&q.result); t.onerror=t.onabort=()=>no(t.error); }); };
function load(id){ if(M.has(id)) return Promise.resolve(M.get(id)); if(!ix()[id]) return Promise.resolve([]); let p=ASKED.get(id); if(!p){ p=tx('readonly',s=>s.get(id)).then(L=>{ L=Array.isArray(L)?L:[]; if(!M.has(id)) M.set(id,L); return M.get(id); },()=>[]).then(L=>{ ASKED.delete(id); return L; }); ASKED.set(id,p); } return p; }
// the word alone, as loud as the sheikh's, with a soft edge
function clip(x){ const n=x.length, z=new Int16Array(n), f=Math.min(n>>2,190); let pk=0; for(const v of x) pk=Math.max(pk,Math.abs(v)); const g=pk>0&&pk<0.5?Math.min(8,0.8/pk):pk>1?1/pk:1; for(let i=0;i<n;i++) z[i]=x[i]*g*Math.min(1,(i+1)/f,(n-i)/f)*32767; return z; }
// o: {sid the recitation, at and to its place in that recitation's sound (samples; null when not known), ok}
function add(id,x,o){ if(!x||x.length<SR*0.08||x.length>SR*6) return Q; const z=clip(x), t=Date.now(); HOLD.add(id); return Q=Q.then(async()=>{ const L=await load(id); M.set(id,L);
    const d=L.find(q=>q.sid===o.sid&&(o.at!=null&&q.at!=null?Math.min(q.to,o.to)-Math.max(q.at,o.at)>0.4*Math.min(q.to-q.at,o.to-o.at):q.ok===o.ok&&t-q.t<6e4)); if(d){ if(o.ok===0||d.ok==null) d.ok=o.ok; return; }   // the same time, heard once more: what was told wrong stays wrong
    L.push({t,sid:o.sid,at:o.at,to:o.to,ok:o.ok,z}); L.sort((p,q)=>p.sid-q.sid||(p.at==null||q.at==null?p.t-q.t:p.at-q.at));
    while(L.length>PER){ let i=L.findIndex((q,i)=>i&&i<L.length-1&&q.ok!==0); if(i<0) i=1; const u=L[i].u; if(u) URL.revokeObjectURL(u); L.splice(i,1); } }).catch(e=>console.warn(e)); }
// the words of his list are written down; the rest stay until the page is closed. keep(id): is this word among his mistakes
function flush(keep){ const H=[...HOLD]; HOLD=new Set(); return Q=Q.then(async()=>{ let ch=0; for(const id of H){ const L=M.get(id); if(!L||!L.length||!keep(id)) continue; const V=L.map(({t,sid,at,to,ok,z})=>({t,sid,at,to,ok,z})); await tx('readwrite',s=>s.put(V,id)); ix()[id]=[V.reduce((n,q)=>n+q.z.length*2,0),Date.now()]; ch=1; }
    let n=0; const E=Object.entries(ix()).sort((a,b)=>b[1][1]-a[1][1]); for(const [id,v] of E){ n+=v[0]; if(n>CAP()){ await tx('readwrite',s=>s.delete(id)); delete IX[id]; ch=1; } } if(ch) saveIx(); }).catch(e=>console.warn(e)); }
// what is no longer among his mistakes goes, its sound with it
function sweep(keep){ return Q=Q.then(async()=>{ let ch=0; for(const id of Object.keys(ix())) if(!keep(id)){ await tx('readwrite',s=>s.delete(id)); delete IX[id]; M.delete(id); ch=1; } if(ch) saveIx(); }).catch(e=>console.warn(e)); }
function wav(z){ const n=z.length, b=new ArrayBuffer(44+n*2), v=new DataView(b), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); }; w(0,'RIFF'); v.setUint32(4,36+n*2,true); w(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,SR,true); v.setUint32(28,2*SR,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,'data'); v.setUint32(40,n*2,true); for(let i=0;i<n;i++) v.setInt16(44+i*2,z[i],true); return URL.createObjectURL(new Blob([b],{type:'audio/wav'})); }
// what is known now, and whether more is on the phone
const of=id=>M.get(id)||[], more=id=>!M.has(id)&&!!ix()[id], url=(id,i)=>{ const q=of(id)[i]; return q?q.u||(q.u=wav(q.z)):null; };
return {add,flush,sweep,load,of,more,url,done:()=>Q,size:()=>Object.values(ix()).reduce((n,v)=>n+v[0],0)};
})();
