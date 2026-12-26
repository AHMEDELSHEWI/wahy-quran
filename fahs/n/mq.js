// the recordings with the site's own times: is the number of its ayat the rawi's own count, in every surah whose count differs from Hafs's
const {cnt,ADC,K,e}=require('./base.js'); const {execSync}=require('child_process'),fs=require('fs');
(async()=>{ for(const [id,riw] of [[120,'warsh'],[270,'qalun'],[269,'duri_abi_amr'],[65,'susi'],[305,'shuba'],[64,'khalaf_an_hamza']]){ const k=K[riw]; const S=k?Object.keys(ADC[k].m).map(Number):[1,2,3,9,20]; const out=[];
  for(const s of S){ const f='/tmp/mq-'+id+'-'+s+'.json'; if(!fs.existsSync(f)){ try{execSync(`curl -s -m 40 -o ${f} "https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${id}"`);}catch(x){} execSync('sleep 0.15'); }
   let T; try{T=JSON.parse(fs.readFileSync(f));}catch(x){out.push(s+':?');fs.rmSync(f,{force:true});continue;} const n=Math.max(...T.map(x=>+x.ayah)), w=k?e(k,s,cnt[s])[1]:cnt[s]; if(n!==w) out.push(s+':'+n+'/'+w); }
  console.log(id,riw,S.length,'bad',out.join(' ')); } })();
