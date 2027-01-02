/* تسميع بلا لمس (قوله ٢٤ ديسمبر ٢٠٢٦: «استفد كذلك من تطبيق المسمع إن أمكن»). الفكرة من «المُسمِّع»، والعمل هنا كله على محرك البرنامج في الهاتف: لا يخرج الصوت منه، ولا يُستعمل ذكاء خارجي ولا مفتاح.
   Nothing was copied from that program (AGPL-3.0; its page was read for the idea only).
   1. الفتح: he is silent for as many seconds as he chose, so the approved reciter of his riwaya says the next words, then waits. Twice at one place at most.
   2. التلقين: the reciter says a few ayat, he repeats them as often as he chose, and after three steps the passage whole.
   3. في الصلاة: a black screen and no sound but the prompt; none at the end of a surah, nor after a takbir.
   4. الاختبار (adawat.js): the reciter is silent all through it, whatever is chosen in «إعدادات التسميع» (his words Jan 1 2027: «الشيخ بيقرأ ومش مطلوب»).
   The reciter is never taken for him: while the reciter speaks, and a third of a second after, the microphone's sound is dropped before the engine
   (hear → null), the listening loop rests (holds) and the session's recording is paused. The place comes from the tracker (engine.js), which is not changed.
   Words he was prompted are written as reminders (Adawat.peek), and ayat of the talqin are told to the harvest (helped), so neither counts as memorised.
   Hooks in index.html: hear, holds, step, wrong, begin, end; Cmp.piece gives the reciter's words. Test: ?fathlog=1 keeps window.FathLog. */
window.Fath=(()=>{ 'use strict';
const $=id=>document.getElementById(id), SR=16000, wait=ms=>new Promise(r=>setTimeout(r,ms)), now=()=>performance.now(), C=()=>window.MushafCtx;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LOG=/[?&]fathlog=1/.test(location.search)?(window.FathLog=[]):null, log=(e,x)=>{ if(LOG) LOG.push(Object.assign({t:Math.round(now()),e},x)); };
const S=Object.assign({sec:5,all:false,fix:false,step:3,times:3,hide:true},(()=>{ try{ return JSON.parse(localStorage.getItem('mus.fath'))||{}; }catch(e){ return {}; } })()), save=()=>{ try{ localStorage.setItem('mus.fath',JSON.stringify(S)); }catch(e){} };
if(!S.two){ if(S.sec===3||S.sec===5) S.sec=2; S.two=1; save(); }   // «٣ ثوانٍ» became «ثانيتان», chosen for him once (his hand on a picture, Dec 30 2026)
// how long a silence is a forgetting: two seconds inside an ayah. Between two ayat he fills his chest, after a prompt he takes the words in, and in prayer he may be bowing: there it is never under three
const still=p=>S.sec*1000>=3000?S.sec*1000:MODE==='salah'?3000:short()?(p&&tries>0?3000:calm(p&&edge(p)?1:0)):p&&(!p.c||tries>0)?3000:S.sec*1000;
// «ثانية» and «ثانية ونصف» (his ask Dec 31 2026), and the sheikh must not cut in on a breath («لا يقاطعني الشيخ عند التنفس»). Of 20,429 breaths of 349 surahs by approved and known reciters one in
// thirteen inside an ayah is longer than a second. So the longest of his own last 16 breaths is known, inside an ayah and between two ayat apart, and he is waited for 1.4 times as long, never less
// than he chose: one in sixty is cut then, one in ninety with a second and a half. Until four are known it is two seconds inside, three between. A silence far above his usual one is no breath
// the engine is busy with the ayah just ended, up to six seconds on a long one, but all that it has not heard yet is his silence
const caught=()=>{ const h=fed-(L.fd.back+0.3)*SR; for(let i=VO.length-1;i>=0&&VO[i][0]>h;i--) if(VO[i][1]) return false; return true; };
// (the ayah's last word is known a little after he said it: a stop there is a stop at its end)
const edge=p=>!p.c||p.w>=p.n-1, short=()=>S.sec>0&&S.sec<2, BRK=['bi','be'], calm=e=>{ const v=S[BRK[e]]||[], b=S.sec+e; return Math.round(1000*(v.length<4?Math.max(b,2+e):Math.max(b,Math.min(4.5,1.4*Math.max(...v))))); };
let PV=0, SP=-1;   // when his voice was last heard since the sheikh spoke; where he stopped: 0 inside an ayah, 1 at its end, -1 not known
function breath(g){ const e=SP; SP=-1; if(e<0||g<0.35||g>8||tries) return; const v=S[BRK[e]]||(S[BRK[e]]=[]), m=v.slice().sort((a,b)=>a-b)[v.length>>1]; if(v.length>=4&&g>Math.max(1.6,2.5*m)) return; v.push(Math.round(g*100)/100); if(v.length>16) v.shift(); log('breath',{k:e,g:v[v.length-1],w:calm(e)}); }

// ---------- the state of one session ----------
let ST=0, HOP=null, PL=null, OUT=false, HD=''; let MODE='', L=null, tm=0, run=0;             // run: a number that changes when whatever is going on is stopped
let talking=0, deaf=0, hold=0;                // the reciter speaks; the microphone is not heard until; the loop rests
let lastV=0, floor=0.002, lastH=0, empty=false, fed=0, VO=[], bowed=false, RCH=null, tries=0, at='', key='', AUDIO=null, WR=null, WAIT=null, VT=0, GQ=-1;   // VT: when he was last heard; GQ: the same, when the place was lost while he was silent
const HELP=new Map();                         // ayat the reciter said to him just before he read them
const helped=k=>{ const t=HELP.get(k); return !!t&&Date.now()-t<9e5; };
const on=()=>!!L&&S.sec>0&&(!!MODE||S.all);
// a phone lets sound start only after a touch: opened in the touch that starts the session, used where the player itself is refused
let AC=null; const unlock=()=>{ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); }catch(e){} };

function begin(l){ L=l; run++; ST=0; HOP=PL=null; OUT=false; HD=''; fed=l.tr.stream.end; VO=[]; talking=deaf=hold=0; lastV=lastH=now(); empty=false; bowed=false; tries=0; PV=0; SP=-1; at=key=''; AUDIO=WR=WAIT=RCH=LW=null; VT=lastV; GQ=-1; clearInterval(tm); tm=setInterval(tick,100); }
function end(){ run++; hush(); save(); clearInterval(tm); L=null; hold=0; talking=0; if(WAIT){ const w=WAIT; WAIT=null; w.res(false); } if(MODE){ const m=MODE; MODE=''; if(m==='salah') dark(false); if(m==='talqin'){ bar(''); uncover(); } } box(''); }

