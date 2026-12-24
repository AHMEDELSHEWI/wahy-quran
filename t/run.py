import subprocess as sp,time,re,os
P='io.github.ahmedelshewi.musahhih'; os.makedirs('out',exist_ok=True); LOG=open('out/log.txt','w')
def adb(c,t=90):
    try: return sp.run('adb '+c,shell=True,stdout=sp.PIPE,stderr=sp.STDOUT,timeout=t).stdout.decode('utf8','replace')
    except sp.TimeoutExpired: return 'TIMEOUT'
def say(*a): s=' '.join(map(str,a)); print(s,flush=True); LOG.write(s+'\n'); LOG.flush()
def shot(n): adb('exec-out screencap -p > out/%s.png'%n); say('shot',n)
def ver(): return re.findall(r'(?:versionCode=\d+|firstInstallTime=[^\n\r]*|lastUpdateTime=[^\n\r]*)',adb('shell dumpsys package '+P))
W,H=map(int,re.search(r'(\d+)x(\d+)',adb('shell wm size')).groups())
def drawer(n):
    adb('shell input keyevent 3'); time.sleep(3); adb('shell input swipe %d %d %d %d 300'%(W//2,int(H*.8),W//2,int(H*.15))); time.sleep(4); shot(n)

C='com.android.chrome'; say('chrome',re.findall(r'versionName=\S+',adb('shell dumpsys package '+C))[:1])
def nodes():
    adb('shell uiautomator dump /sdcard/u.xml',60); x=adb('exec-out cat /sdcard/u.xml'); o=[]
    for n in re.findall(r'<node [^>]*?>',x):
        t=' '.join(re.findall(r'(?:text|content-desc|resource-id)="([^"]*)"',n)); b=re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n)
        if t.strip() and b: o.append((t,tuple(map(int,b.groups()))))
    return o
def tap(rx,w=3):
    for k in range(3):
        for t,(a,b,c,d) in nodes():
            if re.search(rx,t): adb('shell input tap %d %d'%((a+c)//2,(b+d)//2)); say('tap',rx,t[:60]); time.sleep(w); return True
        time.sleep(2)
    say('no',rx,[t[:40] for t,_ in nodes()][:25]); return False
adb("shell \"echo '_ --disable-fre --no-default-browser-check --no-first-run' > /data/local/tmp/chrome-command-line\""); adb('shell am set-debug-app --persistent '+C)
adb('shell pm grant %s android.permission.POST_NOTIFICATIONS'%C)
U='https://ahmedelshewi.github.io/wahy-quran/musahhih/'
adb('shell am start -a android.intent.action.VIEW -d %s %s'%(U,C)); time.sleep(12); shot('a-chrome')
for rx in ('Use without an account|Accept|No thanks|Got it',)*2:
    if any(re.search(rx,t) for t,_ in nodes()): tap(rx,4)
time.sleep(25); shot('b-page')
if tap('menu_button|More options|Customize and control'):
    shot('c-menu')
    if not tap('^Share|Share…|Share\\.\\.\\.'): adb('shell input swipe %d %d %d %d 300'%(W//2,int(H*.7),W//2,int(H*.3))); tap('^Share')
    time.sleep(5); shot('d-share')
say([t[:60] for t,_ in nodes()][:30])
