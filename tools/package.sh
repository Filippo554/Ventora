#!/bin/bash
# Crea dist/Ventora.zip giocabile in locale (Windows/Mac) con server incluso.
set -e
cd "$(dirname "$0")/.."
npx esbuild src/main.js --bundle --minify --outfile=game.js --log-level=warning
T=$(mktemp -d); D="$T/Ventora"; mkdir -p "$D/assets/chars" "$D/assets/tex"
cp index.html game.js "$D/"; cp assets/chars/*.json "$D/assets/chars/"; cp assets/tex/* "$D/assets/tex/"; cp -r assets/fonts "$D/assets/"
cp tools/pack/* "$D/"; chmod +x "$D/Avvia Ventora (Mac).command"
mkdir -p dist; rm -f dist/Ventora.zip; (cd "$T" && zip -qr9 - Ventora) > dist/Ventora.zip; rm -rf "$T"
du -h dist/Ventora.zip