// ---------- what the microphone gives ----------
// quiet is measured against the room itself: a fan is not a voice, and a whisper in a quiet room is one
function hear(y){ if(!L) return y; const t=now(); if(talking||t<deaf){ PV=0; SP=-1; return null; } if(!on()&&!S.fix&&!WAIT) return y;
  let q=0; for(let i=0;i<y.length;i+=2) q+=y[i]*y[i]; const r=Math.sqrt(q/(y.length/2||1)); floor=r<floor?floor*0.7+r*0.3:Math.min(0.03,floor*1.004+1e-7);
  const v=r>Math.max(0.0016,floor*3.2); fed+=y.length; if(v){ if(PV&&t-PV>350) breath((t-PV)/1000); SP=-1; PV=lastV=VT=t; } VO.push([fed,v?y.length:0]); if(VO.length>400) VO.splice(0,100); return y; }
// the takbir as the engine writes it. In the Quran the name stands before «أكبر» with a kasra or inside an ayah that is being followed
const TAKBIR=/ل+َ?ا+هُءَكبَ/;
function step(r){ if(!L||!r) return; const t=now(), tr=L.tr;
  if(r.heard!=null){ if(r.heard){ lastH=t; empty=false; } else empty=true; }
  const k=tr.mode==='track'?tr.ai+'/'+tr.c:''; if((k&&k!==at)||(r.said&&r.said.length)){ if(at&&k&&k.split('/')[1]!=='0'){ bowed=false; } at=k||at; tries=0; if(r.said&&r.said.length) lastV=Math.max(lastV,t-900); }
  if(r.heard&&TAKBIR.test(r.heard)&&!(tr.ai>=0&&/أَكْبَرُ/.test((tr.ayat[tr.ai]||{}).u||''))){ if(!bowed) log('takbir'); bowed=true; if(MODE==='salah'){ HOP=PL=null; if(tr.bow) tr.bow(); else tr.ent=tr.home=null; } }   // he bowed: the passage is over, and al-Fatiha after it is no slip into another place
  leapt(r,tr);
  if(MODE==='salah'&&tr.home&&tr.home.out&&tr.home.out.ai<=6&&tr.home.ai>6) tr.home.go=true;
  if((r.events||[]).some(e=>e.t==='lost')) GQ=t-VT>1500?VT:-1;
  if(r.ai!=null&&r.reach!=null) RCH={ai:r.ai,to:r.reach};
  if(WAIT&&tr.mode==='track'&&inW(tr.ai)&&tr.c<tr.info(tr.ai).G.length&&!(r.events||[]).some(e=>e.t==='lost'||e.t==='located')) WAIT.at={ai:tr.ai,c:tr.c};
  { const H=tr.home; if(!H||!H.out) ST=0; else if(H.asked&&H.out.kin&&(H.fresh||0)>=24){ H.fresh=0; stray(); } }   // he went on there after he was called: he is called again at his next pause
  if(WAIT) for(const e of r.events||[]) if(e.t==='ayah'&&e.ai===WAIT.ai){ const w=WAIT; WAIT=null; w.res(true); break; } }
// Inside his own surah he left words or ayat unread and went on after them (asked for 67:2 he answers with words of 67:3): the page says it (engine.js, skip), and at his first
// pause the sheikh calls him back to the word where he left, once. If he goes on there all the same, he meant it, and he is followed there
function leapt(r,tr){ const E=r.events||[], N=C().ayat().length; for(const e of E) if(e.t==='located'){ if(PL&&!OUT&&!e.again&&!e.home&&!WAIT&&e.ai<N&&PL.ai<N&&e.ai>PL.ai&&tr.ayat[e.ai].s===tr.ayat[PL.ai].s){ const I=tr.info(PL.ai), W=I.word, n=W[W.length-1]+1; let all=true; for(let i=PL.ai;i<e.ai;i++) if(!tr.was.has(i)) all=false; if(!all&&PL.c<W.length&&HD!==PL.ai+'/'+PL.c&&(e.ai>PL.ai+1||n-W[PL.c]>=2||n===1)) HOP={ai:PL.ai,c:PL.c,to:e.ai,g:e.g||0,min:tries>0?5:10}; } else if(!e.again) HOP=null; }
  if(HOP&&tr.mode==='track'&&tr.ai>HOP.to+2) HOP=null; OUT=!!(tr.home&&tr.home.out); if(OUT) HOP=null; if(tr.mode==='track'&&tr.ai<N&&!HOP) PL={ai:tr.ai,c:tr.c}; }
function call(q){ const tr=L.tr, H=HOP; if(MODE==='salah'&&bowed){ HOP=null; return false; } if(q<(MODE==='salah'?1200:700)||L.fd.back>2) return false; if(tr.mode!=='track'||tr.ai<H.to||(tr.ai===H.to&&tr.c-H.g<H.min&&(!S.sec||q<still()))) return false;
  const I=tr.info(H.ai), w=I.word[H.c], a=tr.ayat[H.ai], p={ai:H.ai,a,w:w>0?w-1:0,at:w,c:H.c,n:a.u.split(' ').length}, A=ready(p,false); if(!A.x&&!A.bad) return true; HOP=null; HD=H.ai+'/'+H.c; lastV=now(); log('hop',{ai:p.ai,w:p.w,w1:A.w1,from:tr.ai,ok:!!A.x}); if(p.w<w) given(p.ai,p.w,p.w); given(p.ai,w,A.w1); try{ C().help&&C().help(p.a,p.w); }catch(e){}
  const then=()=>from(p.ai,p.w,p.ai-1,true).then(k=>{ if(k){ tries=1; PL={ai:H.ai,c:H.c}; } }); if(A.x) say([A.x]).then(k=>{ if(k===false&&L&&MODE!=='salah') show(p,A.w1); if(k!==null&&L) then(); }); else { if(MODE!=='salah') show(p,A.w1); then(); } return true; }
