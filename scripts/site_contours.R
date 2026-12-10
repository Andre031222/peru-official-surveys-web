# Contour lines of the southern Andes (Cusco to Lake Titicaca) for the
# background of the site. Elevation: SRTM 30 arc-seconds from geodata
# (elevation_30s("PER")), the same layer as the maps of the paper.
#
#   Rscript scripts/site_contours.R <PER_elv_msk.tif>
suppressPackageStartupMessages({ library(terra); library(sf) })
r <- rast(commandArgs(TRUE)[1])
r <- crop(r, ext(-72.6, -69.0, -16.4, -13.2))
r <- aggregate(r, 3, mean, na.rm = TRUE)
r <- focal(r, w = 3, fun = mean, na.rm = TRUE)
lines <- st_as_sf(as.contour(r, levels = seq(1000, 5800, by = 300)))
lines <- st_simplify(st_transform(lines, 32719), dTolerance = 350)
bb <- st_bbox(lines); W <- 1200; s <- W / (bb$xmax - bb$xmin); H <- round((bb$ymax - bb$ymin) * s)
d <- unlist(lapply(st_geometry(lines), function(g) {
  parts <- if (inherits(g, "MULTILINESTRING")) unclass(g) else list(unclass(g))
  vapply(parts, function(m) {
    if (nrow(m) < 6) return("")
    paste0("M", paste(sprintf("%.0f,%.0f", (m[, 1] - bb$xmin) * s, (bb$ymax - m[, 2]) * s), collapse = "L"))
  }, "")
}))
svg <- sprintf('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" fill="none" stroke="currentColor" stroke-width="1"><path d="%s"/></svg>', W, H, paste(d[nzchar(d)], collapse = ""))
writeLines(svg, "frontend/src/lib/assets/contours.svg")
cat("contours:", nrow(lines), "levels, ", file.size("frontend/src/lib/assets/contours.svg"), "bytes\n")
