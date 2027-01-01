cd ~/lab/s2; while read -r a b c; do VEND="$c" SX='{"vend":{}}' node replay.js /tmp/c.js /tmp/$b.gz $a | grep -A2 "nx - " | grep "nx -\|now" | cut -c1-260; done < vr.txt
