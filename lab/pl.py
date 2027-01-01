import re,urllib.request,itertools
H={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36','Accept-Language':'ar'}
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30).read().decode('utf8','replace')
    except Exception as e: return 'ERR '+str(e)
o=open('out/log.txt','w')
for L in ['PLcgZz-bFmPJGpm1K4FzG1QXBxMinIFMsJ','PLcgZz-bFmPJGpm1K4FzG1QXBxMinlFMsJ']:
    h=get('https://www.youtube.com/playlist?list='+L); print(L,len(h),re.findall(r'<title>[^<]*',h)[:1],file=o)
    for t,l in re.findall(r'"title":\{"runs":\[\{"text":"([^"]+)"\}\].{0,1500}?"simpleText":"(\d[\d:]+)"',h)[:80]: print(t,l,sep=' | ',file=o)
    for t in re.findall(r'"lockupMetadataViewModel":\{"title":\{"content":"([^"]+)"',h)[:80]: print(t,file=o)
h=get('https://www.youtube.com/watch?v=AjDLd6K9YxA'); print(re.findall(r'<title>[^<]*',h)[:1],re.findall(r'"lengthSeconds":"(\d+)"',h)[:1],re.findall(r'"ownerChannelName":"([^"]+)"',h)[:1],re.findall(r'"shortDescription":"([^"]{0,300})',h)[:1],file=o)
