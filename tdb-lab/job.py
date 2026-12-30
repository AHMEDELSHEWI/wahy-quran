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
if j=='pic':
    # the scans' places (as data/ia.json keeps them) and strips of page tops and bottoms, to read the printed numbers
    import re,io
    os.system('python3 -m pip install -q --break-system-packages pillow'); import site,importlib; sys.path.append(site.getusersitepackages()); importlib.invalidate_caches(); from PIL import Image,ImageDraw
    BK={'balagha':('bensaoud_gmail_20170808','فاضل السّامرائي - بلاغة الكلمة في التّعبير القُرآني'),'asila1':('20191022_20191022_2233','أسئلة بيانية في القرآن الكريم ، د. فاضل صالح السامرائي'),'asila2':('asila1','asila2'),'asrar':('20231116_20231116_1547','من أسرار البيان القراني فاضل السمرائي'),'tariq1':('moharram1965_gmail_4','على طريق التفسير البياني1 1'),'tariq2':('moharram1965_gmail_4','على طريق التفسير البياني2'),'lamsat':('drfassamirraay-lamasat','1451929611881'),'tabir':('iqraaEBook34','التعبير_القرآني')}
    IDX={}
    for n,(it,st) in BK.items():
        m=get('https://archive.org/metadata/'+it); F={f['name']:f for f in m['files']}
        z=st+'_jp2.zip'; print(n,z in F, [k for k in F if st in k][:20])
        x=get('https://archive.org/download/'+it+'/'+urllib.parse.quote(st+'_djvu.xml'),True).decode('utf8','ignore'); mp=re.findall(r'usemap="([^"]+)"',x); print(n,len(mp),mp[:3],mp[-1:])
        zl=get('https://archive.org/download/'+it+'/'+urllib.parse.quote(z)+'/',True).decode('utf8','ignore'); jp=re.findall(r'>([^<>]+\.jp2)<',zl); print(n,len(jp),jp[:2],jp[-1:])
        pdf=[(k,int(f.get('size',0))) for k,f in F.items() if k.lower().endswith('.pdf') and f.get('source')=='original']
        import html; L=[html.unescape(a) for a in jp]; num=[int(re.search(r'_(\d+)\.jp2$',a).group(1)) for a in L]; print(n,'numbers',num[0],num[-1],len(num)==num[-1]-num[0]+1)
        srv=[h for h in dict.fromkeys([m.get('server'),m.get('d1'),m.get('d2')]) if h]
        IDX[it+'/'+st]={'i':it,'h':srv,'d':m['dir'],'z':z,'s':re.sub(r'\d+\.jp2$','',L[0]),'x':'.jp2','g':[[0,num[0]]],'n':len(L),'w':0,'f':next(([k,s] for k,s in pdf if k[:-4]==st),None)}
        N=len(L); W=[]; 
        for k in ([3,20,37,38,39,40,41,60,94,95,96,97,98,99,100,150,200,250,300] if n=='asrar' else [2,5,12,20,45,int(N*.35),int(N*.5),int(N*.65),int(N*.8),N-12,N-6]):
            if k>=N: continue
            u='https://'+srv[0]+'/view_archive.php?archive='+urllib.parse.quote(m['dir']+'/'+z)+'&file='+urllib.parse.quote(L[k])+'&ext=jpg&reduce=1'
            b=get(u,True)
            if not b: continue
            im=Image.open(io.BytesIO(b)).convert('L'); IDX[it+'/'+st]['w']=max(IDX[it+'/'+st]['w'],im.width*2); im=im.resize((600,int(im.height*600/im.width))); W.append((k,im.crop((0,0,600,int(im.height*.11))),im.crop((0,int(im.height*.89),600,im.height))))
        h=max(a.height for _,a,_ in W)+4; S=Image.new('L',(1300,h*len(W)),255); d=ImageDraw.Draw(S)
        for i,(k,a,c) in enumerate(W): d.text((2,i*h+4),str(k),fill=0); S.paste(a,(50,i*h)); S.paste(c,(680,i*h))
        S.save(f'out/{n}.png')
    json.dump(IDX,open('out/idx.json','w'),ensure_ascii=False,indent=0)
