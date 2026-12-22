// the follower alone, without the model: what is "heard" is written from a script (words read, repeated, slipped, rests), so every way of reading can be tried in a second
'use strict'; const L=require('./lib'),{D}=L,SR=16000,HOP=160;
(async()=>{ for(const file of (process.argv[2]||'../musahhih/engine.js').split(',')){ const E=L.prep(L.engine(require('path').resolve(__dirname,file))); const TAY=D.ayat.concat(L.EXTRA.ayat||L.EXTRA),NI=D.ayat.length; const LOC=new E.Locator(TAY); const V=D.vocab.length+1,code=new Map(D.vocab.map((c,i)=>[c,i+1]));
 const at=k=>D.ayat.findIndex(a=>a.s+':'+a.a===k), W=ay=>{ const G=E.chunk(ay.p),w=[];let p=0; for(const g of G){ let n=0; for(let x=0;x<ay.m[p];x++) if(ay.u[x]===' ') n++; (w[n]=w[n]||[]).push(g); p+=g.length; } return w.filter(Boolean); };
 async function play(name,S,o={}){ let t=0.4; const tok=[],sp=[]; for(const s of S){ if(s.rest!=null){ t+=s.rest; continue; } const w=W(D.ayat[at(s.a)]).slice(s.from||0,s.to); const t0=t; w.forEach((gs,wi)=>{ let g2=gs; if(s.slip&&wi===w.length-1) g2=s.slip(gs); for(const g of g2){ for(const ch of g){ tok.push([t,code.get(ch)]); t+=0.055; } t+=0.03; } }); sp.push([t0,t]); }
  tok.sort((a,b)=>a[0]-b[0]); const dur=t+2, run=async(d,T,inp)=>{ const To=T>>1,lp=new Float32Array(To*V).fill(-9); for(let u=0;u<To;u++) lp[u*V]=-0.01; for(const [x,c] of tok){ const u=Math.floor((x*SR/HOP-inp.t0+inp.lead)/2); if(u<0||u>=To||x*SR>inp.end||u<inp.lead/2) continue; lp[u*V]=-6; lp[u*V+c]=-0.02; } return {lp,T:To,V}; };
  const y=new Float32Array(Math.round(dur*SR)); for(const [a,b] of sp) for(let i=Math.round(a*SR);i<b*SR;i++) y[i]=0.1*Math.sin(i*0.3); if(o.fan) for(let i=0;i<y.length;i++) y[i]+=0.03*Math.sin(i*1.7);
  const tr=new E.Tracker({ayat:TAY,vocab:D.vocab,run,locator:LOC,prior:at(o.prior||S.find(s=>s.a).a),isti:NI,basm:NI+1}); let p=0; const ev=[],bad=[]; const rtf=o.rtf||0.25;
  while(p<y.length){ const r0=tr.stream.end; const q=Math.min(y.length,p+Math.round((o.dt||0.4)*SR)); tr.push(y.subarray(p,q)); p=q; const c1=[tr.ai,tr.c,tr.cc,+(tr.f0/SR).toFixed(1)]; const r=await tr.step(false); if(process.env.TR&&name===process.env.TR) console.log((q/SR).toFixed(1),c1.join(' '),'->',tr.c,tr.cc,'k',tr.dbg,r.heard,JSON.stringify(r.events.map(e=>e.t))); for(const e of r.events){ if(e.t==='ayah') ev.push(D.ayat[e.ai]?D.ayat[e.ai].s+':'+D.ayat[e.ai].a+(e.g0?'@'+e.g0:''):'x'); else if(e.t==='lost') ev.push('LOST'); else if(e.t==='located') ev.push('>'+(D.ayat[e.ai]?D.ayat[e.ai].s+':'+D.ayat[e.ai].a+'@'+e.g:'x')); else if(e.t==='commit') bad.push(...e.errs.map(z=>z.kind+' '+D.ayat[e.ai].u.slice(z.uth[0],z.uth[1]))); } }
  if(tr.mode==='track'&&tr.c>0) ev.push('open '+TAY[tr.ai].s+':'+TAY[tr.ai].a+' '+tr.c+'/'+E.chunk(TAY[tr.ai].p).length); if(o.q) return ev; console.log(name.padEnd(28),ev.join(' '),bad.length?' | live '+bad.slice(0,6).join('; '):''); }
 console.log('==',file); const A=(a,from,to,x)=>({a,from,to,...x}),R=rest=>({rest});
 if(process.env.FUZZ){ let x=+(process.env.SEED||7); const rnd=n=>{ x=(x*1103515245+12345)&0x7fffffff; return (x>>8)%n; }; let done=0,all=0,lost=0,bad=[]; for(let n=0;n<+process.env.FUZZ;n++){ const a0=rnd(6100)+8,S=[],want=[]; let ok=true; for(let q=0;q<3;q++){ const a=D.ayat[a0+q]; if(!a||a.s!==D.ayat[a0].s||W(a).length>45){ ok=false; break; } const N=W(a).length,k=a.s+':'+a.a; want.push(k); const cut=N>4?2+rnd(N-3):N,mode=rnd(5); if(mode===0||N<=4) S.push(A(k)); else if(mode===1) S.push(A(k,0,cut),R(rnd(12)/10),A(k,Math.max(0,cut-1-rnd(4)))); else if(mode===2) S.push(A(k,0,cut),R(rnd(12)/10),A(k)); else if(mode===3) S.push(A(k),R(rnd(8)/10),A(k,Math.max(0,N-1-rnd(5)))); else S.push(A(k,0,cut),R(1+rnd(8)),A(k,cut)); S.push(R(rnd(12)/10)); } if(!ok) continue; const ev=await play('',S,{q:1,fan:rnd(2),dt:[0.4,0.7,2][rnd(3)]}); const got=new Set(ev.map(e=>e.split('@')[0])); const m=want.filter(k=>!got.has(k)).length,l=ev.filter(e=>e==='LOST').length; all+=want.length; done+=want.length-m; lost+=l; if(m||l) bad.push(want[0]+' '+S.map(z=>z.rest!=null?'~'+z.rest:z.a.split(':')[1]+'['+(z.from||0)+'-'+(z.to||'')+']').join(' ')+' => '+ev.join(' ')); } console.log('done',done+'/'+all,'lost',lost); if(process.env.EX) console.log(bad.slice(0,+process.env.EX).join('\n')); continue; }
 await play('plain',[A('36:20'),R(.5),A('36:21'),R(.5),A('36:22')]);
 await play('back 3 words',[A('5:96',0,9),R(.5),A('5:96',6),R(.5),A('5:97')]);
 await play('back 3 words, no rest',[A('5:96',0,9),A('5:96',6),R(.5),A('5:97')]);
 await play('back to the start',[A('5:96',0,9),R(.6),A('5:96'),R(.5),A('5:97')]);
 await play('back twice',[A('5:96',0,9),R(.5),A('5:96',5,9),R(.5),A('5:96',5),R(.5),A('5:97')]);
 await play('back into ayah before',[A('36:26'),R(.5),A('36:26',3),A('36:27'),R(.5),A('36:28')]);
 await play('whole ayah again',[A('36:26'),R(.5),A('36:26'),R(.5),A('36:27'),R(.5),A('36:28')]);
 await play('last word slipped',[A('36:20'),R(.6),A('36:21',0,undefined,{slip:g=>g.slice(0,-1).concat('مِ')}),R(.6),A('36:22'),R(.5),A('36:23')]);
 await play('last word half',[A('36:20'),R(.6),A('36:21',0,undefined,{slip:g=>g.slice(0,2)}),R(.6),A('36:22'),R(.5),A('36:23')],{fan:1});
 await play('last word another',[A('36:20'),R(.6),A('36:21',0,undefined,{slip:g=>['مُ','ءمم','نِ','ۦۦن']}),R(.8),A('36:22'),R(.5),A('36:23')]);
 await play('long rest',[A('5:96',0,9),R(14),A('5:96',9),R(.5),A('5:97')]);
 await play('long rest + fan',[A('5:96',0,9),R(14),A('5:96',9),R(.5),A('5:97')],{fan:1});
 await play('rest then back',[A('5:96',0,9),R(9),A('5:96',7),R(.5),A('5:97')]);
 await play('leaves for another ayah',[A('5:96',0,9),R(.5),A('5:101'),R(.5),A('5:102')]);
 await play('skips an ayah',[A('36:20'),R(.5),A('36:22'),R(.5),A('36:23')]);
 await play('skips words',[A('5:96',0,5),A('5:96',9),R(.5),A('5:97')]);
 await play('last word another, fast',[A('36:20'),R(.3),A('36:21',0,undefined,{slip:g=>['مُ','ءمم','نِ','ۦۦن']}),R(.2),A('36:22'),R(.5),A('36:23')]);
 await play('back in last words',[A('36:21',0,6),R(.4),A('36:21',3),R(.5),A('36:22')]);
 await play('last words again',[A('36:21'),R(.4),A('36:21',5),R(.5),A('36:22')]);
 await play('repeats one word',[A('2:255',0,12),R(.3),A('2:255',11,30),R(.2),A('2:255',28),R(.5),A('2:256')]);
 await play('slow phone',[A('2:255'),R(.5),A('2:256'),R(.5),A('2:257'),R(.4),A('2:258',0,20),A('2:258',16)],{dt:4});
 await play('alike beginning',[A('18:1'),R(.5),A('18:2')],{prior:'17:105'});
 await play('stops before the end',[A('36:20',0,4),R(3)]);
 await play('long ayah, back',[A('2:285',0,24),R(.4),A('2:285',20),R(.5),A('2:286',0,30),A('2:286',24)]);
} })();
