---
layout: default
title: Play
permalink: /play/
---
<style>
.play{--red:#E3000B;--blue:#0A6CC2;--green:#1F9D55;--yellow:#FFD500;--ink:rgba(16,12,36,.8);--line:rgba(255,255,255,.2);
  color:#fff;font-family:"Trebuchet MS","Avenir Next",system-ui,sans-serif;padding:18px 28px 120px;
  max-height:calc(100vh - 96px);overflow-y:auto} /* adjust 96px to your nav height */
.play *{box-sizing:border-box}
.sub{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.sub button{flex:1 1 200px;min-height:84px;display:flex;align-items:center;justify-content:center;gap:12px;
  font-family:inherit;font-weight:800;font-size:26px;color:#fff;background:var(--ink);border:3px solid var(--c);
  border-radius:18px;cursor:pointer;backdrop-filter:blur(8px)}
.sub button .e{font-size:38px}
.sub button.on{background:var(--c);color:#111}
.sub button.surprise{background:var(--yellow);color:#111;border-color:var(--yellow)}
.filters{background:var(--ink);border:1px solid var(--line);border-radius:16px;padding:10px 16px;margin-bottom:14px;backdrop-filter:blur(8px)}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}
.row b{min-width:110px;font-size:18px;opacity:.85}
.chip{min-height:44px;padding:0 16px;border-radius:22px;border:2px solid var(--line);background:transparent;color:#fff;font-family:inherit;font-size:18px;cursor:pointer}
.chip.on{background:var(--c);border-color:var(--c);color:#111;font-weight:700}
.bar{display:flex;align-items:center;gap:20px;margin-bottom:14px}
.pickbtn{min-height:72px;padding:0 36px;font-family:inherit;font-size:28px;font-weight:800;border:0;border-radius:36px;
  background:var(--yellow);color:#111;cursor:pointer;box-shadow:0 6px 0 #b39600}
.pickbtn:active{transform:translateY(4px);box-shadow:0 2px 0 #b39600}
.count{font-size:20px;text-shadow:0 1px 4px #000}
.msg{background:var(--ink);padding:24px;border-radius:16px;font-size:22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.tile{background:#fff;color:#111;border-radius:14px;overflow:hidden;cursor:pointer;border:4px solid transparent;
  display:flex;flex-direction:column;padding:0;text-align:left;font-family:inherit}
.tile .thumb{aspect-ratio:4/3;display:grid;place-items:center;background:#fff}
.thumb img{width:100%;height:100%;object-fit:contain}
.ph{font-size:64px}
.tile .t{padding:8px 10px;font-weight:700;font-size:16px;line-height:1.2;background:#eee9ff;flex:1}
.tile.hot{border-color:var(--yellow);transform:scale(1.05);box-shadow:0 0 0 4px var(--yellow);position:relative;z-index:2}
.modal{position:fixed;inset:0;background:rgba(0,0,0,.84);display:none;place-items:center;z-index:9999;padding:24px}
.modal.open{display:grid}
.card{background:#1b1538;border-radius:24px;max-width:1500px;width:100%;max-height:92vh;overflow:auto;
  display:grid;grid-template-columns:1.3fr 1fr;position:relative;color:#fff}
.pic{background:#fff;min-height:420px;display:grid;place-items:center;color:#111}
.pic img{max-width:100%;max-height:80vh;object-fit:contain}
.pic .ph{font-size:160px}
.info{padding:32px}
.info h2{font-size:38px;line-height:1.1;margin:0 0 6px}
.info .sub2{font-size:20px;opacity:.8;margin:0 0 16px}
.info .desc{font-size:22px;line-height:1.4;margin:0 0 16px}
.facts{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;font-size:22px;margin:0 0 20px}
.facts dt{opacity:.7}.facts dd{margin:0;font-weight:700}
.links,.acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:14px}
.links a,.acts button{min-height:56px;padding:0 22px;display:inline-flex;align-items:center;border-radius:28px;font-family:inherit;
  font-size:20px;font-weight:700;text-decoration:none;border:2px solid var(--line);color:#fff;background:transparent;cursor:pointer}
.acts .go{background:var(--yellow);color:#111;border-color:var(--yellow)}
.x{position:absolute;top:12px;right:12px;width:64px;height:64px;border-radius:50%;border:0;font-size:30px;cursor:pointer;background:#fff;color:#111;z-index:3}
@media(max-width:800px){.card{grid-template-columns:1fr}.sub button{font-size:20px;min-height:64px}}
@media(prefers-reduced-motion:no-preference){.tile{transition:transform .08s}}
</style>
 
<div class="play">
  <nav class="sub" id="sub" aria-label="Play menu"></nav>
  <div class="filters" id="filters"></div>
  <div class="bar"><button class="pickbtn" id="rand">🎲 Pick one for me</button><span class="count" id="count"></span></div>
  <div id="body"></div>
</div>
<div class="modal" id="modal" role="dialog" aria-modal="true">
  <div class="card">
    <button class="x" id="mx" aria-label="Close">✕</button>
    <div class="pic" id="mpic"></div>
    <div class="info">
      <h2 id="mt"></h2><p class="sub2" id="ms"></p><p class="desc" id="md"></p>
      <dl class="facts" id="mf"></dl>
      <div class="links" id="ml"></div>
      <div class="acts" id="ma"></div>
    </div>
  </div>
</div>
<script>
  const BASE = "{{ site.baseurl }}";
  const LEGO_CSV = "{{ site.play_lego_csv }}";   // optional: published-to-web CSV URL of the "Lego Sets" tab
  const GAMES_CSV = "{{ site.play_games_csv }}"; // board game sheet CSV URL (see columns in the notes)
</script>
{% raw %}
<script>
const SHEET = "1NYgQiZ-EqF4Y1SFFslhBgDi5oXuv8ZWCXJBSPM5zGgE";
const LEGO_URL = LEGO_CSV || `https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&sheet=Lego%20Sets`;
const $ = s => document.querySelector(s);
const h = (t, a = {}, ...k) => {
  const e = document.createElement(t);
  for (const [x, v] of Object.entries(a)) {
    if (x === "class") e.className = v;
    else if (x.startsWith("on")) e[x] = v;
    else e.setAttribute(x, v);
  }
  k.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
};
const choice = a => a[Math.floor(Math.random() * a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* ---------- CSV ---------- */
function parseCSV(t) {
  const rows = []; let r = [], c = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { r.push(c); c = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; r.push(c); rows.push(r); r = []; c = ""; }
    else c += ch;
  }
  if (c || r.length) { r.push(c); rows.push(r); }
  return rows;
}
async function loadRows(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status);
  const rows = parseCSV(await res.text());
  const head = rows.shift().map(x => x.trim().toLowerCase());
  return rows.filter(r => r.some(x => x.trim())).map(r => {
    const o = {}; head.forEach((k, i) => o[k] = (r[i] || "").trim()); return o;
  });
}
/* ---------- LEGO ---------- */
function legoTheme(name, num) {
  const n = name.toLowerCase();
  if (/monster jam/.test(n)) return "Monster Jam";
  if (/star wars/.test(n)) return "Star Wars";
  if (/hogwarts|harry/.test(n)) return "Harry Potter";
  if (/space|switch fighter|mining/.test(n)) return "Space";
  if (/fire|police|rescue|airshow|stunt|passenger train|horse|cement|off-road|command/.test(n)) return "City";
  if (/^42\d{3}$/.test(num) || /technic|buggy|mindstorms|excavator/.test(n)) return "Technic";
  if (/\d[ -]in[ -]\d/.test(n)) return "Creator";
  return "Other";
}
function legoReady(notes, override) {
  if (override) return /^y/i.test(override);
  const n = notes.toLowerCase();
  if (/still missing|missing minifig|did not function|complete except|complete-ish|complete\?|mostly/.test(n)) return false;
  return /complete|^100%|^99%|seems complete/.test(n);
}
function legoItems(rows) {
  const map = {};
  rows.forEach(o => {
    const name = o["set description"]; if (!name) return;
    let num = (o["set number"] || "").replace(/\D/g, "");
    if (/^isbn/i.test(o["set number"])) num = "";
    const m = (o["brickset link"] || "").match(/\/sets\/(\d+)-1\//);
    if (!num && m) num = m[1];
    const key = num || name;
    const ready = legoReady(o["notes"] || "", o["kid ready"]);
    if (map[key]) { map[key].copies++; map[key].f.ready = (map[key].f.ready === "1" || ready) ? "1" : "0"; return; }
    const pieces = parseInt(o["total parts"]) || 0;
    const pf = o["power functions"] || o["parts"] || "";
    map[key] = {
      id: key, title: name, emoji: "🧱", copies: 1,
      sub: num ? "Set " + num : "",
      thumbs: num ? [`https://images.brickset.com/sets/small/${num}-1.jpg`, `https://cdn.rebrickable.com/media/sets/${num}-1.jpg`] : [],
      imgs: num ? [`https://images.brickset.com/sets/images/${num}-1.jpg`, `https://cdn.rebrickable.com/media/sets/${num}-1.jpg`] : [],
      facts: [["Pieces", pieces || "?"], ["Ages", o["ages"] && o["ages"] !== "NA" ? o["ages"] : "?"], ["Released", o["released"] || "?"],
              pf && !/^(no|na)$/i.test(pf) && pf.length < 60 ? ["Motors", pf] : null],
      links: [o["brickset link"] ? ["Brickset page", o["brickset link"]] : null,
              num ? ["Build instructions", `https://www.lego.com/en-us/service/buildinginstructions/${num}`] : null],
      f: { ready: ready ? "1" : "0", size: pieces < 100 ? "Quick" : pieces < 400 ? "Medium" : "Big", theme: legoTheme(name, num) }
    };
  });
  return Object.values(map).map(it => { if (it.copies > 1) it.facts.push(["Copies", it.copies]); return it; });
}
/* ---------- Board games (columns: name, min players, max players, play time, min age, type, photo, link, notes) ---------- */
function gameItems(rows) {
  return rows.filter(o => o.name || o.title).map(o => {
    const name = o.name || o.title;
    const mn = parseInt(o["min players"]) || 1, mx = parseInt(o["max players"]) || mn;
    const time = parseInt(o["play time"] || o.time) || 0;
    const age = o["min age"] || o.age || "";
    const photo = o.photo || o.image || "";
    return {
      id: name, title: name, emoji: "🎲", sub: o.type || "",
      desc: o.notes || "",
      thumbs: photo ? [photo] : [], imgs: photo ? [photo] : [],
      facts: [["Players", mn === mx ? mn : `${mn}–${mx}`], time ? ["Play time", time + " min"] : null, age ? ["Ages", age + "+"] : null],
      links: [o.link || o["how to play"] ? ["How to play", o.link || o["how to play"]] : null],
      f: { players: Array.from({ length: mx - mn + 1 }, (_, i) => mn + i),
           time: !time ? "" : time <= 30 ? "Quick" : time <= 60 ? "Medium" : "Long", type: o.type || "" }
    };
  });
}
/* ---------- Outdoors (edit freely) ---------- */
const OUT = [
  ["Hoops on the court", "🏀", "Court", "Shoot around, play HORSE, or go one-on-one."],
  ["Ball games", "⚽", "Court", "Soccer, baseball, football… grab a ball from the sports gear."],
  ["Bike ride", "🚲", "Wheels", "Helmet on, then ride."],
  ["Scooter laps", "🛴", "Wheels", "Race a friend or invent a course."],
  ["Trampoline challenge", "🤸", "Jump", "Invent a trick, then land it three times in a row."],
  ["Yard work for Space Bucks", "🌿", "Yard", "Ask a grown-up which jobs pay Space Bucks.", ["Open chores", BASE + "/chores"]],
  ["Obstacle course", "🏁", "Games", "Build one from cones, bikes, and whatever you find. Time each other."],
  ["Scavenger hunt", "🔎", "Games", "Find ten things in the yard: something round, something green, something old."]
].map(([title, emoji, kind, desc, link]) => ({ id: title, title, emoji, sub: kind, desc, thumbs: [], imgs: [], facts: [], links: [link || null], f: { kind } }));
/* ---------- Categories ---------- */
const uniq = (items, k) => [...new Set(items.map(i => i.f[k]).filter(Boolean))].sort().map(v => [v, v]);
const CATS = {
  lego:  { label: "LEGO", emoji: "🧱", color: "var(--red)", items: null,
           load: async () => legoItems(await loadRows(LEGO_URL)),
           filters: it => [
             { key: "ready", label: "Show", opts: [["1", "Complete sets"], ["0", "All sets"]], def: "1", noAny: true },
             { key: "size", label: "Build size", opts: [["Quick", "Quick (under 100 pieces)"], ["Medium", "Medium"], ["Big", "Big project (400+)"]] },
             { key: "theme", label: "Theme", opts: uniq(it, "theme") }] },
  games: { label: "Board games", emoji: "🎲", color: "var(--blue)", items: null,
           load: async () => GAMES_CSV ? gameItems(await loadRows(GAMES_CSV)) : [],
           empty: "No board games yet. Add your game sheet's CSV link as play_games_csv in _config.yml.",
           filters: it => [
             { key: "players", label: "Players", opts: [["2", "2"], ["3", "3"], ["4", "4"], ["5", "5 or more"]] },
             { key: "time", label: "Time", opts: [["Quick", "Quick (30 min or less)"], ["Medium", "Medium"], ["Long", "Long (over an hour)"]] },
             { key: "type", label: "Kind", opts: uniq(it, "type") }] },
  out:   { label: "Outdoors", emoji: "🌳", color: "var(--green)", items: OUT, load: async () => OUT,
           filters: it => [{ key: "kind", label: "Kind", opts: uniq(it, "kind") }] }
};
const state = { cat: "lego", sel: {}, last: null, loaded: null };
Object.keys(CATS).forEach(c => state.sel[c] = {});
/* ---------- Rendering ---------- */
function mkImg(srcs, emoji, cls) {
  const box = h("div", { class: cls }); let i = 0;
  const fallback = () => { box.textContent = ""; box.append(h("span", { class: "ph" }, emoji)); };
  if (!srcs.length) { fallback(); return box; }
  const im = h("img", { src: srcs[0], loading: "lazy", alt: "" });
  im.onerror = () => { i++; i < srcs.length ? im.src = srcs[i] : fallback(); };
  box.append(im); return box;
}
function matches(c, it) {
  return CATS[c].filters(CATS[c].items).every(fl => {
    const s = state.sel[c][fl.key] ?? fl.def ?? ""; if (!s) return true;
    if (fl.key === "ready") return s !== "1" || it.f.ready === "1";
    const v = it.f[fl.key];
    return Array.isArray(v) ? v.includes(Number(s)) : v === s;
  });
}
const visible = c => (CATS[c].items || []).filter(it => matches(c, it));
function renderSub() {
  const nav = $("#sub"); nav.textContent = "";
  nav.append(h("button", { class: "surprise", onclick: surprise }, h("span", { class: "e" }, "🎁"), "Surprise me"));
  Object.entries(CATS).forEach(([id, c]) =>
    nav.append(h("button", { class: id === state.cat ? "on" : "", style: `--c:${c.color}`, onclick: () => show(id) },
      h("span", { class: "e" }, c.emoji), c.label)));
}
function renderFilters() {
  const c = CATS[state.cat], box = $("#filters"); box.textContent = "";
  if (!c.items) return;
  c.filters(c.items).filter(fl => fl.opts.length > 1 || fl.noAny).forEach(fl => {
    const cur = state.sel[state.cat][fl.key] ?? fl.def ?? "";
    const opts = fl.noAny ? fl.opts : [["", "Any"], ...fl.opts];
    box.append(h("div", { class: "row", style: `--c:${c.color}` }, h("b", {}, fl.label),
      opts.map(([v, l]) => h("button", { class: "chip" + (v === cur ? " on" : ""),
        onclick: () => { state.sel[state.cat][fl.key] = v; renderFilters(); renderGrid(); } }, l))));
  });
}
function renderGrid() {
  const c = CATS[state.cat], body = $("#body"); body.textContent = "";
  if (!c.items) { body.append(h("div", { class: "msg" }, "Loading…")); $("#count").textContent = ""; return; }
  if (c.error) { body.append(h("div", { class: "msg" }, c.error)); $("#count").textContent = ""; return; }
  if (!c.items.length) { body.append(h("div", { class: "msg" }, c.empty || "Nothing here yet.")); $("#count").textContent = ""; return; }
  const list = visible(state.cat);
  $("#count").textContent = `${list.length} of ${c.items.length}`;
  if (!list.length) { body.append(h("div", { class: "msg" }, "Nothing matches. Try loosening a filter.")); return; }
  const grid = h("div", { class: "grid" });
  list.forEach(it => {
    const t = h("button", { class: "tile", onclick: () => openModal(it) }, mkImg(it.thumbs, it.emoji, "thumb"), h("div", { class: "t" }, it.title));
    it.el = t; grid.append(t);
  });
  body.append(grid);
}
function show(id) {
  state.cat = id; history.replaceState(null, "", "#" + id);
  renderSub(); renderFilters(); renderGrid();
}
/* ---------- Detail card ---------- */
function openModal(it, pickCat) {
  $("#mpic").replaceWith(Object.assign(mkImg(it.imgs, it.emoji, "pic"), { id: "mpic" }));
  $("#mt").textContent = it.title; $("#ms").textContent = it.sub || ""; $("#md").textContent = it.desc || "";
  const f = $("#mf"); f.textContent = "";
  it.facts.filter(Boolean).forEach(([k, v]) => f.append(h("dt", {}, k), h("dd", {}, String(v))));
  const l = $("#ml"); l.textContent = "";
  it.links.filter(Boolean).forEach(([k, u]) => l.append(h("a", { href: u, target: u.startsWith("http") ? "_blank" : "_self", rel: "noopener" }, k)));
  const a = $("#ma"); a.textContent = "";
  if (pickCat) {
    a.append(h("button", { class: "go", onclick: closeModal }, "Let's do it!"),
             h("button", { onclick: () => { closeModal(); pick(pickCat); } }, "🎲 Pick again"));
  }
  $("#modal").classList.add("open");
}
function closeModal() { $("#modal").classList.remove("open"); }
$("#mx").onclick = closeModal;
$("#modal").onclick = e => { if (e.target.id === "modal") closeModal(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
/* ---------- Random pick ---------- */
async function pick(cat) {
  const c = CATS[cat]; if (!c.items) return;
  const list = visible(cat);
  if (!list.length) { $("#count").textContent = "Nothing matches. Try loosening a filter."; return; }
  let it = choice(list.length > 1 ? list.filter(x => x.id !== state.last) : list);
  state.last = it.id;
  if (cat === state.cat && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let prev = null;
    for (let i = 0; i < 14; i++) {
      const t = i === 13 ? it : choice(list);
      prev && prev.el && prev.el.classList.remove("hot");
      if (t.el) { t.el.classList.add("hot"); t.el.scrollIntoView({ block: "nearest" }); }
      prev = t; await sleep(60 + i * 16);
    }
    await sleep(350); prev.el && prev.el.classList.remove("hot");
  }
  openModal(it, cat);
}
async function surprise() {
  await state.loaded;
  const cats = Object.keys(CATS).filter(c => visible(c).length);
  if (!cats.length) return;
  const c = choice(cats); show(c); await pick(c);
}
$("#rand").onclick = () => pick(state.cat);
/* ---------- Boot ---------- */
state.loaded = Promise.all(Object.entries(CATS).map(async ([id, c]) => {
  try { c.items = await c.load(); }
  catch (e) { c.items = []; c.error = "Couldn't load this list. Check that the sheet is shared or published to the web."; }
  if (state.cat === id) show(id);
}));
const start = location.hash.slice(1); show(CATS[start] ? start : "lego");
</script>
{% endraw %}
 