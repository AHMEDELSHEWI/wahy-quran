export KEEP=67:26,67:28,18:70,2:255,18:74,18:1
N=$PWD/musahhih; O=/tmp/old/musahhih
w() { P=$1; M=$2; shift 2; MUS=$M PART=$P node g5lab/whole.js "$@" 2> out/err-$P.txt & }
h() { P=$1; shift; MUS=$N PART=$P node g5lab/hear2.js "$@" 2> out/err-$P.txt & }
case $1 in
 a) w a-new $N 'ea:Husary_128kbps|67.1-30|hafs'; w a-old $O 'ea:Husary_128kbps|67.1-30|hafs'; w a2-new $N 'tb:32:hafs|18.60-86|hafs'; w a2-old $O 'tb:32:hafs|18.60-86|hafs';;
 b) w b-new $N 'tb:19:qalun|2.252-257|qalun' 'mq:270:mahmoud-husary/r5:qalun|2.252-257|qalun' 'tb:19:qalun|36.1-50|qalun'; w b-old $O 'tb:19:qalun|2.252-257|qalun' 'mq:270:mahmoud-husary/r5:qalun|2.252-257|qalun' 'tb:19:qalun|36.1-50|qalun'; w b2-new $N 'mq:120:mahmoud-husary/r3:warsh|36.1-50|warsh'; w b2-old $O 'mq:120:mahmoud-husary/r3:warsh|36.1-50|warsh';;
 c) w c-new $N 'tb:33:shuba|18.1-31|shuba' 'tb:17:warsh|18.1-31|warsh'; w c-old $O 'tb:33:shuba|18.1-31|shuba' 'tb:17:warsh|18.1-31|warsh'; w c2-new $N 'tb:24:bazzi|18.1-40|bazzi'; w c2-old $O 'tb:24:bazzi|18.1-40|bazzi';;
 d) h d1 'ea:Husary_64kbps|83.14-14|hafs' 'ea:Husary_128kbps|83.14-14|hafs' 'ea:Minshawy_Murattal_128kbps|83.14-14|hafs' 'ea:Minshawy_Mujawwad_192kbps|83.14-14|hafs' 'ea:Ayman_Sowaid_64kbps|83.14-14|hafs' 'ea:Alafasy_128kbps|83.14-14|hafs' 'ea:Abdul_Basit_Murattal_64kbps|83.14-14|hafs' 'ea:Muhammad_Ayyoub_128kbps|83.14-14|hafs' 'ea:Hudhaify_128kbps|83.14-14|hafs' 'tb:32:hafs|83.14-14|hafs'
    h d2 'tb:33:shuba|83.14-14|shuba' 'tb:17:warsh|83.14-14|warsh' 'tb:19:qalun|83.14-14|qalun' 'tb:24:bazzi|83.14-14|bazzi' 'tb:27:duri_abi_amr|83.14-14|duri_abi_amr' 'mq:270:mahmoud-husary/r5:qalun|83.14-14|qalun' 'mq:120:mahmoud-husary/r3:warsh|83.14-14|warsh' 'mx:95:rawh|83.14-14|rawh' 'mx:180:duri_kisai|83.14-14|duri_kisai' 'mx:196:ibn_dhakwan|83.14-14|ibn_dhakwan'
    h d3 'ea:Husary_128kbps|18.1-1|hafs' 'ea:Minshawy_Murattal_128kbps|18.1-1|hafs' 'ea:Ayman_Sowaid_64kbps|18.1-1|hafs' 'tb:32:hafs|18.1-1|hafs' 'ea:Husary_128kbps|36.52-52|hafs' 'ea:Minshawy_Murattal_128kbps|36.52-52|hafs' 'ea:Ayman_Sowaid_64kbps|36.52-52|hafs' 'ea:Alafasy_128kbps|36.52-52|hafs' 'ea:Minshawy_Murattal_128kbps|75.27-27|hafs' 'ea:Ayman_Sowaid_64kbps|75.27-27|hafs' 'ea:Alafasy_128kbps|75.27-27|hafs' 'ea:Abdul_Basit_Murattal_64kbps|75.27-27|hafs'
    w d-new $N 'tb:32:hafs|55.1-78|hafs'; w d-old $O 'tb:32:hafs|55.1-78|hafs';;
 e) w e-new $N 'mq:120:mahmoud-husary/r3:warsh|18.1-31|warsh' 'ea:Husary_128kbps|18.1-20|hafs'; w e-old $O 'mq:120:mahmoud-husary/r3:warsh|18.1-31|warsh' 'ea:Husary_128kbps|18.1-20|hafs'; w e2-new $N 'ea:Minshawy_Murattal_128kbps|36.1-60|hafs'; w e2-old $O 'ea:Minshawy_Murattal_128kbps|36.1-60|hafs';;
esac; wait; cat out/err-*.txt | tail -20
