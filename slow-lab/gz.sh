mkdir -p out /tmp/m; curl -sL -o /tmp/m/int8.onnx https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-int8.onnx; sha256sum /tmp/m/int8.onnx musahhih/data/ear/ear-1.onnx
cd /tmp/m; cp $GITHUB_WORKSPACE/musahhih/data/ear/ear-1.onnx .; ls -l; which 7z zopfli advdef
for f in int8 ear-1; do (timeout 1000 7z a -tgzip -mx=9 -mfb=258 -mpass=12 $f.7.gz $f.onnx >/dev/null; gzip -9n -c $f.onnx > $f.9.gz; ls -l $f.*.gz; gzip -dc $f.7.gz | sha256sum; cp $f.7.gz $GITHUB_WORKSPACE/out/$f.onnx.gz) & done; wait
