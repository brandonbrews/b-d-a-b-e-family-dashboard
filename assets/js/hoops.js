// Hoops Practice page. Scores go to the LearningLog tab, and paid milestones are read from the Log tab (see hoops-rules.js).
// Parents approve milestones and change targets on /parents, behind the parent PIN.
{
const Rules = HoopsRules, { DRILLS, WEEK, KIDS } = Rules, UI = 'hoopsUi', PENDING = 'hoopsPending';
const CAM = 'https://practice-camera-trial.brandonhorn.workers.dev', PROXY = 'https://sheets-proxy.brandonhorn.workers.dev', SHEET = '1Sj_yeVYQO_UVwXaXLLdZU0SxiW9Qd2EHCQH_vwhhQHU';
const TABS = { practice: 'Practice', stats: 'Stats', goals: 'Goals' };
const root = document.getElementById('hoops'), BASE = root.dataset.base, $ = id => document.getElementById('hp-' + id), q = s => root.querySelector(s), view = $('view');
const today = () => Rules.iso(new Date());
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nice = (d, o = { month: 'short', day: 'numeric' }) => Rules.parse(d).toLocaleDateString('en-US', o);
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage can be off: the page still works until it closes */ } } };
const old = store.get(UI), linked = new URLSearchParams(location.search).get('kid');   // the Learn page passes along who was picked there
let ui = { kid: null, tab: 'practice', chart: 'wall', drill: null, shots: [], score: {}, typed: false, skip: 0, day: today(), ...(old?.day === today() ? old : { chart: old?.chart || 'wall' }) };
if (ui.drill && !DRILLS[ui.drill] || !KIDS.includes(ui.kid)) ui.drill = null;
if (!ui.drill) ui.kid = KIDS.includes(linked) ? linked : null;   // nobody is picked until someone taps a name, unless a drill was under way
if (!DRILLS[ui.chart]) ui.chart = 'wall'; if (!TABS[ui.tab]) ui.tab = 'practice'; ui.skip = ui.skip | 0;
const LOAD_FAILED = '<section class="card"><h2>Couldn’t load the practice log</h2><p>Check the connection and try again.</p><div class="row" style="margin-top:14px"><button class="go" data-retry>Try again</button></div></section>';
let failed = false, learn = null, paid = [], db = Rules.read([], []), pending = store.get(PENDING) || [], sending = null, sends = 0;
let timer = 0, clock = null, audio, toastTimer, undo = null, asked = null;
const save = () => { ui.day = today(); store.set(UI, ui); };
const kid = () => db.kids[ui.kid];

