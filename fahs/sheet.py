from PIL import Image
import glob,sys
fs=sorted(sum([glob.glob(a) for a in sys.argv[3:]],[])); k=float(sys.argv[2])
ims=[Image.open(f) for f in fs]; w=int(max(i.width for i in ims)*k);h=int(max(i.height for i in ims)*k);n=len(ims);c=min(n,int(1900//w) or 1)
s=Image.new('RGB',(c*w,((n+c-1)//c)*h),'white')
for i,im in enumerate(ims): s.paste(im.resize((int(im.width*k),int(im.height*k))),((i%c)*w,(i//c)*h))
s.save(sys.argv[1]);print(fs,s.size)
