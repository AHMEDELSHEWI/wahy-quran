/* رموز البرنامج: مجموعة واحدة رُسمت له (٢٥ ديسمبر ٢٠٢٦، طلبه «زود أيقونات ملونة في البرنامج لتسهيل وفهم كل نقطة تقريبا»).
   One icon set for the whole program: a 24-point grid, one line weight, round ends, a body in the pale shade of its kind and one golden part.
   The shape says the meaning by itself; the colour says the kind, the same in every screen:
     recite التسميع · hifz الحفظ · listen الاستماع · qiraat القراءات · fahm الفهم · books الكتب · app البرنامج
   Use:  Rmz.svg('radio')            the icon alone, in the colour of its own kind
         Rmz.svg('radio','books',20) in another kind's colour, 20 px
         Rmz.svg('play','')          controls: no kind, they take the text's colour
         Rmz.chip('radio',null,38)   the icon on a rounded tile of the kind's lightest shade
         Rmz.lab('رواية ورش','qiraat')  a small coloured label
   Drawing: parts split by |, first letter = how it is painted (l line, f pale body, g golden body, w white body, d solid, s golden line), then a path,
   or @x,y,r for a circle, or #x,y,w,h,r for a rounded box. All shapes are drawn here; none is taken from another set. rmz-sheet.html shows them all. */
