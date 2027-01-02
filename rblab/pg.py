import json,subprocess,urllib.parse,sys
q=urllib.parse.quote; K=int(sys.argv[1]); M=json.load(open('rblab/mushafs_off.json')); it,st=json.load(open('rblab/mus.json'))[K]; n=st.split('/')[-1]; import os; os.makedirs('out',exist_ok=True)
def leaf(p):
    m=M[it]
    if isinstance(m,int): return p+m
    o=None
    for f,v in m:
        if f<=p: o=v
    return p+o
for p in map(int,sys.argv[2:]): subprocess.run(['curl','-sL','-m','90','-o','out/pg%d_%d.jpg'%(K,p),'https://archive.org/download/'+it+'/'+q(st)+q('_jp2.zip')+'/'+q('%s_jp2/%s_%04d.jp2'%(n,n,leaf(p)),safe='')+'&ext=jpg&reduce=1'])
