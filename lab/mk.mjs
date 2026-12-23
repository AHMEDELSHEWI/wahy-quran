// made-up PDFs: pages with a number, side numbers, optional Arabic words (ToUnicode only), no real book's text
import fs from 'fs';
export function pdf({pages,text=true,words='',nums=true,W=600,H=843,title='',pad=0,extra=true}){ // pages: list of printed numbers (null = front leaf)
  const o=[]; const add=s=>{ o.push(s); return o.length; }; const cat=add(''), root=add('');
  const uni=[...new Set(words.replace(/ /g,''))]; const map=uni.map((c,i)=>'<'+(161+i).toString(16)+'> <'+c.charCodeAt(0).toString(16).padStart(4,'0')+'>');
  const cm=`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /X def /CMapType 2 def 1 begincodespacerange <00> <ff> endcodespacerange ${map.length?map.length+' beginbfchar\n'+map.join('\n')+'\nendbfchar':''} endcmap end end`;
  const tu=add(`<</Length ${cm.length}>>stream\n${cm}\nendstream`), F1=add('<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'), F2=add(`<</Type/Font/Subtype/Type1/BaseFont/Helvetica/ToUnicode ${tu} 0 R>>`), K=[];
  const hex=s=>[...s].filter(c=>c!==' ').map(c=>(161+uni.indexOf(c)).toString(16)).join('');
  pages.forEach((n,j)=>{ const big=n==null?'front':String(n); let c=`0.93 0.97 0.93 rg 30 30 ${W-60} ${H-60} re f 0 0 0 rg `;
    if(text){ c+=`BT /F1 60 Tf 240 400 Td (${big}) Tj ET `; if(nums&&n!=null) c+=`BT /F1 14 Tf 290 14 Td (${n}) Tj ET `; if(nums&&extra) c+=[17,101,(j*37)%600+1,(j*53)%600+1].map((v,q)=>`BT /F1 9 Tf 40 ${100+q*30} Td (${v}) Tj ET `).join(''); if(words) c+=`BT /F2 12 Tf 60 700 Td <${hex(words)}> Tj ET `; }
    else { const d=big==='front'?0:n; for(let b=0;b<10;b++) if(d>>b&1) c+=`0 0 0 rg ${100+b*40} 400 30 60 re f `; }
    const cs=add(`<</Length ${c.length}>>stream\n${c}\nendstream`); K.push(add(`<</Type/Page/Parent ${root} 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 ${F1} 0 R/F2 ${F2} 0 R>>>>/Contents ${cs} 0 R>>`)); });
  let pd=0; if(pad) pd=add(null); const info=title?add(`<</Title <feff${[...title].map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')}>>>`):0;
  o[cat-1]=`<</Type/Catalog/Pages ${root} 0 R>>`; o[root-1]=`<</Type/Pages/Count ${K.length}/Kids[${K.map(k=>k+' 0 R').join(' ')}]>>`;
  return {o,pd,pad,cat,info}; }
export function write(f,P){ const {o,pd,pad,cat,info}=P; const fd=fs.openSync(f,'w'); let at=0; const off=[]; const w=s=>{ const b=Buffer.isBuffer(s)?s:Buffer.from(s,'latin1'); fs.writeSync(fd,b); at+=b.length; }; w('%PDF-1.4\n%\xe2\xe3\n');
  o.forEach((s,i)=>{ off.push(at); w((i+1)+' 0 obj\n'); if(s===null){ w(`<</Length ${pad}>>stream\n`); const z=Buffer.alloc(1<<20,65); let l=pad; while(l>0){ const k=Math.min(l,z.length); w(z.subarray(0,k)); l-=k; } w('\nendstream'); } else w(s); w('\nendobj\n'); });
  const x=at; w(`xref\n0 ${o.length+1}\n0000000000 65535 f \n`+off.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${o.length+1}/Root ${cat} 0 R${info?'/Info '+info+' 0 R':''}>>\nstartxref\n${x}\n%%EOF`); fs.closeSync(fd); }
export const JZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582,605];
export const juz=(j,pre=0)=>[...Array(pre).fill(null),...Array.from({length:JZ[j]-JZ[j-1]},(_,i)=>JZ[j-1]+i)];
