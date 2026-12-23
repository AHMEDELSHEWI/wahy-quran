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
U1.forEach((w,i)=>{ ORD.push([w,i+1]); ORD.push([(i?w:'الحادي')+' عشر',i+11]); for(const t of ['العشرون','العشرين']) ORD.push([(i?w:'الحادي')+' و'+t,i+21]); });
ORD.push(['العاشر',10],['العشرون',20],['العشرين',20],['الثلاثون',30],['الثلاثين',30]); ORD.sort((a,b)=>b[0].length-a[0].length);
const NAMED=[[/(?:جزء|^) ?عم(?: |$)/,30],[/تبارك/,29],[/قد سمع/,28],[/الذاريات/,27],[/الاحقاف/,26]];
// what a file name says of its place: {juz, sure}, {from,to} or {extra}
function part(name){ let s=tidy(name).replace(/\.pdf$/,''); const copy=/\s*\(\d+\)\s*$/; if(/\d|جزء|ال/.test(s.replace(copy,''))) s=s.replace(copy,''); s=s.replace(/[–—]/g,'-').replace(/[_.,،()\[\]|+]+/g,' ').replace(/\s+/g,' ').trim(); let m;
  if(/مقدم|فهرس|ملحق|ملاحق|خاتم|دليل الاستخدام|تعريف/.test(s)&&!/جزء/.test(s)) return {extra:1};
  if((m=/(?:صفحه|صفحات|ص|من|pages?|pp?)\s*(\d{1,3})\s*(?:-|الي|ل|حتي|to)\s*(?:صفحه|ص)?\s*(\d{1,3})(?!\d)/.exec(s))&&+m[2]>+m[1]&&!/جزء|juz/.test(s)) return {from:+m[1],to:+m[2]};
  if((m=/(?:جزء|juz'?z?|para|part|(?:^|\s)ج)\s*-?\s*(\d{1,2})(?!\d)/.exec(s))&&+m[1]>=1&&+m[1]<=30) return {juz:+m[1],sure:1};
  const jz=/جزء|juz/.test(s); if(jz||!/مجلد|طبعه|كتاب/.test(s)) for(const [w,n] of ORD){ const at=s.indexOf(w); if(at>=0&&!/[\u0621-\u064A]/.test(s[at+w.length]||'')&&!/[\u0621-\u064A]/.test(s[at-1]||'')) return {juz:n,sure:jz?1:0}; }
  for(const [r,n] of NAMED) if(r.test(s)) return {juz:n,sure:0};
  const N=s.match(/\d+/g)||[]; if(N.length===1&&+N[0]>=1&&+N[0]<=30) return {juz:+N[0],sure:0}; return {}; }

// ---------- the books ----------
const BK=new Map(); function register(b){ BK.set(b.id,Object.assign({pages:604,inner:[],say:[],known:[],mus:true},b)); if(Z&&Z.open) draw(); }
const byName=name=>{ const s=tidy(name).replace(/[_.\-]+/g,' '); for(const b of BK.values()) if(b.file&&(b.file.test?b.file.test(s):b.file(s))&&!(b.not&&b.not.test(s))) return b.id; return ''; };
const byText=(txt,title)=>{ const t=byName(title||''); if(t) return t; const a=tidy(txt).replace(/[^\u0621-\u064Aa-z]+/g,''), r=[...a].reverse().join(''); let best='', top=2; for(const b of BK.values()){ const k=b.inner.filter(w=>a.includes(w)||r.includes(w)).length; if(k>top){ top=k; best=b.id; } } if(!best) for(const b of BK.values()) if(b.say.some(w=>a.includes(w)||r.includes(w))) return b.id; return best; };
const mus=id=>{ const b=BK.get(id); return !b||b.mus; }, gk=f=>f.n<=40?f.key:f.k;   // files of one printing are asked about together, whole books one by one

// ---------- pdf.js: one worker for all the files ----------
const PJ='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/'+(Promise.withResolvers&&URL.parse?'':'legacy/')+'build/';   // (an older Android engine gets the build made for it)
 let ENG=null;
const eng=()=>ENG||(ENG=(async()=>{ const pj=await import(PJ+'pdf.min.mjs'), code=await (await fetch(PJ+'pdf.worker.min.mjs')).text(), worker=new pj.PDFWorker({port:new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})),{type:'module'})}); return {pj,worker}; })().catch(e=>{ ENG=null; throw e; }));
async function pdf(blob){ const {pj,worker}=await eng(); let no; const bad=new Promise((_,r)=>no=r), T=new pj.PDFDataRangeTransport(blob.size,null); T.requestDataRange=(b,e)=>{ blob.slice(b,e).arrayBuffer().then(x=>T.onDataRange(b,new Uint8Array(x))).catch(no); };
  const t=pj.getDocument({range:T,length:blob.size,rangeChunkSize:1<<19,disableAutoFetch:true,disableStream:true,isEvalSupported:false,worker}); try{ return await Promise.race([t.promise,bad]); }catch(e){ t.destroy().catch(()=>{}); throw e; } }
