exec(open('/root/lab/g4/n/edit1.py').read().split("ed('index.html'")[0])
ed('adawat.js',[
 ("if(ref){ const a=C().idx()[ref.s+':'+ref.a]; if(a) h+='<div role=\"button\" class=\"res\" data-k=\"'+a.s+':'+a.a+'\"><div class=\"p\">انتقل إلى '+esc(place(a))+'، صفحة '+AR(C().pageOf(a))+'</div><div class=\"q\">'+esc(cutA(a.u,140))+'</div></div>'; else {",
  "if(ref){ const a=C().idx()[ref.s+':'+ref.a], o=byNum(ref.s,ref.a), go=a=>'<div role=\"button\" class=\"res\" data-k=\"'+a.s+':'+a.a+'\"><div class=\"p\">انتقل إلى '+esc(place(a))+'، صفحة '+AR(C().pageOf(a))+'</div><div class=\"q\">'+esc(cutA(a.u,140))+'</div></div>'; if(a||o) h+=(o&&o!==a?go(o):'')+(a?go(a):''); else {"),
 ("function parseRef(q){","// the ayah that the mushaf on the page numbers n: the number typed may be read off it (the one that Hafs numbers n is shown under it)\nfunction byNum(s,n){ const c=C(); return c.num?c.ayat().find(a=>a.s===s&&!(c.bism&&c.bism(a))&&c.num(a,0)<=n&&n<=c.num(a)):null; }\nfunction parseRef(q){"),
 ("sAy.filter(x=>x.a>=a0.a).map(x=>'<option value=\"'+x.a+'\"'+(x===pgEnd?' selected':'')+'>'+AR(numL(x))+(x===pgEnd?' (آخر الصفحة)':'')+'</option>').join('')",
  "sAy.filter((x,i)=>x.a>=a0.a&&(!sAy[i+1]||(c.num?c.num(sAy[i+1],0):0)!==numL(x))).map((x,i,L)=>{ const e=x===L.find(z=>z.a>=pgEnd.a); return '<option value=\"'+x.a+'\"'+(e?' selected':'')+'>'+AR(numL(x))+(e?' (آخر الصفحة)':'')+'</option>'; }).join('')"),
])
