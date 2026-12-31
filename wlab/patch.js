// adds inner values of an ONNX model to its outputs, by its bytes alone (no library)
'use strict';
const rv=(b,i)=>{ let s=0,v=0; for(;;){ const c=b[i++]; v+=(c&127)*2**s; s+=7; if(c<128) return [v,i]; } };
const wv=n=>{ const o=[]; while(n>127){ o.push(n%128|128); n=Math.floor(n/128); } o.push(n); return o; };
module.exports=(b,names)=>{ let i=0,at=-1,g0=0,gl=0; while(i<b.length){ const s=i; let k,l; [k,i]=rv(b,i); const w=k&7; if(w===0) [l,i]=rv(b,i); else if(w===2){ [l,i]=rv(b,i); if(k>>3===7){ at=s; g0=i; gl=l; } i+=l; } else i+=w===5?4:8; }
 const ex=[]; for(const n of names){ const N=[...Buffer.from(n)], vi=[10,...wv(N.length),...N,18,4,10,2,8,1]; ex.push(98,...wv(vi.length),...vi); }
 return Buffer.concat([b.subarray(0,at),Buffer.from([58,...wv(gl+ex.length)]),b.subarray(g0,g0+gl),Buffer.from(ex),b.subarray(g0+gl)]); };
