# The ENA example for the web site: fertiliser use among agricultural
# producers (ENA) next to rural household income (ENAHO), by department, for
# the latest year published in both surveys. The two surveys sample
# different people, so they are joined by
# department, never row by row.
#
#   FAPERU_LOCAL=<microdata folder> Rscript scripts/ena_example.R
#
# Writes the console output, the chart, the map and the joined table (JSON)
# into frontend/src/lib/data and frontend/static/img.

suppressPackageStartupMessages({ library(faperu); library(survey); library(ggplot2) })
options(survey.lonely.psu = "adjust", width = 100)
if (nzchar(Sys.getenv("FAPERU_LOCAL"))) fa_cache(Sys.getenv("FAPERU_LOCAL"))
out_data <- "frontend/src/lib/data"
out_img <- "frontend/static/img"
keep <- function(x, file) writeLines(capture.output(x), file.path(out_data, file))

# Always the latest year that both surveys have published.
year <- max(intersect(fa_years("ena"), fa_years("enaho")))
cat("Year:", year, "\n")
writeLines(as.character(year), file.path(out_data, "ena_year.txt"))
# Module codes change every year; the name does not.
cat_ena <- fa_catalog("ena", year)
costs <- cat_ena$module[grepl("COSTOS DE PRODUCCI.N DE LOS CULTIVOS", cat_ena$name)][1]

# 1. ENA: one row per crop; a producer uses fertilisers when any of
#    their harvested crops got them (P238 = 1).
crops <- fa_read("ena", year, costs,
                 cols = c("CCDD", "CCPP", "CCDI", "NSEGM", "ID_PROD", "UA",
                          "ESTRATO", "FACTOR_PRODUCTOR", "P238"))
key <- paste(crops$nsegm, crops$id_prod, crops$ua)
producers <- crops[!duplicated(key), setdiff(names(crops), "p238")]
producers$fertiliser <- as.numeric(tapply(crops$p238 %in% 1, key, any)[paste(producers$nsegm, producers$id_prod, producers$ua)])
ena <- fa_design(producers, "ena")
fert <- fa_estimate(ena, "fertiliser", type = "prop", by = "department")
keep(fert, "out_ena_fertiliser.txt")

# 2. ENAHO: monthly income per person of rural households (strata 6-8).
s <- fa_read("enaho", year, "34", file = sprintf("Sumaria-%d\\.", year),
             cols = c("conglome", "vivienda", "hogar", "ubigeo", "estrato",
                      "factor07", "mieperho", "inghog2d"))
s$facpob <- s$factor07 * s$mieperho
s$income <- s$inghog2d / (12 * s$mieperho)
s$rural <- as.numeric(s$estrato) >= 6
enaho <- fa_design(s, "enaho", weight = "facpob")
income <- fa_estimate(enaho[enaho$variables$rural, ], "income", type = "mean", by = "department")
keep(income, "out_enaho_income.txt")

# 3. Join by department and look at both together.
both <- fa_link(fertiliser = fert, income = income)
keep(both, "out_ena_link.txt")
r <- cor(both$estimate_fertiliser, both$estimate_income)
cat(sprintf("Correlation across %d departments: %.2f\n", nrow(both), r))
writeLines(sprintf("%.2f", r), file.path(out_data, "ena_correlation.txt"))

tab <- data.frame(code = both$department, name = both$name,
                  fertiliser = round(both$estimate_fertiliser, 4),
                  fertiliser_quality = both$quality_fertiliser,
                  income = round(both$estimate_income, 1),
                  income_quality = both$quality_income)
jsonlite::write_json(tab, file.path(out_data, "ena_link.json"), pretty = TRUE)

# 4. Chart and map, for the light and the dark theme alike.
g <- ggplot(tab, aes(income, 100 * fertiliser)) +
  geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = "#94a3b8", linewidth = 0.6) +
  geom_point(colour = "#0e7c86", size = 2.6) +
  geom_text(aes(label = name), size = 2.8, vjust = -0.9, colour = "#334155", check_overlap = TRUE) +
  labs(x = sprintf("Ingreso rural por persona al mes (S/, ENAHO %d)", year),
       y = sprintf("Productores que usan fertilizantes (%%, ENA %d)", year)) +
  scale_x_continuous(expand = expansion(mult = c(0.05, 0.14))) +
  theme_minimal(base_size = 11) +
  theme(panel.grid.minor = element_blank(),
        plot.background = element_rect(fill = "white", colour = NA))
ggsave(file.path(out_img, "ena_scatter.png"), g, width = 7.5, height = 5, dpi = 160)

m <- fa_map(fert, title = sprintf("Uso de fertilizantes, %d", year), legend = "Productores",
            palette = "Greens")
ggsave(file.path(out_img, "map_fertiliser.png"), m, width = 6.5, height = 8, dpi = 170, bg = "white")
cat("Listo\n")
