import sys,json,urllib.request,urllib.parse,time,os
j=sys.argv[1]; B='https://faqieh.com/api/v1'
def get(u,raw=False):
    for i in range(5):
        try:
            r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (research client)','Accept':'*/*'}); d=urllib.request.urlopen(r,timeout=60).read(); return d if raw else json.loads(d)
        except urllib.error.HTTPError as e:
            print(e.code,u,e.read()[:200])
            if e.code==429: time.sleep(61); continue
            if e.code in(404,403,422): return None
            time.sleep(5)
        except Exception as e: print(e,u); time.sleep(5)
def pages(path,**k):
    out=[];p=1
    while True:
        d=get(B+path+'?'+urllib.parse.urlencode({**k,'page':p,'per_page':100}))
        if not d: break
        if p==1: json.dump(d,open('out/first'+path.replace('/','_')+'.json','w'),ensure_ascii=False)
        L=d.get('data') or []; out+=L
        if len(L)==0 or p>=((d.get('meta') or d.get('pagination') or {}).get('total_pages') or (999 if len(L) else 0)): break
        p+=1
    return out
if j=='list':
    S=[]
    for q in ['السامرائي','فاضل']: S+=pages('/speakers',q=q)
    json.dump(S,open('out/speakers.json','w'),ensure_ascii=False); print(json.dumps(S,ensure_ascii=False)[:3000])
    P=pages('/playlists',speaker_id=157); json.dump(P,open('out/pl157.json','w'),ensure_ascii=False); print(len(P))
if j in('m150','m157'):
    s=j[1:]
    P=pages('/playlists',speaker_id=s); json.dump(P,open('out/pl.json','w'),ensure_ascii=False)
    M=pages('/media',speaker_id=s,embed='playlists'); json.dump(M,open('out/media.json','w'),ensure_ascii=False); print(len(P),len(M)); print(json.dumps(M[:1],ensure_ascii=False))
def trans(ids):
    # reads each transcript page by page within the site's own allowance (60 reads a minute)
    done=0
    for i in ids:
        cues=[];p=1
        while True:
            t=time.time(); d=get(f'{B}/media/{i}/transcripts/ar?page={p}&per_page=100')
            time.sleep(max(0,1.1-(time.time()-t)))
            if not d: break
            if done==0 and p==1: print(json.dumps(d,ensure_ascii=False)[:900])
            x=d.get('data'); L=x if isinstance(x,list) else (x or {}).get('segments') or d.get('cues') or []
            cues+=L; pg=d.get('meta') or d.get('pagination') or {}
            tot=pg.get('total_pages') or pg.get('pages') or pg.get('last')
            if not L or (tot and p>=tot) or (not tot and len(L)<100): break
            p+=1
        if cues: json.dump(cues,open(f'out/t{i}.json','w'),ensure_ascii=False)
        done+=1
        if done%50==0: print(done,flush=True)
if j=='tf': trans(json.load(open('tdb-lab/f_ids.json')))
if j=='tf1': trans(json.load(open('tdb-lab/f_ids.json'))[:3])
if j=='arc':
    out={}
    for q in ['السامرائي AND (فاضل)','"أسئلة بيانية"','"بلاغة الكلمة"','"التعبير القرآني"','"على طريق التفسير البياني"','"لمسات بيانية"','"من أسرار البيان القرآني"','"قبسات من البيان القرآني"','"مراعاة المقام"','"معاني النحو"','"معاني الأبنية"','"الجملة العربية والمعنى"','فاضل سليمان']:
        d=get('https://archive.org/advancedsearch.php?'+urllib.parse.urlencode({'q':q,'fl[]':['identifier','title','creator','mediatype','downloads'],'rows':150,'output':'json'},doseq=True))
        for x in (d or {}).get('response',{}).get('docs',[]): out[x['identifier']]=x
    json.dump(out,open('out/arc.json','w'),ensure_ascii=False); print(len(out))
    for x in out.values(): print(x.get('mediatype'),x['identifier'],'|',str(x.get('title'))[:90],'|',str(x.get('creator'))[:40])
if j=='meta':
    for i in 'blagtkftg 20191024_20191024_1133 Fadel.Quran.Eloquence bensaoud_gmail_20170808 asila1 aselabayania 20191022_20191022_2233 moamenquraish_gmail_1_20150926 moamenquraish_gmail_2_20150926 2_20220616_20220616_1026 iqraaEBook34 attabeer-aqraany 20211028_20211028_1359 hmmt00386 20211220_20211220_1539 20220816_20220816_1706 20240609_20240609_1033 lmsatbyaniah drfassamirraay-lamasat moharram1965_gmail_4 20231116_20231116_1547 LamasatBayania'.split():
        d=get('https://archive.org/metadata/'+i) or {}
        print('##',i,(d.get('metadata') or {}).get('title'))
        for f in d.get('files',[]):
            if f['name'].endswith(('.pdf','_djvu.txt','_hocr_searchtext.txt.gz','.doc','.docx')): print('   ',f['name'],f.get('size'),f.get('format'))
            if f['name'].endswith('_djvu.txt'):
                t=get('https://archive.org/download/'+i+'/'+urllib.parse.quote(f['name']),True)
                if t: open('out/'+i+'__'+f['name'].replace('/','_')[:80],'wb').write(t); print('      txt sample:',t.decode('utf8','replace')[20000:20400].replace('\n',' '))
if j=='sham':
    for i in ['tahirkhan576-8312','tahirkhan576-9589','tahirkhan576-1445','tahirkhan576-9097','5523Word','0232Htm','0233Word_201811']:
        d=get('https://archive.org/metadata/'+i) or {}
        print('##',i,(d.get('metadata') or {}).get('title'))
        for f in d.get('files',[]):
            print('   ',f['name'],f.get('size'),f.get('format'))
            if int(f.get('size') or 0)<9e6 and f['name'].lower().endswith(('.txt','.htm','.html','.doc','.docx','.epub','.zip','.rar')):
                t=get('https://archive.org/download/'+i+'/'+urllib.parse.quote(f['name']),True)
                if t: open('out/'+i+'__'+f['name'].replace('/','_')[-60:],'wb').write(t)
if j=='bk':
    import re
    from xml.etree import ElementTree as ET
    W=[('balagha','bensaoud_gmail_20170808',None),('asila1','20191022_20191022_2233','ج 2'),('asila2','asila1','asila1'),('asrar','20231116_20231116_1547',None),('tariq','moharram1965_gmail_4',None),('lamsat','drfassamirraay-lamasat',None),('tabir','iqraaEBook34',None)]
    for n,i,no in W:
        d=get('https://archive.org/metadata/'+i) or {}
        for f in d.get('files',[]):
            if not f['name'].endswith('_djvu.xml'): continue
            if no and no in f['name']: continue
            if n=='asrar' and 'أسرار' not in f['name']: continue
            if n=='tariq' and 'طريق' not in f['name']: continue
            t=get('https://archive.org/download/'+i+'/'+urllib.parse.quote(f['name']),True)
            if not t: continue
            P=[]
            for o in ET.fromstring(t).iter('OBJECT'):
                P.append('\n'.join(' '.join((w.text or '') for w in l.iter('WORD')) for l in o.iter('LINE')))
            k=len([x for x in os.listdir('out') if x.startswith(n)])
            json.dump({'item':i,'file':f['name'],'pages':P},open(f'out/{n}_{k}.json','w'),ensure_ascii=False); print(n,i,f['name'],len(P),sum(map(len,P)))
if j=='doc':
    d=get('https://archive.org/metadata/LamasatBayania'); os.makedirs('/tmp/d',exist_ok=True)
    os.system('sudo apt-get install -y -q antiword >/dev/null 2>&1; which antiword soffice pandoc')
    for f in d['files']:
        if f['name'].endswith(('.doc','.docx')) and '/' not in f['name']:
            t=get('https://archive.org/download/LamasatBayania/'+urllib.parse.quote(f['name']),True); p='/tmp/d/'+f['name'].replace(' ','_'); open(p,'wb').write(t)
            o='out/'+f['name'].replace(' ','_')+'.txt'
            if p.endswith('.doc'): os.system(f'antiword -w 0 -m UTF-8.txt "{p}" > "{o}" 2>/tmp/e')
            else: os.system(f'pandoc -t plain --wrap=none "{p}" -o "{o}" || (cd /tmp/d && soffice --headless --convert-to txt:Text:UTF8 "{p}" --outdir /tmp/x >/dev/null 2>&1)')
            print(f['name'],os.path.getsize(o) if os.path.exists(o) else None)
if j in('tf2','tf3'):
    for i,l in json.load(open('tdb-lab/f'+j[2]+'.json')):
        cues=[];p=1
        while True:
            d=get(f'{B}/media/{i}/transcripts/{l}?page={p}&per_page=100'); time.sleep(1.1)
            if not d: break
            L=(d.get('data') or {}).get('segments') or []; cues+=L
            if len(L)<100: break
            p+=1
        if cues: json.dump(cues,open(f'out/t{i}.json','w'),ensure_ascii=False)
        else: print('none',i,l,str(d)[:200])
if j=='docx':
    import zipfile,io,re
    d=get('https://archive.org/metadata/LamasatBayania')
    for f in d['files']:
        if f['name'].endswith('.docx') and '/' not in f['name']:
            t=get('https://archive.org/download/LamasatBayania/'+urllib.parse.quote(f['name']),True)
            x=zipfile.ZipFile(io.BytesIO(t)).read('word/document.xml').decode()
            x=re.sub(r'</w:p>','\n',x); x=re.sub(r'<w:tab/>',' ',x); x=re.sub(r'<[^>]+>','',x); import html; x=html.unescape(x)
            open('out/'+f['name'].replace(' ','_')+'.txt','w').write(x); print(f['name'],len(x))
