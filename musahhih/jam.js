/* جمع القراءات بالعشر الصغرى: المحرّك
   كل موضع خلاف له خيارات، ولكل راوٍ أوجهه المأذون بها؛ تُضمّ المسارات في شجرة، ثم يُبدأ بقالون إلى آخر المقطع
   ويُرجع في كل مرة إلى أقرب خلاف من الآخر، ومن وافق مسارُه مسارَ غيره اندرج معه. */
(function (G) {
  var RN = ['قالون', 'ورش', 'البزي', 'قنبل', 'الدوري عن أبي عمرو', 'السوسي', 'هشام', 'ابن ذكوان', 'شعبة', 'حفص', 'خلف عن حمزة', 'خلاد', 'أبو الحارث', 'الدوري عن الكسائي', 'ابن وردان', 'ابن جماز', 'رويس', 'روح', 'إسحاق', 'إدريس'];
  var IM = ['نافع', 'ابن كثير', 'أبو عمرو', 'ابن عامر', 'عاصم', 'حمزة', 'الكسائي', 'أبو جعفر', 'يعقوب', 'خلف العاشر'];
  var DOM = { sil: [0, 1], munf: [2, 4], bad: [2, 4, 6], yaa: [0, 1], leen: [4, 6], saw: [0, 1], maf: [0, 1], al: [0, 1], h2d: [0, 1] };
  var VO = ['sil', 'munf', 'bad', 'yaa', 'leen', 'saw', 'maf', 'al', 'h2d'];
  var VN = {
    sil: { 0: 'إسكان ميم الجمع', 1: 'صلة ميم الجمع' }, munf: { 2: 'قصر المنفصل', 4: 'توسط المنفصل' },
    bad: { 2: 'قصر البدل', 4: 'توسط البدل', 6: 'إشباع البدل' }, yaa: { 0: 'فتح ذات الياء', 1: 'تقليل ذات الياء' },
    leen: { 4: 'توسط اللين', 6: 'إشباع اللين' }, saw: { 0: 'قصر الواو', 1: 'توسط الواو' },
    maf: { 0: 'ترك السكت', 1: 'السكت' }, al: { 0: 'ترك السكت', 1: 'السكت' }, h2d: { 0: 'تسهيل الثانية', 1: 'إبدال الثانية واوًا' }
  };
  function okWarsh(v) {
    if (v.bad != null && v.yaa != null && ((v.bad === 2 && v.yaa !== 0) || (v.bad === 4 && v.yaa !== 1))) return false;
    if (v.bad != null && v.leen === 6 && v.bad !== 6) return false;
    if (v.saw === 1 && v.bad != null && v.bad !== 4) return false;
    return true;
  }
  function sat(c, v) {
    if (!c) return true;
    for (var x in c) { if (v[x] == null) continue; if (Array.isArray(c[x]) ? c[x].indexOf(v[x]) < 0 : c[x] !== v[x]) return false; }
    return true;
  }
  /* words: قائمة الكلمات [{s,a,w,t}] متتابعة */
  function loci(D, words) {
    var out = [], n = words.length;
    words.forEach(function (x, i) {
      var row = D.A[x.s + ':' + x.a] || [], last = i === n - 1;
      for (var z = 0; z < row.length; z += 2) {
        if (row[z] !== x.w) continue;
        var t = D.T[row[z + 1]];
        if (t.e && i + t.e >= n) continue;
        if (t.k === 'maf') last = i + (t.e || 0) === n - 1;      // الهمزة في الكلمة التالية: العبرة بالوقف عليها
        else last = i === n - 1;
        if (t.m === 1 && last) continue;
        if (t.m === 2 && !last) continue;
        if (t.j === 1 && i === 0) continue;
        if (t.j === 2 && i > 0) continue;
        out.push({ i: i, t: t, id: row[z + 1] });
      }
    });
    return out;
  }
  function entries(t, r) {            // خيارات الراوي في الموضع: [رقم الخيار، الشرط]
    var b = 1 << r, e = [], listed = false;
    (t.c || []).forEach(function (g) { if (g[0] & b) { e.push([0, g[1] || null]); listed = true; } });
    t.o.forEach(function (o, k) { o[1].forEach(function (g) { if (g[0] & b) { e.push([k + 1, g[1] || null]); listed = true; } }); });
    return listed ? e : [[0, null]];
  }
  function paths(L, r) {
    var E = L.map(function (l) { return entries(l.t, r); }), vars = {}, out = [], seen = {};
    E.forEach(function (e) { e.forEach(function (x) { if (x[1]) for (var q in x[1]) vars[q] = 1; }); });
    var V = VO.filter(function (q) { return vars[q]; }), as = [{}];
    V.forEach(function (q) { var n = []; as.forEach(function (v) { DOM[q].forEach(function (d) { var c = {}; for (var y in v) c[y] = v[y]; c[q] = d; n.push(c); }); }); as = n; });
    if (r === 1) as = as.filter(okWarsh);
    as.forEach(function (v) {
      var P = [{ p: [], c: {} }];
      E.forEach(function (e, i) {
        var o = [], l = L[i];
        e.forEach(function (x) { if (sat(x[1], v) && o.indexOf(x[0]) < 0) o.push(x[0]); });
        if (!o.length) o = [0];
        if (o.length === 1) { P.forEach(function (q) { q.p.push(o[0]); }); return; }
        var key = l.t.k + '|' + l.t.o.map(function (z) { return z[0]; }).join('|') + (l.t.k === 'f' ? '|' + l.id : ''), n = [];
        P.forEach(function (q) {
          if (q.c[key] != null && o.indexOf(q.c[key]) >= 0) { q.p.push(q.c[key]); n.push(q); return; }
          o.forEach(function (k) { var c = {}; for (var y in q.c) c[y] = q.c[y]; c[key] = k; n.push({ p: q.p.concat([k]), c: c, ch: 1 }); });
        });
        P = n;
      });
      P.forEach(function (q) {
        var s = q.p.join(','), cl = {};
        for (var y in q.c) cl[y] = q.c[y];
        if (!seen[s]) { seen[s] = { s: s, p: q.p, v: [], c: cl }; out.push(seen[s]); }
        seen[s].v.push(v);
      });
    });
    return out;
  }
  function compute(D, words, mask) {
    var L0 = loci(D, words), all = [], r, L, keep;
    for (r = 0; r < 20; r++) all.push(mask && !(mask >> r & 1) ? [] : paths(L0, r));
    keep = L0.map(function (l, i) { var f = null, d = false; all.forEach(function (ps) { ps.forEach(function (p) { if (f === null) f = p.p[i]; else if (p.p[i] !== f) d = true; }); }); return d; });
    L = L0.filter(function (l, i) { return keep[i]; });
    var leaf = {}, order = [], pairs = 0;
    all.forEach(function (ps, r) {
      var sn = {}, k = 0;
      ps.forEach(function (p) {
        var q = p.p.filter(function (x, i) { return keep[i]; }), s = q.join(',');
        if (!sn[s]) { sn[s] = { r: r, k: k++, v: [], c: [] }; pairs++; if (!leaf[s]) { leaf[s] = { s: s, p: q, m: [], rank: r * 1000 + sn[s].k }; order.push(leaf[s]); } leaf[s].m.push(sn[s]); }
        sn[s].v = sn[s].v.concat(p.v); sn[s].c.push(p.c);
      });
    });
    // ترتيب الأداء
    var rest = order.slice(), items = [], cur = null, lcp = function (a, b) {       // الكلمة وحدة واحدة: تُستوفى أوجه القارئ فيها قبل الانتقال إلى غيره
      var i = 0; while (i < a.length && a[i] === b[i]) i++;
      if (i < a.length) while (i > 0 && L[i - 1].i === L[i].i) i--;
      return i;
    };
    while (rest.length) {
      var best = null, bd = -1;
      rest.forEach(function (f) { var d = cur ? lcp(cur.p, f.p) : 0; if (d > bd || (d === bd && f.rank < best.rank)) { best = f; bd = d; } });
      rest.splice(rest.indexOf(best), 1);
      best.m.sort(function (a, b) { return a.r - b.r || a.k - b.k; });
      items.push({ n: items.length + 1, p: best.p, m: best.m, at: cur ? bd : 0, from: cur ? L[bd].i : 0 });
      cur = best;
    }
    // وصف وجه كل راوٍ له أكثر من مسار
    var cnt = {};
    items.forEach(function (it) { it.m.forEach(function (m) { cnt[m.r] = (cnt[m.r] || 0) + 1; }); });
    var vary = {};
    items.forEach(function (it) { it.m.forEach(function (m) { var w = vary[m.r] = vary[m.r] || {}; m.v.forEach(function (v) { for (var q in v) (w[q] = w[q] || {})[v[q]] = 1; }); }); });
    items.forEach(function (it) {
      it.m.forEach(function (m) {
        m.d = [];
        if (cnt[m.r] < 2) return;
        VO.forEach(function (q) {
          if (!vary[m.r][q] || Object.keys(vary[m.r][q]).length < 2) return;
          var s = {}; m.v.forEach(function (v) { s[v[q]] = 1; }); s = Object.keys(s);
          if (s.length === 1 && VN[q][s[0]] && m.d.indexOf(VN[q][s[0]]) < 0) m.d.push(VN[q][s[0]]);
        });
        L.forEach(function (l, i) {           // خلاف الراوي في موضع بعينه
          var e = entries(l.t, m.r).filter(function (x) { return !x[1]; }), u = {};
          e.forEach(function (x) { u[x[0]] = 1; });
          if (Object.keys(u).length < 2) return;
          var lab = it.p[i] ? l.t.o[it.p[i] - 1][0] : l.t.d;
          if (lab && m.d.indexOf(lab) < 0) m.d.push(lab);
        });
      });
      it.t = L.map(function (l, i) { return { i: l.i, l: l, o: it.p[i], lab: it.p[i] ? l.t.o[it.p[i] - 1][0] : l.t.d }; }).slice(it.at);
      it.rv = it.t.some(function (x) { return x.o && x.l.t.r; });
    });
    // التحقق: كل راوٍ بكل وجه مأذون به في بند واحد لا غير
    var ok = true, tot = 0, sS = {};
    items.forEach(function (it) { var s = it.p.join(','); if (sS[s]) ok = false; sS[s] = it; tot += it.m.length; });
    all.forEach(function (ps, r) { ps.forEach(function (p) { var s = p.p.filter(function (x, i) { return keep[i]; }).join(','), it = sS[s]; if (!it || it.m.filter(function (m) { return m.r === r; }).length !== 1) ok = false; }); });
    if (tot !== pairs) ok = false;
    return { items: items, loci: L, words: words, ok: ok, pairs: pairs, rawis: Object.keys(cnt).length };
  }
  function who(m) {                    // أسماء أصحاب البند، والإمام إذا اتفق راوياه
    var o = [], i = 0, by = {};
    m.forEach(function (x) { (by[x.r] = by[x.r] || []).push(x); });
    for (i = 0; i < 10; i++) {
      var a = by[2 * i], b = by[2 * i + 1], t = function (x) { return x.map(function (y) { return y.d.join('، '); }).join(' | '); };
      if (a && b && t(a) === t(b)) o.push({ n: IM[i], d: t(a), r: 2 * i });
      else { if (a) o.push({ n: RN[2 * i], d: t(a), r: 2 * i }); if (b) o.push({ n: RN[2 * i + 1], d: t(b), r: 2 * i + 1 }); }
    }
    o.sort(function (x, y) { return x.r - y.r; });
    return o;
  }
  var X = { compute: compute, who: who, RN: RN, IM: IM, loci: loci };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else G.JamCore = X;
})(this);

