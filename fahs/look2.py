import json,gzip,os,sys
P=os.path.expanduser('~/lab/keep-s2/ocr/'); B,IDX=sys.argv[1:3]
O=list(json.load(gzip.open(P+'ocr-%s.json.gz'%B)).values())
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f)); V=d.get(B) or globals().get('V')
R=json.load(open('/tmp/dp-%s.json'%IDX)); ix={(x[0],x[1]):i for i,x in enumerate(R)}
for k in sys.argv[3].split(','):
  s,a=map(int,k.split(':')); i=ix[(s,a)]; x=R[i]; t=dict((q[0],q[1]) for q in V[str(s)])
  nb=' '.join(f"{R[j][0]}:{R[j][1]}@{R[j][3]}/{R[j][4]}→{R[j][6]}" for j in range(max(0,i-2),min(len(R),i+3)))
  def tx(l,y):
    L=sorted(O[x[2]-1][l][2],key=lambda q:q[0]) if O[x[2]-1][l] else []
    m=[q for q in L if y is None or q[0]>=y-20]; return ''.join(q[4] for q in m[:3])[:85]
  print(f"{k} v{x[2]} {x[5]:.2f} [{nb}]\n  voc {(t[a] or '')[:70]}\n  old {tx(x[3],x[4])}\n  new {tx(x[6],x[7])} y{x[7]}")
