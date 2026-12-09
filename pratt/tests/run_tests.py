"""Reproducible tests of John P. Pratt's sacred-calendar claims.

Run:  python3 pratt/tests/run_tests.py   (from the repo root)
Writes pratt/data/results.json, which the /pratt/ page reads.
"""
import csv, json, os
from datetime import date
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
CALS = ["SR", "Ven", "Merc", "PH", "Enoch", "Star", "Other", "Priest"]

# Chance that a random day is holy on each calendar.
# SR is exact (Pratt's own code, johnpratt.com/date_conv.js: trecena days 1, 7, 13).
# The rest are Pratt's own published counts; Merc, Other and Priest are not yet known.
BASE = {
    "SR":    {"p": 3/13,     "source": "Pratt's code (date_conv.js): days 1, 7, 13 of every 13", "exact": True},
    "Ven":   {"p": 18/584,   "source": "Pratt, Ten Sacred Calendars (2014): 18 holy days per 584-day cycle", "exact": False},
    "PH":    {"p": 32/365,   "source": "Pratt, Ten Sacred Calendars (2014): 32 holy days per year", "exact": False},
    "Enoch": {"p": 30/364,   "source": "Pratt, Celebrating Life (2014): about 30 holy days per 364-day year", "exact": False},
    "Star":  {"p": 93/364,   "source": "Pratt's stars.js: 93 fixed holy days in a 364-day star year", "exact": False},
}

def sr_holy(jdn):
    return (1 + (jdn - 7) % 13) in (1, 7, 13)

def jdn_greg(iso):
    y, m, d = map(int, iso.split("-"))
    return date(y, m, d).toordinal() + 1721425

def binom_tail(n, k, p):
    return sum(comb(n, i) * p**i * (1-p)**(n-i) for i in range(k, n+1))

def load_chronology():
    rows = []
    with open(os.path.join(DATA, "pratt_chronology.csv")) as f:
        lines = [l for l in f if not l.startswith("#")]
    for r in csv.DictReader(lines):
        r["jd"] = float(r["jd"])
        for c in CALS:
            r[c] = int(r[c])
        rows.append(r)
    return rows

def main():
    chron = load_chronology()
    res = {"generated": date.today().isoformat(), "tests": {}}

    # T0: does our Sacred Round rule reproduce Pratt's own table?
    # His table uses standard Julian Days (noon = .0), so the civil day is floor(jd + 0.5).
    import math
    bad = [r["event"] for r in chron if sr_holy(math.floor(r["jd"] + 0.5)) != (r["SR"] > 0)]
    res["tests"]["T0"] = {"agree": len(chron) - len(bad), "n": len(chron), "mismatches": bad}

    # T1: how often Pratt's own dates land on holy days, vs chance.
    groups = {
        "all": chron,
        "ancient": [r for r in chron if r["jd"] < 1757585],      # before AD 100
        "modern": [r for r in chron if r["jd"] > 2378497],       # after AD 1800
    }
    t1 = {}
    for g, rs in groups.items():
        t1[g] = {"n": len(rs)}
        for c in CALS:
            k = sum(1 for r in rs if r[c] > 0)
            e = {"hits": k, "rate": k/len(rs)}
            if c in BASE:
                e["chance"] = BASE[c]["p"]
                e["p_value"] = binom_tail(len(rs), k, BASE[c]["p"])
            t1[g][c] = e
    res["tests"]["T1"] = t1
    res["base"] = BASE

    # T2: independent list (Church presidents), Sacred Round, exact rule.
    with open(os.path.join(DATA, "independent_church_presidents.csv")) as f:
        lines = [l for l in f if not l.startswith("#")]
    pres = list(csv.DictReader(lines))
    hits = [p for p in pres if sr_holy(jdn_greg(p["date"]))]
    n, k, p = len(pres), len(hits), 3/13
    res["tests"]["T2"] = {"n": n, "hits": k, "rate": k/n, "chance": p,
                          "p_value": binom_tail(n, k, p),
                          "holy_dates": [f'{h["name"]} {h["event"]} {h["date"]}' for h in hits]}
    m = t1["modern"]["SR"]
    res["tests"]["T2"]["pratt_modern"] = {"n": t1["modern"]["n"], "hits": m["hits"], "rate": m["rate"], "p_value": m["p_value"]}

    # T3: the "one day in thirty years" alignment (Temple at 40 days -> start of ministry).
    by = {r["event"]: r for r in chron}
    gap = math.floor(by["Public Ministry"]["jd"] + .5) - math.floor(by["Jesus to priest"]["jd"] + .5)
    res["tests"]["T3"] = {"gap_days": gap, "cycle": 10920, "note": "10920 = 30x364 = 42x260 = 65x168; Pratt counts either of two consecutive holy days as a match"}

    with open(os.path.join(DATA, "results.json"), "w") as f:
        json.dump(res, f, indent=1)
    print(json.dumps({k: v for k, v in res["tests"].items() if k != "T1"}, indent=1))
    for g in groups:
        print(g, {c: round(t1[g][c]["rate"]*100) for c in CALS})

if __name__ == "__main__":
    main()
