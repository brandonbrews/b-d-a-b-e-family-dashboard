// Run with: node --test _tools/hoops-rules.test.js
const test = require('node:test'), eq = require('node:assert').strict.equal, R = require('../assets/js/hoops-rules.js');
const g = (log, id, t) => R.goals(log, t).find(x => x.id === id);
const day = (d, drill = 'dribble', o = { n: 50 }) => ({ day: d, drill, ...o });
test('weeks start on Monday and days count once', () => { const w = R.weeks([day('2026-12-27'), day('2026-12-28'), day('2026-12-28', 'weak'), day('2026-12-29')]); eq(w['2026-12-21'], 1); eq(w['2026-12-28'], 2); });
test('big week needs 5 days in the same week', () => { eq(g(['2026-12-26', '2026-12-27', '2026-12-28'].map(d => day(d)), 'week').done, false); eq(g(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-27'].map(d => day(d)), 'week').done, true); eq(g(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-28'].map(d => day(d)), 'week').have, 4); });
test('a week in progress does not break the run, a missed one does', () => {
  const log = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-28'].map(d => day(d));
  eq(R.streak(log, '2026-12-29'), 2); eq(R.streak(log, '2027-01-05'), 0); eq(g(log, 'run').have, 2);
});
test('runs carry over a clock change', () => eq(R.add('2026-10-26', 7), '2026-11-02'));
test('weak hand is measured from the first score, on 3 days', () => {
  const log = [day('2026-12-01', 'weak', { n: 20 }), day('2026-12-02', 'weak', { n: 40 }), day('2026-12-02', 'weak', { n: 41 })];
  eq(g(log, 'weak').have, 1); log.push(day('2026-12-03', 'weak', { n: 39 })); eq(g(log, 'weak').done, false); log.push(day('2026-12-04', 'weak', { n: 40 })); eq(g(log, 'weak').done, false); log.push(day('2026-12-05', 'weak', { n: 40 })); eq(g(log, 'weak').done, true);
});
test('square needs both sides', () => { eq(g([day('2026-12-01', 'wall', { r: 10, l: 7 }), day('2026-12-02', 'wall', { r: 8, l: 8 })], 'wall').have, 1); });
test('approval states', () => { const d = { id: 'wall', done: true }; const k = c => ({ claims: { wall: c } }); eq(R.state(d, k(), 4), 'waiting'); eq(R.state(d, k(4), 4), 'held'); eq(R.state(d, k(4), 5), 'waiting'); eq(R.state({ id: 'wall', done: false }, k('paid'), 1), 'paid'); });
test('empty log', () => R.goals([], {}).forEach(x => { eq(x.done, false); eq(x.have, 0); }));
const at = (d, h = 12) => new Date(2026, 11, d, h).toISOString();
const put = (d, drill, o, kid = 'Asa', h) => R.row(at(d, h), kid, { drill, ...o });
test('reads practices back from the Sheet, in order, once each', () => {
  const a = put(3, 'wall', { r: 8, l: 6 }), b = put(2, 'dribble', { n: 44 }), head = ['Timestamp', 'Kid', 'ResourceID'];
  const s = R.read([head, a, b, a, [at(2), 'Asa', 'R05', 'Read together', 'Reading & Writing', '20'], [], put(4, 'wall', { r: 11, l: 2 }), ['oops', 'Asa', 'HP-cross', '', '', '', '', '5']], []);
  eq(s.kids.Asa.log.length, 2); eq(s.kids.Asa.log[0].n, 44); eq(s.kids.Asa.log[1].l, 6); eq(s.kids.Asa.log[1].day, '2026-12-03'); eq(s.kids.Bowden.log.length, 0);
});
test('removing a practice takes back its score and its minutes', () => { const x = { drill: 'weak', n: 9, ts: at(2) }, a = R.row(x.ts, 'Asa', x), b = R.removeRow(at(3), 'Asa', x); eq(R.read([a, b], []).kids.Asa.log.length, 0); eq(a[5] + b[5], 0); eq(R.read([R.row(x.ts, 'Bowden', x), b], []).kids.Bowden.log.length, 1); });
test('targets and pay: the latest wins, nonsense is ignored', () => {
  const s = (kid, t) => R.settingRow(at(1), kid, 'target', t), o = R.read([s('Asa', 'weak=25'), s('Asa', 'weak=30'), s('Asa', 'wall=11'), s('Asa', 'toString=3'), s('Both', 'pay=75')], []);
  eq(o.kids.Asa.targets.weak, 30); eq(o.kids.Asa.targets.wall, undefined); eq(Object.keys(o.kids.Asa.targets).length, 1); eq(o.kids.Bowden.targets.weak, undefined); eq(o.pay, 75);
});
test('paid, undone, and not yet', () => {
  const rows = [1, 2].map(d => put(d, 'wall', { r: 9, l: 9 })), st = (l, p) => R.goalsFor(R.read(l, p).kids.Asa).find(x => x.id === 'wall').state;
  const paid = ['Dec 3', 'Asa', R.PAID, 'Square shooter', '50'], back = ['Dec 3', 'Asa', R.UNPAID, 'Square shooter', '-50'], hold = R.settingRow(at(3), 'Asa', 'hold', 'wall');
  eq(st(rows, []), 'waiting'); eq(st(rows, [paid]), 'paid'); eq(st(rows, [paid, back]), 'waiting'); eq(st(rows, [paid, back, paid]), 'paid'); eq(st([...rows, hold], []), 'held'); eq(st([...rows, hold, put(4, 'dribble', { n: 5 })], []), 'waiting');
});
test('level 2 opens only once level 1 is paid, and is paid on its own', () => {
  const rows = [1, 2, 3].map(d => put(d, 'wall', { r: 9, l: 10 })), pay = n => ['Dec 3', 'Asa', R.PAID, n, '50'], st = (p, id) => R.goalsFor(R.read(rows, p).kids.Asa).find(x => x.id === id).state;
  eq(st([], 'wall2'), 'locked'); eq(st([pay('Square shooter')], 'wall2'), 'waiting'); eq(st([pay('Square shooter')], 'cross2'), 'locked');
  eq(st([pay('Square shooter'), pay('Square shooter level 2')], 'wall2'), 'paid'); eq(st([pay('Square shooter level 2')], 'wall'), 'waiting');
});
test('level 2 targets', () => {
  const wk = m => [0, 1, 2, 3, 4].map(i => day(R.add(m, i))), two = [...wk('2026-12-07'), ...wk('2026-12-14')];
  eq(g(two, 'week2').done, true); eq(g([...wk('2026-12-07'), ...wk('2026-12-21')], 'week2').have, 1); eq(g(two, 'run2').need, 8);
  const weak = [73, 108, 107, 109, 110].map((n, i) => day('2026-12-0' + (i + 1), 'weak', { n })); eq(g(weak, 'weak2').have, 3); eq(g(weak, 'weak').have, 3);
  eq(R.targetsOf({ weak: 40, wall: 10, total: 20000 }).weak2, 41); eq(R.targetsOf({ wall: 10 }).wall2, 10); eq(R.targetsOf({ total: 20000 }).total2, 20001); eq(R.targetsOf({ weak2: 50 }).weak2, 50);
});
