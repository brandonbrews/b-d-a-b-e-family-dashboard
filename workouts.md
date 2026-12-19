---
layout: default
title: Workouts
---

<style>
  #wk-root {
    position: fixed; top: 0; left: 0; right: 0; bottom: 88px;
    overflow-y: auto; display: flex; flex-direction: column; align-items: center;
    background: #0B0C10;
    background-image: radial-gradient(ellipse at 50% 0%, #1a1a2e 0%, #0B0C10 70%);
    color: #C5C6C7; font-family: 'Segoe UI', system-ui, sans-serif;
    padding: 20px 24px 24px; box-sizing: border-box;
  }
  #wk-root * { box-sizing: border-box; }
  #wk-root h1 {
    color: #66FCF1; font-size: 1.8rem; text-transform: uppercase; margin: 0;
    letter-spacing: 3px; text-shadow: 0 0 20px rgba(102,252,241,0.4); text-align: center;
  }
  .wk-sub { opacity: 0.6; margin: 6px 0 18px; font-size: 1rem; text-align: center; }
  .wk-board {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px; width: 100%; max-width: 1400px;
  }
  .wk-card {
    background: #1F2833; border: 1px solid #45A29E; border-radius: 16px;
    padding: 18px 20px; box-shadow: 0 0 20px rgba(69,162,158,0.15); position: relative;
  }
  .wk-card.lead { border-color: #FFD500; box-shadow: 0 0 26px rgba(255,213,0,0.25); }
  .wk-rank { position: absolute; top: 14px; right: 18px; font-size: 1.6rem; opacity: 0.8; }
  .wk-name { font-size: 1.5rem; color: #fff; font-weight: 700; }
  .wk-pts  { font-size: 3.2rem; color: #66FCF1; font-weight: 900; line-height: 1; margin-top: 8px; }
  .wk-card.lead .wk-pts { color: #FFD500; }
  .wk-lbl  { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; opacity: 0.55; }
  .wk-row  { display: flex; gap: 24px; margin-top: 14px; }
  .wk-row b { display: block; font-size: 1.4rem; color: #fff; }
  .wk-go {
    margin-top: 24px; display: inline-block; text-decoration: none;
    background: #66FCF1; color: #0B0C10; font-weight: 800; font-size: 1.4rem;
    padding: 16px 40px; border-radius: 40px; letter-spacing: 1px;
    box-shadow: 0 0 24px rgba(102,252,241,0.35);
  }
  .wk-msg { background: #1F2833; border-radius: 16px; padding: 24px; font-size: 1.2rem; text-align: center; max-width: 520px; grid-column: 1 / -1; justify-self: center; }
  .wk-msg input {
    font-size: 1.4rem; padding: 10px 14px; border-radius: 10px; border: 1px solid #45A29E;
    background: #0B0C10; color: #fff; width: 180px; text-align: center; margin: 14px 8px 0 0;
  }
  .wk-msg button {
    font-size: 1.2rem; padding: 10px 22px; border-radius: 10px; border: 0;
    background: #66FCF1; color: #0B0C10; font-weight: 700; cursor: pointer;
  }
  .wk-rule { margin-top: 14px; font-size: 0.9rem; opacity: 0.5; text-align: center; }
</style>

<div id="wk-root">
  <h1>💪 Family Workouts</h1>
  <div class="wk-sub" id="wk-sub">Loading this week's leaderboard…</div>
  <div class="wk-board" id="wk-board"></div>
  <a class="wk-go" href="https://brandonbrews.github.io/family-workouts/">Start a workout ›</a>
  <div class="wk-rule">10 points per workout, plus 5 bonus for 3 or more in a week. Weeks start Monday.</div>
</div>

<script>
(function () {
  var API = 'https://workout-log.brandonhorn.workers.dev';
  /* The workout app saves the PIN under this key on the same website, so we reuse it. */
  var PIN_KEY = 'familyPin';
  var sub = document.getElementById('wk-sub');
  var board = document.getElementById('wk-board');

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function askPin(msg) {
    sub.textContent = '';
    board.innerHTML = '<div class="wk-msg">' + esc(msg) +
      '<br><input id="wk-pin" type="password" inputmode="numeric" placeholder="Family PIN">' +
      '<button id="wk-pin-go">Show</button></div>';
    var input = document.getElementById('wk-pin');
    function go() { if (input.value) { localStorage.setItem(PIN_KEY, input.value); load(); } }
    document.getElementById('wk-pin-go').onclick = go;
    input.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }

  function weekLabel(iso) {
    var d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  }

  function render(data) {
    var people = data.people || [];
    sub.textContent = 'Week of ' + weekLabel(data.weekOf);
    if (!people.length) {
      board.innerHTML = '<div class="wk-msg">No workouts logged yet. Be the first!</div>';
      return;
    }
    var medals = ['👑', '🥈', '🥉'];
    board.innerHTML = people.map(function (p, i) {
      var lead = i === 0 && p.points > 0;
      return '<div class="wk-card' + (lead ? ' lead' : '') + '">' +
        '<div class="wk-rank">' + (p.points > 0 ? (medals[i] || '') : '') + '</div>' +
        '<div class="wk-name">' + esc(p.name) + '</div>' +
        '<div class="wk-pts">' + p.points + '</div>' +
        '<div class="wk-lbl">points this week</div>' +
        '<div class="wk-row">' +
          '<div><b>' + p.week + '</b><span class="wk-lbl">workouts this week</span></div>' +
          '<div><b>' + p.alltime + '</b><span class="wk-lbl">all-time points</span></div>' +
        '</div></div>';
    }).join('');
  }

  async function load() {
    var pin = localStorage.getItem(PIN_KEY);
    if (!pin) { askPin('Enter the family PIN once to show the leaderboard on this screen.'); return; }
    try {
      var r = await fetch(API + '/leaderboard', { headers: { 'X-Pin': pin } });
      if (r.status === 401) { localStorage.removeItem(PIN_KEY); askPin('That PIN didn’t work. Try again.'); return; }
      if (r.status === 429) { sub.textContent = 'Too many tries. Wait a minute, then reload.'; return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      render(await r.json());
    } catch (e) {
      console.error('Leaderboard failed:', e);
      sub.textContent = "Couldn't load the leaderboard right now. It will try again shortly.";
    }
  }

  load();
  setInterval(function () { if (localStorage.getItem(PIN_KEY)) load(); }, 5 * 60 * 1000);
})();
</script>
