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
# The rest are Pratt's own published counts (Priest: our rebuild, T11); Merc and Other are not yet known.
BASE = {
    "SR":    {"p": 3/13,     "source": "Original code (date_conv.js): days 1, 7, 13 of every 13", "exact": True},
    "Ven":   {"p": 18/584,   "source": "Ten Sacred Calendars (2014): 18 holy days per 584-day cycle", "exact": False},
    "PH":    {"p": 32/365,   "source": "Ten Sacred Calendars (2014): 32 holy days per year", "exact": False},
    "Enoch": {"p": 30/364,   "source": "Celebrating Life (2014): about 30 holy days per 364-day year", "exact": False},
    "Star":  {"p": 93/364,   "source": "Original stars.js: 93 fixed holy days in a 364-day star year", "exact": False},
    "Priest": {"p": 1/7,     "source": "Rebuilt from the 2017 Priest Calendar article: day 1 of every weekly course (T11)", "exact": False},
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

    # T9: Venus calendar, rebuilt from the theory's published description (our own code).
    # Rules, as described in the original articles (2010, 2013, 2021; see the page's sources):
    #  - a cycle of nine phases: Creation 39, Quickening 52, Birth 91, Adult 78, Prime 91,
    #    Death 13, Resurrection 78, Fulness 130, Lord 13 = 585 days; every phase starts on
    #    day 1 of the 13-day count (trecena), so cycles run on the Sacred Round.
    #  - about once every 12 cycles one trecena is dropped (a 572-day cycle) somewhere before
    #    1 Resurrection, so the average stays at Venus's 583.92166-day synodic period.
    #  - holy days: the last day of each phase ("0 X") and the first day of the next ("1 X"):
    #    18 per cycle.
    # The articles don't say exactly which cycle drops a trecena. We model it as the calendar
    # tracking the mean Venus cycle to the nearest trecena, with an offset s, and keep every s
    # (and every choice of shortened phase) that reproduces all five published modern anchors.
    VP = 583.92166
    VLEN = [39, 52, 91, 78, 91, 13, 78, 130, 13]
    VNAME = ["Creation", "Quickening", "Birth", "Adult", "Prime", "Death", "Resurrection", "Fulness", "Lord"]
    VC0 = jdn_greg("1829-06-25") - 91          # 1 Creation of the cycle holding the 1829 anchor
    def ven_starts(s):
        return {k: VC0 + 13 * (math.floor((k * VP + s) / 13) - math.floor(s / 13)) for k in range(-30, 160)}
    def ven_day(x, s, drop, _cache={}):
        key = (s, drop)
        if key not in _cache:
            st = ven_starts(s); lab = {}
            for k in range(-30, 159):
                a, b = st[k], st[k + 1]
                lens = VLEN[:]
                if b - a == 572: lens[drop] -= 13
                p = a
                for i, l in enumerate(lens):
                    lab[p] = "1 " + VNAME[i]; lab[p - 1] = "0 " + VNAME[i]; p += l
            _cache[key] = lab
        return _cache[key].get(x)
    v_anchors = [("1829-06-25", "1 Birth"), ("1830-03-25", "1 Resurrection"), ("1833-12-18", "0 Lord"),
                 ("2014-08-19", "0 Lord"), ("2021-04-29", "1 Birth")]
    models = [(s10 / 10, dr) for dr in range(5) for s10 in range(130)
              if all(ven_day(jdn_greg(a), s10 / 10, dr) == v for a, v in v_anchors)]
    s_vals = sorted({s for s, _ in models})
    s_mid = s_vals[len(s_vals) // 2]          # a representative model; the spread over all is reported
    vholy = lambda x, s=None, dr=0: ven_day(x, s_mid if s is None else s, dr) is not None
    # Chance: share of days that are Venus holy days, 1800-2025.
    lo, hi = jdn_greg("1800-01-01"), jdn_greg("2026-01-01")
    pv = sum(vholy(x) for x in range(lo, hi)) / (hi - lo)
    # Validation: does the rebuild agree with the theory's own Venus column on post-1800 dates?
    agree, miss = 0, []
    for r in modern:
        x = math.floor(r["jd"] + .5)
        if vholy(x) == (r["Ven"] > 0): agree += 1
        else: miss.append({"event": r["event"], "date": date.fromordinal(x - 1721425).isoformat(),
                           "his_flag": r["Ven"], "ours": ven_day(x, s_mid, 0)})
    def vhits(lst):
        return [d for d in lst if vholy(jdn_greg(d))]
    pres_d = [p_["date"] for p_ in pres]; temp_d = [t_["date"] for t_ in temples]
    vp_hits, vt_hits = vhits(pres_d), vhits(temp_d)
    # Robustness: hit counts under every model that fits the anchors.
    spread = sorted({(sum(vholy(jdn_greg(d), s, dr) for d in pres_d), sum(vholy(jdn_greg(d), s, dr) for d in temp_d))
                     for s, dr in models})
    # Second method: slide each whole list by every offset in +-3 years and count hits (keeps the
    # lists' own weekday/season structure; asks how unusual the real alignment is).
    def slide(lst):
        js = [jdn_greg(d) for d in lst]
        real = sum(vholy(x) for x in js)
        counts = [sum(vholy(x + o) for x in js) for o in range(-1095, 1096) if o != 0]
        return {"real": real, "mean_shifted": sum(counts) / len(counts),
                "share_shifted_ge_real": sum(c >= real for c in counts) / len(counts)}
    # Venus holy days are always trecena day 13 or 1, so they sit inside Sacred Round holy days.
    on_1_13 = sum(1 for x in range(lo, hi) if (1 + (x - 7) % 13) in (1, 13))
    p_given_sr = sum(vholy(x) for x in range(lo, hi)) / on_1_13
    mod_1_13 = [r for r in modern if (1 + (math.floor(r["jd"] + .5) - 7) % 13) in (1, 13)]
    nall = len(pres_d) + len(temp_d); kall = len(vp_hits) + len(vt_hits)
    res["tests"]["T9"] = {
        "rules_source": "Rebuilt from the published phase table and intercalation description; not the original program.",
        "models_fitting_all_5_anchors": len(models), "s_range": [min(s_vals), max(s_vals)],
        "anchors": v_anchors,
        "chance": pv, "holy_days_per_cycle": round(pv * VP, 1),
        "validation_modern": {"agree": agree, "n": len(modern),
                              "his_hits": sum(1 for r in modern if r["Ven"] > 0),
                              "our_hits": sum(1 for r in modern if vholy(math.floor(r["jd"] + .5))),
                              "mismatches": miss},
        "pratt_modern": {"n": len(modern), "hits": t1["modern"]["Ven"]["hits"], "rate": t1["modern"]["Ven"]["rate"],
                         "p_value": binom_tail(len(modern), t1["modern"]["Ven"]["hits"], pv)},
        "pres": {"n": len(pres_d), "hits": len(vp_hits), "rate": len(vp_hits) / len(pres_d),
                 "p_value": binom_tail(len(pres_d), len(vp_hits), pv),
                 "holy_dates": [f'{p_["name"]} {p_["event"]} {p_["date"]} = {ven_day(jdn_greg(p_["date"]), s_mid, 0)}'
                                for p_ in pres if p_["date"] in vp_hits]},
        "temples": {"n": len(temp_d), "hits": len(vt_hits), "rate": len(vt_hits) / len(temp_d),
                    "p_value": binom_tail(len(temp_d), len(vt_hits), pv),
                    "holy_dates": [f'{t_["temple"]} {t_["date"]} = {ven_day(jdn_greg(t_["date"]), s_mid, 0)}'
                                   for t_ in temples if t_["date"] in vt_hits]},
        "combined": {"n": nall, "hits": kall, "rate": kall / nall, "p_value": binom_tail(nall, kall, pv)},
        "hits_range_all_models": {"pres": [min(a for a, _ in spread), max(a for a, _ in spread)],
                                  "temples": [min(b for _, b in spread), max(b for _, b in spread)]},
        "slide_test": {"pres": slide(pres_d), "temples": slide(temp_d)},
        "chance_given_trecena_1_or_13": p_given_sr,
        "pratt_modern_on_trecena_1_or_13": {"n": len(mod_1_13),
                                            "venus_hits": sum(1 for r in mod_1_13 if r["Ven"] > 0)},
    }

    # T10: Enoch calendar, rebuilt from the theory's published description (our own code).
    # Rules, from the original articles (2002, 2019, 2020; see the page's sources):
    #  - 364-day year of four 91-day quarters (30+30+31); day 0 of a quarter is the last day of the
    #    one before. 1 Spring is always a Sunday. The day begins at 6 p.m. the evening before.
    #  - a leap week ends years 5, 7, 16, 21, 23 of a 27-year cycle (a 2020 revision moves the last
    #    one to year 24). Cycles are cut to 68 = 27+27+14 and 84 = 3x27+3 years, in the order
    #    68, 84, 68, 84, 68 (372 years); four of those plus 315 years make 1,803 years.
    #    The articles don't split the 315; 68+84+68+95 is our reading. It ends after AD 1355 and a
    #    new 1,803-year season starts there, so it only matters for AD 1041-1355 (no test dates).
    #  - start: Sat 23 Mar 4055 BC (Gregorian), Julian Day 240448, is 0 Spring of year 1.
    #  - holy days: the 16 major and 21 minor days listed in the 2020 article (36 distinct days).
    # Nothing here was tuned: the 4055 BC start and the leap cycle fix every later date.
    E_ANCHORS = [  # modern dates labelled in the articles; value = day of the Enoch year
        ("1820-03-26", 1), ("1827-09-22", 182), ("1829-04-07", 10), ("1830-04-06", 10), ("1832-09-22", 182),
        ("1833-04-06", 14), ("1834-04-06", 15), ("1836-04-03", 15), ("1840-04-11", 21), ("1883-05-20", 64),
        ("1910-06-18", 91), ("1911-06-25", 92), ("2001-09-22", 182), ("2002-09-22", 183), ("2010-10-04", 191), ("2015-10-03", 196),
        ("2019-03-24", 1), ("2022-10-15", 203)]
    # One further table entry (Sat 26 Mar 1819) is left out: that day was a Friday.
    # Ancient dates labelled in the 2001 and 2018 articles (Gregorian; year 0 = 1 BC).
    E_ANCIENT = [((-2001, 4, 4), 14), ((-1952, 3, 28), 0), ((-1911, 3, 26), 0), ((-1876, 6, 18), 92), ((-1873, 9, 20), 182),
        ((-1828, 4, 12), 15), ((-1814, 3, 25), 0), ((-1814, 4, 9), 15), ((-1807, 4, 6), 14), ((-1807, 4, 13), 21),
        ((-1794, 4, 12), 21), ((-1788, 10, 10), 203), ((-1461, 10, 3), 196), ((29, 10, 6), 196), ((32, 10, 2), 196),
        ((33, 4, 3), 15), ((33, 5, 22), 64)]
    def jdn_any(y, m, d_):
        a = (14 - m)//12; Y = y + 4800 - a; M = m + 12*a - 3
        return d_ + (153*M + 2)//5 + 365*Y + Y//4 - Y//100 + Y//400 - 32045
    import bisect
    SPR, SUM, AUT, WIN = 0, 91, 182, 273
    def eday(q, m, x): return q + 30*m + x          # m = 0 first, 1 "Mid", 2 "Late" month of the quarter
    E_MAJOR = {0, 1, 10, 14, 15, 21, eday(SPR, 2, 4), SUM, SUM+1, AUT, AUT+1, AUT+10, AUT+14, AUT+21, WIN, WIN+1}
    E_MINOR = {eday(q, m, 1) for q in (SPR, SUM, AUT, WIN) for m in (1, 2)} | {
        13, SUM+14, SUM+17, SUM+24, eday(SUM, 1, 9), eday(AUT, 1, 17), eday(AUT, 2, 24), WIN+14,
        eday(WIN, 1, 14), eday(WIN, 1, 15), eday(WIN, 2, 14), eday(WIN, 2, 15)}
    E_HOLY = E_MAJOR | E_MINOR
    SEASON = [68, 84, 68, 84, 68] * 4 + [68, 84, 68, 95]
    def e_starts(leaps):
        s, out = 240449, []
        for b in SEASON * 4:
            for i in range(b):
                out.append(s); s += 371 if i % 27 + 1 in leaps else 364
        return out
    def e_day(x, st):
        i = bisect.bisect_right(st, x) - 1
        return 0 if x + 1 == st[i+1] else x - st[i] + 1
    E_LEAP = (5, 7, 16, 21, 23)
    est = e_starts(E_LEAP)
    eholy = lambda x, st=est, H=E_HOLY: e_day(x, st) in H
    days = range(lo, hi)
    pe = sum(eholy(x) for x in days) / len(days)
    # Enoch holy days are tied to weekdays (every year starts on Sunday) and temples are mostly
    # dedicated on weekends, so chance is also worked out per weekday.
    def weekday_rates(st, H):
        wd = [[0, 0] for _ in range(7)]
        for x in days: wd[x % 7][0] += 1; wd[x % 7][1] += eholy(x, st, H)
        return [b / a for a, b in wd]                # index 0 = Monday
    wrate = weekday_rates(est, E_HOLY)
    def weekday_adjusted(js, k, wrate=wrate):
        dist = [1.0]                                 # exact distribution of the hit count
        for x in js:
            p_ = wrate[x % 7]
            dist = [(dist[i] if i < len(dist) else 0)*(1-p_) + (dist[i-1]*p_ if i else 0) for i in range(len(dist)+1)]
        return {"expected_hits": sum(i*v for i, v in enumerate(dist)), "p_value": sum(dist[k:])}
    def slide_weeks(js, st=est, H=E_HOLY):           # move the whole list by whole weeks, up to 3 years
        real = sum(eholy(x, st, H) for x in js)
        c_ = [sum(eholy(x + 7*o, st, H) for x in js) for o in range(-156, 157) if o]
        return {"real": real, "mean_shifted": sum(c_)/len(c_), "share_shifted_ge_real": sum(v >= real for v in c_)/len(c_)}
    pj, tj = [jdn_greg(d_) for d_ in pres_d], [jdn_greg(d_) for d_ in temp_d]
    def e_list(js):
        k_ = sum(eholy(x) for x in js)
        return {"n": len(js), "hits": k_, "rate": k_/len(js), "p_value": binom_tail(len(js), k_, pe),
                "weekday_adjusted": weekday_adjusted(js, k_), "slide_weeks": slide_weeks(js)}
    # Validation against the theory's own Enoch column (6 p.m. day start: add 0.75 to the Julian Day).
    def e_valid(rs):
        o = [(eholy(math.floor(r["jd"] + .75)), r["Enoch"] > 0) for r in rs]
        pa = sum(a for a, _ in o)/len(o); pb = sum(b for _, b in o)/len(o)
        return {"n": len(o), "agree": sum(a == b for a, b in o), "agree_if_unrelated": round(len(o)*(pa*pb + (1-pa)*(1-pb)), 1),
                "ours_holy": sum(a for a, _ in o), "ours_holy_and_his": sum(a and b for a, b in o), "his_holy": sum(b for _, b in o)}
    # Robustness. (a) the 2020 leap revision; (b) major days only; (c) one week early or late every
    # year; (d) adding every extra day-of-year the theory's own table marks; (e) a separate method with
    # no leap cycle at all: 1 Spring = first Sunday after the computed spring equinox (PyEphem).
    on_cal = [r for r in chron if r["jd"] >= 240449]
    extra = {e_day(math.floor(r["jd"] + .75), est) for r in on_cal if r["Enoch"] > 0}
    sky = []
    for y_ in range(1790, 2040):
        q_ = ephem.next_vernal_equinox(str(y_)).datetime().date()
        x = q_.toordinal() + 1721425 + 1
        sky.append(next(x + i for i in range(7) if (x + i) % 7 == 240449 % 7))
    variants = {"2020_leap_revision": (e_starts((5, 7, 16, 21, 24)), E_HOLY), "major_only": (est, E_MAJOR), "major_only_2020_revision": (e_starts((5, 7, 16, 21, 24)), E_MAJOR),
                "week_early": ([x-7 for x in est], E_HOLY), "week_late": ([x+7 for x in est], E_HOLY),
                "plus_days_his_table_marks": (est, E_HOLY | extra), "equinox_method": (sky, E_HOLY)}
    rob = {}
    for name, (st_, H_) in variants.items():
        pc = sum(eholy(x, st_, H_) for x in days) / len(days)
        a_, b_ = sum(eholy(x, st_, H_) for x in pj), sum(eholy(x, st_, H_) for x in tj)
        rob[name] = {"chance": pc, "pres": a_, "temples": b_, "combined_rate": (a_+b_)/nall, "p_value": binom_tail(nall, a_+b_, pc),
                     "weekday_adjusted": weekday_adjusted(pj + tj, a_+b_, weekday_rates(st_, H_)),
                     "slide_weeks": slide_weeks(pj + tj, st_, H_)}
    ke = t1["modern"]["Enoch"]["hits"]
    res["tests"]["T10"] = {
        "rules_source": "Rebuilt from the published leap cycle, start date and holy-day list; not the original program.",
        "anchors_ok": sum(e_day(jdn_greg(a), est) == v for a, v in E_ANCHORS), "anchors_n": len(E_ANCHORS),
        "ancient_dates_ok": sum(e_day(jdn_any(*a), est) == v for a, v in E_ANCIENT), "ancient_dates_n": len(E_ANCIENT),
        "holy_days_in_list": len(E_HOLY), "chance": pe, "weekday_chance_mon_to_sun": wrate,
        "validation_all": e_valid(on_cal), "validation_modern": e_valid(modern),
        "pratt_modern": {"n": len(modern), "hits": ke, "rate": ke/len(modern), "p_value": binom_tail(len(modern), ke, pe)},
        "pres": e_list(pj), "temples": e_list(tj), "combined": e_list(pj + tj),
        "holy_dates": [f'{p_["name"]} {p_["event"]} {p_["date"]} = day {e_day(jdn_greg(p_["date"]), est)}' for p_ in pres if eholy(jdn_greg(p_["date"]))]
                    + [f'{t_["temple"]} {t_["date"]} = day {e_day(jdn_greg(t_["date"]), est)}' for t_ in temples if eholy(jdn_greg(t_["date"]))],
        "robustness": rob}

    # T11: Priest calendar, rebuilt from the theory's published description (our own code).
    # Rules, from the 2017 article "The Priest Calendar Witness of History" (see the page's sources):
    #  - a plain repeating cycle of the 24 priestly courses of 1 Chronicles 24, one week each
    #    (24 x 7 = 168 days), never interrupted, no leap days.
    #  - each course takes over at Saturday noon; its day 1 (Saturday noon to Sunday noon) is holy.
    #    Major holy days are the day 1s of the courses printed in red, minor ones in blue (the
    #    colors are only in a figure, so the major set is read off the theory's own table below).
    #  - anchor: Sunday morning 3 Aug AD 70 (Gregorian), the day the temple fell, is 1 Jehoiarib.
    PCOURSES = ("Jehoiarib Jedaiah Harim Seorim Malchijah Mijamin Hakkoz Abijah Jeshua Shecaniah Eliashib "
                "Jakim Huppah Jeshebeab Bilgah Immer Hezir Aphses Pethahiah Jehezekel Jachin Gamul Delaiah Maaziah").split()
    P0 = jdn_any(70, 8, 3)                          # JDN of Sun 3 Aug 70 (Gregorian)
    def p_off(x):                                   # x = JDN of the civil day holding the Priest day's morning
        return (x - P0) % 168
    p_jd = lambda jd: p_off(math.floor(jd) + 1)     # table Julian Days: .0 = noon starts the Priest day
    p_label = lambda o: f"{o % 7 + 1} {PCOURSES[o // 7]}"
    P_ANCHORS = [("1829-05-31", "1 Jehezekel"), ("1830-04-11", "1 Hezir"), ("1831-06-05", "1 Malchijah"),
                 ("1833-04-07", "1 Malchijah"), ("1836-04-03", "1 Hezir"), ("1836-11-06", "1 Maaziah"),
                 ("1855-02-18", "1 Aphses")]        # Sat-afternoon dates are written as the Sunday they run into
    P_ANCIENT = [((33, 4, 3), "1 Jachin"), ((32, 10, 3), "1 Pethahiah")]
    # Which courses are major? Read off the theory's own Priest column: for each course, how its
    # day-1 dates are flagged (2 = major, 1 = minor).
    pflags = {c: [0, 0, 0] for c in PCOURSES}
    p_other = []
    for r in chron:
        o = p_jd(r["jd"])
        if o % 7 == 0: pflags[PCOURSES[o // 7]][r["Priest"]] += 1
        elif r["Priest"] > 0: p_other.append(r["event"])
    P_MAJOR = [c for c in PCOURSES if pflags[c][2] > pflags[c][1]]            # majority flagged major
    P_MAJOR_WIDE = [c for c in PCOURSES if pflags[c][2] >= max(1, pflags[c][1])] # adds ties
    P_MAJOR_ANY = [c for c in PCOURSES if pflags[c][2] > 0]                    # any major flag
    day1 = [r for r in chron if p_jd(r["jd"]) % 7 == 0]
    # Independent lists. Dates have no time of day, so a Sunday is day 1 if the event was in the
    # morning (we assume so, which favors the theory); a Saturday is day 1 only after noon.
    # Either way the course is fixed by the date, so the major-course test doesn't depend on it.
    def p_list(isos, saturday_pm=False):
        out = {"n": len(isos), "sundays": 0, "saturdays": 0, "day1": 0}
        major = {k: 0 for k in ("core", "wide", "any")}
        eligible = []
        for d_ in isos:
            x = jdn_greg(d_); wd = date.fromisoformat(d_).weekday()   # 6 = Sunday
            out["sundays"] += wd == 6; out["saturdays"] += wd == 5
            if wd == 6 or (saturday_pm and wd == 5):
                o = p_off(x + (1 if wd == 5 else 0))
                out["day1"] += 1; eligible.append(x + (1 if wd == 5 else 0))
                for k, S in (("core", P_MAJOR), ("wide", P_MAJOR_WIDE), ("any", P_MAJOR_ANY)):
                    major[k] += PCOURSES[o // 7] in S
        out["day1_rate"] = out["day1"] / len(isos)
        m = out["day1"]
        out["major"] = {}
        for k, S in (("core", P_MAJOR), ("wide", P_MAJOR_WIDE), ("any", P_MAJOR_ANY)):
            q = len(S) / 24                              # share of day 1s that are major
            # slide test: move every eligible date by whole weeks, up to 3 years each way
            c_ = [sum(PCOURSES[p_off(x + 7*w) // 7] in S for x in eligible) for w in range(-156, 157) if w]
            out["major"][k] = {"courses": len(S), "hits": major[k], "of_day1": m, "rate_of_day1": major[k] / m if m else None,
                               "chance_of_day1": q, "expected": m * q, "p_value": binom_tail(m, major[k], q),
                               "slide_mean": sum(c_) / len(c_), "slide_share_ge_real": sum(v >= major[k] for v in c_) / len(c_)}
        return out
    # Chance: share of all days 1800-2025 that are Priest day 1s, and share of those that are major.
    p_day1_share = sum(1 for x in range(lo, hi) if p_off(x) % 7 == 0) / (hi - lo)
    p_major_share = sum(1 for x in range(lo, hi) if p_off(x) % 7 == 0 and PCOURSES[p_off(x) // 7] in P_MAJOR) / (hi - lo)
    # The theory's own modern dates: day-1 share and major share among its day-1 dates.
    mod_d1 = [r for r in modern if p_jd(r["jd"]) % 7 == 0]
    mod_maj = [r for r in mod_d1 if PCOURSES[p_jd(r["jd"]) // 7] in P_MAJOR]
    anc_d1 = [r for r in chron if r["jd"] < 1757585 and p_jd(r["jd"]) % 7 == 0]
    mod_sun = [r for r in modern if (math.floor(r["jd"] + .5)) % 7 == 6]          # civil Sunday
    # Second method for the cycle: re-anchor on a different published date (Sun 11 Apr 1830 =
    # 1 Hezir) and count with Python's own calendar; it must give the same course for every date.
    alt0 = date(1830, 4, 11).toordinal() - 16 * 7
    def p_off_alt(d_):
        return (date.fromisoformat(d_).toordinal() - alt0) % 168
    same = all(p_off_alt(d_) == p_off(jdn_greg(d_)) for d_ in pres_d + temp_d)
    res["tests"]["T11"] = {
        "rules_source": "Rebuilt from the 2017 Priest Calendar article (168-day cycle, Saturday-noon courses, AD 70 anchor); major courses read off the theory's own table.",
        "anchors_ok": sum(p_label(p_off(jdn_greg(a))) == v for a, v in P_ANCHORS), "anchors_n": len(P_ANCHORS),
        "ancient_ok": sum(p_label(p_off(jdn_any(*a))) == v for a, v in P_ANCIENT), "ancient_n": len(P_ANCIENT),
        "table_day1": {"n": len(day1), "flagged_holy": sum(1 for r in day1 if r["Priest"] > 0)},
        "table_other_days_flagged": {"n": len(p_other), "events": p_other,
                                     "of_all_flagged": sum(1 for r in chron if r["Priest"] > 0)},
        "course_flags_day1": {c: {"minor": v[1], "major": v[2]} for c, v in pflags.items()},
        "major_core": P_MAJOR, "major_wide": P_MAJOR_WIDE, "major_any": P_MAJOR_ANY,
        "chance_day1": p_day1_share, "chance_major_day": p_major_share,
        "pres": p_list(pres_d), "temples": p_list(temp_d), "combined": p_list(pres_d + temp_d),
        "combined_saturday_pm": p_list(pres_d + temp_d, saturday_pm=True),
        "pratt_modern": {"n": len(modern), "flagged": t1["modern"]["Priest"]["hits"], "civil_sundays": len(mod_sun),
                         "day1": len(mod_d1), "major_of_day1": len(mod_maj),
                         "major_p_value": binom_tail(len(mod_d1), len(mod_maj), len(P_MAJOR) / 24)},
        "pratt_ancient": {"day1": len(anc_d1), "major_of_day1": sum(1 for r in anc_d1 if PCOURSES[p_jd(r["jd"]) // 7] in P_MAJOR)},
        "second_method_same_courses": same,
    }
    # Two more checks on the temples, whose Sunday dedications dominate: (a) count each Sunday once
    # (several temples were often dedicated the same day); (b) are Sunday dedications spread evenly
    # over the 24 courses? Chi-square statistic, with odds from 20,000 random spreads of the same size.
    t_sun = [d_ for d_ in temp_d if date.fromisoformat(d_).weekday() == 6]
    u_sun = sorted(set(t_sun))
    u_major = sum(PCOURSES[p_off(jdn_greg(d_)) // 7] in P_MAJOR for d_ in u_sun)
    cnt = [0] * 24
    for d_ in t_sun: cnt[p_off(jdn_greg(d_)) // 7] += 1
    ex = len(t_sun) / 24
    chi = sum((c_ - ex) ** 2 / ex for c_ in cnt)
    rng2 = random.Random(11); ge = 0
    for _ in range(20000):
        sim = [0] * 24
        for _ in t_sun: sim[rng2.randrange(24)] += 1
        ge += sum((c_ - ex) ** 2 / ex for c_ in sim) >= chi
    res["tests"]["T11"]["temples_unique_sundays"] = {"n": len(u_sun), "major": u_major, "rate": u_major / len(u_sun),
                                                     "p_value": binom_tail(len(u_sun), u_major, len(P_MAJOR) / 24)}
    res["tests"]["T11"]["temple_sundays_by_course"] = {"counts": dict(zip(PCOURSES, cnt)), "chi_square": chi,
                                                       "p_value_uniform": ge / 20000}

    with open(os.path.join(DATA, "results.json"), "w") as f:
        json.dump(res, f, indent=1)
    print(json.dumps({k: v for k, v in res["tests"].items() if k != "T1"}, indent=1))
    for g in groups:
        print(g, {c: round(t1[g][c]["rate"]*100) for c in CALS})

if __name__ == "__main__":
    main()