const shut=q=>q.then(d=>d.loadingTask.destroy()).catch(()=>{});
const NOW=new Map(), DOCS=new Map();   // NOW: files that could not be kept, shown until the program closes; DOCS: the last few open
const blob=async f=>NOW.get(f.k)||lib().get(FK+f.k);
function doc(f){ let q=DOCS.get(f.k); if(q) DOCS.delete(f.k); else { q=blob(f).then(b=>{ if(!b) throw new Error('gone'); return pdf(b); }); q.catch(()=>{ if(DOCS.get(f.k)===q) DOCS.delete(f.k); }); } DOCS.set(f.k,q); while(DOCS.size>4){ const k=DOCS.keys().next().value, o=DOCS.get(k); DOCS.delete(k); shut(o); } return q; }
let line=Promise.resolve();
function render(f,i,w){ const q=line.catch(()=>{}).then(async()=>{ const g=await (await doc(f)).getPage(i), v=g.getViewport({scale:1}), vp=g.getViewport({scale:Math.min(w/v.width,Math.sqrt(16e6/(v.width*v.height)))}), c=document.createElement('canvas'); c.width=Math.round(vp.width); c.height=Math.round(vp.height); await g.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise; return c; }); line=q; return q; }

// ---------- the list ----------
let L=null, RD=null; const SUB=new Set(), tell=()=>SUB.forEach(f=>{ try{ f(); }catch(e){} });
const ready=()=>RD||(RD=lib().get(LIST).then(x=>{ L=x||[]; const old='h:huffaz'; return lib().get(old).then(async o=>{ if(o&&o.files){ for(const f of o.files) try{ await store({name:f.name,size:f.size,n:f.n,book:'huffaz',off:f.off,by:'you',key:''},f.blob); }catch(e){} await lib().del(old); } }).catch(()=>{}); }));
const save=()=>lib().put(LIST,L.filter(f=>!NOW.has(f.k)));
const first=f=>f.off==null?null:Math.max(1,1-f.off), end=f=>f.off==null?null:f.n-f.off;
const of=id=>(L||[]).filter(f=>f.book===id);
function find(id,p){ let b=null; for(const f of of(id)) if(f.off!=null&&p>=first(f)&&p<=end(f)){ const s=f.size/f.n; if(!b||(f.juz&&!b.f.juz&&p>=JZ[f.juz-1]&&p<JZ[f.juz])||(!!f.juz===!!b.f.juz&&s>b.f.size/b.f.n)) b={f,i:p+f.off}; } return b; }
const last=id=>of(id).reduce((m,f)=>f.off==null||end(f)>TOP?m:Math.max(m,end(f)),(BK.get(id)||{pages:604}).pages);
async function store(f,b){ f.k=Date.now().toString(36)+Math.random().toString(36).slice(2,7); let ok=1; try{ await lib().put(FK+f.k,b); }catch(e){ ok=0; NOW.set(f.k,b); } L.push(f); if(ok) try{ await save(); }catch(e){} return ok; }
async function drop(f){ L=L.filter(x=>x!==f); NOW.delete(f.k); const q=DOCS.get(f.k); if(q){ DOCS.delete(f.k); shut(q); } await lib().del(FK+f.k).catch(()=>{}); await save().catch(()=>{}); }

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
    const start=P.juz?JZ[P.juz-1]:P.from||0, len=P.juz?JZ[P.juz]-JZ[P.juz-1]:P.from?P.to-P.from+1:0; let near=null; if(start) for(const [o,c] of rank) if(o>=1-start&&o<=9-start&&c>=Math.max(2,seen*0.5)){ near=o; break; }
    if(near!=null){ f.off=near; f.by='inside'; } else if(won!=null&&(!P.sure||A[1]>=Math.max(4,seen*0.8))){ f.off=won; f.by='inside'; }
    else if(start&&(P.sure||P.from)||start&&!txt&&N>=len&&N<=len+8){ const pre=N-len; f.off=1-start+(pre>0&&pre<=8?pre:0); f.by=pre===0?'count':'guess'; }
    if(f.off!=null){ const a=first(f), m=a+(end(f)-a)/2; if(N<=40&&m<605) f.juz=JZ.findIndex((x,j)=>m>=x&&m<JZ[j+1])+1; } else if(P.extra) f.by='extra'; return f; }
  finally{ d.loadingTask.destroy().catch(()=>{}); } }
