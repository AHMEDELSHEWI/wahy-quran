# passages whose index begins inside their own explanation: begin at its first line.  early.py IDX [w]
import json,sys,subprocess
IDX=sys.argv[1]; f='/home/claude/s2/musahhih/data/%s-idx.json'%IDX; t=open(f).read(); J=json.loads(t); R=json.load(open('/tmp/d2-%s.json'%IDX)); M={(r[0],r[1]):r for r in R}
fl=[(s,i) for s,L in enumerate(J) for i,e in enumerate(L or [])]; n=0; sk=0
for k,(s,i) in enumerate(fl):
  e=J[s][i]; r=M[(s+1,e[0])]
  if not r[6] or len(e)<4 or e[0]==1: continue
  nl,ny,S=r[9],r[10],r[11]
  if S<0.6 or (nl,ny)>=(e[2],e[3]-130) or nl<e[2]-2: continue
  ps,pi=fl[k-1]; p=J[ps][pi]
  if p[1]==e[1] and (p[2],p[3] if len(p)>3 else 0)>=(nl,ny-60): sk+=1; continue
  n+=1; 
  if n<=12: print(s+1,e,'->',nl,ny,S)
  e[2],e[3]=nl,ny
print(IDX,'mended',n,'skipped',sk)
if len(sys.argv)>2:
  o=json.dumps(J,separators=(',',':')); assert len(o)<=len(t)*1.01; open(f,'w').write(o)
