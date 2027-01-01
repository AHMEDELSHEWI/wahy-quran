// الحصاد والطلاب والخطط الجاهزة (طلب الشيخ أحمد، ٢٤ ديسمبر ٢٠٢٦: «استفد كذلك من تطبيق مفصل إن أمكن»). الفكرة من «مُفصّل»، والحصاد هنا يُملأ من التسميع نفسه لا بعلامات توضع باليد.
// The harvest: an ayah counts only when it was recited with the corrector listening, in the riwaya that was read.
//   متلوّ   = recited, the text shown or hidden.   محفوظ = recited with the text hidden whole and no reminder, and no word, letter or vowel wrong (a madd or ghunnah slip is no loss of memory).
//   مراجَع = something already memorised on an earlier day, recited from memory again.
// Kept in mus.hs: b[riwaya] = one hex letter per ayah (1 recited, 2 memorised, 4 reviewed, 8 the last time from memory had a mistake),
//   d[day][riwaya] = [memorised, reviewed, recited, words, red], t = today's ayat one by one (so an ayah said twice, or a mark he took off, is counted once and right).
// Students (one phone, no account): each has his own copy of the personal keys (HasadWho in index.html's head swaps them before any script reads them).
const Hasad=(()=>{
  const K='mus.hs', N=6236, DAY=864e5; let C=null;
  const ld=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))||d; }catch(e){ return d; } }, sv=(k,v)=>{ const t=JSON.stringify(v); try{ window.Keep?Keep.put(k,t):localStorage.setItem(k,t); }catch(e){} };
  const AR=n=>String(n).replace('.','٫').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const today=()=>{ const t=Date.now(); return Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/DAY); };
  const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'], wd=n=>WD[new Date(n*DAY).getUTCDay()];
  const CN=(n,one,two,few,many)=>{ const m=n%100; return n===1?one:n===2?two:AR(n)+' '+(m>=3&&m<=10?few:m>10?many:many.replace(/ًا$/,'')); };
  const aya=n=>CN(n,'آية واحدة','آيتان','آيات','آية'), day_=n=>CN(n,'يوم واحد','يومان','أيام','يومًا');
  const fresh=()=>({v:1,b:{},d:{},t:{n:0,r:{}}});
  let H; const rd=()=>{ H=ld(K,null); if(!H||H.v!==1||!H.b||!H.d||!H.t) H=fresh(); }; rd(); addEventListener('storage',e=>{ if(e.key===K) rd(); });   // the program open twice: what the other one saved is read again
  const bits=(k,i)=>{ const s=H.b[k]; return s?parseInt(s[i],16)||0:0; };
  const put=(k,i,v)=>{ let s=H.b[k]; if(!s||s.length!==N) s=H.b[k]='0'.repeat(N); H.b[k]=s.slice(0,i)+v.toString(16)+s.slice(i+1); };
  const cur=()=>{ try{ return C.Riw.cur()||'hafs'; }catch(e){ return 'hafs'; } };

  // ---------- from memory or not ----------
  let live=false, offAt=0, offHid=false;
  const CX=()=>window.MushafCtx, hidNow=()=>{ try{ return CX().hidden()&&(localStorage.getItem('mus.hideLvl')||'full')==='full'; }catch(e){ return false; } };
  function on(){ live=true; }
  function off(){ if(live){ live=false; offAt=Date.now(); offHid=hidNow(); offAny=hidAny(); } }
  // «تسميع» for the wirds (himma.js): the text hidden in any way but the faint one, and not said to him by the reciter just before
  let offAny=false; const hidAny=()=>{ try{ return CX().hidden()&&localStorage.getItem('mus.hideLvl')!=='faint'; }catch(e){ return false; } };
  const mem=a=>(live||Date.now()-offAt>6e5?hidAny():offAny)&&!(window.Fath&&Fath.helped(a.s+':'+a.a));
  // judged after he stopped («بعد الانتهاء»): as the page was when he stopped
  const fromMem=a=>{ if(!(live||Date.now()-offAt>6e5?hidNow():offHid)) return false; const k=a.s+':'+a.a; if(window.Fath&&Fath.helped(k)) return false;   // the reciter had just said it to him (التلقين)
    return !ld('mus.peek',[]).some(p=>p.k===k&&Date.now()-p.t<9e5); };
  const JALI=/^(stray|letter|haraka|insert|delete|shadda|farsh|word|mine)$/;

  // ---------- an ayah finished ----------
  function roll(n){ const T=H.t; if(T.n===n) return; if(T.n) for(const k in T.r){ const s=sumDay(T.r[k]); (H.d[T.n]=H.d[T.n]||{})[k]=s; } H.t={n,r:{}};
    const ds=Object.keys(H.d).map(Number).sort((x,y)=>x-y); while(ds.length>400) delete H.d[ds.shift()]; }
  // [m, red, words]: m = 0 recited, 1 memorised today, 2 reviewed, 3 from memory with a slip, not memorised yet
  const sumDay=r=>{ const o=[0,0,0,0,0]; for(const i in r){ const x=r[i]; o[2]++; if(x[0]===1) o[0]++; if(x[0]===2) o[1]++; o[3]+=x[2]; o[4]+=Math.min(x[1],x[2]); } return o; };
  function ayah(i,a,errs){ if(i<0||!a) return; const n=today(), k=cur(); roll(n); const red=errs.filter(e=>e.sev==='red'), R=H.t.r[k]||(H.t.r[k]={}), old=R[i], mem=fromMem(a);
    if(old&&old[0]&&!mem) return;   // said from memory today already: reading it again from the page takes nothing away
    const was=bits(k,i), had=(was&2)&&!(old&&old[0]===1), slip=red.some(e=>JALI.test(e.kind)); let m=0; if(mem) m=had?2:slip?(old&&old[0]===1?1:3):1;
    R[i]=[m,red.length,a.u.split(' ').length]; let v=was|1; if(m===1) v|=2; if(m===2) v|=4; if(mem) v=red.length?v|8:v&~8; put(k,i,v); sv(K,H); if(mem) plan(k); }
  // read from the page and heard by the light listening (tilawa.js): متلوّ, with no word judged
  function read(i){ const n=today(), k=cur(); roll(n); const R=H.t.r[k]||(H.t.r[k]={}); if(R[i]) return; R[i]=[0,0,0]; put(k,i,bits(k,i)|1); clearTimeout(rdT); rdT=setTimeout(()=>sv(K,H),1500); } let rdT=0;
  // «قراءتي صحيحة، والبرنامج مخطئ» and its undo: only the ayah whose marks that press changed is counted again
  const reds=()=>{ const o={}; try{ const L=CX().lastErrs()||{}; for(const q in L) o[q]=(L[q]||[]).filter(e=>e.sev==='red'); }catch(e){} return o; };
  function redo(B){ if(!C||!CX()) return; const A=reds(), k=cur(), R=H.t.r[k]; if(!R||H.t.n!==today()) return; let ch=0;
    for(const q in A){ const df=A[q].length-(B[q]||A[q]).length; if(!df&&A[q].some(e=>JALI.test(e.kind))===(B[q]||A[q]).some(e=>JALI.test(e.kind))) continue; const a=CX().idx()[q], i=a?C.ayat.indexOf(a):-1, x=R[i]; if(!x) continue; ch=1; x[1]=Math.max(0,x[1]+df);
      const slip=x[1]>0&&A[q].some(e=>JALI.test(e.kind)); let v=bits(k,i); if(x[0]===3&&!slip){ x[0]=1; v|=2; } else if(x[0]===1&&slip){ x[0]=3; v&=~2; } if(x[0]) v=x[1]?v|8:v&~8; put(k,i,v); }
    if(ch){ sv(K,H); plan(k); } }
  document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-okerr],[data-okundo]')){ const B=reds(); setTimeout(()=>redo(B),50); } },true);
  // ayat said from memory today in this riwaya: i -> number of red marks
  function memToday(k){ const o=new Map(), T=H.t; if(T.n!==today()) return o; const R=T.r[k||cur()]||{}; for(const i in R) if(R[i][0]) o.set(+i,R[i][1]); return o; }
  let plT=0; function plan(k){ clearTimeout(plT); plT=setTimeout(()=>{ try{ window.Hifz&&Hifz.heard(memToday(k),k); }catch(e){ console.warn(e); } },400); }

  // ---------- the counts ----------
  let AD=null, ADp=null; const ADK={warsh:'warsh',qalun:'warsh',duri_abi_amr:'duri_abi_amr',susi:'duri_abi_amr',bazzi:'bazzi',qunbul:'bazzi'}, NOAD=/^(hisham|ibn_dhakwan|ibn_wardan|ibn_jammaz|ruways|rawh)$/;
  const adad=()=>AD?Promise.resolve(AD):ADp||(ADp=fetch('data/adad.json?v=2').then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(j=>AD=j).catch(()=>{ ADp=null; return null; }));
  let SC='all';
  const scopes=()=>{ const L=[]; try{ for(const [,ks] of C.Riw.IM) for(const k of ks) if(H.b[k]) L.push(k); }catch(e){ L.push(...Object.keys(H.b)); } return L; };
  // bits of every ayah in the scope; «كل الروايات» also holds what was recited before this page began to count
  function all(){ const o=new Uint8Array(N); if(SC!=='all'){ const s=H.b[SC]; if(s) for(let i=0;i<N;i++) o[i]=parseInt(s[i],16)||0; return o; }
    const L=ld('mus.hml',[]); for(let i=0;i<N;i++) if(L[i]) o[i]=1; for(const k in H.b){ const s=H.b[k]; for(let i=0;i<N;i++){ const v=parseInt(s[i],16); if(v) o[i]|=v; } } return o; }
  // the ayat of the scope's own count whose words were all covered
  function count(o,bit){ const M=SC!=='all'&&AD&&ADK[SC]?AD[ADK[SC]]:null; if(!M){ let n=0; for(let i=0;i<N;i++) if(o[i]&bit) n++; return n; }
    let n=0, i=0; while(i<N){ const s=C.ayat[i].s, L=M.m[s]; let j=i, k=0; const ok=new Map(); for(;j<N&&C.ayat[j].s===s;j++){ const c=!!(o[j]&bit); if(!L){ if(c) n++; continue; } const a=C.ayat[j].a; while(k+1<L.length&&L[k+1][0]<=a) k++; if(L[k][1]==null) continue;
        for(let r=a+L[k][1];r<=a+L[k][2];r++) ok.set(r,(ok.get(r)??true)&&c); } ok.forEach(v=>{ if(v) n++; }); i=j; } return n; }
  const total=()=>SC!=='all'&&AD&&ADK[SC]?AD[ADK[SC]].n:N;
  const words=i=>C.ayat[i].u.split(' ').length;
  function pagesOf(o,bit){ let n=0; const P=C.D.pages; for(let p=1;p<=604;p++){ const a=P[p]-1, b=(p<604?P[p+1]:N+1)-2; let ok=b>=a; for(let i=a;i<=b;i++) if(!(o[i]&bit)){ ok=false; break; } if(ok) n++; } return n; }
  const KIN=[['محفوظ','#1a7f4e',2],['مراجَع','#c98500',4],['متلوّ','#3f6fb5',1]];
  const pc=(n,t)=>{ const x=100*n/t; return AR(n&&x<0.1?0.1:x<10?Math.round(x*10)/10:Math.floor(x))+'٪'; };
  const rn=k=>{ try{ return C.Riw.SN[k]||k; }catch(e){ return k; } };

  // ---------- «نصيبك من المصحف» ----------
  function rings(o){ const T=total(), v=KIN.map(x=>count(o,x[2])), R=[54,41,28];
    const arc=(r,f,c)=>'<circle cx="64" cy="64" r="'+r+'" fill="none" stroke="'+c+'" stroke-opacity=".13" stroke-width="9"/>'+(f>0?'<circle cx="64" cy="64" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="'+Math.max(0.6,Math.min(100,100*f)).toFixed(2)+' 100" transform="translate(128 0) scale(-1 1) rotate(-90 64 64)"/>':'');
    return '<div class="hsR"><svg viewBox="0 0 128 128" role="img" aria-label="'+KIN.map((x,i)=>x[0]+' '+pc(v[i],T)).join('، ')+'">'+KIN.map((x,i)=>arc(R[i],v[i]/T,x[1])).join('')+'</svg><div>'
      +KIN.map((x,i)=>'<p><i style="background:'+x[1]+'"></i><span>'+x[0]+'</span><b>'+AR(v[i])+'</b><small>'+pc(v[i],T)+'</small></p>').join('')+'</div></div>'; }
  function share(){ const o=all(), S=scopes(); let h='';
    if(S.length) h+='<div class="hsS">'+['all',...S].map(k=>'<button data-hss="'+k+'" aria-pressed="'+(k===SC)+'">'+(k==='all'?'كل الروايات':E(rn(k)))+'</button>').join('')+'</div>';
    h+=rings(o); let w=0; for(let i=0;i<N;i++) if(o[i]&2) w+=words(i); const p=pagesOf(o,2), T=total();
    h+='<p class="small">'+(w?'محفوظك '+CN(w,'كلمة واحدة','كلمتان','كلمات','كلمة')+(p?'، ومنه '+CN(p,'صفحة كاملة','صفحتان كاملتان','صفحات كاملة','صفحة كاملة'):'')+'. ':'')+'المجموع '+AR(T)+' آية'+(SC==='all'?' بالعدّ الكوفي':ADK[SC]?AD?' بعدّ مصحف '+E(rn(SC)):'':NOAD.test(SC)?' بالعدّ الكوفي، وليس في البرنامج عدّ هذه الرواية':' بالعدّ الكوفي')+'.</p>';
    h+='<details class="hsD"><summary>ما معنى هذه الأعداد؟</summary><p class="small"><b>المحفوظ</b> ما سمّعتَه والنص مخفي بلا خطأ في كلمة ولا حرف ولا حركة. <b>المراجَع</b> محفوظ أعدتَه غيبًا في يوم آخر. <b>المتلوّ</b> كل ما قرأتَه والبرنامج يسمع.</p></details>';
    const hz=window.Hifz&&Hifz.byHand?Hifz.byHand(o):0; if(hz&&SC==='all') h+='<p class="small">وسجّلتَ بيدك في خطة الحفظ '+aya(hz)+' لم تُسمَّع هنا بعد.</p>';
    return h; }

  // ---------- «السور» ----------
  let SP=0; function surahs(){ const o=all(), L=[]; for(let i=0,s=0;i<N;){ s=C.ayat[i].s; const x={s,a:i,n:0,v:[0,0,0],go:-1,wk:-1,un:-1}; for(;i<N&&C.ayat[i].s===s;i++){ x.n++; const b=o[i]; KIN.forEach((q,j)=>{ if(b&q[2]) x.v[j]++; }); if(b&8&&x.wk<0) x.wk=i; if(!(b&2)&&x.go<0) x.go=i; if(!b&&x.un<0) x.un=i; } if(x.v[2]) L.push(x); }
    if(!L.length) return '<p class="small">تظهر هنا كل سورة سمّعتَ منها آية.</p>';
    const per=Math.max(5,Math.min(14,Math.floor((innerHeight-290)/39))), np=Math.ceil(L.length/per); SP=Math.max(0,Math.min(SP,np-1));
    return leg()+'<div class="hsL">'+L.slice(SP*per,SP*per+per).map(x=>{ const g=x.wk>=0?x.wk:x.v[0]&&x.go>=0?x.go:x.un>=0?x.un:x.a; return '<button data-hsg="'+g+'"><b>'+E(C.D.names[x.s-1])+'</b><span>'+KIN.map((q,j)=>'<i><i style="width:'+(100*x.v[j]/x.n).toFixed(1)+'%;background:'+q[1]+'"></i></i>').join('')+'</span><small>'+(x.wk>=0?'فيها ما يُراجَع':x.v[0]?'حفظتَ '+pc(x.v[0],x.n):'تلوتَ '+pc(x.v[2],x.n))+'</small></button>'; }).join('')+'</div>'
      +(np>1?'<div class="hmOrdN"><button data-hsp="-1"'+(SP?'':' disabled')+'>السابقة</button><span class="small">'+AR(SP+1)+' من '+AR(np)+'</span><button data-hsp="1"'+(SP<np-1?'':' disabled')+'>التالية</button></div>':'')+'<p class="small">اضغط السورة لتفتح أول موضع يحتاج إلى مراجعة أو حفظ.</p>'; }
  const leg=()=>'<div class="hsG">'+KIN.map(x=>'<span><i style="background:'+x[1]+'"></i>'+x[0]+'</span>').join('')+'</div>';

  // ---------- «أداء الأسبوع» ----------
  function week(){ const t=today(), S=ld('mus.hm',{d:{}}), out=[]; for(let n=t-6;n<=t;n++){ const v=[0,0,0,0,0], src=n===H.t.n?Object.fromEntries(Object.entries(H.t.r).map(([k,r])=>[k,sumDay(r)])):H.d[n]||{};
      for(const k in src) if(SC==='all'||k===SC) src[k].forEach((x,i)=>{ v[i]+=x; }); const d=S.d&&S.d[n]; if(SC==='all'&&d&&d.a>v[2]) v[2]=d.a; out.push({n,v,p:d?d.p.length:0,s:d?d.t:0}); } return out; }
  let WS=6; function weekHTML(){ const D=week(), mx=Math.max(1,...D.map(d=>Math.max(d.v[0],d.v[1],d.v[2]))), st=[1,2,5,10,20,25,50,100,200,250,500,1000,2000].find(x=>mx/x<=4)||2500, top=st*Math.ceil(mx/st);
    const W=330, X0=8, X1=296, Y0=12, Y1=128, x=i=>X1-(X1-X0)*(i+0.5)/7, y=v=>Y1-(Y1-Y0)*v/top; let g='';
    for(let v=0;v<=top;v+=st) g+='<line x1="'+X0+'" x2="'+X1+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(v?'#e6ebe8':'#b9c4bd')+'"/><text x="'+(X1+6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+AR(v)+'</text>';
    if(WS>=0) g+='<line x1="'+x(WS)+'" x2="'+x(WS)+'" y1="'+Y0+'" y2="'+Y1+'" stroke="#9fb0a5"/>';
    for(const j of [2,1,0]){ const q=KIN[j], P=D.map((d,i)=>[x(i),y(d.v[j])]); g+='<polyline points="'+P.map(p=>p.map(z=>z.toFixed(1)).join()).join(' ')+'" fill="none" stroke="'+q[1]+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'+P.map((p,i)=>D[i].v[j]||i===WS?'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(i===WS?5:4)+'" fill="'+q[1]+'" stroke="#fff" stroke-width="2"/>':'').join(''); }
    D.forEach((d,i)=>{ g+='<text x="'+x(i)+'" y="146" text-anchor="middle"'+(i===WS?' class="on"':'')+'>'+wd(d.n).replace(/^ال/,'')+'</text><rect data-hsw="'+i+'" x="'+(x(i)-21)+'" y="0" width="42" height="152" fill="transparent"/>'; });
    const d=D[WS]||D[6], s=k=>D.reduce((a,z)=>a+z.v[k],0), mn=Math.round(D.reduce((a,z)=>a+z.s,0)/60), pg=D.reduce((a,z)=>a+z.p,0), w=s(3), e=s(4);
    return leg()+'<svg class="hsW" viewBox="0 0 '+W+' 152" role="img" aria-label="أداء الأسبوع">'+g+'</svg><p class="hsT"><b>'+(WS===6?'اليوم':wd(d.n))+':</b> حفظ '+AR(d.v[0])+'، ومراجعة '+AR(d.v[1])+'، وتلاوة '+AR(d.v[2])+'.</p>'
      +'<p class="small">في الأسبوع كله: حفظ '+AR(s(0))+'، ومراجعة '+AR(s(1))+'، وتلاوة '+AR(s(2))+(SC==='all'?'، في '+CN(pg,'صفحة واحدة','صفحتين','صفحات','صفحة')+(mn?' و'+CN(mn,'دقيقة واحدة','دقيقتين','دقائق','دقيقة'):''):'')+'. والأعداد آيات.</p>'
      +(w?'<p class="small">صحة التلاوة بحسب ما سمعه البرنامج: <b>'+AR(Math.floor(1000*(1-e/w))/10)+'٪</b> من الكلمات. وقد يخطئ في السماع، فإن علّم على قراءة صحيحة فاضغط «قراءتي صحيحة»، ولا تُحسب عليك.</p>':''); }
  // the whole tab: himma.js adds its own parts after it
  const html=()=>'<h3>نصيبك من المصحف</h3>'+share()+'<h3>السور</h3>'+surahs()+'<h3>أداء الأسبوع</h3>'+weekHTML();
  function click(x,again){ if(x.dataset.hss){ SC=x.dataset.hss; SP=0; if(SC!=='all'&&ADK[SC]&&!AD) adad().then(again); again(); } else if(x.dataset.hsp){ SP+=+x.dataset.hsp; again(); } else if(x.dataset.hsw!=null){ WS=+x.dataset.hsw; again(); }
    else if(x.dataset.hsg!=null){ const a=C.ayat[+x.dataset.hsg], d=document.getElementById('hmD'); if(d&&d.open) d.close(); if(SC!=='all'&&SC!==cur()) try{ C.Riw.set(SC); }catch(e){} C.select(a); C.go(C.pageOf(a)); } }

  // ---------- «طلابي»: each on this phone with his own plans, harvest and mistakes ----------
  const W=()=>window.HasadWho, who=()=>{ const w=W(); return w?w.get():{cur:'me',list:[]}; };
  const student=()=>{ const w=who(); return w.cur==='me'?null:w.list.find(x=>x.id===w.cur)||null; };
  function seen(P){ const h=P['mus.hs']&&JSON.parse(P['mus.hs']), m=P['mus.hm']&&JSON.parse(P['mus.hm']), z=P['mus.hifz']&&JSON.parse(P['mus.hifz']); let last=0, mem=0, e=0; const t=today();
    if(m&&m.d) for(const n in m.d) if(m.d[n].a) last=Math.max(last,+n); if(h){ const o=new Uint8Array(N); for(const k in h.b) for(let i=0;i<N;i++) o[i]|=parseInt(h.b[k][i],16); for(let i=0;i<N;i++) if(o[i]&2) mem++;
      for(const n in h.d) if(+n>t-7) for(const k in h.d[n]) e+=h.d[n][k][4]; if(h.t&&h.t.n>t-7) for(const k in h.t.r) e+=sumDay(h.t.r[k])[4]; }
    return {last,mem,e,plan:z&&z.plans&&z.plans.length?(z.plans.find(p=>p.id===z.cur)||z.plans[0]):null}; }
  function students(){ const w=who(), me=w.cur==='me', st=student(); let h='';
    if(st) h+='<div class="hsN"><b>البرنامج الآن مع '+E(st.n)+'</b><button class="main" data-hsu="me">عُد إلى ملفي</button></div>';
    h+=w.list.length?'<div class="hsU">'+w.list.map(x=>{ let v=null; try{ v=seen(W().read(x.id)); }catch(e){} const ago=v&&v.last?today()-v.last:-1; return '<div><p><b>'+E(x.n)+'</b><small>'+(ago<0?'لم يسمّع بعد':'آخر تسميع: '+(ago===0?'اليوم':ago===1?'أمس':ago===2?'قبل يومين':'قبل '+day_(ago)))+(v&&v.mem?'، ومحفوظه '+aya(v.mem):'')+(v&&v.e?'، وأخطاء أسبوعه '+AR(v.e):'')+'</small>'+(v&&v.plan?'<small>خطته: '+E(v.plan.name)+'، أنجز '+CN((v.plan.done||[]).length,'حصة واحدة','حصتين','حصص','حصة').replace(/^٠ حصة$/,'لا شيء بعد')+'</small>':'')+'</p>'+(x.id===w.cur?'<em>يسمّع الآن</em>':'<button class="main" data-hsu="'+x.id+'">يسمّع الآن</button>')+(me?'<button class="hmX" data-hsx="'+x.id+'" aria-label="إزالة '+E(x.n)+'">×</button>':'')+'</div>'; }).join('')+'</div>':'';
    if(w.list.length<12) h+='<div class="hmRow hsA"><input id="hsNm" maxlength="24" autocomplete="off" placeholder="اسم الطالب"><button class="main" data-hsadd="1">أضف طالبًا</button></div>';
    return h+'<p class="small">لكل طالب خطته وحصاده وأخطاؤه، منفصلة عن ملفك. اضغط «يسمّع الآن» وأعطه الهاتف، ثم عُد إلى ملفك بعد أن يفرغ. ولا يخرج من هاتفك اسم ولا تلاوة.</p>'; }
  function sClick(x,again){ const w=W(); if(!w) return; if(x.dataset.hsadd){ const el=document.getElementById('hsNm'), n=(el&&el.value||'').trim().replace(/\s+/g,' '); if(!n){ el&&el.focus(); return; } w.add(n); again(); }
    else if(x.dataset.hsx){ const s=who().list.find(z=>z.id===x.dataset.hsx); if(s) Ask('أأزيل «'+s.n+'» وكل ما سُجّل له من خطط وحصاد وتلاوات؟ لا يمكن استرجاعه.',{yes:'نعم، أزِله',red:1}).then(ok=>{ if(ok){ w.del(s.id); if(window.Adawat) Adawat.sess.forget(s.id); again(); } }); }
    else if(x.dataset.hsu){ const r=w.go(x.dataset.hsu); if(r) Say(r); } }
  // the student's name stands in place of «وِردي» in the lower bar, and the program goes back to its owner by itself after two hours without use
  function mark(){ const s=student(); document.body.classList.toggle('hsOn',!!s); return s?E(s.n):''; }
  const idle=()=>{ const w=who(); if(w.cur!=='me'&&!document.hidden&&W().stale()&&!(CX()&&CX().isLive&&CX().isLive())) W().go('me'); };
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(student()) W().touch(); } else idle(); });
  setInterval(()=>{ if(student()&&live) W().touch(); },6e4);

  function init(c){ C=c; const s=student(), w=W(); if(s) w.touch(); const x=who(); if(x.err&&w.clear){ w.clear(); setTimeout(()=>Say('لا تتسع ذاكرة الجهاز للانتقال إلى الطالب الآن، وملفك كما هو. احذف بعض ما حفظتَه من الكتب أو التلاوات ثم أعد المحاولة.'),900); } }
  return {init,ayah,mem,read,on,off,html,click,students,sClick,mark,student,memToday,today:week,reset(){ SP=0; WS=6; if(SC!=='all'&&!H.b[SC]) SC='all'; },_:()=>H};
})();
window.Hasad=Hasad;
