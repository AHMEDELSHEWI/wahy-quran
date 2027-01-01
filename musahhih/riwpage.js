// مصحف الرواية: when one riwaya is chosen, the page of the mushaf printed in that riwaya (the mushafs of Sheikh Tawfiq Damra,
// on the pages of the Madinah mushaf), at the same page number. The page comes first as the archive's picture, then, when the
// user has the original PDF on this device (picked once in the book window, or saved by the Android app), it is drawn again from
// the PDF itself at its own sharpness. Taps on it reach the words and ayat of the page, as on the 1405 page.
(function(){
// the mushaf of each rawi: its own when Damra has one, else the one with the rawi's readings in its margin
const IT={
  warsh:['bbbbbbbbbbbbbbbbbbbbbbbbb0191016_1334','رواية ورش عن نافع من طريق الأزرق',0],
  qalun:['bbbbbbbbbbbbbbbbbbbbbbbbbbb191016_1333','رواية قالون عن نافع',0],
  bazzi:['20191016_20191016_1330','رواية البزي عن ابن كثير',0],
  qunbul:['20191016_20191016_1330','رواية البزي، وبالهامش ما خالفه فيه قنبل',1],
  duri_abi_amr:['zzzzzzzzzzzzzzzzzzzzz16_20191016_1331','رواية الدوري عن أبي عمرو',0],
  susi:['zzzzzzzzzzzzzzzzzzzzz16_20191016_1331','رواية الدوري، وبالهامش ما خالفه فيه السوسي',1],
  hisham:['20191016_20191bbbbbbbbbbbbbbbbbbbbbb','رواية هشام عن ابن عامر',0],
  ibn_dhakwan:['20191016_20191bbbbbbbbbbbbbbbbbbbbbb','رواية هشام، وبالهامش ما خالفه فيه ابن ذكوان',1],
  shuba:['201910xxxxxxxxxxxxxxxxxxxxxx016_1332','رواية حفص، وبالهامش رواية شعبة',1],
  khalaf_an_hamza:['mashaf-khalf-an-hamzat-min-alshshatibia-hd','رواية خلف عن حمزة',0],
  khallad:['mashaf-khalf-an-hamzat-min-alshshatibia-hd','رواية خلف، وبالهامش ما خالفه فيه خلاد',1],
  abu_al_harith:['20191016_2019101zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz','رواية أبي الحارث (الليث) عن الكسائي',0],
  duri_kisai:['20191016_2019101zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz','رواية أبي الحارث، وبالهامش ما خالفه فيه الدوري',1],
  ibn_wardan:['20vvvvvvvvvvvvvvvvvvvvvvvvv_1333','رواية حفص، وبالهامش قراءة أبي جعفر',1],
  ibn_jammaz:['20vvvvvvvvvvvvvvvvvvvvvvvvv_1333','رواية حفص، وبالهامش قراءة أبي جعفر',1],
  rawh:['20191016_20vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv','رواية روح عن يعقوب',0],
  ruways:['20191016_20vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv','رواية روح، وبالهامش ما خالفه فيه رويس',1],
  hafs:['201910xxxxxxxxxxxxxxxxxxxxxx016_1332','رواية حفص، وبالهامش رواية شعبة',0],   // only under the Taysir file of Hafs, while it is on its way (Dec 24)
  khalaf_al_ashir:['20191vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv1333','رواية حفص، وبالهامش قراءة خلف العاشر',1]};
let M=null, LD=null, TR=null; const TQ=fetch('data/riwtrim.json?v=1').then(x=>x.json()).catch(()=>null); const ready=(async()=>{ for(let n=0;!M&&n<4;n++) try{ if(n) await new Promise(r=>setTimeout(r,1500*n)); M=(await (await fetch('data/mushafs.json?v=7')).json()).items; }catch(e){} M=M||{}; try{ TR=await TQ; }catch(e){} try{ LD=await (await fetch('data/library.json?v=9')).json(); }catch(e){ LD={}; } })();
let RO=null; const riw=()=>{ if(RO) return RO; try{ return localStorage.getItem('mus.riw')||'hafs'; }catch(e){ return 'hafs'; } };
const BASE={'bbbbbbbbbbbbbbbbbbbbbbbbb0191016_1334':'رواية ورش','bbbbbbbbbbbbbbbbbbbbbbbbbbb191016_1333':'رواية قالون','20191016_20191016_1330':'رواية البزي','zzzzzzzzzzzzzzzzzzzzz16_20191016_1331':'رواية الدوري عن أبي عمرو',
  '20191016_20191bbbbbbbbbbbbbbbbbbbbbb':'رواية هشام','201910xxxxxxxxxxxxxxxxxxxxxx016_1332':'رواية حفص','mashaf-khalf-an-hamzat-min-alshshatibia-hd':'رواية خلف عن حمزة','20191016_2019101zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz':'رواية أبي الحارث',
  '20vvvvvvvvvvvvvvvvvvvvvvvvv_1333':'رواية حفص','20191016_20vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv':'رواية روح','20191vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv1333':'رواية حفص'};
const tsrc=()=>{ try{ return localStorage.getItem('mus.riwSrc')==='taysir'; }catch(e){ return false; } };
function cur(){ const k=riw(), r=IT[k]; if(!r||!M||!M[r[0]]||k==='hafs'&&!tsrc()) return null; return {id:r[0],title:r[1],margin:!!r[2],base:BASE[r[0]]||'',m:M[r[0]]}; }
// the leaves before al-Fatiha that are shown as pages of their own: the volume's cover (leaf 0) and its title page (leaf 1).
// Page 0 is the title page, page -1 the cover. The Hafs item with Shu'ba in its margin was scanned without its cover: both its
// first leaves are title pages (Dec 21, checked by eye on every item; the other ten begin with a photo of the bound cover).
const NOCOV={'201910xxxxxxxxxxxxxxxxxxxxxx016_1332':1};
function nfront(c){ const o=c.m.off; return o==null?0:Math.min(2,(o|0)+1); }
function leaf(c,p){ if(p<=0){ const k=nfront(c)-1+p; return k>=0?k:null; } let o=c.m.off; if(c.m.seg) for(const [a,b] of c.m.seg){ if(p>=a) o=b; } return o==null?null:p+o; }
const W=()=>Math.max(1000,Math.min(2000,Math.ceil(Math.min(screen.width,screen.height,760)*Math.min(devicePixelRatio||1,3)/200)*200));
// the archive's book reader pages. Some of these items answer without the header a page needs to read the picture's pixels (Dec 21,
// Qalun's: refused with it, served without it), so the pictures are asked for plainly, and the lines are placed by the usual frame
const pg=(c,n,w)=>'https://archive.org/download/'+c.id+'/page/n'+n+(w?'_w'+w:'')+'.jpg';
function src(p){ const c=cur(); if(!c) return ''; const n=leaf(c,p); if(n==null) return ''; return pg(c,n,W()); }
// other ways to the same page, tried in turn when one fails: the scan at its own size, then a smaller one
function alts(p){ const c=cur(); if(!c) return []; const n=leaf(c,p); if(n==null) return []; return [pg(c,n,W()),pg(c,n,0),pg(c,n,600)]; }
// the scan at its own size (about 3100 px wide): the sharpest copy there is, shown once the first picture is on the page
function full(p){ const c=cur(); if(!c) return ''; const n=leaf(c,p); return n==null?'':pg(c,n,0); }
// the volume's cover and its title page (which riwaya, and whose readings are in the margin), before al-Fatiha
function cover(){ const c=cur(); if(!c) return []; const o=c.m.off|0, out=[]; for(let n=0;n<Math.min(o,2);n++) out.push(pg(c,n,W())); return out; }
// the original PDF on this device: his own copy (IndexedDB) or the Android app's saved file

function savedKey(id){ const L=window.MusahhihLib; if(!L||!LD) return ''; const all=LD[id]||[]; const f=all.length===1?all[0]:null; if(!f) return ''; const k='f'+f[1]; try{ const s=JSON.parse(L.status(JSON.stringify([k]))); return s[k]&&s[k].s==='done'?k:''; }catch(e){ return ''; } }
async function hasPdf(){ const c=cur(); if(!c) return ''; if(window.OwnLib&&await window.OwnLib.get('u:'+c.id)) return 'own'; return savedKey(c.id)?'apk':''; }
const libU=k=>new URL('__lib/'+k+'.pdf',document.baseURI).href;
const ownOf=async id=>window.OwnLib?await PageTurn.pix.inTime(window.OwnLib.get('u:'+id),8000).catch(()=>null):null;
async function file(c){ const own=await ownOf(c.id), k=own?'':savedKey(c.id); return own?['own:'+c.id+':'+own.size,own]:k?['lib:'+k,libU(k)]:null; }
// ---- one page at a time ----
// His report (Dec 30 2026: «مش شغال وبيهنج الجهاز ومش عاوز يفتح»): a page of a saved file that could not be drawn was asked for again at once, for ever, with
// «جارٍ إحضار الصفحة…» on the screen, and every page passed over by a quick finger was drawn whole beside the others. Now only the page he is on is drawn: a newer one
// stops the one before it ('left'), the same page asked for twice is drawn once, the last nine stay ready, and a page that does not come in time is an error, said on the screen
const DRAWN=new Map(), left=()=>new Error('left'); let JOB=null, NEXT=null;
function drop(j){ if(!j) return; j.stale=1; if(j.rt) try{ j.rt.cancel(); }catch(e){} if(j.kill) j.kill(left()); }
function ask(at,src,k){ const w=wide(at), key=at+'|'+k+'|'+w, u=DRAWN.get(key); if(u){ DRAWN.delete(key); DRAWN.set(key,u); return Promise.resolve(u); }
  for(const j of [NEXT,JOB]) if(j&&j.key===key&&!j.stale) return j.p;
  const j={key,at,src,k,w}; j.p=new Promise((ok,no)=>{ j.ok=ok; j.no=no; }); j.p.catch(()=>{}); if(NEXT) NEXT.no(left()); NEXT=j; if(JOB) drop(JOB); else run(); return j.p; }
async function run(){ while(NEXT){ const j=JOB=NEXT; NEXT=null; try{ const u=await PageTurn.pix.inTime(Promise.race([draw(j),new Promise((_,no)=>{ j.kill=no; })]),75000); DRAWN.set(j.key,u); while(DRAWN.size>9){ const [q,o]=DRAWN.entries().next().value; DRAWN.delete(q); CUT.delete(o); URL.revokeObjectURL(o); } j.ok(u); }
    catch(e){ if(e&&e.message==='late'){ drop(j); PageTurn.pix.fresh(); } j.no(j.stale&&!(e&&e.message==='late')?left():e||new Error('draw')); } JOB=null; } }
// (his report Dec 31: «بطيء جدا») while he reads, the page after this one and the one before are drawn too, one at a time, and only when nothing else is asked for: turning to them shows them at once
let AT=0, WAY=1; function ahead(at,src,k){ clearTimeout(AT); AT=setTimeout(async()=>{ const few=window.Phone&&Phone.tight&&Phone.tight(), w=wide(at), L=few?[k+WAY]:[k+WAY,k-WAY,k+2*WAY]; for(const q of L){ if(JOB||NEXT||document.hidden||LAST!==at+'|'+k) return; if(q<1||DRAWN.has(at+'|'+q+'|'+w)) continue; try{ await ask(at,src,q); }catch(e){ return; } } },500); }
let LAST=''; const now=(at,src,k)=>{ const o=LAST.split('|'); if(o[0]===at&&+o[1]!==k) WAY=k>+o[1]?1:-1; LAST=at+'|'+k; clearTimeout(AT); const p=ask(at,src,k); p.then(u=>{ if(LAST!==at+'|'+k) return; ahead(at,src,k); hold(at+'|'+k+'|'+wide(at),u); },()=>{}); return p; };
// the page he stops on stays on the phone as a picture (the last thirty of them), so that at the next opening of the program it stands there before the file itself is opened
const KB=k=>new URL('__drawn/2/'+encodeURIComponent(k)+'.jpg',document.baseURI).href, HELD=new Set(); let HT=0;
async function held(k){ try{ const c=await caches.open('pages-v1'), r=await c.match(KB(k)); if(!r) return ''; const b=await r.blob(); if(b.size<5000||new Uint8Array(await b.slice(-2).arrayBuffer())[1]!==0xD9){ await c.delete(KB(k)); return ''; } HELD.add(k); const u=URL.createObjectURL(b); try{ CUT.set(u,JSON.parse(r.headers.get('x-cut')||'null')); }catch(e){} return u; }catch(e){ return ''; } }
function hold(k,u){ clearTimeout(HT); if(HELD.has(k)) return; HT=setTimeout(async()=>{ try{ if(DRAWN.get(k)!==u) return; const b=await (await fetch(u)).blob(), c=await caches.open('pages-v1'); await c.put(KB(k),new Response(b,{headers:{'content-type':'image/jpeg','x-cut':JSON.stringify(CUT.get(u)||null)}})); HELD.add(k); const L=(await c.keys()).filter(x=>x.url.includes('/__drawn/')); for(const x of L.slice(0,Math.max(0,L.length-30))) await c.delete(x); }catch(e){} },1500); }
// begun anew at his press: whatever is under way is let go, and the reader of PDF files is opened again
function anew(){ clearTimeout(AT); LAST=''; if(NEXT){ NEXT.no(left()); NEXT=null; } drop(JOB); DRAWN.forEach(u=>URL.revokeObjectURL(u)); DRAWN.clear(); PageTurn.pix.fresh(); }
// the page drawn from the PDF: as wide as the screen can show sharply (up to 2400 px, 16 million pixels at most); a picture URL
async function pdfPage(p){ const c=cur(); if(!c) return null; const n=leaf(c,p); if(n==null) return null; const f=await file(c); return f?now(f[0],f[1],n+1):null; }
const wide=at=>Math.round(Math.min(2400,Math.max(1200,Math.min(innerWidth,760)*Math.min(devicePixelRatio||1,3)*(isTay(at||'')?window.Phone&&Phone.tight&&Phone.tight()?1.7:2.1:1.5))));   // (of a Taysir page about two thirds are shown, so it is drawn wider)
function black(cv){ try{ const c=document.createElement('canvas'), w=c.width=48, h=c.height=56, x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(cv,0,0,w,h); const d=x.getImageData(0,0,w,h).data; let n=0; for(let i=0;i<d.length;i+=4) if(d[i]+d[i+1]+d[i+2]<6) n++; return n>w*h*.06; }catch(e){ return false; } }
async function draw(j){ const go=()=>{ if(j.stale) throw left(); }, h=await held(j.key); if(h) return h; go(); const d=await PageTurn.pix.doc(j.at,j.src); if(d.fault) d.fault.catch(e=>{ PageTurn.pix.forget(j.at); if(j.kill) j.kill(e); }); go(); if(j.k<1||j.k>d.numPages) throw new Error('page'); const pg=await d.getPage(j.k); go();
  const v0=pg.getViewport({scale:1}), sc=Math.min(j.w/v0.width,Math.sqrt(16e6/(v0.width*v0.height))), vp0=pg.getViewport({scale:sc}); let cv=null, vp=vp0;
  // (drawn by the processor, not the screen's chip: the chip's memory gave out on a page this large and left it black, whole or in part, without any error, seen Dec 31 on the emulators. A black page is never shown: it is drawn once more, smaller, then said)
  try{ for(let n=0;;n++){ if(n) vp=pg.getViewport({scale:sc*.7}); cv=document.createElement('canvas'); cv.width=Math.floor(vp.width); cv.height=Math.floor(vp.height); const x=cv.getContext('2d',{alpha:false,willReadFrequently:true}); if(!x) throw new Error('memory'); j.rt=pg.render({canvasContext:x,viewport:vp}); await j.rt.promise; j.rt=null; go(); if(!black(cv)||(n&&j.k<5)) break;   /* (the cover may be dark in its own print) */ cv.width=cv.height=0; if(n) throw new Error('black'); }
    const k=isTay(j.at)?cutFrom(cv):null, b=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.95)); if(!b||b.size<500) throw new Error('memory'); const u=URL.createObjectURL(b); CUT.set(u,k); return u; }
  finally{ j.rt=null; if(cv) cv.width=cv.height=0; try{ pg.cleanup(); }catch(e){} } }
