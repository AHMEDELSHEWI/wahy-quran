# fit.py: does the archive's picture of a page stand where the lines that were read from the PDF stand? the shift and the stretch of each edge, in hundredths of the page
import json,subprocess,urllib.parse,os,concurrent.futures as F,cv2,numpy as np
q=urllib.parse.quote; T=json.load(open('rblab/fit.json'))
def one(a):
    b,k,it,st,i,W,H,L=a; f='/tmp/f_%s_%d.jpg'%(k,i); n=st.split('/')[-1]; u='https://archive.org/download/'+q(it)+'/'+q(st)+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,i),safe='')+'&ext=jpg&reduce=2'
    for t in range(5):
        subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','90','-o',f,u]); g=cv2.imread(f,0) if os.path.exists(f) else None
        if g is not None: break
    else: return b,k,i,None
    h,w=g.shape; bw=(cv2.medianBlur(g,3).astype(int)<np.percentile(g,60)*.62).astype(np.float32); R=[]
    def sc(ax,bx,ay,by):
        s=0
        for l in L:
            x0,x1,y0,y1=(l[0]/W*ax+bx)*w,(l[2]/W*ax+bx)*w,(l[1]/H*ay+by)*h,(l[3]/H*ay+by)*h
            x0,x1,y0,y1=int(max(0,x0)),int(min(w,x1)),int(max(0,y0)),int(min(h,y1)); m=int(.012*w)
            if x1-x0<20 or y1-y0<3: return -1
            s+=bw[y0:y1,x0:x1].mean()-1.0*bw[y0:y1,max(0,x0-m):x0].mean() - 1.0*(bw[y0:y1,x1:x1+m].mean() if x1+m<w else 0) - .7*bw[max(0,y0-4):y0,x0:x1].mean()-.7*bw[y1:y1+4,x0:x1].mean()
        return s/len(L)
    b0=(sc(1,0,1,0),1,0,1,0); best=b0
    for step in ((.02,.02),(.007,.007),(.002,.002)):
        for r in range(6):
            o=best
            for dax in (-1,0,1):
                for dbx in (-1,0,1):
                    for day in (-1,0,1):
                        for dby in (-1,0,1):
                            c=(best[1]+dax*step[0],best[2]+dbx*step[1],best[3]+day*step[0],best[4]+dby*step[1]); v=sc(*c)
                            if v>o[0]+1e-4: o=(v,)+c
            if o==best: break
            best=o
    return b,k,i,[round(float(x),3) for x in b0[:1]+best]
J=[(b,k,it,st)+tuple(c) for b,k,it,st,C in T for c in C]
with F.ThreadPoolExecutor(8) as ex: R=list(ex.map(one,J))
os.makedirs('out',exist_ok=True); json.dump(R,open('out/fit.json','w')); print(len(R),sum(r[3] is None for r in R))
