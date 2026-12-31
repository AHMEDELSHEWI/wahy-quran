# small.py V V ...: every page of the volumes as a small black-and-white picture (620 points wide), to measure the pages by
import subprocess,sys,urllib.parse,os,glob,concurrent.futures as F
from PIL import Image
def sh(a): return subprocess.run(a,capture_output=True)
Z={l.split('|')[0]:l.rstrip('\n').split('|') for l in open('adlab/chosen.txt')}
def vol(v):
    _,i,stem,_=Z[v]; p='/tmp/%s.pdf'%v; u='https://archive.org/download/'+i+'/'+urllib.parse.quote(stem)+'.pdf'
    for t in range(6):
        sh(['curl','-sL','--speed-limit','20000','--speed-time','20','-m','500','-o',p,u])
        r=sh(['pdfinfo',p]).stdout.decode(errors='replace')
        if 'Pages:' in r: break
    n=int(r.split('Pages:')[1].split()[0]); d='/tmp/s%s'%v; os.makedirs(d,exist_ok=True); os.makedirs('out/'+v,exist_ok=True)
    def part(k):
        subprocess.run(['pdftoppm','-gray','-cropbox','-f',str(k),'-l',str(min(n,k+19)),'-scale-to-x','620','-scale-to-y','-1',p,d+'/x'],capture_output=True)
        for f in glob.glob(d+'/x-*.pgm'):
            m=int(f.split('-')[-1][:-4])
            if k<=m<=k+19: Image.open(f).point(lambda x:255 if x>165 else 0).convert('1',dither=0).save('out/%s/%04d.png'%(v,m-1),optimize=True); os.remove(f)
    with F.ThreadPoolExecutor(4) as ex: list(ex.map(part,range(1,n+1,20)))
    print(v,n,len(os.listdir('out/'+v)),flush=True)
for v in sys.argv[1:]: vol(v)
