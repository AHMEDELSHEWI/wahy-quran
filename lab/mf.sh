mkdir -p out /tmp/mf/in; cd /tmp/mf
U='http://www.mediafire.com/file/vm0vmavjfrhckje/%25D9%2585%25D8%25B5%25D8%25AD%25D9%2581_1427_-_2006.rar/file'
O=$GITHUB_WORKSPACE/lab/out
curl -sL -m 40 -A "Mozilla/5.0" -w '%{http_code} %{url_effective}\n' -o p.html "$U" > $O/log.txt
grep -oP '<title>[^<]*' p.html | head -2 >> $O/log.txt
D=$(grep -oP 'href="\Khttps://download[^"]+' p.html | head -1); [ -z "$D" ] && D=$(grep -oP 'data-scrambled-url="\K[^"]+' p.html | head -1 | base64 -d)
echo "direct host: $(echo "$D" | cut -d/ -f3)" >> $O/log.txt
case "$D" in https://download*.mediafire.com/*) ;; *) echo "no direct link" >> $O/log.txt; grep -ioE 'captcha|cloudflare|not available|removed|invalid' p.html | sort | uniq -c >> $O/log.txt; exit 0;; esac
curl -sL -m 1500 -A "Mozilla/5.0" -w '%{http_code} %{size_download} %{time_total}s\n' -o a.rar "$D" >> $O/log.txt; file a.rar >> $O/log.txt; sha256sum a.rar >> $O/log.txt
which 7z unrar bsdtar >> $O/log.txt; 7z l -slt a.rar > l.txt 2>&1; grep -E '^(Path|Size|CRC|Modified|ERROR|Type)' l.txt >> $O/log.txt; tail -5 l.txt >> $O/log.txt
