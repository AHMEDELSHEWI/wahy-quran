import json,urllib.request,urllib.parse,concurrent.futures as F,re,subprocess,os
UA={'User-Agent':'Mozilla/5.0'}
def J(u):
    for t in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception as e: er=e
    return {}
ids=['46-50-26','231Pdf','047Pdf','00013_201807','menhagmuslim-book-18705-0e852aad05eb','169Pdf']
M={i:J('https://archive.org/metadata/'+i) for i in ids}
for i,m in M.items():
    print('##',i,str(m.get('metadata',{}).get('description'))[:300].replace('\n',' '))
    for f in m.get('files',[]):
        if re.search(r'\.(pdf|zip|rar)$',f['name']) and '_text' not in f['name']: print('  ',f['name'],round(int(f.get('size') or 0)/1e6,1))
json.dump(M,open('out/m2.json','w'),ensure_ascii=False)
import sys
for l in open('adlab/site.txt'):
    l=l.strip()
    try:
        r=urllib.request.urlopen(urllib.request.Request(l,method='HEAD',headers=UA),timeout=60); print('SITE',round(int(r.headers.get('Content-Length') or 0)/1e6,1),r.headers.get('Access-Control-Allow-Origin'),r.headers.get('Accept-Ranges'),r.headers.get('X-Frame-Options'),urllib.parse.unquote(l.split('/')[-1]))
    except Exception as e: print('SITE',e,urllib.parse.unquote(l.split('/')[-1]))