// ---- the Sheet, through the same proxy as Chores and Learn
async function sheet(range, opts, qi) {
  const r = await fetch(`${PROXY}?path=${encodeURIComponent(`/${SHEET}/values/${range}`)}&pin=${encodeURIComponent(window.familyPin)}${qi ? '&qi=' + encodeURIComponent(qi) : ''}`, { cache: 'no-store', ...opts });
  if (!r.ok) throw new Error(`${range} ${r.status}`);
  return r.json();
}
const rebuild = () => { db = Rules.read([...(learn || []), ...pending], paid); };
async function load() {
  const at = sends;
  try {
    const [a, b] = await Promise.all([sheet('LearningLog!A:H'), sheet('Log!A:E')]);
    if (at !== sends) return load();   // something was saved while this was loading, so this copy may miss it
    learn = a.values || []; paid = b.values || []; rebuild();
    if (clock || view.contains(document.activeElement) && document.activeElement.matches('input,select')) return;
    render();
  } catch (e) { console.error(e); failed = true; if (!learn) render(); }
}
// A score is kept on this device until the Sheet has it. Sending one twice is harmless: the page counts each timestamp once.
function send(row) { pending.push(row); store.set(PENDING, pending); rebuild(); flush(); }
function flush() {
  return sending ||= (async () => {
    try {
      while (pending.length) {
        sync('Saving…'); const batch = [...pending];
        await sheet('LearningLog!A1:append', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ values: batch }) }, 'valueInputOption=RAW&insertDataOption=INSERT_ROWS');
        sends++; pending = pending.slice(batch.length); store.set(PENDING, pending); (learn ||= []).push(...batch);
      }
      sync('');
    } catch (e) { console.error(e); sync(`${pending.length === 1 ? 'One change is' : `${pending.length} changes are`} waiting on this device. I’ll keep trying to save.`); }
  })().finally(() => { sending = null; });
}
const sync = text => { $('sync').textContent = text; };
const goalsOf = () => Rules.goalsFor(kid());
const score = x => x.drill === 'wall' ? `${x.r} right, ${x.l} left` : DRILLS[x.drill].max ? `${x.n} of ${DRILLS[x.drill].max}` : `${x.n}`;
const pips = (n, of) => `<div class="pips" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const meter = g => g.need > 10 ? `<div class="bar" aria-hidden="true"><div class="fill" style="width:${g.have / g.need * 100}%"></div></div>` : pips(g.have, g.need);
const count = g => `${g.have.toLocaleString('en-US')} of ${g.need.toLocaleString('en-US')} ${g.unit}${g.best !== null ? `. Best so far: ${g.best}` : ''}`;

// The taped square. side lights up the line to aim for; pct labels both lines with recent accuracy.
function wall({ side, pct } = {}) {
  const line = (s, x, c) => `<path d="M${x} 52V188" stroke="${side && side !== s ? '#8fa3ad' : c}" stroke-width="${side === s ? 13 : 9}"/>`;
  return `<svg class="wall" viewBox="0 0 400 270" role="img" aria-label="${pct ? `Taped square. Right line hit ${pct.r}%, left line hit ${pct.l}%.` : 'The taped square on the sunroom wall'}">
