const SRC=document.currentScript.src;
// A test tool, not part of the program. Reads the archive's OCR of the five volumes of al-Tarifi's «التفسير والبيان لأحكام
// القرآن» (Dar al-Minhaj, 2nd ed. 1439, archive.org item altafser-wa-albian-turaifi) and finds every framed heading
// «قال تعالى: ﴿…﴾ [السورة: الآية]» that opens a passage. ?m=raw&v=1&l=25,26 shows the OCR; ?m=meta the item; ?m=build the index.
const o=document.getElementById('o'), J=document.getElementById('j'), log=s=>{ o.textContent+=s+'\n'; }, q=new URLSearchParams(location.search);
const ITEM='altafser-wa-albian-turaifi', STEM=v=>'التفسير والبيان لأحكام القرآن '+v+'من5 - عبدالعزيز الطريفي';
let M;
// one leaf's OCR lines from the archive's book reader: [[text, [x0,y1,x1,y0], …], …]
const MD={}; const meta=id=>MD[id]||(MD[id]=fetch('https://archive.org/metadata/'+id).then(r=>r.json()));
async function ocr(id,stem,leaf,say){ const m=await meta(id), key='https://tb.local/'+id+'/'+encodeURIComponent(stem)+'/'+leaf; let C=null; try{ C=await caches.open('tarifi-ocr-v3'); const h=await C.match(key); if(h) return h.json(); }catch(e){}
  const S=[...new Set([m.server,...(m.workable_servers||[]),m.d1,m.d2].filter(Boolean))];
  for(let k=0;k<4;k++){ const srv=S[k%S.length]; try{ const r=await fetch('https://'+srv+'/BookReader/BookReaderGetTextWrapper.php?path='+encodeURIComponent(m.dir+'/'+stem+'_djvu.xml').replace(/%2F/g,'/')+'&page='+leaf);
      const t=await r.text(); if(!r.ok){ say&&log(srv+' '+r.status); continue; } const d=JSON.parse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')'))); if(C) await C.put(key,new Response(JSON.stringify(d))); return d; }catch(e){ say&&log(srv+' '+e); } }
  return null; }
// one page's ruled lines, read from its picture at a quarter size: long lines (the headings' frames), the short rule above the footnotes, the print's edges
const Z=4;
function brURL(v,leaf,sc,alt){ const st=STEM(v), n=String(leaf).padStart(4,'0'), e=encodeURIComponent;
  return alt?'https://iiif.archive.org/image/iiif/2/'+e(ITEM+'/'+st+'_jp2.zip/'+st+'_jp2/'+st+'_'+n+'.jp2')+'/full/'+Math.floor(3969/sc)+',/0/default.jpg'
    :'https://archive.org/download/'+ITEM+'/'+e(st+'_jp2.zip')+'/'+e(st+'_jp2')+'/'+e(st+'_'+n+'.jp2')+'&ext=jpg&reduce='+Math.log2(sc); }
