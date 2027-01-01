import json,gzip,os,sys,random,re
P=os.path.expanduser('~/lab/keep-s2/ocr/'); B,IDX,N,LO,HI=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
O=list(json.load(gzip.open(P+'ocr-%s.json.gz'%B)).values())
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f)); V=d.get(B) or globals().get('V')
R=[x for x in json.load(open('/tmp/dp-%s.json'%IDX)) if x[6] is not None and abs(x[6]-x[3])>1 and LO<=x[5]<=HI]
random.seed(4); print(len(R))
for x in sorted(random.sample(R,min(N,len(R)))):
  t=dict((a[0],a[1]) for a in V[str(x[0])]); C=re.sub(r'^لقولفيتويلقوله?(تعليذكره|جلثنوه|عزوجل|عزذكره|جلذكره|تعلي|جلوعز)?','',t[x[1]].split('|')[0])[:90] if t[x[1]] else ''
  L=sorted(O[x[2]-1][x[6]][2],key=lambda y:y[0]); i=[k for k,y in enumerate(L) if y[0]==x[7]][0]
  print(f"{x[0]}:{x[1]} {x[3]}→{x[6]} {x[5]:.2f}{'H' if x[8] else ''}\n  {C}\n  {''.join(y[4] for y in L[i:i+4])[:130]}")
