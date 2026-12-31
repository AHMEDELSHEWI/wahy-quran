p='/home/claude/wahy-quran/musahhih/myfiles.js'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
# css
r("#mbZ .mbk small{display:block;font-size:13px;color:#5d6b64}'","#mbZ .mbk small{display:block;font-size:13px;color:#5d6b64}#mbZ .mbk.wn button.mb{font-size:15px;font-weight:600;min-height:46px}#mbZ .mbo b.big{font-size:21px;color:#1d6b3a;line-height:1.5}'")
r("/^[*>]/.test(TAB))&&!W){ e.preventDefault()","/^[*>!]/.test(TAB))&&!W){ e.preventDefault()")
r("hidden=!(ED||/^[*>]/.test(TAB))||!!W","hidden=!(ED||/^[*>!]/.test(TAB))||!!W")
# input: his copy of Fadel Soliman's book goes to its own window
r("if(x.length) take(x,FOR); }); }","if(x.length) FOR===BRG?takeBr(x[0]):take(x,FOR); }); }")
r("await ready(); const S=await strays(); if(S.length) await mend(S); TAB=","await ready(); await seeBr(); const S=await strays(); if(S.length) await mend(S); WT=groupOf(id); TAB=")
# the wanted names
r("function draw(){ if(!Z) return;", r"""// ---------- what is still wanted, by name (his words, Dec 25 2026: «قل لي اسم الملف اللي عاوزه يترفع قله صراحة») ----------
// Only the books that open from his own file and have none yet; a name leaves the list once its file is here. WT: which of the lists is shown
const BRG='bridges'; let WT='', BRH=1;
const seeBr=async()=>{ try{ BRH=!window.Bridges||await Bridges.has(); }catch(e){ BRH=1; } };
async function takeBr(f){ NOTE='جارٍ حفظ الكتاب…'; draw(); let k=-2; try{ k=await Bridges.take(f); }catch(e){} await seeBr(); NOTE=k<0?(k===-1?'هذا الملف ليس بصيغة PDF.':'تعذّرت قراءة الملف من الجهاز، فاختره مرة أخرى.'):'«'+esc(Bridges.NAME)+'» جاهزة'+(k?'':' للعرض الآن فقط، فمساحة الجهاز لا تكفي لحفظها')+'، وتجدها في تفسير الآية.'; draw(); }
const live=id=>{ const b=window.Bayoumi&&Bayoumi.get(id); return id!=='huffaz'&&!(b&&!b.live); }, groupOf=id=>{ const b=window.Bayoumi&&Bayoumi.get(id); return !b||b.live?'':b.g?'q':'b'; };
// the juz that no file of his holds: «الأجزاء ٥، و٧ إلى ٩»; the first three of the Huffaz open from the publisher's own page
function lack(id){ const A=[], R=[]; for(let j=id==='huffaz'?4:1;j<=30;j++) if(juzOf(id,j)<2) A.push(j); for(const j of A){ const x=R[R.length-1]; if(x&&x[1]===j-1) x[1]=j; else R.push([j,j]); }
  return !A.length?'':A.length===1?'الجزء '+AR(A[0]):A.length===2?'الجزآن '+AR(A[0])+' و'+AR(A[1]):'الأجزاء '+R.map(x=>AR(x[0])+(x[1]===x[0]?'':x[1]===x[0]+1?' و'+AR(x[1]):' إلى '+AR(x[1]))).join('، و'); }
function need(){ const G={'':[],b:[],q:[]}, V=new Map(); if(lack('huffaz')) G[''].push('huffaz'); if(!BRH) G[''].push(BRG);
  for(const b of BK.values()) if(!live(b.id)&&b.id!=='huffaz'&&!of(b.id).length){ const m=/^(.*)، (المجلد (?:الأول|الثاني))$/.exec(b.name), g=G[groupOf(b.id)], o=m&&V.get(m[1]); if(o) o.t=m[1]+'، المجلدان الأول والثاني'; else { const x={id:b.id,t:b.name}; g.push(x); if(m) V.set(m[1],x); } } return G; }
const needs=()=>{ const G=need(); return G[''].length+G.b.length+G.q.length; };
function wanted(){ const G=need(), N={'':'المطلوب أولًا',b:'ياسر بيومي',q:'القراءات'}, K=Object.keys(N).filter(k=>G[k].length); if(!K.length) return '<p>لا ينقصك ملف.</p>'; if(!K.includes(WT)) WT=K[0];
  let h=K.length<2?'':'<div class="mbr">'+K.map(k=>btn('wt',N[k]+(k?' ('+AR(G[k].length)+')':''),k,k===WT)).join('')+'</div>';
  if(WT) h+='<p>'+(WT==='b'?'أسماء كتب ياسر بيومي التي أحتاج إلى ملفاتها:':'أسماء كتب القراءات التي أحتاج إلى ملفاتها:')+'</p><div class="mbk wn">'+G[WT].map(x=>btn('for',esc(x.t),x.id)).join('')+'</div>';
  else for(const x of G['']) h+=x===BRG?'<div class="mbo"><p>اسم الكتاب:</p><b class="big">'+esc(Bridges.NAME)+'</b><p>اسم الملف: <bdi dir="ltr">Bridges_Translation_of_quran.pdf</bdi></p><div class="mbr">'+btn('for','اختر ملفه',BRG)+'</div></div>'
    :'<div class="mbo"><p>اسم الملف:</p><b class="big">مصحف الحفاظ</b><p>في ضبط وتوجيه فواصل الآي ومتشابه الألفاظ، لرمضان عيد مشاهرة، دار الحفاظ.</p><p>ينقصك <b>'+lack('huffaz')+'</b>، في ملف واحد أو ملفات متفرقة.</p><div class="mbr">'+btn('for','اختر ملفاته','huffaz',1)+'</div></div>';
  return h+'<p class="mbq">'+(WT?'اضغط اسم الكتاب لتختار ملفه، أو اختر الملفات كلها مرة واحدة. ':'')+'تُحفظ الملفات على جهازك وحده.</p><div class="mbr">'+btn('for','اختر الملفات كلها','')+'</div>'; }
function draw(){ if(!Z) return;""")
i=s.index("if(!all.length&&!LASTR){ B.innerHTML=h+'<p>اختر ملفات PDF كلها"); j=s.index("return; }",i)+9
s=s[:i]+"if(TAB==='!'||(!all.length&&!LASTR)){ B.innerHTML=h+wanted(); return; }"+s[j:]
r("  if(T.length+(U.length?1:0)>1||U.length) h+=","  if(!all.length){ B.innerHTML=h+wanted(); return; }\n  if(T.length+(U.length?1:0)>1||U.length) h+=")
r("""+AR(i+1)+'</button>').join('')+'</div>';
    if(X.length)""","""+AR(i+1)+'</button>').join('')+'</div>'; if(mus(TAB)&&!live(TAB)&&lack(TAB)) h+='<p>المطلوب من «'+esc(nm(TAB))+'»: <b>'+lack(TAB)+'</b>.</p>';
    if(X.length)""")
r("h+='<div class=\"mbr\">'+btn('add','أضف ملفات')+(all.length?btn('every','كل الملفات')+'","h+='<div class=\"mbr\">'+btn('add','أضف ملفات')+(needs()?btn('need','أسماء ما ينقصك'):'')+(all.length?btn('every','كل الملفات')+'")
r("if(a==='again') return openSheet(FOR);","if(a==='wt'){ WT=v; return draw(); } if(a==='for') return pick(v); if(a==='need'){ PRV=TAB; TAB='!'; return draw(); }\n  if(a==='again') return openSheet(FOR);")
open(p,'w',encoding='utf-8').write(s)
