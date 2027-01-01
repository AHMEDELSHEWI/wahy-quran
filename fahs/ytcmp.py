import json,re
T={}
for k in ('yt0','yt1'): T.update(json.load(open('/root/lab/out/s2/'+k+'/yt.json')))
D='/home/claude/s2/musahhih/data/'; J=lambda f:json.load(open(D+f+'.json'))
tr=lambda s:s.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789'))
nz=lambda s:re.sub('[ً-ْـٰ]','',tr(s)).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('ء','')
H=json.load(open(D+'hafs.json')); names=H.get('names') ; print(list(H)[:12])
N=[nz(re.sub('^سورة ','',n)) for n in names]
am=J('amer'); n=0
for s in am:
    for r in am[s]:
        if r[2] not in T: continue
        t=nz(T[r[2]][0]); m=re.search(r'من الايه (\d+) الي الايه (\d+)',t); nm=N[int(s)-1].replace('ء','')
        if m and (int(m[1]),int(m[2]))!=(r[0],r[1]) or nm.replace('ال','',1) not in t: print('AMER',s,r,T[r[2]][0]); n+=1
print('amer diff',n)
hz=J('hazr'); n=0; byv={}
for k,L in hz['V'].items():
    for e in L: byv.setdefault(e[0],[]).append(tuple(map(int,k.split(':'))))
for i,v in enumerate(hz['v']):
    if v[0] not in T: continue
    lab=nz(v[2]); tt=nz(T[v[0]][0]); ln=re.findall(r'\d+',lab); tn=re.findall(r'\d+',re.split('ايات|ايه|الاي',tt)[-1]) if re.search('ايات|ايه|الاي',tt) else re.findall(r'\d+',tt)
    P=sorted(byv.get(i,[])); nm=re.search(r'سوره (.+?) \d',lab+' 0'); 
    ok=all(x in re.findall(r'\d+',tt) for x in ln) and (not nm or nm[1].replace('ال','',1).strip() in tt)
    rng=(P[0][1],P[-1][1]) if P else None
    ok2= not P or not ln or (rng[0]==int(ln[0]) and rng[1]==int(ln[-1]))
    if not ok or not ok2: n+=1; print('HAZR',i,v,T[v[0]][0][:120],P[:1],P[-1:])
print('hazr diff',n)