// files of one printing look alike (the page's size and the maker): those whose own text names no book follow the ones that do, when all of these agree
function kin(){ const K=new Map(); for(const f of L) if(f.book&&f.n<=40){ const s=K.get(f.key)||new Set(); s.add(f.book); K.set(f.key,s); } for(const f of L) if(!f.book&&f.n<=40){ const s=K.get(f.key); if(s&&s.size===1) f.book=[...s][0]; } }
const same=(a,b)=>a.book&&a.book===b.book&&a.off!=null&&b.off!=null&&first(a)===first(b)&&end(a)===end(b);

let W=null;   // the work in hand: {i,n,what}
async function take(files,id){ if(W||!files.length) return null; const X=[...files], R={got:0,again:0,bad:[],full:0,left:[]}; W={i:0,n:X.length,what:'أتعرّف على الملفات'}; TAB=''; ED=null; sheet(); try{ await ready(); }catch(e){}
  try{ if(navigator.storage&&navigator.storage.persist) await navigator.storage.persist(); }catch(e){}
  for(const x of X){ W.i++; draw(); try{ if(!/%PDF/.test(await x.slice(0,1024).text())){ R.bad.push([x.name,'ليس ملف PDF']); continue; } if(L.some(f=>f.name===x.name&&f.size===x.size)){ R.again++; continue; }
      const f=await look(x.name,x); if(!f.book&&X.length===1&&id&&f.off!=null) f.book=id; const tw=L.find(g=>g.size===f.size&&g.n===f.n&&g.off===f.off&&g.key===f.key&&g.off!=null); if(tw){ R.again++; continue; }
      if(!(await store(f,x))) R.full++; R.got++; }
    catch(e){ API.err=String(e&&e.stack||e); if(!ENG){ R.net=1; R.left.push(x.name); if(R.left.length>1) break; continue; } R.bad.push([x.name,/assword/.test(String(e&&e.name))?'محميّ بكلمة مرور':'تعذّرت قراءته']); } }
  kin(); await save().catch(()=>{}); W=null; LASTR=R; TAB=!L.length?'':L.some(open_)?'?':id&&of(id).length?id:books()[0]||''; draw(); tell(); return R; }
const open_=f=>!f.book||(f.off==null&&f.by!=='extra'&&f.by!=='whole');   // still waits for his word

