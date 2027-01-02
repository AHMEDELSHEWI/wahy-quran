# eq.py K SHARD N: where a red "=" stands on a page (the book marks with it what goes on from the page before, or to the next)
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; K,sh,N=(int(x) for x in sys.argv[1:4]); M=json.load(open('rblab/mushafs_off.json')); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st)
def leaf(p):
    m=M[it]
    if isinstance(m,int): return p+m
    o=None
    for f,v in m:
        if f<=p: o=v
    return None if o is None else p+o
def eq(im):
    I=im.astype(int); H,W=im.shape[:2]; g=im[:,:,1]; k_=max(3,int(W/2738*31)|1); bg=cv2.resize(cv2.medianBlur(cv2.resize(g,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),21),(W,H)).astype(int); r=((bg-g>28)&(I[:,:,2]-I[:,:,1]>26)).astype(np.uint8); k,lb,s,c=cv2.connectedComponentsWithStats(r,connectivity=8); B=[[int(v) for v in s[j][:4]] for j in range(1,k) if .0052*W<s[j][2]<.017*W and s[j][3]<.0042*H and s[j][2]>1.9*s[j][3]]; o=[]
    for x,y,w,h in B:
        for X,Y,w2,h2 in B:
            if 0<Y-y-h<.0055*H and abs(X-x)<.35*w and abs(w-w2)<.45*w and Y+h2-y<1.2*w: o.append([x,y,x+w,Y+h2])
    return o
def one(p):
    for t in range(6):
        d=subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,leaf(p)),safe='')+'&ext=jpg&reduce=0'],capture_output=True).stdout
        if d[-2:]==b'\xff\xd9': break
    im=cv2.imdecode(np.frombuffer(d,np.uint8),1)
    if im is None: return p,None
    return p,eq(im)
with F.ThreadPoolExecutor(4) as ex: R=dict(ex.map(one,range(1+sh,605,N)))
os.makedirs('out',exist_ok=True); json.dump(R,open('out/eq%d_%d.json'%(K,sh),'w')); print(len(R),'none',[p for p in R if R[p] is None],'with',sum(bool(v) for v in R.values()),'all',sum(len(v or []) for v in R.values()))
