//! Module search: every module of every source in one flat index.
//!
//! People type "pobreza", "Pobreza" or "pobreza sumaria" and expect the same
//! thing, so text is compared without case or accents, and every word typed
//! has to appear somewhere in the module (its name, code, survey or year).

use serde::Serialize;

use crate::catalog::Catalog;

#[derive(Debug, Clone, Serialize)]
pub struct Entry {
    pub survey: String,
    pub acronym: String,
    pub year: i32,
    pub series: String,
    pub period: String,
    pub module: String,
    pub name: String,
    pub formats: Vec<String>,
    /// SHA-256 recorded in the catalog after a verified download, if any.
    pub verified: bool,
    pub megabytes: Option<f64>,
    #[serde(skip)]
    haystack: String,
}

pub struct Index {
    pub entries: Vec<Entry>,
}

#[derive(Debug, Default)]
pub struct Query<'a> {
    pub text: &'a str,
    pub survey: Option<&'a str>,
    pub year: Option<i32>,
    pub format: Option<&'a str>,
}

impl Index {
    pub fn build(cat: &Catalog) -> Self {
        let mut entries = Vec::new();
        for s in &cat.surveys {
            for m in &s.modulos {
                let formats: Vec<String> = m.archivos.keys().cloned().collect();
                let haystack = fold(&format!(
                    "{} {} {} {} {} {} {} {}",
                    s.id, s.siglas, s.nombre, m.anio, m.serie, m.periodo, m.codigo, m.nombre
                ));
                entries.push(Entry {
                    survey: s.id.clone(),
                    acronym: s.siglas.clone(),
                    year: m.anio,
                    series: m.serie.clone(),
                    period: m.periodo.clone(),
                    module: m.codigo.clone(),
                    name: m.nombre.clone(),
                    formats,
                    verified: m.local.as_ref().is_some_and(|l| !l.sha256.is_empty()),
                    megabytes: m
                        .local
                        .as_ref()
                        .and_then(|l| l.bytes)
                        .map(|b| (b / 1e5).round() / 10.0),
                    haystack,
                });
            }
        }
        // Newest first, then the catalog order of the sources.
        entries.sort_by_key(|e| std::cmp::Reverse(e.year));
        Self { entries }
    }

    /// Matching entries, newest first, and how many there are in total.
    pub fn search(&self, q: &Query, limit: usize, offset: usize) -> (Vec<&Entry>, usize) {
        let words: Vec<String> = fold(q.text).split_whitespace().map(str::to_owned).collect();
        let format = q.format.map(str::to_ascii_uppercase);
        let hits: Vec<&Entry> = self
            .entries
            .iter()
            .filter(|e| q.survey.is_none_or(|s| e.survey.eq_ignore_ascii_case(s)))
            .filter(|e| q.year.is_none_or(|y| e.year == y))
            .filter(|e| {
                format
                    .as_ref()
                    .is_none_or(|f| e.formats.iter().any(|x| x == f))
            })
            .filter(|e| words.iter().all(|w| e.haystack.contains(w.as_str())))
            .collect();
        let total = hits.len();
        (hits.into_iter().skip(offset).take(limit).collect(), total)
    }
}

/// Lower case without accents: "Características" and "caracteristicas" match.
pub fn fold(s: &str) -> String {
    s.chars()
        .flat_map(char::to_lowercase)
        .map(|c| match c {
            'á' | 'à' | 'ä' | 'â' => 'a',
            'é' | 'è' | 'ë' | 'ê' => 'e',
            'í' | 'ì' | 'ï' | 'î' => 'i',
            'ó' | 'ò' | 'ö' | 'ô' => 'o',
            'ú' | 'ù' | 'ü' | 'û' => 'u',
            'ñ' => 'n',
            c => c,
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::fold;

    #[test]
    fn folds_case_and_accents() {
        assert_eq!(fold("Características ÑAÑA"), "caracteristicas nana");
    }
}
