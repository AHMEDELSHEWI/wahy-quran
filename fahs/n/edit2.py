exec(open('/root/lab/g4/n/edit1.py').read().split("ed('index.html'")[0])
ed('tafscan.js',[
 ("  function html(slug,r){ const S=SCANS[slug]","  function html(slug,r,s){ const S=SCANS[slug]"),
 ("'من الآية '+AR(r.from)+' إلى الآية '+AR(r.to), m=G.length-n;","'من الآية '+AR(r.from)+' إلى الآية '+AR(r.to), X=s&&window.MushafCtx, hn=X&&X.hn&&!r.label?X.hn(s,r.from)||X.hn(s,r.to):'' /* the book counts as Hafs does */, m=G.length-n;"),
 (":esc(S.name.split(' (')[0])+': '+lbl)+'</div>')",":esc(S.name.split(' (')[0])+': '+lbl+hn)+'</div>')"),
 ("el.innerHTML=html(r.slug,r); const box=el.querySelector('.tsbox'); box._re=()=>fill(","el.innerHTML=html(r.slug,r,s); const box=el.querySelector('.tsbox'); box._re=()=>fill("),
])
ed('jam.js',[
 ("""'">سورة '+esc(sura(a.s))+'، الآية '+AR(a.a)+'</button></div>':'<div class="nx">لم أجد""","""'">سورة '+esc(sura(a.s))+'، الآية '+AR(a.a)+HN(a.s,a.a)+'</button></div>':'<div class="nx">لم أجد"""),
 ("'عدد آيات سورة '+esc(sura(ref.s))+' '+AR(nAy(ref.s)))+'، والمعروض آخر مقطع صحيح.","'عدد آيات سورة '+esc(sura(ref.s))+' '+AR(nAy(ref.s))+HN(ref.s,nAy(ref.s)))+'، والمعروض آخر مقطع صحيح."),
 ("nAy=s=>{ let n=0; while(A(s,n+1)) n++; return n; };","nAy=s=>{ let n=0; while(A(s,n+1)) n++; return n; }, HN=(s,a)=>C().hn?C().hn(s,a):'';   // the gathering counts the ayat as Hafs does, and says so where the page on the screen counts otherwise"),
 ("['a2','إلى '+AR(S.a2)]].map(","['a2','إلى '+AR(S.a2)+(HN(S.s,S.a1)||HN(S.s,S.a2))]].map("),
 ("""'<b>'+esc(sura(a.s))+' '+AR(a.a)+'</b><button class="x" data-off="1">إغلاق""","""'<b>'+esc(sura(a.s))+' '+AR(a.a)+HN(a.s,a.a)+'</b><button class="x" data-off="1">إغلاق"""),
])
