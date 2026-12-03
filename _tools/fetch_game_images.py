#!/usr/bin/env python3
"""
Fill in box-art image URLs for assets/data/board-games.csv from BoardGameGeek.

Run this on your own computer (not in the repo's build). Needs Python 3.8+, no extra packages.

  1. Register an app at https://boardgamegeek.com/applications (choose non-commercial)
     and generate a token once it's approved.
  2. export BGG_TOKEN="your-token"          (Windows PowerShell: $env:BGG_TOKEN="your-token")
  3. python _tools/fetch_game_images.py --limit 5     # try a few first
     python _tools/fetch_game_images.py               # then everything
  4. Open _tools/needs-review.csv, fix anything wrong (see OVERRIDE_IDS below), re-run with --force
     for just those games if needed, then commit the updated CSV.

Only exact title matches are written to the CSV. Near-matches go in needs-review.csv; pass
--accept-partial to write them too. Games that already have a photo are skipped unless --force.
Never commit your token.  BGG's terms require a "Powered by BGG" credit on public pages
(the Games tab shows one; save BGG's logo as assets/img/powered-by-bgg.png).
"""
import argparse, csv, os, re, shutil, sys, time
import urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

API = "https://boardgamegeek.com/xmlapi2"
CSV_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "data", "board-games.csv")
REVIEW_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "needs-review.csv")
DELAY = 2.0                      # seconds between BGG requests (be polite)

SKIP_TYPES = {"Playing cards"}   # standard-deck games have no box art
SKIP_NAMES = {"GiiKER handheld console", "Super Slide", "Super Reversi"}
# Search for a different title than the one in the CSV:
ALIASES = {"Memory (Ravensburger, German edition)": "Memory", "Patchwork: Americana Edition": "Patchwork",
           "Trekking the National Parks: Trivia": "Trekking the National Parks",
           "Valence Plus": "Science Ninjas: Valence Plus"}
# Pin a game to a specific BGG id (the number in its boardgamegeek.com/boardgame/<id>/ URL):
OVERRIDE_IDS = {}                # e.g. {"Clue": "1294"}


def norm(s):
    s = s.lower().replace("&", "and")
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    s = re.sub(r"^(the|a) ", "", s.strip())
    return re.sub(r"\s+", " ", s).strip()


def get(path, params):
    url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
    for attempt in range(6):
        req = urllib.request.Request(url, headers={
            "Authorization": f"Bearer {TOKEN}", "User-Agent": "horn-family-dashboard/1.0 (personal, non-commercial)"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                if r.status == 202:          # BGG is still preparing the response
                    time.sleep(3); continue
                return ET.fromstring(r.read())
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                sys.exit(f"BGG rejected the token (HTTP {e.code}). Check BGG_TOKEN and that your app is approved.")
            if e.code in (429, 500, 502, 503):
                time.sleep(5 * (attempt + 1)); continue
            raise
    raise RuntimeError("Gave up on " + url)


def search(query):
    root = get("search", {"query": query, "type": "boardgame"})
    time.sleep(DELAY)
    out = []
    for it in root.findall("item"):
        nm = it.find("name")
        if nm is not None:
            out.append((it.get("id"), nm.get("value")))
    return out


def details(ids):
    root = get("thing", {"id": ",".join(ids), "stats": 1})
    time.sleep(DELAY)
    res = {}
    for it in root.findall("item"):
        prim = next((n.get("value") for n in it.findall("name") if n.get("type") == "primary"), "")
        year = it.find("yearpublished")
        rated = it.find("statistics/ratings/usersrated")
        res[it.get("id")] = {
            "name": prim, "year": year.get("value") if year is not None else "",
            "thumb": (it.findtext("thumbnail") or "").strip(), "image": (it.findtext("image") or "").strip(),
            "rated": int(rated.get("value")) if rated is not None else 0}
    return res


def find(game):
    if game in OVERRIDE_IDS:
        d = details([OVERRIDE_IDS[game]])
        return ("exact", [(OVERRIDE_IDS[game], d)]) if d else ("none", [])
    q = ALIASES.get(game, game)
    tries = [q]
    if ":" in q: tries.append(q.split(":")[0].strip())
    stripped = re.sub(r"\s*\(.*?\)", "", q).strip()
    if stripped != q: tries.append(stripped)
    first = []
    for i, t in enumerate(dict.fromkeys(tries)):
        hits = search(t)
        if i == 0: first = hits
        exact = [h for h in hits if norm(h[1]) == norm(t)]
        if exact:
            ids = list(dict.fromkeys(h[0] for h in exact))[:6]
            return ("exact" if i == 0 else "partial"), list(details(ids).items())
    if first:
        return "partial", list(details([h[0] for h in first[:3]]).items())
    return "none", []


def main():
    global TOKEN
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0, help="only process the first N eligible games")
    ap.add_argument("--force", action="store_true", help="redo games that already have a photo")
    ap.add_argument("--accept-partial", action="store_true", help="also write near-matches to the CSV")
    args = ap.parse_args()
    TOKEN = os.environ.get("BGG_TOKEN")
    if not TOKEN:
        sys.exit("Set the BGG_TOKEN environment variable first (see the top of this file).")

    with open(CSV_PATH, newline="", encoding="utf-8") as f:
        rd = csv.DictReader(f)
        fields = list(rd.fieldnames)
        rows = list(rd)
    for extra in ("thumb", "bgg id"):
        if extra not in fields: fields.append(extra)
    shutil.copy(CSV_PATH, CSV_PATH + ".bak")

    review, done = [], 0
    for row in rows:
        name = row["name"]
        if row["type"] in SKIP_TYPES or name in SKIP_NAMES: continue
        if row.get("photo") and not args.force: continue
        if args.limit and done >= args.limit: break
        done += 1
        conf, cands = find(name)
        if not cands:
            print(f"  --  {name}: no match"); review.append([name, "none", "", "", "", ""]); continue
        best_id, best = max(cands, key=lambda c: c[1]["rated"])
        link = f"https://boardgamegeek.com/boardgame/{best_id}"
        note = "several exact matches; picked the most-rated" if conf == "exact" and len(cands) > 1 else ""
        wrote = False
        if conf == "exact" or args.accept_partial:
            if best["image"] or best["thumb"]:
                row["photo"] = best["image"] or best["thumb"]
                row["thumb"] = best["thumb"] or best["image"]
                row["bgg id"] = best_id
                wrote = True
        status = "ok " if conf == "exact" else "??"
        print(f"  {status} {name}  ->  {best['name']} ({best['year']})" + ("" if wrote else "   [NO IMAGE WRITTEN]"))
        if wrote and args.limit:
            print(f"       {row['thumb']}")
        if conf == "exact" and not wrote:
            note = (note + "; " if note else "") + "BGG returned no image URL for this match"
        if conf != "exact" or note:
            review.append([name, conf, best["name"], best["year"], link, note])

    with open(CSV_PATH, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(rows)
    with open(REVIEW_PATH, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["game", "confidence", "bgg title", "year", "link", "note"]); w.writerows(review)
    print(f"\nDone. Updated {os.path.normpath(CSV_PATH)} (backup: .bak). {len(review)} game(s) to look at in {os.path.normpath(REVIEW_PATH)}.")


if __name__ == "__main__":
    main()