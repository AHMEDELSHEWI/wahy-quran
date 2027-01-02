import sys
base,jobs=sys.argv[1],sys.argv[2].split()
print('''name: mawsua-lab
on: { push: { branches: [ lab-mawsua ] } }
permissions: { contents: write }
env: { TO: "https://x-access-token:${{ github.token }}@github.com/${{ github.repository }}.git" }
jobs:
  web:
    runs-on: ubuntu-latest
    timeout-minutes: 25
    strategy: { fail-fast: false, matrix: { a: [ %s ] } }
    steps:
      - uses: actions/checkout@v4
        with: { sparse-checkout: "musahhih\\nassets/fonts\\nqlab" }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: |
          mkdir -p qlab/out qlab/f base; git fetch -q --depth 1 origin %s && git archive FETCH_HEAD musahhih | tar x -C base; pip install -q pillow 2>&1 | tail -1
          cd qlab; J="${{ matrix.a }}"; IFS=_ read -r K X Y <<< "$J"; python3 -c 'from PIL import features as f; print("raqm",f.check("raqm"))' | tee out/log.txt
          SIZE=299000000 python3 mkb.py f/book ../musahhih/data/hafs.json ../assets/fonts/AmiriQuran-Regular.ttf 633 15 481 >> out/log.txt 2>&1; mv f/book "f/موسوعة المتشابهات لتسهيل حفظ الآيات «1–2» (1).pdf"; timeout 900 node m.js $K $X $Y >> out/log.txt 2>&1 || echo "exit $?" >> out/log.txt; cat out/log.txt
      - if: always()
        run: cd qlab/out && echo ${{ github.sha }} > sha.txt && git init -q -b r . && git config user.name lab && git config user.email noreply@anthropic.com && git add -A && git commit -qm "results" && git push -qf "$TO" HEAD:refs/heads/lab-mawsua-${{ matrix.a }}
'''%(', '.join('"%s"'%j for j in jobs),base))
