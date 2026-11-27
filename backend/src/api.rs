//! JSON API. Every answer comes from the catalog held in memory.

use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::get,
};
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::{
    catalog::{Catalog, Design, Survey},
    search::{self, Index},
    snippet,
};

pub struct AppState {
    pub catalog: Catalog,
    pub index: Index,
}

/// Built once at start-up and kept for the life of the process.
pub type Shared = &'static AppState;

pub fn routes() -> Router<Shared> {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/stats", get(stats))
        .route("/surveys", get(surveys))
        .route("/surveys/{id}", get(survey))
        .route("/modules", get(modules))
        .route("/snippet", get(code))
}

fn not_found(msg: String) -> Response {
    (StatusCode::NOT_FOUND, Json(json!({ "error": msg }))).into_response()
}

#[derive(Serialize)]
struct Summary<'a> {
    id: &'a str,
    acronym: &'a str,
    name: &'a str,
    agency: &'a str,
    kind: &'a str,
    from: Option<i32>,
    to: Option<i32>,
    years: usize,
    modules: usize,
    formats: &'a [String],
    design: bool,
    unit: &'a str,
}

fn summary(s: &Survey) -> Summary<'_> {
    Summary {
        id: &s.id,
        acronym: &s.siglas,
        name: &s.nombre,
        agency: &s.organismo,
        kind: &s.tipo,
        from: s.anios.first().copied(),
        to: s.anios.last().copied(),
        years: s.anios.len(),
        modules: s.modulos.len(),
        formats: &s.formatos,
        design: s.has_design(),
        unit: &s.unidad,
    }
}

async fn stats(State(st): State<Shared>) -> Json<serde_json::Value> {
    let c = &st.catalog;
    Json(json!({
        "sources": c.surveys.len(),
        "surveys": c.surveys.iter().filter(|s| s.tipo != "censo").count(),
        "years": c.surveys.iter().map(|s| s.anios.len()).sum::<usize>(),
        "modules": st.index.entries.len(),
        "verified_modules": st.index.entries.iter().filter(|e| e.verified).count(),
        "documents": c.surveys.iter().map(|s| s.documentos.len()).sum::<usize>(),
        "first_year": c.surveys.iter().filter_map(|s| s.anios.first()).min(),
        "last_year": c.surveys.iter().filter_map(|s| s.anios.last()).max(),
    }))
}

async fn surveys(State(st): State<Shared>) -> Json<Vec<Summary<'static>>> {
    Json(st.catalog.surveys.iter().map(summary).collect())
}

#[derive(Serialize)]
struct Detail<'a> {
    #[serde(flatten)]
    summary: Summary<'a>,
    source: &'a str,
    status: &'a str,
    ubigeo: &'a str,
    year_list: &'a [i32],
    design_detail: &'a Design,
    modules_by_year: Vec<(i32, usize)>,
    documents: usize,
}

async fn survey(State(st): State<Shared>, Path(id): Path<String>) -> Response {
    let Some(s) = st.catalog.get(&id) else {
        return not_found(format!("Unknown survey \"{id}\"."));
    };
    let mut by_year: Vec<(i32, usize)> = Vec::new();
    for m in &s.modulos {
        match by_year.iter_mut().find(|(y, _)| *y == m.anio) {
            Some((_, n)) => *n += 1,
            None => by_year.push((m.anio, 1)),
        }
    }
    by_year.sort_by_key(|y| std::cmp::Reverse(y.0));
    Json(Detail {
        summary: summary(s),
        source: &s.fuente,
        status: &s.estado,
        ubigeo: &s.ubigeo,
        year_list: &s.anios,
        design_detail: &s.diseno,
        modules_by_year: by_year,
        documents: s.documentos.len(),
    })
    .into_response()
}

#[derive(Deserialize)]
struct ModuleQuery {
    #[serde(default)]
    q: String,
    survey: Option<String>,
    year: Option<i32>,
    format: Option<String>,
    limit: Option<usize>,
    offset: Option<usize>,
}

async fn modules(
    State(st): State<Shared>,
    Query(p): Query<ModuleQuery>,
) -> Json<serde_json::Value> {
    let query = search::Query {
        text: &p.q,
        survey: p.survey.as_deref().filter(|s| !s.is_empty()),
        year: p.year,
        format: p.format.as_deref().filter(|s| !s.is_empty()),
    };
    let limit = p.limit.unwrap_or(50).min(500);
    let offset = p.offset.unwrap_or(0);
    let (hits, total) = st.index.search(&query, limit, offset);
    Json(json!({ "total": total, "limit": limit, "offset": offset, "items": hits }))
}

async fn code(State(st): State<Shared>, Query(req): Query<snippet::Request>) -> Response {
    match snippet::build(&st.catalog, &req) {
        Ok(s) => Json(s).into_response(),
        Err(e) => not_found(e),
    }
}
