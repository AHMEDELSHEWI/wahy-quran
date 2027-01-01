import json,re,glob,collections
R='/home/claude/s2/musahhih/'; D=R+'data/'
J=lambda f:json.load(open(D+f+'.json'))
items=collections.defaultdict(lambda:{'src':set(),'st':set()})
def it(i,src,st=None):
    if not re.match(r'^[\w.\-]+$',i): return
    items[i]['src'].add(src)
    if st: items[i]['st'].add(st)
def bid(x,src):
    i=x.find('/'); it(x if i<0 else x[:i],src,None if i<0 else x[i+1:])
ia=J('ia'); 
for k in ia: bid(k,'ia')
for b in J('waqf')['b']:
    it(b[1],'waqf')
    if len(b)>8 and b[8]:
        for x in b[8][1]: items[b[1]]['st'].add(x[0])
for k,v in J('library').items(): it(k.split('/')[0],'library')
t=open(R+'index.html').read(); a=t.index('const MUSHAFS='); z=t.index('const BOOKS='); z2=t.index('];',z+2000)
seg=t[a:t.index('\n ',z+9000) if 0 else z+30000]
for m in re.finditer(r"\['([^']+)','",seg):
    k=m.group(1)
    if re.match(r'^[\w.\-]+(/.+)?$',k) and not re.match(r'^(own|taysir|taysirapp|web|huffaz)',k) and re.search(r'[A-Za-z0-9]',k): bid(k,'library-index')
for f in sorted(glob.glob(R+'*.js'))+[R+'mawsua.html']:
    s=open(f).read()
    for m in re.finditer(r"item:\s*'([^']+)'",s): bid(m.group(1),f.split('/')[-1])
    for m in re.finditer(r"archive\.org/(?:download|metadata|details)/([\w.\-]+)",s): it(m.group(1),f.split('/')[-1])
for v in ['adawi-vols','uthaymin-vols']:
    for r in J(v): it(r[1],v,r[4])
for f in ['samarrai']: 
    for b in J(f)['b']: bid(b[1],f)
for f in ['borhami','sharawi']:
    for b in J(f)['b']: bid(b[1],f)
for f in sorted(glob.glob(D+'*.json')):
    if f.endswith('mawsuaxx'): continue
    s=open(f).read()
    for m in re.finditer(r'"item":\s*"([^"]+)"',s): bid(m.group(1),f.split('/')[-1])
urls=[]
def u(x,src,kind): urls.append([x,src,kind])
for f in sorted(glob.glob(D+'*.json')):
    n=f.split('/')[-1][:-5]
    if n in('dawabit','waqf','ia'): continue
    s=open(f).read()
    for x in sorted(set(re.findall(r'https?://[^"\\ <>]+',s))):
        if 'youtube.com/watch' in x or '/shorts/' in x: continue
        u(x,n,'play' if re.search(r'\.(mp3|mp4|m4a|ogg)(\?|$)',x) else 'open')
mi=J('minshawi')
for r in mi['r']: u('https://archive.org/download/'+mi['i'][r[5]]+'/'+'/'.join(__import__('urllib.parse').parse.quote(p,safe="!'()*") for p in r[6].split('/')),'minshawi','play+size:%d'%r[7])
b=J('basri'); 
for c in b['c']: u('https://archive.org/download/05zzzzzzzzzzzzzzd/'+__import__('urllib.parse').parse.quote(c,safe=''),'basri','play')
yt=collections.defaultdict(set)
ID=re.compile(r'^[A-Za-z0-9_-]{11}$')
for y in b['y']: yt[y].add('basri')
def walk(x,src):
    if isinstance(x,str):
        if ID.match(x) and not re.match(r'^(Tajweed|Ghonnah|Tasheel)',x): yt[x].add(src)
        for m in re.findall(r'youtube\.com/(?:watch\?v=|shorts/|embed/)([\w-]{11})|youtu\.be/([\w-]{11})',x): yt[m[0] or m[1]].add(src)
    elif isinstance(x,list):
        for y in x: walk(y,src)
    elif isinstance(x,dict):
        for k,y in x.items(): walk(k,src); walk(y,src)
for f in ['amer','essam','fidaa','hazr','munim','saber','samarrai','shuruh','soliman','suwaid','talks','wijdan','muqrami','kamali','maghamsi','galal','sawi','shinqiti','shouman','amgad']: walk(J(f),f)
for f in glob.glob(R+'*.js')+[R+'index.html',R+'mawsua.html']:
    s=open(f).read()
    for m in re.findall(r'youtube(?:-nocookie)?\.com/(?:watch\?v=|shorts/|embed/)([\w-]{11})|youtu\.be/([\w-]{11})',s): yt[m[0] or m[1]].add(f.split('/')[-1])
    for m in re.findall(r"playlist\?list=([\w-]+)",s): print('playlist',m,f)
out={'items':{k:[sorted(v['src']),sorted(v['st'])] for k,v in sorted(items.items())},'urls':urls,'yt':{k:sorted(v) for k,v in yt.items()}}
json.dump(out,open('/root/lab/s2/data/targets.json','w'),ensure_ascii=False)
print(len(items),len(urls),len(yt)); print(collections.Counter(s for v in items.values() for s in v['src'])); print(collections.Counter(x[1] for x in urls)); print(collections.Counter(s for v in yt.values() for s in v))
