set -e; cd /home/claude/labwt; git fetch -q origin; mkdir -p lab .github/workflows; cp /home/claude/lab/{env,mk,gen,t1,t2,t3,t4,t5}.mjs /home/claude/lab/run.sh lab/
cp -r /home/claude/wahy-quran/musahhih/. musahhih/
cp /home/claude/lab/wf.yml .github/workflows/lab-myfiles.yml; cp /home/claude/lab/run2.sh /home/claude/lab/emu.sh /home/claude/lab/emu.mjs lab/; cp /home/claude/wahy-quran/musahhih-apk/app/src/main/java/io/github/ahmedelshewi/musahhih/MainActivity.java musahhih-apk/app/src/main/java/io/github/ahmedelshewi/musahhih/
git add -A; git commit -qm "lab: my files${1:+ $1}"; git push -qf origin lab-myfiles; git rev-parse --short HEAD