<path d="M0 0H400V226H0Z" fill="#e9dcc3"/><path d="M0 0H70L20 226H0Z" fill="#f7efdc"/><path d="M0 226H400V270H0Z" fill="#a8683a"/><path d="M0 226H400M60 226 30 270M160 226 148 270M250 226 262 270M345 226 375 270" stroke="#7d4a26" stroke-width="3"/>
<path d="M118 52H282M118 188H282" stroke="#5f7681" stroke-width="9"/>${line('l', 118, '#e0752d')}${line('r', 282, '#1fa39b')}
${pct ? `<g fill="#14202a" font-weight="800" font-size="34" text-anchor="middle"><text x="60" y="120">${pct.l}%</text><text x="340" y="120">${pct.r}%</text></g><g fill="#14202a" font-size="17" text-anchor="middle"><text x="60" y="144">left line</text><text x="340" y="144">right line</text></g>` : ''}
${pct ? '' : `<path d="${side === 'l' ? 'M52 214Q58 130 104 112' : 'M348 214Q342 130 296 112'}" fill="none" stroke="#14202a" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`}
<g transform="translate(${pct ? 200 : side === 'l' ? 48 : 352} 232)"><circle r="21" fill="#e07a2f"/><path d="M-21 0H21M0-21V21M-15-15Q-3 0-15 15M15-15Q3 0 15 15" fill="none" stroke="#3a1d0c" stroke-width="2.5"/></g></svg>`;
}
// The other drills: a player in the same room. p player, h head, b ball, g floor marks and arrows.
const FIGURES = {
  dribble: '<path class="p" d="M60 30v24M60 54 46 66l2 18M60 54l14 12-2 18M60 34 44 46l-6 8M60 34l14 10-4 10"/><circle class="h" cx="60" cy="19" r="9"/><circle class="b" cx="35" cy="74" r="8"/>',
  weak: '<path class="p" d="M60 30v24M60 54 46 66l2 18M60 54l14 12-2 18M60 34 46 46l8 6M60 34l16 8 6 10"/><circle class="h" cx="60" cy="19" r="9"/><circle class="b" cx="84" cy="70" r="8"/>',
  cross: '<path class="p" d="M60 30v24M60 54 44 66l-2 18M60 54l16 12 2 18M60 34 44 44l-6 10M60 34l16 10 6 10"/><path class="g" d="M40 62l20 18 20-18"/><circle class="h" cx="60" cy="19" r="9"/><circle class="b" cx="60" cy="76" r="8"/>',
  slides: '<path class="p" d="M60 32v20M60 52 42 62l-4 22M60 52l18 10 4 22M60 36 42 42l-10-8M60 36l18 6 10-8"/><path class="g" d="M22 60H8l5-5M8 60l5 5M98 60h14l-5-5M112 60l-5 5"/><circle class="h" cx="60" cy="21" r="9"/>',
  layup: '<path class="p" d="M58 30v24M58 54l-2 14-2 12M58 54l16-4-2 16M58 34 46 44l-4 8M58 34l12-10 2-12"/><circle class="h" cx="56" cy="19" r="9"/><circle class="b" cx="76" cy="8" r="7"/>',
  shoot: '<path class="p" d="M52 34v24M52 58l8 12-8 14M52 38l14-8 6-18M52 38l12-2 5-12"/><circle class="h" cx="50" cy="23" r="9"/><circle class="b" cx="84" cy="10" r="8"/>'
};
const scene = d => d === 'wall' ? wall() : `<svg class="wall fig" viewBox="0 0 400 270" role="img" aria-label="A player doing ${DRILLS[d].name.toLowerCase()}"><path d="M0 0H400V200H0Z" fill="#e9dcc3"/><path d="M0 0H70L20 200H0Z" fill="#f7efdc"/><path d="M0 200H400V270H0Z" fill="#a8683a"/><path d="M0 200H400M60 200 20 270M160 200 145 270M250 200 265 270M345 200 385 270" stroke="#7d4a26" stroke-width="3"/><g transform="translate(44 18) scale(2.6)">${FIGURES[d]}</g></svg>`;
// The main spot: a different indoor drill each day, moving on once it's done. The boys start at different drills so they aren't after the same spot.
const INDOOR = Object.keys(DRILLS).filter(d => !DRILLS[d].court);
function featured() {
  const from = Math.round(Rules.parse(today()) / 864e5) + 3 * KIDS.indexOf(ui.kid), done = new Set(kid().log.filter(x => x.day === today()).map(x => x.drill));
  const turn = INDOOR.map((_, i) => INDOOR[(from + i) % INDOOR.length]), order = [...turn.filter(d => !done.has(d)), ...turn.filter(d => done.has(d))];
  return order[ui.skip % order.length];
}
const recentWall = () => { const w = kid().log.filter(x => x.drill === 'wall').slice(-3), p = s => Math.round(w.reduce((t, x) => t + x[s], 0) / (w.length * 10) * 100); return w.length ? { r: p('r'), l: p('l') } : null; };

const pages = {
  practice() {
    if (ui.drill) return drillPage();
    const n = Rules.weeks(kid().log)[Rules.monday(today())] || 0, big = Rules.targetsOf(kid().targets).week, left = goalsOf().filter(g => g.state === 'open' && g.id !== 'week' || g.state === 'open' && g.have), next = left.sort((a, b) => b.have / b.need - a.have / a.need)[0];
    const best = d => { const r = kid().log.filter(x => x.drill === d); return r.length ? `Best: ${Math.max(...r.map(Rules.val))}${DRILLS[d].max ? ' of ' + DRILLS[d].max : ''}` : 'Not tried yet'; };
    const main = featured(), blurb = main === 'wall' ? 'In the sunroom, 10 shots from each side. Start standing, or take one or two steps.' : main === 'layup' ? 'Practice the two steps and the jump, 5 on each side.' : DRILLS[main].how[main === 'slides' ? 1 : 0];
    const list = court => `<div class="drills">${Object.entries(DRILLS).filter(([k, d]) => k !== main && !!d.court === court).map(([k, d]) => `<button data-drill="${k}">${d.name}<span>${d.secs ? '30 seconds' : '10 tries'}</span><span>${best(k)}</span></button>`).join('')}</div>`;
    return `<div class="grid"><section class="card hero wide"><div>${scene(main)}</div><div><h2>${DRILLS[main].name}</h2><p>${blurb}</p><p class="small" style="margin-top:6px">${best(main)}</p><div class="row" style="margin-top:14px"><button class="go" data-drill="${main}">${main === 'wall' ? 'Shoot 20' : 'Let’s go'}</button><button data-next>Show another</button></div></div></section>
