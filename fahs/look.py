# look.py BOOK IDX s:a,... : for a passage, where the index has it, where dp puts it, and the headings read there
import json,gzip,os,sys,re
P=os.path.expanduser('~/lab/keep-s2/ocr/'); B,IDX=sys.argv[1:3]
O=list(json.load(gzip.open(P+'ocr-%s.json.gz'%B)).values())
for f in os.listdir(P):
  if f.startswith('voc'):
    d=json.load(gzip.open(P+f)); V=d.get(B) or globals().get('V')
M={(x[0],x[1]):x for x in json.load(open('/tmp/dp-%s.json'%IDX))}
for k in sys.argv[3].split(','):
  s,a=map(int,k.split(':')); x=M[(s,a)]; t=dict((q[0],q[1]) for q in V[str(s)]); C=re.sub(r'^لقولفيتويلقوله?(تعليذكره|جلثنوه|عزوجل|عزذكره|جلذكره|تعلي|جلوعز)?','',(t[a] or '').split('|')[0])[:60]
  print(f"{k} v{x[2]} idx {x[3]} dp {x[6]}:{x[7]} {x[5]:.2f}{'H' if x[8] else ''} | {C}")
  for l in sorted({x[3],x[3]-1,x[3]+1,x[6] or x[3]}):
    L=sorted(O[x[2]-1][l][2],key=lambda y:y[0])
    for i,y in enumerate(L):
      if 'قولفي' in y[4] or (l==x[6] and y[0]==x[7]): print('   ',l,y[0],''.join(z[4] for z in L[i:i+3])[:95])