// The Taysir page without its empty margins (his ask Dec 31 2026: «كبر حجم مصاحف التيسير لتملأ الصفحة قدر الإمكان خصوصا إذا كان مفيش كلام في هامش الصفحة»): the page's own picture is
// looked at when it is drawn: where the printed frame stands, and whether anything is printed outside it. An empty margin is not shown; a margin with words is shown whole, its
// edge moved by even steps, so that pages with words keep to few sizes. The surah's name over the frame and the page's number under it are always kept
function inkOf(d,w,h){ const med=a=>{ a.sort((x,y)=>x-y); return a[a.length>>1]; }, B=[0,1,2].map(c=>{ const a=[]; for(let y=2;y<h-2;y+=3) for(const x of [2,4,w-5,w-3]) a.push(d[(y*w+x)*4+c]); return med(a); });
  const ink=new Uint8Array(w*h); for(let i=0,j=0;j<w*h;i+=4,j++) if(Math.max(Math.abs(d[i]-B[0]),Math.abs(d[i+1]-B[1]),Math.abs(d[i+2]-B[2]))>62) ink[j]=1;
  const col=(x,a,z)=>{ let n=0; for(let y=a;y<z;y++) n+=ink[y*w+x]; return n/(z-a); }, row=(y,a,z)=>{ let n=0; for(let x=a;x<z;x++) n+=ink[y*w+x]; return n/(z-a); };
  const a=Math.round(h*.25), z=Math.round(h*.75); let l=0, r=w-1; while(l<w*.4&&col(l,a,z)<.7) l++; while(r>w*.6&&col(r,a,z)<.7) r--; const fw=(r-l)/w; if(l>=w*.4||r<=w*.6||fw<.5||fw>.85) return null;
  const mx=Math.round((l+r)/2-w*.1), my=mx+Math.round(w*.2); let t=0, b=h-1; while(t<h*.3&&row(t,mx,my)<.7) t++; while(b>h*.7&&row(b,mx,my)<.7) b--; if(t>=h*.3||b<=h*.7) return null;
  // ink outside the frame, specks of the paper left out: a point counts with three others beside it
  const real=(x,y)=>{ if(!ink[y*w+x]) return 0; let n=0; for(let q=-1;q<2;q++) for(let k=-1;k<2;k++){ const X=x+k, Y=y+q; if(X>=0&&Y>=0&&X<w&&Y<h) n+=ink[Y*w+X]; } return n>3; };
  const box=(x0,x1,y0,y1)=>{ let n=0, m=[w,-1,h,-1]; for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) if(real(x,y)){ n++; if(x<m[0]) m[0]=x; if(x>m[1]) m[1]=x; if(y<m[2]) m[2]=y; if(y>m[3]) m[3]=y; } return n>5?m:null; };
  const g=Math.max(2,Math.round(w*.008)), L=box(1,l-g,1,h-1), R=box(r+g+1,w-1,1,h-1), H=box(l,r,1,t-g), F=box(l,r,b+g+1,h-1), p=.012;
  return {f:[l/w,t/h,(r+1)/w,(b+1)/h],n:[L&&L[0]/w,R&&(R[1]+1)/w,H&&H[2]/h,F&&(F[3]+1)/h]}; }
