# Real images, console output and figures for the web site, made with faperu
# for the latest year that every ready indicator can be computed for. When
# INEI publishes a new year, run this again and rebuild the site.
#
#   FAPERU_LOCAL=<microdata folder> Rscript scripts/site_images.R
suppressPackageStartupMessages({ library(faperu); library(survey); library(ggplot2) })
options(survey.lonely.psu = "adjust", faperu.progress = FALSE, width = 92)
if (nzchar(Sys.getenv("FAPERU_LOCAL"))) fa_cache(Sys.getenv("FAPERU_LOCAL"))
img <- "frontend/static/img"
dat <- "frontend/src/lib/data"
quiet <- function(x) suppressWarnings(suppressMessages(x))
out <- function(x, file) writeLines(capture.output(x), file.path(dat, file))

# The latest year that all the surveys behind the indicators have published.
ind <- fa_indicators()
year <- min(vapply(unique(ind$survey), function(s) max(fa_years(s)), numeric(1)))
cat("Year:", year, "\n")
writeLines(as.character(year), file.path(dat, "site_year.txt"))

# Console output, exactly as R prints it.
out(print(fa_catalog("enaho", year), n = 6), "out_catalog.txt")
out(print(fa_surveys()), "out_surveys.txt")
s <- fa_read("enaho", year, "34", file = sprintf("Sumaria-%d\\.", year),
             cols = c("conglome", "vivienda", "hogar", "ubigeo", "pobreza", "factor07", "mieperho", "estrato"))
out(svymean(~I(pobreza < 3), fa_design(s, "enaho")), "out_svymean.txt")

# The seven indicators: estimate and INEI figure for this year and the one
# before, nationally and by area where the survey has it.
rows <- lapply(ind$id, function(id) {
  one <- function(y, by) {
    r <- tryCatch(quiet(fa_indicator(id, y, by = by)), error = function(e) NULL)
    if (is.null(r)) return(NULL)
    data.frame(id = id, year = y, by = by, domain = r$domain, estimate = round(100 * r$estimate, 2),
               official = round(100 * r$official, 1), cv = round(r$cv, 1), quality = r$quality,
               source = r$source)
  }
  rbind(one(year, "national"), one(year, "area"), one(year - 1, "national"))
})
tab <- do.call(rbind, rows)
jsonlite::write_json(list(year = year, rows = tab), file.path(dat, "indicators.json"),
                     pretty = TRUE, na = "null", digits = NA, auto_unbox = TRUE)
print(tab[tab$by == "national" & tab$year == year, c("id", "estimate", "official")], row.names = FALSE)

# Publication maps straight from fa_map(), with the department tables the
# dashboard draws.
maps <- list(
  list(id = "pobreza_monetaria", file = "map_poverty", pal = "YlOrRd", legend = "Personas pobres",
       title = sprintf("Pobreza monetaria, %d", year)),
  list(id = "anemia_6_35", file = "map_anaemia", pal = "RdPu", legend = "Niños con anemia",
       title = sprintf("Anemia de 6 a 35 meses, %d", year))
)
for (m in maps) {
  e <- quiet(fa_indicator(m$id, year, by = "department"))
  if (m$id == "pobreza_monetaria") {
    out(print(e, n = 8), "out_indicator.txt")
    out(summary(e), "out_quality.txt")
  }
  g <- quiet(fa_map(e, title = m$title, legend = m$legend, palette = m$pal))
  ggsave(file.path(img, paste0(m$file, ".png")), g, width = 6.5, height = 8, dpi = 170, bg = "white")
  write.csv(as.data.frame(e)[, c("domain", "name", "estimate", "ci_low", "ci_high", "cv", "quality")],
            file.path(dat, paste0(m$file, ".csv")), row.names = FALSE)
}
out(quiet(fa_indicator("desempleo", year, by = "area")), "out_unemployment.txt")

png(file.path(img, "plot_estimate.png"), 1100, 900, res = 150, bg = "transparent")
plot(quiet(fa_indicator("pobreza_monetaria", year, by = "department")), main = "")
invisible(dev.off())
cat("done\n")
