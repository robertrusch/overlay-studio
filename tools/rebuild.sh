#!/bin/sh
# Optional. The committed site runs without Node.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
cp tools/webm.js tools/engine.js "$tmp/"
npm install --prefix "$tmp" --no-audit --no-fund react@19.3.1 react-dom@19.3.1 htm@3.1.1 mediabunny@1.64.0 remotion@4.0.542 @remotion/player@4.0.542 @remotion/web-renderer@4.0.542 esbuild@0.28.2 @fontsource-variable/inter@5.3.1
"$tmp/node_modules/.bin/esbuild" "$tmp/engine.js" "$tmp/webm.js" --bundle --format=esm --minify --splitting --outdir=vendor/studio --legal-comments=linked
cp "$tmp/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2" vendor/studio/inter.woff2
echo "Temporary dependencies are in $tmp"
