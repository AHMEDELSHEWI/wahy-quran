# three more makes of file: 'zero' = the leaves in branches that give their own count as 0 (as the Taysir files do), 'named' = outline by names, flat list
import re,sys
import importlib.util
src=open(__file__.replace('mk2','mk')).read().split("import os\n")[0]; exec(src)
o=sys.argv[1]
def patch(path,kind):
    mk(path,S(616,617,629,632,639,641,642,646),685,'ASEM'); b=open(path,'rb').read(); body=b[:b.index(b'xref\n0 ')]; objs=[m.group(2) for m in re.finditer(rb'(\d+) 0 obj(.*?)endobj\n',body,re.S)]
    pg=objs[1]; kids=[int(x) for x in re.findall(rb'(\d+) 0 R',pg)]
    if kind=='zero':
        br=[]
        for i in range(0,len(kids),40):
            ks=kids[i:i+40]; objs.append(b'<</Type/Pages/Parent 2 0 R/Count 0/Kids[%s]>>'%b' '.join(b'%d 0 R'%k for k in ks)); n=len(objs); br.append(n)
            for k in ks: objs[k-1]=objs[k-1].replace(b'/Parent 2 0 R',b'/Parent %d 0 R'%n)
        objs[1]=b'<</Type/Pages/Count %d/Kids[%s]>>'%(len(kids),b' '.join(b'%d 0 R'%k for k in br))
    else:
        names=[]; 
        for i,x in enumerate(objs):
            m=re.search(rb'/Dest(\[\d+ 0 R/Fit\])',x)
            if m: names.append((b's%03d'%len(names),m.group(1))); objs[i]=x.replace(m.group(0),b'/A<</S/GoTo/D(%s)>>'%names[-1][0])
        objs.append(b'<</Names[%s]>>'%b' '.join(b'(%s) %s'%q for q in names)); objs[0]=objs[0].replace(b'>>',b'/Names<</Dests %d 0 R>>>>'%len(objs))
    out=bytearray(b'%PDF-1.5\n'); off=[]
    for i,x in enumerate(objs): off.append(len(out)); out+=b'%d 0 obj'%(i+1)+x+b'endobj\n'
    x=len(out); out+=b'xref\n0 %d\n0000000000 65535 f \n'%(len(objs)+1)+b''.join(b'%010d 00000 n \n'%v for v in off)+b'trailer\n<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF\n'%(len(objs)+1,x); open(path,'wb').write(out)
for k in ('zero','named'): patch(o+'/%s.pdf'%k,k)
