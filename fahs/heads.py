# where each passage's first 450 letters really stand, against the index.  heads.py BOOK IDX
import json,gzip,os,sys
from show import *
B,IDX=sys.argv[1:3]; O=ocr(B); I=idx(IDX); V=None
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f))
    if B in d: V=d[B]
g=lambda z,n=4:{z[i:i+n] for i in range(len(z)-n+1)}
E=[(s+1,e[0],e[1],e[2],e[3] if len(e)>3 else None) for s,L in enumerate(I) for e in (L or [])]
T={(int(s),x[0]):x[1] for s in V for x in V[s]}
out=[]
LL={}
def lines(v):
  if v not in LL: LL[v]=[(l,x[0],x[4]) for l,p in enumerate(O[v-1]) if p for x in sorted(p[2],key=lambda x:x[0])]
  return LL[v]
import bisect
for i,(s,a,v,l,y) in enumerate(E):
  t=T.get((s,a)); 
  if not isinstance(t,str) or len(t)<120: continue
  G=g(t.split('|')[0][:450]); L=lines(v); lv=[x[0] for x in L]
  a0=bisect.bisect_left(lv,l-14); a1=bisect.bisect_right(lv,l+14); best=(0,);at=0
  W=12 if len(G)>300 else 8
  for k in range(a0,a1):
    w=g(''.join(x[2] for x in L[k:k+W])); sc=len(G&w)/len(G)
    if sc>best[0]+.02: best=(sc,L[k][0],L[k][1],k)
    if L[k][0]==l and (y is None or L[k][1]>=y-60): at=max(at,sc)
  if best[0]>=0.3 and at<0.75*best[0]: out.append((s,a,v,l,y,round(at,2),round(best[0],2),best[1],best[2],L[best[3]][2][:40]))
print(len(E),len(out))
for o in out: print(o)
