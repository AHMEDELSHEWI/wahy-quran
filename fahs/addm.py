import json,gzip,sys,re,bisect,collections
from show import *
B='ar-tafsir-al-tabari'; O=ocr(B); f='/home/claude/s2/musahhih/data/tabari-idx.json'; J=json.load(open(f)); V=json.load(gzip.open(P+'voc-%s.json.gz'%B))[B]
T={(int(s),x[0]):x[1] for s in V for x in V[s]}; g=lambda z,n=3:{z[i:i+n] for i in range(len(z)-n+1)}
PRE=re.compile(r'^لقولفيتويلقوله?(تعليذكره|جلثنوه|عزوجل|عزذكره|جلذكره|تعلي|جلوعز)?'); isH=lambda z:'قولفيت' in z or 'لقولفي' in z or 'فيتويل' in z
LL={}
def lines(v):
  if v not in LL: LL[v]=[(l,x[0],x[4]) for l,p in enumerate(O[v-1]) if p for x in sorted(p[2],key=lambda x:x[0])]
  return LL[v]
def hd(s,a):
  t=PRE.sub('',T[(s,a)].split('|')[0]); c=t.find('قلبوجعفر'); return t[:min(c if c>15 else 90,90)]
fl=[(s+1,)+tuple(e) for s,L in enumerate(J) for e in L or []]; have={(e[0],e[1]) for e in fl}; miss=[k for k in sorted(T) if k not in have and isinstance(T[k],str) and len(T[k])>60]
print('missing',len(miss)); C=collections.Counter(); add=[]; last={}
for s,a in miss:
  L0=[e for e in fl if e[0]==s and e[1]<a]; 
  if not L0: C['none']+=1; continue
  lo=L0[-1]; hi=next((e for e in fl if (e[0],e[1])>(s,a)),None); v=lo[2]; L=lines(v)
  p0=last.get(s) if last.get(s) and last[s][0]>=lo[3] else None; a0=(lo[3],(lo[4]+120) if len(lo)>4 else 0); 
  if p0 and p0>a0: a0=(p0[0],p0[1]+120)
  a1=(hi[3],hi[4] if len(hi)>4 else 99999) if hi and hi[2]==v else (10**6,0)
  G=g(hd(s,a)); 
  if len(G)<12: C['short']+=1; continue
  best=(0,0,None)
  i0=bisect.bisect_left([(x[0],x[1]) for x in L],a0); i1=bisect.bisect_left([(x[0],x[1]) for x in L],a1)
  R=sorted(((len(G&g(PRE.sub('',L[q][2])+''.join(x[2] for x in L[q+1:q+4])))/len(G),q) for q in range(i0,i1) if isH(L[q][2])),reverse=True)
  if not R or R[0][0]<0.45 or (len(R)>1 and R[1][0]>0.75*R[0][0]): C['unsure']+=1; continue
  q=R[0][1]; C['found']+=1; last[s]=(L[q][0],L[q][1]); add.append((s,[a,v,L[q][0],L[q][1]],round(R[0][0],2),L[q][2][:50]))
print(C)
for x in add[:70]: print(x)
if len(sys.argv)>1:
  for s,e,*_ in add: J[s-1].append(e); J[s-1].sort(key=lambda z:z[0])
  F=[(s+1,)+tuple(e) for s,L in enumerate(J) for e in L or []]; bad=[(x,y) for x,y in zip(F,F[1:]) if (x[2],x[3],x[4] if len(x)>4 else 0)>(y[2],y[3],y[4] if len(y)>4 else 9999)]; print('order',bad)
  if not bad: open(f,'w').write(json.dumps(J,separators=(',',':')))