const holds=()=>hold>0||!!talking;
// the next word at the place where he stopped, or null when there is nothing to prompt
// In the talqin and the test he was asked for one passage: when he went to another place, or was lost, he is called back to the word that he had reached in it
const inW=ai=>ai>=WAIT.from&&ai<=WAIT.ai;
async function back(p){ if(!p.stray||!WAIT||!L) return; const n=tries; if(await from(p.ai,p.w,p.ai-1)) tries=n; }
// the words that the reciter said to him: passing over them, or reading them under his voice, is no mistake (index.html, cutOf)
const given=(ai,w0,w1)=>{ if(L) (L.given||(L.given=[])).push({ai,w0,w1}); };
function place(){ const tr=L.tr, N=C().ayat().length; if(WAIT&&WAIT.from<0) return null; if(WAIT&&(MODE==='test'||MODE==='talqin')&&!(tr.mode==='track'&&inW(tr.ai))&&!(tr.home&&tr.home.out&&inW(tr.home.ai))){ const ai=WAIT.at?WAIT.at.ai:WAIT.from, I=tr.info(ai), c=WAIT.at?WAIT.at.c:0; return {ai,a:tr.ayat[ai],w:I.word[c],c,n:I.ay.u.split(' ').length,stray:true}; }
  let ai, c; if(tr.home&&tr.home.out){ ai=tr.home.ai; c=tr.home.g; } else if(tr.mode==='track'){ ai=tr.ai; c=tr.c; } else if(tr.gone&&(MODE!=='salah'||(tr.gone.c>0&&GQ===VT))){ ai=tr.gone.ai; c=tr.gone.c; } else return null;   // in prayer only when the place was lost in his silence inside an ayah and he has said nothing since: he forgot, he did not bow
  if(!(ai>=0&&ai<N)) return null; const I=tr.info(ai); if(RCH&&RCH.ai===ai&&tr.mode==='track'){ let k=c; while(k<I.G.length&&I.uE[k]<=RCH.to) k++; c=k; }   // heard to its end though not judged yet
  if(c>=I.G.length) return null; const a=tr.ayat[ai]; if(!c&&a.a===1&&!(WAIT&&WAIT.from===ai)) return null;   // a surah ended: nothing is asked of him
  const w=I.word[c], home=tr.home&&tr.home.out&&w>0; return {ai,a,w:home?w-1:w,at:w,c,n:a.u.split(' ').length}; }   // called back from another place, he hears the word before too, and knows where he is
const bare=w=>w.replace(/[^ء-يٱٰـ]/g,'').replace(/ـ/g,'').length;
// how much is said: two or three words that can stand; the second time, up to eight
function upto(p,big){ const W=p.a.u.split(' '); let i=p.at??p.w, n=0, l=0; const nw=big?8:2, nl=big?60:9; while(i<W.length){ n++; l+=bare(W[i]); i++; if(n>=nw&&(l>=nl||n>=nw+2)&&bare(W[i-1])>=4) break; if(n>=nw+4) break; } if(W.length-i===1) i=W.length; return i-1; }
// one ayah's own file is taken whole, so that a word in its middle can be reached at once (its server does not hand out parts); a whole surah is read in parts
const BL=new Map(); async function near(x){ if(!(x.t0>0.05)||!/everyayah\.com/.test(x.url)) return x; let u=BL.get(x.url); if(!u){ const r=await fetch(x.url); if(!r.ok) return x; u=URL.createObjectURL(await r.blob()); BL.set(x.url,u); if(BL.size>8){ const k=BL.keys().next().value; URL.revokeObjectURL(BL.get(k)); BL.delete(k); } } return Object.assign(x,{at:u}); }
const piece=(ai,w0,w1)=>C().cmp().piece(C().ayat()[ai],w0,w1).then(x=>near(x).catch(()=>x)), hasRec=()=>{ try{ return C().cmp().has(); }catch(e){ return false; } };
function ready(p,big){ const w1=upto(p,big), k=p.ai+'/'+p.w+'/'+w1; if(key!==k){ key=k; const q={k,w1,x:null,bad:false,t:now()}; AUDIO=q; if(!hasRec()) q.bad=true; else piece(p.ai,p.w,w1).then(x=>{ q.x=x; load(x); log('got',{ai:p.ai,w:p.w,ms:Math.round(now()-q.t)}); },e=>{ q.bad=true; log('nopiece',{m:String(e&&e.message||e)}); }); } return AUDIO; }

// a quick phone gets the reciter's next ayah ready while he reads this one; a slow one waits for his silence
let WM=0, WK=''; // «أسمعني الصواب إذا أخطأت»: the sheikh's ayah is at hand before a slip in it is known, this ayah and the next (not fetched on a counted line)
let NB='', NBN=0; function near(){ const tr=L.tr; if(!S.fix||MODE==='salah'||NBN||tr.mode!=='track'||!hasRec()||L.file||L.fd.back>1.2) return; const A=C().ayat(), n=tr.info(tr.ai).word, w=n[Math.min(tr.c,n.length-1)]||0, ai=tr.c>n.length*0.6?tr.ai+1:tr.ai, a=A[ai], deep=!!(window.MusEng&&MusEng.second&&MusEng.second()), k=ai+(deep?'/'+(ai===tr.ai?w>>3:0):''); if(!a||!(a.s>0)||NB===k||window.Phone&&Phone.metered&&Phone.metered()) return; NB=k; NBN=1; C().cmp().nearby(a,ai===tr.ai?Math.min(w+1,a.u.split(' ').length-1):0,deep).catch(()=>{}).then(()=>{ NBN=0; }); }
function warm(){ near(); const tr=L.tr, r=window.Phone?Phone.rate():1; if(WM||now()-lastV>350||!on()||!hasRec()||!(r>0&&r<0.3)||L.fd.back>1||tr.mode!=='track') return; const ai=tr.c?tr.ai+1:tr.ai, a=C().ayat()[ai]; if(!a||!(a.s>0)||WK===a.s+':'+a.a||tr.ai>=C().ayat().length) return; WK=a.s+':'+a.a; WM=1; const t0=now(); piece(ai,0,0).catch(()=>{}).then(()=>{ WM=0; log('warm',{k:WK,ms:Math.round(now()-t0),r}); }); }
const mute=()=>!MODE&&!!(window.Adawat&&Adawat.testing&&Adawat.testing());   // «اختبار الحفظ» is on, and he has not himself pressed one of the three starts since
function tick(){ if(!L||L.stopping||talking||hold||mute()) return; const t=now(); if(t<deaf) return; warm();
  const q=Math.max(t-lastV,empty&&L.fd.back<1?t-lastH:0); if(WR&&WR.soon&&(q>=400||WR.now&&WR.got&&t-WR.t<FRESH)&&S.fix&&MODE!=='salah'){ const w=WR; WR=null; if(!gone(w)){ right(w); return; } } if(ST&&q>=(MODE==='salah'?900:450)&&L.fd.back<=2){ const p=place(); if(!p) ST=0; else { const A=ready(p,false); if(!A.x&&!A.bad) return; ST=0; tries=1; const H=L.tr.home; H.asked=true; H.fresh=0; lastV=now(); log('stray',{ai:p.ai,w:p.w,w1:A.w1,ok:!!A.x}); try{ C().help&&C().help(p.a,p.w); }catch(e){} (L.cuts||(L.cuts=[])).push({ai:p.ai,w:p.w}); if(A.x) say([A.x]).then(k=>{ if(k===false&&L&&MODE!=='salah') show(p,A.w1); }); else if(MODE!=='salah') show(p,A.w1); return; } }
  if(HOP&&(on()||S.fix)&&call(q)) return;
  // the short waits: the words are fetched as soon as he stops, and he is answered once the engine has heard all that he said
  if(q>=350&&PV&&on()&&!HOP&&(L.fd.back<=Math.max(0.2,(t-PV)/1000-0.15)||caught())){ const p=place(), o=L.tr.home&&L.tr.home.out; SP=o?-1:p?(edge(p)?1:0):L.tr.mode==='track'?1:-1; if(short()&&p&&MODE!=='salah'&&tries<1) ready(p,false); }
  if(q<900) return;   // a room that is never quiet: then what counts is that the engine hears no letter
  if(WR&&S.fix&&MODE!=='salah'){ const w=WR; WR=null; if(t-w.t<25000&&!gone(w)){ right(w); return; } }
  if(WAIT&&(MODE==='test'||MODE==='talqin')&&L.fd.back<=2&&q>=(S.sec?Math.max(3,S.sec)*1600:12000)&&(!S.sec||tries>=2)){ log('stuck'); const w=WAIT; WAIT=null; if(MODE==='talqin'){ if(STUCK){ WAIT=w; lastV=now()+6e5; return; } STUCK=AGAIN=true; w.res(false); } else w.res(true); return; }   // no answer after two prompts: the next question; in the talqin the reciter says it once more, then waits
  if(!on()) return; const sh=short()&&MODE!=='salah'&&tries<1, all=sh&&caught(); if(L.fd.back>2&&!all) return; const p=place(); if(!p) return; const sal=MODE==='salah', top=sal&&!p.c;
  if(tries>=(top?1:2)) return;
  if(sal&&(bowed||(top&&after()))) return;
  const A=ready(p,tries>0); if(q<still(p)||(!A.x&&!A.bad)||t-A.t<(sh?250:700)||sh&&!all&&L.fd.back>Math.max(0.25,q/1000-0.2)) return;   // the place itself has stood still
  tries++; if(L.tr.home) L.tr.home.asked=true; const w1=A.w1; given(p.ai,p.w,w1); if(!sal||p.c) try{ C().help&&C().help(p.a,p.w); }catch(e){}
  log('prompt',{ai:p.ai,w:p.w,w1,q:Math.round(q),ok:!!A.x,x:A.x?{t0:A.x.t0,t1:A.x.t1}:null});
  if(A.x) say([A.x]).then(k=>{ if(k===false&&L&&!sal) show(p,w1); if(k!==null) back(p); }); else { if(!sal) show(p,w1); lastV=now(); back(p); } }
