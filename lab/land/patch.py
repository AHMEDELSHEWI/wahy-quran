# lays his recitation into the program: python3 patch.py REPO. Every place must be found once, else it stops and changes nothing
import sys,re; R=sys.argv[1]+'/musahhih/'; F={}
def rd(f):
    if f not in F: F[f]=open(R+f,encoding='utf8').read()
    return F[f]
def sub(f,a,b,n=1):
    s=rd(f)
    if s.count(a)!=n: sys.exit('%s: %d times, not %d: %s'%(f,s.count(a),n,a[:90]))
    F[f]=s.replace(a,b)
I='index.html'
# 1) the approved reciters to compare with: after al-Sufi, never the first
sub(I,"['mq:258','عبد الرشيد صوفي','hafs',{munfasil:'tawassut'}],","['mq:258','عبد الرشيد صوفي','hafs',{munfasil:'tawassut'}],['ia:abdm','محمود عبد الملك','hafs',{munfasil:'qasr'}],")
sub(I,"  // surahs that came without ayah times: the times are data/ayt/<id>.json, found by the listening model\n","  // surahs that came without ayah times: the times are data/ayt/<id>.json, found by the listening model. ia: archive.org, each surah an address of its own (f in that file):\n  // Sheikh Mahmoud Abdelmalek's night-prayer khatma (his playlist, Jan 1 2027), only the ayat that were heard whole and clear; for the others the nearest sheikh is heard, and the line says so\n")
sub(I,"/^(tb|mx):/","/^(tb|mx|ia):/",3)
sub(I,"'mx:95','mx:95r']), mine=","'mx:95','mx:95r','ia:abdm']), mine=")
sub(I,"const AYT=new Map(), aytUrl=(rec,s)=>rec.startsWith('tb:')?","const AYT=new Map(), iaOf=(rec,s,k)=>{ const j=AYT.get(rec), f=j&&(k!=null?j.x[k]:j.f[s]); return f?'https://archive.org/download/'+j.i[f[0]]+'/'+f[1].split('/').map(encodeURIComponent).join('/'):''; }, aytUrl=(rec,s,k)=>rec.startsWith('ia:')?iaOf(rec,s,k):rec.startsWith('tb:')?")
sub(I,"async function aytAyah(a,rec){ if(!AYT.has(rec)){ const r=await fetch('data/ayt/'+rec.replace(/[:r]/g,'')+'.json?v=2'); if(!r.ok) throw new Error('مواضع الآيات غير متاحة'); AYT.set(rec,await r.json()); } const t=(AYT.get(rec)[a.s]||[])[a.a-1]; if(!t) throw new Error('الآية غير متاحة في هذا التسجيل');",
"async function aytLoad(rec){ if(!AYT.has(rec)){ const r=await fetch('data/ayt/'+rec.replace(/[:r]/g,'')+'.json?v=2'); if(!r.ok) throw new Error('مواضع الآيات غير متاحة'); AYT.set(rec,await r.json()); } return AYT.get(rec); }\n  // where an ayah stands in a whole-surah recording, for the listening tool (adawat.js): {url, t0, t1}, or null when the recording does not have it\n  async function placeOf(a,rec){ const t=((await aytLoad(rec))[a.s]||[])[a.a-1]; return t?{url:aytUrl(rec,a.s,t[2]),t0:t[0]/1000,t1:t[1]/1000}:null; }\n  async function aytAyah(a,rec){ const t=((await aytLoad(rec))[a.s]||[])[a.a-1]; if(!t) throw new Error('الآية غير متاحة في هذا التسجيل');")
sub(I,"st=t[0]/1000, en=t[1]/1000, url=aytUrl(rec,a.s),","st=t[0]/1000, en=t[1]/1000, url=aytUrl(rec,a.s,t[2]),")
# 2) the copy saved on the device (fawaid.js, the reciters' library) before the internet
sub(I,"async function rng(url,a,b){ const sv=window.Rec&&await Rec.bytes(url,a,b); if(sv) return sv;","async function rng(url,a,b){ const sv=window.Rec&&await Rec.bytes(url,a,b)||url.startsWith('https://archive.org/')&&window.Kept&&await Kept.bytes(url,a,b); if(sv) return sv;")
open_=None
def save():
    for f in F: open(R+f,'w',encoding='utf8').write(F[f])
exec(open(__file__.replace('patch.py','patch2.py'),encoding='utf8').read())
save(); print('laid in',', '.join(F))
