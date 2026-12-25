const RD="document.querySelector('#qirT .qr')", IX="window.MushafCtx&&MushafCtx.ayat&&MushafCtx.ayat().length>6000", ctr=s=>`(()=>{ const e=document.querySelector(${JSON.stringify(s)}); if(e) e.scrollIntoView({block:'start'}); window.scrollBy(0,-60); return !!e; })()`;
const L=[
 {n:'01maw-priv',u:'mawsua.html?s=3&a=1',priv:1,w:RD,js:ctr('#sQir')},
 {n:'02maw-priv2',u:'mawsua.html?s=2&a=9',w:RD,js:ctr('#sQir')},
 {n:'03maw-pub',u:'mawsua.html?s=2&a=9',priv:0,w:RD,js:ctr('#sQir')},
 {n:'04maw-top',u:'mawsua.html?s=2&a=10',w:"document.querySelector('#wordsT .w')",js:'window.scrollTo(0,0)'},
 {n:'05maw-words',js:ctr('#sWords')},
 {n:'06maw-mut',u:'mawsua.html?s=7&a=167',w:"document.querySelector('#mutT .ms')",js:ctr('#sMut'),d:1500},
 {n:'07maw-mut2',js:'window.scrollBy(0,650)'},
 {n:'08maw-sura-m',u:'mawsua.html?s=78&a=1&v=w',w:"document.querySelector('.wa .l .w')"},
 {n:'09maw-sura-q',js:"document.querySelector('[data-sl=q]').click()",d:5000},
 {n:'10maw-ilm-c',u:'mawsua.html?s=2&a=1&v=i&p=c',w:"document.querySelector('.df1')",d:1200},
 {n:'11maw-search',u:'mawsua.html?s=2&a=10',w:"document.querySelector('#qirT')",js:"(document.getElementById('bSrch').click(),document.getElementById('q').value='مرض',document.getElementById('q').dispatchEvent(new Event('input')),1)",d:1500},
];
for(const [i,w] of ['2:10:2','2:9:0','2:9:2','7:167:5','3:1:0'].entries()) for(const t of [0,1,2,3,4,5,6,7,8]) L.push({n:(20+i)+'word'+w.replace(/:/g,'-')+'-t'+t,...(t?{}:{u:'index.html?word='+w,priv:w==='2:9:2'||w==='3:1:0'?1:0,w:"document.querySelector('dialog[open] .wd,.wd[open],#wd[open],dialog[open]')",d:3500}),js:t?`(()=>{ const d=[...document.querySelectorAll('dialog[open]')].pop(); const b=[...d.querySelectorAll('.wtabs button')]; if(b[${t-1}]){ b[${t-1}].click(); setTimeout(()=>{ const p=d.querySelector('.wtabs').nextElementSibling; p&&p.scrollIntoView({block:'start'}); },900); } return b.length; })()`:'1',...(t?{d:1600}:{})});
L.push(
 {n:'30err',u:'index.html?errdemo=2:14',w:"document.querySelector('#natD[open]')",ms:20000,d:3000,priv:0},
 {n:'30errq',js:"(()=>{ const b=[...document.querySelectorAll('#natD button')].find(b=>/لم أتبيّن/.test(b.textContent)); b&&b.click(); return !!b; })()",d:1500},
 {n:'31tad',u:'index.html?tad=2:255',w:"document.querySelector('.tdb .ay')",ms:40000,d:1500},
 {n:'32bub',u:'index.html?page=3&hold=0.6,0.3',w:"[...document.querySelectorAll('.gbub')].some(e=>!e.hidden&&e.offsetHeight)",d:1500},
 {n:'33bub2',u:'index.html?page=102&hold=0.4,0.45',w:"[...document.querySelectorAll('.gbub')].some(e=>!e.hidden&&e.offsetHeight)",d:1500},
 {n:'34jam',u:'index.html?jam=2:7',w:"document.querySelectorAll('#jamD .it').length>0",d:1500},
 {n:'35jam-ev',js:"(()=>{ const b=[...document.querySelectorAll('#jamO button')].find(b=>/الأدلة|الدليل/.test(b.textContent)); if(b) b.click(); setTimeout(()=>{ const e=document.querySelector('#jamO .evs'); e&&e.scrollIntoView(); },1400); return 1; })()",d:2400},
 {n:'36jam-home',u:'index.html?jam=2:9&jhome=1',w:"document.querySelector('.hg button')",d:900},
 {n:'37jamz',u:'index.html?jqz=2:10&jqn=5&jqk=what',w:"document.querySelector('#jamZ[open]')",d:2000},
 {n:'38jamk',u:'index.html?jamk=2:10',w:"document.querySelectorAll('#jamD .it').length>0",ms:9000,d:1500},
 {n:'40mutun-sh',u:'index.html?fw=mutun:shatibiyya:107',w:"document.querySelector('.fw .sh')",d:1500},
 {n:'41mutun-durrah',u:'index.html?fw=mutun:durrah:60',w:"document.querySelector('.fw .sh')",d:1500},
 {n:'42mutun-tayyiba',u:'index.html?fw=mutun:tayyiba:235',w:"document.querySelector('.fw .sh')",d:1500},
 {n:'43gharib',u:'index.html?fw=gharib:78',w:"document.querySelector('.fw')",d:2500},
 {n:'44morph',u:'index.html?fw=morph:علم',w:"document.querySelector('#mrfD[open]')",d:3500},
 {n:'45plan',u:'index.html?fw=plan',w:"document.querySelector('.fw')",d:1500},
);
// every tool of the settings sheet, then what it opens
L.push({n:'50tools',u:'index.html?bars=1&page=3',w:IX,d:2500,js:"(async()=>{ window.__names=[]; document.getElementById('moreBtn').click(); await new Promise(r=>setTimeout(r,600)); UI2.tools(); window.__names=[...document.querySelectorAll('#toolsD .tgrid button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim()); return 1; })()"});
for(let i=0;i<26;i++) L.push({n:'51tool'+String(i).padStart(2,'0'),js:`(async()=>{ document.querySelectorAll('dialog[open]').forEach(d=>{ try{ d.close(); }catch(e){} }); await new Promise(r=>setTimeout(r,250)); const n=window.__names&&window.__names[${i}]; if(!n||/أرسل تسجيل|تحديث|الموسوعة|الوقفية|تلوين/.test(n)) return 'skip'; document.getElementById('moreBtn').click(); await new Promise(r=>setTimeout(r,500)); UI2.tools(); const b=[...document.querySelectorAll('#toolsD .tgrid button')].find(x=>x.textContent.trim()===n); if(b) b.click(); console.log(n); return n; })()`,d:2600});
L.push(
 {n:'60search',u:'index.html?bars=1&page=3',w:IX,js:"(async()=>{ await new Promise(r=>setTimeout(r,2000)); document.getElementById('adwS2').click(); await new Promise(r=>setTimeout(r,700)); const i=[...document.querySelectorAll('dialog[open] input')].pop(); i.value='مرض'; i.dispatchEvent(new Event('input',{bubbles:true})); return 1; })()",d:2500},
 {n:'61log0',shot:0,js:"(()=>{ document.querySelectorAll('dialog[open]').forEach(d=>d.close()); const L={},N=Date.now(); for(let i=0;i<8;i++) L['2:'+(9+i)+':1']={s:2,a:9+i,w:1,r:'hafs',kind:i%2?'madd':'haraka',b:0,h:[[N-9e6,1],[N-1e6,1]],lv:1+i%4,word:MushafCtx.idx()['2:'+(9+i)].u.split(' ')[1],t:'نقص في المد',d:'مددت حركتين، والواجب أربع حركات.',last:N}; localStorage.setItem('mus.log',JSON.stringify(L)); return 1; })()"},
 {n:'61log',u:'index.html?bars=1&page=3',w:IX,d:2500,js:"(async()=>{ await new Promise(r=>setTimeout(r,2000)); const b=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&/أخطائي/.test(b.textContent)); console.log('log buttons',b.map(x=>x.id)); (b[0]||document.getElementById('logBtn')).click(); return 1; })()"},
 {n:'62log-one',js:"(()=>{ const e=document.querySelector('.lgE>summary'); if(e){ e.click(); e.scrollIntoView({block:'center'}); } return !!e; })()",d:900},
 {n:'63mus',js:"(async()=>{ document.querySelectorAll('dialog[open]').forEach(d=>d.close()); document.getElementById('mbM').click(); return 1; })()",d:1200},
 {n:'64idx',js:"(async()=>{ document.querySelectorAll('dialog[open]').forEach(d=>d.close()); document.getElementById('pinfo').click(); return 1; })()",d:1200},
 {n:'65idx-j',js:"(()=>{ const b=document.querySelector('dialog[open] [data-t=j]'); b&&b.click(); return 1; })()"},
 {n:'66share',u:'index.html?word=2:10:2',w:"document.querySelector('dialog[open]')",d:3500,js:"(()=>{ setTimeout(()=>{ const b=[...document.querySelectorAll('dialog[open] button')].find(b=>/مشاركة/.test(b.textContent+(b.getAttribute('aria-label')||''))); b&&b.click(); },1800); return 1; })()"},
 {n:'70warsh-err',u:'index.html?riw=warsh&errdemo=2:4',w:"document.querySelector('#natD[open]')",ms:20000,d:3000},
);
L.push(
 {n:'71sual',u:'index.html?bars=1&page=3',priv:0,w:IX,d:2500,js:"(async()=>{ await new Promise(r=>setTimeout(r,1500)); document.getElementById('adwS2').click(); await new Promise(r=>setTimeout(r,700)); const b=[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent.trim()==='اسأل'); b&&b.click(); await new Promise(r=>setTimeout(r,500)); const i=[...document.querySelectorAll('dialog[open] input')].pop(); i.value='ما معنى مرض في سورة البقرة آية ١٠'; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); const f=i.closest('form'); f&&f.requestSubmit&&f.requestSubmit(); await new Promise(r=>setTimeout(r,3000)); return 1; })()"},
 {n:'72share-t',u:'index.html?word=2:10:2',w:"document.querySelector('dialog[open]')",d:4500,js:"(()=>{ setTimeout(()=>{ const b=[...document.querySelectorAll('dialog[open] button')].find(b=>/مشاركة/.test(b.textContent+(b.getAttribute('aria-label')||''))); b&&b.click(); setTimeout(()=>{ const c=[...document.querySelectorAll('#shrD button')].find(b=>b.textContent.trim()==='نص'); c&&c.click(); },1200); },1800); return 1; })()"},
);
 L.push({n:'70warsh-errq',js:"(()=>{ const b=[...document.querySelectorAll('#natD button')].find(b=>/لم أتبيّن/.test(b.textContent)); b&&b.click(); return !!b; })()",d:1500});
module.exports=L;
