const {raw,PS}=require('./t.cjs'), {execFileSync}=require('child_process'), fs=require('fs'); const [,,a,b]=process.argv;
const M=JSON.parse(fs.readFileSync('../musahhih/data/mushafs.json')).items;
const IT=[...['Quran22s','Quran21s','fpquran-gami-uolom','quran-10ashr','musshaf_kuweit','sa71mir_gmail_201603','140710_202aaaaaaaaaaaaaaaaaaaaaaaaaa','quran-al-hifz-al-muyassar','114543','20251001_20251001_0658','2022_20221104_202211','sa71mir_gmail_20160331_2034','20191016_20191016_1330','xxxxxxxxxxxxxxxxxxxx_1331','20260824_20260824_1513','quran_with_toc'].map(i=>[i,M[i].off,M[i].seg])];
const Pg=[5,77,151,208,293,350,446,521,583,601];
(async()=>{ for(const [id,off,seg] of IT.filter((_,i)=>i%b==a)){ let ok=0,n=0,t=0; const out=[]; for(const p of Pg){ let o=off; if(seg) for(const [f,s] of seg) if(p>=f) o=s; if(o==null) continue; try{ execFileSync('curl',['-sfL','--max-time','25','-o','/tmp/x'+a+'.jpg','https://archive.org/download/'+id+'/page/n'+(p+o)+'_w500.jpg']); }catch(e){ out.push(p+':net'); continue; }
   const D=raw('/tmp/x'+a+'.jpg',420), t0=Date.now(), r=PS.find(D); t+=Date.now()-t0; n++; if(r&&r.p===p) ok++; out.push(p+':'+(r?(r.p===p?'ok':r.p)+' '+r.s.toFixed(2)+'/'+r.g.toFixed(2)+' ['+r.box.map(v=>v.toFixed(3)).join(' ')+']':'null')); }
  console.log(id,ok+'/'+n,Math.round(t/Math.max(1,n))+'ms\n   '+out.join('\n   ')); } })();
