# each leaf's text against the book's own text for each passage: where the index's start leaf disagrees.  body.py BOOK IDX
import json,gzip,os,sys
from show import *
B,IDX=sys.argv[1:3]; O=ocr(B); I=idx(IDX); V=None
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f)); V=d.get(B) or V
g=lambda z,n=5:{z[i:i+n] for i in range(len(z)-n+1)}
E=[(s+1,e[0],e[1],e[2],e[3] if len(e)>3 else None) for s,L in enumerate(I) for e in (L or [])]
T={}
for s in range(1,115):
  for x in V.get(str(s),[]): T[(s,x[0])]=x[1]
def txt(s,a,b):
  r=[];
  for k in range(a,b+1):
    t=T.get((s,k))
    if t and (not r or r[-1]!=t): r.append(t)
  return ''.join(r)
print(len(E),len(T),sum(len(t) for t in T.values())//max(1,len(T)))
n=0
for v in sorted({e[2] for e in E}):
  Ev=[e for e in E if e[2]==v]; GS=[]
  for i,e in enumerate(Ev):
    nx=Ev[i+1] if i+1<len(Ev) else None
    b=nx[1]-1 if nx and nx[0]==e[0] else max([k[1] for k in T if k[0]==e[0]] or [e[1]])
    GS.append(g(txt(e[0],e[1],b).replace('|','')))
  LF={}
  for l,p in enumerate(O[v-1]):
    if p: LF[l]=g(''.join(x[4] for x in sorted(p[2],key=lambda x:x[0])))
  own={}
  for l in LF:
    if len(LF[l])<150: continue
    near=[i for i,e in enumerate(Ev) if abs(e[3]-l)<=25 or (e[3]<=l and (i+1==len(Ev) or Ev[i+1][3]>=l))]
    sc=sorted(((len(LF[l]&GS[i])/len(LF[l]),i) for i in near),reverse=True)
    if sc and sc[0][0]>=0.12 and (len(sc)<2 or sc[0][0]>1.5*sc[1][0]): own[l]=(sc[0][1],round(sc[0][0],2))
  for l,(i,sc) in sorted(own.items()):
    cur=[k for k,e in enumerate(Ev) if e[3]<=l]; lo=min([k for k,e in enumerate(Ev) if e[3]==l] or [cur[-1] if cur else 0]); 
    lo=max(0,(lo-1)) if any(e[3]==l for e in Ev) else (cur[-1] if cur else 0); hi=cur[-1] if cur else 0
    if not lo<=i<=hi: n+=1; print('v',v,'leaf',l,'holds',Ev[i][:2],sc,'index',Ev[i][3],'| index says',[Ev[k][:2]+(Ev[k][3],) for k in range(lo,hi+1)])
print('bad leaves',n)
