// Tafsir per ayah. Texts are read at the moment you open them, from the open
// collection github.com/spa5k/tafsir_api (MIT; texts from QUL / altafsir.com),
// served by jsDelivr. Nothing of the tafsir books is stored in this repository.
(function(){
  const BASE='https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@1.2.3/tafsir/';
  const LIST=[
    // [slug, name, language, main?]
    ['ar-tafsir-muyassar','التفسير الميسر','ar',1],
    ['ar-tafsir-al-mukhtasar','المختصر في التفسير','ar',1],
    ['ar-tafsir-ibn-kathir','تفسير ابن كثير','ar',1],
    ['ar-tafsir-al-baghawi','تفسير البغوي','ar',1],
    ['tafsir-ibn-al-qayyim','تفسير ابن القيم','ar',1],
    ['tafsir-ibn-al-jawzi','تفسير ابن الجوزي','ar',1],
    ['ar-tafsir-as-saadi','تفسير السعدي','ar',0],
    ['ar-tafsir-al-tabari','تفسير الطبري','ar',0],
    ['ar-tafseer-al-qurtubi','تفسير القرطبي','ar',0],
    ['ar-tafsir-al-jalalayn','تفسير الجلالين','ar',0],
    ['adwa-al-bayan','أضواء البيان','ar',0],
    ['tafsir-ibn-uthaymeen','تفسير ابن عثيمين','ar',0],
    ['ar-tafsir-al-wasit','التفسير الوسيط','ar',0],
    ['tafsir-al-adawi','تفسير العدوي','ar',0],
    ['adawi-ibn-kathir','مختصر ابن كثير للعدوي','ar',0],
    ['adawi-rabbaniyin','الربانيين للعدوي','ar',0],   // juz Amma only: its name shows there alone
    ['en-bridges','ترجمة فاضل سليمان للقراءات العشر','en',1],   // bridges.js: only from his own copy of the printed book
    ['en-tafisr-ibn-kathir','تفسير ابن كثير (مترجمًا إلى الإنجليزية)','en',1],
    ['en-tafsir-al-mukhtasar','المختصر في التفسير (مترجمًا إلى الإنجليزية)','en',1],
    ['en-tafsir-maarif-ul-quran','معارف القرآن (بالإنجليزية)','en',1],
    ['en-al-jalalayn','تفسير الجلالين (مترجمًا إلى الإنجليزية)','en',0],
    ['en-tafsir-ibn-abbas','تنوير المقباس المنسوب إلى ابن عباس (مترجمًا إلى الإنجليزية)','en',0],
    ['en-asbab-al-nuzul-by-al-wahidi','أسباب النزول للواحدي (مترجمًا إلى الإنجليزية)','en',0],
  ];
  const NAME={}; for(const t of LIST) NAME[t[0]]=t;
  const cache=new Map();
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let cur='ar-tafsir-muyassar'; // (it opens on the last book chosen that has its own pages; a typed text is only for the ayah it was opened at)
  try{ const v=localStorage.getItem('mus.tafsir'); if(v&&/^kt-/.test(v)) cur=v; else if(v&&NAME[v]&&((window.TafScan&&TafScan.has(v))||(v==='en-bridges'&&window.Bridges))) cur=v; }catch(e){}

  function clean(t){
    t=String(t||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|h\d|li)>/gi,'\n').replace(/<[^>]*>/g,'');
    t=t.replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
    return t.replace(/\r/g,'').replace(/\n{3,}/g,'\n\n').trim();
  }
  async function get(slug,s,a){
    const k=slug+'/'+s+'/'+a; if(cache.has(k)) return cache.get(k);
    const ac=typeof AbortController!=='undefined'?new AbortController():null, tm=ac&&setTimeout(()=>ac.abort(),15000);
    const p=fetch(BASE+k+'.json',ac?{signal:ac.signal}:undefined).finally(()=>tm&&clearTimeout(tm)).then(r=>{ if(r.status===404) return null; if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(j=>j&&clean(j.text)?clean(j.text):null);
    cache.set(k,p); p.catch(()=>cache.delete(k)); return p;
  }
  // Some books explain several ayat together and leave the others empty:
  // then look back up to 8 ayat in the same surah.
  async function find(slug,s,a){
    // the ayah itself first; the ones before it are asked together, not one after another
    const t0=await get(slug,s,a); if(t0) return {t:t0,from:a};
    const B=[]; for(let b=a-1;b>=Math.max(1,a-8);b--) B.push(b);
    const R=await Promise.allSettled(B.map(b=>get(slug,s,b)));
    for(let i=0;i<B.length;i++){ if(R[i].status==='fulfilled'&&R[i].value) return {t:R[i].value,from:B[i]}; if(R[i].status==='rejected') throw R[i].reason; }
    return null;
  }

  // his rule: a tafsir is the edited printed edition's own page (tafscan.js); a book whose pages are not tied yet stays apart,
  // named for what it is, a typed text
  const scan=slug=>!!(window.TafScan&&TafScan.has(slug));
  function html(){
    const chip=t=>'<button class="tf'+(t[0]===cur?' on':'')+'" data-tf="'+t[0]+'"'+'>'+esc(t[2]==='en'?t[1].replace(/ \((?:مترجمًا إلى الإنجليزية|بالإنجليزية)\)$/,''):t[1])+'</button>';   // (the group's own title says they are in English)
    const S=LIST.filter(t=>scan(t[0])), T=LIST.filter(t=>!scan(t[0])&&t[2]!=='en'), E=LIST.filter(t=>!scan(t[0])&&t[2]==='en'&&(t[0]!=='en-bridges'||window.Bridges)), more=(h,L)=>L.length?'<details class="tfmore"'+(L.some(t=>t[0]===cur)?' open':'')+'><summary>'+h+'</summary><div class="tfl">'+L.map(chip).join('')+'</div></details>':'';
    return '<div id="tafsirH" hidden></div>'
      +'<div class="tfl tfmain">'+S.map(chip).join('')+'</div>'
      +more('تفاسير بنص مكتوب، لا صفحات كتاب',T)+more('التفسير بالإنجليزية',E)
      +'<div id="tfBox" class="tfbox"></div>';
  }

  let seq=0;
  async function show(s,a,asked){
    const box=document.getElementById('tfBox'); if(!box) return;
    const my=++seq;
    // the last book is opened again at every ayah; one that has no file here is not, or its screen «choose the file» would stand at every word
    if(cur==='en-bridges'&&!asked&&window.Bridges&&!(await Bridges.has())){ if(my!==seq) return; cur='ar-tafsir-muyassar'; document.querySelectorAll('[data-tf]').forEach(x=>{ x.classList.toggle('on',x.dataset.tf===cur); if(x.dataset.tf==='en-bridges'){ const g=x.closest('.tfmore'); if(g) g.open=false; } }); }
    // (a book of the library, kutub.js: its index comes first; where it cannot be had, or the book has nothing on this ayah and was not asked for, the short tafsir stands in)
    if(/^kt-/.test(cur)&&!asked){ let has=0; try{ has=window.Kutub&&(await Kutub.at('taf',s,a)).some(x=>x[1].includes(cur.slice(3))); }catch(e){} if(my!==seq) return; if(!has) cur='ar-tafsir-muyassar'; document.querySelectorAll('[data-tf]').forEach(x=>x.classList.toggle('on',x.dataset.tf===cur)); }
    if(my!==seq) return; const t=NAME[cur];
    if(scan(cur)){ box.setAttribute('dir','rtl'); box.classList.add('tfscan'); TafScan.fill(box,cur,s,a,()=>my===seq&&box.isConnected); return; }
    if(cur==='en-bridges'&&window.Bridges){ box.classList.add('tfscan'); await Bridges.fill(box,s,a,()=>my===seq&&box.isConnected); return; }
    box.classList.remove('tfscan'); box.setAttribute('dir',t[2]==='en'?'ltr':'rtl');
    box.innerHTML='<div class="small">جارٍ فتح '+esc(t[1])+'…</div>';
    let r;
    try{ r=await find(cur,s,a); }
    catch(e){ if(my!==seq) return; box.setAttribute('dir','rtl'); box.innerHTML='<div class="small">لم أستطع فتح التفسير الآن. يحتاج التفسير إلى اتصال بالإنترنت، فحاول مرة أخرى بعد قليل.</div>'; return; }
    if(my!==seq) return;
    if(!r){ box.setAttribute('dir','rtl'); box.innerHTML='<div class="small">لا يوجد في '+esc(t[1])+' كلام عن هذه الآية. اختر تفسيرًا آخر.</div>'; return; }
    const note=r.from!==a?'<div class="small" dir="rtl">هذا الكتاب شرح هذه الآية مع الآية '+String(r.from).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])+(window.MushafCtx&&MushafCtx.hn?MushafCtx.hn(s,r.from):'')+' قبلها، وهذا كلامه هناك.</div>':'';
    const paras=r.t.split(/\n+/).map(p=>'<p>'+esc(p)+'</p>').join('');
    const long=r.t.length>1400;
    box.innerHTML='<div class="tfh"><b>'+esc(t[1])+'</b></div>'+note
      +'<div class="tftext'+(long?' cut':'')+'">'+paras+'</div>'
      +(long?'<button class="tfall">'+'أكمل القراءة'+'</button>':'')
      +'<div class="small" dir="rtl">نص مكتوب من مجموعة تفاسير مفتوحة، ولم تُربط به بعدُ صفحات الكتاب المصوَّرة.</div>';
  }

  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('[data-tf]');
    if(b){ e.stopPropagation(); cur=b.dataset.tf; if(scan(cur)||cur==='en-bridges') try{ localStorage.setItem('mus.tafsir',cur); }catch(x){}
      document.querySelectorAll('[data-tf]').forEach(x=>x.classList.toggle('on',x.dataset.tf===cur));
      const h=document.getElementById('tafsirH'); if(h&&h.dataset.s){ const p=show(+h.dataset.s,+h.dataset.a,1), g=b.closest('.tfmore'); if(g) p.then(()=>{ g.style.scrollMarginTop='72px'; g.scrollIntoView({block:'start'}); }); } return; }   // (the English group stands low: bring it and what it opens into view)
    const m=e.target.closest&&e.target.closest('.tfall');
    if(m){ const x=m.parentNode.querySelector('.tftext'); if(x) x.classList.remove('cut'); m.remove(); }
    const j=e.target.closest&&e.target.closest('.tfjump');
    if(j){ const h=document.getElementById('tafsirH'); if(h&&h.scrollIntoView) h.scrollIntoView({behavior:'smooth',block:'start'}); }
  },true);

  window.Tafsir={LIST,html,show,clean,find,
    mount(s,a,D){ if(D&&window.TafScan) TafScan.use(D); const h=document.getElementById('tafsirH'); if(!h) return; h.dataset.s=s; h.dataset.a=a; document.querySelectorAll('[data-tf]').forEach(x=>{ if(window.TafScan&&!TafScan.on(x.dataset.tf,s)&&x.dataset.tf!==cur) x.hidden=true; }); const m=document.querySelector('#wdBody .tfmain'); if(m&&window.Kutub) Kutub.tafsirs(m,s,a,cur); show(s,a); }};
})();
