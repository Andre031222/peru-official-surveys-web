# Real images and console output for the web site, made with faperu.
# Run from the root of this repository: Rscript scripts/site_images.R
suppressPackageStartupMessages({ library(faperu); library(ggplot2) })
options(survey.lonely.psu = "adjust", faperu.progress = FALSE, width = 92)
if (nzchar(Sys.getenv("FAPERU_LOCAL"))) fa_cache(Sys.getenv("FAPERU_LOCAL"))
img <- "frontend/static/img"
dat <- "frontend/src/lib/data"

# Console output, exactly as R prints it.
writeLines(capture.output(print(fa_catalog("enaho", 2024), n = 6)), file.path(dat, "out_catalog.txt"))
writeLines(capture.output(print(fa_surveys())), file.path(dat, "out_surveys.txt"))

# Publication maps straight from fa_map(): projection, classes, names,
# north arrow, scale bar, neighbours and locator inset.
maps <- list(
  list(id = "pobreza_monetaria", file = "map_poverty", pal = "YlOrRd", legend = "Personas pobres",
       title = "Pobreza monetaria, 2024"),
  list(id = "anemia_6_35", file = "map_anaemia", pal = "RdPu", legend = "Ni\u00f1os con anemia",
       title = "Anemia de 6 a 35 meses, 2024")
)
for (m in maps) {
  e <- suppressWarnings(suppressMessages(fa_indicator(m$id, 2024, by = "department")))
  if (m$id == "pobreza_monetaria") writeLines(capture.output(print(e, n = 8)), file.path(dat, "out_indicator.txt"))
  g <- suppressWarnings(fa_map(e, title = m$title, legend = m$legend, palette = m$pal))
  ggsave(file.path(img, paste0(m$file, ".png")), g, width = 6.5, height = 8, dpi = 170, bg = "white")
  write.csv(as.data.frame(e)[, c("domain", "name", "estimate", "ci_low", "ci_high", "cv", "quality")],
            file.path(dat, paste0(m$file, ".csv")), row.names = FALSE)
}

png(file.path(img, "plot_estimate.png"), 1100, 900, res = 150, bg = "transparent")
e <- suppressWarnings(suppressMessages(fa_indicator("pobreza_monetaria", 2024, by = "department")))
plot(e, main = "")
dev.off()
cat("done\n")
