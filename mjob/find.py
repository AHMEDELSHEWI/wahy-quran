import json,urllib.parse,subprocess,re,sys,concurrent.futures as F
def get(u):
    r=subprocess.run(['curl','-sL','--retry','3','-m','90',u],capture_output=True);
    try: return json.loads(r.stdout)
    except Exception as e: return {'err':r.stdout[:200].decode('utf8','ignore')}
q=urllib.parse.quote
Q=['title:(متشابهات OR المتشابهات OR المتشابه OR متشابه OR مشابهات)','ياسر AND بيومي','ياسر AND البيومي','title:(mutashabihat OR moutachabihat OR motashabihat OR mutashabehat OR motachabihat OR mutashabih OR almutashabihat OR mutachabihat OR motashabehat)','bayoumi AND (quran OR yasser OR yaser)','bayomi OR bayoumy AND quran','"لتسهيل حفظ الآيات"','موسوعة AND متشابهات','"دار التقوى" AND (متشابهات OR قرآن)','mawsuat OR mausuat OR mawsoaat AND mutashabihat','"لتسهيل حفظ"']
seen={}
for x in Q:
    d=get('https://archive.org/advancedsearch.php?q='+q('('+x+') AND NOT mediatype:(audio OR movies OR collection)')+'&fl[]=identifier&fl[]=title&fl[]=item_size&fl[]=creator&rows=1000&output=json')
    n=d.get('response',{}).get('docs',[]); print('Q',x,len(n),d.get('err',''))
    for i in n: seen[i['identifier']]=i
print('items',len(seen))
def one(k):
    m=get('https://archive.org/metadata/'+k+'/files'); o=[]
    for f in m.get('result',[]) or []:
        nm=f.get('name','')
        if nm.lower().endswith('.pdf') or nm.lower().endswith('.rar') or nm.lower().endswith('.zip'): o.append((int(f.get('size') or 0),nm))
    return k,o
bad=re.compile('_text.pdf$|_jp2.zip$')
with F.ThreadPoolExecutor(12) as ex:
    for k,o in ex.map(one,seen):
        t=str(seen[k].get('title'))[:90]
        o=[x for x in o if not bad.search(x[1])]
        w=[x for x in o if re.search('متشابه|بيومي|لتسهيل|mutash|motash|moutach|bayo',x[1],re.I)] 
        print('I',k,'|',t,'|',seen[k].get('creator'),'|',[(a//1000000,b[:110]) for a,b in (w or o)[:6]])
