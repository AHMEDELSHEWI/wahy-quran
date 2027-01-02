# m6.py SHARD N: al-Ma'sarawi's tajwid mushaf (K 6): its numbered notes, their printed words found again on the page itself -> where each note begins and which ayah mark its word comes before
import cv2,numpy as np,os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__)); T=np.load(HERE+'/m6t.npz'); bl=lambda a,s=1.6:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def ring(R):
    n=int(R*1.35)+2; y,x=np.mgrid[-n:n+1,-n:n+1]; r=np.hypot(x,y); a=((r<R*.96)&(r>R*.70)).astype(np.float32); o=((r>R*1.08)&(r<R*1.3)).astype(np.float32); return a/a.sum()-o/o.sum()
def disks(b,R0):   # solid discs with a light number, by their ring
    best=None
    for R in (R0*.94,R0,R0*1.06):
        s=cv2.filter2D(b.astype(np.float32),-1,ring(R)); best=s if best is None else np.maximum(best,s)
    d=int(R0); m=(best>.70)&(best>=cv2.dilate(best,np.ones((d,d),np.uint8))-1e-6); ys,xs=np.where(m); return [(int(x),int(y),float(best[y,x])) for x,y in zip(xs,ys)]
def inner(im):   # the white page inside its frame
    w=(im.min(2)>222).astype(np.uint8); w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,np.ones((61,61),np.uint8)); w=cv2.morphologyEx(w,cv2.MORPH_OPEN,np.ones((61,61),np.uint8)); k,lb,s,c=cv2.connectedComponentsWithStats(w); j=1+int(np.argmax(s[1:,4])); return [int(v) for v in s[j][:4]]
def ncc(A,t):   # matched only where there is ink enough: a blank place matches anything
    R=cv2.matchTemplate(A,t,cv2.TM_CCOEFF_NORMED); h,w=t.shape; m=cv2.boxFilter(A,-1,(w,h),anchor=(0,0),borderType=cv2.BORDER_CONSTANT)[:R.shape[0],:R.shape[1]]; R[m<.45*t.mean()]=0; return R
def dedup(L,d):
    o=[]
    for x in sorted(L,key=lambda x:-x[2]):
        if all(abs(x[0]-y[0])>d or abs(x[1]-y[1])>d for y in o): o.append(x)
    return o
def peaks(S,thr,dx,dy):
    m=(S>thr)&(S>=cv2.dilate(S,np.ones((dy,dx),np.uint8))-1e-6); ys,xs=np.where(m); return [(int(x),int(y),float(S[y,x])) for x,y in zip(xs,ys)]
