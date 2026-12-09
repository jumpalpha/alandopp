"""Reproducible tests of John P. Pratt's sacred-calendar claims.

Run:  python3 creators-clock/tests/run_tests.py   (from the repo root)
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
    "SR":    {"p": 3/13,     "source": "Original code (date_conv.js): days 1, 7, 13 of every 13", "exact": True},
    "Ven":   {"p": 18/584,   "source": "Ten Sacred Calendars (2014): 18 holy days per 584-day cycle", "exact": False},
    "PH":    {"p": 32/365,   "source": "Ten Sacred Calendars (2014): 32 holy days per year", "exact": False},
    "Enoch": {"p": 30/364,   "source": "Celebrating Life (2014): about 30 holy days per 364-day year", "exact": False},
    "Star":  {"p": 93/364,   "source": "Original stars.js: 93 fixed holy days in a 364-day star year", "exact": False},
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

    # T4: real (standard) Hebrew calendar holy days, same independent list.
    # Uses the Hebrew calendar actually in use 1800-2025 (pip install convertdate), not Pratt's
    # "Perpetual Hebrew" variant. Holy set: 14-21 Nisan, 6 Sivan, 1-2 & 10 & 15-22 Tishri,
    # Hanukkah (8 days from 25 Kislev), Purim 14 Adar (Adar II in leap years). ~29 days a year.
    from convertdate import hebrew
    from datetime import timedelta
    def heb_holy(d):
        y, mo, dd = hebrew.from_gregorian(d.year, d.month, d.day)
        if mo == 1 and 14 <= dd <= 21: return True
        if mo == 3 and dd == 6: return True
        if mo == 7 and (dd in (1, 2, 10) or 15 <= dd <= 22): return True
        if mo == 9 and dd >= 25: return True
        if mo == 10: return dd <= 8 - (hebrew.month_length(y, 9) - 24)
        if mo == (13 if hebrew.leap(y) else 12) and dd == 14: return True
        return False
    d, n_days, h_days = date(1800, 1, 1), 0, 0
    while d < date(2026, 1, 1):
        n_days += 1; h_days += heb_holy(d); d += timedelta(1)
    ph = h_days / n_days
    ph_hits = [p for p in pres if heb_holy(date.fromisoformat(p["date"]))]
    modern = groups["modern"]
    mod_std = [r for r in modern if heb_holy(date.fromordinal(math.floor(r["jd"] + .5) - 1721425))]
    res["tests"]["T4"] = {
        "chance": ph, "holy_days_per_year": round(ph * 365.2425, 1),
        "pres": {"n": len(pres), "hits": len(ph_hits), "rate": len(ph_hits)/len(pres), "p_value": binom_tail(len(pres), len(ph_hits), ph),
                 "holy_dates": [f'{h["name"]} {h["event"]} {h["date"]}' for h in ph_hits]},
        "pratt_modern_std": {"n": len(modern), "hits": len(mod_std), "rate": len(mod_std)/len(modern), "p_value": binom_tail(len(modern), len(mod_std), ph)},
        "pratt_modern_his_ph": {"n": len(modern), "hits": t1["modern"]["PH"]["hits"], "rate": t1["modern"]["PH"]["rate"]},
    }

    # T5: hit rate by how each date was fixed (data/date_sources.csv). The more freedom in
    # choosing the date, the higher the hit rate would be if selection drives the matches.
    with open(os.path.join(DATA, "date_sources.csv")) as f:
        src = {r["event"]: r for r in csv.DictReader(l for l in f if not l.startswith("#"))}
    cats = {"independent": None, "documented": [], "shifted": [], "chosen": [], "ancient": [], "self-dated": []}
    for r in chron:
        c = src[r["event"]]["category"] if r["event"] in src else ("ancient" if r["jd"] < 1757585 else None)
        if c: cats[c].append(r)
    t5 = {"independent": {"n": len(pres), "sr_hits": k, "sr_rate": k/len(pres),
                          "heb_hits": len(ph_hits), "heb_rate": len(ph_hits)/len(pres)}}
    for c, rs in cats.items():
        if rs is None: continue
        h = sum(1 for r in rs if r["SR"] > 0)
        t5[c] = {"n": len(rs), "sr_hits": h, "sr_rate": h/len(rs), "sr_p": binom_tail(len(rs), h, 3/13),
                 "avg_holy_calendars": sum(sum(1 for cc in CALS if r[cc] > 0) for r in rs)/len(rs)}
        if c != "ancient":
            hh = sum(1 for r in rs if heb_holy(date.fromordinal(math.floor(r["jd"] + .5) - 1721425)))
            t5[c].update({"heb_hits": hh, "heb_rate": hh/len(rs)})
    shifts = []
    for r in cats["shifted"]:
        dd = src[r["event"]]["documented_date"]
        shifts.append({"event": r["event"], "record": dd,
                       "record_sr_holy": sr_holy(jdn_greg(dd)), "chronology_sr_holy": r["SR"] > 0,
                       "record_heb_holy": heb_holy(date.fromisoformat(dd)), "chronology_ph_holy": r["PH"] > 0})
    t5["shift_detail"] = shifts
    res["tests"]["T5"] = t5

    # T6: astronomy claims, checked with PyEphem (pip install ephem; VSOP87/ELP theories, good to
    # minutes for the Moon and well under a degree for Venus in AD 33). PyEphem dates before 1582
    # are Julian: Fri 3 Apr AD 33 Julian = Fri 1 Apr Gregorian; Sun 5 Apr Julian = Sun 3 Apr Gregorian.
    import ephem
    jer = ephem.Observer(); jer.lat, jer.lon, jer.elevation, jer.pressure = "31.778", "35.235", 750, 0
    def shadow_sep(t):
        sun, moon = ephem.Sun(t), ephem.Moon(t)
        return math.degrees(ephem.separation(((sun.ra + math.pi) % (2*math.pi), -sun.dec), (moon.ra, moon.dec)))
    t0 = ephem.Date("33/4/3 00:00")
    sep_min, k_min = min((shadow_sep(ephem.Date(t0 + k/288)), k) for k in range(288))
    jer.date = ephem.Date("33/4/3 10:00")
    moonrise = jer.next_rising(ephem.Moon()); sunset = jer.next_setting(ephem.Sun())
    contact = 0.70 + 0.26   # umbra radius + Moon radius, degrees (approx.)
    sep_rise = shadow_sep(moonrise)
    end_after_rise = next(m for m in range(0, 240) if shadow_sep(ephem.Date(moonrise + m/1440)) > contact)
    venus = []
    for day in ["33/3/26", "33/3/28", "33/4/5"]:
        jer.date = ephem.Date(day + " 00:00"); sr = jer.next_rising(ephem.Sun())
        jer.date = ephem.Date(sr - 30/1440); v = ephem.Venus(jer)
        venus.append({"julian": day, "alt_30min_before_sunrise": round(math.degrees(v.alt), 1),
                      "elongation": round(math.degrees(ephem.separation(v, ephem.Sun(jer))), 1), "mag": round(v.mag, 1)})
    def first_morning(crit):
        for d in range(60):
            day = ephem.Date(ephem.Date("33/3/10") + d)
            jer.date = day; jer.horizon = "-6"; dawn = jer.next_rising(ephem.Sun(), use_center=True); jer.horizon = "0"
            jer.date = dawn
            if math.degrees(ephem.Venus(jer).alt) >= crit:
                return str(ephem.Date(day).datetime().date())
    res["tests"]["T6"] = {
        "eclipse": {"min_shadow_sep_deg": round(sep_min, 2), "max_utc": str(ephem.Date(t0 + k_min/288)),
                    "moonrise_utc": str(moonrise), "sunset_utc": str(sunset),
                    "sep_at_moonrise_deg": round(sep_rise, 2), "contact_deg": contact,
                    "eclipsed_at_moonrise": sep_rise < contact, "minutes_visible_after_moonrise": end_after_rise},
        "venus_easter": venus,
        "venus_first_morning_julian": {"alt3_at_civil_dawn": first_morning(3), "alt5_at_civil_dawn": first_morning(5)},
    }

    # T7: second, larger independent list: every dedicated temple's first dedication date.
    with open(os.path.join(DATA, "independent_temple_dedications.csv")) as f:
        temples = list(csv.DictReader(l for l in f if not l.startswith("#")))
    n = len(temples)
    sr = [t_ for t_ in temples if sr_holy(jdn_greg(t_["date"]))]
    hb = [t_ for t_ in temples if heb_holy(date.fromisoformat(t_["date"]))]
    res["tests"]["T7"] = {"n": n,
        "sr": {"hits": len(sr), "rate": len(sr)/n, "chance": 3/13, "p_value": binom_tail(n, len(sr), 3/13)},
        "heb": {"hits": len(hb), "rate": len(hb)/n, "chance": ph, "p_value": binom_tail(n, len(hb), ph)},
        "combined_sr": {"hits": len(sr) + k, "n": n + len(pres)}}

    # T8: "designed clock". Are the planets' synodic periods (NASA Planetary Fact Sheet, days)
    # closer to whole multiples of the theory's units than random periods would be?
    import random
    rng = random.Random(1)
    periods = {"Mercury": 115.88, "Venus": 583.92, "Mars": 779.94, "Jupiter": 398.88,
               "Saturn": 378.09, "Uranus": 369.66, "Neptune": 367.49}
    def off(x, u):
        r = x % u; return min(r, u - r)
    t8 = {}
    for u in (7, 13, 20):
        offs = {k: round(off(v, u), 2) for k, v in periods.items()}
        m = sum(offs.values()) / len(offs)
        sims = 100000
        hits = sum(1 for _ in range(sims) if sum(rng.uniform(0, u/2) for _ in periods) / len(periods) <= m)
        t8[str(u)] = {"offsets_days": offs, "mean_offset": round(m, 2), "random_mean": u/4, "p_value": hits/sims}
    # Chance that at least one of 7 planets lands within 0.06 days of a multiple of 7, 13, 20 or 260.
    t8["any_fit_as_close_as_mars"] = 1 - math.prod((1 - 0.12/u) ** len(periods) for u in (7, 13, 20, 260))
    res["tests"]["T8"] = t8

    with open(os.path.join(DATA, "results.json"), "w") as f:
        json.dump(res, f, indent=1)
    print(json.dumps({k: v for k, v in res["tests"].items() if k != "T1"}, indent=1))
    for g in groups:
        print(g, {c: round(t1[g][c]["rate"]*100) for c in CALS})

if __name__ == "__main__":
    main()
