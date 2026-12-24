(timeout 500 node wahy-lab/tay.js > out/tay.txt 2>&1) & (timeout 900 node wahy-lab/toff.js > out/toff.txt 2>&1) & wait