// something was said after the ayah's end that is not the next ayah: he bowed, or spoke to someone
function after(){ const e=L.tr.ayE; if(e==null) return false; let n=0; for(const [f,v] of VO) if(v&&f>e+0.45*SR) n+=v; return n>0.6*SR; }
// a mistake (red: heard three times), and he asked to be told the right word: said at his first pause. A slip told while he reads (soon) is answered as soon as he is
// silent for less than half a second, with the word alone and nothing of the ayah round it (Dec 31: «للكلمة فقط وليس كل الآية»), and the sheikh's word is fetched the moment the slip is known (his words Dec 25: «بيتأخر جدا في التصحيح لو أخطأت»)
// LW: the words of this ayah already answered, or waiting to be: a word wrong in two letters is not said twice, and what waits for his breath is not dropped while the ayah is being judged
// He asked Jan 2 2027 to be answered as soon as he slips («أول ما أغلط يرد عليّ مباشرة ما يتأخرش»), in the middle of the ayah, with no breath to wait for. So a slip told while he reads is answered over his
// reading, when it is of the kinds that are surely his: another vowel, another letter, a word left out or changed (27 approved recordings, 89,554 words: told falsely once in 2,700). The others (a letter of madd
// more or less, a sukun moved) are false three times as often, and wait for his pause as before. After FRESH ms he is far from the word, and the sheikh waits for his pause too. A breath alone never brings him in
const FRESH=3500, sharp=e=>e.kind==='haraka'?!e.sila&&/[َُِ]$/.test(e.exp||'')&&/[َُِ]$/.test(e.got||''):/^(letter|word|riwaya|farsh)$/.test(e.kind)||e.kind==='delete'&&(!!e.gone||e.words>0);
// What he has left behind is not read to him (his words Jan 2 2027: «أكمل آية وآيتين، ألاقيه الشيخ يبدأ يقرأ الخطأ اللي هو من آيتين ٣ فاتت، فبيعمل لي لخبطة في القراءة»): the page colours it and his list keeps it, and the sheikh
// is silent. It is counted by what he has read since, not by the clock: he may have stopped there to be told. A slip known only when its ayah was over is said only if he has not begun the next
const since=at=>{ let n=0; for(let i=VO.length-1;i>=0&&VO[i][0]>at;i--) n+=VO[i][1]; return n/SR; };
function gone(o){ if(o.end==null||!L) return now()-o.t>6000; const s=since(o.end), tr=L.tr, far=s>(o.soon?5:0.9)||o.soon&&s>2&&tr.mode==='track'&&tr.ayat[tr.ai]!==o.a&&tr.c>=3; if(far) log('gone',{k:o.a.s+':'+o.a.a,w:o.w,s:Math.round(s*10)/10}); return far; }
// he has said the word right himself before the sheikh spoke: nothing is left to say
function fixed(a,w){ if(WR&&WR.a===a&&Math.abs(WR.w-w)<2&&WR.soon) WR=null; }
let LW=null; function wrong(a,E,soon,same,o){ if(!L||!S.fix||mute()||MODE==='salah'||!a) return; const wd=x=>a.u.slice(0,x.uth[0]).split(' ').length-1, O=LW&&LW.a===a&&(!soon||same)?LW.W:null, e=(E||[]).find(x=>x.sev==='red'&&x.uth&&/^(letter|haraka|insert|delete|shadda|farsh|word|riwaya)$/.test(x.kind)&&!(O&&O.has(wd(x)))); if(!LW||LW.a!==a) LW={a,W:new Set()}; if(e) LW.W.add(wd(e)); if(!soon) LW=null; if(!e){ if(WR&&WR.a===a) WR.t=now(); return; }
  let w=wd(e), nv=0; if(e.alt==='naql'&&w>0&&/^[أإآءٱ]/.test(a.u.split(' ')[w]||'')){ w--; nv=2; } WR={a,w,t:now(),soon,now:soon&&!(o&&o.rest)&&sharp(e),end:o&&o.at}; const R=WR; if(hasRec()){ const n=a.u.split(' ').length; WR.x=C().cmp().wordPiece(a,w,Math.min(n-w,nv||(e.words>1&&e.words<=4?e.words:e.kind==='riwaya'?a.u.slice(e.uth[0],e.uth[1]).trim().split(' ').length:1))).then(x=>{ load(x); R.got=1; return x; }); WR.x.catch(()=>{}); } }
