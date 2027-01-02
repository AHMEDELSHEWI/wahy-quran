# a wholly made-up «encyclopedia» in two volumes, in one file: mkb.py OUT HAFS.json FONT N1 FRONT N2 [PAGES for a few only]
# each page p of volume 1 stands on leaf p+FRONT and holds parts for some ayat of page p of the mushaf: words of the ayah itself and of another that begins alike. Nothing of the real book.
import sys,json,io,random,re
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from multiprocessing import Pool
out,hf,ft,N1,FR,N2=sys.argv[1],sys.argv[2],sys.argv[3],*map(int,sys.argv[4:7]); W,H=1500,2130
D=json.load(open(hf)); A=[a for a in D['ayat']]; PG=D['pages']; names=D['names']
def font(s): return ImageFont.truetype(ft,s,layout_engine=ImageFont.Layout.RAQM)
F=font(38); FN=font(34)
ar=lambda n:''.join('٠١٢٣٤٥٦٧٨٩'[int(c)] for c in str(n))
first={}
for a in A:
    if a['s']: first.setdefault(a['u'].split()[0],[]).append(a)
def page(p):
    r=random.Random(p*7+1); im=Image.new('RGB',(W,H),(252,250,244)); d=ImageDraw.Draw(im); x0,x1=150,1350
    for y in (118,124): d.line((x0,y,x0+50,y),fill='black',width=3); d.line((x0+460,y,x1-190,y),fill='black',width=3); d.line((x1-70,y,x1,y),fill='black',width=3)
    d.text((x1-130,121),ar(p),font=font(30),fill=(200,0,0),anchor='mm')
    L=[a for a in A[PG[p]-1:(PG[p+1]-1 if p<604 else len(A))] if a['s']]; y=150; T=[]; ch=sorted(r.sample(range(len(L)),min(len(L),r.randint(3,7)))); ch=sorted(ch+[c for c in ch if r.random()<.25])
    su=None
    for i in ch:
        a=L[i];
        if a['s']!=su and (su is not None or L[0]['a']==1): d.text(((x0+x1)//2,y+55),'متشابهات سورة '+names[a['s']-1]+' مع غيرها',font=font(50),fill=(0,0,200),anchor='ms',direction='rtl'); y+=95
        su=a['s']; two=r.random()<.15 and i+1<len(L) and L[i+1]['s']==a['s']; lab='['+(ar(a['a'])+('، '+ar(L[i+1]['a']) if two else ''))+']'
        o=r.choice(first[a['u'].split()[0]]); say=lambda q:' '.join(q['u'].split()[:r.randint(5,16)])
        parts=[(lab,(225,20,20),None)]
        for q,c in ((a,(20,20,20)),(o,(110,50,160))):
            w=say(q).split(); k=r.randrange(len(w)); parts+=[('﴿',(20,20,20),None)]+[(t,c if j!=k else (220,20,20),[None,(255,255,0),(0,255,0),(0,255,255)][r.randrange(4)] if j==k else None) for j,t in enumerate(w)]+[('﴾',(20,20,20),None),('['+names[q['s']-1].replace(' ',' ')+':'+ar(q['a'])+']',(20,20,20),None)]
        # lines
        lines=[[]]; x=0
        for t,c,h in parts:
            f=FN if t==lab else F; w=d.textlength(t,font=f,direction='rtl')
            if x+w>x1-x0: lines.append([]); x=0
            lines[-1].append((t,c,h,f,w)); x+=w+14
        if y+len(lines)*84+30>H-110: break
        for li,ln in enumerate(lines):
            g=14; 
            if li<len(lines)-1 and len(ln)>1: g=(x1-x0-sum(q[4] for q in ln))/(len(ln)-1)
            x=x1; by=y+62
            for t,c,h,f,w in ln:
                if h: d.rectangle((x-w-2,by-48,x+2,by+22),fill=h)
                if t==lab:
                    w2=d.textlength(t[1:-1],font=f,direction='rtl'); X=x
                    for e,q in ((X,1),(X-w2-22,-1)): d.line((e,by-25,e,by+5),fill=c,width=3); d.line((e-7*q,by-25,e,by-25),fill=c,width=3); d.line((e-7*q,by+5,e,by+5),fill=c,width=3)
                    d.text((X-11,by),t[1:-1],font=f,fill=c,anchor='rs',direction='rtl',stroke_width=1,stroke_fill=c)
                else: d.text((x,by),t,font=f,fill=c,anchor='rs',direction='rtl')
                x-=w+g
            y+=84
        y+=12; d.line((x0-3,y,x1+3,y),fill='black',width=2); y+=10; T.append([a['s'],a['a']]+([L[i+1]['a']] if two else []))
    im=im.rotate(r.uniform(-.3,.3),Image.BICUBIC,fillcolor=(252,250,244)).filter(ImageFilter.GaussianBlur(.5)); b=io.BytesIO(); im.save(b,'JPEG',quality=70); return p,b.getvalue(),T
PAD=0
def plain(k,c=(252,250,244)):
    im=Image.new('RGB',(W,H),c); d=ImageDraw.Draw(im); r=random.Random(k)
    for y in range(260,1900,90): d.rectangle((200+r.randint(0,300),y,1300,y+30),fill=(r.randint(0,90),)*3)
    b=io.BytesIO(); im.save(b,'JPEG',quality=70); return b.getvalue()
if __name__=='__main__':
    few=[int(x) for x in sys.argv[7:]]; R=Pool().map(page,few or range(1,605)); M={p:b for p,b,_ in R}; json.dump({p:t for p,_,t in R},open(out+'.json','w'))
    if few:
        for p in few: open(out+'-%d.jpg'%p,'wb').write(M[p])
        sys.exit()
    P=[plain(k) for k in range(FR)]+[M[p] for p in range(1,605)]; P+=[plain(900+k) for k in range(N1-len(P))]; V=[plain(2000+k,(244,248,252)) for k in range(12)]; P+=[plain(1,(40,70,50))]+[V[k%12] for k in range(N2-1)]
    import os; T=int(os.environ.get('SIZE','0')); pad=max(0,(T-sum(map(len,P))-600*len(P))//len(P)) if T else 0; P=[j+b'\0'*pad for j in P]
    f=open(out,'wb'); off=[]; at=0
    def w(b):
        global at; f.write(b); at+=len(b)
    w(b'%PDF-1.5\n'); N=len(P); kids=b' '.join(b'%d 0 R'%(4+i*3) for i in range(N))
    def obj(n,b): off.append((n,at)); w(b'%d 0 obj\n'%n+b+b'\nendobj\n')
    obj(1,b'<</Type/Catalog/Pages 2 0 R>>'); obj(2,b'<</Type/Pages/Count %d/Kids[%s]>>'%(N,kids)); obj(3,b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'); s=b'q 480 0 0 680 0 0 cm /I Do Q'
    for i,j in enumerate(P):
        a=4+i*3; obj(a,b'<</Type/Page/Parent 2 0 R/MediaBox[0 0 480 680]/Resources<</XObject<</I %d 0 R>>>>/Contents %d 0 R>>'%(a+2,a+1)); obj(a+1,b'<</Length %d>>stream\n%s\nendstream'%(len(s),s)); obj(a+2,b'<</Type/XObject/Subtype/Image/Width %d/Height %d/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length %d>>stream\n'%(W,H,len(j))+j+b'\nendstream')
    x=at; off.sort(); w(b'xref\n0 %d\n0000000000 65535 f \n'%(len(off)+1)+b''.join(b'%010d 00000 n \n'%o for _,o in off)+b'trailer<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF\n'%(len(off)+1,x)); f.close(); print(out,N,'leaves',at)
