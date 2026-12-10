# Department outlines for the interactive maps of the site, as SVG paths.
# Source: INEI department boundaries (the layer fa_geometry("department")
# downloads), simplified to about 1 km.
#
#   Rscript scripts/site_map.R <ig_departamento.geojson>
suppressPackageStartupMessages(library(sf))
args <- commandArgs(TRUE)
g <- st_read(args[1], quiet = TRUE)
code <- intersect(c("ccdd", "CCDD", "iddpto", "IDDPTO"), names(g))[1]
name <- intersect(c("nombdep", "NOMBDEP", "departamen", "DEPARTAMEN"), names(g))[1]
g <- st_transform(g, 32718)
g <- st_simplify(g, dTolerance = 1200, preserveTopology = TRUE)
bb <- st_bbox(g)
W <- 600; s <- W / (bb$xmax - bb$xmin); H <- ceiling((bb$ymax - bb$ymin) * s)
ring <- function(m) {
  x <- (m[, 1] - bb$xmin) * s; y <- (bb$ymax - m[, 2]) * s
  paste0("M", paste(sprintf("%.1f,%.1f", x, y), collapse = "L"), "Z")
}
path <- function(geom) {
  polys <- if (inherits(geom, "MULTIPOLYGON")) unclass(geom) else list(unclass(geom))
  paste(unlist(lapply(polys, function(p) vapply(p, ring, ""))), collapse = "")
}
out <- lapply(seq_len(nrow(g)), function(i) list(code = sprintf("%02d", as.integer(g[[code]][i])), name = g[[name]][i], d = path(st_geometry(g)[[i]])))
jsonlite::write_json(list(width = W, height = H, departments = out), "frontend/src/lib/data/peru_departments.json", auto_unbox = TRUE)
cat("departments:", nrow(g), " size:", file.size("frontend/src/lib/data/peru_departments.json"), "bytes\n")
