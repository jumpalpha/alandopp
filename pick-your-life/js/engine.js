/* Pick Your Life: engine. No DOM here, so it can be tested in Node. State S is plain JSON. */
(function () {
  var P = PYL, M = P.M;
  var R = function () { return P.rand(); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var chance = function (p) { return R() < p; };
  var gauss = function () { var u = 0; for (var i = 0; i < 6; i++) u += R(); return (u - 3) / 0.7071; };
  var money = function (n) { var s = n < 0 ? "-" : ""; n = Math.abs(Math.round(n)); return s + "$" + n.toLocaleString("en-US"); };
  var short = function (n) { var s = n < 0 ? "-" : "", a = Math.abs(n); if (a >= 1e6) return s + "$" + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + "M"; if (a >= 10000) return s + "$" + Math.round(a / 1000) + "k"; return money(n); };
  P.CARDS = {}; P.DYN = {}; P.EXEC = {};
  P.reg = function (list, tag) { list.forEach(function (c) { if (tag && !c.tag) c.tag = tag; P.CARDS[c.id] = c; }); return list; };

  /* ---------- state ---------- */
  function E(S, e) { for (var k in e) { if (k === "cash") S.cash += e[k]; else S[k] = clamp(S[k] + e[k], 0, 100); } }
  function worth(S) {
    if (S.mode !== "adult") return S.cash + (S.invest || 0);
    var h = S.home ? S.home.value - S.home.mort : 0;
    return S.cash + S.invest + h + (S.biz ? S.biz.inc * 1.5 : 0) - S.loans - S.cc;
  }
  function snap(S) { return { happy: S.happy, health: S.health, smarts: S.smarts, bonds: S.bonds, worth: worth(S) }; }
  function diff(a, b) { var d = {}; for (var k in a) d[k] = Math.round(b[k] - a[k]); return d; }
  function log(S, x) { S.log.push({ a: S.age, x: x }); }
  function has(S, c) {
    if (c.indexOf("|") > 0) return c.split("|").some(function (x) { return has(S, x); });
    if (c === "clean") return !S.f.record;
    if (c === "fit") return S.health >= 55;
    if (c === "faith") return S.comm === "faith";
    return S.creds.indexOf(c) >= 0;
  }
  function cred(S, c) { if (S.creds.indexOf(c) < 0) S.creds.push(c); }

  P.newGame = function (mode, ch, name) {
    var S = { v: 2, mode: mode, cid: ch.id, name: name || ch.name, last: ch.last, tier: ch.tier, look: ch.look, trait: ch.trait,
      age: { child: 6, teen: 13, adult: 18 }[mode], happy: 60, health: 70, smarts: 50, bonds: 55, cash: 0, invest: 0,
      f: {}, log: [], seen: {}, used: [], queue: [], cur: null, res: null, over: false, hsum: 0, hn: 0, given: 0, started: mode };
    E(S, ch.st || {});
    if (ch.farm) S.f.farm = 1; if (ch.hustle) S.f.hustle = 1; if (ch.charm) S.f.charm = 1; if (ch.id === "marcus") S.f.athlete = 1;
    if (mode === "child") S.cash = 5;
    if (mode === "teen") S.cash = 60;
    if (mode === "adult") initAdult(S, false);
    return S;
  };
  function initAdult(S, fromTeen) {
    S.mode = "adult"; S.age = 18; S.queue = []; S.cur = null; S.res = null; S.used = [];
    S.creds = []; S.school = null; S.job = null; S.exp = 0; S.xp = {}; S.perf = 1 + (S.cid === "jake" ? .05 : 0); S.loans = 0; S.cc = 0;
    S.home = null; S.housing = "parents"; S.car = null; S.loc = "home"; S.life = "normal"; S.saveRate = 0; S.giveRate = 0; S.comm = "none";
    S.hab = { ex: S.f.active || S.f.sport || S.f.athlete ? 2 : 1, smoke: S.f.vapeHabit ? 1 : 0, drink: 1, diet: 0 };
    S.partner = null; S.kids = []; S.parentsAlive = true; S.retired = false; S.ss = 0; S.pension = 0; S.earnSum = 0; S.workYears = 0;
    S.biz = null; S.mil = null; S.wk = 0; S.did = {}; S.serve = 0; S.grand = 0; S.moves = 0; S.lastPay = 0; S.care = null; S.jobs = 0;
    S.hsum = 0; S.hn = 0;
    if (S.f.farm) S.creds.push("farm");
    if (fromTeen) {
      if (!S.f.dropout) S.creds.push("hs");
      S.cash += M.start[S.tier] * .5;
      if (S.f.car) S.car = { n: "your high school car", run: 5200, pay: S.f.carloan ? 4500 : 0, left: S.f.carloan ? 3 : 0, age: 3, life: 6 };
      S.queue.push({ k: "d", fn: "path" });
    } else {
      S.cash = M.start[S.tier];
      S.queue.push({ k: "c", id: "a_senior" }, { k: "d", fn: "path" });
    }
  }
  /* Carry a finished child into the teen years, or a teen into adult life. */
  P.graduate = function (S) {
    S.over = false; S.end = null; S.res = null; S.cur = null; S.queue = [];
    if (S.mode === "child") { S.mode = "teen"; S.age = 13; S.used = []; log(S, "Started middle school."); }
    else if (S.mode === "teen") { initAdult(S, true); log(S, S.f.dropout ? "Left high school without a diploma." : "Graduated from high school."); }
    return S;
  };
  /* Start a new life as one of your children. */
  P.heir = function (S) {
    var kid = S.kids[0], w = worth(S), tier = w > 1000000 ? "high" : w > 150000 ? "mid" : "low";
    var base = P.CHARACTERS[Math.floor(R() * P.CHARACTERS.length)];
    var ch = { id: "heir", name: kid.n, last: S.last, tier: tier, st: { bonds: Math.round((S.bonds - 50) / 4), smarts: Math.round((S.smarts - 50) / 5) }, look: base.look, trait: "Second generation" };
    var N = P.newGame("adult", ch, kid.n);
    N.f.heirOf = S.name; N.parentsAlive = false; N.cash += Math.max(0, Math.round(w * .6 / Math.max(1, S.kids.length)));
    return N;
  };

  /* ---------- flow ---------- */
  P.resolve = function (S, ref) {
    if (!ref) return null;
    var c = ref.k === "c" ? P.CARDS[ref.id] : P.DYN[ref.fn] ? P.DYN[ref.fn](S, ref.a || {}) : null;
    if (!c) return null;
    if (c.when && !ref.p && !c.when(S)) return null;
    var o = (typeof c.o === "function" ? c.o(S) : c.o).filter(function (x) { return !x.when || x.when(S); });
    if (c.cancel) o = o.concat([{ l: c.cancel === true ? "Never mind" : c.cancel, back: true }]);
    return { id: c.id || ref.fn, tag: c.tag || "", t: typeof c.t === "function" ? c.t(S) : c.t, d: typeof c.d === "function" ? c.d(S) : c.d, o: o, why: c.why, ret: c.ret, deltas: c.deltas, big: c.big };
  };
  function next(S) {
    var guard = 0;
    while (guard++ < 200) {
      if (!S.queue.length) plan(S);
      var ref = S.queue.shift();
      if (!ref) return;
      if (ref.k === "end") { S.over = true; S.cur = null; S.queue = []; S.end = P.summary(S); return; }
      if (ref.k === "x") { P.EXEC[ref.fn](S, ref.a); continue; }
      if (ref.k === "hub") { S.cur = ref; return; }
      if (P.resolve(S, ref)) { var raw = ref.k === "c" && P.CARDS[ref.id]; if (raw && raw.pre && !ref.p) { raw.pre(S); ref.p = 1; } S.cur = ref; return; }
    }
  }
  P.view = function (S) {
    if (S.res) return { type: "result", res: S.res };
    if (!S.over && !S.cur) next(S);
    if (S.over) return { type: "end", end: S.end };
    if (S.cur.k === "hub") return { type: "hub", hub: P.hub(S) };
    return { type: "card", card: P.resolve(S, S.cur) };
  };
  P.choose = function (S, i) {
    var card = P.resolve(S, S.cur), o = card && card.o[i];
    if (!o || o.dis) return false;
    if (o.back) { S.cur = card.ret ? (typeof card.ret === "string" ? { k: "d", fn: card.ret } : card.ret) : null; return true; }
    if (o.go) { if (o.pre) o.pre(S); S.cur = { k: "d", fn: o.go, a: o.a || {} }; return true; }
    var before = snap(S), qlen = S.queue.length;
    S.cur = null;
    if (o.e) E(S, o.e);
    if (o.f) for (var k in o.f) S.f[k] = o.f[k];
    var text = typeof o.r === "function" ? o.r(S) : o.r;
    if (o.log) log(S, o.log === true ? o.l : o.log);
    if (o.skip || text == null || text === "") return true;
    S.res = { title: card.t, pick: o.l, text: text, d: diff(before, snap(S)), why: o.why || card.why, money: S.mode === "adult" ? "Net worth" : "Money" };
    return true;
  };
  P.advance = function (S) { S.res = null; };

  function draw(S, pool, n) {
    var ok = pool.filter(function (c) { return S.used.indexOf(c.id) < 0 && (!c.when || c.when(S)); }), out = [];
    while (out.length < n && ok.length) {
      var tot = ok.reduce(function (s, c) { return s + (c.w || 1); }, 0), r = R() * tot, i = 0;
      for (; i < ok.length - 1; i++) { r -= ok[i].w || 1; if (r <= 0) break; }
      out.push(ok[i]); S.used.push(ok[i].id); ok.splice(i, 1);
    }
    return out;
  }
  function plan(S) {
    if (S.mode === "adult") { S.queue.push({ k: "hub" }); return; }
    var D = S.mode === "child" ? P.KID : P.TEEN;
    if (S.age > D.end) { S.queue.push({ k: "end" }); return; }
    S.ys = snap(S);
    (D.cp[S.age] || []).forEach(function (id) { S.queue.push({ k: "c", id: id }); });
    if (S.used.length > D.week.length + D.ev.length - 6) S.used = S.used.slice(-6);
    draw(S, D.week, 3).forEach(function (c) { S.queue.push({ k: "c", id: c.id }); });
    if (chance(.6)) draw(S, D.ev, 1).forEach(function (c) { S.queue.push({ k: "c", id: c.id }); });
    S.queue.push({ k: "x", fn: "yearEnd" }, { k: "d", fn: "recap" });
  }
  P.EXEC.yearEnd = function (S) {
    var notes = [];
    if (S.mode === "teen") {
      var f = S.f, inc = 0;
      if (f.job === 10) inc = 5500; else if (f.job === 25) inc = 14000; else if (f.job === 5) inc = 3500;
      if (f.lead) inc *= 1.08;
      if (inc) { S.cash += inc; notes.push("Your job paid " + money(inc) + " this year."); if (f.job === 25) { E(S, { smarts: -3, health: -2 }); } }
      if (f.roth && S.cash >= 2000) { S.cash -= 2000; S.invest += 2000; notes.push("You put $2,000 into your Roth IRA."); }
      if (S.invest) S.invest *= 1.069;
      if (f.car) { var c = f.carloan ? 7000 : f.carfam ? 1500 : 2800; S.cash -= c; notes.push("The car cost you " + money(c) + " in gas, insurance and repairs."); }
      if (f.vapeHabit) { S.cash -= 800; E(S, { health: -2 }); notes.push("Vaping cost about $800 and some of your wind."); }
      if (f.spender && inc) { S.cash -= Math.min(S.cash, inc * .7); }
      else if (!f.saver && inc) { S.cash -= Math.min(S.cash, inc * .4); }
      if (S.cash < 0) { notes.push("You are out of money and owe your parents " + money(-S.cash) + "."); E(S, { happy: -3, bonds: -2 }); }
      if (f.honors) E(S, { smarts: 1 });
      if (f.sport) E(S, { health: 1 });
    } else {
      if (S.f.saver) { S.cash += 60; }
      if (S.f.reader) E(S, { smarts: 1 });
      if (S.f.active) E(S, { health: 1 });
    }
    S.happy = clamp(S.happy + (58 - S.happy) * .12, 0, 100);
    S.hsum += S.happy; S.hn++;
    S.ynotes = notes;
  };
  P.DYN.recap = function (S) {
    var D = S.mode === "child" ? P.KID : P.TEEN, last = S.age >= D.end;
    var d = diff(S.ys, snap(S)), lines = (S.ynotes || []).join(" ");
    var mood = d.happy + d.health + d.smarts + d.bonds;
    var open = mood > 8 ? "A strong year." : mood > 0 ? "A decent year." : mood > -8 ? "An up and down year." : "A rough year. Next year is a fresh start.";
    return { tag: "Year in review", t: "Age " + S.age + " in review", d: open + (lines ? " " + lines : ""), deltas: d,
      o: [{ l: last ? (S.mode === "child" ? "See how childhood turned out" : "Graduation day") : "Turn " + (S.age + 1), skip: true, r: function (S) { S.age++; return null; } }] };
  };

  /* ---------- adult helpers ---------- */
  function jobOf(S) { if (!S.job) return null; return P.SPECIAL_JOBS[S.job] || P.CAREERS.filter(function (c) { return c.id === S.job; })[0]; }
  function f0(c) { return c.pay < 45000 ? .84 : .66; }
  function startPay(S, c) { return Math.round(c.pay * f0(c) * M.loc[S.loc].wage); }
  function salary(S) {
    var j = jobOf(S); if (!j) return 0;
    if (S.job === "military") return 29000 + Math.min(S.mil.yrs, 20) * 2700;
    if (S.job === "biz") return S.biz.inc;
    if (S.job === "resident") return 68000;
    var p = j.pay * (f0(j) + (1 - f0(j)) * (1 - Math.exp(-S.exp / 9))) * S.perf * M.loc[S.loc].wage;
    if (j.ms && has(S, "master")) p *= 1.15;
    if (S.f.ged) p *= .93;
    if (!S.car && S.loc !== "city") p *= .88;
    return Math.round(p);
  }
  function tax(g, m) { var x = m ? g / 2 : g; return g * (x <= 30000 ? .09 : x <= 60000 ? .14 : x <= 110000 ? .19 : x <= 200000 ? .24 : .30); }
  function annuity(p, r, n) { return p * r / (1 - Math.pow(1 + r, -n)); }
  function leaveJob(S) { if (S.job && S.job !== "military" && S.job !== "biz") S.xp[S.job] = S.exp; S.job = null; }
  function takeJob(S, id) {
    var c = P.CAREERS.filter(function (x) { return x.id === id; })[0];
    var other = 0; for (var k in S.xp) if (k !== id) other += S.xp[k];
    if (S.job && S.job !== id) other += S.exp;
    leaveJob(S);
    S.job = id; S.exp = Math.round((S.xp[id] || 0) + other * .25); S.perf = 1 + (S.perf - 1) * .5; S.retired = false; S.jobs++;
    if (c.fee) S.cash -= c.fee;
    S.seen.work = 1; log(S, "Started work as a " + c.n.toLowerCase() + ".");
    return c;
  }
  function enroll(S, o) {
    leaveJob(S);
    S.school = { n: o.n, left: o.left, cost: o.cost || 0, risk: o.risk || 0, creds: o.creds || [], paid: o.paid || 0, stipend: o.stipend || 0, kind: o.kind };
    S.seen[o.kind] = 1; log(S, "Started " + o.n + ".");
  }
  function tuition(S, type) {
    var t = { cc: 4210, pub: 12290, priv: 46350 }[type];
    var aid = { cc: { low: 4210, mid: 1700, high: 0 }, pub: { low: 9500, mid: 3500, high: 0 }, priv: { low: 30000, mid: 20000, high: 6000 } }[type][S.tier];
    var sch = S.smarts >= 80 ? (type === "priv" ? 12000 : 5000) : S.smarts >= 65 ? (type === "priv" ? 6000 : 2500) : 0;
    if (S.f.scholar) sch += 2000; if (type === "cc") sch = Math.min(sch, 1500);
    var net = Math.max(0, t - aid - sch);
    if (has(S, "gibill")) net = type === "priv" ? Math.max(0, t - 30908) : 0;
    else if (S.parentsAlive) net *= (1 - { low: 0, mid: .2, high: .7 }[S.tier]);
    return Math.round(net / 100) * 100;
  }
  function finishSchool(S, Y) {
    var sc = S.school; S.school = null;
    sc.creds.forEach(function (c) { cred(S, c); });
    if (sc.kind === "service") { Y.notes.push("Your service year is done. You came home with stories and people who would do anything for you."); return; }
    if (sc.kind === "med") { S.job = "resident"; S.resLeft = 4; S.exp = 0; Y.notes.push("You graduated from medical school. Residency starts now: four years of long shifts at about $68,000."); log(S, "Graduated from medical school."); return; }
    Y.notes.push("You finished " + sc.n + "."); log(S, "Finished " + sc.n + ".");
    S.queue.push({ k: "d", fn: "dec_job", a: { grad: 1 } });
  }
  function meet(S) {
    var n = pick(P.NAMES.partner);
    S.partner = { n: n, q: clamp(58 + gauss() * 9 + (S.bonds - 50) / 5, 35, 85), status: "dating", yrs: 0, works: true, pay: Math.round((38000 + R() * 42000) / 1000) * 1000 };
    return n;
  }
  function baby(S, how) {
    var used = S.kids.map(function (k) { return k.n; }), n; do { n = pick(P.NAMES.kid); } while (used.indexOf(n) >= 0 && used.length < P.NAMES.kid.length);
    S.kids.push({ n: n, age: 0 }); E(S, { bonds: 6, happy: 4 }); S.seen.kids = 1;
    log(S, how === "adopt" ? "Adopted " + n + "." : n + " was born.");
    if (!S.care) S.queue.unshift({ k: "d", fn: "care" });
    return n;
  }
  function sellHome(S) { var h = S.home; if (!h) return 0; var eq = h.value * .94 - h.mort; S.cash += eq; S.home = null; S.housing = "rent"; return eq; }
  function divorce(S) {
    var p = S.partner; if (!p) return;
    if (S.home) sellHome(S);
    S.cash = S.cash > 0 ? S.cash / 2 : S.cash; S.invest /= 2; S.cash -= 11300;
    E(S, { happy: -14, bonds: -6 }); S.f.divorced = (S.f.divorced || 0) + 1; S.partner = null; S.care = S.kids.some(function (k) { return k.age < 5; }) ? "daycare" : null;
    log(S, "Divorced after " + p.yrs + " years with " + p.n + ".");
  }
  function retire(S) {
    var j = jobOf(S);
    if (j && j.pen && S.exp >= 10) S.pension += Math.round(S.lastPay * Math.min(.6, S.exp * .02));
    if (S.biz) { S.cash += S.biz.inc * 1.5; S.biz = null; }
    leaveJob(S); if (S.job) S.job = null; S.retired = true; S.seen.retired = 1; log(S, "Retired at " + S.age + ".");
  }
  function claimSS(S) {
    var avg = S.workYears ? S.earnSum / Math.max(S.workYears, 35) : 0;
    var base = S.workYears >= 10 ? Math.min(48000, 9000 + .28 * avg) : 0;
    var f = S.age <= 62 ? .7 : S.age >= 70 ? 1.24 : 1 - (67 - Math.min(67, S.age)) * .06 + Math.max(0, S.age - 67) * .08;
    S.ss = Math.round(base * f); return S.ss;
  }
  P.h = { E: E, has: has, cred: cred, money: money, short: short, chance: chance, pick: pick, clamp: clamp, gauss: gauss, worth: worth, log: log, jobOf: jobOf, salary: salary, startPay: startPay,
    takeJob: takeJob, leaveJob: leaveJob, enroll: enroll, tuition: tuition, meet: meet, baby: baby, sellHome: sellHome, divorce: divorce, retire: retire, claimSS: claimSS, annuity: annuity, R: R };

  var FOCUS = {
    grind: { l: "Grind at work", n: "Faster raises. Costs time with people.", perf: .012, happy: -2, bonds: -3, health: -1 },
    people: { l: "People first", n: "Family, friends, your partner.", bonds: 4, happy: 2, pq: 5 },
    self: { l: "Take care of yourself", n: "Sleep, sweat, checkups.", health: 3, happy: 1 },
    learn: { l: "Learn something", n: "A skill, a course, a stack of books.", smarts: 4, perf: .006 },
    serve: { l: "Give back", n: "Volunteer, coach, help out.", bonds: 2, happy: 2, serve: 1 },
    coast: { l: "Coast and enjoy", n: "Fun now. About $2,500.", happy: 3 },
    sstudy: { l: "Study hard", n: "Grades first.", smarts: 5, happy: -1 },
    swork: { l: "Work 25 hours a week", n: "About $15,000. Grades suffer.", smarts: 1, happy: -2, health: -1 },
    ssocial: { l: "Live the social life", n: "Friends for life. Riskier grades.", bonds: 5, happy: 3, smarts: 1 },
    sbal: { l: "Keep a balance", n: "Some work, some study, some fun.", smarts: 3, bonds: 1 },
    rfam: { l: "Family and grandkids", n: "", bonds: 5, happy: 2, pq: 3 },
    travel: { l: "Travel", n: "About $6,000.", happy: 4, smarts: 1 },
    rvol: { l: "Volunteer", n: "", bonds: 3, happy: 2, serve: 1 },
    ractive: { l: "Stay active", n: "", health: 3, happy: 1 },
    rwork: { l: "Work part time", n: "About $18,000.", smarts: 1 },
    rest: { l: "Rest", n: "", happy: 1, health: -1 }
  };
  P.FOCUS = FOCUS;
  function focusSet(S) { return S.retired ? ["rfam", "travel", "rvol", "ractive", "rwork", "rest"] : S.school ? ["sstudy", "sbal", "swork", "ssocial"] : ["grind", "people", "self", "learn", "serve", "coast"]; }

  /* ---------- one adult year ---------- */
  function runYear(S, focus) {
    var Y = { notes: [], net: 0, out: 0 }, L = M.loc[S.loc], j = jobOf(S), p = S.partner, F = FOCUS[focus] || {};
    var together = p && p.status !== "dating", married = p && p.status === "married";
    /* income */
    var gross = 0, pay = 0;
    if (S.school) { gross += focus === "swork" ? 15000 : focus === "sbal" ? 6000 : 0; gross += S.school.paid + S.school.stipend; }
    else if (S.job) {
      pay = salary(S); if (j.swing) pay = Math.round(pay * (1 + (R() * 2 - 1) * j.swing));
      gross += pay; S.exp++; S.workYears++; S.earnSum += pay; S.lastPay = pay;
    } else if (S.f.benefits) { gross += 9000; S.f.benefits = 0; }
    if (focus === "rwork") gross += 18000;
    gross += S.ss + S.pension;
    if (together && p.works) gross += p.pay * L.wage;
    var net = gross - tax(gross, married);
    /* retirement saving */
    var inv = 0;
    if (pay && S.saveRate) { inv = pay * S.saveRate; S.invest += inv + (j.ben ? Math.min(.03, S.saveRate * .5) * pay : 0); }
    /* spending */
    var hh = together ? 1.55 : 1;
    var living = M.live[S.life] * hh * L.cost * clamp(net / (38000 * hh), .72, 1) + ((j && !j.ben) || (!j && !S.school && !S.retired) ? (net < 32000 ? 1800 : 4500) : 0);
    living += Math.max(0, net - 40000 * hh) * { frugal: .1, normal: .38, lavish: .6 }[S.life];
    if (S.job === "military") living += 5000;
    else if (S.housing === "parents") living *= .6;
    var housing = 0, h = S.home, minors = S.kids.filter(function (k) { return k.age < 19; }).length;
    if (S.housing === "own" && h) {
      housing = h.value * .022;
      if (h.mort > 0) {
        var hi = h.mort * M.mortRate, hp = Math.min(h.pay, h.mort + hi); h.mort = Math.max(0, h.mort + hi - hp); housing += hp;
        if (h.pmi) { housing += h.mort * .007; if (h.mort < h.value * .8) h.pmi = 0; }
        if (h.mort <= 0) { Y.notes.push("You made the last mortgage payment. The house is yours."); log(S, "Paid off the house."); }
      }
      h.value *= 1 + M.homeGrow + gauss() * .035;
    } else if (S.job === "military") housing = 0;
    else if (S.housing === "parents") housing = S.f.payrent ? 7200 : 3000;
    else housing = M.rentYear * L.house * (minors ? 1.3 : 1) * (S.life === "lavish" ? 1.35 : S.life === "frugal" && hh === 1 && !minors ? .62 : 1);
    var car = S.loc === "city" ? 1700 : 600;
    if (S.car) { car = S.car.run * L.cost + (together ? 4200 : 0); if (S.car.left > 0) { car += S.car.pay; S.car.left--; } S.car.age++; }
    var kids = 0;
    S.kids.forEach(function (k, i) {
      if (k.age < 18) { kids += M.kidYear * (i ? .8 : 1) * L.cost; if (k.age < 5) kids += S.care === "daycare" ? M.daycare * L.cost : S.care === "family" ? 2500 : 0; }
      else if (k.col > 0) { kids += k.col; k.colYrs--; if (k.colYrs <= 0) k.col = 0; }
    });
    var school = S.school ? S.school.cost : 0, loanPay = 0;
    if (S.loans > 0) {
      var li = S.loans * M.loanRate;
      if (S.school) S.loans += li;
      else { if (!S.loanPay || S.loanPay < li * 1.15) S.loanPay = annuity(S.loans, M.loanRate, 10); loanPay = Math.min(S.loans + li, S.loanPay); S.loans = S.loans + li - loanPay; if (S.loans < 1) { S.loans = 0; S.loanPay = 0; Y.notes.push("Student loans: paid off."); log(S, "Paid off student loans."); } }
    }
    var give = gross * S.giveRate; S.given += give;
    var extra = (focus === "coast" ? 2500 : focus === "travel" ? 6000 : focus === "learn" ? 600 : 0) + (S.f.chronic ? 2500 : 0) + (S.hab.smoke ? 2400 : 0) + (S.hab.drink === 2 ? 3000 : 0) + (S.f.gamble ? 4000 : 0);
    var out = living + housing + car + kids + school + loanPay + give + extra;
    S.cash += net - inv - out;
    if (school && S.cash < 0) { var b = Math.min(school + 12000, -S.cash); S.loans += b; S.cash += b; Y.borrow = b; S.f.borrowed = 1; }
    if (S.cash < 0 && S.invest > 0) {
      var pen = S.retired || S.age >= 60 ? 1 : .8, dr = Math.min(S.invest, -S.cash / pen); S.invest -= dr; S.cash += dr * pen;
      if (pen < 1 && dr > 500) Y.notes.push("You pulled " + money(dr) + " out of retirement savings to cover bills, and lost a fifth of it to penalties.");
    }
    if (S.cc > 0) { S.cc *= 1 + M.ccRate; if (S.cash > 0) { var cp = Math.min(S.cc, S.cash); S.cc -= cp; S.cash -= cp; if (S.cc < 1) { S.cc = 0; Y.notes.push("Credit cards: paid off."); } } }
    if (S.cash < 0) { S.cc += -S.cash; S.cash = 0; }
    S.invest *= Math.max(.5, 1 + M.stockMean + gauss() * M.stockSd);
    if (S.saveRate > 0 && S.cash > out * .5) { var sw = S.cash - out * .5; S.cash -= sw; S.invest += sw; }
    Y.net = net; Y.out = out; Y.gross = gross;
    /* body, mind, people */
    var dh = (S.age < 30 ? .3 : S.age < 45 ? -.4 : S.age < 60 ? -.9 : S.age < 75 ? -1.5 : -2.2) + [-.9, .2, 1][S.hab.ex] + (S.hab.smoke ? -1.5 : 0) + (S.hab.drink === 2 ? -1.3 : 0) + (S.hab.diet ? .4 : 0) - (j ? j.stress * .25 : 0) - (S.f.chronic ? .6 : 0) + (S.f.athlete ? .3 : 0) + (S.job === "military" ? 1 : 0);
    var comm = S.comm === "faith" || S.comm === "club";
    var db = -1.6 + (p ? (p.q > 50 ? 1.2 : -.5) : 0) + (S.kids.length ? .8 : 0) + (S.loc === "home" && S.parentsAlive ? .8 : 0) + (comm ? 1.5 : S.comm === "lite" ? .5 : 0) - (j ? Math.max(0, j.hours) * .5 : 0) + (S.housing === "parents" ? .5 : 0) - (S.bonds > 80 ? 1 : 0) + (S.grand ? .6 : 0);
    var per = Math.max(8000, gross / hh);
    var target = 52 + (j ? j.joy * 3 : 0) + (S.bonds - 50) * .25 + (S.health - 50) * .15 + clamp(Math.log(per / 55000) / Math.LN2 * 5, -8, 7)
      + (S.life === "frugal" ? -1.5 : S.life === "lavish" ? 2 : 0) + (S.cc > 2000 ? -6 : 0) + (S.loans > 60000 ? -2 : 0)
      + (p ? (married ? (p.q > 60 ? 5 : p.q < 35 ? -6 : 1) : (p.q > 55 ? 3 : -1)) : (S.bonds < 35 ? -3 : 0))
      + (S.kids.length ? 2 - S.kids.filter(function (k) { return k.age < 5; }).length * 2 : 0) + (S.comm !== "none" ? 2 : 0) + (S.giveRate > 0 || S.serve > 0 ? 1 : 0)
      + (S.housing === "parents" && S.age > 24 ? -3 : 0) + (!S.job && !S.school && !S.retired ? -8 : 0) + (S.retired ? 2 : 0) + (S.f.chronic ? -3 : 0) + (S.hab.drink === 2 ? -2 : 0);
    S.health = clamp(S.health + dh + (F.health || 0), 0, 100);
    S.bonds = clamp(S.bonds + db + (F.bonds || 0), 0, 100);
    S.smarts = clamp(S.smarts + (S.school ? 2 : -.2) + (F.smarts || 0), 0, 100);
    S.happy = clamp(S.happy + (target - S.happy) * .3 + (F.happy || 0) + gauss() * 1.5, 0, 100);
    if (F.perf && S.job) S.perf = Math.min(1.45, S.perf + F.perf);
    if (F.serve) S.serve++;
    if (focus === "travel") S.f.trips = (S.f.trips || 0) + 1;
    if (p) { p.q = clamp(p.q - 1.5 + (F.pq || 0) + (focus === "grind" ? -3 : 0) + (S.cc > 2000 ? -3 : 0) + (comm ? 1 : 0) + (S.kids.some(function (k) { return k.age < 5; }) ? -1.5 : 0) + (S.happy > 65 ? 1 : S.happy < 40 ? -2 : 0) + gauss() * 2, 0, 100); p.yrs++; if (married) p.my = (p.my || 0) + 1; }
    S.hsum += S.happy; S.hn++;
    S.age++; S.wk = 0; S.did = {};
    /* kids grow */
    S.kids.forEach(function (k, i) { k.age++; if (k.age === 18) S.queue.push({ k: "d", fn: "kid18", a: { i: i } }); if (k.age === 5) Y.notes.push(k.n + " started kindergarten."); });
    if (S.care === "spouse" && !S.kids.some(function (k) { return k.age < 5; })) { S.care = null; if (p) p.works = true; Y.notes.push((p ? p.n : "Your partner") + " went back to work."); }
    if (S.care && !S.kids.some(function (k) { return k.age < 5; })) S.care = null;
    /* school */
    if (S.school) {
      var sc = S.school; sc.left--;
      if (sc.left <= 0) finishSchool(S, Y);
      else if (sc.risk && !sc.warned) {
        var pf = clamp((62 - S.smarts) / 90, .03, .45) + (focus === "swork" ? .08 : focus === "ssocial" ? .07 : focus === "sstudy" ? -.08 : 0);
        if (chance(pf)) { sc.warned = 1; S.queue.push({ k: "d", fn: "struggle" }); }
      }
    }
    if (S.job === "resident") { S.resLeft--; if (S.resLeft <= 0) { cred(S, "md"); takeJob(S, "physician"); Y.notes.push("Residency is over. You are a board-certified physician."); } }
    /* military */
    if (S.job === "military") {
      var m = S.mil; m.yrs++; m.term--;
      if (chance(.012)) { E(S, { health: -14 }); Y.notes.push("You were injured in training. The recovery was long."); }
      if (m.yrs >= 20) { S.pension += Math.round((29000 + 20 * 2700) * .4); cred(S, "gibill"); cred(S, "vet"); S.job = null; S.f.career20 = 1; Y.notes.push("Twenty years of service. You retire from the military with a pension of " + money(S.pension) + " a year."); log(S, "Retired from the military after 20 years."); S.queue.push({ k: "d", fn: "dec_job", a: { grad: 1 } }); }
      else if (m.term <= 0) S.queue.push({ k: "d", fn: "milchoice" });
    }
    /* business */
    if (S.job === "biz") {
      var bz = S.biz, hz = (bz.yrs < 1 ? .2 : bz.yrs < 5 ? .108 : bz.yrs < 10 ? .07 : .03) * (S.f.hustle ? .7 : 1) * (S.smarts > 70 ? .85 : 1) * (focus === "grind" ? .85 : 1);
      if (chance(hz)) { S.job = null; S.biz = null; S.f.bizfail = 1; S.queue.push({ k: "c", id: "e_bizfail" }); }
      else { bz.yrs++; bz.inc = Math.round(clamp(bz.inc * (1.06 + gauss() * .2), 12000, 240000)); if (bz.yrs === 10) { S.f.biz10 = 1; Y.notes.push("Ten years in business. Two out of three never get here."); log(S, "The business turned ten."); } }
    }
    /* work luck */
    if (j && S.job && !P.SPECIAL_JOBS[S.job]) {
      if (chance(j.lay * (S.perf > 1.2 ? .7 : 1))) S.queue.push({ k: "c", id: "e_layoff" });
      else if (chance(.05 + (focus === "grind" ? .05 : 0) + (S.smarts - 50) / 900) && S.perf < 1.4) { S.perf += .05; Y.notes.push("You got promoted. Your pay went up."); }
    }
    if (S.housing === "parents" && !S.school && S.age >= 24 && !S.f.payrent && S.parentsAlive) S.queue.push({ k: "c", id: "e_moveout" });
    if (S.car && S.car.age >= S.car.life) { S.car = null; S.queue.push({ k: "d", fn: "dec_car", a: { dead: 1 } }); }
    /* forced life moments */
    if (p && married && p.q < 30 && S.age - (S.f.patch || 0) >= 4) { S.f.patch = S.age; S.queue.push({ k: "c", id: "e_patch" }); }
    if (p && !married && p.yrs >= 3 && chance(.35)) S.queue.push({ k: "c", id: "e_where" });
    if (S.parentsAlive && S.age >= 44 && chance(.045 + (S.age - 44) * .007)) S.queue.push({ k: "c", id: "e_parentdeath" });
    if (p && married && S.age > 68 && chance(.00005 * Math.exp(.092 * S.age))) S.queue.push({ k: "c", id: "e_widow" });
    if ((S.age === 62 || S.age === 67 || S.age === 70) && (!S.retired || !S.ss)) S.queue.push({ k: "d", fn: "retireQ" });
    if (S.cc > 40000 && S.cc > Math.max(gross, 25000)) S.queue.push({ k: "c", id: "e_bankrupt" });
    else if (S.cc > 9000 && S.age - (S.f.debtWarn || 0) >= 4) { S.f.debtWarn = S.age; S.queue.push({ k: "c", id: "e_debt" }); }
    if (!S.partner && S.age < 60 && chance(.09 + (S.f.charm ? .05 : 0))) S.queue.push({ k: "c", id: "e_meet" });
    if (!S.queue.length && chance(.5)) { if (S.used.length > 14) S.used = S.used.slice(-14); draw(S, P.ADULT.ev, 1).forEach(function (c) { S.queue.push({ k: "c", id: c.id }); }); }
    /* mortality */
    var q = .000034 * Math.exp(.092 * S.age) * Math.exp((55 - S.health) / 30) * (S.hab.smoke ? 1.9 : 1) * (comm ? .88 : 1) * (S.bonds < 25 ? 1.26 : 1) * (S.hab.ex === 2 ? .85 : 1);
    q = Math.max(q, .0007);
    if (chance(q) || S.age >= 105) { S.dead = true; S.queue = [{ k: "end" }]; }
    return Y;
  }
  P.live = function (S, focus, years) {
    var before = snap(S), notes = [], n = 0, net = 0, out = 0, a0 = S.age;
    S.focus = focus; S.cur = null;
    while (n < years) { var Y = runYear(S, focus); n++; net += Y.net; out += Y.out; notes = notes.concat(Y.notes); if (S.over || S.queue.length) break; }
    var txt = n > 1 ? "Ages " + a0 + " to " + (S.age - 1) + ". Each year you brought home about " + money(net / n) + " and spent about " + money(out / n) + "."
      : "You brought home " + money(net) + " after taxes and spent " + money(out) + ".";
    if (n < years && !S.dead) txt += " Then life interrupted.";
    if (S.cc > 0) txt += " You are carrying " + money(S.cc) + " on credit cards at 19% interest.";
    if (notes.length) txt += " " + notes.slice(-5).join(" ");
    if (S.dead) txt += " This was your last year.";
    S.res = { title: n > 1 ? n + " years go by" : "Age " + a0, pick: FOCUS[focus].l, text: txt, d: diff(before, snap(S)), money: "Net worth" };
  };
  P.week = function (S) {
    S.wk = 1; S.cur = null; S.ws = snap(S);
    if (S.used.length > 16) S.used = S.used.slice(-10);
    draw(S, P.ADULT.week, 3).forEach(function (c) { S.queue.push({ k: "c", id: c.id }); });
    S.queue.push({ k: "d", fn: "weekRecap" });
  };
  P.DYN.weekRecap = function (S) {
    return { tag: "One week", t: "That was one week", d: "Fifty-two of these make a year. Small choices repeat, and repeated choices become your life.", deltas: diff(S.ws, snap(S)), o: [{ l: "Back to the big picture", skip: true, r: function () { return null; } }] };
  };
  P.decide = function (S, id) { S.cur = { k: "d", fn: "dec_" + id }; };

  P.status = function (S) {
    var L = [], j = jobOf(S), p = S.partner;
    if (S.mode !== "adult") return L;
    L.push(["Work", S.school ? S.school.n + " (" + S.school.left + " yr left)" : j ? j.n + ", " + short(salary(S)) + "/yr" : S.retired ? "Retired" : "No job"]);
    L.push(["Home", (S.housing === "own" ? "Own, " + short(S.home.value) + (S.home.mort > 0 ? ", owe " + short(S.home.mort) : ", paid off") : S.housing === "parents" ? "With your parents" : S.job === "military" ? "Base housing" : "Renting") + " in " + M.loc[S.loc].n]);
    L.push(["Family", (p ? (p.status === "married" ? "Married to " : p.status === "living" ? "Living with " : "Dating ") + p.n : "Single") + (S.kids.length ? ", " + S.kids.length + (S.kids.length > 1 ? " kids" : " kid") : "")]);
    L.push(["Money", short(S.cash) + " cash, " + short(S.invest) + " invested" + (S.loans > 0 ? ", " + short(S.loans) + " student loans" : "") + (S.cc > 0 ? ", " + short(S.cc) + " on cards" : "")]);
    L.push(["Wheels", S.car ? S.car.n : "No car"]);
    return L;
  };
  P.hub = function (S) {
    var j = jobOf(S), line;
    if (S.school) line = "You are in " + S.school.n + ".";
    else if (S.job === "military") line = "You serve in the U.S. military. Year " + (S.mil.yrs + 1) + ".";
    else if (S.job === "biz") line = "You run your own business. Year " + (S.biz.yrs + 1) + ".";
    else if (j) line = "You work as a " + j.n.toLowerCase() + ".";
    else if (S.retired) line = "You are retired.";
    else line = "You have no job and no classes. Bills keep coming. Open Big decisions to find work or training.";
    if (S.cc > 0) line += " You owe " + money(S.cc) + " on credit cards.";
    else if (S.cash > 20000 && !S.saveRate && !S.retired) line += " You have cash sitting idle. Saving and debt, under Big decisions, can put it to work.";
    var fs = focusSet(S);
    return { title: "Age " + S.age, line: line, status: P.status(S), focus: fs.map(function (id) { return { id: id, l: FOCUS[id].l, n: FOCUS[id].n }; }),
      last: fs.indexOf(S.focus) >= 0 ? S.focus : fs[0], canWeek: !S.wk,
      decisions: P.DECISIONS.filter(function (d) { return !d.when || d.when(S); }).map(function (d) { return { id: d.id, l: d.l, n: d.n(S) }; }) };
  };

  /* ---------- endings ---------- */
  P.summary = function (S) {
    var avg = S.hn ? S.hsum / S.hn : S.happy, w = worth(S), o = { mode: S.mode, name: S.name + " " + S.last, age: S.age, happy: Math.round(avg), worth: Math.round(w) };
    if (S.mode !== "adult") {
      var b = [], f = S.f;
      if (S.mode === "child") {
        if (f.reader) b.push(["Reader", "reading"]); if (f.sleeper) b.push(["Good sleeper", "sleep"]); if (f.saver) b.push(["Saver", "selfcontrol"]);
        if (f.active) b.push(["Mover", "active"]); if (f.kind) b.push(["Kind friend", "bullying"]); if (f.honest) b.push(["Truth teller", "selfcontrol"]); if (f.music) b.push(["Musician", "music"]);
        o.title = "Childhood, done"; o.line = b.length >= 4 ? "You built habits that tend to follow people for life." : b.length >= 2 ? "You built a few solid habits and left room to grow." : "You had fun. The habits can still come.";
      } else {
        var gpa = clamp(.6 + S.smarts / 100 * 3.5, 0, 4);
        o.gpa = gpa.toFixed(1); o.drop = !!f.dropout;
        if (gpa >= 3.5) b.push(["Honor roll", "gpa"]); if (f.dc) b.push(["College credits banked", "dual"]); if (f.roth) b.push(["Investor at 16", "roth"]);
        if (f.sport || f.arts) b.push(["Team player", "active"]); if (f.service) b.push(["Volunteer", "volunteer"]); if (!f.vapeHabit && !f.record) b.push(["Clean slate", "substances"]);
        if (f.job) b.push(["Paycheck earner", "jobhours"]);
        o.title = f.dropout ? "You left school early" : "Graduation day";
        o.line = f.dropout ? "No diploma, a head start on work, and a harder road to most careers. A GED is still open to you." : "GPA " + o.gpa + ", " + money(S.cash + S.invest) + " to your name" + (f.record ? ", and a mark on your record" : "") + ".";
      }
      o.badges = b; o.score = Math.round((S.happy + S.health + S.smarts + S.bonds) / 4); o.next = S.mode === "child" ? "teen" : "adult";
      return o;
    }
    var p = S.partner, my = p && p.my || 0;
    var wealth = w <= 0 ? 0 : clamp(Math.log(w / 5000) / Math.log(600) * 100, 0, 100);
    var contrib = clamp(S.given / 2500 + S.serve * 4 + S.kids.length * 9 + (S.comm !== "none" ? 8 : 0) + (S.mil ? 10 : 0), 0, 100);
    var people = clamp(S.bonds + (my > 25 ? 8 : 0) + (S.grand ? 5 : 0), 0, 100), long = clamp((S.age - 55) / 38 * 100, 0, 100);
    o.parts = [["Joy", Math.round(avg)], ["People", Math.round(people)], ["Years", Math.round(long)], ["Wealth", Math.round(wealth)], ["Giving back", Math.round(contrib)]];
    o.score = Math.round(avg * .3 + people * .25 + long * .15 + wealth * .15 + contrib * .15);
    var top = function () { for (var i = S.creds.length - 1; i >= 0; i--) if (["md", "jd", "pharmd", "master"].indexOf(S.creds[i]) >= 0) return true; return false; };
    o.ribbon = S.kids.length >= 3 && S.bonds >= 60 ? "The Family Rock" : S.given >= 150000 || S.serve >= 20 ? "The Giver" : S.f.bankrupt && w > 250000 ? "The Comeback" : w >= 2000000 ? "The Builder"
      : S.f.career20 ? "The Career Soldier" : S.f.biz10 ? "The Founder" : top() ? "The Scholar" : S.moves >= 2 || (S.f.trips || 0) >= 6 ? "The Wanderer" : S.age >= 92 ? "The Long Hauler" : avg >= 68 ? "The Contented" : S.bonds < 30 ? "The Lone Wolf" : "The Steady One";
    o.title = S.dead ? "A life, complete" : "Your life so far";
    o.line = S.name + " " + S.last + " lived to " + S.age + (S.kids.length ? ", raised " + S.kids.length + (S.kids.length > 1 ? " children" : " child") : "") + (my ? ", was married " + my + " years" : "") + ", and left " + (w >= 0 ? short(w) : "debts of " + short(-w)) + ".";
    var sn = S.seen;
    o.roads = [["College", sn.uni || sn.cc], ["A trade", sn.trade], ["Military service", sn.military], ["Your own business", sn.biz], ["Marriage", sn.married], ["Children", sn.kids], ["Owning a home", sn.home], ["Moving away", sn.moved], ["A faith or community group", sn.comm], ["Grad school", sn.grad], ["A service year", sn.service]];
    var A = []; var add = function (c, t) { if (c) A.push(t); };
    add(sn.home, "Homeowner"); add(w >= 1000000, "Millionaire"); add(my >= 50, "Golden anniversary"); add(S.age >= 90, "Ninety and counting"); add(S.kids.length >= 4, "Full house");
    add(sn.military, "Served"); add(S.f.biz10, "Ten years in business"); add(S.given >= 100000, "Gave $100,000"); add((sn.uni || sn.cc) && !S.f.borrowed, "Debt-free degree"); add(S.f.bankrupt && w > 250000, "Comeback");
    add(S.grand >= 3, "Grandkids everywhere"); add(avg >= 70, "Happy on average"); add(S.jobs >= 5, "Five careers"); add(S.f.quit, "Kicked the habit"); add(S.hn >= 60 && !S.f.divorced && my >= 40, "Forty years together");
    o.ach = A; o.kids = S.kids.length; o.dead = !!S.dead;
    return o;
  };
})();
