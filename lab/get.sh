#!/bin/bash
# get.sh SECONDS job... : fetches the answers of the last push as they come, into ~/minsh/JOB
cd /home/claude/wahy-quran; X=$(cat /tmp/minsh.sha); E=$((SECONDS+$1)); shift; touch /tmp/mseen.$X
while :; do left=0; for j in "$@"; do grep -qx -- $j /tmp/mseen.$X && continue; git fetch -qf --depth 1 origin lab-minsh-$j:refs/lab/m-$j 2>/dev/null; if [ "$(git show refs/lab/m-$j:out/sha.txt 2>/dev/null)" = $X ]; then echo $j >> /tmp/mseen.$X; rm -rf ~/minsh/$j; mkdir -p ~/minsh/$j; git archive refs/lab/m-$j | tar x -C ~/minsh/$j --strip-components=1; echo "## $j"; tail -n ${N:-40} ~/minsh/$j/log.txt | cut -c1-300; else left=1; fi; done; [ $left = 0 ] && echo ALL && break; [ $SECONDS -ge $E ] && echo still && break; sleep 6; done
