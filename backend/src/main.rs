//! Web site of faperu: the JSON API under /api and the built front end.
//!
//! Settings come from the environment:
//!   FAPERU_CATALOG  folder with the catalog YAML files (inst/catalog of faperu)
//!   FAPERU_STATIC   folder with the built front end
//!   FAPERU_ADDR     address to listen on, 127.0.0.1:8080 by default

mod api;
mod catalog;
mod search;
mod snippet;

use std::{env, path::PathBuf};

use anyhow::Result;
use axum::{
    Router,
    http::{HeaderValue, header},
};
use tower_http::{
    compression::CompressionLayer,
    services::{ServeDir, ServeFile},
    set_header::SetResponseHeaderLayer,
    trace::TraceLayer,
};

fn setting(key: &str, default: &str) -> String {
    env::var(key).unwrap_or_else(|_| default.to_owned())
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(setting("RUST_LOG", "info,tower_http=warn"))
        .init();

    let catalog_dir = PathBuf::from(setting("FAPERU_CATALOG", "../../faperu/inst/catalog"));
    let static_dir = PathBuf::from(setting("FAPERU_STATIC", "../frontend/build/faperu"));
    let addr = setting("FAPERU_ADDR", "127.0.0.1:8080");

    let catalog = catalog::Catalog::load(&catalog_dir)?;
    let index = search::Index::build(&catalog);
    tracing::info!(
        sources = catalog.surveys.len(),
        modules = index.entries.len(),
        "catalog loaded from {}",
        catalog_dir.display()
    );
    let state: api::Shared = Box::leak(Box::new(api::AppState { catalog, index }));

    // The front end is a single-page app: unknown paths get its shell, 200.html.
    let site = ServeDir::new(&static_dir)
        .precompressed_br()
        .precompressed_gzip()
        .fallback(ServeFile::new(static_dir.join("200.html")));

    let app = Router::new()
        .nest("/api", api::routes().with_state(state))
        .fallback_service(site)
        .layer(CompressionLayer::new())
        .layer(SetResponseHeaderLayer::overriding(
            header::X_CONTENT_TYPE_OPTIONS,
            HeaderValue::from_static("nosniff"),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::REFERRER_POLICY,
            HeaderValue::from_static("strict-origin-when-cross-origin"),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::X_FRAME_OPTIONS,
            HeaderValue::from_static("DENY"),
        ))
        .layer(TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind(&addr).await?;
    tracing::info!("listening on http://{addr}");
    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await?;
    Ok(())
}
