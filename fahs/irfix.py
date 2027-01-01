from ir2 import *
import copy
n=0; sk=[]; files={}
for v,st,k,a,b,_,l,y,sb,so,tx in out:
  d=files.setdefault(v,json.load(open(M+f'{v}.json'))); r=next(x for x in d if rf(x[0])==a); p=d[d.index(r)-1]
  P=[(q[0],)+tuple(x) for z in range(0,len(p[1]),5) for q in [p[1][z:z+5]] for x in lines(st,q[0]) if q[2]-15<=x[0]<q[4]-15]
  i=next(j for j,x in enumerate(P) if x[0]==l and x[1]==y); G=g(AY[r[0]][:60])
  j=max(range(i,min(len(P),i+4)),key=lambda t:len(g(P[t][5])&G)) 
  while j>i and len(g(P[j-1][5])&G)>=0.35*max(1,len(g(P[j-1][5]))) and len(P[j-1][5])>10: j-=1
  ar=lambda t:'لعرب' in t[:14] or 'لعر' in t[:5]
  before=any(ar(x[5]) for x in P[:j]); after=any(ar(x[5]) for x in P[j:j+12]+[(0,)+tuple(x) for x in lines(st,r[1][0]) if x[0]>=r[1][2]-15][:3])
  T=g(AY[r[0]-1][-26:]); grp=len(T&g(''.join(x[5] for x in P[max(0,j-2):j+1])))/max(1,len(T))>=0.4
  if grp: sk.append((v,a,b,'GROUP')); continue
  if not(before and after): sk.append((v,a,b,before,after,P[j][5][:40])); continue
  L,Y=P[j][0],P[j][1]; pv=[x for x in P[:j] if x[0]==L and len(x[5])>12 and x[2]<Y+25]; Y=max(pv[-1][2]-4 if pv else 0,Y-45)
  A=[p[1][z:z+5] for z in range(0,len(p[1]),5)]; keep=[];mv=[]
  for q in A:
    if q[0]<L: keep.append(q)
    elif q[0]==L: 
      if Y-q[2]>40: keep.append([L,q[1],q[2],q[3],Y])
      mv.append([L,q[1],max(Y,q[2]),q[3],q[4]])
    else: mv.append(q)
  B=[r[1][z:z+5] for z in range(0,len(r[1]),5)]; of=B[0][0]
  for q in B:
    if mv and mv[-1][0]==q[0] and abs(mv[-1][4]-q[2])<30: mv[-1]=[q[0],min(q[1],mv[-1][1]),mv[-1][2],max(q[3],mv[-1][3]),q[4]]
    else: mv.append(q)
  if not keep: sk.append((v,a,b,'empty')); continue
  p[1]=[x for q in keep for x in q]; r[1]=[x for q in mv for x in q]; dl=of-mv[0][0]
  for w in r[2]:
    for z in range(2,len(w),3): w[z]+=dl
  n+=1; print(f'{v} {a} ({b}) → {L}:{Y} {P[j][5][:45]}')
# 9:1, whose own page stood under 8:75
d=files.setdefault(5,json.load(open(M+'5.json'))); i=next(i for i,r in enumerate(d) if r[0]==1235); q=d[i-2]; assert q[1][-5:-3]==[278,133]; q[1]=q[1][:-5]; assert d[i-1][0]==1234 and not d[i-1][2]
d[i][1]=[278,133,437,1541,2388,279,130,98,1545,2362]+d[i][1][5:]
for w in d[i][2]:
  for z in range(2,len(w),3): w[z]+=1
del d[i-1]
# 23:101
d=files[9]; i=next(i for i,r in enumerate(d) if r[0]==2773)
if d[i][1][0]==212:
  p=d[i-1][1]; assert p[-5]==211; p[-1]=1990; d[i][1]=[211,150,1990,1580,2376]+d[i][1]
  for w in d[i][2]:
    for z in range(2,len(w),3): w[z]+=1
json.dump({str(v):d for v,d in files.items()},open('/tmp/irab-new.json','w'),separators=(',',':'))
print('moved',n,'left',len(sk)); [print('  left',*x) for x in sk]
