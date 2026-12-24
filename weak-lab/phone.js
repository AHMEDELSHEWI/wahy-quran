// the phone check itself, on a full-speed machine and on slowed ones. CPUQuota (cgroup) slows every thread of the browser, the workers too.
const {serve,chrome,sleep}=require('./cdp.js'), {execSync}=require('child_process'); const Q=(process.argv[2]||'100').split(',');
(async()=>{ await serve(process.cwd(),8099); let p=9333; for(const q of Q){ p++; const wrap=q==='100'?[]:['sudo','systemd-run','--scope','--quiet','-p','CPUQuota='+q+'%','--uid='+process.getuid(),'--setenv=HOME='+process.env.HOME];
  const C=await chrome({wrap,port:p}); try{ await C.go('http://127.0.0.1:8099/musahhih/?phone=1'); const t=await C.until('window.Phone&&Phone.last()',600000); console.log('quota',q,'ms',t,JSON.stringify(await C.js('Phone.last()'))); await sleep(500); await C.shot('phone-'+q);
    console.log(await C.js(`(()=>{ const d=document.getElementById('phD'); return [d.scrollHeight,d.clientHeight,innerHeight].join(); })()`)); }catch(e){ console.log('quota',q,e.message); await C.shot('phone-'+q+'-err'); } console.log(C.logs.slice(0,12).join('\n')); C.close(); await sleep(1500); }
  process.exit(0); })();
