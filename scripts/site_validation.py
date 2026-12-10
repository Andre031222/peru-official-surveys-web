"""Copies the validation table of the package (faperu/validation/validation.csv,
made by faperu/data-raw/validation.R) into frontend/src/lib/data/validation.json.

    python3 scripts/site_validation.py
"""
import csv, json, pathlib

here = pathlib.Path(__file__).resolve().parent
src = here.parent.parent / "faperu/validation/validation.csv"
out = here.parent / "frontend/src/lib/data/validation.json"
rows = []
for r in csv.DictReader(open(src, encoding="utf-8")):
    rows.append({"indicator": r["indicator"], "survey": r["survey"], "year": int(r["year"]), "domain": r["domain"],
                 "unit": r["unit"], "faperu": round(float(r["faperu"]), 3), "inei": float(r["inei"]),
                 "match": r["match"] == "TRUE", "source": r["source"]})
json.dump({"rows": rows}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{out.name}: {sum(r['match'] for r in rows)} of {len(rows)} reproduced")
