# the rest of patch.py (run by it)
# 3) an ayah his recording lacks: the nearest of the other approved sheikhs, named in the line under the button
sub(I,"async function piece(a,w0,w1){ const rec=current(),","  let ALT=''; async function recFor(a){ const r=current(); ALT=''; if(!r.startsWith('ia:')) return r; if(await placeOf(a,r)) return r; const o=best(x=>x[0]!==r); if(!o) return r; ALT='هذه الآية لم تُسمع كاملة في تسجيل الشيخ '+recOf(r)[1]+'، فالصوت هنا للشيخ '+o[1]+'.'; return o[0]; }\n  async function piece(a,w0,w1){ const rec=await recFor(a),".lstrip())
sub(I,"async function wordPiece(a,w,n){ const rec=current(),","async function wordPiece(a,w,n){ const rec=await recFor(a),")
sub(I,"async function sheikhAt(k,w,n){ const a=idx[k], rec=current(),","async function sheikhAt(k,w,n){ const a=idx[k], rec=await recFor(a),")
sub(I,"function best(){ const L=mine(),","function best(f){ const L=f?mine().filter(f):mine(),")
sub(I,"function wajhLine(){ const L=mine();","function wajhLine(){ if(ALT) return ALT; const L=mine();")
sub(I,"chain,hush,options,pick,current,wajhLine,setRec,sheikh0,rows,RECS,","chain,hush,options,pick,current,wajhLine,setRec,sheikh0,placeOf,rows,RECS,")
sub(I,"const pick=id=>{ PICK[","const pick=id=>{ ALT=''; PICK[")
# 4) listening and repeating: he can be picked; his ayat are played from the whole surah
A='adawat.js'
sub(A,"['m:289:ahmad-masarawi/r1','أحمد عيسى المعصراوي','hafs'],","['m:289:ahmad-masarawi/r1','أحمد عيسى المعصراوي','hafs'],['a:ia:abdm','محمود عبد الملك','hafs'],")
sub(A,"const r=REC.find(x=>x[0]===o.rec)||REC[0], isE=r[0].startsWith('e:'), parts=r[0].split(':');","const r=REC.find(x=>x[0]===o.rec)||REC[0], isE=r[0].startsWith('e:'), isA=r[0].startsWith('a:'), parts=r[0].split(':'), kept=u=>window.Kept?Kept.url(u):u;")
sub(A,"const rid=isE?parts[1]:'mq:'+parts[1];","const rid=isE?parts[1]:isA?r[0].slice(2):'mq:'+parts[1];")
sub(A,"async function src(a){ if(isE) return {url:'https://everyayah.com/data/'+parts[1]+'/'+p3(a.s)+p3(a.a)+'.mp3'};","async function src(a){ if(isE) return {url:'https://everyayah.com/data/'+parts[1]+'/'+p3(a.s)+p3(a.a)+'.mp3'}; if(isA){ const z=await c.cmp().placeOf(a,rid); return z?{url:await kept(z.url),t0:z.t0,t1:z.t1}:null; }")
sub(A,"function playOne(a,done){ if(me.stop) return; src(a).then(S=>{ if(me.stop) return; mark(a);","function playOne(a,done){ if(me.stop) return; src(a).then(S=>{ if(me.stop) return; if(!S){ k=o.rep; toast('الآية '+AR(numL(a))+' من سورة '+name(a.s)+' ليست كاملة في تسجيل الشيخ، فتُركت.'); return done(); } mark(a);")
sub(A,"  au.src=first; au.muted=true;","  let F1=first; if(isA){ F1=''; const z=c.cmp().placeNow(a0,rid); if(z) F1=z.url; }\n  if(F1) au.src=F1; au.muted=true;")
# listening: replace the simple lines above by one filter at the start (ayat his recording lacks are left out, and it says how many)
F[A]=rd(A).replace("if(!S){ k=o.rep; toast('الآية '+AR(numL(a))+' من سورة '+name(a.s)+' ليست كاملة في تسجيل الشيخ، فتُركت.'); return done(); } mark(a);","mark(a);")
sub(A,"const RW=new Map(), ownCount=async()=>{ if(isE) return;","const RW=new Map(), ownCount=async()=>{ if(isE) return; if(isA){ const M=[]; for(const a of list) if(await c.cmp().placeOf(a,rid)){ M.push(a); RW.set(a,[a.a,a.a]); } const n=list.length-M.length; if(me.stop) return; if(!M.length){ stopListen(); toast('هذا الموضع ليس كاملًا في تسجيل الشيخ '+r[1]+'. اختر قارئًا آخر.'); return; } if(n) toast('في هذا المقطع '+(n===1?'آية واحدة':n===2?'آيتان':AR(n)+(n<11?' آيات':' آية'))+' لم تُسمع كاملة في تسجيل الشيخ، فتُركت.'); list=M; return; }")
sub(A,"const warm=()=>{ const q=b.querySelector('#lsRec').value.split(':');","const warm=()=>{ const q=b.querySelector('#lsRec').value.split(':'); if(q[0]==='a'){ c.cmp().placeOf(a0,q.slice(1).join(':')).then(z=>z&&window.Kept&&Kept.url(z.url)).catch(()=>{}); return; }")
sub(A,"if(z) F1=z.url; }","if(z) F1=window.Kept?Kept.now(z):z; }")
# the surah's address at once, when the places are already in hand
sub(I,"  async function aytAyah(a,rec){","  const placeNow=(a,rec)=>{ const j=AYT.get(rec); return j?aytUrl(rec,a.s,((j[a.s]||[])[a.a-1]||[])[2]):''; };\n  async function aytAyah(a,rec){")
sub(I,"sheikh0,placeOf,rows,","sheikh0,placeOf,placeNow,rows,")
# the places of his words, found with the ayat (he stops and goes back within an ayah, and the engine's own laying would then mix the two readings):
# data/ayt/iaabdmw.json = {ayah: [[first word, onset, step, step, ... , end], ...]}, one list for each unbroken stretch, in fiftieths of a second from the start of the ayah
sub(I,"  async function timesOf(a,rec,v){ if(!ENGON())","  let IAW=null; async function iaRuns(a,rec){ if(!IAW){ const r=await fetch('data/ayt/'+rec.replace(/[:r]/g,'')+'w.json?v=1'); if(!r.ok) throw new Error('مواضع الكلمات غير متاحة'); IAW=await r.json(); } return (IAW[a.s+':'+a.a]||[]).map(L=>{ let t=L[1]; const o=[t]; for(let i=2;i<L.length;i++) o.push(t+=L[i]); return {w:L[0],t:o.map(x=>x/50)}; }); }\n  // the stretch that holds words w to w+n-1, the last one he read if there are several\n  async function iaTimes(a,rec,w,n){ const R=await iaRuns(a,rec), N=a.u.split(' ').length, z=w+Math.max(1,n||1)-1, T=Array(N).fill(null); let g=null; for(const r of R) if(r.w<=w&&r.w+r.t.length-2>=z) g=r; if(!g) for(const r of R) if(r.w<=w&&r.w+r.t.length-2>=w) g=r; if(!g) return T; for(let i=0;i<g.t.length-1;i++) T[g.w+i]=[g.t[i],g.t[i+1]]; T.end=g.t[g.t.length-1]; return T; }\n  // every word in the order it is heard, for the word that turns blue while he reads: [from, to, word] (adawat.js)\n  const heardWords=async(a,rec)=>(await iaRuns(a,rec)).flatMap(r=>r.t.slice(0,-1).map((t,i)=>[t,r.t[i+1],r.w+i]));\n  async function timesOf(a,rec,v,w,n){ if(rec.startsWith('ia:')) return iaTimes(a,rec,w||0,n); if(!ENGON())")
sub(I,"const T=await timesOf(a,rec,v); let i=w0, j=w1;","const T=await timesOf(a,rec,v,w0,w1-w0+1); let i=w0, j=w1;")
sub(I,"T=await timesOf(a,rec,v), t=T[w]&&span(v.x,T,w,n); if(!t) throw","T=await timesOf(a,rec,v,w,n), t=T[w]&&span(v.x,T,w,n); if(!t) throw")
sub(I,"const T=await timesOf(a,rec,v), t=T[w]&&span(v.x,T,w,n); return t?","const T=await timesOf(a,rec,v,w,n), t=T[w]&&span(v.x,T,w,n); return t?")
sub(I,"while(j>w&&!T[j]) j--; return Engine.wordCut(x,T,w,j); }","while(j>w&&!T[j]) j--; return Engine.wordCut(T.end?x.subarray(0,Math.round(T.end*16000)):x,T,w,j); }")
sub(I,"sheikh0,placeOf,placeNow,rows,","sheikh0,placeOf,placeNow,heardWords,rows,")
sub(A,"const sh=await cm.sheikh0(a,rid), tm=await","if(rid.startsWith('ia:')){ const z=await cm.placeOf(a,rid); return z&&(await cm.heardWords(a,rid)).map(x=>[z.t0+x[0],z.t0+x[1],x[2]]); }\n    const sh=await cm.sheikh0(a,rid), tm=await")
sub(A,"if(x&&t>=x[0]-0.06) w=j; }","if(x&&t>=x[0]-0.06) w=x[2]!=null?x[2]:j; }")
sub(A,"if(!cm||!cm.sheikh0||!c.ready()) return null;","if(!cm||!cm.sheikh0||!(c.ready()||rid.startsWith('ia:'))) return null;")
# 5) the word alone in the word's panel: by him when he is the one picked and the engine is there
N='nutq.js'
sub(N,"if(c.ready()) try{ const L=await cmp.sheikhAt(k,w);","if(c.ready()||cur.startsWith('ia:')) try{ const L=await cmp.sheikhAt(k,w);")
sub(N,"cur=cmp.current(), hafs=c.riw()==='hafs';","cur=cmp.current(), hafs=c.riw()==='hafs'&&!(cur.startsWith('ia:')&&await cmp.placeOf(c.ayat().find(a=>a.s+':'+a.a===k),cur).catch(()=>null));")
# 6) the reciters' library: his khatma, surah by surah, heard or saved on the device (the same screen as al-Minshawi's recordings)
W='fawaid.js'; s=rd(W); a=s.index("async function minshawi("); b=s.index("// ---------- «دون إنترنت»",a); f=s[a:b]
def one(x,y,n=1):
    global f
    if f.count(x)!=n: sys.exit('fawaid screen: %d not %d: %s'%(f.count(x),n,x[:80]))
    f=f.replace(x,y)
