cd /tmp; U=https://huggingface.co/HisnLabs/tajweed-v2/resolve/main; curl -sL $U/modeling.py -o m.py; cat m.py; curl -sL $U/model.safetensors -o m.st; python3 - <<'P'
import json,struct
f=open('/tmp/m.st','rb'); n=struct.unpack('<Q',f.read(8))[0]; h=json.loads(f.read(n))
for k,v in h.items(): print(k, v.get('dtype'), v.get('shape')) if k!='__metadata__' else print(v)
P
python3 -V; nproc; free -g; df -h / | tail -1; pip download torch --no-deps -d /tmp/t --index-url https://download.pytorch.org/whl/cpu 2>&1 | tail -2
