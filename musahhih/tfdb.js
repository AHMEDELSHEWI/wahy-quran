/* The open Quran database of مركز تفسير للدراسات القرآنية (CC BY 4.0, https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data), read in place:
   only the few pages of the file that hold a row are asked for (HTTP ranges), nothing is copied into the repository and no word of it is changed.
   A very small reader of the SQLite file format, tables only. TfDb.at(table,[s,a,w]) gives the rows of an ayah or a word; TfDb.row(table,rowid); TfDb.scan(table,from,n). */
(function(){
'use strict';
const URL_=window.TFDB_URL||'https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data/resolve/dbbfa77518a724a10e72d8d7fd48d2d36a50fa9e/quran.db', CH=window.TFDB_CH||16384, KEEP=window.TFDB_CH?'':'mus-tfdb-v1';   // one fixed edition of the file, so that pieces kept on the device always belong together
const MEM=new Map(); let HEAD=null;
// one piece of CH bytes, from memory, from the device, or from the centre's file
function piece(i){ if(MEM.has(i)) return MEM.get(i); const p=(async()=>{ const key='https://tfdb.local/'+CH+'/'+i; let C=null;
    if(KEEP) try{ C=await caches.open(KEEP); const h=await C.match(key); if(h) return new Uint8Array(await h.arrayBuffer()); }catch(e){}
    const r=await fetch(URL_,{headers:{Range:'bytes='+i*CH+'-'+((i+1)*CH-1)}}); if(r.status!==206) throw new Error('tfdb '+r.status);
    const b=await r.arrayBuffer(); try{ if(C) await C.put(key,new Response(b.slice(0))); }catch(e){} return new Uint8Array(b); })();
  MEM.set(i,p); p.catch(()=>MEM.delete(i)); return p; }
async function bytes(o,n){ const a=Math.floor(o/CH), z=Math.floor((o+n-1)/CH), P=await Promise.all(Array.from({length:z-a+1},(_,k)=>piece(a+k)));
  if(P.length===1) return P[0].subarray(o-a*CH,o-a*CH+n); const out=new Uint8Array(n); let at=0; P.forEach((p,k)=>{ const s=k?0:o-a*CH, part=p.subarray(s,Math.min(p.length,s+n-at)); out.set(part,at); at+=part.length; }); return out; }
const u16=(b,o)=>b[o]<<8|b[o+1], u32=(b,o)=>((b[o]<<24)>>>0)+(b[o+1]<<16)+(b[o+2]<<8)+b[o+3];
function vi(b,o){ let v=0; for(let i=0;i<9;i++){ const c=b[o+i]; if(i===8) return [v*256+c,9]; v=v*128+(c&127); if(c<128) return [v,i+1]; } }
const TD=new TextDecoder();
function rec(b){ const h=vi(b,0); let p=h[1], d=h[0]; const out=[]; while(p<h[0]){ const [t,n]=vi(b,p); p+=n; let L=0, v=null;
    if(t>=1&&t<=6){ L=[0,1,2,3,4,6,8][t]; v=b[d]>127?-1:0; for(let i=0;i<L;i++) v=v*256+b[d+i]; } else if(t===7){ L=8; v=new DataView(b.buffer,b.byteOffset+d,8).getFloat64(0); }
    else if(t===8) v=0; else if(t===9) v=1; else if(t>=12){ L=(t-(t&1?13:12))/2; v=t&1?TD.decode(b.subarray(d,d+L)):b.slice(d,d+L); } d+=L; out.push(v); } return out; }
async function open(){ return HEAD||(HEAD=(async()=>{ const b=await bytes(0,100); if(TD.decode(b.subarray(0,15))!=='SQLite format 3') throw new Error('tfdb head'); let ps=u16(b,16); if(ps===1) ps=65536;
    const H={ps,us:ps-b[20],T:{}}; const L=[]; await walk(H,1,-Infinity,(id,r)=>{ L.push(r); return true; });
    for(const r of L) if(r[0]==='table'&&r[3]) H.T[r[1]]={root:r[3],sql:r[4],cols:cols(r[4])}; return H; })().catch(e=>{ HEAD=null; throw e; })); }
// the columns' names, and which one is only another name of the row's number
function cols(sql){ const s=String(sql||''), a=s.indexOf('('); let d=0, cur='', L=[]; for(const c of s.slice(a+1,s.lastIndexOf(')'))){ if(c==='(') d++; if(c===')') d--; if(c===','&&!d){ L.push(cur); cur=''; } else cur+=c; } L.push(cur);
  return L.map(x=>x.trim()).filter(x=>x&&!/^(primary|unique|foreign|check|constraint)\b/i.test(x)).map(x=>({n:x.match(/^["'`\[]?([^"'`\]\s]+)/)[1],id:/integer\s+primary\s+key/i.test(x)})); }
async function pg(H,n){ return bytes((n-1)*H.ps,H.ps); }
async function cell(H,b,o){ const [P,n1]=vi(b,o), [id,n2]=vi(b,o+n1), s=o+n1+n2, X=H.us-35; if(P<=X) return [id,rec(b.subarray(s,s+P))];
  const M=Math.floor((H.us-12)*32/255)-23, K=M+(P-M)%(H.us-4), loc=K<=X?K:M, out=new Uint8Array(P); out.set(b.subarray(s,s+loc)); let at=loc, nx=u32(b,s+loc);
  while(nx&&at<P){ const q=await pg(H,nx); nx=u32(q,0); const n=Math.min(P-at,H.us-4); out.set(q.subarray(4,4+n),at); at+=n; } return [id,rec(out)]; }
// every row from the number `from` on, in order, until f gives false
async function walk(H,n,from,f){ const b=await pg(H,n), h=n===1?100:0, t=b[h], c=u16(b,h+3);
  if(t===13){ for(let i=0;i<c;i++){ const o=u16(b,h+8+2*i); const [,k]=vi(b,o); if(vi(b,o+k)[0]<from) continue; const [id,r]=await cell(H,b,o); if(f(id,r)===false) return false; } return true; }
  if(t!==5) throw new Error('tfdb page '+t);
  for(let i=0;i<=c;i++){ let kid; if(i<c){ const o=u16(b,h+12+2*i); kid=u32(b,o); if(vi(b,o+4)[0]<from) continue; } else kid=u32(b,h+8); if(await walk(H,kid,from,f)===false) return false; } return true; }
const obj=(T,id,r)=>{ const o={}; T.cols.forEach((c,i)=>o[c.n]=c.id&&r[i]==null?id:r[i]); o._id=id; return o; };
async function table(t){ const H=await open(), T=H.T[t]; if(!T) throw new Error('tfdb table '+t); return [H,T]; }
async function scan(t,from,n){ const [H,T]=await table(t), L=[]; await walk(H,T.root,from==null?-Infinity:from,(id,r)=>{ L.push(obj(T,id,r)); return L.length<n; }); return L; }
async function row(t,id){ const L=await scan(t,id,1); return L[0]&&L[0]._id===id?L[0]:null; }
async function last(t){ const [H,T]=await table(t); let n=T.root; for(;;){ const b=await pg(H,n), h=n===1?100:0, c=u16(b,h+3); if(b[h]===5){ n=u32(b,h+8); continue; } if(!c) return 0; const o=u16(b,h+8+2*(c-1)); return vi(b,o+vi(b,o)[1])[0]; } }
const KEYS=[['surahNo','sura'],['ayahNo','aya'],['wordNo']];
const cmp=(o,k)=>{ for(let i=0;i<k.length;i++){ const n=KEYS[i].find(x=>x in o); const d=Number(o[n])-k[i]; if(d) return d; } return 0; };
// the rows of an ayah [s,a] or a word [s,a,w]: the tables stand in the mushaf's order, so the first one is found by halving
async function at(t,k){ let lo=1, hi=await last(t); while(lo<hi){ const m=Math.floor((lo+hi)/2), r=(await scan(t,m,1))[0]; if(!r||cmp(r,k)>=0) hi=m; else lo=r._id+1; }
  const [H,T]=await table(t), L=[]; await walk(H,T.root,lo,(id,r)=>{ const o=obj(T,id,r); if(cmp(o,k)) return false; L.push(o); return true; }); return L; }
window.TfDb={open,scan,row,at,last,URL:URL_};
})();
