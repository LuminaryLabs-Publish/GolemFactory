#!/bin/bash
set -eu
host=$(mktemp -d)
cp -r "$(cat artifacts/packed)" "$host/game"
echo '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0;border:0}iframe{width:100vw;height:100vh}</style><body><iframe title="Golem Factory" allow="autoplay" sandbox="allow-forms allow-scripts allow-same-origin allow-downloads" src="game/index.html"></iframe></body></html>' > "$host/host.html"
python3 -m http.server 8174 --bind 127.0.0.1 --directory "$host" >artifacts/embed-serve.log 2>&1 &
httpid=$!
trap 'kill "$httpid"' EXIT
sleep .25
node endtoend.cjs
