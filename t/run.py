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
say('v33',adb('install -r t/v33.apk',180).strip()[-40:],ver()); adb('shell pm grant %s android.permission.POST_NOTIFICATIONS'%P)
adb('shell am start -n %s/.MainActivity'%P); time.sleep(25); say('data before',adb('shell su 0 du -s /data/data/'+P).strip()); drawer('drawer-v33')
say('new over v33',adb('install -r t/new.apk',180).strip()[-40:],ver()); time.sleep(4); drawer('drawer-new'); say('data after',adb('shell su 0 du -s /data/data/'+P).strip())
# the icon laid on the home screen: a long press in the drawer, then dropped
adb('shell uiautomator dump /sdcard/u.xml',60); x=adb('exec-out cat /sdcard/u.xml'); m=[re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',s) for s in re.findall(r'<node [^>]*?>',x) if 'التلاوة' in s]; m=[tuple(map(int,q.groups())) for q in m if q]; say('icon at',m)
if m:
    a,b,c,d=m[0]; X,Y=(a+c)//2,(b+d)//2; adb('shell input draganddrop %d %d %d %d 2500'%(X,Y,W//2,int(H*.45))); time.sleep(4); adb('shell input keyevent 3'); time.sleep(3); shot('home')
say('overlays',[l.strip() for l in adb('shell cmd overlay list').splitlines() if 'icon' in l.lower()][:14])
for s in ('squircle','roundedrect','teardrop','vessel','pebble','taperedrect'):
    if s in adb('shell cmd overlay list') : adb('shell cmd overlay enable --user 0 com.android.theme.icon.'+s); time.sleep(6); drawer('drawer-'+s); adb('shell cmd overlay disable --user 0 com.android.theme.icon.'+s); 
    if len([f for f in os.listdir('out') if f.startswith('drawer-')])>4: break
adb('shell am force-stop '+P); adb('logcat -c'); adb('shell am start -n %s/.MainActivity'%P); time.sleep(1); shot('splash'); time.sleep(30); shot('open')
say('alive',adb('shell pidof '+P).strip()); say('crashes',adb('logcat -d -s AndroidRuntime:E').strip()[-600:])
