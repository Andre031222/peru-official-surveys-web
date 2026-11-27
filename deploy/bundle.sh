#!/usr/bin/env bash
# Builds a folder ready to copy to a VPS without Docker:
#   dist/faperu-web/{faperu-web, site/, catalog/}
# Usage: deploy/bundle.sh [path to a faperu checkout]   (default: ../faperu)
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
faperu="${1:-$root/../faperu}"
out="$root/dist/faperu-web"

rm -rf "$out" && mkdir -p "$out"
(cd "$root/frontend" && npm ci && npm run build)
(cd "$root/backend" && cargo build --release)
cp "$root/backend/target/release/faperu-web" "$out/"
cp -r "$root/frontend/build" "$out/site"
cp -r "$faperu/inst/catalog" "$out/catalog"
cp "$root/deploy/faperu-web.service" "$out/"
echo "Ready: $out"
echo "Copy it to the VPS, e.g.: rsync -a $out/ user@vps:/opt/faperu-web/"