const CUT=new Map(), isTay=at=>/^(lib:tay_|own:taysir:)/.test(at);
function cutFrom(cv){ try{ const w=400, h=Math.round(cv.height*w/cv.width), c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high'; x.drawImage(cv,0,0,w,h); const o=inkOf(x.getImageData(0,0,w,h).data,w,h); c.width=c.height=0; if(!o) return null;
    const [l,t,r,b]=o.f, [nl,nr,ht,fb]=o.n, m=.012, k=.02, S=.08, q=v=>Math.round(v*1e4)/1e4; let x0=l-m, x1=r+m; if(nl!=null&&nl-k<x0) x0-=Math.ceil((x0-nl+k)/S)*S; if(nr!=null&&nr+k>x1) x1+=Math.ceil((nr+k-x1)/S)*S;
    return [Math.max(0,x0),Math.max(0,Math.min(ht==null?1:ht,t-.045)-m),Math.min(1,x1),Math.min(1,Math.max(fb==null?0:fb,b+.04)+m)].map(q); }catch(e){ return null; } }
const tayCut=u=>CUT.get(u)||null;
// Masahif al-Taysir (his ask Dec 21: «لكل رواية مصحف التيسير pdf»): the publisher gives each riwaya as a free PDF; he downloads it
// once and picks it, and its page is drawn from his own copy at the same Madinah page. Where its pages begin in the file is not known
// from here, so he can move the match by a page once, and it is remembered for that file.
const TAY={qalun:['TayseerKaloon','قالون عن نافع'],warsh:['TayseerWarsh','ورش عن نافع من طريق الأزرق'],bazzi:['TayseerKathir','قراءة ابن كثير (البزي وقنبل)'],qunbul:['TayseerKathir','قراءة ابن كثير (البزي وقنبل)'],
  duri_abi_amr:['TayseerDoryBasry','الدوري عن أبي عمرو'],susi:['TayseerSosy','السوسي عن أبي عمرو'],hisham:['TayseerHesham','هشام عن ابن عامر'],ibn_dhakwan:['TayseerThakwan','ابن ذكوان عن ابن عامر'],
  shuba:['TayseerAsem','قراءة عاصم (شعبة وحفص)'],khalaf_an_hamza:['TayseerKhalafHamza','خلف عن حمزة'],khallad:['TayseerKhallad','خلاد عن حمزة'],abu_al_harith:['TayseerKesay','قراءة الكسائي'],duri_kisai:['TayseerKesay','قراءة الكسائي'],
  ibn_wardan:['TayseerJafar','قراءة أبي جعفر'],ibn_jammaz:['TayseerJafar','قراءة أبي جعفر'],rawh:['TayseerYakob','قراءة يعقوب'],ruways:['TayseerYakob','قراءة يعقوب'],khalaf_al_ashir:['TayseerKhalaf10','قراءة خلف العاشر']};
