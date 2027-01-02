# foot14.py SHARD N: the foot of each page of «الحفظ الميسر», as printed
import json,subprocess,urllib.parse,sys,os,concurrent.futures as F
import cv2,numpy as np
q=urllib.parse.quote; K=14; sh,N=int(sys.argv[1]),int(sys.argv[2]); M=json.load(open('rblab/mushafs_off.json')); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st); os.makedirs('out/f',exist_ok=True); D={}
def one(p):
    for t in range(6):
        d=subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,p+M[it]),safe='')+'&ext=jpg&reduce=0'],capture_output=True).stdout
        if d[-2:]==b'\xff\xd9': break
    im=cv2.imdecode(np.frombuffer(d,np.uint8),1)
    if im is None: D[p]=None; return
    H,W=im.shape[:2]; y=int(.855*H); cv2.imwrite('out/f/%d.jpg'%p,im[y:],[cv2.IMWRITE_JPEG_QUALITY,88]); D[p]=[W,H,y]
with F.ThreadPoolExecutor(4) as ex: list(ex.map(one,range(1+sh,605,N)))
json.dump(D,open('out/foot14_%d.json'%sh,'w')); print(len(D),'none',[p for p in D if not D[p]])
