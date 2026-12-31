# for every volume: the archive's OCR lines with their places on the picture, and the PDF's own words where it has any
import json,urllib.request,urllib.parse,re,subprocess,os,sys,gzip,concurrent.futures as F
import xml.etree.ElementTree as ET
UA={'User-Agent':'Mozilla/5.0'}
def J(u):
    for t in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception as e: er=e
    return {}
def vol(z):
    i,stem=z; m=J('https://archive.org/metadata/'+i); b='https://archive.org/download/'+i+'/'+urllib.parse.quote(stem); k=re.sub(r'\W','_',i)+'__'+re.sub(r'\W','_',stem)[-30:]
    x='/tmp/'+k+'.xml'; subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','--speed-limit','20000','--speed-time','20','-m','400','-o',x,b+'_djvu.xml']); p='/tmp/'+k+'.pdf'; subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','--speed-limit','20000','--speed-time','20','-m','400','-o',p,b+'.pdf'])
    P=[]
    for ev,el in ET.iterparse(x):
        if el.tag=='OBJECT':
            L=[]
            for ln in el.iter('LINE'):
                W=[(w.text or '',[int(c) for c in w.get('coords').split(',')[:4]]) for w in ln.iter('WORD')]
                if not W: continue
                X=[c for w in W for c in (w[1][0],w[1][2])]; Y=[c for w in W for c in (w[1][1],w[1][3])]
                L.append([min(X),min(Y),max(X),max(Y),' '.join(w[0] for w in W)])
            P.append([int(el.get('width')),int(el.get('height')),L]); el.clear()
    T=None; t='/tmp/'+k+'.bb'
    a=subprocess.run(['pdftotext','-f','20','-l','40',p,'-'],capture_output=True,text=True).stdout
    if len(a)>3000:
        subprocess.run(['pdftotext','-bbox-layout',p,t]); T=[]; s=open(t,encoding='utf8',errors='replace').read()
        for pg in re.split(r'(?=<page )',s)[1:]:
            w,h=map(float,re.search(r'width="([\d.]+)" height="([\d.]+)"',pg).groups()); L=[]
            for ln in re.findall(r'<line .*?</line>',pg,re.S):
                q=re.search(r'xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)"',ln).groups(); L.append([round(float(v),1) for v in q]+[' '.join(re.findall(r'<word [^>]*>(.*?)</word>',ln))])
            T.append([w,h,L])
    meta={'item':i,'stem':stem,'srv':[m.get('d1'),m.get('d2')],'server':m.get('server'),'dir':m.get('dir'),'size':os.path.getsize(p),'n':len(P),'title':m.get('metadata',{}).get('title')}
    gzip.open('out/'+k+'.json.gz','wt').write(json.dumps({'m':meta,'ocr':P,'txt':T},ensure_ascii=False)); print(i,len(P),P and P[len(P)//2][:2],'text' if T else 'scan',flush=True)
Z=[l.rstrip('\n').split('|') for l in open('adlab/'+sys.argv[3])]; n,of=int(sys.argv[1]),int(sys.argv[2]); Z=Z[n::of]
with F.ThreadPoolExecutor(3) as ex: list(ex.map(vol,Z))
