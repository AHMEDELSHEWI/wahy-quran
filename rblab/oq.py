# oq.py K: every page of a mushaf with notes around it: its frame, then the words of the notes (side, top, foot), read apart from the mushaf's own text
import json,subprocess,urllib.parse,sys,os,csv,io,gzip,concurrent.futures as F
import cv2,numpy as np
sys.path.insert(0,'rblab'); from frame import frame
q=urllib.parse.quote; K=int(sys.argv[1]); M=json.load(open('rblab/mushafs_off.json')); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]
A,B=(int(x) for x in (sys.argv[2:4] or (1,604))); b='https://archive.org/download/'+it+'/'+q(st); os.environ['OMP_THREAD_LIMIT']='1'; os.makedirs('pg',exist_ok=True)
def leaf(p):
    m=M[it]
    if isinstance(m,int): return p+m
    o=None
    for f,v in m:
        if f<=p: o=v
    return None if o is None else p+o
if it=='musshaf_kuweit':   # drawn in the PDF as lines, not pictures: sharp at any size
    subprocess.run(['curl','-sL','--retry','5','-o','/tmp/k.pdf',b+'.pdf'])
def get(p):
    l=leaf(p); f='pg/%d.jpg'%p
    if l is None or l<0: return p,None
    if it=='musshaf_kuweit':
        subprocess.run(['pdftoppm','-f',str(l+1),'-l',str(l+1),'-r','300','-jpeg','-singlefile','/tmp/k.pdf','pg/%d'%p]); im=cv2.imread(f,0); return p,(None if im is None else (im.shape,frame(im)))
    u=b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg'
    for t in range(5):
        subprocess.run(['curl','-sL','--retry','3','--retry-all-errors','-m','120','-o',f,u+('&reduce=1' if t==4 else '&reduce=0')])
        im=cv2.imread(f,0)
        if im is not None: return p,(im.shape,frame(im))
    return p,None
with F.ThreadPoolExecutor(8) as ex: G=dict(ex.map(get,range(A,B+1)))
ok={p:g for p,g in G.items() if g}; print('pages',len(ok),'frames',sum(1 for g in ok.values() if g[1]),flush=True)
med={}
for r in (0,1):
    X=[g[1] for p,g in ok.items() if p%2==r and g[1] and p>2]; med[r]=np.median(np.array(X),0) if X else None
FIX={'musshaf_kuweit':([.57,.045,.975,.512],[.025,.045,.432,.512])}
def fr(p):
    if it in FIX: return FIX[it][p%2]
    f=ok[p][1]; m=med[p%2]
    if m is None: return f
    if f is None or np.abs(np.array(f)-m).max()>.045: return [float(x) for x in m]
    return [float(x) for x in f]
def ocr(im,psm,ox,oy,s):
    if im.shape[0]<40 or im.shape[1]<60: return []
    ok,e=cv2.imencode('.png',im); r=subprocess.run(['tesseract','-','-','-l','ara','--psm',str(psm),'tsv'],input=e.tobytes(),capture_output=True).stdout.decode('utf8','replace'); L={}
    for w in csv.DictReader(io.StringIO(r),delimiter='\t',quoting=csv.QUOTE_NONE):
        if w['level']=='5' and (w['text'] or '').strip(): L.setdefault((w['block_num'],w['par_num'],w['line_num']),[]).append([round(ox+int(w['left'])/s),round(oy+int(w['top'])/s),round(ox+(int(w['left'])+int(w['width']))/s),round(oy+(int(w['top'])+int(w['height']))/s),w['text'],round(float(w['conf']))])
    return list(L.values())
def one(p):
    im=cv2.imread('pg/%d.jpg'%p,0); H,W=im.shape; f=fr(p)
    if f is None: return p,{'w':W,'h':H,'f':None,'z':{}}
    x0,y0,x1,y1=int(f[0]*W),int(f[1]*H),int(f[2]*W),int(f[3]*H); t=max(3800,min(H,5200)); s=t/H; z={}
    def cut(a,b_,c,d): return cv2.resize(im[b_:d,a:c],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA),a,b_
    if x0>W-x1: S=(0,0,x0,min(H,y1+int(.004*H)))
    else: S=(x1,0,W,min(H,y1+int(.004*H)))
    for k,c,psm in (('s',S,4),('t',(x0,0,x1,y0),6),('b',(0,y1,W,H),6)):
        if c[2]-c[0]<.05*W or c[3]-c[1]<.02*H: continue
        i,ox,oy=cut(*c); z[k]=ocr(i,psm,ox,oy,s)
    return p,{'w':W,'h':H,'f':[x0,y0,x1,y1],'z':z}
with F.ThreadPoolExecutor(4) as ex: R=dict(ex.map(one,sorted(ok)))
gzip.open('out/q%d_%d.json.gz'%(K,A),'wt').write(json.dumps({'item':it,'stem':st,'missing':sorted(set(G)-set(ok)),'p':R},ensure_ascii=False,separators=(',',':')))
print('done',len(R),'words',sum(len(l) for r in R.values() for z in r['z'].values() for l in z))
