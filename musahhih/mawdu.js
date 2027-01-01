/* موضوعات الآيات (طلبه ٢٤ ديسمبر ٢٠٢٦: «استفد كذلك من تطبيق سورة البقرة ( بركة )»): every surah in its passages, and the page tinted by them on request.
   The passages and their headings are those of «التفسير الواضح» by Muhammad Mahmud Hijazi, from the book's own index in al-Shamela (book 23589); nothing here is ours.
   data/mawdu.json: {src, s:[ per surah [[first ayah, volume, heading?], …] ]}. The tint is off until he turns it on, and never shows while reciting, on a hidden page
   or over the marks of a recitation. index.html calls Mawdu.paint() at the end of each drawing of the page. */
window.Mawdu=(function(){
'use strict';
const KEY='mus.mawd', URL_='data/mawdu.json?v=1', C=()=>window.MushafCtx;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TINT=['#e4f5e6','#e6effc'];
let DB=null, P=null, FORCE=/[?&]mawd=(1|on|\d+:\d+:on)/.test(location.search);   // FORCE: a trial, not kept
const on=()=>{ if(FORCE) return true; try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; } };
function load(){ return P||(P=fetch(URL_).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(j=>DB=j).catch(e=>{ P=null; throw e; })); }
// the passage of ayah a in surah s: its number in the surah, first and last ayah, volume and heading
function at(s,a){ const L=DB&&DB.s[s-1]; if(!L||!a) return null; let i=0; while(i+1<L.length&&L[i+1][0]<=a) i++; return part(s,i); }
function part(s,i){ const L=DB.s[s-1], x=L[i], n=C().D().counts?C().D().counts[s-1]:0; return {s,i,a:x[0],b:i+1<L.length?L[i+1][0]-1:(n||last(s)),v:x[1],t:YA(x[2]||''),n:L.length}; }
// the book's print leaves the dots of a last ya out («نعم الله على بنى آدم»); on the screen it reads as another word
const YA=t=>t.replace(/(^|\s)(بن|و?نف|غزوت|نعط|الأمان|الوح|النه|يوص|يدع|الإسلام|يجز|تلق|الداخل|تغن)ى(?=\s|؟|$)/g,'$1$2ي');
const LAST={}; function last(s){ if(LAST[s]) return LAST[s]; let m=0; for(const y of C().ayat()) if(y.s===s&&y.a>m) m=y.a; return LAST[s]=m; }
const title=q=>q.t||(q.n===1?'السورة كلها مقطع واحد':'مقطع بلا عنوان في الكتاب');
const range=(q,s)=>{ const a=C().num({s,a:q.a},0), b=C().num({s,a:q.b}); return a===b?'الآية '+AR(a):b===a+1?'الآيتان '+AR(a)+'-'+AR(b):'الآيات '+AR(a)+' إلى '+AR(b); };

// ---------- the page ----------
// items: the words' boxes on the picture (W by H); show: neither reciting nor hidden
function paint(im,items,W,H,show){ const cr=im&&im.closest('.crop'); if(!cr) return; let el=cr.querySelector('.mwd');
  const want=on()&&show&&items&&items.length&&W&&H; if(!want){ if(el) el.remove(); return; }
  if(!DB){ load().then(()=>{ try{ C().redraw(); }catch(e){} }).catch(()=>{}); return; }
  const c=C(), sig=[c.view(),c.page(),im.dataset.rk||'',W,H,items.length].join('|'); if(el&&el.__s===sig) return;
  const rows=[]; let R=null; for(const o of items){ if(o.x0==null||o.x1==null||!/^\d/.test(o.k)) continue; const m=(o.y0+o.y1)/2; if(!R||m<R.y0||m>R.y1){ R=rows.find(r=>m>=r.y0&&m<=r.y1); if(!R) rows.push(R={y0:o.y0,y1:o.y1,w:[]}); } R.w.push(o); }
  if(!rows.length){ if(el) el.remove(); return; } rows.sort((a,b)=>a.y0-b.y0);
  let X0=Infinity, X1=-Infinity; for(const r of rows){ r.w.sort((a,b)=>b.x1-a.x1); r.a=Math.min(...r.w.map(o=>o.x0)); r.b=Math.max(...r.w.map(o=>o.x1)); X0=Math.min(X0,r.a); X1=Math.max(X1,r.b); }
  const pad=W*.006, full=c.page()>2, hh=rows.map(r=>r.y1-r.y0).sort((a,b)=>a-b)[rows.length>>1]; let h='';
  rows.forEach((r,i)=>{ const p=rows[i-1], n=rows[i+1], near=(a,b)=>a&&b&&b.y0-a.y1<hh*.7; const y0=near(p,r)?(p.y1+r.y0)/2:r.y0, y1=near(r,n)?(r.y1+n.y0)/2:r.y1;
    const G=[]; for(const o of r.w){ const [s,a]=o.k.split(':').map(Number), q=at(s,a); if(!q) continue; const g=G[G.length-1]; if(g&&g.s===s&&g.i===q.i){ g.x0=Math.min(g.x0,o.x0); } else G.push({s,i:q.i,x0:o.x0,x1:o.x1}); }
    const wide=full&&(r.b-r.a)>(X1-X0)*.8; G.forEach((g,j)=>{ const x1=j?(G[j-1].x0+g.x1)/2:(wide?X1:r.b)+pad, x0=j<G.length-1?(g.x0+G[j+1].x1)/2:(wide?X0:r.a)-pad;
      h+='<rect x="'+x0.toFixed(1)+'" y="'+(y0-.3).toFixed(1)+'" width="'+(x1-x0).toFixed(1)+'" height="'+(y1-y0+.6).toFixed(1)+'" fill="'+TINT[g.i%2]+'"/>'; }); });
  if(!el){ el=document.createElement('div'); el.className='mwd'; el.style.cssText='position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply'; im.after(el); }
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;display:block">'+h+'</svg>'; el.__s=sig; }

// ---------- the list ----------
const CSS=`.mwl{display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 8px;border-bottom:1px solid var(--line);cursor:pointer;font-size:17px;line-height:1.5}
.mwl i{flex:none;width:12px;align-self:stretch;border-radius:4px;border:1px solid rgba(0,0,0,.08)}.mwl b{flex:1;font-weight:600;color:var(--ink)}.mwl span{flex:none;color:var(--soft);font-size:14px}
.mwl[aria-current=true]{background:#fffbea}
.mwsw{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;font:inherit;font-size:17px;padding:10px 14px;border-radius:12px;border:1px solid #cfe3d6;background:#f4faf6;color:#1f5f35;margin:0 0 6px}
.mwsw[aria-pressed=true]{background:var(--green);color:#fff;border-color:var(--green)}
.mwp{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;padding:8px 10px;border:1px solid #cfe3d6;border-radius:12px;background:#f8fcf9;font-size:16px}.mwp b{flex:1 1 auto}`;
let styled=0; const style=()=>{ if(styled++) return; const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); };
function dialog(){ window.Adawat.style(); style(); let d=document.getElementById('mwD'); if(!d){ d=document.createElement('dialog'); d.id='mwD'; d.className='idx wd adw'; d.innerHTML='<div class="top"><b></b><button class="x">إغلاق</button></div><div class="bd"></div>'; d.querySelector('.x').onclick=()=>d.close(); document.body.appendChild(d); } return d; }
const SRC=()=>'التقسيم والعناوين من «'+esc(DB.src.name)+'» للدكتور '+esc(DB.src.by);
async function open(s,a){ const c=C(); if(!s){ const z=c.sel(), L=c.ayahsOfPage(c.page()).filter(x=>x.a>0), x=z&&L.includes(z)?z:L[0]; if(x){ s=x.s; a=x.a; } else s=1; }
  const d=dialog(), b=d.querySelector('.bd'); d.querySelector('b').textContent='موضوعات السور'; b.innerHTML='<div class="small">جارٍ التحميل…</div>'; if(!d.open) try{ d.showModal(); }catch(e){ d.setAttribute('open',''); }
  try{ await load(); }catch(e){ b.innerHTML='<div class="err">تعذّر التحميل، فتأكد من الاتصال ثم أعد المحاولة.</div>'; return; }
  let S=s, A=a||0, from=0, to=0;
  const names=c.D().names;
  function draw(at0){ d.querySelector('b').textContent='موضوعات سورة '+names[S-1]; const L=DB.s[S-1], cur=A?at(S,A).i:-1, V=[...new Set(L.map(x=>x[1]))];
    b.innerHTML='<button type="button" class="mwsw" aria-pressed="'+on()+'"><span>تلوين الصفحة بحسب الموضوع</span><b>'+(on()?'يعمل':'متوقف')+'</b></button><div class="mwL"></div><div class="srP"></div><div class="small mwS" style="margin-top:6px">'+SRC()+'، '+(V.length>1?'المجلدان '+V.map(AR).join(' و'):'المجلد '+AR(V[0]))+'.</div>';
    const box=b.querySelector('.mwL'), nav=b.querySelector('.srP'), src=b.querySelector('.mwS');
    const row=i=>{ const q=part(S,i); return '<div role="button" tabindex="0" class="mwl" data-i="'+i+'"'+(i===cur?' aria-current="true"':'')+'><i style="background:'+TINT[i%2]+'"></i><b>'+esc(title(q))+'</b><span>'+range(q,S)+'</span></div>'; };
    nav.innerHTML='<button type="button" class="sec">السابقة</button><span>.</span><button type="button" class="sec">التالية</button>';
    const m=parseFloat(getComputedStyle(d).maxHeight), H=Math.min(innerHeight-8,m>0?m:innerHeight), room=H-(box.getBoundingClientRect().top-d.getBoundingClientRect().top)-nav.offsetHeight-src.offsetHeight-26;
    const ends=[0]; let i=0; while(i<L.length){ box.innerHTML=''; let j=i; for(;j<L.length;j++){ box.insertAdjacentHTML('beforeend',row(j)); if(j>i&&box.offsetHeight>room){ box.lastElementChild.remove(); break; } } ends.push(j); i=j; }
    const n=ends.length-1; let p=at0==='end'?n-1:0; if(at0==null&&cur>=0) while(ends[p+1]<=cur) p++; if(typeof at0==='number') p=at0;
    const lay=()=>{ box.innerHTML=''; for(let k=ends[p];k<ends[p+1];k++) box.insertAdjacentHTML('beforeend',row(k)); const [pv,nx]=nav.querySelectorAll('button');
      pv.textContent=p?'السابقة':S>1?'سورة '+names[S-2]:'السابقة'; pv.disabled=!p&&S===1; nx.textContent=p<n-1?'التالية':S<114?'سورة '+names[S]:'التالية'; nx.disabled=p===n-1&&S===114;
      nav.querySelector('span').textContent=n>1?AR(p+1)+' من '+AR(n):'';
      pv.onclick=()=>{ if(p){ p--; lay(); } else { S--; draw('end'); } }; nx.onclick=()=>{ if(p<n-1){ p++; lay(); } else { S++; draw(0); } }; };
    lay(); b.querySelector('.mwsw').onclick=()=>{ toggle(); const w=b.querySelector('.mwsw'); w.setAttribute('aria-pressed',on()); w.querySelector('b').textContent=on()?'يعمل':'متوقف'; };
    box.onclick=e=>{ const r=e.target.closest('[data-i]'); if(!r) return; const q=part(S,+r.dataset.i), x=c.idx()[S+':'+q.a]; if(!x) return; d.close(); document.querySelectorAll('dialog[open]').forEach(z=>z.close()); if(c.pageOf(x)!==c.page()) c.go(c.pageOf(x)); }; }
  b.refit=()=>{ if(d.open) draw(); }; draw(); d.scrollTop=0; }
function toggle(v){ const n=v==null?!on():!!v; FORCE=false; try{ localStorage.setItem(KEY,n?'1':'0'); }catch(e){} const f=()=>{ try{ C().redraw(); }catch(e){} }; f(); if(n&&!DB) load().then(f).catch(()=>{}); }

// ---------- the word panel: the ayah's topic, above its tafsir ----------
function fill(el,s,a){ style(); load().then(()=>{ if(!el.isConnected) return; const q=at(s,a); if(!q) return; el.className='mwp'; el.innerHTML='<b>'+(q.t?'الموضوع: '+esc(q.t):esc(title(q)))+'</b><span class="small">'+range(q,s)+'</span><button type="button" class="go">موضوعات السورة</button>'; el.querySelector('button').onclick=()=>open(s,a); }).catch(()=>{}); }

// ---------- its place in the settings ----------
function button(){ const g=document.querySelector('#toolsD .tgrid'); if(!g) return false; if(document.getElementById('mwBtn')) return true; const b=document.createElement('button'); b.id='mwBtn'; b.type='button';
  b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h8M8 17.5h8"/></svg> موضوعات السور وتلوين الصفحة بها';
  b.onclick=()=>{ if(C()&&C().ayat) open(); }; g.appendChild(b); return true; }
if(!button()) document.addEventListener('DOMContentLoaded',button); setTimeout(button,1500);
if(on()) load().catch(()=>{});
(function(){ const m=/[?&]mawd=([^&]*)/.exec(location.search); if(!m) return; const t=setInterval(()=>{ if(!C()||!C().ayat||!C().ayat()||!C().ayat().length) return; clearInterval(t); const [s,a]=m[1].split(':').map(Number); if(a) setTimeout(()=>open(s,a),600); },200); })();
return {paint,open,toggle,on,at:(s,a)=>DB?at(s,a):null,load,fill};
})();
