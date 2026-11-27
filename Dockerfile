# faperu web site: SvelteKit front end + Rust API, one small image.
#
#   docker build -t faperu-web .
#   docker run -p 127.0.0.1:8080:8080 faperu-web
#
# The catalog is taken from the published faperu repository at build time, so
# the site always lists what the package ships. FAPERU_REF picks the branch or tag.

ARG FAPERU_REF=main

FROM node:24-bookworm-slim AS front
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM rust:1-bookworm AS back
WORKDIR /src
COPY backend/Cargo.toml backend/Cargo.lock ./
# Build the dependencies once, so code changes rebuild in seconds.
RUN mkdir src && echo 'fn main() {}' > src/main.rs && cargo build --release && rm -rf src
COPY backend/src ./src
RUN touch src/main.rs && cargo build --release

FROM alpine/git:latest AS catalog
ARG FAPERU_REF
RUN git clone --depth 1 --branch "${FAPERU_REF}" \
      https://github.com/Andre031222/peru-official-surveys-r.git /faperu

FROM debian:bookworm-slim
RUN useradd --system --uid 10001 faperu
COPY --from=back /src/target/release/faperu-web /usr/local/bin/faperu-web
COPY --from=front /src/build /srv/site
COPY --from=catalog /faperu/inst/catalog /srv/catalog
ENV FAPERU_CATALOG=/srv/catalog \
    FAPERU_STATIC=/srv/site \
    FAPERU_ADDR=0.0.0.0:8080 \
    RUST_LOG=info,tower_http=warn
USER faperu
EXPOSE 8080
CMD ["faperu-web"]