// he went into a look-alike of another place (index.html, strayed): at his first pause the sheikh says the words of his own passage, from where he left it, and never goes on with him there
function stray(){ if(!L||!(on()||S.fix)||mute()) return; { const H=L.tr.home; if(MODE==='salah'&&(bowed||!H||H.go||(H.out&&H.out.ai<=6&&H.ai>6))) return; } if(WR) WR=null; ST=now(); tries=0; key=''; const p=place(); if(p) ready(p,false); }
// what was told of an ayah he had not begun is taken back (index.html, untell): its right word is not said
function unsay(k){ LW=null; if(WR&&WR.a.s+':'+WR.a.a===k) WR=null; }
async function right(o){ const r=run; if(!o.x) return; try{ const x=await o.x; if(r!==run||talking||hold||gone(o)) return; if(now()-lastV<(o.soon?200:700)&&!(o.now&&now()-o.t<FRESH)){ if(!WR&&now()-o.t<25000) WR=o; return; } log('right',{k:o.a.s+':'+o.a.a,w:o.w,after:Math.round(now()-o.t),over:now()-lastV<200?1:0,late:o.end!=null?Math.round((fed-o.end)/16):null}); { const tr=L.tr, s=x.x?x.x.length/SR:1.5; if(tr.mode==='track') (L.cuts||(L.cuts=[])).push({ai:tr.ai,w:Math.max(0,(tr.info(tr.ai).word[tr.c]||0)-1),n:6+Math.ceil(1.5*(s+0.4)),at:fed}); } await say([x]); }catch(e){} }

// ---------- the reciter's voice ----------
let EL=null, SRC=null; const PRE_=new Map();
const urlOf=x=>x.at?x.at:window.Rec?Rec.now(x.url):x.url;
// the sound is opened and set to its place before it is needed, so that it comes at once
function load(x){ if(PRE_.has(x)) return PRE_.get(x); const p=new Audio(); p.preload='auto'; p.src=urlOf(x); if(x.t0>0.02){ const f=()=>{ try{ p.currentTime=x.t0; }catch(e){} }; p.readyState>0?f():p.addEventListener('loadedmetadata',f,{once:true}); } p.load(); PRE_.set(x,p); if(PRE_.size>6){ const k=PRE_.keys().next().value; PRE_.delete(k); } return p; }
function hush(){ if(EL){ try{ EL.pause(); }catch(e){} EL=null; } if(SRC){ try{ SRC.stop(); }catch(e){} SRC=null; } PRE_.clear(); }
// his full-quality file; where the phone refuses the player, or the file does not open, the copy already heard by the engine
function one(x,off){ return new Promise(res=>{ let done=0, iv=0, guard=0, ct=-1, mv=now(), on=0; const fin=k=>{ if(done) return; done=1; clearInterval(iv); clearTimeout(guard); p.onended=p.onerror=null; try{ p.pause(); }catch(e){} if(EL===p) EL=null; res(k); };
    const p=load(x), copy=()=>{ if(done) return; clearInterval(iv); clearTimeout(guard); p.onended=p.onerror=null; try{ p.pause(); }catch(e){} if(!AC||AC.state!=='running'||!x.x){ done=1; res(false); return; } const b=AC.createBuffer(1,x.x.length,SR); b.copyToChannel(x.x,0); const s=AC.createBufferSource(); s.buffer=b; s.connect(AC.destination); done=1; SRC=s; s.onended=()=>{ if(SRC===s) SRC=null; res(true); }; s.start(); log('copy'); };
    EL=p; p.volume=1; p.onended=()=>fin(true); p.onerror=copy; const go=()=>{ if(done||off()) return fin(false); watch(); p.play().then(()=>{ on=1; mv=now(); log('sound',{x:x.k,t0:x.t0,t1:x.t1}); },copy); };
    const watch=()=>guard=setTimeout(()=>{ if(p.currentTime<=x.t0+0.02) copy(); },2500);
    iv=setInterval(()=>{ if(off()) return fin(false); if(on){ const t=now(); if(p.currentTime!==ct){ ct=p.currentTime; mv=t; } else if(t-mv>3000){ log('stopped'); return copy(); } else if(p.paused&&t-mv>800&&on<2&&!p.ended){ on=2; p.play().catch(()=>{}); } }   // the phone stopped him in the middle (another sound, a cut line): once more, then the copy, so that the microphone never stays shut
      if(x.t1==null) return; const l=x.t1-p.currentTime; if(l<0.09) p.volume=Math.max(0,l/0.09); if(l<=0) fin(true); },20);
    if(p.readyState>=2&&!p.seeking) go(); else { let n=0; const w=setInterval(()=>{ if(done){ clearInterval(w); return; } if(p.readyState>=2&&!p.seeking){ clearInterval(w); go(); } else if(++n>50){ clearInterval(w); x.x&&AC&&AC.state==='running'?copy():go(); } },50); } }); }
let SN=0, LATE=0, TONE=null; async function say(X,each){ const r=run, n=++SN, off=()=>r!==run||n!==SN; if(SRC){ try{ SRC.stop(); }catch(e){} SRC=null; } talking=1; let ok=true; try{ if(window.SessRec&&SessRec.hold) SessRec.hold(true); for(let i=0;i<X.length;i++){ if(off()) break; let x=X[i]; if(typeof x==='function') x=await x(); if(off()) break; if(each) each(i); ok=await one(x,off); if(!ok) break; } }
  catch(e){ log('fail',{m:String(e&&e.message||e)}); ok=false; } finally{ if(!off()){ let lt=0; try{ lt=Math.min(400,1000*(AC&&AC.outputLatency||0)); }catch(e){} deaf=now()+330+lt; talking=0; lastV=lastH=deaf; empty=false; if(LATE){ if(TONE&&now()-LATE<3000) TONE(); LATE=0; } setTimeout(()=>{ if(window.SessRec&&SessRec.hold) SessRec.hold(false); },340+lt); } } if(off()) ok=null; log('said',{ok}); return ok; }   // null: another word of his took its place, or the session ended

// where there is no approved recitation, or no sound: the words are written for a moment
let boxT=0; function box(h){ let b=$('fthS'); if(!b){ if(!h) return; css(); b=document.createElement('div'); b.id='fthS'; b.setAttribute('role','status'); document.body.append(b); } clearTimeout(boxT); b.innerHTML=h; b.hidden=!h; if(h) boxT=setTimeout(()=>box(''),5000); }
function show(p,w1){ box(esc(p.a.u.split(' ').slice(p.w,w1+1).join(' '))); log('shown'); }