if j=='pic2':
    import io
    from concurrent.futures import ThreadPoolExecutor
    os.system('python3 -m pip install -q --break-system-packages pillow'); import site,importlib; sys.path.append(site.getusersitepackages()); importlib.invalidate_caches(); from PIL import Image,ImageDraw
    I=json.load(open('tdb-lab/idx.json'))
    def strip(key,leaves,boxes,y0,y1,name):
        q=I[key]
        def one(k):
            for h in q['h']:
                b=get('https://'+h+'/view_archive.php?archive='+urllib.parse.quote(q['d']+'/'+q['z'])+'&file='+urllib.parse.quote(q['s']+'%04d.jp2'%k)+'&ext=jpg&reduce=1',True)
                if b:
                    im=Image.open(io.BytesIO(b)).convert('L'); im=im.resize((1200,int(im.height*1200/im.width))); return [im.crop((int(a*1200),int(im.height*y0),int(c*1200),int(im.height*y1))) for a,c in boxes]
        with ThreadPoolExecutor(4) as ex: R=list(ex.map(one,leaves))
        cw=max(sum(x.width for x in r) for r in R if r)+44; ch=max(x.height for r in R if r for x in r)+2; n=80
        for p in range(0,len(R),n):
            S=Image.new('L',(cw*4,ch*20),255); d=ImageDraw.Draw(S)
            for i,r in enumerate(R[p:p+n]):
                x=i//20*cw; y=i%20*ch; d.text((x+2,y+4),str(leaves[p+i]),fill=0); x+=40
                for c in r or []: S.paste(c,(x,y)); x+=c.width
            S.save(f'out/{name}_{p//n}.png')
    k=[x for x in I if 'البياني1 1' in x][0]; strip(k,list(range(3,314)),[(.08,.24),(.76,.92)],.945,.99,'tariq1')
    k=[x for x in I if 'أسرار' in x][0]; strip(k,list(range(20,46))+[198,199,200,201],[(.35,.65)],.9,.96,'asrar')
if j=='stf': trans(json.load(open('tdb-lab/s_ids.json')))
if j=='live':
    import hashlib,glob,re
    B2='https://ahmedelshewi.github.io/wahy-quran/musahhih/'
    for f in ['lughawi.js','data/samarrai.json','data/soliman.json','data/fidaa.json','data/ia.json','tadabbur.js','index.html','sw.js']:
        t=get(B2+f+'?z='+str(time.time()),True); print(f,len(t or b''),hashlib.sha256(t or b'').hexdigest()[:16], (re.findall(rb'shell-v\d+',t or b'') or [b''])[0].decode())
if j=='fdy':
    S=[]
    for q in ['فداء','فداء الدين','يحيى']: S+=pages('/speakers',q=q)
    S={x.get('id'):x for x in S}; json.dump(S,open('out/speakers.json','w'),ensure_ascii=False)
    for x in S.values(): print('SP',json.dumps(x,ensure_ascii=False)[:250])
    A={}
    for q in ['"فداء الدين"','فداء الدين يحيى','"Feda Aldeen"','"fedaa eldin"','"fida aldin yahya"','feda aldeen yahya','creator:(فداء)']:
        d=get('https://archive.org/advancedsearch.php?'+urllib.parse.urlencode({'q':q,'fl[]':['identifier','title','creator','mediatype','date'],'rows':100,'output':'json'},doseq=True))
        for x in (d or {}).get('response',{}).get('docs',[]): A[x['identifier']]=x
    json.dump(A,open('out/arc.json','w'),ensure_ascii=False)
    for x in A.values(): print('ARC',x.get('mediatype'),x['identifier'],'|',str(x.get('title'))[:90],'|',str(x.get('creator'))[:40])
    os.system('python3 -m pip install -q --break-system-packages yt-dlp')
    for n,u in {'v':'https://www.youtube.com/channel/UCwLv1_xiwRHmLOzeLIv7geg/videos','s':'https://www.youtube.com/channel/UCwLv1_xiwRHmLOzeLIv7geg/shorts','l':'https://www.youtube.com/channel/UCwLv1_xiwRHmLOzeLIv7geg/streams','p':'https://www.youtube.com/channel/UCwLv1_xiwRHmLOzeLIv7geg/playlists','a':'https://www.youtube.com/channel/UCbZA6egcRcQjQbKU0ROwycg/videos','p1':'https://www.youtube.com/playlist?list=PLZnr7H7rwesMrF3rb6UfYvp_vawRJkutf','p2':'https://www.youtube.com/playlist?list=PLWB5XVhBIJCY'}.items():
        os.system(f'python3 -m yt_dlp --flat-playlist -J "{u}" > out/yt_{n}.json 2> out/yt_{n}.err')
        try:
            d=json.load(open(f'out/yt_{n}.json')); E=d.get('entries') or []; print('YT',n,d.get('title'),d.get('channel'),len(E),(d.get('description') or '')[:300])
        except Exception as e: print('YT',n,'none',open(f'out/yt_{n}.err').read()[-200:])
