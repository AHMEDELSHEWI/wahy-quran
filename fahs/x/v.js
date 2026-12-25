// whole pages of books, live, as the program shows them: slug:volume:leaf ...
const {boot,sleep,T}=require('./lib.js'); (async()=>{ const C=await boot(430,700,8208,{real:1,dpr:3}); await C.start();
 for(const a of process.argv.slice(2)){ const [k,v,l]=a.split(':'); await T(a,async()=>{ await C.J(`(async()=>{ await TafScan.zoom(${+v?`TafScan._.vol('${k}',${v})`:`'${k}'`},${l}); return 1; })()`); await sleep(5000); await C.shot('v-'+k.slice(-6)+'-'+v+'-'+l); await C.js(`document.querySelector('#tsZ .ptx').click()`); await sleep(300); }); }
 process.exit(0); })();