// the file follows the chosen way: al-Asbahani for Warsh and shortening for Hafs are wajhs he picks in the awjuh; Khalaf's mushaf from the
// Tayyiba is picked beside its name (Dec 24)
const wj=(k,id)=>{ try{ return RiwX.wajhOf(k)[id]||''; }catch(e){ return ''; } }, tK=()=>{ try{ return localStorage.getItem('mus.tayK')==='tayyiba'; }catch(e){ return false; } };
function tayOf(k){ if(k==='hafs') return /^qasr/.test(wj(k,'munfasil'))?['TayseerHafsKasr','حفص عن عاصم، بقصر المنفصل']:['TayseerHafs','حفص عن عاصم'];
  if(k==='warsh'&&wj(k,'tariq')==='asbahani') return ['TayseerWarshAsbhany','ورش عن نافع من طريق الأصبهاني']; if(k==='khalaf_an_hamza'&&tK()) return ['TayseerKhalafHamzaTayeba','خلف عن حمزة من طريق الطيبة']; return TAY[k]; }
const tayAlt=k=>k==='khalaf_an_hamza'?[['shatibiyya','من الشاطبية',!tK()],['tayyiba','من الطيبة',tK()]]:null;
function tay(r){ const t=tayOf(r||riw()); return t?{key:t[0],title:t[1],id:'taysir:'+t[0],url:'http://www.alwa7y.com/downloads/'+t[0]+'.pdf'}:null; }
// his own picked copy, or the one the Android app saved from the publisher's site (__lib/tay_KEY.pdf)
async function tfile(t){ const own=await ownOf(t.id), k=own?'':(window.TaySaved?window.TaySaved(t.key):''); return own?['own:'+t.id+':'+own.size,own]:k?['lib:'+k,libU(k)]:null; }
// a file whose opening closed the whole program (a phone short of memory) twice running, within half an hour, is not opened a third time by itself: a mark stays while the
// first page of a sitting is on its way, and leaving the program lifts it. It is kept by the app itself (keep): the browser's own store writes some seconds late, and a page
// that had opened well was then taken for one that closed the program (seen Dec 31 on the emulators)
const FK='mus.tayOpen', LB=window.MusahhihLib; let FELL={}, okd=!(LB&&LB.keep&&LB.kept); try{ const m=okd?null:/^(\w+):(\d+):(\d+)$/.exec(LB.kept(FK)||''); if(m&&Math.abs(Date.now()-m[3])<18e5) FELL={k:m[1],n:+m[2]}; }catch(e){}
let MK=''; const mark=v=>{ if(v===MK&&!v) return; MK=v; try{ LB.keep(FK,v); }catch(e){} }; if(!okd){ if(FELL.k) MK='?'; addEventListener('pagehide',()=>mark('')); document.addEventListener('visibilitychange',()=>{ if(document.hidden) mark(''); }); }
// where Madinah page 1 stands in each publisher file: four pages come first in all of them (seen Dec 24 in the files themselves, in the
// Android app: with 3 every one of them showed the page before, at pages 5, 77, 300 and 604); his own ‹ › move is kept on top of it
const TFRONT={};
const toff=k=>{ try{ const v=localStorage.getItem('mus.toff.'+k); return v==null||isNaN(+v)?(TFRONT[k]!=null?TFRONT[k]:4):+v; }catch(e){ return 4; } };
function tshift(d){ const t=tay(); if(!t) return; try{ localStorage.setItem('mus.toff.'+t.key,String(toff(t.key)+d)); }catch(e){} }
async function hasTay(){ const t=tay(); return !!(t&&((window.TaySaved&&window.TaySaved(t.key))||(window.OwnLib&&await window.OwnLib.get('u:'+t.id)))); }
// the page's picture; null when the file is not on this device; an error, with its reason, when it is here and its page cannot be shown
// where the introduction and the signs stand in this file: read from its own outline once, after the page is on the screen and while nothing else is asked for
let LT=0; function learnTay(k,f,ms){ clearTimeout(LT); LT=setTimeout(()=>{ if(JOB||NEXT||document.hidden){ learnTay(k,f,1500); return; } PageTurn.pix.doc(f[0],f[1]).then(d=>TayBayan.learn(k,d)).then(r=>{ if(r&&window.TayLearned) TayLearned(k,r); }).catch(()=>{}); },ms); }
async function taysirPage(p){ const t=tay(); if(!t) return null; const f=await tfile(t); if(!f) return null; if(!okd){ if(FELL.k===t.key&&FELL.n>=3) throw new Error('fell'); mark(t.key+':'+(FELL.k===t.key?FELL.n+1:1)+':'+Date.now()); }
  const lf=p<1&&window.TayBayan?TayBayan.at(t.key,p):null; if(p<1&&!lf) throw new Error('page');
  try{ const u=await now(f[0],f[1],lf?lf[0]:p+toff(t.key)); okd=true; mark(''); if(window.TayBayan&&TayBayan.wants(t.key)) learnTay(t.key,f,p<1?200:4000); return u; }catch(e){ if(!(e&&e.message==='left')) mark(''); throw e; } }
