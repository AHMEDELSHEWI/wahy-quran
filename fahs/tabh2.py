# al-Tabari: the passages with no height: the explanation's first line is found, and the heading stands above it
import json,sys,gzip,os,bisect,collections
from show import *
B='ar-tafsir-al-tabari'; O=ocr(B); f='/home/claude/s2/musahhih/data/tabari-idx.json'; t=open(f).read(); J=json.loads(t); V=json.load(gzip.open(P+'voc-%s.json.gz'%B))[B]
T={(int(s),x[0]):x[1] for s in V for x in V[s]}; g=lambda z,n=4:{z[i:i+n] for i in range(len(z)-n+1)}
LL={}
def lines(v):
  if v not in LL: L=[(l,x[0],x[4],x[1]) for l,p in enumerate(O[v-1]) if p for x in sorted(p[2],key=lambda x:x[0])]; LL[v]=(L,[x[0] for x in L])
  return LL[v]
def body(s,a,v,l):
  h=T.get((s,a)); 
  if not isinstance(h,str): return None
  h=h.split('|')[0]; c=h.find('قلبوجعفر')
  if c<15 or c>330: return None
  b=h[c+8:c+8+90]; 
  if b.startswith('محمدبنجرير'): b=b[10:]
  G=g(b); 
  if len(G)<40: return None
  L,lv=lines(v); best=(0,0); 
  for q in range(bisect.bisect_left(lv,l-3),bisect.bisect_right(lv,l+3)):
    z=len(G&g(''.join(x[2] for x in L[q:q+4])))/len(G)
    if z>=best[0]-0.05: best=(max(z,best[0]),q) if z>best[0]+0.0 or q==best[1]+1 else best
  return best[0],best[1],c-12
if __name__=='__main__':
  fl=[(s,i) for s,L in enumerate(J) for i,e in enumerate(L or [])]; D=collections.Counter(); N=0; out=[]
  for k,(s,i) in enumerate(fl):
    e=J[s][i]; r=body(s+1,e[0],e[1],e[2])
    if not r or r[0]<0.6: N+=len(e)<4; continue
    L,lv=lines(e[1]); q=r[1]; yb,lb=L[q][1],L[q][0]; n=max(1,-(-(r[2]+14)//52))
    if len(e)>3 and e[0]>1:
      if lb==e[2]: D[round((yb-e[3])/115)-n]+=1
      else: D['other leaf %d'%(lb-e[2])]+=1
    elif len(e)<4: out.append((s,i,lb,yb,n,round(r[0],2)))
  print(sorted(D.items(),key=lambda x:-x[1])[:14]); print('no height',sum(len(J[s][i])<4 for s,i in fl),'body found',len(out),'leaf differs',sum(J[s][i][2]!=l for s,i,l,*_ in out)); json.dump(out,open('/tmp/tabh.json','w'))
  isH=lambda z:'قولفيت' in z or 'لقولفي' in z or ('قولفي' in z and 'قوله' in z) or 'فيتويل' in z
  ch=[]; 
  def head(v,q,n):
    L,lv=lines(v); lb,yb=L[q][0],L[q][1]
    for j in range(q-1,max(-1,q-n-4),-1):
      if L[j][0]!=lb: break
      if isH(L[j][2]) and yb-L[j][1]>=60: return lb,L[j][1],1
    y=yb-115*n
    return (lb,y,0) if y>=230 else None
  for k,(s,i) in enumerate(fl):
    e=J[s][i]; 
    if e[0]==1: continue
    r=body(s+1,e[0],e[1],e[2]); 
    if not r or r[0]<0.6: continue
    n=max(1,-(-(r[2]+14)//52)); h=head(e[1],r[1],n); L,lv=lines(e[1])
    if not h:
      if len(e)>3: continue
      lb=L[r[1]][0]; pv=[x for x in L if x[0]==lb-1 and x[1]>700]; hh=[x for x in pv if isH(x[2])]; h=(lb-1,hh[-1][1],2) if hh else (lb,min(L[r[1]][1],240),3)
      if hh and sum(1 for x in pv if x[1]>hh[-1][1])>9: h=(lb,240,3)
    if len(e)>3 and abs((h[0]-e[2])*2500+h[1]-e[3])<330: continue
    p=J[fl[k-1][0]][fl[k-1][1]]; nx=J[fl[k+1][0]][fl[k+1][1]] if k+1<len(fl) else None
    if p[1]==e[1] and (p[2],p[3] if len(p)>3 else 0)>(h[0],h[1]): ch.append(('order<',s+1,e[:],h,p)); continue
    if nx and nx[1]==e[1] and (nx[2],nx[3] if len(nx)>3 else 99999)<(h[0],h[1]): ch.append(('order>',s+1,e[:],h,nx)); continue
    if len(e)>3 and not h[2]: continue
    ch.append(('set' if len(e)<4 else 'SETy',s+1,e[:],h,round(r[0],2),L[r[1]][2][:40]))
    if len(sys.argv)>1: J[s][i]=[e[0],e[1],h[0],h[1]]
  for c in ch: 
    if c[0]!='set': print(c)
  print(collections.Counter(c[0] for c in ch)); import random; random.seed(3)
  for c in random.sample([c for c in ch if c[0]=='set'],10): print(c)
  if len(sys.argv)>1: open(f,'w').write(json.dumps(J,separators=(',',':')))
