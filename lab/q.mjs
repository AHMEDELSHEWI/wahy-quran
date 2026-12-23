import {execFileSync as X} from 'child_process';
import {spawn,execFileSync} from 'child_process'; import fs from 'fs';

const one=async(x,s)=>{ const u=x.u+String(s).padStart(3,'0')+'.mp3', f='/tmp/'+x.id+'_'+s+'.mp3'; const r=await fetch(u,{headers:{Range:'bytes=0-2999999'}}); if(!r.ok) return s+':'+r.status; const tot=+(r.headers.get('content-range')||'').split('/')[1]; fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));
  const p=JSON.parse(X('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=bit_rate,sample_rate,channels','-show_entries','packet=size,duration_time','-of','json',f],{maxBuffer:1e9}).toString()); const sz=p.packets.reduce((t,k)=>t+ +k.size,0), d=p.packets.reduce((t,k)=>t+ +k.duration_time,0);
  // the highest band that still carries sound: level in 1 kHz bands of the first minutes
  const b=[]; for(const h of [5000,7000,9000,11000,13000,15000,17000]){ let o=''; try{ o=X('bash',['-c',`ffmpeg -hide_banner -t 60 -i ${f} -ac 1 -ar 44100 -af "highpass=f=${h}:p=2,highpass=f=${h}:p=2,highpass=f=${h}:p=2,volumedetect" -f null - 2>&1`]).toString(); }catch(e){} b.push((/mean_volume: ([-\d.]+)/.exec(o)||[])[1]); }
  return {s,kbps:Math.round(sz*8/d/1000),hz:p.streams[0].sample_rate,ch:p.streams[0].channels,mb:+(tot/1e6).toFixed(1),min:+(tot*8/(sz*8/d)/60).toFixed(1),hp:b.join(' ')}; };
fs.mkdirSync('lab/cache',{recursive:true}); execFileSync('curl',['-sL','-o','lab/cache/model-int8.onnx','https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-int8.onnx']);
const R=await Promise.all([0,1,2,3].map(k=>new Promise(r=>{ let o=''; const p=spawn('node',['--max-old-space-size=3500','lab/one.cjs',String(k)]); p.stdout.on('data',d=>o+=d); p.stderr.on('data',d=>o+=d); const t=setTimeout(()=>p.kill(),330000); p.on('close',()=>{ clearTimeout(t); r(o); }); })));
const SS=R.join('\n').split('\n'); console.log(SS.filter(l=>l&&!/^S \d+ ok/.test(l)).join('\n').slice(0,14000)); const ok=SS.filter(l=>/^S \d+ ok/.test(l)); console.log('OK',ok.length,'min',Math.min(...ok.map(l=>+l.split(' ')[3])));
const LL=[24,25,30,33,17].map(i=>({id:i,u:'https://storage.cms.itqan.dev/media/uploads/assets/'+i+'/recitations/'})).concat([{id:'mq296',u:'https://cdn.mp3quran.net/audio/okasha-kameny/r2/'},{id:'mq322',u:'https://cdn.mp3quran.net/audio/saber-abdulhakam/r2/'}]);
for(const x of LL) for(const s of [1,36,112]) console.log('QL',x.id,JSON.stringify(await one(x,s).catch(e=>String(e).slice(0,90))));
