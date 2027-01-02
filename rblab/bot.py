# bot.py: how far down the writing goes on each page of the Kuwait mushaf, in points of a page 2894 wide
import subprocess,json,concurrent.futures as F,urllib.parse,cv2,numpy as np,os
q=urllib.parse.quote; subprocess.run(['curl','-sL','--retry','5','-o','/tmp/k.pdf','https://archive.org/download/musshaf_kuweit/'+q('مصحف_دولة_الكويت_للقراءات_العشر_ملون')+'.pdf'])
def one(p):
    f='/tmp/b%d'%p; subprocess.run(['pdftoppm','-f',str(p+5),'-l',str(p+5),'-r','100','-gray','-singlefile','/tmp/k.pdf',f]); g=cv2.imread(f+'.pgm',0); H,W=g.shape; n=(g<120).sum(1); ys=[y for y in range(H//2,H-20) if n[y]>=3]; return p,round((max(ys) if ys else H)*4075/H)
with F.ThreadPoolExecutor(4) as ex: R=dict(ex.map(one,range(1,605)))
json.dump(R,open('out/bot.json','w')); v=sorted(R.values()); print(len(R),v[:5],v[300],v[-5:],R[300],R[36])
