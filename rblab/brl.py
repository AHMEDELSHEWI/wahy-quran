# brl.py K SHARD N PAGES: every bracket that closes a reference ([name: number], the number beside its left bracket) and the picture of what stands beside it
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; K,sh,N,T=(int(x) for x in sys.argv[1:5]); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st)
def side(c):
    h,w=c.shape
    if w<4 or h<14 or not .12<w/h<.52: return False
    k=max(1,int(w*.45)); up=(c[:,:k].max(1)>0).mean(); t=max(2,int(h*.17)); mid=c[int(h*.28):int(h*.72),int(w*.62):]; top=(c[:t,int(w*.55):].max(0)>0).mean() if w>6 else 1; bot=(c[-t:,int(w*.55):].max(0)>0).mean() if w>6 else 1
    return up>.85 and top>.5 and bot>.5 and mid.mean()<.2
def one(l):
    for t in range(6):
        d=subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg&reduce=0'],capture_output=True).stdout
        if d[-2:]==b'\xff\xd9': break
    im=cv2.imdecode(np.frombuffer(d,np.uint8),1)
    if im is None: return l,None,None
    H,W=im.shape[:2]; g=im[:,:,1]; bg=cv2.medianBlur(cv2.resize(g,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),31); bg=cv2.resize(bg,(W,H)); bw=((bg.astype(int)-g)>60).astype(np.uint8); k,lb,s,c=cv2.connectedComponentsWithStats(bw,connectivity=8); o=[];P=[]
    for j in range(1,k):
        x,y,w,h,a=s[j]
        if not H*.007<h<H*.024 or w>.55*h or x+w+2*h>W: continue
        if not side((lb[y:y+h,x:x+w]==j).astype(np.uint8)): continue
        x0=x+w+2; x1=min(W,x0+int(4.6*h)); gg=255-np.clip((bg[y:y+h,x0:x1].astype(int)-g[y:y+h,x0:x1])*1.6,0,255).astype(np.uint8); ww=min(240,int(gg.shape[1]*48/h)); z=np.full((48,240),255,np.uint8); z[:,:ww]=cv2.resize(gg,(ww,48),interpolation=cv2.INTER_AREA); o.append([l,int(x),int(y),int(w),int(h),W,H,ww,0]); P.append(z)
    return l,o,P
with F.ThreadPoolExecutor(4) as ex: R=list(ex.map(one,range(sh,T,N)))
os.makedirs('out',exist_ok=True); np.savez_compressed('out/bl%d_%d.npz'%(K,sh),L=np.array([x for _,o,_ in R if o for x in o]),P=np.array([x for _,o,P in R if o for x in P])); print(len(R),'none',[l for l,o,_ in R if o is None],'brackets',sum(len(o or []) for _,o,_ in R))
