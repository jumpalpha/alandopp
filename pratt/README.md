# /pratt/ — Sacred Calendars investigation

Public page at https://alandopp.com/pratt/ testing John P. Pratt's (1945–2021) sacred calendar
and constellation claims. Goal: keep testing until each question is settled
(Holds up / Not supported), then the page no longer depends on johnpratt.com.

## Files
- `index.html` — the page. The scoreboard, test log and "next" list are edited by hand.
- `data/pratt_chronology.csv` — his 240-date Religious Chronology with holy-day flags per calendar.
- `data/independent_church_presidents.csv` — the independent test list.
- `data/results.json` — written by the test script; the page reads it for the statistics.
- `tests/run_tests.py` — reproduces every number on the page. Run from repo root: `python3 pratt/tests/run_tests.py`.

## Each update
1. Add or change a test in `tests/run_tests.py`, rerun it.
2. Update the scoreboard pill, add a dated line to the log, update "updated" in the header and `sitemap.xml` lastmod.
3. Summarize his work in our own words and link to Internet Archive copies; don't republish his articles.

## Still needed from johnpratt.com
- Calendar rules for Venus, Mercury, Hebrew (Perpetual), Enoch, Priest and the uniform calendars.
  They live in Java class files at johnpratt.com/items/calendar/calcalc/ (DateList.class and ~40 others).
- Constellation data: items/astronomy/*.csv and the constellation articles.
