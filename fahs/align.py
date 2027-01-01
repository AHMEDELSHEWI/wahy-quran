# where each passage of a book really begins, by the book's own words against the archive's reading: align.py BOOK IDX
import gzip,json,os,sys,re,collections,math
P=os.path.expanduser('~/lab/keep-s2/ocr/'); B,IDX=sys.argv[1:3]; WIN=int(sys.argv[3]) if len(sys.argv)>3 else 70
O=json.load(gzip.open(P+'ocr-%s.json.gz'%B)); 
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f)); 
    if B in d: V=d[B]
I=json.load(open('/home/claude/s2/musahhih/data/'+IDX+'-idx.json')); VOL=list(O.values())
if B=='tafsir-ibn-uthaymeen': VJ=1
g=lambda z,n=4:{z[i:i+n] for i in range(len(z)-n+1)}
nb=3; LG=[]
for v in VOL:
  L=[]
  for l,p in enumerate(v):
    if not p: continue
    for x in sorted(p[2],key=lambda x:x[0]): L.append((l,x[0],x[1],x[4]))
  W=[]; 
  for i in range(len(L)):
    W.append(g(''.join(x[3] for x in L[i:i+nb])))
  first={}
  for i,x in enumerate(L): first.setdefault(x[0],i)
  LG.append((L,W,first))
def rng(v,a,b):
  L,W,F=LG[v]; i=next((F[l] for l in range(max(0,a),len(VOL[v])) if l in F),0); j=next((F[l] for l in range(b+1,len(VOL[v])) if l in F),len(L)); return i,j
def best(v,a,b,G):
  L,W,F=LG[v]; i,j=rng(v,a,b); r=(0,-1)
  for k in range(i,j):
    s=len(G&W[k]); 
    if s>r[0]: r=(s,k)
  return (r[0]/max(1,len(G)),)+(L[r[1]][:2] if r[1]>=0 else (-1,-1))
bad=[]; n=0
E=[(s+1,e[0],e[1],e[2],e[3] if len(e)>3 else None) for s,L in enumerate(I) for e in (L or [])]
MX={}
for e in E: MX[e[2]]=max(MX.get(e[2],0),e[3])
for i,(s,a,v,l,y) in enumerate(E):
  t={x[0]:x[1] for x in V.get(str(s),[])}; q=a
  while t.get(q)==0: q-=1
  T=t.get(q)
  if not T or q!=a: continue
  C=T.split('|')[0][:100]
  if len(C)<24: continue
  G=g(C); n+=1; nx=E[i+1] if i+1<len(E) and E[i+1][2]==v else None
  own=best(v-1,l-1,l+1,G); far=best(v-1,max(l-WIN,(E[i-4][3]-3 if i>4 and E[i-4][2]==v else 0)),min(MX[v]+20,l+WIN,(E[i+4][3]+3 if i+4<len(E) and E[i+4][2]==v else 9999)),G)
  if own[0]<far[0]-float(os.environ.get('D','0.2')) and far[0]>=float(os.environ.get('M','0.4')): bad.append((s,a,v,l,y,own,far))
print(B,'entries',len(E),'checked',n,'wrong',len(bad))
for b in bad: print('%d:%d v%d l%d y%s own%.2f → %.2f %d:%d'%(b[0],b[1],b[2],b[3],b[4],b[5][0],b[6][0],b[6][1],b[6][2]))
if os.environ.get('SHOW'):
  print()
  for b in bad:
    i=[k for k,e in enumerate(E) if e[0]==b[0] and e[1]==b[1]][0]; t={x[0]:x[1] for x in V[str(b[0])]}; L,W,F=LG[b[2]-1]; k=next(k for k,x in enumerate(L) if x[0]==b[6][1] and x[1]==b[6][2])
    pv=E[i-1][2:4]; nx=E[i+1][2:4] if i+1<len(E) else None; ok=(pv[0]<b[2] or pv[1]<=b[6][1]) and (not nx or nx[0]>b[2] or b[6][1]<=nx[1])
    print('%d:%d %d→%d:%d %.2f %s prev %s next %s\n   %s\n   %s'%(b[0],b[1],b[3],b[6][1],b[6][2],b[6][0],'' if ok else 'ORDER',pv[1],nx and nx[1],t[b[1]][:75],''.join(x[3] for x in L[k:k+3])[:110]))
