# reg.py N SHARD list: a volume's PDF page laid on the archive's picture of the same leaf: where the PDF's corners fall, in shares of the picture
import json,subprocess,urllib.parse,os,sys,concurrent.futures as F,cv2,numpy as np
q=urllib.parse.quote; T=json.load(open('rblab/reg.json'))[int(sys.argv[2])::int(sys.argv[1])]; o=[]
for k,it,st,nl in T:
    f='/tmp/r.pdf'; subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','-m','900','-o',f,'https://archive.org/download/'+q(it)+'/'+q(st+'.pdf')]); n=st.split('/')[-1]
    def one(i):
        p=subprocess.run(['pdftoppm','-f',str(i+1),'-l',str(i+1),'-scale-to-x','800','-scale-to-y','-1','-gray',f],capture_output=True).stdout
        a=cv2.imdecode(np.frombuffer(p,np.uint8),0) if p else None; u='https://archive.org/download/'+q(it)+'/'+q(st)+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,i),safe='')+'&ext=jpg&reduce=1'; g='/tmp/r%d.jpg'%i
        for t in range(4):
            subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','90','-o',g,u]); b=cv2.imread(g,0) if os.path.exists(g) else None
            if b is not None: break
        if a is None or b is None: return i,None
        b=cv2.resize(b,(800,round(b.shape[0]*800/b.shape[1])),interpolation=cv2.INTER_AREA); O=cv2.ORB_create(4000); ka,da=O.detectAndCompute(a,None); kb,db=O.detectAndCompute(b,None)
        if da is None or db is None: return i,None
        m=sorted(cv2.BFMatcher(cv2.NORM_HAMMING,True).match(da,db),key=lambda m:m.distance)[:600]
        if len(m)<30: return i,None
        M,inl=cv2.estimateAffine2D(np.float32([ka[x.queryIdx].pt for x in m]),np.float32([kb[x.trainIdx].pt for x in m]),ransacReprojThreshold=4)
        if M is None: return i,None
        h,w=a.shape; H,W=b.shape; c=(M@np.array([[0,w,0],[0,0,h],[1,1,1]],float)); return i,[int(inl.sum()),round(c[0,0]/W,4),round(c[0,1]/W,4),round(c[1,0]/H,4),round(c[1,2]/H,4),round(w/h,4),round(W/H,4)]
    L=[int(nl*(j+.5)/10) for j in range(10)]
    with F.ThreadPoolExecutor(4) as ex: o.append([k,it,st,list(ex.map(one,L))])
    print(k,it,'ok',flush=True)
os.makedirs('out',exist_ok=True); json.dump(o,open('out/reg.json','w'))
