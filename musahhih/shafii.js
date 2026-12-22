/* مُصحِّح التلاوة — the matn of the Shatibiyya in Sheikh Ahmad al-Shafi'i's voice, from the user's own file.
   (his words Dec 22 2026: «متن الشاطبية أحمد الشافعي صوت على جهازي») He picks the file once; it stays in this device's own store
   (OwnLib, IndexedDB) and is never sent anywhere; nothing of the recording is in the repository. A press on a bayt plays that bayt
   from the file and stops at its end.
   data/shatibiyya-times.json: the second at which each of the 1173 bayts begins, found by laying the matn over the public captions of
   the published recording (s = starts, e = ends where a chapter's title follows). On the device each start is moved to the breath
   nearest to it, read from the file's own sound; a file whose length differs is heard by the listening engine, which finds the bayt. */
(function(root){
  'use strict';
  const KEY='a:shatibiyya-shafii', SR=16000, NB=1173;
  // =============================================================== the file: which bytes hold which second (MP4/M4A, plain or fragmented)
  const u32=(d,o)=>d.getUint32(o), tag=(d,o)=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
  const rd=async(b,o,n)=>new DataView(await b.slice(o,Math.min(b.size,o+n)).arrayBuffer());
  function* boxes(d,from,to){ let o=from; while(o+8<=to){ let n=u32(d,o), h=8; const t=tag(d,o+4); if(n===1){ n=u32(d,o+8)*4294967296+u32(d,o+12); h=16; } else if(n===0) n=to-o; if(n<h) return; yield {t,o,b:o+h,e:Math.min(to,o+n)}; o+=n; } }
  const find=(d,from,to,path)=>{ let r={b:from,e:to}; for(const p of path.split('/')){ let f=null; for(const x of boxes(d,r.b,r.e)) if(x.t===p){ f=x; break; } if(!f) return null; r=f; } return r; };
  async function topBoxes(b,want){ const L=[]; let o=0; while(o+8<=b.size&&L.length<20000){ const d=await rd(b,o,16); if(d.byteLength<8) break; let n=u32(d,0), h=8; const t=tag(d,4); if(!/^[ -~]{4}$/.test(t)) break; if(n===1){ n=u32(d,8)*4294967296+u32(d,12); h=16; } else if(n===0) n=b.size-o; if(n<h) break; L.push({t,o,h,n}); if(want&&want(t,L)) break; o+=n; } return L; }
  function asc(d,b,e){ // esds → object type, rate index, channels
    let o=b+4; const len=()=>{ let v=0,c; do{ c=d.getUint8(o++); v=(v<<7)|(c&127); }while(c&128); return v; };
    while(o<e){ const t=d.getUint8(o++), n=len(); if(t===3){ o+=2; const f=d.getUint8(o++); if(f&128) o+=2; if(f&64) o+=d.getUint8(o)+1; if(f&32) o+=2; } else if(t===4) o+=13; else if(t===5){ const a=d.getUint8(o), c=d.getUint8(o+1); return {aot:a>>3,fi:((a&7)<<1)|(c>>7),ch:(c>>3)&15}; } else o+=n; } return null; }
  async function demux(b){
    const L=await topBoxes(b,(t,l)=>t==='moov'&&l.some(x=>x.t==='sidx')||t==='sidx'&&l.some(x=>x.t==='moov')||t==='moof'&&l.some(x=>x.t==='moov')||t==='mdat'&&l.some(x=>x.t==='moov')), mv=L.find(x=>x.t==='moov'); if(!mv) return null;
    const d=await rd(b,mv.o+mv.h,mv.n-mv.h), end=d.byteLength; let tr=null;
    for(const t of boxes(d,0,end)) if(t.t==='trak'){ const h=find(d,t.b,t.e,'mdia/hdlr'); if(h&&tag(d,h.b+8)==='soun'){ tr=t; break; } } if(!tr) return null;
    const mh=find(d,tr.b,tr.e,'mdia/mdhd'), ts=u32(d,mh.b+(d.getUint8(mh.b)?20:12)), st=find(d,tr.b,tr.e,'mdia/minf/stbl'); if(!st) return null;
    const sd=find(d,st.b,st.e,'stsd'); let cf=null; for(const x of boxes(d,sd.b+8,sd.e)) if(x.t==='mp4a'){ const v=d.getUint16(x.b+8), q=x.b+28+(v===1?16:v===2?36:0); for(const y of boxes(d,q,x.e)) if(y.t==='esds') cf=asc(d,y.b,y.e); } if(!cf||!cf.ch||cf.fi>12) return null;
    const M={ts,cf,frag:false};
    const Z=find(d,st.b,st.e,'stsz'), nz=Z?u32(d,Z.b+8):0;
    if(nz){ const S=n=>find(d,st.b,st.e,n), sz=u32(d,Z.b+4), size=new Uint32Array(nz); for(let i=0;i<nz;i++) size[i]=sz||u32(d,Z.b+12+4*i);
      const c4=S('stco'), c8=S('co64'), C=c4||c8, nc=u32(d,C.b+4), co=i=>c4?u32(d,C.b+8+4*i):u32(d,C.b+8+8*i)*4294967296+u32(d,C.b+12+8*i), sc=S('stsc'), ns=u32(d,sc.b+4), off=new Float64Array(nz); let k=0;
      for(let j=0;j<ns&&k<nz;j++){ const f=u32(d,sc.b+8+12*j)-1, per=u32(d,sc.b+12+12*j), to=j+1<ns?u32(d,sc.b+20+12*j)-1:nc; for(let c=f;c<to&&k<nz;c++){ let o=co(c); for(let s=0;s<per&&k<nz;s++){ off[k]=o; o+=size[k]; k++; } } }
      const tt=S('stts'), nt=u32(d,tt.b+4), T=[]; let n=0,t=0; for(let j=0;j<nt;j++){ const c=u32(d,tt.b+8+8*j), q=u32(d,tt.b+12+8*j); T.push([n,t,q]); n+=c; t+=c*q; }
      M.dur=t/ts; M.at=async(a,z)=>{ const A=a*ts, Q=z*ts, out=[]; let j=0; while(j+1<T.length&&T[j+1][1]<=A) j++; let i=Math.max(0,T[j][0]+Math.floor((A-T[j][1])/(T[j][2]||1024))); const i0=i; let tm=T[j][1]+(i-T[j][0])*T[j][2]; const t0=tm/ts;
        while(i<k&&tm<Q){ if(j+1<T.length&&i>=T[j+1][0]) j++; out.push([off[i],size[i]]); tm+=T[j][2]; i++; } return {t0,fr:out}; };
      return M; }
    // fragmented (the way YouTube itself cuts it): sidx says which piece holds which second, else the pieces are walked
    M.frag=true; const pc=[]; const sx=L.find(x=>x.t==='sidx');
    if(sx){ const s=await rd(b,sx.o+sx.h,sx.n-sx.h), v=s.getUint8(0), sts=u32(s,8); let o=12, t=v?u32(s,12)*4294967296+u32(s,16):u32(s,12); let p=sx.o+sx.n+(v?u32(s,20)*4294967296+u32(s,24):u32(s,16)); o+=v?16:8; const n=s.getUint16(o+2); o+=4; for(let i=0;i<n;i++){ const z=u32(s,o)&0x7fffffff, q=u32(s,o+4); pc.push([t/sts,p,z]); t+=q; p+=z; o+=12; } M.dur=t/sts; }
    else { const W=await topBoxes(b); let t=0; for(let i=0;i<W.length;i++) if(W[i].t==='moof'){ pc.push([null,W[i].o,W[i].n]); } if(!pc.length) return null; for(const p of pc){ const m=await rd(b,p[1]+8,p[2]-8), td=find(m,0,m.byteLength,'traf/tfdt'); p[0]=td?(m.getUint8(td.b)?u32(m,td.b+4)*4294967296+u32(m,td.b+8):u32(m,td.b+4))/ts:t; } M.dur=null; }
    const piece=async p=>{ const h=await rd(b,p[1],8), n=u32(h,0); const m=await rd(b,p[1]+8,n-8), tf=find(m,0,m.byteLength,'traf'), hd=find(m,tf.b,tf.e,'tfhd'), fl=u32(m,hd.b)&0xffffff; let o=hd.b+8, base=p[1], dd=1024, ds=0; if(fl&1){ base=u32(m,o)*4294967296+u32(m,o+4); o+=8; } if(fl&2) o+=4; if(fl&8){ dd=u32(m,o); o+=4; } if(fl&16) ds=u32(m,o);
      const td=find(m,tf.b,tf.e,'tfdt'); let t=td?(m.getUint8(td.b)?u32(m,td.b+4)*4294967296+u32(m,td.b+8):u32(m,td.b+4)):p[0]*ts; const out=[]; let pos=base+n; for(const r of boxes(m,tf.b,tf.e)) if(r.t==='trun'){ const f=u32(m,r.b)&0xffffff, c=u32(m,r.b+4); let q=r.b+8; if(f&1){ pos=base+m.getInt32(q); q+=4; } if(f&4) q+=4; for(let i=0;i<c;i++){ let q1=dd, z=ds; if(f&256){ q1=u32(m,q); q+=4; } if(f&512){ z=u32(m,q); q+=4; } if(f&1024) q+=4; if(f&2048) q+=4; out.push([t/ts,pos,z]); t+=q1; pos+=z; } } return out; };
    M.at=async(a,z)=>{ let i=0; while(i+1<pc.length&&pc[i+1][0]<=a) i++; const out=[]; let t0=null; for(;i<pc.length&&pc[i][0]<z;i++) for(const [t,o,n] of await piece(pc[i])) if(t>=a-0.03&&t<z){ if(t0==null) t0=t; out.push([o,n]); } return {t0:t0==null?a:t0,fr:out}; };
    return M; }
  // the sound between two seconds of the file, 16 kHz mono; only those bytes are read, so a file of any size answers at once
  async function pcm(M,b,a,z){ a=Math.max(0,a); const r=await M.at(a,z); if(!r.fr.length) return null; const lo=Math.min(...r.fr.map(f=>f[0])), hi=Math.max(...r.fr.map(f=>f[0]+f[1])); let src=null; if(hi-lo<2e7) src=new Uint8Array(await b.slice(lo,hi).arrayBuffer());
    let n=0; for(const f of r.fr) n+=f[1]+7; const o=new Uint8Array(n); let p=0; const {fi,ch}=M.cf;
    for(const [q,s] of r.fr){ const L=s+7; o.set([0xff,0xf1,(1<<6)|(fi<<2)|(ch>>2),((ch&3)<<6)|(L>>11),(L>>3)&255,((L&7)<<5)|0x1f,0xfc],p); o.set(src?src.subarray(q-lo,q-lo+s):new Uint8Array(await b.slice(q,q+s).arrayBuffer()),p+7); p+=L; }
    const ac=new (root.OfflineAudioContext||root.webkitOfflineAudioContext)(1,SR,SR), B=await ac.decodeAudioData(o.buffer), x=new Float32Array(B.length); for(let c=0;c<B.numberOfChannels;c++){ const y=B.getChannelData(c); for(let i=0;i<x.length;i++) x[i]+=y[i]/B.numberOfChannels; }
    return {x,t0:r.t0}; }
  // =============================================================== where a breath falls
  // loudness every 20 ms, in dB, smoothed over 100 ms
  function loud(x){ const F=320, n=Math.floor(x.length/F), e=new Float32Array(n); for(let i=0;i<n;i++){ let q=0; for(let j=i*F;j<i*F+F;j++) q+=x[j]*x[j]; e[i]=q/F; } const o=new Float32Array(n); for(let i=0;i<n;i++){ let q=0,c=0; for(let j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++){ q+=e[j]; c++; } o[i]=10*Math.log10(q/c+1e-9); } return o; }
  // the breath nearest to second c: {a: the voice stops, z: the voice returns}; null when no clear one is there
  function breath(x,t0,c,lo,hi,stop){ const L=loud(x), n=L.length, S=Array.from(L).sort((p,q)=>p-q), top=S[Math.floor(n*0.8)], T=i=>t0+i*0.02, th=top-14; let best=null;
    for(let i=0;i<n;){ if(L[i]>=th){ i++; continue; } let j=i, m=0; while(j<n&&L[j]<th){ m=Math.min(m,L[j]-top); j++; } const a=T(i), z=T(j), w=z-a; if(w>=0.12&&z>=c+lo&&a<=c+hi&&i>0&&j<n){ const at=stop?a:z, s=Math.min(1.2,w)*1.4+Math.min(30,-m)/20-Math.abs(at-c)*0.9; if(!best||s>best.s) best={a,z,s}; } i=j; }
    return best; }
  // =============================================================== which bayt is heard (the listening engine's sounds against the matn)
  const SUN='تثدذرزسشصضطظلن';
  function skT(s){ s=String(s).replace(/[\u0640\u06d6-\u06ed]/g,'').replace(/ٱ/g,'ا'); let o=''; for(const w0 of s.split(/\s+/)){ let w=w0.replace(/[ًٌٍ]ا?$/,'ن').replace(/[\u064b-\u065f\u0670]/g,''); const m=/^([وفبك]?)ال(.)/.exec(w); if(m&&SUN.includes(m[2])) w=m[1]+w.slice(m[0].length-1); o+=w; } return o.replace(/[^بتثجحخدذرزسشصضطظعغفقكلمنه]/g,'').replace(/(.)\1+/g,'$1'); }
  function skP(txt,times){ const c=[],t=[]; for(let i=0;i<txt.length;i++){ let k=txt[i]; if(k==='ں') k='ن'; else if(k==='۾') k='م'; if(!'بتثجحخدذرزسشصضطظعغفقكلمنه'.includes(k)) continue; if(c.length&&c[c.length-1]===k) continue; c.push(k); t.push(times?times[i]:i); } return {c:c.join(''),t}; }
  function index(bayts){ let g=''; const at=[]; bayts.forEach(b=>{ at.push(g.length); g+=skT(b); }); at.push(g.length); return {g,at}; }
  const NEAR={'ت':'طد','ط':'ت','د':'ضت','ض':'دظ','ظ':'ذض','ذ':'ظز','ز':'ذس','س':'صث','ص':'س','ث':'س','ه':'ح','ح':'هع','ع':'ح','ك':'ق','ق':'ك','ن':'م','م':'ن','ل':'ن'};
  // local alignment of what was heard to the matn (or to a stretch of it): the bayt starts it crosses, each with its own second
  function hear(H,ix,b0,b1){ const f=ix.at[b0-1], G=ix.g.slice(f,ix.at[b1]), n=H.c.length, m=G.length; if(n<12) return null; let prev=new Float32Array(m+1), best=0,bi=0,bj=0; const W=m+1, D=new Uint8Array((n+1)*W);
    let sec=0; const rowBest=[]; for(let i=1;i<=n;i++){ const cur=new Float32Array(m+1), h=H.c[i-1], nr=NEAR[h]||''; for(let j=1;j<=m;j++){ const g=G[j-1]; let s=prev[j-1]+(g===h?2:nr.includes(g)?0.3:-1.2), d=1; const u=prev[j]-1, l=cur[j-1]-1; if(u>s){ s=u; d=2; } if(l>s){ s=l; d=3; } if(s<=0){ s=0; d=0; } cur[j]=s; D[i*W+j]=d; if(s>best){ best=s; bi=i; bj=j; } } prev=cur; if(i===n) rowBest.push(prev); }
    let i=bi,j=bj, hit=0; const P=[]; while(i>0&&j>0){ const d=D[i*W+j]; if(!d) break; if(d===1){ if(G[j-1]===H.c[i-1]) hit++; P.push([f+j-1,H.t[i-1]]); i--; j--; } else if(d===2) i--; else j--; } P.reverse(); if(P.length<10) return null;
    // the runner-up, away from the best place, says how sure this is
    const last=rowBest[0]; for(let q=1;q<=m;q++) if(Math.abs(q-bj)>60&&last[q]>sec) sec=last[q];
    const starts={}; for(let b=b0;b<=b1;b++){ const a=ix.at[b-1]; let q=P.findIndex(p=>p[0]>=a); if(q>=0&&P[q][0]<=a+3&&P[q][0]<ix.at[b]&&P[0][0]<=a) starts[b]=P[q][1]-(P[q][0]-a)*0.16; }
    const bayt=p=>{ let b=b0; while(b<b1&&ix.at[b]<=p) b++; return b; };
    return {score:best/n,sure:best/Math.max(1,sec),hit:hit/n,from:bayt(P[0][0]),to:bayt(P[P.length-1][0]),starts,pairs:P}; }
  root.ShafCore={demux,pcm,loud,breath,skT,skP,index,hear,NB};
  if(typeof document==='undefined') return;
  // =============================================================== the bayts and their seconds
  const LSK='mus.shafii', esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const meta=()=>{ try{ return JSON.parse(localStorage.getItem(LSK)||'null'); }catch(e){ return null; } }, save=m=>{ try{ m?localStorage.setItem(LSK,JSON.stringify(m)):localStorage.removeItem(LSK); }catch(e){} };
  const nz=s=>String(s||'').replace(/\([^)]*إلى[^)]*\)/g,' / ').replace(/[\u064b-\u065f\u0670\u0640\u06d6-\u06ed\u200c-\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى|ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/[^ء-ي]/g,''), tri=s=>{ const o=new Set(); for(let i=0;i<s.length-2;i++) o.add(s.slice(i,i+3)); return o; };
  let DP=null, T=null, CH=null, BY=null, IX=null;   // times, chapters [{t,from,to}], bayts, sounds index
  const data=()=>DP||(DP=Promise.all(['data/shatibiyya-times.json?v=1','data/mutun/shatibiyya.json?v=2','data/mutun/durrah.json?v=2'].map(u=>fetch(u).then(r=>{ if(!r.ok) throw new Error(r.status+' '+u); return r.json(); }))).then(([t,m,d])=>{ T=t; CH=[]; let n=0; const flat=j=>j.chapters.flatMap(c=>c.b); m.chapters.forEach(c=>{ CH.push({t:c.t,from:n+1,to:n+=c.b.length}); });
    const prep=b=>{ const w=nz(b[0]+b[1]); return {w,t:tri(w),raw:b[0]+' '+(b[1]||'')}; }; BY=flat(m).map(prep); BY.dur=flat(d).map(prep); IX=index(BY.map(b=>b.raw)); }).catch(e=>{ DP=null; throw e; }));
  // words quoted from the matn (a bayt, half of one, or several) → [first bayt, last bayt], or null (al-Durrah's bayts are not in this recording)
  let DUR=0;
  function baytsOf(q){ DUR=0; const parts=String(q||'').replace(/ـ\s+ـ/g,'').split(/\s\/\s|\.\.\.\s*\(|\(إلى[^)]*\)/).filter(x=>nz(x).length>5); if(!parts.length) return null; const w=nz(parts.join(' ')), t=tri(w);
    const best=(L,wx,tx)=>{ let b=0,s=0,s2=0; const inc=[]; L.forEach((y,i)=>{ if(y.w.includes(wx)) inc.push(i+1); let c=0; for(const g of tx) if(y.t.has(g)) c++; c/=Math.min(tx.size,y.t.size*0.9)||1; if(c>s){ s2=s; s=c; b=i+1; } else if(c>s2) s2=c; }); if(inc.length===1) return [inc[0],1.5,0]; return [b,s,s2]; };
    const one=x=>{ const wx=nz(x), tx=tri(wx); if(tx.size<4) return null; const a=best(BY,wx,tx), d=best(BY.dur,wx,tx); if(d[1]>a[1]&&d[1]>0.45) DUR=1; if(d[1]>a[1]||a[1]<0.55||(a[1]<1.5&&a[1]-a[2]<0.08)) return null; return a[0]; };
    let b=0; for(const p of parts){ b=one(p); if(b) break; } if(!b&&w.length>56) b=one(parts[0].slice(0,Math.floor(parts[0].length/2))); if(!b) return null;
    const holds=n=>{ const y=BY[n-1]; if(!y) return false; let c=0; for(const g of y.t) if(t.has(g)) c++; return c/y.t.size>0.45; }; let a=b, z=b; while(z-b<4&&holds(z+1)) z++; while(b-a<4&&holds(a-1)) a--; return [a,z]; }
  // a second that stands for a chapter's title → its bayts; another second → the bayt it falls in
  function chapterAt(t){ let c=null; for(const x of CH){ const d=T.s[x.from-1]-t; if(d>=-2&&d<=16) c=x; } if(c) return [c.from,c.to,1]; let b=1; while(b<NB&&T.s[b]<=t+1.5) b++; return [b,b,0]; }
  const endOf=n=>T.e[n]!=null?T.e[n]:T.s[n];
  // =============================================================== the file on this device
  let BLOB=null, MP=null, URLX='', AU=null; const own=()=>root.OwnLib;
  const blob=async()=>BLOB||(BLOB=await own().get(KEY)||null);
  const map=()=>MP||(MP=blob().then(b=>b?demux(b):null).catch(()=>null));
  const have=()=>!!meta();
  async function lenOf(b){ const a=new Audio(), u=URL.createObjectURL(b); try{ return await new Promise(res=>{ const to=setTimeout(()=>res(0),15000); a.preload='metadata'; a.onloadedmetadata=()=>{ clearTimeout(to); res(isFinite(a.duration)?a.duration:0); }; a.onerror=()=>{ clearTimeout(to); res(-1); }; a.src=u; }); }finally{ a.removeAttribute('src'); URL.revokeObjectURL(u); } }
  const ear=()=>root.MatnEar&&root.MatnEar.ready()?root.MatnEar:null;
  async function listen(M,b,a,z,b0,b1){ const E=ear(); if(!E) return null; const p=await pcm(M,b,a,z); if(!p) return null; const g=await E.hear(p.x); const h=hear(skP(g.text,g.times.map(t=>p.t0+t*0.02-0.4)),IX,b0||1,b1||NB); return h&&Object.assign(h,{p}); }
  const surely=h=>h&&h.score>=0.35&&h.sure>=1.35;
  const med=L=>{ L=L.slice().sort((a,b)=>a-b); return L[L.length>>1]; };
  // Is this the published recording? Its length says so first; then a few places are heard and matched to the matn. Another recording of
  // the same matn is learnt from places heard along it. m.mode: same | other | guess; m.ok: heard and found right
  async function check(m,say){ await data(); const b=await blob(), M=await map(); if(!b) return m; const len=(M&&M.dur)||m.dur||0; m.dur=len; m.adj={}; m.anc=null; m.ok=false; m.heard=false; const same=Math.abs(len-T.len)<6;
    if(same){ m.mode='same'; m.off=0; if(M){ const D=[]; for(const n of [40,300,480,700,830,1080]) try{ const p=await pcm(M,b,T.s[n-1]-5,T.s[n-1]+5), k=p&&breath(p.x,p.t0,T.s[n-1],-2.4,2.4); if(k) D.push(k.z-T.s[n-1]); }catch(e){} if(D.length>=4){ const o=med(D); if(D.filter(d=>Math.abs(d-o)<0.9).length>=D.length-1) m.off=Math.round(o*100)/100; } } }
    if(!M||!ear()){ if(!same){ m.mode='guess'; m.k=len?len/T.len:1; m.off=0; } return m; }
    if(same){ let ok=0,no=0; for(const n of [3,420,760,1120]){ if(say) say('يستمع البرنامج إلى مواضع من التسجيل ليتحقق منه…'); let h=null; try{ h=await listen(M,b,T.s[n-1]-3,T.s[n-1]+17); }catch(e){} if(!surely(h)) continue; const t=h.starts[n]; if(t!=null&&Math.abs(t-T.s[n-1])<3||h.from<=n&&h.to>=n&&t==null) ok++; else no++; } m.heard=ok+no>0; if(ok>=2&&!no){ m.ok=true; return m; } if(no<2) return m; }
    const A=[]; const N=12; for(let i=0;i<N;i++){ if(say) say('هذا تسجيل يختلف طوله عن التسجيل المنشور، فيستمع البرنامج إليه ليعرف مواضع أبياته ('+AR(i+1)+' من '+AR(N)+')…'); const t=len*(i+0.5)/N; let h=null; try{ h=await listen(M,b,t,t+24); }catch(e){} if(!surely(h)) continue; const k=Object.keys(h.starts); if(k.length) A.push([T.s[k[0]-1],h.starts[k[0]]]); }
    m.heard=true; const G=A.filter((p,i)=>A.filter((q,j)=>j<i?q[0]<p[0]&&q[1]<p[1]:j>i?q[0]>p[0]&&q[1]>p[1]:true).length>=A.length-1);
    if(G.length>=4){ m.mode='other'; m.anc=G; m.ok=true; } else { m.mode='guess'; m.k=len/T.len; m.off=0; } return m; }
  const guess=(m,t)=>{ if(m.mode==='same') return t+(m.off||0); if(m.mode==='other'){ const A=m.anc; let i=0; while(i<A.length-2&&A[i+1][0]<t) i++; const [a,b]=[A[i],A[i+1]]; return a[1]+(t-a[0])*(b[1]-a[1])/(b[0]-a[0]); } return t*(m.k||1)+(m.off||0); };
  // the second at which bayt n begins in his file, and the second at which it ends: [start, end, sure]
  async function span(n){ const m=meta(); if(m.adj&&m.adj[n]) return m.adj[n]; await data(); const b=await blob(), M=m.mode==='guess'?null:await map(); let s=guess(m,T.s[n-1]), e=guess(m,endOf(n)), sure=m.mode==='same', keep=false;
    if(M&&m.mode==='other'){ sure=false; for(const w of [14,40]){ let h=null; try{ h=await listen(M,b,s-w,s+w+16,Math.max(1,n-5),Math.min(NB,n+5)); }catch(x){} if(h&&h.score>=0.3&&h.starts[n]!=null){ const d=e-s; s=h.starts[n]; e=T.e[n]==null&&h.starts[n+1]!=null?h.starts[n+1]:s+d; sure=true; break; } if(!ear()) break; } }
    let st=Math.max(0,s-0.4), en=e+(T.e[n]!=null?0.6:-0.1);
    if(M&&sure) try{ const p=await pcm(M,b,s-4,Math.max(s+4,e+4)); if(p){ const lo=m.mode==='same'?-1.8:-2.4, k=breath(p.x,p.t0,s,lo,-lo), z=breath(p.x,p.t0,e,lo,-lo,T.e[n]!=null); if(k) st=Math.max(k.a,k.z-0.15); if(z) en=Math.min(z.z-0.05,z.a+0.3); keep=true;
        // (a recording with echo or a sound behind the voice shows no clear breath: there the engine hears where the bayt begins)
        if((!k||!z)&&m.mode==='same'){ keep=false; if(ear()){ const h=await listen(M,b,s-4,e+8,Math.max(1,n-2),Math.min(NB,n+2)); keep=true; if(h&&h.score>=0.3){ const a=h.starts[n], c=h.starts[n+1]; if(!k&&a!=null&&Math.abs(a-s)<2.6) st=Math.max(0,a-0.25); if(!z&&T.e[n]==null&&c!=null&&Math.abs(c-e)<2.6) en=c-0.2; } } } } }catch(x){}
    if(en<st+4) en=st+(endOf(n)-T.s[n-1]); const r=[Math.round(st*100)/100,Math.round(en*100)/100,sure?1:0]; if(keep){ const q=meta(); if(q){ q.adj=q.adj||{}; q.adj[n]=r; save(q); } } return r; }
  // =============================================================== playing
  let CUR=null;   // {id, el, from, to, end, n}
  const tick=()=>{ const c=CUR; if(!c||!AU) return; if(c.el&&!c.el.isConnected){ stop(); return; } if(c.on&&AU.currentTime>=c.end){ stop(); return; } if(c.on&&c.to>c.from&&c.step){ const m=meta(); let n=c.n; while(n<c.to&&guess(m,T.s[n])<=AU.currentTime+0.2) n++; if(n!==c.n){ c.n=n; c.step(n); } } };
  setInterval(()=>{ if(CUR) tick(); },60);
  const paint=()=>document.dispatchEvent(new CustomEvent('shafi'));
  function stop(){ const c=CUR; CUR=null; if(AU) AU.pause(); if(c&&c.step) c.step(0); paint(); }
  async function play(from,to,el,step,id){ stop(); const c=CUR={id:id||from+'-'+to,from,to,n:from,el,step,wait:1,on:0,end:1e9}; paint();
    try{ if(!AU){ AU=new Audio(); AU.preload='auto'; AU.addEventListener('timeupdate',tick); AU.addEventListener('ended',()=>stop()); }
      const b=await blob(); if(!b){ save(null); stop(); note('لم يعد الملف محفوظًا في البرنامج، فاختره مرة أخرى.'); return; } if(!URLX){ URLX=URL.createObjectURL(b); AU.src=URLX; }
      const m0=meta(); if(m0&&!m0.ok&&!m0.heard&&ear()&&m0.mode!=='same'){ save(await check(m0)); }   // (picked before the listening engine was ready)
      const s=await span(from), z=to>from?await span(to):s; if(CUR!==c) return; c.end=z[1]; c.sure=s[2];
      await new Promise((res,rej)=>{ const ok=()=>{ AU.removeEventListener('seeked',ok); res(); }; AU.addEventListener('seeked',ok); setTimeout(res,6000); if(AU.error) return rej(AU.error); AU.currentTime=s[0]; }); if(CUR!==c) return;
      await AU.play(); c.wait=0; c.on=1; if(step) step(from); paint();
    }catch(e){ console.warn('shafi',e); if(CUR===c) stop(); note('تعذّر تشغيل الملف على هذا الجهاز.'); } }
  document.addEventListener('close',()=>{ if(CUR) stop(); },true);
  // =============================================================== choosing the file, once
  let busy='', lastNote=''; const note=t=>{ lastNote=t; paint(); if(t) setTimeout(()=>{ if(lastNote===t){ lastNote=''; paint(); } },9000); };
  function pick(){ const i=document.createElement('input'); i.type='file'; i.hidden=true; document.body.appendChild(i); i.onchange=()=>{ const f=i.files&&i.files[0]; i.remove(); if(f) take(f); }; i.addEventListener('cancel',()=>i.remove()); i.click(); }
  async function take(f){ stop(); const say=t=>{ busy=t; paint(); }; say('جارٍ فتح الملف…');
    try{ const len=await lenOf(f); if(len<0){ busy=''; note('لم يُفتح هذا الملف على أنه صوت. اختر ملف متن الشاطبية بصيغة m4a أو mp3.'); return; } if(len&&len<600){ busy=''; note('هذا الملف أقصر من متن الشاطبية كاملًا. اختر ملف المتن كله.'); return; }
      say('جارٍ حفظ الملف في البرنامج، مرة واحدة…'); let kept=true; try{ await own().put(KEY,f); if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }catch(e){ kept=false; }
      BLOB=f; MP=null; if(URLX){ URL.revokeObjectURL(URLX); URLX=''; } const m={name:f.name,size:f.size,dur:len,mode:'same',off:0,adj:{}}; save(m); say('جارٍ ضبط أوقات الأبيات على ملفك…'); save(await check(m,say)); busy=''; note(kept?'':'لم تتسع ذاكرة الجهاز لحفظ الملف، فسيعمل الآن فقط حتى تُغلق البرنامج.');
    }catch(e){ console.warn('shafi',e); busy=''; note('تعذّر تجهيز الملف، فأعد المحاولة.'); } }
  async function drop(){ stop(); save(null); BLOB=null; MP=null; if(URLX){ URL.revokeObjectURL(URLX); URLX=''; if(AU) AU.removeAttribute('src'); } try{ await own().del(KEY); }catch(e){} paint(); }
  const shift=d=>{ const m=meta(); if(!m) return; m.off=(m.off||0)+d; m.adj={}; save(m); };
  // what the program knows about the file, in one line
  function state(){ const m=meta(); if(!m) return ''; return m.mode==='guess'?'لم يعرف البرنامج مواضع الأبيات في هذا الملف يقينًا، فالموضع تقريبي.':m.mode==='other'?'تسجيل يختلف عن المنشور، عرف البرنامج مواضع أبياته بالسماع.':m.ok?'تحقق البرنامج من مواضع الأبيات بالسماع.':'طوله كطول التسجيل المنشور، فالمواضع مضبوطة عليه.'; }
  // =============================================================== on the screen
  let css=0; const style=()=>{ if(css) return; css=1; const s=document.createElement('style'); s.textContent='shafi-play{display:block;margin:4px 0}.shB{font:inherit;font-size:16px;line-height:1.7;padding:4px 14px;border:1px solid #0f6b4f;color:#0f6b4f;background:#fff;border-radius:10px;cursor:pointer;text-align:right;max-width:100%}.shB.on{background:#0f6b4f;color:#fff}.shB[disabled]{opacity:.6}.shS{font-size:14px;color:#555;line-height:1.7;margin-top:4px}.shS.w{color:#8a5a00}.shF{font:inherit;font-size:14px;padding:2px 10px;margin:4px 0 0 6px;border:1px solid #bbb;background:#fff;color:#222;border-radius:8px;cursor:pointer}'; document.head.appendChild(s); };
  const near=c=>'<div class="shS w">الموضع تقريبي.</div><button type="button" class="shF" data-sh="-2">ابدأ قبله بثانيتين</button><button type="button" class="shF" data-sh="2">ابدأ بعده بثانيتين</button>';
  // <shafi-play q="the bayt's words" t="second of the published recording" l="label"> — what it holds (the YouTube link) stays for whoever has no file
  if(!customElements.get('shafi-play')) customElements.define('shafi-play',class extends HTMLElement{
    connectedCallback(){ if(!this._on){ this._on=1; style(); this._alt=this.innerHTML; this.addEventListener('click',e=>this.tap(e)); } this._h=()=>this.draw(); document.addEventListener('shafi',this._h); this.draw(); this.find(); }
    disconnectedCallback(){ document.removeEventListener('shafi',this._h); }
    async find(){ if(this.r) return; try{ await data(); }catch(e){ return; } const q=this.getAttribute('q'), t=this.hasAttribute('t')?+this.getAttribute('t'):NaN; this.r=q?baytsOf(q):null;
      if(!this.r&&q&&(DUR||/\([^)]{1,3}\)/.test(q))&&this.hasAttribute('b')){ this.r=chapterAt(+this.getAttribute('b')); this.setAttribute('l',babL(this.getAttribute('n'))); if(!have()) this._alt=yt(+this.getAttribute('b')+1,this.getAttribute('l')); }   // (a bayt of al-Durrah is not in this recording: the chapter in the Shatibiyya stands for it)
      if(!this.r&&isFinite(t)) this.r=chapterAt(t); if(this.r&&q&&!have()&&this.r.length===2) this._alt=yt(T.s[this.r[0]-1],this.lab()); this.draw(); }
    lab(){ const r=this.r; return this.getAttribute('l')||(r&&r[1]>r[0]+1?'اسمع الأبيات':r&&r[1]>r[0]?'اسمع البيتين':'اسمع البيت')+' بصوت أحمد الشافعي'; }
    first(){ const d=this.closest('[data-wp],dialog')||document; return d.querySelector('shafi-play')===this; }
    draw(){ const r=this.r, id=r&&r[0]+'-'+r[1], on=CUR&&CUR.el===this;
      let h=''; if(!have()||!r) h=this._alt+(this.first()&&!have()?'<div><button type="button" class="shF" data-sh="pick" style="margin-inline:0">أو اسمعه من ملف على جهازك</button></div>':'');
      else h='<button type="button" class="shB'+(on?' on':'')+'" data-sh="go">'+(on?CUR.wait?'… جارٍ التجهيز':'■ إيقاف':'▶ '+esc(this.lab()))+'</button>'+(on&&!CUR.wait&&!CUR.sure||meta().mode==='guess'&&this._was?near():'');
      if(this.first()&&(busy||lastNote)) h+='<div class="shS" role="status">'+esc(busy||lastNote)+'</div>'; if(this._h0!==h){ this._h0=h; this.innerHTML=h; } }
    tap(e){ const b=e.target.closest('[data-sh]'); if(!b) return; e.stopPropagation(); const k=b.dataset.sh; if(k==='pick') pick(); else if(k==='go'){ if(CUR&&CUR.el===this) stop(); else { this._was=1; play(this.r[0],this.r[1],this); } } else { shift(+k); play(this.r[0],this.r[1],this); } } });
  const babL=n=>'اسمع «'+n+'» بصوت أحمد الشافعي (من أول الباب)';
  const yt=(t,l)=>root.Durus&&Durus.yt&&root.WordRules?Durus.yt(WordRules.YT.id,Math.max(0,t-1),l):'';
  const tagHTML=(t,label,q,bt,bn)=>'<shafi-play'+(q?' q="'+esc(q)+'"':'')+(bt!=null&&bn?' b="'+(+bt)+'" n="'+esc(bn)+'"':'')+(t!=null&&isFinite(+t)?' t="'+(+t)+'"':'')+(label?' l="'+esc(label)+'"':'')+'>'+(t!=null&&isFinite(+t)?yt(+t,label||'اسمع البيت بصوت أحمد الشافعي'):'')+'</shafi-play>';
  // test hook: ?shtest=1 takes a made-up sound (tones, no recitation) from the lab branch in place of a picked file
  if(/[?&]shtest=1/.test(location.search)) document.addEventListener('DOMContentLoaded',()=>setTimeout(async()=>{ if(have()) return; note('تجربة: جارٍ تنزيل صوت التجربة'); try{ const r=await fetch('https://raw.githubusercontent.com/AHMEDELSHEWI/wahy-quran/lab-matn/engine-lab/test-tones.m4a'); take(new File([await r.blob()],'test-tones.m4a',{type:'audio/mp4'})); }catch(e){ note('تجربة: '+e); } },1500));
  root.Shafi={have,pick,take,drop,play,stop,state,meta,tag:tagHTML,data,yt:n=>T?yt(T.s[n-1],'اسمع'):'',busy:()=>busy||lastNote,cur:()=>CUR,style,_:{baytsOf,chapterAt,check,span,map,blob,T:()=>T,CH:()=>CH,KEY}};
})(typeof window!=='undefined'?window:globalThis);
