# /creators-clock/ — The Creator's Clock, Tested

Public page at https://alandopp.com/creators-clock/ ("The Creator's Clock, Tested") testing the sacred calendar
and constellation claims. Goal: keep testing until each question is settled
(Holds up / Not supported), then the page no longer depends on johnpratt.com.

## Files
- `index.html` — the page. The scoreboard, test log and "next" list are edited by hand.
- `data/pratt_chronology.csv` — his 240-date Religious Chronology with holy-day flags per calendar.
- `data/independent_church_presidents.csv` — the independent test list.
- `data/results.json` — written by the test script; the page reads it for the statistics.
- `tests/run_tests.py` — reproduces every number on the page. Run from repo root: `pip install convertdate ephem` then `python3 creators-clock/tests/run_tests.py`.

## Each update
1. Add or change a test in `tests/run_tests.py`, rerun it.
2. Update the scoreboard pill, add a dated line to the log, update "updated" in the header and `sitemap.xml` lastmod.
3. Summarize his work in our own words and link to Internet Archive copies; don't republish his articles.

## Still needed from johnpratt.com
- Calendar rules for Mercury and the uniform calendars. (Venus is rebuilt from the articles' published description in T9, Enoch in T10 and Priest in T11; the original program would let us check them exactly.)
- Star needs its star table (stars.js / star_cal.csv); Perpetual Hebrew needs its full leap pattern and holy-day list. Neither is in the articles (checked 27 Dec 2026).
- Next candidates: Star and Perpetual Hebrew. Try the published articles first (WebSearch, then WebFetch the result links).
- Enoch, Star and Priest holy days are tied to weekdays (Priest day 1 is always Sat noon to Sun noon, so test only its major courses, as in T11) and most temples are dedicated on Sundays: always use the weekday-adjusted odds, as in T10.
  They live in Java class files at johnpratt.com/items/calendar/calcalc/ (DateList.class and ~40 others).
- Constellation data: items/astronomy/*.csv and the constellation articles.

## Naming
Keep the original author's name as a light attribution (one mention plus sources). Don't make him the subject or a headline.
/pratt/ redirects here.