// ---------- the sheet ----------
let Z=null, TAB='', ED=null, LASTR=null, URLF=null;
const books=()=>[...BK.keys()].filter(b=>of(b).some(f=>!open_(f)));
function css(){ const s=document.createElement('style'); s.id='mbCss'; s.textContent='#mbZ{direction:rtl;font-size:16px}#mbZ:focus{outline:none}#mbZ [hidden]{display:none!important}#mbZ .mbB{flex:1;min-height:0;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:10px}#mbZ .mbB>*{flex:none}'
  +'#mbZ button.mb{font:inherit;font-size:16px;min-height:42px;padding:4px 14px;border:1px solid #b9c9bd;border-radius:12px;background:#fff;color:#1d6b3a;cursor:pointer}#mbZ button.mb.on{background:#1d6b3a;color:#fff;border-color:#1d6b3a}#mbZ button.mb:disabled{opacity:.4}#mbZ .mbr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#mbZ p{margin:0;line-height:1.7}#mbZ .mbq{color:#5d6b64;font-size:15px}#mbZ .mbw{color:#9a3412}'
  +'#mbZ .mbg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#mbZ .mbg button{font:inherit;font-size:19px;height:50px;padding:0;border-radius:11px;border:1px solid #9fc3ab;background:#e6f3ea;color:#14532d;cursor:pointer}#mbZ .mbg button.no{background:#fff;border:1px dashed #c8d2cb;color:#9aa69e}#mbZ .mbg button.half{background:#fff7e0;border-color:#e0c36a;color:#7a5b00}'
  +'#mbZ .mbk{display:grid;grid-template-columns:1fr 1fr;gap:7px}#mbZ .mbp{height:9px;border-radius:9px;background:#e3ebe5;overflow:hidden}#mbZ .mbp i{display:block;height:100%;background:#1d6b3a}#mbZ .mbc{display:flex;gap:12px;align-items:flex-start}#mbZ .mbt{flex:none;width:44%;border:1px solid #d5dfd8;border-radius:8px;min-height:200px;background:#fff;overflow:hidden}#mbZ .mbt canvas{display:block;width:100%;height:auto}#mbZ .mbx{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}#mbZ .mbn{overflow-wrap:anywhere;font-weight:600;line-height:1.5}#mbZ input[inputmode]{font:inherit;font-size:19px;width:84px;height:42px;text-align:center;border:1px solid #b9c9bd;border-radius:11px;background:#fff;color:#1d3b28}'
  +'#mbZ .mbo{border:1px solid #d5dfd8;border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:8px}'; document.head.append(s); }
