/* قصص القرآن (his ask Dec 31 2026: «لو ينفع تستفيد منه استفد منه في مشروعي», of the app «مدارات القرآن»): one story gathered from all its surahs, scene by scene, so that
   a hafiz sees the places that tell the same thing side by side. Only the idea is from there: no text, data or drawing of that app is here.
   data/qisas.json (made by quran-corrector/qisas/build.py): {v, g:[groups], s:[[key, name, group, [[scene, [[surah, first ayah, last ayah?], …]], …]], …]}.
   The places are those that Ibn Kathir names for each story in «البداية والنهاية», with what the ayat's own words add; the scenes and their titles are ours, no sheikh has read them.
   Nothing here is fetched until he opens it (window.QISAS in index.html). Three steps in one window: the stories, a story's scenes or surahs, a scene's ayat.
   Beside the stories, since Dec 31 2026 («الخرائط والإحصاءات أظنها تفيد»), three tabs that kharait.js draws: the map of the places, the links of a name, the figures. */
window.Qisas=(function(){
'use strict';
const C=()=>window.MushafCtx, AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let DB=null, V={}, STK=[], KEEP=0;   // V: what is shown: {k story, i scene, by:'s' scenes | 'u' surahs}, {t a tab of kharait.js, …} or {A ayat}; STK: the steps before it; KEEP: he left it for a place in the mushaf, so it opens again where he was
const load=()=>DB?Promise.resolve(DB):fetch('data/qisas.json?v=1').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(j=>DB=j);
const go=v=>{ STK.push(V); V=v; draw(); }, swap=v=>{ V=v; draw(); }, back=()=>{ V=STK.pop()||{}; draw(); };
const name=s=>C().D().names[s-1], end=p=>p[2]||p[1], has=(p,s,a)=>p[0]===s&&a>=p[1]&&a<=end(p);
const surs=n=>n===1?'سورة واحدة':n===2?'سورتان':n<11?AR(n)+' سور':AR(n)+' سورة', count=L=>new Set(L.map(p=>p[0])).size;
const story=q=>(DB.g[q[2]]===DB.g[0]&&!/^أنبياء/.test(q[1])?'قصة ':'')+q[1].replace('وبنو ','وبني ');
// the numbers of the open riwaya: an ayah of Hafs may be two in it, or two be one
const nums=(s,a,b)=>{ const c=C(), x=c.num({s,a},0), y=c.num({s,a:b}); return x===y?AR(x):AR(x)+(y===x+1?'-':'\u00a0إلى\u00a0')+AR(y); };
const place=p=>'سورة '+name(p[0])+'، '+(C().num({s:p[0],a:p[1]},0)===C().num({s:p[0],a:end(p)})?'الآية ':C().num({s:p[0],a:end(p)})===C().num({s:p[0],a:p[1]},0)+1?'الآيتان\u00a0':'الآيات\u00a0')+nums(p[0],p[1],end(p));

const CSS=`#qsD .bd{padding:8px 12px 12px}#qsD .qsh{display:flex;align-items:center;gap:10px;margin:0 0 8px}#qsD .qsh b{flex:1;color:var(--green);font-size:20px;line-height:1.3}
#qsD .qsg{display:grid;gap:var(--g,6px);grid-template-columns:repeat(var(--c,3),minmax(0,1fr))}#qsD h4{margin:var(--h,8px) 2px 4px;font-size:15px;line-height:1.3;color:var(--soft)}#qsD h4:first-child{margin-top:0}
#qsD .qsg button{font:inherit;font-size:var(--f,17px);line-height:1.25;min-height:var(--r,46px);padding:2px 5px;border-radius:11px;border:1px solid #cfe3d6;background:#f8fcf9;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;overflow-wrap:anywhere}
#qsD .qsg button[aria-current=true]{border:2px solid var(--green);font-weight:700}#qsD .qsg small{font-size:max(12px,calc(var(--f,17px) - 3px));color:var(--soft);font-weight:400}#qsD .qsg .lg{font-size:calc(var(--f,17px) - 2px)}
#qsD .qsw{display:flex;gap:6px;margin:0 0 8px}#qsD .qsw button{flex:1;font:inherit;font-size:17px;min-height:42px;border-radius:12px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}#qsD .qsw button[aria-pressed=true]{background:var(--green);color:#fff;border-color:var(--green)}
#qsD .qsT{gap:4px}#qsD .qsT button{font-size:15.5px;padding:2px 1px}
#qsD .qsn{font-size:13px;line-height:1.5;color:var(--soft);margin:7px 2px 0}
#qsD .qsp{border-top:1px solid var(--line);padding:9px 0 11px}#qsD .qsp:first-of-type{border-top:0}#qsD .qsp .hd{display:flex;align-items:center;gap:8px}#qsD .qsp .hd b{flex:1;font-size:17px;color:var(--ink)}
#qsD .qsp .go{flex:none;font:inherit;font-size:16px;min-height:42px;padding:4px 14px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}
#qsD .qst{-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:27px;line-height:2;color:var(--ink);margin:2px 0 0}#qsD .qst .sh{color:#17703c}#qsD .qst i{font-style:normal;font-family:"Amiri Quran Local",serif;font-size:.8em;color:var(--gold);white-space:nowrap}
.qsl{display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;font:inherit;font-size:16px;line-height:1.4;min-height:46px;padding:5px 11px;margin:0 0 8px;border:1px solid #cfe3d6;border-radius:12px;background:#f8fcf9;color:var(--ink);text-align:start}.qsl span{flex:1}.qsl small{flex:none;font-size:14px;color:var(--soft)}`;
let styled=0; const style=()=>{ if(styled++) return; const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); };
function dialog(){ window.Adawat.style(); style(); let d=document.getElementById('qsD'); if(!d){ d=document.createElement('dialog'); d.id='qsD'; d.className='idx wd adw'; d.setAttribute('aria-label','قصص القرآن'); d.innerHTML='<div class="top"><b>قصص القرآن وخرائطه</b><button class="x" type="button">إغلاق</button></div><div class="bd"></div>';
  d.querySelector('.x').onclick=()=>{ KEEP=0; d.close(); }; d.querySelector('.bd').onclick=tap; document.body.appendChild(d); addEventListener('resize',()=>{ if(d.open&&V.i==null&&!V.A) draw(); }); } return d; }

// every list stands whole on one screen: the tiles take the largest size at which nothing has to be scrolled
function fit(d,b){ const S=[[17,50,8,10],[17,46,7,9],[17,42,6,8],[16,39,5,7],[16,36,4,6],[15,34,4,5],[14.5,31,3,4],[14,29,3,3],[13,27,2,2]]; for(const [f,r,g,h] of S){ b.style.cssText='--f:'+f+'px;--r:'+r+'px;--g:'+g+'px;--h:'+h+'px'; if(d.scrollHeight<=d.clientHeight+1) break; } }
const LONG=t=>t.length>13?' class="lg"':'';
const TABS=[['q','القصص'],['m','الأماكن'],['l','الصلات'],['h','الإحصاءات']], tabs=t=>'<div class="qsw qsT">'+TABS.map(([k,n])=>'<button type="button" data-t="'+k+'" aria-pressed="'+(k===t)+'">'+n+'</button>').join('')+'</div>';
let KH=null; const kharait=()=>window.Kharait?Promise.resolve(Kharait):KH||(KH=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='kharait.js?v=1'; s.onload=()=>ok(window.Kharait); s.onerror=()=>{ s.remove(); no(new Error('load')); }; document.head.append(s); }).catch(e=>{ KH=null; throw e; }));
const API={go,swap,back,name,nums,surs,esc,AR,fit,tabs,head:(t,x)=>head(t,x),stories:()=>DB, ayat:A=>go({A}), sig:()=>V};
const FAIL='<div class="err">تعذّر التحميل، فتأكد من الاتصال ثم أعد المحاولة.</div>';
function draw(){ const d=dialog(), b=d.querySelector('.bd'), q=V.k&&DB.s.find(x=>x[0]===V.k); b.style.cssText=''; if(V.A) return list(d,b,V.A);
  if(V.t&&V.t!=='q'){ const me=V, K=window.Kharait; if(K&&K.ready()) return K.draw(d,b,V,API); b.innerHTML=tabs(V.t)+'<div class="small">جارٍ التحميل…</div>'; kharait().then(z=>z.load()).then(()=>{ if(V===me&&d.open) draw(); },()=>{ if(V===me) b.innerHTML=tabs(V.t)+FAIL; }); return; }
  if(!q) home(d,b); else if(V.i==null) scenes(d,b,q); else scene(d,b,q); }

