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
// A file in the list: {k,name,size,n leaves,book,off,juz,by,key,title}: page p of the book is leaf p+off; off null = pages with no mushaf number.
window.MyBooks=(()=>{ 'use strict';
const $=s=>Z.querySelector(s), AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const JZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582,605], TOP=900;
const LIST='mb:list', FK='mb:f:', lib=()=>window.OwnLib;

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
const mus=id=>{ const b=BK.get(id); return !b||b.mus; }, gk=f=>f.n<=40?f.key:f.k;   // files of one printing are asked about together, whole books one by one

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
const ready=()=>RD||(RD=(lib().read||lib().get)(LIST).then(x=>{ const had=L||[], x0=x||[]; LOST=0; L=x0.concat(had.filter(f=>!x0.some(g=>g.k===f.k))); const redo=L.filter(anew).length; const old='h:huffaz'; return lib().get(old).then(async o=>{ if(redo||had.length) await keep(); if(o&&o.files){ for(const f of o.files) try{ await store({name:f.name,size:f.size,n:f.n,book:'huffaz',off:f.off,by:'you',key:''},f.blob); }catch(e){} await lib().del(old); } }).catch(()=>{}); }).catch(()=>{ LOST=1; L=L||[]; RD=null; }));
const save=()=>LOST?Promise.reject(new Error('list')):lib().put(LIST,L.filter(f=>!NOW.has(f.k))), keep=()=>save().then(()=>{ BADS=0; },()=>{ BADS=1; });
// a file kept before its name was read rightly (f.v): its place by the name, and a book given by one common word, are worked out again, once
const WAS={huffaz:/حفاظ|مشاهره/,Quran21s:/مفصل/,Quran22s:/تبيان/};
function anew(f){ if(f.v>=2) return 0; const v=f.v; f.v=2; if(f.by==='whole'&&/^own:.*1$/.test(f.book)&&byName(f.name)===f.book.slice(0,-1)+2){ f.book=byName(f.name); return 1; } if(v) return 0;   // («02 – …» was taken for the first volume)
  if(f.by!=='you'&&f.by!=='known'&&WAS[f.book]&&WAS[f.book].test(plain(f.name))&&byName(f.name)!==f.book) f.book=''; if(/^(?:count|guess)$/.test(f.by)){ f.off=null; f.by=''; f.juz=0; if(byLeaves(f)) setJuz(f); } return 1; }
// files that are on the device but stand in no list (it was lost, or could not be saved): taken up again when the sheet is opened
const SKIP=new Set(); async function strays(){ if(LOST||W) return []; const K=new Set(L.map(f=>FK+f.k)); return (await lib().keys()).filter(k=>typeof k==='string'&&k.startsWith(FK)&&!K.has(k)&&!SKIP.has(k)); }
async function mend(S){ const my=W={i:0,n:S.length,what:'أستعيد ملفاتك المحفوظة',stop(){ my.halt=1; draw(); }}; sheet(); for(const k of S){ if(my.halt) break; W.i++; draw(); try{ const b=await lib().get(k); if(!b||!b.slice){ SKIP.add(k); continue; } const f=await look(dec(b.name)||'ملف محفوظ',b); f.k=k.slice(FK.length); f.v=2; L.push(f); }catch(e){ if(!ENG) break; SKIP.add(k); } } kin(); await keep(); W=null; tell(); }
// a copy of a public file whose scan lacks leaves has its pieces [from page, shift] in «known», as data/mushafs.json has them for the live copy; found by the exact size, so a file kept earlier is right too
const seg=f=>{ const z=f.by==='known'&&BK.has(f.book)&&BK.get(f.book).known.find(z=>z[0]===f.size); return z&&z[2]||[]; };
const at=(f,p)=>{ let o=f.off-1; for(const [a,b] of seg(f)) if(p>=a) o=b; return o==null?0:p+o+1; };   // the leaf of page p (0: the scan lacks it)
const pageOf=(f,i)=>{ for(const [a,b] of [...seg(f)].reverse()) if(b!=null&&i-b-1>=a) return i-b-1; return i-f.off; };   // the page on leaf i
// where a file's name says it begins, and how many pages; when its place was taken from the name, the leaves before and after that are its covers and no pages (they stood in place of the last page of the juz before it)
const SPN=new WeakMap(), span=f=>{ let x=SPN.get(f); if(!x){ const P=part(f.name), s=P.juz?JZ[P.juz-1]:P.from||0; SPN.set(f,x={s,len:s?(P.juz?JZ[P.juz]:P.to+1)-s:0}); } return x; };
const byNm=f=>/^(?:count|guess|like)$/.test(f.by)&&span(f).s?span(f):null, first=f=>f.off==null?null:Math.max(1,1-f.off,(byNm(f)||{s:0}).s), end=f=>{ if(f.off==null) return null; const x=byNm(f), e=pageOf(f,f.n); return x?Math.min(e,x.s+x.len-1):e; };
const of=id=>(L||[]).filter(f=>f.book===id);
function find(id,p){ let b=null; for(const f of of(id)) if(f.off!=null&&p>=first(f)&&p<=end(f)&&at(f,p)){ const s=f.size/f.n, k=!f.juz?1:p>=JZ[f.juz-1]&&p<JZ[f.juz]?2:0; if(!b||k>b.r||(k===b.r&&s>b.f.size/b.f.n)) b={f,i:at(f,p),r:k}; } return b; }   // the file of the page's own juz first, then one of many juz, then a juz that only touches the page
const setJuz=f=>{ const a=first(f), m=a==null?TOP:a+(end(f)-a)/2; f.juz=f.n<=40&&m<605?JZ.findIndex((x,j)=>m>=x&&m<JZ[j+1])+1:0; };
// the place that the name gives, believed only when the count of leaves agrees with it: one less, to eight more (a cover, an introduction)
function byLeaves(f){ const {s,len}=span(f), pre=f.n-len; if(!s||pre<-1||pre>8) return 0; f.off=1-s+Math.max(0,pre); f.by=pre===0?'count':'guess'; return 1; }
// he has said where one file begins: the others of the same printing have as many leaves before their first page, so thirty files do not ask for thirty answers
function follow(f){ const pre=f.off-1+span(f).s; let c=0; if(!span(f).s||pre<0||pre>8) return 0; for(const g of L) if(g!==f&&g.book===f.book&&g.key===f.key&&(g.by==='guess'||(g.off==null&&g.by!=='extra'&&g.by!=='whole'))){ const x=span(g), d=g.n-x.len; if(!x.s||d<pre-1||d>pre+8) continue; g.off=1-x.s+pre; g.by='like'; setJuz(g); c++; } return c; }
const last=id=>of(id).reduce((m,f)=>f.off==null||end(f)>TOP?m:Math.max(m,end(f)),(BK.get(id)||{pages:604}).pages);
async function store(f,b){ f.k=Date.now().toString(36)+Math.random().toString(36).slice(2,7); let ok=1; try{ await lib().put(FK+f.k,b); }catch(e){ ok=0; NOW.set(f.k,b); } f.v=2; L.push(f); if(ok) await keep(); return ok; }
async function drop(f){ L=L.filter(x=>x!==f); NOW.delete(f.k); const q=DOCS.get(f.k); if(q){ DOCS.delete(f.k); shut(q); } await lib().del(FK+f.k).catch(()=>{}); await keep(); }

// ---------- recognising a file ----------
// The printed page number stands on every page, though the margins are full of other numbers: the shift that most pages agree on is the true one.
// The name's juz settles a doubt; with no text at all (a file of pictures) the count of leaves says where the juz begins.
async function look(name,b){ const f={name,size:b.size,n:0,book:'',off:null,juz:0,by:'',key:'',title:''}; const d=await pdf(b);
  try{ f.n=d.numPages; const N=f.n; let title='', prod=''; try{ const m=(await d.getMetadata()).info||{}; title=m.Title||''; prod=(m.Producer||'')+'|'+(m.Creator||''); }catch(e){}
    const mid=(await d.getPage(Math.max(1,Math.ceil(N/2)))).getViewport({scale:1}); f.key=Math.round(mid.width/4)+'x'+Math.round(mid.height/4)+'|'+prod; f.title=String(title).slice(0,80);
    const k=Math.min(14,N), votes=new Map(); let seen=0, read=0, all=0, txt='';
    for(let j=0;j<k;j++){ if(j===4&&!txt) break; const i=Math.max(1,Math.min(N,Math.round(1+(N-1)*(j+0.5)/k))), g=await d.getPage(i), t=await g.getTextContent(), s=new Set(); read++; g.cleanup();
      for(const x of t.items){ const v=latin((x.str||'').trim()); if(txt.length<60000) txt+=x.str; if(!/^\d{1,3}$/.test(v)) continue; for(const y of [+v,+[...v].reverse().join('')]) if(y>=1&&y<=TOP) s.add(i-y); }
      if(s.size) seen++; s.forEach(o=>votes.set(o,(votes.get(o)||0)+1)); }
    const kn=[...BK.values()].map(q=>[q,q.known.find(z=>z[0]===b.size)]).find(q=>q[1]); f.book=kn?kn[0].id:byName(name)||byText(txt,title); if(kn&&kn[0].mus){ f.off=kn[1][1]+1; f.by='known'; return f; } if(!mus(f.book)){ f.by='whole'; return f; } const P=part(name), rank=[...votes].sort((a,b)=>b[1]-a[1]), A=rank[0], need=Math.max(Math.min(3,k),seen*0.6), won=A&&A[1]>=need&&(!rank[1]||rank[1][1]<A[1])?A[0]:null;
    const start=span(f).s; let near=null; if(start) for(const [o,c] of rank) if(o>=1-start&&o<=9-start&&c>=Math.max(2,seen*0.5)){ near=o; break; }
    if(near!=null){ f.off=near; f.by='inside'; } else if(won!=null&&(!P.sure||A[1]>=Math.max(4,seen*0.8))){ f.off=won; f.by='inside'; }
    else if(P.sure||P.from||!txt) byLeaves(f);
    if(f.off!=null) setJuz(f); else if(P.extra) f.by='extra'; return f; }
  finally{ d.loadingTask.destroy().catch(()=>{}); } }
// files of one printing look alike (the page's size and the maker): those whose own text names no book follow the ones that do, when all of these agree
function kin(){ const K=new Map(); for(const f of L) if(f.book&&f.n<=40){ const s=K.get(f.key)||new Set(); s.add(f.book); K.set(f.key,s); } for(const f of L) if(!f.book&&f.n<=40){ const s=K.get(f.key); if(s&&s.size===1) f.book=[...s][0]; } }
const same=(a,b)=>a.book&&a.book===b.book&&a.off!=null&&b.off!=null&&first(a)===first(b)&&end(a)===end(b);

let W=null;   // the work in hand: {i,n,what,stop(),halt}
// the same file picked again: one that had found no room is kept now, when room has been made
async function again(o,x,R){ if(!NOW.has(o.k)){ R.again++; return; } try{ await lib().put(FK+o.k,x); NOW.delete(o.k); R.got++; await keep(); }catch(e){ R.full++; } }
async function take(files,id){ if(!files.length) return null; if(W){ W.more=files.length; sheet(); return null; } const X=[...files], R={got:0,again:0,bad:[],full:0,left:[]}, my=W={i:0,n:X.length,what:'أتعرّف على الملفات'}, halt=new Promise((_,no)=>{ my.stop=()=>{ my.halt=1; no(new Error('halt')); draw(); }; }); halt.catch(()=>{}); let one=null; TAB=''; ED=null; sheet(); await ready();
  try{ if(navigator.storage&&navigator.storage.persist) await navigator.storage.persist(); }catch(e){}
  for(const x of X){ if(my.halt){ R.halt=X.length-W.i; break; } W.i++; draw(); try{ if(!/%PDF/.test(await x.slice(0,1024).text())){ R.bad.push([x.name,'ليس ملف PDF']); continue; } const name=dec(x.name), o=L.find(f=>f.name===name&&f.size===x.size); if(o){ await again(o,x,R); continue; }
      const f=await Promise.race([look(name,x),halt]); if(!f.book&&X.length===1&&BK.has(id)){ f.book=id; if(!mus(id)){ f.off=null; f.by='whole'; f.juz=0; } } one=f; const tw=L.find(g=>g.size===f.size&&g.n===f.n&&g.off===f.off&&g.key===f.key&&g.off!=null); if(tw){ one=null; await again(tw,x,R); continue; }
      if(!(await store(f,x))) R.full++; R.got++; }
    catch(e){ if(my.halt){ R.halt=X.length-W.i+1; break; } API.err=String(e&&e.stack||e); if(!ENG){ R.net=1; R.left.push(x.name); if(R.left.length>1||e&&e.name==='AbortError') break; continue; } R.bad.push([x.name,/assword/.test(String(e&&e.name))?'محميّ بكلمة مرور':'تعذّرت قراءته']); } }
  kin(); await keep(); W=null; LASTR=R; R.book=one?one.book:''; TAB=!L.length?'':L.some(open_)?'?':id&&of(id).length?id:books()[0]||''; if(X.length===1&&one&&one.book&&open_(one)&&L.includes(one)) editF(one); else draw(); tell(); return R; }   // (one file from a book's own window: its page number is asked for at once)
const open_=f=>!f.book||(f.off==null&&f.by!=='extra'&&f.by!=='whole');   // still waits for his word

// ---------- the sheet ----------
let Z=null, TAB='', ED=null, LASTR=null, URLF=null, PRV='', PGI=0, GI=0, DELG='', NOTE='';   // TAB: a book, «?» the files that wait for his word, «*» every file, «>»+book which of its files to open
const books=()=>[...BK.keys()].filter(b=>of(b).some(f=>!open_(f)));
function css(){ const s=document.createElement('style'); s.id='mbCss'; s.textContent='#mbZ{direction:rtl;font-size:16px}#mbZ:focus{outline:none}#mbZ>.ptT{padding-inline:12px;gap:8px}#mbZ>.ptT>b{text-align:start;font-size:18px;font-weight:700;color:#17603a}#mbZ>.ptT>.ptx{width:auto;height:36px;padding:2px 14px;font-size:15px;border:1px solid #d9e4dd;border-radius:10px;color:#16231d}#mbZ [hidden]{display:none!important}#mbZ .mbB{flex:1;min-height:0;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:10px}#mbZ .mbB>*{flex:none}'
  +'#mbZ button.mb{font:inherit;font-size:16px;min-height:42px;padding:4px 14px;border:1px solid #b9c9bd;border-radius:12px;background:#fff;color:#1d6b3a;cursor:pointer}#mbZ button.mb.on{background:#1d6b3a;color:#fff;border-color:#1d6b3a}#mbZ button.mb:disabled{opacity:.4}#mbZ .mbr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#mbZ p{margin:0;line-height:1.7}#mbZ .mbq{color:#5d6b64;font-size:15px}#mbZ .mbw{color:#9a3412}'
  +'#mbZ .mbg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#mbZ .mbg button{font:inherit;font-size:19px;height:50px;padding:0;border-radius:11px;border:1px solid #9fc3ab;background:#e6f3ea;color:#14532d;cursor:pointer}#mbZ .mbg button.no{background:#fff;border:1px dashed #c8d2cb;color:#9aa69e}#mbZ .mbg button.half{background:#fff7e0;border-color:#e0c36a;color:#7a5b00}'
  +'#mbZ .mbk{display:grid;grid-template-columns:1fr 1fr;gap:7px}#mbZ .mbp{height:9px;border-radius:9px;background:#e3ebe5;overflow:hidden}#mbZ .mbp i{display:block;height:100%;background:#1d6b3a}#mbZ .mbc{display:flex;gap:12px;align-items:flex-start}#mbZ .mbt{flex:none;width:44%;border:1px solid #d5dfd8;border-radius:8px;min-height:200px;background:#fff;overflow:hidden}#mbZ .mbt canvas{display:block;width:100%;height:auto}#mbZ .mbx{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}#mbZ .mbn{overflow-wrap:anywhere;font-weight:600;line-height:1.5}#mbZ input[inputmode]{font:inherit;font-size:19px;width:84px;height:42px;text-align:center;border:1px solid #b9c9bd;border-radius:11px;background:#fff;color:#1d3b28}'
  +'#mbZ .mbo{border:1px solid #d5dfd8;border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:8px}#mbZ .mbk button.mb{padding:4px 8px;line-height:1.35;overflow-wrap:anywhere}#mbZ .mbk small{display:block;font-size:13px;color:#5d6b64}#mbZ .mbk.wn button.mb{font-size:15px;font-weight:600;min-height:46px}#mbZ .mbk.k3{grid-template-columns:repeat(3,1fr);gap:6px}#mbZ .mbk.k3 button.mb{font-size:14px;padding:3px 5px;min-height:44px;line-height:1.3}#mbZ .mbo b.big{font-size:21px;color:#1d6b3a;line-height:1.5}@media(max-height:700px){#mbZ .mbB{gap:3px;padding:4px 10px}#mbZ .mbg{gap:4px}#mbZ p{line-height:1.4}#mbZ .mbo{gap:4px;padding:6px 10px}#mbZ button.mb{font-size:15px;min-height:38px;padding:3px 10px}#mbZ .mbr{gap:6px}#mbZ .mbk{gap:5px}#mbZ .mbk.wn button.mb,#mbZ .mbk.k3 button.mb{font-size:13px;min-height:38px;padding:3px 5px;line-height:1.3}#mbZ .mbo b.big{font-size:19px}#mbZ .mbg button{height:35px}}'; document.head.append(s); }
function build(){ if(Z) return; css(); Z=document.createElement('dialog'); Z.id='mbZ'; Z.className='ptW'; Z.tabIndex=-1; Z.setAttribute('aria-label','ملفات كتبي');
  Z.innerHTML='<div class="ptT"><button type="button" class="mb" data-a="back" hidden>رجوع</button><b>ملفات كتبي</b><button type="button" class="ptx" data-a="x">إغلاق</button></div><div class="mbB"></div><input type="file" accept="application/pdf,.pdf" multiple hidden>'; document.body.append(Z);
  Z.addEventListener('cancel',e=>{ if((ED||/^[*>!]/.test(TAB))&&!W){ e.preventDefault(); act('back'); } }); Z.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button'); if(b) act(b.dataset.a,b.dataset.v); });
  Z.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter'&&e.target.tagName==='INPUT'&&ED){ e.preventDefault(); act('save'); } }); Z.querySelector('input[type=file]').addEventListener('change',e=>{ const x=[...e.target.files]; e.target.value=''; if(x.length) FOR===BRG?takeBr(x[0]):take(x,FOR); }); }
let FOR='';
function sheet(){ build(); if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } Z.classList.remove('tdrop'); Z.focus({preventScroll:true}); } draw(); }
function pick(id){ build(); FOR=id||''; Z.querySelector('input[type=file]').click(); }
async function openSheet(id){ build(); FOR=id||''; ED=null; LASTR=null; NOTE=''; DELG=''; await ready(); await seeBr(); const S=await strays(); if(S.length) await mend(S); WT=groupOf(id); TAB=id&&of(id).length?id:books()[0]||(L.length?'?':''); sheet(); }
const gb=n=>n>=1073741824?AR((n/1073741824).toFixed(1)).replace('.','٫')+' غيغابايت':AR(Math.max(1,Math.round(n/1048576)))+' ميغابايت';
const cnt=n=>n===1?'ملف واحد':n===2?'ملفان':n%100>=3&&n%100<=10?AR(n)+' ملفات':AR(n)+(n%100>=11?' ملفًا':' ملف');
const btn=(a,t,v,on)=>'<button type="button" class="mb'+(on?' on':'')+'" data-a="'+a+'"'+(v!=null?' data-v="'+esc(v)+'"':'')+'>'+t+'</button>';
const fn=(f,k)=>{ const s=(f.name||f).replace(/\.pdf$/i,''), n=k||28, t=s.slice(-(n>>1)-3), u=t.replace(/^\S*\s/,''); return '<bdi>'+esc(s.length>n?s.slice(0,n>>1).replace(/\s\S*$/,'')+' … '+(u.length>7?u:t):s)+'</bdi>'; };   // a long name is cut in its middle: the parts of one book differ at the end
const nav=(a,i,n)=>n<2?'':'<div class="mbr">'+btn(a,'السابقة',-1).replace('>',i>0?'>':' disabled>')+btn(a,'التالية',1).replace('>',i<n-1?'>':' disabled>')+'<span class="mbq">'+AR(i+1)+' من '+AR(n)+'</span></div>', by3=(n,a,b,c)=>n===1?a:n===2?b:c;
const nm=b=>{ const x=BK.get(b); return x?x.short||x.name:''; };
const juzOf=(id,j)=>{ let h=0; const a=JZ[j-1], b=JZ[j]; for(let p=a;p<b;p++) if(find(id,p)) h++; return h===b-a?2:h?1:0; };
const says=f=>f.off==null?(f.by==='extra'||f.by==='whole'?'بلا ربط بصفحات المصحف':'لم تُعرف صفحاته'):'الصفحات '+AR(first(f))+' إلى '+AR(end(f));
// a file that another one stands in front of: it can be seen and deleted in «كل الملفات»
const behind=f=>{ if(f.off==null||of(f.book).length<2) return false; for(let p=first(f);p<=Math.min(TOP,end(f));p++){ const h=find(f.book,p); if(h&&h.f===f) return false; } return true; };
// every file, twelve to a page; for a book of several files that is no mushaf: which of them to open
function every(){ const id=TAB.slice(1), K=[...BK.keys()], b=f=>K.includes(f.book)?K.indexOf(f.book):99, p=f=>f.off==null?9999:first(f), F=[...(id?of(id):L||[])].sort((x,y)=>b(x)-b(y)||p(x)-p(y)||x.name.localeCompare(y.name,'ar',{numeric:true})), n=Math.ceil(F.length/12); if(!n) return ''; PGI=Math.max(0,Math.min(n-1,PGI));
  return '<p>'+(id?'أيّ هذه الملفات تفتح؟':'اضغط ملفًا لترى صفحاته أو تصحّحها أو تحذفه.')+'</p><div class="mbk">'+F.slice(PGI*12,PGI*12+12).map(f=>btn(id?'opn':'ed',fn(f,id?90:44)+(id?'':'<small>'+(f.book?esc(nm(f.book))+'، ':'')+(f.off==null?says(f):AR(first(f))+'–'+AR(end(f))+(behind(f)?'، ويُعرض غيره مكانه':''))+'</small>'),f.k)).join('')+'</div>'+nav('pgi',PGI,n)+'<div class="mbr">'+btn('add','أضف ملفات')+'</div>'; }
