/* Asbab al-Nuzul shown as the edited printed book's own page, cut to the ayah (his rule «الطبعة المصورة المحققة»):
   al-Wahidi, «أسباب النزول», edited by Isam al-Humaidan, with the editor's takhrij and grading in the footnotes.
   data/asbab-idx.json holds each heading «قوله تعالى: …» found in the scan: [surah, ayah, last ayah, leaf, top of its line, 1 = all up to the next one].
   2 in the last place = the same as 1, and the line of the heading on its leaf is not known: the first heading that the page's own text shows is taken, and the whole page when none is read.
   Here only the passage's heights are found, from the scan's own OCR; the pieces themselves are shown by tafscan.js, as for the other books: it moves each edge to the white between two lines,
   takes the editor's notes from the rule printed over them, and opens the whole page at a touch. */
(function(){
  let IDX=null, SV=null, NOW=null;
  const load=()=>IDX||(IDX=fetch('data/asbab-idx.json?v=6').then(r=>r.json()).then(j=>NOW=j).catch(e=>{ IDX=null; throw e; }));
  const meta=()=>SV||(SV=fetch('https://archive.org/metadata/asbab_nozol').then(r=>r.json()).then(m=>({dir:m.dir,br:[m.server,m.d1,m.d2].filter(Boolean).map(s=>s.split('.')[0])})).catch(()=>({dir:'/19/items/asbab_nozol',br:['ia800803']})));
  const GEO=new Map();
  const lost=()=>{ throw new Error('no line'); };   // (not kept: asked for again the next time)
  async function geo(leaf){ if(GEO.has(leaf)) return GEO.get(leaf); const p=(async()=>{ const M=await meta(); let d=null;
      const key='https://asbab.local/'+leaf; let C=null; try{ C=await caches.open('mus-asbab-v1'); const h=await C.match(key); if(h) d=await h.json(); }catch(e){}
      if(!d) for(const b of M.br){ try{ const t=await fetch('https://'+b+'.us.archive.org/BookReader/BookReaderGetTextWrapper.php?path='+M.dir+'/asnz_djvu.xml&page='+leaf).then(r=>r.text()); const j=JSON.parse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')'))); if(!Array.isArray(j)) continue; d=j; try{ if(C) await C.put(key,new Response(JSON.stringify(d))); }catch(e){} break; }catch(e){} }
      if(!d) lost();
      const L=[], HD=[]; d.forEach(p=>{ const PL=[]; p.slice(1).forEach(b=>{ if(b[2]>1e9||b[3]<0) return; const l={x0:b[0],x1:b[2],t:b[3],b:b[1],h:b[1]-b[3],w:b[2]-b[0]}; L.push(l); PL.push(l); });
        /* the headings «قوله تعالى» of this paragraph (where a paragraph or a sentence starts), at the line the words fall on */
        const T=String(p[0]), W=PL.reduce((s,l)=>s+l.w,0)||1, re=/(^|[.:»)\]؛|]\s*|[\-ـ–]\s*|^[^\u0621-\u064A]*)(و?قول[هة]\s*(تع\S{0,2}ال[ىيی]|عز\s*و\s*جل|جل\s*ذكره|سبحانه))/g; let m;
        while(PL.length&&(m=re.exec(T))){ const f=(m.index+m[1].length)/Math.max(1,T.length); let acc=0, line=PL[0]; for(const l of PL){ if(acc/W<=f) line=l; acc+=l.w; } HD.push(line.t); } });
      if(!L.length) return null; L.sort((a,b)=>a.t-b.t);
      const hs=L.filter(l=>l.w>1500).map(l=>l.h).sort((a,b)=>a-b), bh=hs.length?hs[hs.length>>1]:150, maxB=Math.max(...L.map(l=>l.b));
      const lastL=L[L.length-1], pn=l=>l===lastL&&l.w<450&&l.t>maxB*0.9;
      let ft=null; for(let i=0;i<L.length;i++){ if(L[i].t<maxB*0.3) continue; const rest=L.slice(i).filter(l=>!pn(l)); if(rest.length&&rest.every(l=>l.h<bh*0.84)){ ft=L[i]; break; } }
      const head=L[0].w<1400&&L[0].t<maxB*0.12?L[0]:null, body=L.filter(l=>l!==head&&!(head&&(l.t+l.b)/2<head.b+20)&&(!ft||l.t<ft.t)&&!pn(l)), foot=ft?L.filter(l=>l.t>=ft.t&&!pn(l)):[];
      const all=body.concat(foot); if(!all.length) return null;
      return {x0:Math.min(...all.map(l=>l.x0)),x1:Math.max(...all.map(l=>l.x1)),bt:body.length?Math.max(Math.min(...body.map(l=>l.t)),head?head.b+8:0):0,bb:body.length?Math.max(...body.map(l=>l.b)):0,
        ft:foot.length?Math.min(...foot.map(l=>l.t)):0,fb:foot.length?Math.max(...foot.map(l=>l.b)):0,bh,hd:HD.filter(t=>!ft||t<ft.t).sort((a,b)=>a-b)}; })().catch(e=>{ GEO.delete(leaf); throw e; });
    GEO.set(leaf,p); return p; }
  // the pieces of one heading: from its line to the next heading's line, page by page; a page whose text goes on to the next one is taken to its last line, and tafscan.js stops it at the rule over the notes
  async function cut(E,i,to){ const e=E[i], en=to||E.slice(i+1).find(x=>x[3]>e[3]||x[4]>e[4]+60), P=[], T2=(x,g)=>x[5]===2?(g.hd.length?g.hd[0]:null):x[4];
    for(let lf=e[3];lf<e[3]+6&&!(en&&lf>en[3]);lf++){ const g=await geo(lf); if(!g) continue; const first=lf===e[3]; if(!first&&g.bt>1000) break;   /* a title page: the next surah */
      const top=first?T2(e,g):null, y0=top!=null?Math.max(g.bt,top):g.bt, lim=en&&en[3]===lf?T2(en,g):en&&en[3]<lf?0:null, h0=to||e[5]?null:g.hd.find(t=>t>(first?(top||0)+g.bh*1.75:g.bt-1)), nx=lim!=null&&(h0==null||lim<h0+g.bh*1.75)?lim:h0, y1=nx!=null?nx-g.bh*0.2:Math.max(g.bb,g.fb);
      if(y1-y0>=g.bh*0.8) P.push([lf,Math.max(0,Math.round(g.x0-40)),Math.round(y0),Math.round(g.x1+40),Math.round(y1)]);
      if(nx!=null) break; }
    return P; }
  // (el shows the lines h, then every heading's pieces under them)
  async function put(el,E,L,to,h,again){ el.innerHTML=h+'<div class="small">جارٍ تحميل صفحة الكتاب…</div>'; let R; try{ R=[]; for(const i of L) R.push(await cut(E,i,to)); if(!R.some(P=>P.length)) lost(); }
    catch(e){ if(!el.isConnected) return; el.innerHTML='<div class="small">تعذَّر تحميل صفحة الكتاب الآن.</div><button type="button" class="tsb">أعد المحاولة</button>'; el.querySelector('button').onclick=e=>{ e.stopPropagation(); again(); }; return; }
    if(!el.isConnected) return; el.innerHTML=h; for(const P of R) if(P.length){ const d=document.createElement('div'); d.className='asbcut'; el.appendChild(d); TafScan.show(d,'asbab',{pieces:P,bare:1}); } }
  async function fill(el,s,a){ el.innerHTML='<div class="small">جارٍ تحميل صفحة الكتاب…</div>'; let J; try{ J=await load(); }catch(e){ el.innerHTML='<div class="small">تعذَّر تحميل فهرس الكتاب.</div><button type="button" class="tsb">أعد المحاولة</button>'; el.querySelector('button').onclick=e=>{ e.stopPropagation(); fill(el,s,a); }; return; }
    const E=J.E, hit=[]; E.forEach((e,i)=>{ if(e[0]===s&&e[1]<=a&&a<=e[2]) hit.push(i); });
    /* the book has the ayah but its own heading was not read in the scan: the pages between its two neighbours hold it */
    if(!hit.length&&inT(J,s,a)){ const K=s*1000+a, k=e=>e[0]*1000+e[1]; let p=-1; E.forEach((e,i)=>{ if(k(e)<K) p=i; }); const n=E.find(e=>k(e)>K), b=p>=0&&E[p][0]===s?E[p]:null;
      if(b&&n&&n[3]-b[3]<=5&&(n[3]>b[3]||n[4]>b[4]+60))return put(el,E,[p],n,'<div class="small asbsrc">من «أسباب النزول» للواحدي، تحقيق عصام الحميدان. موضع الآية ضمن هذا الجزء من الكتاب، ويبدأ '+(b[1]?'بالآية التي قبلها':'بأول السورة')+'.</div>',()=>fill(el,s,a)); }
    if(!hit.length){ el.innerHTML='<div class="small">'+(inT(J,s,a)?'لهذه الآية موضع في كتاب الواحدي، ولم تُربط بها صفحته المصوَّرة بعد.':'ليس لهذه الآية موضع في كتاب الواحدي.')+'</div><div class="small" style="margin-top:6px">المصدر: '+J.src+'، الطبعة المصوَّرة.</div>'; return; }
    return put(el,E,hit,null,'<div class="small asbsrc">من «أسباب النزول» للواحدي، تحقيق عصام الحميدان، صفحة الكتاب المصوَّرة نفسها مع تخريج المحقق في الحاشية. اضغط عليها لتفتح الصفحة كاملة.</div>',()=>fill(el,s,a)); }
  /* J.T = the ayat al-Wahidi treats (numbers only); J.E = the headings found in the scan. The section shows only for an ayah of either; before the index has arrived it shows, and says so itself */
  const inT=(J,s,a)=>((J.T||{})[s]||[]).includes(a), hasNow=(s,a)=>!NOW||NOW.E.some(e=>e[0]===s&&e[1]<=a&&a<=e[2])||inT(NOW,s,a);
  setTimeout(()=>load().catch(()=>{}),2500);
  window.AsbabCut={load,fill,hasNow,has:async(s,a)=>{ const J=await load(); return J.E.some(e=>e[0]===s&&e[1]<=a&&a<=e[2]); }};
})();
