# ear-1.onnx

The listening engine of this program, taught to hear a whispered and a low recitation among people as well.

- Made from [HisnLabs/tajweed-v2](https://huggingface.co/HisnLabs/tajweed-v2) (Apache-2.0). Changed: its weights were taught further here, and a second output (`whisper`: how whispered each moment is) was added. This file is under the same licence, Apache-2.0.
- How: the published engine hears a clean recitation, and the pupil has to hear the same in that sound made a whisper (the voicing taken out, the spectrum set by real whispers) or covered with noise and people talking. No text is taught to it but what the published engine hears by itself.
- Sounds: recitations of 20 reciters from everyayah.com and 8 riwaya recordings from mp3quran.net; people talking from [FLEURS](https://huggingface.co/datasets/google/fleurs) (CC BY 4.0); real whispers and the same sentences aloud from [Zenodo 17084973](https://zenodo.org/records/17084973) (CC BY 4.0). None of these sounds is in the file or in this repository, and none of the user's own.
- Scripts: branch `lab-hams`, folder `hams/`.

# The .gz files

`tajweed-int8-1.onnx.gz` is the published engine of [HisnLabs/tajweed-v2](https://huggingface.co/HisnLabs/tajweed-v2) (int8, Apache-2.0), byte for byte the same once opened (sha256 79cca1a2fc7ef81e325a3071a5f26cfec69203ef2c63177549065cdc1022c373), only pressed with gzip, so that it takes 16 MB of a phone instead of 23. `ear-1.onnx.gz` is the file above, pressed the same way. The page opens them itself. `ear-1.onnx` stays for copies of the program that have not updated yet.