// ---------- the follower is set at a place that the program itself chose ----------
async function from(ai,w,last,cut){ hold++; const r=run; try{ while(L&&L.busy) await wait(30); if(!L||r!==run) return false; const tr=L.tr, A=C().ayat(); for(let i=ai;i<=last;i++) C().unsee(A[i].s+':'+A[i].a); if(L.given) L.given=L.given.filter(q=>q.ai<ai||q.ai>last); const I=tr.info(ai); let g=w?I.word.indexOf(w):0; if(g<0) g=0; if(cut&&tr.cut) tr.cut(); tr.trackFrom(ai,g,tr.stream.end); tr.gone=null; if(L.stray){ L.stray=null; if($('strayB')) $('strayB').hidden=true; } at=ai+'/'+g; tries=0; WR=null; bowed=false; RCH=null; lastV=lastH=now(); empty=false; return true; } finally{ hold--; } }
// true when the last ayah was finished, false when he passed on by hand or stopped
function heard(ai,frm){ return new Promise(res=>{ if(WAIT) WAIT.res(false); WAIT={ai,from:frm,res,at:L&&L.tr.mode==='track'?{ai:L.tr.ai,c:L.tr.c}:null}; }); }
async function live(mode){ unlock(); if(L) MODE=mode; else { MODE=mode; if(mode==='salah') dark(true); await C().startLive(); for(let i=0;i<20&&!L;i++) await wait(50); } if(!L){ MODE=''; dark(false); return false; } if(mode==='salah') dark(true); else if(mode!=='free'&&$('lst')) $('lst').textContent='';   // «اقرأ من أي موضع» is not for him here
  return true; }

// ---------- 2. التلقين ----------
let HID=false; const cover=h=>{ if(!S.hide||C().hidden()===h) return; C().toggleHide(); HID=h; }, uncover=()=>{ if(HID&&C().hidden()) C().toggleHide(); HID=false; };
async function talqin(i0,i1){ const A=C().ayat(); if(!(await live('talqin'))) return; const r=run, ok=()=>r===run&&MODE==='talqin', n=S.step; let g0=i0, k=0;
  const whole=async(a,b)=>{ if(!ok()) return; bar('اقرأ المقطع كله',true); cover(true); const w1=Math.min(2,A[a].u.split(' ').length-1); if(!(await say([()=>piece(a,0,w1)]))&&!ok()) return; if(!(await from(a,0,b))) return; given(a,0,w1); STUCK=true; await heard(b,a); };
  for(let s=i0;s<=i1&&ok();s+=n){ const e=Math.min(i1,s+n-1);
    for(let t=1;t<=S.times&&ok();t++){ STUCK=false; const speak=async()=>{ bar('استمع إلى القارئ'); cover(false); for(let i=s;i<=e;i++) HELP.set(A[i].s+':'+A[i].a,Date.now()); const L0=[]; for(let i=s;i<=e;i++) L0.push(()=>{ if(i<e) piece(A.indexOf(A[i+1])).then(load,()=>{}); return piece(i); }); return say(L0,j=>C().select(A[s+j],true)); };
      let go=true; while(!(await speak())){ if(!ok()) return; bar('تعذَّر إحضار صوت القارئ. تأكَّد من الاتصال، ثم اضغط «أعد القارئ».',true); AGAIN=false; const h=setTimeout(()=>{ if(WAIT&&WAIT.from<0){ AGAIN=true; const w=WAIT; WAIT=null; w.res(false); } },10000); await heard(-1,-1); clearTimeout(h); if(!ok()) return; if(!AGAIN){ go=false; break; } }   // he is tried again by himself every ten seconds; «التالي» passes on
      if(!go) continue;
      for(;;){ if(!ok()) return; C().select(A[s],true); cover(true); if(S.times>1) bar('أعِد: المرة '+AR(t)+' من '+AR(S.times),true); else bar('أعِد ما سمعت',true); if(!(await from(s,0,e))) return; AGAIN=false; const d=await heard(e,s); if(!ok()) return; if(!d&&AGAIN){ await speak(); continue; } break; } }
    k++; if(ok()&&(k%3===0||e===i1)&&e-g0+1>n){ await whole(g0,e); g0=e+1; } }
  if(ok()){ log('done'); C().stopLive(); } }
let AGAIN=false, STUCK=false;
function bar(t,btn){ let b=$('fthB'); if(!b){ if(!t) return; css(); b=document.createElement('div'); b.id='fthB'; document.body.append(b); b.onclick=e=>{ const x=e.target.closest('[data-f]'); if(!x) return; if(x.dataset.f==='end') C().stopLive(); else if(WAIT){ AGAIN=x.dataset.f==='again'; const w=WAIT; WAIT=null; w.res(false); } }; }
  b.hidden=!t; document.body.classList.toggle('fthb',!!t); if(t) b.innerHTML='<span role="status">'+t+'</span><div>'+(btn?'<button data-f="again">أعد القارئ</button><button data-f="next">التالي</button>':'')+'<button data-f="end">إنهاء</button></div>'; }

// ---------- 3. في الصلاة ----------
function dark(on){ let d=$('fthD'); const app=window.MusahhihLib; if(!on){ if(!d) return; d.remove(); if(window.Win) Win.gone(d); try{ app&&app.immersive?app.immersive(false):document.fullscreenElement&&document.exitFullscreen().catch(()=>{}); }catch(e){} return; }
  if(d) return; css(); d=document.createElement('div'); d.id='fthD'; d.innerHTML='<p>كبِّر واقرأ. ستُظلم الشاشة، ولا تسمع شيئًا إلا إذا نسيت، فيذكِّرك الشيخ.<br>اضغط مطوَّلًا للخروج.</p>'; document.body.append(d); setTimeout(()=>d.classList.add('off'),6000);
  let t=0; const quit=()=>{ clearTimeout(t); if(L) C().stopLive(); else dark(false); }, up=()=>clearTimeout(t); d.addEventListener('pointerdown',()=>{ clearTimeout(t); t=setTimeout(quit,900); }); for(const k of ['pointerup','pointercancel','pointerleave']) d.addEventListener(k,up); for(const k of ['click','touchmove','contextmenu']) d.addEventListener(k,e=>{ e.preventDefault(); e.stopPropagation(); },{passive:false});
  if(window.Win) Win.add(d,quit); try{ if(app){ app.immersive&&app.immersive(true); } else { const q=document.documentElement.requestFullscreen; q&&q.call(document.documentElement,{navigationUI:'hide'}).catch(()=>{}); } }catch(e){} }

