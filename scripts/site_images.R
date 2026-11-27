# Real images and console output for the web site, made with faperu.analysis.
# Run from the root of this repository: Rscript scripts/site_images.R
suppressPackageStartupMessages({ library(faperu); library(faperu.analysis); library(ggplot2) })
options(survey.lonely.psu = "adjust", faperu.progress = FALSE, width = 92)
if (nzchar(Sys.getenv("FAPERU_LOCAL"))) fa_cache(Sys.getenv("FAPERU_LOCAL"))
img <- "frontend/static/img"
dat <- "frontend/src/lib/data"

# Console output, exactly as R prints it.
writeLines(capture.output(print(fa_catalog("enaho", 2024), n = 6)), file.path(dat, "out_catalog.txt"))
writeLines(capture.output(print(fa_surveys())), file.path(dat, "out_surveys.txt"))

maps <- list(
  list(id = "pobreza_monetaria", file = "map_poverty", pal = c("#e8f0f8", "#0f426f")),
  list(id = "anemia_6_35", file = "map_anaemia", pal = c("#e3f5f6", "#0b6e7c"))
)
for (m in maps) {
  e <- suppressWarnings(suppressMessages(fpa_indicator(m$id, 2024, by = "department")))
  if (m$id == "pobreza_monetaria") writeLines(capture.output(print(e, n = 8)), file.path(dat, "out_indicator.txt"))
  g <- suppressWarnings(fpa_map(e, title = NULL))
  g <- g + scale_fill_gradient(low = m$pal[1], high = m$pal[2], labels = function(v) paste0(round(100 * v), "%"),
                               name = NULL) +
    theme_void(base_family = "sans") +
    theme(legend.position = c(0.12, 0.2), legend.key.height = unit(14, "pt"),
          legend.text = element_text(size = 9, colour = "#52525b"),
          plot.background = element_rect(fill = NA, colour = NA),
          panel.background = element_rect(fill = NA, colour = NA))
  ggsave(file.path(img, paste0(m$file, ".png")), g, width = 4.2, height = 6, dpi = 200, bg = "transparent")
  write.csv(as.data.frame(e)[, c("domain", "name", "estimate", "ci_low", "ci_high", "cv", "quality")],
            file.path(dat, paste0(m$file, ".csv")), row.names = FALSE)
}

png(file.path(img, "plot_estimate.png"), 1100, 900, res = 150, bg = "transparent")
e <- suppressWarnings(suppressMessages(fpa_indicator("pobreza_monetaria", 2024, by = "department")))
plot(e, main = "")
dev.off()
cat("done\n")
