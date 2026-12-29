#!/bin/bash
set -euo pipefail
mkdir -p artifacts
node build.mjs
python3 scripts/package_release.py
new=$(mktemp -d)
filename=Golem-Factory-HTML5.zip
unzip -t "dist/$filename" >artifacts/zip-test.log
unzip -q "dist/$filename" -d "$new/packed"
diff -rq stage "$new/packed"
echo "$new/packed" >artifacts/packed
head -1 dist/SHA256SUMS > artifacts/zip-hash