<section class="card${n >= big ? ' gold' : ''}"><h2>${n >= big ? 'Big week!' : 'This week'}</h2><p>${n > big ? `${n} practice days` : `${n} of ${big} practice days`}</p>${pips(n, big)}<p class="small">${n >= WEEK ? 'Your weekly run is safe.' : `${WEEK} days keep your weekly run going.`} Any drill counts.</p></section>
<section class="card"><h2>${next ? 'Closest goal: ' + next.name : 'No open goals'}</h2>${next ? `<p>${count(next)}</p>${meter(next)}<p class="small">${next.text}</p>` : '<p>Every milestone is done. Time for a parent to set new ones.</p>'}</section></div>
<h2 style="margin:24px 0 10px">Indoor drills</h2>${list(false)}<h2 style="margin:24px 0 4px">On the court</h2><p style="margin-bottom:10px">For dry days only. A wet court is slippery.</p>${list(true)}`;
  },
  stats() {
    const log = kid().log, t = today(), run = Rules.streak(log, t), w = Rules.weeks(log), pct = recentWall();
    const per = {}; for (const x of log) per[x.day] = (per[x.day] || 0) + 1;
    const rows = Array.from({ length: 6 }, (_, i) => Rules.add(Rules.monday(t), -7 * (5 - i)));
    return `<div class="grid"><section class="card wide"><div class="row apart"><h2 style="margin:0">Getting better?</h2><select id="hp-pick" aria-label="Drill">${Object.entries(DRILLS).map(([k, d]) => `<option value="${k}"${k === ui.chart ? ' selected' : ''}>${d.name}</option>`).join('')}</select></div><div id="hp-trend"></div></section>
<section class="card"><h2>${run ? `${run} strong week${run > 1 ? 's' : ''} in a row` : 'Start a new run this week'}</h2><p class="small" style="margin-bottom:12px">A strong week has ${WEEK} practice days. The number in a square is how many drills were done that day.</p>
<div class="cal"><span>Week of</span>${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span>${d}</span>`).join('')}<span></span>${rows.map(m => `<span class="wk">${nice(m)}</span>${Array.from({ length: 7 }, (_, i) => { const d = Rules.add(m, i); return `<i class="${per[d] ? 'on' : d > t ? 'off' : ''}${d === t ? ' now' : ''}" title="${nice(d)}: ${per[d] || 0} drills">${per[d] || ''}</i>`; }).join('')}<span aria-label="${w[m] >= WEEK ? 'Strong week' : ''}">${w[m] >= WEEK ? '★' : ''}</span>`).join('')}</div></section>
<section class="card"><h2>${!pct ? 'Layup square' : pct.r === pct.l ? 'Both sides are even' : `The ${pct.r > pct.l ? 'left' : 'right'} side needs more shots`}</h2>${pct ? wall({ pct }) + '<p class="small" style="margin-top:8px">Hits in the last 3 rounds.</p>' : '<p>No rounds yet.</p>'}</section>
<section class="card wide"><h2>Latest practice</h2>${log.length ? `<ul class="log">${log.slice(-8).reverse().map(x => `<li><span><b>${DRILLS[x.drill].name}</b><br><span class="small">${x.day === t ? 'Today' : nice(x.day, { weekday: 'short', month: 'short', day: 'numeric' })}: ${score(x)}</span></span><button data-del="${esc(x.ts)}" aria-label="${asked === x.ts ? 'Really remove' : 'Remove'} ${DRILLS[x.drill].name}, ${nice(x.day)}">${asked === x.ts ? 'Really remove?' : 'Remove'}</button></li>`).join('')}</ul>` : '<p>Nothing logged yet.</p>'}</section></div>`;
  },
  goals() {
    const g = goalsOf(), paid = g.filter(x => x.state === 'paid').length, now = g.filter(x => x.state !== 'locked' && (x.level === 2 || x.state !== 'paid'));
    const end = { paid: '<b>Both levels done. Space bucks paid!</b>', waiting: '<b>You did it! Waiting for a parent’s OK.</b>', held: 'A parent wants to see it once more. Log another practice.' };
    return `<div class="row apart" style="margin-bottom:14px"><h2 style="margin:0">${ui.kid} has finished ${paid} of ${g.length} milestones</h2><p>Each one pays <span class="tag">${db.pay} space bucks</span>, then opens level 2</p></div><div class="grid">${now.map(x => `<section class="card goal${['paid', 'waiting'].includes(x.state) ? ' gold' : ''}"><div class="row apart"><h3>${x.name}</h3><span class="tag">+${db.pay}</span></div>${x.level === 2 ? '<p class="small">★ Level 1 done</p>' : ''}<p style="margin-top:6px">${x.text}</p><div class="end">${meter(x)}<p class="small">${end[x.state] || count(x)}</p></div></section>`).join('')}</div><p class="small" style="margin-top:14px">A parent OKs finished milestones on the <a style="color:var(--teal)" href="${BASE}/parents">Parents page</a>.</p>`;
  }
};

