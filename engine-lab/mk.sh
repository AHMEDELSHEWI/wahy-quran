# usage: mk.sh SHARDS MINUTES  -> writes the workflow that hears todo.json in SHARDS jobs
S=$(seq -s, 0 $(($1-1)))
cat > .github/workflows/durus-lab.yml <<Y
name: durus-lab
on:
  push:
    branches: [ lab-durus ]
permissions: { contents: write }
jobs:
  hear:
    runs-on: ubuntu-latest
    timeout-minutes: $2
    strategy: { fail-fast: false, max-parallel: 20, matrix: { shard: [ $S ] } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: command -v ffmpeg || (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg)
      - run: |
          mkdir -p out; mkdir -p engine-lab/cache; curl -sL -o engine-lab/cache/model-int8.onnx https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-int8.onnx; nproc
          for p in 0 1 2 3; do node --max-old-space-size=3500 engine-lab/hear.js \${{ matrix.shard }} $1 \$p 4 > out/log-\${{ matrix.shard }}-\$p.txt 2>&1 & done; wait || true
      - if: always()
        run: |
          cat out/log-*; mkdir r && cd r && git init -q && cp -r ../out/. . && git add -A && git -c user.name=lab -c user.email=noreply@anthropic.com commit -qm "hear results"
          git push -qf https://x-access-token:\${{ github.token }}@github.com/\${{ github.repository }}.git HEAD:refs/heads/lab-durus-r\${{ matrix.shard }}
Y
