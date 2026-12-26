exec(open('/root/lab/g4/n/edit1.py').read().split("ed('index.html'")[0])
ed('ui2.js',[
 ("body.ui2 #qirD .qirL{max-height:calc(100dvh - 54px);padding:2px 10px 8px}body.ui2 #qirD .qirL h3{margin:3px 0 2px;font-size:14.5px}body.ui2 #qirD .qirL .qgr{gap:4px}","body.ui2 #qirD .qirL{max-height:calc(100dvh - 46px);padding:0 10px 4px}body.ui2 #qirD .qirL h3{margin:2px 0 1px;font-size:14.5px}body.ui2 #qirD .qirL .qgr{gap:3px}"),
])
ed('jam.js',[
 ("function out(){ const f=FROM,","/* «إغلاق» (x) goes to the page, as in every window opened from the settings; «رجوع» goes back to them */\nfunction out(x){ const f=FROM,"),
 ("if(d.open) d.close(); if(in0) comeFrom(f); }","if(d.open) d.close(); if(in0&&!(x&&f&&f.el&&f.el.id==='toolsD')) comeFrom(f); }"),
 ("if(x.off){ out(); return; }","if(x.off){ out(1); return; }"),
])
t=open(B+'jam.js').read(); print(t.count("if(x.x) Jam.out();")); t=t.replace("if(x.x) Jam.out();","if(x.x) Jam.out(1);"); open(B+'jam.js','w').write(t)
