import sys
s=open('/home/claude/wahy-quran/musahhih/engine.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
T="(globalThis.TRC||(()=>{}))"
r("if (used < 4 || m < 0.7 * (n - holes) || holes > 30) return out;","if (used < 4 || m < 0.7 * (n - holes) || holes > 30) { "+T+"('UNSURE used',used,'m',m,'n',n,'holes',holes,'cc',cc); return out; }")
r("      for (const q of L0) { const e = E.find(","      if (L0.length || E.some(e => e.sev === 'red')) "+T+"('SEEN cc',cc,'n',n,'L0',JSON.stringify(L0),'red',E.filter(e=>e.sev==='red').map(e=>e.g+':w'+wg(Math.min(e.g,n-1))+e.op[0]+(e.gone?'G':'')+' '+(e.exp||'')+'>'+(e.got||'')).join(' '),'after',L0.map(q=>after[q.g1-1]).join());\n      for (const q of L0) { const e = E.find(")
r("if (x[1] < x[0] - off || y[1] < y[0] - off - 1) continue; }","if (x[1] < x[0] - off || y[1] < y[0] - off - 1) { "+T+"('ELSEWHERE g',g,JSON.stringify(x),JSON.stringify(y),'off',off); continue; } }")
r("if (n > 15 * SR || n < SR) continue;","if (n > 15 * SR || n < SR) { "+T+"('LONG',n/SR); continue; }")
r("const M = missing(ay, q, o, vocab);","const M = missing(ay, q, o, vocab); "+T+"('MISS',r,JSON.stringify(M),M?'':ctcGreedy(o.lp,o.T,o.V,vocab).text.slice(0,150));")
r("return !headSaid(Math.min(at, lv.length), M.n, i => lv[i] > 0.3 * md, 13, 22); };","const hs = headSaid(Math.min(at, lv.length), M.n, i => lv[i] > 0.3 * md, 13, 22); if (hs) "+T+"('VOICE at',at,'n',M.n,lv.slice(0,at).map(z=>Math.min(9,Math.round(z/md*5))).join('')); return !hs; };")
open('/root/lab/sk/engine-trc.js','w').write(s)
