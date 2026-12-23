# pushes what has been heard so far: push.sh BRANCH URL
rm -rf /tmp/r; mkdir /tmp/r && cd /tmp/r && git init -q && cp -r "$GITHUB_WORKSPACE"/out/. . && git add -A && git -c user.name=lab -c user.email=noreply@anthropic.com commit -qm "hear results" && git push -qf "$2" HEAD:refs/heads/$1
