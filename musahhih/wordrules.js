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
  // mim al-jam' at the end of a word, also with the helping damma before a sakin («عَلَيْهِمُ ٱلْقِتَالُ», الشاطبية ١١٣-١١٥); the dual «هُمَا» and the verbs of «حكم» and «كتم» are not it
  function mimJ(w){ return /(?:[هكت]ّ?ُ|هِ)مُ?$/.test(w.replace(/[ْۡ۟]/g,''))&&!/(?:ح[ْۡ]كُم|[ينتأ]َك[ْۡ]تُم)[ُْۡ]?$/.test(w); }
  function wordRules(a,wi,chunk){
    const ids=new Set(); if(!a||!a.p) return ids; const g=chunk(a.p); let st=0;
    g.forEach((grp,k)=>{ const u=a.m[st]; st+=grp.length; if(u==null) return; let w=0; for(let x=0;x<u;x++) if(a.u[x]===' ') w++; if(w===wi) for(const r of (a.r[k]||[])) ids.add(r[0]); });
    return ids;
  }
  // returns [{name, verse:[text,source,link]|null, bab:[sec,label]|null}]
  function forWord(a,wi,rulesDict,V,RULE_V,chunk){
    const out=[], seenB=new Set(), words=a.u.split(' '), w=words[wi]||'', bare=strip(w);
    const add=(name,vk,bk)=>{ const b=bk&&BAB[bk]; const key=name+'|'+(bk||''); if(seenB.has(key)) return; seenB.add(key); out.push({name, verse:vk&&V[vk]?V[vk]:null, bab:b||null}); };
    const prvW=(words[wi-1]||'').replace(/[\u0670\u06D6-\u06ED]/g,''), prvN=wi>0&&/(\u0646\u0652?|[\u064B-\u064D\u08F0-\u08F2][\u0627\u0649]?)$/.test(prvW)&&!/\u0646\u0651/.test(prvW.slice(-2)), lr=/^[\u0644\u0631]/.test(bare);
    for(const id of wordRules(a,wi,chunk)){ const nm=rulesDict[id]&&rulesDict[id][0]; if(!nm) continue;
      let vk=RULE_V[id]; if(+id===22&&prvN&&lr) vk='idghamNoG';   // nun or tanween merged into lam or ra: al-Tuhfa's idgham without ghunnah
      if(+id===13&&/ن[\u0652\u06E1]?[وي]/.test(w)){   // دنيا، صنوان، قنوان، بنيان: nun before waw or ya in one word is izhar mutlaq (al-Tuhfa 11), not halqi
        out.push({name:'الإظهار المطلق',verse:['إِلَّا إِذَا كَانَا بِكِلْمَةٍ فَلاَ ... تُدْغِمْ كَدُنْيَا ثُمَّ صِنْوَانٍ تَلاَ','تحفة الأطفال',null],bab:BAB.noon}); continue; }
      if(+id===13&&(a.s===68&&a.a===1||a.s===36&&a.a===1||a.s===75&&a.a===27)&&wi<(a.s===75?3:1)){ out.push({name:a.s===75?'الإظهار مع السكت':'الإظهار',verse:a.s!==75&&V.yasNun||null,bab:BAB.noon}); continue; }   // Hafs's own izhar, not the halqi
      if(!vk&&!RB[id]) continue; add(nm, vk, RB[id]); }
    if(/ر/.test(bare)) add('الراء: التفخيم والترقيق',null,'ra');
    if(/^ء?ا?[وف]?[بت]?(?:الله|اللهم|لله)$/.test(bare.replace(/[ٱأإآ]/g,'ا'))) add('لام لفظ الجلالة',null,'lam');
    // which hamza chapter fits this word. Two hamzas of one word only when they meet with nothing but marks between them, or the istifham hamza stands before the wasl hamza of «ال» (ءَآلذَّكَرَيْنِ، ءَآلْـَٔـٰنَ، ءَآللَّهُ): الوافي ص ٨٤-٨٩.
    // Naql and sakt (الوافي ص ١٠٤-١٠٦): the hamza after lam al-ta'rif, or the hamza that opens a word whose neighbour before it ends in a tanween or a sakin that is not a madd letter; after mim al-jam' there is no naql, only the sakt (البدور الزاهرة ١/ ٢٠).
    const hz=(w.match(/[ءأإؤئٔ]/g)||[]).length, two=/[ءأإؤئ][\u064B-\u0653]*(?:[ءأإؤئ]|[اوىي]?\u0654|\u0640\u0654|ا\u06EC)/.test(w)||/^ءال(ذكرين|ا?ن|له)$/.test(bare.replace(/[ٱأإآ]/g,'ا')), sak=/[ءأإؤئ][ْۡ]/.test(w);
    let nq=null;
    if(/^(?:[وفبكل][\u064B-\u0652]*)*(?:ٱ|ءَا\u0653)?لْ(?:[أإء]|ـ?[\u064B-\u0650]?ٔ)/.test(w)) nq='الهمزة بعد لام التعريف: النقل والسكت عند من يقرأ بهما';
    else if(wi>0&&/^[ءأإ]/.test(w)&&/(?:[\u064B-\u064D\u08F0-\u08F2][اى]?|ْا?)$/.test(prvW)) nq=mimJ(prvW)?'الهمزة أول الكلمة بعد ميم الجمع: السكت عند من يقرأ به':'الهمزة أول الكلمة بعد ساكن صحيح: النقل والسكت عند من يقرأ بهما';
    else if(/^[وفبلك]*شا?[يى](?:ء|ا)$/.test(bare)) nq='«شيء» و«شيئًا»: السكت على الياء عند من يقرأ به';   // الشاطبية ٢٢٨، الوافي ص ١٠٥
    if(two) add('الهمزتان من كلمة',null,'hamzatain');
    else if(sak) add('الهمز المفرد الساكن',null,'hamz');
    if(nq) add(nq,null,'naql');
    else if(!two&&!sak&&hz) add('الهمزة وأحكامها عند القراء',null,'hamz');
    if(/ه[ُِ][ۥۦ]ٓ?$/.test(w)) add('هاء الكناية',null,'ha');
    if(mimJ(w)) add('ميم الجمع',null,'mim');
    if(wi===words.length-1) add('الوقف على آخر الكلمة',null,'waqf');
    return out;
  }
  // where a second of the recording falls: usul bab or farsh section
  const SEC=[[0,'المقدمة'],[1070,'باب الاستعاذة'],[1127,'باب البسملة'],[1216,'سورة أم القرآن'],[1305,'باب الإدغام الكبير'],[1485,'باب إدغام الحرفين المتقاربين'],[1799,'باب هاء الكناية'],[1914,'باب المد والقصر'],[2104,'باب الهمزتين من كلمة'],[2330,'باب الهمزتين من كلمتين'],[2473,'باب الهمز المفرد'],[2620,'باب نقل حركة الهمزة'],[2735,'باب وقف حمزة وهشام على الهمز'],[2974,'باب الإظهار والإدغام'],[3201,'باب اتفاقهم في إدغام إذ وقد'],[3241,'باب حروف قربت مخارجها'],[3350,'باب أحكام النون الساكنة والتنوين'],[3414,'باب الفتح والإمالة'],[3967,'باب إمالة هاء التأنيث'],[4023,'باب الراءات'],[4209,'باب اللامات'],[4284,'باب الوقف على أواخر الكلم'],[4419,'باب الوقف على مرسوم الخط'],[4550,'باب ياءات الإضافة'],[4940,'باب ياءات الزوائد'],[5233,'فرش سورة البقرة'],[6382,'فرش سورة آل عمران'],[6870,'فرش سورة النساء'],[7188,'فرش سورة المائدة'],[7399,'فرش سورة الأنعام'],[7978,'فرش سورة الأعراف'],[8382,'فرش سورة الأنفال'],[8511,'فرش سورة التوبة'],[8671,'فرش سورة يونس'],[8865,'فرش سورة هود'],[9075,'فرش سورة يوسف'],[9255,'فرش سورة الرعد'],[9372,'فرش سورة إبراهيم'],[9427,'فرش سورة الحجر'],[9498,'فرش سورة النحل'],[9596,'فرش سورة الإسراء'],[9757,'فرش سورة الكهف'],[10102,'فرش سورة مريم'],[10228,'فرش سورة طه'],[10413,'فرش سورة الأنبياء'],[10494,'فرش سورة الحج'],[10608,'فرش سورة المؤمنون'],[10712,'فرش سورة النور'],[10801,'فرش سورة الفرقان'],[10890,'فرش سورة الشعراء'],[10947,'فرش سورة النمل'],[11096,'فرش سورة القصص'],[11181,'فرش سورة العنكبوت'],[11252,'فرش سور الروم إلى الأحزاب'],[11461,'فرش سورتي سبأ وفاطر'],[11588,'فرش سورة يس'],[11670,'فرش سورة الصافات'],[11770,'فرش سورة ص'],[11817,'فرش سورة الزمر'],[11879,'فرش سورة غافر'],[11934,'فرش سورة فصلت'],[11976,'فرش سور الشورى والزخرف والدخان'],[12129,'فرش سورتي الجاثية والأحقاف'],[12215,'فرش سورة محمد إلى الرحمن'],[12386,'فرش سورة الرحمن'],[12466,'فرش سورتي الواقعة والحديد'],[12540,'فرش سورة المجادلة إلى ن'],[12694,'فرش سورة ن إلى القيامة'],[12872,'فرش سورة القيامة إلى النبأ'],[12958,'فرش سورة النبأ إلى العلق'],[13143,'فرش سورة العلق إلى آخر القرآن'],[13213,'باب التكبير']];
  function where(t){ let n=SEC[0][1]; for(const [s,l] of SEC){ if(s<=t) n=l; else break; } return n; }
  const norm=x=>strip(x).replace(/[ٱأإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ۥۦ]/g,'').replace(/ص/g,'س').replace(/[^ء-ي ]/g,'');
  function core(w){ let c=norm(w).replace(/^(و|ف)/,''); if(c.length>3) c=c.replace(/^(ال|بال|لل)/,''); return c.replace(/[اوي](?=.)/g,m=>m==='ا'?'':m).replace(/ا$/,''); }
  // wrap the bayt's words that name this Quranic word
  function mark(bayt,word,esc){ const c=core(word); if(c.length<2) return esc(bayt);
    return bayt.split(/(\s+)/).map(tok=>{ const t=core(tok); const hit=t.length>=2&&(t===c||(c.length>=3&&Math.abs(t.length-c.length)<=1&&(t.includes(c)||c.includes(t))));
      return hit?'<mark>'+esc(tok)+'</mark>':esc(tok); }).join(''); }
  root.WordRules={forWord,wordRules,BAB,YT,where,mark,core};
})(typeof window!=='undefined'?window:globalThis);
