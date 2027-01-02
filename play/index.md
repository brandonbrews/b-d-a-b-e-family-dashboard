---
layout: default
title: Play
permalink: /play/
---
<style>
.play{--red:#E3000B;--blue:#0A6CC2;--green:#1F9D55;--yellow:#FFD500;--ink:rgba(16,12,36,.8);--line:rgba(255,255,255,.2);
  color:#fff;font-family:"Trebuchet MS","Avenir Next",system-ui,sans-serif;padding:18px 28px 120px;
  max-height:calc(100vh - 96px);overflow-y:auto} /* adjust 96px to your nav height */
.modal{--yellow:#FFD500;--line:rgba(255,255,255,.2)} /* the detail card sits outside .play */
.play *{box-sizing:border-box}
.sub{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.sub button{flex:1 1 170px;min-height:84px;display:flex;align-items:center;justify-content:center;gap:12px;
  font-family:inherit;font-weight:800;font-size:24px;color:#fff;background:var(--ink);border:3px solid var(--c);
  border-radius:18px;cursor:pointer;backdrop-filter:blur(8px)}
.sub button .e{font-size:34px}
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
.tile .thumb{position:relative;width:100%;aspect-ratio:4/3;display:grid;place-items:center;background:#fff}
.thumb img{width:100%;height:100%;object-fit:contain}
.tile .thumb img{position:absolute;inset:0}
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
.acts .go,.links a.go{background:var(--yellow);color:#111;border-color:var(--yellow)}
.x{position:absolute;top:12px;right:12px;width:64px;height:64px;border-radius:50%;border:0;font-size:30px;cursor:pointer;background:#fff;color:#111;z-index:3}
@media(max-width:800px){.card{grid-template-columns:1fr}.sub button{font-size:20px;min-height:64px}}
@media(max-width:1600px){.sub button{flex-basis:calc(25% - 14px)}} /* two even rows of four */
@media(max-width:700px){.sub{gap:10px}.sub button{flex-basis:calc(50% - 10px);font-size:17px;min-height:54px;gap:8px}.sub button .e{font-size:26px}}
@media(prefers-reduced-motion:no-preference){.tile{transition:transform .08s}}
.home{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}
@media(max-width:700px){.home{grid-template-columns:1fr}}
.hcard{background:var(--ink);border:3px solid var(--c);border-radius:22px;padding:18px;color:#fff;text-align:left;cursor:pointer;
  font-family:inherit;backdrop-filter:blur(8px);display:flex;flex-direction:column;gap:12px;min-height:340px}
.hcard.wide{grid-column:1/-1;min-height:0}
.hcard.wide .mos{grid-template-columns:repeat(8,1fr)}
@media(max-width:1000px){.hcard.wide .mos{grid-template-columns:repeat(4,1fr)}}
.hcard:active{background:var(--c);color:#111}
.hcard h3{margin:0;font-size:34px;display:flex;align-items:center;gap:12px}
.hcard .n{margin-left:auto;font-size:20px;font-weight:600;opacity:.85}
.mos{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.mc{display:flex;flex-direction:column;gap:8px;min-width:0}
.mc span{font-size:19px;line-height:1.2;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mos .m{background:#fff;color:#111;border-radius:12px;aspect-ratio:5/4;display:grid;place-items:center;overflow:hidden}
.mos .m:has(.ph){background:color-mix(in srgb,var(--c) 28%,#fff)}
.mos .m img{width:100%;height:100%;object-fit:contain}
.mos .ph{font-size:96px}
.hcard p{margin:0;font-size:20px;line-height:1.35;opacity:.9}
</style>

<div class="play">
  <nav class="sub" id="sub" aria-label="Play menu"></nav>
  <div class="filters" id="filters"></div>
  <div class="bar" id="bar"><button class="pickbtn" id="rand">🎲 Pick one for me</button><span class="count" id="count"></span></div>
  <div id="body"></div>
  <div id="credit" style="margin-top:18px"></div>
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
  const GAMES_CSV = "{{ site.play_games_csv }}"; // optional override; default is /assets/data/board-games.csv
  const GAMES_PHOTO_FOLDER = "{{ site.play_games_photo_folder }}"; // optional Cloudinary folder of box photos named by game slug
  const CLOUD = "{{ site.cloudinary_cloud }}";
  const ARCADE = "{{ site.play_arcade_url }}"; // the family's own web games; leave blank to hide "Our games"
</script>
{% raw %}
<script>
const SHEET = "1NYgQiZ-EqF4Y1SFFslhBgDi5oXuv8ZWCXJBSPM5zGgE";
const LEGO_URL = LEGO_CSV || `https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&sheet=Lego%20Sets`;

const GAMES_URL = GAMES_CSV || BASE + "/assets/data/board-games.csv";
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

/* ---------- Board games (data: assets/data/board-games.csv) ---------- */
const KIND_EMOJI = { "Co-op": "🤝", "Playing cards": "🃏", "Stacking & dexterity": "🏗️", "Puzzles & logic": "🧩", "Learning games": "🧠",
  "Classics & little kids": "🎲", "Fast & silly": "🤪", "Strategy & building": "♟️", "Circuits & electronics": "💡", "Robots & coding": "🤖", "Building": "🔧", "Science & making": "🧪" };
const STEM = "STEM: "; // rows whose type starts with this go in the STEM kits section
let gamesReq;           // board games and STEM kits share one file, loaded once
const gameRows = stem => (gamesReq ||= loadRows(GAMES_URL)).then(rows => rows
  .filter(o => (o.type || "").startsWith(STEM) === stem)
  .map(o => stem ? { ...o, type: o.type.slice(STEM.length) } : o));
const slug = x => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* ---------- Drawn hands for standard-deck games (no box art) ---------- */
/* Start of the game's slug -> cards, as rank + suit (s, h, d, c). Unlisted games get DEFAULT_HAND. */
const DEFAULT_HAND = "As Kh Qc Jd";
const HANDS = {
  "cribbage": "5h 5c 5d Js", "poker": "10h Jh Qh Kh Ah", "gin-rummy": "7d 8d 9d 10d", "german-whist": "Ac Kd Qs Jh",
  "gops": "Ad 2d 3d 4d 5d", "spit": "5s 6h 7c 8d", "speed": "9c 8h 7s 6d", "cuttle": "8c Jd Qh Ks",
  "hearts": "2h 7h Kh Qs", "spades": "Js Qs Ks As", "crazy-eights": "8s 8h 8c 8d", "golf": "Kc Kh 2s 2d",
  "rummy-500": "9s 10s Js Qs", "royal-casino": "Ah 2s 10d", "trash": "Ac 2h 3s 4d 5c", "palace": "2h 10s 2c 10d",
  "egyptian-rat-screw": "Jc Qd Ks Ah"
};
const SUIT = { // drawn as shapes so they don't depend on the Pi's fonts; each fits a 100x100 box
  h: "M50 92C20 66 6 50 6 31 6 16 17 7 29 7c9 0 17 5 21 14C54 12 62 7 71 7c12 0 23 9 23 24 0 19-14 35-44 61z",
  d: "M50 4 86 50 50 96 14 50z",
  s: "M50 5C62 24 93 38 93 60c0 13-9 21-20 21-8 0-14-4-18-10 1 10 5 18 11 24H34c6-6 10-14 11-24-4 6-10 10-18 10C16 81 7 73 7 60 7 38 38 24 50 5z",
  c: "M50 5a21 21 0 0 1 17 33 21 21 0 1 1-12 34c1 9 5 17 11 23H34c6-6 10-14 11-23A21 21 0 1 1 33 38 21 21 0 0 1 50 5z"
};
function cardArt(name) {
  const key = Object.keys(HANDS).find(k => slug(name).startsWith(k));
  const hand = (key ? HANDS[key] : DEFAULT_HAND).split(" ");
  const cards = hand.map((c, i) => {
    const r = c.slice(0, -1), u = c.slice(-1), col = u === "h" || u === "d" ? "#C8102E" : "#1B1B1F";
    const pip = (x, y, z) => `<path transform="translate(${x} ${y}) scale(${z})" fill="${col}" d="${SUIT[u]}"/>`;
    return `<g transform="rotate(${(i - (hand.length - 1) / 2) * Math.min(12, 38 / (hand.length - 1))} 200 420)"><rect x="133" y="52" width="134" height="190" rx="12" fill="#fff" stroke="#8b8b99" stroke-width="2"/>`
      + `<text x="157" y="88" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${r === "10" ? 30 : 36}"${r === "10" ? ' textLength="32"' : ""} fill="${col}">${r}</text>`
      + pip(145, 95, .24) + pip(168, 122, .74) + `</g>`;
  }).join("");
  return "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="1200" height="900"><rect width="400" height="300" fill="#1E6B47"/>${cards}</svg>`);
}
const local = u => u.startsWith("/") ? BASE + u : u; // pictures stored in this repo
function gameItems(rows) {
  return rows.filter(o => o.name).map(o => {
    const mn = parseInt(o["min players"]) || 1, mx = parseInt(o["max players"]) || mn;
    const who = (o.who || "").split("|").filter(Boolean), m = parseInt(o.minutes) || 0;
    const cld = GAMES_PHOTO_FOLDER && CLOUD ? `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,c_fit,w_W/${GAMES_PHOTO_FOLDER}/${slug(o.name)}` : "";
    const art = o.type === "Playing cards" ? [cardArt(o.name)] : [];
    return {
      id: o.name, title: o.name, emoji: KIND_EMOJI[o.type] || "🎲", sub: o.detail || o.type, desc: o.notes || "",
      thumbs: o.thumb ? [local(o.thumb)] : o.photo ? [local(o.photo)] : cld ? [cld.replace("w_W", "w_500"), ...art] : art,
      imgs: o.photo ? [local(o.photo)] : cld ? [cld.replace("w_W", "w_1400"), ...art] : art,
      facts: [["Players", o.players || (mn === mx ? mn : `${mn}–${mx}`)], o["play time"] ? ["Play time", o["play time"]] : null,
              o.age ? ["Ages", o.age] : null, who.length ? ["Good for", who.map(w => w === "Family" ? "Whole family" : w).join(", ")] : null,
              o.needs ? ["You'll need", o.needs] : null],
      links: [o.link ? ["How to play", o.link] : null],
      f: { who, players: Array.from({ length: mx - mn + 1 }, (_, i) => mn + i), time: !m ? "" : m <= 30 ? "Quick" : m <= 60 ? "Medium" : "Long", type: o.type }
    };
  });
}

/* ---------- Outdoors (edit freely) ---------- */
const mkAct = a => a.map(([title, emoji, kind, desc, link]) => ({ id: title, title, emoji, sub: kind, desc, thumbs: [], imgs: [], facts: [], links: [link || null], f: { kind } }));
const OUT = mkAct([
  ["Hoops on the court", "🏀", "Court", "Shoot around, play HORSE, or go one-on-one."],
  ["Ball games", "⚽", "Court", "Soccer, baseball, football… grab a ball from the sports gear."],
  ["Bike ride", "🚲", "Wheels", "Helmet on, then ride."],
  ["Scooter laps", "🛴", "Wheels", "Race a friend or invent a course."],
  ["Trampoline challenge", "🤸", "Jump", "Invent a trick, then land it three times in a row."],
  ["Yard work for Space Bucks", "🌿", "Yard", "Ask a grown-up which jobs pay Space Bucks.", ["Open chores", BASE + "/chores"]],
  ["Obstacle course", "🏁", "Games", "Build one from cones, bikes, and whatever you find. Time each other."],
  ["Scavenger hunt", "🔎", "Games", "Find ten things in the yard: something round, something green, something old."]
]);
const IN = mkAct([
  ["Draw something", "✏️", "Create", "Pick an animal, a place, or a made-up monster and draw it."],
  ["Paint a picture", "🎨", "Create", "Set up with a grown-up, then paint whatever you like."],
  ["Make a comic strip", "💬", "Create", "Four boxes: a start, a problem, a surprise, and an ending."],
  ["Fold paper airplanes", "🛩️", "Create", "Make three different planes and test which one flies farthest."],
  ["Write or tell a story", "📝", "Create", "Start with: One day, something strange appeared…"],
  ["Make up a song", "🎵", "Create", "Write a silly song about your day."],
  ["Read a book", "📚", "Listen & read", "Pick one from the 40-book challenge or any book you love.", ["Open Reading", BASE + "/reading/"]],
  ["Listen to a Yoto story", "🎧", "Listen & read", "Pop in a Yoto card, get comfy, and listen."],
  ["Listen to a podcast", "🎙️", "Listen & read", "Pick a kids' podcast and draw while you listen."],
  ["Build with LEGO", "🧱", "Build", "Pick a set and build it.", ["Choose a LEGO set", "#lego"]],
  ["Build a blanket fort", "🏰", "Build", "Blankets, pillows, and a flashlight."],
  ["Cook or bake something", "🧁", "Build", "Pick an easy recipe and make it with a grown-up."],
  ["Try a science experiment", "🔬", "Build", "Ask a grown-up to help you find a safe one."],
  ["Play a board game", "🎲", "Play together", "Gather the family and pick a game.", ["Choose a board game", "#games"]],
  ["Dance party", "💃", "Move", "Make a three-song playlist and dance."],
  ["Indoor scavenger hunt", "🔎", "Move", "Find something red, something soft, and something older than you."]
]);

/* ---------- Our games (read live from the family-games site, so new ones show up by themselves) ---------- */
function arcadeItem(title, emoji, about, url, by) {
  return { id: url, title, emoji, sub: by ? "Made by " + by : "From our arcade", desc: about, thumbs: [], imgs: [], facts: [], play: true,
    links: [["▶ Play", url]], f: { by: by ? by.split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean) : [] } };
}
async function arcadeItems() {
  const get = async path => { const r = await fetch(new URL(path, ARCADE), { cache: "no-cache" }); if (!r.ok) throw new Error(r.status); return r; };
  const text = (card, s) => (card.querySelector(s)?.textContent || "").trim();
  const lists = await Promise.allSettled([
    get("kid-games/games.json").then(r => r.json()).then(l => l.map(g =>
      arcadeItem(g.title, g.emoji, g.about, new URL(`kid-games/${encodeURIComponent(g.slug)}.html`, ARCADE).href, g.by))),
    get("").then(r => r.text()).then(t => [...new DOMParser().parseFromString(t, "text/html").querySelectorAll("a.card[href$='.html']")].map(a =>
      arcadeItem(text(a, ".name"), text(a, ".big"), text(a, ".desc"), new URL(a.getAttribute("href"), ARCADE).href)))
  ]);
  const ok = lists.filter(l => l.status === "fulfilled");
  if (!ok.length) throw new Error("arcade");
  return ok.flatMap(l => l.value);
}

/* ---------- Categories ---------- */
const uniq = (items, k) => [...new Set(items.map(i => i.f[k]).filter(Boolean))].sort().map(v => [v, v]);
const CATS = {
  lego:  { noun: "sets", label: "LEGO", emoji: "🧱", color: "var(--red)", items: null,
           load: async () => legoItems(await loadRows(LEGO_URL)),
           filters: it => [
             { key: "ready", label: "Show", opts: [["1", "Complete sets"], ["0", "All sets"]], def: "1", noAny: true },
             { key: "size", label: "Build size", opts: [["Quick", "Quick (under 100 pieces)"], ["Medium", "Medium"], ["Big", "Big project (400+)"]] },
             { key: "theme", label: "Theme", opts: uniq(it, "theme") }] },
  games: { noun: "games", label: "Board games", emoji: "🎲", color: "var(--blue)", items: null,
           load: async () => gameItems(await gameRows(false)),
           empty: "No board games found. Check assets/data/board-games.csv.",
           filters: it => [
             { key: "who", label: "Who's playing", opts: [["Elara", "Elara"], ["Bowden", "Bowden"], ["Asa", "Asa"], ["Family", "Whole family"]] },
             { key: "players", label: "Players", opts: [["2", "2"], ["3", "3"], ["4", "4"], ["5", "5 or more"]] },
             { key: "time", label: "Time", opts: [["Quick", "Quick (30 min or less)"], ["Medium", "Medium"], ["Long", "Long (over an hour)"]] },
             { key: "type", label: "Kind", opts: uniq(it, "type") }] },
  ...(ARCADE && { arcade: { noun: "games", label: "Our games", emoji: "🎮", color: "#F08A24", items: null, wide: true,
           load: arcadeItems, fail: "Couldn't load our games. Check the internet connection and try again.",
           filters: it => [{ key: "by", label: "Made by", opts: [...new Set(it.flatMap(i => i.f.by))].sort().map(v => [v, v]) }] } }),
  indoors: { noun: "ideas", label: "Indoors", emoji: "🛋️", color: "#8E5BD9", items: IN, load: async () => IN,
           filters: it => [{ key: "kind", label: "Kind", opts: uniq(it, "kind") }] },
  out:   { noun: "ideas", label: "Outdoors", emoji: "🌳", color: "var(--green)", items: OUT, load: async () => OUT,
           filters: it => [{ key: "kind", label: "Kind", opts: uniq(it, "kind") }] },
  stem:  { noun: "kits", label: "STEM kits", emoji: "🔬", color: "#12A5A0", items: null, wide: true,
           load: async () => gameItems(await gameRows(true)),
           empty: "No STEM kits found. Check assets/data/board-games.csv.",
           filters: it => [
             { key: "who", label: "Who's building", opts: [["Bowden", "Bowden"], ["Asa", "Asa"]] },
             { key: "type", label: "Kind", opts: uniq(it, "type") }] }
};
const state = { cat: "home", sel: {}, last: null, loaded: null };
Object.keys(CATS).forEach(c => state.sel[c] = {});

/* ---------- Rendering ---------- */
function mkImg(srcs, emoji, cls) {
  const box = h("div", { class: cls }); let i = 0;
  const fallback = () => { box.textContent = ""; box.append(h("span", { class: "ph" }, emoji)); };
  if (!srcs.length) { fallback(); return box; }
  const im = h("img", { src: srcs[0], loading: "lazy", alt: "", referrerpolicy: "no-referrer" });
  im.onerror = () => { i++; i < srcs.length ? im.src = srcs[i] : fallback(); };
  box.append(im); return box;
}
function matches(c, it) {
  return CATS[c].filters(CATS[c].items).every(fl => {
    const s = state.sel[c][fl.key] ?? fl.def ?? ""; if (!s) return true;
    if (fl.key === "ready") return s !== "1" || it.f.ready === "1";
    const v = it.f[fl.key];
    return Array.isArray(v) ? v.map(String).includes(s) : v === s;
  });
}
const visible = c => (CATS[c].items || []).filter(it => matches(c, it));

function renderSub() {
  const nav = $("#sub"); nav.textContent = "";
  nav.append(h("button", { class: state.cat === "home" ? "on" : "", style: "--c:#fff", onclick: () => show("home") }, h("span", { class: "e" }, "🏠"), "Home"));
  Object.entries(CATS).forEach(([id, c]) =>
    nav.append(h("button", { class: id === state.cat ? "on" : "", style: `--c:${c.color}`, onclick: () => show(id) },
      h("span", { class: "e" }, c.emoji), c.label)));
  nav.append(h("button", { class: "surprise", onclick: surprise }, h("span", { class: "e" }, "🎁"), "Surprise me"));
}
function renderFilters() {
  const box = $("#filters"); box.textContent = "";
  if (state.cat === "home") return;
  const c = CATS[state.cat];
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
  if (state.cat === "home") return renderHome();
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
function credit(on) {
  const box = $("#credit"); box.textContent = "";
  if (!on) return;
  const img = h("img", { src: BASE + "/assets/img/powered-by-bgg.png", alt: "Powered by BGG", style: "height:40px" });
  const a = h("a", { href: "https://boardgamegeek.com", target: "_blank", rel: "noopener", style: "color:#fff;font-size:16px" }, img);
  img.onerror = () => { a.textContent = "Powered by BGG"; };
  box.append(a);
}
function renderHome() {
  const body = $("#body"); body.textContent = ""; $("#count").textContent = "";
  const wrap = h("div", { class: "home" });
  Object.entries(CATS).forEach(([id, c]) => {
    if (c.items && c.items.length && !c.sample) c.sample = [...c.items].sort(() => Math.random() - .5).slice(0, c.wide ? 8 : 4);
    const sm = c.sample || [];
    wrap.append(h("button", { class: c.wide ? "hcard wide" : "hcard", style: `--c:${c.color}`, onclick: () => show(id) },
      h("h3", {}, h("span", {}, c.emoji), c.label, h("span", { class: "n" }, c.items ? `${c.items.length} ${c.noun}` : "Loading…")),
      h("div", { class: "mos" }, sm.map(it => h("div", { class: "mc" }, mkImg(it.thumbs, it.emoji, "m"), h("span", {}, it.title))))));
  });
  body.append(wrap);
}
function show(id) {
  $("#bar").style.display = id === "home" ? "none" : "";
  credit(id === "games");
  state.cat = id; history.replaceState(null, "", "#" + id);
  renderSub(); renderFilters(); renderGrid();
  $("#filters").style.display = $("#filters").children.length ? "" : "none";
}

/* ---------- Detail card ---------- */
function openModal(it, pickCat) {
  $("#mpic").replaceWith(Object.assign(mkImg(it.imgs, it.emoji, "pic"), { id: "mpic" }));
  $("#mt").textContent = it.title; $("#ms").textContent = it.sub || ""; $("#md").textContent = it.desc || "";
  const f = $("#mf"); f.textContent = "";
  it.facts.filter(Boolean).forEach(([k, v]) => f.append(h("dt", {}, k), h("dd", {}, String(v))));
  const l = $("#ml"); l.textContent = "";
  it.links.filter(Boolean).forEach(([k, u]) => l.append(h("a", { class: it.play ? "go" : "", href: u, target: u.startsWith("http") ? "_blank" : "_self", rel: "noopener" }, k)));
  const a = $("#ma"); a.textContent = "";
  if (pickCat) {
    if (!it.play) a.append(h("button", { class: "go", onclick: closeModal }, "Let's do it!"));
    a.append(h("button", { onclick: () => { closeModal(); pick(pickCat); } }, "🎲 Pick again"));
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
  catch (e) { c.items = []; c.error = c.fail || "Couldn't load this list. Check that the sheet is shared or published to the web."; }
  if (state.cat === id || state.cat === "home") show(state.cat);
}));
addEventListener("hashchange", () => {
  const k = location.hash.slice(1);
  if ((k === "home" || CATS[k]) && k !== state.cat) { closeModal(); show(k); }
});
const start = location.hash.slice(1); show(start === "home" || CATS[start] ? start : "home");
</script>
{% endraw %}