function drillPage() {
  const d = DRILLS[ui.drill], head = `<div class="row apart"><h2 style="margin:0">${d.name}</h2><button data-quit>Back</button></div>`;
  if (ui.drill === 'wall' && !ui.typed) {
    const n = ui.shots.length, side = n < 10 ? 'r' : 'l', word = side === 'r' ? 'right' : 'left', hits = s => ui.shots.slice(s === 'r' ? 0 : 10, s === 'r' ? 10 : 20).filter(Boolean).length;
    const dots = from => `<div class="shots" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => { const s = ui.shots[from + i]; return `<i class="${s === undefined ? '' : s ? 'hit' : 'miss'}"></i>`; }).join('')}</div>`;
    return `<section class="card">${head}<div class="hero" style="background:none;margin-top:12px"><div>${wall({ side })}</div><div>${n < 20 ? `<h3 role="status">From the ${word} side. Shot ${n % 10 + 1} of 10.</h3>` : '<h3 role="status">All 20 shots done!</h3>'}
<p style="margin-top:8px">Right line: ${hits('r')}</p>${dots(0)}<p>Left line: ${hits('l')}</p>${dots(10)}${n < 20 ? '<div class="tap"><button class="go" data-shot="1">Hit the line</button><button data-shot="0">Missed</button></div>' : '<button class="go" data-save style="width:100%">Save this round</button>'}
<div class="row" style="margin-top:10px"><button data-back${n ? '' : ' disabled'}>Undo shot</button><button data-type>Type the scores instead</button></div></div></div></section>`;
  }
  const stepper = (id, label, v) => `<label for="hp-${id}" style="text-align:center">${label}</label><div class="step"><button type="button" data-by="-1" data-for="${id}" aria-label="One less">−</button><input id="hp-${id}" type="number" inputmode="numeric" min="0" max="${d.max || 400}" required value="${esc(v)}"><button type="button" data-by="1" data-for="${id}" aria-label="One more">+</button></div>`;
  if (clock) return `<section class="card">${head}<div class="clock" id="hp-clock" role="timer">${clock.text}</div><p style="text-align:center" id="hp-clock-say" role="status">${clock.say}</p><div class="row" style="justify-content:center;margin-top:14px"><button data-stop>Stop</button></div></section>`;
  if (d.secs && !ui.typed) return `<section class="card">${head}<ol>${d.how.map(s => `<li>${s}</li>`).join('')}</ol><p style="margin-bottom:14px">Count out loud, or have a brother count for you.</p><div class="row"><button class="go" data-start>Start 30 seconds</button><button data-type>I already have my score</button></div>${cam()}</section>`;
  return `<section class="card">${head}${d.max ? `<ol>${d.how.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}<form id="hp-score">${ui.drill === 'wall' ? stepper('s-r', 'Right line hits, out of 10', ui.score.r ?? '') + stepper('s-l', 'Left line hits, out of 10', ui.score.l ?? '') : stepper('s-n', d.max ? `How many ${d.unit}, out of ${d.max}?` : `How many ${d.unit}?`, ui.score.n ?? '')}<div class="row" style="justify-content:center"><button class="go">Save</button></div></form>${d.max && d.cam ? cam() : ''}</section>`;
}
const cam = () => `<p class="small" style="margin-top:16px">Want it counted for you? <a style="color:var(--teal)" href="${CAM}">Open the camera coach</a>, then type its number here.</p>`;

function render(focus) {
  $('kids').innerHTML = KIDS.map(k => `<button data-kid="${k}" aria-pressed="${k === ui.kid}"><img src="${BASE}/assets/img/alebrijes/${k.toLowerCase()}.svg" alt=""><b>${k}</b></button>`).join('');
  $('tabs').innerHTML = !ui.kid ? '' : Object.entries(TABS).map(([k, n]) => `<button data-tab="${k}"${k === ui.tab ? ' aria-current="page"' : ''}>${n}</button>`).join('');
  if (!ui.kid) { view.innerHTML = '<section class="card"><h2>Who’s practicing?</h2><p>Tap your name to start.</p></section>'; return; }
  if (!learn) { view.innerHTML = failed ? LOAD_FAILED : '<p>Loading…</p>'; return; }
  view.innerHTML = pages[ui.tab]();
  if (ui.tab === 'stats') trend();
  if (focus) { view.focus({ preventScroll: true }); root.scrollTo(0, 0); }
}

function trend() {
  const d = DRILLS[ui.chart], rows = kid().log.filter(x => x.drill === ui.chart).slice(-20), box = $('trend');
  if (!rows.length) { box.innerHTML = '<p style="margin-top:12px">Not tried yet. Scores will show up here.</p>'; return; }
  const series = ui.chart === 'wall' ? [['r', 'Right line', 'var(--r)'], ['l', 'Left line', 'var(--l)']] : [['n', d.name, 'var(--r)']];
  const all = kid().log.filter(x => x.drill === ui.chart), first = Rules.val(all[0]), best = Math.max(...all.map(Rules.val)), last = all.slice(-3), avg = Math.round(last.reduce((s, x) => s + Rules.val(x), 0) / last.length), of = ui.chart === 'wall' ? ' of 20' : d.max ? ' of ' + d.max : '';
  box.innerHTML = `<div class="stats"><div><b>${first}${of}</b>first score</div><div><b>${avg}${of}</b>average of the last ${last.length}</div><div><b>${best}${of}</b>best</div></div>${series.length > 1 ? `<p class="small">${series.map(s => `<span style="margin-right:18px"><i class="key" style="background:${s[2]}"></i>${s[1]}</span>`).join('')}</p>` : ''}<div id="hp-chart" tabindex="0" role="img" aria-label="${d.name}: from ${first} to an average of ${avg}. Scores are in the table below."><svg></svg><div id="hp-tip" hidden></div></div><details><summary>See every score</summary><table><tr><th>Day</th><th>${d.unit[0].toUpperCase() + d.unit.slice(1)}</th></tr>${rows.slice().reverse().map(x => `<tr><td>${nice(x.day)}</td><td>${score(x)}</td></tr>`).join('')}</table></details>`;
  const svg = $('chart').querySelector('svg'), tip = $('tip'), W = svg.clientWidth, H = 220, L = 34, R = 34, T = 12, B = 28;
  const raw = Math.max(...rows.flatMap(x => series.map(s => x[s[0]]))), gap = d.max ? 2 : raw > 60 ? 20 : raw > 25 ? 10 : 5, top = d.max || Math.max(gap, Math.ceil(raw / gap) * gap);
  const t0 = +Rules.parse(rows[0].day), t1 = +Rules.parse(rows.at(-1).day), flat = t1 === t0;
  const X = (x, i) => flat ? L + (W - L - R) * (rows.length > 1 ? i / (rows.length - 1) : .5) : L + (W - L - R) * (+Rules.parse(x.day) - t0) / (t1 - t0), Y = v => T + (H - T - B) * (1 - v / top);
  const ends = series.map(s => Y(rows.at(-1)[s[0]])); if (ends.length > 1 && Math.abs(ends[0] - ends[1]) < 16) { const m = (ends[0] + ends[1]) / 2, up = ends[0] <= ends[1] ? -8 : 8; ends[0] = m + up; ends[1] = m - up; }
  let s = ''; for (let v = 0; v <= top; v += gap) s += `<path d="M${L} ${Y(v)}H${W - R}" stroke="#34505a"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  s += `<text x="${L}" y="${H - 6}">${nice(rows[0].day)}</text>${flat ? '' : `<text x="${W - R}" y="${H - 6}" text-anchor="end">${nice(rows.at(-1).day)}</text>`}<path id="hp-hair" stroke="#c5c6c7" visibility="hidden"/>`;
  series.forEach(([k, , c], j) => { s += `<path d="${rows.map((x, i) => `${i ? 'L' : 'M'}${X(x, i)} ${Y(x[k])}`).join('')}" fill="none" stroke="${c}" stroke-width="2"/>${rows.map((x, i) => `<circle cx="${X(x, i)}" cy="${Y(x[k])}" r="4" fill="${c}" stroke="#1f2833" stroke-width="2"/>`).join('')}<text x="${W - R + 9}" y="${ends[j] + 5}" style="fill:#fff;font-weight:700">${rows.at(-1)[k]}</text>`; });
  svg.innerHTML = s; let at = rows.length - 1;
  const show = i => { at = i; tip.hidden = false; tip.textContent = `${nice(rows[i].day)}: ${score(rows[i])}`; const x = X(rows[i], i); tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x - tip.offsetWidth / 2)) + 'px'; $('hair').setAttribute('d', `M${x} ${T}V${H - B}`); $('hair').setAttribute('visibility', 'visible'); };
  const hide = () => { tip.hidden = true; $('hair').setAttribute('visibility', 'hidden'); };
  const near = e => { const px = e.clientX - svg.getBoundingClientRect().left; show(rows.reduce((b, x, i) => Math.abs(X(x, i) - px) < Math.abs(X(rows[b], b) - px) ? i : b, 0)); };
  Object.assign($('chart'), { onpointermove: near, onpointerdown: near, onpointerleave: hide, onfocus: () => show(at), onblur: hide, onkeydown: e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); show(Math.max(0, Math.min(rows.length - 1, at + by))); } } });
}

