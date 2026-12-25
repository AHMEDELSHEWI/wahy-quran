import re,subprocess
s=open('/home/claude/fix3/musahhih/index.html').read(); bad=0
for m in re.finditer(r'<script(?![^>]*src)([^>]*)>(.*?)</script>',s,re.S):
    if 'json' in m[1]: continue
    f='/tmp/x.mjs' if 'module' in m[1] else '/tmp/x.js'; open(f,'w').write(m[2]); r=subprocess.run(['node','--check',f],capture_output=True,text=True)
    if r.returncode: bad=1; print(r.stderr[:400])
print('syntax','BAD' if bad else 'ok')
