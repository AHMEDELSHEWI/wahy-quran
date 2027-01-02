import json,subprocess,urllib.parse,time,os
q=urllib.parse.quote; it,st=json.load(open('rblab/mus.json'))[8]; n=st.split('/')[-1]
def t(nm,u,o='/tmp/x'):
    a=time.time(); r=subprocess.run(['curl','-sL','-m','150','-o',o,'-w','%{http_code} %{size_download} %{url_effective}',u],capture_output=True,text=True); print(nm,round(time.time()-a,1),r.returncode,r.stdout[:200],flush=True)
b='https://archive.org/download/'+it+'/'+q(st)
for p in (300,301): t('jp2 r0',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,p),safe='')+'&ext=jpg&reduce=0')
t('jp2 raw',b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,302),safe=''))
t('pdf',b+'.pdf','/tmp/k.pdf')
os.system('pdfinfo /tmp/k.pdf | grep -i "pages\|size"; pdfimages -list -f 300 -l 302 /tmp/k.pdf')
t('zip head',b+q('_jp2.zip'),'/tmp/z.zip')