/* جمع القراءات بالعشر الصغرى (طلب الشيخ أحمد ٢٢ ديسمبر ٢٠٢٦): الشاشة.
   بيانات الخلاف في data/jam.json، وشاهد كل خلاف من الشاطبية أو الدرة في data/mutun. */
window.Jam=(function(){
'use strict';
const C=()=>window.MushafCtx, K=window.JamCore;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cnt=(n,a)=>n===1?a[0]:n===2?a[1]:AR(n)+' '+(n%100>=3&&n%100<=10?a[2]:n%100>=11?a[3]:a[4]);
const BAND=['بند واحد','بندان','بنود','بندًا','بند'], WAJH=['وجه واحد','وجهان','أوجه','وجهًا','وجه'];
const FILE='data/jam.json?v=2';
let D=null, LD=null; const MT={};
const load=()=>D?Promise.resolve(D):LD||(LD=fetch(FILE).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }).then(j=>D=j).catch(e=>{ LD=null; throw e; }));
async function matn(k){ if(MT[k]) return MT[k]; const r=await fetch('data/mutun/'+k+'.json?v=2'); if(!r.ok) throw new Error('http '+r.status); const j=await r.json(), L=[null]; j.chapters.forEach(c=>c.b.forEach(b=>L.push(b))); return MT[k]=L; }
const S={s:1,a1:1,w1:0,a2:1,w2:null,m:0}; let R=null, pend=false, pick='', grp=-1;
const SEVEN=16383;
const A=(s,a)=>C().idx()[s+':'+a], W=a=>a.u.split(' '), nAy=s=>{ let n=0; while(A(s,n+1)) n++; return n; };
const sura=s=>C().D().names[s-1];

