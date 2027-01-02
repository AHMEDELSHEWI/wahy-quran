# al.py: where each ayah stands in a book's OCR. Characters' runs shared with the Quran, chained in the mushaf's order.
import json,lzma,re,sys,os,bisect,collections
import numpy as np
M=os.environ.get('MUS','/home/claude/wahy-quran/musahhih')+'/data/'
H=json.load(open(M+'hafs.json')); A=[(x['s'],x['a'],x['u']) for x in H['ayat']]; NA=len(A); GI={(s,a):i for i,(s,a,_) in enumerate(A)}
AB='بتثجحخدذرزسشصضطظعغفقكلمنهوي'; CI=np.zeros(0x10000,np.int64); 
for i,c in enumerate(AB): CI[ord(c)]=i+1
for c,d in (('ى','ي'),('ئ','ي'),('ؤ','و'),('ة','ه'),('ی','ي'),('ک','ك'),('ہ','ه'),('ھ','ه')): CI[ord(c)]=AB.index(d)+1
K=9; KR=13
RM=np.zeros(28,np.int64)   # dotless shapes
for g,cs in enumerate(['بتثني','جحخ','دذ','رز','سش','صض','طظ','عغ','فق','ك','ل','م','ه','و'],1):
    for c in cs: RM[AB.index(c)+1]=g
def enc(t):
    b=np.frombuffer(t.encode('utf-16-le','surrogatepass'),np.uint16); c=CI[b]; p=np.nonzero(c)[0]; return c[p],p
def km(c,k,bits):
    n=len(c)-k+1
    if n<=0: return np.zeros(0,np.int64)
    x=np.zeros(n,np.int64)
    for i in range(k): x=(x<<bits)|c[i:i+n]
    return x
QT=[]; qa=[]; 
for i,(s,a,u) in enumerate(A):
    c,_=enc(u); QT.append(c); qa+= [i]*len(c)
Q=np.concatenate(QT); qa=np.array(qa); qs=np.searchsorted(qa,np.arange(NA+1))
def ix(c,k,bits,mx):
    x=km(c,k,bits); o=np.argsort(x,kind='stable'); return x[o],o,mx
IX=[(K,5,None)+ix(Q,K,5,40),(KR,4,RM)+ix(RM[Q],KR,4,40)]
def anchors(c):
    T=[];U=[]
    for k,b,m,xs,o,mx in IX:
        x=km(c if m is None else m[c],k,b); l=np.searchsorted(xs,x); r=np.searchsorted(xs,x,'right'); n=r-l; w=np.nonzero((n>0)&(n<=mx))[0]
        if not len(w): continue
        nn=n[w]; t=np.repeat(w,nn); off=np.arange(nn.sum())-np.repeat(np.cumsum(nn)-nn,nn); T.append(t); U.append(o[np.repeat(l[w],nn)+off])
    if not T: return np.zeros((0,3),int)
    t=np.concatenate(T); q=np.concatenate(U); ks=np.concatenate([np.full(len(x),IX[i][0]) for i,x in enumerate(T)]) if len(T)==2 else np.full(len(t),K)
    d=q-t; o=np.lexsort((t,d)); t=t[o]; d=d[o]; ks=ks[o]
    br=np.ones(len(t),bool); br[1:]=(d[1:]!=d[:-1])|(t[1:]-t[:-1]>ks[:-1]); st=np.nonzero(br)[0]; en=np.r_[st[1:],len(t)]-1
    R=np.stack([t[st],t[st]+d[st],t[en]-t[st]+ks[en]],1); return R[np.argsort(R[:,0],kind='stable')]
def segs(R):
    op=[]; out=[]
    for t,q,l in R.tolist():
        best=None; keep=[]
        for s in op:
            if t-s[2]>70: out.append(s); continue
            keep.append(s)
            dt=t-s[2]; dq=q-s[3]
            if dq>=-4 and dt>=-4 and abs(dq-dt)<=10+0.25*max(dt,0) and dq<=90 and (best is None or s[4]>best[4]): best=s
        op=keep
        if best: 
            g=min(l,max(0,min(t+l-best[2],q+l-best[3]))); best[2]=max(best[2],t+l); best[3]=max(best[3],q+l); best[4]+=g
        else: op.append([t,q,t+l,q+l,l])
    out+=op; out.sort(); return out
def chain(S,jump=45):
    # the path through the segments that keeps the mushaf's order, with small steps back (a group of ayat, then its words)
    n=len(S)
    if not n: return []
    a0=[int(qa[min(s[1],len(qa)-1)]) for s in S]; a1=[int(qa[min(s[3]-1,len(qa)-1)]) for s in S]; sc=[0]*n; pr=[-1]*n
    gb=[]   # best ending anywhere: (score, idx)
    best=(-1e9,-1); W=collections.deque()
    for i,s in enumerate(S):
        w=min(s[4],60)-6
        v=w; p=-1
        if best[1]>=0 and best[0]-jump+w>v and S[best[1]][2]<=s[0]+6: v=best[0]-jump+w; p=best[1]
        for j in reversed(W):
            sj=S[j]
            if sj[2]>s[0]+6: continue
            d=a0[i]-a1[j]; dt=s[0]-sj[2]
            if d>=0: c=0 if d<=1 else min(jump,2+d*1.2) if dt<4000 else min(jump,2+d*0.5)
            else: c=min(jump,3-d*0.9) if d>=-45 else jump
            x=sc[j]+w-c
            if x>v: v=x; p=j
        sc[i]=v; pr[i]=p; W.append(i)
        if len(W)>160: 
            j=W.popleft()
            if sc[j]>best[0]: best=(sc[j],j)
    i=max(range(n),key=lambda k:sc[k]); P=[]
    while i>=0: P.append(i); i=pr[i]
    P.reverse(); return [S[i]+[a0[i],a1[i]] for i in P]
def load(f):
    d=json.load(lzma.open(f)) if f.endswith('.xz') else json.load(open(f)); C=[];LN=[];n=0   # LN: (char start, leaf, line box)
    for pg,(w,h,L) in enumerate(d['p']):
        for x0,y0,x1,y1,t in L:
            c,_=enc(t)
            if not len(c): continue
            LN.append((n,pg,x0,min(y0,y1),x1,max(y0,y1),w,h)); C.append(c); n+=len(c)
    return d,(np.concatenate(C) if C else np.zeros(0,int)),LN
def run(f):
    d,c,LN=load(f); P=chain(segs(anchors(c))); return d,c,LN,P
if __name__=='__main__':
    import time
    V={v['k']:v for v in json.load(open(os.path.expanduser('~/rb/vols.json')))}
    for f in sys.argv[1:]:
        t=time.time(); d,c,LN,P=run(f); cov=set()
        for s in P:
            for a in range(s[5],s[6]+1): cov.add(a)
        if cov: lo,hi=sorted(cov)[len(cov)//50],sorted(cov)[-1-len(cov)//50]
        else: lo=hi=0
        v=V[d['k']]; print(d['k'],v['c'],len(c),'segs',len(P),'from %d:%d to %d:%d'%(A[lo][:2]+A[hi][:2]),'cover',len([x for x in cov if lo<=x<=hi]),'/',hi-lo+1,round(time.time()-t,1),v['title'][:45])
