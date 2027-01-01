# a stand-in for a Taysir file: the same count of pages and the same outline titles as the real ones (seen in them), every page says in Latin letters which it is. No page of the real files is here
import sys
def mk(path,secs,total,name,title='الملحق التعريفي للمصحف'):
    objs=[]; 
    def add(b): objs.append(b); return len(objs)
    cat=add(b''); pages=add(b''); font=add(b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>'); kids=[]
    sec=lambda n: next((s for a,b,s in secs if a<=n-4<=b),'')
    for n in range(1,total+1):
        t='FRONT LEAF %d'%n if n<5 else ('MADINAH %d'%(n-4) if n<=608 else 'PRINTED %d'%(n-4))
        s='q .93 .97 .93 rg 0 0 510 580 re f Q 2 w 70 55 370 470 re S BT /F 34 Tf 95 300 Td (%s) Tj 0 -50 Td (%s) Tj 0 -40 Td /F 18 Tf (%s) Tj ET'%(t,sec(n).split('|')[0],name)
        c=add(b'<</Length %d>>stream\n'%len(s)+s.encode()+b'\nendstream'); kids.append(add(b'<</Type/Page/Parent %d 0 R/MediaBox[0 0 510 580]/Resources<</Font<</F %d 0 R>>>>/Contents %d 0 R>>'%(pages,font,c)))
    u=lambda s:b'<'+(b'\xfe\xff'+s.encode('utf-16-be')).hex().encode()+b'>'
    root=len(objs)+1; objs.append(b''); ap=len(objs)+1; objs.append(b''); ids=[]
    T=[(a,s.split('|')[1]) for a,b,s in secs if '|' in s and a!=615]
    for a,s in T: objs.append(b''); ids.append(len(objs))
    for i,(a,s) in enumerate(T):
        o=b'<</Title '+u(s)+b'/Parent %d 0 R/Dest[%d 0 R/Fit]'%(ap,kids[a+3])+(b'/Prev %d 0 R'%ids[i-1] if i else b'')+(b'/Next %d 0 R'%ids[i+1] if i+1<len(ids) else b'')+b'>>'; objs[ids[i]-1]=o
    objs[ap-1]=b'<</Title '+u(title)+b'/Parent %d 0 R/Dest[%d 0 R/Fit]/First %d 0 R/Last %d 0 R/Count %d>>'%(root,kids[618],ids[0],ids[-1],len(ids))
    objs[root-1]=b'<</Type/Outlines/First %d 0 R/Last %d 0 R/Count 1>>'%(ap,ap)
    objs[cat-1]=b'<</Type/Catalog/Pages %d 0 R/Outlines %d 0 R>>'%(pages,root); objs[pages-1]=b'<</Type/Pages/Count %d/Kids[%s]>>'%(total,b' '.join(b'%d 0 R'%k for k in kids))
    out=bytearray(b'%PDF-1.5\n'); off=[]
    for i,o in enumerate(objs): off.append(len(out)); out+=b'%d 0 obj'%(i+1)+o+b'endobj\n'
    x=len(out); out+=b'xref\n0 %d\n0000000000 65535 f \n'%(len(objs)+1)+b''.join(b'%010d 00000 n \n'%v for v in off)+b'trailer<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF'%(len(objs)+1,x); open(path,'wb').write(out); print(path,len(out))
S=lambda i,r,d,s,a,c,w,u:[(615,615,'INTRO|x'),(616,i,'ISNAD|إسناد القراءة'),(r,d-1,'RASM|منهج الرسم'),(d,s-1,'DABT|منهج الضبط'),(s,a-1,'SIGNS|اصطلاحات الضبط'),(a,c-1,'AWJUH|منهج الأوجه المقدمة'),(c,w-1,'COUNT|منهج عد الآي'),(w,u-1,'WAQF|علامات الوقف'),(u,700,'USUL|أصول القراءة')]
import os
o=sys.argv[1]; os.makedirs(o,exist_ok=True)
mk(o+'/TayseerAsem.pdf',S(616,617,629,632,639,641,642,646),685,'ASEM')
mk(o+'/TayseerKaloon.pdf',S(616,617,630,633,641,643,653,656),723,'KALOON')
mk(o+'/TayseerKathir.pdf',S(617,618,630,633,641,643,654,656),732,'KATHIR','التعريف بالمصحف')
