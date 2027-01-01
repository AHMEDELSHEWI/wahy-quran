#!/bin/bash
# get.sh SECONDS job... : fetches the answers of the last push as they come, into ~/abdm/JOB
cd /home/claude/wahy-quran; X=$(cat /tmp/abdm.sha); E=$((SECONDS+$1)); shift; touch /tmp/aseen.$X
while :; do left=0; for j in "$@"; do grep -qx -- $j /tmp/aseen.$X && continue; git fetch -qf --depth 1 origin lab-abdm-$j:refs/lab/ab-$j 2>/dev/null; if [ "$(git show refs/lab/ab-$j:out/sha.txt 2>/dev/null)" = $X ]; then echo $j >> /tmp/aseen.$X; rm -rf ~/abdm/$j; mkdir -p ~/abdm/$j; git archive refs/lab/ab-$j | tar x -C ~/abdm/$j --strip-components=1; echo "## $j"; tail -n ${N:-40} ~/abdm/$j/log.txt | cut -c1-300; else left=1; fi; done; [ $left = 0 ] && echo ALL && break; [ $SECONDS -ge $E ] && echo still && break; sleep 6; done
