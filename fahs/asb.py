import json,os,gzip
from ir import rf,no,N
exec(open('ir2.py').read().split("SV={}")[0].split('\n',2)[2])
O=json.load(gzip.open(os.path.expanduser('~/lab/keep-s2/ocr/ocr-asbab.json.gz'))); O=list(O.values())[0]
E=json.load(open('/home/claude/s2/musahhih/data/asbab-idx.json'))['E']; g=lambda z:{z[i:i+3] for i in range(len(z)-2)}
def A_(s,a): return AY[no(s,a)] if 1<=s<=114 and 1<=a<=N[s-1] else ''
def L_(l): return sorted(O[l][2],key=lambda x:x[0]) if 0<=l<len(O) and O[l] else []
def fit(A,w): return max((len(g(w)&g(A[k:k+14]))/max(1,len(g(A[k:k+14]))) for k in range(0,max(1,len(A)-13),4)),default=0)
if __name__=='__main__':
  print([(x[0],x[4][:50]) for x in L_(290)])
  c=0
  for i,e in enumerate(E):
    A=A_(e[0],e[1]); 
    if not A: print('odd',e); continue
    w=''.join(x[4] for x in [x for x in L_(e[3]) if x[0]>=e[4]-25][:4]); b=fit(A,w)
    if b>=0.5: continue
    c+=1; nx=E[i+1] if i+1<len(E) else e
    c2=[]
    for l in range(max(0,e[3]-3),e[3]+3):
      L=L_(l)
      for k,x in enumerate(L):
        f=fit(A,''.join(z[4] for z in L[k:k+2])); c2.append((round(f,2),l,x[0],x[4][:30]))
    c2.sort(key=lambda z:-z[0]); print(e,round(b,2),A[:24],'|',w[:40],'| best',c2[0],'next',nx[:5])
  print(c)
