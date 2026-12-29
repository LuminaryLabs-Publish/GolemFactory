#!/bin/bash
set -eu
python3 -m http.server 8174 --bind 127.0.0.1 --directory "$(cat artifacts/packed)" >artifacts/web-serve.log 2>&1 &
httpid=$!
trap 'kill "$httpid"' EXIT
sleep .25
node screencheck.cjs