// ---------- what is still wanted, by name (his words, Dec 25 2026: «قل لي اسم الملف اللي عاوزه يترفع قله صراحة») ----------
// Only the books that open from his own file and have none yet; a name leaves the list once its file is here. WT: which of the lists is shown
const BRG='bridges'; let WT='', BRH=1;
const seeBr=async()=>{ try{ BRH=!window.Bridges||await Bridges.has(); }catch(e){ BRH=1; } };
async function takeBr(f){ NOTE='جارٍ حفظ الكتاب…'; draw(); let k=-2; try{ k=await Bridges.take(f); }catch(e){} await seeBr(); NOTE=k<0?(k===-1?'هذا الملف ليس بصيغة PDF.':'تعذّرت قراءة الملف من الجهاز، فاختره مرة أخرى.'):'«'+esc(Bridges.NAME)+'» جاهزة'+(k?'':' للعرض الآن فقط، فمساحة الجهاز لا تكفي لحفظها')+'، وتجدها في تفسير الآية.'; draw(); }
const live=id=>{ const b=window.Bayoumi&&Bayoumi.get(id); return id!=='huffaz'&&!(b&&!b.live); }, groupOf=id=>{ const b=window.Bayoumi&&Bayoumi.get(id); return !b||b.live?'':b.g?'q':'b'; };
// the juz that no file of his holds: «الأجزاء ٥، و٧ إلى ٩»; the first three of the Huffaz open from the publisher's own page
function lack(id){ const A=[], R=[]; for(let j=id==='huffaz'?4:1;j<=30;j++) if(juzOf(id,j)<2) A.push(j); for(const j of A){ const x=R[R.length-1]; if(x&&x[1]===j-1) x[1]=j; else R.push([j,j]); }
  return !A.length?'':A.length===1?'الجزء '+AR(A[0]):A.length===2?'الجزآن '+AR(A[0])+' و'+AR(A[1]):'الأجزاء '+R.map(x=>AR(x[0])+(x[1]===x[0]?'':x[1]===x[0]+1?' و'+AR(x[1]):' إلى '+AR(x[1]))).join('، و'); }
