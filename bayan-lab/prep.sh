#!/bin/bash
# prep.sh NAME ARGS: the site as it is served, then the test
N=$1; shift; mkdir -p site out; E='s/^let RIWF=0; /window.__E=s=>eval(s); let RIWF=0; /'; python3 bayan-lab/mk.py site/pdfs; python3 bayan-lab/mk2.py site/pdfs
case "$N" in
*-lib|*-up) R=lib.js; git fetch -q --depth 1 origin main; mkdir v-old; git archive FETCH_HEAD musahhih | tar x -C v-old --strip-components=1; cp -r musahhih v-new
  for v in v-old v-new; do sed -i "$E" $v/index.html; grep -c "window.__E=" $v/index.html; mkdir -p $v/__lib; cp site/pdfs/zero.pdf $v/__lib/tay_TayseerAsem.pdf; cp site/pdfs/TayseerKaloon.pdf $v/__lib/tay_TayseerKaloon.pdf; head -c 150000 site/pdfs/named.pdf > $v/__lib/tay_TayseerWarsh.pdf; done;;
*-live) R=live.js;;
*-pic) R=pic.js; cp -r musahhih site/musahhih; sed -i "$E" site/musahhih/index.html;;
*) R=run.js; cp -r musahhih site/musahhih; sed -i "$E" site/musahhih/index.html;;
esac
timeout 700 node bayan-lab/$R "$@" > out/log.txt 2>&1 || true; cat out/log.txt
