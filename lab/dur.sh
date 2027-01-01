mkdir -p out
p(){ h=$(curl -sL --max-time 15 -A "Mozilla/5.0" "https://way2allah.com/recite-item-$1.htm"); s=$(echo "$h"|grep -oP '[\d.,]+\s*(ميجا|كيلو|MB|KB)'|head -2|tr '\n' ';'); t=$(echo "$h"|grep -oP '(?<=<title>)[^<]*'|head -1); b=$(curl -sL --max-time 6 -A "Mozilla/5.0" -r 0-60000 "https://way2allah.com/recite-download-$1.htm" | head -c 60000 > /tmp/$1.mp3; file -b /tmp/$1.mp3); echo "W$1 | $s | $b | $t" > out/$1.t; }
export -f p; ( seq 9141 9202; seq 9110 9140; echo 9062 ) | timeout 150 xargs -P4 -L1 bash -c 'p $0'
cat out/*.t | sort -V > out/dur.txt; rm out/*.t
