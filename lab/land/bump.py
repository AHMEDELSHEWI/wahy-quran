# bump.py REPO "NEWS" : the three changed scripts and the shell one above, one sentence of what is new
import re,sys,json
R=sys.argv[1]+'/musahhih/'; rd=lambda f:open(R+f,encoding='utf8').read(); S,I=rd('sw.js'),rd('index.html')
for f in ['fawaid.js','adawat.js','nutq.js']:
    r=re.compile(r'(?<![\w-])'+re.escape(f)+r'\?v=(\d+)'); n=max(int(x) for x in r.findall(S+I))+1; S,a=r.subn(f'{f}?v={n}',S); I,b=r.subn(f'{f}?v={n}',I); assert a and b; print(f,n,a,b)
n=int(re.search(r"SHELL = 'shell-v(\d+)",S)[1])+1; S=re.sub(r"SHELL = 'shell-v\d+",f"SHELL = 'shell-v{n}",S); print('shell',n)
for f,t in (('sw.js',S),('index.html',I)): open(R+f,'w',encoding='utf8').write(t)
t=rd('data/jadid.json'); d=json.loads(t)
if sys.argv[2] not in d['news']:
    k=json.dumps(d['news'][-1],ensure_ascii=False); i=t.rindex(k)+len(k); m=re.search(r'\n(\s*)"[^\n]*$',t[:i]); t=t[:i]+(',\n'+m[1] if m and t[:i].count('\n')>2 else ', ')+json.dumps(sys.argv[2],ensure_ascii=False)+t[i:]; json.loads(t); open(R+'data/jadid.json','w',encoding='utf8').write(t)
