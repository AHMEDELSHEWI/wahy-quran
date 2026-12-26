exec(open('/root/lab/g4/n/edit1.py').read().split("ed('index.html'")[0])
ed('jam.js',[
 ("""'<div class="rf">سورة '+esc(sura(q.s))+'، الآية '+AR(q.a)+'</div>'""","""'<div class="rf">سورة '+esc(sura(q.s))+'، الآية '+AR(q.a)+C().hn(q.s,q.a)+'</div>'"""),
 ("(IX[cur.k].fix?B[cur.k].t:C().D().names[y.s-1]+' '+AR(y.a))+' <small>'","(IX[cur.k].fix?B[cur.k].t:C().D().names[y.s-1]+' '+AR(y.a)+C().hn(y.s,y.a))+' <small>'"),
 ("e.innerHTML=e._h=C().D().names[y.s-1]+' '+AR(y.a);","e.innerHTML=e._h=C().D().names[y.s-1]+' '+AR(y.a)+C().hn(y.s,y.a);"),
 ("+sura(S.s)+' '+AR(S.a1)+(S.a2!==S.a1?'–'+AR(S.a2):'')+'، '+(kub()","+sura(S.s)+' '+AR(S.a1)+(S.a2!==S.a1?'–'+AR(S.a2):'')+(HN(S.s,S.a1)||HN(S.s,S.a2))+'، '+(kub()"),
 ("esc(sura(x.s))+' '+AR(x.a1)+(x.a2!==x.a1?'–'+AR(x.a2):'')+'، '+(x.m===KUB","esc(sura(x.s))+' '+AR(x.a1)+(x.a2!==x.a1?'–'+AR(x.a2):'')+(HN(x.s,x.a1)||HN(x.s,x.a2))+'، '+(x.m===KUB"),
 ("' <small>'+esc(sura(q.s))+' '+AR(q.a)+'</small></button>'","' <small>'+esc(sura(q.s))+' '+AR(q.a)+C().hn(q.s,q.a)+'</small></button>'") if False else ("</span> <small>'+esc(sura(q.s))+' '+AR(q.a)+'</small></button>'","</span> <small>'+esc(sura(q.s))+' '+AR(q.a)+C().hn(q.s,q.a)+'</small></button>'"),
])
ed('sual.js',[
 ("const place=a=>'سورة '+C().D().names[a.s-1]+' '+AR(a.a),","const place=a=>'سورة '+C().D().names[a.s-1]+' '+(C().bism(a)?'البسملة':C().num2(a.s,a.a)),"),
 ("""<span class="p">'+esc(place(a))+(b&&b.a>a.a?' إلى '+AR(b.a):'')""","""<span class="p">'+esc(b&&b.a>a.a?'سورة '+C().D().names[a.s-1]+' '+AR(C().num(a,0))+' إلى '+AR(C().num(b)):place(a))+'"""),
 ("(الآيات '+AR(e[1])+' إلى '+AR(e[2])+')'","(الآيات '+AR(e[1])+' إلى '+AR(e[2])+(C().hn(a.s,e[1])||C().hn(a.s,e[2]))+')'"),
 ("'، وعدد آياتها '+AR(core().len[R.s])+'.'","'، وعدد آياتها '+AR(core().len[R.s])+C().hn(R.s,core().len[R.s])+'.'"),
])
ed('tadabbur.js',[
 ("  const place = (s, a) => 'سورة ' + name(s) + '، الآية ' + AR(a);","""  // the ayah's number is the open mushaf's own, with Hafs's beside it where they differ (index.html, AYN); two of Hafs's ayat may be one ayah in it
  const num = a => C().num ? C().num(a) : a.a, place = (s, a) => C().place ? C().place({ s, a }) : 'سورة ' + name(s) + '، الآية ' + AR(a);"""),
 ("esc(a.u) + ' ﴿' + AR(a.a) + '﴾</div>';","esc(a.u) + (C().bism && C().bism(a) ? '' : ' ﴿' + AR(num(a)) + '﴾') + '</div>';"),
 ("+ (nm ? esc(name(x.s)) + ' ' : '') + AR(x.a) + '</button>';","+ (nm ? esc(name(x.s)) + ' ' : '') + (C().bism && C().bism(x) ? 'البسملة' : AR(num(x))) + '</button>';"),
 ("(sn ? esc(name(a.s)) + ' ' : '') + AR(a.a) + '</b>","(sn ? esc(name(a.s)) + ' ' : '') + (C().bism && C().bism(a) ? '' : AR(num(a))) + '</b>"),
 ("name(C().idx()[f.k].s) + ' ' + AR(C().idx()[f.k].a) : f.k","name(C().idx()[f.k].s) + ' ' + AR(num(C().idx()[f.k])) : f.k"),
 ("esc(name(a.s) + ' ' + AR(a.a)) : k)","esc(name(a.s) + ' ' + AR(num(a))) : k)"),
])
ed('munim.js',[
 ("function row([li, t, k, from]) {","function row([li, t, k, from], s0) {"),
 ("'يبدأ من الآية ' + AR(from) +","'يبدأ من الآية ' + AR(s0 && window.MushafCtx && MushafCtx.num ? MushafCtx.num({ s: s0, a: from }, 0) : from) +"),
 ("function rest(o, R, from) {","function rest(o, R, from, s0) {"),
 ("o.appendChild(row(r)); o.appendChild(btn('‹ بقية المواضع', () => rest(o, R, from), 'mv'));","o.appendChild(row(r, s0)); o.appendChild(btn('‹ بقية المواضع', () => rest(o, R, from, s0), 'mv'));"),
 ("() => rest(o, R, from - BP)","() => rest(o, R, from - BP, s0)"),
 ("() => rest(o, R, from + BP)","() => rest(o, R, from + BP, s0)"),
 ("o.appendChild(row(R[0]));","o.appendChild(row(R[0], s));"),
 ("rest(o, R, 0); else for (const r of R.slice(1)) o.appendChild(row(r));","rest(o, R, 0, s); else for (const r of R.slice(1)) o.appendChild(row(r, s));"),
])
ed('markaz.js',[
 ("' عند الآية '+AR(y)+' من سورة '","' عند الآية '+AR(y)+HN(s,y)+' من سورة '"),
 ("' عند الآية '+AR(r.ayahNo)+' من سورة '","' عند الآية '+AR(r.ayahNo)+HN(+r.surahNo,+r.ayahNo)+' من سورة '"),
 ("const HELD=new Map();","const HN=(s,a)=>window.MushafCtx&&MushafCtx.hn?MushafCtx.hn(s,a):'';   // the centre counts as Hafs does\nconst HELD=new Map();"),
])
