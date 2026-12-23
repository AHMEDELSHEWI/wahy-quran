// the public list of the sheikh's clips: his channel's tabs, playlists, the panel beside a playlist, and searches
const fs=require('fs');const H={'accept-language':'ar','user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36',cookie:'CONSENT=YES+1; SOCS=CAI'};
const V={},P={},log=[];const zz=ms=>new Promise(r=>setTimeout(r,ms));
const txt=t=>!t?'':typeof t==='string'?t:t.simpleText||t.content||(t.runs||[]).map(r=>r.text).join('');
const data=h=>{const m=/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/.exec(h);try{return JSON.parse(m[1])}catch(e){return null}};
function add(id,o,from){if(!/^[\w-]{11}$/.test(id))return 0;const n=!V[id];const v=V[id]=V[id]||{in:[]};for(const k in o)if(o[k]&&!v[k])v[k]=o[k];if(v.in.length<8&&!v.in.includes(from))v.in.push(from);return n?1:0}
function walk(x,from){let n=0;if(!x||typeof x!=='object')return 0;if(Array.isArray(x)){for(const y of x)n+=walk(y,from);return n}
 for(const k in x){const y=x[k];if(!y||typeof y!=='object')continue;
  if(/^(videoRenderer|playlistVideoRenderer|playlistPanelVideoRenderer|gridVideoRenderer|compactVideoRenderer)$/.test(k)&&y.videoId){n+=add(y.videoId,{t:txt(y.title),l:txt(y.lengthText),c:txt(y.ownerText||y.shortBylineText||y.longBylineText),d:(y.detailedMetadataSnippets||[]).map(z=>txt(z.snippetText)).join(' ')||txt(y.descriptionSnippet),p:txt(y.publishedTimeText)},from);continue}
  if(k==='shortsLockupViewModel'){const id=((y.entityId||'').match(/([\w-]{11})$/)||[])[1];n+=add(id||'',{t:txt((y.overlayMetadata||{}).primaryText)||y.accessibilityText,s:1},from);continue}
  if(k==='lockupViewModel'){const m=((y.metadata||{}).lockupMetadataViewModel)||{};if(/PLAYLIST|PODCAST/.test(y.contentType||'')){P[y.contentId]=P[y.contentId]||txt(m.title)}else{const j=JSON.stringify(y);n+=add(y.contentId||'',{t:txt(m.title),l:(/"text":"(\d[\d:]+)"/.exec(j)||[])[1],c:(/"content":"([^"]{3,60})"/.exec(JSON.stringify(m.metadata||{}))||[])[1]},from)}continue}
  if(/^(playlistRenderer|gridPlaylistRenderer)$/.test(k)&&y.playlistId)P[y.playlistId]=P[y.playlistId]||txt(y.title);
  n+=walk(y,from)}return n}
async function get(u,from){for(let k=0;k<2;k++){try{const r=await fetch(u,{headers:H,signal:AbortSignal.timeout(30000)});const h=await r.text();const d=data(h);const n=d?walk(d,from):-1;log.push([from,r.status,h.length,'new',n].join(' '));await zz(500);return h}catch(e){log.push(from+' ERR '+e.message);await zz(1500)}}return ''}
const save=()=>{fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/inv.json',JSON.stringify({V,P}));fs.writeFileSync('out/inv-log.txt',log.join('\n'))};
(async()=>{const B='https://www.youtube.com/@itsthequranofficial';const h=await get(B,'home');const uc=(/"(?:externalId|browseId|channelId)":"(UC[\w-]{22})"/.exec(h)||[])[1];log.push('channel '+uc);
 for(const t of ['videos','shorts','streams','podcasts','playlists'])await get(B+'/'+t,t);
 const own=Object.keys(P);log.push('playlists '+own.length);
 for(const pre of ['UULF','UUSH','UULV','UULP','UUPS'])own.push(pre+uc.slice(2));
 for(const p of own){await get('https://www.youtube.com/playlist?list='+p,'pl '+p);
  const ids=()=>Object.keys(V).filter(i=>V[i].in.includes('pl '+p)||V[i].in.includes('pn '+p));let last='';for(let k=0;k<12;k++){const a=ids();const v=a[a.length-1];if(!v||v===last)break;last=v;const b=a.length;await get('https://www.youtube.com/watch?v='+v+'&list='+p,'pn '+p);if(ids().length===b)break}save()}
 const Q=JSON.parse(fs.readFileSync(__dirname+'/invq.json'));for(const q of Q.chan){await get(B+'/search?query='+encodeURIComponent(q),'cs '+q)}save();
 for(const q of Q.all){await get('https://www.youtube.com/results?search_query='+encodeURIComponent(q),'ys '+q)}save();console.log(log.join('\n'),Object.keys(V).length)})().catch(e=>{log.push(e.stack);save();console.log(e)}).finally(()=>process.exit(0));
