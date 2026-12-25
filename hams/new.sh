# $1 = branch of a teaching round: its parts averaged, exported, and put in the place of the engine for this job
bash hams/pre-train.sh - $1; O=$PWD/engine-lab/cache/new; mkdir -p $O
cp engine-lab/cache/model-int8.onnx engine-lab/cache/model-old.onnx; OUT=$O MODE=export FROM='engine-lab/cache/from/*.pt' TCFG=hams/tr1.json python3 hams/train.py && ls -la $O && cp $O/hams-int8.onnx engine-lab/cache/model-int8.onnx && echo NEW ENGINE IN PLACE
[ -n "$2" ] && cp $O/hams-int8.onnx $OUT/; node hams/fetch.js