function home(d,b){ const on=C().ayahsOfPage(C().page()).filter(a=>a.a>0), here=q=>q[3].some(x=>x[1].some(p=>on.some(a=>has(p,a.s,a.a)))); let any=0;
  b.innerHTML=tabs('q')+DB.g.map((g,i)=>'<h4>'+esc(g)+'</h4><div class="qsg">'+DB.s.filter(q=>q[2]===i).map(q=>{ const h=here(q); if(h) any=1; return '<button type="button" data-k="'+q[0]+'"'+LONG(q[1])+(h?' aria-current="true"':'')+'>'+esc(q[1])+'</button>'; }).join('')+'</div>').join('')
    +(any?'<div class="qsn">الإطار الأخضر: قصة في الصفحة المفتوحة.</div>':''); fit(d,b); d.scrollTop=0; }

const SRC='المواضع مما ذكره ابن كثير في «البداية والنهاية»، وأُتِمَّت من ألفاظ الآيات. وتقسيم المشاهد وعناوينها من البرنامج، ولم يراجعها شيخ.';
const head=(t,x)=>'<div class="qsh"><button type="button" class="rjb" data-b="1">رجوع</button><b>'+esc(t)+'</b>'+(x||'')+'</div>';
// the story's ayat in each surah, in the order of the mushaf, neighbours joined
function bySurah(q){ const M=new Map(); for(const [,L] of q[3]) for(const p of L){ if(!M.has(p[0])) M.set(p[0],new Set()); for(let a=p[1];a<=end(p);a++) M.get(p[0]).add(a); }
  return [...M].sort((x,y)=>x[0]-y[0]).map(([s,A])=>{ const R=[]; for(const a of [...A].sort((x,y)=>x-y)){ const l=R[R.length-1]; if(l&&l[1]===a-1) l[1]=a; else R.push([a,a]); } return [s,R]; }); }
