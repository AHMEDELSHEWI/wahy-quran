# a made-up joined book: mk.py OUT N1 N2 BYTES_PER_LEAF COVER2(1|0). Leaf n shows its number; covers and title pages of the two volumes are alike, as in a printed set
import sys,io,random
from PIL import Image,ImageDraw
out,N1,N2,B,C2=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); random.seed(5); W,H=1100,1560
def jpg(im,pad=0):
    b=io.BytesIO(); im.save(b,'JPEG',quality=70); d=b.getvalue(); return d+b'\0'*max(0,pad-len(d))
def cover(v,back=0):
    im=Image.new('RGB',(W,H),(38,58,44)); d=ImageDraw.Draw(im); d.rectangle((40,40,W-40,H-40),outline=(196,160,80),width=26); d.rectangle((110,110,W-110,H-110),outline=(150,40,40),width=14)
    if not back:
        d.rectangle((170,170,W-170,520),fill=(150,36,36)); d.rectangle((240,240,W-240,330),fill=(232,205,120)); d.rectangle((300,380,W-300,450),fill=(232,205,120))
        for y in range(640,1250,90): d.rectangle((260+y%120,y,W-260-y%70,y+34),fill=(220,200,130))
        for k in range(v): d.ellipse((500+70*k,1310,550+70*k,1360),fill=(240,220,150))
    return im
def title(v):
    im=Image.new('RGB',(W,H),(250,247,238)); d=ImageDraw.Draw(im); d.rectangle((220,260,W-220,360),fill=(120,20,20)); d.rectangle((300,420,W-300,480),fill=(20,20,20)); d.rectangle((420,620,W-420,650),fill=(60,60,60))
    for k in range(v): d.rectangle((480+80*k,720,520+80*k,790),fill=(20,20,20))
    d.rectangle((360,1300,W-360,1340),fill=(20,20,20)); return im
def body(k):
    im=Image.new('RGB',(W,H),(252,250,243)); d=ImageDraw.Draw(im); r=random.Random(k); col=[(190,30,30),(20,60,150),(20,110,50),(25,25,25)]
    d.rectangle((90,70,W-90,120),fill=(225,235,225)); y=170
    while y<H-120:
        if r.random()<.12: d.rectangle((90,y-6,W-90,y+34),fill=(250,232,190))
        x=W-100
        while x>120:
            w=r.randint(20,90); d.rectangle((max(100,x-w),y+r.randint(0,4),x,y+22),fill=r.choice(col)); x-=w+r.randint(8,18)
        y+=44
    return im
blank=Image.new('RGB',(W,H),(253,251,245)); BD=[jpg(body(k),B) for k in range(36)]
def vol(v,n,cov):
    L=([jpg(cover(v),B),jpg(blank),jpg(title(v),B)] if cov else [jpg(title(v),B)]); L+=[BD[(k*7+v)%36] for k in range(n-len(L)-1)]; return L+[jpg(cover(v,1),B)]
P=vol(1,N1,1)+vol(2,N2,C2)
f=open(out,'wb'); off=[]; at=0
def w(b):
    global at; f.write(b); at+=len(b)
w(b'%PDF-1.5\n'); N=len(P); kids=b' '.join(b'%d 0 R'%(4+i*3) for i in range(N))
def obj(n,b): off.append((n,at)); w(b'%d 0 obj\n'%n+b+b'\nendobj\n')
obj(1,b'<</Type/Catalog/Pages 2 0 R>>'); obj(2,b'<</Type/Pages/Count %d/Kids[%s]>>'%(N,kids)); obj(3,b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>')
for i,j in enumerate(P):
    a=4+i*3; s=b'q 480 0 0 680 0 0 cm /I Do Q' 
    obj(a,b'<</Type/Page/Parent 2 0 R/MediaBox[0 0 480 680]/Resources<</XObject<</I %d 0 R>>>>/Contents %d 0 R>>'%(a+2,a+1)); obj(a+1,b'<</Length %d>>stream\n%s\nendstream'%(len(s),s)); obj(a+2,b'<</Type/XObject/Subtype/Image/Width %d/Height %d/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length %d>>stream\n'%(W,H,len(j))+j+b'\nendstream')
x=at; w(b'xref\n0 %d\n0000000000 65535 f \n'%(len(off)+1)+b''.join(b'%010d 00000 n \n'%o for _,o in sorted(off))+b'trailer<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF'%(len(off)+1,x)); f.close(); print(out,N,at)
