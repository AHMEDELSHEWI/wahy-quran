import json,gzip,os,sys
O=list(json.load(gzip.open(os.path.expanduser('~/lab/keep-s2/ocr/ocr-%s.json.gz'%sys.argv[1]))).values()); pat=sys.argv[2]
for q in sys.argv[3:]:
  v,a,b=map(int,q.split(':')); print('--',q)
  for l in range(a,b+1):
    L=sorted(O[v-1][l][2],key=lambda y:y[0])
    for i,y in enumerate(L):
      if pat in y[4]: print('  ',l,y[0],''.join(z[4] for z in L[i:i+2])[:90])
