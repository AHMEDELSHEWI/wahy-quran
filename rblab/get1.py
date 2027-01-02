# sample: first 400 chars of text in the middle of volumes
import json,urllib.request,urllib.parse,concurrent.futures as F
V=json.load(open('rblab/abb.json'))
def one(v):
    u='https://archive.org/download/'+v[0]+'/'+urllib.parse.quote(v[1]+'_djvu.txt')
    try: b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read().decode('utf8','replace')
    except Exception as e: return [v,str(e),0]
    n=sum('\u0621'<=c<='\u064a' for c in b); return [v,b[len(b)//2:len(b)//2+500],round(n/max(1,len(b)),2),len(b)]
with F.ThreadPoolExecutor(10) as ex: json.dump(list(ex.map(one,V)),open('out/abb.json','w'),ensure_ascii=False)
