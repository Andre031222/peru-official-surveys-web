//! Static files with clean addresses.
//!
//! `/articles/fuentes` is served from `articles/fuentes.html`, a folder from
//! its `index.html`, and an old address ending in `.html` is redirected to
//! the clean one. Works for the SvelteKit app (unknown paths get its shell,
//! `200.html`) and for a pkgdown site (unknown paths get `404.html`).

use std::path::{Component, Path, PathBuf};

use axum::{
    body::Body,
    extract::{Request, State},
    http::{StatusCode, Uri, header},
    response::{IntoResponse, Redirect, Response},
};
use tower::ServiceExt;
use tower_http::services::ServeFile;

pub type Root = std::sync::Arc<PathBuf>;

/// The file a request path points to, or None. Never leaves the root.
fn resolve(root: &Path, path: &str) -> Option<PathBuf> {
    let rel = Path::new(path.trim_start_matches('/'));
    if rel.components().any(|c| !matches!(c, Component::Normal(_))) {
        return None;
    }
    let base = root.join(rel);
    let candidates = [
        base.clone(),
        base.with_extension("html"),
        base.join("index.html"),
    ];
    candidates.into_iter().find(|p| p.is_file())
}

/// Where a `.html` address should go instead: `a/b.html` -> `a/b`,
/// `a/index.html` -> `a/`.
fn clean(uri: &Uri) -> Option<String> {
    let path = uri.path();
    let stripped = path.strip_suffix(".html")?;
    let target = match stripped.strip_suffix("index") {
        Some(dir) if dir.is_empty() || dir.ends_with('/') => dir.to_owned(),
        _ => stripped.to_owned(),
    };
    let target = if target.is_empty() { "/".to_owned() } else { target };
    Some(match uri.query() {
        Some(q) => format!("{target}?{q}"),
        None => target,
    })
}

pub async fn serve(State(root): State<Root>, req: Request) -> Response {
    // 200.html and 404.html are pages of their own; keep their names.
    let p = req.uri().path();
    if !p.ends_with("/200.html")
        && !p.ends_with("/404.html")
        && let Some(to) = clean(req.uri())
    {
        return Redirect::permanent(&to).into_response();
    }
    let decoded = percent_decode(p);
    if let Some(file) = resolve(&root, &decoded) {
        return send(file, req, StatusCode::OK).await;
    }
    // Single-page app shell, or the site's own "not found" page.
    let shell = root.join("200.html");
    if shell.is_file() {
        return send(shell, req, StatusCode::OK).await;
    }
    let missing = root.join("404.html");
    if missing.is_file() {
        return send(missing, req, StatusCode::NOT_FOUND).await;
    }
    (StatusCode::NOT_FOUND, "not found").into_response()
}

async fn send(file: PathBuf, req: Request, status: StatusCode) -> Response {
    // Pages, styles and scripts are revalidated on every visit (pkgdown does
    // not hash their names, so a cached copy would hide an update); images
    // and fonts can be kept for a day.
    let revalidate = file
        .extension()
        .and_then(|e| e.to_str())
        .is_none_or(|e| matches!(e, "html" | "css" | "js" | "json" | "xml" | "txt"));
    let svc = ServeFile::new(file).precompressed_br().precompressed_gzip();
    match svc.oneshot(req).await {
        Ok(res) => {
            let mut res = res.map(Body::new);
            if res.status() == StatusCode::OK {
                *res.status_mut() = status;
            }
            let cache = if revalidate { "no-cache" } else { "public, max-age=86400" };
            res.headers_mut().insert(header::CACHE_CONTROL, cache.parse().expect("valid header"));
            res
        }
        Err(_) => StatusCode::INTERNAL_SERVER_ERROR.into_response(),
    }
}

/// `%20` and friends in a path, decoded byte by byte.
fn percent_decode(s: &str) -> String {
    let b = s.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%'
            && i + 2 < b.len()
            && let Ok(v) = u8::from_str_radix(&s[i + 1..i + 3], 16)
        {
            out.push(v);
            i += 3;
            continue;
        }
        out.push(b[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn html_addresses_become_clean() {
        let u: Uri = "/articles/fuentes.html".parse().unwrap();
        assert_eq!(clean(&u).as_deref(), Some("/articles/fuentes"));
        let u: Uri = "/reference/index.html".parse().unwrap();
        assert_eq!(clean(&u).as_deref(), Some("/reference/"));
        let u: Uri = "/index.html?q=1".parse().unwrap();
        assert_eq!(clean(&u).as_deref(), Some("/?q=1"));
        let u: Uri = "/articles/fuentes".parse().unwrap();
        assert_eq!(clean(&u), None);
    }

    #[test]
    fn paths_cannot_leave_the_root() {
        assert!(resolve(Path::new("/tmp"), "/../etc/passwd").is_none());
    }
}