function need(){ const G={'':[],b:[],q:[]}, V=new Map(); if(lack('huffaz')) G[''].push('huffaz'); if(!BRH) G[''].push(BRG);
  for(const b of BK.values()) if(!live(b.id)&&b.id!=='huffaz'&&!of(b.id).length){ const m=/^(.*)، (المجلد (?:الأول|الثاني))$/.exec(b.name), g=G[groupOf(b.id)], o=m&&V.get(m[1]); if(o) o.t=m[1]+'، المجلدان الأول والثاني'; else { const x={id:b.id,t:b.name}; g.push(x); if(m) V.set(m[1],x); } } return G; }
const needs=()=>{ const G=need(); return G[''].length+G.b.length+G.q.length; };
function wanted(){ const G=need(), N={'':'المطلوب أولًا',b:'ياسر بيومي',q:'القراءات'}, K=Object.keys(N).filter(k=>G[k].length); if(!K.length) return '<p>لا ينقصك ملف.</p>'; if(!K.includes(WT)) WT=K[0];
  let h=K.length<2?'':'<div class="mbr">'+K.map(k=>btn('wt',N[k]+(k?' ('+AR(G[k].length)+')':''),k,k===WT)).join('')+'</div>';
  if(WT) h+='<p>'+(WT==='b'?'الملفات المطلوبة من كتب ياسر بيومي:':'الملفات المطلوبة من كتب القراءات:')+'</p><div class="mbk wn">'+G[WT].map(x=>btn('for',esc(x.t),x.id)).join('')+'</div>';
  else for(const x of G['']) h+=x===BRG?'<div class="mbo"><p>اسم الكتاب:</p><b class="big">'+esc(Bridges.NAME)+'</b><p>وقد يُكتب اسم الملف هكذا:<br><bdi dir="ltr">Bridges Translation</bdi></p><div class="mbr">'+btn('for','اختر ملفه',BRG)+'</div></div>'
    :'<div class="mbo"><p>اسم الملف:</p><b class="big">مصحف الحفاظ</b><p>في ضبط وتوجيه فواصل الآي ومتشابه الألفاظ، لرمضان عيد مشاهرة، دار الحفاظ.</p><p>ينقصك <b>'+lack('huffaz')+'</b>، في ملف واحد أو ملفات متفرقة.</p><div class="mbr">'+btn('for','اختر ملفاته','huffaz',1)+'</div></div>';
  return h+'<p class="mbq">'+(WT?'اضغط اسم الكتاب لتختار ملفه، أو اختر الملفات كلها مرة واحدة. ':'')+'تُحفظ الملفات على جهازك وحده.</p><div class="mbr">'+btn('for','اختر الملفات كلها','')+'</div>'; }
