import json,sys; sys.path.insert(0,'/root/lab/g4/n'); from asb import top,F,O
t=open(F).read(); J=json.loads(t); E=J['E']
def rm(*k): 
    for x in k:
        i=[i for i,e in enumerate(E) if e[:5]==list(x)]; assert len(i)==1,x; E.pop(i[0])
def ch(old,new):
    i=[i for i,e in enumerate(E) if e[:5]==list(old)]; assert len(i)==1,old; f=E[i[0]][5:]; E[i[0]]=list(new)+(f if len(new)==5 and new[3:]==list(old)[3:] else [])
def add(s,a,a2,l,y,at=None):
    n=[s,a,a2,l,at or top(l,y)]; # book order: before the first entry that stands later in the book
    i=next((i for i,e in enumerate(E) if (e[3],e[4])>(l,n[4])),len(E)); E.insert(i,n); print('add',n,'after',E[i-1][:5],'before',E[i+1][:5] if i+1<len(E) else None)
# the margin of the print, or the words of the passage itself, name these ayat with the heading's own
ch([2,143,143,41,2400],[2,143,144,41,2400]); ch([2,217,217,67,0],[2,217,217,67,top(67,331)]); ch([3,110,110,117,3880],[3,110,110,117,top(117,557)])
ch([8,32,32,234,4761],[8,32,33,234,4761]); ch([9,61,61,248,2051],[9,61,62,248,2051]); ch([9,102,102,257,820],[9,102,103,257,820]); ch([9,113,113,259,3370],[9,113,114,259,3370])
ch([16,75,75,278,3051],[16,75,76,278,3051]); ch([18,83,83,297,2370],[18,83,98,297,2370]); ch([24,27,27,323,3130],[24,27,29,323,3130]); ch([38,5,5,365,1590],[38,1,11,365,1590])
ch([49,6,6,389,2899],[49,6,8,389,2899]); rm([49,8,8,391,2291]); ch([54,47,47,399,3059],[54,47,49,399,3059]); ch([59,1,2,415,1360],[59,1,6,415,1360]); rm([59,4,4,416,3670])
ch([60,4,6,422,2367],[60,4,8,422,2367]); ch([61,1,1,425,1490],[61,1,4,425,1490]); rm([61,2,2,425,4670]); ch([61,3,3,426,700],[61,2,2,426,700]); ch([70,38,38,444,2335],[70,38,39,444,2335])
ch([74,1,1,445,1460],[74,1,4,445,1460]); ch([74,11,11,445,3150],[74,11,24,445,3150])
for x in [(2,146,146,43,288),(2,214,214,66,385),(2,215,215,66,646),(2,267,267,86,778),(2,285,286,93,333),(3,23,23,98,537),(3,96,96,114,476),(3,111,111,117,696),(3,113,115,118,91),(3,186,186,133,458),(4,49,49,154,592),(4,60,62,159,584,3240),(4,176,176,186,608),(9,49,49,246,556),(9,106,106,257,608),(10,15,15,263,420),(25,27,27,332,585),(39,23,23,368,380),(49,3,3,385,507),(53,33,34,397,533),(56,28,28,402,288),(58,2,2,408,293),(59,9,9,418,262),(49,11,11,392,186),(49,11,11,392,778),(18,28,28,297,160),(58,8,8,410,289)]: add(*x)
key=lambda e:(e[0],e[1]); cov={(e[0],a) for e in E for a in range(e[1],e[2]+1)}
print('left',[(int(s),a) for s in J['T'] for a in J['T'][s] if (int(s),a) not in cov])
print('book order broken:',[(E[i][:5],E[i+1][:5]) for i in range(len(E)-1) if (E[i][3],E[i][4])>(E[i+1][3],E[i+1][4])])
# written as it was: one line
out=json.dumps(J,ensure_ascii=False,separators=(',',':') if '","' in t[:200] and ': ' not in t[:60] else (', ',': '))
if '--write' in sys.argv: open(F,'w').write(out+('\n' if t.endswith('\n') else '')); print('written',len(t),len(out))
# every heading on the pages at hand: does its line say «قوله»?
import re
for e in E:
    P=O.get(str(e[3])); 
    if not P or len(e)>5: continue
    ok=False
    for p in P:
        B=[b for b in p[1:] if not(b[2]>1e9 or b[3]<0)]
        if any(abs(b[3]-e[4])<75 for b in B):
            if re.search(r'ق\s*و\s*ل',re.sub('[\u064B-\u065F\u0640]','',p[0])): ok=True
    if not ok: print('no «قوله» at',e)
print('--- headings read on these pages with no entry near')
for l in sorted(map(int,O)):
    P=O[str(l)]; mx=max([b[1] for p in P for b in p[1:] if not(b[2]>1e9 or b[3]<0)] or [0])
    for p in P:
        T=re.sub('[\u064B-\u065F\u0640]','',p[0]); B=[b for b in p[1:] if not(b[2]>1e9 or b[3]<0)]; W=sum(b[2]-b[0] for b in B) or 1
        for m in re.finditer(r'(^|[.:»)\]؛|]\s*|[-ـ–]\s*|^[^\u0621-\u064A]*)(و?قول[هة]\s*(تع\S{0,2}ال[ىيی]|عز\s*و\s*جل|سبحانه))',T):
            f=(m.start(2))/max(1,len(T)); acc=0; line=B[0] if B else None
            for b in B:
                if acc/W<=f: line=b
                acc+=b[2]-b[0]
            if line and not any(e[3]==l and abs(e[4]-line[3])<230 for e in E): print(l,line[3],T[m.start(2):m.start(2)+60].replace('\n',' '))
