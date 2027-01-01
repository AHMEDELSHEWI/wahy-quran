# every passage laid in order by its first 450 letters.  dp2.py BOOK IDX [H]  -> /tmp/d2-IDX.json rows [s,a,v,l,y,sc_at,sc,newl,newk_y,start_l,start_y,start_sc,heading?]
import json,gzip,os,sys,bisect,re
from show import *
B,IDX=sys.argv[1:3]; HH=len(sys.argv)>3; O=ocr(B); I=idx(IDX); V=None
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f))
    if B in d: V=d[B]
g=lambda z,n=4:{z[i:i+n] for i in range(len(z)-n+1)}
E=[(s+1,e[0],e[1],e[2],e[3] if len(e)>3 else None) for s,L in enumerate(I) for e in (L or [])]
T={(int(s),x[0]):x[1] for s in V for x in V[s]}
PRE=re.compile(r'^لقولفيتويلقوله?(تعليذكره|جلثنوه|عزوجل|عزذكره|جلذكره|تعلي|جلوعز)?')
isH=lambda z:'قولفيت' in z or 'لقولفي' in z or ('قولفي' in z and 'قوله' in z) or 'فيتويل' in z
R=[]
for v in sorted({e[2] for e in E}):
  Ev=[e for e in E if e[2]==v]; L=[(l,x[0],x[4],x[1]) for l,p in enumerate(O[v-1]) if p for x in sorted(p[2],key=lambda x:x[0])]; lv=[x[0] for x in L]; N=len(L); W={}
  def win(k,n):
    if (k,n) not in W: W[k,n]=g(''.join(x[2] for x in L[k:k+n]))
    return W[k,n]
  C=[]
  for (s,a,_,l,y) in Ev:
    t=T.get((s,a)); c=[]
    if isinstance(t,str) and len(t)>=100:
      G=g(t.split('|')[0][:450]); n=12 if len(G)>300 else 8
      for k in range(bisect.bisect_left(lv,l-25),bisect.bisect_right(lv,l+25)):
        sc=len(G&win(k,n))/len(G)
        if sc>=0.25: c.append((k,sc))
    C.append(c)
  # monotone best path
  import math
  tree=[(0.0,None)]*(N+1)  # prefix best ending at <=k : do simple array
  bestpre=[0.0]*(N+1); src=[None]*(N+1); node=[]
  for i,c in enumerate(C):
    upd=[]
    for k,sc in c: 
      if k>0: b=bestpre[k-1+0]; p=src[k-1]
      else: b=0;p=None
      node.append((i,k,sc,p)); upd.append((k,b+sc*sc,len(node)-1))
    nb=bestpre[:]; ns=src[:]
    for k,val,nd in upd:
      if val>nb[k]: nb[k]=val; ns[k]=nd
    for k in range(1,N+1):
      if nb[k-1]>nb[k]: nb[k]=nb[k-1]; ns[k]=ns[k-1]
    bestpre,src=nb,ns
  ch={}; p=src[N]
  while p is not None: i,k,sc,q=node[p]; ch[i]=(k,sc); p=q
  for i,e in enumerate(Ev):
    s,a,_,l,y=e; r=[s,a,v,l,y]; 
    if i not in ch: R.append(r+[0]*8); continue
    k,sc=ch[i]; t=T[(s,a)].split('|')[0]; G=g(t[:450]); n=12 if len(G)>300 else 8
    at=max([len(G&win(q,n))/len(G) for q in range(bisect.bisect_left(lv,l),bisect.bisect_right(lv,l)) if y is None or L[q][1]>=y-60] or [0])
    h=PRE.sub('',t)[:110] if HH else t[:110]; Gh=g(h); b=(0,k,0)
    for q in range(max(0,k-10),min(N,k+11)):
      z=len(Gh&win(q,4))/max(1,len(Gh)); H=isH(L[q][2])
      if z>=0.15 and z+(0.25 if H and HH else 0)>b[0]+.01: b=(z+(0.25 if H and HH else 0),q,int(H))
    R.append(r+[round(at,2),round(sc,2),L[k][0],L[k][1],L[b[1]][0],L[b[1]][1],round(b[0],2),b[2]])
json.dump(R,open('/tmp/d2-%s.json'%IDX,'w'))
m=[r for r in R if r[6] and r[5]<0.75*r[6]]; print(IDX,len(R),'laid',sum(1 for r in R if r[6]),'moved leaf',sum(1 for r in R if r[6] and r[9]!=r[3]),'weak at index',len(m))