function css(){ if(document.getElementById('jamCss')) return; const e=document.createElement('style'); e.id='jamCss'; e.textContent=`
#jamD{background:#fff;color:var(--ink)}
#jamD .bd{padding:8px 12px 22px}
#jamD input[type=search]{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink)}
#jamD .jr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#jamD .jr button,#jamD .jp button{font:inherit;font-size:15px;padding:6px 12px;border-radius:18px;border:1px solid #cfe3d6;background:#fff;color:#1f5f35}
#jamD .jr button[aria-pressed=true],#jamD .jr button[aria-expanded=true],#jamD .jp button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
#jamD .jp{border:1px solid var(--line);border-radius:14px;padding:8px;margin-top:8px}
#jamD .jp .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:5px}
#jamD .jp .g+.g{border-top:1px solid var(--line);margin-top:7px;padding-top:7px}
#jamD .jp .n{grid-template-columns:repeat(auto-fill,minmax(52px,1fr))}
#jamD .jp button{padding:6px 4px;border-radius:10px}
#jamD .hit{display:block;width:100%;text-align:start;font:inherit;padding:7px 10px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);margin-top:6px}
#jamD .q{font-family:'Amiri Quran Local',serif;font-size:25px;line-height:2.05}
#jamD .hit .q{font-size:19px;line-height:1.9}
#jamD .ps{margin-top:10px;padding:4px 10px;border:1px solid var(--line);border-radius:14px}
#jamD .ps span{cursor:pointer;border-radius:8px;padding:0 2px;color:#a9b3ae}
#jamD .ps span.on{color:var(--ink)}
#jamD .ps span.p1{background:#fff2c2;color:var(--ink)}
#jamD .ok{margin:10px 2px 2px;font-size:15px;color:var(--soft)}
#jamD .ok b{color:var(--green)}
#jamD .it{border:1px solid var(--line);border-radius:14px;margin-top:10px;padding:8px 10px;background:#fff}
#jamD .it .h{display:flex;gap:8px;align-items:flex-start}
#jamD .it .no{flex:0 0 auto;min-width:26px;height:26px;border-radius:13px;background:var(--green);color:#fff;font-size:15px;display:flex;align-items:center;justify-content:center;padding:0 4px;box-sizing:border-box}
#jamD .it .wh{flex:1;font-size:17px;line-height:1.7}
#jamD .it .wh b{color:var(--green)}
#jamD .it .wh small{color:var(--soft);font-size:14px}
#jamD .it .q i{font-style:normal;color:#b3261e}
#jamD .lb{display:flex;flex-direction:column;gap:5px}
#jamD .lb>button{font:inherit;font-size:15px;line-height:1.6;text-align:start;padding:4px 10px;border:1px solid #e4ebe7;border-radius:10px;background:#fff;color:var(--ink)}
#jamD .lb>button u{text-decoration:none;font-family:'Amiri Quran Local',serif;color:#b3261e;font-size:17px}
#jamD .lb>button[aria-expanded=true]{border-color:var(--green)}
#jamD .rv{font-size:13px;color:#8a5a00;border:1px solid #e7cf9b;border-radius:9px;padding:1px 7px;white-space:nowrap}
#jamD .ev{border-inline-start:3px solid var(--green);padding:4px 10px;font-size:15px;line-height:1.8}
#jamD .ev .bt{margin-top:6px;font-size:17px;line-height:2;text-align:center}
#jamD .ev .bt small{display:block;color:var(--soft);font-size:13px;line-height:1.5}
#jamD .nt{font-size:14px;color:var(--soft);line-height:1.8;margin-top:14px}`; document.head.appendChild(e); }

