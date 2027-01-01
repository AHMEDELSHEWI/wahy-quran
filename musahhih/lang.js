/* The program in other languages (his ask Dec 31 2026: «نسخة بكل لغات العالم … نصية», then «ابدأ بالعشر»). Loaded only when a language other than Arabic
   was chosen, or when the languages window is opened: a phone that uses Arabic fetches nothing of this.
   Nothing else in the program knows about it: the program writes its Arabic as always, and this file puts the words of data/lang/<code>.json in their place as
   they reach the screen. A new language is a new file there and a line in data/lang/list.json; no code.
   A language whose file holds `ui` has the published meanings of the Quran and takes its buttons from the language named there (his ask: «كمل كل لغات العالم»).
   Never translated here: the Quran, a hadith, a bayt, a tafsir. The meanings of the Quran come from QuranEnc.com as published, asked for by the device itself. */
(function(){
'use strict';
const V=15, D=document, W=window, ls=localStorage; let CODE='ar'; try{ CODE=ls.getItem('mus.lang')||'ar'; }catch(e){}
const FOREIGN=CODE!=='ar', AR=/[\u0621-\u064A\u0671-\u06D3]/, DG=/[٠-٩٫٬٪]/;
const file=c=>fetch('data/lang/'+c+'.json?v='+V).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); });
let M={dir:'ltr'}, LTR=true, ready=false, UC=CODE; /* UC: the language of the buttons */
const maps=[], tpls=[], miss=W.__miss=new Set(), memo=new Map();

/* ---------- words ---------- */
const nrm=s=>s.replace(/[\s\u00A0]+/g,' ').trim();
const digits=s=>{ const z=M.zero||48; return s.replace(/[٠-٩]/g,c=>String.fromCharCode(c.charCodeAt(0)-1632+z)).replace(/٫/g,'.').replace(/٬/g,',').replace(/٪/g,'%'); };
const own=s=>M.zero&&s?s.replace(/(^|[^A-Za-z0-9.])([0-9]+)(?![A-Za-z])/g,(m,a,b)=>a+b.replace(/[0-9]/g,c=>String.fromCharCode(+c+M.zero))):s;
const punct=s=>LTR?(P=>s.replace(/،\s*/g,m=>P[0]+(M.sp===0?'':m.slice(1))).replace(/؛\s*/g,m=>P[1]+(M.sp===0?'':m.slice(1))).replace(/؟/g,P[2]))(M.pu||[',',';','?']):s;
const MONTH=/^\{\} (يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|المحرم|محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة) \{\}/;
const iso=s=>AR.test(s)&&LTR?'\u2068'+s+'\u2069':s;
const letters=s=>(s.match(/[\u0621-\u064A]/g)||[]).length;
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const NM=new Map();
function addLang(j){ for(const k in j.s||{}) if(!NM.has(k)) NM.set(k,j.s[k]); const ex=new Map(), T=[], ix=new Map(), fr=new Map();
  for(const k in j.d){ if(!k.includes('{}')){ ex.set(k,j.d[k]); continue; } const lit=k.split('{}'); T.push({k,v:j.d[k],w:[...new Set(k.replace(/\{\}/g,' \u0000 ').split(' ').filter((x,i,a)=>AR.test(x)&&a[i-1]!=='\u0000\u0000'))],n:letters(k),lit}); }
  /* a word that touches a hole is no whole word in the text, so it cannot lead to its template */
  for(const t of T){ t.w=t.k.split(' ').filter(x=>AR.test(x)&&!x.includes('{}')); for(const w of new Set(t.w)) fr.set(w,(fr.get(w)||0)+1); }
  const loose=[]; for(const t of T){ let b=null; for(const w of t.w) if(b===null||fr.get(w)<fr.get(b)) b=w; if(b===null) loose.push(t); else (ix.get(b)||ix.set(b,[]).get(b)).push(t); }
  maps.push(ex); tpls.push({ix,loose}); }
function rx(t){ if(t.r) return t.r; const p=t.lit; let s='^'+esc(p[0].replace(/ $/,'')); t.q=[];
  for(let i=1;i<p.length;i++){ const L=/ $/.test(p[i-1]), R=/^ /.test(p[i]), next=esc(p[i].replace(/^ /,'').replace(/ $/,'')); t.q.push(/«$/.test(p[i-1])&&/^»/.test(p[i]));
    const G=MONTH.test(t.k)?'([0-9٠-٩]+)':i===p.length-1&&!p[i]?'(.*)':'(.*?)';
    if(L&&R) s+='(?: '+G+')? '+next; else if(L) s+='(?: '+G+')?'+next; else if(R) s+=(i===1&&!p[0]?'(?:'+G+' )?':G+' ')+next; else s+=G+next; }
  return t.r=new RegExp(s+'$'); }
function exact(s){ for(const m of maps){ const v=m.get(s); if(v!==undefined) return v; } return null; }
function bare(s){ // the same words between other marks: «، الوجه:» finds «الوجه»
  const m=/^([^\u0621-\u06D3«(0-9٠-٩]*)([\s\S]*?)([^\u0621-\u06D3\u064B-\u0652»)0-9٠-٩٪]*)$/.exec(s); if(!m||(!m[1]&&!m[3])||!m[2]) return null; const v=exact(m[2]); return v===null?null:punct(m[1])+v+punct(m[3]); }
