# the mushaf's own frame on a page of a mushaf with notes around it: (x0,y0,x1,y1) as parts of the page
import cv2,numpy as np
def frame(im,lo=.30,hi=.97):
    # im: gray. The frame = the largest rectangle outlined by long dark bands
    H,W=im.shape; s=900/H; g=cv2.resize(im,(int(W*s),900),interpolation=cv2.INTER_AREA); h,w=g.shape
    bg=np.percentile(g,90); b=(g<bg-35).astype(np.uint8)
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    best=None
    V=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((60,1),np.uint8)); Hh=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((1,60),np.uint8))
    m=cv2.dilate(cv2.bitwise_or(V,Hh),np.ones((5,5),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(m)
    for i in range(1,n):
        x,y,ww,hh,a=st[i]
        if ww<lo*w or hh<lo*h or ww>hi*w and hh>hi*h: continue
        r=hh/ww
        if not 1.1<r<1.9: continue
        if best is None or ww*hh>best[2]*best[3]: best=(x,y,ww,hh)
    if best is None: return None
    x,y,ww,hh=best; return [x/w,y/h,(x+ww)/w,(y+hh)/h]
if __name__=='__main__':
    import glob,os
    os.makedirs('/tmp/fr',exist_ok=True); R=[]
    for f in sorted(glob.glob(os.path.expanduser('~/rb/out/s*/*.jpg'))):
        im=cv2.imread(f,0); q=frame(im); c=cv2.resize(cv2.imread(f),(int(420*im.shape[1]/im.shape[0]),420)); print(os.path.basename(f),q and [round(z,3) for z in q])
        if q: h,w=c.shape[:2]; cv2.rectangle(c,(int(q[0]*w),int(q[1]*h)),(int(q[2]*w),int(q[3]*h)),(0,0,255),2)
        p=np.full((420,300,3),255,np.uint8); p[:,:c.shape[1]]=c[:,:300]; R.append(p)
    rows=[np.hstack(R[i:i+9]+[np.full((420,300,3),255,np.uint8)]*(9-len(R[i:i+9]))) for i in range(0,len(R),9)]; cv2.imwrite('/tmp/fr/a.jpg',np.vstack(rows)[:,:])