function draw(){ if(!Z) return; const B=$('.mbB'); $('[data-a=back]').hidden=!(ED||/^[*>!]/.test(TAB))||!!W; if(ED&&!W) return edit(B); let h='';
  if(W){ B.innerHTML='<p>'+W.what+': '+AR(W.i)+' من '+AR(W.n)+'</p><div class="mbp"><i style="width:'+(100*(W.i-0.5)/W.n)+'%"></i></div><p class="mbq">أبقِ هذه الصفحة مفتوحة حتى ينتهي التعرّف على الملفات. تُحفظ الملفات على جهازك وحده.</p>'+(W.more?'<p class="mbw">'+by3(W.more,'لم يُضف الملف الذي اخترته الآن. اختره','لم يُضف الملفان اللذان اخترتهما الآن. اخترهما','لم تُضف الملفات التي اخترتها الآن. اخترها')+' بعد أن ينتهي.</p>':'')+'<div class="mbr">'+(W.halt?'<span class="mbq">يتوقف بعد هذا الملف…</span>':btn('stop','إيقاف'))+'</div>'; return; }
  if(LOST) h+='<p class="mbw">تعذّر فتح قائمة ملفاتك المحفوظة، وهي باقية على جهازك.</p><div class="mbr">'+btn('again','أعد المحاولة')+'</div>'; else if(BADS) h+='<p class="mbw">تعذّر حفظ قائمة الملفات، فقد يضيع آخر ما غيّرته بعد إغلاق البرنامج. أفرغ مساحة على الجهاز.</p><div class="mbr">'+btn('keep','أعد الحفظ')+'</div>'; if(NOTE) h+='<p class="mbq">'+NOTE+'</p>';
  if(/^[*>]/.test(TAB)){ const e=every(); if(e){ B.innerHTML=h+e; return; } TAB=''; }
  const all=L||[], U=all.filter(open_), T=books(); if(TAB==='!'||(!all.length&&!LASTR)){ B.innerHTML=h+wanted(); return; }
  const R=LASTR; if(R){ if(R.net) h+='<p class="mbw">تعذّر تحميل قارئ الملفات، ويحتاج إلى الإنترنت أول مرة. أعد اختيار الملفات.</p>'; if(R.full) h+='<p class="mbw">امتلأت مساحة الجهاز: '+cnt(R.full)+' للعرض الآن فقط، '+(R.full===1?'ولن يبقى':R.full===2?'ولن يبقيا':'ولن تبقى')+' بعد إغلاق البرنامج. أفرغ مساحة ثم أعد '+by3(R.full,'اختياره','اختيارهما','اختيارها')+'.</p>'; if(R.halt) h+='<p class="mbq">توقّف التعرّف وبقي '+cnt(R.halt)+'. أعد '+by3(R.halt,'اختياره','اختيارهما','اختيارها')+' متى شئت.</p>'; if(R.bad.length) h+='<p class="mbw">'+(R.bad.length===1?'ملف لم يُقرأ: ':cnt(R.bad.length)+(R.bad.length===2?' لم يُقرآ: ':' لم تُقرأ: '))+R.bad.slice(0,3).map(x=>'«'+fn(x[0])+'» ('+x[1]+')').join('، ')+(R.bad.length>3?'، وغيرها':'')+'.</p>'; if(R.again) h+='<p class="mbq">'+(R.again===1?'ملف واحد مكرر، فلم يُحفظ ثانية':R.again===2?'ملفان مكرران، فلم يُحفظا ثانية':cnt(R.again)+' مكررة، فلم تُحفظ ثانية')+'.</p>'; }
  if(!all.length){ B.innerHTML=h+wanted(); return; }
  if(T.length+(U.length?1:0)>1||U.length) h+='<div class="mbr">'+T.map(b=>btn('tab',esc(nm(b))+' ('+AR(of(b).filter(f=>!open_(f)).length)+')',b,TAB===b)).join('')+(U.length?btn('tab','تحتاج إليك ('+AR(U.length)+')','?',TAB==='?'):'')+'</div>'; if(TAB!=='?'&&!T.includes(TAB)) TAB=T[0]||(U.length?'?':'');
  if(TAB==='?'&&!U.length) TAB=T[0]||'';
  if(TAB==='?') h+=unknown(U); else if(TAB){ const F=of(TAB).filter(f=>!open_(f)), st=JZ.slice(0,30).map((_,i)=>juzOf(TAB,i+1)), no=st.filter(x=>x<2).length, X=F.filter(f=>f.off==null||first(f)>604);
    if(mus(TAB)) h+='<p>'+(no===0?'الأجزاء الثلاثون كاملة.':no===30&&!st.some(x=>x)?'لا أجزاء بعد.':[st.includes(2)?'الأخضر كامل عندك':'',st.includes(1)?'الأصفر بعضه'+(st.includes(2)?'':' عندك'):'',st.includes(0)?'المنقّط ينقصك':''].filter(Boolean).join('، و')+'.')+'</p><div class="mbg">'+st.map((x,i)=>'<button type="button" class="'+['no','half',''][x]+'" data-a="juz" data-v="'+(i+1)+'" aria-label="الجزء '+AR(i+1)+['، غير موجود، اضغط لإضافته','، ناقص',''][x]+'">'+AR(i+1)+'</button>').join('')+'</div>'; if(mus(TAB)&&!live(TAB)&&lack(TAB)) h+='<p>المطلوب من «'+esc(nm(TAB))+'»: <b>'+lack(TAB)+'</b>.'+(TAB==='huffaz'&&st.slice(0,3).some(x=>x<2)?' والأجزاء الثلاثة الأولى تُفتح من موقع الناشر.':'')+'</p>';
    if(X.length) h+='<div class="mbr">'+X.slice(0,6).map(f=>btn('ed',fn(f),f.k)).join('')+(X.length>6?'<span class="mbq">و'+cnt(X.length-6)+' غيرها</span>':'')+'</div>';
    const Q=F.filter(f=>f.by==='guess').length; if(Q) h+='<div class="mbr"><p class="mbw">'+(Q>1?'قُدِّرت صفحات بعض الملفات من أسمائها، فتأكّد منها.':'قُدِّرت صفحات أحد الملفات من اسمه، فتأكّد منها.')+'</p>'+btn('gs','تأكّد منها')+'</div>';
    if(BK.get(TAB).open) h+='<div class="mbr">'+btn('go','افتح '+esc(nm(TAB)),TAB,1)+'</div>'; }
  h+='<div class="mbr">'+btn('add','أضف ملفات')+(needs()?btn('need','أسماء ما ينقصك'):'')+(all.length?btn('every','كل الملفات')+'<span class="mbq">'+cnt(all.length)+'، '+gb(all.reduce((a,f)=>a+f.size,0))+'، على جهازك وحده</span>':'')+'</div>'; B.innerHTML=h; }
