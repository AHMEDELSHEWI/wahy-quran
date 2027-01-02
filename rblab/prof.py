# prof.py K SHARD N: each page's share of ink row by row (left, middle and right third), and the paper's colour inside and to the left of each number (num<K>.json), to cut between lines and to know a number's own band
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; K,sh,N=(int(x) for x in sys.argv[1:4]); M=json.load(open('rblab/mushafs_off.json')); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st)
NM=json.load(open('rblab/num%d.json'%K)) if os.path.exists('rblab/num%d.json'%K) else {}
def leaf(p):
    m=M[it]
    if isinstance(m,int): return p+m
    o=None
    for f,v in m:
        if f<=p: o=v
    return None if o is None else p+o
def one(p):
    l=leaf(p); im=None
    if l is None: return p,None,None,None
    for t in range(6):
        d=subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','90',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg&reduce=1'],capture_output=True).stdout
        if d[-2:]==b'\xff\xd9': im=cv2.imdecode(np.frombuffer(d,np.uint8),1)
        if im is not None: break
    if im is None: return p,None,None,None
    H,W=im.shape[:2]; g=im.min(2); bg=cv2.resize(cv2.medianBlur(cv2.resize(g,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),21),(W,H)).astype(int); dk=(bg-g>42); P=np.stack([np.clip(dk[:,int(a*W):int(b_*W)].mean(1)*510,0,255).astype(np.uint8) for a,b_ in ((.02,.335),(.335,.66),(.66,.98))]); C=[]
    for x0,y0,x1,y1 in NM.get(str(p),[]):
        x0,y0,x1,y1=(int(v/2) for v in (x0,y0,x1,y1)); a=im[max(0,y0):y1,max(0,x0):x1].reshape(-1,3); e=im[max(0,y0):y1,max(0,x0-60):max(1,x0-4)].reshape(-1,3); r=im[max(0,y0):y1,min(W-2,x1+4):min(W,x1+50)].reshape(-1,3)
        C.append([[int(v) for v in np.percentile(z,72,axis=0)] if len(z) else [0,0,0] for z in (a,e,r)])
    return p,P,C,(W,H)
with F.ThreadPoolExecutor(4) as ex: R=[r for r in ex.map(one,range(1+sh,605,N))]
os.makedirs('out',exist_ok=True); np.savez_compressed('out/prof%d_%d.npz'%(K,sh),**{str(p):P for p,P,_,_ in R if P is not None}); json.dump({p:[s,C] for p,_,C,s in R if s},open('out/pc%d_%d.json'%(K,sh),'w')); print(len(R),'none',[p for p,P,_,_ in R if P is None])