let ERR={}; async function pic(v,leaf,sc){ for(let k=0;k<6;k++){ try{ const ac=new AbortController(), t=setTimeout(()=>ac.abort(),25000); const r=await fetch(brURL(v,leaf,sc,k%3===2),{signal:ac.signal}); if(!r.ok) throw 'http '+r.status; const b=await r.blob(); clearTimeout(t); return await createImageBitmap(b); }catch(e){ ERR[String(e).slice(0,60)]=(ERR[String(e).slice(0,60)]||0)+1; if(k===5) throw e; await new Promise(r=>setTimeout(r,500*(k+1))); } } }
async function lines(v,leaf){ const key='https://tb.local/fr3/'+v+'/'+leaf, C=await caches.open('tarifi-frames').catch(e=>{ ERR['cache '+e]=1; return null; }); const h=C&&await C.match(key); if(h) return h.json();
  const b=await pic(v,leaf,Z), W=b.width,H=b.height, c=new OffscreenCanvas(W,H), x=c.getContext('2d'); x.drawImage(b,0,0); const d=x.getImageData(0,0,W,H).data;
  const D=new Uint8Array(W*H); for(let i=0;i<W*H;i++) D[i]=(d[4*i]+d[4*i+1]+d[4*i+2])<480?1:0;
  const long=[], short=[]; let x0=W,x1=0,y0=H,y1=0; const col=new Uint16Array(W);
  for(let y=1;y<H-1;y++){ let run=0,best=0,be=0,gap=0,n=0; for(let i=0;i<W;i++){ const on=D[y*W+i]|D[(y-1)*W+i]|D[(y+1)*W+i]; if(D[y*W+i]){ n++; col[i]++; }
      if(on){ run++; gap=0; if(run>best){ best=run; be=i; } } else if(run&&++gap<=2) run++; else { run=0; gap=0; } }
    if(n>3){ if(y<y0) y0=y; y1=y; }
    if(best>W*0.5) long.push([y,best,be-best+1]); else if(best>W*0.13) short.push([y,best,be-best+1,n]); }
  for(let i=0;i<W;i++) if(col[i]>8){ if(i<x0) x0=i; x1=i; }
  const g=A=>{ const R=[]; for(const l of A){ const p=R[R.length-1]; if(p&&l[0]-p[1]<=2){ p[1]=l[0]; if(l[1]>p[2]){ p[2]=l[1]; p[3]=l[2]; p[4]=l[3]; } } else R.push([l[0],l[0],l[1],l[2],l[3]]); } return R; };
  const o={W,H,z:3969/W,L:g(long).map(r=>r.slice(0,4)),S:g(short).filter(r=>r[1]-r[0]<=4&&r[4]<r[2]*1.15).map(r=>r.slice(0,4)),b:[x0,y0,x1,y1]};
  if(C) await C.put(key,new Response(JSON.stringify(o))).catch(e=>{ ERR['put '+e]=1; }); return o; }