function groups(U){ const G=new Map(); for(const f of U) if(!f.book){ const k=gk(f), g=G.get(k)||[]; g.push(f); G.set(k,g); } return [...G].sort((a,b)=>b[1].length-a[1].length); }
function unknown(U){ const G=groups(U), P=U.filter(f=>f.book), C=[];   // one question at a time, so the sheet stands on one screen
  for(const [k,g] of G) C.push('<div class="mbo"><p>'+by3(g.length,'من أي كتاب هذا الملف؟','ملفان متشابهان، من أي كتاب؟',cnt(g.length)+' متشابهة، من أي كتاب؟')+'</p><p class="mbq mbn" style="font-weight:400">'+g.slice(0,2).map(f=>fn(f,44)).join('، ')+(g.length>2?'، …':'')+'</p><div class="mbr">'+TOP3.map(b=>btn('all',esc(nm(b)),b+'\n'+k)).join('')+btn('book?','كتاب آخر',k)+btn('ed','انظر',g[0].k)+btn('not',DELG===k?'اضغط ثانية للحذف':by3(g.length,'احذفه','احذفهما','احذفها')+' من البرنامج',k)+'</div></div>');
  for(let i=0;i<P.length;i+=8) C.push('<div class="mbo"><p>'+cnt(P.length)+' لم أعرف رقم '+by3(P.length,'صفحاته','صفحاتهما','صفحاتها')+':</p><div class="mbr">'+P.slice(i,i+8).map(f=>btn('ed',fn(f),f.k)).join('')+'</div></div>');
  GI=Math.max(0,Math.min(C.length-1,GI)); return C[GI]+nav('gi',GI,C.length); }
