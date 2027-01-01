import json,sys
IDX='tabari'; p='/home/claude/s2/musahhih/data/tabari-idx.json'
import subprocess
J=json.loads(subprocess.check_output(['git','-C','/home/claude/s2','show','HEAD:musahhih/data/tabari-idx.json'])); R=json.load(open('/tmp/d2-tabari.json')); M={(r[0],r[1]):r for r in R}
cnt={'leaf':0,'far':0,'y':0,'drop':0}; seq=[]
for s,L in enumerate(J):
  for i,e in enumerate(L or []): seq.append((s+1,i,e[:]))
new=[]
for s,i,e in seq:
  r=M[(s,e[0])]; n=e[:]
  if r[6]:
    S=r[11]; H=r[12]; nl,ny=r[9],r[10]; y=e[3] if len(e)>3 else None; first=e[0]==1
    good=(H and S>=0.55) or (not H and S>=0.45 and r[6]>=0.35)
    if not first and len(e)<=4:
      if good and H and (y is None or (H and S>=0.6 and (nl!=e[2] or abs(ny-y)>130))): n=[e[0],e[1],nl,ny]
      elif y is None and not (good and H) and r[6]>=0.35 and r[5]<0.75*r[6] and nl!=e[2]: n=[e[0],e[1],nl]
  new.append((s,i,e,n))
# keep order: a changed entry must stand between its neighbours
ch=True
while ch:
  ch=False
  for k,(s,i,e,n) in enumerate(new):
    key=lambda x,d:(x[1],x[2],x[3] if len(x)>3 else d)
    if n==e: continue
    a=new[k-1][3] if k else None; b=new[k+1][3] if k+1<len(new) else None
    bad=(a and key(a,0)>key(n,99999)) or (b and key(n,0)>key(b,99999))
    if bad:
      # the unchanged neighbour may itself be the wrong one: keep the better proved
      cnt['drop']+=1; print('order',s,e,n,'|',a,b,M[(s,e[0])][5:]); new[k]=(s,i,e,e); ch=True
for s,i,e,n in new:
  if n!=e:
    d=abs(n[2]-e[2]); cnt['leaf']+=d>0; cnt['far']+=d>1; cnt['y']+=len(n)>3 and len(e)<4; J[s-1][i]=n
print(cnt); inv=0; fl=[(s,)+tuple(e) for s,L in enumerate(J) for e in L or []]
for a,b in zip(fl,fl[1:]):
  if (a[2],a[3])>(b[2],b[3]): inv+=1; print('INV',a,b)
if len(sys.argv)>1: open(p,'w').write(json.dumps(J,separators=(',',':')))
