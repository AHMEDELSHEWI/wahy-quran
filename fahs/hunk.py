# hunk.py FILE REGEX : stages only the hunks of FILE whose added lines match REGEX
import subprocess,sys,re
f,rx=sys.argv[1:3]; d=subprocess.run(['git','diff','-U0',f],capture_output=True,text=True).stdout
h=re.split(r'(?m)^(?=@@ )',d); keep=[x for x in h[1:] if re.search(rx,'\n'.join(l for l in x.split('\n') if l.startswith('+')))]
print(len(h)-1,'hunks, staged',len(keep)); p=h[0]+''.join(keep)
r=subprocess.run(['git','apply','--cached','--unidiff-zero','-'],input=p,text=True,capture_output=True); print(r.stderr)
