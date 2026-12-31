# a born-digital volume: every line as runs of one font, with its place (the ayat stand in the Complex's page fonts, so font + code = the word itself)
import subprocess,sys,re,json,gzip,urllib.parse,html,concurrent.futures as F
def vol(z):
    i,stem=z; u=stem if i=='site' else 'https://archive.org/download/'+i+'/'+urllib.parse.quote(stem)+'.pdf'; k=re.sub(r'\W','_',i+'__'+(urllib.parse.unquote(stem.split('/')[-1])))[-60:]
    p='/tmp/'+k+'.pdf'; subprocess.run(['curl','-sL','--retry','5','--retry-all-errors','--speed-limit','20000','--speed-time','20','-m','400','-o',p,u])
    r=subprocess.Popen(['mutool','draw','-q','-F','stext',p],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,errors='replace')
    P=[]; L=None; R=None
    for s in r.stdout:
        s=s.strip()
        if s.startswith('<page '): w=re.search(r'width="([\d.]+)" height="([\d.]+)"',s); P.append([float(w[1]),float(w[2]),[]])
        elif s.startswith('<line '): b=[round(float(x),1) for x in re.search(r'bbox="([^"]+)"',s)[1].split()]; L=[b,[]]; P[-1][2].append(L)
        elif s.startswith('<font '): m=re.search(r'name="([^"]*)" size="([\d.]+)"',s); R=[m[1],float(m[2]),'',None]; L[1].append(R)
        elif s.startswith('<char '):
            c=html.unescape(re.search(r' c="([^"]*)"',s)[1]); x=float(re.search(r' x="([\d.-]+)"',s)[1]); R[2]+=c; R[3]=x if R[3] is None else R[3]
    gzip.open('out/'+k+'.json.gz','wt').write(json.dumps({'item':i,'stem':stem,'p':P},ensure_ascii=False)); print(k,len(P),flush=True)
Z=[l.rstrip('\n').split('|') for l in open('adlab/'+sys.argv[3])][int(sys.argv[1])::int(sys.argv[2])]
with F.ThreadPoolExecutor(4) as ex: list(ex.map(vol,Z))
