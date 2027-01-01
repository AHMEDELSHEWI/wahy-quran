// A saved mushaf's file opened by its index alone (his report Dec 31 2026: «بطيء جدا»): to open a file the reader of PDF files walks its list of pages one by one, and the
// Taysir files keep that list as one row of 685 leaves scattered from end to end, so the whole file (80 to 100 MB) was read for one page. Here the file's own index is read
// once, and a short tail is made from it: the same index in a small binary form, and the list of pages as one block. The reader is given the file with that tail behind it
// and then asks only for what the page itself needs. The file on the phone is not touched. Any file whose index is of another make is left to the ordinary way (null).
(function(){
const TX=new TextEncoder(), S=(b,a,z)=>{ let s=''; for(let i=a;i<z;i+=8192) s+=String.fromCharCode.apply(null,b.subarray(i,Math.min(z,i+8192))); return s; };
// the text of a dictionary that begins at i: from << to its own >>
function dict(t){ let i=t.indexOf('<<'), d=0; if(i<0) return ''; for(let k=i;k<t.length-1;k++){ const c=t[k]+t[k+1]; if(c==='<<'){ d++; k++; } else if(c==='>>'){ k++; if(!--d) return t.slice(i,k+1); } else if(t[k]==='('){ let q=1; for(k++;k<t.length&&q;k++){ if(t[k]==='\\') k++; else if(t[k]==='(') q++; else if(t[k]===')') q--; } k--; } } return ''; }
const ref=(t,k)=>{ const m=new RegExp('/'+k+'\\s+(\\d+)\\s+(\\d+)\\s+R').exec(t); return m?+m[1]:0; };
let WHY=0; const no=n=>{ WHY=n; return null; };   // (WHY: at which step a file was left to the ordinary way)
async function tail(size,read){ const e=S(await read(size-2048,size),0,2048), m=/startxref\s+(\d+)\s+%%EOF\s*$/.exec(e); if(!m) return no(1); const x0=+m[1]; if(!(x0>0&&x0<size)||size-x0>3e7) return no(2);
  const b=await read(x0,size); if(S(b,0,4)!=='xref') return no(3); const tr=e.lastIndexOf('trailer'), T=tr>=0?dict(e.slice(tr)):''; if(!T||/\/(Prev|XRefStm)\b|[^\x00-\x7f]/.test(T)) return no(4);
  const n0=+(/\/Size\s+(\d+)/.exec(T)||[])[1], root=ref(T,'Root'); if(!n0||!root) return no(5);
  // the index: rows of twenty bytes, «offset generation n|f»
  const off=new Uint32Array(n0+1), gen=new Uint16Array(n0+1), at=i=>b[i]-48; let p=4; const ws=()=>{ while(b[p]===10||b[p]===13||b[p]===32) p++; }, num=()=>{ ws(); let v=0, k=0; while(b[p]>=48&&b[p]<=57){ v=v*10+at(p++); k++; } return k?v:-1; };
  for(;;){ ws(); if(b[p]===116) break; const a=num(), c=num(); if(a<0||c<0) return no(6); ws(); for(let i=0;i<c;i++,p+=20){ let v=0; for(let k=0;k<10;k++){ const d=at(p+k); if(d<0||d>9) return no(7); v=v*10+d; } const f=b[p+17]; if(f!==110&&f!==102) return no(8); if(f===110&&a+i<=n0&&v<4294967295){ off[a+i]=v; gen[a+i]=(at(p+11)*10000+at(p+12)*1000+at(p+13)*100+at(p+14)*10+at(p+15)); } } }
  // (small pieces asked for together are read once, in blocks of 32 KB)
  const BK=new Map(), blk=i=>{ let q=BK.get(i); if(!q){ q=read(i*32768,Math.min(size,(i+1)*32768)); BK.set(i,q); q.catch(()=>{}); } return q; };
  async function bit(a,z){ if(z-a>65536) return read(a,z); const o=new Uint8Array(z-a); for(let i=a>>>15;i*32768<z;i++){ const c=await blk(i), s=i*32768; o.set(c.subarray(Math.max(0,a-s),z-s),Math.max(0,s-a)); } return o; }
  async function obj(n,raw){ if(!off[n]) return ''; for(const L of [2048,65536,1048576]){ const z=Math.min(size,off[n]+L), t=S(await bit(off[n],z),0,z-off[n]); if(!new RegExp('^\\s*'+n+'\\s+\\d+\\s+obj').test(t)) return ''; if(t.includes('endobj')) { const o=t.slice(0,t.indexOf('endobj')); return raw?o:dict(o); } } return ''; }
  const R=await obj(root), pr=ref(R,'Pages'), P=pr?await obj(pr):''; if(!P||/[^\x00-\x7f]/.test(P)) return no(9); const KID=/\/Kids\s*(?:\[[^\]]*\]|\d+\s+\d+\s+R)/, kids=async t=>{ const q=/\/Kids\s+(\d+)\s+\d+\s+R/.exec(t), k=/^[^\[]*\[([^\]]*)\]/.exec(q?await obj(+q[1],1):(/\/Kids[\s\S]*/.exec(t)||[''])[0]); return k?[...k[1].matchAll(/(\d+)\s+(\d+)\s+R/g)].map(x=>+x[1]):null; }, cnt=t=>+(/\/Count\s+(\d+)/.exec(t)||[])[1]||0;
  // the leaves in their order. The branches of the Taysir files give their own count as 0 (which is why the reader opened every leaf), so a branch's count is not trusted: when the first
  // and the last of its row are leaves, all are; otherwise every one is looked at. The whole must come to the count of the root, or the file is left to the ordinary way
  const isB=t=>/\/Kids\b/.test(t);
  async function leaves(t,deep){ const k=await kids(t); if(!k||deep>8) throw 0; if(!k.length) return k; if(k.length>2){ const e=await Promise.all([obj(k[0]),obj(k[k.length-1])]); if(e.some(x=>!x)) throw 0; if(!e.some(isB)) return k; }
    const D=await Promise.all(k.map(n=>obj(n))); if(D.some(x=>!x)) throw 0; return (await Promise.all(k.map((n,i)=>isB(D[i])?leaves(D[i],deep+1):[n]))).flat(); }
  let L; try{ L=await leaves(P,0); if(L.length!==cnt(P)||new Set(L).size!==L.length) throw 0; }catch(e){ if(e&&e.message) throw e; return no(10); } if(L.some(n=>!off[n])) return no(11);
  // every leaf in a small branch of its own, all of them side by side in the tail: the reader passes over a branch by its count, without opening the leaf
  const out=[]; let z=size; const put=t=>{ const u=TX.encode(t); out.push(u); z+=u.length; }, N=n0+1+L.length+1, o2=new Uint32Array(N), g2=new Uint16Array(N); o2.set(off.subarray(0,n0)); g2.set(gen.subarray(0,n0)); put('\n');
  const W0=n0+1; L.forEach((k,i)=>{ o2[W0+i]=z; g2[W0+i]=0; put((W0+i)+' 0 obj\n<</Type/Pages/Count 1/Parent '+pr+' 0 R/Kids['+k+' '+gen[k]+' R]>>\nendobj\n'); });
  o2[pr]=z; g2[pr]=gen[pr]; put(pr+' '+gen[pr]+' obj\n'+P.replace(KID,()=>'/Kids['+L.map((k,i)=>(W0+i)+' 0 R').join(' ')+']')+'\nendobj\n');
  const xn=N-1; o2[xn]=z; g2[xn]=0; const D=new Uint8Array(N*7); for(let i=0,q=0;i<N;i++,q+=7){ const v=o2[i]; if(!v) continue; D[q]=1; D[q+1]=v>>>24; D[q+2]=v>>>16; D[q+3]=v>>>8; D[q+4]=v; D[q+5]=g2[i]>>>8; D[q+6]=g2[i]; }
  const X=z; put(xn+' 0 obj\n'+T.replace(/\/Size\s+\d+/,'/Size '+N).replace(/>>$/,'/Type/XRef/W[1 4 2]/Index[0 '+N+']/Length '+D.length+'>>')+'\nstream\n'); out.push(D); z+=D.length; put('\nendstream\nendobj\nstartxref\n'+X+'\n%%EOF\n');
  const A=new Uint8Array(z-size); let q=0; for(const u of out){ A.set(u,q); q+=u.length; } return {tail:A,pages:L.length}; }
(typeof window==='undefined'?globalThis:window).FastPdf={tail,why:()=>WHY,V:1};
})();