if j=='fdt':
    import re,html
    for u in ['https://t.me/s/fedaadeen','https://t.me/s/fedaaadeen','https://t.me/s/feda_adeen','https://t.me/s/fedaaldeen','https://t.me/s/fedaaeldin','https://t.me/s/fedaa_aldeen']:
        try:
            r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}); t=urllib.request.urlopen(r,timeout=40).read().decode('utf8','replace')
            print('TG',u,re.findall(r'<meta property="og:(?:title|description)" content="([^"]*)"',t),len(re.findall('tgme_widget_message_video',t)))
        except Exception as e: print('TG',u,e)
    os.system('python3 -m pip install -q --break-system-packages yt-dlp')
    os.system('python3 -m yt_dlp --flat-playlist -J "https://www.youtube.com/channel/UCMzbNvfJ4osPOxbjI0K5BeA/videos" > out/v.json 2>out/v.err; python3 -m yt_dlp --flat-playlist -J "https://www.youtube.com/channel/UCMzbNvfJ4osPOxbjI0K5BeA/shorts" > out/s.json 2>out/s.err;python3 -m yt_dlp --flat-playlist -J "https://www.youtube.com/channel/UCMzbNvfJ4osPOxbjI0K5BeA/streams" > out/l.json 2>out/l.err')
    for n in 'vsl':
        try: d=json.load(open(f'out/{n}.json')); print(n,d.get('channel'),d.get('channel_follower_count'),len(d['entries']),d.get('description'))
        except Exception as e: print(n,open(f'out/{n}.err').read()[-200:])
    t=get('https://www.youtube.com/channel/UCMzbNvfJ4osPOxbjI0K5BeA/about',True) or b''
    open('out/about.html','wb').write(t); print(set(re.findall(r'"content":"((?:https?://)?[a-z0-9.]+\.[a-z]{2,4}/[^"]{2,60})"',t.decode('utf8','replace'))))
    I=json.load(open('tdb-lab/fd_ids.json'))[:3]
    for i in I: os.system(f'python3 -m yt_dlp --skip-download --write-auto-subs --write-subs --sub-langs "ar.*" --sub-format json3 --write-info-json -o "out/%(id)s" "https://www.youtube.com/watch?v={i}" 2>&1 | tail -4')
if j=='fdg':
    import re,html
    for ch in ['fedaadeen','feda_adeen']:
        out=[];b=''
        while True:
            r=urllib.request.Request(f'https://t.me/s/{ch}'+(f'?before={b}' if b else ''),headers={'User-Agent':'Mozilla/5.0'}); t=urllib.request.urlopen(r,timeout=40).read().decode('utf8','replace')
            if not b: open(f'out/{ch}.html','w').write(t)
            M=re.split(r'<div class="tgme_widget_message_wrap',t)[1:]; new=[]
            for m in M:
                p=re.search(r'data-post="([^"]+)"',m)
                if not p: continue
                tx=re.search(r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>',m,re.S)
                new.append({'p':p[1],'d':(re.search(r'datetime="([^"]+)"',m) or [0,''])[1],'x':html.unescape(re.sub('<[^>]+>','',re.sub('<br ?/?>','\n',tx[1]))) if tx else '','v':re.findall(r'<video[^>]*src="([^"]+)"',m),'big':'VIEW IN TELEGRAM' in m.upper() and 'too big' in m,'dur':re.findall(r'message_video_duration[^>]*>([^<]+)<',m),'doc':re.findall(r'document_title[^>]*>([^<]+)<',m),'fwd':re.findall(r'forwarded_from_name[^>]*>(.*?)</',m),'l':re.findall(r'href="(https?://(?:www\.)?(?:youtu|facebook|fb)[^"]+)"',m)})
            out=new+out
            if not new: break
            n=min(int(x['p'].split('/')[1]) for x in new)
            if n<=1 or str(n)==b: break
            b=str(n); time.sleep(1)
        json.dump(out,open(f'out/{ch}.json','w'),ensure_ascii=False); print(ch,len(out),'videos',sum(1 for x in out if x['dur'] or x['v'] or x['big']),'playable',sum(1 for x in out if x['v']))
if j=='fdr':
    import re
    t=get('https://www.youtube.com/feeds/videos.xml?channel_id=UCMzbNvfJ4osPOxbjI0K5BeA',True) or b''
    open('out/rss.xml','wb').write(t); print(len(t))
    for k in ['TGUsvlJIXXw','J65ZEsHdqrs','3ESpTmkdEaw']:
        t=(get('https://www.youtube.com/watch?v='+k+'&hl=ar',True) or b'').decode('utf8','replace'); m=re.search(r'"attributedDescription(?:BodyText)?":\{"content":"((?:[^"\\]|\\.)*)"',t); print(k,len(t),(m[1] if m else re.findall(r'<meta name="description" content="([^"]*)"',t))[:900])
    d=json.load(open('tdb-lab/fdg.json'))
    for p in d:
        t=(get('https://t.me/'+p+'?embed=1&userpic=false',True) or b'').decode('utf8','replace'); print(p,'video',bool(re.search('<video',t)),'big','too big' in t); time.sleep(.6)
