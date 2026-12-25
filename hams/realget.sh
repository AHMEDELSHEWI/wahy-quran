# real whispers beside the same sentences said aloud, 969 pairs in Mandarin (Jian Zhou, Anhui University, Zenodo 17084973, CC BY 4.0)
mkdir -p engine-lab/cache/real; cd engine-lab/cache; curl -sSL --retry 4 -A lab -o whisper.zip "https://zenodo.org/records/17084973/files/whisper.zip?download=1"; unzip -q -o whisper.zip -d realz; rm whisper.zip
for p in val train; do for k in normal whisper; do mkdir -p real/$p-$k; find realz -path "*${p}_data/${k}_16000/*.wav" -exec mv {} real/$p-$k/ \; ; done; done; rm -rf realz; for d in real/*; do echo $d $(ls $d | wc -l); done
