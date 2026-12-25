# $1 = config, $2 = branch of the round before (or none)
pip install -q torch==2.6.0 --index-url https://download.pytorch.org/whl/cpu; pip install -q numpy onnx onnxruntime; mkdir -p engine-lab/cache/from; cd engine-lab/cache
for f in model.safetensors onnx/model-fp32.onnx; do curl -sSL --retry 4 -o $(basename $f) https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/$f; done; cd ../..
if [ "$2" != none ]; then for b in $(git ls-remote --heads origin "$2-p*" | awk '{print $2}'); do git fetch -q --depth 1 origin $b && git show FETCH_HEAD:hams.pt > engine-lab/cache/from/$(basename $b).pt; done; ls -la engine-lab/cache/from; fi
[ "$1" = - ] || bash hams/realget.sh; [ "$1" = - ] || TCFG=hams/$1 node hams/get.js
