#!/bin/bash
# get.sh SECONDS job... : fetches the answers of the last push as they come, into ~/minshui/JOB
cd /home/claude/wahy-quran; X=$(cat /tmp/minshui.sha); E=$((SECONDS+$1)); shift; touch /tmp/museen.$X
while :; do left=0; for j in "$@"; do grep -qx -- $j /tmp/museen.$X && continue; git fetch -qf --depth 1 origin lab-minshui-$j:refs/lab/u-$j 2>/dev/null; if [ "$(git show refs/lab/u-$j:sha.txt 2>/dev/null)" = $X ]; then echo $j >> /tmp/museen.$X; rm -rf ~/minshui/$j; mkdir -p ~/minshui/$j; git archive refs/lab/u-$j | tar x -C ~/minshui/$j; echo "## $j"; tail -n ${N:-40} ~/minshui/$j/log.txt | cut -c1-300; else left=1; fi; done; [ $left = 0 ] && echo ALL && break; [ $SECONDS -ge $E ] && echo still && break; sleep 6; done
