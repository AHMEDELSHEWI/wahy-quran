# get2.sh BRANCH DIR SECONDS
cd /home/claude/labwt; H=$(git rev-parse HEAD); E=$(($(date +%s)+$3)); while [ $(date +%s) -lt $E ]; do git fetch -q origin +$1:refs/remotes/origin/$1; git log -1 --format=%s origin/$1 | grep -q $H && break; sleep 6; done
git log -1 --format=%s origin/$1 | grep -q $H || { echo "not yet"; exit 0; }; rm -rf /home/claude/$2; mkdir /home/claude/$2; git archive origin/$1 | tar x -C /home/claude/$2 --strip-components=2; ls /home/claude/$2; cat /home/claude/$2/log.txt | cut -c1-600
