/**
 * Practice check-in, check-out and absence requests for Titan Track.
 * Every tap is one new row on the "Check-ins" tab, so a whole team can check in at once
 * and a coach saving roll can never overwrite it. Only coaches (PIN) can read it back.
 */
const CK_TAB = 'Check-ins', CK_ZONE = 'America/Boise', CK_COLS = 11;
const CK_KINDS = ['absent', 'late', 'early'], CK_REASONS = ['Sick', 'Appointment', 'Family', 'School activity', 'Work', 'Other'];
const ckToday_ = () => Utilities.formatDate(new Date(), CK_ZONE, 'yyyy-MM-dd');
const ckText_ = (v, n) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().replace(/^[=+\-@]+/, '').slice(0, n);
const ckNo_ = e => ({ ok: false, error: e });
const ckDay_ = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const ckIsDay_ = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T12:00:00Z')) && ckDay_(s, 0) === s;

function ckSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName(CK_TAB);
  if (!sh) { sh = ss.insertSheet(CK_TAB); sh.getRange(1, 1, 1, CK_COLS).setValues([['time', 'date', 'type', 'athlete id', 'name', 'from', 'to', 'kind', 'reason or note', 'request id', 'device or coach']]); sh.setFrozenRows(1); }
  return sh;
}
function ckAdd_(r) {
  const sh = ckSheet_(), n = sh.getLastRow() + 1; if (sh.getMaxRows() < n) sh.insertRowsAfter(sh.getMaxRows(), 200);
  sh.getRange(n, 1, 1, CK_COLS).setNumberFormat('@').setValues([r.map(x => String(x == null ? '' : x))]);
}
function ckRows_() { const sh = ckSheet_(), n = sh.getLastRow(); return n < 2 ? [] : sh.getRange(2, 1, n - 1, CK_COLS).getDisplayValues(); }

/* today's 4-number code. It changes every day and only signed-in coaches can see it */
function ckCode_(d) {
  const h = Utilities.computeHmacSha256Signature('practice ' + d, String(prop_('INGEST_KEY')) + String(prop_('TEAM_CODE')));
  return String(1000 + (((h[0] & 255) << 16 | (h[1] & 255) << 8 | (h[2] & 255)) % 9000));
}
/* wrong codes: 8 from one device or 200 from everyone in 15 minutes means a pause */
function ckGuard_(kind, dev, right) {
  const c = CacheService.getScriptCache(), one = 'ck:' + kind + ':' + dev, all = 'ck:' + kind + ':all', a = Number(c.get(one) || 0), t = Number(c.get(all) || 0);
  if (a >= 8 || t >= 200) return ckNo_('Too many wrong codes. Wait 15 minutes, or tell a coach');
  if (right) return null;
  c.put(one, String(a + 1), 900); c.put(all, String(t + 1), 900);
  return ckNo_(kind == 'day' ? 'That is not today\'s practice code. Ask a coach' : 'Team code is not right. Ask a coach');
}
/* rows into {days:{date:{athlete:{in,out,sh}}}, asks:[...]} */
function ckState_(rows) {
  const days = {}, asks = {}, phone = {};
  rows.forEach(r => {
    const [at, date, type, id, , from, to, kind, note, req, who] = r;
    if (type == 'in' || type == 'out') {
      const D = days[date] || (days[date] = {}), x = D[id] || (D[id] = {});
      if (type == 'in' && !x.in) { x.in = at; const k = date + '|' + who; (phone[k] = phone[k] || []).push(x); }
      if (type == 'out' && x.in) x.out = at;
    } else if (type == 'ask') { if (!asks[req]) { const i = note.indexOf(' | '); asks[req] = { id: req, ath: id, at: at, from: from, to: to, kind: kind, reason: i < 0 ? note : note.slice(0, i), note: i < 0 ? '' : note.slice(i + 3), st: 'new' }; } }
    else if (asks[req] && ['ok', 'no', 'new', 'cancel'].indexOf(type) >= 0) { asks[req].st = type; asks[req].by = type == 'cancel' ? '' : who; }
  });
  Object.keys(phone).forEach(k => { if (phone[k].length > 1) phone[k].forEach(x => { x.sh = phone[k].length; }); });
  return { days: days, asks: Object.keys(asks).map(k => asks[k]) };
}
/* what coaches see: three weeks of check-ins, and requests from the last four months on */
function ckView_() {
  const t = ckToday_(), s = ckState_(ckRows_()), old = ckDay_(t, -21), ask = ckDay_(t, -120), days = {};
  Object.keys(s.days).forEach(d => { if (d >= old) days[d] = s.days[d]; });
  return { date: t, code: ckCode_(t), days: days, asks: s.asks.filter(a => a.st != 'cancel' && a.to >= ask) };
}

