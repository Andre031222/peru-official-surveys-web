# faperu web: the site of faperu

**Peru's official surveys in R: the sources, a module explorer that writes the R code, the
analysis pages and the official R repository, at <https://faperu.ftorres.org>**

[![Site](https://img.shields.io/badge/Site-faperu.ftorres.org-17A4AE?style=flat-square)](https://faperu.ftorres.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-337AB7?style=flat-square)](LICENSE.md)
[![Rust](https://img.shields.io/badge/Backend-Rust_%2F_axum-B7410E?style=flat-square&logo=rust&logoColor=white)](backend/)
[![SvelteKit](https://img.shields.io/badge/Frontend-SvelteKit_3-FF3E00?style=flat-square&logo=svelte&logoColor=white)](frontend/)
[![Package: faperu](https://img.shields.io/badge/Package-faperu-17A4AE?style=flat-square)](https://github.com/Andre031222/peru-official-surveys-r)

The web site of [faperu](https://github.com/Andre031222/peru-official-surveys-r), the R package
that downloads, reads, weights and analyses ten Peruvian official surveys and censuses. The site
reads the same catalog YAML files that the package ships in `inst/catalog/`, so it never lists
anything the package cannot download, and it never serves microdata.

## What is where

| Address | What | Served by |
|---|---|---|
| `/` | Home, `/guide`, `/analysis`, `/indicators`, `/dashboard`, `/sources`, `/explore` | Rust (this repository) |
| `/api/...` | JSON API: sources, module search, R code | Rust |
| `/docs/` | Reference and articles (pkgdown, built from the package) | nginx |
| `/r/` | The R repository: `install.packages("faperu", repos = "https://faperu.ftorres.org/r")` | nginx |

The pages are in Spanish and English (the language icon in the top bar), with light and dark
themes, and work on a phone. Tailwind CSS 4, Geist and Lucide icons, all bundled. Maps and
console output are real, made with `scripts/site_images.R`; photo credits are in
`frontend/static/img/photos/CREDITS.md`.

## Layout

```text
backend/          Rust (axum): JSON API under /api and the built front end
  src/catalog.rs    reads the catalog YAML files
  src/search.rs     module index and search
  src/snippet.rs    R code for a module (territory goes into the design)
  src/site.rs       static files with clean addresses (no .html)
  src/api.rs        HTTP routes
frontend/         SvelteKit 3 single-page app, built to static files
deploy/           pkgdown_clean.py and the production setup in deploy/ftorres/
scripts/          real images and console output for the pages
```

## API

| Route | Answer |
|---|---|
| `GET /api/stats` | Sources, years, modules, verified modules, documents |
| `GET /api/surveys` | The ten sources |
| `GET /api/surveys/{id}` | One source with its design and modules per year |
| `GET /api/modules?q=&survey=&year=&format=&limit=&offset=` | Module search |
| `GET /api/snippet?survey=&year=&module=&series=&period=&cols=` | R code for a module |

## Run it locally

```sh
cd frontend && npm install && npm run build          # -> frontend/build/faperu
cd ../backend
FAPERU_CATALOG=../../faperu/inst/catalog FAPERU_ADDR=127.0.0.1:8099 cargo run
```

| Variable | Default | Meaning |
|---|---|---|
| `FAPERU_CATALOG` | `../../faperu/inst/catalog` | Catalog YAML files of the package |
| `FAPERU_STATIC` | `../frontend/build/faperu` | Built site to serve |
| `FAPERU_ADDR` | `127.0.0.1:8080` | Address to listen on |
| `RUST_LOG` | `info,tower_http=warn` | Log level |

## Production

`deploy/ftorres/` holds the systemd unit, the nginx site and `publicar.sh`, which builds the
package, its repository, the docs and the site, uploads them and restarts the service. The
service runs as an unprivileged user on `127.0.0.1:8130`, with a read-only file system; nginx
adds HTTPS (Let's Encrypt), security headers and compression.

```sh
bash faperu-web/deploy/ftorres/publicar.sh      # from the Packages/ folder
```

---

## En español

Sitio web de faperu en <https://faperu.ftorres.org>: las diez fuentes, un explorador de los 3092
módulos que escribe el código R, las páginas de análisis, la documentación (`/docs`) y el
repositorio oficial de R (`/r`). Está en español e inglés. El backend es Rust (axum) y el frontend
SvelteKit; nginx sirve la documentación y el repositorio. Nunca sirve microdatos.

## License and authors

Code under the MIT license, see [LICENSE.md](LICENSE.md). faperu is independent and not affiliated
with INEI or MINEDU.

Fred Torres Cruz ([ORCID 0000-0003-0834-6834](https://orcid.org/0000-0003-0834-6834))
and Richar Andre Vilca Solorzano ([ORCID 0009-0003-2385-5263](https://orcid.org/0009-0003-2385-5263)).
