#!/bin/bash
# get.sh SECONDS
cd /home/claude/wahy-quran; X=$(cat ${SHAF:-/tmp/jl.sha}); E=$((SECONDS+$1)); while :; do left=; for j in $(cat ${JOBF:-/tmp/jl.jobs}); do D=/home/claude/jl/out/$X/$j; [ -d $D ] && continue; git fetch -qf --depth 1 origin lab-mujalladan-$j:refs/jl/$j 2>/dev/null; if [ "$(git show refs/jl/$j:sha.txt 2>/dev/null)" = $X ]; then mkdir -p $D; git archive refs/jl/$j | tar x -C $D; echo "##### $j $D"; cut -c1-${CUT:-700} $D/log.txt; else left="$left $j"; fi; done; [ -z "$left" ] && echo ALL && break; [ $SECONDS -ge $E ] && echo "still$left" && break; sleep 6; done