def page(im):
    H,W=im.shape[:2]; fx=W/2779; x0,y0,w,h=inner(im); x1,y1=x0+w,y0+h
    dn=(im.max(2)<120).astype(np.uint8); dp=(im.min(2)<130).astype(np.uint8); P=dp[y0:y1,x0:x1]*255.
    md=cv2.resize((T['md']>0).astype(np.float32),None,fx=fx,fy=fx); BP=bl(P); S=ncc(BP,bl(md*255.)); M=dedup(peaks(S,float(os.environ.get('MT','.55')),int(50*fx),int(60*fx)),40*fx); mw,mh=md.shape[1],md.shape[0]; M=[(x+mw/2,y+mh/2,s) for x,y,s in M]
    D=[d for d in dedup(disks(dn,W*.00665),16*fx) if not (x0-70*fx<d[0]<x1+70*fx and d[1]<y1+14*fx) and d[1]<.886*H]
    rows=[]
    for d in sorted(D,key=lambda d:d[1]):
        if rows and d[1]-rows[-1][-1][1]<30*fx: rows[-1].append(d)
        else: rows.append([d])
    D=[d for r in rows for d in sorted(r,key=lambda d:-d[0])]
    N=dn*255.; op=bl(cv2.resize(T['op'].astype(np.float32),None,fx=fx,fy=fx),1); cl=bl(cv2.resize(T['cl'].astype(np.float32),None,fx=fx,fy=fx),1); I=[]
    lh=h/15.
    for x,y,s in D:
        a=N[max(0,int(y-46*fx)):int(y+46*fx),max(0,int(x-720*fx)):int(x-22*fx)]; A=bl(a,1); w_=a.shape[1]
        if w_<60*fx: I.append([x,y,round(s,2),None,[]]); continue
        so=ncc(A,op).max(0); sc=ncc(A,cl).max(0); z=so.copy(); z[:max(0,int(w_-130*fx))]=-1; io=int(z.argmax()); C=[i for i in range(1,max(1,io-int(12*fx))) if sc[i]>.8 and sc[i]==sc[max(0,i-9):i+10].max()]
        ic=max(C)+cl.shape[1] if C else 0   # no closing bracket: the words run on to the next line
        q=a[:,ic:io]; ok=float(so[io]); ys,xs=np.where(q>0)
        if len(ys)<40: I.append([x,y,round(s,2),round(ok,2),[]]); continue
        cy=(46*fx if y>=46*fx else y)-ys.min(); q=q[ys.min():ys.max()+1,xs.min():xs.max()+1]; c=[]
        for sc_ in (1.16,1.24,1.32,1.40,1.48):
            t=bl(cv2.copyMakeBorder(cv2.resize(q.astype(np.float32),None,fx=sc_,fy=sc_),4,4,4,4,cv2.BORDER_CONSTANT,value=0))
            if t.shape[0]>=P.shape[0] or t.shape[1]>=P.shape[1]: continue
            R=ncc(BP,t)
            for px,py,v in peaks(R,.33,int(30*fx),int(50*fx)): c.append((px+t.shape[1],py+4+cy*sc_,v,px))   # right edge, middle
        c.sort(key=lambda u:-u[2]); k=[]
        for u in c:
            if not any(abs(u[0]-v[0])<26*fx and abs(u[1]-v[1])<40*fx for v in k): k.append(u)
            if len(k)>=12: break
        I.append([x,y,round(s,2),round(ok,2),[[round(u[0]),round(u[1]),round(u[2],3),round(u[3])] for u in k],q.shape[1]])
    return dict(w=W,h=H,f=[x0,y0,x1,y1],M=[[round(a),round(b),round(s,2)] for a,b,s in M],I=I)
if __name__=='__main__':
    import subprocess,urllib.parse,concurrent.futures as F
    q_=urllib.parse.quote; sh,n=int(sys.argv[1]),int(sys.argv[2]); OFF=json.load(open(HERE+'/mushafs_off.json')); it,st=json.load(open(HERE+'/mus.json'))[6]; nm=st.split('/')[-1]
    def leaf(p):
        m=OFF[it]
        if isinstance(m,int): return p+m
        o=None
        for f,v in m:
            if f<=p: o=v
        return None if o is None else p+o
    def one(p):
        l=leaf(p)
        if l is None: return p,None
        for t in range(5):
            r=subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120','https://archive.org/download/'+it+'/'+q_(st)+q_('_jp2.zip')+'/'+q_('%s_jp2/%s_%04d.jp2'%(nm,nm,l),safe='')+'&ext=jpg&reduce=1'],capture_output=True).stdout
            if r[-2:]==b'\xff\xd9': break
        im=cv2.imdecode(np.frombuffer(r,np.uint8),1)
        if im is None: return p,None
        try: return p,page(im)
        except Exception as e: return p,{'e':repr(e)}
    os.makedirs('out',exist_ok=True)
    with F.ThreadPoolExecutor(4) as ex: R=dict(ex.map(one,[int(x) for x in os.environ['PG'].split(',')][sh::n] if os.environ.get('PG') else range(1+sh,605,n)))
    json.dump(R,open('out/m6_%s%d.json'%('x' if os.environ.get('PG') else '',sh),'w')); print(len(R),'none',[p for p in R if not R[p]],'err',[(p,R[p]['e']) for p in R if R[p] and 'e' in R[p]][:5])
