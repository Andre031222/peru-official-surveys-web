#!/usr/bin/env bash
# Builds a folder ready to copy to a VPS without Docker:
#   dist/faperu-web/{faperu-web, site-faperu/, site-analysis/, catalog/, *.env}
# Usage: deploy/bundle.sh [path to a faperu checkout]   (default: ../faperu)
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
faperu="${1:-$root/../faperu}"
out="$root/dist/faperu-web"

rm -rf "$out" && mkdir -p "$out"
(cd "$root/frontend" && npm ci && npm run build:all)
(cd "$root/backend" && cargo build --release)
cp "$root/backend/target/release/faperu-web" "$out/"
cp -r "$root/frontend/build/faperu" "$out/site-faperu"
cp -r "$root/frontend/build/analysis" "$out/site-analysis"
printf 'FAPERU_STATIC=/opt/faperu-web/site-faperu\nFAPERU_ADDR=127.0.0.1:8080\n' > "$out/faperu.env"
printf 'FAPERU_STATIC=/opt/faperu-web/site-analysis\nFAPERU_ADDR=127.0.0.1:8081\n' > "$out/analysis.env"
cp -r "$faperu/inst/catalog" "$out/catalog"
cp "$root/deploy/faperu-web@.service" "$out/"
echo "Ready: $out"
echo "Copy it to the VPS, e.g.: rsync -a $out/ user@vps:/opt/faperu-web/"
