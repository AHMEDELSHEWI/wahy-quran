cd lab; adb install -r ../musahhih-apk/app/build/outputs/apk/debug/app-debug.apk
IF=$(ip route show default | head -1 | sed "s/.*dev \([^ ]*\).*/\1/"); sudo tc qdisc add dev $IF handle ffff: ingress; sudo tc filter add dev $IF parent ffff: protocol ip u32 match u32 0 0 police rate 64mbit burst 256k drop flowid :1; echo "shaped $IF"
timeout 1500 node emu.mjs > out/emu.txt 2>&1; adb logcat -d | grep -E "AndroidRuntime|RecService|musahhih" | tail -60 > out/logcat.txt; true
