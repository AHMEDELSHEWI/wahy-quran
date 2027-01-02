I=musshaf_kuweit; F=$(python3 -c "import urllib.parse as u;print(u.quote('مصحف_دولة_الكويت_للقراءات_العشر_ملون.pdf'))"); mkdir -p out
for p in 305 306 126 601 5 41 222; do for z in max "1447,"; do curl -s -m 60 -o out/p$p-${z%,}.jpg -w "$p $z %{http_code} %{size_download} %{time_total}\n" -H 'Origin: https://ahmedelshewi.github.io' "https://iiif.archive.org/image/iiif/2/$I%2F$F;$p/full/$z/0/default.jpg"; done; done; file out/* | cut -c1-200
curl -s -m 60 -o out/r305.jpg -w "region %{http_code} %{size_download} %{time_total}\n" "https://iiif.archive.org/image/iiif/2/$I%2F$F;305/700,100,700,900/max/0/default.jpg"
curl -s -m 60 -o out/s305.jpg "https://archive.org/download/$I/page/n304_w1000.jpg" -L; file out/s305.jpg
