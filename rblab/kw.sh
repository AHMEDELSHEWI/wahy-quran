U=https://archive.org/download/musshaf_kuweit; curl -sL https://archive.org/metadata/musshaf_kuweit/files | python3 -c "
import json,sys
for f in json.load(sys.stdin)['result']: print(f['name'],f.get('size'),f.get('source'))"
sudo apt-get install -y -qq poppler-utils >/dev/null 2>&1
P=$(curl -sL https://archive.org/metadata/musshaf_kuweit/files | python3 -c "
import json,sys,urllib.parse
print([urllib.parse.quote(f['name']) for f in json.load(sys.stdin)['result'] if f['name'].endswith('.pdf') and f.get('source')=='original'][0])")
curl -sL --retry 4 -o k.pdf "$U/$P"; pdfinfo k.pdf; pdfimages -list -f 304 -l 306 k.pdf; pdffonts -f 305 -l 305 k.pdf; pdftoppm -f 305 -l 305 -r 250 -jpeg k.pdf out/k; ls -la out