// he asks for it again: the mark is lifted; with a key: the file of that name is put away (it is brought again)
const tayLook=async key=>window.TaySaved&&window.TaySaved(key)?PageTurn.pix.inTime(PageTurn.pix.look(libU('tay_'+key)),8000).catch(e=>({st:0,size:0,err:e.message})):null;   // what the phone answers for the file, for the line that he can photograph
function tayAnew(key){ FELL={}; if(key) PageTurn.pix.forget('lib:tay_'+key); anew(); }
// where the fifteen lines are: the rows of ink in the middle of the page (the margin notes stand at the sides), then the widest run
// of inked columns inside them. Each line's words share its width by their letters, from the right.
function frame(img){ try{ const w=240, h=Math.round(img.naturalHeight*w/img.naturalWidth), cv=document.createElement('canvas'); cv.width=w; cv.height=h; const x=cv.getContext('2d',{willReadFrequently:true}); x.drawImage(img,0,0,w,h);
    const d=x.getImageData(0,0,w,h).data, ink=new Uint8Array(w*h); for(let i=0,j=0;i<d.length;i+=4,j++){ const l=(d[i]+d[i+1]+d[i+2])/3, s=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]); if(l<120&&s<80) ink[j]=1; }
    const rows=new Float32Array(h); for(let y=0;y<h;y++){ let n=0; for(let xx=Math.floor(w*0.35);xx<w*0.65;xx++) n+=ink[y*w+xx]; rows[y]=n/(w*0.3); }
    let y0=-1,y1=-1; for(let y=Math.floor(h*0.03);y<h*0.97;y++) if(rows[y]>0.04&&rows[y]<0.6){ if(y0<0) y0=y; y1=y; }
    if(y0<0||y1-y0<h*0.5) return null; const cols=new Float32Array(w); for(let xx=0;xx<w;xx++){ let n=0; for(let y=y0;y<=y1;y++) n+=ink[y*w+xx]; cols[xx]=n/(y1-y0+1); }
    let best=[0,0], a=-1; for(let xx=0;xx<=w;xx++){ const on=xx<w&&cols[xx]>0.02; if(on&&a<0) a=xx; if(!on&&a>=0){ if(xx-a>best[1]-best[0]) best=[a,xx]; a=-1; } }
    if(best[1]-best[0]<w*0.5) return null; const k=img.naturalWidth/w; return [best[0]*k,y0*k,best[1]*k,(y1+1)*k]; }catch(e){ return null; } }