function toast(text, back) { clearTimeout(toastTimer); undo = back || null; $('toast').innerHTML = `<span>${esc(text)}</span>${back ? '<button data-undo>Undo</button>' : ''}`; toastTimer = setTimeout(() => { $('toast').textContent = ''; undo = null; }, 7000); }
function log(entry) {
  const was = goalsOf().filter(g => g.state === 'waiting').map(g => g.id), best = Math.max(-1, ...kid().log.filter(x => x.drill === ui.drill).map(Rules.val));
  const who = ui.kid, x = { drill: ui.drill, ts: new Date().toISOString(), ...entry };
  send(Rules.row(x.ts, who, x));
  const won = goalsOf().find(g => g.state === 'waiting' && !was.includes(g.id));
  ui.skip = 0; leave(); save(); render(true);
  toast(won ? `Milestone! ${won.name}. Ask a parent to OK your ${db.pay} space bucks.` : best >= 0 && Rules.val(x) > best ? `New best: ${score(x)}!` : `Logged: ${score(x)}.`, () => remove(who, x));
}
const remove = (who, x) => send(Rules.removeRow(new Date().toISOString(), who, x));
function leave() { clearInterval(timer); clock = null; asked = null; ui.drill = null; ui.shots = []; ui.score = {}; ui.typed = false; }
function beep(hz, ms = 120) { try { audio ||= new AudioContext(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.frequency.value = hz; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + ms / 1000); } catch { /* sound is a bonus */ } }
function startClock() {
  const go = Date.now() + 3000, end = go + DRILLS[ui.drill].secs * 1000; let shown = '';
  const tick = () => {
    const now = Date.now(), text = String(Math.ceil(((now < go ? go : end) - now) / 1000)), say = now < go ? 'Get ready…' : 'Go!';
    if (now >= end) { clearInterval(timer); clock = null; ui.typed = true; beep(880, 700); save(); render(true); $('s-n')?.focus(); return; }
    if (say + text === shown) return;
    if (now < go) beep(600); else if (shown.startsWith('Get')) beep(1000, 400); else if (+text <= 3) beep(700);
    shown = say + text; clock = { text, say };
    if ($('clock')) { $('clock').textContent = text; if ($('clock-say').textContent !== say) $('clock-say').textContent = say; } else render(true);
  };
  tick(); timer = setInterval(tick, 100);
}