function scenes(d,b,q){ if(q[3].length===1){ V.i=0; V.one=1; return scene(d,b,q); } const u=V.by==='u';
  b.innerHTML=head(story(q))+'<div class="qsw"><button type="button" data-by="s" aria-pressed="'+!u+'">المشاهد</button><button type="button" data-by="u" aria-pressed="'+u+'">السور</button></div><div class="qsg" style="--c:2">'
    +(u?bySurah(q).map(([s,R])=>'<button type="button" data-go="'+s+':'+R[0][0]+'"><span>'+esc(name(s))+'</span><small>'+R.map(r=>nums(s,r[0],r[1])).join('، ')+'</small></button>').join('')
       :q[3].map(([t,L],i)=>'<button type="button" data-i="'+i+'"><span>'+esc(t)+'</span><small>'+(count(L)===1?esc(name(L[0][0])):surs(count(L)))+'</small></button>').join(''))
    +'</div><div class="qsn">'+SRC+'</div>'; fit(d,b); d.scrollTop=0; }

// ---------- a scene: its ayat from every surah, one place under another ----------
const bare=w=>w.replace(/\u0670/g,'ا').replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640\u08F0-\u08F2]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/اا+/g,'ا');
// the wording that two places of the scene share: three words or more in a row, or two that are long enough to say something («فأخذتهم الصيحة»), inside one ayah
function shared(P){ const seen=new Map(), G=[]; P.forEach((L,pi)=>L.forEach(x=>{ const w=x.w.map(bare); for(let i=0;i<w.length;i++) for(const n of [2,3]){ if(i+n>w.length) continue; const g=w.slice(i,i+n); if(n===2&&g.join('').length<9) continue; const k=g.join(' '); G.push([k,x,i,n]); (seen.get(k)||seen.set(k,new Set()).get(k)).add(pi); } }));
  for(const [k,x,i,n] of G) if(seen.get(k).size>1) for(let j=i;j<i+n;j++) x.g[j]=1; }
