// دروس الشيوخ لكل صفحة وآية: د. أيمن سويد «برنامج تصحيح التلاوة» (صفحة صفحة)،
// والشيخ صابر عبد الحكم «برنامج تصحيح التلاوة» على إذاعة القرآن/المجد (آيات محددة).
// تشغيل من يوتيوب فقط (embed/link)، لا نسخ لأي فيديو. الأزرار تستعمل نفس مشغّل ada.js (data-ada).
window.Durus=(()=>{
  // (ytLink below is the one place that opens a YouTube episode: outside the program, in the YouTube app)
  let SW=null, SB=null, TK=null, SH=null, AM=null, loading=null;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  let tkp=null; const talks=()=>TK?Promise.resolve():tkp||(tkp=Promise.all([fetch('data/talks.json?v=10').then(r=>r.json()).then(j=>{ TK=j; }),fetch('data/shuruh.json?v=2').then(r=>r.json()).then(j=>{ SH=j; }),fetch('data/amer.json?v=1').then(r=>r.json()).then(j=>{ AM=j; }).catch(()=>{})]).catch(()=>{ tkp=null; }));   // asked for again when it did not come
  function load(){ const t=talks(); if(loading) return loading.then(()=>t);
    loading=Promise.all([fetch('data/suwaid.json?v=2').then(r=>r.json()),fetch('data/saber.json?v=1').then(r=>r.json())]).then(([a,b])=>{ SW=a.eps; SB=b.eps; }).catch(e=>{ loading=null; throw e; });
    return loading.then(()=>t); }
  const ready=()=>!!(SW&&SB);
  // Suwaid: [id, fromPage, toPage, kind('',r2,intro)]
  function swPage(p){ if(!SW) return []; return SW.filter(e=>e[3]!=='intro'&&e[1]<=p&&p<=e[2]).sort((x,y)=>(x[3]==='r2')-(y[3]==='r2')||(x[2]-x[1])-(y[2]-y[1])); }
  const swIntro=()=>SW?SW.filter(e=>e[3]==='intro'):[];
  // Saber: [id, ep, surah, fromAyah, toAyah]
  function sbAyah(s,a){ if(!SB) return []; return SB.filter(e=>e[2]===s&&e[3]<=a&&a<=e[4]); }
  function sbAyat(list){ if(!SB) return []; const out=[], seen=new Set();
    for(const x of list) for(const e of sbAyah(x.s,x.a)) if(!seen.has(e[0])){ seen.add(e[0]); out.push(e); }
    return out.sort((x,y)=>x[2]-y[2]||x[3]-y[3]); }
  const NAMES=()=>{ try{ const d=window.MushafCtx&&MushafCtx.D&&MushafCtx.D(); return d&&d.names||[]; }catch(e){ return []; } };
  function swBtn(e,box){ const r=e[1]===e[2]?'صفحة '+AR(e[1]):'الصفحات '+AR(e[1])+'–'+AR(e[2]);
    const ch=TK&&TK.chapters&&TK.chapters[e[0]];
    return '<button class="play" data-ada="'+esc(e[0])+'" data-t="0" data-box="'+box+'">▶ '+(e[3]==='r2'?'إعادة مراجعة · ':'')+r+'</button>'
      +(ch&&ch.length>1?'<details style="margin:2px 0 6px"><summary class="small">فهرس الدرس ('+AR(ch.length)+')</summary>'+ch.map(c=>'<button class="play" data-ada="'+esc(e[0])+'" data-t="'+c[0]+'" data-box="'+box+'">'+mmss(c[0])+' · '+esc(c[1])+'</button>').join('')+'</details>':''); }
  function sbBtn(e,box){ const n=NAMES()[e[2]-1]||('سورة '+e[2]);
    return '<button class="play" data-ada="'+esc(e[0])+'" data-t="0" data-box="'+box+'">▶ الحلقة'+(e[1]?' '+AR(e[1]):'')+'<span class="small"> · '+esc(n)+' '+AR(e[3])+'–'+AR(e[4])+'</span></button>'; }
  // تصحيحات الشيوخ المكتوبة: كل تصحيح بكلمته ومن أيّ ثانية في الحلقة
  const norm=w=>String(w||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/[ىي]/g,'ي').replace(/[ؤئ]/g,'ء').replace(/ة/g,'ه');
  const KN={madd:'المد',ghunnah:'الغنة',haraka:'الحركة',makhraj:'مخرج الحرف',sifa:'صفة الحرف',tafkhim_tarqiq:'التفخيم والترقيق',qalqala:'القلقلة',noon_meem:'النون والميم',idgham:'الإدغام',waqf_ibtida:'الوقف والابتداء',hamz:'الهمز',letter_dropped:'حرف سقط',letter_added:'حرف زائد',word_error:'خطأ في الكلمة',rhythm:'الأداء',other:'تنبيه'};
  const RK=()=>{ try{ return (window.Riw&&Riw.cur&&Riw.cur())||'hafs'; }catch(e){ return 'hafs'; } };
  const rowsAt=k=>(TK&&TK.items&&TK.items[k]||[]).concat((RK()!=='hafs'&&TK&&TK.riw&&TK.riw[RK()]&&TK.riw[RK()][k]||[]).concat(TK&&TK.riw&&TK.riw.multi&&TK.riw.multi[k]||[]).map(r=>{ r.riw=1; return r; }));
  const SHN={7:'د. عبد الله الجار الله',8:'الشيخ توفيق ضمرة',9:'الشيخ أحمد عامر'};
  function WHO(r){ const w=TK&&TK.who&&TK.who[r[0]];
    return r[2]===1?'الشيخ صابر عبد الحكم'+(r[9]?'، الحلقة '+AR(r[9]):''):r[2]===2?'د. أيمن سويد':r[2]===3?(w||'مشايخ برنامج «طرق القراءة الصحيحة»'):r[2]===4?'أ. د. أحمد عيسى المعصراوي':r[2]===6?'الشيخ عدنان العرضي في شرح الشاطبية':SHN[r[2]]||(w||'برنامج «تصحيح التلاوة» على قناة المجد'); }
  // his rule: nothing with ads inside the program. He has YouTube Premium in the YouTube app, so the sheikh's voice opens there
  // (a plain link: the APK hands any outside address to Android, the browser to the app), never in a player inside our page.
  // From a few seconds before the correction, so the caller's mistake is heard first.
  function ytLink(id,t,label){ t=Math.max(0,Math.round(t||0));
    return '<a class="play" style="text-decoration:none;display:inline-block;margin-top:4px" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+encodeURIComponent(id)+(t?'&t='+t+'s':'')+'">▶ '+(label||'اسمع الشيخ')+'<span class="small"> · من '+mmss(t)+' في يوتيوب</span></a>'; }
  const startOf=r=>r[10]!=null&&r[11]!=null?r[10]:Math.max(0,r[1]-(r[5]?8:3));
  const mmss=t=>{ t=Math.round(t); const p2=x=>AR(String(x).padStart(2,'0')); return t>=3600?AR(Math.floor(t/3600))+':'+p2(Math.floor(t/60)%60)+':'+p2(t%60):AR(Math.floor(t/60))+':'+p2(t%60); };   /* h:mm:ss past an hour (al-Shafi'i's recording runs 3:50:33) */
  function talkRows(a,word){ if(!TK||!TK.items) return []; const L=rowsAt(a.s+':'+a.a).slice(), w=norm(word);
    if(w) L.sort((x,y)=>(norm(y[3]).includes(w)||w.includes(norm(y[3])))-(norm(x[3]).includes(w)||w.includes(norm(x[3])))); 
    if(RK()!=='hafs') L.sort((x,y)=>(y.riw?1:0)-(x.riw?1:0));   /* the chosen riwaya's own corrections come first */ return L; }
  function talkHTML(L,word,box){ if(!L.length) return ''; const w=norm(word);
    const one=r=>{ const mine=w&&r[3]&&(norm(r[3]).includes(w)||w.includes(norm(r[3])));
      return '<div style="margin:6px 0;padding:6px 8px;border-radius:8px;background:'+(mine?'#fff8e1':'#f7faf8')+'"><div>'+(r[3]?'<b>«'+esc(r[3])+'»</b> · ':'')+esc(KN[r[4]]||'تنبيه')+' · <span class="small">'+esc(WHO(r))+(RK()!=='hafs'&&!r.riw&&!['makhraj','sifa','qalqala','letter_dropped','letter_added'].includes(r[4])?'، على رواية حفص':'')+'</span></div>'
        +(r[5]&&r[6]?'<div><span class="small">'+(r[2]===9?'خطأ شائع':r[2]===7?'أخطأ الطالب':'أخطأ المتصل')+':</span> '+esc(r[6])+'</div>':'')+'<div><span class="small">'+(r[5]?'التصحيح:':'التنبيه:')+'</span> '+esc(r[7])+'</div>'
        +ytLink(r[0],startOf(r))+'</div>'; };
    let h=L.slice(0,4).map(one).join(''); if(L.length>4) h+='<details><summary>بقية التصحيحات في هذه الآية ('+AR(L.length-4)+')</summary>'+L.slice(4).map(one).join('')+'</details>';
    return h+'<div id="'+box+'"></div>'; }
  // قسم صغير داخل لوحة الكلمة: درس الصفحة + حلقة الشيخ صابر لهذه الآية
  function wordHTML(a,page,word){ if(!ready()) return ''; const TL=talkRows(a,word), TH=amerWord(a,word)+amerPages([a],word)+(TL.length?'<h4 style="margin:14px 0 4px">'+IC('teacher')+' تصحيحات الشيوخ في هذه الآية ('+AR(TL.length)+')</h4><div class="err ada" style="border-color:#b26a00">'+talkHTML(TL,word,'durt')+'<div class="small">ملخّص بعبارتنا لما قاله الشيخ في حلقات تصحيح التلاوة. «اسمع الشيخ» يفتح الحلقة في تطبيق يوتيوب عند موضع التصحيح.</div></div>':'');
    const sw=swPage(page).slice(0,2), sb=sbAyah(a.s,a.a).slice(0,2); if(!sw.length&&!sb.length) return TH;
    let h=TH+'<h4 style="margin:14px 0 4px">'+IC('lesson')+' دروس الشيوخ في هذا الموضع</h4><div class="err ada" style="border-color:#2e7d32">';
    if(sw.length) h+='<div><span class="t">د. أيمن سويد — درس هذه الصفحة</span></div><div class="adal">'+sw.map(e=>swBtn(e,'durw')).join('')+'</div>';
    if(sb.length) h+='<div style="margin-top:6px"><span class="t">الشيخ صابر عبد الحكم يصحّح تلاوة المتصلين في هذه الآية</span></div><div class="adal">'+sb.map(e=>sbBtn(e,'durw')).join('')+'</div>';
    return h+'<div id="durw"></div></div>'; }
  const IC=n=>window.Rmz?Rmz.svg(n,null,22):'';
  // نافذة «دروس الصفحة»
  function pageHTML(page,list){ let h='';
    // three parts, one line each, the first that has something open (all of them open together ran past the screen)
    const sw=swPage(page), sb=sbAyat(list), PT=pageTalks(list), first=sw.length?0:sb.length?1:2;
    const part=(i,ic,t,in_)=>'<details class="durS" name="durS"'+(i===first?' open':'')+'><summary>'+IC(ic)+' '+t+'</summary>'+in_+'</details>';
    h+=part(0,'lesson','درس د. أيمن سويد لهذه الصفحة',(sw.length?'<div class="adal">'+sw.map(e=>swBtn(e,'durp')).join('')+'</div>':'<div class="small">لا توجد حلقة لهذه الصفحة في القائمة (الصفحات ٤٦٤–٤٧٦ و٥٠٩ غير موجودة فيها).</div>')+'<div id="durp"></div>');
    h+=part(1,'radio','الشيخ صابر عبد الحكم يصحّح للمتصلين'+(sb.length?' ('+AR(sb.length)+')':''),(sb.length?'<div class="adal">'+sb.map(e=>sbBtn(e,'durs')).join('')+'</div>':'<div class="small">حلقات الشيخ صابر المنشورة: من سورة محمد إلى آخر المصحف، والحج والفاتحة. ولا حلقة لهذه الصفحة بعد.</div>')+'<div id="durs"></div>');
    h+=amerPages(list);
    if(PT.length) h+=part(2,'teacher','تصحيحات الشيوخ في هذه الصفحة ('+AR(PT.length)+')',(G=>G.map(([k,a,L],i)=>'<details name="durG" style="margin:4px 0;border:1px solid var(--line);border-radius:9px"'+(G.length===1?' open':'')+'><summary style="padding:5px 10px">'+esc(NAMES()[a.s-1]||'سورة '+AR(a.s))+' '+AR(window.MushafCtx&&MushafCtx.num?MushafCtx.num(a):a.a)+' ('+AR(L.length)+')</summary>'+talkHTML(L,'','durk'+i)+'</details>').join(''))([...PT.reduce((m,[a,r])=>{ const k=a.s+':'+a.a; if(!m.has(k)) m.set(k,[k,a,[]]); m.get(k)[2].push(r); return m; },new Map()).values()]));   // each ayah of the page under its own line
    if(SH) h+='<details class="durS" name="durS"><summary>'+IC('teacher')+' شرح الأحكام: ضمرة والجار الله</summary><div class="shb">'+shGrid()+'</div></details>';
    const it=swIntro(); if(it.length) h+='<details class="durS" name="durS"><summary>'+IC('lesson')+' مقدمات دورة الشيخ أيمن سويد</summary><div class="adal">'+it.map((e,i)=>'<button class="play" data-ada="'+esc(e[0])+'" data-t="0" data-box="duri">▶ '+['مقدمة الدورة','كيف وصلنا القرآن','فوائد ونصائح'][i]+'</button>').join('')+'</div><div id="duri"></div></details>';
    return h; }
  // مقطع قصير من جلسة تصحيح حقيقية: خطأ المتصل ثم تصحيح الشيخ فقط (بداية ونهاية من نص الحلقة)
  // نوع خطأ البرنامج → أنواع التصحيح المكتوبة
  const EK={madd:['madd'],ghunnah:['ghunnah','noon_meem','idgham'],shadda:['idgham','sifa','haraka'],haraka:['haraka'],delete:['letter_dropped','word_error'],insert:['letter_added','word_error'],sakt:['waqf_ibtida','rhythm'],tajweed:['qalqala','tafkhim_tarqiq','idgham','noon_meem','sifa'],letter:['makhraj','sifa','tafkhim_tarqiq','hamz','letter_dropped']};
  let ALLC=null;
  function allClips(){ if(ALLC) return ALLC; ALLC=[]; if(TK&&TK.items) for(const k in TK.items) for(const r of TK.items[k]) if(r[5]&&r[12]) ALLC.push([k,r]); return ALLC; }
  function clipFor(a,word,kind){ if(!TK||!TK.items) return null; const w=norm(word), same=r=>w&&r[3]&&(norm(r[3])===w||norm(r[3]).includes(w)||w.includes(norm(r[3])));
    const here=(TK.items[a.s+':'+a.a]||[]).filter(r=>r[5]&&r[12]);
    let r=here.find(same); if(r) return {r,k:a.s+':'+a.a,how:'word'};
    const ks=EK[kind]||EK.letter;
    // the same word elsewhere, then the same kind of mistake (in this ayah, then anywhere), steady pick per word
    let L=allClips().filter(x=>w&&norm(x[1][3])===w); if(L.length){ const y=L.find(x=>ks.includes(x[1][4]))||L[0]; return {r:y[1],k:y[0],how:'word'}; }
    r=here.find(x=>ks.includes(x[4])); if(r) return {r,k:a.s+':'+a.a,how:'kind'};
    L=allClips().filter(x=>ks.includes(x[1][4])); if(!L.length) return null;
    let h=0; for(const c of (w||kind||'')) h=(h*31+c.charCodeAt(0))>>>0; const x=L[h%L.length]; return {r:x[1],k:x[0],how:'kind'}; }
  // his rule (Dec 21): no video that may carry ads, so a clip plays only from an ad-free source (row[12] = audio address); YouTube clips stay hidden
  // the sheikhs' written correction of this very word (this ayah first, then the same word elsewhere), shown under a mistake
  // The comparison data uses ordinary orthography. Do not expand every small
  // alif: this one is attested in the precise Hafs token and verse only.
  const lessonKey=(a,w,e)=>e && a.s===1 && a.a===4 && amerHafs() &&
    w===amerFocus['1:4'].form ? 'مالك' : norm(w);
  // Match a written explanation to its letter. Keep this selection and the
  // spelling alias above out of pit(), which affects marginal audio alerts.
  const addressedLetters={
    '1:6/uCbDzQaOPMM/4653':'ت', '1:6/jSGmatP0EX4/1040':'س',
    '1:6/FyM59ynA4xs/559':'ست', '1:6/Gwe3-xpLgmM/1096':'ست', '1:4/Gwe3-xpLgmM/972':'ك', '1:4/FyM59ynA4xs/410':'ك', '1:4/FyM59ynA4xs/416':'ك',
    '1:4/mh2KDtqee44/1329':'ك', '1:4/svIIQSRlnzk/2672':'ك',
    '1:4/eXfD6LeU_eM/2142':'لك'
  };
  function relevant(a,r,e){
    if(!e || a.s!==1 || (a.a!==4 && a.a!==6) || !amerHafs()) return true;
    const letters=addressedLetters['1:'+a.a+'/'+r[0]+'/'+r[1]];
    return !letters || !!(e.exp && letters.includes(e.exp[0]));
  }
  function noteFor(a,word,kind,raw,e){ if(!TK||!TK.items) return null; const w=lessonKey(a,word,e); if(!w||w.length<2) return null; const ks=EK[kind]||EK.letter;
    // only a correction of the same kind of mistake; under another riwaya, Hafs notes only on what all riwayat share (makharij, sifat, letters)
    const ok=r=>relevant(a,r,e)&&ks.includes(r[4])&&(RK()==='hafs'||r.riw||['makhraj','sifa','qalqala','letter_dropped','letter_added'].includes(r[4]));
    const same=r=>r[3]&&norm(r[3]).split(' ').includes(w)&&ok(r), score=r=>(r[5]?2:0)+(norm(r[3])===w?2:0)+(r[8]||0);
    let L=rowsAt(a.s+':'+a.a).filter(same); if(L.length) return {r:L.sort((x,y)=>score(y)-score(x))[0],k:a.s+':'+a.a,here:1};
    if(w!==norm(word)) return null;  // never borrow the spelling exception
    if(!NOTEIX){ NOTEIX={}; const add=(d)=>{ for(const k in d) for(const r of d[k]) if(r[5]&&r[8]>=1) for(const x of norm(r[3]).split(' ')) (NOTEIX[x]=NOTEIX[x]||[]).push([k,r]); }; add(TK.items); }
    if(!['letter','tajweed','madd','ghunnah'].includes(kind)||w.length<4||!raw) return null;   /* a note is borrowed from another ayah only for the same word with the same vowels */ const vw=s=>String(s).replace(/[^\u064B-\u0652\u0670]/g,''), IX=window.MushafCtx&&MushafCtx.idxNow&&MushafCtx.idxNow(); L=(NOTEIX[w]||[]).filter(x=>ok(x[1])&&norm(x[1][3])===w&&(((IX&&IX[x[0]])||{}).u||'').split(' ').some(z=>norm(z)===w&&vw(z)===vw(raw))); if(!L.length) return null; L.sort((x,y)=>score(y[1])-score(x[1])); return {r:L[0][1],k:L[0][0]}; }
  // a place where a caller was corrected for this same kind of mistake (this ayah only)
  function pit(a,word,kind){ if(!TK||!TK.items) return false; const w=norm(word); if(!w) return false; const ks=EK[kind]||EK.letter;
    return rowsAt(a.s+':'+a.a).some(r=>r[5]&&r[2]<7&&r[8]>=1&&ks.includes(r[4])&&norm(r[3]).split(' ').includes(w)&&(RK()==='hafs'||r.riw||['makhraj','sifa','qalqala','letter_dropped','letter_added'].includes(r[4]))); }
  function noteHTML(a,word,kind,names,e){ const c=noteFor(a,word,kind,word,e); if(!c) return ''; const r=c.r, [s,ay]=c.k.split(':').map(Number), n=((names||NAMES())[s-1])||('سورة '+s);
    return '<div class="small" style="margin-top:6px;padding:6px 8px;border-radius:8px;background:#fff8e1;color:#4e342e"><b>تصحيح الشيخ</b> ('+esc(WHO(r))+(c.here?'':'، في «'+esc(r[3])+'» من '+esc(n)+' '+AR(ay))+'): '
      +(r[6]?'الخطأ: '+esc(String(r[6]).replace(/[.،؛ ]+$/,''))+'. الصواب: ':'')+esc(r[7])+'<div>'+ytLink(r[0],startOf(r))+'</div></div>'; }
  let NOTEIX=null;
  // ---------- شرح الحكم نفسه: الشيخ توفيق ضمرة ود. عبد الله الجار الله (his ask Dec 26) ----------
  // data/shuruh.json: t = [key, name, group, [[video, second, 7|8, our words]…], [whole lessons]]; l = the letters; p = «right>said»
  const RT={1:'tabii',2:'lazim',3:'iwad',4:'munfasil',5:'muttasil',6:'leen',7:'arid',13:'izhar',14:'idgham',15:'iqlab',16:'ikhfa',17:'meem',18:'idghamM',19:'ikhfaM',20:'ghunnah',21:'ghunnah',22:'kamil',23:'kamil',25:'shadda',28:'hamz',29:'qalqala',30:'wasl',32:'wasl',33:'wasl',34:'wasl',35:'wasl',41:'badal'}, VW={'فتحة':'fatha','ضمة':'damma','كسرة':'kasra','سكون':'sukun'};
  const ALLR=new Set(['ghunnah','ikhfa','iqlab','ikhfaM','lazim','qalqala','shadda','fatha','damma','kasra','sukun','tawlid','haraka','iwad']);   // what they say of these holds for every riwaya; the rest was said for Hafs
  const top1=k=>SH&&SH.t.find(x=>x[0]===k);
  function clipsOf(e){ if(!SH||!e||e.bare||e.talk||e.words||e.ayah||/^(stray|riwaya|tahrir)$/.test(e.kind)) return null; const hf=RK()==='hafs', x=e.exp||'', g=e.got||'', id=((e.rules||[]).find(r=>RT[r[0]])||[])[0]; let k='';
    if(/ۜ/.test(x)||e.kind==='sakt') k=e.saktNone?'':'sakt'; else if(e.kind==='madd'||e.kind==='ghunnah') k=RT[id]||(e.kind==='madd'?'tabii':'ghunnah'); else if(e.kind==='shadda') k='shadda';
    else if(e.kind==='haraka') k=e.sila?'':VW[e.expH]||'haraka'; else if(e.kind==='insert') k=/^[اۥۦ]+$/.test(g)||/[َُِ]$/.test(g)?'tawlid':''; else if(e.kind==='delete'&&/^[اۥۦ]+$/.test(x)) k='tabii';
    else if(e.kind==='tajweed'&&id) k=RT[id];
    if(k) return hf||ALLR.has(k)?(top1(k)||[])[3]:null;
    const L=c=>({'ں':'ن','۾':'م','ۥ':'و','ۦ':'ي','أ':'ء','إ':'ء','ؤ':'ء','ئ':'ء'}[c]||c), a=L(x[0]||''), b=L(g[0]||''); if(!a||a===b&&e.kind==='letter'||!hf&&/[ءرل]/.test(a)) return null; return SH.p[a+'>'+b]||SH.l[a]||null; }
  const shLinks=(L,say)=>L.map((c,i)=>(i||say?'<div class="small" style="margin-top:4px">'+esc(c[3])+'.</div>':'')+ytLink(c[0],Math.max(0,c[1]-2),SHN[c[2]])).join('');
  function ruleHTML(e,noted){ const L=clipsOf(e); if(!L||!L.length) return ''; if(noted) return ytLink(L[0][0],Math.max(0,L[0][1]-2),'شرح الحكم: '+SHN[L[0][2]]);   // a sheikh's own correction of the word stands above: the rule is one line
    return '<div class="small" style="margin-top:6px;padding:6px 8px;border-radius:8px;background:#fff8e1;color:#4e342e"><b>شرح الشيخ</b>'+shLinks(L,1)+'</div>'; }
  // under a rule of the word's panel, by the rule's name there
  const RN={'الإظهار المطلق':'mutlaq','الراء: التفخيم والترقيق':'ra','لام لفظ الجلالة':'jalalah','المد الطبيعي':'tabii','المد اللازم':'lazim','مد العوض':'iwad','المد المنفصل':'munfasil','المد المتصل':'muttasil','مد اللين':'leen','المد العارض للسكون':'arid','الإظهار الحلقي':'izhar','إدغام بغنة':'idgham','إقلاب':'iqlab','إخفاء حقيقي':'ikhfa','الإظهار الشفوي':'meem','إدغام الميم الساكنة':'idghamM','إخفاء شفوي':'ikhfaM','نون مشددة':'ghunnah','ميم مشددة':'ghunnah','إدغام كامل':'kamil','إدغام ناقص':'kamil','قلقلة':'qalqala','الإظهار مع السكت':'sakt','مد البدل':'badal'};
  const nameHTML=n=>{ const k=RN[n], t=k&&(RK()==='hafs'||ALLR.has(k))&&top1(k); return t&&t[3].length?'<div>'+t[3].map(c=>ytLink(c[0],Math.max(0,c[1]-2),SHN[c[2]])).join(' ')+'</div>':''; };
  // the window «دروس الصفحة»: five chapters and the letters on one screen; a touch opens a chapter's rules, then the rule, in the same place
  const chip=(k,t)=>'<button type="button" class="shc" data-shr="'+k+'">'+esc(t)+'</button>';
  const GR={noon:'النون والميم والإدغام',madd:'المدود',letter:'المخارج والصفات',ada:'إتقان الأداء',waqf:'الوقف والابتداء'}, back=(k,t)=>'<button type="button" class="shc on" data-shr="'+k+'">‹ '+t+'</button>';
  const shGrid=()=>'<div class="shg">'+Object.keys(GR).map(g=>chip('g'+g,GR[g])).join('')+'</div><div class="shg shl">'+Object.keys(SH.l).map(c=>chip('l'+c,c)).join('')+'</div>';
  const shGroup=g=>back('','رجوع')+'<div class="shg" style="margin-top:8px">'+SH.t.filter(x=>x[2]===g).map(x=>chip(x[0],x[1])).join('')+'</div>';
  function shOne(k){ const t=k[0]==='l'&&k.length===2?[k,'حرف '+(k[1]==='ء'?'الهمزة':k[1]),'',SH.l[k[1]],[]]:top1(k), n=t[4].length; return back(t[2]&&'g'+t[2],'رجوع')+'<b style="font-size:19px;color:#1f5f35;margin-inline-start:10px">'+esc(t[1])+'</b>'+shLinks(t[3],1)
    +(n?'<div class="small" style="margin-top:8px">'+(n===1?'الدرس كاملًا:':'الدروس كاملة:')+'</div>'+t[4].map(v=>'<a class="play" style="text-decoration:none;display:inline-block;margin-top:4px" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+encodeURIComponent(v[0])+'">▶ '+esc(v[2])+'</a>').join(' '):''); }
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-shr]'), h=b&&b.closest('.shb'); if(!h||!SH) return; const k=b.dataset.shr, g=k[0]==='g'&&GR[k.slice(1)]; h.innerHTML=!k?shGrid():g?shGroup(k.slice(1)):shOne(k); });
  // Sheikh Ahmed Amer. Lesson links use the publisher's ranges. Only a time
  // supported by captions opens within an episode. These new lessons are for study only.
  const amerLessons = [
    ['Gwe3-xpLgmM',1,1,7,'اقرأ كتابك · الحلقة ٢'],
    ['qlixMr4fNEE',2,21,24,'اقرأ كتابك · الحلقة ٨'],
    ['urZuynqFidM',2,34,37,'اقرأ كتابك · الحلقة ١٢'],
    ['3Tflt06oANU',2,54,57,'أحكام التلاوة · الحلقة ١٤'],
    [39603, 1, 1, 7, "مع الوحي"],
    [70771, 1, 1, 7, "نور على نور · أخطاء الفاتحة"],
    [50559, 2, 1, 5, "مع الوحي"],
    [51253, 2, 6, 20, "مع الوحي"],
    [51598, 2, 21, 25, "مع الوحي"],
    [41173, 2, 26, 33, "مع الوحي"],
    [41540, 2, 34, 43, "مع الوحي"],
    [68809, 2, 44, 54, "مع الوحي"],
    [42321, 2, 55, 59, "مع الوحي"],
    [42752, 2, 67, 74, "مع الوحي"],
    [43174, 2, 84, 91, "مع الوحي"],
    [42617, 2, 255, 255, "مع الوحي"]
  ];
  // The key includes the verse. Each form is copied verbatim from the bundled
  // Hafs text, including small alif. Never use norm() or other-verse fallback.
  const amerFocus = {
    "1:4": {
      "form": "مَـٰلِكِ",
      "at": 966,
      "on": {
        "haraka": "ك"
      },
      "tip": "عند الوصل بيّن كسرة الكاف قبل الانتقال إلى الياء."
    },
    "1:5": {
      "form": "إِيَّاكَ",
      "at": 999,
      "on": {
        "shadda": "ي"
      },
      "tip": "أعطِ الياء المشدّدة حقّها، ثم انتقل إلى الألف."
    },
    "1:6": {
      "form": "ٱلْمُسْتَقِيمَ",
      "at": 1096,
      "on": {
        "letter": "ست"
      },
      "tip": "بيّن السين الساكنة ورقّق التاء قبل القاف. انتبه ألّا تتحوّل التاء إلى طاء."
    },
    "1:7": {
      "form": "ٱلَّذِينَ",
      "at": 1121,
      "on": {
        "letter": "ذ"
      },
      "tip": "أخرج الذال من طرف اللسان مع أطراف الثنايا العليا."
    },
    "2:24": {
      "form": "ٱلنَّارَ",
      "on": {
        "ghunnah": "ن",
        "shadda": "ن",
        "letter": "ن"
      },
      "tip": "رقّق النون والألف التابعة لها، وأعطِ النون المشددة غنّتها. الراء هنا مفتوحة مفخّمة."
    },
    "2:36": {
      "form": "ٱلشَّيْطَـٰنُ",
      "on": {
        "shadda": "ش",
        "letter": "ش"
      },
      "tip": "رقّق الشين المشدّدة، ثم انطق ياء اللين الساكنة من غير ألف قبلها، وفخّم الطاء."
    },
    "2:57": {
      "form": "يَظْلِمُونَ",
      "on": {
        "letter": "ل",
        "haraka": "ل"
      },
      "tip": "انتقل من الظاء المفخّمة إلى لام مرقّقة مكسورة من غير إطالة الكسرة.",
      "at": 159,
      "model": true
    },
    "2:75": {
      "form": "أَفَتَطْمَعُونَ",
      "print": true,
      "on": {
        "letter": "أفتمط"
      },
      "tip": "رقّق الهمزة والفاء والتاء والميم، واجعل التفخيم للطاء دون أن يمتدّ إلى ما يجاورها."
    }
  };
  const amerHafs=()=>{try{return !!window.Riw && window.Riw.cur()==='hafs';}catch(_){return false;}};
  const covers=(v,a)=>a && v[1]===a.s && Number.isInteger(a.a) && a.a>=v[2] && a.a<=v[3];
  const amerTitle='الشيخ أحمد عامر';
  function amerLesson(v){
    const label=v[4]+' · '+(NAMES()[v[1]-1]||(v[1]===1?'الفاتحة':'البقرة'))+' '+AR(v[2])+(v[2]===v[3]?'':'–'+AR(v[3]))+(v[5]?' · '+CWm(v[5]):'');
    const url=typeof v[0]==='number'?'https://way2allah.com/khotab-item-'+v[0]+'.htm':
      'https://www.youtube.com/watch?v='+encodeURIComponent(v[0]);
    return '<div data-amer="lesson"><a class="play" style="display:inline-block;margin:4px;text-decoration:none" target="_blank" rel="noopener noreferrer" href="'+url+'">'+esc(label)+' ↗</a></div>';
  }
  // data/amer.json (talks/build_amer.py): his own channel's lessons for every ayah: surah -> [from, to, video, episode, 1 = the short series | 2 = «اقرأ كتابك», minutes]
  const CWm=m=>m===1?'دقيقة':m===2?'دقيقتان':AR(m)+(m<=10?' دقائق':' دقيقة');
  const amerRows=list=>{ if(!AM) return []; const out=[], seen=new Set();
    for(const a of list) for(const x of AM[a.s]||[]) if(Number.isInteger(a.a) && a.a>=x[0] && a.a<=x[1] && !seen.has(x[2])){ seen.add(x[2]); out.push([x[2],a.s,x[0],x[1],(x[4]===1?'أحكام التلاوة ':'اقرأ كتابك ')+AR(x[3]),x[5]]); }
    return out; };
  // at a mistake: one line, his lesson on that very ayah (the short one first)
  function amerAt(a){ const v=a && amerHafs() && amerRows([a])[0]; return v?'<div data-amer="at" style="margin-top:6px"><a class="play" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+encodeURIComponent(v[0])+'">▶ '+amerTitle+' يعلّم هذه الآية<span class="small"> · '+CWm(v[5])+' في يوتيوب</span></a></div>':''; }
  function amerPages(list,word){
    if(!amerHafs()) return '';
    const token=word && list.length===1 && amerFocus[list[0].s+':'+list[0].a];
    const skipFull=token && token.form===word && !token.at && !token.print;
    const rows=amerRows(list), have=new Set(rows.map(v=>v[0]));
    const found=(skipFull?[]:rows).concat(amerLessons.filter(v=>!have.has(v[0]) && !(skipFull && typeof v[0]==='string') && !(rows.length && typeof v[0]==='string') && list.some(a=>covers(v,a))));
    if(!found.length) return '';
    return '<details class="durS" name="durS" data-amer="page"><summary>'+IC('lesson')+' '+amerTitle+' · دروس الآيات</summary>'
      +found.map(amerLesson).join('')+'<div class="small">كل رابط يفتح الحلقة كاملة خارج التطبيق.</div></details>';
  }
  function amerWord(a,word,err){
    if(!amerHafs() || !a || !Number.isInteger(a.s) || !Number.isInteger(a.a) || !word) return '';
    const f=amerFocus[a.s+':'+a.a];
    if(!f || f.form!==word) return '';
    if(err){
      if(err.bare || err.talk || err.words || err.ayah || !Object.prototype.hasOwnProperty.call(f.on,err.kind)) return '';
      const ch=String(err.exp||'').charAt(0).replace('ں','ن').replace('ء','أ');
      if(!ch || !f.on[err.kind].includes(ch)) return '';
    }
    const v=amerLessons.find(item=>typeof item[0]==='string' && covers(item,a));
    if(!v && !f.print) return '';
    const link=f.print?'<div class="small">حوار الشيخ مع صحيفة البيان، ٣٠ سبتمبر ٢٠٠٧.</div>':
      Number.isInteger(f.at)?ytLink(v[0],f.at,f.model?'اسمع التلاوة':'اسمع الشرح').replace('rel="noopener"', 'rel="noopener noreferrer"')+'<div class="small">توقيت تقريبي من تفريغ الحلقة.</div>':
      amerLesson(v)+'<div class="small">حلقة الآية كاملة. التدريب من مراجع التجويد.</div>';
    const title=f.print?'تنبيه من حوار '+amerTitle:f.model?'تدريب مستقل · تلاوة '+amerTitle:Number.isInteger(f.at)?'موضع الشرح · '+amerTitle:'تدريب على الكلمة · درس '+amerTitle;
    return '<div class="err ada" data-amer="focus" style="margin:8px 0;padding:9px 12px;border-inline-start:3px solid #287559;line-height:1.8;overflow-wrap:anywhere">'
      +'<b>'+title+'</b><div>'+esc(f.tip)+'</div>'+link+'</div>';
  }
  function clipHTML(a,word,kind,box,names,e){
    const tip=e && e.kind===kind ? amerWord(a,word,e) : '';
    return tip + otherClipHTML(a,word,kind,box,names,e) + (e && !tip ? amerAt(a) : '');
  }

  function otherClipHTML(a,word,kind,box,names,e){ const c=clipFor(a,word,kind); if(!c||!c.r[12]){ const n=noteHTML(a,word,kind,names,e); return n+ruleHTML(e,n); } const r=c.r, [s,ay]=c.k.split(':').map(Number), n=((names||NAMES())[s-1])||('سورة '+s);
    const who=r[2]===1?'الشيخ صابر عبد الحكم':'د. أيمن سويد';
    const what=c.how==='word'?'متصلٌ أخطأ في «'+esc(r[3])+'» ('+esc(n)+' '+AR(ay)+')':'خطأ من النوع نفسه ('+esc(KN[r[4]]||'تنبيه')+') في «'+esc(r[3])+'»، '+esc(n)+' '+AR(ay);
    return '<div style="margin-top:6px"><button class="play" data-ada="'+esc(r[0])+'" data-t="'+r[10]+'" data-e="'+r[11]+'" data-box="'+box+'">▶ اسمع تصحيح الشيخ<span class="small"> · '+(d=>d===1?'ثانية واحدة':d===2?'ثانيتان':AR(d)+(d>=3&&d<=10?' ثوانٍ':' ثانية'))(r[11]-r[10])+'</span></button>'
      +'<div class="small">'+what+'، ويصحّحه '+who+'.'+(r[6]?' الخطأ: '+esc(r[6]):'')+'</div><div id="'+box+'"></div></div>'; }
  function pageTalks(list){ const out=[]; for(const a of list) for(const r of talkRows(a,'')) out.push([a,r]); return out; }
  return {load,ready,swPage,sbAyah,wordHTML,pageHTML,talkRows,pageTalks,clipFor,clipHTML,noteFor,noteHTML,ruleHTML,nameHTML,clipsOf,pit,yt:ytLink};
})();