function fill(t,g,d){ if(t.k==='{} من {}'&&!(g[0]&&g[0].trim())) return null; if(t.n<4&&!g.some(x=>x&&x.trim())) return null; let bad=0; const out=g.map((x,i)=>{ x=x===undefined?'':x.trim(); if(!x) return ''; if(!AR.test(x)) return digits(punct(x)); if(t.q[i]) return iso(x); const v=/سورة $/.test(t.lit[i])&&NM.get(x)||T(x,d+1); if(v!==null) return v; if(/^«[^«»]*»$/.test(x)) return iso(x); bad+=x.length; return iso(x); });
  if(bad&&(t.n<14||bad>70)) return null; if(t.n<6&&!t.q.some(x=>x)&&!g.some(x=>x&&/[0-9٠-٩]/.test(x))&&g.some(x=>x&&x.trim().split(' ').length>4)) return null;
  let n=0; const s=t.v.replace(/\{(\d?)\}/g,(m,k,at)=>{ const v=out[k===''?n++:+k]; if(!v) return ''; return LTR&&M.sp!==0?(/[\p{L}\p{M}\p{N}}]$/u.test(t.v.slice(0,at))&&/^[\p{L}\p{M}\p{N}]/u.test(v)?' ':'')+v+(/^[\p{L}\p{M}\p{N}]/u.test(t.v.slice(at+m.length))&&/[\p{L}\p{M}\p{N}]$/u.test(v)?' ':''):v; });
  return low((LTR?s.replace(/(\p{Ll})\((?=[\p{L}\p{M}\p{N}\u2068])/gu,'$1 ('):s).replace(/ {2,}/g,' ').replace(/ ([,.;:])(?= |$)/g,'$1').replace(/[,;]([.;])/g,'$1').trim()); }
const low=s=>UC==='en'?s.replace(/([a-z,;] )(The|In|On|Of|With|From|A|An) (?=[a-z])/g,(m,a,b)=>a+b.toLowerCase()+' '):s;
function template(s,d){ const words=s.split(' '); if(words.length>80) return null;
  for(const L of tpls){ const c=new Set(L.loose); for(const w of words){ const a=L.ix.get(w); if(a) a.forEach(t=>c.add(t)); }
    for(const t of [...c].sort((a,b)=>b.n-a.n)){ if(t.n>letters(s)) continue; const m=rx(t).exec(s); if(!m) continue; const v=fill(t,m.slice(1),d); if(v!==null) return v; } }
  return null; }
const SEP1=/((?:\s*[·—–|؛:،؟!…\/()«»]\s*)+|\.\s+|\s*\n\s*)/, SEP2=new RegExp(SEP1.source.slice(0,-1)+'|\\s+و(?!(?:رش|جه|جهان|جهًا|قف|صل|زن|سط|احد|احدة|رد)(?![\\u0621-\\u064A]))(?=[\\u0621-\\u064A]{2}))');
function parts(s,d){ if(/\sو/.test(s)){ const v=split(s,d,SEP2,true); if(v!==null) return v; } return split(s,d,SEP1,false); }
function split(s,d,SEP,all){ // several known pieces in one line: «البقرة · الآية ٣ — وجهان»
  const p=s.split(SEP), n=p.length; if(n<3||n>41) return null; let out='', ok=0, no=0, i=0;
  while(i<n){ if(i%2){ out+=/^\s+و$/.test(p[i])?' '+(M.and||'and')+' ':(/^\(/.test(p[i])&&LTR&&out&&!/\s$/.test(out)?' ':'')+punct(p[i]); i++; continue; } if(!p[i]){ i++; continue; } let hit=null, j=n-1; if(j%2) j--;
    for(;j>i;j-=2){ const x=p.slice(i,j+1).join('').trim(); if(x===s) continue; hit=one(x,d+1); if(hit!==null) break; } if(hit===null){ j=i; hit=one(p[i].trim(),d+1); }
    const len=p.slice(i,j+1).join('').length; if(hit===null){ no+=len; out+=iso(p[i]); } else { ok+=len; out+=(/^\s/.test(p[i])?' ':'')+hit+(/\s$/.test(p[j])?' ':''); } i=j+1; }
  if(!ok||all&&no||(no&&(ok<no||s.split(' ').length>26))) return null; return out; }
function one(s,d){ if(!AR.test(s)) return digits(punct(s)); let v=exact(s); if(v===null) v=bare(s); if(v===null&&d<6) v=template(s,d);
  if(v===null){ const m=/^([،؛:—·]\s*)([\s\S]+)$/.exec(s), x=m&&one(m[2],d+1); if(x) v=punct(m[1])+x; }
  if(v===null&&d<5){ const m=/^([\s\S]*[^.،:؛…])([.،:؛…]+)$/.exec(s), x=m&&one(m[1],d+1); if(x) v=x+punct(m[2]); }
  if(v===null&&/^و[\u0621-\u064A]{3}/.test(s)){ const x=exact(s.slice(1)); if(x!==null) v=(M.and||'and')+' '+x; }
  if(v===null){ const m=/^([0-9٠-٩٫.\/]+[.)]?) (.+)$/.exec(s)||/^(.+?) ([0-9٠-٩٫.\/:]+)$/.exec(s); if(m){ const k=AR.test(m[1])?1:2, x=NM.get(m[k])||one(m[k],d+1); if(x!==null) v=k===2?digits(m[1])+' '+x:x+' '+digits(m[2]); } }
  return v; }
