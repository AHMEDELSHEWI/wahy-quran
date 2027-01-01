import json,gzip,os,subprocess,sys
P=os.path.expanduser('~/lab/keep-s2/ocr/')
def ocr(b): return list(json.load(gzip.open(P+'ocr-%s.json.gz'%b)).values())
def idx(n,r=None):
  return json.loads(subprocess.check_output(['git','-C','/home/claude/s2','show',(r or 'HEAD')+':musahhih/data/%s-idx.json'%n]))
def sh(O,v,l,y0=0,y1=99999):
  p=O[v-1][l]
  if p:
    for x in sorted(p[2],key=lambda x:x[0]):
      if y0<=x[0]<=y1: print('  ',l,x[0],x[4][:70])
