const fs=require('fs'), E=encodeURIComponent, J=async(u,t=30000)=>{ const r=await fetch(u,{signal:AbortSignal.timeout(t)}); return r.json(); };
const pool=async(L,n,f)=>{ let i=0; await Promise.all(Array.from({length:n},async()=>{ while(i<L.length){ const k=i++; try{ await f(L[k],k); }catch(e){ console.log('ERR '+JSON.stringify(L[k]).slice(0,120)+' '+e.message); } } })); };
const html=fs.readFileSync('musahhih/index.html','utf8');
(async()=>{
 // 1 Taysir: size, real name
 const T=[...new Set([...html.matchAll(/'taysir:(\w+)'/g)].map(m=>m[1]))], TR=[];
 await pool(T,4,async t=>{ const r=await fetch('https://www.alwa7y.com/downloads/'+t+'.pdf',{method:'HEAD',signal:AbortSignal.timeout(20000)}); TR.push([t,r.status,+r.headers.get('content-length'),r.headers.get('content-type'),decodeURIComponent(r.url.split('/').pop()),r.headers.get('accept-ranges'),r.headers.get('last-modified')]); });
 TR.sort(); TR.forEach(x=>console.log('TAY '+x.join(' | ')));
 for(const u of ['https://www.alwa7y.com/downloads/','https://www.alwa7y.com/']) try{ const r=await fetch(u,{signal:AbortSignal.timeout(20000)}), h=await r.text(); fs.writeFileSync('out/'+(u.length>25?'dl':'home')+'.html',h); console.log('PAGE '+u+' '+r.status+' '+h.length+' pdf links '+new Set([...h.matchAll(/href="([^"]+\.pdf)"/gi)].map(m=>m[1])).size); }catch(e){ console.log('PAGE '+u+' '+e.message); }
 // 2 the reference books
 const L=[]; const bk=html.slice(html.indexOf('const BOOKS=['),html.indexOf('if(window.Ulama) Ulama.into(BOOKS)')); for(const m of bk.matchAll(/\['([^'\]]+)','([^']+)'\]/g)) L.push([m[1],m[2],'lib']);
 const MU=html.slice(html.indexOf('const MUSHAFS=['),html.indexOf('const BOOKS=[')); for(const m of MU.matchAll(/\['([^'\]]+)','([^']+)'\]/g)) if(!/^https|^taysir/.test(m[1])) L.push([m[1],m[2],'mus']);
 const W=JSON.parse(fs.readFileSync('musahhih/data/waqf.json')); W.b.forEach((b,i)=>{ if([4,5,7].includes(b[0])) L.push([b[1],b[2],'waq'+b[0],b[8]&&b[8][0]?b[8][1].map(x=>x[0]):null]); });
 for(const x of process.env.NEW.trim().split(/\s+/)) L.push([x,'','new']);
 for(const x of ['book-21273-1','sherhaltiba_a56646ljezery','alfirdwsiy2018_gmail_1928_201809','20200310_20200310_1714','20231102_20231102_1739','newi77_yahoo']) L.push([x,'','sharh']);
 const out=[]; await pool(L,8,async([id,t,g,only])=>{ const [it,b]=id.split('/'), m=await J('https://archive.org/metadata/'+E(it)); if(!m.files){ out.push([g,id,t,'GONE']); return; }
   const F=m.files.map(f=>f.name), pdf=m.files.filter(f=>/\.pdf$/i.test(f.name)&&f.source==='original').map(f=>f.name.replace(/\.pdf$/i,'')); let D=b?[b]:pdf; if(only) D=D.filter(x=>only.some(o=>o.toLowerCase()===x.toLowerCase()));
   for(const d of D.slice(0,12)){ const tx=F.find(n=>n===d+'_djvu.txt'||n===d+'_hocr_searchtext.txt.gz'), im=m.files.find(f=>f.name===d+'_jp2.zip'||f.name===d+'_jp2.tar'); let r={}; if(tx) for(const h of new Set([m.server,m.d1,m.d2])) try{ const t0=Date.now(), j=await J('https://'+h+'/fulltext/inside.php?item_id='+E(it)+'&doc='+E(d)+'&path='+E(m.dir)+'&q='+E('القراءة')); r={ix:j.indexed,n:(j.matches||[]).length,ms:Date.now()-t0,s:((j.matches||[])[1]||(j.matches||[])[0]||{text:''}).text.replace(/<[^>]+>/g,'').slice(0,110),h}; if(j.indexed) break; }catch(e){ r={er:e.message}; }
     out.push([g,id,t,d,{img:!!im,txt:!!tx,z:Math.round(((m.files.find(f=>f.name===d+'.pdf')||{}).size||0)/1e6),pc:+((m.metadata||{}).imagecount)||0,lang:(m.metadata||{}).language||'',ocr:(m.metadata||{}).ocr_detected_lang||'',lic:(m.metadata||{}).licenseurl||'',...r}]); } });
 fs.writeFileSync('out/ocr.json',JSON.stringify(out)); console.log('books '+out.length+' searchable '+out.filter(x=>x[4]&&x[4].n>0).length);
})();