function T(s,d){ d=d||0; if(!AR.test(s)) return digits(punct(s)); const c=memo.get(s); if(c!==undefined) return c; let v=s.length>900?null:one(s,d); if(v===null&&d<4&&s.length<=900) v=parts(s,d); if(d===0||v!==null){ if(memo.size>6000) memo.clear(); memo.set(s,v); } return v; }

/* ---------- the screen ---------- */
/* what is drawn in a font of the Quran is the Quran, whatever its words are */
const QF=/^["']?(KFGQPC|Amiri Quran|QCF|qcf|bsml|riw|p\d|Riw|m5|HQ|Taj)/i, isQ=f=>QF.test(f);
const SKIP='#page,.pic,.lines,.mq,.gw,script,style,canvas,[data-nolang]';
const fonts=new Map(); const qFont=e=>{ let v=fonts.get(e); if(v===undefined){ v=isQ(getComputedStyle(e).fontFamily); fonts.set(e,v); } return v; };
const touched=new Set(), BLOCK=/^(DIV|P|LI|TD|TH|H[1-6]|BUTTON|SUMMARY|LABEL|OPTION|SECTION|FIGCAPTION)$/;
function text(n){ const s=n.data; if(n.__tr===s) return; if(!AR.test(s)&&!DG.test(s)){ n.__ar=undefined; return; } const p=n.parentElement; if(!p||p.tagName==='TEXTAREA'||p.closest(SKIP)) return;
  const k=nrm(s); if(!k) return; const v=k==='و'?(M.and||'and')+(LTR?' ':''):T(k); if(v===null){ n.__ar=undefined; if(!qFont(p)) miss.add(k); return; } if(v===k||qFont(p)) return;
  let o=/^\s*/.exec(s)[0]+own(v)+(/\s+$/.exec(s)||[''])[0]; const b=n.previousSibling||(!BLOCK.test(p.tagName)&&p.previousSibling), z=n.nextSibling, tail=x=>!x?'':x.nodeType===3?x.data:x.nodeType===1&&!BLOCK.test(x.tagName)?x.textContent:'';
  if(LTR){ if(!b&&BLOCK.test(p.tagName)) o=o.replace(/^(\s*)([a-z\u00E0-\u024F\u0400-\u04FF])/,(m,a,c)=>a+c.toLocaleUpperCase(UC)); if(M.sp!==0&&/[\p{L}\p{M}\p{N}»)]$/u.test(tail(b))&&/^[\p{L}\p{M}\p{N}«(\u2068]/u.test(o)) o=' '+o; if(M.sp!==0&&z&&/[\p{L}\p{M}\p{N}]$/u.test(o)&&/^[\p{L}\p{M}\p{N}«(]/u.test(tail(z))) o+=' '; }
  n.__ar=s; n.__tr=o; n.data=o; touched.add(p); }
const ATT=['title','aria-label','placeholder','alt','data-say'];
function attrs(e){ for(const a of ATT){ const s=e.getAttribute(a); if(!s||e.__at&&e.__at[a]===s||!(AR.test(s)||DG.test(s))) continue; const k=nrm(s), v=T(k); if(v===null){ miss.add(k); continue; } if(v!==k){ (e.__at=e.__at||{})[a]=own(v); e.setAttribute(a,own(v)); } } }
function walk(r){ if(r.nodeType===3){ text(r); return; } if(r.nodeType!==1&&r.nodeType!==9&&r.nodeType!==11) return; if(r.nodeType===1){ if(r.closest(SKIP)) return; attrs(r); }
  const w=D.createTreeWalker(r,5,{acceptNode:n=>n.nodeType===1&&n.matches('script,style,canvas,svg,#page,.lines,[data-nolang]')?2:1}), L=[]; let n; while(n=w.nextNode()) L.push(n); for(n of L) n.nodeType===3?text(n):attrs(n); if(r.nodeType===1&&LTR) fresh.add(r); }
/* the direction: the page of the mushaf, its slider and the bars stay as they are; the windows of a language written from the left are laid from the left, and every
   line in them that is still Arabic keeps its own direction. What holds words of the Quran stays from the right */
const fresh=new Set(), hid=new Set(); let raf=0;
function again(){ for(const e of [...hid]){ if(!e.isConnected) hid.delete(e); else if(e.getClientRects().length){ hid.delete(e); fit(e); } } whole(); }
for(const t of ['click','close']) D.addEventListener(t,()=>{ if(ready) for(const ms of [30,350]) setTimeout(again,ms); },true);
function lay(){ raf=0; fonts.clear(); if(LTR){ for(const r of fresh){ if(!r.isConnected||!r.closest('dialog,.gbub,.lxw')) continue; for(const e of [r,...r.querySelectorAll('*')]){ if(e.closest('svg')||!e.firstChild) continue; if(!qFont(e)||e.parentElement&&qFont(e.parentElement)) continue;
        const ds=getComputedStyle(e).display; if(ds==='inline') continue; (/^inline/.test(ds)?e.parentElement:e).classList.add('lxr'); } } }
  fresh.clear(); for(const e of touched) if(e.isConnected) fit(e); touched.clear(); whole(); }
/* the bottom bar: all its words in one size, each inside its own place; a word still too long is drawn narrower, never cut and never over its neighbour */
function bottom(){ const S=[...D.querySelectorAll('.dock .bb>span:not(.bd)')].filter(e=>e.getClientRects().length); if(!S.length) return; const R=D.createRange(), w=e=>{ R.selectNodeContents(e); return R.getBoundingClientRect().width; }, room=e=>e.parentElement.getBoundingClientRect().width-4;
  for(const e of S){ e.style.transform=''; e.style.maxWidth='none'; e.style.overflow='visible'; e.style.whiteSpace='nowrap'; e.style.fontSize='10px'; } const k=Math.min(1,...S.map(e=>room(e)/w(e))), z=Math.max(8.5,10*k); for(const e of S) e.style.fontSize=z+'px'; for(const e of S){ const x=room(e)/w(e); if(x<1) e.style.transform='scaleX('+Math.max(.55,x).toFixed(3)+')'; } }
/* a window's title never runs under the buttons beside it: they get the room they need, then its letters grow smaller, then it takes a line of its own */
function title(){ const d=D.getElementById('toolsD'), c=d&&d.open&&d.querySelector('.tclose'); if(c&&c.getClientRects().length) for(const T of d.querySelectorAll('.tHt,#tHdr')){ const b=T.querySelector('b'), g=T.querySelector('#lngB'); if(!b||!T.getClientRects().length) continue; T.style.paddingInlineEnd=Math.ceil(c.getBoundingClientRect().width+16)+'px'; b.style.fontSize=''; b.style.minWidth=0; if(g) g.style.zoom='';
    const R=D.createRange(), out=()=>{ R.selectNodeContents(b); const r=R.getBoundingClientRect(), t=T.getBoundingClientRect(), z=parseFloat(getComputedStyle(T).paddingInlineEnd), rtl=getComputedStyle(T).direction==='rtl', L=T.lastElementChild.getBoundingClientRect(); return T.scrollWidth>T.clientWidth+1||r.height>30||r.width>b.getBoundingClientRect().width+1||(rtl?L.left<t.left+z-3:L.right>t.right-z+3); };
    for(let f=parseFloat(getComputedStyle(b).fontSize);f>12&&out();) b.style.fontSize=(f-=.5)+'px'; if(g) for(let q=.95;q>.65&&out();q-=.05) g.style.zoom=q; }
  const J=D.querySelector('#jamD[open]>.top'), n=J&&J.querySelector('b'); if(n){ J.style.flexWrap=n.style.cssText=''; const R=D.createRange(); R.selectNodeContents(n); n.style.whiteSpace='nowrap'; const w=R.getBoundingClientRect().width; if(w>n.clientWidth+1){ J.style.flexWrap='wrap'; n.style.cssText='flex:1 0 100%;order:-1;overflow-wrap:normal'; } } }
/* the settings stand whole on one screen, whatever the length of the words */
function whole(){ bottom(); title(); const T=D.getElementById('toolsD'), h=D.getElementById('tHome'), m=D.getElementById('musD'); const X=D.getElementById('lxD'); for(const [d,L] of [[X,X?[...X.children].slice(1):null],[T,T&&T.classList.contains('thome')&&h?[h]:null],[m,m&&m.querySelector('details[open]')?null:m?[...m.children]:null]]){ if(!d||!L||!d.open) continue; L.forEach(x=>x.style.zoom=''); for(let z=.97;d.scrollHeight>d.clientHeight+1&&z>.66;z-=.03) L.forEach(x=>x.style.zoom=z); } }
/* a longer word in a button or a heading made for a short Arabic one: a little smaller, until it stands inside */
function fit(e){ if(e.closest('.dock .bb')) return; const b=e.closest('button,.tgt,h3,th,.chip,summary,label')||e; if(!b.clientWidth){ hid.add(e); return; } const R=D.createRange(), round=b.tagName==='BUTTON'&&/%/.test(getComputedStyle(b).borderRadius)&&b.clientWidth<120; const over=()=>{ if(b.scrollWidth>b.clientWidth+1||e!==b&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline') return true; if(e===b&&b.tagName!=='BUTTON') return false; R.selectNodeContents(e); const x=R.getBoundingClientRect(), y=b.getBoundingClientRect(), pad=round?y.width*.07:2; return x.width>0&&(x.left<y.left+pad||x.right>y.right-pad||round&&(x.bottom>y.bottom-y.height*.1)); }; for(const x of [b,e]) for(const q of ['font-size','overflow-wrap']) x.style.removeProperty(q); if(/^scaleX/.test(e.style.transform)) e.style.transform=''; const F=parseFloat(getComputedStyle(e).fontSize); if(!over()) return;
  const f0=parseFloat(getComputedStyle(b).fontSize); for(let k=.96;k>.64&&over();k-=.04){ b.style.setProperty('font-size',Math.max(9.5,f0*k)+'px','important'); if(e!==b) e.style.setProperty('font-size',Math.max(9.5,F*k)+'px','important'); } if(over()&&!b.closest('.dock')&&/\p{L}{2,}\S*\s+\S*\p{L}{2,}/u.test(e.textContent)) for(const x of [b,e]) if(getComputedStyle(x).whiteSpace!=='normal') x.style.setProperty('white-space','normal','important'); if(over()&&b.tagName==='BUTTON'&&!round) b.style.setProperty('padding-inline','1px','important'); for(let z=9;z>=8&&over();z-=.5) for(const x of [b,e]) if(parseFloat(getComputedStyle(x).fontSize)>z) x.style.setProperty('font-size',z+'px','important'); if(over()&&e!==b&&b.tagName==='BUTTON'&&!/\s/.test(e.textContent.trim())){ R.selectNodeContents(e); const k=(b.clientWidth-4)/R.getBoundingClientRect().width; if(k<1&&k>.6){ if(getComputedStyle(e).display==='inline') e.style.display='inline-block'; e.style.transform='scaleX('+k.toFixed(3)+')'; return; } } if(over()) e.style.setProperty('overflow-wrap','anywhere','important'); }
function later(){ if(!raf) raf=requestAnimationFrame(lay); }
const css=()=>{ const s=D.createElement('style'); s.textContent=(M.wb?'body,button{word-break:'+M.wb+'}':'')+'.dock .bb{min-width:0;overflow:visible}body,button,select,input{font-family:Roboto,"Segoe UI",system-ui,'+(M.font?M.font+',':'')+'"Noto Naskh Arabic",sans-serif}'+(M.mfont?'.lxm .t{font-family:'+M.mfont+';line-height:2.1}':'')+(M.qfont?'.lxm .t,.lxm .f{font-family:Roboto,"Segoe UI",system-ui,'+M.qfont+',"Noto Naskh Arabic",sans-serif}':'')
  +(LTR?'dialog,.gbub,.lxw,#gbody{direction:ltr;text-align:start}:is(dialog,.gbub,.lxw) :is(.lxr,.mq){direction:rtl!important;unicode-bidi:isolate!important}:is(dialog,.gbub,.lxw) :is(div,p,li,td,th,h1,h2,h3,h4,summary,figcaption,button,label){unicode-bidi:plaintext}:is(dialog,.gbub) :is(p,li,td,th,div)[style*="text-align:right"]{text-align:start!important}':'')
  +'#wdT{min-width:0;overflow-wrap:anywhere}#wdClose{flex:none}[class*=oast],#micSay{unicode-bidi:plaintext}'+(LTR?'button.rjb::before,#wqBack::before,#fthM .top [data-f=home]::before,#mbZ .ptT [data-a=back]::before{transform:scaleX(-1)}':'')+'#tdbL .tri{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}#tdbL .tri button{line-height:1.25!important}#jdW,#jdW *,.adt,.adt *{unicode-bidi:plaintext}#toolsD .tgt{min-height:62px!important;font-size:12px!important;line-height:1.18!important;gap:3px!important}#tHome .tgt span:last-child{overflow-wrap:normal!important;hyphens:auto}.lxm{border:1px solid #cfe3d8;border-radius:12px;background:#f7fbf9;padding:10px 12px;margin:8px 0 10px;text-align:start;line-height:1.6}.lxm .t{font-size:17px;color:#16231d}.lxm .f{font-size:13.5px;color:#4d5a53;margin-top:6px;white-space:pre-line}.lxm .s{font-size:12.5px;color:#5d6b64;margin-top:6px}.lxm .s a{color:#0f6b4f}.lxm button{font-size:14px;min-height:36px;padding:2px 12px;margin-top:8px}'; D.head.append(s); };
/* the program reads back a few of its own words from the screen: it is given the Arabic it wrote */
function readBack(){ const N=Node.prototype, tc=Object.getOwnPropertyDescriptor(N,'textContent'), it=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'innerText'), g=tc.get;
  const orig=e=>{ if(e.nodeType===3) return e.__ar!==undefined&&e.data===e.__tr?e.__ar:e.data; if(e.nodeType!==1&&e.nodeType!==11) return g.call(e); const c=e.firstChild; if(!c) return ''; if(c===e.lastChild&&c.nodeType===3) return orig(c); let s='', n; const w=D.createTreeWalker(e,4); while(n=w.nextNode()) s+=orig(n); return s; };
  Object.defineProperty(N,'textContent',{configurable:true,enumerable:true,set:tc.set,get(){ return orig(this); }});
  Object.defineProperty(HTMLElement.prototype,'innerText',{configurable:true,enumerable:true,set:it.set,get(){ return this.querySelector&&this.querySelector('br,p,div,li')?it.get.call(this):orig(this); }}); }
function watch(){ const O={childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:[...ATT,'open','hidden']}; new MutationObserver(R=>{ for(const r of R){ if(r.type==='characterData') text(r.target); else if(r.type==='attributes'){ if(r.attributeName==='open'||r.attributeName==='hidden') continue; const e=r.target, a=r.attributeName; if(!(e.__at&&e.getAttribute(a)&&!AR.test(e.getAttribute(a))&&!DG.test(e.getAttribute(a)))) attrs(e); } else for(const n of r.addedNodes) if(n.isConnected) walk(n); } if(touched.size||fresh.size) later(); spot(); }).observe(D.documentElement,O); }

/* ---------- the meanings of the Quran, as published on QuranEnc.com ---------- */
const API='https://quranenc.com/api/v1/', BOX='quranenc-v1'; const suras=new Map(); let INFO=null;
async function got(u,days){ const c=await caches.open(BOX), h=await c.match(u); if(h&&(!days||Date.now()-(+h.headers.get('x-at')||0)<days*864e5||!navigator.onLine)) return h.json();
  try{ const r=await fetch(u); if(!r.ok) throw new Error(r.status); const t=await r.text(); const j=JSON.parse(t); try{ await c.put(u,new Response(t,{headers:{'content-type':'application/json','x-at':String(Date.now())}})); }catch(e){} return j; }catch(e){ if(h) return h.json(); throw e; } }
const listed=o=>(o.translations||o.result||[]);
/* the version is looked at once a week; a new one puts every surah aside to be brought again, so the text is always the published one */
async function info(){ if(INFO) return INFO; let x; if(M.qt) x=Object.assign(await got(API+'translations/updates?key='+M.q,7),{title:M.qt}); else x=listed(await got(API+'translations/list/'+M.qlang+'/?localization='+M.qlang,7)).find(t=>t.key===M.q); if(!x||!x.version) throw new Error('no '+M.q);
  try{ const k='mus.langq:'+M.q, o=ls.getItem(k); if(o&&o!==x.version){ const c=await caches.open(BOX); for(const r of await c.keys()) if(r.url.includes('/translation/sura/'+M.q+'/')) await c.delete(r); } ls.setItem(k,x.version); }catch(e){} return INFO=x; }
function sura(s){ if(!suras.has(s)) suras.set(s,got(API+'translation/sura/'+M.q+'/'+s).then(j=>{ const m=[]; for(const r of j.result||[]) m[+r.aya]=[r.translation||'',r.footnotes||'']; if(m.length<2) throw new Error('empty'); return m; }).catch(e=>{ suras.delete(s); throw e; })); return suras.get(s); }
const el=(t,c,x)=>{ const e=D.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e; }, L=s=>{ const v=NM.get(s)||T(s); return v===null?s:own(v); };
function source(b){ const s=el('div','s'); b.append(s); info().then(i=>{ const a=el('a','',i.title); a.href='https://quranenc.com/'+(M.qt||M.uic?'en':M.qlang)+'/browse/'+M.q; a.target='_blank'; a.rel='noopener'; s.append(a,' · QuranEnc.com · '+L('الإصدار')+' '+i.version);
    let k='hafs'; try{ k=RiwX.key(); }catch(e){} if(k!=='hafs') s.append(el('div','',L('هذه المعاني على رواية حفص عن عاصم.'))); }).catch(()=>{ s.textContent='QuranEnc.com'; }); return s; }
function ayahBox(s,a,more){ const b=el('div','lxm'); b.setAttribute('data-nolang',''); b.dir=M.qdir||M.dir; const t=el('div','t',L('جارٍ الفتح…')); t.lang=M.qlang; b.append(t);
  sura(s).then(m=>{ const r=m[a]; if(!r) throw 0; t.textContent=r[0].trim()?r[0]:L('آيات بلا ترجمة في هذه النسخة: '+a); if(r[1]) t.after(el('div','f',r[1])); source(b); if(more){ const g=el('button','',L('معاني الصفحة')); g.type='button'; g.onclick=e=>{ e.stopPropagation(); pageOpen(); }; b.append(g); } b.dispatchEvent(new Event('lxm')); }).catch(()=>{ t.textContent=L('تظهر معاني الآيات بعد الاتصال بالإنترنت أول مرة.'); b.dispatchEvent(new Event('lxm')); }); return b; }
function win(id,title){ let d=D.getElementById(id); if(d) d.remove(); d=el('dialog','idx lxw'); d.id=id; d.setAttribute('data-nolang',''); d.dir=FOREIGN?M.dir:'rtl'; const h=el('div','top'), x=el('button','',FOREIGN?L('إغلاق'):'إغلاق'); h.style.cssText='display:flex;justify-content:space-between;align-items:center'; const b=el('b','',title); b.style.cssText='font-size:19px;color:var(--green)'; x.type='button'; x.onclick=()=>d.close(); h.append(b,x); const y=el('div'); y.style.padding='6px 12px 14px'; d.append(h,y); D.body.append(d); d.body=y; d.addEventListener('close',()=>setTimeout(()=>d.remove(),50)); return d; }
/* the ayat of the page that is open, each with its meaning */
function onPage(){ try{ const C=W.MushafCtx, p=C.page(); return C.ayat().filter(a=>a.s>0&&pageOf(a)===p); }catch(e){ return []; } }
/* does the translation carry the ayah's number itself, in whatever digits? */
const carries=(t,a)=>{ const x=t.slice(0,14).replace(/\p{Nd}/gu,c=>{ const n=c.codePointAt(0); return n<128?c:(n-[0x660,0x6f0,0x7c0,0x966,0x9e6,0xa66,0xae6,0xb66,0xbe6,0xc66,0xce6,0xd66,0xe50,0xed0,0x17e0,0x1040].filter(b=>b<=n).pop())%10; }); return new RegExp('^\\s*[\\[(]?'+a+'(?!\\d)\\s*([\\]).:।-]|\\s)').test(x); };
function pageOpen(){ const A=onPage(), d=win('lxP',L('معاني الصفحة')); d.showModal(); if(!A.length) return; let last=0; const y=d.body;
  Promise.all([...new Set(A.map(a=>a.s))].map(s=>sura(s).then(m=>[s,m]))).then(r=>{ const S=new Map(r); for(const a of A){ if(a.s!==last){ last=a.s; y.append(el('h3','',(M.dir==='ltr'?'':'')+L(DNAME(a.s)))); } const m=S.get(a.s)[a.a]||['','']; const b=el('div','lxm'); b.dir=M.qdir||M.dir; b.append(el('div','t',(carries(m[0],a.a)?'':digits(String(a.a))+'. ')+(m[0].trim()?m[0]:L('آيات بلا ترجمة في هذه النسخة: '+a.a)))); if(m[1]) b.append(el('div','f',m[1])); y.append(b); } source(y); }).catch(()=>{ y.append(el('p','',L('تظهر معاني الآيات بعد الاتصال بالإنترنت أول مرة.'))); }); }
const DNAME=s=>{ try{ return D_NAMES()[s-1]; }catch(e){ return String(s); } }; const D_NAMES=()=>W.MushafCtx.D().names;
/* where he asks about a word: its ayah's meaning first, in his language */
function spot(){ const w=D.getElementById('wd'), y=D.getElementById('wdBody'), g=D.getElementById('gbub'), at=(k,f)=>{ const [s,a]=String(k||'').split(':').map(Number); if(s>0&&a>0) f(s,a); };
  if(w&&w.open&&y&&y.firstChild&&!y.querySelector(':scope>.lxm')) at(W.WDNOW,(s,a)=>y.prepend(ayahBox(s,a,true)));
  const m=g&&!g.hidden&&D.getElementById('gbody'); if(m&&!g.querySelector(':scope>.lxm')) at(g.dataset.k,(s,a)=>{ const x=ayahBox(s,a,false), room=()=>{ for(let f=parseFloat(g.style.fontSize)||20;f>=13;f--){ g.style.fontSize=f+'px'; x.querySelector('.t').style.fontSize=Math.min(17,f)+'px'; if(g.scrollHeight<=innerHeight*.86) break; } const q=g.getBoundingClientRect(); if(q.bottom>innerHeight-8) g.style.top=Math.max(8,innerHeight-q.height-8)+'px'; }; x.addEventListener('lxm',()=>{ room(); setTimeout(room,400); }); m.before(x); }); }
/* the rest of the Quran's meanings is brought quietly, a surah at a time, so that they open without a connection too */
async function keep(){ const c=navigator.connection; if(c&&c.saveData) return; try{ await info(); for(let s=1;s<=114;s++){ if(!navigator.onLine) return; const u=API+'translation/sura/'+M.q+'/'+s; if(!(await (await caches.open(BOX)).match(u))){ await sura(s); suras.delete(s); await new Promise(r=>setTimeout(r,700)); } } }catch(e){} }

/* ---------- the window of the languages ---------- */
/* more than eighty languages, all of them whole on one screen: by parts of the world, each in its own letters, and a field that finds one by its name in it, in English or in Arabic */
const TABS=[['w','غرب آسيا ووسطها'],['s','جنوب آسيا وشرقها'],['a','أفريقيا'],['e','أوروبا']];
async function saved(){ let n=0, no=0; try{ const c=await caches.open(BOX); await Promise.all(Array.from({length:114},async(_,i)=>{ const h=await c.match(API+'translation/sura/'+M.q+'/'+(i+1)); if(!h) return; n++; for(const r of (await h.json()).result||[]) if(!String(r.translation||'').trim()) no++; })); }catch(e){} return [n,no]; }
async function sheet(){ const d=win('lxD','اللغة · Language'), y=d.body, X=s=>FOREIGN?L(s):s; d.showModal(); let J; try{ J=await fetch('data/lang/list.json?v='+V).then(r=>r.json()); }catch(e){ y.append(el('p','',X('تعذَّر الفتح الآن. يلزم الاتصال بالإنترنت أول مرة.'))); return; }
  const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g,'').replace(/[أإآ]/g,'ا'), box=(cols,gap)=>{ const g=el('div'); g.style.cssText='display:grid;grid-template-columns:repeat('+cols+',minmax(0,1fr));gap:'+gap+'px'; return g; };
  const btn=x=>{ const b=el('button','',x.n), on=x.c===CODE; b.type='button'; b.dir='auto'; b.lang=x.c; b.dataset.c=x.c; b.title=(x.en||'')+(x.ar?' · '+x.ar:''); b.setAttribute('aria-pressed',on); b.style.cssText='min-height:clamp(33px,5.2vh,44px);font-size:15px;line-height:1.15;padding:1px 3px;white-space:nowrap;overflow:hidden'+(x.ui?';border-style:dashed':'')+(on?';background:var(--green);color:#fff;border-color:var(--green)':''); b.onclick=()=>choose(x.c); return b; };
  const me=J.find(x=>x.c===CODE), ph=(navigator.languages||[]).map(l=>J.find(x=>x.c===l.toLowerCase().split('-')[0])).find(x=>x), first=[{c:'ar',n:'العربية'},...(me?[me]:[]),...(ph&&ph!==me?[ph]:[])].slice(0,3);
  const top=box(first.length,6); first.forEach(x=>top.append(btn(x))); y.append(top);
  const find=el('input'); find.type='search'; find.placeholder=X('ابحث عن لغتك')+(FOREIGN&&UC==='en'?'':' · Find your language'); find.setAttribute('aria-label',find.placeholder); find.style.cssText='width:100%;box-sizing:border-box;min-height:36px;font-size:15px;margin:7px 0;padding:2px 10px;border:1px solid var(--line,#cfd8d3);border-radius:10px;background:#fff;color:inherit'; y.append(find);
  const tabs=box(4,5), g=box(3,5); tabs.style.gridTemplateColumns='repeat(4,auto)'; tabs.setAttribute('role','tablist'); g.style.marginTop='7px'; let tab=(me||ph||{g:'w'}).g; y.append(tabs,g);
  const TB=TABS.map(([k,n])=>{ const b=el('button','',X(n)); b.type='button'; b.setAttribute('role','tab'); b.style.cssText='min-height:36px;font-size:12.5px;line-height:1.15;padding:1px 3px'; b.onclick=()=>{ tab=k; find.value=''; draw(); }; tabs.append(b); return [k,b]; });
  const draw=()=>{ const q=flat(find.value.trim()); g.textContent=''; J.filter(x=>q?[x.n,x.en,x.ar,x.c].some(s=>flat(s||'').includes(q)):x.g===tab).forEach(x=>{ g.append(btn(x)); }); for(const [k,b] of TB){ const on=!q&&k===tab; b.setAttribute('aria-selected',on); b.style.background=on?'var(--green)':''; b.style.color=on?'#fff':''; } for(const b of g.children) for(let f=15;f>10&&b.scrollWidth>b.clientWidth+1;f--) b.style.fontSize=f-1+'px'; whole(); }; find.oninput=draw; draw();
  const small=(s,c)=>{ const p=el('p','',s); p.style.cssText='font-size:12.5px;line-height:1.45;color:var(--soft);margin:5px 0 0'; y.append(p); return p; };
  if(FOREIGN){ const m=el('button','main',L('معاني الصفحة')); m.type='button'; m.style.cssText='width:100%;min-height:38px;margin-top:8px'; m.onclick=()=>{ d.close(); pageOpen(); }; y.append(m); if(me&&me.ui) small(L('المعاني')+': '+me.n+' · '+L('الأزرار')+': '+(J.find(x=>x.c===UC)||{n:UC}).n); const p=small(''); saved().then(([n,no])=>{ p.textContent=L('محفوظ للقراءة دون إنترنت: '+n+' من 114 سورة.')+(no?' '+L('آيات بلا ترجمة في هذه النسخة: '+no):''); whole(); }); }
  small(X('الإطار المتقطع: معاني القرآن بهذه اللغة، والأزرار بلغة قريبة.')); small(X('ترجمة كلمات البرنامج لم يراجعها بعد أستاذ في كل لغة. ومعاني القرآن من ترجمات موسوعة QuranEnc.com المنشورة.')); whole(); }
function choose(c){ try{ if(c==='ar') ls.removeItem('mus.lang'); else ls.setItem('mus.lang',c); }catch(e){} location.reload(); }

W.Lang={code:CODE,sheet,choose,page:pageOpen,t:s=>T(nrm(s)),miss:()=>[...miss],get ready(){ return ready; }};
if(!FOREIGN){ if(W.LANGASK) sheet(); return; }
file(CODE).then(async j=>{ let e=null; if(j.meta.ui){ const o=j.meta; UC=o.ui; j=await file(UC); j.meta=Object.assign({},j.meta,{q:o.q,qlang:o.qlang,qt:o.qt,qdir:o.dir,qfont:o.font,mfont:o.mfont,uic:UC}); } if(UC!=='en') e=await file('en').catch(()=>null); return [j,e]; }).then(([j,e])=>{ M=Object.assign({dir:'ltr'},j.meta); LTR=M.dir!=='rtl'; addLang(j); if(e) addLang(e); D.documentElement.classList.add('lx','lx-'+M.dir); D.documentElement.lang=UC; css(); readBack(); watch(); walk(D.documentElement); later(); ready=true;
  setTimeout(()=>dispatchEvent(new Event('resize')),60); for(const ms of [900,2500,6000]) setTimeout(again,ms);
  setTimeout(keep,20000); if(W.LANGASK) sheet();
}).catch(()=>{ ready=true; });
})();
