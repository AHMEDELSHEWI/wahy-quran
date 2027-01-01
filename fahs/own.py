import json,gzip
from show import *
B='ar-tafsir-al-tabari'; O=ocr(B); J=json.load(open('/home/claude/s2/musahhih/data/tabari-idx.json')); V=json.load(gzip.open(P+'voc-%s.json.gz'%B))[B]; T={(int(s),x[0]):x[1] for s in V for x in V[s]}
import re
PRE=re.compile(r'^لقولفيتويلقوله?(تعليذكره|جلثنوه|عزوجل|عزذكره|جلذكره|تعلي|جلوعز)?'); g=lambda z,n=3:{z[i:i+n] for i in range(len(z)-n+1)}
fl=[(s+1,)+tuple(e) for s,L in enumerate(J) for e in L or []]; n=0
def hd(s,a):
  t=T.get((s,a)); 
  if not isinstance(t,str): return None
  t=PRE.sub('',t.split('|')[0]); c=t.find('قلبوجعفر'); return t[:min(c if c>15 else 90,90)]
for k,e in enumerate(fl[:-1]):
  nx=fl[k+1]
  if len(e)>4 and len(nx)>4 and e[2:4]==nx[2:4] and nx[4]-e[4]<330: print('SHORT',e,nx,nx[4]-e[4])
  if len(e)<5 or nx[0]!=e[0]: continue
  a,b=hd(e[0],e[1]),hd(nx[0],nx[1])
  if not a or not b: continue
  L=[x for x in sorted(O[e[2]-1][e[3]][2],key=lambda x:x[0]) if x[0]>=e[4]-8][:2]; w=g(PRE.sub('',''.join(x[4] for x in L)))
  if len(w)<8: continue
  ga,gb=g(a),g(b); sa=len(w&ga)/len(w); sb=len(w&gb)/len(w)
  if sb>sa+0.12: n+=1; print('NEXT?',e,nx,round(sa,2),round(sb,2),L[0][4][:60])
print(n); print([e for e in fl if e[0]==14 and e[1]<8],[e for e in fl if e[0]==2 and e[1]>283])
