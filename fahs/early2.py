# early2.py BOOK IDX [w]: where the explanation's first line really stands, from the d2 rows
import json,sys,gzip,os
from show import *
B,IDX=sys.argv[1:3]; O=ocr(B); f='/home/claude/s2/musahhih/data/%s-idx.json'%IDX; t=open(f).read(); J=json.loads(t); M={(r[0],r[1]):r for r in json.load(open('/tmp/d2-%s.json'%IDX))}
for x in os.listdir(P):
  if x.startswith('voc'):
    d=json.load(gzip.open(P+x))
    if B in d: V=d[B]
T={(int(s),x[0]):x[1] for s in V for x in V[s]}; g=lambda z,n=4:{z[i:i+n] for i in range(len(z)-n+1)}
LL={}
def lines(v):
  if v not in LL: L=[(l,x[0],x[4],x[1]) for l,p in enumerate(O[v-1]) if p for x in sorted(p[2],key=lambda x:x[0])]; LL[v]=(L,{(x[0],x[1]):i for i,x in reversed(list(enumerate(L)))})
  return LL[v]
fl=[(s,i) for s,L in enumerate(J) for i,e in enumerate(L or [])]; out=[]; sk=0; import collections; C=collections.Counter()
for k,(s,i) in enumerate(fl):
  e=J[s][i]; r=M[(s+1,e[0])]
  if not r[6] or len(e)<4 or e[0]==1 or r[11]<0.6: continue
  L,ix=lines(e[1]); k0=ix[(r[9],r[10])]; G=g(T[(s+1,e[0])].split('|')[0][:110]); sc=[len(G&g(''.join(x[2] for x in L[q:q+4])))/len(G) for q in range(k0,min(len(L),k0+6))]
  m=max(sc); q=k0+max(j for j,z in enumerate(sc) if z>=m-0.08); nl,ny=L[q][0],L[q][1]
  d=(e[2]-nl)*3000+e[3]-ny; C['at' if abs(d)<46 else 'later' if d<0 else 'early1' if d<130 else 'early']+=1
  if d<46 or nl<e[2]-1: continue
  ps,pi=fl[k-1]; p=J[ps][pi]
  if p[1]==e[1] and (p[2],p[3] if len(p)>3 else 0)>=(nl,ny-50): sk+=1; continue
  # the ayat themselves, printed in the mushaf's letters, may stand between: a start above them is right only when no ayah text of this passage was skipped: the line must read as the explanation's first words
  G1=g(T[(s+1,e[0])].split('|')[0][:30]); s1=len(G1&g(L[q][2]+(L[q+1][2] if q+1<len(L) else '')[:12]))/max(1,len(G1))
  if s1<0.5: C['weak']+=1; continue
  out.append((s+1,e[:],nl,ny,round(m,2),round(s1,2),L[q][2][:36])); e[2],e[3]=nl,ny
import random; random.seed(2)
for o in random.sample(out,min(25,len(out))): print(o)
print(IDX,C,'mended',len(out),'skipped',sk)
if len(sys.argv)>3: o=json.dumps(J,separators=(',',':')); open(f,'w').write(o)
