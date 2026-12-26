import json
O=json.load(open('/tmp/asb/ocr.json')); F='/home/claude/g4/musahhih/data/asbab-idx.json'
def top(l,y):
    c=y*2010/2000*3747/660; B=[b for p in O[str(l)] for b in p[1:] if not(b[2]>1e9 or b[3]<0)]
    H=[b for b in B if b[3]-15<=c<=b[1]+15 and b[2]-b[0]>700]
    if not H: print('  no line read at',l,round(c)); return round(c-92)
    b=min(H,key=lambda b:abs((b[1]+b[3])/2-c)); return min(x[3] for x in B if abs(x[3]-b[3])<60 and x[2]-x[0]>300)
if __name__=='__main__':
    J=json.load(open(F)); E=J['E']
    for s,lo,hi in [(2,140,160),(2,205,220),(2,260,290),(3,15,30),(3,85,125),(3,180,190),(4,43,65),(4,150,176),(8,27,40),(9,40,70),(9,100,125),(10,1,20),(16,38,80),(18,28,110),(24,22,35),(25,0,70),(38,0,20),(39,15,55),(49,0,12),(53,30,45),(54,0,50),(56,0,60),(58,0,10),(59,0,10),(60,0,12),(61,0,14),(70,0,44),(74,0,30)]:
        print(s,[(i,e[1:]) for i,e in enumerate(E) if e[0]==s and lo<=e[1]<=hi],'T',[a for a in J['T'].get(str(s),[]) if lo<=a<=hi])
