# the passages of a book laid in order along its pages: dp.py BOOK IDX [hd]  -> /tmp/dp-IDX.json rows [s,a,v,leaf,y,score,newleaf,newy,heading]
import gzip,json,os,sys,re
P=os.path.expanduser('~/lab/keep-s2/ocr/'); B,IDX=sys.argv[1:3]; HD=len(sys.argv)>3
O=list(json.load(gzip.open(P+'ocr-%s.json.gz'%B)).values())
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f)); V=d.get(B) or globals().get("V")
I=json.load(open('/home/claude/s2/musahhih/data/'+IDX+'-idx.json'))
g=lambda z,n=4:{z[i:i+n] for i in range(len(z)-n+1)}
E=[(s+1,e[0],e[1],e[2],e[3] if len(e)>3 else None) for s,L in enumerate(I) for e in (L or [])]
PRE=re.compile(r'^لقولفيتويلقوله?(تعليذكره|جلثنوه|عزوجل|عزذكره|جلذكره|تعلي|جلوعز)?'); out=[]
for v in sorted({e[2] for e in E}):
  Ev=[e for e in E if e[2]==v]; L=[(l,x[0],x[1],x[4]) for l,p in enumerate(O[v-1]) if p for x in sorted(p[2],key=lambda x:x[0])]
  hi=max(e[3] for e in Ev)+30; L=[x for x in L if x[0]<=hi]
  if HD:
    import collections; c=collections.Counter(x[0] for x in L if 'قولفيت' in x[3]); ix=[l for l in c if c[l]>=6]; L=[x for x in L if x[0] not in ix and (not ix or x[0]<min(ix))]
  N=len(L); H=[('قولفيت' in x[3] or 'لقولفي' in x[3] or ('قولفي' in x[3] and 'قوله' in x[3])) for x in L]; W=[None]*N
  F={}
  for i,x in enumerate(L): F.setdefault(x[0],i)
  import bisect; LV=[x[0] for x in L]
  prev=None; back=[]; import math
  # f over lines: best total with the last passage at or before line k
  f=[0.0]*(N+1); tr=[]
  for (s,a,_,l,y) in Ev:
    t={x[0]:x[1] for x in V.get(str(s),[])}; T=t.get(a); nf=f[:]; cho={}
    if T:
      C=T.split('|')[0]; C=PRE.sub('',C)[:170] if HD else C[:100]
      if len(C)>=12:
        G=g(C); i0=bisect.bisect_left(LV,l-60); i1=bisect.bisect_right(LV,l+60)
        for k in range(i0,i1):
          if W[k] is None: W[k]=g(''.join(x[3] for x in L[k:k+(7 if HD else 3)]))
          sc=len(G&W[k])/len(G)
          if HD and not H[k]: sc-=0.15
          if sc<(0.17 if HD else 0.3): continue
          val=f[k]+sc+(0.03 if abs(L[k][0]-l)<=1 else 0)   # passages before end above this line
          cho[k]=(val,sc)
    best=f[:]; 
    # best total ending at line <=k (index k+1)
    nb=[0.0]*(N+1); cur=-1; c=[-1]*(N+1); m=-1e9; mi=-1
    for k in range(N):
      if k in cho and cho[k][0]>m: m=cho[k][0]; mi=k
      if m>f[k+1]: nb[k+1]=m; c[k+1]=mi
      else: nb[k+1]=f[k+1]
    nb[0]=f[0]; tr.append((c,cho)); f=nb
  k=N; res=[None]*len(Ev)
  for i in range(len(Ev)-1,-1,-1):
    c,cho=tr[i]
    if c[k]>=0: j=c[k]; q=next((z for z in range(j,min(N,j+5)) if H[z]),j) if HD else j; res[i]=(cho[j][1],L[q][0],L[q][1],H[q]); k=j
  for e,r in zip(Ev,res): out.append(list(e)+(list(r) if r else [0,None,None,0]))
json.dump(out,open('/tmp/dp-%s.json'%IDX,'w'))
n=len(out); un=[x for x in out if x[6] is None]; mv=[x for x in out if x[6] is not None and abs(x[6]-x[3])>1]; 
print(B,n,'no place',len(un),'moved by >1 leaf',len(mv),'exact leaf',sum(x[6]==x[3] for x in out))
