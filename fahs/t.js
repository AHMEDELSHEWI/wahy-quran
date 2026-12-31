// what each choice of «عند الخطأ» does at a known mistake: node t.js RIW case[:off,off] ...
const {serve,chrome,sleep}=require('./cdp.js'), fs=require('fs'); const [RIW,...CASES]=process.argv.slice(2); const log=(...a)=>console.log(...a); let C;
const P=fs.readFileSync(__dirname+'/page.js','utf8'), WHO={hafs:'Minshawy_Murattal_128kbps',qalun:'tb:19',warsh:'tb:17',shuba:'tb:33'}[RIW], B='http://127.0.0.1:8099/musahhih/', W='tb:17';
// a number is a silence in ms; 'M' the moment of the mistake (the sound right after it begins here); [ayah, first word, last word, another reader]
const S={
  right:[['67:1'],300,['67:2'],300,['67:3'],300,['67:4'],300,['67:5'],300,['67:6'],5000],
  skip2:[['67:4'],600,['67:5'],700,'M',['67:6',2],6000],                          // his picture: «وللذين كفروا» left out, then he rests
  skip2go:[['67:5'],500,'M',['67:6',2],400,['67:7'],3000],
  skipmid:[['67:2'],400,['67:3',0,3],'M',['67:3',5],400,['67:4'],3000],
  skiplong:[['2:272',-6],400,['2:273',0,7],'M',['2:273',11],14000],
  word:[['67:2'],400,['67:3',0,8],'M',['110:1',3,3],['67:3',10],400,['67:4'],6000],
  vowel:[['2:273',0,11],'M',['2:273',12,12,W],['2:273',13],14000],
  vowels:[['104:2'],400,'M',['104:3',0,0,W],['104:3',1],400,['104:4'],3000],
  ayah:[['67:1'],500,'M',['67:3'],400,['67:4'],3000],
  madd:[['67:4'],400,['67:5',0,2],'M',['67:5',3,3,null,'short'],['67:5',4],400,['67:6'],3000],
  dall:[['1:6'],500,['1:7',0,7],'M',['1:7',8,8,null,'short'],4000],
};
const PG={skiplong:46,vowel:46,vowels:601,dall:1};
(async()=>{ await serve(process.env.ROOT||'.',8099); C=await chrome({w:384,h:785}); await C.go(B); await C.until('window.Fath&&window.MushafCtx&&MushafCtx.ayat&&MushafCtx.ayat().length>6000',90000);
  await C.js(`(()=>{ localStorage.setItem('mus.riw','${RIW}'); localStorage.setItem('mus.view4','${RIW==='hafs'?'imgvec':'imgriw'}'); localStorage.setItem('mus.mode','live'); localStorage.setItem('mus.told.live','1'); return 1; })()`);
  let first=1; for(const cs of CASES){ const [n,off='']=cs.split(':'), Q=S[n]; const fb={snd:1,kind:'ngm',vib:1,det:1,har:1}; for(const o of off.split(',').filter(Boolean)) fb[o]=0; const t0=Date.now(); try{
    await C.js(`(()=>{ localStorage.setItem('mus.fb','${JSON.stringify(fb)}'); for(const k of Object.keys(localStorage)) if(/hasad|testH|tas$|mus.log|pscore/.test(k)) localStorage.removeItem(k); return 1; })()`);
    await C.go(B+'?fathlog=1&nooff=1&page='+(PG[n]||562)+'&r='+Math.random()); if(await C.until('window.Fath&&window.MusEng&&MusEng.info().ready&&MushafCtx.ayat().length>6000',240000)<0) throw Error('not ready'); await sleep(900); await C.cmd('Runtime.evaluate',{expression:P});
    await C.js(`(()=>{ SIM.set({who:'${WHO}',noise:0.0004}); SIM.install(); { const S0=Engine.sure; if(S0) Engine.sure=async(...z)=>{ const t=performance.now(), r=await S0(...z); OE.put('SURE',(r?'yes ':'no ')+z[0].s+':'+z[0].a+' g'+z[1].g+' '+z[1].e.op+(z[1].e.gone?' gone':'')+(z[1].e.head?' head':'')+(z[1].e.other?' other':'')+' «'+(z[1].e.exp||'')+'>'+(z[1].e.got||'')+'» '+Math.round(performance.now()-t)+' ms, sound '+(z[1].audio.length/16000).toFixed(1)); return r; }; const P=Engine.Tracker.prototype, s1=P.step; let n=0, mx=0; P.step=async function(f){ const t=performance.now(), r=await s1.call(this,f), d=performance.now()-t; mx=Math.max(mx,d); for(const q of r.quick||[]) OE.put('QUICK','g'+q.g+' '+q.e.op+(q.e.gone?' gone':'')+' «'+(q.e.exp||'')+'>'+(q.e.got||'')+'»'); for(const e of r.events||[]) OE.put('EV',e.t+' '+(e.ai!=null&&MushafCtx.ayat()[e.ai]?MushafCtx.ayat()[e.ai].s+':'+MushafCtx.ayat()[e.ai].a:'')); if(++n%25===0){ OE.put('STEP','longest '+Math.round(mx)+' ms, at c '+this.c); mx=0; } return r; }; } window.SHORT=(x)=>{ /* the long vowel cut to two fifths: the steadiest stretch loses its middle, with a joint of 10 ms */ const n=x.length, a=Math.round(n*.38), b=Math.round(n*.72), j=160, y=new Float32Array(n-(b-a)); for(let i=0;i<a;i++) y[i]=x[i]; for(let i=b;i<n;i++) y[i-(b-a)]=x[i]; for(let i=0;i<j;i++){ const f=i/j; y[a-j+i]=x[a-j+i]*(1-f)+x[b-j+i]*f; } return y; }; return 1; })()`);
    const seg=Q.filter(Array.isArray); for(const s of seg) await C.js(`SIM.snd('${s[0]}'${s[3]?`,'${s[3]}'`:''}).then(()=>1)`);
    await C.js(`(()=>{ MushafCtx.hidden()||document.getElementById('hideBtn').click(); UI2.show(); return 1; })()`); await sleep(400); await C.press('#fab'); await sleep(1200); await C.js(`(()=>{ const d=document.getElementById('phN'); const b=d&&d.open&&d.querySelector('[data-k="go"]'); if(b) b.click(); return 1; })()`); if(await C.until('MusEng.info().live',25000)<0) throw Error('not live'); await sleep(700);
    // all the sound is joined first, so that nothing falls between two pieces
    const R=await C.js(`(async()=>{ const L=${JSON.stringify(Q)}, X=[]; let m=-1, n=0; for(const s of L){ let x; if(s==='M'){ m=n; continue; } if(typeof s==='number') x=new Float32Array(Math.round(s*16)); else { let w0=s[1]; if(w0<0) w0=(await SIM.snd(s[0])).t.length+w0; x=await SIM.cut(s[0],w0,s[2],s[3]||undefined); if(s[4]==='short') x=SHORT(x); } X.push(x); n+=x.length; } const y=new Float32Array(n); let p=0; for(const x of X){ y.set(x,p); p+=x.length; } window.T0=performance.now(); OE.clear(); await SIM.say(y); return [m/16000,n/16000]; })()`);
    await sleep(500); const T=await C.js('T0'), E=await C.js('JSON.parse(JSON.stringify(OE.L))'), M=R[0]; await C.shot(RIW+'-'+cs.replace(/[:,]/g,'_')); await C.js('MushafCtx.stopLive()'); await sleep(1500); const E2=await C.js('JSON.parse(JSON.stringify(OE.L))');
    const f=x=>((x.t-T)/1000).toFixed(1); log('\n===== '+RIW+' '+cs+'  mistake at '+M.toFixed(1)+', sound ends at '+R[1].toFixed(1)); for(const x of E2) log('  '+f(x)+(M>=0?' ('+(f(x)-M).toFixed(1)+')':'')+' '+x.e+' '+x.x+(E2.indexOf(x)>=E.length?'   [after stop]':''));
    const tn=E.filter(x=>x.e==='TONE').map(f)[0], vb=E.filter(x=>x.e==='VIB').map(f)[0], rd=E.filter(x=>x.e==='MARKS'&&/(^|\| )R /.test(x.x)).map(f)[0]; const d=v=>v==null?'none':(v-Math.max(0,M)).toFixed(1); log('SUM '+RIW+' '+cs+' tone '+d(tn)+' vib '+d(vb)+' red '+d(rd)+' lag '+JSON.stringify(await C.js('window.LASTLAG||0')));
  }catch(e){ log('ERR '+cs+' '+e.stack.slice(0,300)); try{ await C.shot('err-'+RIW+'-'+cs.replace(/[:,]/g,'_')); }catch(x){} } const g=C.logs.splice(0); if(g.length) log('errors: '+g.slice(0,5).join('\n')); log('  sec '+((Date.now()-t0)/1000).toFixed(0)); }
  C.close(); process.exit(0); })().catch(e=>{ log('FATAL '+e.stack); process.exit(0); });
