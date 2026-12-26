---
layout: default
title: Family Calendar
---

<style>
#cal-root {
  position: fixed;
  top: 0; left: 0; right: 0;
  bottom: 104px;            /* clears the menu; measured properly in fitAboveNav() */
  display: flex;
  flex-direction: column;
  background: #0d1117;
  color: #fff;
  font-family: 'Segoe UI', system-ui, Roboto, sans-serif;
  overflow: hidden;
  touch-action: pan-y;
}
#cal-root button { font: inherit; color: inherit; }

/* ─── TOOLBAR + LEGEND ── */
#cal-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px;
  padding: 12px 20px;
  background: #161b22;
  border-bottom: 1px solid #3d444d;
  flex-shrink: 0;
}
#cal-title { font-size: 1.9rem; font-weight: 800; white-space: nowrap; }
#cal-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; flex: 1; padding: 0 12px; }
.legend-item { display: flex; align-items: center; gap: 7px; font-size: 1.05rem; font-weight: 600; }
.legend-dot  { width: 15px; height: 15px; border-radius: 4px; flex-shrink: 0; }
#cal-root .tb-btn {
  background: #262c36; border: 1px solid #4b5461; border-radius: 8px;
  padding: 9px 18px; min-height: 44px;
  font-size: 1.05rem; font-weight: 700; white-space: nowrap;
  cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
}
#cal-root .tb-btn:hover, #cal-root .tb-btn:active { background: #3a424e; border-color: #58a6ff; }
#cal-root .tb-btn.active { background: #1f6feb; border-color: #58a6ff; }
#cal-nav, #view-toggle { display: flex; gap: 6px; }

/* ─── LOADING / SETUP ── */
#cal-message {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  flex: 1; gap: 18px; padding: 30px; text-align: center; overflow-y: auto;
}
.spinner {
  width: 40px; height: 40px; border-radius: 50%;
  border: 3px solid rgba(88,166,255,0.25); border-top-color: #58a6ff;
  animation: spin 0.75s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
#cal-message p { font-size: 1.1rem; line-height: 1.6; max-width: 520px; }
#cal-message details { width: 100%; max-width: 520px; color: #c9d1d9; }
#cal-message summary { cursor: pointer; padding: 10px; }
#setup-form { display: flex; flex-direction: column; gap: 10px; padding-top: 8px; }
#setup-form input {
  background: #21262d; border: 1px solid #6b7480; border-radius: 8px;
  padding: 12px 14px; color: #fff; font-size: 1rem;
}
#form-error { color: #ff9b9b; font-size: 1rem; }

/* ─── EVENTS (shared by every view) ──
   Timed events: white text on a dark tint, with a thick bar in the calendar's color.
   All-day events: a solid block of the color, with black or white text, whichever reads better. */
.ev {
  border-left: 6px solid var(--c);
  background: var(--tint);
  color: #fff;
  border-radius: 5px;
  padding: 2px 8px;
  font-size: 1.05rem; font-weight: 600; line-height: 1.3;
  overflow: hidden; overflow-wrap: anywhere;
}
.ev.solid { background: var(--c); color: var(--on); font-weight: 700; }
.ev-time { font-weight: 800; }

