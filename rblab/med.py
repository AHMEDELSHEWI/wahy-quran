# med.py SHARD N: the round ayah marks in the Kuwait mushaf's side column: where each stands and its number's picture (encrypted with the rest)
import subprocess,sys,os,urllib.parse,concurrent.futures as F,json
import cv2,numpy as np
q=urllib.parse.quote; i,n=int(sys.argv[1]),int(sys.argv[2]); st='مصحف_دولة_الكويت_للقراءات_العشر_ملون'
subprocess.run(['curl','-sL','--retry','5','-o','/tmp/k.pdf','https://archive.org/download/musshaf_kuweit/'+q(st)+'.pdf'])
def one(p):
    l=p+4; f='/tmp/m%d'%p; R=600; w,h=5788,8150; x=0 if p%2==0 else 2400; W=3400
    subprocess.run(['pdftoppm','-f',str(l+1),'-l',str(l+1),'-r',str(R),'-x',str(x),'-y','300','-W',str(W),'-H','3950','-singlefile','-png','/tmp/k.pdf',f]); im=cv2.imread(f+'.png')
    if im is None: return p,None,None
    a=im.astype(int); m=((a.max(2)<200)&(a[:,:,2]>=a[:,:,0]-8)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); k,lb,s,c=cv2.connectedComponentsWithStats(m); out=[];P=[]
    for j in range(1,k):
        x0,y0,w0,h0,ar=s[j]
        if 90<w0<170 and 110<h0<190 and ar>.35*w0*h0:
            g=cv2.cvtColor(im[y0:y0+h0,x0:x0+w0],cv2.COLOR_BGR2GRAY); hh,ww=g.shape; inner=g[int(.3*hh):int(.7*hh),int(.2*ww):int(.8*ww)]
            if np.median(inner)<180: continue
            out.append([p,int(x+x0)//2,(300+int(y0))//2,int(x+x0+w0)//2,(300+int(y0+h0))//2]); P.append(cv2.resize(g,(128,144),interpolation=cv2.INTER_AREA))
    os.remove(f+'.png'); return p,out,P
with F.ThreadPoolExecutor(4) as ex: R=list(ex.map(one,range(1+i,605,n)))
L=[];P=[]
for p,o,x in R:
    if o: L+=o; P+=x
print('pages',len(R),'none',[p for p,o,_ in R if not o][:40],'marks',len(L)); np.savez_compressed('out/med%d.npz'%i,L=np.array(L),P=np.array(P))
