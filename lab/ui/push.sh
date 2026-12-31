#!/bin/bash
# the working tree of musahhih with the ui lab, on lab-minshui
set -e; cd /home/claude/wahy-quran; export GIT_INDEX_FILE=/tmp/minshui.idx; rm -f $GIT_INDEX_FILE; git read-tree HEAD; git rm -rq --cached .github
L=/mnt/project-files/quran-corrector/rec-lab/minsh/ui; for f in $L/*.js; do git update-index --add --cacheinfo 100644,$(git hash-object -w $f),lab/ui/$(basename $f); done; git update-index --add --cacheinfo 100644,$(git hash-object -w $L/wf.yml),.github/workflows/lab-minshui.yml; git add -A musahhih
X=$(echo "lab: minsh ui" | git commit-tree $(git write-tree)); unset GIT_INDEX_FILE; git push -qf origin $X:refs/heads/lab-minshui; echo $X > /tmp/minshui.sha; echo pushed $X