// ---------- the sheet: one screen ----------
function css(){ if($('fthCss')) return; const s=document.createElement('style'); s.id='fthCss'; s.textContent=`
#fthM{padding:0}#fthM .top{display:flex;justify-content:space-between;align-items:center;gap:8px}#fthM .top b{font-size:20px;color:var(--green)}#fthM .bd{padding:8px 14px 14px;color:#1d3b28}
#fthM .g4{display:grid;gap:8px}#fthM .g4 button{min-height:70px;border:1px solid #cfe3d6;border-radius:14px;background:#f4faf6;color:#1f5f35;padding:8px 10px;text-align:center;line-height:1.5}#fthM .g4 button[disabled]{opacity:.45}#fthM .g4 button{display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:center;text-align:start;background:#fff;padding:9px 12px}#fthM .g4 .rmzT{grid-row:1/3}#fthM .g4 b{align-self:end}#fthM .g4 small{align-self:start}#fthM .g4 b{display:block;font-size:19px}#fthM .fo{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin-top:12px;padding:0 14px;border:1px solid #d5dde6;border-radius:13px;background:#fff;color:#45566A;font:inherit;font-size:17px;font-weight:700;text-align:start}#fthM .fo::after{content:"";margin-inline-start:auto;width:8px;height:8px;border:solid #5a7363;border-width:0 0 2px 2px;transform:rotate(45deg)}[dir=ltr] #fthM .fo::after{transform:rotate(-135deg)}#fthM .no.pl{color:#4d6156}#fthM .g4 small{display:block;font-size:15px;color:#33443a;font-weight:400}
:is(#fthM,#recP) .r{padding:9px 0;border-top:1px solid #e3ebe5;font-size:16px;line-height:1.5}#fthM .g4+.r{margin-top:12px}:is(#fthM,#recP) .ch{display:flex;gap:6px;margin-top:5px}:is(#fthM,#recP) .ch button{flex:1;min-width:0;min-height:42px;padding:2px 4px;border:1px solid #cfe3d6;border-radius:11px;background:#fff;color:#1f5f35;font-size:16px;font-weight:700}#fthBr{display:block;margin-top:2px;font-size:14px;line-height:1.3;color:#45566A}#fthBr[hidden]{display:none}#recP .ch[data-k=sec]{gap:4px}#recP .ch[data-k=sec] button{flex:1 0 35px;padding:2px 0}#recP .ch[data-k=sec] button:last-child{flex:1 1 84px;min-width:0;padding:2px 5px}:is(#fthM,#recP) .ch button[aria-pressed=true]{background:#1f5f35;color:#fff}
:is(#fthM,#recP) label.r{display:flex;gap:10px;align-items:center}:is(#fthM,#recP) label.r input{width:20px;height:20px;accent-color:#1f5f35;flex:none}:is(#fthM,#recP) select{font:inherit;min-height:42px;border:1px solid #cfe3d6;border-radius:11px;background:#fff;color:#1f5f35;padding:2px 8px;max-width:100%;flex:1;min-width:0}#fthM .s2{display:flex;gap:10px}#fthM .s2 label{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;font-size:15px}#fthM .go1{width:100%;min-height:50px;border:0;border-radius:14px;background:#1f5f35;color:#fff;font-size:19px;font-weight:700;margin-top:8px}#fthM .no{font-size:15px;line-height:1.7;color:#7a5a12;padding:8px 0 0}
#fthS{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--bbh,96px) + 10px);z-index:62;width:max-content;max-width:min(92vw,520px);box-sizing:border-box;background:#fff;color:#1d3b28;border:1px solid #cfe3d6;border-radius:14px;padding:4px 18px 8px;-webkit-text-stroke:.012em;font-family:"KFGQPC Local","Amiri Quran Local",serif;font-size:27px;line-height:1.9;text-align:center;box-shadow:0 3px 14px rgba(0,0,0,.12)}
body.fthb .dock{visibility:hidden!important}body.fthb .dock *{visibility:hidden!important}#fthB{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(5px + env(safe-area-inset-bottom));z-index:60;width:min(94vw,520px);box-sizing:border-box;background:#fff;color:#1f5f35;border:1px solid #cfe3d6;border-radius:14px;padding:3px 8px 6px;box-shadow:0 1px 8px rgba(0,0,0,.1);font-size:16px;font-weight:700;text-align:center;line-height:1.5}#fthB div{display:flex;gap:8px;margin-top:2px}#fthB button{flex:1;min-height:40px;border:1px solid #cfe3d6;border-radius:11px;background:#f4faf6;color:#1f5f35;font-size:16px;font-weight:700}#fthB[hidden],#fthS[hidden]{display:none}
#fthD{position:fixed;inset:0;z-index:2147483000;background:#000;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;justify-content:center}#fthD p{color:#8a8a8a;font-size:19px;line-height:2;text-align:center;margin:0 24px;transition:none}#fthD.off p{visibility:hidden}`; document.head.append(s); }
const chips=(k,L0,v)=>'<div class="ch" data-k="'+k+'">'+L0.map(([x,t])=>'<button type="button" data-v="'+x+'" aria-pressed="'+(x===v)+'">'+t+'</button>').join('')+'</div>';
function dlg(){ css(); let d=$('fthM'); if(d) return d; d=document.createElement('dialog'); d.className='idx wd'; d.id='fthM'; d.setAttribute('aria-label','التسميع مع الشيخ'); document.body.append(d); d.addEventListener('click',tap); d.addEventListener('change',chg); return d; }
const head=(t,b)=>'<div class="top">'+(b?'<button data-f="home">رجوع</button>':'')+'<b>'+t+'</b><button data-f="x">إغلاق</button></div>';
function open(){ const d=dlg(); let sel='', late=false; try{ sel=hasRec()?C().cmp().options():''; }catch(e){} try{ late=window.Phone&&Phone.mode()!=='live'; }catch(e){}
  /* three things to start, an icon and a few plain words each (his words Dec 25: «مش فاهم دي خالص»); what is chosen once stands in «إعدادات التسميع», and the test in «اختبار الحفظ» alone (Dec 31) */
  const tile=(f,ic,t,w,off)=>'<button data-f="'+f+'"'+(off?' disabled':'')+'>'+Rmz.chip(ic,null,50)+'<b>'+t+'</b><small>'+w+'</small></button>';
  d.innerHTML=head('التسميع مع الشيخ')+'<div class="bd">'+(window.Sharh?Sharh.btn('fath'):'')+'<div class="g4">'+tile('free','mic','سمِّع','اقرأ، وإن نسيت أكمل لك الشيخ')+tile('talqin','repeat','التلقين','يقرأ الشيخ، وتعيد بعده',!sel)+tile('salah','salah','في الصلاة','شاشة مظلمة، ولا صوت إلا إذا نسيت',!sel)+'</div>'
    +'<div class="no pl">لتبدأ من آية بعينها، اضغط رقمها مطوَّلًا أولًا.</div>'
    +(sel?'':'<div class="no">لا توجد ختمة معتمدة برواية '+esc(C().riwName())+' حتى الآن، فإذا سكتَّ كُتب لك ما بعد وقوفك. والتلقين والصلاة ينتظران ختمة بها.</div>')
    +(late?'<div class="no">هاتفك يصحّح بعد القراءة، فقد تتأخر المساعدة.</div>':'')
    +'<button type="button" class="fo" data-f="set">'+Rmz.svg('mode','recite',26)+'<span>إعدادات التسميع</span></button></div>'; if(!d.open) d.showModal(); }