const own=()=>{ const c=C(); return c.view()!=='imgtaj'&&window.Vec1405&&Vec1405.rk&&Vec1405.rk()!=='hafs'||c.view()==='imgvec'&&c.riw()!=='hafs'; };
// the words of an ayah: Hafs's, or the open riwaya's own (Riw1405.say), never Hafs's in the place of another's
function words(x,o){ let h='', g=0; const mark=n=>n?'<i>\u06DD'+AR(n)+'</i> ':''; x.w.forEach((w,j)=>{ let t=esc(w), last=j===x.w.length-1; if(o){ const f=Riw1405.say(x.s,x.a,j); if(f&&f.gone) t=''; else if(f&&f.add) t+=f.add; else if(f&&!f.none) t='<span style="font-family:\''+f.fam+'\'">'+(f.html||esc(f.t))+'</span>'; }
    const n=o?Riw1405.end(x.s,x.a,j,last):last?C().num({s:x.s,a:x.a}):0; if(t){ if(!!x.g[j]!==!!g){ h+=x.g[j]?'<span class="sh">':'</span>'; g=x.g[j]; } h+=t+' '; } if(n){ if(g){ h+='</span>'; g=0; } h+=mark(n); } }); return h+(g?'</span>':''); }
// one ayah or more of each place under another. A: {t title, sub, L places, green its legend, x lines after the list, m {'s:a':[words to colour]} or null: the wording that places share}
async function list(d,b,A){ const L=A.L, me=V, o=own(), I=C().idx(); d.scrollTop=0; let miss=0; const H=head(A.t);
  if(o&&!(window.Riw1405&&Riw1405.texted&&Riw1405.texted())){ b.innerHTML=H+'<div class="small">جارٍ التحميل…</div>'; try{ await Riw1405.text(); }catch(e){} miss=!(window.Riw1405&&Riw1405.texted&&Riw1405.texted()); if(!d.open||V!==me) return; }
  const P=L.map(p=>{ const r=[]; for(let a=p[1];a<=end(p);a++){ const x=I[p[0]+':'+a]; if(x){ const y={s:p[0],a,w:x.u.split(' '),g:[]}; if(A.m) for(const w of A.m[p[0]+':'+a]||[]) y.g[w-1]=1; r.push(y); } } return r; }); if(!A.m&&L.length>1) shared(P); const green=P.some(r=>r.some(x=>x.g.some(Boolean)));
  b.innerHTML=H+(A.sub?'<div class="qsn" style="margin:0 2px 4px;font-size:15px">'+A.sub+(green&&!miss?' <span style="color:#17703c">'+(A.green||'الأخضر لفظ مشترك بين موضعين أو أكثر.')+'</span>':'')+'</div>':'')+(A.top||'')
    +(miss?'<div class="err">لم تُحفظ رواية '+esc(C().riwName())+' على جهازك بعد، فافتحها مرة واحدة مع الإنترنت ليظهر نصها هنا.</div>':'')
    +L.map((p,i)=>'<div class="qsp"><div class="hd"><b>'+place(p)+'</b><button type="button" class="go" data-go="'+p[0]+':'+p[1]+'">افتحها في المصحف</button></div>'+(miss?'':'<div class="qst">'+P[i].map(x=>words(x,o)).join('')+'</div>')+'</div>').join('')+(A.x||''); }
