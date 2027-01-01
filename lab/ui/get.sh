#!/bin/bash
# get.sh SECONDS job... : the answers of the last ui push, into ~/abdmui/JOB
cd /home/claude/wahy-quran; X=$(cat /tmp/abdmui.sha); E=$((SECONDS+$1)); shift; touch /tmp/abseen.$X
while :; do left=0; for j in "$@"; do grep -qx -- $j /tmp/abseen.$X && continue; git fetch -qf --depth 1 origin lab-abdmui-$j:refs/lab/abu-$j 2>/dev/null; if [ "$(git show refs/lab/abu-$j:sha.txt 2>/dev/null)" = $X ]; then echo $j >> /tmp/abseen.$X; mkdir -p ~/abdmui/$j; git archive refs/lab/abu-$j | tar x -C ~/abdmui/$j; echo "## $j"; grep -v '^ok  ' ~/abdmui/$j/log.txt | tail -n ${N:-30} | cut -c1-420; else left=1; fi; done; [ $left = 0 ] && echo ALL && break; [ $SECONDS -ge $E ] && echo still && break; sleep 5; done
