# fav.py REPO [src] : «المفضلة» in place of «مشايخي» (his words, Jan 1 2027, 11:44 and 11:45): the program, its 59 languages, and with src the translators' folder
import sys,re,glob,json,os
H=os.path.dirname(os.path.abspath(__file__)); T=dict(l.rstrip('\n').split('|') for l in open(H+'/tab.txt',encoding='utf8') if l.strip()); R=sys.argv[1]+'/musahhih/'
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s): open(p,'w',encoding='utf8').write(s)
OLD=['مشايخي','★ من مشايخك المعتمدين.{}','★ من مشايخك المعتمدين. {}']; NEW=['المفضلة','★ من المفضلة.{}','★ من المفضلة. {}']
STOP={'hi':'।','mr':'.','ne':'।','bn':'।','as':'।','pa':'।','ur':'۔','ja':'。','zh':'。','km':'។','am':'።','th':''}
def val(c,i): w=T[c]; e=STOP.get(c,'.'); return w if i==0 else '★ '+w+e+('' if i==1 or c in('ja','zh') else ' ')+'{}'
p=R+'fawaid.js'; s=rd(p); assert s.count("'مشايخي'")==2 and s.count('★ من مشايخك المعتمدين.')==2; s=s.replace("'مشايخي'","'المفضلة'").replace('★ من مشايخك المعتمدين.','★ من المفضلة.'); wr(p,s)
n=0
for f in sorted(glob.glob(R+'data/lang/*.json')):
    c=os.path.basename(f)[:-5]; s=rd(f); j=json.loads(s)
    if not isinstance(j,dict) or 'مشايخي' not in j.get('d',{}): continue
    for i in range(3):
        d=j['d']; k=json.dumps(OLD[i],ensure_ascii=False)+':'+json.dumps(d[OLD[i]],ensure_ascii=False); assert s.count(k)==1,(c,i,s.count(k)); assert NEW[i] not in d
        s=s.replace(k,json.dumps(NEW[i],ensure_ascii=False)+':'+json.dumps(val(c,i),ensure_ascii=False))
    json.loads(s); wr(f,s); n+=1
print('languages',n); assert n==59
a=re.search(r'const V=(\d+), D=document',rd(R+'lang.js')); v=int(a[1]); s=rd(R+'lang.js'); wr(R+'lang.js',s.replace(a[0],a[0].replace('V=%d'%v,'V=%d'%(v+1))))
for f in ['index.html','mawsua.html']:
    s=rd(R+f); k="'lang.js?v='+%d"%v; assert s.count(k)==1,(f,s.count(k)); wr(R+f,s.replace(k,"'lang.js?v='+%d"%(v+1)))
print('lang V',v+1)
if len(sys.argv)>2:
    L='/mnt/project-files/quran-corrector/lughat/'; ids=['3276','3417','3421']
    for c in T:
        hit=0
        for f in glob.glob(L+c+'/*.txt'):
            s=rd(f); t=s
            for i,k in enumerate(ids): t=re.sub(r'^'+k+r'\t.*$',lambda m:k+'\t'+val(c,i),t,flags=re.M)
            if t!=s: wr(f,t); hit=1
        if not hit: print('no line in',c)
    p=L+'src/6.tsv'; s=rd(p)
    for i,k in enumerate(ids): s,q=re.subn(r'^'+k+r'\t.*$',lambda m:k+'\t'+NEW[i]+'\t'+val('en',i),s,flags=re.M); assert q==1
    wr(p,s); p=L+'master.json'; s=rd(p); q=0
    for o,w in [('مشايخي','المفضلة'),('من مشايخك المعتمدين','من المفضلة')]: q+=s.count(o); s=s.replace(o,w)
    json.loads(s); wr(p,s); print('master',q)
