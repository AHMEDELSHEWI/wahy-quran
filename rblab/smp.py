# pages of the qiraat mushafs: picture (reduced) and OCR lines
import json,subprocess,urllib.parse,sys,re,gzip
import xml.etree.ElementTree as ET
q=urllib.parse.quote
L=json.load(open('rblab/smp.json')); k=int(sys.argv[1]); it,st,leaves,red=L[k]
b='https://archive.org/download/'+it+'/'+q(st)
for l in leaves:
    n='%s_%04d.jp2'%(st.split('/')[-1],l); u=b+q('_jp2.zip')+'/'+q(st.split('/')[-1]+'_jp2/'+n,safe='')+'&ext=jpg&reduce='+str(red)
    subprocess.run(['curl','-sL','--retry','4','--retry-all-errors','-m','150','-o','out/%d_%04d.jpg'%(k,l),u])
subprocess.run(['curl','-sL','--retry','4','-m','600','-o','/tmp/x.xml',b+'_djvu.xml'])
P=[]
for ev,el in ET.iterparse('/tmp/x.xml'):
    if el.tag=='OBJECT':
        P.append([int(el.get('width')),int(el.get('height')),[[ [int(c) for c in w.get('coords').split(',')[:4]]+[w.text] for w in ln.iter('WORD')] for ln in el.iter('LINE')]]); el.clear()
gzip.open('out/%d.json.gz'%k,'wt').write(json.dumps({'item':it,'stem':st,'p':P},ensure_ascii=False)); print(it,len(P),P[300][:2])