function dlg(){ let d=document.getElementById('jamD'); if(d) return d; try{ window.Adawat&&Adawat.style(); }catch(e){} css();
  d=document.createElement('dialog'); d.id='jamD'; d.className='idx wd adw'; d.setAttribute('aria-label','جمع القراءات');
  d.innerHTML='<div class="top"><b>جمع القراءات</b><button class="x">إغلاق</button></div><div class="bd"><input type="search" id="jamQ" placeholder="اكتب آية أو جزءًا منها" aria-label="اكتب آية أو جزءًا منها" autocomplete="off"><div id="jamH"></div><div class="jr" id="jamR"></div><div id="jamP"></div><div class="ps q" id="jamT"></div><div id="jamO"></div></div>';
  d.querySelector('.x').onclick=()=>d.close(); document.body.appendChild(d);
  let tm=0; const Q=d.querySelector('#jamQ'); Q.oninput=()=>{ clearTimeout(tm); tm=setTimeout(hits,220); };
  Q.onkeydown=e=>{ if(e.key==='Enter'){ clearTimeout(tm); hits(); const b=d.querySelector('#jamH .hit'); if(b) b.click(); Q.blur(); } };
  d.addEventListener('click',click); return d; }

let HT=[];
function hits(){ const d=dlg(), v=d.querySelector('#jamQ').value.trim(), H=d.querySelector('#jamH'); HT=[]; if(!v){ H.innerHTML=''; return; }
  const ref=Adawat.parseRef(v), a=ref&&A(ref.s,ref.a); if(a) HT.push({s:a.s,a1:a.a,w1:0,a2:a.a,w2:null});
  const r=Adawat.search(v), nq=Adawat.norm(v);
  for(const x of r.list.slice(0,60)){ const ws=[...x.ws].sort((p,q)=>p-q); if(!ws.length) continue; const o={s:x.a.s,a1:x.a.a,w1:ws[0],a2:x.a.a,w2:null};
    if(x.cont){ let t=''; for(let i=ws[0];i<x.W.length;i++) t+=Adawat.norm(x.W[i]); const N=W(x.cont); let j=-1; while(t.length<nq.length&&j<N.length-1) t+=Adawat.norm(N[++j]); o.a2=x.cont.a; o.w2=j; }
    else { let e=ws[0]; while(x.ws.has(e+1)) e++; o.w2=e; }
    HT.push(o); if(HT.length>=4) break; }
  H.innerHTML=HT.length?HT.map((o,i)=>'<button class="hit" data-h="'+i+'"><span class="q">'+esc(o.w2==null?short(W(A(o.s,o.a1))):short(words(o).map(x=>x.t)))+'</span><br><small>سورة '+esc(sura(o.s))+'، الآية '+AR(o.a1)+(o.a2!==o.a1?' إلى '+AR(o.a2):'')+'</small></button>').join(''):'<div class="ok">لم أجد هذا النص في المصحف.</div>'; }
