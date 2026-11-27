# faperu web: the site of Peru's official surveys in R

**Home page, module explorer and R code builder for the faperu package**

[![License: MIT](https://img.shields.io/badge/License-MIT-337AB7?style=flat-square)](LICENSE.md)
[![Rust](https://img.shields.io/badge/Backend-Rust_%2F_axum-B7410E?style=flat-square&logo=rust&logoColor=white)](backend/)
[![SvelteKit](https://img.shields.io/badge/Frontend-SvelteKit_3-FF3E00?style=flat-square&logo=svelte&logoColor=white)](frontend/)
[![Package: faperu](https://img.shields.io/badge/Package-faperu-17A4AE?style=flat-square)](https://github.com/Andre031222/peru-official-surveys-r)

The web site of [faperu](https://github.com/Andre031222/peru-official-surveys-r), the R package
that downloads, reads and weights ten Peruvian official surveys and censuses. It shows the
sources, lets anyone search the 3092 modules of the catalog without installing anything, and
writes the R code that reads the module they picked.

The site reads the same catalog YAML files that the package ships in `inst/catalog/`, so it never
lists anything the package cannot download.

---

## What it does

| Page | What it shows |
|---|---|
| `/` | The faperu family: what the two packages do, the ten sources, real maps and the official figures they reproduce |
| `/faperu` and `/analysis` | One page per package: install line, how it works with real R output, and every function |
| `/explore` | Search across every module (case and accent insensitive), filter by source, year and format, and get the R code for a module, with the columns you want |
| `/sources` and `/sources/{id}` | Each source: years, modules per year, verified survey design and the document behind it |

Spanish first, English one click away; light and dark themes (the new theme opens as a circle
from the button); works on a phone. Design in the shadcn style with Tailwind CSS 4, the Geist and
Kalam typefaces and Lucide icons, all bundled (no font or icon CDN). The maps and the console
output on the site are real: they were made with faperu and faperu.analysis from the 2024
microdata (`frontend/static/img/`, `frontend/src/lib/data/`).

## Layout

```text
backend/    Rust (axum): JSON API under /api and the built front end
  src/catalog.rs   reads the catalog YAML files
  src/search.rs    module index and search
  src/snippet.rs   R code for a module
  src/api.rs       HTTP routes
frontend/   SvelteKit 3 single-page app, built to static files
deploy/     docker compose and Caddy configuration for a VPS
Dockerfile  one image: front end, back end and the catalog from faperu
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
# 1. API on port 8099, reading the catalog of a faperu checkout next to this folder
cd backend
FAPERU_CATALOG=../../faperu/inst/catalog FAPERU_ADDR=127.0.0.1:8099 cargo run

# 2. Front end with hot reload; /api is forwarded to the API
cd frontend
npm install
npm run dev
```

## Deploy on a VPS

```sh
git clone https://github.com/Andre031222/peru-official-surveys-web.git
cd peru-official-surveys-web/deploy
docker compose up -d --build
```

The container listens only on `127.0.0.1:8080`, runs as a non-root user with a read-only file
system, and takes the catalog from the `main` branch of faperu at build time (change
`FAPERU_REF` for a tag). Put [Caddy](https://caddyserver.com/) in front with
[`deploy/Caddyfile`](deploy/Caddyfile) for HTTPS; replace the example domain with yours.

To show a new catalog after faperu is updated, rebuild: `docker compose up -d --build`.

### Without Docker

```sh
deploy/bundle.sh ../faperu                       # builds dist/faperu-web
rsync -a dist/faperu-web/ user@vps:/opt/faperu-web/
# on the VPS, once:
sudo useradd --system faperu
sudo cp /opt/faperu-web/faperu-web.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now faperu-web
```

The binary has no runtime dependencies beyond the C library; the systemd unit runs it as an
unprivileged user with the file system read-only. Caddy in front gives HTTPS, as above.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `FAPERU_CATALOG` | `../../faperu/inst/catalog` | Folder with the catalog YAML files |
| `FAPERU_STATIC` | `../frontend/build` | Built front end |
| `FAPERU_ADDR` | `127.0.0.1:8080` | Address to listen on |
| `RUST_LOG` | `info,tower_http=warn` | Log level |

---

## En español

Sitio web de faperu. Muestra las diez fuentes, permite buscar entre los 3092 módulos del catálogo
sin instalar nada y escribe el código R que lee el módulo elegido. El backend está en Rust (axum)
y el frontend en SvelteKit; todo corre en un solo contenedor Docker para el VPS, detrás de Caddy
con HTTPS.

## License and authors

Code under the MIT license, see [LICENSE.md](LICENSE.md). faperu is independent and not affiliated
with INEI or MINEDU; the site never serves microdata.

Richar Andre Vilca Solorzano ([ORCID 0009-0003-2385-5263](https://orcid.org/0009-0003-2385-5263))
and Dina Maribel Yana-Yucra ([ORCID 0009-0003-6218-2735](https://orcid.org/0009-0003-6218-2735)).
