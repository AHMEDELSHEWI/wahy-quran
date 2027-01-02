# pics3.py SHARD N LIST: a referring line and the beginning of the passage it is tied to, one picture for each
import sys,json; A=sys.argv[:]; sys.argv=[A[0],'0','1',A[3]]; import cv2,numpy as np,concurrent.futures as F
src=open('rblab/pics2.py').read().split('def one(')[0].replace("L=json.load","L_=json.load"); exec(src)
L=json.load(open('rblab/'+A[3]))[int(A[1])::int(A[2])]
def cut(it,st,P,W):
    im=page(it,st,P[0]); 
    if im is None: return None
    s=im.shape[1]/W; c=im[max(0,int(P[2]*s)):int(P[4]*s),max(0,int(P[1]*s)):int(P[3]*s)]
    return cv2.resize(c,(900,max(4,int(900*c.shape[0]/c.shape[1]))),interpolation=cv2.INTER_AREA) if c.size else None
def one(x):
    try:
        a=cut(x[1],x[2],x[3],x[4]); b=cut(x[5],x[6],x[7],x[8])
        if a is None or b is None: print('no',x[0]); return
        cv2.imwrite('out/%s.jpg'%x[0],np.vstack([a[:330],np.full((8,900,3),(0,0,255),np.uint8),b[:420]]),[cv2.IMWRITE_JPEG_QUALITY,72]); print('ok',x[0],flush=True)
    except Exception as e: print('ERR',x[0],repr(e),flush=True)
with F.ThreadPoolExecutor(6) as ex: list(ex.map(one,L))
