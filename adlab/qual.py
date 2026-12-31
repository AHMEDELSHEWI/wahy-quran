import json,urllib.request,urllib.parse,re,subprocess,os,sys,concurrent.futures as F
UA={'User-Agent':'Mozilla/5.0'}
def J(u):
    for t in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception as e: er=e
    return {}
part=sys.argv[1]; L=[]
W=json.load(open('musahhih/data/waqf.json'))['b']; fp=[b[1] for b in W if b[3]=='مصطفى العدوي' and 'التسهيل' in b[2]]
G={'s':[],'w':fp+['ttbaqarah_vol3','ttnisa2'],'b':['46-50-26'],'e':['elbaqraal3emran','20200115_20200115_1551','20251217_20251217_1136','menhagmuslim-book-18566-0e852aad05eb','a1325n'],
 'a':['AAskZad-'+x for x in '1138732 1138767 1138771 1138741 1138710 1138714 1138755 1138711 1138748 1138727 1138235 1138754 1138230 1138722 1138728 1138719 1138729 1138733 1138764'.split()]}
Z=[]
for i in G[part]:
    m=J('https://archive.org/metadata/'+i)
    for f in m.get('files',[]):
        if f['name'].endswith('.pdf') and not f['name'].endswith('_text.pdf') and not (part=='b' and 'كاملا - مفهرس' in f['name']): Z.append((i,f['name']))
if part=='s': Z=[('site',l.strip()) for l in open('adlab/site.txt')]
def one(z):
    i,n=z; fn='/tmp/'+str(abs(hash(z)))+'.pdf'; u=n if i=='site' else 'https://archive.org/download/'+i+'/'+urllib.parse.quote(n)
    subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','-m','900','-o',fn,u])
    a=subprocess.run(['pdfinfo',fn],capture_output=True,text=True).stdout; P=int((re.search(r'Pages:\s+(\d+)',a) or [0,0])[1]); pr=(re.search(r'Producer:\s+(.*)',a) or ['',''])[1]
    p0=max(1,P//2); im=subprocess.run(['pdfimages','-list','-f',str(p0),'-l',str(p0+2),fn],capture_output=True,text=True).stdout.split('\n')[2:]
    I=[' '.join((x.split()[k] if len(x.split())>k else '') for k in (0,3,4,5,8,12)) for x in im if x.strip()]
    tx=len(subprocess.run(['pdftotext','-f',str(p0),'-l',str(p0+2),fn,'-'],capture_output=True,text=True).stdout)
    out=subprocess.run(['mutool','show',fn,'outline'],capture_output=True,text=True).stdout
    s=str(abs(hash(z)))[:8]; open('out/'+s+'.outline.txt','w').write(i+'\n'+n+'\n'+out)
    if part!='a' or 1: subprocess.run(['pdftoppm','-r','110','-jpeg','-f','1','-l','2',fn,'out/'+s+'-t']); subprocess.run(['pdftoppm','-r','150','-jpeg','-f',str(p0),'-l',str(p0),fn,'out/'+s+'-m'])
    os.remove(fn); return (i,n if i!='site' else urllib.parse.unquote(n.split('/')[-1]),P,pr[:30],tx,len(out.split('\n')),I[:3],s)
with F.ThreadPoolExecutor(5) as ex:
    R=list(ex.map(one,Z))
for r in R: print(*r,sep=' | ')
json.dump(R,open('out/q.json','w'),ensure_ascii=False)
