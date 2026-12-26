// byNum (search) and the listening list's rule, over the whole mushaf in the six riwayat
const {d,ADC,K,cnt,R,fs}=require('./base.js'); const S={}; d.ayat.filter(a=>a.s>0).forEach(a=>(S[a.s]=S[a.s]||[]).push(a));
for(const rk in K){ const k=K[rk]; const numIn=(s,a,w)=>{ let r=null; for(const x of ADC[k].m[s]||[]) if(x[0]<=a) r=x; if(!r) return a; if(!(r[2]>r[1])||w==null||w<0) return a+r[2]; const W=(ADC[k].w||{})[s+':'+a]; return W?a+r[1]+W.filter(q=>q<w).length:a+r[2]; };
 const num=(a,w)=>numIn(a.s,a.a,w), bism=a=>a.s===1&&a.a===1&&num({s:1,a:2})===1; let tot=0,miss=[],dup=[],hole=[],dif=0;
 for(let s=1;s<=114;s++){ const L=S[s], N=num(L[L.length-1]); tot+=N; for(let n=1;n<=N;n++){ const a=L.find(a=>!bism(a)&&num(a,0)<=n&&n<=num(a)); if(!a) miss.push(s+':'+n); else if(a.a!==n) dif++; }
  for(let i0=0;i0<L.length;i0++){ const o=L.filter((x,i)=>i>=i0&&(!L[i+1]||num(L[i+1],0)!==num(x))).map(x=>num(x)); for(let i=1;i<o.length;i++) if(o[i]<=o[i-1]) dup.push(s+':'+o[i]); if(i0===0) for(let i=1;i<o.length;i++) if(o[i]>o[i-1]+1) hole.push(s+':'+o[i]); } }
 console.log(rk,'total',tot,'='+ADC[k].n,'not found',miss.length,'numbers that open another ayah than before',dif,'dup',dup.length,'jump',hole.join(' ')); }