root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if ('retry' in s) { failed = false; render(); load(); }
  else if (s.kid) { if (s.kid !== ui.kid) { leave(); ui.kid = s.kid; ui.skip = 0; } render(); }
  else if (s.tab) { leave(); ui.tab = s.tab; render(true); }
  else if (s.drill) { ui.drill = s.drill; ui.score = {}; ui.typed = false; render(true); }
  else if ('next' in s) { ui.skip++; render(); q('[data-next]').focus({ preventScroll: true }); }
  else if ('quit' in s) { leave(); render(true); }
  else if ('start' in s) return startClock();
  else if ('stop' in s) { clearInterval(timer); clock = null; render(true); }
  else if ('type' in s) { ui.typed = true; ui.score = {}; render(true); }
  else if (s.shot) { const hit = s.shot === '1'; ui.shots.push(hit); render(); q(ui.shots.length < 20 ? `[data-shot="${s.shot}"]` : '[data-save]').focus({ preventScroll: true }); }
  else if ('back' in s) { ui.shots.pop(); render(); }
  else if ('save' in s) return log({ r: ui.shots.slice(0, 10).filter(Boolean).length, l: ui.shots.slice(10).filter(Boolean).length });
  else if (s.by) { const i = $(s.for); i.value = Math.max(0, Math.min(+i.max, (+i.value || 0) + +s.by)); ui.score[s.for.slice(2)] = i.value; }
  else if (s.del) { const x = kid().log.find(y => y.ts === s.del); if (asked !== s.del) asked = s.del; else { asked = null; if (x) { remove(ui.kid, x); toast('Removed.'); } } render(); [...root.querySelectorAll('[data-del]')].find(y => y.dataset.del === s.del)?.focus({ preventScroll: true }); }
  else if ('undo' in s) { undo?.(); undo = null; $('toast').textContent = ''; render(); }
  else return;
  save();
});
root.addEventListener('submit', e => { e.preventDefault(); const v = id => Math.round(+$(id).value); log(ui.drill === 'wall' ? { r: v('s-r'), l: v('s-l') } : { n: v('s-n') }); });
root.addEventListener('input', e => { if (e.target.id.startsWith('hp-s-')) { ui.score[e.target.id.slice(5)] = e.target.value; save(); } });
root.addEventListener('change', e => {
  if (e.target.id !== 'hp-pick') return;
  ui.chart = e.target.value; trend(); save();
});
let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; if (ui.tab === 'stats') trend(); } });
// The dashboard goes back to its photos after 3 minutes without a tap. Ten careful shots can take longer, so hold it off during a drill.
let opened = 0; setInterval(() => { if (!ui.drill) opened = 0; else if (!opened) opened = Date.now(); else if (Date.now() - opened < 15 * 60000) document.dispatchEvent(new Event('scroll')); }, 60000);
addEventListener('online', flush); setInterval(() => { if (pending.length) flush(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && learn) flush().then(load); });
render(); flush().then(load);
}
