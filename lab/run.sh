set -x; cd lab; npm init -y >/dev/null; npm i --no-audit --no-fund playwright-core >/dev/null; mkdir -p out; node gen.mjs
for k in a b c d; do echo "##### $k"; timeout 300 node t1.mjs $k; [ $k = d ] || timeout 200 node t2.mjs $k; done > out/log.txt 2>&1; timeout 300 node t2.mjs d >> out/log.txt 2>&1; echo '##### hand' >> out/log.txt; timeout 250 node t3.mjs >> out/log.txt 2>&1; true
