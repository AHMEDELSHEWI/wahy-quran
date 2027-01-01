cd lab; adb install -r ../musahhih-apk/app/build/outputs/apk/debug/app-debug.apk
timeout 420 node emu.mjs > out/emu.txt 2>&1; adb logcat -d | grep -iE "AndroidRuntime|cleartext|chromium" | tail -60 > out/logcat.txt; true
