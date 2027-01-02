# pics2.py SHARD N LIST: pieces of pages, as the reader would see them, small; only for the eye check, encrypted with the rest
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; L=json.load(open('rblab/'+sys.argv[3]))[int(sys.argv[1])::int(sys.argv[2])]
def page(it,st,l):
    d=q(st); n=st.split('/')[-1]; f='/tmp/p_%s_%d.jpg'%(abs(hash((it,st))),l)
    if not os.path.exists(f):
        u='https://archive.org/download/'+q(it)+'/'+d+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg&reduce=1'
        for t in range(4):
            subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','90','-o',f,u])
            if cv2.imread(f,0) is not None: break
    return cv2.imread(f)
def one(x):
    nm,it,st,P,W=x; R=[]   # P: [leaf,x0,y0,x1,y1] in the full picture's points; W: its width
    try:
        for l,x0,y0,x1,y1 in P[:3]:
            im=page(it,st,l)
            if im is None: print('no',nm,it,l); continue
            s=im.shape[1]/W; c=im[max(0,int(y0*s)):int(y1*s),max(0,int(x0*s)):int(x1*s)]
            if c.size: R.append(cv2.resize(c,(640,max(4,int(640*c.shape[0]/c.shape[1]))),interpolation=cv2.INTER_AREA)); R.append(np.full((5,640,3),(0,0,255),np.uint8))
        if R: cv2.imwrite('out/%s.jpg'%nm,np.vstack(R)[:900],[cv2.IMWRITE_JPEG_QUALITY,70]); print('ok',nm,flush=True)
    except Exception as e: print('ERR',nm,repr(e),flush=True)
with F.ThreadPoolExecutor(6) as ex: list(ex.map(one,L))
