// Which rules a word carries, and which bayts govern them (Tuhfa/Jazariyya text + Shatibiyya bab in al-Shafi'i's recording)
(function(root){
  const YT={id:'GR3fpYzxxZg',name:'متن الشاطبية بصوت أحمد الشافعي'};
  // start second of each bab in al-Shafi'i's full recording (matched from the video's own captions)
  const BAB={madd:[1914,'باب المد والقصر'],noon:[3350,'باب أحكام النون الساكنة والتنوين'],idgham:[2974,'باب الإظهار والإدغام'],
    hamzatain:[2104,'باب الهمزتين من كلمة'],hamz:[2473,'باب الهمز المفرد'],naql:[2620,'باب نقل حركة الهمزة (وفيه السكت)'],
    waqfHamza:[2735,'باب وقف حمزة وهشام على الهمز'],imala:[3414,'باب الفتح والإمالة'],ra:[4023,'باب الراءات'],lam:[4209,'باب اللامات'],
    waqf:[4284,'باب الوقف على أواخر الكلم'],rasm:[4419,'باب الوقف على مرسوم الخط'],ya:[4550,'باب ياءات الإضافة'],
    ha:[1799,'باب هاء الكناية'],mim:[1251,'بيت ميم الجمع (سورة أم القرآن)'],basmala:[1127,'باب البسملة'],istiadha:[1070,'باب الاستعاذة']};
  const RB={1:'madd',2:'madd',3:'madd',4:'madd',5:'madd',6:'madd',7:'madd',13:'noon',14:'noon',15:'noon',16:'noon',20:'noon',22:'idgham',23:'noon',28:'hamzatain'};
  function strip(w){ return String(w||'').replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g,''); }
  function wordRules(a,wi,chunk){
    const ids=new Set(); if(!a||!a.p) return ids; const g=chunk(a.p); let st=0;
    g.forEach((grp,k)=>{ const u=a.m[st]; st+=grp.length; if(u==null) return; let w=0; for(let x=0;x<u;x++) if(a.u[x]===' ') w++; if(w===wi) for(const r of (a.r[k]||[])) ids.add(r[0]); });
    return ids;
  }
  // returns [{name, verse:[text,source,link]|null, bab:[sec,label]|null}]
  function forWord(a,wi,rulesDict,V,RULE_V,chunk){
    const out=[], seenB=new Set(), words=a.u.split(' '), w=words[wi]||'', bare=strip(w);
    const add=(name,vk,bk)=>{ const b=bk&&BAB[bk]; const key=name+'|'+(bk||''); if(seenB.has(key)) return; seenB.add(key); out.push({name, verse:vk&&V[vk]?V[vk]:null, bab:b||null}); };
    for(const id of wordRules(a,wi,chunk)){ const nm=rulesDict[id]&&rulesDict[id][0]; if(!nm) continue; if(!RULE_V[id]&&!RB[id]) continue; add(nm, RULE_V[id], RB[id]); }
    if(/ر/.test(bare)) add('الراء: التفخيم والترقيق',null,'ra');
    if(/(^|[وفبل])?(ٱ|ا)?لل?ه(م)?$/.test(bare.replace(/[ٱأإآ]/g,'ا'))&&/لله|الله/.test(bare.replace(/[ٱأإآ]/g,'ا'))) add('لام لفظ الجلالة',null,'lam');
    if(/[ءأإؤئ]/.test(w)) add('الهمزة وأحكامها عند القراء',null,'hamz');
    if(/[هُ]ۥ$|هِۦ$|هُۥٓ$|هِۦٓ$/.test(w)) add('هاء الكناية',null,'ha');
    if(/(هُم|كُم|تُم|هِم|هُمَا)$/.test(w.replace(/[ْۡ۟]/g,''))) add('ميم الجمع',null,'mim');
    if(wi===words.length-1) add('الوقف على آخر الكلمة',null,'waqf');
    return out;
  }
  root.WordRules={forWord,wordRules,BAB,YT};
})(typeof window!=='undefined'?window:globalThis);
