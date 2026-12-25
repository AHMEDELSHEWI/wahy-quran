J="$1"; BASE=ea0cbe0ae8a4
case "$J" in base*|sbase*) git fetch -q --depth 1 origin $(cat pdf-lab/base.txt) && git checkout -q FETCH_HEAD -- musahhih;; esac
case "$J" in s*) export SLOW=1;; esac
case "$J" in turn*) BASE=${TB:-http://127.0.0.1:8099/musahhih/} timeout 900 node turn-lab/run.js ${J#turn-};; fin*) git fetch -q --depth 1 origin $(cat pdf-lab/old.txt); mkdir -p /tmp/old; git archive ${OLD:-$(cat pdf-lab/old.txt)} musahhih | tar x -C /tmp/old; timeout 1100 node pdf-lab/fin.js;; live*) timeout 600 node pdf-lab/live.js;; maw*) timeout 600 node pdf-lab/maw.js;; net*) timeout 600 node pdf-lab/net.js;; bake*) timeout 1100 node pdf-lab/bake.js $J;; inv*) timeout 1100 node pdf-lab/inv.js $J;; *) timeout 1100 node pdf-lab/bench.js "$J";; esac
