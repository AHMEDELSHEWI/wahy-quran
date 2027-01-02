# brk2.py: as brk.py, with wide numbers ([97, 98]) and every red bracket that stands alone (E)
# brk.py K SHARD N [A B]: every number printed between square brackets on a mushaf's pages: where it stands, its colour, its picture (encrypted with the rest)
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
def side(c,left,up0=.9,ft=.6,md=.2):   # is this piece a bracket: one upright stroke, two short feet the same way
    h,w=c.shape
    if w<4 or h<14 or not .12<w/h<.52: return False
    d=c if left else c[:,::-1]; k=max(1,int(w*.45)); up=(d[:,:k].max(1)>0).mean(); t=max(2,int(h*.17)); mid=d[int(h*.28):int(h*.72),int(w*.62):]; top=(d[:t,int(w*.55):].max(0)>0).mean() if w>6 else 1; bot=(d[-t:,int(w*.55):].max(0)>0).mean() if w>6 else 1
    return up>up0 and top>ft and bot>ft and mid.mean()<md
def one(p):
    l=leaf(p); f='/tmp/b_%d_%d.jpg'%(K,p)
    if l is None or l<0: return p,None,None
    u=b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg&reduce=0'
    im=None; z=set()
    for t in range(6):   # a page cut short on the way is asked for again, unless it comes the same twice
        subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120','-o',f,u])
        if not os.path.exists(f): continue
        d=open(f,'rb').read(); ok=d[-2:]==b'\xff\xd9' or len(d) in z; z.add(len(d)); CUT[p]=t
        if ok: im=cv2.imread(f)
        if im is not None: break
    if im is None: return p,None,None
    os.remove(f); H,W=im.shape[:2]; g=im[:,:,1]; bg=cv2.medianBlur(cv2.resize(g,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),31); bg=cv2.resize(bg,(W,H)); bw=((bg.astype(int)-g)> 42).astype(np.uint8)
    k,lb,s,c=cv2.connectedComponentsWithStats(bw,connectivity=8); L=[];R=[];S1=[]; lo,hi=H*.006,H*.022
    for j in range(1,k):
        x,y,w,h,a=s[j]
        if not lo<h<hi or w>.55*h: continue
        m=(lb[y:y+h,x:x+w]==j).astype(np.uint8)
        if side(m,True): L.append((x,y,w,h))
        if side(m,False): R.append((x,y,w,h))
        if side(m,False,.72,.4,.3):
            cl=np.median(im[y:y+h,x:x+w][m>0],0); S1.append([p,int(x),int(y),int(w),int(h)]+[int(v) for v in cl])
    o=[];P=[]
    for x,y,w,h in L:
        C=[r for r in R if r[0]>x+w and .2*h<r[0]-x-w<4.8*h and abs(r[1]-y)<.3*h and abs(r[3]-h)<.3*h]
        if not C: continue
        r=min(C,key=lambda r:r[0]); y0=min(y,r[1]); y1=max(y+h,r[1]+r[3]); x0=x+w; x1=r[0]; m=bw[y0:y1,x0:x1]
        if m.mean()<.03: continue
        col=[int(v) for v in np.median(im[y:y+h,x:x+w][bw[y:y+h,x:x+w]>0],0)]; gg=255-np.clip((bg[y0:y1,x0:x1].astype(int)-g[y0:y1,x0:x1])*2,0,255).astype(np.uint8); ww=min(240,max(4,int(gg.shape[1]*48/gg.shape[0]))); z=cv2.resize(gg,(ww,48),interpolation=cv2.INTER_AREA); q_=np.full((48,240),255,np.uint8); q_[:,:ww]=z
        o.append([p,int(x),int(y0),int(r[0]+r[2]),int(y1),ww]+col); P.append(q_)
    BGS[p]=cv2.resize(cv2.medianBlur(cv2.resize(im,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),21),(W//32,H//32),interpolation=cv2.INTER_AREA)
    ES.extend(S1); return p,o,P
BGS={}; CUT={}; ES=[]
os.makedirs('out',exist_ok=True); A,B=(int(x) for x in (sys.argv[4:6] or (1,604)))
PL=[int(x) for x in os.environ['PG'].split(',')][sh::N] if os.environ.get('PG') else range(A+sh,B+1,N)
with F.ThreadPoolExecutor(4) as ex: T=list(ex.map(one,PL))
o=[x for _,a,_ in T if a for x in a]; P=[x for _,a,z in T if a for x in z]; np.savez_compressed('out/bs%d_%d.npz'%(K,sh),L=np.array(o),P=np.array(P),E=np.array(ES),BP=np.array(sorted(BGS)),BG=np.array([cv2.resize(BGS[p],(106,143)) for p in sorted(BGS)])); print('asked again',sum(v>0 for v in CUT.values())); print('pages',len(T),'missing',[p for p,a,_ in T if a is None],'numbers',len(o),'pages with none',sum(1 for _,a,_ in T if a==[]))
