/* The rulings of an ayah shown as the printed book's own pages (his rule «الطبعة المصورة المحققة»):
   Abdul-Aziz al-Tarifi, «التفسير والبيان لأحكام القرآن», Dar al-Minhaj, Riyadh, 2nd printing 1439H, 4 volumes and an index volume.
   data/tarifi-idx.json, one row per headed passage: [ [[surah, ayah, last ayah], ...], volume, first leaf, top, last leaf, bottom (0 = whole page), top of that page's footnotes (0 = none) ].
   Heights are in quarters of the scan's own pixels. The pages stay on archive.org and are kept on the phone once read. */
(function(){
  let J=null, P=null;
  const load=()=>P||(P=fetch('data/tarifi-idx.json?v=1').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(j=>J=j).catch(e=>{ P=null; throw e; }));
  const AR=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
  const ID='altafser-wa-albian-turaifi', LAST=[0,577,513,593,591];
  const stem=v=>'التفسير والبيان لأحكام القرآن '+v+'من5 - عبدالعزيز الطريفي', E=encodeURIComponent;
  const file=(v,l)=>{ const s=stem(v); return [s+'_jp2.zip',s+'_jp2',s+'_'+String(l).padStart(4,'0')+'.jp2']; };
  const url=(v,l,red)=>'https://archive.org/download/'+ID+'/'+file(v,l).map(E).join('/')+'&ext=jpg&reduce='+red;
  const url2=(v,l)=>'https://iiif.archive.org/image/iiif/2/'+E(ID+'/'+file(v,l).join('/'))+'/full/1985,/0/default.jpg';
  // the print's own column (without the paper's margins); from leaf 465 on, volume 4 was scanned on a narrower sheet
  const box=(v,l)=>v===4&&l>=465?[52,770,874]:[112,770,993];
  const TOP=20, BOT=1262;
  const at=(s,a)=>J?J.E.filter(e=>e[0].some(r=>r[0]===s&&r[1]<=a&&a<=r[2])):[];
  function css(){ if(document.getElementById('tarCss')) return; const c=document.createElement('style'); c.id='tarCss';
    c.textContent='.tarpg{background:#fff;border:1px solid #e6e1d3;border-radius:8px;margin:10px 0;padding:4px;cursor:zoom-in}.tarcut{position:relative;overflow:hidden;background:#fff;direction:ltr}.tarcut img{position:absolute;height:auto;max-width:none;display:block;margin:0}'
      +'.tarhr{border-top:1px solid #8a8a8a;width:34%;margin:6px 6px 6px auto}.tarcap{font-size:13px;color:#555;text-align:center;margin:4px 0 2px}.tarsrc{font-size:14px;color:#444;line-height:1.8;margin-bottom:4px}'
      +'.tarbtn{display:block;width:100%;font:inherit;font-size:16px;padding:11px;border-radius:12px;border:1.5px solid #1d6b3a;background:#fff;color:#1d6b3a;margin:8px 0}'
      +'#tarZ{border:0;padding:0;margin:0;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;background:#fff;color:#1d3b28;overflow:hidden}#tarZ[open]{display:flex;flex-direction:column}#tarZ::backdrop{background:#fff}'
      +'.tarzb{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #e3ebe5;direction:rtl}.tarzb span{flex:1;text-align:center;font-size:15px}.tarzb button{font:inherit;font-size:15px;min-width:44px;min-height:42px;padding:6px 12px;border-radius:12px;border:1px solid #b9c9bd;background:#fff;color:#1d3b28}.tarzb button:disabled{opacity:.35}'
      +'.tarzv{flex:1;overflow:auto;direction:ltr;-webkit-overflow-scrolling:touch}.tarzv img{display:block;width:100%;height:auto;max-width:none;margin:0 auto;cursor:zoom-in}.tarzv.big img{width:210%;cursor:zoom-out}';
    document.head.appendChild(c); }
  // one piece of a page: the picture stands behind a window of the wanted height
  function piece(v,l,y0,y1){ const [x,w,pw]=box(v,l), h=y1-y0, d=document.createElement('div'); d.className='tarcut'; d.style.aspectRatio=w+' / '+h;
    const im=document.createElement('img'); im.loading='lazy'; im.decoding='async'; im.alt='';
    const put=p=>{ im.style.width=(p/w*100)+'%'; im.style.left=(-x/w*100)+'%'; im.style.top=(-y0/h*100)+'%'; }; put(pw);
    im.onload=()=>{ if(im.naturalWidth>1200) put(im.naturalWidth/2); };
    let n=0; im.onerror=()=>{ n++; if(n===1){ setTimeout(()=>{ im.src=url2(v,l); },400); } else if(n===2){ im.remove(); d.style.aspectRatio='auto'; d.style.direction='rtl'; d.innerHTML='<div class="tarcap">تعذَّر تحميل هذه الصفحة الآن.</div>'; } };
    im.crossOrigin='anonymous'; im.src=url(v,l,1); d.appendChild(im); return d; }
  function page(e,l){ const v=e[1], b=document.createElement('div'); b.className='tarpg';
    const y0=l===e[2]?e[3]:TOP, end=l===e[4]&&e[5];
    if(end){ if(e[5]-y0>14) b.appendChild(piece(v,l,y0,e[5])); if(e[6]){ const hr=document.createElement('div'); hr.className='tarhr'; b.appendChild(hr); b.appendChild(piece(v,l,e[6]+6,BOT)); } }
    else b.appendChild(piece(v,l,y0,BOT));
    const c=document.createElement('div'); c.className='tarcap'; c.textContent='المجلد '+AR(v)+'، صفحة '+AR(l+J.off[v-1]); b.appendChild(c);
    b.addEventListener('click',()=>zoom(v,l)); return b; }
  // the whole page, large; a tap enlarges it, the buttons go on through the book
  function zoom(v,l){ css(); let d=document.getElementById('tarZ'); if(!d){ d=document.createElement('dialog'); d.id='tarZ'; d.setAttribute('aria-label','صفحة الكتاب مكبَّرة');
      d.innerHTML='<div class="tarzb"><button type="button" data-z="1">السابقة</button><span></span><button type="button" data-z="2">التالية</button><button type="button" data-z="0" aria-label="إغلاق">✕</button></div><div class="tarzv"><img alt=""></div>';
      document.body.appendChild(d); const V=d.querySelector('.tarzv');
      d.addEventListener('click',ev=>{ ev.stopPropagation(); const b=ev.target.closest('[data-z]'); if(b){ if(b.dataset.z==='0') d.close(); else show(d,d._v,d._l+(b.dataset.z==='2'?1:-1)); return; }
        if(ev.target.tagName==='IMG'){ const r=ev.target.getBoundingClientRect(), fx=(ev.clientX-r.left)/r.width, fy=(ev.clientY-r.top)/r.height, big=V.classList.toggle('big'); const q=ev.target.getBoundingClientRect(); if(big){ V.scrollLeft=fx*q.width-V.clientWidth/2; V.scrollTop=fy*q.height-V.clientHeight/2; } } });
      d.addEventListener('close',()=>{ d.querySelector('img').removeAttribute('src'); }); }
    show(d,v,l); try{ d.showModal(); }catch(e){ d.setAttribute('open',''); } d.classList.remove('tdrop'); }
  function show(d,v,l){ d._v=v; d._l=l; const V=d.querySelector('.tarzv'), im=d.querySelector('img'); V.scrollTop=0; V.classList.remove('big');
    d.querySelector('span').textContent='المجلد '+AR(v)+'، صفحة '+AR(l+J.off[v-1]); d.querySelector('[data-z="1"]').disabled=l<=1; d.querySelector('[data-z="2"]').disabled=l>=LAST[v]-1;
    im.crossOrigin='anonymous'; im.onerror=()=>{ im.onerror=null; im.src=url2(v,l); }; im.src=url(v,l,1);
    // then the scan's full size in its place
    const f=new Image(); f.crossOrigin='anonymous'; f.onload=()=>{ if(d.open&&d._v===v&&d._l===l) im.src=f.src; }; f.src=url(v,l,0); }
  async function fill(el,s,a){ css(); try{ await load(); }catch(e){ el.textContent='تعذَّر تحميل فهرس الكتاب.'; return; }
    const H=at(s,a); el.className=''; el.innerHTML=''; if(!H.length){ el.textContent='لم يفرد المؤلف هذه الآية بكلام في هذا الكتاب.'; return; }
    const t=document.createElement('div'); t.className='tarsrc'; t.textContent='من «التفسير والبيان لأحكام القرآن» للشيخ عبد العزيز الطريفي، صفحات الطبعة نفسها (دار المنهاج بالرياض، الثانية ١٤٣٩هـ). اضغط الصفحة لتكبيرها.'; el.appendChild(t);
    H.forEach(e=>{ const N=e[4]-e[2]+1, k=N<=3?N:2; for(let i=0;i<k;i++) el.appendChild(page(e,e[2]+i));
      if(N>k){ const b=document.createElement('button'); b.type='button'; b.className='tarbtn'; const m=N-k; b.textContent='بقية الكلام على الآية ('+(m===1?'صفحة واحدة':m===2?'صفحتان':AR(m)+' '+(m%100>=3&&m%100<=10?'صفحات':'صفحة'))+')';
        b.addEventListener('click',()=>{ const f=document.createDocumentFragment(); for(let i=k;i<N;i++) f.appendChild(page(e,e[2]+i)); b.replaceWith(f); }); el.appendChild(b); } }); }
  window.Tarifi={load,fill,zoom,hasNow:(s,a)=>at(s,a).length>0,has:async(s,a)=>{ await load(); return at(s,a).length>0; }};
  setTimeout(()=>load().catch(()=>{}),1200);
})();
