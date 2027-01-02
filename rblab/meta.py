import json,urllib.request,urllib.parse,concurrent.futures as F,sys,re
UA={'User-Agent':'Mozilla/5.0'}
def J(u):
    for t in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception as e: er=e
    print('fail',u[:120],er); return {}
ids=[l.strip() for l in open('rblab/items.txt') if l.strip()]
with F.ThreadPoolExecutor(12) as ex: M=dict(zip(ids,ex.map(lambda i:J('https://archive.org/metadata/'+urllib.parse.quote(i)),ids)))
O={}
for i,m in M.items():
    md=m.get('metadata',{}); O[i]={'d':m.get('dir'),'h':[m.get('d1'),m.get('d2')],'t':md.get('title'),'lang':md.get('language'),'ocr':md.get('ocr'),'ocrl':md.get('ocr_detected_lang'),'ocrp':md.get('ocr_parameters'),'dt':md.get('publicdate'),
      'f':[[f['name'],f.get('format'),int(f.get('size') or 0),f.get('source')] for f in m.get('files',[]) if re.search(r'(\.pdf|_djvu\.(txt|xml)|_hocr_searchtext\.txt\.gz|_chocr\.html\.gz|_jp2\.zip|_page_numbers\.json|_abbyy\.gz|_tif\.zip)$',f['name'])]}
json.dump(O,open('out/meta.json','w'),ensure_ascii=False); print(len(O),sum(1 for x in O.values() if x['f']))
