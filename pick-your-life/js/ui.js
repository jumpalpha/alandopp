/* Pick Your Life: screen. Draws whatever the engine says is next. */
(function () {
  var P = PYL, app = document.getElementById("app"), money = P.h.money, short = P.h.short;
  var G = { screen: "title", S: null, mode: "adult", sel: 0, name: "", panel: "main", focus: null };
  var prev = {};
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var MODES = {
    child: { n: "Child", ages: "Ages 6 to 12", d: "Bedtime, books, allowance, friends. One school year at a time.", a0: 6, a1: 13, money: "Piggy bank", bonds: "Friends and family" },
    teen: { n: "Teen", ages: "Ages 13 to 18", d: "Grades, jobs, cars, parties, plans. Ends on graduation day.", a0: 13, a1: 19, money: "Savings", bonds: "Friends and family" },
    adult: { n: "Adult", ages: "18 and up", d: "College or work, love, kids, houses, money, faith, health. Live it a week, a year or a decade at a time.", a0: 18, a1: 90, money: "Net worth", bonds: "Relationships" }
  };
  var TIER = { low: "Money is tight at home", mid: "Family is comfortable", high: "Family is well off" };

  function avatar(look, size, age) {
    look = look || P.CHARACTERS[0].look;
    var hair = age >= 62 ? "#c5cacd" : look.hair, k = look.skin, s = look.style, h = "";
    if (s === 0) h = '<path d="M22 31 Q23 11 40 11 Q57 11 58 31 Q52 21 40 21 Q28 21 22 31Z" fill="' + hair + '"/>';
    else if (s === 1) h = '<path d="M23.5 28 Q25 14 40 14 Q55 14 56.5 28 Q50 20.5 40 20.5 Q30 20.5 23.5 28Z" fill="' + hair + '"/>';
    else if (s === 2) h = '<path d="M19 54 Q14 11 40 10 Q66 11 61 54 L55 54 Q58 25 40 21 Q22 25 25 54Z" fill="' + hair + '"/>';
    else if (s === 3) h = '<g fill="' + hair + '"><circle cx="27" cy="20" r="9"/><circle cx="40" cy="14" r="10"/><circle cx="53" cy="20" r="9"/><circle cx="22" cy="31" r="6"/><circle cx="58" cy="31" r="6"/></g>';
    else h = '<circle cx="40" cy="8" r="7" fill="' + hair + '"/><path d="M22 31 Q23 12 40 12 Q57 12 58 31 Q52 21 40 21 Q28 21 22 31Z" fill="' + hair + '"/>';
    return '<svg class="avatar" width="' + size + '" height="' + size + '" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="' + look.shirt + '" opacity=".22"/><path d="M12 82 Q14 58 40 58 Q66 58 68 82Z" fill="' + look.shirt + '"/><rect x="34.5" y="47" width="11" height="13" rx="3" fill="' + k + '"/><ellipse cx="40" cy="34" rx="16" ry="18" fill="' + k + '"/>' + h + '<circle cx="34" cy="35" r="1.9" fill="#1b2224"/><circle cx="46" cy="35" r="1.9" fill="#1b2224"/><path d="M34 42.5 Q40 47.5 46 42.5" stroke="#1b2224" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
  }

  function chips(d, moneyLabel) {
    if (!d) return "";
    var L = { happy: "Happiness", health: "Health", smarts: "Smarts", bonds: G.S && G.S.mode === "adult" ? "Relationships" : "Friends and family" }, out = "";
    for (var k in L) if (d[k]) out += '<span class="chip ' + (d[k] > 0 ? "up" : "down") + '">' + (d[k] > 0 ? "+" : "") + d[k] + " " + L[k] + "</span>";
    if (d.worth && Math.abs(d.worth) >= 1) out += '<span class="chip ' + (d.worth > 0 ? "up" : "down") + '">' + (d.worth > 0 ? "+" : "") + money(d.worth) + " " + (moneyLabel || "Money") + "</span>";
    return out ? '<div class="chips">' + out + "</div>" : "";
  }
  function why(key) {
    var f = P.FACTS[key]; if (!f) return "";
    return '<details class="why"><summary>Real-life odds</summary><p>' + esc(f.t) + '</p><p class="small mute">Source: <a href="' + esc(f.u) + '" target="_blank" rel="noopener">' + esc(f.s) + "</a></p></details>";
  }
  function bar(key, label, v) {
    v = Math.round(v); var from = prev[key] == null ? v : prev[key];
    return '<div class="stat"><div class="lab"><span>' + label + "</span><b>" + v + '</b></div><div class="bar ' + (v < 30 ? "low" : v < 50 ? "mid" : "") + '"><i data-w="' + v + '" style="width:' + from + '%"></i></div></div>';
  }
  function header(S) {
    var m = MODES[S.mode], w = P.h.worth(S), pos = Math.max(3, Math.min(97, (S.age - m.a0) / (m.a1 - m.a0) * 100)), from = prev.pos == null ? pos : prev.pos, mk = "";
    var step = S.mode === "adult" ? 10 : 1;
    for (var a = S.mode === "adult" ? 20 : m.a0; a <= m.a1; a += step) mk += '<span class="mk" style="left:' + ((a - m.a0) / (m.a1 - m.a0) * 100) + '%"></span>';
    var h = '<div class="top">' + avatar(S.look, 50, S.age) + '<div class="who"><b>' + esc(S.name + " " + S.last) + '</b><span class="small mute">' + m.n + " life · " + (S.trait ? esc(S.trait) : "") + '</span></div><button class="icon" data-act="story" aria-label="Your story so far">Story</button><button class="icon" data-act="quit" aria-label="Save and go to the title screen">Exit</button></div>';
    h += '<div class="card" style="gap:12px;padding:14px"><div class="stats">' + bar("happy", "Happiness", S.happy) + bar("health", "Health", S.health) + bar("smarts", "Smarts", S.smarts) + bar("bonds", m.bonds, S.bonds) + "</div>";
    h += '<div class="moneyline"><span class="small mute">' + m.money + '</span><b class="' + (w < 0 ? "neg" : "") + '">' + money(w) + "</b></div>";
    h += '<div class="road" role="img" aria-label="Age ' + S.age + '">' + mk + '<span class="me" data-l="' + pos + '" style="left:' + from + '%">' + S.age + "</span></div></div>";
    prev = { happy: Math.round(S.happy), health: Math.round(S.health), smarts: Math.round(S.smarts), bonds: Math.round(S.bonds), pos: pos };
    return h;
  }
  function optBtn(o, i) {
    return '<button class="btn' + (o.back ? " ghost" : "") + '" data-act="choose" data-i="' + i + '"' + (o.dis ? " disabled" : "") + ">" + esc(o.l) + (o.dis ? "<small>" + esc(o.dis) + "</small>" : o.n ? "<small>" + esc(o.n) + "</small>" : "") + "</button>";
  }

  /* ---------- screens ---------- */
  function title() {
    var sv = LS.get("pyl.save", null), hall = LS.get("pyl.hall", []);
    var h = '<section class="sign hero"><div class="in"><span class="exit">Exit 18 · Adulthood</span><h1>Pick Your Life</h1><p>Real choices. Real odds. Go to college or go to work. Marry, move, save, spend. See where the road goes.</p></div></section>';
    if (sv && sv.S && !sv.S.over) h += '<button class="btn go" data-act="resume">Keep going as ' + esc(sv.S.name) + "<small>Age " + sv.S.age + ", " + MODES[sv.S.mode].n.toLowerCase() + " life</small></button>";
    h += '<div class="card"><span class="eyebrow">Start a new life</span><div class="modes">';
    ["child", "teen", "adult"].forEach(function (k) { var m = MODES[k]; h += '<button class="btn" data-act="mode" data-m="' + k + '">' + m.n + " · " + m.ages + "<small>" + m.d + "</small></button>"; });
    h += '</div><p class="small mute">A child can grow into the teen game, and a teen into the adult game, carrying everything along.</p></div>';
    if (hall.length) {
      h += '<div class="card"><span class="eyebrow">Lives you have lived</span><dl class="log">';
      hall.slice(0, 6).forEach(function (x) { h += "<dt>" + x.score + "</dt><dd>" + esc(x.name) + (x.ribbon ? ", " + esc(x.ribbon) : "") + '<br><span class="small mute">' + esc(x.line) + "</span></dd>"; });
      h += "</dl></div>";
    }
    h += '<button class="btn ghost" data-act="sources">Where the numbers come from</button>';
    return h;
  }
  function pick() {
    var m = MODES[G.mode], c = P.CHARACTERS[G.sel];
    var h = '<div class="top"><button class="icon" data-act="title" aria-label="Back">Back</button><div class="who"><b>Who are you?</b><span class="small mute">' + m.n + " life, " + m.ages.toLowerCase() + "</span></div></div>";
    h += '<div class="people">';
    P.CHARACTERS.forEach(function (x, i) { h += '<button class="btn person" data-act="sel" data-i="' + i + '" aria-pressed="' + (i === G.sel) + '">' + avatar(x.look, 62, 20) + "<b>" + x.name + "</b><small>" + x.trait + "</small></button>"; });
    h += "</div>";
    h += '<div class="card enter"><div class="top">' + avatar(c.look, 56, 20) + '<div class="who"><b>' + c.name + " " + c.last + '</b><span class="small mute">' + TIER[c.tier] + " · " + c.town + "</span></div></div><p>" + c.bio + '</p><p class="small"><b>' + c.trait + ".</b> " + c.traitN + "</p>";
    h += '<label class="small mute" for="nm">Use your own first name if you like</label><input type="text" id="nm" maxlength="16" autocomplete="off" value="' + esc(G.name) + '" placeholder="' + c.name + '"></div>';
    h += '<button class="btn go" data-act="start">Start at age ' + m.a0 + "</button>";
    return h;
  }
  function game() {
    var S = G.S, v = P.view(S);
    if (v.type === "end") return end(v.end);
    var h = header(S);
    if (v.type === "result") {
      var r = v.res;
      h += '<div class="card enter" aria-live="polite"><span class="eyebrow">What happened</span><h3>' + esc(r.title) + '</h3><p class="picked">You chose: ' + esc(r.pick) + '</p><p class="story">' + esc(r.text) + "</p>" + chips(r.d, r.money) + why(r.why) + "</div>";
      h += '<button class="btn go" data-act="next">Continue</button>';
    } else if (v.type === "card") {
      var c = v.card, big = c.big || c.tag === "Checkpoint", ey = c.tag === "This week" || c.tag === "One week" ? "week" : c.tag === "Life happens" ? "life" : "";
      var body = '<span class="eyebrow ' + ey + '">' + esc(c.tag || "Decision") + "</span><h2>" + esc(c.t) + '</h2><p class="story">' + esc(c.d) + "</p>" + chips(c.deltas, MODES[S.mode].money);
      h += big ? '<section class="sign enter"><div class="in">' + body + "</div></section>" : '<div class="card enter">' + body + "</div>";
      h += '<div class="choices">' + c.o.map(optBtn).join("") + "</div>";
    } else {
      var hub = v.hub; if (!G.focus || !hub.focus.some(function (f) { return f.id === G.focus; })) G.focus = hub.last;
      if (G.panel === "decisions") {
        h += '<div class="card enter"><span class="eyebrow">Age ' + S.age + '</span><h2>Big decisions</h2><p class="mute small">These change the shape of your life. Most cost something.</p><div class="decs">';
        hub.decisions.forEach(function (d) { h += '<button class="btn" data-act="decide" data-id="' + d.id + '">' + esc(d.l) + "<small>" + esc(d.n) + "</small></button>"; });
        h += '</div></div><button class="btn ghost" data-act="panel" data-p="main">Back</button>';
      } else {
        h += '<div class="card enter"><span class="eyebrow">Your move</span><h2>' + hub.title + '</h2><p class="story">' + esc(hub.line) + '</p><dl class="kv">';
        hub.status.forEach(function (s) { h += "<dt>" + s[0] + "</dt><dd>" + esc(s[1]) + "</dd>"; });
        h += "</dl></div>";
        h += '<div class="card"><span class="eyebrow">This year I will focus on</span><div class="focus">';
        hub.focus.forEach(function (f) { h += '<button class="btn" data-act="focus" data-id="' + f.id + '" aria-pressed="' + (f.id === G.focus) + '">' + esc(f.l) + (f.n ? "<small>" + esc(f.n) + "</small>" : "") + "</button>"; });
        h += '</div><div class="row"><button class="btn go" data-act="live" data-n="1">1 year</button><button class="btn go" data-act="live" data-n="5">5 years</button><button class="btn go" data-act="live" data-n="10">10 years</button></div><p class="small mute">Long jumps stop early when something big happens.</p></div>';
        h += '<div class="row"><button class="btn" data-act="panel" data-p="decisions">Big decisions<small>School, work, love, home, money</small></button><button class="btn" data-act="week"' + (hub.canWeek ? "" : " disabled") + ">Zoom into one week<small>" + (hub.canWeek ? "Three small choices" : "One zoom per year") + "</small></button></div>";
      }
    }
    return h;
  }
  function end(e) {
    var S = G.S, h = "";
    if (!S.f._hall) {
      S.f._hall = 1; var hall = LS.get("pyl.hall", []);
      hall.unshift({ name: e.name, score: e.score, ribbon: e.ribbon || MODES[e.mode].n + " years", line: e.mode === "adult" ? "Lived to " + e.age + ", left " + short(e.worth) : e.line });
      LS.set("pyl.hall", hall.slice(0, 12));
    }
    h += '<section class="sign hero enter"><div class="in"><span class="exit">' + esc(e.ribbon || e.title) + '</span><div class="top">' + avatar(S.look, 64, S.age) + '<div class="who"><b style="white-space:normal;font-size:34px">' + esc(e.ribbon ? e.title : e.name) + "</b></div></div><p>" + esc(e.line) + "</p></div></section>";
    if (e.mode === "adult") {
      h += '<div class="card"><span class="eyebrow">Life score</span><div class="score">' + e.score + '</div><div class="parts">';
      e.parts.forEach(function (p) { h += '<div class="part"><span class="mute">' + p[0] + '</span><div class="bar"><i style="width:' + p[1] + '%"></i></div><b>' + p[1] + "</b></div>"; });
      h += '</div><p class="small mute">Joy counts most, then people, then years lived, money, and what you gave back.</p></div>';
      h += '<div class="card"><span class="eyebrow">Roads you took, and roads you did not</span><div class="tags">';
      e.roads.forEach(function (r) { h += '<span class="tag' + (r[1] ? "" : " off") + '">' + r[0] + "</span>"; });
      h += '</div><p class="small mute">The dashed ones are still out there. Another life could try them.</p></div>';
      if (e.ach.length) h += '<div class="card"><span class="eyebrow">Earned this life</span><div class="tags">' + e.ach.map(function (a) { return '<span class="tag">' + a + "</span>"; }).join("") + "</div></div>";
      h += story(S, true);
      h += '<div class="choices">' + (e.kids ? '<button class="btn go" data-act="heir">Play as ' + esc(S.kids[0].n) + ", your kid</button>" : "") + '<button class="btn' + (e.kids ? "" : " go") + '" data-act="again">Live a different life</button><button class="btn ghost" data-act="copy">Copy my life story</button></div>';
    } else {
      h += '<div class="card"><span class="eyebrow">What you built</span>';
      if (e.badges.length) { h += '<div class="tags">' + e.badges.map(function (b) { return '<span class="tag">' + b[0] + "</span>"; }).join("") + "</div>"; var seen = {}; e.badges.forEach(function (b) { if (!seen[b[1]] && Object.keys(seen).length < 3) { seen[b[1]] = 1; h += why(b[1]); } }); }
      else h += '<p class="mute">No badges this time. Every one of them can still be earned.</p>';
      h += "</div>" + story(S, true);
      h += '<div class="choices"><button class="btn go" data-act="grow">' + (e.next === "teen" ? "Keep going: the teen years" : "Keep going: adult life") + '</button><button class="btn" data-act="again">Start a different life</button></div>';
    }
    h += '<p class="small mute">This is a good place to stop. Your lives are saved on this device only.</p>';
    return h;
  }
  function story(S, inline) {
    var h = '<div class="card"><span class="eyebrow">' + (inline ? "The story" : "Your story so far") + "</span>";
    if (!S.log.length) h += '<p class="mute">Nothing big yet. Keep going.</p>';
    else { h += '<dl class="log">'; S.log.slice(-40).forEach(function (l) { h += "<dt>" + l.a + "</dt><dd>" + esc(l.x) + "</dd>"; }); h += "</dl>"; }
    return h + "</div>";
  }
  function storyScreen() {
    var S = G.S, h = '<div class="top"><button class="icon" data-act="game" aria-label="Back to the game">Back</button><div class="who"><b>' + esc(S.name + " " + S.last) + '</b><span class="small mute">Age ' + S.age + "</span></div></div>";
    var st = P.status(S);
    if (st.length) { h += '<div class="card"><span class="eyebrow">Right now</span><dl class="kv">'; st.forEach(function (s) { h += "<dt>" + s[0] + "</dt><dd>" + esc(s[1]) + "</dd>"; }); h += "</dl></div>"; }
    return h + story(S) + '<button class="btn ghost" data-act="sources">Where the numbers come from</button>';
  }
  function sources() {
    var h = '<div class="top"><button class="icon" data-act="' + (G.S && !G.S.over && G.from === "story" ? "story" : "title") + '" aria-label="Back">Back</button><div class="who"><b>Where the numbers come from</b></div></div>';
    h += '<div class="card"><p>Pay, prices and odds in this game come from public U.S. data read in December 2026: the Bureau of Labor Statistics, the Federal Reserve, the Census Bureau, the CDC, College Board, Pew Research and peer-reviewed studies.</p><p class="small mute">All dollars are today\'s dollars. Investments grow about 5.5% a year after inflation and fees, with good and bad years. Taxes are simplified. Where research only shows a link, not a cause, the game keeps the effect small. How much a job wears on you or lifts you is our judgment. Real lives vary more than any game.</p></div>';
    h += '<div class="card src">';
    Object.keys(P.FACTS).forEach(function (k) { var f = P.FACTS[k]; h += "<div>" + esc(f.t) + '<br><a class="small" href="' + esc(f.u) + '" target="_blank" rel="noopener">' + esc(f.s) + "</a></div>"; });
    return h + "</div>";
  }

  function render(top) {
    var h = G.screen === "title" ? title() : G.screen === "pick" ? pick() : G.screen === "story" ? storyScreen() : G.screen === "sources" ? sources() : game();
    app.innerHTML = h; save();
    if (top || window.scrollY > 120) window.scrollTo(0, 0);
    requestAnimationFrame(function () {
      app.querySelectorAll(".bar i[data-w]").forEach(function (el) { el.style.width = el.getAttribute("data-w") + "%"; });
      var me = app.querySelector(".road .me"); if (me) me.style.left = me.getAttribute("data-l") + "%";
    });
  }
  function save() { if (G.S) LS.set("pyl.save", { S: G.S }); }
  function begin(S) { G.S = S; G.screen = "game"; G.panel = "main"; G.focus = null; prev = {}; render(true); }
  function storyText() {
    var S = G.S, e = S.end, t = "PICK YOUR LIFE\n" + e.name + (e.ribbon ? " · " + e.ribbon : "") + "\n" + e.line + "\nLife score: " + e.score + "\n\n";
    S.log.forEach(function (l) { t += "Age " + l.a + ": " + l.x + "\n"; });
    return t;
  }

  app.addEventListener("input", function (ev) { if (ev.target.id === "nm") G.name = ev.target.value; });
  app.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act]"); if (!b || b.disabled) return;
    var a = b.getAttribute("data-act"), S = G.S;
    if (a === "mode") { G.mode = b.getAttribute("data-m"); G.screen = "pick"; render(true); }
    else if (a === "title") { G.screen = "title"; render(true); }
    else if (a === "quit") { save(); G.screen = "title"; render(true); }
    else if (a === "resume") { var sv = LS.get("pyl.save", null); if (sv && sv.S) begin(sv.S); }
    else if (a === "sel") { G.sel = +b.getAttribute("data-i"); render(); }
    else if (a === "start") { var c = P.CHARACTERS[G.sel], nm = (G.name || "").trim().slice(0, 16); begin(P.newGame(G.mode, c, nm || c.name)); }
    else if (a === "choose") { P.choose(S, +b.getAttribute("data-i")); G.panel = "main"; render(); }
    else if (a === "next") { P.advance(S); render(); }
    else if (a === "focus") { G.focus = b.getAttribute("data-id"); render(); }
    else if (a === "live") { P.live(S, G.focus, +b.getAttribute("data-n")); render(); }
    else if (a === "week") { P.week(S); render(); }
    else if (a === "panel") { G.panel = b.getAttribute("data-p"); render(); }
    else if (a === "decide") { P.decide(S, b.getAttribute("data-id")); G.panel = "main"; render(); }
    else if (a === "story") { G.screen = "story"; render(true); }
    else if (a === "game") { G.screen = "game"; render(true); }
    else if (a === "sources") { G.from = G.screen; G.screen = "sources"; render(true); }
    else if (a === "again") { LS.del("pyl.save"); G.S = null; G.screen = "title"; render(true); }
    else if (a === "grow") { P.graduate(S); S.f._hall = 0; begin(S); }
    else if (a === "heir") { begin(P.heir(S)); }
    else if (a === "copy") { try { navigator.clipboard.writeText(storyText()).then(function () { b.textContent = "Copied"; }, function () { b.textContent = "Copy is blocked here"; }); } catch (e) { b.textContent = "Copy is blocked here"; } }
  });

  function start(d) {
    if (d && d.S) { G.S = d.S; G.screen = d.screen || "game"; }
    render(true);
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(function () { return G.S ? { S: G.S, screen: G.screen === "game" ? "game" : "title" } : {}; });
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
