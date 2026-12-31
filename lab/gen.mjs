import {pdf,write,juz,JZ} from './mk.mjs'; import fs from 'fs'; fs.rmSync('f',{recursive:true,force:true}); for(const d of ['a','b','c','d','e']) fs.mkdirSync('f/'+d,{recursive:true});
const HW='بالاسبقية بمألوف بالتوازن ضوابط', ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','الثلاثون'], AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// a: 30 juz of the Huffaz, text, names of many kinds, + 4 of the Tibyan, a copy, a non-PDF, a front matter file = like his 34
const N=j=>[`مصحف الحفاظ الجزء ${ORD[j-1]}.pdf`,`الجزء ${AR(j)}.pdf`,`${j}.pdf`,`juz_${String(j).padStart(2,'0')}.pdf`,`جزء${j} (1).pdf`,`WhatsApp doc ${1000+j}.pdf`][j%6];
for(let j=1;j<=30;j++) write('f/a/'+N(j),pdf({pages:juz(j,j===1?1:j%7===0?1:0),words:HW}));
write('f/a/التبيان في متشابهات القرآن ياسر بيومي.pdf',pdf({pages:[...Array(8).fill(null),...Array.from({length:604},(_,i)=>i+1)],W:560,H:800}));
write('f/a/مقدمة مصحف الحفاظ.pdf',pdf({pages:[null,null,null],words:HW,nums:false})); fs.copyFileSync('f/a/3.pdf'.replace('3',2),'f/a/نسخة من 2.pdf'); fs.writeFileSync('f/a/صورة.pdf','not a pdf at all');
// b: pictures only (no text), 30 juz, names with numbers only; juz 12 missing, one with no clue
for(let j=1;j<=30;j++) if(j!==12) write('f/b/'+(j===20?'scan0099x.pdf':AR(j)+'.pdf'),pdf({pages:juz(j,j===1?3:0),text:false,W:500,H:700}));
// c: two books, both split in 30, same numbering in the names, named folders lost: only the text inside tells
for(let j=1;j<=30;j+=1){ write(`f/c/الحفاظ ج${j}.pdf`,pdf({pages:juz(j),words:HW})); if(j<=8) write(`f/c/tebyan mofassal part ${j}.pdf`,pdf({pages:juz(j,1),W:620})); }
// d: a whole book, big
write('f/d/مصحف الحفاظ كامل.pdf',pdf({pages:[...Array(9).fill(null),...Array.from({length:604},(_,i)=>i+1),605,606],words:HW,pad:1500e6}));
// e: Bayoumi's: whole books by name, a part set, a file with no clue
const whole=(pre,n=604)=>[...Array(pre).fill(null),...Array.from({length:n},(_,i)=>i+1)];
write('f/e/المصحف المفسر لأسرار التكرار في القرآن د. ياسر بيومي.pdf',pdf({pages:whole(11),W:640})); write('f/e/موسوعة المتشابهات - المجلد الثاني.pdf',pdf({pages:whole(4,480),W:500})); write('f/e/تفسير الوجوه والنظائر.pdf',pdf({pages:whole(2,700),W:510}));
write('f/e/المصحف الجامع لعلوم القرآن الكريم.pdf',pdf({pages:whole(6),W:610})); for(let j=1;j<=5;j++) write(`f/e/المعلم لتيسير حفظ القرآن الجزء ${ORD[j-1]}.pdf`,pdf({pages:juz(j,2),W:455})); write('f/e/IMG_4471.pdf',pdf({pages:whole(0,90),text:false,W:470}));
