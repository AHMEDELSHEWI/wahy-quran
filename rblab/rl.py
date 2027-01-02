# rl.py K SHARD N PAGES: the long red rules across a page, in shares of its height
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; K,sh,N,T=(int(x) for x in sys.argv[1:5]); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st)
def one(l):
    for t in range(6):
        d=subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg&reduce=1'],capture_output=True).stdout
        if d[-2:]==b'\xff\xd9': break
    im=cv2.imdecode(np.frombuffer(d,np.uint8),1)
    if im is None: return l,None
    I=im.astype(int); H,W=im.shape[:2]; r=((I[:,:,2]-np.maximum(I[:,:,0],I[:,:,1])>45)).astype(np.uint8); m=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((1,int(.10*W)),np.uint8)); k,lb,s,c=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((9,int(.06*W)),np.uint8))); o=[]
    for j in range(1,k):
        x,y,w,h,a=s[j]
        if w>.55*W: o.append([round(float(y+h/2)/H,4),round(float(x)/W,3),round(float(x+w)/W,3)])
    R=r[:,int(.90*W):].sum(1); return l,[o,[W,H]]
with F.ThreadPoolExecutor(4) as ex: R=dict(ex.map(one,range(sh,T,N)))
os.makedirs('out',exist_ok=True); json.dump(R,open('out/rl%d_%d.json'%(K,sh),'w')); print(len(R),'none',[p for p in R if R[p] is None],'rules',sum(len(v[0]) for v in R.values() if v))
