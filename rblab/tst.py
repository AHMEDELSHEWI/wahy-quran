# which reading settings read the notes of the qiraat mushafs best
import json,subprocess,urllib.parse,sys,os
q=urllib.parse.quote
S=json.load(open('rblab/smp.json')); os.makedirs('t',exist_ok=True)
for k in map(int,sys.argv[1].split(',')):
    it,st,leaves,_=S[k]; l=leaves[1]; n=st.split('/')[-1]; b='https://archive.org/download/'+it+'/'+q(st); f='t/%d.jpg'%k
    u=b+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,l),safe='')+'&ext=jpg'
    subprocess.run(['curl','-sL','--retry','4','--retry-all-errors','-m','150','-o',f,u])
    subprocess.run(['convert',f,'-colorspace','Gray','-resize','x3600','t/%d.png'%k])
    for m,lang in (('std','ara'),('best','ara')):
        for psm in (3,4,11,12):
            subprocess.run('time tesseract t/%d.png out/%d_%s_%d -l %s --psm %d %s tsv'%(k,k,m,psm,lang,psm,'--tessdata-dir best' if m=='best' else ''),shell=True,executable='/bin/bash')
