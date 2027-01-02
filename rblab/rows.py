# rows.py: from the chain to what the book says of each ayah: [ayah, last ayah, leaf, y, end leaf, end y, strength]
import sys,os,json,bisect,collections
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import al
from al import A,NA,qs,Q
AL=np.diff(qs)
def events(P):
    E=[]   # (text pos of the ayah's start, ayah, matched, from its beginning?)
    for t0,q0,t1,q1,sc,a0,a1 in P:
        for a in range(a0,a1+1):
            f=max(q0,qs[a]); e=min(q1,qs[a+1]); m=e-f
            if m<4 and not (a0<a<a1): 
                if m<min(6,AL[a]): continue
            t=t0+(f-q0)*(t1-t0)/max(1,q1-q0); miss=f-qs[a]
            if a==a0 and miss>0: t=t-min(miss,60)   # its first words, misread, stand just before
            E.append([max(0,int(t)),a,int(min(m,sc)),miss<12])
    E.sort(); return E
def rows(c,LN,P,dense=None):
    if not P: return [],{}
    n=len(c)
    # the ends: a few stray quotations in a preface or an index
    def trim(P):
        for _ in range(6):
            if len(P)<8: break
            for k in range(1,7):
                if P[k][5]-P[k-1][6]>120 and sum(s[4] for s in P[:k])<250: P=P[k:]; break
            else: break
        for _ in range(6):
            if len(P)<8: break
            for k in range(1,7):
                if P[-k][5]-P[-k-1][6]>120 and sum(s[4] for s in P[-k:])<250: P=P[:-k]; break
            else: break
        return P
    P=trim(P)
    # (an end that stands far from the rest of the book, in few words)
    for _ in range(4):
        n0=len(P)
        for k in range(1,min(13,len(P)//4)):
            if P[k][5]-P[k-1][6]>25 and len({s[5] for s in P[:k]})<7 and (P[k][5]-P[k-1][6])>(P[k-1][6]-P[0][5])*2 and sum(s[4] for s in P[:k])<160: P=P[k:]; break
        for k in range(1,min(13,len(P)//4)):
            if P[-k][5]-P[-k-1][6]>25 and len({s[5] for s in P[-k:]})<7 and (P[-k][5]-P[-k-1][6])>(P[-1][6]-P[-k][5])*2 and sum(s[4] for s in P[-k:])<160: P=P[:-k]; break
        if len(P)==n0: break
    E=events(P)
    if not E: return [],{}
    nx=[E[i+1][0] if i+1<len(E) else min(n,E[i][0]+1500) for i in range(len(E))]
    # the runs of one ayah
    run=[0]*len(E); i=0
    while i<len(E):
        j=i
        while j+1<len(E) and E[j+1][1]==E[i][1]: j+=1
        for k in range(i,j+1): run[k]=nx[j]-E[k][0]
        i=j+1
    W=[min(e[2],50)+(25 if e[3] else 0)+min(90,max(0,run[i]-AL[e[1]])/6) for i,e in enumerate(E)]
    # one start for each ayah, in the book's order and the mushaf's order together
    best=np.zeros(NA+2); arg=np.full(NA+2,-1); pr=[-1]*len(E); sc=[0]*len(E)
    # Fenwick for prefix maxima
    F=[(0,-1)]*(NA+2)
    def q_(i):
        r=(0,-1); i+=1
        while i>0: r=max(r,F[i]); i-=i&-i
        return r
    def u_(i,v):
        i+=1
        while i<NA+2: 
            if v>F[i]: F[i]=v
            i+=i&-i
    for i,e in enumerate(E):
        b,p=q_(e[1]-1); sc[i]=b+W[i]; pr[i]=p; u_(e[1],(sc[i],i))
    i=max(range(len(E)),key=lambda k:sc[k]); S=[]
    while i>=0: S.append(i); i=pr[i]
    S=[E[i] for i in reversed(S)]
    # the ends that stand far from the rest of the book: a preface, an index, a stray quotation
    g=sorted(S[i+1][1]-S[i][1] for i in range(len(S)-1)) or [1]; thr=max(40,12*g[len(g)//2])
    for _ in range(8):
        k=next((i+1 for i in range(min(len(S)-1,6)) if S[i+1][1]-S[i][1]>thr),0)
        if k and len(S)-k>=4: S=S[k:]; continue
        k=next((i+1 for i in range(min(len(S)-1,6)) if S[-1-i][1]-S[-2-i][1]>thr),0)
        if k and len(S)-k>=4: S=S[:-k]; continue
        break
    lv=len({l[1] for l in LN})
    if len(S)<max(1,lv*.03) : return [],{}
    cov={e[1] for e in E}; lo,hi=S[0][1],S[-1][1]; dn=len([a for a in cov if lo<=a<=hi])/(hi-lo+1)
    if dense is None: dense=dn>.45
    starts=[l[0] for l in LN]; ln=lambda t: max(0,bisect.bisect_right(starts,t)-1)
    R=[]; k=0
    while k<len(S):
        j=k; t,a,m,f=S[k]; M=m
        # (an ayah only quoted, its words told after the ones that follow: one passage)
        while j+1<len(S) and S[j+1][0]-S[j][0]<AL[S[j][1]]*1.25+14 and S[j+1][1]-S[j][1]<=(4 if dense else 1) and S[j+1][1]<=a+40 and A[S[j+1][1]][0]==A[a][0]: j+=1; M+=S[j][2]
        b=S[j][1]; e=S[j+1][0] if j+1<len(S) else None; nb=S[j+1][1] if j+1<len(S) else None
        if dense and nb is not None and nb-b-1<=10:
            z=nb-1
            while A[z][0]!=A[a][0]: z-=1
            b=max(b,z)
        R.append([a,b,t,e,M]); k=j+1
    out=[]
    for a,b,t,e,M in R:
        i=ln(t); l0=LN[i][1]; y0=LN[i][3]
        if e is None: 
            j=len(LN)-1
            while j>i and LN[j][1]>l0+1: j-=1
            l1,y1=LN[j][1],LN[j][5]
        else:
            j=ln(e)
            if j<=i: j=i+1 if i+1<len(LN) else i
            y=LN[j][3]; l1=LN[j][1]; j-=1; 
            if LN[j][1]==l1 and j>=i: y1=max((y+LN[j][5])//2 if LN[j][5]<y+40 else y,LN[j][3]+10)
            else: l1,y1=LN[j][1],LN[j][5]
        cap=12 if dense else 5
        if l1-l0>cap: l1=l0+cap; y1=LN[0][7]
        out.append([a,b,l0,y0,l1,int(y1),int(M)])
    return out,{'dens':round(dn,2),'lo':lo,'hi':hi,'rows':len(out),'ay':sum(r[1]-r[0]+1 for r in out),'dense':bool(dense)}
if __name__=='__main__':
    for f in sys.argv[1:]:
        d,c,LN,P=al.run(f); R,I=rows(c,LN,P)
        if not I: print(d["k"],"none"); continue
        I['lo']=A[I['lo']][:2];I['hi']=A[I['hi']][:2]; print(d['k'],d['i'],I)
        if len(sys.argv)==2:
            for r in R[len(R)//2:len(R)//2+40]: print(A[r[0]][:2],A[r[1]][1],r[2:])
