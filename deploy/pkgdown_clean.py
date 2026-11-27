#!/usr/bin/env python3
"""Tidy a built pkgdown site for the Rust server.

  python3 deploy/pkgdown_clean.py path/to/docs

* Internal links lose their ".html": articles/fuentes.html -> articles/fuentes,
  and index.html -> the folder itself. The Rust server finds the file again
  and redirects any old ".html" address, so nothing breaks.
* Every author is shown simply as an author. pkgdown prints the CRAN roles
  ("Autor-a, mantenedor-a"); on the site all authors have the same standing.
"""
import re
import sys
from pathlib import Path

HREF = re.compile(r'href="(?![a-z]+:|//|#)([^"]*?)\.html(#[^"]*)?"')


def clean_href(m: re.Match) -> str:
    path, frag = m.group(1), m.group(2) or ""
    if path == "index" or path.endswith("/index"):
        path = path[: -len("index")] or "./"
    return f'href="{path}{frag}"'


def main(root: Path) -> None:
    pages = sorted(root.rglob("*.html"))
    for page in pages:
        text = page.read_text(encoding="utf-8")
        new = HREF.sub(clean_href, text)
        new = new.replace("Autor-a, mantenedor-a", "Autor").replace("Autor-a", "Autor")
        new = new.replace("Author, maintainer", "Author")
        if new != text:
            page.write_text(new, encoding="utf-8")
    print(f"{len(pages)} pages tidied in {root}")


if __name__ == "__main__":
    main(Path(sys.argv[1] if len(sys.argv) > 1 else "docs"))
