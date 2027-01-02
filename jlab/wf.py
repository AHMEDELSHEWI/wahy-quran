import sys,re
base,jobs=sys.argv[1],sys.argv[2].split(); web=[j for j in jobs if not j.startswith('app')]; app=[j for j in jobs if j.startswith('app')]
src=open('/mnt/project-files/quran-corrector/own-lab/wf.py').read()
OUT='''      - if: always()
        run: cd jlab/out && echo ${{ github.sha }} > sha.txt && git init -q -b r . && git config user.name lab && git config user.email noreply@anthropic.com && git add -A && git commit -qm "results" && git push -qf "$TO" HEAD:refs/heads/lab-mujalladan-${{ matrix.a }}
'''
o='''name: mujalladan-lab
on: { push: { branches: [ lab-mujalladan ] } }
permissions: { contents: write }
env: { TO: "https://x-access-token:${{ github.token }}@github.com/${{ github.repository }}.git" }
jobs:
'''
if web: o+='''  web:
    runs-on: ubuntu-latest
    timeout-minutes: 25
    strategy: { fail-fast: false, matrix: { a: [ %s ] } }
    steps:
      - uses: actions/checkout@v4
        with: { sparse-checkout: "musahhih\\njlab" }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: |
          mkdir -p jlab/out jlab/f base; git fetch -q --depth 1 origin %s && git archive FETCH_HEAD musahhih | tar x -C base; python3 -c 'import PIL' || sudo apt-get install -y -q python3-pil >/dev/null 2>&1; sudo apt-get install -y -q fonts-noto-core >/dev/null 2>&1 || true
          cd jlab; J="${{ matrix.a }}"; IFS=_ read -r K X Y Z <<< "$J"
          if [ "$K" = scan ]; then timeout 1200 node scan.js "$(cat scan-$X.txt)" > out/log.txt 2>&1
          elif [ "$K" = old ] || [ "$K" = new6 ]; then python3 mk.py f/j.pdf 633 481 267700 1; mv f/j.pdf "f/موسوعة المتشابهات لتسهيل حفظ الآيات «1–2» (1).pdf"; timeout 600 node sure.js ${K%%6} $X $Y > out/log.txt 2>&1
          elif [ "$K" = up ] || [ "$K" = fresh ]; then python3 mk.py f/j.pdf 639 487 9000 1; mv f/j.pdf "f/موسوعة المتشابهات لتسهيل حفظ الآيات «1–2» (1).pdf"; timeout 900 node shelf.js $K $X $Y > out/log.txt 2>&1
          else python3 mk.py f/j.pdf 639 487 262000 1; mv f/j.pdf "f/موسوعة المتشابهات لتسهيل حفظ الآيات «1–2» (1).pdf"; python3 mk.py "f/02 – موسوعة المتشابهات لتسهيل حفظ الآيات نسخة ملونة – الشيخ ياسر بيومي.pdf" 3 484 20000 1; timeout 1000 node web.js $K $X $Y > out/log.txt 2>&1; fi || echo "exit $?" >> out/log.txt; cat out/log.txt
'''%(', '.join('"%s"'%j for j in web),base)+OUT
if app:
    s=src[src.index("  apk:\n"):src.index("'''%(base")]; s=s.replace('%s','@@').replace('\\\\n','\\n').replace('\\\\.','\\.').replace("\\\\r","\\r").replace('%%%%','%%'); s=s.replace('olab','jlab')
    s=s.replace("git fetch -q --depth 1 origin @@ && git archive FETCH_HEAD musahhih-apk | tar x -C o","true").replace("fix o/musahhih-apk; fix musahhih-apk; b o/musahhih-apk 43 old; b musahhih-apk 44 new;","fix musahhih-apk; b musahhih-apk 45 app;")
    s=s.replace('matrix: { a: [ @@ ] }','matrix: { a: [ %s ] }'%', '.join('"%s"'%j for j in app)).replace('origin @@','origin '+base)
    a=s.index('          cd jlab; timeout'); b=s.index('      - if: always()'); s=s[:a]+'''          python3 -c 'import PIL' || sudo apt-get install -y -q python3-pil >/dev/null 2>&1; mkdir -p jlab/app/out; cd jlab/app; timeout 1000 node app.js > out/log.txt 2>&1 || echo "exit $?" >> out/log.txt; cat out/log.txt; adb logcat -d | grep -iE "musahhih|chromium|lowmemory|lmkd" | tail -400 > out/logcat.txt; cp -r out/. ../out/
'''.replace('{#','')+OUT; o+=s
print(o)
