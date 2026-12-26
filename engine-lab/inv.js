// public lists only: searches, channel tabs, playlists (with their continuations)
const fs=require('fs');const H={'accept-language':'ar','user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36',cookie:'CONSENT=YES+1; SOCS=CAI'};
const V={},P={},C={},log=[];const zz=ms=>new Promise(r=>setTimeout(r,ms));
const txt=t=>!t?'':typeof t==='string'?t:t.simpleText||t.content||(t.runs||[]).map(r=>r.text).join('');
const data=h=>{const m=/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/.exec(h);try{return JSON.parse(m[1])}catch(e){return null}};
function add(id,o,from){if(!/^[\w-]{11}$/.test(id))return 0;const n=!V[id];const v=V[id]=V[id]||{in:[]};for(const k in o)if(o[k]&&!v[k])v[k]=o[k];if(v.in.length<12&&!v.in.includes(from))v.in.push(from);return n?1:0}
let tok=null;
function walk(x,from){let n=0;if(!x||typeof x!=='object')return 0;if(Array.isArray(x)){for(const y of x)n+=walk(y,from);return n}
 for(const k in x){const y=x[k];if(!y||typeof y!=='object')continue;
  if(k==='continuationCommand'&&y.token&&/SEARCH|BROWSE/.test(y.request||''))tok=y.token;
  if(/^(videoRenderer|playlistVideoRenderer|playlistPanelVideoRenderer|gridVideoRenderer|compactVideoRenderer)$/.test(k)&&y.videoId){n+=add(y.videoId,{t:txt(y.title),l:txt(y.lengthText),c:txt(y.ownerText||y.shortBylineText||y.longBylineText),ci:(/"browseId":"(UC[\w-]{22})"/.exec(JSON.stringify(y.ownerText||y.shortBylineText||{}))||[])[1],d:(y.detailedMetadataSnippets||[]).map(z=>txt(z.snippetText)).join(' ')||txt(y.descriptionSnippet),p:txt(y.publishedTimeText)},from);continue}
  if(k==='shortsLockupViewModel'){const id=((y.entityId||'').match(/([\w-]{11})$/)||[])[1];n+=add(id||'',{t:txt((y.overlayMetadata||{}).primaryText)||y.accessibilityText,s:1},from);continue}
  if(k==='lockupViewModel'){const m=((y.metadata||{}).lockupMetadataViewModel)||{};if(/PLAYLIST|PODCAST/.test(y.contentType||'')){P[y.contentId]=P[y.contentId]||{t:txt(m.title),from,j:[...JSON.stringify(m.metadata||{}).matchAll(/"content":"([^"]{3,80})"/g)].map(z=>z[1]).slice(0,3).join(' | ')}}else{const j=JSON.stringify(y);n+=add(y.contentId||'',{t:txt(m.title),l:(/"text":"(\d[\d:]+)"/.exec(j)||[])[1],c:(/"content":"([^"]{3,60})"/.exec(JSON.stringify(m.metadata||{}))||[])[1]},from)}continue}
  if(/^(playlistRenderer|gridPlaylistRenderer)$/.test(k)&&y.playlistId)P[y.playlistId]=P[y.playlistId]||{t:txt(y.title),from};
  if(k==='channelRenderer'&&y.channelId){C[y.channelId]=C[y.channelId]||{t:txt(y.title),h:txt(y.subscriberCountText),v:txt(y.videoCountText),d:txt(y.descriptionSnippet),from};continue}
  n+=walk(y,from)}return n}
let key='',ver='';
async function get(u,from,more=0){let h='';for(let k=0;k<3;k++){try{const r=await fetch(u,{headers:H,signal:AbortSignal.timeout(30000)});h=await r.text();key=key||(/"INNERTUBE_API_KEY":"([^"]+)"/.exec(h)||[])[1]||'';ver=ver||(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/.exec(h)||[])[1]||'';const d=data(h);tok=null;const n=d?walk(d,from):-1;log.push([from,r.status,h.length,'new',n].join(' | '));break}catch(e){log.push(from+' ERR '+e.message);await zz(1500)}}
 for(let i=0;i<more&&tok&&key;i++){const t=tok;tok=null;try{const ep=/results/.test(u)?'search':'browse';const r=await fetch('https://www.youtube.com/youtubei/v1/'+ep+'?key='+key,{method:'POST',headers:{...H,'content-type':'application/json'},body:JSON.stringify({context:{client:{clientName:'WEB',clientVersion:ver,hl:'ar'}},continuation:t}),signal:AbortSignal.timeout(30000)});const n=walk(await r.json(),from);log.push('   +'+i+' '+r.status+' '+n)}catch(e){log.push('   + ERR '+e.message)}await zz(300)}
 await zz(400);return h}
const save=()=>{fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/inv.json',JSON.stringify({V,P,C}));fs.writeFileSync('out/inv-log.txt',log.join('\n'))};
(async()=>{const Q=JSON.parse(fs.readFileSync(__dirname+'/q.json'));
 for(const q of Q.search||[]){const e='https://www.youtube.com/results?search_query='+encodeURIComponent(q);await get(e,'ys '+q,5);await get(e+'&sp=EgIQAg%3D%3D','yc '+q);await get(e+'&sp=EgIQAw%3D%3D','yp '+q,1)}save();
 for(const c of Q.chan||[]){const B='https://www.youtube.com/'+c;for(const t of Q.tabs||['videos','shorts','streams','playlists'])await get(B+'/'+t,'ch '+c+'/'+t,40);const a=await get(B+'/about','ch '+c+'/about');C[c]={d:(/<meta property="og:description" content="([^"]*)"/.exec(a)||[])[1],t:(/<meta property="og:title" content="([^"]*)"/.exec(a)||[])[1],links:[...new Set([...a.matchAll(/https?:\/\/(?:t\.me|telegram\.me|wa\.me|chat\.whatsapp\.com|twitter\.com|x\.com|www\.facebook\.com|www\.instagram\.com|soundcloud\.com)\/[\w./@?=-]+/g)].map(z=>z[0]))].slice(0,20)};save()}
 for(const p of Q.pl||[]){await get('https://www.youtube.com/playlist?list='+p,'pl '+p,10);if(Q.panel){const ids=()=>Object.keys(V).filter(i=>V[i].in.includes('pl '+p)||V[i].in.includes('pn '+p));let last='';for(let k=0;k<8;k++){const a=ids();const v=a[a.length-1];if(!v||v===last)break;last=v;const b=a.length;await get('https://www.youtube.com/watch?v='+v+'&list='+p,'pn '+p);if(ids().length===b)break}}save()}
 for(const c of Q.csearch||[])for(const q of c[1])await get('https://www.youtube.com/'+c[0]+'/search?query='+encodeURIComponent(q),'cs '+c[0]+' '+q,10);
 save();console.log(log.join('\n'),Object.keys(V).length)})().catch(e=>{log.push(e.stack);save()}).finally(()=>process.exit(0));
