const fs=require('fs'), R=process.env.TREE||'/home/claude/g4/musahhih'; const J=f=>JSON.parse(fs.readFileSync(R+'/'+f));
const d=J('data/hafs.json'); const cnt={}; d.ayat.forEach(a=>{if(a.s>0)cnt[a.s]=Math.max(cnt[a.s]||0,a.a)});
const ADC=J('data/adad.json'); const K={warsh:'warsh',qalun:'warsh',duri_abi_amr:'duri_abi_amr',susi:'duri_abi_amr',bazzi:'bazzi',qunbul:'bazzi'};
const e=(k,s,a)=>{const L=ADC[k].m[s]; const x=L&&L.filter(x=>x[0]<=a).pop(); return x?[a+x[1],a+x[2]]:[a,a]};
module.exports={fs,R,J,d,cnt,ADC,K,e};
