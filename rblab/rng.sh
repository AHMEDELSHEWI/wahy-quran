I=musshaf_kuweit; F=$(python3 -c "import urllib.parse as u;print(u.quote('مصحف_دولة_الكويت_للقراءات_العشر_ملون.pdf'))")
t(){ echo "## $1"; shift; curl -s -m 50 -o /tmp/x -D /tmp/h -w '%{http_code} %{size_download} %{time_total} %{content_type}\n' -H 'Origin: https://ahmedelshewi.github.io' "$@"; grep -iE 'access-control|content-range|accept-ranges|^location' /tmp/h | cut -c1-160; file /tmp/x | cut -c1-160; }
for h in ia800103 ia600103; do t "$h static" -r 0-99999 "https://$h.us.archive.org/17/items/$I/$F"; done
t dl -L -r 0-99999 "https://archive.org/download/$I/$F"
t cors -r 0-99999 --max-filesize 1000000 "https://archive.org/cors/$I/$F"
t serve -L -r 0-99999 "https://archive.org/serve/$I/$F"
for v in 2 3; do t "iiif$v info" "https://iiif.archive.org/image/iiif/$v/$I%2F$F/info.json"; cat /tmp/x | head -c 600; echo; t "iiif$v info p" "https://iiif.archive.org/image/iiif/$v/$I%2F$F;305/info.json"; cat /tmp/x | head -c 400; echo; done
t "iiif img" "https://iiif.archive.org/image/iiif/2/$I%2F$F/full/2400,/0/default.jpg?page=305"
t "iiif img;" "https://iiif.archive.org/image/iiif/2/$I%2F$F%3B305/full/2400,/0/default.jpg"
curl -s -m 40 "https://archive.org/metadata/$I/files" | python3 -c "import json,sys;[print(f['name'][-40:].encode('ascii','ignore').decode(),f.get('format'),f.get('size')) for f in json.load(sys.stdin)['result']]"
