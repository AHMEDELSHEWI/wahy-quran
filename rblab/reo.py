# reo.py SHARD N LIST: volumes whose archive OCR holds no Arabic, read again from the original PDF; same form as txt.py
import json,lzma,subprocess,urllib.parse,sys,os,csv,io,concurrent.futures as F
import xml.etree.ElementTree as ET
q=urllib.parse.quote; os.environ['OMP_THREAD_LIMIT']='1'
V=json.load(open('rblab/'+sys.argv[3]))[int(sys.argv[1])::int(sys.argv[2])]
def dims(it,st):
    subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','-m','600','-o','/tmp/d.xml','https://archive.org/download/'+q(it)+'/'+q(st+'_djvu.xml')]); D=[]
    for ev,el in ET.iterparse('/tmp/d.xml'):
        if el.tag=='OBJECT': D.append((int(el.get('width')),int(el.get('height')))); el.clear()
    return D
def page(a):
    i,(W,H),pts=a; r=max(72,min(400,int(2700/max(1,pts)*72))); p=subprocess.run(['pdftoppm','-f',str(i+1),'-l',str(i+1),'-r',str(r),'-gray','/tmp/v.pdf'],capture_output=True).stdout
    if not p: return i,[W,H,[]]
    w,h=(int(x) for x in p.split(b'\n',3)[1].split())
    try: t=subprocess.run(['tesseract','-','-','-l','ara','--psm','3','tsv'],input=p,capture_output=True,timeout=90).stdout.decode('utf8','replace')
    except Exception: return i,[W,H,[]]
    L={}
    for x in csv.DictReader(io.StringIO(t),delimiter='\t',quoting=csv.QUOTE_NONE):
        if x['level']=='5' and (x['text'] or '').strip(): L.setdefault((x['block_num'],x['par_num'],x['line_num']),[]).append((int(x['left']),int(x['top']),int(x['width']),int(x['height']),x['text']))
    fx,fy=W/w,H/h
    return i,[W,H,[[round(min(a[0] for a in l)*fx),round(min(a[1] for a in l)*fy),round(max(a[0]+a[2] for a in l)*fx),round(max(a[1]+a[3] for a in l)*fy),' '.join(a[4] for a in l)] for l in L.values()]]
for k,it,st in V:
    try:
        D=dims(it,st); subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','-m','900','-o','/tmp/v.pdf','https://archive.org/download/'+q(it)+'/'+q(st+'.pdf')])
        I=dict(l.split(':',1) for l in subprocess.run(['pdfinfo','/tmp/v.pdf'],capture_output=True).stdout.decode('utf8','replace').splitlines() if ':' in l); n=int(I['Pages']); pts=float(I['Page size'].split()[2])
        if n!=len(D): print('PAGES',k,it,n,len(D),flush=True)
        D=(D+[D[-1]]*n)[:n]
        with F.ThreadPoolExecutor(4) as ex: R=dict(ex.map(page,[(i,D[i],pts) for i in range(n)]))
        P=[R[i] for i in range(n)]; t=''.join(l[4] for p in P for l in p[2]); ar=sum('\u0621'<=c<='\u064a' for c in t)/max(1,len(t))
        lzma.open('out/%d.json.xz'%k,'wt',preset=6).write(json.dumps({'k':k,'i':it,'s':st,'p':P},ensure_ascii=False,separators=(',',':'))); print(k,it,n,len(t),round(ar,2),flush=True)
    except Exception as e: print('FAIL',k,it,repr(e),flush=True)