// one file: a page of it, its book, and the number printed on that page
const TOP3=['huffaz','Quran22s','Quran21s'];
function which(B){ B.innerHTML='<p>من أي كتاب؟</p><div class="mbk k3">'+[...BK.values()].map(b=>btn(ED.g?'all':'book',esc(b.short||b.name),b.id+(ED.g?'\n'+ED.g:''),ED.book===b.id)).join('')+'</div>'; }
function edit(B){ if(ED.ask) return which(B); const f=ED.f, q=f.off==null?0:pageOf(f,ED.i), v=ED.none===ED.i?'':ED.off!=null?ED.i-ED.off:q>=first(f)?q:''; ED.v=v>=1?v:0;
  B.innerHTML='<p class="mbn">'+fn(f,90)+'</p><p class="mbq">'+says(f)+(f.by==='guess'&&f.off!=null?'، تقديرًا من اسمه. تأكّد من الرقم.':'')+(NOW.has(f.k)?'، للعرض الآن فقط':'')+'</p><div class="mbc"><div class="mbt"></div><div class="mbx">'+(mus(ED.book)?'<p>رقم الصفحة المطبوع هنا:</p><div class="mbr"><input inputmode="numeric" maxlength="3" aria-label="رقم الصفحة المطبوع" value="'+(v>=1?AR(v):'')+'"></div>':'')+'<p class="mbq">ورقة '+AR(ED.i)+' من '+AR(f.n)+'</p><div class="mbr">'+btn('leaf','السابقة',-1)+btn('leaf','التالية',1)+'</div></div></div><div class="mbr"><span>الكتاب: <b>'+(esc(nm(ED.book))||'لم يُعرف')+'</b></span>'+btn('book?',ED.book?'تغييره':'اختره')+'</div><div class="mbr">'+btn('save','تثبيت',null,1)+btn('del',ED.sure?'اضغط ثانية للحذف':'حذف من البرنامج')+'</div>'+(ED.say?'<p class="mbw">'+ED.say+'</p>':'')+(NOTE?'<p class="mbq">'+NOTE+'</p>':'');
  const T=$('.mbt'), my=ED, i=ED.i; if(ED.c&&ED.ci===i){ T.append(ED.c); return; } T.innerHTML='<p class="mbq" style="padding:40% 8px 0;text-align:center">جارٍ فتح الصفحة…</p>'; render(f,i,700).then(c=>{ if(ED!==my||ED.i!==i) return; ED.c=c; ED.ci=i; const t=$('.mbt'); if(t) t.replaceChildren(c); }).catch(()=>{ const t=$('.mbt'); if(ED===my&&t) t.innerHTML='<p class="mbq" style="padding:40% 8px 0;text-align:center">تعذّر فتح الصفحة</p>'; }); }