one("async function minshawi(L,back){ const","async function minshawi(L,back,K){ K=K||MSETS.min; const urlOf=r=>'https://archive.org/download/'+K.j.i[r[5]]+'/'+r[6].split('/').map(encodeURIComponent).join('/'); const")
one("if(!MNS){ try{ MNS=await (await fetch('data/minshawi.json?v=1')).json(); }","if(!K.j){ try{ K.j=await (await fetch(K.f)).json(); }")
one("()=>minshawi(L,back),","()=>minshawi(L,back,K),")
one("const R=MNS.r, G=MNG.map(","const R=K.j.r, G=K.g.map(")
f=f.replace('minsUrl(','urlOf(').replace('MNG[','K.g[')
one("r[3]+'، محمد صديق المنشاوي'","r[3]+'، '+K.n")
one(":'محمد صديق المنشاوي')+'</b>'",":K.n)+'</b>'") if f.count(":'محمد صديق المنشاوي')+'</b>'") else one(":'محمد صديق المنشاوي')+'</b>",":K.n)+'</b>")
one("(su?'المنشاوي، ':'')","(su?K.s+'، ':'')")
F[W]=s[:a]+f+s[b:]
sub(W,"let MNS=null; const MNG=[['haf','sound','الحفلات'],['izh','radio','الإذاعية'],['shu','riwaya','شعبة']];","const MSETS={min:{f:'data/minshawi.json?v=1',n:'محمد صديق المنشاوي',s:'المنشاوي',g:[['haf','sound','الحفلات'],['izh','radio','الإذاعية'],['shu','riwaya','شعبة']]},\n  // الشيخ د. محمود عبد الملك (قائمته على يوتيوب، أرسلها في ١ يناير ٢٠٢٧): ختمة من صلاة التهجد بمسجد التقوى، من أرشيف الإنترنت. لا يُعرض منها إلا ما سُمع كاملًا\n  abd:{f:'data/abdmalik.json?v=1',n:'محمود عبد الملك',s:'محمود عبد الملك',g:[['khm','reciters','ختمة التهجد']]}};")
s=rd(W); i=s.index("const minsUrl="); j=s.index(", minsN=",i); F[W]=s[:i]+"const minsN="+s[j+len(", minsN="):]
sub(W,"if(window.caches&&LS.get('mus.mnsQ',[]).length) setTimeout(()=>MV.ready(),15000);","if(window.caches&&LS.get('mus.mnsQ',[]).length) setTimeout(()=>MV.ready(),15000);\n// ما حُفظ من ملفات archive.org يُسمع من الجهاز عند الآية والكلمة أيضًا (Cmp في index.html، وadawat.js): رقم الملف من عنوانه\nwindow.Kept=(()=>{ const id=u=>{ let h=2166136261; for(let i=0;i<u.length;i++) h=Math.imul(h^u.charCodeAt(i),16777619)>>>0; return 'k'+h.toString(36); }, U=new Map(); let last=null;\n  const on=async u=>{ if(!window.caches) return false; await MV.ready(); return MV.has(id(u)); };\n  return {id,on,now:u=>U.get(u)||u,async url(u){ try{ if(!await on(u)){ U.delete(u); return u; } const v=await MV.real(id(u)); if(v) U.set(u,v); return v||u; }catch(e){ return u; } },\n    async bytes(u,a,b){ try{ if(!await on(u)) return null; if(!last||last[0]!==u){ const r=await (await caches.open('mns-v1')).match(new URL('__mns/'+id(u),document.baseURI).href); if(!r) return null; last=[u,await r.blob()]; } return new Uint8Array(await last[1].slice(a,b+1).arrayBuffer()); }catch(e){ return null; } }}; })();")
sub(W,"rows.push({n:'محمد صديق المنشاوي',mns:1,","rows.push({n:'محمد صديق المنشاوي',mns:MSETS.min,")
s=rd(W); i=s.index("rows.push({n:'محمد صديق المنشاوي',mns:MSETS.min,"); j=s.index("\n",i); F[W]=s[:j]+"\n    if(/^حفص عن عاصم/.test(st.riw)&&(!s||nsp('محمود عبد الملك').includes(nsp(s)))) rows.push({n:'محمود عبد الملك',mns:MSETS.abd,i:rows.length,top:true,k:'haf',l:'ختمة التهجد',part:'',sv:''});"+s[j:]
sub(W,"minshawi(L,()=>list());","minshawi(L,()=>list(),x.mns);")
sub(W,"const TOP=['الحصري','المنشاوي','سويد','صوفي','المعصراوي',","const TOP=['الحصري','المنشاوي','سويد','صوفي','المعصراوي','محمود عبد الملك',")
