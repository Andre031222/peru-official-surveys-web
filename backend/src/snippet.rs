//! R code for a module, ready to paste.
//!
//! The code only names `series` and `period` when the module code alone is
//! ambiguous in that year, the same rule `fa_read()` applies before it
//! downloads anything.

use serde::{Deserialize, Serialize};

use crate::catalog::{Catalog, Survey};

pub const INSTALL: &str = "install.packages(\"faperu\", repos = c(\"https://faperu.ftorres.org/r\", \"https://cloud.r-project.org\"))";

#[derive(Debug, Deserialize)]
pub struct Request {
    pub survey: String,
    pub year: Option<i32>,
    pub module: Option<String>,
    pub series: Option<String>,
    pub period: Option<String>,
    /// Comma-separated variable names for `cols`.
    pub cols: Option<String>,
    pub format: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct Snippet {
    pub code: String,
    pub note: Option<String>,
}

pub fn build(cat: &Catalog, req: &Request) -> Result<Snippet, String> {
    let s = cat
        .get(&req.survey)
        .ok_or_else(|| format!("Unknown survey \"{}\".", req.survey))?;
    if s.id == "cpv2017" {
        return Ok(census());
    }
    let year = req
        .year
        .unwrap_or_else(|| s.anios.last().copied().unwrap_or(2024));
    let Some(module) = req.module.as_deref().filter(|m| !m.is_empty()) else {
        return Ok(overview(s, year));
    };

    let same: Vec<_> = s
        .modulos
        .iter()
        .filter(|m| m.anio == year && (m.codigo == module || m.nombre == module))
        .collect();
    if same.is_empty() {
        return Err(format!("{} {year} has no module \"{module}\".", s.siglas));
    }
    let picked: Vec<_> = same
        .iter()
        .filter(|m| req.series.as_deref().is_none_or(|x| m.serie == x))
        .filter(|m| req.period.as_deref().is_none_or(|x| m.periodo == x))
        .collect();
    // Without a choice, the annual file is what most people want (EPEN has
    // quarterly, city and annual files under the same code).
    let m = picked
        .iter()
        .find(|m| m.periodo.to_lowercase().contains("anual"))
        .or_else(|| picked.first())
        .map_or(same[0], |m| **m);

    let mut args = vec![q(&s.id), year.to_string(), q(module)];
    if same.iter().any(|o| o.serie != m.serie) {
        args.push(format!("series = {}", q(&m.serie)));
    }
    if same
        .iter()
        .filter(|o| o.serie == m.serie)
        .any(|o| o.periodo != m.periodo)
    {
        args.push(format!(
            "period = {}",
            q(&format!("^{}$", regex_escape(&m.periodo)))
        ));
    }
    if let Some(f) = req
        .format
        .as_deref()
        .filter(|f| !f.is_empty() && *f != "auto")
    {
        args.push(format!("format = {}", q(&f.to_ascii_uppercase())));
    }
    let base = args.join(", ");

    let cols: Vec<String> = req
        .cols
        .as_deref()
        .unwrap_or("")
        .split([',', ' ', ';'])
        .map(str::trim)
        .filter(|c| !c.is_empty())
        .map(q)
        .collect();

    let mut code = format!(
        "# {INSTALL}\nlibrary(faperu)\n\n# {} {year}: {}\n",
        s.siglas,
        m.nombre.trim()
    );
    code.push_str(&format!(
        "# Names and labels, reading only the header\nfa_variables({base})\n\n"
    ));
    if cols.is_empty() {
        code.push_str(&format!("x <- fa_read({base})\n"));
    } else {
        code.push_str(&format!(
            "x <- fa_read({base},\n             cols = c({}))\n",
            cols.join(", ")
        ));
    }
    let note = if s.has_design() {
        let weights: Vec<&str> = s
            .diseno
            .peso
            .iter()
            .map(String::as_str)
            .filter(|w| !w.starts_with("re:"))
            .collect();
        code.push_str(&format!(
            "\n# Survey design (weight {}), ready for the survey package\nd <- fa_design(x, {})\n\
             # Only one territory? Give it to the design, do not filter the rows first:\n\
             # d <- fa_design(x, {}, territory = \"Puno\")   # or \"21\", \"2101\", \"210101\"\n",
            weights.join(" or "),
            q(&s.id),
            q(&s.id)
        ));
        "If fa_read() says the module has several data files, add file = \"part of its name\"."
            .to_owned()
    } else {
        format!("{} is a census: there is no sampling design.", s.siglas)
    };
    Ok(Snippet {
        code,
        note: Some(note),
    })
}

fn overview(s: &Survey, year: i32) -> Snippet {
    Snippet {
        code: format!(
            "# {INSTALL}\nlibrary(faperu)\n\nfa_years({id})\nfa_catalog({id}, {year})\n",
            id = q(&s.id)
        ),
        note: Some("Pick a module to get the code that reads it.".to_owned()),
    }
}

fn census() -> Snippet {
    Snippet {
        code: format!(
            "# {INSTALL}\n# install.packages(\"redatamx\")\nlibrary(faperu)\n\n\
             fa_redatam()                                   # variables of every entity\n\
             fa_redatam(\"freq PERSONA.C5P2\")                # people by sex\n\
             fa_redatam(\"freq DEPARTAM.CCDD by PERSONA.C5P2\")\n"
        ),
        note: Some(
            "The 2017 Census is queried in REDATAM: 678 MB the first time, then cached.".to_owned(),
        ),
    }
}

/// An R string literal.
fn q(s: &str) -> String {
    format!("\"{}\"", s.replace('\\', "\\\\").replace('"', "\\\""))
}

fn regex_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        if "\\.^$|?*+()[]{}".contains(c) {
            // Doubled once more by q(): R needs "\\(" to match a parenthesis.
            out.push('\\');
        }
        out.push(c);
    }
    out
}
