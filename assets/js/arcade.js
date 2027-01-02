/* The family arcade (the family-games site), shared by the Play and Parents pages.
 * Games come live from that site, so new ones show up by themselves. A game's id is its file there,
 * such as "star-catcher.html" or "kid-games/buzz-quiz.html". The list of hidden games is kept by the
 * sheets-proxy worker, which anyone may read, but changing it takes the family PIN. */
const Arcade = (() => {
  const HIDDEN_URL = "https://sheets-proxy.brandonhorn.workers.dev/arcade-hidden";

  async function games(site) {
    const get = async path => { const r = await fetch(new URL(path, site), { cache: "no-cache" }); if (!r.ok) throw new Error(r.status); return r; };
    const text = (card, s) => (card.querySelector(s)?.textContent || "").trim();
    const lists = await Promise.allSettled([
      get("kid-games/games.json").then(r => r.json()).then(l => l.map(g =>
        ({ id: `kid-games/${encodeURIComponent(g.slug)}.html`, title: g.title, emoji: g.emoji, about: g.about, by: g.by }))),
      get("").then(r => r.text()).then(t => [...new DOMParser().parseFromString(t, "text/html").querySelectorAll("a.card[href$='.html']")].map(a =>
        ({ id: a.getAttribute("href"), title: text(a, ".name"), emoji: text(a, ".big"), about: text(a, ".desc") })))
    ]);
    const ok = lists.filter(l => l.status === "fulfilled");
    if (!ok.length) throw new Error("Couldn't load the arcade");
    return ok.flatMap(l => l.value).map(g => ({ ...g, url: new URL(g.id, site).href }));
  }

  async function answer(r) {
    if (!r.ok) throw new Error("Hidden games: " + r.status);
    return (await r.json()).hidden;
  }
  const hidden = () => fetch(HIDDEN_URL, { cache: "no-store" }).then(answer);
  const saveHidden = (ids, pin) => fetch(HIDDEN_URL, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hidden: ids, pin })
  }).then(answer);

  return { games, hidden, saveHidden };
})();
