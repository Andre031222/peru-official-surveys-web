"""Writes frontend/src/lib/data/series.json, the yearly series of every ready
indicator next to the figure INEI published, from the results of the paper
(faperu-papers/P1_CompStat/results/series.csv, made by scripts/series.R there).

    python3 scripts/site_series.py
"""
import csv, json, pathlib

here = pathlib.Path(__file__).resolve().parent
src = here.parent.parent / "faperu-papers/P1_CompStat/results/series.csv"
out = here.parent / "frontend/src/lib/data/series.json"

series = {}
for r in csv.DictReader(open(src, encoding="utf-8")):
    est = float(r["estimate"]) * 100
    off = None if r["official"] in ("", "NA") else float(r["official"])
    # INEI figures come as percent or as proportion; keep percent.
    if off is not None and abs(off * 100 - est) < abs(off - est):
        off *= 100
    series.setdefault(r["indicator"], []).append({
        "year": int(r["year"]),
        "est": round(est, 2),
        "lo": round(float(r["ci_low"]) * 100, 2),
        "hi": round(float(r["ci_high"]) * 100, 2),
        "cv": round(float(r["cv"]), 2),
        "n": int(r["n"]),
        "inei": None if off is None else round(off, 1),
        "source": None if r["source"] in ("", "NA") else r["source"],
    })
json.dump(series, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = sum(1 for v in series.values() for p in v if p["inei"] is not None)
print(f"{out.name}: {len(series)} indicators, {n} official figures")
