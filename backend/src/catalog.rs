//! The faperu catalog: one YAML per source, read once at start-up.
//!
//! The YAML files are the same ones the R package ships in `inst/catalog/`,
//! so the site always shows exactly what `fa_catalog()` would list.

use std::{collections::BTreeMap, fs, path::Path};

use anyhow::{Context, Result};
use serde::{Deserialize, Deserializer, Serialize};
use serde_yaml_ng::Value;

/// Order in which the sources are shown, the same as `fa_surveys()`.
pub const ORDER: [&str; 10] = [
    "enaho", "endes", "ena", "epen", "enapres", "enut", "enares", "eea", "escale", "cpv2017",
];

#[derive(Debug, Clone, Deserialize)]
pub struct Survey {
    pub id: String,
    pub siglas: String,
    pub nombre: String,
    pub organismo: String,
    pub tipo: String,
    pub fuente: String,
    #[serde(default)]
    pub formatos: Vec<String>,
    #[serde(default)]
    pub anios: Vec<i32>,
    #[serde(default, deserialize_with = "text")]
    pub unidad: String,
    #[serde(default, deserialize_with = "text")]
    pub ubigeo: String,
    #[serde(default)]
    pub diseno: Design,
    #[serde(default, deserialize_with = "text")]
    pub estado: String,
    #[serde(default)]
    pub modulos: Vec<Module>,
    #[serde(default)]
    pub documentos: Vec<Value>,
}

#[derive(Debug, Clone, Default, Deserialize, Serialize)]
pub struct Design {
    #[serde(default)]
    pub peso: Vec<String>,
    #[serde(default)]
    pub estrato: Vec<String>,
    #[serde(default)]
    pub conglomerado: Vec<String>,
    #[serde(default)]
    pub verificado: bool,
    #[serde(default, deserialize_with = "text")]
    pub nota: String,
    #[serde(default, deserialize_with = "texts")]
    pub documento: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Module {
    pub anio: i32,
    #[serde(default, deserialize_with = "text")]
    pub periodo: String,
    #[serde(default, deserialize_with = "text")]
    pub serie: String,
    #[serde(deserialize_with = "text")]
    pub codigo: String,
    #[serde(default, deserialize_with = "text")]
    pub nombre: String,
    #[serde(default, deserialize_with = "files")]
    pub archivos: BTreeMap<String, String>,
    #[serde(default)]
    pub local: Option<Local>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Local {
    #[serde(default)]
    pub bytes: Option<f64>,
    #[serde(default, deserialize_with = "text")]
    pub sha256: String,
}

/// Every source of the catalog, in the order of `ORDER`.
pub struct Catalog {
    pub surveys: Vec<Survey>,
}

impl Catalog {
    pub fn load(dir: &Path) -> Result<Self> {
        let mut surveys = Vec::with_capacity(ORDER.len());
        for id in ORDER {
            let path = dir.join(format!("{id}.yaml"));
            let raw = fs::read_to_string(&path)
                .with_context(|| format!("cannot read {}", path.display()))?;
            let mut s: Survey = serde_yaml_ng::from_str(&raw)
                .with_context(|| format!("cannot parse {}", path.display()))?;
            s.anios.sort_unstable();
            surveys.push(s);
        }
        Ok(Self { surveys })
    }

    pub fn get(&self, id: &str) -> Option<&Survey> {
        let id = id.to_ascii_lowercase();
        self.surveys.iter().find(|s| s.id == id)
    }
}

impl Survey {
    /// Sample surveys have a design; the two censuses do not.
    pub fn has_design(&self) -> bool {
        self.tipo != "censo" && self.diseno.verificado && !self.diseno.peso.is_empty()
    }
}

// YAML written by hand mixes quoted and bare values ("125" and 125, a string
// or a list of strings). These helpers read any scalar as text.

fn scalar(v: &Value) -> String {
    match v {
        Value::String(s) => s.clone(),
        Value::Number(n) => n.to_string(),
        Value::Bool(b) => b.to_string(),
        _ => String::new(),
    }
}

fn text<'de, D: Deserializer<'de>>(d: D) -> Result<String, D::Error> {
    Ok(scalar(&Value::deserialize(d)?))
}

fn texts<'de, D: Deserializer<'de>>(d: D) -> Result<Vec<String>, D::Error> {
    Ok(match Value::deserialize(d)? {
        Value::Sequence(v) => v.iter().map(scalar).collect(),
        Value::Null => Vec::new(),
        other => vec![scalar(&other)],
    })
}

fn files<'de, D: Deserializer<'de>>(d: D) -> Result<BTreeMap<String, String>, D::Error> {
    Ok(match Value::deserialize(d)? {
        Value::Mapping(m) => m.iter().map(|(k, v)| (scalar(k), scalar(v))).collect(),
        _ => BTreeMap::new(),
    })
}