/* called first by doPost, which already holds the lock. Returns null when the action is not ours */
function practice_(b, coach) {
  const act = String(b.action || ''), dev = String(b.dev || '').replace(/[^\w-]/g, '').slice(0, 40) || 'none', now = new Date().toISOString(), t = ckToday_();
  if (act == 'practiceLoad' || act == 'absenceDecide') {
    if (!coach) return ckNo_('Wrong PIN');
    if (act == 'practiceLoad') return { ok: true, practice: ckView_() };
    if (['ok', 'no', 'new'].indexOf(b.st) < 0) return ckNo_('Unknown answer');
    const a = ckState_(ckRows_()).asks.filter(x => x.id === String(b.id))[0]; if (!a) return ckNo_('That request is gone');
    if (a.st == 'cancel') return ckNo_('The athlete took this request back');
    if (a.st != b.st) ckAdd_([now, t, b.st, a.ath, '', a.from, a.to, a.kind, '', a.id, ckText_(coachPins_()[String(b.pin)], 60)]);
    return { ok: true, practice: ckView_() };
  }
  if (act == 'absenceStatus') {   // request ids are long and random, so only the phone that sent one can ask about it
    const ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 40).map(String), o = {};
    ckState_(ckRows_()).asks.forEach(a => { if (ids.indexOf(a.id) >= 0) o[a.id] = a.st; }); return { ok: true, st: o };
  }
  if (act == 'absenceCancel') {
    const a = ckState_(ckRows_()).asks.filter(x => x.id === String(b.id))[0]; if (!a) return ckNo_('That request is gone');
    if (a.st != 'cancel') ckAdd_([now, t, 'cancel', a.ath, '', a.from, a.to, a.kind, '', a.id, dev]); return { ok: true };
  }
  if (act != 'checkin' && act != 'checkout' && act != 'absence') return null;
  const day = act != 'absence', right = day ? String(b.code || '').trim() === ckCode_(t) : !!prop_('TEAM_CODE') && String(b.code || '').trim().toUpperCase() === String(prop_('TEAM_CODE')).toUpperCase();
  const stop = ckGuard_(day ? 'day' : 'team', dev, right); if (stop) return stop;
  const ath = (readAll_().athletes || []).filter(x => String(x.id) === String(b.ath))[0]; if (!ath) return ckNo_('Name not on the roster. Ask a coach');
  const id = String(ath.id), name = ckText_(ath.first + ' ' + ath.last, 80), s = ckState_(ckRows_());
  if (day) {
    const x = (s.days[t] || {})[id] || {};
    if (act == 'checkin') { if (!x.in) { ckAdd_([now, t, 'in', id, name, '', '', '', '', '', dev]); x.in = now; } }
    else { if (!x.in) return ckNo_('You are not checked in yet today'); if (!x.out) { ckAdd_([now, t, 'out', id, name, '', '', '', '', '', dev]); x.out = now; } }
    return { ok: true, date: t, in: x.in, out: x.out || '' };
  }
  const from = String(b.from || ''), to = String(b.to || b.from || ''), req = String(b.req || '');
  if (!/^[\w-]{20,60}$/.test(req)) return ckNo_('Reload the page and try again');
  if (s.asks.some(a => a.id === req)) return { ok: true, id: req };   // the same request sent twice is one request
  if (!ckIsDay_(from) || !ckIsDay_(to) || to < from) return ckNo_('Check the dates');
  if (from < t) return ckNo_('That day has already passed. Talk to a coach');
  if (to > ckDay_(from, 20)) return ckNo_('Pick three weeks or less. Talk to a coach about longer');
  if (from > ckDay_(t, 200)) return ckNo_('That is too far ahead');
  if (CK_KINDS.indexOf(b.kind) < 0 || CK_REASONS.indexOf(b.reason) < 0) return ckNo_('Pick a reason');
  if (s.asks.filter(a => a.ath === id && a.st == 'new').length >= 8) return ckNo_('Coaches still have 8 of your requests to answer. Talk to one of them');
  const note = ckText_(b.note, 140);
  ckAdd_([now, t, 'ask', id, name, from, to, b.kind, b.reason + (note ? ' | ' + note : ''), req, dev]);
  return { ok: true, id: req };
}
