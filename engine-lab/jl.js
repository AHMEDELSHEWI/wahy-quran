// lists the audio files of the item, with their lengths, as the site gives them
const fs=require('fs');(async()=>{const o={};for(const id of ['05zzzzzzzzzzzzzzd','28_202201zzzzzzzzzzzzzzzzzzzzzz30z','002_20220514cccc']){const r=await fetch('https://archive.org/metadata/'+id),j=await r.json();o[id]={meta:j.metadata,files:(j.files||[]).filter(f=>/mp3$/i.test(f.name)).map(f=>({n:f.name,s:+f.size,d:+f.length||f.length,t:f.title,src:f.source,b:f.bitrate,fmt:f.format}))}}fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/list.json',JSON.stringify(o));
const F=o['05zzzzzzzzzzzzzzd'].files.filter(f=>f.src==='original');F.sort((a,b)=>a.n<b.n?-1:1);const items=F.map(f=>({i:'b'+(parseInt(f.n)||f.n.slice(0,5)),u:'https://archive.org/download/05zzzzzzzzzzzzzzd/'+encodeURIComponent(f.n)}));
// longest first, spread over the jobs
fs.writeFileSync('engine-lab/todo.json',JSON.stringify({budget:100,items}));console.log(items.length)})()
