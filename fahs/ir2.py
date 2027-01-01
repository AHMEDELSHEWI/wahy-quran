# rows of the i'rab book that begin after their own verse's heading
from ir import *
D=json.load(open('data/entries.json'))['AY']; import re
def nz(s):
  s=re.sub('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]','',s); s=re.sub('[ىی]','ي',s).replace('ة','ه').replace('ؤ','و').replace('ئ','ي'); return re.sub('[^ء-ي]|[اأإآٱء]','',s)
AY=[nz(x[2]) for x in D]; assert len(AY)==6236
SV={}  # json file → stem
PV=[1,2,3,4,5,6,7,8,9,11,10,12,13,14,15]
g=lambda z:{z[i:i+4] for i in range(len(z)-3)}
out=[]
import sys
for v in range(1,16):
  d=json.load(open(M+f'{v}.json')); best=None
  # which scan volume: the one where most first lines match
  for st in O:
    hit=0
    for r in d[3:60:6]:
      if not r[1]: continue
      l,y=r[1][0],r[1][2]; L=[x for x in (lines(st,l) if l<len(O[st]) else []) if x[0]>=y-15][:5]; G=g(AY[r[0]][:40]); hit+=len(G&g(''.join(x[4] for x in L)))/max(1,len(G))
    if best is None or hit>best[0]: best=(hit,st)
  st=best[1]; SV[v]=st
  for k in range(1,len(d)):
    r,p=d[k],d[k-1]
    if not r[1] or not p[1]: continue
    n=r[0]; G=g(AY[n][:60]); 
    if len(G)<8: continue
    def sc(W): return len(G&g(''.join(x[4] for x in W)))/len(G)
    l,y=r[1][0],r[1][2]; own=[x for x in lines(st,l) if x[0]>=y-15][:6]
    if len(own)<5 and l+1<len(O[st]): own+=lines(st,l+1)[:5]
    so=max([sc(own[i:i+3]) for i in range(0,4)] or [0])
    P=[(pc[0],)+tuple(x) for q in range(0,len(p[1]),5) for pc in [p[1][q:q+5]] for x in lines(st,pc[0]) if pc[2]-15<=x[0]<pc[4]-15]
    b=max([(len(G&g(''.join(x[5] for x in P[i:i+3])))/len(G),-i) for i in range(1,len(P))] or [(0,0)]); i=-b[1]
    if b[0]>=0.55 and so<b[0]-0.25: out.append((v,st,k,rf(n),rf(p[0]),r[1][:3],P[i][0],P[i][1],round(b[0],2),round(so,2),''.join(x[5] for x in P[i:i+3])[:60]))
if __name__=='__main__':
  print(SV); print(len(out)); [print(*o) for o in out]
