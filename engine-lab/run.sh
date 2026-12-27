pip install -q yt-dlp
C=https://www.youtube.com/channel/UCAPzspa_3QnQwk56Sv-qm-Q
yt-dlp --flat-playlist --print '%(id)s	%(duration)s	%(title)s' $C/videos > out/ch.tsv 2> out/err.txt
yt-dlp --flat-playlist --print '%(id)s	%(title)s' $C/playlists > out/pls.tsv 2>> out/err.txt
yt-dlp --flat-playlist --print '%(id)s	%(duration)s	%(title)s' https://www.youtube.com/channel/UCQgo6wHxMtUELNtMkP4QJWQ/videos > out/mg.tsv 2>> out/err.txt
yt-dlp --flat-playlist --print '%(id)s	%(duration)s	%(title)s' 'https://www.youtube.com/channel/UCVTcEg96476pQibXX7IMdJw/search?query=اقرأ كتابك أحمد عامر' > out/dream.tsv 2>> out/err.txt
