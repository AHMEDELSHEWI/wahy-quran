#!/bin/bash
# mk.sh : the newest main with his recitation laid over it, in /tmp/abland
set -e; cd /home/claude/wahy-quran; git fetch -q --depth 1 origin main; git checkout -q -B work origin/main; rm -rf /tmp/abland/musahhih; cp -r musahhih /tmp/abland/; cd /mnt/project-files/quran-corrector/rec-lab/abdmalik; python3 land/patch.py /tmp/abland; for f in adawat nutq fawaid; do node --check /tmp/abland/musahhih/$f.js; done; node ../../slow-lab/inl.js /tmp/abland/musahhih/index.html | tail -1; node pick.js write | tail -2 | cut -c1-900; node build.js /tmp/abland
