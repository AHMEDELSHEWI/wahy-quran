import re
B='/home/claude/g4/musahhih/'
def ed(f,reps):
    t=open(B+f).read()
    for a,b in reps:
        n=t.count(a)
        assert n==1,(f,n,a[:80])
        t=t.replace(a,b)
    open(B+f,'w').write(t)
ed('index.html',[
 ("num:(a,w)=>AYN(a,w), place:","num:(a,w)=>AYN(a,w), /* beside what a printed book says: Hafs's count is named where it is not the page's (hn), or both numbers stand (num2) */ hn:(s,a)=>AYN({s,a})!==a||HAFSN()?' بعدّ حفص':'', num2:(s,a)=>{ const n=AYN({s,a}); return AR(n)+(n!==a?' (بعدّ حفص '+AR(a)+')':''); }, bism:a=>a.s===1&&a.a===1&&AYN({s:1,a:2})===1, place:"),
 ("""esc(D.names[b.s-1])+' '+AR(b.a)+'</button>'; }).join('')+'</div></details>'""","""esc(D.names[b.s-1])+' '+AR(AYN(b))+'</button>'; }).join('')+'</div></details>'"""),
 ("'، الآية '+AR(A.a)+'، صفحة '+AR(pg)","'، الآية '+AR(AYN(A,0))+'، صفحة '+AR(pg)"),
])
ed('dawabit.js',[
 (""": esc(name(s))) + ' ' + AR(a) + '</button>'; }""",""": esc(name(s))) + ' ' + AR(opt.num ? opt.num(s, a) : a) + '</button>'; }""") if False else (""": esc(name(s))) + ' ' + AR(a) + '</button>';""",""": esc(name(s))) + ' ' + AR(opt.num ? opt.num(s, a) : a) + '</button>';"""),
])
ed('index.html',[("Dawabit.init({names:()=>D&&D.names,","Dawabit.init({names:()=>D&&D.names,num:(s,a)=>AYN({s,a}),")])
ed('durus.js',[("""esc(NAMES()[a.s-1]||'سورة '+AR(a.s))+' '+AR(a.a)+'""","""esc(NAMES()[a.s-1]||'سورة '+AR(a.s))+' '+AR(window.MushafCtx&&MushafCtx.num?MushafCtx.num(a):a.a)+'""")])
t=open(B+'fawaid.js').read(); assert t.count("AR(w.a)")==4; t=t.replace("AR(w.a)","AR(C().num(w))"); open(B+'fawaid.js','w').write(t)
ed('ihalat.js',[("const name=(s,a)=>NM[s-1]+' '+AR(a);","const name=(s,a)=>NM[s-1]+' '+AR(a)+(window.MushafCtx&&MushafCtx.hn?MushafCtx.hn(s,a):'');")])
ed('maraji.js',[("C().D().names[P.a.s-1]+' '+AR(P.a.a)+'، '","C().D().names[P.a.s-1]+' '+C().num2(P.a.s,P.a.a)+'، '")])
ed('mawdu.js',[
 ("const range=q=>q.a===q.b?'الآية '+AR(q.a):'الآيات '+AR(q.a)+' إلى '+AR(q.b);","const range=(q,s)=>{ const a=C().num({s,a:q.a},0), b=C().num({s,a:q.b}); return a===b?'الآية '+AR(a):'الآيات '+AR(a)+' إلى '+AR(b); };"),
 ("<span>'+range(q)+'</span></div>'","<span>'+range(q,S)+'</span></div>'"),
 ("""<span class="small">'+range(q)+'</span>""","""<span class="small">'+range(q,s)+'</span>"""),
])
ed('tafsir.js',[("d=>'٠١٢٣٤٥٦٧٨٩'[d])+' قبلها، وهذا كلامه هناك.","d=>'٠١٢٣٤٥٦٧٨٩'[d])+(window.MushafCtx&&MushafCtx.hn?MushafCtx.hn(s,r.from):'')+' قبلها، وهذا كلامه هناك.")])