const short=L=>L.length>14?L.slice(0,14).join(' ')+' …':L.join(' ');

function words(o){ const out=[]; for(let a=o.a1;a<=o.a2;a++){ const L=W(A(o.s,a)); L.forEach((t,w)=>{ if(a===o.a1&&w<o.w1||a===o.a2&&o.w2!=null&&w>o.w2) return; out.push({s:o.s,a,w,t}); }); } return out; }
function set(o){ Object.assign(S,o); pend=false; pick=''; draw(); try{ localStorage.setItem('mus.jam',JSON.stringify(S)); }catch(e){} }

function head(){ const d=dlg(), whole=S.w1===0&&S.w2==null;
  d.querySelector('#jamR').innerHTML=[['s','سورة '+sura(S.s)],['a1',(S.a1===S.a2?'الآية ':'من الآية ')+AR(S.a1)],['a2','إلى '+AR(S.a2)]].map(([k,t])=>'<button data-pk="'+k+'" aria-expanded="'+(pick===k)+'">'+esc(t)+'</button>').join('')
    +(whole?'':'<button data-all="1">الآية كاملة</button>')+'<button data-m="0" aria-pressed="'+!S.m+'">العشر الصغرى</button><button data-m="'+SEVEN+'" aria-pressed="'+!!S.m+'">السبع</button>';
  const P=d.querySelector('#jamP'); if(!pick){ P.innerHTML=''; } else {
    const isS=pick==='s', N=isS?114:nAy(S.s), st=isS?10:20, cur=S[pick], g=grp<0?Math.floor((cur-1)/st):grp; let h='<div class="jp">';
    if(N>st){ h+='<div class="g">'; for(let i=0;i*st<N;i++) h+='<button data-g="'+i+'" aria-pressed="'+(i===g)+'">'+AR(i*st+1)+'–'+AR(Math.min(N,(i+1)*st))+'</button>'; h+='</div>'; }
    h+='<div class="g'+(isS?'':' n')+'">'; for(let i=g*st+1;i<=Math.min(N,(g+1)*st);i++) if(isS||pick==='a1'||i>=S.a1&&i<S.a1+10) h+='<button data-v="'+i+'" aria-pressed="'+(i===cur)+'">'+(isS?esc(sura(i)):AR(i))+'</button>'; P.innerHTML=h+'</div></div>'; }
  let h=''; for(let a=S.a1;a<=S.a2;a++) W(A(S.s,a)).forEach((t,w)=>{ const on=!(a===S.a1&&w<S.w1||a===S.a2&&S.w2!=null&&w>S.w2); h+='<span data-w="'+a+':'+w+'"'+(on?' class="on"':'')+'>'+esc(t)+'</span> '; });
  d.querySelector('#jamT').innerHTML=h; }

