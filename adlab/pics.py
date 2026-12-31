# pics.py LIST: item|stem|leaf|reduce lines -> out/<n>.jpg (gray)
import urllib.request,urllib.parse,sys,subprocess,concurrent.futures as F
def one(a):
    k,l=a; i,s,n,r=l.rstrip('\n').split('|'); n=int(n); q=urllib.parse.quote
    b=s.split('/')[-1]; u='https://archive.org/download/'+i+'/'+q(s+'_jp2.zip')+'/'+q(b+'_jp2/'+b+'_%04d.jp2'%n,safe='')+'&ext=jpg&reduce='+r
    r=subprocess.run(['curl','-sL','--retry','4','--retry-all-errors','-m','120','-o','out/%03d.jpg'%k,u]); print(k,n,r.returncode,flush=True)
with F.ThreadPoolExecutor(6) as ex: list(ex.map(one,enumerate(open(sys.argv[1]))))
