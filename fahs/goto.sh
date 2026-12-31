#!/bin/bash
(sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg) >/dev/null 2>&1; mkdir -p /tmp/sl; cp -r fahs/* /tmp/sl/; ln -sfn $PWD/musahhih /tmp/sl/musahhih; cd /tmp/sl
export LIM=560; for i in 0 1 2 3; do (timeout 640 node skip.js $(($1*4+i)) $(($2*4)) > /tmp/r$i.txt 2>&1) & done; wait; cat /tmp/r?.txt