/* ─── MONTH VIEW ── */
#month-grid { display: none; flex-direction: column; flex: 1; min-height: 0; }
#month-dow-headers { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-bottom: 1px solid #3d444d; flex-shrink: 0; }
.month-dow { text-align: center; font-size: 1.05rem; font-weight: 800; color: #c9d1d9; padding: 6px 0; text-transform: uppercase; letter-spacing: 1px; }
#month-cells { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); flex: 1; min-height: 0; }
.month-cell {
  border-right: 1px solid #3d444d; border-bottom: 1px solid #3d444d;
  padding: 3px 5px 4px; min-height: 0; overflow: hidden;
  display: flex; flex-direction: column; gap: 2px;
  cursor: pointer; -webkit-tap-highlight-color: transparent;
}
.month-cell:nth-child(7n) { border-right: none; }
.month-cell.today { background: #14294a; box-shadow: inset 0 0 0 3px #58a6ff; }
.month-cell.other-month { background: #080a0e; }
.month-cell.other-month .mc-events { opacity: 0.7; }
.mc-head { display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; min-height: 28px; }
.mc-num { font-size: 1.25rem; font-weight: 800; padding: 0 5px; line-height: 28px; }
.month-cell.other-month .mc-num { color: #8b949e; }
.month-cell.today .mc-num { background: #1f6feb; border-radius: 14px; padding: 0 11px; }
.mc-more { font-size: 0.95rem; font-weight: 700; color: #9ecbff; padding-right: 4px; white-space: nowrap; }
.mc-events { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 2px; }
.mc-events .ev { flex-shrink: 0; padding: 1px 8px; line-height: 1.25; white-space: nowrap; text-overflow: ellipsis; }
.mc-events.wrap .ev { white-space: normal; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.mc-dots { display: none; }

/* ─── WEEK VIEW (TV and tablets) ── */
#cal-grid { display: none; flex-direction: column; flex: 1; min-height: 0; }
#day-headers, #allday-row, #time-grid { display: grid; grid-template-columns: 64px repeat(7, minmax(0, 1fr)); }
#day-headers { border-bottom: 1px solid #3d444d; flex-shrink: 0; }
.day-header { padding: 6px 4px; text-align: center; font-size: 1.1rem; font-weight: 800; border-left: 1px solid #3d444d; }
.day-header.today { background: #1f6feb; }
#allday-row { border-bottom: 2px solid #3d444d; flex-shrink: 0; max-height: 30%; overflow-y: auto; }
.gutter { font-size: 0.85rem; color: #c9d1d9; text-align: right; padding: 4px 8px 0 0; }
.allday-cell { border-left: 1px solid #3d444d; padding: 3px; display: flex; flex-direction: column; gap: 3px; min-height: 30px; }
#time-scroll { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; position: relative; scrollbar-width: thin; scrollbar-color: #4b5461 transparent; }
#time-grid { position: relative; }
.hour-label { height: 60px; font-size: 0.95rem; color: #c9d1d9; text-align: right; padding: 2px 8px 0 0; }
.day-col { border-left: 1px solid #3d444d; position: relative; height: 1440px; background-image: repeating-linear-gradient(to bottom, #30363d 0 1px, transparent 1px 60px); }
.day-col.today-col { background-color: #14294a; }
.day-col .ev { position: absolute; border: 1px solid #0d1117; border-left: 6px solid var(--c); padding: 1px 6px; font-size: 1rem; line-height: 1.25; }
#now-line { position: absolute; height: 3px; background: #ff6b61; z-index: 10; pointer-events: none; }

/* ─── DAY LISTS (phones, and the pop-up when a day is tapped on the TV) ── */
.agenda-day { padding: 10px 14px 4px; }
.agenda-day h3 { font-size: 1.05rem; font-weight: 800; color: #c9d1d9; margin-bottom: 7px; }
.agenda-day.today h3 { color: #79b8ff; }
.agenda-day .ev { display: flex; gap: 10px; padding: 9px 12px; margin-bottom: 6px; font-size: 1.05rem; }
.agenda-day .ev-time { flex: 0 0 5.2em; }
.agenda-none { color: #aab3bd; font-size: 1rem; padding-bottom: 6px; }
#agenda { display: none; flex: 1; min-height: 0; overflow-y: auto; border-top: 2px solid #3d444d; padding-bottom: 12px; }
#day-popup { display: none; position: absolute; inset: 0; z-index: 20; background: rgba(0,0,0,0.65); align-items: center; justify-content: center; }
#day-popup.open { display: flex; }
#day-card { width: min(720px, 92%); max-height: 90%; overflow-y: auto; background: #161b22; border: 1px solid #6b7480; border-radius: 16px; padding: 14px 14px 18px; }
#day-card .agenda-day h3 { font-size: 1.6rem; color: #fff; }
#day-card .ev { font-size: 1.3rem; }
#day-card .tb-btn { display: block; margin: 10px auto 0; }

/* ─── PHONES (same breakpoints as the menu bar) ──
   The month becomes a small grid of dots; tapping a day lists it and the week after it. */
@media (max-width: 900px), (max-height: 500px) {
  #cal-toolbar { padding: 8px 12px; gap: 8px; }
  #cal-title { font-size: 1.3rem; flex: 1; }
  #cal-legend { order: 5; flex: 1 0 100%; padding: 0; gap: 4px 12px; }
  .legend-item { font-size: 0.85rem; gap: 5px; }
  .legend-dot { width: 11px; height: 11px; }
  #cal-root .tb-btn { padding: 8px 13px; font-size: 0.95rem; }
  .month-dow { font-size: 0.8rem; padding: 4px 0; letter-spacing: 0; }
  #month-grid { flex: 0 0 auto; }
  #month-cells { flex: none; grid-auto-rows: 46px; }
  .month-cell { border: none; border-radius: 10px; padding: 3px 0; align-items: center; gap: 1px; }
  .month-cell.today { box-shadow: none; }
  .month-cell.selected { box-shadow: inset 0 0 0 2px #fff; }
  .mc-head { min-height: 0; }
  .mc-num { font-size: 1.05rem; line-height: 24px; }
  .month-cell.today .mc-num { padding: 0 9px; border-radius: 12px; }
  .mc-events, .mc-more { display: none; }
  .mc-dots { display: flex; gap: 3px; height: 8px; }
  .mc-dots i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
}
@media (max-height: 500px) {
  /* Sideways phone: month on the left, list on the right */
  #cal-legend { display: none; }
  #cal-toolbar { padding: 4px 12px; }
  #cal-root .tb-btn { min-height: 36px; padding: 4px 13px; }
  #cal-body { flex-direction: row !important; }
  #cal-body #month-grid { flex: 0 0 50%; overflow-y: auto; }
  #month-cells { grid-auto-rows: 40px; }
  #agenda { border-top: none; border-left: 2px solid #3d444d; }
}
#cal-body { display: flex; flex-direction: column; flex: 1; min-height: 0; }
</style>

<div id="cal-root">

  <div id="cal-toolbar">
    <div id="cal-title">Calendar</div>
    <div id="cal-legend"></div>
    <div id="cal-nav">
      <button class="tb-btn" onclick="goToToday()">Today</button>
      <button class="tb-btn" onclick="navigate(-1)" aria-label="Previous">&#9664;&#xFE0E;</button>
      <button class="tb-btn" onclick="navigate(1)" aria-label="Next">&#9654;&#xFE0E;</button>
    </div>
    <div id="view-toggle">
      <button class="tb-btn" data-view="week" onclick="setView('week')">Week</button>
      <button class="tb-btn active" data-view="month" onclick="setView('month')">Month</button>
    </div>
  </div>

  <div id="cal-message"></div>

  <div id="cal-body">
    <div id="month-grid">
      <div id="month-dow-headers">
        <div class="month-dow">Sun</div><div class="month-dow">Mon</div>
        <div class="month-dow">Tue</div><div class="month-dow">Wed</div>
        <div class="month-dow">Thu</div><div class="month-dow">Fri</div>
        <div class="month-dow">Sat</div>
      </div>
      <div id="month-cells"></div>
    </div>
    <div id="cal-grid">
      <div id="day-headers"></div>
      <div id="allday-row"></div>
      <div id="time-scroll">
        <div id="now-line" style="display:none"></div>
        <div id="time-grid"></div>
      </div>
    </div>
    <div id="agenda"></div>
  </div>

  <div id="day-popup" onclick="if (event.target === this) closeDay()">
    <div id="day-card" role="dialog" aria-label="Day details">
      <div id="day-card-list"></div>
      <button class="tb-btn" onclick="closeDay()">Close</button>
    </div>
  </div>

</div>

<script>
const $ = id => document.getElementById(id);
const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MO = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const PX_PER_HOUR = 60;
const PHONE = window.matchMedia('(max-width: 900px), (max-height: 500px)');

let viewMode    = 'month';
let weekOffset  = 0;
let monthOffset = 0;
let selectedDay = null;   // phones: the day whose list is showing
let allEvents   = [];
let calMeta     = [];
let loaded      = false;

// ─── Dates ────────────────────────────────────────────────────────────────────
function startOfDay(d)  { const r = new Date(d); r.setHours(0,0,0,0); return r; }
function startOfWeek(d) { const r = startOfDay(d); r.setDate(r.getDate() - r.getDay()); return r; }
function addDays(d, n)  { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function sameDay(a, b)  { return a.toDateString() === b.toDateString(); }
function fmtTime(d) {
  const h = d.getHours(), m = d.getMinutes();
  return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h >= 12 ? 'pm' : 'am');
}

/* An all-day event starts at midnight in its own calendar's time zone. The Kids and Family
   calendars are set to UTC, and midnight UTC is still the day before here, so for those
   the date has to be read in UTC. */
function allDayDate(iso) {
  const d = new Date(iso);
  return d.getHours() !== 0 && d.getUTCHours() === 0
    ? new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
    : startOfDay(d);
}
function prepare(ev) {
  const start = ev.allDay ? allDayDate(ev.start) : new Date(ev.start);
  return { title: ev.title || '(No title)', allDay: ev.allDay, color: safeColor(ev.color), start, end: new Date(ev.end) };
}
function eventsOn(day) {
  return allEvents.filter(ev => sameDay(ev.start, day))
    .sort((a, b) => (b.allDay - a.allDay) || (a.start - b.start));
}

// ─── Event look ───────────────────────────────────────────────────────────────
function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
function safeColor(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#58a6ff'; }
/* Black or white, whichever has more contrast against the color */
function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.substr(i, 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff';
}
function evHTML(ev, time, extra) {
  return `<div class="ev${ev.allDay ? ' solid' : ''}" style="--c:${ev.color};--on:${textOn(ev.color)};--tint:${ev.color}38;${extra || ''}">`
    + (time ? `<span class="ev-time">${time}</span> ` : '') + `<span>${esc(ev.title)}</span></div>`;
}
function dayListHTML(day) {
  const evs = eventsOn(day);
  return `<div class="agenda-day${sameDay(day, new Date()) ? ' today' : ''}">
    <h3>${sameDay(day, new Date()) ? 'Today, ' : ''}${DAYS[day.getDay()]}, ${MO[day.getMonth()]} ${day.getDate()}</h3>
    ${evs.map(ev => evHTML(ev, ev.allDay ? 'All day' : fmtTime(ev.start))).join('') || '<div class="agenda-none">Nothing planned</div>'}
  </div>`;
}

// ─── Navigation ───────────────────────────────────────────────────────────────
function navigate(d) {
  if (viewMode === 'week') weekOffset += d; else { monthOffset += d; selectedDay = null; }
  render();
}
function goToToday() { weekOffset = 0; monthOffset = 0; selectedDay = null; render(); }
function setView(mode) {
  viewMode = mode;
  document.querySelectorAll('#view-toggle button').forEach(b => b.classList.toggle('active', b.dataset.view === mode));
  render();
}
function tapDay(time) {
  const day = new Date(time);
  if (PHONE.matches) { selectedDay = day; render(); return; }
  $('day-card-list').innerHTML = dayListHTML(day);
  $('day-popup').classList.add('open');
}
function closeDay() { $('day-popup').classList.remove('open'); }

let touch = null;
$('cal-root').addEventListener('touchstart', e => { touch = e.touches[0]; }, { passive: true });
$('cal-root').addEventListener('touchend', e => {
  if (!touch || $('day-popup').classList.contains('open')) return;
  const dx = e.changedTouches[0].clientX - touch.clientX, dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
}, { passive: true });

// ─── Views ────────────────────────────────────────────────────────────────────
function render() {
  if (!loaded) return;
  const week = viewMode === 'week', phone = PHONE.matches;
  $('month-grid').style.display = week ? 'none' : 'flex';
  $('cal-grid').style.display   = week && !phone ? 'flex' : 'none';
  $('agenda').style.display     = phone ? 'block' : 'none';
  if (week) renderWeek(phone); else renderMonth(phone);
}

function renderAgenda(first) {
  $('agenda').innerHTML = Array.from({ length: 7 }, (_, i) => dayListHTML(addDays(first, i))).join('');
  /* This week's list opens at today rather than Sunday */
  const today = $('agenda').querySelector('.today');
  $('agenda').scrollTop = today ? today.offsetTop - $('agenda').offsetTop : 0;
}

function renderMonth(phone) {
  const today = new Date(), first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const month = first.getMonth(), days = new Date(first.getFullYear(), month + 1, 0).getDate();
  $('cal-title').textContent = `${MO[month]} ${first.getFullYear()}`;
  if (phone && !selectedDay) selectedDay = monthOffset === 0 ? startOfDay(today) : first;

  const weeks = Math.ceil((first.getDay() + days) / 7), start = addDays(first, -first.getDay());
  const cells = $('month-cells');
  cells.style.gridTemplateRows = phone ? '' : `repeat(${weeks}, minmax(0, 1fr))`;
  cells.innerHTML = Array.from({ length: weeks * 7 }, (_, i) => {
    const day = addDays(start, i), evs = eventsOn(day);
    const cls = (sameDay(day, today) ? ' today' : '') + (day.getMonth() !== month ? ' other-month' : '')
      + (phone && sameDay(day, selectedDay) ? ' selected' : '');
    return `<div class="month-cell${cls}" onclick="tapDay(${day.getTime()})">
      <div class="mc-head"><span class="mc-num">${day.getDate()}</span><span class="mc-more"></span></div>
      <div class="mc-dots">${[...new Set(evs.map(ev => ev.color))].slice(0, 4).map(c => `<i style="--c:${c}"></i>`).join('')}</div>
      <div class="mc-events wrap">${evs.map(ev => evHTML(ev, ev.allDay ? '' : fmtTime(ev.start))).join('')}</div>
    </div>`;
  }).join('');
  if (phone) renderAgenda(selectedDay); else cells.querySelectorAll('.month-cell').forEach(fitCell);
}

/* Fill each day with as much as fits: two-line titles if there's room, then one-line, then "+2 more" */
function fitCell(cell) {
  const box = cell.querySelector('.mc-events'), over = () => box.scrollHeight > box.clientHeight + 1;
  if (!over()) return;
  box.classList.remove('wrap');
  let hidden = 0;
  while (over() && box.lastElementChild) { box.lastElementChild.remove(); hidden++; }
  if (hidden) cell.querySelector('.mc-more').textContent = `+${hidden} more`;
}

function renderWeek(phone) {
  const today = new Date(), start = addDays(startOfWeek(today), weekOffset * 7), end = addDays(start, 6);
  const short = d => `${MO[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
  $('cal-title').textContent = `${short(start)} – ${start.getMonth() === end.getMonth() ? end.getDate() : short(end)}`;
  if (phone) { renderAgenda(start); return; }

  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  $('day-headers').innerHTML = '<div></div>' + days.map(d =>
    `<div class="day-header${sameDay(d, today) ? ' today' : ''}">${DOW[d.getDay()]} ${d.getDate()}</div>`).join('');
  $('allday-row').innerHTML = '<div class="gutter">All day</div>' + days.map(d =>
    `<div class="allday-cell">${eventsOn(d).filter(ev => ev.allDay).map(ev => evHTML(ev)).join('')}</div>`).join('');
  $('time-grid').innerHTML = '<div>' + Array.from({ length: 24 }, (_, h) =>
      `<div class="hour-label">${h % 12 || 12}${h < 12 ? 'am' : 'pm'}</div>`).join('') + '</div>'
    + days.map(d => `<div class="day-col${sameDay(d, today) ? ' today-col' : ''}">${timedHTML(d)}</div>`).join('');

  positionNowLine();
  $('time-scroll').scrollTop = (weekOffset === 0 ? Math.max(0, today.getHours() - 1) : 8) * PX_PER_HOUR;
}

/* Events at the same time sit side by side instead of on top of each other */
function timedHTML(day) {
  const items = eventsOn(day).filter(ev => !ev.allDay).map(ev => {
    const from = ev.start.getHours() * 60 + ev.start.getMinutes();
    return { ev, from, to: Math.min(1440, from + Math.max(30, (ev.end - ev.start) / 60000)) };
  });
  let group = [], groupEnd = 0;
  const close = () => { const n = Math.max(0, ...group.map(it => it.lane + 1)); group.forEach(it => { it.lanes = n; }); group = []; };
  items.forEach(it => {
    if (it.from >= groupEnd) { close(); groupEnd = 0; }
    it.lane = 0;
    while (group.some(o => o.lane === it.lane && o.to > it.from)) it.lane++;
    group.push(it);
    groupEnd = Math.max(groupEnd, it.to);
  });
  close();
  return items.map(it => evHTML(it.ev, fmtTime(it.ev.start),
    `top:${it.from / 60 * PX_PER_HOUR}px;height:${(it.to - it.from) / 60 * PX_PER_HOUR - 1}px;`
    + `left:${it.lane / it.lanes * 100}%;width:${100 / it.lanes}%`)).join('');
}

function positionNowLine() {
  const now = new Date(), line = $('now-line');
  line.style.display = weekOffset === 0 ? 'block' : 'none';
  line.style.top   = `${(now.getHours() * 60 + now.getMinutes()) / 60 * PX_PER_HOUR}px`;
  line.style.left  = `calc(64px + (100% - 64px) * ${now.getDay()} / 7)`;
  line.style.width = 'calc((100% - 64px) / 7)';
}

function buildLegend() {
  $('cal-legend').innerHTML = calMeta.filter(c => c.accessible !== false).map(c =>
    `<div class="legend-item"><span class="legend-dot" style="background:${safeColor(c.color)}"></span>${esc(String(c.name).split('@')[0].replace(/ in United States$/, ''))}</div>`).join('');
}

// ─── The calendar link ────────────────────────────────────────────────────────
/* Anyone with this link can read the calendars, and this file is public, so the link
   isn't written here. The sheets-proxy worker keeps it and gives it only to devices with
   the family PIN. A device that already has a working link shares it with the rest. */
const LINK_API = 'https://sheets-proxy.brandonhorn.workers.dev/calendar-link?pin=' + encodeURIComponent(window.familyPin);
const LINK_KEY = 'calendarScriptUrl';

/* undefined: couldn't ask. null: nobody has shared one yet. */
async function readSharedLink() {
  try { const r = await fetch(LINK_API); return r.ok ? (await r.json()).url : undefined; }
  catch { return undefined; }
}
function shareLink(url) {
  return fetch(LINK_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) }).catch(() => {});
}
async function readCalendar(link) {
  const now = new Date();
  const res = await fetch(`${link}?timeMin=${encodeURIComponent(addDays(now, -30).toISOString())}&timeMax=${encodeURIComponent(addDays(now, 90).toISOString())}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

async function loadCalendar(typed) {
  if (!loaded) showMessage('<div class="spinner"></div><p>Loading calendar…</p>');
  const shared = await readSharedLink();
  const links = [...new Set([typed, shared, localStorage.getItem(LINK_KEY)].filter(Boolean))];
  let error = null;
  for (const link of links) {
    try {
      const data = await readCalendar(link);
      localStorage.setItem(LINK_KEY, link);
      if (shared !== undefined && shared !== link) shareLink(link);
      allEvents = (data.events || []).map(prepare);
      calMeta = data.calendars || [];
      loaded = true;
      showMessage(''); buildLegend(); render();
      return;
    } catch (e) { error = e; }
  }
  if (loaded) return;   // a refresh failed: keep showing what we have
  showMessage((error
    ? `<p>⚠️ <strong>Couldn’t load the calendar</strong><br>${esc(error.message)}</p><button class="tb-btn active" onclick="loadCalendar()">Try again</button>`
    : `<p>📅 <strong>Almost there</strong><br>Open the Calendar page once on a screen where it already works, then try again here.</p><button class="tb-btn active" onclick="loadCalendar()">Try again</button>`)
    + `<details><summary>Enter the calendar link by hand</summary><div id="setup-form">
        <input id="url-input" type="url" aria-label="Calendar link" placeholder="https://script.google.com/macros/s/…/exec">
        <div id="form-error" role="alert"></div>
        <button class="tb-btn" onclick="saveLink()">Save</button></div></details>`);
}
function saveLink() {
  const link = $('url-input').value.trim();
  if (!/^https:\/\/script\.google\.com\/[\w\-.\/]+\/exec$/.test(link)) {
    $('form-error').textContent = 'That doesn’t look right. It should start with https://script.google.com and end with /exec.';
    return;
  }
  loadCalendar(link);
}
function showMessage(html) {
  $('cal-message').innerHTML = html;
  $('cal-message').style.display = html ? 'flex' : 'none';
  $('cal-body').style.display = html ? 'none' : 'flex';
}

// ─── Start ────────────────────────────────────────────────────────────────────
/* Stop just above the menu so it never covers the last week */
function fitAboveNav() {
  const nav = document.querySelector('.nav-container').getBoundingClientRect();
  $('cal-root').style.bottom = (window.innerHeight - nav.top + (PHONE.matches ? 0 : 10)) + 'px';
}
document.addEventListener('DOMContentLoaded', () => { fitAboveNav(); render(); });
window.addEventListener('resize', () => { fitAboveNav(); render(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDay(); });

loadCalendar();
setInterval(loadCalendar, 15 * 60 * 1000);
setInterval(positionNowLine, 60 * 1000);
</script>
