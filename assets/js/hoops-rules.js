// Hoops Practice: the drills, weeks and milestones, shared by /hoops/ and /parents. No screen code, so it can be tested alone.
// Milestone names are what the Log tab remembers a payment by, so renaming one makes it payable again.
const HoopsRules = (() => {
  const DRILLS = {
    wall: { name: 'Layup square', unit: 'hits', max: 10, how: ['Stand on the right side of the taped square and aim for its right-hand line. 10 shots.', 'Then do 10 from the left side, aiming for the left-hand line.', 'There isn’t room for a run-up, so start standing or take one or two steps.'] },
    dribble: { name: 'Stationary dribbling', unit: 'dribbles', secs: 30, cam: true, how: ['Dribble in one spot for 30 seconds.', 'Switch hands if you like. Eyes up!'] },
    weak: { name: 'Weak-hand dribbles', unit: 'dribbles', secs: 30, cam: true, how: ['Dribble for 30 seconds with only your weaker hand.'] },
    cross: { name: 'Crossovers', unit: 'crossovers', secs: 30, cam: true, how: ['Cross the ball from hand to hand in front of you for 30 seconds.', 'Every switch counts.'] },
    slides: { name: 'Defensive slides', unit: 'slides', secs: 30, cam: true, how: ['Put two shoes about 3 big steps apart. No ball needed.', 'Slide from shoe to shoe for 30 seconds. Stay low.'] },
    layup: { name: 'Layup footwork', unit: 'good ones', max: 10, cam: true, how: ['Pick a spot with room for two steps and a jump. The court works best when it’s dry.', 'Do 5 on the right: step right, step left, jump.', 'Do 5 on the left: step left, step right, jump.', 'Count the ones where your feet, knee and hand were all right.'] },
    shoot: { name: 'Form shooting', unit: 'good ones', max: 10, cam: true, how: ['Take 10 shots. You don’t need a hoop.', 'Count the ones where you pushed with one hand and froze your arm up high.'] },
    hoopl: { name: 'Layups at the hoop', unit: 'makes', max: 10, court: true, how: ['Check that the court is dry first.', 'Shoot 5 layups from the right and 5 from the left.', 'Count the ones that go in.'] },
    hoops: { name: 'Shots at the hoop', unit: 'makes', max: 10, court: true, how: ['Check that the court is dry first.', 'Pick a spot close enough for good form and take 10 shots.', 'Count the ones that go in.'] }
  };
  // Each milestone has a level 2: the same skill, harder. It opens once level 1 is paid, and pays again. unit is what the progress counts.
  const FIRST = {
    week: { name: 'Big week', unit: 'days' }, run: { name: 'Four-week run', unit: 'weeks' }, total: { name: 'Dribble machine', unit: 'dribbles' },
    weak: { name: 'Weak hand, strong hand', unit: 'days' }, cross: { name: 'Quick crossover', unit: 'days' }, wall: { name: 'Square shooter', unit: 'days' }
  };
  const GOALS = {};
  for (const [id, g] of Object.entries(FIRST)) { GOALS[id] = { ...g, level: 1 }; GOALS[id + '2'] = { ...g, name: g.name + ' level 2', level: 2, after: id }; }
  GOALS.week2.unit = 'weeks';
  const TARGETS = { week: 5, week2: 2, run2: 8, total: 2500, total2: 10000, weak: 20, weak2: 35, cross: 16, cross2: 35, wall: 8, wall2: 9 }, WEEK = 3;
  // A player's targets, with the usual ones filled in. Level 2 is never easier than level 1, whatever the numbers say.
  function targetsOf(own) {
    const t = { ...TARGETS, ...own };
    for (const id of ['total', 'weak', 'cross']) t[id + '2'] = Math.max(t[id + '2'], t[id] + 1);
    t.wall2 = Math.max(t.wall2, t.wall); t.run2 = Math.max(t.run2, 5); t.week2 = Math.max(t.week2, 2);
    return t;
  }
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const monday = s => add(s, -((parse(s).getDay() + 6) % 7));
  const val = x => x.drill === 'wall' ? x.r + x.l : x.n;
  const sorted = list => list.map((x, i) => [x, i]).sort((a, b) => a[0].day < b[0].day ? -1 : a[0].day > b[0].day ? 1 : a[1] - b[1]).map(p => p[0]);

  // Practice days in each week, keyed by that week's Monday.
  function weeks(list) { const w = {}; for (const d of new Set(list.map(x => x.day))) { const m = monday(d); w[m] = (w[m] || 0) + 1; } return w; }
  // Weeks in a row with 3 practice days. A week still in progress never breaks the run.
  function streak(list, today) { const w = weeks(list); let m = monday(today), n = 0; if ((w[m] || 0) < WEEK) m = add(m, -7); while ((w[m] || 0) >= WEEK) { n++; m = add(m, -7); } return n; }
  function longest(list, perWeek = WEEK) { const w = weeks(list); let best = 0; for (const m of Object.keys(w)) { let n = 0, k = m; while ((w[k] || 0) >= perWeek) { n++; k = add(k, 7); } best = Math.max(best, n); } return best; }

  function goals(list, targets) {
    const all = sorted(list), t = targetsOf(targets), of = d => all.filter(x => x.drill === d), out = {};
    const days = (rows, ok) => new Set(rows.filter(ok).map(x => x.day)).size, top = rows => rows.length ? Math.max(...rows.map(val)) : null;
    const put = (id, have, need, text, best = null) => { out[id] = { id, ...GOALS[id], best, have: Math.min(have, need), need, done: have >= need, text }; };
    put('week', Math.max(0, ...Object.values(weeks(all))), t.week, `Practice on ${t.week} different days in one week.`);
    put('week2', longest(all, t.week), t.week2, `Practice on ${t.week} days a week, ${t.week2} weeks in a row.`);
    put('run', longest(all), 4, `Practice ${WEEK} days a week, 4 weeks in a row.`);
    put('run2', longest(all), t.run2, `Practice ${WEEK} days a week, ${t.run2} weeks in a row.`);
    const sum = all.filter(x => ['dribble', 'weak'].includes(x.drill)).reduce((s, x) => s + x.n, 0);
    for (const id of ['total', 'total2']) put(id, sum, t[id], `Log ${t[id].toLocaleString('en-US')} dribbles in all. Both dribbling drills count.`);
    for (const [drill, noun] of [['weak', 'weak-hand dribbles'], ['cross', 'crossovers']]) for (const id of [drill, drill + '2']) {
      const rows = of(drill), goal = rows.length ? rows[0].n + t[id] : null;
      put(id, goal === null ? 0 : days(rows, x => x.n >= goal), 3, goal === null ? `Log your first score. Your goal will be ${t[id]} more than that.` : `Get ${goal} ${noun} in 30 seconds, on 3 different days. That’s ${t[id]} more than your first score.`, top(rows));
    }
    for (const [id, need] of [['wall', 2], ['wall2', 3]]) put(id, days(of('wall'), x => x.r >= t[id] && x.l >= t[id]), need, `Hit the line ${t[id]} out of 10 on both sides, on ${need} different days.`);
    return Object.values(out);
  }
  // locked (level 1 isn't paid yet) → open → waiting (a parent hasn't looked yet) → paid. "Not yet" holds it until the next practice is logged.
  function state(goal, kid, count) { const c = kid.claims[goal.id]; if (c === 'paid') return 'paid'; if (goal.after && kid.claims[goal.after] !== 'paid') return 'locked'; if (!goal.done) return 'open'; return typeof c === 'number' && count <= c ? 'held' : 'waiting'; }

  /* Everything is read back from two tabs the dashboard already has, both only ever added to:
   * LearningLog: Timestamp, Kid, ResourceID, Title, Category, Minutes, Rating, Note
   *   HP-<drill>  a practice, with the score in Note ("8 right, 6 left" or "44")
   *   HP-remove   takes back the practice whose Timestamp is in Note, with minus its minutes
   *   HP-hold     a parent said "Not yet" to the milestone in Note
   *   HP-target   a parent changed a target ("weak=25", or "pay=50" for Kid "Both")
   * Log: Timestamp, Kid Name, Action, Item Name, Amount. A PAID row means the milestone was paid, an UNPAID row takes that back. */
  const KIDS = ['Asa', 'Bowden'], PAID = 'Practice Milestone', UNPAID = 'UNDO Practice Milestone', PAY = 50;
  const minutes = d => d === 'wall' ? 5 : DRILLS[d].max ? 4 : 2;
  const note = x => x.drill === 'wall' ? `${x.r} right, ${x.l} left` : String(x.n);
  const LIMITS = { week: 7, week2: 26, run2: 52, total: 100000, total2: 200000, weak: 200, weak2: 250, cross: 200, cross2: 250, wall: 10, wall2: 10, pay: 500 };
  const row = (ts, kid, x) => [ts, kid, 'HP-' + x.drill, DRILLS[x.drill].name, 'Sports', minutes(x.drill), '', note(x)];
  const removeRow = (ts, kid, x) => [ts, kid, 'HP-remove', 'Removed: ' + DRILLS[x.drill].name, 'Sports', -minutes(x.drill), '', x.ts];
  const settingRow = (ts, kid, type, text) => [ts, kid, 'HP-' + type, type === 'hold' ? 'Milestone: not yet' : 'Milestone setting', 'Sports', 0, '', text];
  function read(learn, paid) {
    const out = { pay: PAY, kids: Object.fromEntries(KIDS.map(k => [k, { log: [], targets: {}, claims: {} }])) }, gone = new Set(), seen = new Set(), holds = [];
    for (const r of learn || []) {
      const [ts, who, id, , , , , text] = r.map(v => String(v ?? '').trim());
      if (!id?.startsWith('HP-')) continue;
      const what = id.slice(3), kid = out.kids[who];
      if (what === 'target') { const m = /^(\w+)=(\d+)$/.exec(text || ''), n = m && +m[2]; if (m && n >= 1 && n <= LIMITS[m[1]]) { if (m[1] === 'pay') out.pay = n; else if (kid) kid.targets[m[1]] = n; } continue; }
      if (!kid) continue;
      if (what === 'remove') { gone.add(who + text); continue; }
      if (what === 'hold') { holds.push([kid, text, ts]); continue; }
      const d = DRILLS[what], when = new Date(ts), key = who + id + ts;
      if (!d || isNaN(when) || seen.has(key)) continue;   // a save that was sent twice counts once
      const m = what === 'wall' ? /^(\d+) right, (\d+) left$/.exec(text || '') : /^(\d+)$/.exec(text || ''), top = d.max || 400;
      if (!m || +m[1] > top || +(m[2] || 0) > top) continue;
      seen.add(key);
      kid.log.push({ ts, day: iso(when), drill: what, ...(what === 'wall' ? { r: +m[1], l: +m[2] } : { n: +m[1] }) });
    }
    for (const k of KIDS) { const o = out.kids[k]; o.log = o.log.filter(x => !gone.has(k + x.ts)).sort((a, b) => new Date(a.ts) - new Date(b.ts)); }
    for (const [kid, goal, ts] of holds) kid.claims[goal] = kid.log.filter(x => new Date(x.ts) <= new Date(ts)).length;
    const net = {};
    for (const r of paid || []) { const [, who, action, item] = r.map(v => String(v ?? '').trim()); if (action === PAID || action === UNPAID) net[who + '|' + item] = (net[who + '|' + item] || 0) + (action === PAID ? 1 : -1); }
    for (const k of KIDS) for (const [id, g] of Object.entries(GOALS)) if (net[k + '|' + g.name] > 0) out.kids[k].claims[id] = 'paid';
    return out;
  }
  const goalsFor = kid => goals(kid.log, kid.targets).map(g => ({ ...g, state: state(g, kid, kid.log.length) }));

  return { DRILLS, GOALS, TARGETS, targetsOf, WEEK, iso, parse, add, monday, val, weeks, streak, longest, goals, state, sorted, KIDS, PAID, UNPAID, LIMITS, row, removeRow, settingRow, read, goalsFor, note };
})();
if (typeof module !== 'undefined') module.exports = HoopsRules;
