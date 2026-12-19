/* Pick Your Life: adult content. Big decisions, weekly choices, and what life throws at you. */
(function () {
  var P = PYL, h = P.h, M = P.M, D = P.DYN, E = h.E, has = h.has, chance = h.chance, money = h.money, short = h.short;
  var card = function (id, t, d, o, x) { var c = { id: id, t: t, d: d, o: o }; if (x) for (var k in x) c[k] = x[k]; return c; };
  var L = function (S) { return M.loc[S.loc]; };
  var owe = function (S) { if (S.cash < 0) { S.cc += -S.cash; S.cash = 0; } };
  var together = function (S) { return S.partner && S.partner.status !== "dating"; };
  var married = function (S) { return S.partner && S.partner.status === "married"; };
  var pn = function (S) { return S.partner ? S.partner.n : "your partner"; };
  var regular = function (S) { return S.job && !P.SPECIAL_JOBS[S.job]; };

  /* ---------- the launch ---------- */
  P.reg([card("a_senior", "Last semester of high school", "Four months to go. Your friends are counting days.", [
    { l: "Finish strong", e: { smarts: 4, happy: -1 }, r: function (S) { h.cred(S, "hs"); return "You walk the stage with honors cords. Your family screams loud enough to embarrass you."; }, why: "gpa", log: "Graduated from high school." },
    { l: "Coast to the diploma", e: { happy: 2 }, r: function (S) { h.cred(S, "hs"); return "D's get degrees. You toss your cap with everybody else."; }, log: "Graduated from high school." },
    { l: "Drop out and start working", e: { cash: 6000, smarts: -3 }, f: { dropout: 1 }, r: "You clean out your locker in February. The paychecks start right away. Most career doors now need a GED to open.", why: "dropout", log: "Dropped out of high school." }])], "Checkpoint");

  function enlist(S) {
    h.leaveJob(S); S.school = null; S.job = "military"; S.mil = { yrs: S.mil ? S.mil.yrs : 0, term: 4 }; S.seen.military = 1; S.jobs++;
    if (S.housing === "parents") S.housing = "rent";
    E(S, { bonds: -4, health: 4 }); h.log(S, "Enlisted in the military.");
    return "Ten weeks of basic training break you down and build you back. Base pay starts near $29,000 with housing and food covered. You owe four years.";
  }
  var enlistBlock = function (S) { return !has(S, "hs") ? "Needs a diploma or GED." : S.f.record ? "Your record makes enlisting very hard." : S.health < 45 ? "You would not pass the physical." : S.age > 35 ? "You are past the usual age limit." : ""; };

  D.path = function (S) {
    var no = has(S, "hs") ? "" : "Needs a diploma or GED.";
    return { tag: "Checkpoint", big: 1, t: "You're 18. Now what?", d: (S.f.heirOf ? "You are " + S.f.heirOf + "'s kid, starting your own story. " : "") + "Nobody hands you a map from here. Every road has a price and a payoff, and you can change roads later.",
      o: [
        { l: "Four-year university", n: "Costs the most. Opens the most doors.", dis: no, go: "uni", a: { ret: "path" } },
        { l: "Community college", n: "Two years, low cost", dis: no, go: "cc", a: { ret: "path" } },
        { l: "Trade apprenticeship", n: "Earn while you learn", dis: no, go: "trade", a: { ret: "path" } },
        { l: "Enlist in the military", n: "Four years. Then the GI Bill.", dis: enlistBlock(S), r: function (S) { S.f.launched = 1; return enlist(S); }, why: "military" },
        { l: "Go straight to work", n: "A paycheck now", go: "dec_job", a: { ret: "path" } },
        { l: "Take a service year", n: "Volunteer corps or a mission", r: function (S) { S.f.launched = 1; h.enroll(S, { n: "a service year", left: 1, stipend: 8000, kind: "service" }); E(S, { bonds: 5, happy: 3, smarts: 2 }); S.serve += 3; return "You sign up for a year of service far from home. It pays almost nothing. You will learn more about people than in any classroom."; }, why: "volunteer" }
      ].concat(has(S, "hs") ? [] : [{ l: "Study for the GED first", go: "dec_edu", a: { ret: "path" } }]) };
  };

  /* ---------- school ---------- */
  D.uni = function (S, a) {
    var yrs = has(S, "assoc") ? 2 : S.f.dc ? 3 : 4, pub = h.tuition(S, "pub"), priv = h.tuition(S, "priv");
    return { tag: "School", t: "Which university?", d: "You need " + yrs + " years" + (S.f.dc && yrs === 3 ? " thanks to your dual credits" : "") + ". Prices are per year after grants, scholarships" + (has(S, "gibill") ? " and the GI Bill" : S.tier !== "low" && S.parentsAlive ? " and what your parents can cover" : "") + ". Rent and food are extra.",
      why: "college", cancel: "Back", ret: a.ret,
      o: [{ l: "State university", n: money(pub) + " a year", go: "major", a: { type: "pub", cost: pub, yrs: yrs, back: a.ret } },
        { l: "Private university", n: money(priv) + " a year", go: "major", a: { type: "priv", cost: priv, yrs: yrs, back: a.ret } }] };
  };
  D.major = function (S, a) {
    var mk = function (l, n, creds, nm, need) {
      return { l: l, n: n, dis: need && S.smarts < need ? "This program needs stronger grades." : "", why: "completion", r: function (S) {
        S.f.launched = 1; h.enroll(S, { n: "a bachelor's in " + nm, left: a.yrs, cost: a.cost, risk: 1, creds: ["bach"].concat(creds), kind: "uni" });
        if (a.type === "priv") E(S, { bonds: 2 });
        return "You enroll. Tuition runs " + money(a.cost) + " a year for " + a.yrs + " years. If cash runs short, the gap becomes student loans. Each year you choose how hard to study, work, or play.";
      } };
    };
    return { tag: "School", t: "Pick a major", d: "Your major decides which careers you can walk into.", cancel: "Back", ret: { k: "d", fn: "uni", a: { ret: a.back } },
      o: [mk("Engineering or computer science", "Leads to engineer, software developer, med school", ["m_stem"], "engineering", 58),
        mk("Nursing", "Leads to registered nurse", ["rn", "m_health"], "nursing", 55),
        mk("Business", "Leads to accountant", ["m_biz"], "business"),
        mk("Education", "Leads to teacher", ["m_edu"], "education"),
        mk("Arts and social sciences", "Leads to designer, social worker", ["m_arts"], "the arts and social sciences")] };
  };
  D.cc = function (S, a) {
    var cost = h.tuition(S, "cc");
    var mk = function (l, n, yrs, creds, nm, need) {
      return { l: l, n: n, dis: need && S.smarts < need ? "This program needs stronger grades." : "", why: "completion", r: function (S) {
        S.f.launched = 1; h.enroll(S, { n: nm, left: yrs, cost: cost, risk: 1, creds: ["assoc"].concat(creds), kind: "cc" });
        return "You enroll at the community college down the road. Tuition is " + money(cost) + " a year. Most of your classmates work too.";
      } };
    };
    return { tag: "School", t: "Community college", d: "Tuition after aid: " + money(cost) + " a year.", cancel: "Back", ret: a.ret,
      o: [mk("General studies", "Two years. Transfers to a university.", 2, [], "an associate degree"),
        mk("Nursing (ADN)", "Two years. Leads to registered nurse.", 2, ["rn"], "an associate degree in nursing", 55),
        mk("Dental hygiene", "Three years. Typical pay $98,100.", 3, ["dh"], "a dental hygiene program", 55)] };
  };
  D.trade = function (S, a) {
    var mk = function (l, n, yrs, cr, paid, cost) {
      return { l: l, n: n, dis: has(S, cr) ? "You already hold this license." : "", why: "trades", r: function (S) {
        S.f.launched = 1; h.enroll(S, { n: "a " + l.toLowerCase() + " program", left: yrs, cost: cost || 0, paid: paid || 0, creds: [cr], kind: "trade" });
        return paid ? "You're an apprentice. You carry the ladder, pull wire, and get paid about " + money(paid) + " a year while you learn. No tuition bill." : "You enroll in welding school. One year, " + money(cost) + ", and a lot of burned gloves.";
      } };
    };
    return { tag: "Training", t: "Pick a trade", d: "Apprentices are paid from day one. Licensed pay comes after.", cancel: "Back", ret: a.ret,
      o: [mk("Electrician", "4 years paid. Typical pay $63,190.", 4, "t_electrician", 30000), mk("Plumber", "4 years paid. Typical pay $63,800.", 4, "t_plumber", 30000),
        mk("HVAC", "2 years paid. Typical pay $61,010.", 2, "t_hvac", 27000), mk("Welder", "1 year of school, $9,000. Typical pay $53,750.", 1, "t_welder", 0, 9000)] };
  };
  D.grad = function (S, a) {
    var mk = function (l, n, yrs, cost, creds, kind, need, stem) {
      var dis = stem && !has(S, "m_stem|m_health") ? "Needs a science or nursing degree." : S.smarts < need ? "Admissions wants stronger grades than yours." : "";
      return { l: l, n: n, dis: dis, r: function (S) {
        h.enroll(S, { n: l.toLowerCase(), left: yrs, cost: has(S, "gibill") ? Math.max(0, cost - 30000) : cost, risk: 0, creds: creds, kind: kind }); S.seen.grad = 1;
        return "You're accepted. " + yrs + " years at " + money(cost) + " a year. Almost everyone here borrows.";
      } };
    };
    return { tag: "School", t: "Graduate school", d: "More years, more debt, higher ceilings.", cancel: "Back", ret: a.ret,
      o: [mk("A master's degree", "2 years. About 15% more pay in teaching, accounting, engineering, social work.", 2, 22000, ["master"], "grad", 55),
        mk("Law school", "3 years. Typical lawyer pay $159,670.", 3, 42000, ["jd"], "grad", 65),
        mk("Pharmacy school", "4 years. Typical pay $140,910.", 4, 38000, ["pharmd"], "grad", 68, 1),
        mk("Medical school", "4 years, then 4 of residency. Typical pay $244,180.", 4, 58000, ["md0"], "med", 76, 1)] };
  };
  D.dec_edu = function (S, a) {
    if (S.school) return { tag: "School", t: "You're enrolled", d: "You are in " + S.school.n + " with " + S.school.left + " year" + (S.school.left > 1 ? "s" : "") + " to go.", cancel: "Stay enrolled", ret: a.ret,
      o: [{ l: "Drop out", r: function (S) { var n = S.school.n; if (S.school.kind === "uni" || S.school.kind === "cc") h.cred(S, "some"); S.school = null; E(S, { happy: -3 }); h.log(S, "Left " + n + " without finishing."); return "You withdraw. The credits you earned stay on a transcript. So do the loans."; }, why: "completion" }] };
    var hs = has(S, "hs"), o = [];
    if (!hs) o.push({ l: "Study for the GED", n: "$150 and a year of nights", e: { cash: -150, smarts: 3 }, r: function (S) { h.cred(S, "hs"); S.f.ged = 1; h.log(S, "Earned a GED."); return "You pass all four tests. It opens most of the doors a diploma does, though GED holders earn a bit less on average."; }, why: "dropout" });
    if (hs && !has(S, "bach")) o.push({ l: "Four-year university", go: "uni", a: { ret: "dec_edu" } });
    if (hs && !has(S, "assoc") && !has(S, "bach")) o.push({ l: "Community college", go: "cc", a: { ret: "dec_edu" } });
    if (hs) o.push({ l: "Learn a trade", go: "trade", a: { ret: "dec_edu" } });
    if (has(S, "bach")) o.push({ l: "Graduate school", go: "grad", a: { ret: "dec_edu" } });
    return { tag: "School", t: "School and training", d: "Going back means leaving your job while you study." + (has(S, "gibill") ? " Your GI Bill covers public tuition." : ""), o: o, cancel: a.grad ? "Decide later" : true, ret: a.ret };
  };
  D.struggle = function (S) {
    if (!S.school) return null;
    return { tag: "Life happens", t: "Academic warning", d: "A letter from the dean. Your grades have slipped below the line, and one more bad term means you're out.", why: "completion",
      o: [{ l: "Get tutoring and cut everything else", e: { happy: -3, smarts: 4, cash: -600 }, r: "You live in the library for a semester. You climb back above the line." },
        { l: "Switch to an easier program", e: { happy: 1 }, when: function (S) { return S.school.kind === "uni"; }, r: function (S) { S.school.creds = ["bach", "m_arts"]; S.school.n = "a bachelor's in the arts and social sciences"; return "You change majors. The classes fit you better. The careers at the end pay less."; } },
        { l: "Leave school", e: { happy: -4 }, r: function (S) { var n = S.school.n; h.cred(S, "some"); S.school = null; h.log(S, "Left " + n + " without finishing."); return "You pack up the dorm room. About three in ten students who start college end the same way: some credits, no degree, and the bills."; } }] };
  };

  /* ---------- work ---------- */
  function startBiz(S) {
    var xp = S.exp; h.leaveJob(S); S.cash -= 25000; owe(S);
    S.job = "biz"; S.biz = { yrs: 0, inc: Math.round(24000 + S.smarts * 280 + xp * 1500) }; S.seen.biz = 1; S.retired = false; S.jobs++; S.f.launched = 1; h.log(S, "Started a business.");
    return "You sign a lease, print cards, and stop sleeping. $25,000 is gone before you make your first sale. One in five new businesses closes in the first year.";
  }
  D.dec_job = function (S, a) {
    var all = P.CAREERS.filter(function (c) { return c.id !== S.job; });
    var ok = all.filter(function (c) { return c.need.every(function (n) { return has(S, n); }) && (!c.minAge || S.age >= c.minAge); }).sort(function (x, y) { return y.pay - x.pay; }).slice(0, 7);
    var locked = all.filter(function (c) { return ok.indexOf(c) < 0; }).sort(function () { return P.rand() - .5; }).slice(0, 4).map(function (c) { return c.n.toLowerCase(); });
    var j = h.jobOf(S);
    var o = ok.map(function (c) {
      return { l: c.n, n: "Starts near " + short(h.startPay(S, c)) + ". Typical " + short(c.pay) + "." + (c.fee ? " " + c.feeN + ": " + money(c.fee) + "." : "") + (c.pen ? " Pension." : ""), r: function (S) {
        var was = S.job; h.takeJob(S, c.id); S.f.launched = 1;
        return (was ? "You hand in your notice and start over as a " : "You're hired as a ") + c.n.toLowerCase() + ". Your first-year pay is about " + money(h.salary(S)) + "." + (!c.ben ? " No health insurance comes with it, so you buy your own." : "") + (!S.car && S.loc !== "city" ? " Without a car, you can only reach the lower-paying jobs." : "");
      }, why: "raises" };
    });
    o.push({ l: "Start your own business", n: "Takes $25,000. Half close within five years.", dis: S.job === "biz" ? "You already run one." : S.cash < 8000 ? "You need at least $8,000 in cash." : "", r: startBiz, why: "business" });
    if (!S.mil && !a.grad) o.push({ l: "Enlist in the military", dis: enlistBlock(S), r: function (S) { S.f.launched = 1; return enlist(S); }, why: "military" });
    if (S.age >= 55 && (S.job || !S.retired)) o.push({ l: "Retire", go: "retireQ", a: {} });
    return { tag: "Work", t: a.grad ? "Time to put it to work" : "Work", d: (j ? "Right now: " + j.n.toLowerCase() + " at " + money(h.salary(S)) + " a year. " : "") + (locked.length ? "More training would open jobs like " + locked.join(", ") + "." : ""), o: o, cancel: a.grad ? "Decide later" : a.ret ? "Back" : true, ret: a.ret };
  };
  D.milchoice = function (S) {
    return { tag: "Checkpoint", big: 1, t: "Your enlistment is up", d: "You've served " + S.mil.yrs + " years. Stay to twenty and you earn a pension for life.", why: "military",
      o: [{ l: "Re-enlist for four more", n: "$8,000 bonus", e: { cash: 8000 }, r: function (S) { S.mil.term = 4; return "You raise your right hand again. A promotion comes with it."; } },
        { l: "Separate and start civilian life", r: function (S) { S.job = null; h.cred(S, "gibill"); h.cred(S, "vet"); if (S.housing !== "own") S.housing = "rent"; h.log(S, "Left the military after " + S.mil.yrs + " years."); S.queue.push({ k: "d", fn: "dec_edu", a: { grad: 1 } }); return "You turn in your gear. The GI Bill will pay for school, and a VA loan can buy a house with nothing down. Civilian life feels strangely quiet."; } }] };
  };
  D.retireQ = function (S) {
    var old = S.ss, est = h.claimSS(S); S.ss = old;
    var o = [];
    if (!S.retired) {
      if (S.age >= 62 && !S.ss) o.push({ l: "Retire and claim Social Security", n: money(est) + " a year for life", r: function (S) { h.retire(S); h.claimSS(S); return "Your last day. Cake in the break room, a card everyone signed. Social Security pays " + money(S.ss) + " a year" + (S.pension ? ", your pension " + money(S.pension) : "") + "."; }, why: "ss" });
      o.push({ l: S.age >= 62 ? "Retire, but wait to claim" : "Retire now", n: S.age < 62 ? "Social Security can't start until 62" : "The check grows each year you wait, up to 70", r: function (S) { h.retire(S); return "You're done working. Until Social Security starts, you live on savings" + (S.pension ? " and your pension of " + money(S.pension) : "") + "."; }, why: "ss" });
      o.push({ l: "Keep working", r: function (S) { return "Not yet. " + (S.age < 70 ? "Every extra year adds to savings and to the eventual check." : "You'll go when you're ready."); } });
    } else {
      o.push({ l: "Claim Social Security now", n: money(est) + " a year for life", r: function (S) { h.claimSS(S); return "The first deposit lands. " + money(S.ss) + " a year."; }, why: "ss" });
      if (S.age < 70) o.push({ l: "Wait for a bigger check", r: "You hold off and keep living on savings." });
    }
    return { tag: "Checkpoint", big: 1, t: S.retired ? "Claim Social Security?" : "Retire at " + S.age + "?", d: "You have " + short(S.invest + S.cash) + " saved" + (S.pension ? ", a pension of " + money(S.pension) + " a year" : "") + ". Claiming now would pay " + money(est) + " a year." + (S.age < 67 ? " Waiting until 67 pays more." : ""), o: o };
  };

  /* ---------- love and family ---------- */
  function marry(S, cost, e, txt) {
    return function (S) {
      var p = S.partner; S.cash -= cost; owe(S); E(S, e); p.status = "married"; p.my = 0; S.seen.married = 1; S.f.marriedAt = S.age;
      p.q = h.clamp(p.q + 6 + (S.age < 25 ? -8 : 0) + (has(S, "bach") ? 5 : 0) + (S.comm === "faith" ? 4 : 0), 0, 100);
      if (S.housing === "parents") S.housing = "rent";
      h.log(S, "Married " + p.n + "."); return txt.replace("$N", p.n);
    };
  }
  D.wedding = function (S, a) {
    if (!S.partner) return null;
    return { tag: "Love", t: "The wedding", d: "You and " + pn(S) + " are getting married. How big?", why: "wedding", cancel: "Back", ret: a.ret,
      o: [{ l: "Courthouse and a nice dinner", n: "$400", r: marry(S, 400, { happy: 3 }, "Fifteen minutes in front of a judge, then tacos. You and $N are married."), why: "marriage" },
        { l: "Backyard wedding", n: "$9,000", r: marry(S, 9000, { happy: 4, bonds: 3 }, "String lights, borrowed chairs, your uncle on the grill. $N cries during the vows. So do you."), why: "marriage" },
        { l: "The full event", n: "$34,200, the national average", r: marry(S, 34200, { happy: 5, bonds: 4 }, "A hundred and seventeen guests, a band, a cake taller than the flower girl. You and $N dance until the lights come on."), why: "wedding" }] };
  };
  D.dec_love = function (S, a) {
    var p = S.partner, o = [];
    if (!p) {
      o.push({ l: "Put yourself out there", dis: S.did.love ? "You tried this year. Give it time." : "", r: function (S) {
        S.did.love = 1;
        if (chance(.32 + S.bonds / 250 + (S.f.charm ? .1 : 0))) { var n = h.meet(S); E(S, { happy: 4 }); return "A friend of a friend, a long conversation, a second date. You and " + n + " are seeing each other."; }
        E(S, { happy: -1 }); return "A few awkward coffees and one truly bad dinner. Nothing clicks this year.";
      } });
      return { tag: "Love", t: "Love", d: "You're single.", o: o, cancel: true, why: "married" };
    }
    if (p.status === "dating") o.push({ l: "Move in together", r: function (S) { p.status = "living"; if (S.housing === "parents") S.housing = "rent"; E(S, { happy: 2 }); return "Two leases become one. You split the rent and learn how " + p.n + " loads a dishwasher."; } });
    if (p.status !== "married") {
      o.push({ l: "Get married", dis: p.yrs < 1 ? "You've known each other less than a year." : "", go: "wedding", a: { ret: "dec_love" } });
      o.push({ l: "Break up", r: function (S) { var n = p.n; S.partner = null; E(S, { happy: -6, bonds: -2 }); if (S.care === "spouse") S.care = "daycare"; return "You and " + n + " end it. The apartment is very quiet."; } });
    } else {
      o.push({ l: "Plan a real trip together", n: "$2,500", e: { cash: -2500, happy: 2 }, r: function (S) { p.q = Math.min(100, p.q + 8); return "Five days with no phones. You remember why you picked each other."; } });
      o.push({ l: "See a marriage counselor", n: "$3,000", e: { cash: -3000 }, r: function (S) { if (chance(.65)) { p.q = Math.min(100, p.q + 16); return "It's uncomfortable and it works. You both learn to fight about the actual problem."; } p.q += 2; return "You go for three months. Some weeks it helps."; } });
      o.push({ l: "Separate", r: function (S) { h.divorce(S); return "You file. Lawyers, a split of everything you own, and a new address. About $11,300 in costs, and a grief nobody warns you about."; }, why: "divorce" });
    }
    var mood = p.q > 70 ? "Things are warm and easy." : p.q > 45 ? "Things are steady." : p.q > 28 ? "You've been distant lately." : "You're barely speaking.";
    return { tag: "Love", t: "You and " + p.n, d: (p.status === "married" ? "Married " + (p.my || 0) + " years. " : "Together " + p.yrs + " year" + (p.yrs === 1 ? "" : "s") + ". ") + mood, o: o, cancel: true, why: "married" };
  };
  D.dec_kids = function (S) {
    var o = [], f = S.age < 35 ? .85 : S.age < 40 ? .6 : S.age < 45 ? .25 : 0;
    if (together(S)) o.push({ l: "Try for a baby", dis: S.did.kid ? "You tried this year." : f === 0 ? "Not likely at this age. Adoption is open." : "", r: function (S) {
      S.did.kid = 1; if (chance(f)) { var n = h.baby(S); return n + " arrives at 3 a.m. on a Tuesday. You have never been so tired or so amazed."; } E(S, { happy: -2 }); return "Month after month, nothing yet. It's harder than anyone says."; }, why: "parenting" });
    o.push({ l: "Adopt", n: "About $30,000 in fees", dis: S.cash < 10000 ? "You need at least $10,000 saved to start." : S.age > 55 ? "Agencies rarely place with parents this age." : "", r: function (S) { S.cash -= 30000; owe(S); var n = h.baby(S, "adopt"); return "Two years of paperwork and waiting. Then a judge bangs a gavel, and " + n + " is yours."; }, why: "kidcost" });
    return { tag: "Family", t: "Children", d: (S.kids.length ? "You have " + S.kids.map(function (k) { return k.n + " (" + k.age + ")"; }).join(", ") + ". " : "") + "A child costs about $17,000 a year until 18.", o: o, cancel: true, why: "kidcost" };
  };
  D.care = function (S) {
    var p = S.partner, o = [{ l: "Day care", n: "About " + money(M.daycare * L(S).cost) + " a year until kindergarten", r: function (S) { S.care = "daycare"; return "Drop-off at 7:30, pickup at 5:30, and a monthly bill that rivals rent."; }, why: "kidcost" }];
    if (together(S)) o.push({ l: p.n + " stays home", n: "You lose one income for now", r: function (S) { S.care = "spouse"; p.works = false; return p.n + " puts work on hold. Money gets tighter. Someone is always there."; } });
    if (S.loc === "home" && S.parentsAlive) o.push({ l: "Grandma and grandpa help", n: "One reason people stay close to home", r: function (S) { S.care = "family"; E(S, { bonds: 2 }); return "Your parents take three days a week and refuse to be paid. You buy the groceries."; }, why: "family" });
    return { tag: "Family", t: "Who watches the baby?", d: "Everyone has to work this out somehow.", o: o };
  };
  D.kid18 = function (S, a) {
    var k = S.kids[a.i]; if (!k) return null;
    return { tag: "Family", t: k.n + " turns 18", d: "Your kid is making the same choice you once made. How much do you help?", why: "college",
      o: [{ l: "Pay for college", n: "$15,000 a year for four years", e: { bonds: 3 }, r: function (S) { k.col = 15000; k.colYrs = 4; return k.n + " will graduate without loans. Your retirement account will feel it."; } },
        { l: "Split it", n: "$6,000 a year for four years", e: { bonds: 2 }, r: function (S) { k.col = 6000; k.colYrs = 4; return "You cover part. " + k.n + " works summers and borrows the rest."; } },
        { l: "They're on their own", e: { bonds: -2 }, r: k.n + " figures it out with a job, loans and a used car. Some kids come out tougher. Some come out resentful." }] };
  };

  /* ---------- home, car, place ---------- */
  D.dec_home = function (S) {
    var o = [], Lc = L(S), vet = has(S, "vet"), block = (S.f.noCredit || 0) > S.age ? "Your bankruptcy is still on your credit report." : S.job === "military" ? "" : "";
    if (S.housing !== "rent" && S.housing !== "own") o.push({ l: "Rent your own place", n: "About " + money(M.rentYear * Lc.house) + " a year", e: { happy: 3 }, r: function (S) { S.housing = "rent"; return "A one-bedroom with thin walls and your name on the lease. It's yours."; }, why: "rent" });
    if (S.housing === "rent" && S.loc === "home" && S.parentsAlive && !S.kids.length && !together(S)) o.push({ l: "Move back in with your parents", n: "Saves most of the rent", e: { happy: -3 }, r: function (S) { S.housing = "parents"; return "Your old room still has the posters. You chip in $250 a month and bank the rest."; } });
    if (S.housing !== "own") [["A starter home", .6], ["A typical home", 1], ["A large home", 1.7]].forEach(function (t) {
      var price = Math.round(M.homeMedian * t[1] * Lc.house / 1000) * 1000, need = price * ((vet ? 0 : .05) + .03);
      o.push({ l: t[0], n: money(price) + ". You need " + money(need) + " up front.", dis: block || (S.cash < need ? "You have " + money(S.cash) + " in cash." : ""), why: "home", r: function (S) {
        var down = h.clamp(S.cash - price * .03 - 3000, price * (vet ? 0 : .05), price * .2), mort = price - down;
        S.cash -= down + price * .03; S.home = { value: price, mort: mort, pay: h.annuity(mort, M.mortRate, 30), pmi: down < price * .2 ? 1 : 0 }; S.housing = "own"; S.seen.home = 1; E(S, { happy: 5 }); h.log(S, "Bought a home for " + money(price) + ".");
        return "You sign your name forty times and get the keys. " + money(down) + " down, and about " + money(S.home.pay / 12 + price * .022 / 12) + " a month with taxes, insurance and upkeep" + (S.home.pmi ? ", plus mortgage insurance until you own 20%" : "") + ".";
      } });
    });
    else o.push({ l: "Sell and rent", n: "Selling costs about 6%", r: function (S) { var eq = h.sellHome(S); return "Sold. After the agent and the bank, you walk away with " + money(eq) + "."; } });
    return { tag: "Home", t: "Home", d: S.housing === "own" ? "Your home is worth about " + money(S.home.value) + ". You owe " + money(S.home.mort) + "." : "Homes in " + Lc.n + " run about " + money(M.homeMedian * Lc.house) + ".", o: o, cancel: true, why: "home" };
  };
  D.dec_car = function (S, a) {
    var nc = (S.f.noCredit || 0) > S.age ? "No lender will touch you until the bankruptcy ages off." : "";
    var buy = function (n, price, run, life, age) { return function (S) { var cashBuy = S.cash >= price + 3000; if (cashBuy) { S.cash -= price; S.car = { n: n, run: run, pay: 0, left: 0, age: age, life: life }; return "You pay cash. No payment, no interest. Running it costs about " + money(run) + " a year."; } var down = price > 30000 ? 4000 : 2000, yrs = price > 30000 ? 6 : 5, pay = h.annuity(price - down, .06, yrs); S.cash -= down; S.car = { n: n, run: run, pay: pay, left: yrs, age: age, life: life }; return "You drive it off the lot with " + money(down) + " down and payments of " + money(pay / 12) + " a month for " + yrs + " years, plus about " + money(run) + " a year to run."; }; };
    var o = [{ l: "A $7,000 beater", n: "Cash only. Expect repairs.", dis: S.cash < 7000 ? "You need $7,000 in cash." : "", r: function (S) { S.cash -= 7000; S.car = { n: "an old beater", run: 5200, pay: 0, left: 0, age: 0, life: 6 }; return "180,000 miles and a mystery rattle. It starts every morning, so far."; }, why: "car" },
      { l: "A $22,000 used car", n: "Cash if you have it, or a 5-year loan", dis: S.cash < 2000 ? "You need $2,000 down." : S.cash < 25000 ? nc : "", r: buy("a solid used car", 22000, 5600, 10, 0), why: "car" },
      { l: "A new $48,000 car", n: "6-year loan", dis: S.cash < 4000 ? "You need $4,000 down." : S.cash < 51000 ? nc : "", r: buy("a new car", 48000, 6200, 15, 0), why: "car" }];
    if (S.car) o.push({ l: "Sell it and go without", r: function (S) { S.cash += 1500; S.car = null; return S.loc === "city" ? "You sell it and buy a transit pass. In the city it works." : "You sell it. Outside a big city, no car means fewer jobs and a lot of favors."; } });
    return { tag: "Wheels", t: a.dead ? "Your car just died" : "Car", d: a.dead ? "The mechanic shakes his head. It's not worth fixing." : S.car ? "You drive " + S.car.n + "." : "You don't have a car." + (S.loc !== "city" ? " Around here that costs you about 12% in pay." : ""), o: o, cancel: a.dead ? "Go without for now" : true, why: "car" };
  };
  D.dec_move = function (S) {
    var mk = function (id, l, n) { return { l: l, n: n, when: function (S) { return S.loc !== id; }, why: id === "home" ? "family" : "city", r: function (S) {
      var txt = ""; if (S.home) txt = " You sold the house and cleared " + money(h.sellHome(S)) + ".";
      if (S.job === "farmer") h.leaveJob(S);
      S.loc = id; S.moves++; S.cash -= 4000; owe(S); if (id !== "home") S.seen.moved = 1;
      if (S.housing === "parents") S.housing = "rent"; if (S.care === "family") S.care = "daycare";
      E(S, id === "home" ? { bonds: S.parentsAlive ? 7 : 3, happy: 1 } : { bonds: -10, happy: id === "city" ? 2 : 0 });
      return (id === "city" ? "A U-Haul, a fourth-floor walkup, and rent that makes you blink. Pay runs about 20% higher here, and so does everything else." : id === "far" ? "A small town where nobody knows you. Houses cost a third less. Sunday dinner with family is now a plane ticket." : "You come home. Your mom cries in the driveway.") + txt + " The move cost $4,000.";
    } }; };
    return { tag: "Place", t: "Move", d: "You live in " + L(S).n + ". Where you live changes pay, prices, and who's close by.", cancel: true, why: "city",
      o: [mk("city", "Move to a big city", "Pay up 20%. Housing up 60% or more."), mk("far", "Move to a small town far away", "Cheaper living. Far from family."), mk("home", "Move back to your hometown", "Near family and old friends.")] };
  };

  /* ---------- money, lifestyle, community, health ---------- */
  D.dec_money = function (S) {
    var o = [], rate = function (r, l, n, w) { o.push({ l: l, n: n, when: function (S) { return S.saveRate !== r; }, why: w, r: function (S) { S.saveRate = r; return r ? "Set. It comes out of each paycheck before you see it, and spare cash gets invested too." : "You stop contributing. Your take-home goes up."; } }); };
    rate(.06, "Save 6% of pay for retirement", "Gets the full employer match where there is one", "match"); rate(.15, "Save 15% of pay", "The classic target", "invest"); rate(0, "Stop saving for retirement", "", "invest");
    if (S.loans > 0 && S.cash > 3000) { var x = Math.min(S.loans, S.cash - 2000); o.push({ l: "Put " + money(x) + " toward student loans", r: function (S) { S.cash -= x; S.loans -= x; if (S.loans < 1) S.loans = 0; return S.loans ? "A big chunk gone. " + money(S.loans) + " to go." : "Paid in full. You frame the letter."; } }); }
    if (S.cash > 8000) { var y = S.cash - 5000; o.push({ l: "Invest " + money(y) + " of spare cash", r: function (S) { S.cash -= y; S.invest += y; return "Into a plain index fund. Now you wait, for decades."; }, why: "invest" }); }
    if (S.invest > 5000 && S.age < 60 && (S.cc > 0 || S.cash < 1500)) { var z = Math.round(S.invest); o.push({ l: "Cash out " + money(z) + " of retirement savings", n: "Taxes and penalties take about 30%", r: function (S) { S.invest = 0; S.cash += z * .7; if (S.cc > 0) { var pay = Math.min(S.cc, S.cash); S.cc -= pay; S.cash -= pay; } return "You get " + money(z * .7) + ". The rest goes to taxes and the penalty. So does everything it would have grown into."; } }); }
    return { tag: "Money", t: "Saving and debt", d: "You save " + Math.round(S.saveRate * 100) + "% of pay. Cash " + money(S.cash) + ", investments " + money(S.invest) + (S.loans ? ", student loans " + money(S.loans) : "") + (S.cc ? ", credit cards " + money(S.cc) : "") + ".", o: o, cancel: true, why: "networth" };
  };
  D.dec_style = function (S) {
    var mk = function (id, l, n, t) { return { l: l, n: n, when: function (S) { return S.life !== id; }, why: "income", r: function (S) { S.life = id; return t; } }; };
    return { tag: "Money", t: "Lifestyle", d: "You live a " + S.life + " life right now.", cancel: true,
      o: [mk("frugal", "Live lean", "About $14,000 a year besides housing. Roommates if single.", "Rice, beans, a library card, and a thermostat set to sweater. Your savings rate jumps."),
        mk("normal", "Live comfortably", "About $21,000 a year", "Dinner out sometimes, a streaming service or four, one real vacation."),
        mk("lavish", "Live large", "About $36,000 a year and a nicer place", "The good seats, the good wine, the good neighborhood. It's fun. It's expensive.")] };
  };
  D.dec_comm = function (S, a) {
    var mk = function (id, l, n, t, w) { return { l: l, n: n, when: function (S) { return S.comm !== id; }, why: w, r: function (S) { S.comm = id; if (id !== "none") S.seen.comm = 1; if (id === "faith" || id === "club") E(S, { bonds: 3 }); return t; } }; };
    return { tag: "Community", t: "Faith, community and giving", d: "Research ties the benefits to showing up with people regularly and being settled in what you believe, whatever that is.", cancel: true, why: "faith",
      o: [mk("faith", "Join a faith community and go every week", "", "You find a congregation and keep showing up. People learn your name. When you're sick, casseroles appear.", "faith"),
        mk("lite", "Attend services now and then", "", "Holidays and the occasional weekend. It's there when you want it.", "faith"),
        mk("club", "Join a secular group that meets weekly", "A volunteer crew, a rec league, a club", "Tuesday nights are now sacred in their own way. These people would help you move.", "secular"),
        mk("none", "Keep your weekends to yourself", "", "Your time is your own. You make your own meaning.", "secular"),
        { l: "Change how much you give", go: "giving", a: {} }] };
  };
  D.giving = function (S) {
    var mk = function (r, l, t) { return { l: l, when: function (S) { return S.giveRate !== r; }, r: function (S) { S.giveRate = r; return t; }, why: "volunteer" }; };
    return { tag: "Community", t: "Giving", d: "You give " + Math.round(S.giveRate * 100) + "% of your income.", cancel: "Back", ret: "dec_comm",
      o: [mk(0, "Give nothing for now", "You keep every dollar. Maybe later."), mk(.02, "Give 2% of income", "About what the typical household gives. A food bank, a school, a cause."), mk(.1, "Give 10% of income", "A tenth off the top, every check. You notice the money. You also notice what it does.")] };
  };
  D.dec_health = function (S) {
    var o = [];
    if (S.hab.ex < 2) o.push({ l: "Train four days a week", e: { happy: 1 }, r: function (S) { S.hab.ex = 2; return "The first month is misery. By the third you get cranky when you miss a day."; }, why: "exercise" });
    if (S.hab.ex !== 1) o.push({ l: S.hab.ex === 2 ? "Ease off to walking most days" : "Walk most days", r: function (S) { S.hab.ex = 1; return "Thirty minutes, most days. It counts."; }, why: "exercise" });
    if (!S.hab.diet) o.push({ l: "Clean up how you eat", r: function (S) { S.hab.diet = 1; return "More plants, less drive-through. You still eat pizza on Fridays."; }, why: "habits" });
    if (S.hab.smoke) o.push({ l: "Quit nicotine", dis: S.did.quit ? "You tried this year. Most people need several tries." : "", r: function (S) { S.did.quit = 1; if (chance(.3 + (S.bonds > 60 ? .15 : 0))) { S.hab.smoke = 0; S.f.quit = 1; E(S, { health: 3 }); return "Three rough weeks, then a rough three months. Then one day you realize you haven't thought about it."; } E(S, { happy: -2 }); return "You last nineteen days. Most people who quit for good failed several times first."; }, why: "smoking" });
    if (S.hab.drink === 2) o.push({ l: "Get help with your drinking", n: "$2,000", e: { cash: -2000 }, r: function (S) { if (chance(.6)) { S.hab.drink = 0; S.f.quit = 1; S.f.gamble = 0; E(S, { health: 4, bonds: 3 }); return "Meetings in a church basement with bad coffee. Ninety days, then a year. People start trusting you again."; } return "You stay dry for two months, then slip. The door is still open."; }, why: "drinking" });
    if (S.happy < 55) o.push({ l: "See a therapist", n: "$2,400", e: { cash: -2400 }, r: function (S) { if (chance(.41)) { E(S, { happy: 13 }); return "Week by week the weight lifts. You learn what sets it off and what to do about it."; } E(S, { happy: 4 }); return "It helps some. Not as much as you hoped. The therapist suggests giving it more time."; }, why: "therapy" });
    return { tag: "Health", t: "Health habits", d: ["You don't exercise.", "You walk most days.", "You train four days a week."][S.hab.ex] + (S.hab.smoke ? " You use nicotine." : "") + (S.hab.drink === 2 ? " You drink heavily." : ""), o: o, cancel: true, why: "habits" };
  };

  P.DECISIONS = [
    { id: "edu", l: "School and training", n: function (S) { return S.school ? "Enrolled" : "Degrees, trades, GED"; }, when: function (S) { return S.job !== "military" && S.job !== "resident"; } },
    { id: "job", l: "Work", n: function (S) { var j = h.jobOf(S); return j ? j.n : "Find a job"; }, when: function (S) { return !S.school && S.job !== "military" && S.job !== "resident"; } },
    { id: "love", l: "Love", n: function (S) { var p = S.partner; return p ? (p.status === "married" ? "Married to " : "With ") + p.n : "Single"; } },
    { id: "kids", l: "Children", n: function (S) { return S.kids.length ? S.kids.length + " so far" : "None"; }, when: function (S) { return S.age >= 20; } },
    { id: "home", l: "Home", n: function (S) { return S.housing === "own" ? "Owner" : S.housing === "parents" ? "With parents" : "Renting"; }, when: function (S) { return S.job !== "military" || S.housing === "own"; } },
    { id: "car", l: "Car", n: function (S) { return S.car ? "Have one" : "None"; } },
    { id: "move", l: "Move", n: function (S) { return M.loc[S.loc].n; }, when: function (S) { return S.job !== "military"; } },
    { id: "money", l: "Saving and debt", n: function (S) { return "Saving " + Math.round(S.saveRate * 100) + "%"; } },
    { id: "style", l: "Lifestyle", n: function (S) { return S.life; } },
    { id: "comm", l: "Faith, community, giving", n: function (S) { return { none: "On your own", faith: "Weekly faith community", lite: "Occasional services", club: "Weekly group" }[S.comm]; } },
    { id: "health", l: "Health habits", n: function (S) { return ["Not active", "Walking", "Training"][S.hab.ex]; } }
  ];

  /* ---------- one week at a time ---------- */
  var aw = P.reg([
    card("aw_gym", "After work", "You're tired. The gym bag is in the car.", [{ l: "Go anyway", e: { health: 2, happy: 1 }, r: "The first ten minutes are the hard part. You walk out feeling like a different person.", why: "exercise" }, { l: "Couch", e: { happy: 1 }, r: "Three episodes. The bag stays in the car." }]),
    card("aw_lunch", "Lunch", "Five days of lunches this week.", [{ l: "Pack them", e: { cash: 60 }, r: "Leftovers in a container. Sixty dollars stays in your account. Over a year that's about $3,000." }, { l: "Eat out", e: { cash: -60, happy: 1 }, r: "Burritos with coworkers. Tasty, and $60." }]),
    card("aw_mom", "Missed call", "Your mom called while you were busy.", [{ l: "Call back tonight", e: { bonds: 2 }, r: "Forty minutes about her garden and your cousin's wedding. She sounds lighter when you hang up.", why: "harvard" }, { l: "Text \"busy, love you\"", e: {}, r: "She sends a heart." }], { when: function (S) { return S.parentsAlive; } }),
    card("aw_ot", "Overtime", "Your boss needs a Saturday shift covered.", [{ l: "Take it", e: { cash: 260, bonds: -1 }, r: "An extra $260. You miss a barbecue." }, { l: "Pass", e: { happy: 1 }, r: "You keep your Saturday." }], { when: regular }),
    card("aw_move", "Can you help?", "A friend is moving on Sunday and needs hands.", [{ l: "Show up with coffee", e: { bonds: 3, health: 1 }, r: "A couch gets stuck in a stairwell for forty minutes. You'll both tell this story for years.", why: "lonely" }, { l: "\"Wish I could\"", e: { bonds: -1 }, r: "They find someone else. They remember who came." }]),
    card("aw_scroll", "11:40 p.m.", "You should sleep. Your thumb keeps scrolling.", [{ l: "Phone across the room", e: { health: 1, happy: 1 }, r: "Seven and a half hours. You wake up before the alarm." }, { l: "A little longer", e: { health: -1 }, r: "It's 1:15. You learned nothing and feel worse." }]),
    card("aw_buy", "In your cart", "A $180 gadget you didn't know existed an hour ago.", [{ l: "Buy it", e: { cash: -180, happy: 1 }, r: "It arrives Thursday. By the next Thursday it's in a drawer." }, { l: "Wait 48 hours", e: {}, r: "Two days later you can't remember why you wanted it." }]),
    card("aw_prep", "Sunday afternoon", "The week ahead is packed.", [{ l: "Cook for the week", e: { health: 1, cash: 40 }, r: "Six containers of chili. Future you says thanks." }, { l: "Deal with it later", e: { happy: 1 }, r: "You nap. Wednesday's dinner is cereal." }]),
    card("aw_bbq", "The neighbors", "The people next door invite you to a cookout.", [{ l: "Go, and bring something", e: { bonds: 2, happy: 1 }, r: "You meet four people on your street and learn who has a ladder you can borrow." }, { l: "Stay in", e: {}, r: "You hear the music through the wall." }]),
    card("aw_recital", "Double booked", "Your kid's recital is at 6. A work deadline is at 6.", [{ l: "Recital", e: { bonds: 3, happy: 1 }, r: "Your kid finds your face in the crowd and stands up straighter. You finish the work at midnight." }, { l: "Deadline", e: { bonds: -2 }, r: "The client is happy. Your kid says it's fine. It isn't quite." }], { when: function (S) { return regular(S) && S.kids.some(function (k) { return k.age > 4 && k.age < 18; }); } }),
    card("aw_date", "Date night", "It's been a month since you two went out.", [{ l: "Book a sitter or a table", e: { cash: -90, happy: 1 }, r: function (S) { S.partner.q = Math.min(100, S.partner.q + 3); return "Two hours of talking about something other than logistics."; } }, { l: "Too tired", e: {}, r: function (S) { S.partner.q -= 1; return "You watch separate screens on the same couch."; } }], { when: function (S) { return together(S); } }),
    card("aw_budget", "Thirty minutes", "You could look at where your money went this month.", [{ l: "Do it", e: { cash: 120, smarts: 1 }, r: "Three subscriptions you forgot about. Cancelled. That's $120 back." }, { l: "Skip it", e: {}, r: "Ignorance is bliss, and it costs about $40 a month." }]),
    card("aw_meet", "This weekend", function (S) { return S.comm === "club" ? "Your group meets Saturday morning." : "Services are this weekend."; }, [{ l: "Show up", e: { bonds: 2, happy: 1 }, r: "Same faces, same bad coffee. Someone asks how your week really was.", why: "faith" }, { l: "Sleep in", e: { happy: 1 }, r: "A slow morning. Somebody texts that they missed you." }], { when: function (S) { return S.comm !== "none"; } }),
    card("aw_gossip", "At work", "A coworker starts in on another coworker who isn't in the room.", [{ l: "Change the subject", e: { bonds: 1 }, r: "People notice who doesn't pile on." }, { l: "Add what you heard", e: { bonds: -1 }, r: "It gets back to them. It always does." }], { when: regular }),
    card("aw_checkup", "The reminder card", "You're overdue for a checkup.", [{ l: "Make the appointment", e: { health: 2, cash: -40 }, r: "Blood pressure is a little high. Catching it now is cheap." }, { l: "Next year", e: {}, r: "The card goes in the junk drawer." }]),
    card("aw_noise", "A new noise", "The car is making a grinding sound when you brake.", [{ l: "Fix it now", e: { cash: -250 }, r: "Brake pads. $250 and you're done.", why: "car" }, { l: "Turn up the radio", r: function (S) { if (chance(.35)) { S.cash -= 1300; return "A month later the rotors go too. $1,300."; } return "It goes away on its own. This time."; } }], { when: function (S) { return !!S.car; } }),
    card("aw_gig", "Side money", "You could drive deliveries this weekend.", [{ l: "Do it", e: { cash: 300, health: -1 }, r: "$300 after gas. Your back complains." }, { l: "Rest", e: { happy: 1 }, r: "You do nothing, on purpose." }]),
    card("aw_book", "A quiet evening", "No plans tonight.", [{ l: "Read", e: { smarts: 1, happy: 1 }, r: "Fifty pages. Your brain feels rinsed." }, { l: "Binge a show", e: { happy: 1 }, r: "Good show. You'll forget the plot by spring." }, { l: "Call a friend", e: { bonds: 2 }, r: "You were going to text. Calling was better." }]),
    card("aw_hh", "Happy hour", "The team is going for drinks.", [{ l: "One drink, then home", e: { bonds: 1 }, r: "You're home by seven and fine in the morning." }, { l: "Stay until close", e: { bonds: 1, health: -1, cash: -70 }, r: "A fun night and a rough Thursday.", why: "drinking" }, { l: "Skip it", e: {}, r: "You go home and make dinner." }], { when: regular })
  ], "This week");

  /* ---------- what life throws at you ---------- */
  var ev = [
    card("e_medical", "The emergency room", function (S) { var j = h.jobOf(S); return "Chest pains at 2 a.m. It turns out to be nothing serious. The bill is " + (j && j.ben ? "$3,500 after insurance." : "$9,000."); }, function (S) { var j = h.jobOf(S), c = j && j.ben ? 3500 : 9000; return [
      { l: "Pay it from savings", dis: S.cash < c ? "You don't have it." : "", e: { cash: -c, health: -2 }, r: "It hurts to write the check. It's over.", why: "medical" },
      { l: "Put it on a payment plan", e: { health: -2 }, r: function (S) { S.cc += c; return "It goes on a card at 19%. About a quarter of adults owe medical debt."; }, why: "medical" }]; }, { w: 1.2 }),
    card("e_carfix", "The check-engine light", "The shop quotes $1,400.", [{ l: "Fix it", e: { cash: -1400 }, r: function (S) { owe(S); return "Paid. Cars cost money even when they're paid off."; }, why: "car" }, { l: "Keep driving", r: function (S) { S.car.life -= 2; return "It keeps running. It won't run as long."; } }], { when: function (S) { return !!S.car; } }),
    card("e_crash", "The market drops", function (S) { return "Stocks fall hard. Your " + money(S.invest / .7) + " in investments is now " + money(S.invest) + ". The news is all red arrows."; }, [
      { l: "Hold and keep investing", r: function (S) { S.invest *= 1.22; return "You stop checking the balance. Within a few years the market recovers, as it has after every crash so far."; }, why: "invest" },
      { l: "Sell everything", r: function (S) { S.cash += S.invest; S.invest = 0; S.saveRate = 0; return "You lock in the loss and sit in cash. It feels safe. The recovery happens without you."; }, why: "invest" }], { pre: function (S) { S.invest *= .7; S.f.crashed = S.age; }, when: function (S) { return S.invest > 15000 && S.age - (S.f.crashed || 0) > 12; }, w: .8 }),
    card("e_offer", "A job offer", "A company in the city wants you. It pays about 25% more than you make now.", [
      { l: "Take it and move", r: function (S) { if (S.home) h.sellHome(S); S.loc = "city"; S.moves++; S.seen.moved = 1; S.perf = Math.min(1.7, S.perf + .08); S.cash -= 4000; owe(S); if (S.housing === "parents") S.housing = "rent"; if (S.care === "family") S.care = "daycare"; E(S, { bonds: -9, happy: 2 }); return "You pack a truck. The pay is better. Your people are now a flight away."; }, why: "city" },
      { l: "Stay put", e: { bonds: 2 }, r: "You turn it down. Some things pay in ways a salary can't.", why: "family" }], { when: function (S) { return regular(S) && S.loc === "home" && S.age < 50; } }),
    card("e_friendloan", "A favor", "An old friend is behind on rent and asks to borrow $3,000.", [
      { l: "Lend it", e: { cash: -3000, bonds: 2 }, r: function (S) { if (chance(.55)) { S.cash += 3000; return "They pay you back in six months, with a thank-you card."; } E(S, { bonds: -3 }); return "You never see the money again. The friendship gets awkward."; } },
      { l: "Give $500, no strings", e: { cash: -500, bonds: 2 }, r: "You tell them it's a gift. Nobody owes anybody." },
      { l: "Say no", e: { bonds: -2 }, r: "They say they understand. You hear less from them." }], { when: function (S) { return S.cash > 6000; } }),
    card("e_drink", "Most nights now", "One drink after work has become three. You've noticed.", [
      { l: "Cut back to weekends", e: { health: 1 }, r: "The first two weeks you're irritable. Then you sleep better than you have in years.", why: "drinking" },
      { l: "It's how I unwind", r: function (S) { S.hab.drink = 2; return "It's fine. It's fine most nights. It costs about $3,000 a year and some mornings."; }, why: "drinking" },
      { l: "Stop completely", e: { health: 2, happy: -1 }, r: function (S) { S.hab.drink = 0; return "You pour it out. Seltzer at parties gets less weird with time."; } }], { when: function (S) { var j = h.jobOf(S); return S.hab.drink === 1 && (S.happy < 50 || (j && j.stress >= 2)); }, w: .8 }),
    card("e_dui", "Flashing lights", "You drove home after drinking. An officer is at your window.", [
      { l: "Get treatment", e: { cash: -12000, happy: -6 }, r: function (S) { owe(S); S.f.record = 1; S.hab.drink = 0; S.f.quit = 1; return "A night in a cell, a lawyer, fines, classes. About $12,000. You use it as the bottom and start climbing."; }, why: "drinking" },
      { l: "Pay the fines and be more careful", e: { cash: -10000, happy: -8 }, r: function (S) { owe(S); S.f.record = 1; return "About $10,000 and a record. You promise yourself it won't happen again."; }, why: "drinking" }], { when: function (S) { return S.hab.drink === 2 && !!S.car; }, w: .7 }),
    card("e_bet", "A free $50 bet", "A sports betting app offers you $50 to sign up.", [
      { l: "Delete the ad", e: {}, r: "You move on with your day." },
      { l: "Bet small for fun", e: { cash: -300, happy: 1 }, r: "You lose about $300 over a season. It made the games more exciting." },
      { l: "Chase the losses", e: { cash: -4000, happy: -3 }, r: function (S) { S.f.gamble = 1; owe(S); return "Down $500, you double up to get even. Then again. By spring it's $4,000 and you're hiding the app from people."; } }], { when: function (S) { return !S.f.gamble && S.age < 55; }, w: .6 }),
    card("e_bet2", "The losses", "The betting has not stopped. You're moving money between cards to cover it.", [
      { l: "Tell someone and get help", e: { bonds: 2, happy: 2 }, r: function (S) { S.f.gamble = 0; S.f.quit = 1; return "You hand your phone to someone you trust and block every app. A hotline counselor helps you make a plan."; } },
      { l: "One big win fixes this", e: { cash: -9000, happy: -5 }, r: function (S) { owe(S); return "It doesn't come. You're $9,000 deeper."; } }], { when: function (S) { return S.f.gamble; }, w: 2 }),
    card("e_cough", "A cough that stays", "You've had it for two months. You know what the doctor will say about the nicotine.", [
      { l: "Try to quit", r: function (S) { if (chance(.35 + (S.bonds > 60 ? .15 : 0))) { S.hab.smoke = 0; S.f.quit = 1; E(S, { health: 4 }); return "This time it sticks. Food tastes better. Stairs get easier."; } return "You make it three weeks. Most people need several tries. You can try again."; }, why: "smoking" },
      { l: "Not now", e: { health: -2 }, r: "The cough becomes part of your mornings.", why: "smoking" }], { when: function (S) { return S.hab.smoke && S.age > 28; } }),
    card("e_depress", "Heavy months", "Getting out of bed takes everything. Things you love feel flat. It's been weeks.", [
      { l: "See a therapist", n: "$2,400", e: { cash: -2400 }, r: function (S) { owe(S); if (chance(.41)) { E(S, { happy: 14 }); return "It takes a few months. The color comes back slowly, then all at once."; } E(S, { happy: 5 }); return "It helps some. You keep going, and try a second approach."; }, why: "therapy" },
      { l: "Lean on your people", r: function (S) { if (S.bonds > 55) { E(S, { happy: 9, bonds: 2 }); return "You tell two friends the truth. They start showing up with food and bad jokes. It helps more than you expected."; } E(S, { happy: 2 }); return "You realize there aren't many people to call. The ones you reach are kind."; }, why: "lonely" },
      { l: "Push through alone", e: { happy: -3, health: -2 }, r: "You keep working and tell no one. It lifts eventually. It takes most of a year." }], { when: function (S) { return S.happy < 44; }, w: 1.6 }),
    card("e_chronic", "The doctor has news", "Your numbers are off. It's a chronic condition, the manageable kind, if you manage it.", [
      { l: "Take it seriously", e: { health: 3 }, r: function (S) { S.f.chronic = 1; S.hab.ex = Math.max(1, S.hab.ex); S.hab.diet = 1; return "Pills every morning, walks every evening, less salt. It costs about $2,500 a year. You may get many good decades."; }, why: "habits" },
      { l: "Ignore it", e: { health: -6 }, r: function (S) { S.f.chronic = 1; return "You feel fine, so you skip the follow-ups. The condition doesn't skip anything."; }, why: "habits" }], { when: function (S) { return S.age >= 40 && !S.f.chronic && S.health < 62; }, w: 1.3 }),
    card("e_parentcare", "Dad fell", "Your father broke his hip. Your mother can't manage alone.", [
      { l: "Be there every week", e: { bonds: 5, happy: -2 }, r: function (S) { S.perf = Math.max(1, S.perf - .03); return "Doctor visits, pill boxes, grab bars in the shower. It's exhausting. You won't regret a minute."; }, when: function (S) { return S.loc === "home"; }, why: "family" },
      { l: "Pay for help", n: "$8,000", e: { cash: -8000, bonds: 1 }, r: function (S) { owe(S); return "An aide comes four days a week. You call every night."; } },
      { l: "Fly in and help for a month", e: { cash: -2500, bonds: 3 }, r: function (S) { owe(S); return "You sleep in your old room and run the household. Then you fly back, worried."; }, when: function (S) { return S.loc !== "home"; } },
      { l: "Leave it to your siblings", e: { bonds: -5 }, r: "They handle it. They remember that they handled it." }], { when: function (S) { return S.parentsAlive && S.age >= 40; } }),
    card("e_baby", "Surprise", function (S) { return "Two lines on the test. You and " + pn(S) + " were not planning this."; }, [
      { l: "Get ready", r: function (S) { var n = h.baby(S); return "Nine months of scrambling. Then " + n + " is here, and you can't imagine the plan without them."; }, why: "parenting" }], { when: function (S) { return together(S) && S.age < 41 && S.kids.length < 4; }, w: .5 }),
    card("e_grandkid", "A grandchild", "Your kid calls, voice shaking with joy. You're a grandparent.", [
      { l: "Be the every-week grandparent", e: { bonds: 6, happy: 5 }, r: function (S) { S.grand++; return "You babysit Thursdays. You are terrible at saying no to this child."; }, why: "family" },
      { l: "Visit on holidays", e: { bonds: 2, happy: 3 }, r: function (S) { S.grand++; return "Photos on the fridge and a video call on Sundays."; } }], { when: function (S) { return S.kids.some(function (k) { return k.age >= 26; }) && S.grand < 6; }, w: 1.5 }),
    card("e_kidtrouble", "A call from school", function (S) { var k = S.kids.filter(function (k) { return k.age >= 11 && k.age < 18; })[0]; return (k ? k.n : "Your kid") + " has been skipping class and won't talk about it."; }, [
      { l: "Clear your schedule and show up", e: { bonds: 4 }, r: function (S) { S.perf = Math.max(1, S.perf - .02); return "Long drives with no agenda. On the fourth one, the real story comes out."; } },
      { l: "Pay for a counselor", e: { cash: -2000, bonds: 2 }, r: "It takes a few months. Things settle." },
      { l: "It's a phase", e: { bonds: -3 }, r: "It passes, mostly. There's a distance now that wasn't there before." }], { when: function (S) { return S.kids.some(function (k) { return k.age >= 11 && k.age < 18; }); } }),
    card("e_raise", "Underpaid", "You find out a newer coworker makes more than you.", [
      { l: "Ask for a raise", r: function (S) { if (chance(.45 + (S.perf - 1) * .5)) { S.perf = Math.min(1.7, S.perf + .05); return "You bring numbers. Your boss says yes."; } return "\"Not in the budget this year.\" At least they know you're paying attention."; }, why: "raises" },
      { l: "Look for a new job", go: "dec_job", a: {} },
      { l: "Let it go", e: { happy: -2 }, r: "You say nothing. It bugs you every payday." }], { when: regular }),
    card("e_burnout", "Running on empty", "You dread Mondays by Saturday afternoon.", [
      { l: "Take two weeks off", n: "$1,500", e: { cash: -1500, happy: 5, health: 3 }, r: "You sleep ten hours a night for four days. The job is the same when you get back. You're not." },
      { l: "Push through", e: { happy: -4, health: -4 }, r: "You make it to the end of the quarter. Something in you is frayed." },
      { l: "Find different work", go: "dec_job", a: {} }], { when: function (S) { var j = h.jobOf(S); return regular(S) && (j.stress >= 2 || S.focus === "grind"); } }),
    card("e_wedding", "An invitation", "Your oldest friend is getting married across the country.", [
      { l: "Go", n: "$1,200", e: { cash: -1200, bonds: 4, happy: 2 }, r: "You give a toast that makes the bride cry. Worth every dollar.", why: "harvard" },
      { l: "Send a gift", e: { cash: -100, bonds: -1 }, r: "You watch the photos go up online." }]),
    card("e_neighbor", "Next door", "Your elderly neighbor just had surgery and lives alone.", [
      { l: "Bring meals for two weeks", e: { bonds: 3, happy: 2 }, r: function (S) { S.serve++; return "Soup, mostly. She tells you about the neighborhood in 1974."; }, why: "volunteer" },
      { l: "Wave from the driveway", e: {}, r: "You mean to stop by." }]),
    card("e_storm", "The storm", "A tree comes through the roof during a storm.", [
      { l: "File the claim and pay the deductible", e: { cash: -5000, happy: -2 }, r: function (S) { owe(S); return "Tarps, contractors, three weeks of noise. $5,000 out of pocket. This is the part of owning nobody puts in the listing."; }, why: "home" }], { when: function (S) { return S.housing === "own"; }, w: .6 }),
    card("e_windfall", "Found money", "A $2,500 bonus you weren't expecting.", [
      { l: "Spend it on something great", e: { happy: 3 }, r: "A trip you'll talk about for years." },
      { l: "Save it", e: { cash: 2500 }, r: "Into savings. Future emergencies just got cheaper.", why: "emergency" },
      { l: "Pay down debt", e: { cash: 2500 }, when: function (S) { return S.cc > 0 || S.loans > 0; }, r: function (S) { if (S.cc > 0) { var p = Math.min(S.cc, 2500); S.cc -= p; S.cash -= p; } else { var q = Math.min(S.loans, 2500); S.loans -= q; S.cash -= q; } return "Straight to the balance. A guaranteed return."; }, why: "cards" }], { when: function (S) { return !!S.job; } }),
    card("e_homesick", "Homesick", "Your niece's birthday, your dad's retirement party, Sunday dinners. You keep missing things.", [
      { l: "Fly home more often", n: "$1,600 a year", e: { cash: -1600, bonds: 3 }, r: "You become a regular on the Friday evening flight." },
      { l: "Build a life where you are", e: { bonds: 1, happy: 1 }, r: "You host a holiday dinner for other people far from home. It becomes a tradition." }], { when: function (S) { return S.loc !== "home" && S.parentsAlive && S.age < 50; } }),
    card("e_pet", "A dog at the shelter", "It put its head on your knee and sighed.", [
      { l: "Adopt", e: { cash: -1500, happy: 4, health: 1 }, r: "Your shoes are destroyed. You walk three miles a day now. Best $1,500 a year you spend." },
      { l: "Walk away", e: { happy: -1 }, r: "You think about that dog for a week." }], { w: .6 }),
    card("e_recession", "Recession", "Layoffs are in the news. Your hours get cut for the year.", [
      { l: "Tighten your belt", r: function (S) { S.cash -= S.lastPay * .12; owe(S); S.life = "frugal"; return "You cancel, cook, and coupon your way through. You lose about " + money(S.lastPay * .12) + " in pay."; }, why: "emergency" },
      { l: "Ride it out on savings", r: function (S) { S.cash -= S.lastPay * .12; owe(S); return "Life stays the same. Your balance doesn't."; }, why: "emergency" },
      { l: "Pick up a second job", e: { health: -2, bonds: -2 }, r: "Nights and weekends. You break even and you're exhausted." }], { when: regular, w: .7 }),
    card("e_questions", "The big questions", "A funeral, a birth, a long night drive. You find yourself wondering what you actually believe.", [
      { l: "Look for a faith community", e: { bonds: 2 }, r: function (S) { S.comm = "faith"; S.seen.comm = 1; return "You visit three congregations. At the third, someone saves you a seat."; }, why: "faith" },
      { l: "Find your people somewhere else", e: { bonds: 2 }, r: function (S) { S.comm = "club"; S.seen.comm = 1; return "A volunteer crew that builds houses on Saturdays. Hammers, sack lunches, real talk."; }, why: "secular" },
      { l: "Work it out on your own", e: { happy: 2 }, r: "Long walks and a lot of reading. You land somewhere that feels like yours.", why: "secular" }], { when: function (S) { return S.comm === "none" && S.age > 26; }, w: .7 }),
    card("e_sidebiz", "A side gig takes off", "People keep paying you for the thing you do on weekends.", [
      { l: "Keep it as a side gig", e: { cash: 6000, bonds: -2, health: -1 }, r: "An extra $6,000 this year, and no free Saturdays." },
      { l: "Let it go", e: { happy: 1 }, r: "You refer the customers to someone else and take your weekends back." }], { when: function (S) { return regular(S) && S.smarts > 50; }, w: .6 })
  ];
  /* moments the engine schedules directly */
  var forced = [
    card("e_layoff", "Laid off", "A meeting invite with no subject line. HR is in the room. Your job is gone by lunch.", [
      { l: "Take the first job you can get", r: function (S) { var c = h.takeJob(S, S.job === "warehouse" ? "retail" : "warehouse"); E(S, { happy: -4 }); return "Within three weeks you're working as a " + c.n.toLowerCase() + ". It pays the rent. It isn't what you trained for."; }, why: "dropout" },
      { l: "Hold out for work in your field", r: function (S) { if (chance(.6)) { S.cash -= S.lastPay * .35; owe(S); S.perf = Math.max(.95, S.perf - .05); E(S, { happy: -3 }); return "Five months of applications and savings draining. Then an offer, at slightly less than before."; } h.leaveJob(S); S.f.benefits = 1; E(S, { happy: -7 }); return "Months pass. Unemployment checks cover a third of what you made. You're still looking."; }, why: "emergency" },
      { l: "Retrain for something new", pre: function (S) { h.leaveJob(S); S.f.benefits = 1; }, go: "dec_edu", a: {} }], { when: regular }),
    card("e_moveout", "A talk at the kitchen table", "Your parents love you. They also want to know the plan. You're an adult living in your childhood bedroom.", [
      { l: "Get your own place", e: { happy: 3 }, r: function (S) { S.housing = "rent"; return "First month, last month, deposit. The apartment is small and the faucet drips. You love it."; }, why: "rent" },
      { l: "Stay and pay real rent", n: "$600 a month", e: { bonds: 1, happy: -1 }, r: function (S) { S.f.payrent = 1; return "It's a fair deal and it's cheaper than anywhere else. You still have to text if you'll be home late."; } }], { when: function (S) { return S.housing === "parents"; } }),
    card("e_debt", "The cards are full", function (S) { return "You owe " + money(S.cc) + " on credit cards, and it grows 19% a year. You're spending more than you bring home."; }, [
      { l: "Cut to the bone", n: "Roommates, beans, no extras", e: { happy: -2 }, when: function (S) { return S.life !== "frugal"; }, r: function (S) { S.life = "frugal"; return "You cancel everything with a monthly fee and learn six ways to cook lentils. The bleeding slows."; }, why: "cards" },
      { l: "Move back in with your parents", e: { happy: -3, bonds: 1 }, when: function (S) { return S.housing === "rent" && S.loc === "home" && S.parentsAlive && !S.kids.length && !together(S); }, r: function (S) { S.housing = "parents"; S.f.payrent = 1; return "It stings your pride. It also frees up about $8,000 a year to throw at the debt."; } },
      { l: "Take a second job for a year", e: { health: -3, bonds: -3, happy: -2 }, r: function (S) { var x = Math.min(S.cc, 11000); S.cc -= x; return "Nights and weekends. Every extra dollar, " + money(x) + " in all, goes straight to the cards."; } },
      { l: "Sell the car", e: { happy: -1 }, when: function (S) { return !!S.car; }, r: function (S) { var x = S.car.left > 0 ? 1000 : 3500; S.car = null; S.cc = Math.max(0, S.cc - x); return "You clear " + money(x) + " and lose the payment, the insurance and the gas." + (S.loc !== "city" ? " Getting to work just got harder." : ""); } },
      { l: "Keep going and hope", r: "Minimum payments. The balance keeps climbing.", why: "cards" }], { when: function (S) { return S.cc > 5000; } }),
    card("e_bizfail", "The doors close", "Sales dried up. The lease is due. You can't make payroll.", [
      { l: "Close it and find a job", e: { happy: -8 }, r: function (S) { S.cash -= 8000; owe(S); h.log(S, "The business closed."); S.queue.push({ k: "d", fn: "dec_job", a: { grad: 1 } }); return "You sell the equipment, pay what you can, and lock the door. Half of all businesses end this way within five years. You know things now that no class teaches."; }, why: "business" },
      { l: "Borrow $30,000 and try again", e: { happy: -3 }, r: function (S) { S.cc += 30000; S.job = "biz"; S.biz = { yrs: 0, inc: 34000 }; return "New name, new plan, same stubbornness. The debt is at 19%."; }, why: "business" }]),
    card("e_meet", "Someone new", "You keep running into the same person. Today they laughed at your joke.", [
      { l: "Ask them out", e: { happy: 4 }, r: function (S) { var n = h.meet(S); return "Their name is " + n + ". The first date lasts five hours."; } },
      { l: "Not looking right now", e: {}, r: "You smile and keep walking." }], { when: function (S) { return !S.partner; } }),
    card("e_where", "Where is this going?", function (S) { return pn(S) + " asks the question over dinner. You've been together " + S.partner.yrs + " years."; }, [
      { l: "Propose", go: "wedding", a: {} },
      { l: "\"I'm not ready\"", r: function (S) { var p = S.partner; p.q -= 9; if (chance(.3)) { var n = p.n; S.partner = null; E(S, { happy: -8 }); return n + " waits two more months, then packs a bag. They wanted a future with a shape."; } return "It's a quiet drive home. The question isn't going away."; } },
      { l: "End it", e: { happy: -6 }, r: function (S) { S.partner = null; return "You both knew. It still hurts."; } }], { when: function (S) { return S.partner && !married(S); } }),
    card("e_patch", "A rough patch", function (S) { return "You and " + pn(S) + " are living like roommates who disagree about everything."; }, [
      { l: "Go to counseling", n: "$3,000", e: { cash: -3000 }, r: function (S) { owe(S); var p = S.partner; if (chance(.62)) { p.q += 24; return "Twelve sessions. You both say things you'd been holding for years. It turns a corner."; } p.q += 4; return "You go. It's hard, slow work, and you're not through it yet."; }, why: "married" },
      { l: "Clear the calendar for each other", r: function (S) { S.partner.q += 12; S.perf = Math.max(1, S.perf - .03); return "You turn down the promotion track for a year and come home for dinner. It thaws."; } },
      { l: "Wait it out", r: function (S) { var p = S.partner; p.q -= 4; if (p.q < 22 && chance(.45)) { h.divorce(S); return "You come home to an envelope from a lawyer. " + p.n + " has filed."; } return "Nothing gets worse. Nothing gets better."; }, why: "marriage" },
      { l: "Separate", r: function (S) { h.divorce(S); return "You tell the kids, the parents, the friends. Then come the lawyers and the boxes."; }, why: "divorce" }], { when: married }),
    card("e_parentdeath", "The phone call", "It's your sister, and you know before she says it. Your last parent is gone.", function (S) {
      var amt = Math.round(M.inherit[S.tier] * (.6 + P.rand() * .8) / 1000) * 1000;
      var base = function (S) { S.parentsAlive = false; if (S.care === "family") S.care = "daycare"; if (S.housing === "parents") S.housing = "rent"; h.log(S, "Lost your parents."); };
      return [{ l: "Give the eulogy", e: { happy: -6, bonds: 4 }, r: function (S) { base(S); S.cash += amt; return "You tell the story about the camping trip. The whole room laughs and cries. The estate leaves you " + money(amt) + "."; } },
        { l: "Grieve quietly", e: { happy: -8 }, r: function (S) { base(S); S.cash += amt; return "You handle the paperwork and the casseroles. It hits you three weeks later in a grocery aisle. The estate leaves you " + money(amt) + "."; } }];
    }, { when: function (S) { return S.parentsAlive; } }),
    card("e_widow", "Alone", function (S) { return pn(S) + " dies in the fall, after " + (S.partner.my || 0) + " years of marriage."; }, [
      { l: "Let family carry you", e: { happy: -14, bonds: 4 }, r: function (S) { h.log(S, S.partner.n + " died."); S.partner = null; return "Someone is at the house every day for a month. You learn to cook for one."; }, why: "lonely" },
      { l: "Keep to yourself", e: { happy: -16, bonds: -6 }, r: function (S) { h.log(S, S.partner.n + " died."); S.partner = null; return "You stop answering the phone. The house is very quiet."; }, why: "lonely" }], { when: married }),
    card("e_bankrupt", "The debt wins", function (S) { return "You owe " + money(S.cc) + " on credit cards. The minimum payments are more than you can cover."; }, [
      { l: "File for bankruptcy", e: { happy: -8 }, r: function (S) { S.cc = 0; S.cash = Math.min(S.cash, 2000); if (S.home) { h.sellHome(S); S.cash = Math.min(S.cash, 2000); } S.f.bankrupt = 1; S.f.noCredit = S.age + 7; S.f.gamble = 0; S.life = "frugal"; h.log(S, "Filed for bankruptcy."); return "A judge wipes the card debt. You lose the house if you had one, and your credit for seven years. You start over with $2,000."; }, why: "cards" },
      { l: "Sell everything and dig out", e: { happy: -5 }, r: function (S) { var raise = S.invest * .7 + (S.car ? 2000 : 0); if (S.home) raise += Math.max(0, h.sellHome(S)); S.invest = 0; S.car = null; S.life = "frugal"; S.cash += raise; var p = Math.min(S.cc, S.cash); S.cc -= p; S.cash -= p; return "The car, the retirement account, anything with a price. You raise " + money(raise) + " and throw it all at the debt." + (S.cc > 0 ? " You still owe " + money(S.cc) + "." : " You're clear."); }, why: "cards" }], { when: function (S) { return S.cc > 30000; } })
  ];
  P.reg(ev, "Life happens"); P.reg(forced, "Life happens");
  P.ADULT = { week: aw, ev: ev };
})();
