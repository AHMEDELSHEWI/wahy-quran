#!/bin/bash
# API level in $1 ; runs only on the throw-away emulator
P=io.github.ahmedelshewi.musahhih; A=$1; F=0; adb wait-for-device; adb root >/dev/null 2>&1; sleep 3; adb wait-for-device
say(){ echo "::notice title=api$A $1::$2"; }
ck(){ if [ "$2" = "$3" ]; then say "$1" "OK ($2)"; else echo "::error title=api$A $1::got '$2' wanted '$3'"; F=1; fi; }
inst(){ adb install -r "$1" 2>&1 | tr '\n' ' '; }
r(){ case "$1" in *Success*) echo yes;; *INCOMPATIBLE*|*igna*) echo no-signature;; *) echo "other: ${1:0:160}";; esac; }
O=$(inst t/v20.apk); ck "1 old app installs" "$(r "$O")" yes
adb shell "mkdir -p /data/data/$P/files && echo khatma > /data/data/$P/files/mark.txt"
O=$(inst t/new.apk); W=yes; [ "$A" -lt 28 ] && W=no-signature; ck "2 new key over the old app" "$(r "$O")" "$W"
ck "3 data still there" "$(adb shell cat /data/data/$P/files/mark.txt | tr -d '\r')" khatma
if [ "$A" -lt 28 ]; then adb uninstall $P; O=$(inst t/new.apk); ck "2b new app after delete" "$(r "$O")" yes; fi
O=$(inst t/old.apk); ck "4 old key can no longer replace it" "$(r "$O")" no-signature
adb shell am start -n $P/.MainActivity; sleep 12; ck "5 app opens" "$([ -n "$(adb shell pidof $P)" ] && echo yes)" yes
adb uninstall $P; O=$(inst t/new.apk); ck "6 fresh install" "$(r "$O")" yes
O=$(inst t/old.apk); ck "7 old key over a fresh install" "$(r "$O")" no-signature
exit $F
