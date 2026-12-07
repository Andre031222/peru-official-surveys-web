#!/usr/bin/env bash
# Publica faperu en https://faperu.ftorres.org (VPS "ftorres", Debian 12).
#   /        sitio (Rust, 127.0.0.1:8130, servicio faperu-web)
#   /docs/   documentación pkgdown
#   /r/      repositorio de R: install.packages("faperu", repos = "https://faperu.ftorres.org/r")
# Uso, desde la carpeta 19.-faperu_PeruOfficialSurveys_R/: bash faperu-web/deploy/ftorres/publicar.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."          # carpeta del proyecto
V=$(awk '/^Version:/{print $2}' faperu/DESCRIPTION)
T=$(mktemp -d)
R CMD build faperu --no-manual >/dev/null && mv "faperu_${V}.tar.gz" "$T/"
mkdir -p "$T/r/src/contrib" "$T/r/empty"
mv "$T/faperu_${V}.tar.gz" "$T/r/src/contrib/"
Rscript -e "tools::write_PACKAGES('$T/r/src/contrib', type = 'source')"
: > "$T/r/empty/PACKAGES"; gzip -kn "$T/r/empty/PACKAGES"
Rscript -e 'pkgdown::build_site("faperu", preview = FALSE)'
python3 faperu-web/deploy/pkgdown_clean.py faperu/docs
# Reference and news inside the site, from the installed package.
R CMD INSTALL faperu >/dev/null
(cd faperu-web && Rscript scripts/site_reference.R ../faperu)
(cd faperu-web/frontend && VITE_FAPERU_URL=https://faperu.ftorres.org npm run build)
rsync -az --delete --exclude target faperu-web/backend/ ftorres:/opt/faperu-web/src/
rsync -az --delete faperu/inst/catalog/ ftorres:/opt/faperu-web/catalog/
rsync -az --delete faperu-web/frontend/build/faperu/ ftorres:/opt/faperu-web/site/
rsync -az --delete faperu/docs/ ftorres:/opt/faperu-web/docs/
# El repositorio de R conserva las versiones anteriores (no --delete).
rsync -az "$T/r/" ftorres:/opt/faperu-web/r/
ssh ftorres 'cd /opt/faperu-web/src && cargo build --release -q &&
  install -m 755 target/release/faperu-web /opt/faperu-web/faperu-web &&
  chmod -R a+rX /opt/faperu-web && systemctl restart faperu-web && systemctl is-active faperu-web'
rm -rf "$T"
echo "Publicado faperu $V en https://faperu.ftorres.org"
