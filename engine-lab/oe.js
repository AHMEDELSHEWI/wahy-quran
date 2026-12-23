// title and channel of each clip, from YouTube's public oEmbed address
const fs=require('fs');const I=JSON.parse(fs.readFileSync(__dirname+'/oids.json')),O={};let p=0;
const w=async()=>{while(p<I.length){const id=I[p++];for(let k=0;k<3;k++){try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id),{signal:AbortSignal.timeout(20000)});if(r.ok){const j=await r.json();O[id]={t:j.title,c:j.author_name,u:j.author_url};break}O[id]={s:r.status};if(r.status!==429)break}catch(e){O[id]={e:e.message}}await new Promise(r=>setTimeout(r,2000))}}};
(async()=>{fs.mkdirSync('out',{recursive:true});await Promise.all([w(),w(),w(),w()]);fs.writeFileSync('out/oe.json',JSON.stringify(O));console.log(Object.keys(O).length)})();
