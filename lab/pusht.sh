#!/bin/bash
# push.sh WORKFLOW.yml : the lab folder alone, as an orphan commit on lab-abdm (main and the index stay as they are)
set -e; cd /home/claude/wahy-quran; export GIT_INDEX_FILE=/tmp/abdm.idx; rm -f $GIT_INDEX_FILE; if [ -n "$TREE" ]; then git read-tree HEAD; git rm -rq --cached .github; else git read-tree --empty; fi
W=/tmp/alab; rm -rf $W; mkdir -p $W/lab $W/.github/workflows; cp -r /mnt/project-files/quran-corrector/rec-lab/abdmalik/. $W/lab/; rm -rf $W/lab/got; cp $W/lab/$1 $W/.github/workflows/lab-abdm.yml
rm -f $W/lab/*.patch; for f in $(cd $W; find lab .github -type f); do b=$(git hash-object -w $W/$f); git update-index --add --cacheinfo 100644,$b,$f; done
if [ -n "$TREE" ]; then git add musahhih; fi
T=$(git write-tree); X=$(echo "lab: abdm $1" | git commit-tree $T); unset GIT_INDEX_FILE; git push -qf origin $X:refs/heads/lab-abdmt; echo $X > /tmp/abdmt.sha; echo pushed $X
