import json,urllib.request,urllib.parse,concurrent.futures as F,sys
def J(u):
    for t in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60))
        except Exception as e: er=e
    print('fail',u[:120],er); return {}
Q=['العدوي AND (التسهيل OR تفسير)','"التسهيل لتأويل التنزيل"','"تفسير الربانيين"','creator:(مصطفى العدوي)','title:(مصطفى العدوي)','identifier:tt* AND (العدوي)','title:(التسهيل لتأويل)']
H={}
for q in Q:
    for p in (1,2,3):
        r=J('https://archive.org/advancedsearch.php?q='+urllib.parse.quote(q)+'&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=date&fl[]=publicdate&fl[]=uploader&fl[]=item_size&fl[]=downloads&rows=300&page=%d&output=json'%p)
        D=r.get('response',{}).get('docs',[])
        for d in D: H[d['identifier']]=d
        if len(D)<300: break
W=json.load(open('musahhih/data/waqf.json'))['b']
ids=[]
for b in W:
    if 'العدوي' in (b[3] or '') and b[3]=='مصطفى العدوي':
        ids.append(b[1])
        if len(b)>8: ids+= [x[0] for x in b[8][1]]
import re
ids+= [k for k,d in H.items() if re.search('التسهيل|الربانيين|تفسير|سورة',str(d.get('title')))and re.search('العدو',str(d.get('title'))+str(d.get('creator')))] + [k for k in H if k.startswith('tt') or k.startswith('FPtt')]+['elbaqraal3emran','trAmma_201607']
ids=list(dict.fromkeys(ids))
with F.ThreadPoolExecutor(8) as ex: M=dict(zip(ids,ex.map(lambda i:J('https://archive.org/metadata/'+i),ids)))
json.dump(H,open('out/search.json','w'),ensure_ascii=False); 
for m in M.values():
    m['files']=[{k:f.get(k) for k in('name','format','size','source','original')} for f in m.get('files',[]) if not re.search(r'thumb|torrent|_meta|cloth|\.gif',f['name'])][:400]
json.dump(M,open('out/meta.json','w'),ensure_ascii=False); print('hits',len(H),'items',len(M))
