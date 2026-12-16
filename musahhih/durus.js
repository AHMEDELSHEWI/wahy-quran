// دروس الشيوخ لكل صفحة وآية: د. أيمن سويد «برنامج تصحيح التلاوة» (صفحة صفحة)،
// والشيخ صابر عبد الحكم «برنامج تصحيح التلاوة» على إذاعة القرآن/المجد (آيات محددة).
// تشغيل من يوتيوب فقط (embed/link)، لا نسخ لأي فيديو. الأزرار تستعمل نفس مشغّل ada.js (data-ada).
window.Durus=(()=>{
  let SW=null, SB=null, loading=null;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  function load(){ if(loading) return loading;
    loading=Promise.all([fetch('data/suwaid.json?v=2').then(r=>r.json()),fetch('data/saber.json?v=1').then(r=>r.json())]).then(([a,b])=>{ SW=a.eps; SB=b.eps; }).catch(e=>{ loading=null; throw e; });
    return loading; }
  const ready=()=>!!(SW&&SB);
  // Suwaid: [id, fromPage, toPage, kind('',r2,intro)]
  function swPage(p){ if(!SW) return []; return SW.filter(e=>e[3]!=='intro'&&e[1]<=p&&p<=e[2]).sort((x,y)=>(x[3]==='r2')-(y[3]==='r2')||(x[2]-x[1])-(y[2]-y[1])); }
  const swIntro=()=>SW?SW.filter(e=>e[3]==='intro'):[];
  // Saber: [id, ep, surah, fromAyah, toAyah]
  function sbAyah(s,a){ if(!SB) return []; return SB.filter(e=>e[2]===s&&e[3]<=a&&a<=e[4]); }
  function sbAyat(list){ if(!SB) return []; const out=[], seen=new Set();
    for(const x of list) for(const e of sbAyah(x.s,x.a)) if(!seen.has(e[0])){ seen.add(e[0]); out.push(e); }
    return out.sort((x,y)=>x[2]-y[2]||x[3]-y[3]); }
  const NAMES=()=>((typeof D!=='undefined'&&D&&D.names)||[]);
  function swBtn(e,box){ const r=e[1]===e[2]?'صفحة '+AR(e[1]):'الصفحات '+AR(e[1])+'–'+AR(e[2]);
    return '<button class="play" data-ada="'+esc(e[0])+'" data-t="0" data-box="'+box+'">▶ '+(e[3]==='r2'?'إعادة مراجعة · ':'')+r+'</button>'; }
  function sbBtn(e,box){ const n=NAMES()[e[2]-1]||('سورة '+e[2]);
    return '<button class="play" data-ada="'+esc(e[0])+'" data-t="0" data-box="'+box+'">▶ الحلقة '+AR(e[1])+'<span class="small"> · '+esc(n)+' '+AR(e[3])+'–'+AR(e[4])+'</span></button>'; }
  // قسم صغير داخل لوحة الكلمة: درس الصفحة + حلقة الشيخ صابر لهذه الآية
  function wordHTML(a,page){ if(!ready()) return '';
    const sw=swPage(page).slice(0,2), sb=sbAyah(a.s,a.a).slice(0,2); if(!sw.length&&!sb.length) return '';
    let h='<h4 style="margin:14px 0 4px">'+(window.ICO?ICO.book:'')+' دروس الشيوخ في هذا الموضع</h4><div class="err ada" style="border-color:#2e7d32">';
    if(sw.length) h+='<div><span class="t">د. أيمن سويد — درس هذه الصفحة</span></div><div class="adal">'+sw.map(e=>swBtn(e,'durw')).join('')+'</div>';
    if(sb.length) h+='<div style="margin-top:6px"><span class="t">الشيخ صابر عبد الحكم يصحّح تلاوة المتصلين في هذه الآية</span></div><div class="adal">'+sb.map(e=>sbBtn(e,'durw')).join('')+'</div>';
    return h+'<div id="durw"></div></div>'; }
  // نافذة «دروس الصفحة»
  function pageHTML(page,list){ let h='';
    const sw=swPage(page);
    h+='<div class="err ada" style="border-color:#2e7d32"><div><span class="t">'+(window.ICO?ICO.book:'')+' درس الشيخ د. أيمن سويد لهذه الصفحة</span><span class="tag">برنامج تصحيح التلاوة</span></div>';
    h+=sw.length?'<div class="adal">'+sw.map(e=>swBtn(e,'durp')).join('')+'</div>':'<div class="small">لا توجد حلقة لهذه الصفحة في القائمة (الصفحات ٤٦٤–٤٧٦ و٥٠٩ غير موجودة فيها).</div>';
    h+='<div id="durp"></div></div>';
    const sb=sbAyat(list);
    h+='<div class="err ada" style="border-color:#1565c0"><div><span class="t">'+(window.ICO?ICO.radio:'')+' الشيخ صابر عبد الحكم يصحّح للمتصلين</span><span class="tag">من سورة الحج والمفصّل</span></div>';
    h+=sb.length?'<div class="adal">'+sb.map(e=>sbBtn(e,'durs')).join('')+'</div>':'<div class="small">حلقات الشيخ صابر المنشورة تبدأ من سورة محمد إلى آخر المصحف، إضافةً إلى سورة الحج والفاتحة. لا توجد بعدُ حلقة لهذه الصفحة.</div>';
    h+='<div id="durs"></div></div>';
    const it=swIntro(); if(it.length) h+='<details style="margin-top:8px"><summary>مقدمات دورة الشيخ أيمن سويد</summary><div class="adal">'+it.map((e,i)=>'<button class="play" data-ada="'+esc(e[0])+'" data-t="0" data-box="duri">▶ '+['مقدمة الدورة','كيف وصلنا القرآن','فوائد ونصائح'][i]+'</button>').join('')+'</div><div id="duri"></div></details>';
    return h; }
  return {load,ready,swPage,sbAyah,wordHTML,pageHTML};
})();