const usual=(p,W,H)=>{ const c=cur(), E=c&&window.HideMap&&HideMap.edition(c.id), f=E&&E.d&&E.d[p%2]; return f?[f[0]*W,f[1]*H,f[2]*W,f[3]*H]:null; };   // each volume's own usual frame
function boxes(img,p,L,idx,fr0){ if(!L) return null; const W0=img.naturalWidth, H0=img.naturalHeight; const f=fr0||frame(img)||(p>2?usual(p,W0,H0)||(p%2?[W0*.095,H0*.122,W0*.80,H0*.868]:[W0*.20,H0*.122,W0*.905,H0*.875]):[W0*0.18,H0*0.2,W0*0.84,H0*0.76]);   /* the usual frame of these pages, when the picture cannot be read */ const [x0,y0,x1,y1]=f, lh=(y1-y0)/15, out=[];
  L.forEach((ln,i)=>{ const top=y0+i*lh, bot=top+lh; if(typeof ln[0]==='string'){ out.push([top,bot]); return; }
    const items=[]; ln.forEach((sg,j)=>{ const [su,an,fr,to]=sg, a=idx[su+':'+an]; if(!a) return; const ws=a.u.split(' '); for(let q=fr;q<to;q++) items.push(Math.max(2,ws[q].replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').length)); if(to===ws.length) items.push(2.2); });
    const tot=items.reduce((s,v)=>s+v,0)||1, bx=[]; let r=x1; for(const v of items){ const wd=(x1-x0)*v/tot; bx.push(r-wd,r); r-=wd; } out.push([top,bot,bx]); });
  return out; }
function front(){ const c=cur(); return c?nfront(c):0; }
function frontLabel(p){ const c=cur(); if(!c) return ''; const n=leaf(c,p); return n===0&&!NOCOV[c.id]?'غلاف المجلد':'صفحة العنوان'; }
// what the word reader needs for this page: a name for the picture, and the picture at a width it can read (pixels readable)
function lay(p,rk){ if(rk){ RO=rk; try{ return lay(p); }finally{ RO=null; } } const c=cur(); if(!c) return null; const n=leaf(c,p); if(n==null||p<1) return null; return {key:c.id+':'+n,arch:[c.id,n],urls:[],margin:c.margin}; }
// a small copy of the page (about 500 px): the archive makes it in a second or two, and it holds the page's place until the full one comes
function small(p){ const c=cur(); if(!c) return ''; const n=leaf(c,p); return n==null?'':pg(c,n,500); }
// the page without its empty margins (his ask Dec 24: «كبر حجم صفحة المصحف»): the part of the picture that holds everything printed on it, the
// margin's readings included, as [left, top, right, bottom] shares. Measured on all 604 pages of each volume (data/riwtrim.json: w, h = the size kept for
// the whole volume so that the script stays one size from page to page; x = where it stands on each page; e = the few pages that need more room)
function trim(p){ const c=cur(), t=c&&TR&&TR[c.id]; if(!t||!(p>=1&&p<=604)) return null; if(t.e[p]) return t.e[p]; const s=t.x.substr((p-1)*4,4), x=parseInt(s.slice(0,2),36)/1000, y=parseInt(s.slice(2),36)/1000; return [x,y,x+t.w,y+t.h]; }
const shape=()=>{ const c=cur(), t=c&&TR&&TR[c.id]; return t&&t.a||0; };   // the usual width of the volume's pictures over their height
window.RiwPage={ready,trim,shape,cur,lay,small,tay,tayAlt,hasTay,taysirPage,tayAnew,tayLook,tayCut,leave:()=>{ clearTimeout(LT); clearTimeout(HT); anew(); },tshift,has:r=>!!(r!=='hafs'&&IT[r]&&M&&M[IT[r][0]]),src,alts,full,cover,front,frontLabel,hasPdf,pdfPage,boxes,leaf:p=>{ const c=cur(); return c?leaf(c,p):null; }};
})();
