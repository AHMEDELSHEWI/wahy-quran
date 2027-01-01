#!/bin/bash
# all.sh : place on four cores, then compare, hear whose voice, choose
cd /mnt/project-files/quran-corrector/rec-lab/abdmalik; rm -f ~/abdm/P[0-3].json; for k in 0 1 2 3; do PARTS=4 PART=$k node place.js & done; wait; ls ~/abdm/P[0-3].json | wc -l; PARTS=4 PART=all node place.js > /tmp/pl.txt; (node choose.js > /tmp/ch.txt) & node voice.js > /tmp/vo.txt; wait; echo "placed $(head -1 /tmp/pl.txt)"