const editF=(f,i)=>{ ED={f,i:Math.max(1,Math.min(f.n,i||Math.min(f.n,3))),book:f.book}; draw(); };
async function act(a,v){ if(!a) return; if(a==='x') return Z.close(); if(a==='stop') return W&&W.stop&&W.stop(); if(W) return; NOTE=''; if(a!=='not') DELG=''; if(ED&&a!=='del') ED.sure=0;
  const I=$('input[inputmode]'), num=()=>I?+latin(I.value).replace(/\D/g,''):0, hold=()=>{ const y=num(); if(y>=1&&y!==ED.v) ED.off=ED.i-y; };   // a number typed is kept on the way to another leaf or book
  if(a==='back'){ if(ED&&ED.ask&&ED.f) ED.ask=0; else if(ED) ED=null; else TAB=PRV; return draw(); } if(a==='book?'){ if(ED){ hold(); ED.ask=1; } else ED={ask:1,g:v}; return draw(); } if(a==='add') return pick(BK.has(TAB)?TAB:BK.has(FOR)?FOR:'');
  if(a==='wt'){ WT=v; return draw(); } if(a==='for') return pick(v); if(a==='need'){ PRV=TAB; TAB='!'; return draw(); }
  if(a==='again') return openSheet(FOR); if(a==='keep'){ await keep(); return draw(); } if(a==='every'){ PRV=TAB; TAB='*'; PGI=0; return draw(); } if(a==='pgi'){ PGI+=+v; return draw(); } if(a==='gi'){ GI+=+v; return draw(); }
  if(a==='gs'){ const f=of(TAB).find(f=>f.by==='guess'); if(f){ editF(f); ED.run=1; } return; } if(a==='opn'){ const f=L.find(x=>x.k===v); if(f){ LEAD.set(f.book,f.k); Z.close(); BK.get(f.book).open(); } return; } if(a==='tab'){ TAB=v; return draw(); }
  if(a==='go'){ if(!mus(v)&&of(v).length>1){ PRV=TAB; TAB='>'+v; PGI=0; return draw(); } Z.close(); const b=BK.get(v); return b.open(); }
  if(a==='juz'){ const p=JZ[v-1]; let h=null; for(let q=p;q<JZ[v]&&!h;q++) h=find(TAB,q); if(h) editF(h.f,h.i); else pick(TAB); return; }
  if(a==='ed'){ const f=L.find(x=>x.k===v); if(f) editF(f); return; }
  if(a==='all'){ const [id,k]=v.split('\n'); ED=null; for(const f of L) if(!f.book&&gk(f)===k){ f.book=id; if(!mus(id)){ f.off=null; f.by='whole'; f.juz=0; } } await keep(); if(!L.some(open_)) TAB=id; draw(); tell(); return; }
  if(a==='not'){ if(DELG!==v){ DELG=v; return draw(); } DELG=''; for(const f of L.filter(f=>!f.book&&gk(f)===v)) await drop(f); draw(); tell(); return; }   // another book: taken out of the program (his own file stays where it is)
  if(!ED) return; const f=ED.f;
  if(a==='leaf'){ const i=ED.i+(+v); if(i>=1&&i<=f.n){ hold(); ED.i=i; ED.say=''; ED.none=0; draw(); } return; } if(a==='book'){ ED.book=v; ED.ask=0; ED.say=''; return draw(); }
  if(a==='del'){ if(!ED.sure){ hold(); ED.sure=1; return draw(); } await drop(f); ED=null; draw(); tell(); return; }
  if(a==='save'){ if(!ED.book){ ED.say='اختر الكتاب أولًا.'; return draw(); } const y=num(), m=mus(ED.book), run=ED.run; if(m&&!(y>=1&&y<=TOP)&&ED.none!==ED.i){ ED.none=ED.i; ED.say='اكتب رقم هذه الصفحة، أو انتقل إلى صفحة مرقّمة. وإن خلا الملف من الأرقام فاضغط «تثبيت» ثانية.'; return draw(); }
    const as=f.off!=null&&f.book===ED.book&&y===ED.v&&ED.off==null; f.book=ED.book; kin(); let c=0; if(m&&y>=1&&y<=TOP){ if(!as){ f.off=ED.i-y; f.by='you'; } else if(f.by==='guess') f.by='you'; setJuz(f); if(f.by==='you') c=follow(f); } else { f.off=null; f.by=m?'extra':'whole'; f.juz=0; }   // (nothing changed: what was known of the file stays)
    if(c) NOTE='وعلى مثاله رُبط '+cnt(c)+' من الطبعة نفسها.'; await keep(); const nx=L.find(open_)||(run&&of(f.book).find(g=>g.by==='guess')); if(nx){ editF(nx); ED.run=run; } else { ED=null; if(TAB!=='*') TAB=f.book; draw(); } tell(); } }