function build(){ if(Z) return; css(); Z=document.createElement('dialog'); Z.id='mbZ'; Z.className='ptW'; Z.tabIndex=-1; Z.setAttribute('aria-label','ملفات كتبي');
  Z.innerHTML='<div class="ptT"><button type="button" class="mb" data-a="back" hidden>رجوع</button><b>ملفات كتبي</b><button type="button" class="ptx" data-a="x" aria-label="إغلاق">✕</button></div><div class="mbB"></div><input type="file" accept="application/pdf,.pdf" multiple hidden>'; document.body.append(Z);
  Z.addEventListener('cancel',e=>{ if(ED&&!W){ e.preventDefault(); act('back'); } }); Z.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button'); if(b) act(b.dataset.a,b.dataset.v); });
  Z.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter'&&e.target.tagName==='INPUT'&&ED){ e.preventDefault(); act('save'); } }); Z.querySelector('input[type=file]').addEventListener('change',e=>{ const x=[...e.target.files]; e.target.value=''; if(x.length) take(x,FOR); }); }
let FOR='';
function sheet(){ build(); if(!Z.open){ try{ Z.showModal(); }catch(e){ Z.setAttribute('open',''); } Z.classList.remove('tdrop'); Z.focus({preventScroll:true}); } draw(); }
function pick(id){ build(); FOR=id||''; Z.querySelector('input[type=file]').click(); }
async function openSheet(id){ build(); FOR=id||''; ED=null; LASTR=null; await ready().catch(()=>{ L=L||[]; }); TAB=id&&of(id).length?id:books()[0]||(L.length?'?':''); sheet(); }
const gb=n=>n>=1e9?AR((n/1e9).toFixed(1)).replace('.','٫')+' غيغا':AR(Math.max(1,Math.round(n/1e6)))+' ميغا';
const cnt=n=>n===1?'ملف واحد':n===2?'ملفان':n<=10?AR(n)+' ملفات':AR(n)+' ملفًا';
const btn=(a,t,v,on)=>'<button type="button" class="mb'+(on?' on':'')+'" data-a="'+a+'"'+(v!=null?' data-v="'+esc(v)+'"':'')+'>'+t+'</button>';
const fn=(f,k)=>'<bdi>'+esc((f.name||f).replace(/\.pdf$/i,'').slice(0,k||28))+'</bdi>';
const nm=b=>{ const x=BK.get(b); return x?x.short||x.name:''; };
const juzOf=(id,j)=>{ let h=0; const a=JZ[j-1], b=JZ[j]; for(let p=a;p<b;p++) if(find(id,p)) h++; return h===b-a?2:h?1:0; };
const says=f=>f.off==null?(f.by==='extra'||f.by==='whole'?'بلا ربط بصفحات المصحف':'لم تُعرف صفحاته'):'الصفحات '+AR(first(f))+' إلى '+AR(end(f));
function draw(){ if(!Z) return; const B=$('.mbB'); $('[data-a=back]').hidden=!ED||!!W; if(ED&&!W) return edit(B); let h='';
  if(W){ B.innerHTML='<p>'+W.what+': '+AR(W.i)+' من '+AR(W.n)+'</p><div class="mbp"><i style="width:'+(100*(W.i-0.5)/W.n)+'%"></i></div><p class="mbq">أبقِ هذه الصفحة مفتوحة حتى ينتهي. تُحفظ الملفات على جهازك وحده.</p>'; return; }
  const all=L||[], U=all.filter(open_), T=books(); if(!all.length&&!LASTR){ B.innerHTML='<p>اختر ملفات PDF كلها مرة واحدة، فيتعرّف البرنامج على كتاب كل ملف وصفحاته، ويفتح الأجزاء المتفرقة كتابًا واحدًا.</p><p class="mbq">تُحفظ الملفات على جهازك وحده.</p><div class="mbr">'+btn('add','اختر الملفات')+'</div>'; return; }
  const R=LASTR; if(R){ if(R.net) h+='<p class="mbw">تعذّر تحميل قارئ الملفات، ويحتاج إلى الإنترنت أول مرة. أعد اختيار الملفات.</p>'; if(R.full) h+='<p class="mbw">امتلأت مساحة الجهاز: '+cnt(R.full)+' للعرض الآن فقط، '+(R.full===1?'ولن يبقى':R.full===2?'ولن يبقيا':'ولن تبقى')+' بعد إغلاق البرنامج.</p>'; if(R.bad.length) h+='<p class="mbw">'+(R.bad.length===1?'ملف لم يُقرأ: ':cnt(R.bad.length)+(R.bad.length===2?' لم يُقرآ: ':' لم تُقرأ: '))+R.bad.slice(0,3).map(x=>'«'+fn(x[0])+'» ('+x[1]+')').join('، ')+(R.bad.length>3?'، وغيرها':'')+'.</p>'; if(R.again) h+='<p class="mbq">'+(R.again===1?'ملف واحد مكرر، فلم يُحفظ ثانية':R.again===2?'ملفان مكرران، فلم يُحفظا ثانية':cnt(R.again)+' مكررة، فلم تُحفظ ثانية')+'.</p>'; }
  if(T.length+(U.length?1:0)>1||U.length) h+='<div class="mbr">'+T.map(b=>btn('tab',esc(nm(b))+' ('+AR(of(b).filter(f=>!open_(f)).length)+')',b,TAB===b)).join('')+(U.length?btn('tab','تحتاج إليك ('+AR(U.length)+')','?',TAB==='?'):'')+'</div>'; if(TAB!=='?'&&!T.includes(TAB)) TAB=T[0]||(U.length?'?':'');
  if(TAB==='?'&&!U.length) TAB=T[0]||'';
  if(TAB==='?') h+=unknown(U); else if(TAB){ const F=of(TAB).filter(f=>!open_(f)), st=JZ.slice(0,30).map((_,i)=>juzOf(TAB,i+1)), no=st.filter(x=>x<2).length, X=F.filter(f=>f.off==null||first(f)>604);
    if(mus(TAB)) h+='<p>'+(no===0?'الأجزاء الثلاثون كاملة.':no===30&&!st.some(x=>x)?'لا أجزاء بعد.':'الأخضر عندك، والمنقّط ينقصك.')+'</p><div class="mbg">'+st.map((x,i)=>'<button type="button" class="'+['no','half',''][x]+'" data-a="juz" data-v="'+(i+1)+'" aria-label="الجزء '+AR(i+1)+['، غير موجود','، ناقص',''][x]+'">'+AR(i+1)+'</button>').join('')+'</div>';
    if(X.length) h+='<div class="mbr">'+X.slice(0,6).map(f=>btn('ed',fn(f),f.k)).join('')+(X.length>6?'<span class="mbq">و'+cnt(X.length-6)+' غيرها</span>':'')+'</div>';
    if(BK.get(TAB).open) h+='<div class="mbr">'+btn('go','افتح '+esc(nm(TAB)),TAB,1)+'</div>'; }
  h+='<div class="mbr">'+btn('add','أضف ملفات')+(all.length?'<span class="mbq">'+cnt(all.length)+'، '+gb(all.reduce((a,f)=>a+f.size,0))+'، على جهازك وحده</span>':'')+'</div>'; B.innerHTML=h; }
function groups(U){ const G=new Map(); for(const f of U) if(!f.book){ const k=gk(f), g=G.get(k)||[]; g.push(f); G.set(k,g); } return [...G].sort((a,b)=>b[1].length-a[1].length); }
function unknown(U){ const G=groups(U), P=U.filter(f=>f.book); let h='';
  for(const [k,g] of G.slice(0,3)) h+='<div class="mbo"><p>'+(g.length>1?cnt(g.length)+' متشابهة، من أي كتاب؟':'من أي كتاب هذا الملف؟')+'</p><p class="mbq mbn" style="font-weight:400">'+g.slice(0,2).map(f=>fn(f,44)).join('، ')+(g.length>2?'، …':'')+'</p><div class="mbr">'+TOP3.map(b=>btn('all',esc(nm(b)),b+'\n'+k)).join('')+btn('book?','كتاب آخر',k)+btn('ed','انظر',g[0].k)+btn('not',g.length>1?'ليست منها':'ليس منها',k)+'</div></div>';
  if(G.length>3) h+='<p class="mbq">وبعدها '+cnt(G.slice(3).reduce((a,x)=>a+x[1].length,0))+' غيرها.</p>';
  if(P.length) h+='<div class="mbo"><p>'+cnt(P.length)+' لم أعرف رقم '+(P.length===1?'صفحاته':'صفحاتها')+':</p><div class="mbr">'+P.slice(0,6).map(f=>btn('ed',fn(f),f.k)).join('')+'</div></div>'; return h; }
// one file: a page of it, its book, and the number printed on that page
const TOP3=['huffaz','Quran22s','Quran21s'];
function which(B){ B.innerHTML='<p>من أي كتاب؟</p><div class="mbk">'+[...BK.values()].map(b=>btn(ED.g?'all':'book',esc(b.short||b.name),b.id+(ED.g?'\n'+ED.g:''),ED.book===b.id)).join('')+'</div>'; }
function edit(B){ if(ED.ask) return which(B); const f=ED.f; const v=f.off==null?'':ED.i-f.off;
  B.innerHTML='<p class="mbn">'+fn(f,90)+'</p><p class="mbq">'+says(f)+(f.by==='guess'&&f.off!=null?'، تقديرًا من اسمه. تأكّد من الرقم.':'')+(NOW.has(f.k)?'، للعرض الآن فقط':'')+'</p><div class="mbc"><div class="mbt"></div><div class="mbx"><p>رقم الصفحة المطبوع هنا:</p><div class="mbr"><input inputmode="numeric" maxlength="3" aria-label="رقم الصفحة المطبوع" value="'+(v>=1?AR(v):'')+'"></div><p class="mbq">ورقة '+AR(ED.i)+' من '+AR(f.n)+'</p><div class="mbr">'+btn('leaf','السابقة',-1)+btn('leaf','التالية',1)+'</div></div></div><div class="mbr"><span>الكتاب: <b>'+(esc(nm(ED.book))||'لم يُعرف')+'</b></span>'+btn('book?',ED.book?'تغييره':'اختره')+'</div><div class="mbr">'+btn('save','تثبيت',null,1)+btn('del',ED.sure?'اضغط ثانية للحذف':'حذف من البرنامج')+'</div>'+(ED.say?'<p class="mbw">'+ED.say+'</p>':'');
  const T=$('.mbt'), my=ED, i=ED.i; if(ED.c&&ED.ci===i){ T.append(ED.c); return; } T.innerHTML='<p class="mbq" style="padding:40% 8px 0;text-align:center">جارٍ فتح الصفحة…</p>'; render(f,i,700).then(c=>{ if(ED!==my||ED.i!==i) return; ED.c=c; ED.ci=i; const t=$('.mbt'); if(t) t.replaceChildren(c); }).catch(()=>{ const t=$('.mbt'); if(ED===my&&t) t.innerHTML='<p class="mbq" style="padding:40% 8px 0;text-align:center">تعذّر فتح الصفحة</p>'; }); }
const editF=(f,i)=>{ ED={f,i:Math.max(1,Math.min(f.n,i||Math.min(f.n,3))),book:f.book}; draw(); };
async function act(a,v){ if(!a) return; if(a==='x') return Z.close(); if(W) return;
  if(a==='back'){ if(ED&&ED.ask&&ED.f) ED.ask=0; else ED=null; return draw(); } if(a==='book?'){ if(ED){ ED.keep=$('input[inputmode]').value; ED.ask=1; } else ED={ask:1,g:v}; return draw(); } if(a==='add') return pick(TAB!=='?'?TAB:FOR); if(a==='tab'){ TAB=v; return draw(); }
  if(a==='go'){ Z.close(); const b=BK.get(v); return b.open(); }
  if(a==='juz'){ const p=JZ[v-1]; let h=null; for(let q=p;q<JZ[v]&&!h;q++) h=find(TAB,q); if(h) editF(h.f,h.i); return; }
  if(a==='ed'){ const f=L.find(x=>x.k===v); if(f) editF(f); return; }
  if(a==='all'){ const [id,k]=v.split('\n'); ED=null; for(const f of L) if(!f.book&&gk(f)===k){ f.book=id; if(!mus(id)){ f.off=null; f.by='whole'; f.juz=0; } } await save().catch(()=>{}); if(!L.some(open_)) TAB=id; draw(); tell(); return; }
  if(a==='not'){ for(const f of L.filter(f=>!f.book&&gk(f)===v)) await drop(f); draw(); tell(); return; }   // another book: taken out of the program (his own file stays where it is)
  if(!ED) return; const f=ED.f, I=$('input[inputmode]'), num=()=>+latin(I.value).replace(/\D/g,'');
  if(a==='leaf'){ const i=ED.i+(+v); if(i>=1&&i<=f.n){ ED.i=i; ED.say=''; draw(); } return; } if(a==='book'){ ED.book=v; ED.ask=0; draw(); $('input[inputmode]').value=ED.keep||''; return; }
  if(a==='del'){ if(!ED.sure){ ED.sure=1; return draw(); } await drop(f); ED=null; draw(); tell(); return; }
  if(a==='save'){ if(!ED.book){ ED.say='اختر الكتاب أولًا.'; return draw(); } const y=num(); f.book=ED.book; if(y>=1&&y<=TOP&&mus(f.book)){ f.off=ED.i-y; f.by='you'; const m=first(f)+(end(f)-first(f))/2; f.juz=f.n<=40&&m<605?JZ.findIndex((x,j)=>m>=x&&m<JZ[j+1])+1:0; } else { f.off=null; f.by=mus(f.book)?'extra':'whole'; f.juz=0; }
    await save().catch(()=>{}); const nx=L.find(open_); if(nx) editF(nx); else { ED=null; TAB=f.book; draw(); } tell(); } }

// a tile in الإعدادات ← الكتب والعمل دون إنترنت
{ const t=setInterval(()=>{ const g=document.querySelector('#toolsD .tgrid'); if(!g) return; clearInterval(t); const b=document.createElement('button'); b.type='button'; b.id='mbBtn'; b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13h6"/></svg> ملفات كتبي'; b.onclick=()=>openSheet(); g.appendChild(b); },400); setTimeout(()=>clearInterval(t),30000); }

register({id:'huffaz',name:'مصحف الحفاظ',short:'الحفاظ',file:/حفاظ|huff?a+[zdt]|hofa+[zdt]|daral7ofaz|مشاهره/,not:/دليل|ريحانه|هدايه/,inner:['بالاسبقيه','بمالوف','بالتوازن','نوعالضابط','ضوابط','فواصل','داراالحفاظ','مشاهره','رمضانعيد'],open:()=>window.Huffaz.open()});
register({id:'Quran21s',name:'التبيان المفصل لمتشابهات القرآن',short:'التبيان المفصل',file:/مفصل|mofas+al|mufas+al/,say:['التبيانالمفصل'],open:()=>window.openTibyan('Quran21s')});
register({id:'Quran22s',name:'التبيان في متشابهات القرآن',short:'التبيان',file:/تبيان|teb[iy]+an|tib[iy]+an/,not:/مفصل|غريب|اقسام|mofas+al|mufas+al/,say:['التبيانفيمتشابهات'],open:()=>window.openTibyan('Quran22s')});
if(/[?&]myfiles=1/.test(location.search)) addEventListener('load',()=>setTimeout(()=>openSheet(),600));   // a link straight to the sheet
// Bayoumi's books, by the words that bayoumi.js gives for each: every word stands in the file's name; two volumes are told apart by their number
if(window.Bayoumi){ const SH={'by-mawsua1':'موسوعة المتشابهات ١','by-mawsua2':'موسوعة المتشابهات ٢','by-fath':'الفتح الرباني','by-baqara':'متشابهات البقرة','by-wujuh':'الوجوه والنظائر','by-ijaz1':'الإعجاز اللغوي ١','by-ijaz2':'الإعجاز اللغوي ٢','by-1700':'١٧٠٠ آية','by-dalil':'دليل المشتاقين'};
  for(const b of Bayoumi.books){ const w=[b.w,b.w2].filter(Boolean).map(x=>tidy(x).split(' ')), vol=[/ثاني|(?:^|\D)2(?:\D|$)/,/اول|(?:^|\D)1(?:\D|$)/], o=BK.get(b.id), ph=tidy(b.t.split('،')[0]).replace(/[^\u0621-\u064A]+/g,'');
    const x={mus:!!b.mus,known:(b.known||[]),name:b.t,short:b.s||SH[b.id.slice(4)]||b.t.slice(0,24)};
    if(o){ Object.assign(o,{known:x.known}); continue; }
    register(Object.assign(x,{id:b.id,say:b.part?[]:[ph],file:s=>w.some(a=>a.every(k=>s.includes(k)))&&(!b.part||(b.part===2?vol[0].test(s):!vol[0].test(s))),open:()=>b.mus?window.openTibyan(b.id):window.LibOpen(b.id,b.t,Bayoumi.title)})); }
  SUB.add(()=>Bayoumi.look()); }
const lead=id=>{ const F=of(id); return F.find(f=>f.off!=null)||F[0]; };
async function alias(k){ if(!L) await ready(); const f=lead(k.slice(2)); if(!f) return null; return k[0]==='o'?(f.off==null?null:{off:f.off-1}):blob(f); }
async function aliases(){ if(!L) await ready(); return [...new Set(L.map(f=>f.book).filter(b=>b&&b!=='huffaz'))].map(b=>'u:'+b); }
const API={register,placed:id=>of(id).some(f=>f.off!=null),alias,aliases,ready,find,last,count:id=>of(id).length,doc,canvas:async(id,p,w)=>{ await ready(); const h=find(id,p); return h?render(h.f,h.i,w):null; },open:openSheet,pick,take,on:f=>{ SUB.add(f); },_:{part,tidy,byName,look,get list(){ return L; },get Z(){ return Z; },draw:()=>draw(),store,drop,JZ,NOW}};
return API; })();
