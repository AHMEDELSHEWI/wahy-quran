#!/bin/bash
# push.sh TREE '"a snd.js 0 4 200 40", "b lib.js 412x915"' : TREE/musahhih with the ui lab, on lab-abdmui
set -e; cd /home/claude/wahy-quran; export GIT_INDEX_FILE=/tmp/abdmui.idx; rm -f $GIT_INDEX_FILE; git read-tree HEAD; git rm -rq --cached .github
L=/mnt/project-files/quran-corrector/rec-lab/abdmalik/ui; for f in $L/*.js; do git update-index --add --cacheinfo 100644,$(git hash-object -w $f),lab/ui/$(basename $f); done; sed "s/JOBS/[ $(echo "$2" | sed 's/[&/]/\\&/g') ]/" $L/wf.yml > /tmp/abdmui.yml; git update-index --add --cacheinfo 100644,$(git hash-object -w /tmp/abdmui.yml),.github/workflows/lab-abdmui.yml; git --work-tree=$1 add -A musahhih
X=$(echo "lab: abdm ui" | git commit-tree $(git write-tree)); unset GIT_INDEX_FILE; git push -qf origin $X:refs/heads/lab-abdmui; echo $X > /tmp/abdmui.sha; echo pushed $X
