"""Build src/data/water.json from the official data.gov.my OpenAPI.

Usage: python3 scripts/build_data.py            (fetch live)
       python3 scripts/build_data.py --offline  (use data/raw/*.json)

Sources (Department of Statistics Malaysia / SPAN, CC BY 4.0):
  water_production  - million litres per day (MLD), by state
  water_consumption - MLD billed, by state and sector (domestic / nondomestic)
  water_access      - % of households with treated piped water, by state and strata
"""
import json
import sys
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "src" / "data" / "water.json"
IDS = ["water_production", "water_consumption", "water_access"]


def load(dataset_id: str, offline: bool):
    path = RAW / f"{dataset_id}.json"
    if not offline:
        url = f"https://api.data.gov.my/data-catalogue/?id={dataset_id}&limit=5000"
        with urllib.request.urlopen(url, timeout=60) as r:
            rows = json.load(r)
        RAW.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(rows, indent=1))
    return json.loads(path.read_text())


def main():
    offline = "--offline" in sys.argv
    prod_rows, cons_rows, access_rows = (load(i, offline) for i in IDS)

    prod = defaultdict(dict)  # state -> year -> MLD
    for r in prod_rows:
        prod[r["state"]][int(r["date"][:4])] = r["value"]

    cons = defaultdict(lambda: defaultdict(dict))  # state -> year -> sector -> MLD
    for r in cons_rows:
        cons[r["state"]][int(r["date"][:4])][r["sector"]] = r["value"]

    # Latest year differs by state (2025 omits Sabah, Sarawak and the national row).
    access_latest = defaultdict(int)
    for r in access_rows:
        access_latest[r["state"]] = max(access_latest[r["state"]], int(r["date"][:4]))
    access = defaultdict(dict)  # state -> {"year": y, strata: %}
    for r in access_rows:
        y = int(r["date"][:4])
        if y == access_latest[r["state"]]:
            access[r["state"]]["year"] = y
            access[r["state"]][r["strata"]] = r["proportion"]
    access_year = max(access_latest.values())

    common_years = sorted(
        {y for s in prod for y in prod[s]} & {y for s in cons for y in cons[s]}
    )
    latest = common_years[-1]

    states = []
    for name in sorted(prod):
        trend = []
        for y in common_years:
            p = prod[name].get(y)
            c = cons[name].get(y, {})
            if p and "domestic" in c and "nondomestic" in c:
                billed = c["domestic"] + c["nondomestic"]
                trend.append({"year": y, "lostShare": round(1 - billed / p, 4)})
        p = prod[name][latest]
        c = cons[name][latest]
        billed = c["domestic"] + c["nondomestic"]
        states.append(
            {
                "name": name,
                "produced": p,
                "billedDomestic": c["domestic"],
                "billedNonDomestic": c["nondomestic"],
                "lost": round(p - billed, 1),
                "lostShare": round(1 - billed / p, 4),
                "access": access.get(name, {}),
                "trend": trend,
            }
        )

    out = {
        "year": latest,
        "accessYear": access_year,
        "unit": "million litres per day (MLD)",
        "source": "data.gov.my / OpenDOSM, from SPAN and NRES. CC BY 4.0.",
        "states": states,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, indent=1))
    print(f"wrote {OUT} for {latest}: {len(states)} rows")


if __name__ == "__main__":
    main()