// a tile in الإعدادات ← الكتب والعمل دون إنترنت
{ const t=setInterval(()=>{ const g=document.querySelector('#toolsD .tgrid'); if(!g) return; clearInterval(t); const b=document.createElement('button'); b.type='button'; b.id='mbBtn'; b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13h6"/></svg> ملفات كتبي'; b.onclick=()=>openSheet(); g.appendChild(b); },400); setTimeout(()=>clearInterval(t),30000); }

register({id:'huffaz',name:'مصحف الحفاظ',short:'الحفاظ',file:/حفاظ|(?:h|7)[ou]ff?a+[zdt]|مشاهره/,not:/دليل|ريحانه|هدايه|تذكر|تذكير|ايقاظ|افانين|تحفه|اتحاف|طبقات|مرشد|ارشاد|اعانه|الفاظ|(?:هديه|زاد|نزهه|بستان|كنز|عمده|عده|رفيق|معين|عون|روضه|غايه|كفايه|مفتاح|سلم|بغيه|حليه|منار|تراجم|معجم) (?:ال)?حفاظ|(?:^| )حفاظ (?:القران|كتاب|الحديث|السنه)|(?:^| )لل?حفاظ/,inner:['بالاسبقيه','بمالوف','بالتوازن','نوعالضابط','ضوابط','فواصل','داراالحفاظ','مشاهره','رمضانعيد'],open:()=>window.Huffaz.open()});
register({id:'Quran21s',name:'التبيان المفصل لمتشابهات القرآن',short:'التبيان المفصل',file:/(?:تبيان|t[eiy]b[eiy]+an).*(?:مفصل|m[ou]fas+al)|مفصل ل?لمتشابه/,say:['التبيانالمفصل'],open:()=>openAt('Quran21s','مصحف التبيان المفصل لمتشابهات القرآن')});
register({id:'Quran22s',name:'التبيان في متشابهات القرآن',short:'التبيان',file:/تبيان|teb[iy]+an|tib[iy]+an/,not:/مفصل|غريب|اقسام|m[ou]fas+al|تبيان (?:في(?! (?:ال)?متشابه)|ل(?!ل?متشابه)|(?:ال)?جامع)|نووي|عكبري|صابوني|طوسي|nawaw|adab|etiquette|bearer|carrier/,say:['التبيانفيمتشابهات'],open:()=>openAt('Quran22s','مصحف التبيان في متشابهات القرآن')});
if(/[?&]myfiles=1/.test(location.search)) addEventListener('load',()=>setTimeout(()=>openSheet(),600));   // a link straight to the sheet
// Bayoumi's books, by the words that bayoumi.js gives for each: every word stands in the file's name; two volumes are told apart by their number
if(window.Bayoumi){ const SH={'by-mawsua1':'موسوعة المتشابهات ١','by-mawsua2':'موسوعة المتشابهات ٢','by-fath':'الفتح الرباني','by-baqara':'متشابهات البقرة','by-wujuh':'الوجوه والنظائر','by-ijaz1':'الإعجاز اللغوي ١','by-ijaz2':'الإعجاز اللغوي ٢','by-1700':'١٧٠٠ آية','by-dalil':'دليل المشتاقين'};
  for(const b of Bayoumi.books){ const w=[b.w,b.w2].filter(Boolean).map(x=>tidy(x).split(' ')), vol=[/ثاني|(?:^|\D)0*2(?:\D|$)/,/اول|(?:^|\D)0*1(?:\D|$)/], o=BK.get(b.id), ph=tidy(b.t.split('،')[0]).replace(/[^\u0621-\u064A]+/g,'');
    const x={mus:!!b.mus,known:(b.known||[]),name:b.t,short:b.s||SH[b.id.slice(4)]||b.t.slice(0,24)};
    if(o){ Object.assign(o,{known:x.known}); continue; }
    register(Object.assign(x,{id:b.id,say:b.part||b.g?[]:[ph],file:s=>w.some(a=>a.every(k=>s.includes(k.replace(/_/g,' '))))&&(!b.part||(b.part===2?vol[0].test(s):!vol[0].test(s))),open:()=>b.mus?openAt(b.id,b.t):window.LibOpen(b.id,b.t,b.g||Bayoumi.title)})); }
  SUB.add(()=>Bayoumi.look()); }
// a mushaf opens at the ayah's page when the pages of one of his files are known (or he has none: the live copy); else his file opens as it is
function openAt(id,t){ return !of(id).length||of(id).some(f=>f.off!=null)?window.openTibyan(id):window.LibOpen(id,t,window.Bayoumi?Bayoumi.title:''); }
const LEAD=new Map(), lead=id=>{ const F=of(id); return F.find(f=>f.k===LEAD.get(id))||F.find(f=>f.off!=null)||F[0]; };   // LEAD: the file he chose of a book in several files
async function alias(k){ if(!L) await ready(); const f=lead(k.slice(2)); if(!f) return null; return k[0]==='o'?(f.off==null?null:{off:f.off-1}):blob(f); }
async function aliases(){ if(!L) await ready(); return [...new Set(L.map(f=>f.book).filter(b=>b&&b!=='huffaz'))].map(b=>'u:'+b); }
const API={register,placed:id=>of(id).some(f=>f.off!=null),alias,aliases,ready,find,last,count:id=>of(id).length,files:id=>mus(id)?[]:of(id).sort((a,b)=>a.name.localeCompare(b.name,'ar',{numeric:true})).map(f=>({k:f.k,name:f.name,size:f.size,on:f===lead(id)})),choose:(id,k)=>{ LEAD.set(id,k); },doc,canvas:async(id,p,w)=>{ await ready(); const h=find(id,p); return h?render(h.f,h.i,w):null; },open:openSheet,pick,take,on:f=>{ SUB.add(f); },_:{part,tidy,byName,look,get list(){ return L; },get Z(){ return Z; },draw:()=>draw(),store,drop,JZ,NOW}};
return API; })();