const NM=m=>{ const o=[]; for(let i=0;i<10;i++){ const x=m>>(2*i)&3; if(x===3) o.push(K.IM[i]); else if(x) o.push(K.RN[2*i+(x===2?1:0)]); } return o.join('، '); };
const PRE={hwq:'وقف حمزة: ',hw:'وقفًا: ',ha_sakt:''};
const lab=x=>(PRE[x.l.t.k]||'')+(x.lab||'على الأصل');
function rows(it){ const g=new Map(), own=it.t.some(x=>x.o&&x.i===it.from); it.t.forEach((x,z)=>{ if(!x.lab) return; if(!x.o&&!(it.n>1&&z===0&&!own)) return; const k=lab(x); if(!g.has(k)) g.set(k,{x,z:[],w:[]}); const r=g.get(k); r.z.push(it.at+z); const t=R.words[x.i].t; if(r.w[r.w.length-1]!==t) r.w.push(t); }); return g; }
function draw(){ const d=dlg(); head(); const O=d.querySelector('#jamO'); O.innerHTML='<div class="ok">جارٍ الجمع…</div>';
  load().then(()=>{ R=K.compute(D,words(S),S.m||0); const all=S.m?SEVEN:1048575; let h='<div class="ok">'+(R.ok?'<b>'+cnt(R.items.length,BAND)+'</b>، تحقّق البرنامج: '+AR(R.rawis)+' راويًا، '+cnt(R.pairs,WAJH)+'، لم ينقص منها شيء ولم يتكرر.':'<b style="color:#b3261e">لم يكتمل التحقق من هذا المقطع، فلا تعتمد عليه.</b>')+'</div>';
    R.items.forEach((it,n)=>{ let ms=0; it.m.forEach(m=>ms|=1<<m.r); const w=K.who(it.m), full=ms===all&&!w.some(x=>x.d);
      const red=new Set(it.t.filter(x=>x.o).map(x=>x.i));
      h+='<div class="it" data-n="'+n+'"><div class="h"><span class="no">'+AR(it.n)+'</span><div class="wh">'+(full?'<b>'+(S.m?'القراء السبعة':'القراء العشرة')+'</b>':((L)=>L[0]+(L.length>1?' <small>ويندرج معه</small> '+L.slice(1).join('، '):''))(w.map(x=>'<b>'+esc(x.n)+'</b>'+(x.d?' <small>('+esc(x.d.split(' | ').join(' أو '))+')</small>':''))))+'</div>'+(it.rv?'<span class="rv">للمراجعة</span>':'')+'</div>'
        +'<div class="q">'+(it.from?'… ':'')+R.words.slice(it.from).map((x,i)=>red.has(i+it.from)?'<i>'+esc(x.t)+'</i>':esc(x.t)).join(' ')+'</div><div class="lb">';
      let q=0; rows(it).forEach((r,k)=>{ h+='<button data-z="'+r.z[0]+'" aria-expanded="false"><u>'+esc(r.w.slice(0,4).join('، ')+(r.w.length>4?' …':''))+'</u> '+esc(k)+'</button>'; q++; }); h+='</div></div>'; });
    h+='<div class="nt">اضغط أي وجه لترى أصحابه وشاهده من المتن. النص مكتوب برواية حفص، والكلمة الحمراء فيها خلاف.<br>لا يُعَدّ هنا العارض للسكون، ولا الروم والإشمام في غير وقف حمزة وهشام، ولا مدّ عاصم خمسًا. وما كُتب عليه «للمراجعة» فيه تفصيل، فاعرضه على شيخك.</div>';
    O.innerHTML=h; }).catch(()=>{ O.innerHTML='<div class="ok">تعذّر تحميل بيانات الجمع، فتأكد من الاتصال بالإنترنت ثم أعد المحاولة.</div>'; }); }