(()=>{ 'use strict';
const K={ // line, pale body, tile, name
  recite:['#B4236A','#F7C9DD','#FDEDF4','التسميع'], hifz:['#17703F','#BDE5CB','#E6F5EB','الحفظ'], listen:['#1B62B0','#BFDCF7','#E7F1FC','الاستماع'],
  qiraat:['#6A3FB5','#D9CAF6','#F1EBFC','القراءات'], fahm:['#9A5B05','#F8DDA6','#FDF3DC','الفهم'], books:['#0B6E78','#B5E1E4','#E2F4F5','الكتب'], app:['#45566A','#CBD6E2','#EDF1F6','البرنامج'] };
const GOLD='#F6B838', GOLD2='#D98A00';
const BOOKL='M12 6.6C9.4 4.8 6 4.5 2.8 5v13.4c3.2-.5 6.6-.2 9.2 1.6 2.6-1.8 6-2.1 9.2-1.6V5c-3.2-.5-6.6-.2-9.2 1.6z', PAGE='M5 2.8h9l5 5v13.4H5z', BUB='M4.2 3.2h15.6a1.7 1.7 0 0 1 1.7 1.7v10.2a1.7 1.7 0 0 1-1.7 1.7H12L7 21.2v-4.4H4.2a1.7 1.7 0 0 1-1.7-1.7V4.9a1.7 1.7 0 0 1 1.7-1.7z', CAL='f#3.4,4.8,17.2,16,2.6|l M3.4 10h17.2M8 2.6v4M16 2.6v4';
const I={ recite:{
  mic:'f#8.8,2.5,6.4,11.6,3.2|l M5 11a7 7 0 0 0 14 0M12 18v3.4M8.6 21.4h6.8',
  mode:'f#3.6,3,5.6,9.6,2.8|l M1.8 10.4a4.6 4.6 0 0 0 9.2 0M6.4 15v4.6M3.8 19.6h5.2|w#13,4,9,5.4,2.7|g@19.1,6.7,1.7|w#13,13,9,5.4,2.7|d@15.8,15.7,1.5',
  live:'f#9,3.6,6,10,3|l M6.8 11.4a5.2 5.2 0 0 0 10.4 0M12 16.6v4.2M9 20.8h6|s M4.2 5.4a8.4 8.4 0 0 0 0 8.2M19.8 5.4a8.4 8.4 0 0 1 0 8.2',
  hands:'l M4.6 9.6v-.4a7.4 7.4 0 0 1 14.8 0v.4|f#2.4,8.8,4.8,6.8,2|f#16.8,8.8,4.8,6.8,2|l M19.4 15.6v.6a3.4 3.4 0 0 1-3.4 3.4h-1|g#7.6,17,7.4,5,2.5',
  salah:'f#3.6,2.6,16.8,17.2,2|g M8 16.4v-5.2C8 8.4 10 7 12 5.4c2 1.6 4 3 4 5.8v5.2z|l M6 19.8v1.8M10 19.8v1.8M14 19.8v1.8M18 19.8v1.8',
  onerr:'g M12 3l9.6 17H2.4z|l M12 9.6v4.8|d@12,17.2,1.15',
  fixrec:'f '+PAGE+'|l M14 2.8v5h5M8 12.4v3.4M10.6 10.6v7|g@16.4,17.4,4.4|l M14.4 17.5l1.5 1.5 2.6-2.9',
  hint:'f '+BUB+'|s M8 10h.01M12 10h.01M16 10h.01' },
 hifz:{
  plan:CAL+'|s M8.4 15.2l2.6 2.5 4.6-4.7', steady:CAL+'|g@8,13.8,1.5|g@12,13.8,1.5|g@16,13.8,1.5|g@8,17.4,1.5|d@12,17.4,1.1|d@16,17.4,1.1',
  test:'f#4.8,4,14.4,17.2,2.6|g#8.8,2.4,6.4,3.8,1.6|l M8.2 11.2l1.4 1.4 2.3-2.5M14.2 11.6h2.2M8.2 16.2l1.4 1.4 2.3-2.5M14.2 16.6h2.2',
  pageerr:'f '+PAGE+'|l M14 2.8v5h5|g@12,14.4,4.3|l M10.4 12.8l3.2 3.2M13.6 12.8l-3.2 3.2',
  myerr:'f#5,3.2,15,17.6,2.2|s M3.2 7.4h3.6M3.2 12h3.6M3.2 16.6h3.6|g@13.4,12,4.2|l M11.8 10.4l3.2 3.2M15 10.4l-3.2 3.2',
  marks:'f M4 2.8h10.4v17.6L9.2 16 4 20.4z|g M20.4 6.2l1.8 1.4-6.6 8.6-2.8 1.4.6-3z',
  twins:'f#2.8,2.8,12.4,14.4,2.2|g#8.8,6.8,12.4,14.4,2.2|l M12 11.6h6M12 16.4h6',
  star:'g M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z',
  dawn:'g M6.4 15.4a5.6 5.6 0 0 1 11.2 0z|l M2.4 15.4h19.2M5.6 19.6h12.8|s M12 3.4v3M4.6 7.4l2 2M19.4 7.4l-2 2', moon:'g M20.6 14.4A8.8 8.8 0 1 1 9.6 3.4a7.2 7.2 0 0 0 11 11z',
  khatma:'f@12,12,9.4|w M12 9c-1.5-1-3.5-1.2-5.2-1v7.4c1.7-.2 3.7 0 5.2 1 1.5-1 3.5-1.2 5.2-1V8c-1.7-.2-3.7 0-5.2 1z|l M12 9v7.4|s M12 2.6a9.4 9.4 0 0 1 9.4 9.4',
  harvest:'f#3.2,13,4.6,8,1.2|f#9.7,8.6,4.6,12.4,1.2|g#16.2,3.4,4.6,17.6,1.2', medal:'f M7.6 2.6h8.8l-2.6 7h-3.6z|g@12,15.2,6|l M9.4 15.4l1.9 1.9 3.4-3.7',
  people:'g@17.2,9,2.9|g M14.5 20.4h7.3c0-3.4-1.9-5.6-4.6-5.6|f@8.6,7.6,3.8|f M2 20.4c0-4 2.9-6.4 6.6-6.4s6.6 2.4 6.6 6.4z',
  stories:'l M5 18.6c7.4 0 1-6.6 7-6.6s-.4-6.6 7-6.6|f@4.9,18.6,2.7|g@12,12,2.9|f@19.1,5.4,2.7',
  rehal:'f M12 5.6C9.2 3.9 6 3.6 3.2 4v8.4c2.8-.4 6-.1 8.8 1.6 2.8-1.7 6-2 8.8-1.6V4c-2.8-.4-6-.1-8.8 1.6z|l M12 5.6V14|s M5.2 21.4L12 15.4l6.8 6M4 17.4h.01M20 17.4h.01', note:'f '+PAGE+'|l M8 8h4M8 12h3|g M20.4 11.4l1.6 1.5-6.4 7-2.8 1 .9-2.8z',
  target:'f@12,12,9.4|w@12,12,5.6|g@12,12,2.1', gauge:'f M2.8 17.4a9.2 9.2 0 1 1 18.4 0z|s M12 17l4.2-5.4|d@12,17,1.7', bell:'g M9.6 18.6a2.5 2.5 0 0 0 4.8 0z|f M5.8 10.2a6.2 6.2 0 0 1 12.4 0c0 5.2 2.2 6.6 2.2 6.6H3.6s2.2-1.4 2.2-6.6z|l M12 2v2' },
 listen:{
  repeat:'l M17 2.6l3.8 3.8L17 10.2M3.2 12V9.4a3 3 0 0 1 3-3h14.4M7 21.4l-3.8-3.8L7 13.8M20.8 12v2.6a3 3 0 0 1-3 3H3.4|g M9.8 9.2v5.6l4.6-2.8z',
  radio:'l M6.6 8.2l9.8-5.4|f#2.4,8,19.2,12.8,2.6|w@8,14.4,3.5|d@8,14.4,1.2|s M14.2 12h4.4|l M14.2 15h4.4M14.2 17.8h2.4',
  lesson:'l M9.8 15.6l-2 5.4M14.2 15.6l2 5.4|f#2.8,3.4,18.4,12.4,2.2|l M6.4 7.6h4.6M6.4 11.4h3|g M13.6 6.4v6.2l4.8-3.1z',
  reciters:'f@8.8,7.6,3.9|f M2 20.6c0-4.1 3-6.7 6.8-6.7s6.8 2.6 6.8 6.7z|s M16.6 5a5.6 5.6 0 0 1 0 6|s M19.6 2.8a9.8 9.8 0 0 1 0 10.4',
  recoff:'l M4.6 12.4v-1a7.4 7.4 0 0 1 14.8 0v1|f#2.6,12,4.4,7.4,2|f#17,12,4.4,7.4,2|s M12 10.6v9.4M8.9 17.2L12 20.3l3.1-3.1',
  tower:'l M12 10L7 21.4M12 10l5 11.4M8.9 17.2h6.2|g@12,8.6,2.4|s M7.8 12.8a6 6 0 0 1 0-8.4M16.2 4.4a6 6 0 0 1 0 8.4|l M5 15.4a9.8 9.8 0 0 1 0-13.6M19 1.8a9.8 9.8 0 0 1 0 13.6',
  sound:'f M3 9.2h3.8L12 4.6v14.8l-5.2-4.6H3z|s M15.6 8.8a4.6 4.6 0 0 1 0 6.4M18.6 5.8a9 9 0 0 1 0 12.4',
  murattal:'f@12,12,9.4|l M7.2 10.4v3.2M10.4 8.6v6.8M13.6 8.6v6.8M16.8 10.4v3.2', mujawwad:'f@12,12,9.4|s M5.8 13.4c1.4-5.6 3-5.6 4.1-.6s2.6 5 4 0 2.8-4.6 4.4-1.6',
  mix:'f#2.8,2.8,8,8,2.2|g#13.2,2.8,8,8,2.2|g#2.8,13.2,8,8,2.2|f#13.2,13.2,8,8,2.2', teacher:'f M6 11.4v5c0 1.7 2.7 3.1 6 3.1s6-1.4 6-3.1v-5|f M12 3.8L1.8 8.9 12 14l10.2-5.1z|s M21 10v5.4' },
 qiraat:{
  jam:'l M4.4 6c0 6 7.6 4.6 7.6 11M19.6 6c0 6-7.6 4.6-7.6 11M12 6v10|f@4.4,4.8,2.3|f@12,4.8,2.3|f@19.6,4.8,2.3|g@12,18.4,3.3',
  key:'f@7.6,15.6,5|w@7.6,15.6,1.6|g M11.2 9.6l7-7 3.2 3.2-1.8 1.8-1.6-1.6-1.6 1.6 1.6 1.6-3.4 3.4z', ways:'l M12 21.4v-7.2M12 14.2C12 9 5.4 10.4 5.4 5M12 14.2c0-5.2 6.6-3.8 6.6-9.2|s M12 14.2V4|g@5.4,4.4,2.3|g@18.6,4.4,2.3|f@12,3.8,2.1', table:'f#2.8,3.6,18.4,16.8,2.2|l M2.8 9.2h18.4M2.8 14.8h18.4M9.4 9.2v11.2|g#2.8,3.6,18.4,5.6,2.2',
  mutun:'f#4.6,5,14.8,14,1|g#2.6,2.6,18.8,3.8,1.9|g#2.6,17.6,18.8,3.8,1.9|l M7.6 10.2h3.2M13.4 10.2h3.2M7.6 14h3.2M13.4 14h3.2',
  riwaya:'f '+BOOKL+'|l M12 6.6V20|g M14.8 4.9v6.4l1.9-1.6 1.9 1.6V4.7', mushaf:'f#4.6,2.6,15,18.8,2.2|l M8 2.6v18.8|g M13.8 7.4l3 4.6-3 4.6-3-4.6z',
  pages:'f '+BOOKL+'|l M12 6.6V20M5.6 9.4c1.3-.1 2.5.1 3.6.5M5.6 13c1.3-.1 2.5.1 3.6.5|s M18.4 9.4c-1.3-.1-2.5.1-3.6.5M18.4 13c-1.3-.1-2.5.1-3.6.5' },
 fahm:{
  encyc:'f#3.6,2.8,13,17.6,2.2|l M7 7.2h6M7 11h3|g@16,14.8,4|l M19 17.8l3 3', ponder:'g M12 2.6a6.7 6.7 0 0 0-3.9 12.1c.8.6 1.1 1.4 1.1 2.3h5.6c0-.9.3-1.7 1.1-2.3A6.7 6.7 0 0 0 12 2.6z|l M9.8 19.4h4.4M10.8 21.6h2.4M9.8 9.4l2.2 2.1 2.2-2.1M12 11.5V17',
  meaning:'f '+BUB+'|l M7.4 8h9.2|s M7.4 12h5.6', root:'f M7 11.4a4.1 4.1 0 0 1-.4-8.2 6 6 0 0 1 10.8 0 4.1 4.1 0 0 1-.4 8.2z|l M12 7.6v6.8M3 14.4h18|s M12 14.4v7M12 15.8c-.8 2.4-3 3.4-6 3.8M12 15.8c.8 2.4 3 3.4 6 3.8',
  topics:'f#2.8,2.8,18.4,18.4,3|g#5.8,6,4,4,1.1|g#5.8,14,4,4,1.1|l M13 8h5M13 16h5', irab:'f M4 20l1.3-5.2L16 4a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L9.2 18.7z|g M4 20l1.3-5.2 3.9 3.9z|l M13.8 6.2l4 4',
  waqf:'f@12,12,9.4|l M7.8 8.4v7.2M10.8 8.4v7.2|g M13.8 8.4v7.2l4.6-3.6z', tafsir:'f M12 13.6c-2.6-1.6-6-1.9-9.2-1.4v8.2c3.2-.5 6.6-.2 9.2 1.4 2.6-1.6 6-1.9 9.2-1.4v-8.2c-3.2-.5-6.6-.2-9.2 1.4z|l M12 13.6v8.2|g@12,5.8,3.6|l M10.8 11h2.4',
  ahkam:'l M12 3.4v17.2M7.6 20.8h8.8M4.4 6.8h15.2|g@12,4.4,1.8|f M1.8 14.2l2.9-7.2 2.9 7.2a2.9 2.4 0 0 1-5.8 0z|f M16.4 14.2l2.9-7.2 2.9 7.2a2.9 2.4 0 0 1-5.8 0z',
  nuzul:'f M12 14.4c-2.6-1.6-6-1.9-9.2-1.4v7.4c3.2-.5 6.6-.2 9.2 1.4 2.6-1.6 6-1.9 9.2-1.4V13c-3.2-.5-6.6-.2-9.2 1.4z|l M12 14.4v7.4|s M12 2.4v7.4M8.8 6.8L12 10l3.2-3.2M5 3.4v2.4M19 3.4v2.4',
  ask:'f '+BUB+'|l M9.6 7.8a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1.9-1.1 1.7|d@12,14,1.1' },
 books:{
  myfiles:'g#6.6,2.8,11,10,1.2|f M2.4 8.2h6.2l2 2.4h11v8.8a1.8 1.8 0 0 1-1.8 1.8H4.2a1.8 1.8 0 0 1-1.8-1.8z|l M7.6 16h8.8', library:'f#2.8,3.8,5.2,15.4,1|g#8,3.8,4.6,15.4,1|f M14.4 5.4l4.2-1.1 3.8 14.1-4.2 1.1z|l M2 21.6h20',
  dlall:'f M2.8 13v5.6A2.6 2.6 0 0 0 5.4 21.2h13.2a2.6 2.6 0 0 0 2.6-2.6V13h-5.4l-1.4 2.6H9.6L8.2 13z|s M12 2.6v8.8M8.6 8.2L12 11.6l3.4-3.4', offline:'f M7 19.4a4.7 4.7 0 0 1-.6-9.4 6.2 6.2 0 0 1 12-.4 5 5 0 0 1-.8 9.8z|s M3.6 3.4l17 17.6',
  book:'f#4.6,2.6,15,18.8,2.2|l M4.6 17.4c0-1.2 1-1.8 2.2-1.8h12.8|g#8.6,6,7,3.8,.8', scan:'f '+PAGE+'|l M14 2.8v5h5|g#8,11.4,8,6,.8' },
 app:{
  update:'l M20.4 12a8.4 8.4 0 0 1-15 5.2M3.6 12a8.4 8.4 0 0 1 15-5.2M19.2 2.6v4.6h-4.6M4.8 21.4v-4.6h4.6|g@12,12,2.7', send:'f M2.8 11.2L21.2 3l-7.4 18-3.2-7z|g M10.6 14L21.2 3l-7.4 18z',
  engine:'l M9 2.6V6M15 2.6V6M9 18v3.4M15 18v3.4M2.6 9H6M2.6 15H6M18 9h3.4M18 15h3.4|f#5.6,5.6,12.8,12.8,2.6|g#9.2,9.2,5.6,5.6,1.2', phone:'f#6,2.4,12,19.2,2.8|l M10.6 5.2h2.8|g@12,13,3.6|l M12 13l1.8-2',
  paint:'f M12 2.8c5.2 0 9.2 3.6 9.2 8 0 3-2.4 4.7-5 4.7h-1.7c-1.4 0-2 1.3-1.2 2.4.9 1.3.2 3.3-2 3.3-4.6-.3-8.5-4.2-8.5-9.2s4-9.2 9.2-9.2z|g@7.8,9,1.7|d@12.4,6.8,1.3|g@16.8,9.4,1.7|d@6.8,13.8,1.3',
  globe:'f@12,12,9.4|l M2.6 12h18.8M4.4 6.9h15.2M4.4 17.1h15.2|s M12 2.6c5 5 5 13.8 0 18.8c-5-5-5-13.8 0-18.8z',
  tune:'l M3.4 6.4h17.2M3.4 12h17.2M3.4 17.6h17.2|g@8.6,6.4,2.4|f@15.4,12,2.4|g@8,17.6,2.4', index:'l M9.6 5.6h11.6M9.6 12h11.6M9.6 18.4h11.6|g@4.4,5.6,1.9|f@4.4,12,1.9|g@4.4,18.4,1.9', copy:'f#2.8,2.8,12.4,14.4,2.2|w#8.8,6.8,12.4,14.4,2.2|l M12 11.6h6M12 16.4h4', juz:'f@12,12,9.4|g M12 12V2.6a9.4 9.4 0 0 1 8.1 14.1z', hizb:'f#5,5,14,14,1|g M12 2.2l9.8 9.8-9.8 9.8L2.2 12z|w@12,12,3', page:'f '+PAGE+'|l M14 2.8v5h5|s M12 11v6.6M9.8 12.4L12 11',
  autoscroll:'f#5.6,2.6,12.8,18.8,6.4|s M9 7.8l3 3 3-3M9 13l3 3 3-3',
  find:'f@10.4,10.4,7|l M15.6 15.6l5.6 5.6|s M7 10.4a3.4 3.4 0 0 1 3.4-3.4',
  gear:'f M10.42 2.06h3.17l.53 2.38 1.76 .7 2.11-1.32 2.2 2.2-1.32 2.11 .7 1.76 2.38 .53v3.17l-2.38 .53-.7 1.76 1.32 2.11-2.2 2.2-2.11-1.32-1.76 .7-.53 2.38h-3.17l-.53-2.38-1.76-.7-2.11 1.32-2.2-2.2 1.32-2.11-.7-1.76-2.38-.53v-3.17l2.38-.53 .7-1.76-1.32-2.11 2.2-2.2 2.11 1.32 1.76-.7z|g@12,12,3',
  eye:'f M1.8 12C3.6 8 7.4 5.2 12 5.2S20.4 8 22.2 12c-1.8 4-5.6 6.8-10.2 6.8S3.6 16 1.8 12z|g@12,12,3.3', eyeoff:'f M1.8 12C3.6 8 7.4 5.2 12 5.2S20.4 8 22.2 12c-1.8 4-5.6 6.8-10.2 6.8S3.6 16 1.8 12z|w@12,12,3.3|s M4 3.4l16 17.2', sharing:'l M8.4 10.7l7.4-4M8.4 13.3l7.4 4|f@6,12,3|g@18.2,5.4,3|f@18.2,18.6,3',
  more:'g@5,12,2|g@12,12,2|g@19,12,2' },
 '':{ // controls: the text's own colour
  play:'d M7.4 4.6v14.8a.9.9 0 0 0 1.4.7l11.2-7.4a.9.9 0 0 0 0-1.4L8.8 3.9a.9.9 0 0 0-1.4.7z', pause:'d#5.6,4.2,4.6,15.6,1.4|d#13.8,4.2,4.6,15.6,1.4', stop:'d#5,5,14,14,2.6',
  next:'l M14.6 5l-7 7 7 7', fwd10:'l M12 5.4L5.4 12l6.6 6.6M18.8 5.4L12.2 12l6.6 6.6', back10:'l M12 5.4l6.6 6.6-6.6 6.6M5.2 5.4l6.6 6.6-6.6 6.6', prev:'l M9.4 5l7 7-7 7', back:'l M4 12h15.6M13 5.4l6.6 6.6-6.6 6.6', close:'l M6 6l12 12M18 6L6 18', check:'l M4.8 12.6l4.8 4.8L19.4 7', plus:'l M12 4.6v14.8M4.6 12h14.8', down:'l M5.6 9l6.4 6.4L18.4 9',
  search:'l@10.6,10.6,7|l M15.8 15.8l5.4 5.4', trash:'l M3.6 6.8h16.8M9 6.8V4.4a1.2 1.2 0 0 1 1.2-1.2h3.6A1.2 1.2 0 0 1 15 4.4v2.4M5.6 6.8l1 12.8a1.7 1.7 0 0 0 1.7 1.6h7.4a1.7 1.7 0 0 0 1.7-1.6l1-12.8M10 11v6M14 11v6',
  save:'l M12 3v11.6M7.2 10l4.8 4.8 4.8-4.8M4 17v2.2A1.8 1.8 0 0 0 5.8 21h12.4a1.8 1.8 0 0 0 1.8-1.8V17', share:'l M8.4 10.7l7.4-4M8.4 13.3l7.4 4|l@6,12,2.8|l@18.2,5.4,2.8|l@18.2,18.6,2.8', edit:'l M4 20l1.2-5L16 4.2a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L9 18.8zM13.8 6.4l3.8 3.8',
  bookmark:'l M6 3h12v18l-6-4.6L6 21z', info:'l@12,12,9.2|l M12 11v5.6|d@12,7.6,1.2' } };
const KOF={}, D={}; for(const k in I) for(const n in I[k]){ KOF[n]=k; D[n]=I[k][n]; }
const C=['currentColor','none'];
function svg(n,kind,size){ const d=D[n]; if(!d) return ''; const k=K[kind==null?KOF[n]:kind], a=k?k[0]:C[0], b=k?k[1]:C[1], s=size||24;
  return '<svg class="rmz" viewBox="0 0 24 24" width="'+s+'" height="'+s+'" aria-hidden="true" focusable="false" fill="none" stroke="'+a+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d.split('|').map(p=>{ const t=p[0], r=p.slice(1).trim();
    const f=t==='f'?' fill="'+b+'"':t==='g'?' fill="'+GOLD+'"':t==='w'?' fill="#fff"':t==='d'?' fill="'+a+'" stroke="none"':t==='s'?' stroke="'+(k?GOLD2:a)+'" stroke-width="2.1"':'';
    if(r[0]==='@'){ const q=r.slice(1).split(','); return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'"'+f+'/>'; } if(r[0]==='#'){ const q=r.slice(1).split(','); return '<rect x="'+q[0]+'" y="'+q[1]+'" width="'+q[2]+'" height="'+q[3]+'" rx="'+(q[4]||0)+'"'+f+'/>'; }
    return '<path d="'+r+'"'+f+'/>'; }).join('')+'</svg>'; }
const BKI='url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%231f5f35%27 stroke-width=%272.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M9 6l6 6-6 6%27/%3E%3C/svg%3E")';
let st=0; function style(){ if(st) return; st=1; const e=document.createElement('style'); e.id='rmzCss'; e.textContent='.rmz{display:block;flex:none}.rmzT{display:inline-grid;place-items:center;flex:none;box-sizing:border-box}.rmzL{display:inline-block;font-size:12.5px;line-height:1.5;font-weight:700;border-radius:7px;padding:0 7px;white-space:nowrap}summary>.rmz,h4>.rmz{display:inline-block;vertical-align:-5px;margin-inline-end:4px}'
  // the one shape of «رجوع»: at the right, its arrow pointing back, the word after it. Class rjb for a button whose words begin with رجوع; an open fold draws the same before its title
  +'button.rjb.rjb,#wqD .wt #wqBack,#fthM .top [data-f=home],#mbZ .ptT [data-a=back],.qirL .qgr>.qd[open]>summary::before,#hmBody.one>.hmSec[open]>summary::before{display:inline-flex;align-items:center;gap:4px;flex:none;box-sizing:border-box;width:auto;min-width:0;min-height:36px;margin:0;padding:4px 12px;border:1px solid #cfe3d6;border-radius:10px;background:#fff;color:#1f5f35;font:inherit;font-size:15px;line-height:1.3;font-weight:700;white-space:nowrap}button.rjb.rjb[hidden],#wqD .wt #wqBack[hidden],#mbZ .ptT [data-a=back][hidden]{display:none}'
  +'button.rjb::before,#wqBack::before,#fthM .top [data-f=home]::before,#mbZ .ptT [data-a=back]::before{content:"";flex:none;width:17px;height:17px;background:'+BKI+' center/contain no-repeat}'
  +'.qirL .qgr>.qd[open]>summary::before,#hmBody.one>.hmSec[open]>summary::before{content:"رجوع";margin-inline-end:10px;padding-inline-start:32px;background:#fff '+BKI+' right 10px center/17px no-repeat}'; (document.head||document.documentElement).append(e); }
const chip=(n,kind,size)=>{ style(); const s=size||38, k=K[kind==null?KOF[n]:kind]||K.app; return '<span class="rmzT" style="width:'+s+'px;height:'+s+'px;border-radius:'+Math.round(s*.3)+'px;background:'+k[2]+'">'+svg(n,kind,Math.round(s*.66))+'</span>'; };
const lab=(t,kind)=>{ style(); const k=K[kind]||K.app; return '<span class="rmzL" style="color:'+k[0]+';background:'+k[2]+'">'+t+'</span>'; };
/* an icon before a window's title, as a picture of the style sheet: the title's words can change freely and the icon stays */
const url=(n,kind)=>'url("data:image/svg+xml,'+encodeURIComponent(svg(n,kind,48).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/'/g,'%27')+'")';
const titles=o=>{ const e=document.createElement('style'); let a=[], c=''; for(const s in o){ a.push(s+'::before'); c+=s+'::before{background-image:'+url(o[s])+'}'; } e.textContent=a.join()+'{content:"";display:inline-block;width:27px;height:27px;margin-inline-end:8px;vertical-align:-7px;background:center/contain no-repeat}'+c; document.head.appendChild(e); };
/* the first drawing inside a button gives way to one of these */
const put=(id,n)=>{ const b=document.getElementById(id), v=b&&b.querySelector('svg'); if(v) v.outerHTML=svg(n,null,24); };
window.Rmz={K,svg,chip,lab,titles,put,style,has:n=>n in D,kind:n=>KOF[n],names:k=>Object.keys(k==null?D:I[k])}; style();
if(document.querySelector('.dock .bbar')){ // the corrector's own screens; every other window asks for its icon where it is drawn
  if(window.ICO) Object.assign(ICO,{review:svg('myerr'),eye:svg('eye'),eyeoff:svg('eyeoff')});
  put('hmBtn','rehal'); put('logBtn','myerr'); put('hideBtn','eyeoff'); put('moreBtn','gear'); put('adwS2','find'); put('qirBtn','pages'); put('asTop','autoscroll');
  for(const [t,n] of [['w','rehal'],['n','harvest'],['b','medal'],['f','people']]){ const b=document.querySelector('#hmD .tabs [data-t='+t+']'); if(b) b.insertAdjacentHTML('afterbegin',svg(n,null,20)); }
  for(const [t,n] of [['s','index'],['j','juz'],['h','hizb'],['p','page']]){ const b=document.querySelector('#idx .tabs [data-t='+t+']'); if(b) b.insertAdjacentHTML('afterbegin',svg(n,null,20)); }
  titles({'#idx>.top b':'index','#hmD>.top b':'rehal','#dwD>.top b':'twins','#durD>.top b':'lesson','#riwD>.top b':'riwaya','#qirD>.top>b':'pages','#wqT':'library','#mbZ>.ptT>b':'myfiles','#adwListen>.top>b':'repeat','#adwMarks>.top>b':'marks','#adwSrch>.top>b':'find','#adwTest>.top>b':'test','#adwTestR>.top>b':'test','#fwAudio>.top>b':'radio','#fwGh>.top>b':'meaning','#fwPlan>.top>b':'plan','#fwMutun>.top>b':'mutun','#mwD>.top>b':'topics','#qsD>.top>b':'stories','#mnD>.top>b':'lesson','#tdbD>.top>b':'ponder','#kuD>.top>b':'dlall','#fthM>.top>b':'hands','#phM>.top>b':'mode','#phD>.top>b':'phone'}); } })();
