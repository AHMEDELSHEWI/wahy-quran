#!/bin/bash
# go.sh FILE SHARD OF [old] : one engine, three processes side by side
(command -v ffmpeg || (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg)) >/dev/null 2>&1; mkdir -p /tmp/sl; cp -r fahs/* /tmp/sl/; if [ "$4" = old ]; then ln -sfn /tmp/old/musahhih /tmp/sl/musahhih; else ln -sfn $PWD/musahhih /tmp/sl/musahhih; fi; cd /tmp/sl
export NOOLD=1; for i in 0 1 2; do (CF=$1 LIM=${LM:-330} timeout 560 node stray-lab/real.js $(($2*3+i)) $(($3*3)) > /tmp/r$i.txt 2>&1) & done; wait; cat /tmp/r?.txt