// frames = two long lines with the frame's two upright sides between them
const frames=o=>{ const R=[]; const L=o.L.filter(l=>l[0]>o.H*0.075); for(let i=0;i<L.length;i++){ const a=L[i], b=L[i+1]; if(b&&b[0]-a[1]>o.H*0.02&&Math.abs(a[2]-b[2])<o.W*0.06&&Math.abs(a[3]-b[3])<o.W*0.04){ R.push([a[0],b[1],Math.min(a[3],b[3]),a[2]]); i++; } else R.push([a[0],-1,a[3],a[2]]); } return R; };
// the short rule above the footnotes, on the right of the page
const foot=o=>{ const f=o.S.filter(r=>r[2]>225&&r[2]<300&&r[3]>o.W*0.57&&r[3]<o.W*0.65&&r[0]>o.H*0.25); return f.length?f[f.length-1][0]:0; };
async function pool(A,n,f){ let i=0; await Promise.all(Array.from({length:n},async()=>{ while(i<A.length){ const a=A[i++]; await f(a); } })); }
(async()=>{ try{ M=await fetch('https://archive.org/metadata/'+ITEM).then(r=>r.json());
  const m=q.get('m')||'raw';
  if(m==='meta'){ for(const id of (q.get('ids')||ITEM).split(',')){ const x=await fetch('https://archive.org/metadata/'+id).then(r=>r.json()); log(JSON.stringify(x.metadata)); log(x.server+' '+x.dir+' '+(x.workable_servers||[]).join(' ')); log(x.files.map(f=>f.name+'|'+f.format+'|'+f.size+'|'+(f.filecount||'')).join('\n')); } log('DONE'); return; }
  if(m==='raw'){ const id=q.get('id')||ITEM, st=q.get('st')||STEM(+q.get('v')||1); for(const l of q.get('l').split(',')){ const d=await ocr(id,st,+l,1); log('== leaf '+l); for(const p of d||[]) log(p.slice(1).map(b=>b.join(',')).join(' ; ')+' :: '+p[0]); } log('DONE'); return; }
  if(m==='frames'){ const v=+q.get('v'), a=+(q.get('a')||0), b=+q.get('b'), A=[]; for(let l=a;l<b;l++) A.push(l); const R={}; let n=0,bad=[]; const t0=Date.now();
    await pool(A,+(q.get('n')||10),async l=>{ try{ R[l]=await lines(v,l); }catch(e){ bad.push(l); ERR['lines '+String(e.stack).slice(0,160)]=1; } n++; if(n%10===0) document.title=n+'/'+A.length; J.textContent=n+'/'+A.length+' '+Math.round((Date.now()-t0)/1000)+'s '+JSON.stringify(ERR); });
    let nf=0; const out=[]; for(const l of A){ if(!R[l]) continue; const f=frames(R[l]); if(f.length){ nf+=f.length; out.push(l+':'+f.map(r=>r[1]<0?r[0]+'!'+r[3]:r[0]+'-'+r[1]).join(',')+'/'+foot(R[l])); } }
    log(out.join(' ')); { let p='',r=[]; for(const l of A){ const z=R[l]?R[l].W+'x'+R[l].H:'?'; if(z!==p){ r.push(l+'='+z); p=z; } } if(q.get('sz')) log('sizes '+r.join(' ')); } log('N '+nf+' bad '+bad.join(',')+' errors '+JSON.stringify(ERR)); const md=k=>{ const x=A.map(l=>R[l]&&R[l].b[k]).filter(x=>x!=null).sort((p,q)=>p-q); return [x[Math.floor(x.length*.02)],x[x.length>>1],x[Math.floor(x.length*.98)]]; }; log('box '+[0,1,2,3].map(k=>md(k).join('/')).join(' ')+' '+(R[A[5]]||{}).W+'x'+(R[A[5]]||{}).H);
    if(q.get('s')) log(A.map(l=>R[l]?l+':'+R[l].S.map(r=>r[0]+'.'+r[2]+'@'+r[3]).join(','):'').join(' ')); log('DONE'); return; }
  // the frames' last lines side by side, to read each heading's [surah: ayah] by eye
  // where a surah opens: the ornament at its head (two short rules at fixed places), on the leaves between two headings
  if(m==='orn'){ const v=+q.get('v'), A=[]; for(const r of q.get('r').split(',')){ const [a,b]=r.split('-').map(Number); for(let l=a;l<=(b||a);l++) A.push(l); } const R={}; let n=0;
    await pool(A,9,async l=>{ try{ R[l]=await lines(v,l); }catch(e){ log('bad '+l); } J.textContent=(++n)+'/'+A.length; });
    for(const l of A){ const o=R[l]; if(!o) continue; const h=o.S.filter(r=>r[2]>400&&r[2]<460&&r[3]>o.W*0.17&&r[3]<o.W*0.29); if(h.length) log(l+': '+h.map(r=>r[0]+'.'+r[2]+'@'+r[3]).join(' ')); } log('DONE'); return; }
  // the numbers' columns of the book's own index of ayat, at the end of each volume
  if(m==='fih'){ const v=+q.get('v'), cw=+(q.get('cw')||200), wu=+(q.get('wu')||215), x0=+(q.get('x0')||122), y0=+(q.get('y0')||95), hu=+(q.get('hu')||1040), A=q.get('r').split(',').flatMap(r=>{ const [a,b]=r.split('-').map(Number), R=[]; for(let l=a;l<=(b||a);l++) R.push(l); return R; }); J.remove(); let n=0; const G=document.createElement('div'); G.style.cssText='display:flex;flex-wrap:wrap;gap:3px'; document.body.style.margin='2px'; document.body.append(G); o.style.cssText='position:absolute;left:0;bottom:0;font-size:9px';
    await Promise.all(A.map(async l=>{ const d=document.createElement('div'); d.style.cssText='position:relative;border-right:2px solid red'; const c=document.createElement('canvas'); c.width=cw; c.height=Math.round(cw*hu/wu); d.append(c); d.insertAdjacentHTML('beforeend','<b style="position:absolute;right:1px;top:1px;font:bold 13px sans-serif;color:red;background:#fff">'+l+'</b>'); G.append(d);
      const im=await pic(v,l,2), g=c.getContext('2d'), dx=v===4&&l>=465?-58:0; g.imageSmoothingQuality='high'; g.drawImage(im,(x0+dx)*2,y0*2,wu*2,hu*2,0,0,c.width,c.height); n++; })); log('DONE '+n); return; }
  if(m==='bot'){ const v=+q.get('v'); const A=q.get('r').split(',').map(Number), R={}; await pool(A,9,async l=>{ try{ R[l]=(await lines(v,l)).b; }catch(e){ R[l]=['ERR']; } }); log(A.map(l=>l+':'+R[l].join(',')).join(' ')); log('DONE'); return; }
  if(m==='sheet'){ const v=+q.get('v'), w=+(q.get('w')||150), A=[...new Set(q.get('r').split(',').flatMap(r=>{ const [a,b]=r.split('-').map(Number), R=[]; for(let l=a;l<=(b||a);l++) R.push(l); return R; }))]; let n=0; J.remove(); o.style.cssText='position:absolute;left:0;bottom:0;font-size:9px'; const G=document.createElement('div'); G.style.cssText='display:flex;flex-wrap:wrap;gap:2px'; document.body.style.margin='2px'; document.body.append(G);
    const C=A.map(l=>{ const d=document.createElement('div'); d.style.cssText='position:relative;border:1px solid #bbb;width:'+w+'px'; const c=document.createElement('canvas'); c.width=w; c.height=Math.round(w*1.37); d.append(c); d.insertAdjacentHTML('beforeend','<b style="position:absolute;left:1px;bottom:1px;font:bold 13px sans-serif;color:red;background:#fff">'+l+'</b>'); G.append(d); return [l,c]; });
    await pool(C,9,async([l,c])=>{ try{ const im=await pic(v,l,w>300?4:8), k=im.width*(+v===4&&l>=465?1:0.76), x=(+v===4&&l>=465)?0:im.width*0.12; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(im,x,0,k,k*1.37,0,0,c.width,c.height); n++; }catch(e){ } }); log('DONE '+n+'/'+C.length); return; }
  if(m==='mont'){ const v=q.get('v'), base=(document.currentScript&&document.currentScript.src)||SRC, T0=await fetch(new URL('data/tarifi-raw.json',base)).then(r=>r.json()), F=[];
    for(const t of T0[v]){ const [l,r]=t.split(':'); r.split('/')[0].split(',').forEach((f,i)=>{ const sg=f.includes('!'), [a,b]=f.split(/[-!]/).map(Number); F.push([+l,i,sg?(a<460?102:a-160):a,sg?(a<460?a:a+230):b,sg&&a>=460]); }); }
    const from=+(q.get('f')||0), cnt=+(q.get('cnt')||57), cw=+(q.get('cw')||560), only=q.get('only'), fst=q.get('first'), T=fst?F.filter(t=>t[3]-t[2]>80).slice(from,from+cnt):only?F.filter(t=>only.split(',').includes(t[0]+(t[1]?'.'+t[1]:''))):F.slice(from,from+cnt); J.remove(); o.style.cssText='position:absolute;left:0;bottom:0;font-size:9px'; const G=document.createElement('div'); G.style.cssText='display:flex;flex-direction:column;flex-wrap:wrap;height:975px;align-content:flex-start;gap:1px 8px'; document.body.style.margin='2px'; document.body.append(G);
    const CV=T.map(([l,i])=>{ const d=document.createElement('div'); d.style.cssText='display:flex;border-bottom:1px solid #bbb'; const c=document.createElement('canvas'); d.innerHTML='<b style="width:38px;font:12px sans-serif">'+l+(i?'.'+i:'')+'</b>'; d.append(c); G.append(d); return c; });
    let n=0, bad=[]; await pool(T.map((t,i)=>[t,CV[i]]),8,async([[l,i,y0,y1,odd],c])=>{ try{ const im=await pic(+v,l,2), k=2, lh=+(q.get('lh')||58), y=(fst||q.get('full')||odd)?y0-4:Math.max(y0,y1-lh), hh=fst?56:y1+3-y, x=(+v===4&&l>=465?92:150), w=700; c.width=cw; c.height=Math.round(hh*cw/w); const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(im,x*k,y*k,w*k,hh*k,0,0,cw,c.height); n++; }catch(e){ bad.push(l); } });
    document.title='DONE'; log('DONE '+n+'/'+F.length+' bad '+bad.join(',')); return; }
 }catch(e){ log('ERR '+e.stack); } })();
