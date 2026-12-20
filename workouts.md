---
layout: default
title: Workouts
---

<style>
  /* Everything below is sized in em, so the whole page grows with the screen:
     16px on a small laptop window, about 20px on the Chromebook, about 24px on the 1080p TV. */
  #wk-root {
    font-size: clamp(16px, calc(0.5vw + 1.35vh), 34px);
    position: fixed; top: 0; left: 0; right: 0; bottom: 88px;
    overflow-y: auto; display: flex; flex-direction: column; align-items: center;
    background: #0B0C10;
    background-image: radial-gradient(ellipse at 50% 0%, #1a1a2e 0%, #0B0C10 70%);
    color: #C5C6C7; font-family: 'Segoe UI', system-ui, sans-serif;
    padding: 1.125em 1.5em 1.5em; box-sizing: border-box;
  }
  #wk-root * { box-sizing: border-box; }
  #wk-root h1 {
    color: #66FCF1; font-size: 1.8em; text-transform: uppercase; margin: 0;
    letter-spacing: 3px; text-shadow: 0 0 1.25em rgba(102,252,241,0.4); text-align: center;
  }
  #wk-root h2 { color: #fff; font-size: 1.15em; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 0.75em; }
  .wk-sub { opacity: 0.6; margin: 0.25em 0 1em; font-size: 1em; text-align: center; }
  .wk-main { display: grid; grid-template-columns: 1.15fr 1fr; gap: 1.125em; width: 100%; max-width: 96vw; margin: 0 auto; }
  @media (max-width: 1100px) { .wk-main { grid-template-columns: 1fr; } }
  .wk-panel {
    background: #1F2833; border: 1px solid rgba(69,162,158,0.6); border-radius: 1em;
    padding: 1em 1.125em; box-shadow: 0 0 1.25em rgba(69,162,158,0.12);
  }

  /* ── This week: one row per person with a progress bar ── */
  .wk-person { display: grid; grid-template-columns: 3.75em 1fr auto; gap: 0.2em 0.875em; align-items: center; padding: 0.4em 0; }
  .wk-person + .wk-person { border-top: 1px solid rgba(255,255,255,0.06); }
  .wk-icon { width: 3.75em; height: 3.75em; grid-row: span 2; }
  .wk-name { font-size: 1.35em; color: #fff; font-weight: 700; }
  .wk-name .crown { margin-left: 0.375em; }
  .wk-pts { text-align: right; grid-row: span 2; }
  .wk-pts b { display: block; font-size: 2.2em; color: #66FCF1; font-weight: 900; line-height: 1; }
  .wk-pts.gold b { color: #FFD500; }
  .wk-lbl { font-size: 0.72em; text-transform: uppercase; letter-spacing: 1px; opacity: 0.55; }
  .wk-bar { display: flex; gap: 0.25em; align-items: center; }
  .wk-seg { flex: 1; height: 1.125em; border-radius: 0.25em; background: rgba(255,255,255,0.08); }
  .wk-seg.on { background: #66FCF1; }
  .wk-bar.done .wk-seg.on { background: #FFD500; }
  .wk-extra { margin-left: 0.375em; font-weight: 800; color: #FFD500; font-size: 1em; white-space: nowrap; }
  /* The note sits on the name line, so each row is only as tall as the icon */
  .wk-note { font-size: 0.667em; font-weight: 400; opacity: 0.75; margin-left: 0.75em; }

  /* ── Elara's sticker week ── */
  .wk-stickers { margin-top: 0.4em; padding-top: 0.6em; border-top: 1px solid rgba(255,255,255,0.12); }
  .wk-stick-head { display: flex; align-items: center; gap: 0.875em; margin-bottom: 0.4em; }
  .wk-stick-head img { width: 3.75em; height: 3.75em; }
  .wk-stick-head .t { font-size: 1.25em; color: #fff; font-weight: 700; }
  .wk-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5em; }
  .wk-day { text-align: center; }
  .wk-day .slot {
    aspect-ratio: 1; border-radius: 50%; border: 3px dashed rgba(255,255,255,0.18);
    display: grid; place-items: center; max-width: 3.4em; margin: 0 auto;
  }
  .wk-day .slot.got { border: 3px solid #FFD500; background: rgba(255,213,0,0.12); }
  .wk-day .slot img { width: 82%; height: 82%; }
  .wk-day .slot.today { border-color: #66FCF1; }
  .wk-day .d { font-size: 0.8em; opacity: 0.6; margin-top: 0.25em; text-transform: uppercase; letter-spacing: 1px; }
  .wk-cheer { font-size: 0.8em; font-weight: 400; opacity: 0.85; margin-left: 0.75em; }

  /* ── Month by month grid ── */
  .wk-yearbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.625em; }
  .wk-yearbar button {
    background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); color: #fff;
    border-radius: 1.25em; width: 2.5em; height: 2.25em; font-size: 1em; cursor: pointer;
  }
  .wk-yearbar button:disabled { opacity: 0.25; cursor: default; }
  .wk-yearbar .y { font-size: 1.3em; color: #fff; font-weight: 800; margin: 0 0.625em; }
  .wk-hero { display: flex; gap: 1.375em; margin-bottom: 0.75em; }
  .wk-hero b { display: block; font-size: 2em; color: #fff; font-weight: 900; line-height: 1.05; }
  .wk-table { width: 100%; border-collapse: separate; border-spacing: 3px; table-layout: fixed; }
  .wk-table th { font-size: 0.75em; font-weight: 600; opacity: 0.6; padding: 2px 0; text-transform: uppercase; }
  .wk-table th.now { color: #66FCF1; opacity: 1; }
  .wk-table th.who { width: 9em; text-align: left; }
  .wk-table th.tot { width: 4.33em; }
  .wk-table td { height: 2.2em; text-align: center; border-radius: 0.25em; font-weight: 700; font-size: 0.95em; }
  .wk-table td.who { text-align: left; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .wk-table td.who img { width: 1.75em; height: 1.75em; vertical-align: middle; margin-right: 0.375em; }
  .wk-table td.c.now { box-shadow: inset 0 0 0 2px #66FCF1; }
  .wk-table td.tot { color: #fff; font-size: 1.1em; }
  .wk-table tr.fam td { border-top: 1px solid rgba(255,255,255,0.15); }
  .wk-key { font-size: 0.8em; opacity: 0.55; margin-top: 0.5em; }

  .wk-go {
    margin-top: 0.865em; display: inline-block; text-decoration: none;
    background: #66FCF1; color: #0B0C10; font-weight: 800; font-size: 1.3em;
    padding: 0.673em 1.923em; border-radius: 1.923em; letter-spacing: 1px;
    box-shadow: 0 0 1.5em rgba(102,252,241,0.35);
  }
  .wk-msg { background: #1F2833; border-radius: 0.833em; padding: 1.25em; font-size: 1.2em; text-align: center; max-width: 27em; margin: 0 auto; }
  .wk-msg input {
    font-size: 1.167em; padding: 0.446em 0.625em; border-radius: 0.446em; border: 1px solid #45A29E;
    background: #0B0C10; color: #fff; width: 8.04em; text-align: center; margin: 0.625em 0.357em 0 0;
  }
  .wk-msg button {
    font-size: 1em; padding: 0.521em 1.146em; border-radius: 0.521em; border: 0;
    background: #66FCF1; color: #0B0C10; font-weight: 700; cursor: pointer;
  }
  .wk-rule { margin-top: 0.625em; font-size: 0.85em; opacity: 0.5; text-align: center; }
</style>

<div id="wk-root">
  <h1>💪 Family Workouts</h1>
  <div class="wk-sub" id="wk-sub">Loading…</div>
  <div id="wk-body" style="width:100%"></div>
  <div id="wk-start" style="text-align:center">
    <a class="wk-go" href="https://brandonbrews.github.io/family-workouts/">Start a workout ›</a>
    <div class="wk-rule">Goal: 3 workouts a week. 10 points per workout, plus 5 bonus for reaching 3. Weeks start Monday.</div>
  </div>
</div>

<script>
(function () {
  var API = 'https://workout-log.brandonhorn.workers.dev';
  var ICONS = '{{ site.baseurl }}/assets/img/alebrijes/';
  /* The workout app saves the PIN under this key on the same website, so we reuse it. */
  var PIN_KEY = 'familyPin';
  var GOAL = 3;                      /* workouts a week for the bonus */
  var STICKER_KIDS = ['elara'];      /* these get a sticker chart instead of points */
  var ORDER = ['brandon', 'deb', 'asa', 'bowden', 'elara'];   /* row order in the monthly grid */
  var MONTHS = ['J','F','M','A','M','J','J','A','S','O','N','D'];
  var DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  var sub = document.getElementById('wk-sub');
  var body = document.getElementById('wk-body');
  var start = document.getElementById('wk-start');   /* moved into the month panel once loaded, so it stays on screen */
  var data = null, year = new Date().getFullYear();

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function icon(p, cls) {
    return '<img class="' + (cls || '') + '" src="' + ICONS + esc(p.person) + '.svg" alt="" onerror="this.style.visibility=\'hidden\'">';
  }
  function isKid(p) { return STICKER_KIDS.indexOf(p.person) !== -1; }

  function askPin(msg) {
    sub.textContent = '';
    body.innerHTML = '<div class="wk-msg">' + esc(msg) +
      '<br><input id="wk-pin" type="password" inputmode="numeric" placeholder="Family PIN">' +
      '<button id="wk-pin-go">Show</button></div>';
    var input = document.getElementById('wk-pin');
    function go() { if (input.value) { localStorage.setItem(PIN_KEY, input.value); load(); } }
    document.getElementById('wk-pin-go').onclick = go;
    input.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }

  function weekHTML(people) {
    var racers = people.filter(function (p) { return !isKid(p); });
    var html = '<h2>This week</h2>';
    if (!racers.length) html += '<p>No workouts logged yet. Be the first!</p>';
    html += racers.map(function (p, i) {
      var lead = i === 0 && p.points > 0;
      var segs = '';
      for (var k = 1; k <= GOAL; k++) segs += '<div class="wk-seg' + (p.week >= k ? ' on' : '') + '"></div>';
      var extra = p.week > GOAL ? '<span class="wk-extra">+' + (p.week - GOAL) + '</span>' : '';
      var note = p.week >= GOAL ? '⭐ Goal reached! +5 bonus' + (p.week > GOAL ? ', plus ' + (p.week - GOAL) + ' extra' : '')
               : p.week === 0 ? 'No workouts yet this week'
               : p.week + ' of ' + GOAL + ' workouts, ' + (GOAL - p.week) + ' to go';
      return '<div class="wk-person">' + icon(p, 'wk-icon') +
        '<div class="wk-name">' + esc(p.name) + (lead ? '<span class="crown">👑</span>' : '') +
          '<span class="wk-note">' + note + '</span></div>' +
        '<div class="wk-pts' + (lead ? ' gold' : '') + '"><b>' + p.points + '</b><span class="wk-lbl">points</span></div>' +
        '<div class="wk-bar' + (p.week >= GOAL ? ' done' : '') + '">' + segs + extra + '</div></div>';
    }).join('');

    people.filter(isKid).forEach(function (p) {
      var got = {};
      (p.days || []).forEach(function (d) { got[(new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7] = true; });
      var todayIdx = (new Date().getDay() + 6) % 7, n = Object.keys(got).length;
      html += '<div class="wk-stickers"><div class="wk-stick-head">' + icon(p) +
        '<div class="t">' + esc(p.name) + '’s sticker week<span class="wk-cheer">' +
        (n === 0 ? 'Let’s move and earn a sticker!' : n === 1 ? '1 sticker! Great moving, ' + esc(p.name) + '!' :
          n + ' stickers! Great moving, ' + esc(p.name) + '!') + '</span></div></div><div class="wk-days">' +
        DAYS.map(function (d, i) {
          return '<div class="wk-day"><div class="slot' + (got[i] ? ' got' : '') + (i === todayIdx && !got[i] ? ' today' : '') + '">' +
            (got[i] ? icon(p) : '') + '</div><div class="d">' + d + '</div></div>';
        }).join('') + '</div></div>';
    });
    return html;
  }

  function monthsHTML(people) {
    var now = new Date(), thisYear = now.getFullYear(), thisMonth = now.getMonth();
    var firstYear = thisYear;
    people.forEach(function (p) { Object.keys(p.months || {}).forEach(function (m) {
      var y = +m.slice(0, 4); if (y && y < firstYear) firstYear = y; }); });
    if (year < firstYear) year = firstYear;
    if (year > thisYear) year = thisYear;

    var rows = people.slice().sort(function (a, b) {
      var ia = ORDER.indexOf(a.person), ib = ORDER.indexOf(b.person);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    function count(p, m) { return (p.months || {})[year + '-' + String(m + 1).padStart(2, '0')] || 0; }
    var max = 1, fam = [], famYear = 0;
    for (var m = 0; m < 12; m++) {
      fam[m] = 0;
      rows.forEach(function (p) { var c = count(p, m); fam[m] += c; if (c > max) max = c; });
      famYear += fam[m];
    }
    function cell(n, isNow) {
      var a = n ? 0.22 + 0.7 * n / max : 0.04;
      return '<td class="c' + (isNow ? ' now' : '') + '" style="background:rgba(102,252,241,' + a.toFixed(2) +
        ');color:' + (a > 0.55 ? '#0B0C10' : '#fff') + '" title="' + n + ' workout' + (n === 1 ? '' : 's') + '">' +
        (n || '<span style="opacity:.25">·</span>') + '</td>';
    }
    var curMonth = year === thisYear ? thisMonth : -1;
    var html = '<div class="wk-yearbar"><h2 style="margin:0">Month by month</h2><div>' +
      '<button id="wk-prev"' + (year <= firstYear ? ' disabled' : '') + ' aria-label="Previous year">◀</button>' +
      '<span class="y">' + year + '</span>' +
      '<button id="wk-next"' + (year >= thisYear ? ' disabled' : '') + ' aria-label="Next year">▶</button></div></div>';
    html += '<div class="wk-hero">' +
      (curMonth >= 0 ? '<div><b>' + fam[curMonth] + '</b><span class="wk-lbl">family workouts in ' +
        now.toLocaleDateString('en-US', { month: 'long' }) + '</span></div>' : '') +
      '<div><b>' + famYear + '</b><span class="wk-lbl">family workouts in ' + year + '</span></div></div>';
    html += '<table class="wk-table"><tr><th class="who"></th>' +
      MONTHS.map(function (l, i) { return '<th' + (i === curMonth ? ' class="now"' : '') + '>' + l + '</th>'; }).join('') +
      '<th class="tot">Year</th></tr>';
    rows.forEach(function (p) {
      var tot = 0, tds = '';
      for (var m = 0; m < 12; m++) { var c = count(p, m); tot += c; tds += cell(c, m === curMonth); }
      html += '<tr><td class="who">' + icon(p) + esc(p.name) + '</td>' + tds + '<td class="tot">' + tot + '</td></tr>';
    });
    html += '<tr class="fam"><td class="who">Family</td>' + fam.map(function (n, m) {
      return '<td class="tot" style="font-size:.95rem">' + (n || '<span style="opacity:.25">·</span>') + '</td>'; }).join('') +
      '<td class="tot">' + famYear + '</td></tr></table>';
    html += '<div class="wk-key">Workouts each month. Brighter squares mean more workouts.</div>';
    return html;
  }

  function render() {
    var people = data.people || [];
    var wk = new Date(data.weekOf + 'T12:00:00');
    sub.textContent = 'Week of ' + wk.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    body.innerHTML = '<div class="wk-main"><div class="wk-panel">' + weekHTML(people) +
      '</div><div class="wk-panel">' + monthsHTML(people) + '</div></div>';
    body.querySelectorAll('.wk-panel')[1].appendChild(start);
    var prev = document.getElementById('wk-prev'), next = document.getElementById('wk-next');
    if (prev) prev.onclick = function () { year--; render(); };
    if (next) next.onclick = function () { year++; render(); };
  }

  /* The leaderboard only lists people who have logged a workout, so anyone at 0
     would be missing. Add the rest of the family from the routines (names live
     there, behind the PIN), so everyone shows up with 0 until they work out. */
  async function addEveryone(d, pin) {
    var people = null;
    try {
      var r = await fetch(API + '/routines', { headers: { 'X-Pin': pin } });
      if (r.ok) people = (await r.json()).people;
    } catch (e) {}
    if (!people) { try { people = JSON.parse(localStorage.getItem('wk_routines')).people; } catch (e) {} }
    if (!people) return;
    d.people = d.people || [];
    var have = {};
    d.people.forEach(function (p) { have[p.person] = true; });
    Object.keys(people).forEach(function (id) {
      if (!have[id]) d.people.push({ person: id, name: people[id].name || id, week: 0, points: 0,
        alltime: 0, total: 0, months: {}, days: [] });
    });
  }

  async function load() {
    var pin = localStorage.getItem(PIN_KEY);
    if (!pin) { askPin('Enter the family PIN once to show the workouts on this screen.'); return; }
    try {
      var r = await fetch(API + '/leaderboard', { headers: { 'X-Pin': pin } });
      if (r.status === 401) { localStorage.removeItem(PIN_KEY); askPin('That PIN didn’t work. Try again.'); return; }
      if (r.status === 429) { sub.textContent = 'Too many tries. Wait a minute, then reload.'; return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      data = await r.json();
      await addEveryone(data, pin);
      render();
    } catch (e) {
      console.error('Leaderboard failed:', e);
      sub.textContent = "Couldn't load the workouts right now. It will try again shortly.";
    }
  }

  load();
  setInterval(function () { if (localStorage.getItem(PIN_KEY)) load(); }, 5 * 60 * 1000);
})();
</script>