function scene(d,b,q){ const [t,L]=q[3][V.i], n=q[3].length, hud=V.k==='hud'&&L.some(p=>p[0]===23);
  return list(d,b,{t:V.one?story(q):t,L,sub:V.one?'':esc(story(q))+(L.length>1?'، في '+(count(L)===2?'سورتين':surs(count(L))):'')+'.',
    x:(hud?'<div class="qsn">آيات سورة المؤمنون: هم قوم هود «على الصحيح» عند ابن كثير، وقال آخرون: إنهم ثمود (البداية والنهاية ١/ ٢٨٨).</div>':'')
    +(V.one?'':'<div class="srP"><button type="button" class="sec" data-st="-1"'+(V.i?'':' disabled')+'>السابق</button><span>'+AR(V.i+1)+' من '+AR(n)+'</span><button type="button" class="sec" data-st="1"'+(V.i<n-1?'':' disabled')+'>التالي</button></div>')+'<div class="qsn">'+SRC+'</div>'}); }

function tap(e){ const t=e.target.closest('button,[data-sp]'); if(!t){ return; } const x=t.dataset;
  if(x.b) back(); else if(x.t){ STK=[]; swap({t:x.t}); } else if(V.t&&V.t!=='q'&&!x.go) window.Kharait&&Kharait.tap(x,V,API);
  else if(x.nm) go({t:'l',n:x.nm});
  else if(x.k) go({k:x.k,by:'s'}); else if(x.by) swap({...V,by:x.by}); else if(x.i) go({...V,i:+x.i}); else if(x.st) swap({...V,i:V.i+ +x.st});
  else if(x.go){ const a=C().idx()[x.go]; if(!a) return; KEEP=1; dialog().close(); document.querySelectorAll('dialog[open]').forEach(z=>z.close()); C().select(a); } }
async function open(k,i){ if(k){ V=/^t-/.test(k)?{t:k.slice(2)}:{k,by:'s'}; STK=V.k?[{}]:[]; if(V.k&&i!=null){ STK.push(V); V={...V,i}; } } else if(!KEEP){ V={}; STK=[]; } KEEP=0; const d=dialog(), b=d.querySelector('.bd'); if(!DB) b.innerHTML='<div class="small">جارٍ التحميل…</div>'; if(!d.open) try{ d.showModal(); }catch(e){ d.setAttribute('open',''); }
  try{ await load(); }catch(e){ b.innerHTML=FAIL; return; } draw(); }

// ---------- the word panel: the scene that this ayah tells, where another place tells it too ----------
function fill(el,s,a){ style(); return load().then(()=>{ if(!el.isConnected) return; const R=[]; for(const q of DB.s) q[3].forEach(([t,L],i)=>{ if(L.length>1&&L.some(p=>has(p,s,a))) R.push([q,t,L,i]); });
  el.innerHTML=''; for(const [q,t,L,i] of R.slice(0,3)){ const b=document.createElement('button'); b.type='button'; b.className='qsl'; b.innerHTML=Rmz.svg('stories',null,24)+'<span>'+esc(story(q))+': '+esc(t)+'</span><small>'+(count(L)===1?(L.length===2?'موضعان':AR(L.length)+' مواضع'):'في '+(count(L)===2?'سورتين':surs(count(L))))+'</small>'; b.onclick=()=>open(q[0],i); el.append(b); } }).catch(()=>{}); }
return {open,fill,load,_:{shared,bySurah,state:()=>V,fit}};
})();
