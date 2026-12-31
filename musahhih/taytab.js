/* مُصحِّح التلاوة — مصاحف التيسير من جدول الروايات نفسه (his ask Dec 24: «استفد كذلك من تطبيق وحي مصاحف التيسير»): القراءة ثم الرواية ثم
   الطريق. The riwaya table of «المصحف والرواية» shows, while «التيسير» is chosen, each file's size, how far its download is, or «محفوظ»; a rawi
   is one tap, his tariq stands in the awjuh as before, and the download can be cancelled. The files are the publisher's own free PDFs, the
   sizes are theirs (read Dec 24); nothing is copied here. */
(()=>{ const $=id=>document.getElementById(id), AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const MB={TayseerHafs:80378601,TayseerHafsKasr:82945169,TayseerAsem:84675793,TayseerWarsh:92511141,TayseerWarshAsbhany:104134334,TayseerKaloon:86290129,TayseerKathir:89921415,TayseerDoryBasry:95654697,TayseerSosy:94827414,TayseerHesham:98029407,
  TayseerThakwan:99763653,TayseerKhalafHamza:99501270,TayseerKhalafHamzaTayeba:94283556,TayseerKhallad:100922843,TayseerKesay:89815203,TayseerJafar:88467909,TayseerYakob:93931908,TayseerKhalaf10:87718367};
const mb=b=>AR(Math.round(b/1048576)), OWN={}; let want=false, tick=0;
const src=()=>{ try{ return localStorage.getItem('mus.riwSrc')==='taysir'; }catch(e){ return false; } }, put=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
const shown=()=>!!(window.MushafCtx&&MushafCtx.view&&MushafCtx.view()==='imgriw'&&src());
// the state of one file: saved on the phone, on its way (with how much of it is here), or not brought yet
function st(key){ if(OWN[key]) return {s:'done'}; const x=window.TayStat?TayStat(key):null; if(x&&x.s==='done') return MB[key]&&x.b&&x.b<MB[key]*0.8?{s:'cut'}:{s:'done'}; if(x&&x.s==='run') return {s:'run',b:+x.b||0,t:+x.t||MB[key]||0,paused:x.why==='paused'}; return {s:x&&x.s==='fail'?'fail':'none'}; }
const size=key=>MB[key]?mb(MB[key])+' ميغابايت':'';
const pct=x=>x.t>0?Math.min(99,Math.floor(x.b*100/x.t)):0;
function smallTxt(key){ const x=st(key); return x.s==='done'?'محفوظ':x.s==='cut'?'ناقص':x.s==='run'?'يُنزَّل '+AR(pct(x))+'٪':size(key); }
function lineTxt(t){ const x=st(t.key); return x.s==='done'?'محفوظ في هاتفك، ويُفتح دون إنترنت.':x.s==='cut'?'ملفه في هاتفك ناقص: افتحه ثم المس «نزِّل الملف من جديد».':x.s==='run'?(x.paused?'متوقف حتى يعود الاتصال: ':'يُنزَّل الآن: ')+mb(x.b)+' من '+mb(x.t)+' ميغابايت':size(t.key)+(window.MusahhihLib?'. يُنزَّل عند «تم»، ثم يبقى في هاتفك دون إنترنت.':'. تنزيله من تطبيق أندرويد.'); }
const T=window.TayTab={MB,size,st,pct,mb,
  on:()=>want, set(v){ want=!!v; const d=$('musD'); if(d) d.classList.toggle('twant',want); if(want) T.own(); T.follow(); },
  open(){ T.set(shown()); },                      // the sheet opens on what the screen shows
  small:k=>{ const t=RiwPage.tay(k); return t?'<span data-tk="'+t.key+'"'+(st(t.key).s==='done'?' class="tok"':'')+'>'+smallTxt(t.key)+'</span>':''; },
  hint:()=>shown()&&window.TayShown&&TayShown()&&window.TayBayan?'<div class="tayl"><div class="tayn"><b>تقرأ الآن</b><span class="tayi">'+TayBayan.info(Riw.cur())+'</span></div><button type="button" class="tayg" data-tg="1">المقدمة والعلامات</button></div>':'<div class="tayh">'+(window.MusahhihLib?'المس الرواية ليُفتح مصحفها. يُنزَّل أول مرة، ثم يبقى في هاتفك دون إنترنت.':'المس الرواية ليُفتح مصحفها. التنزيل في تطبيق أندرويد.')+'</div>',
  // above the awjuh of the rawi just chosen: which file it is, its size and state; Khalaf's has a second way, from the Tayyiba
  line(k){ const t=RiwPage.tay(k); if(!t) return ''; const x=st(t.key), alt=RiwPage.tayAlt(k);
    return '<div class="tayl"><div class="tayn"><b>مصحف التيسير: '+t.title+'</b><span data-tl="'+t.key+'">'+lineTxt(t)+'</span>'+(window.TayBayan?'<span class="tayi">'+TayBayan.info(k)+'</span>':'')+'</div>'+(x.s==='run'?'<button type="button" data-tx="'+t.key+'">إلغاء التنزيل</button>':'')+'</div>'
      +(alt?'<div class="taya" role="group" aria-label="طريق المصحف">'+alt.map(a=>'<button type="button" data-tq="'+a[0]+'" aria-pressed="'+a[2]+'">'+a[1]+'</button>').join('')+'</div>':''); },
  // a rawi touched while «التيسير» is chosen: his Taysir mushaf is the page from now on
  before(k){ if(want){ put('mus.riwSrc','taysir'); if(k!=='hafs') put('mus.riwVw','riw'); } else if(src()) put('mus.riwSrc','damra'); },
  after(){ if(want&&window.RiwPage&&RiwPage.tay()) T.show(); },
  show(){ if(MushafCtx.view()!=='imgriw') setView('imgriw'); else tayRe(); },
  cancel(key){ try{ if(window.MusahhihLib&&MusahhihLib.remove) MusahhihLib.remove('tay_'+key); }catch(e){} RiwPage.tayAnew(key); T.off(key,1); },
  async own(){ try{ const ks=[...new Set(Object.keys(MB))]; await Promise.all(ks.map(async k=>{ OWN[k]=!!(window.OwnLib&&await OwnLib.get('u:taysir:'+k)); })); T.paint(); }catch(e){} },
  paint(){ const d=$('musD'); if(!d) return false; let run=false; d.querySelectorAll('[data-tk]').forEach(e=>{ const x=st(e.dataset.tk), s=smallTxt(e.dataset.tk); if(x.s==='run') run=true; if(e.textContent!==s){ e.textContent=s; e.classList.toggle('tok',x.s==='done'); } });
    d.querySelectorAll('[data-tl]').forEach(e=>{ const t=RiwPage.tay(); if(!t||t.key!==e.dataset.tl) return; const x=st(t.key), s=lineTxt(t); if(x.s==='run') run=true; if(e.textContent!==s) e.textContent=s; const b=d.querySelector('[data-tx]'); if(b&&x.s!=='run') b.remove(); }); return run; },
  follow(){ clearInterval(tick); if(want) tick=setInterval(()=>{ const d=$('musD'); if(!d||!d.open||!want){ clearInterval(tick); return; } T.paint(); },1500); },
  // after a cancel (vec) nothing of it is left on the screen: the 1405 print of the riwaya; Sheikh Damra's page only when he pressed its name (for Hafs, whose mushaf Damra did not print alone, the 1405 print)
  off(key,vec){ put('mus.riwSrc','damra'); T.set(false); try{ delete TAYNO[key]; delete TAYST[key]; }catch(e){} if(!vec&&window.RiwPage&&RiwPage.cur()) tayRe(); else setView('imgvec'); if(window.RiwList) RiwList(); } };
document.addEventListener('click',e=>{ const x=e.target.closest&&e.target.closest('[data-tx],[data-tq],[data-tg]'); if(!x) return; e.stopPropagation(); e.preventDefault();
  if(x.dataset.tg){ const d=$('musD'); if(d&&d.open) d.close(); window.TayIntro&&TayIntro(); return; }
  if(x.dataset.tx){ T.cancel(x.dataset.tx); const d=$('musD'); if(d&&d.open) d.close(); return; }
  put('mus.tayK',x.dataset.tq); T.show(); if(window.RiwDraw) RiwDraw(); },true);
// a wajh that belongs to another file (al-Asbahani for Warsh, shortening for Hafs) brings that file's page
let last=''; document.addEventListener('click',e=>{ if(!e.target.closest||!e.target.closest('[data-wk]')) return; const a=RiwPage.tay(); last=a?a.key:''; setTimeout(()=>{ const b=RiwPage.tay(); if(shown()&&b&&b.key!==last) tayRe(); },30); },true);
const css=document.createElement('style'); css.textContent=`
.tayh{font-size:13.5px;line-height:1.5;color:#3d6b4c;padding:2px 4px 5px}
.rgc .rw small .tok{color:#17603a;font-weight:700}.rgc .rw.on small .tok{color:#fff}
.tayl{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:8px 12px;border:1px solid #2e9e4a;border-radius:12px;background:#f1f8f3}
.tayn{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.tayn b{font-size:15.5px;color:#17603a}.tayn span{font-size:14px;line-height:1.5;color:#1d2b24}
.tayl button{flex:none;min-height:40px;margin:0;padding:4px 12px;border:1px solid #d9b3ae;border-radius:10px;background:#fff;color:#a3261b;font-size:14px;font-weight:700}
.tayl .tayg{border-color:#2e9e4a;color:#17603a}.taya{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 8px}.taya button{min-height:38px;margin:0;border:1px solid #cfe3d6;border-radius:14px;background:#fff;color:#3a5a45;font-size:15px;font-weight:700}.taya button[aria-pressed=true]{background:#1d6b3a;border-color:#1d6b3a;color:#fff}
body.ui2 #musD #views [data-v=imgriw]{display:none!important}body.ui2 #musD .views.seg.three{grid-template-columns:repeat(2,minmax(0,1fr))!important}body.ui2 #musD #views.seg.three [data-v=imgvec]{grid-column:auto}
body.ui2 #musD.twant #musF,body.ui2 #musD.twant #musN,body.ui2 #musD.twant #musTS{display:none!important}body.ui2 #musD.twant .views.seg button[aria-pressed=true]{background:transparent;color:#3a5a45;box-shadow:none}`;
document.head.append(css);
})();
