#!/bin/bash
# sh.sh JOB [from] [to] : sheets of 6 at height 820
cd /root/lab/out/s1/$1; L=($(ls [0-9]*.jpg | sed -n "${2:-1},${3:-999}p")); n=0; for ((i=0;i<${#L[@]};i+=6)); do python3 -I /root/lab/sheet.py /tmp/s1/$1-$n.jpg 820 ${L[@]:i:6}; n=$((n+1)); done; echo $n sheets
