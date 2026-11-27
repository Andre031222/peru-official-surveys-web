# The function reference and the news for the web site, straight from the
# installed package: the same text as ?fa_read in R, grouped as in
# _pkgdown.yml. Run after installing the version to publish:
#
#   Rscript scripts/site_reference.R ../faperu
suppressPackageStartupMessages({ library(jsonlite); library(yaml) })
args <- commandArgs(trailingOnly = TRUE)
pkg_dir <- if (length(args)) args[1] else "../faperu"
out <- "frontend/src/lib/data"

db <- tools::Rd_db("faperu")
version <- as.character(utils::packageVersion("faperu"))
field <- function(rd, tag) {
  x <- Filter(function(e) identical(attr(e, "Rd_tag"), tag), rd)
  if (length(x)) trimws(paste(unlist(x[[1]]), collapse = "")) else ""
}
html_of <- function(rd) {
  f <- tempfile(fileext = ".html")
  tools::Rd2HTML(rd, out = f, fragment = TRUE, no_links = TRUE, stages = c("build", "install", "render"))
  h <- paste(readLines(f, warn = FALSE, encoding = "UTF-8"), collapse = "\n")
  # The page shows the title and the name itself.
  h <- sub("^\\s*<h2[^>]*>.*?</h2>", "", h, perl = TRUE)
  h <- sub("<h3>Title</h3>\\s*<p>.*?</p>", "", h, perl = TRUE)
  h <- sub("<h3>Name</h3>\\s*[^<]*", "", h, perl = TRUE)
  trimws(h)
}
topics <- lapply(names(db), function(f) {
  rd <- db[[f]]
  list(
    name = field(rd, "\\name"),
    title = gsub("\\s+", " ", field(rd, "\\title")),
    aliases = I(unname(unlist(lapply(Filter(function(e) identical(attr(e, "Rd_tag"), "\\alias"), rd), function(a) trimws(paste(unlist(a), collapse = "")))))),
    html = html_of(rd)
  )
})
names(topics) <- vapply(topics, `[[`, "", "name")

# Groups and their order, as in the documentation site.
ref <- yaml::read_yaml(file.path(pkg_dir, "_pkgdown.yml"))$reference
groups <- lapply(ref, function(g) list(title = g$title, desc = if (is.null(g$desc)) "" else g$desc,
                                        topics = I(intersect(unlist(g$contents), names(topics)))))
missing <- setdiff(names(topics), unlist(lapply(groups, `[[`, "topics")))
if (length(missing)) stop("Topics not in _pkgdown.yml: ", paste(missing, collapse = ", "))

write_json(list(version = version, groups = groups, topics = topics),
           file.path(out, "reference.json"), auto_unbox = TRUE, pretty = FALSE)

# News: one entry per version, from NEWS.md.
news <- readLines(file.path(pkg_dir, "NEWS.md"), encoding = "UTF-8")
starts <- grep("^# ", news)
entries <- lapply(seq_along(starts), function(i) {
  end <- if (i < length(starts)) starts[i + 1] - 1 else length(news)
  body <- paste(news[(starts[i] + 1):end], collapse = "\n")
  list(version = sub("^# faperu\\s*", "", news[starts[i]]),
       html = commonmark::markdown_html(body, extensions = TRUE))
})
write_json(entries, file.path(out, "news.json"), auto_unbox = TRUE, pretty = FALSE)
cat(length(topics), "topics,", length(groups), "groups,", length(entries), "versions\n")
