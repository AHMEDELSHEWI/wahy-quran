# a made-up book of 95 leaves, as wide and high as a printed page: a frame, a heading and lines of bars, its number at the foot. Nothing of his files
import sys
N=95; o=[b'',b'']; add=lambda b:(o.append(b),len(o))[1]; f=add(b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>'); K=[]
for i in range(1,N+1):
    s='.55 .15 .15 RG 6 w 22 30 436 630 re S .15 .4 .25 RG 2 w 32 40 416 610 re S .15 .4 .25 rg 150 590 180 18 re f '
    for k in range(11): y=545-k*44; s+='.2 .2 .2 rg 260 %d 170 10 re f 50 %d 170 10 re f .75 .2 .2 rg %d %d 40 10 re f '%(y,y,70+(k*37+i*11)%120,y)
    s+='0 0 0 rg BT /F 24 Tf 226 44 Td (%d) Tj ET'%i
    c=add(b'<</Length %d>>stream\n'%len(s)+s.encode()+b'\nendstream'); K.append(add(b'<</Type/Page/Parent 2 0 R/MediaBox[0 0 480 690]/Resources<</Font<</F %d 0 R>>>>/Contents %d 0 R>>'%(f,c)))
o[0]=b'<</Type/Catalog/Pages 2 0 R>>'; o[1]=b'<</Type/Pages/Count %d/Kids[%s]>>'%(N,b' '.join(b'%d 0 R'%k for k in K)); out=bytearray(b'%PDF-1.4\n'); off=[]
for i,b in enumerate(o): off.append(len(out)); out+=b'%d 0 obj\n'%(i+1)+b+b'\nendobj\n'
x=len(out); out+=b'xref\n0 %d\n0000000000 65535 f \n'%(len(o)+1)+b''.join(b'%010d 00000 n \n'%v for v in off)+b'trailer<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF'%(len(o)+1,x); open(sys.argv[1],'wb').write(out); print(len(out))
