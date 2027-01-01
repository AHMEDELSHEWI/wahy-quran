import re,sys
R=sys.argv[1]+'/musahhih/'; rd=lambda f:open(R+f,encoding='utf8').read(); S,I=rd('sw.js'),rd('index.html')
r=re.compile(r'(?<![\w-])fawaid\.js\?v=(\d+)'); n=max(int(x) for x in r.findall(S+I))+1; S,a=r.subn(f'fawaid.js?v={n}',S); I,b=r.subn(f'fawaid.js?v={n}',I); k=int(re.search(r"SHELL = 'shell-v(\d+)",S)[1])+1; S=re.sub(r"SHELL = 'shell-v\d+",f"SHELL = 'shell-v{k}",S); print('fawaid',n,a,b,'shell',k)
for f,t in (('sw.js',S),('index.html',I)): open(R+f,'w',encoding='utf8').write(t)
