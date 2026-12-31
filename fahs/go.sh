#!/bin/bash
# go.sh SETS [SHARDS] : br.js in four processes
(sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg) >/dev/null 2>&1; mkdir -p /tmp/sl; cp -r fahs/* /tmp/sl/; ln -sfn $PWD/musahhih /tmp/sl/musahhih; cd /tmp/sl; for i in 0 1 2 3; do (timeout 480 node br.js "$1" $i 4 > /tmp/r$i.txt 2>&1) & done; wait; cat /tmp/r?.txt
