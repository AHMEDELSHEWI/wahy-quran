// مُصحِّح التلاوة — «ملفات كتبي»: one picker for the PDFs he has on his own device, shared by every book that comes in many files.
// His words (Dec 23 2026): «انا حملتهم على جهازي ٣٤ ملف تقريبا». He picks them all at once; each file is recognised (which book, which pages of
// the mushaf it holds), kept on this device alone (OwnLib = IndexedDB, one entry a file), and a book in thirty files opens as one book.
// Nothing is sent anywhere, and no file is read whole into memory: only the bytes a page needs.
//
// For a book's own window:
//   MyBooks.register({id,name,short,pages:604,file:RegExp on the tidied file name (or a function of it),not:RegExp,mus:false for a book that does
//                     not follow the pages of the mushaf,known:[[bytes,shift]] (as in data/mushafs.json: page p is the PDF's page p+shift+1),inner:[words of its text, tidied, no spaces; three must be there],
//                     say:[phrases of its text, one is enough],open(){}})      Bayoumi's books are registered from bayoumi.js by themselves
//   await MyBooks.ready()                 the list is read (call before the rest)
//   MyBooks.find(id,p)                    {f,i}: the file and its page i that hold page p of the book, or null
//   await MyBooks.canvas(id,p,width)      page p drawn, or null; MyBooks.doc(f) = its pdf.js document (kept open for the last few files)
//   MyBooks.count(id), MyBooks.last(id)   files of the book; its last page (604, or more when his files hold the pages after it)
//   MyBooks.open(id)                      the sheet; MyBooks.pick(id) = the phone's own picker at once; MyBooks.take(files,id)
//   MyBooks.placed(id)                    true when one of its files is known to hold pages of the mushaf
//   OwnLib.get('u:'+id), .get('o:'+id)    give its first file and shift too, so a window made for one file works unchanged (alias)
//   MyBooks.on(fn)                        fn() after any change
//   MyBooks.box(id,p)                     where the mushaf's text stands on that leaf, [x0,y0,x1,y1] in shares of it, or null
//   MyBooks.place(p,box)                  what stands where on it: {hit(x,y): {k,w}, ayah(k): [[x0,y0,x1,y1] …]}, x and y in shares of the leaf
//   await MyBooks.from(id,blob)           {at,n}: the leaf (of n) where this volume begins, when the file holds both volumes of the book; else null
//   MyBooks.both(name,id)                 true when the file's name says that it holds the two volumes of a book that the program knows as two
//   MyBooks.bySize(n)                     his file of exactly n bytes: a book the program knows from its public copy opens from his own (pageturn.js)
// A file that holds the two volumes of a book (his words, Jan 2 2027: «موسوعة المتشابهات … المجلد الأول والثاني مع بعض») is kept once: book = the first volume, also = the second,
// at2 = the leaf where the second begins, found from the file itself (seek). Both volumes stand in the library, each opens at its own beginning, and neither is asked for again.
// A file in the list: {k,name,size,n leaves,book,also,at2,solo,off,juz,by,key,title,box,bt,vol}: page p of the book is leaf p+off; off null = pages with no mushaf number.
// His words, Jan 1 2027: «ملفات كتبي كلها خطأ في خطأ والروابط لا تعمل والربط لا يعمل والأجزاء مختلفة وناقصة … فما كان فيها ناقص اكتف بما فيه ولكن اربطه بصفحات مصحف
// المدينة طبعة ١٤٠٥ إن أمكن واربط كل آية أو كلمة بموضعها». Since then: the page is known from its picture (pagesig.js), not from the file's name; every
// file belongs to a book, his unknown ones to a book of their own name, so nothing waits for his word; what he lacks is not asked for; and the files kept before
// are looked at again by themselves (f.v).
// His words, Jan 2 2027: «ملفات كتبي انا عايز اعملها مره واحده فقط … مش محتاج اعملها تاني وتختفي اصلا من شاشه ملفات كتبي». So the sheet names only the books he has not
// chosen yet; what he chose stands in the library and at the ayah, and only behind «ما اخترته من قبل» here (to mend or to delete). Files that fell out of the list come back
// by themselves, with no sheet; a file that is really gone is said once, in one line (tend). Where the files are kept: own.js.
window.MyBooks=(()=>{ 'use strict';
const $=s=>Z.querySelector(s), AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const JZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582,605], TOP=900;
const LIST='mb:list', FK='mb:f:', lib=()=>window.OwnLib; let HASU=new Set();   // HASU: books that have a file of his of their own, chosen in their own window


// ---------- names ----------
const latin=s=>s.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
const tidy=s=>latin(String(s||'').normalize('NFKC')).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىیې]/g,'ي').replace(/[ةھہە]/g,'ه').replace(/ک/g,'ك').toLowerCase();
const U1=['الاول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع'], ORD=[];
U1.forEach((w,i)=>{ ORD.push([w,i+1]); ORD.push([(i?w:'الحادي')+' عشر',i+11]); for(const t of ['العشرون','العشرين']) ORD.push([(i?w:'الحادي')+' و'+t,i+21]); }); ORD.push(['الواحد والعشرون',21],['الواحد والعشرين',21]);
ORD.push(['العاشر',10],['العشرون',20],['العشرين',20],['الثلاثون',30],['الثلاثين',30]); ORD.sort((a,b)=>b[0].length-a[0].length);
const NAMED=[[/(?:جزء|^) ?عم(?: |$)/,30],[/تبارك/,29],[/قد سمع/,28],[/الذاريات/,27],[/الاحقاف/,26]];
const dec=n=>{ n=String(n||''); try{ return decodeURIComponent(n); }catch(e){ return n; } }, plain=n=>tidy(dec(n)).replace(/(?:\.pdf)+$/,'');   // a site's name may hold %D9%85
// what a file name says of its place: {juz, sure}, {from,to} or {extra}. «(5)» at its end is the browser's mark of a second copy only when the rest of the name gives a place already; else it is the number of the part
function part(name){ const s=plain(name), c=/^(.*\S)\s*\((\d+)\)\s*$/.exec(s), a=place(c?c[1]:s); return !c||a.juz||a.from||a.extra?a:place(c[1]+' '+c[2]); }
function place(s){ s=s.replace(/[–—]/g,'-').replace(/([\u0621-\u064Aa-z'])-+(?=[\u0621-\u064Aa-z])/g,'$1 ').replace(/[_.,،()\[\]|+]+/g,' ').replace(/\s+/g,' ').replace(/ و (?=ال|\d)/g,' و').replace(/ (?:من|of) 30(?! ?(?:\d|-|الي|حتي|ل|to))/,'').trim(); let m;
  if(/(?:^| )و?(?:ال)?(?:مقدم|فهرس|فهارس|ملحق|ملاحق|خاتم|تعريف)|دليل الاستخدام/.test(s)&&!/جزء/.test(s)) return {extra:1};
  if(/جزء|اجزاء|juz|para|part|(?:^| )ج ?\d/.test(s)&&!/ص(?:فحه|فحات)? ?\d/.test(s)&&(m=/(?:^|\D)(\d{1,2}) ?(-|الي|حتي|to|و) ?(?:(?:ال)?جزء |ج ?)?(\d{1,2})(?!\d)/.exec(s))&&+m[1]>=1&&+m[3]<=30&&+m[3]>+m[1]&&(m[2]!=='و'||+m[3]===+m[1]+1)) return {from:JZ[m[1]-1],to:JZ[m[3]]-1};   // several juz in one file
  if((m=/(?:صفحه|صفحات|ص|من|pages?|pp?)\s*(\d{1,3})\s*(?:-|الي|ل|حتي|to)\s*(?:صفحه|ص)?\s*(\d{1,3})(?!\d)/.exec(s))&&+m[2]>+m[1]&&!/جزء|juz/.test(s)) return {from:+m[1],to:+m[2]};
  if((m=/(?:جزء|juz'?z?|para|part|(?:^|\s)ج)\s*(?:رقم\s*)?-?\s*(\d{1,2})(?!\d)/.exec(s))&&+m[1]>=1&&+m[1]<=30) return {juz:+m[1],sure:1};
  const jz=/جزء|اجزاء|juz/.test(s); if(jz||!/مجلد|طبعه|كتاب/.test(s)){ const H=[], A=/[\u0621-\u064A]/;   // the first ordinal in the name, not the longest; «الأول إلى الثالث» and «الأول والثاني» are several juz
    for(const [w,n] of ORD) for(let i=s.indexOf(w);i>=0;i=s.indexOf(w,i+1)) if(!A.test(s[i+w.length]||'')&&(!A.test(s[i-1]||'')||/(?:^| )و$/.test(s.slice(0,i)))&&!H.some(h=>i>=h[0]&&i<h[0]+h[1])) H.push([i,w.length,n]); H.sort((a,b)=>a[0]-b[0]);
    if(H.length){ const a=H[0][2]; let e=a; for(let k=1;k<H.length;k++){ const g=s.slice(H[k-1][0]+H[k-1][1],H[k][0]), n=H[k][2]; if(n>e&&/^ ?(?:الي|حتي|-) ?(?:الجزء )?$/.test(g)||n===e+1&&/^ و(?:الجزء )?$/.test(g)) e=n; else break; } return e>a?{from:JZ[a-1],to:JZ[e]-1}:{juz:a,sure:jz?1:0}; } }
  for(const [r,n] of NAMED) if(r.test(s)) return {juz:n,sure:0};
  const N=(s.replace(/[a-z]*\d[a-z]{2,}/g,' ').match(/\d+/g)||[]).filter(x=>+x>=1&&+x<=30); if(N.length===1) return {juz:+N[0],sure:0}; return {}; }

// ---------- the books ----------
const BK=new Map(); function register(b){ BK.set(b.id,Object.assign({pages:604,inner:[],say:[],known:[],mus:true},b)); if(Z&&Z.open) draw(); }
const byName=name=>{ const s=plain(name).replace(/[_.\-()\[\]«»":،\s]+/g,' ').trim(); for(const b of BK.values()) if(b.file&&(b.file.test?b.file.test(s):b.file(s))&&!(b.not&&b.not.test(s))) return b.id; return ''; };
const byText=(txt,title)=>{ const t=byName(title||''); if(t) return t; const a=tidy(txt).replace(/[^\u0621-\u064Aa-z]+/g,''), r=[...a].reverse().join(''); let best='', top=2; for(const b of BK.values()){ const k=b.inner.filter(w=>a.includes(w)||r.includes(w)).length; if(k>top){ top=k; best=b.id; } } if(!best) for(const b of BK.values()) if(b.say.some(w=>a.includes(w)||r.includes(w))) return b.id; return best; };
const mus=id=>{ const b=BK.get(id); return b?b.mus:!OTH(id); }, gk=f=>f.n<=40?f.key:f.k;   // files of one printing are asked about together, whole books one by one

// a book the program has no name for: called by its file's name, less the numbers of its parts
const OT='own:my-', OTH=id=>String(id).startsWith(OT);
function other(f){ const raw=dec(f.name).replace(/(?:\.pdf)+$/i,'').replace(/^emailing\s+/i,'').replace(/^qura+n?\d+[_\s-]*/i,'').replace(/[_]+/g,' ').replace(/\s+/g,' ').trim(); let t=raw.replace(/(?:ال)?(?:جزء|مجلد|ملف|قسم)(?:\s|$)/g,' '); for(const [w] of ORD) t=t.split(w).join(' '); t=t.replace(/[\d٠-٩]+/g,' ').replace(/[()\[\]\-–—.,،+]+/g,' ').replace(/\s+(?:ال|و|ج|من)(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
  if((t.match(/[\u0621-\u064Aa-z]/gi)||[]).length<4) t=raw||'كتاب بلا اسم'; let h=5381; for(const c of plain(t)) h=(h*33^c.charCodeAt(0))>>>0; f.book=OT+h.toString(36); f.bt=t.slice(0,70); }
// what a site or a tool added to the file's name is no part of the book's (shown only; the book's id keeps the name as it is)
const clean=t=>{ const c=String(t||'').replace(/(?:www\.?\s*)?noor[\s.-]*book(?:[\s.-]*com)?/gi,' ').replace(/\b(?:unlocked|compressed|merged|final|copy)\b/gi,' ').replace(/\s+/g,' ').replace(/^[\s\-–—.,،]+|[\s\-–—.,،]+$/g,''); return (c.match(/[\u0621-\u064Aa-z]/gi)||[]).length<4?String(t||''):c; };
const cut=(t,n)=>t.length>n?t.slice(0,n+1).replace(/\s+\S*$/,'')+'…':t;
// the books of that kind that his list holds are told to the program, so that the ayah's page opens in them too
function known2(){ for(const f of L||[]) if(OTH(f.book)){ const b=BK.get(f.book), m=of(f.book).some(g=>g.off!=null); if(!b) register({id:f.book,name:clean(f.bt||f.name),short:cut(clean(f.bt||f.name),44),mus:m,other:1,open:()=>openAt(f.book,clean(f.bt||f.name))}); else b.mus=m; if(window.Bayoumi&&Bayoumi.add) Bayoumi.add({id:f.book,s:cut(clean(f.bt||f.name),26),t:clean(f.bt||f.name),mus:m?1:0,g:'كتبي'}); } }

// ---------- pdf.js: one worker for all the files ----------
const PJ=new URL('pdfjs/'+(Promise.withResolvers&&URL.parse?'':'legacy/'),document.baseURI).href, PV='?v=1';   // (an older Android engine gets the build made for it)
 let ENG=null;
// one file of the reader: given up only when nothing at all arrives for 45 seconds, so a slow line is waited for and a dead one is said
async function pull(u){ const A=new AbortController(); let t=0; const wait=()=>{ clearTimeout(t); t=setTimeout(()=>A.abort(),45000); }; wait(); try{ const q=await fetch(u,{signal:A.signal}); if(!q.ok) throw new Error('http '+q.status); if(!q.body||!q.body.getReader) return await q.text(); const g=q.body.getReader(), d=new TextDecoder(); let s=''; for(;;){ const x=await g.read(); if(x.done) return s+d.decode(); s+=d.decode(x.value,{stream:true}); wait(); } }finally{ clearTimeout(t); } }
const eng=()=>ENG||(ENG=(async()=>{ await pull(PJ+'pdf.min.mjs'+PV).catch(e=>{ if(e&&e.name==='AbortError') throw e; }); const pj=await Promise.race([import(PJ+'pdf.min.mjs'+PV),new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error('slow'),{name:'AbortError'})),45000))]), code=await pull(PJ+'pdf.worker.min.mjs'+PV), worker=new pj.PDFWorker({port:new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})),{type:'module'})}); return {pj,worker}; })().catch(e=>{ ENG=null; throw e; }));
async function pdf(blob){ const {pj,worker}=await eng(); let no; const bad=new Promise((_,r)=>no=r), T=new pj.PDFDataRangeTransport(blob.size,null); T.requestDataRange=(b,e)=>{ blob.slice(b,e).arrayBuffer().then(x=>T.onDataRange(b,new Uint8Array(x))).catch(no); };
  const t=pj.getDocument({range:T,length:blob.size,rangeChunkSize:1<<19,disableAutoFetch:true,disableStream:true,isEvalSupported:false,worker}); try{ return await Promise.race([t.promise,bad]); }catch(e){ t.destroy().catch(()=>{}); throw e; } }
const shut=q=>q.then(d=>d.loadingTask.destroy()).catch(()=>{});
const NOW=new Map(), DOCS=new Map();   // NOW: files that could not be kept, shown until the program closes; DOCS: the last few open
const blob=async f=>NOW.get(f.k)||lib().get(FK+f.k);
function doc(f){ let q=DOCS.get(f.k); if(q) DOCS.delete(f.k); else { q=blob(f).then(b=>{ if(!b) throw new Error('gone'); return pdf(b); }); q.catch(()=>{ if(DOCS.get(f.k)===q) DOCS.delete(f.k); }); } DOCS.set(f.k,q); while(DOCS.size>4){ const k=DOCS.keys().next().value, o=DOCS.get(k); DOCS.delete(k); shut(o); } return q; }
let line=Promise.resolve();
function render(f,i,w){ const q=line.catch(()=>{}).then(async()=>{ const g=await (await doc(f)).getPage(i), v=g.getViewport({scale:1}), vp=g.getViewport({scale:Math.min(w/v.width,Math.sqrt(16e6/(v.width*v.height)))}), c=document.createElement('canvas'); c.width=Math.round(vp.width); c.height=Math.round(vp.height); await g.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; return c; }); line=q; return q; }

// ---------- the list ----------
let L=null, RD=null, LOST=0, BADS=0; const SUB=new Set(), tell=()=>SUB.forEach(f=>{ try{ f(); }catch(e){} });
// LOST: the list could not be read, so nothing is written over it and it is read again at the next chance. BADS: it could not be saved
const ready=()=>RD||(RD=(lib().read||lib().get)(LIST).then(x=>{ const had=L||[], x0=x||[]; LOST=0; L=x0.concat(had.filter(f=>!x0.some(g=>g.k===f.k))); const redo=L.filter(anew).length+L.filter(joinUp).length; known2(); if(stale().length) setTimeout(()=>calmly(),12000); setTimeout(tend,9000); setTimeout(shelf,0); const old='h:huffaz'; return lib().get(old).then(async o=>{ if(redo||had.length) await keep(); if(o&&o.files){ for(const f of o.files) try{ await store({name:f.name,size:f.size,n:f.n,book:'huffaz',off:f.off,by:'you',key:''},f.blob); }catch(e){} await lib().del(old); } }).catch(()=>{}); }).catch(()=>{ LOST=1; L=L||[]; RD=null; }));
const save=()=>LOST?Promise.reject(new Error('list')):lib().put(LIST,L.filter(f=>!NOW.has(f.k))), keep=()=>save().then(()=>{ BADS=0; },()=>{ BADS=1; });
// a file kept by an older version (f.v): what its size and its count of leaves say is put right at once, and then it is opened and looked at again, once, by itself (relook)
const VER=3, stale=()=>(L||[]).filter(f=>(f.v||0)<VER);
function anew(f){ if((f.v||0)>=VER||f._q) return 0; Object.defineProperty(f,'_q',{value:1,enumerable:false}); const kn=sized(f.size); if(kn){ f.book=kn[0].id; f.vol=kn[1][3]; if(!kn[0].mus){ f.off=null; f.by='whole'; f.juz=0; } else { f.off=kn[1][1]+1; f.by='known'; } return 1; }
  if(f.book==='huffaz'&&f.n>60&&f.n<560){ f.book=''; f.off=null; f.juz=0; f.by=''; other(f); return 1; }   // (volumes of hundreds of leaves were taken for juz of the Huffaz by their names)
  if(!f.book){ other(f); f.by=f.by||'whole'; return 1; } return 0; }
let RW=null;   // the second look in hand: {i,n}
async function relook(){ if(RW||W||LOST) return; const S=stale(); if(!S.length) return; const my=RW={i:0,n:S.length}; draw();
  try{ for(const f of S){ while(document.body.classList.contains('live')) await nap(4000); if(!L.includes(f)){ my.i++; continue; } const b=await blob(f).catch(()=>null); if(b) try{ const g=await look(dec(f.name),b,f); if(!L.includes(f)) continue; if(!(f.by==='you'&&f.off!=null&&g.by!=='seen'&&g.by!=='known'&&mus(f.book))) { for(const k of ['book','off','juz','by','box','bt','vol','n','key','title']) f[k]=g[k]; delete f.also; delete f.at2; joinUp(f); } f.v=VER; }catch(e){ API.err=String(e&&e.stack||e); if(!ENG){ my.net=1; break; } f.v=VER; } else f.v=VER; my.i++; kin(); known2(); await keep(); draw(); } }
  finally{ RW=null; kin(); known2(); await keep(); draw(); tell(); } }
const nap=ms=>new Promise(r=>setTimeout(r,ms)), calmly=()=>{ if(document.hidden||document.body.classList.contains('live')||(window.requestIdleCallback===undefined&&0)) return setTimeout(calmly,15000); relook().catch(()=>{}); };
// files that are on the device but stand in no list (it was lost, or could not be saved): taken up again when the sheet is opened
const SKIP=new Set(); async function strays(){ if(LOST||W) return []; const K=new Set(L.map(f=>FK+f.k)); return (await lib().keys()).filter(k=>typeof k==='string'&&k.startsWith(FK)&&!K.has(k)&&!SKIP.has(k)); }
async function mend(S,calm){ const my=W={i:0,n:S.length,what:'أستعيد ملفاتك المحفوظة',stop(){ my.halt=1; draw(); }}; if(!calm) sheet(); for(const k of S){ if(my.halt) break; W.i++; draw(); try{ const b=await lib().get(k); if(!b||!b.slice){ SKIP.add(k); continue; } const f=await look(dec(b.name)||'ملف محفوظ',b); f.k=k.slice(FK.length); f.v=VER; joinUp(f); L.push(f); await keep(); }catch(e){ if(!ENG) break; SKIP.add(k); } } kin(); known2(); await keep(); W=null; draw(); tell(); }
// once after opening, when nothing is going on: files that stand in no list are taken up again with no sheet, and a file of the list that is no longer on the device is said once and leaves the list
let TD=0; async function tend(){ if(TD) return; if(document.hidden||W||RW||document.body.classList.contains('live')) return setTimeout(tend,15000); TD=1;
  try{ const S=await strays(); if(S.length) await mend(S,1); await joinOld().catch(e=>{ API.err=String(e&&e.stack||e); }); const see=async()=>{ const K=new Set(await lib().raw()); return L.filter(f=>!NOW.has(f.k)&&!K.has(FK+f.k)); }; if(LOST||W||!(await see()).length) return; await nap(2000); const G=await see(); if(!G.length||LOST||W) return;
    const said=[]; for(const f of G) if(await lib().why(FK+f.k)!=='busy') said.push(f); if(!said.length) return; L=L.filter(f=>!said.includes(f)); await keep(); draw(); tell();
    const B=[...new Set(said.map(f=>f.book))]; if(window.Say) Say(B.length===1?'لم يعد ملف «'+nmf(said[0])+'» محفوظًا على جهازك. اختره من «ملفات كتبي» ليعود.':'لم تعد ملفات '+AR(B.length)+' من كتبك محفوظة على جهازك. اخترها من «ملفات كتبي» لتعود.'); }catch(e){ API.err=String(e&&e.stack||e); } }
// a copy of a public file whose scan lacks leaves has its pieces [from page, shift] in «known», as data/mushafs.json has them for the live copy; found by the exact size, so a file kept earlier is right too
const seg=f=>{ const z=f.by==='known'&&BK.has(f.book)&&BK.get(f.book).known.find(z=>z[0]===f.size); return z&&z[2]||[]; };
const at=(f,p)=>{ let o=f.off-1; for(const [a,b] of seg(f)) if(p>=a) o=b; return o==null?0:p+o+1; };   // the leaf of page p (0: the scan lacks it)
const pageOf=(f,i)=>{ for(const [a,b] of [...seg(f)].reverse()) if(b!=null&&i-b-1>=a) return i-b-1; return i-f.off; };   // the page on leaf i
// where a file's name says it begins, and how many pages; when its place was taken from the name, the leaves before and after that are its covers and no pages (they stood in place of the last page of the juz before it)
const SPN=new WeakMap(), span=f=>{ let x=SPN.get(f); if(!x){ const P=part(f.name), s=P.juz?JZ[P.juz-1]:P.from||0; SPN.set(f,x={s,len:s?(P.juz?JZ[P.juz]:P.to+1)-s:0}); } return x; };
const byNm=f=>/^(?:count|guess|like|seen)$/.test(f.by)&&f.n<=45&&span(f).s&&(f.by!=='seen'||Math.abs(1-f.off-span(f).s)<9)?span(f):null, first=f=>f.off==null?null:Math.max(1,1-f.off,(byNm(f)||{s:0}).s), end=f=>{ if(f.off==null) return null; const x=byNm(f), e=pageOf(f,f.n); return x?Math.min(e,x.s+x.len-1):e; };
const of=id=>(L||[]).filter(f=>f.book===id||f.also===id), front=id=>{ const F=of(id), S=F.filter(f=>!f.also); return S.length?S:F; };   // front: a file of that volume alone goes before the one that holds both
function find(id,p){ let b=null; for(const f of of(id)) if(f.off!=null&&p>=first(f)&&p<=end(f)&&at(f,p)){ const s=f.size/f.n, k=!f.juz?1:p>=JZ[f.juz-1]&&p<JZ[f.juz]?2:0; if(!b||k>b.r||(k===b.r&&s>b.f.size/b.f.n)) b={f,i:at(f,p),r:k}; } return b; }   // the file of the page's own juz first, then one of many juz, then a juz that only touches the page
const sized=n=>{ for(const b of BK.values()){ const z=b.known.find(z=>z[0]===n); if(z) return [b,z]; } return null; };
const setJuz=f=>{ const a=first(f), m=a==null?TOP:a+(end(f)-a)/2; f.juz=f.n<=40&&m<605?JZ.findIndex((x,j)=>m>=x&&m<JZ[j+1])+1:0; };
// the place that the name gives, believed only when the count of leaves agrees with it: one less, to eight more (a cover, an introduction)
function byLeaves(f){ const {s,len}=span(f), pre=f.n-len; if(!s||pre<-1||pre>8) return 0; f.off=1-s+Math.max(0,pre); f.by=pre===0?'count':'guess'; return 1; }
// he has said where one file begins: the others of the same printing have as many leaves before their first page, so thirty files do not ask for thirty answers
function follow(f){ const pre=f.off-1+span(f).s; let c=0; if(!span(f).s||pre<0||pre>8) return 0; for(const g of L) if(g!==f&&g.book===f.book&&g.key===f.key&&(g.by==='guess'||(g.off==null&&g.by!=='extra'&&g.by!=='whole'))){ const x=span(g), d=g.n-x.len; if(!x.s||d<pre-1||d>pre+8) continue; g.off=1-x.s+pre; g.by='like'; setJuz(g); c++; } return c; }
const last=id=>of(id).reduce((m,f)=>f.off==null||end(f)>TOP?m:Math.max(m,end(f)),(BK.get(id)||{pages:604}).pages);
async function store(f,b){ f.k=Date.now().toString(36)+Math.random().toString(36).slice(2,7); let ok=1; try{ await lib().put(FK+f.k,b); }catch(e){ ok=0; NOW.set(f.k,b); } f.v=VER; L.push(f); if(ok) await keep(); return ok; }
async function drop(f){ L=L.filter(x=>x!==f); NOW.delete(f.k); const q=DOCS.get(f.k); if(q){ DOCS.delete(f.k); shut(q); } await lib().del(FK+f.k).catch(()=>{}); await keep(); }

// ---------- the two volumes of a book in one file ----------
// the other volume of a book that bayoumi.js names as two
const pairOf=id=>{ const B=window.Bayoumi, b=B&&B.get(id); if(!b||!b.part) return null; const o=B.books.find(x=>x!==b&&x.part&&x.w===b.w); return o?b.part===1?[b,o]:[o,b]:null; };
// what the name says: 2 = both volumes («1–2», «١-٢», «الأول والثاني», «المجلدان»), 1 = one of them, 0 = nothing. «(1)» at its end is the phone's mark of a second copy
const vols=name=>{ const s=plain(name).replace(/\s*\(\d+\)\s*$/,''), J='\\s*(?:[-–—‐‑−_+&/،,]|و|الي|to|and)\\s*(?:ال)?(?:مجلد|جزء|ج|م)?\\s*'; if(new RegExp('(?:^|\\D)0?1'+J+'0?2(?:\\D|$)|(?:^|\\D)0?2\\s*[-–—‐‑−]\\s*0?1(?:\\D|$)|اول'+J+'(?:ال)?ثاني|(?:مجلد|جزء|جزا|جزئ)(?:ان|ين)(?![\u0621-\u064A])').test(s)) return 2; return /ثاني|(?:^|\D)0*[12](?:\D|$)|(?:^|[^\u0621-\u064A])(?:ال)?اول/.test(s)?1:0; };
function both(name,id){ const b=byName(name)||id; return !!pairOf(b)&&vols(name)===2; }
// a file of the list that holds both is told so: by its name, or by having the leaves of both where the count of pages is known
function joinUp(f){ const P=!f.also&&!f.solo&&pairOf(f.book); if(!P) return 0; const [a,b]=P, v=vols(f.name), two=a.pages&&b.pages; if(two&&v===2){ if(Math.abs(f.n-a.pages)<=45){ f.book=a.id; return 0; } if(Math.abs(f.n-b.pages)<=45) return 0; }   // (named so, yet it has the leaves of one volume)
  if(!(v===2||v===0&&two&&f.n>=a.pages+b.pages*.6)) return 0; f.book=a.id; f.also=b.id; f.off=null; f.juz=0; f.by='whole'; return 1; }
// The leaf where the second volume begins. The names of its parts inside the file say it, where there are any. Else the first leaves of the two volumes are alike (the cover, the title page), so the
// leaf that looks like one of the file's own first leaves is sought, outwards from where the count of pages puts it, for a minute at most. Last, that place itself.
const TH=[24,34]; async function thumb(d,i){ const g=await d.getPage(i), v=g.getViewport({scale:1}), c=document.createElement('canvas'); c.width=TH[0]*4; c.height=TH[1]*4; const k=Math.max(c.width/v.width,c.height/v.height), x=c.getContext('2d',{alpha:false,willReadFrequently:true}); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
  await g.render({canvasContext:x,viewport:g.getViewport({scale:k,offsetX:(c.width-v.width*k)/2,offsetY:(c.height-v.height*k)/2})}).promise; g.cleanup(); const D=x.getImageData(0,0,c.width,c.height).data, o=new Float32Array(TH[0]*TH[1]*3); for(let y=0;y<c.height;y++) for(let q=0;q<c.width;q++) for(let e=0;e<3;e++) o[((y>>2)*TH[0]+(q>>2))*3+e]+=D[(y*c.width+q)*4+e]/16; c.width=c.height=0;
  let m=0,z=0; for(const w of o) m+=w; m/=o.length; for(let q=0;q<o.length;q++){ o[q]-=m; z+=o[q]*o[q]; } z=Math.sqrt(z/o.length); return {o,z,m}; }
const alike=(a,b)=>{ if(a.z<4||b.z<4) return 0; let t=0; for(let q=0;q<a.o.length;q++) t+=a.o[q]*b.o[q]; return t/a.o.length/a.z/b.z; };   // 1 = the same picture; an empty leaf is like nothing
async function inside(d,N){ const out=await d.getOutline().catch(()=>null), C=[]; for(const t of (out||[]).slice(0,60).concat(...(out||[]).slice(0,4).map(t=>(t.items||[]).slice(0,60)))){ const s=tidy(t.title); if(!(/(?:مجلد|جزء|موسوعه|اعجاز|volume|vol|part).*(?:ثاني|(?:^|\D)0*2(?:\D|$))/.test(s)||/^\D{0,3}0*2\s*[-–—.]/.test(s)&&(out||[]).length<5)||/اول/.test(s)) continue; try{ const q=typeof t.dest==='string'?await d.getDestination(t.dest):t.dest, i=q&&(typeof q[0]==='number'?q[0]:await d.getPageIndex(q[0]))+1; if(i>N*.2&&i<N*.85) C.push(i); }catch(e){} } return C.length?C[0]:0; }
async function seam(d,f,tick){ const N=d.numPages, [a,b]=pairOf(f.book), e=a.pages&&b.pages?a.pages/(a.pages+b.pages):.5, more=a.pages&&b.pages?N-a.pages-b.pages:-1, mid=Math.round(more>=0&&more<=80?a.pages+more/2+1:N*e+1), T0=performance.now(), R=w=>({at:Math.max(2,Math.min(N,w[0])),how:w[1]});
  const o=await inside(d,N); if(o) return R([o,'named']); if(N<30) return R([mid,'count']);
  const H=[], G=[]; for(let i=1;i<=6;i++) H.push(await thumb(d,i)); for(const q of [.1,.17,.25,.33,.72,.79,.86,.93]) G.push(await thumb(d,Math.round(N*q)));
  // how like the ordinary leaves each of the first ones is: one that looks like them all can not be a mark
  const K=H.map((h,j)=>{ const g=Math.max(...G.map(x=>alike(h,x))); return {h,j,g,min:Math.max(.72,g+(1-g)*.45)}; }).filter(k=>k.h.z>=4&&k.g<.8); if(!K.length) return R([mid,'count']);
  const lo=Math.round(N*Math.max(.15,e-.3)), hi=Math.round(N*Math.min(.9,e+.3)); let best=null, left=-1;
  for(let s=0;s<=2*Math.max(mid-lo,hi-mid);s++){ const i=mid+(s%2?(s+1)/2:-s/2); if(i<lo||i>hi) continue; if(left===0) break; if(left>0) left--; if(performance.now()-T0>60000) break; if(tick) tick();
    const t=await thumb(d,i); for(const k of K){ const v=alike(k.h,t); if(v<k.min) continue; const w=(v-k.g)/(1-k.g)+(k.j?0:.25); if(!best||w>best.w) best={w,at:i-k.j,i,j:k.j,v}; } if(best&&left<0) left=24; }
  return best?R([best.at,'seen'+best.j+' '+best.v.toFixed(2)]):R([mid,'count']); }
const SK=new Map(); function seek(f,b){ if(!f.also||f.at2) return Promise.resolve(f.at2||0); let q=SK.get(f.k||f); if(q) return q; q=(async()=>{ const x=b||await blob(f); if(!x) return 0; const d=await pdf(x); try{ const r=await seam(d,f); f.at2=r.at; f.how=r.how; if(L&&L.includes(f)) await keep(); return f.at2; } finally{ d.loadingTask.destroy().catch(()=>{}); } })(); SK.set(f.k||f,q); q.catch(()=>{}).then(()=>SK.delete(f.k||f)); return q; }
async function from(id,b){ if(!pairOf(id)) return null; await ready(); const f=of(id).find(f=>f.also&&b&&f.size===b.size); if(!f) return null; if(id===f.book) return {at:1,n:f.n}; try{ await Promise.race([seek(f),nap(70000)]); }catch(e){ API.err=String(e&&e.stack||e); } const [x,y]=pairOf(id); return {at:f.at2||Math.round(f.n*(x.pages&&y.pages?x.pages/(x.pages+y.pages):.5))+1,n:f.n}; }
// one that he chose before this was known, kept as the second volume (or in the window of one): put right by itself, with nothing asked
async function joinOld(){ if(LOST||W||RW||!window.Bayoumi) return; const K=await lib().raw().catch(()=>[]); for(const b of Bayoumi.books){ const u='u:'+b.id; if(!b.part||!K.includes(u)) continue; const x=await lib().get(u); if(!x||!x.slice||!both(x.name,b.id)) continue; const P=pairOf(b.id);
    if(!L.some(g=>g.also===P[1].id&&g.size===x.size)){ const f=await look(dec(x.name),x); f.book=P[0].id; f.v=VER; if(!joinUp(f)) continue; f.k=Date.now().toString(36)+Math.random().toString(36).slice(2,7); try{ await lib().put(FK+f.k,x); }catch(e){ continue; } L.push(f); await keep(); } await lib().del(u); HASU.delete(b.id); }
  for(const f of L) if(f.also&&!f.at2) await seek(f).catch(()=>{}); tell(); }

// ---------- recognising a file ----------
// First its exact size (the public copies are known), then its name and its own words: these say which book it is. Which page of the mushaf stands on a leaf is
// read from the leaf's picture (pagesig.js, away from the screen); where that fails, from the printed numbers that most pages agree on, and last from the name and the count of leaves.
const HUF=[[0.409,0.0734,0.8566,0.6004],[0.1415,0.0714,0.5879,0.6001]];   // where the Huffaz prints the mushaf's text, on even and odd pages (measured on 44 and 45)
let PSW=null, PSN=0, PST=0; const PSQ=new Map(); function sig(V,o){ return new Promise((ok,no)=>{ clearTimeout(PST); if(!PSW){ PSW=new Worker('pagesig.js?v=1'); PSW.onmessage=e=>{ const q=PSQ.get(e.data.id); if(!q) return; PSQ.delete(e.data.id); if(e.data.err) q.no(new Error(e.data.err)); else q.ok(e.data.r); if(!PSQ.size) PST=setTimeout(()=>{ if(PSW&&!PSQ.size){ PSW.terminate(); PSW=null; } },20000); }; PSW.onerror=()=>{ for(const q of PSQ.values()) q.no(new Error('worker')); PSQ.clear(); PSW=null; }; }
  const id=++PSN; PSQ.set(id,{ok,no}); PSW.postMessage({id,V,o},V.map(v=>v.D.data.buffer)); }); }
// some leaves of the file, right and left ones, drawn small
async function leaves(d,n){ const N=d.numPages, I=new Set(), k=Math.min(n,N); for(let j=0;j<k;j++){ let i=N<=45?Math.round(2+(N-4)*j/Math.max(1,k-1)):Math.round(N*(.12+.76*(j>>1)/Math.max(1,(k>>1)-1))); if(i%2!==j%2) i++; I.add(Math.max(1,Math.min(N,i))); }
  const V=[]; let h=0; for(const i of I){ const g=await d.getPage(i), v=g.getViewport({scale:1}), vp=g.getViewport({scale:560/v.width}), c=document.createElement('canvas'); c.width=560; c.height=Math.round(vp.height); if(!h) h=c.height; if(Math.abs(c.height-h)>12){ g.cleanup(); continue; } const x=c.getContext('2d',{alpha:false,willReadFrequently:true}); x.fillStyle='#fff'; x.fillRect(0,0,560,c.height); await g.render({canvasContext:x,viewport:vp}).promise; g.cleanup(); const D=x.getImageData(0,0,560,Math.min(h,c.height)); let q=D; if(D.height<h){ q=new ImageData(560,h); q.data.fill(255); q.data.set(D.data); } V.push({i,D:{data:q.data,width:560,height:h}}); c.width=c.height=0; } return V; }
const near2=(a,b)=>a&&b&&a.every((v,k)=>Math.abs(v-b[k])<.03);
async function look(name,b,was){ const f={name,size:b.size,n:0,book:'',off:null,juz:0,by:'',key:'',title:''}; const d=await pdf(b);
  try{ f.n=d.numPages; const N=f.n; let title='', prod=''; try{ const m=(await d.getMetadata()).info||{}; title=m.Title||''; prod=(m.Producer||'')+'|'+(m.Creator||''); }catch(e){}
    const mid=(await d.getPage(Math.max(1,Math.ceil(N/2)))).getViewport({scale:1}); f.key=Math.round(mid.width/4)+'x'+Math.round(mid.height/4)+'|'+prod; f.title=String(title).slice(0,80);
    const kn=sized(b.size); if(kn){ f.book=kn[0].id; f.vol=kn[1][3]; if(kn[0].mus){ f.off=kn[1][1]+1; f.by='known'; } else f.by='whole'; return f; }
    const k=Math.min(14,N), votes=new Map(); let seen=0, all=0, txt='';
    for(let j=0;j<k;j++){ if(j===4&&!txt) break; const i=Math.max(1,Math.min(N,Math.round(1+(N-1)*(j+0.5)/k))), g=await d.getPage(i), t=await g.getTextContent(), s=new Set(); g.cleanup();
      for(const x of t.items){ const v=latin((x.str||'').trim()); if(txt.length<60000) txt+=x.str; if(!/^\d{1,3}$/.test(v)) continue; for(const y of [+v,+[...v].reverse().join('')]) if(y>=1&&y<=TOP) s.add(i-y); }
      if(s.size) seen++; s.forEach(o=>votes.set(o,(votes.get(o)||0)+1)); }
    f.book=byName(name)||byText(txt,title)||(was&&was.by==='you'&&was.book!=='huffaz'&&!OTH(was.book)&&was.book)||''; if(f.book&&!mus(f.book)){ f.by='whole'; return f; }
    const P=part(name), rank=[...votes].sort((a,b)=>b[1]-a[1]), A=rank[0], need=Math.max(Math.min(3,k),seen*0.6), won=A&&A[1]>=need&&(!rank[1]||rank[1][1]<A[1])?A[0]:null, start=span(f).s;
    // the picture: known places first (the Huffaz, and files of the same make), then anywhere on the leaf. A book of plain text costs a few seconds once and gives nothing
    if(N>=2&&!(P.extra&&N<14)) try{ const same=(L||[]).filter(g=>g.key===f.key&&g.box&&g.by==='seen'), bx=[].concat(...same.slice(0,2).map(g=>g.box.filter(Boolean))), off=[won,start?1-start:null,start?2-start:null,was&&was.off].filter(v=>v!=null), V=await leaves(d,N<=45?(same.length?5:8):10), r=await sig(V,{boxes:[...bx,...HUF],off,deep:6});
      API.sig=r; if(r&&r.off!=null&&(r.n>=Math.min(2,r.of))&&r.n>=r.of*.4){ f.off=r.off; f.by='seen'; f.box=r.box; if(!f.book){ if(HUF.some((h,q)=>near2(h,r.box[q]))) f.book='huffaz'; else { const g=same.find(g=>g.book&&r.box.some((x,q)=>near2(x,g.box[q]))); if(g){ f.book=g.book; f.bt=g.bt; } } } } }catch(e){ API.sigErr=String(e&&e.message||e); }
    if(f.off==null&&(f.book||N<=45)){ let near=null; if(start) for(const [o,c] of rank) if(o>=1-start&&o<=9-start&&c>=Math.max(2,seen*0.5)){ near=o; break; }
      if(near!=null){ f.off=near; f.by='inside'; } else if(f.book&&won!=null&&(!P.sure||A[1]>=Math.max(4,seen*0.8))){ f.off=won; f.by='inside'; } else if(f.book&&(P.sure||P.from||!txt)) byLeaves(f); }
    if(!f.book){ const o=f.off; other(f); if(f.by!=='seen'){ f.off=null; f.by='whole'; if(N<=45&&o!=null) f.may=o; } } else if(f.off==null) f.by=P.extra?'extra':'whole'; if(f.off!=null) setJuz(f); return f; }
  finally{ d.loadingTask.destroy().catch(()=>{}); } }
// files of one printing look alike (the page's size and the maker): those whose own text names no book follow the ones that do, when all of these agree
function kin(){ const K=new Map(); for(const f of L) if(f.book&&!OTH(f.book)&&f.n<=45){ const s=K.get(f.key)||new Set(); s.add(f.book); K.set(f.key,s); } for(const f of L) if((!f.book||OTH(f.book))&&f.n<=45){ const s=K.get(f.key); if(s&&s.size===1){ f.book=[...s][0]; f.bt=''; if(f.off==null&&mus(f.book)){ if(f.may!=null){ f.off=f.may; f.by='inside'; } else byLeaves(f); if(f.off!=null) setJuz(f); } } } }
const same=(a,b)=>a.book&&a.book===b.book&&a.off!=null&&b.off!=null&&first(a)===first(b)&&end(a)===end(b);

let W=null;   // the work in hand: {i,n,what,stop(),halt}
// the same file picked again: one that had found no room is kept now, when room has been made
async function again(o,x,R){ if(!NOW.has(o.k)){ R.again++; return; } try{ await lib().put(FK+o.k,x); NOW.delete(o.k); R.got++; await keep(); }catch(e){ R.full++; } }
async function take(files,id,first){ if(!files.length) return null; if(W){ W.more=files.length; sheet(); return null; } const X=[...files], R={got:0,again:0,bad:[],full:0,left:[],ids:[]}, my=W={i:0,n:X.length,what:'أتعرّف على الملفات'}, halt=new Promise((_,no)=>{ my.stop=()=>{ my.halt=1; no(new Error('halt')); draw(); }; }); halt.catch(()=>{}); let one=null; TAB=''; ED=null; sheet(); await ready();
  try{ if(navigator.storage&&navigator.storage.persist) await navigator.storage.persist(); }catch(e){}
  for(const x of X){ if(my.halt){ R.halt=X.length-W.i; break; } W.i++; draw(); try{ if(!/%PDF/.test(await x.slice(0,1024).text())){ R.bad.push([x.name,'ليس ملف PDF']); continue; } const name=dec(x.name), o=L.find(f=>f.name===name&&f.size===x.size); if(o){ await again(o,x,R); continue; }
      const f=await Promise.race([look(name,x),halt]); if(OTH(f.book)&&X.length===1&&BK.has(id)){ f.bt=''; f.book=id; if(!mus(id)){ f.off=null; f.by='whole'; f.juz=0; } } { const Q=X.length===1&&pairOf(id); if(Q&&f.book!==id&&Q.some(b=>b.id===f.book)&&!vols(f.name)) f.book=id; } if(joinUp(f)) await Promise.race([seek(f,x),halt]).catch(e=>{ if(my.halt) throw e; }); one=f; const tw=L.find(g=>g.size===f.size&&g.n===f.n&&g.off===f.off&&g.key===f.key&&(g.off!=null||f.also&&g.also===f.also)); if(tw){ one=null; await again(tw,x,R); continue; }
      if(!(await store(f,x))) R.full++; else R.ids.push(f); R.got++; }
    catch(e){ if(my.halt){ R.halt=X.length-W.i+1; break; } API.err=String(e&&e.stack||e); if(!ENG){ R.net=1; R.left.push(x.name); if(R.left.length>1||e&&e.name==='AbortError') break; continue; } R.bad.push([x.name,/assword/.test(String(e&&e.name))?'محميّ بكلمة مرور':'تعذّرت قراءته']); } }
  kin(); known2(); await keep(); W=null; LASTR=R; R.book=one?one.also===id?id:one.book:''; TAB=''; await seeBr(); draw(); tell();
  // one book chosen, and kept: it opens at once, with no page between (his words, Jan 2 2027: «وبعد كده الكتاب يختفي تماما من القائمة ويفتح مباشرة بدون اي شيء»)
  if(X.length===1&&R.ids.length===1&&!R.full&&R.book&&R.book!==BRG&&Z.open&&BK.has(R.book)){ LASTR=null; Z.close(); if(first) await first(R); setTimeout(()=>go(R.book),0); } return R; }
const open_=f=>!f.book;

// ---------- the sheet ----------
let Z=null, TAB='', ED=null, LASTR=null, PRV='', PGI=0, NOTE='';   // TAB: '' his books, «*» every file, «>»+book which of its files to open
const books=()=>[...BK.keys()].filter(b=>of(b).some(f=>!open_(f)));
function css(){ const s=document.createElement('style'); s.id='mbCss'; s.textContent='#mbZ{direction:rtl;font-size:16px}#mbZ:focus{outline:none}#mbZ>.ptT{padding-inline:12px;gap:8px}#mbZ>.ptT>b{text-align:start;font-size:18px;font-weight:700;color:#17603a}#mbZ>.ptT>.ptx{width:auto;height:36px;padding:2px 14px;font-size:15px;border:1px solid #d9e4dd;border-radius:10px;color:#16231d}#mbZ [hidden]{display:none!important}#mbZ .oapp1{display:none}.hasapp #mbZ .oapp1{display:flex}#mbZ .mbB{flex:1;min-height:0;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:10px}#mbZ .mbB>*{flex:none}'
  +'#mbZ button.mb{font:inherit;font-size:16px;min-height:42px;padding:4px 14px;border:1px solid #b9c9bd;border-radius:12px;background:#fff;color:#1d6b3a;cursor:pointer}#mbZ button.mb.on{background:#1d6b3a;color:#fff;border-color:#1d6b3a}#mbZ button.mb:disabled{opacity:.4}#mbZ .mbr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#mbZ p{margin:0;line-height:1.7}#mbZ .mbq{color:#5d6b64;font-size:15px}#mbZ .mbw{color:#9a3412}'
  +'#mbZ .mbg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#mbZ .mbg button{font:inherit;font-size:19px;height:50px;padding:0;border-radius:11px;border:1px solid #9fc3ab;background:#e6f3ea;color:#14532d;cursor:pointer}#mbZ .mbg button.no{background:#fff;border:1px dashed #c8d2cb;color:#9aa69e}#mbZ .mbg button.half{background:#fff7e0;border-color:#e0c36a;color:#7a5b00}'
  +'#mbZ .mbk{display:grid;grid-template-columns:1fr 1fr;gap:7px}#mbZ .mbp{height:9px;border-radius:9px;background:#e3ebe5;overflow:hidden}#mbZ .mbp i{display:block;height:100%;background:#1d6b3a}#mbZ .mbc{display:flex;gap:12px;align-items:flex-start}#mbZ .mbt{flex:none;width:44%;border:1px solid #d5dfd8;border-radius:8px;min-height:200px;background:#fff;overflow:hidden}#mbZ .mbt canvas{display:block;width:100%;height:auto}#mbZ .mbx{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}#mbZ .mbn{overflow-wrap:anywhere;font-weight:600;line-height:1.5}#mbZ input[inputmode]{font:inherit;font-size:19px;width:84px;height:42px;text-align:center;border:1px solid #b9c9bd;border-radius:11px;background:#fff;color:#1d3b28}'
  +'#mbZ .mbo{border:1px solid #d5dfd8;border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:8px}#mbZ .mbk button.mb{padding:4px 8px;line-height:1.35;overflow-wrap:anywhere}#mbZ .mbk small{display:block;font-size:13px;color:#5d6b64}#mbZ .mbk.bk{gap:7px}#mbZ .mbk.bk button.mb{min-height:54px;font-weight:600;font-size:15.5px;line-height:1.3;padding:4px 8px}#mbZ .mbk.bk small{font-weight:400;font-size:12.5px}#mbZ .mbk.bk.lo{gap:5px}#mbZ .mbk.bk.lo button.mb{min-height:43px;font-size:14px;padding:2px 6px;line-height:1.25}#mbZ .mbk.bk.lo small{font-size:11.5px}#mbZ .mbk.wn button.mb{font-size:15px;font-weight:600;min-height:46px}#mbZ .mbk.k3{grid-template-columns:repeat(3,1fr);gap:6px}#mbZ .mbk.k3 button.mb{font-size:14px;padding:3px 5px;min-height:44px;line-height:1.3}#mbZ .mbo b.big{font-size:21px;color:#1d6b3a;line-height:1.5}@media(max-height:700px){#mbZ .mbB{gap:3px;padding:4px 10px}#mbZ .mbg{gap:4px}#mbZ p{line-height:1.4}#mbZ .mbo{gap:4px;padding:6px 10px}#mbZ button.mb{font-size:15px;min-height:38px;padding:3px 10px}#mbZ .mbr{gap:6px}#mbZ .mbk{gap:5px}#mbZ .mbk.wn button.mb,#mbZ .mbk.k3 button.mb{font-size:13px;min-height:38px;padding:3px 5px;line-height:1.3}#mbZ .mbo b.big{font-size:19px}#mbZ .mbg button{height:35px}}'; document.head.append(s); }
function build(){ if(Z) return; css(); Z=document.createElement('dialog'); Z.id='mbZ'; Z.className='ptW'; Z.tabIndex=-1; Z.setAttribute('aria-label','ملفات كتبي');
  Z.innerHTML='<div class="ptT"><button type="button" class="mb" data-a="back" hidden>رجوع</button><b>ملفات كتبي</b><button type="button" class="ptx" data-a="x">إغلاق</button></div><div class="mbB"></div><input type="file" accept="application/pdf,.pdf" multiple hidden>'; document.body.append(Z);
  Z.addEventListener('cancel',e=>{ if((ED||/^[*>]/.test(TAB))&&!W){ e.preventDefault(); act('back'); } }); Z.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button'); if(b) act(b.dataset.a,b.dataset.v); });
  Z.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter'&&e.target.tagName==='INPUT'&&ED){ e.preventDefault(); act('save'); } }); Z.querySelector('input[type=file]').addEventListener('change',e=>{ const x=[...e.target.files]; e.target.value=''; if(x.length) FOR===BRG?takeBr(x[0]):take(x,FOR); }); }
let FOR='';
function sheet(){ build(); if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } Z.classList.remove('tdrop'); Z.focus({preventScroll:true}); } draw(); }
function pick(id){ build(); FOR=id||''; Z.querySelector('input[type=file]').click(); }
async function openSheet(id){ build(); FOR=id||''; ED=null; LASTR=null; NOTE=''; await ready(); await seeBr(); const S=await strays(); if(S.length) await mend(S); WT=groupOf(id); TAB=''; sheet(); relook().catch(()=>{}); }
const gb=n=>n>=1073741824?AR((n/1073741824).toFixed(1)).replace('.','٫')+' غيغابايت':AR(Math.max(1,Math.round(n/1048576)))+' ميغابايت';
const cnt=n=>n===1?'ملف واحد':n===2?'ملفان':n%100>=3&&n%100<=10?AR(n)+' ملفات':AR(n)+(n%100>=11?' ملفًا':' ملف');
const btn=(a,t,v,on)=>'<button type="button" class="mb'+(on?' on':'')+'" data-a="'+a+'"'+(v!=null?' data-v="'+esc(v)+'"':'')+'>'+t+'</button>';
const fn=(f,k)=>{ const s=(f.name||f).replace(/\.pdf$/i,''), n=k||28, t=s.slice(-(n>>1)-3), u=t.replace(/^\S*\s/,''); return '<bdi>'+esc(s.length>n?s.slice(0,n>>1).replace(/\s\S*$/,'')+' … '+(u.length>7?u:t):s)+'</bdi>'; };   // a long name is cut in its middle: the parts of one book differ at the end
const nav=(a,i,n)=>n<2?'':'<div class="mbr">'+btn(a,'السابقة',-1).replace('>',i>0?'>':' disabled>')+btn(a,'التالية',1).replace('>',i<n-1?'>':' disabled>')+'<span class="mbq">'+AR(i+1)+' من '+AR(n)+'</span></div>', by3=(n,a,b,c)=>n===1?a:n===2?b:c;
const nm=b=>{ const x=BK.get(b); return x?x.short||x.name:''; }, TWO='، المجلدان الأول والثاني', nmf=f=>f.also?BK.get(f.book).name.replace(/، المجلد الأول$/,TWO):nm(f.book);
const says=f=>f.off==null?(f.by==='extra'||f.by==='whole'?'بلا ربط بصفحات المصحف':'لم تُعرف صفحاته'):'الصفحات '+AR(first(f))+' إلى '+AR(end(f));
// a file that another one stands in front of: it can be seen and deleted in «كل الملفات»
const behind=f=>{ if(f.off==null||of(f.book).length<2) return false; for(let p=first(f);p<=Math.min(TOP,end(f));p++){ const h=find(f.book,p); if(h&&h.f===f) return false; } return true; };
// every file, twelve to a page; for a book of several files that is no mushaf: which of them to open
function every(){ const id=TAB.slice(1), K=[...BK.keys()], b=f=>K.includes(f.book)?K.indexOf(f.book):99, p=f=>f.off==null?9999:first(f), F=[...(id?front(id):L||[])].sort((x,y)=>b(x)-b(y)||p(x)-p(y)||x.name.localeCompare(y.name,'ar',{numeric:true})), n=Math.ceil(F.length/12); if(!n) return ''; PGI=Math.max(0,Math.min(n-1,PGI));
  return '<p>'+(id?'أيّ هذه الملفات تفتح؟':'اختر ملفًا لتصحيح موضعه أو حذفه.')+'</p><div class="mbk">'+F.slice(PGI*12,PGI*12+12).map(f=>btn(id?'opn':'ed',fn(f,id?90:44)+(id?'':'<small>'+(f.book&&!(OTH(f.book)&&f.off==null)?esc(nmf(f)):'')+(f.off==null?'':'، '+AR(first(f))+'–'+AR(end(f))+(behind(f)?'، ويُعرض غيره مكانه':''))+'</small>'),f.k)).join('')+'</div>'+nav('pgi',PGI,n)+'<div class="mbr">'+btn('add','أضف ملفات')+'</div>'; }
// ---------- what is still wanted, by name (his words, Dec 25 2026: «قل لي اسم الملف اللي عاوزه يترفع قله صراحة») ----------
// Only the books that open from his own file and have none yet; a name leaves the list once its file is here. WT: which of the lists is shown
const BRG='bridges'; let WT='', BRH=1;
const seeBr=async()=>{ try{ HASU=new Set((await lib().raw()).filter(k=>/^u:/.test(k)).map(k=>k.slice(2))); }catch(e){} try{ BRH=!window.Bridges||await Bridges.has(); }catch(e){ BRH=1; } };
async function takeBr(f){ NOTE='جارٍ حفظ الكتاب…'; draw(); let k=-2; try{ k=await Bridges.take(f); }catch(e){} await seeBr(); NOTE=k<0?(k===-1?'هذا الملف ليس بصيغة PDF.':'تعذّرت قراءة الملف من الجهاز، فاختره مرة أخرى.'):'«'+esc(Bridges.NAME)+'» جاهزة'+(k?'':' للعرض الآن فقط، فمساحة الجهاز لا تكفي لحفظها')+'، وتجدها في تفسير الآية.'; draw(); }
const live=id=>{ const b=window.Bayoumi&&Bayoumi.get(id); return id!=='huffaz'&&!(b&&!b.live); }, groupOf=id=>{ const b=window.Bayoumi&&Bayoumi.get(id); return !b||b.live?'':b.g?'q':'b'; };
// what else the program can open from his own file, for whoever asks; nothing is asked of him
function need(){ const G={'':[],b:[],q:[]}, V=new Map(); if(!of('huffaz').length) G[''].push('huffaz'); if(!BRH) G[''].push(BRG);
  for(const b of BK.values()) if(!live(b.id)&&b.id!=='huffaz'&&b.id!==SAL&&!b.other&&!of(b.id).length&&!HASU.has(b.id)){ const m=/^(.*)، (المجلد (?:الأول|الثاني))$/.exec(b.name), g=G[groupOf(b.id)], o=m&&V.get(m[1]); if(o) o.t=m[1]+TWO; else { const x={id:b.id,t:b.name}; g.push(x); if(m) V.set(m[1],x); } } return G; }
const needs=()=>{ const G=need(); return G[''].length+G.b.length+G.q.length; };
function wanted(){ const G=need(), N={'':'مصحف وترجمة',b:'ياسر بيومي',q:'القراءات'}, K=Object.keys(N).filter(k=>G[k].length); if(!K.length) return '<p>كتبك كلها محفوظة، ولا يلزمك اختيار شيء.</p><div class="mbr">'+btn('for','أضف ملفات','')+old()+'</div>'; if(!K.includes(WT)) WT=K[0];
  let h=K.length<2?'':'<div class="mbr">'+K.map(k=>btn('wt',N[k]+(k?' ('+AR(G[k].length)+')':''),k,k===WT)).join('')+'</div>';
  if(WT) h+='<p>'+(WT==='b'?'كتب ياسر بيومي التي تُفتح من ملفك إن كانت عندك:':'كتب القراءات التي تُفتح من ملفك إن كانت عندك:')+'</p><div class="mbk wn">'+G[WT].map(x=>btn('for',esc(x.t),x.id)).join('')+'</div>';
  else for(const x of G['']) h+=x===BRG?'<div class="mbo"><p>اسم الكتاب:</p><b class="big">'+esc(Bridges.NAME)+'</b><p>وقد يُكتب اسم الملف هكذا:<br><bdi dir="ltr">Bridges Translation</bdi></p><div class="mbr">'+btn('for','اختر ملفه',BRG)+'</div></div>'
    :'<div class="mbo"><p>اسم الملف:</p><b class="big">مصحف الحفاظ</b><p>في ضبط وتوجيه فواصل الآي ومتشابه الألفاظ، لرمضان عيد مشاهرة، دار الحفاظ.</p><p>في ملف واحد أو ملفات متفرقة، وما كان عندك منه يكفي.</p><div class="mbr">'+btn('for','اختر ملفاته','huffaz',1)+'</div></div>';
  return h+'<div class="mbr">'+btn('for',(L||[]).length?'أضف ملفات':'اختر الملفات كلها','')+old()+'</div>'; }
const old=()=>(L||[]).length?btn('every','ما اخترته من قبل'):'';
function draw(){ if(!Z) return; const B=$('.mbB'); $('[data-a=back]').hidden=!(ED||/^[*>]/.test(TAB))||!!W; if(ED&&!W) return edit(B); let h='';
  if(W){ B.innerHTML='<p>'+W.what+': '+AR(W.i)+' من '+AR(W.n)+'</p><div class="mbp"><i style="width:'+(100*(W.i-0.5)/W.n)+'%"></i></div><p class="mbq">أبقِ هذه الصفحة مفتوحة حتى ينتهي.</p>'+(W.more?'<p class="mbw">'+by3(W.more,'لم يُضف الملف الذي اخترته الآن. اختره','لم يُضف الملفان اللذان اخترتهما الآن. اخترهما','لم تُضف الملفات التي اخترتها الآن. اخترها')+' بعد أن ينتهي.</p>':'')+'<div class="mbr">'+(W.halt?'<span class="mbq">يتوقف بعد هذا الملف…</span>':btn('stop','إيقاف'))+'</div>'; return; }
  if(LOST) h+='<p class="mbw">تعذّر فتح قائمة ملفاتك المحفوظة، وهي باقية على جهازك.</p><div class="mbr">'+btn('again','أعد المحاولة')+'</div>'; else if(BADS) h+='<p class="mbw">تعذّر حفظ قائمة الملفات، فقد يضيع آخر ما غيّرته بعد إغلاق البرنامج. أفرغ مساحة على الجهاز.</p><div class="mbr">'+btn('keep','أعد الحفظ')+'</div>'; if(NOTE) h+='<p class="mbq">'+NOTE+'</p>';
  if(/^[*>]/.test(TAB)){ const e=every(); if(e){ B.innerHTML=h+e; return; } TAB=''; }
  const R=LASTR; if(R){ const B=[...new Set(R.ids.map(f=>f.book))], n=R.ids.length; if(n) h+=B.length===1?'<div class="mbr" style="flex-wrap:nowrap"><p style="flex:1">حُفظ «'+esc(nmf(R.ids[0]))+'»، وتجده في المكتبة.</p>'+btn('go','افتحه',B[0],1)+'</div>':'<p>'+(n===2?'حُفظ ملفان، وتجدهما':n%100>10||n%100<3?'حُفظ '+cnt(n)+'، وتجدها':'حُفظت '+cnt(n)+'، وتجدها')+' في المكتبة.</p>'; if(R.net) h+='<p class="mbw">تعذّر تحميل قارئ الملفات، ويحتاج إلى الإنترنت أول مرة. أعد اختيار الملفات.</p>'; if(R.full) h+='<p class="mbw">امتلأت مساحة الجهاز: '+cnt(R.full)+' للعرض الآن فقط، '+(R.full===1?'ولن يبقى':R.full===2?'ولن يبقيا':'ولن تبقى')+' بعد إغلاق البرنامج. أفرغ مساحة ثم أعد '+by3(R.full,'اختياره','اختيارهما','اختيارها')+'.</p>'; if(R.halt) h+='<p class="mbq">توقّف التعرّف وبقي '+cnt(R.halt)+'. أعد '+by3(R.halt,'اختياره','اختيارهما','اختيارها')+' متى شئت.</p>'; if(R.bad.length) h+='<p class="mbw">'+(R.bad.length===1?'ملف لم يُقرأ: ':cnt(R.bad.length)+(R.bad.length===2?' لم يُقرآ: ':' لم تُقرأ: '))+R.bad.slice(0,3).map(x=>'«'+fn(x[0])+'» ('+x[1]+')').join('، ')+(R.bad.length>3?'، وغيرها':'')+'.</p>'; if(R.again) h+='<p class="mbq">'+(R.again===1?'ملف واحد محفوظ من قبل':R.again===2?'ملفان محفوظان من قبل':cnt(R.again)+' محفوظة من قبل')+'.</p>'; }
  if(RW) h+='<p class="mbq">أربط ملفاتك بصفحات المصحف: '+AR(Math.min(RW.n,RW.i+1))+' من '+AR(RW.n)+'</p><div class="mbp"><i style="width:'+(100*(RW.i+.5)/RW.n)+'%"></i></div>';
  B.innerHTML=h+(window.OwnLib&&OwnLib.appBtn?'<div class="mbr oapp1">'+OwnLib.appBtn+'</div>':'')+wanted(); }
// one file: a page of it, its book, and the number printed on that page
function which(B){ B.innerHTML='<p>من أي كتاب؟</p><div class="mbk k3">'+[...BK.values()].map(b=>btn('book',esc(b.short||b.name),b.id,ED.book===b.id)).join('')+'</div>'; }
function edit(B){ if(ED.ask) return which(B); const f=ED.f, q=f.off==null?0:pageOf(f,ED.i), v=ED.none===ED.i?'':ED.off!=null?ED.i-ED.off:q>=first(f)?q:''; ED.v=v>=1?v:0;
  B.innerHTML='<p class="mbn">'+fn(f,90)+'</p><p class="mbq">'+says(f)+(f.by==='guess'&&f.off!=null?'، تقديرًا من اسمه. تأكّد من الرقم.':'')+(NOW.has(f.k)?'، للعرض الآن فقط':'')+'</p><div class="mbc"><div class="mbt"></div><div class="mbx">'+(mus(ED.book)||OTH(ED.book)?'<p>رقم صفحة المصحف هنا:</p><div class="mbr"><input inputmode="numeric" maxlength="3" aria-label="رقم الصفحة المطبوع" value="'+(v>=1?AR(v):'')+'"></div>':'')+'<p class="mbq">ورقة '+AR(ED.i)+' من '+AR(f.n)+'</p><div class="mbr">'+btn('leaf','السابقة',-1)+btn('leaf','التالية',1)+'</div></div></div><div class="mbr"><span>الكتاب: <b>'+(esc(ED.book===f.book?nmf(f):nm(ED.book))||'لم يُعرف')+'</b></span>'+btn('book?',ED.book?'تغييره':'اختره')+'</div><div class="mbr">'+btn('save','تثبيت',null,1)+btn('del',ED.sure?'اضغط ثانية للحذف':'حذف من البرنامج')+'</div>'+(ED.say?'<p class="mbw">'+ED.say+'</p>':'')+(NOTE?'<p class="mbq">'+NOTE+'</p>':'');
  const T=$('.mbt'), my=ED, i=ED.i; if(ED.c&&ED.ci===i){ T.append(ED.c); return; } T.innerHTML='<p class="mbq" style="padding:40% 8px 0;text-align:center">جارٍ فتح الصفحة…</p>'; render(f,i,700).then(c=>{ if(ED!==my||ED.i!==i) return; ED.c=c; ED.ci=i; const t=$('.mbt'); if(t) t.replaceChildren(c); }).catch(()=>{ const t=$('.mbt'); if(ED===my&&t) t.innerHTML='<p class="mbq" style="padding:40% 8px 0;text-align:center">تعذّر فتح الصفحة</p>'; }); }
const editF=(f,i)=>{ ED={f,i:Math.max(1,Math.min(f.n,i||Math.min(f.n,3))),book:f.book}; draw(); };
async function act(a,v){ if(!a) return; if(a==='x') return Z.close(); if(a==='stop') return W&&W.stop&&W.stop(); if(W) return; NOTE=''; if(ED&&a!=='del') ED.sure=0;
  const I=$('input[inputmode]'), num=()=>I?+latin(I.value).replace(/\D/g,''):0, hold=()=>{ const y=num(); if(y>=1&&y!==ED.v) ED.off=ED.i-y; };   // a number typed is kept on the way to another leaf or book
  if(a==='back'){ if(ED&&ED.ask&&ED.f) ED.ask=0; else if(ED) ED=null; else TAB=PRV; return draw(); } if(a==='book?'){ hold(); ED.ask=1; return draw(); } if(a==='add') return pick(BK.has(TAB)?TAB:BK.has(FOR)?FOR:'');
  if(a==='wt'){ WT=v; return draw(); } if(a==='for') return pick(v); 
  if(a==='again') return openSheet(FOR); if(a==='keep'){ await keep(); return draw(); } if(a==='every'){ PRV=TAB; TAB='*'; PGI=0; return draw(); } if(a==='pgi'){ PGI+=+v; return draw(); }
  if(a==='opn'){ const f=L.find(x=>x.k===v); if(f){ LEAD.set(f.book,f.k); Z.close(); BK.get(f.book).open(); } return; } 
  if(a==='go'){ if(!mus(v)&&v!==SAL&&front(v).length>1){ PRV=TAB; TAB='>'+v; PGI=0; return draw(); } Z.close(); return go(v); }
  if(a==='ed'){ const f=L.find(x=>x.k===v); if(f) editF(f); return; }
  if(!ED) return; const f=ED.f;
  if(a==='leaf'){ const i=ED.i+(+v); if(i>=1&&i<=f.n){ hold(); ED.i=i; ED.say=''; ED.none=0; draw(); } return; } if(a==='book'){ ED.book=v; ED.ask=0; ED.say=''; return draw(); }
  if(a==='del'){ if(!ED.sure){ hold(); ED.sure=1; return draw(); } await drop(f); ED=null; draw(); tell(); return; }
  if(a==='save'){ if(!ED.book){ ED.say='اختر الكتاب أولًا.'; return draw(); } const y=num(), m=mus(ED.book)||OTH(ED.book)&&y>=1; if(m&&!OTH(ED.book)&&!(y>=1&&y<=TOP)&&ED.none!==ED.i){ ED.none=ED.i; ED.say='اكتب رقم هذه الصفحة، أو انتقل إلى صفحة مرقّمة. وإن خلا الملف من الأرقام فاضغط «تثبيت» ثانية.'; return draw(); }
    const as=f.off!=null&&f.book===ED.book&&y===ED.v&&ED.off==null; if(ED.book!==f.book){ f.solo=1; delete f.also; delete f.at2; } f.book=ED.book; kin(); let c=0; if(m&&y>=1&&y<=TOP){ if(!as){ f.off=ED.i-y; f.by='you'; } else if(f.by==='guess') f.by='you'; setJuz(f); if(f.by==='you') c=follow(f); } else { f.off=null; f.by=m?'extra':'whole'; f.juz=0; }   // (nothing changed: what was known of the file stays)
    if(c) NOTE='وعلى مثاله رُبط '+cnt(c)+' من الطبعة نفسها.'; await keep(); f.box=null; f.v=VER; known2(); await keep(); ED=null; draw(); tell(); } }

// a tile in الإعدادات ← الكتب والعمل دون إنترنت
{ const t=setInterval(()=>{ const g=document.querySelector('#toolsD .tgrid'); if(!g) return; clearInterval(t); const b=document.createElement('button'); b.type='button'; b.id='mbBtn'; b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13h6"/></svg> ملفات كتبي'; b.onclick=()=>openSheet(); g.appendChild(b); },400); setTimeout(()=>clearInterval(t),30000); }

register({id:'huffaz',name:'مصحف الحفاظ',short:'الحفاظ',file:/حفاظ|(?:h|7)[ou]ff?a+[zdt]|مشاهره/,not:/دليل|ريحانه|هدايه|تذكر|تذكير|ايقاظ|افانين|تحفه|اتحاف|طبقات|مرشد|ارشاد|اعانه|الفاظ|(?:هديه|زاد|نزهه|بستان|كنز|عمده|عده|رفيق|معين|عون|روضه|غايه|كفايه|مفتاح|سلم|بغيه|حليه|منار|تراجم|معجم) (?:ال)?حفاظ|(?:^| )حفاظ (?:القران|كتاب|الحديث|السنه)|(?:^| )لل?حفاظ/,inner:['بالاسبقيه','بمالوف','بالتوازن','نوعالضابط','ضوابط','فواصل','داراالحفاظ','مشاهره','رمضانعيد'],open:()=>window.Huffaz.open()});
register({id:'Quran21s',name:'التبيان المفصل لمتشابهات القرآن',short:'التبيان المفصل',file:/(?:تبيان|t[eiy]b[eiy]+an).*(?:مفصل|m[ou]fas+al)|مفصل ل?لمتشابه/,say:['التبيانالمفصل'],open:()=>openAt('Quran21s','مصحف التبيان المفصل لمتشابهات القرآن')});
register({id:'Quran22s',name:'التبيان في متشابهات القرآن',short:'التبيان',file:/تبيان|teb[iy]+an|tib[iy]+an/,not:/مفصل|غريب|اقسام|m[ou]fas+al|تبيان (?:في(?! (?:ال)?متشابه)|ل(?!ل?متشابه)|(?:ال)?جامع)|نووي|عكبري|صابوني|طوسي|nawaw|adab|etiquette|bearer|carrier/,say:['التبيانفيمتشابهات'],open:()=>openAt('Quran22s','مصحف التبيان في متشابهات القرآن')});
// «صلاح الأمة في علو الهمة» (سيد العفاني): his sixteen files are, byte for byte, the public scan that data/salah.json knows (sizes compared Jan 1 2027); page p is leaf p
const SAL='own:salah', SALV=[504719,11102876,11918868,11702722,11240933,13203588,10604031,8306113,12987879,11776240,12136241,11038835,12000277,13519531,9190492,8326962];
register({id:SAL,name:'صلاح الأمة في علو الهمة',short:'صلاح الأمة',mus:false,known:SALV.map((n,v)=>[n,null,null,v]),file:/صلاح الام[هة]/,open:()=>window.Lughawi?Lughawi.salah():0});
if(/[?&]myfiles=1/.test(location.search)) addEventListener('load',()=>setTimeout(()=>openSheet(),600));   // a link straight to the sheet
// Bayoumi's books, by the words that bayoumi.js gives for each: every word stands in the file's name; two volumes are told apart by their number
if(window.Bayoumi){ const SH={'by-mawsua1':'موسوعة المتشابهات ١','by-mawsua2':'موسوعة المتشابهات ٢','by-fath':'الفتح الرباني','by-baqara':'متشابهات البقرة','by-wujuh':'الوجوه والنظائر','by-ijaz1':'الإعجاز اللغوي ١','by-ijaz2':'الإعجاز اللغوي ٢','by-1700':'١٧٠٠ آية','by-dalil':'دليل المشتاقين'};
  for(const b of Bayoumi.books){ const w=[b.w,b.w2].filter(Boolean).map(x=>tidy(x).split(' ')), vol=[/ثاني|(?:^|\D)0*2(?:\D|$)/,/اول|(?:^|\D)0*1(?:\D|$)/], o=BK.get(b.id), ph=tidy(b.t.split('،')[0]).replace(/[^\u0621-\u064A]+/g,'');
    const x={mus:!!b.mus,known:(b.known||[]),name:b.t,short:b.s||SH[b.id.slice(4)]||b.t.slice(0,24)};
    if(o){ Object.assign(o,{known:x.known}); continue; }
    register(Object.assign(x,{id:b.id,say:b.part||b.g?[]:[ph],file:s=>w.some(a=>a.every(k=>s.includes(k.replace(/_/g,' '))))&&(!b.part||(b.part===2?vol[0].test(s):!vol[0].test(s))),open:()=>b.mus?openAt(b.id,b.t):window.LibOpen(b.id,b.t,b.g||Bayoumi.title)})); }
  SUB.add(()=>Bayoumi.look()); }
// a book of his opened from anywhere: at the surah's chapter or the ayah's page where it is tied to them, else as it is. What he has is enough: a page he lacks opens the nearest one he has
function go(v){ const b=BK.get(v); if(!b) return; if(atSura(v,hereKey())) return; const p=hereP(), q=p>0&&of(v).some(f=>f.off!=null)&&!find(v,p)?near(v,p):0; if(q) return window.openTibyan(v,q); return b.open(); }
// ---------- his books in the library itself (his words, Jan 1 2027: «ليه ماتبقاش موجودة اوتوماتيك من غير الصفحة دي») ----------
// «القراءات والكتب» reads two lists, #damra and #kutub: every book he has stands there in the group of its own subject, before the others, and leaves with its file.
// A book that the lists name already is moved to its place; one they do not know is added.
const QM='مصاحف القراءات العشر والأربع عشرة', MT='الشاطبية وكتب القراءات › المتون والجمع', SHR='الشاطبية وكتب القراءات › الشروح والأصول', OB='كتب أخرى';
function shelfOf(id){ const t=tidy(BK.get(id).name), by=id.startsWith('own:by-'); if(by) return ['kutub',window.Bayoumi.NOWG]; if(of(id).some(f=>f.off!=null)&&/قراءات|قراءه|روايه|ورش|قالون|شعبه|حمزه|كسائي/.test(t)) return ['damra',QM];
  if(/متشابه|تكرار/.test(t)) return ['kutub','كتب المتشابهات']; if(/غريب|معاني كلمات|كلمات القران/.test(t)) return ['kutub','كتب غريب القرآن (معاني الكلمات)'];
  if(!/شرح|شروح|تسهيل/.test(t)&&/(?:^| )(?:متن|متون|رموز|نظم|منظومه|ربح المريد|(?:ال)?جمع)(?: |$)/.test(t)) return ['kutub',MT];
  return ['kutub',/شاطبي|قراءات|قراءه|حرز الاماني|(?:^| )(?:ال)?دره(?: |$)|طيبه|مزهر|شعله/.test(t)?SHR:OB]; }
function shelf(){ const S={damra:document.getElementById('damra'),kutub:document.getElementById('kutub')}; if(!S.damra||!S.kutub||!L) return 0;
  for(const s of [S.damra,S.kutub]){ for(const o of [...s.querySelectorAll('option[data-mb]')]){ if(o._hm){ delete o.dataset.mb; o.dataset.g=o._hm; o.textContent=o.dataset.t; o._hm=null; } else o.remove(); } }
  for(const s of [S.damra,S.kutub]) for(const g of [...s.children]) if(g._ord){ g.append(...g._ord); g._ord=null; }
  const group=(s,lb)=>{ let g=[...s.children].find(x=>x.tagName==='OPTGROUP'&&x.label===lb); if(!g){ g=document.createElement('optgroup'); g.label=lb; const a=lb===MT&&[...s.children].find(x=>x.label===SHR); if(a) a.after(g); else s.insertBefore(g,s.querySelector(':scope>option[value=__mgr]')); } return g; }, P=new Map(); let c=0;
  for(const id of books()){ if(id==='huffaz'||!OWNB(id)) continue; const [w,lb]=shelfOf(id), g=group(S[w],lb); let o=[...S.kutub.options,...S.damra.options].find(x=>x.value===id); if(o){ o._hm=o.dataset.g; const h=o.parentNode; if(h!==g&&!h._ord) h._ord=[...h.children]; } else { o=document.createElement('option'); o.value=id; o.dataset.t=BK.get(id).name; }
    o.dataset.mb='1'; o.dataset.g=lb; o.textContent=o.dataset.t; const at=P.get(g); if(at) at.after(o); else g.prepend(o); P.set(g,o); c++; }
  for(const g of [...S.kutub.children]) if(g.tagName==='OPTGROUP'&&!g.children.length&&(g.label===MT||g.label===OB)) g.remove(); if(window.LibMark) LibMark(); return c; }
const OWNB=id=>id.startsWith('own:');   // (a book that the library opens from its public copy has its place there already)
SUB.add(shelf);
// a mushaf opens at the ayah's page when the pages of one of his files are known (or he has none: the live copy); else his file opens as it is
function openAt(id,t){ return !of(id).length||of(id).some(f=>f.off!=null)?window.openTibyan(id):window.LibOpen(id,t,window.Bayoumi?Bayoumi.title:''); }
const LEAD=new Map(), lead=id=>{ const F=front(id); return F.find(f=>f.k===LEAD.get(id))||F.find(f=>f.off!=null)||F[0]; };   // LEAD: the file he chose of a book in several files
async function alias(k){ if(!L) await ready(); const f=lead(k.slice(2)); if(!f) return null; return k[0]==='o'?(f.off==null?null:{off:f.off-1}):blob(f); }
async function aliases(){ if(!L) await ready(); return [...new Set(L.flatMap(f=>[f.book,f.also]).filter(b=>b&&b!=='huffaz'))].map(b=>'u:'+b); }
// ---------- a leaf of his tied to the mushaf's page: every word and ayah where it stands ----------
// three commentaries on the Shatibiyya in his files are scanned pictures with no text: the leaf where each surah's chapter starts, read from their own contents pages (Jan 1 2027), for the copy of exactly that size
const SURA={
 'own:sh-shula':[9267740,'1:55 2:167 3:198 4:213 5:223 6:229 7:246 8:257 9:261 10:264 11:270 12:275 13:280 14:284 15:286 16:288 17:291 18:295 19:305 20:308 21:313 22:316 23:319 24:322 25:325 26:328 27:330 28:335 29:337 30:339 34:346 36:350 37:352 38:354 39:356 40:358 41:359 42:360 45:365 47:368 55:373 56:375 58:377 68:382 75:386 78:389 96:394'],
 'own:sh-suyuti':[9205590,'1:45 2:183 3:213 4:226 5:236 6:242 7:259 8:270 9:274 10:278 11:284 12:290 13:296 14:300 15:303 16:307 17:310 18:315 19:324 20:328 21:334 22:337 23:340 24:343 25:346 26:349 27:352 28:358 29:361 30:363 31:365 32:367 33:368 34:372 36:376 37:379 38:382 39:384 40:386 41:388 42:389 45:395 47:398 51:401 55:404 56:406 58:409 68:415 75:421 78:425 96:433'],
 'own:sh-zuhur':[5624511,'2:91 3:120 4:134 5:143 6:151 7:166 8:178 9:182 10:186 11:193 12:200 13:207 14:212 15:214 16:216 17:219 18:224 19:233 20:237 21:245 22:248 23:251 24:255 25:258 26:261 27:264 28:269 29:273 30:275 34:282 36:286 37:289 38:292 39:295 40:297 41:300 42:301 45:306 47:309 55:314 56:316 58:319 68:323 75:328 78:331 96:337']};
// the leaf of his own copy at the chapter of surah s; 0 = the book is not one of these, or he has another copy
function sura(id,s){ const x=SURA[id]; if(!x||!of(id).some(f=>f.size===x[0])) return 0; let r=0; for(const e of x[1].split(' ')){ const [a,b]=e.split(':'); if(+a<=s) r=+b; } return r; }
// opens the book at the chapter of the ayah k «s:a»; 0 = it can not
function atSura(id,k){ const n=sura(id,+String(k||'').split(':')[0]), b=window.Bayoumi&&Bayoumi.get(id); if(!n||!b) return 0; const w=document.getElementById('wd'), was=w&&w.open; if(was){ w.close(); window.LibOnClose=()=>{ try{ w.showModal(); }catch(e){} }; } window.LibOpen(id,b.t,b.g||Bayoumi.title,null,n); return 1; }
// the first ayah of the mushaf's page he is on
const hereP=()=>{ try{ return MushafCtx.page()|0; }catch(e){ return 0; } }; function hereKey(){ try{ const a=MushafCtx.ayahsOfPage(hereP()).find(a=>a.s); return a?a.s+':'+a.a:''; }catch(e){ return ''; } }
const boxOf=(id,p)=>{ if(p<3||p>604) return null; const h=find(id,p); if(!h) return null; if(h.f.box&&h.f.box[p%2]) return h.f.box[p%2]; const g=of(id).find(g=>g.box&&g.box[p%2]&&g.key===h.f.key); return g?g.box[p%2]:id==='huffaz'?HUF[p%2]:null; };
const PLC=new Map(); function place(p,b){ const k=p+':'+b; if(!PLC.has(k)){ if(PLC.size>6) PLC.delete(PLC.keys().next().value); const q=Vec1405.layout(p).then(o=>{ const w=b[2]-b[0], h=(b[3]-b[1])/15, X=x=>b[0]+(x-26)/1148*w, I=o.items; let last=null; const A=[]; for(const it of I){ if(it.t==='w'||it.t==='n') A.push(last={k:it.k,w:it.t==='w'?it.w:-1,r:it.row,x0:X(it.x),x1:X(it.x1)}); else if(it.t==='s'&&last&&last.r===it.row) last.x0=X(it.x); }
    return {hit(x,y){ const r=Math.floor((y-b[1])/h); let m=null,d=1e9; for(const a of A) if(a.r===r&&a.w>=0){ const e=x<a.x0?a.x0-x:x>a.x1?x-a.x1:0; if(e<d){ d=e; m=a; } } return m&&d<w*.05?{k:m.k,w:m.w,r}:null; },
      ayah(k){ const R=new Map(); for(const a of A) if(a.k===k){ const e=R.get(a.r); if(e){ e[0]=Math.min(e[0],a.x0); e[2]=Math.max(e[2],a.x1); } else R.set(a.r,[a.x0,b[1]+a.r*h,a.x1,b[1]+(a.r+1)*h]); } return [...R.values()]; }}; }); q.catch(()=>PLC.delete(k)); PLC.set(k,q); } return PLC.get(k); }
// the ayah he came from, underlined on the leaf (el: the page's picture; host: the box it stands in)
async function mark(host,el,p,b,k){ host.querySelectorAll('.mbm').forEach(e=>e.remove()); if(!k||!b||!el) return 0; let R=[]; try{ R=(await place(p,b)).ayah(k); }catch(e){ return 0; } if(!el.isConnected||!R.length) return 0; host.querySelectorAll('.mbm').forEach(e=>e.remove()); const m=document.createElement('div'); m.className='mbm'; m.style.cssText='position:absolute;pointer-events:none;z-index:1;left:'+el.offsetLeft+'px;top:'+el.offsetTop+'px;width:'+el.offsetWidth+'px;height:'+el.offsetHeight+'px';
  for(const [x0,y0,x1,y1] of R){ const i=document.createElement('i'); i.style.cssText='position:absolute;left:'+x0*100+'%;width:'+(x1-x0)*100+'%;top:'+(y0+(y1-y0)*.93)*100+'%;height:2px;border-radius:2px;background:#c0392b'; m.append(i); } host.append(m); return R.length; }
// the nearest page of the book that he has
const near=(id,p)=>{ for(let d=1;d<604;d++) for(const q of [p+d,p-d]) if(q>=1&&q<=604&&find(id,q)) return q; return 0; };
const bySize=async n=>{ if(!L) await ready(); const f=L.find(f=>f.size===n&&sized(n)); return f?blob(f):null; };
const API={from,both,keyOf:async id=>{ await ready(); if(LOST) return '?'; const f=lead(id); return f?FK+f.k:''; },shelf,go,clean,register,sura,atSura,box:boxOf,place,mark,near,bySize,placed:id=>of(id).some(f=>f.off!=null),alias,aliases,ready,find,last,count:id=>of(id).length,files:id=>mus(id)?[]:front(id).sort((a,b)=>a.name.localeCompare(b.name,'ar',{numeric:true})).map(f=>({k:f.k,name:f.name,size:f.size,on:f===lead(id)})),choose:(id,k)=>{ LEAD.set(id,k); },doc,canvas:async(id,p,w)=>{ await ready(); const h=find(id,p); return h?render(h.f,h.i,w):null; },open:openSheet,pick,take,on:f=>{ SUB.add(f); },_:{HUF,known2,part,tidy,byName,look,vols,joinUp,seam,pdf,get list(){ return L; },get Z(){ return Z; },draw:()=>draw(),store,drop,JZ,NOW}};
return API; })();
