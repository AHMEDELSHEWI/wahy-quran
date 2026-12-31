/* «المكتبة الوقفية» (his ask Dec 22 2026: «وجودة الكتب عالية جدا، وأضف كتب الوقفية pdf»): the Quran books of waqfeya.net, by subject, with a
   search by title, author, editor or publisher. Nothing is copied here: the library keeps its scans on the Internet Archive, so each book
   opens from there in the book window of index.html (LibOpen), and the Android app saves the original PDF of what he opens, volume by volume.
   data/waqf.json: g = subjects [name]; b = books [subject, archive item, title, author, editor, publisher and year, volumes, size in MB,
   files]; files (only where the item's own names say nothing, or the item holds other books too) = [only these, [[name, label], …]].
   His rule Dec 21: every list whole on one screen, no scrolling: the subjects are one screen, and a long list comes in pages. */
window.Waqf=(()=>{ const LIB=window.MusahhihLib||null, KEEP='mus.wq', SRC='كتب المكتبة الوقفية';
const AR=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]), esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nz=t=>String(t||'').replace(/[\u064B-\u0652\u0640\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase().replace(/[^\u0621-\u064Aa-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const SZ=b=>b>=1073741824?AR((b/1073741824).toFixed(1)).replace('.','٫')+' غيغابايت':AR(Math.max(1,Math.round(b/1048576)))+' ميغابايت';
// what he has opened in the Android app, so it is found again without internet and listed in «الحفظ على الجهاز»
const kept0=()=>{ try{ return JSON.parse(localStorage.getItem(KEEP))||{}; }catch(e){ return {}; } };
const kept=()=>Object.entries(kept0()).map(([id,v])=>({id,n:v[2],g:SRC}));
const put=(LD,item,f)=>{ const L=LD[item]||(LD[item]=[]); if(!L.some(x=>x[0]===f[0])) L.push(f); };
const feed=LD=>{ if(LD) for(const [id,v] of Object.entries(kept0())) put(LD,id.split('/')[0],v.slice(0,2).concat(key(id,v[1]))); return LD; };
const key=(id,z)=>{ let h=5381; for(const c of id) h=(h*33^c.charCodeAt(0))>>>0; const w='w'+z+'-'+h.toString(36); if(LIB&&/^(fpquran-gami-uolom|00463-pdf-14)\//.test(id)) try{ const f='f'+z, o=JSON.parse(LIB.status(JSON.stringify([w,f]))), ok=k=>o[k]&&o[k].s==='done'; if(ok(f)&&!ok(w)) return f; }catch(e){} return w; };   // the two books the library holds too are one file on the phone   // two books of one size never share a saved file
let D=null; const data=async()=>{ if(!D){ D=await (await fetch('data/waqf.json?v=10')).json(); D.b.forEach((b,i)=>{ b.i=i; b.q=' '+nz([b[2],b[3],b[4],b[5]].join(' ')); }); } return D; };

// the item's own PDFs, from the archive's list
const FC={}; async function files(b){ if(FC[b.i]) return FC[b.i]; const it=b[1];
  const saved=Object.entries(kept0()).filter(([id,v])=>id.split('/')[0]===it&&v[3]===b[2]);
  let L; try{ const j=await (await fetch('https://archive.org/metadata/'+encodeURIComponent(it)+'/files')).json(); L=(j.result||[]).filter(f=>/\.pdf$/i.test(f.name)&&f.source==='original'&&(!f.name.includes('/')||(b[8]&&b[8][0]))).map(f=>({b:f.name.replace(/\.pdf$/i,''),n:f.name,z:+f.size||0})); }
  catch(e){ let K=[]; try{ if(LIB&&LIB.allItem) K=JSON.parse(LIB.allItem(it)).map(([n,z])=>({b:n.replace(/\.pdf$/i,''),n,z:+z||0})); }catch(x){}   // brought by «نزِّل كل شيء»: the app keeps its list of volumes
    if(K.length) L=K; else if(!saved.length) throw e; else return saved.map(([id,v])=>({b:id.slice(it.length+1),n:v[0],z:v[1],t:v[4]||''})); }   // offline: the volumes already saved
  const X=b[8]||[0,[]], lab=new Map(X[1].map((x,i)=>[x[0].toLowerCase(),[i,x[1]]]));
  if(X[0]) L=L.filter(f=>lab.has(f.b.toLowerCase()));
  const num=s=>{ const m=/^0*(\d{1,2})(?=[^0-9]|$)/.exec(s)||/(?:^|[^0-9])0*(\d{1,2})$/.exec(s)||/[A-Za-z_-]0*(\d{1,2})p?$/.exec(s); return m?+m[1]:-1; };
  L.forEach(f=>{ const x=lab.get(f.b.toLowerCase()); f.o=x?x[0]:999; f.t=x?x[1]:''; f.k=num(f.b); });
  L.sort((p,q)=>p.o-q.o||p.b.localeCompare(q.b,'en',{numeric:true}));
  const bare=L.filter(f=>!f.t), all=bare.length===L.length&&L.length>1;
  if(L.length===1) L[0].t=L[0].t||'الكتاب';
  else { const ks=bare.map(f=>f.k), ok=all&&new Set(ks).size===ks.length&&ks.every(k=>k>=0); let c=0; bare.forEach(f=>{ c++; f.t=ok?(f.k===0?'الواجهة':'المجلد '+AR(f.k)):/(^|[^a-z])(cover|wajh)/i.test(f.b)?'الواجهة':'الملف '+AR(c); }); if(ok) L.sort((p,q)=>(p.k||999)-(q.k||999)); }
  return FC[b.i]=L; }

let dl=null, st={g:-1,q:'',p:0,b:null}, starts=[0], T=0;
const CSS='#wqD{width:100%;max-width:680px;height:100dvh;max-height:none;margin:0 auto;border:0;border-radius:0;padding:0;background:#fff;color:#1d2b24;overflow:hidden}#wqD[open]{display:flex;flex-direction:column}'
 +'#wqD .wt{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 6px}#wqD .wt b{flex:1;font-size:18px;color:#17603a;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}'
 +'#wqD button{font:inherit;cursor:pointer}#wqD .wt button,#wqD .wn button{min-height:38px;padding:4px 14px;border-radius:11px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35;font-weight:700;font-size:15px}#wqD .wn button:disabled{opacity:.35}#wqD .wg button{min-height:0}#wqD .wt #wqX{min-height:36px;background:#fff;border-color:#d9e4dd;border-radius:10px;color:#16231d;font-weight:400}'
 +'#wqD .ws{padding:0 12px 8px}#wqD .ws input{width:100%;box-sizing:border-box;min-height:44px;border:1px solid #cfe3d6;border-radius:12px;padding:6px 14px;font:inherit;font-size:16px;background:#fff;color:inherit}'
 +'#wqD .wb{flex:1;min-height:0;overflow:hidden;padding:0 12px}#wqD .wg{height:100%;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,64px);gap:6px;align-content:start}#wqD .wg button{border:1px solid #cfe3d6;border-radius:12px;background:#f8fcf9;color:#1f5f35;font-weight:700;font-size:15.5px;line-height:1.25;padding:2px 8px;display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:right;overflow:hidden}#wqD .wg small{color:#5a7363;font-weight:600;font-size:13px;flex:none}'
 +'#wqD .wr{display:block;width:100%;text-align:right;border:0;border-bottom:1px solid #e3ece6;background:#fff;color:inherit;padding:8px 2px;line-height:1.45}#wqD .wr b{display:block;font-size:16.5px;color:#17603a}#wqD .wr span{display:block;font-size:14px;color:#44574b}'
 +'#wqD .wn{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));font-size:14.5px;color:#44574b}#wqD .we{padding:24px 6px;text-align:center;color:#44574b;line-height:1.9}'
 +'#wqD .wi{font-size:15px;line-height:1.8;padding:2px 2px 10px;color:#33463b}#wqD .wv{display:grid;gap:6px;overflow:hidden}#wqD .wv button{min-height:0;border:1px solid #cfe3d6;border-radius:10px;background:#f8fcf9;color:#1f5f35;font-weight:700;font-size:15px;padding:7px 6px;line-height:1.3;overflow:hidden}#wqD .wv button.ok{background:#e3f1e8;border-color:#2e9e4a}#wqD .wall{margin:10px 0 0;min-height:42px;width:100%;border-radius:12px;border:0;background:#1f7a45;color:#fff;font-weight:700;font-size:15.5px}';
function dlg(){ if(dl) return dl; const s=document.createElement('style'); s.textContent=CSS; document.head.append(s); dl=document.createElement('dialog'); dl.id='wqD'; dl.dir='rtl'; dl.setAttribute('aria-label','المكتبة الوقفية');
  dl.innerHTML='<div class="wt"><button type="button" id="wqBack" class="rjb" hidden>رجوع</button><b id="wqT"></b><button type="button" id="wqX">إغلاق</button></div><div class="ws"><input type="search" id="wqQ" placeholder="ابحث باسم الكتاب أو المؤلف أو المحقق" aria-label="ابحث باسم الكتاب أو المؤلف أو المحقق" enterkeyhint="search"></div><div class="wb" id="wqB"></div><div class="wn" id="wqN"></div>';
  document.body.append(dl); const q=dl.querySelector('#wqQ');
  dl.querySelector('#wqX').onclick=()=>dl.close(); dl.querySelector('#wqBack').onclick=back; dl.addEventListener('cancel',e=>{ if(st.b||st.g>=0||st.q){ e.preventDefault(); back(); } });
  q.oninput=()=>{ clearTimeout(T); T=setTimeout(()=>{ st.q=q.value.trim(); st.p=0; st.b=null; starts=[0]; draw(); },180); };
  dl.addEventListener('click',click); addEventListener('resize',()=>{ if(!dl.open||st.b) return; const at=starts[st.p]||0; clearTimeout(T); T=setTimeout(()=>{ const L=list(); if(!L) return draw(); let p=0; starts=[0]; for(;;){ st.p=p; draw(); if(starts[p+1]==null||starts[p+1]>at) break; p++; } },150); });
  return dl; }
function back(){ if(st.b){ st.b=null; draw(); return; } if(st.q){ st.q=''; dl.querySelector('#wqQ').value=''; } else st.g=-1; st.p=0; starts=[0]; draw(); }
const list=()=>{ if(!D) return null; if(st.q){ const w=nz(st.q).split(' ').filter(Boolean); if(!w.length) return null; const L=D.b.filter(b=>w.every(x=>b.q.includes(x))&&(st.g<0||b[0]===st.g)), f=w.join(' '); return L.map((b,i)=>[nz(b[2]).startsWith(f)?0:nz(b[2]).includes(f)?1:2,i,b]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]).map(x=>x[2]); } return st.g<0?null:D.b.filter(b=>b[0]===st.g); };
const vols=n=>n===2?'مجلدان':n%100>=3&&n%100<=10?AR(n)+' مجلدات':AR(n)+(n%100>=11?' مجلدًا':' مجلد');
const info=b=>[b[3],b[4]?'تحقيق: '+b[4]:'',b[5]].filter(Boolean).join('، '), extra=b=>[b[6]>1?vols(b[6]):'',b[7]?SZ(b[7]*1048576):''].filter(Boolean).join('، ');
const books=n=>n===1?'كتاب واحد':n===2?'كتابان':n%100>=3&&n%100<=10?AR(n)+' كتب':n%100>=11?AR(n)+' كتابًا':AR(n)+' كتاب';
function draw(){ const B=dl.querySelector('#wqB'), N=dl.querySelector('#wqN'), H=dl.querySelector('#wqT'), bk=dl.querySelector('#wqBack'), S=dl.querySelector('.ws'); bk.hidden=!(st.b||st.g>=0||st.q); S.hidden=!!st.b; N.innerHTML='';
  if(st.b) return book();
  const L=list(); H.textContent=st.g>=0?D.g[st.g]:'المكتبة الوقفية'; dl.querySelector('#wqQ').placeholder=st.g>=0?'ابحث في هذا الباب':'ابحث باسم الكتاب أو المؤلف أو المحقق';
  if(!L){ const c=D.g.map((_,i)=>D.b.filter(b=>b[0]===i).length); B.innerHTML='<div class="wg">'+D.g.map((g,i)=>'<button type="button" data-g="'+i+'"><span>'+esc(g)+'</span><small>'+AR(c[i])+'</small></button>').join('')+'</div>'; const r=Math.ceil(D.g.length/2), w=B.firstChild; w.style.gridTemplateRows='repeat('+r+',minmax(0,64px))';
    N.innerHTML='<span>'+books(D.b.length)+' من المكتبة الوقفية</span>'; return; }
  if(!L.length){ B.innerHTML='<div class="we">لا يوجد كتاب بهذه الكلمات.<br>جرِّب كلمة أقصر من اسم الكتاب أو اسم المؤلف.</div>'; return; }
  B.innerHTML=''; N.innerHTML='<button type="button" disabled>السابقة</button>'; const s=starts[st.p]||0, top=B.getBoundingClientRect(); let i=s; for(;i<L.length;i++){ const b=L[i], e=document.createElement('button'); e.type='button'; e.className='wr'; e.dataset.b=b.i; const x=info(b), y=extra(b);
    e.innerHTML='<b>'+esc(b[2])+'</b>'+(x?'<span>'+esc(x)+'</span>':'')+(y?'<span>'+esc(y)+'</span>':''); B.append(e); if(e.getBoundingClientRect().bottom>top.bottom+1&&i>s){ e.remove(); break; } }
  if(i<L.length) starts[st.p+1]=i; else starts.length=st.p+1;
  N.innerHTML='<button type="button" data-p="-1"'+(st.p?'':' disabled')+'>السابقة</button><span>'+(L.length===i-s?books(L.length):AR(s+1)+' إلى '+AR(i)+' من '+AR(L.length))+'</span><button type="button" data-p="1"'+(i<L.length?'':' disabled')+'>التالية</button>'; }
async function book(){ const b=st.b, B=dl.querySelector('#wqB'), N=dl.querySelector('#wqN'); dl.querySelector('#wqT').textContent=b[2]; B.innerHTML='<div class="we">جارٍ فتح الكتاب…</div>'; let L;
  try{ L=await files(b); }catch(e){ if(st.b===b) B.innerHTML='<div class="we">تعذَّر الوصول إلى الكتاب. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.<br><button type="button" class="wall" data-re="1">أعد المحاولة</button></div>'; return; }
  if(st.b!==b) return; if(!L.length){ B.innerHTML='<div class="we">لم يعد ملف هذا الكتاب متاحًا في مصدره.</div>'; return; }
  const main=L.filter(f=>f.t!=='الواجهة'); if(main.length===1){ st.b=null; draw(); go(b,main[0],false); return; }
  const S=saved(b,L), tot=L.reduce((a,f)=>a+f.z,0), long=L.some(f=>f.t.length>14), n=L.length, cols=long?(n>16?2:1):n>24?4:n>8?3:2;
  B.innerHTML='<div class="wi">'+esc(info(b))+'<br>'+(n===2?'ملفان':AR(n)+(n%100>=3&&n%100<=10?' ملفات':n%100>=11?' ملفًا':' ملف'))+'، '+SZ(tot)+'</div><div class="wv" style="grid-template-columns:repeat('+cols+',minmax(0,1fr))">'+L.map((f,i)=>'<button type="button" data-f="'+i+'"'+(S[i]?' class="ok"':'')+'>'+(S[i]?'✓ ':'')+esc(f.t)+'</button>').join('')+'</div>'+(LIB&&S.some(x=>!x)?'<button type="button" class="wall" data-all="1">احفظ كل المجلدات على جهازك ('+SZ(L.reduce((a,f,i)=>a+(S[i]?0:f.z),0))+')</button>':'');
  // a set of many volumes still shows whole: the tiles are drawn closer until they fit
  const v=B.querySelector('.wv'); for(const [c,p,fs] of [[cols,7,15],[Math.min(4,cols+1),4,14],[long?3:5,3,13],[long?3:6,2,12]]){ v.style.gridTemplateColumns='repeat('+c+',minmax(0,1fr))'; v.querySelectorAll('button').forEach(x=>{ x.style.padding=p+'px 4px'; x.style.fontSize=fs+'px'; }); if(B.scrollHeight<=B.clientHeight+1) break; }
  if(B.scrollHeight>B.clientHeight+1) B.style.overflowY='auto'; else B.style.overflowY='';
  N.innerHTML='<span>'+(b[5]==='من أرشيف الإنترنت'?'':'من المكتبة الوقفية')+'</span>'; }
const fid=(b,f)=>b[1]+'/'+f.b;
function saved(b,L){ if(!LIB) return L.map(()=>false); try{ const s=JSON.parse(LIB.status(JSON.stringify(L.map(f=>key(fid(b,f),f.z))))); return L.map(f=>{ const x=s[key(fid(b,f),f.z)]; return !!(x&&x.s==='done'); }); }catch(e){ return L.map(()=>false); } }
const name=(b,f,many)=>b[2]+(many&&f.t!=='الكتاب'?'، '+f.t:'');
function keep(b,f,many){ if(!LIB) return; const k=kept0(); k[fid(b,f)]=[f.n,f.z,name(b,f,many),b[2],f.t]; try{ localStorage.setItem(KEEP,JSON.stringify(k)); }catch(e){} }
function go(b,f,many){ keep(b,f,many); dl.close(); window.LibOnClose=()=>{ if(!dl.open) dl.showModal(); if(st.b) book(); };   // the book window stands on the page itself, so this list steps aside and comes back after it
  window.LibOpen(fid(b,f),name(b,f,many),[info(b),'المكتبة الوقفية'].filter(Boolean).join('، '),[f.n,f.z,key(fid(b,f),f.z)]); }
async function click(e){ const t=e.target.closest('button'); if(!t) return; const x=t.dataset;
  if(x.g){ st.g=+x.g; st.p=0; starts=[0]; draw(); } else if(x.p){ st.p=Math.max(0,st.p+ +x.p); draw(); }
  else if(x.b){ st.b=D.b[+x.b]; document.activeElement&&document.activeElement.blur(); draw(); } else if(x.re) book();
  else if(x.f){ const L=await files(st.b); go(st.b,L[+x.f],true); }
  else if(x.all){ const b=st.b, L=await files(b), S=saved(b,L), need=L.filter((f,i)=>!S[i]), z=need.reduce((a,f)=>a+f.z,0), free=+LIB.free();
    if(free>0&&z>free-300*1048576){ Say('المساحة الفارغة في جهازك '+SZ(free)+'، والمطلوب '+SZ(z)+'. احفظ المجلدات واحدًا واحدًا.'); return; }
    if(!await Ask('سيُنزَّل '+SZ(z)+' بجودته الأصلية. يُستحسن أن يكون ذلك على شبكة لاسلكية (واي فاي). هل تريد المتابعة؟',{yes:'نعم، نزِّل'})) return;
    let why=''; need.forEach(f=>{ keep(b,f,true); let r=''; try{ r=LIB.start(key(fid(b,f),f.z),b[1]+'/'+f.n,name(b,f,true)); }catch(err){ r='err'; } why=why||(window.LibWhy?window.LibWhy(b[1]+'/'+f.n,r):''); }); t.textContent=why&&window.LibMsg?window.LibMsg(why):'يُحفظ الآن على جهازك'; t.disabled=!why; } }   /* a refused start says so (apps before version 6 refuse names holding two dots) */
async function open(q){ const d=dlg(); st={g:-1,q:q||'',p:0,b:null}; starts=[0]; d.querySelector('#wqQ').value=st.q; d.querySelector('#wqB').innerHTML='<div class="we">جارٍ التحميل…</div>'; if(!d.open) d.showModal(); d.querySelector('#wqX').focus({preventScroll:true}); try{ await data(); draw(); }catch(e){ const B=d.querySelector('#wqB'); B.innerHTML='<div class="we">تعذَّر تحميل قائمة الكتب. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.<br><button type="button" class="wall">أعد المحاولة</button></div>'; B.querySelector('.wall').onclick=()=>open(d.querySelector('#wqQ').value); } }

const IC='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4v16M9 4v16M5 4h4M5 20h4M9 6h4v14H9M14.2 7.2l3.9-1 3.6 13-3.9 1z"/></svg>';
function add(){ const g=document.querySelector('#toolsD .tgrid'); if(!g||document.getElementById('wqBtn')) return !!g; const b=document.createElement('button'); b.id='wqBtn'; b.type='button'; b.innerHTML=IC+' المكتبة الوقفية'; b.onclick=()=>open(); g.appendChild(b); return true; }
if(!add()) document.addEventListener('DOMContentLoaded',add); setTimeout(add,1500);
// developer hook: ?waqf= opens the library, ?waqf=word searches it, &wqg=N opens a subject, &wqb=N a book by its place in the data
(()=>{ const P=new URLSearchParams(location.search); if(!P.has('waqf')) return; const t=setInterval(async()=>{ if(!window.LibOpen||!document.getElementById('dmD')) return; clearInterval(t); await open(P.get('waqf')); if(P.get('wqg')){ st.g=+P.get('wqg'); st.p=+(P.get('wqp')||0); starts=[0]; const p=st.p; for(let k=0;k<=p;k++){ st.p=k; draw(); } } if(P.get('wqb')){ st.b=D.b[+P.get('wqb')]; draw(); } },300); })();
return {open,kept,feed,data,files,key}; })();
