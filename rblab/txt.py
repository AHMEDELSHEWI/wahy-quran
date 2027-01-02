# txt.py SHARD N LIST: each volume's OCR lines with their places, compact; out/<k>.json.xz
import json,lzma,subprocess,urllib.parse,sys,re,os,concurrent.futures as F
import xml.etree.ElementTree as ET
q=urllib.parse.quote
V=json.load(open('rblab/'+sys.argv[3]))[int(sys.argv[1])::int(sys.argv[2])]
def one(v):
    k,it,st=v; x='/tmp/%d.xml'%k; u='https://archive.org/download/'+q(it)+'/'+q(st+'_djvu.xml')
    for t in range(4):
        subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','--speed-limit','20000','--speed-time','25','-m','600','-o',x,u])
        try:
            P=[]
            for ev,el in ET.iterparse(x):
                if el.tag=='OBJECT':
                    L=[]
                    for ln in el.iter('LINE'):
                        W=[([int(c) for c in w.get('coords').split(',')[:4]],w.text or '') for w in ln.iter('WORD') if w.get('coords')]
                        if not W: continue
                        X=[c for w in W for c in (w[0][0],w[0][2])]; Y=[c for w in W for c in (w[0][1],w[0][3])]
                        L.append([min(X),min(Y),max(X),max(Y),' '.join(w[1] for w in W)])
                    P.append([int(el.get('width')),int(el.get('height')),L]); el.clear()
            break
        except Exception as e: P=None; er=e
    if os.path.exists(x): os.remove(x)
    if P is None: print('FAIL',k,it,er,flush=True); return
    t=''.join(l[4] for p in P for l in p[2]); ar=sum('\u0621'<=c<='\u064a' for c in t)/max(1,len(t))
    lzma.open('out/%d.json.xz'%k,'wt',preset=6).write(json.dumps({'k':k,'i':it,'s':st,'p':P},ensure_ascii=False,separators=(',',':'))); print(k,it,len(P),len(t),round(ar,2),flush=True)
with F.ThreadPoolExecutor(4) as ex: list(ex.map(one,V))
