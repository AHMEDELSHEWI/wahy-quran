/* Asbab al-Nuzul shown as the edited printed book's own page, cut to the ayah (his rule «الطبعة المصورة المحققة»):
   al-Wahidi, «أسباب النزول», edited by Isam al-Humaidan, with the editor's takhrij and grading in the footnotes.
   data/asbab-idx.json holds each heading «قوله تعالى: …» found in the scan: [surah, ayah, last ayah, leaf, top of its line, 1 = all up to the next one].
   2 in the last place = the same as 1, and the line of the heading on its leaf is not known: the first heading that the page's own text shows is taken, and the whole page when none is read.
   The page's layout (text column, body, footnotes) is read from the scan's own OCR when the cut is shown. */
(function(){
  let IDX=null, SV=null, NOW=null;
  const load=()=>IDX||(IDX=fetch('data/asbab-idx.json?v=5').then(r=>r.json()).then(j=>NOW=j).catch(e=>{ IDX=null; throw e; }));
  const meta=()=>SV||(SV=fetch('https://archive.org/metadata/asbab_nozol').then(r=>r.json()).then(m=>({dir:m.dir,br:[m.server,m.d1,m.d2].filter(Boolean).map(s=>s.split('.')[0])})).catch(()=>({dir:'/19/items/asbab_nozol',br:['ia800803']})));
  const GEO=new Map();
  async function geo(leaf){ if(GEO.has(leaf)) return GEO.get(leaf); const p=(async()=>{ const M=await meta(); let d=null;
      const key='https://asbab.local/'+leaf; let C=null; try{ C=await caches.open('mus-asbab-v1'); const h=await C.match(key); if(h) d=await h.json(); }catch(e){}
      if(!d) for(const b of M.br){ try{ const t=await fetch('https://'+b+'.us.archive.org/BookReader/BookReaderGetTextWrapper.php?path='+M.dir+'/asnz_djvu.xml&page='+leaf).then(r=>r.text()); d=JSON.parse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')'))); try{ if(C) await C.put(key,new Response(JSON.stringify(d))); }catch(e){} break; }catch(e){} }
      const L=[], HD=[]; (d||[]).forEach(p=>{ const PL=[]; p.slice(1).forEach(b=>{ if(b[2]>1e9||b[3]<0) return; const l={x0:b[0],x1:b[2],t:b[3],b:b[1],h:b[1]-b[3],w:b[2]-b[0]}; L.push(l); PL.push(l); });
        /* the headings «قوله تعالى» of this paragraph (where a paragraph or a sentence starts), at the line the words fall on */
        const T=String(p[0]), W=PL.reduce((s,l)=>s+l.w,0)||1, re=/(^|[.:»)\]؛|]\s*|[\-ـ–]\s*|^[^\u0621-\u064A]*)(و?قول[هة]\s*(تع\S{0,2}ال[ىيی]|عز\s*و\s*جل|جل\s*ذكره|سبحانه))/g; let m;
        while(PL.length&&(m=re.exec(T))){ const f=(m.index+m[1].length)/Math.max(1,T.length); let acc=0, line=PL[0]; for(const l of PL){ if(acc/W<=f) line=l; acc+=l.w; } HD.push(line.t); } });
      if(!L.length) return null; L.sort((a,b)=>a.t-b.t);
      const hs=L.filter(l=>l.w>1500).map(l=>l.h).sort((a,b)=>a-b), bh=hs.length?hs[hs.length>>1]:150, maxB=Math.max(...L.map(l=>l.b));
      const lastL=L[L.length-1], pn=l=>l===lastL&&l.w<450&&l.t>maxB*0.9;
      let ft=null; for(let i=0;i<L.length;i++){ if(L[i].t<maxB*0.3) continue; const rest=L.slice(i).filter(l=>!pn(l)); if(rest.length&&rest.every(l=>l.h<bh*0.84)){ ft=L[i]; break; } }
      const head=L[0].w<1400&&L[0].t<maxB*0.12?L[0]:null, body=L.filter(l=>l!==head&&(!ft||l.t<ft.t)&&!pn(l)), foot=ft?L.filter(l=>l.t>=ft.t&&!pn(l)):[];
      const all=body.concat(foot); if(!all.length) return null;
      return {x0:Math.min(...all.map(l=>l.x0)),x1:Math.max(...all.map(l=>l.x1)),bt:body.length?Math.min(...body.map(l=>l.t)):0,bb:body.length?Math.max(...body.map(l=>l.b)):0,
        ft:foot.length?Math.min(...foot.map(l=>l.t)):0,fb:foot.length?Math.max(...foot.map(l=>l.b)):0,bh,hd:HD.filter(t=>!ft||t<ft.t).sort((a,b)=>a-b)}; })().catch(e=>{ console.warn('asbab geo',leaf,e); GEO.delete(leaf); return null; });
    GEO.set(leaf,p); return p; }
  const img=leaf=>new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=rej;
    im.src='https://iiif.archive.org/iiif/asbab_nozol$'+leaf+'/full/pct:50/0/default.jpg'; });
  function piece(im,g,y0,y1){ const S=0.5, pad=40, x0=Math.max(0,g.x0-pad), x1=g.x1+pad; const c=document.createElement('canvas');
    c.width=Math.round((x1-x0)*S); c.height=Math.max(1,Math.round((y1-y0)*S)); const ctx=c.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(im,x0*S,y0*S,(x1-x0)*S,(y1-y0)*S,0,0,c.width,c.height); c.style.cssText='display:block;width:100%;height:auto;background:#fff'; return c; }
  // the cut of one heading: from its line to the next heading's line, page by page, each page with the editor's notes under it
  async function cut(el,E,i,to){ const e=E[i], en=to||E.slice(i+1).find(x=>x[3]>e[3]||x[4]>e[4]+60), out=document.createElement('div'); out.className='asbcut';
    const pages=[]; for(let lf=e[3];lf<e[3]+6&&!(en&&lf>en[3]);lf++) pages.push(lf);
    const R=await Promise.all(pages.map(async lf=>[lf,await geo(lf),await img(lf).catch(()=>{ console.warn('asbab img',lf); return null; })]));
    window.AsbabCut&&(AsbabCut.last=R.map(([lf,g,im])=>[lf,!!g,!!im,g]));
    for(const [lf,g,im] of R){ if(!g||!im) continue; const first=lf===e[3]; if(!first&&g.bt>1000) break;   /* a title page: the next surah */
     
      const T2=x=>x[5]===2?(g.hd.length?g.hd[0]:null):x[4], top=first?T2(e):null;
      const y0=first&&top!=null?Math.max(g.bt,top-g.bh*0.45):g.bt, lim=en&&en[3]===lf?T2(en):en&&en[3]<lf?0:null, h0=to||e[5]?null:g.hd.find(t=>t>(first?e[4]+g.bh*0.6:g.bt-1)), nx=lim!=null&&(h0==null||lim<h0)?lim:h0, y1=nx!=null?nx-g.bh*0.4:g.bb+g.bh*0.3;
      if(y1-y0>=g.bh*0.8){ const box=document.createElement('div'); box.className='asbpg'; box.appendChild(piece(im,g,y0,y1));
        if(g.ft&&g.fb>g.ft){ const hr=document.createElement('div'); hr.className='asbhr'; box.appendChild(hr); box.appendChild(piece(im,g,g.ft-g.bh*0.25,g.fb+g.bh*0.3)); }
        const cap=document.createElement('div'); cap.className='asbcap'; cap.textContent='صفحة '+(lf+1).toLocaleString('ar-EG')+' من الكتاب'; box.appendChild(cap); out.appendChild(box); }
      if(nx!=null) break; }
    if(!out.children.length) out.textContent='تعذَّر تحميل صفحة الكتاب الآن.'; el.appendChild(out); }
  async function fill(el,s,a){ el.innerHTML='<div class="small">جارٍ تحميل صفحة الكتاب…</div>'; let J; try{ J=await load(); }catch(e){ el.textContent='تعذَّر تحميل فهرس الكتاب.'; return; }
    const E=J.E, hit=[]; E.forEach((e,i)=>{ if(e[0]===s&&e[1]<=a&&a<=e[2]) hit.push(i); });
    /* the book has the ayah but its own heading was not read in the scan: the pages between its two neighbours hold it */
    if(!hit.length&&inT(J,s,a)){ const K=s*1000+a, k=e=>e[0]*1000+e[1]; let p=-1; E.forEach((e,i)=>{ if(k(e)<K) p=i; }); const n=E.find(e=>k(e)>K), b=p>=0&&E[p][0]===s?E[p]:null;
      if(b&&n&&n[3]-b[3]<=5&&(n[3]>b[3]||n[4]>b[4]+60)){ el.innerHTML='<div class="small asbsrc">من «أسباب النزول» للواحدي، تحقيق عصام الحميدان. موضع الآية ضمن هذا الجزء من الكتاب، ويبدأ '+(b[1]?'بالآية التي قبلها':'بأول السورة')+'.</div>'; await cut(el,E,p,n); return; } }
    if(!hit.length){ el.innerHTML='<div class="small">'+(inT(J,s,a)?'لهذه الآية موضع في كتاب الواحدي، ولم تُربط بها صفحته المصوَّرة بعد.':'ليس لهذه الآية موضع في كتاب الواحدي.')+'</div><div class="small" style="margin-top:6px">المصدر: '+J.src+'، الطبعة المصوَّرة.</div>'; return; }
    el.innerHTML='<div class="small asbsrc">من «أسباب النزول» للواحدي، تحقيق عصام الحميدان، صفحة الكتاب المصوَّرة نفسها مع تخريج المحقق في الحاشية.</div>';
    for(const i of hit){ if(!el.isConnected) return; await cut(el,E,i); } }
  /* J.T = the ayat al-Wahidi treats (numbers only); J.E = the headings found in the scan. The section shows only for an ayah of either; before the index has arrived it shows, and says so itself */
  const inT=(J,s,a)=>((J.T||{})[s]||[]).includes(a), hasNow=(s,a)=>!NOW||NOW.E.some(e=>e[0]===s&&e[1]<=a&&a<=e[2])||inT(NOW,s,a);
  setTimeout(()=>load().catch(()=>{}),2500);
  window.AsbabCut={load,fill,hasNow,has:async(s,a)=>{ const J=await load(); return J.E.some(e=>e[0]===s&&e[1]<=a&&a<=e[2]); }};
})();
