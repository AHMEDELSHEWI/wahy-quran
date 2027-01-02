# go.sh LAB scenes : four riwayat new, and two old
cd ~/lab; S=${2:-on,stop,mend0,mend6,right}; J=(); for r in ${R:-shuba hafs warsh qalun}; do J+=("$r=node fahs/w6.js $r 384x785 $r txt $S"); done; for r in ${O:-shuba qalun}; do J+=("prev$r=PREV=1 node fahs/w6.js prev$r 384x785 $r txt $S"); done; bash run.sh ${1:-radA} /home/claude/wahy-quran origin/main ~/lab/rad "${J[@]}"
