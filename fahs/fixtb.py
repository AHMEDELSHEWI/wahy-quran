import json
R=json.load(open('/tmp/dp-tabari.json')); p='/home/claude/s2/musahhih/data/tabari-idx.json'; I=json.load(open(p))
mv=yy=0; M={(x[0],x[1]):x for x in R}; prev=None; log=[]
for s,L in enumerate(I):
  for e in L or []:
    x=M[(s+1,e[0])]
    if x[6] is None or not x[8]: continue
    if (s+1,e[0])==(2,101): continue   # (a quote of its words inside the long explanation of 2:102)
    d=abs(x[6]-e[2])
    if d<=1 and x[5]>=0.33 and len(e)<4: e[2]=x[6]; e.append(x[7]); yy+=1
    elif d>1 and x[5]>=0.30: log.append((s+1,e[0],e[1],e[2],x[6],round(x[5],2))); e[2]=x[6]; e[3:]=[x[7]]; mv+=1
# order: an entry left where it was must not stand after the next ones or before the last ones
E=[(s,e) for s,L in enumerate(I) for e in (L or [])]; bad=[]; Ms=M
for i,(s,e) in enumerate(E):
  hi=next((f for t,f in E[i+1:i+6] if f[1]==e[1] and len(f)>3),None); lo=next((f for t,f in E[max(0,i-5):i][::-1] if f[1]==e[1] and len(f)>3),None)
  if len(e)<4 and hi and e[2]>hi[2] or len(e)<4 and lo and e[2]<lo[2]:
    x=M[(s+1,e[0])]; bad.append((s+1,e[0],e[2],lo and lo[2],hi and hi[2],x[6],round(x[5],2))); e[2]=max(lo[2] if lo else 0,min(hi[2] if hi else 9999,x[6] or e[2]))
print('moved',mv,'heights',yy,'squeezed between',len(bad)); print(bad[:40])
z=[(a[1][1:3],b[1][1:3]) for a,b in zip(E,E[1:]) if a[1][1:3]>b[1][1:3]]; print('order faults',len(z),z[:10])
json.dump(I,open('/tmp/tabari-new.json','w'),separators=(',',':')); json.dump(log,open('/tmp/tabari-moved.json','w'))
SET={(2,89):(234,1924),(2,215):(638,1961),(4,74):(221,2134),(5,79):(590,2220),(18,75):(342,),(19,74):(606,1354),(3,155):(172,),(3,156):(174,780),(43,15):(559,),(22,54):(612,),(85,9):(277,)}
for (s,a),v in SET.items():
  e=next(e for e in I[s-1] if e[0]==a); e[2]=v[0]; e[3:]=list(v[1:])
z=[(a[0]+1,a[1],b[1]) for a,b in zip(E,E[1:]) if a[1][1:3]>b[1][1:3] or len(a[1])>3 and len(b[1])>3 and a[1][1:4]>b[1][1:4]]; print('order faults',len(z),z)
O0=json.load(open(p)); ch=[(s+1,e[0]) for s,(L,K) in enumerate(zip(I,O0)) for e,f in zip(L or [],K or []) if abs(e[2]-f[2])>1 or e[1]!=f[1]]; print('changed by more than a page',len(ch))
json.dump(I,open('/tmp/tabari-new.json','w'),separators=(',',':'))