// what is chosen once: drawn in «إعدادات التسميع» (#recP of index.html) each time it opens, «إذا نسيت» and the last line of «إذا أخطأت»
const SECS=[1,1.5,2,5,8,12,0].map(n=>[n,n?AR(n).replace('.','٫'):'لا يساعد']);   // numbers alone, the seconds are in the question: one line in every language, with room for more of them
function opts(){ const o=$('fthOpt'), x=$('fthFix'); if(!o) return; css(); let sel=''; try{ sel=hasRec()?C().cmp().options():''; }catch(e){} const box=(k,t)=>'<label class="r"><input type="checkbox" data-c="'+k+'"'+(S[k]?' checked':'')+'><span>'+t+'</span></label>';
  o.innerHTML='<div class="r">كم ثانية ينتظر الشيخ قبل أن يساعدك؟'+chips('sec',SECS,S.sec)+'<small id="fthBr"'+(short()?'':' hidden')+'>وإن طال نفَسك انتظرك حتى تتمّه.</small></div>'+(sel?'<label class="r">الشيخ <select data-rec>'+sel+'</select></label>':'')+box('all','ساعدني أيضًا إذا بدأتُ بزرّ الميكروفون');
  o.onclick=e=>{ const b=e.target.closest('button'); if(b) chip(b); }; o.onchange=chg; if(x){ x.innerHTML=box('fix','أسمعني الصواب إذا أخطأت'); x.onchange=chg; } }
const AYA=n=>n===1?'آية':n===2?'آيتان':AR(n)+' آيات';
function openTalqin(){ const d=dlg(), c=C(), P=c.ayahsOfPage(c.page()).filter(x=>x.s>0), s0=c.sel(), a0=s0&&s0.s>0&&P.includes(s0)?s0:P[0], SU=c.ayat().filter(x=>x.s===a0.s), pe=P.filter(x=>x.s===a0.s).pop();
  /* numbered as his mushaf numbers them: what it joins into one ayah is one line of the list */ const num=(x,w)=>c.num?c.num(x,w):x.a, F=SU.filter((x,i)=>!i||num(x,0)!==num(SU[i-1])), Z=SU.filter((x,i)=>i===SU.length-1||num(SU[i+1],0)!==num(x)); const at=(L,v,to)=>{ const j=SU.indexOf(v); return to?L.find(x=>SU.indexOf(x)>=j):L.slice().reverse().find(x=>SU.indexOf(x)<=j); };
  const op=(v0,to)=>(to?Z:F).map((x,i,L)=>{ const v=at(L,v0,to); return '<option value="'+x.a+'"'+(x===v?' selected':'')+'>'+AR(to?num(x):num(x,0))+(to&&x===at(Z,pe,1)?' (آخر الصفحة)':to&&x===SU[SU.length-1]?' (آخر السورة)':'')+'</option>'; }).join('');
  d.innerHTML=head('التلقين',true)+'<div class="bd" data-s="'+a0.s+'"><div class="r" style="border:0">سورة '+esc(c.D().names[a0.s-1])+'<div class="s2"><label>من الآية<select data-t="a">'+op(a0)+'</select></label><label>إلى الآية<select data-t="b">'+op(pe,1)+'</select></label></div></div>'
    +'<div class="r">يقرأ القارئ في كل مرة'+chips('step',[1,2,3,5].map(n=>[n,AYA(n)]),S.step)+'</div><div class="r">وتعيدها'+chips('times',[[1,'مرة'],[2,'مرتين'],[3,'٣ مرات'],[5,'٥ مرات']],S.times)+'</div>'
    +'<label class="r"><input type="checkbox" data-c="hide"'+(S.hide?' checked':'')+'><span>أخفِ النص حين أعيد</span></label><button class="go1" data-f="tgo">ابدأ التلقين</button></div>'; }
function chg(e){ const t=e.target; if(t.dataset.c){ S[t.dataset.c]=t.checked; save(); } else if(t.matches('[data-rec]')) C().cmp().pick(t.value); else if(t.dataset.t==='a'){ const b=$('fthM').querySelector('[data-t=b]'); if(+b.value<+t.value) b.value=t.value; } else if(t.dataset.t==='b'){ const a=$('fthM').querySelector('[data-t=a]'); if(+a.value>+t.value) a.value=t.value; } }
function chip(b){ const ch=b.closest('[data-k]'); if(!ch) return false; S[ch.dataset.k]=+b.dataset.v; save(); { const n=$('fthBr'); if(n) n.hidden=!short(); } ch.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); return true; }
async function tap(e){ const d=$('fthM'); if(e.target===d){ d.close(); return; } const b=e.target.closest('button'); if(!b||chip(b)) return;
  const f=b.dataset.f; if(f==='x') d.close(); else if(f==='home') open(); else if(f==='talqin') openTalqin(); else if(f==='set'){ d.close(); UI2.setting('recP'); }
  else if(f==='free'||f==='salah'){ d.close(); start(f); }
  else if(f==='tgo'){ const s=+d.querySelector('[data-s]').dataset.s, A=C().ayat(), i=x=>A.findIndex(y=>y.s===s&&y.a===+d.querySelector('[data-t='+x+']').value); const p=[i('a'),i('b')]; d.close(); talqin(...p); } }
const start=m=>live(m);
// no tone and no tremor in prayer
if(typeof Himma!=='undefined'&&Himma.mistake){ const m0=Himma.mistake; Himma.mistake=()=>{ if(MODE==='salah') return; if(talking) LATE=now(); else m0(); }; TONE=m0; }   // nor over the reciter's voice: it waits for him to end
// in the settings, first of «التسميع والتصحيح»; a long press on the microphone opens it too
{ const g=document.querySelector('#toolsD .tgrid'); if(g){ const b=document.createElement('button'); b.type='button'; b.id='fthO'; b.textContent='التسميع مع الشيخ'; b.onclick=()=>setTimeout(open,0); g.append(b); }
  const f=$('fab'); if(f){ let t=0, big=0; f.addEventListener('pointerdown',()=>{ big=0; clearTimeout(t); t=setTimeout(()=>{ if(!C().isLive()){ big=1; open(); } },650); }); for(const k of ['pointerup','pointerleave','pointercancel']) f.addEventListener(k,()=>clearTimeout(t)); f.addEventListener('click',e=>{ if(big){ big=0; e.preventDefault(); e.stopImmediatePropagation(); } },true); f.addEventListener('contextmenu',e=>e.preventDefault()); } }
return {opts,hear,holds,step,wrong,fixed,unsay,stray,begin,end,helped,open,start,talqin,still:()=>{ if(!L){ hush(); return; } run++; hush(); talking=0; WR=null; HOP=null; ST=0; box(''); },mode:()=>MODE,set:o=>{ Object.assign(S,o); save(); },state:()=>({wait:WAIT&&{from:WAIT.from,ai:WAIT.ai},MODE,talking,tries,bowed,place:L&&place()&&{ai:place().ai,w:place().w}}),upto};
})();