async function evid(b){ const nx=b.nextElementSibling; if(nx&&nx.className==='ev'){ nx.remove(); b.setAttribute('aria-expanded','false'); return; }
  const l=R.loci[+b.dataset.z], t=l.t, e=document.createElement('div'); e.className='ev'; b.setAttribute('aria-expanded','true'); b.after(e);
  const lim=S.m||1048575; let used=0; const line=(a,m)=>'<div><b>'+esc((PRE[t.k]||'')+a)+'</b>: '+esc(NM(m))+'</div>'; let h='';
  t.o.forEach(o=>{ let m=0; o[1].forEach(g=>m|=g[0]); used|=m; if(m&lim) h+=line(o[0],m&lim); }); let c=lim&~used; (t.c||[]).forEach(g=>c|=g[0]&lim);
  if(c&&t.d) h+=line(t.d,c);
  e.innerHTML='<div class="q" style="font-size:20px;line-height:1.8">'+esc(R.words[l.i].t)+'</div>'+h+(t.r?'<div class="rv" style="display:inline-block;white-space:normal">للمراجعة على شيخك</div>':'');
  for(const x of t.b||[]){ const k=x[0]==='S'?'shatibiyya':x[0]==='D'?'durrah':'tayyiba'; try{ const L=await matn(k), v=L[+x.slice(1)]; if(v) e.insertAdjacentHTML('beforeend','<div class="bt">'+esc(v[0])+'<br>'+esc(v[1])+'<small>'+(k==='shatibiyya'?'الشاطبية':k==='durrah'?'الدرة':'الطيبة')+'، البيت '+AR(x.slice(1))+'</small></div>'); }catch(q){} } }

