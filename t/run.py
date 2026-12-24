import subprocess as sp,sys,time,re,os
A=sys.argv[1]; P='io.github.ahmedelshewi.musahhih'; os.makedirs('out',exist_ok=True); N=[0]; LOG=open('out/log.txt','w')
def sh(c,t=90):
    try: return sp.run(c,shell=True,stdout=sp.PIPE,stderr=sp.STDOUT,timeout=t).stdout.decode('utf8','replace')
    except sp.TimeoutExpired: return 'TIMEOUT'
def adb(c,t=90): return sh('adb '+c,t)
def say(*a): s=' '.join(map(str,a)); print(s,flush=True); LOG.write(s+'\n'); LOG.flush()
def shot(n):
    if 'no devices' in adb('get-state',10) or 'offline' in adb('get-state',10): say('EMULATOR GONE',sh('tail -25 emu.log; dmesg 2>/dev/null | tail -5; free -m')); sys.exit(0)
    N[0]+=1; f='out/%02d-%s.png'%(N[0],n); sh('adb exec-out screencap -p > '+f); say('shot',f,os.path.getsize(f))
def dump():
    adb('shell rm -f /sdcard/u.xml'); adb('shell uiautomator dump /sdcard/u.xml',60); return adb('exec-out cat /sdcard/u.xml')
def nodes(x):
    out=[]
    for m in re.finditer(r'<node [^>]*?>',x):
        s=m.group(0); g=lambda k:(re.search(' '+k+'="([^"]*)"',s) or [0,''])[1]; b=re.match(r'\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]',g('bounds'))
        if b: out.append((g('text')+' '+g('content-desc'),tuple(map(int,b.groups()))))
    return out
def tap(rx,wait=3,last=False):
    for k in range(3):
        L=[n for n in nodes(dump()) if re.search(rx,n[0]) and n[1][2]>n[1][0] and n[1][3]>n[1][1]]
        if L:
            t,(a,b,c,d)=L[-1 if last else 0]; adb('shell input tap %d %d'%((a+c)//2,(b+d)//2)); say('tap',rx,'->',t[:60],(a,b,c,d)); time.sleep(wait); return True
        time.sleep(3)
    say('NOT FOUND',rx); return False
def texts(n=14): return ' | '.join([t.strip()[:50] for t,b in nodes(dump()) if t.strip()][:n])
def alive(): return bool(adb('shell pidof '+P).strip())
def top(): return ' '.join(re.findall(r'(?:mResumedActivity|topResumedActivity|ResumedActivity)[^\n]*',adb('shell dumpsys activity activities')))[:200]
def launch(w=30): adb('shell am start -n %s/.MainActivity'%P); time.sleep(w)
def back(w=2): adb('shell input keyevent 4'); time.sleep(w)
say('api',A,'webview',re.findall(r'versionName=\S+',adb('shell dumpsys package com.google.android.webview')) or adb('shell dumpsys package com.android.webview | grep versionName'))
say('v27:',adb('install -r t/v27.apk',180).strip()[-60:]); adb('shell pm grant %s android.permission.POST_NOTIFICATIONS'%P); launch(60); shot('v27-open'); say('v27 texts',texts())
say('new over old:',adb('install -r t/new.apk',180).strip()[-60:]); adb('logcat -c'); launch(45); shot('new-open'); say('new texts',texts())
W,H=map(int,re.search(r'(\d+)x(\d+)',adb('shell wm size')).groups())
adb('shell input tap %d %d'%(W//2,int(H*.62))); time.sleep(3); shot('bars'); say('bars',texts())
adb('shell am force-stop '+P); adb('shell svc wifi disable'); adb('shell svc data disable'); time.sleep(4); launch(20); shot('offline'); say('offline',texts(16))
adb('shell svc wifi enable'); adb('shell svc data enable'); time.sleep(8)
back(2); say('Back on the page: ',top()[-90:]); launch(8); adb('shell input tap %d %d'%(W//2,int(H*.62))); time.sleep(3) 
launch(12); shot('return')
adb('shell input tap %d %d'%(W//2,int(H*.62))); time.sleep(3)
for rx,n in [('البحث في المصحف','search'),('^ ?الإعدادات','settings'),('السورة والجزء والحزب','index')]:
    if not tap(rx,5):
        adb('shell input tap %d %d'%(W//2,int(H*.62))); time.sleep(3); tap(rx,5)
    shot(n); say(n,texts(14)); back(); back() if n=='search' else 0; say('alive',alive(),top()[-60:])
say('alarms',adb('shell dumpsys alarm | grep -c '+P).strip())
say('crashes',adb('logcat -d -s AndroidRuntime:E').strip()[-900:]); say('js',adb('logcat -d | grep -i "chromium.*CONSOLE" | grep -iE "error|uncaught" | tail -25'))
