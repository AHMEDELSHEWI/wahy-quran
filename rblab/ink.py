# ink.py K: where the writing stands on each page, 24 columns by 400 rows, in 255ths
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; K=int(sys.argv[1]); M=json.load(open('rblab/mushafs_off.json')); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st)
def leaf(p):
    m=M[it]
    if isinstance(m,int): return p+m
    o=None
    for f,v in m:
        if f<=p: o=v
    return None if o is None else p+o
def one(p):
    l=leaf(p); f='/tmp/i_%d_%d.jpg'%(K,p)
    if l is None or l<0: return p,None
    u=b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg&reduce=2'
    for t in range(6):
        subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','90','-o',f,u])
        if os.path.exists(f) and open(f,'rb').read()[-2:]==b'\xff\xd9': break
    else: return p,None
    im=cv2.imread(f); os.remove(f); g=im.min(2); H,W=g.shape; bg=cv2.resize(cv2.medianBlur(cv2.resize(g,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),25),(W,H)); bw=((bg.astype(int)-g)>45).astype(np.float32)*255
    return p,cv2.resize(bw,(24,400),interpolation=cv2.INTER_AREA).astype(np.uint8)
os.makedirs('out',exist_ok=True)
with F.ThreadPoolExecutor(8) as ex: R=[x for x in ex.map(one,range(1,605))]
g=[x for x in R if x[1] is not None]; np.savez_compressed('out/ink%d.npz'%K,P=np.array([x[0] for x in g]),I=np.array([x[1] for x in g])); print('pages',len(g),'missing',[x[0] for x in R if x[1] is None])