function click(e){ const t=e.target, b=t.closest('button,[data-w]'); if(!b) return; const x=b.dataset;
  if(x.h!=null){ const o=HT[+x.h]; dlg().querySelector('#jamH').innerHTML=''; dlg().querySelector('#jamQ').value=''; set(o); return; }
  if(x.pk){ pick=pick===x.pk?'':x.pk; grp=-1; head(); return; }
  if(x.g!=null){ grp=+x.g; head(); return; }
  if(x.all){ set({w1:0,w2:null}); return; }
  if(x.m!=null){ set({m:+x.m}); return; }
  if(x.v){ const v=+x.v; if(pick==='s') set({s:v,a1:1,a2:1,w1:0,w2:null}); else if(pick==='a1') set({a1:v,a2:v,w1:0,w2:null}); else set({a2:v,w2:null}); return; }
  if(x.w){ const [a,w]=x.w.split(':').map(Number);
    if(!pend){ pend={a,w}; dlg().querySelectorAll('#jamT span').forEach(s=>s.classList.toggle('p1',s===b)); return; }
    let p=pend, q={a,w}; if(q.a<p.a||q.a===p.a&&q.w<p.w) [p,q]=[q,p]; const last=W(A(S.s,q.a)).length-1; set({a1:p.a,w1:p.w,a2:q.a,w2:q.w===last?null:q.w}); return; }
  if(x.z!=null) evid(b); }

function open(o){ const d=dlg(); if(o) set(Object.assign({m:S.m},o)); else { let v=null; const s=C().sel&&C().sel(); if(s) v={s:s.s,a1:s.a,w1:0,a2:s.a,w2:null}; else try{ v=JSON.parse(localStorage.getItem('mus.jam')); }catch(e){}
    if(!v||!A(v.s,v.a1)||!A(v.s,v.a2)){ const p=C().ayahsOfPage(C().page())[0]; v={s:p?p.s:1,a1:p?p.a:1,w1:0,a2:p?p.a:1,w2:null}; } set(v); }
  try{ if(!d.open) d.showModal(); }catch(e){ d.setAttribute('open',''); } d.scrollTop=0; }
// زر في نافذة الكلمة: جمع الآية من هذه الكلمة
const btn=(a,wi)=>!LIVE&&!/[?&]jam/.test(location.search)?'':'<div style="margin:2px 0 8px"><button type="button" class="jamGo" data-s="'+a.s+'" data-a="'+a.a+'" data-w="'+(wi>0?wi:0)+'" style="font:inherit;font-size:16px;padding:7px 14px;border-radius:18px;border:1px solid var(--green);background:#fff;color:var(--green)">جمع القراءات في هذه الآية</button></div>';
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.jamGo'); if(!b) return; try{ document.getElementById('wd').close(); }catch(x){} open({s:+b.dataset.s,a1:+b.dataset.a,w1:0,a2:+b.dataset.a,w2:null}); });

const IC='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h5c3 0 3 7 6 7h5M4 12h11M4 19h5c3 0 3-7 6-7M17 9l3 3-3 3"/></svg>';
function add(){ const g=document.querySelector('#toolsD .tgrid'); if(!g||document.getElementById('jamBtn')) return !!g; const b=document.createElement('button'); b.id='jamBtn'; b.type='button'; b.innerHTML=IC+' جمع القراءات'; b.onclick=()=>{ if(C()&&C().ayat) open(); }; g.appendChild(b); return true; }
const LIVE=true; if(LIVE||/[?&]jam/.test(location.search)) if(!add()) document.addEventListener('DOMContentLoaded',add); if(LIVE||/[?&]jam/.test(location.search)) setTimeout(add,1500);
// رابط مباشر للتجربة: ?jam=2:31 أو ?jam=2:31:0:31:4
(function(){ const m=/[?&]jam=([\d:]+)/.exec(location.search); if(!m) return; const v=m[1].split(':').map(Number);
  const t=setInterval(()=>{ if(!C()||!C().ayat||!C().ayat()||!C().ayat().length||!window.Adawat) return; clearInterval(t); open({s:v[0],a1:v[1]||1,w1:v[2]||0,a2:v[3]||v[1]||1,w2:v[4]==null?null:v[4]}); },300); })();
return {open,btn,words,state:S};
})();
