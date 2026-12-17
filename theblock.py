"""
theblock.co scraper -> theblock_news.json
Sirf homepage ki BEECH wali "Latest news" list uthata hai
(Featured stories aur Top stories ko ignore karta hai).

Flow (cryptonews script jaisa):
  1. Homepage se "Latest news" section ke links collect
  2. Har news ka link kholta hai -> description, date, author, category, image
  3. Har news ke baad JSON save (resume support)

Install:  pip install requests beautifulsoup4
Run:      python scrape_theblock.py
          python scrape_theblock.py --limit 3 --debug     # test
          python scrape_theblock.py --rss                 # agar site HTML block kare
"""
import argparse
import json
import os
import re
import time
import xml.etree.ElementTree as ET
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

BASE = "https://www.theblock.co"
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}
# /news/<category>/<YYYY-MM-DD>-<slug>-<id>
NEWS_RE = re.compile(r"/news/([a-z0-9-]+)/(\d{4}-\d{2}-\d{2})-.+-(\d+)/?$")

session = requests.Session()
session.headers.update(HEADERS)


def get_text(url, retries=3):
    for attempt in range(1, retries + 1):
        try:
            r = session.get(url, timeout=20)
            r.raise_for_status()
            return r.text
        except requests.RequestException:
            if attempt == retries:
                raise
            time.sleep(2 * attempt)


def clean(t):
    return re.sub(r"\s+", " ", t or "").strip() or None


# ---------------------------------------------------------- homepage (mid)
def parse_latest_news():
    soup = BeautifulSoup(get_text(BASE + "/"), "html.parser")

    start = None
    for h in soup.find_all(["h2", "h1"]):
        if clean(h.get_text()).lower() == "latest news":
            start = h
            break
    if start is None:
        raise RuntimeError('"Latest news" section nahi mila - --rss try karein')

    items, seen = [], set()
    for el in start.find_all_next(["h2", "h3"]):
        if el.name == "h2":  # agla section shuru -> ruk jao
            break
        a = el.find("a", href=True)
        if not a:
            continue
        href = urljoin(BASE, a["href"])
        m = NEWS_RE.search(href)
        if not m or m.group(3) in seen:
            continue
        seen.add(m.group(3))
        items.append(
            {
                "id": m.group(3),
                "category": m.group(1),
                "title": clean(a.get_text()),
                "url": href,
                "date_from_url": m.group(2),
            }
        )
    return items


# --------------------------------------------------------------- article
def parse_detail(url, debug_dir=None, tag=""):
    html = get_text(url)
    if debug_dir:
        os.makedirs(debug_dir, exist_ok=True)
        with open(os.path.join(debug_dir, f"article_{tag}.html"), "w", encoding="utf-8") as f:
            f.write(html)
    soup = BeautifulSoup(html, "html.parser")

    def meta(*names):
        for n in names:
            t = soup.find("meta", attrs={"property": n}) or soup.find("meta", attrs={"name": n})
            if t and t.get("content"):
                return clean(t["content"])
        return None

    description = meta("og:description", "twitter:description", "description")

    # body paragraphs (fallback + full_text)
    container = soup.find("article") or soup.find("main")
    full_text = None
    if container:
        paras = [clean(p.get_text(" ")) for p in container.find_all("p")]
        paras = [p for p in paras if p and len(p) > 40]
        full_text = " ".join(paras) or None
    if not description and full_text:
        description = full_text[:400]

    # date
    time_tag = soup.find("time")
    published = meta("article:published_time", "og:article:published_time") or (
        time_tag.get("datetime") if time_tag else None
    )
    if not published:
        m = re.search(r"[A-Z][a-z]+ \d{1,2}, \d{4}, \d{1,2}:\d{2}[AP]M [A-Z]{3}",
                      soup.get_text(" ", strip=True))
        published = m.group(0) if m else None

    # author
    author = meta("author", "article:author")
    if not author:
        a = soup.find("a", href=re.compile(r"/authors/"))
        author = clean(a.get_text()) if a else None

    return {
        "description": description,
        "full_text": full_text,
        "published_at": published,
        "modified_at": meta("article:modified_time", "og:updated_time"),
        "author": author,
        "image": meta("og:image"),
        "source": "theblock.co",
    }


# ------------------------------------------------------------------- RSS
def parse_rss(limit):
    root = ET.fromstring(get_text(BASE + "/rss.xml").encode("utf-8"))
    items = []
    for it in root.iter("item"):
        link = clean(it.findtext("link"))
        m = NEWS_RE.search(link or "")
        if not m:
            continue
        items.append(
            {
                "id": m.group(3),
                "category": m.group(1),
                "title": clean(it.findtext("title")),
                "url": link,
                "description": clean(BeautifulSoup(it.findtext("description") or "", "html.parser").get_text(" ")),
                "published_at": clean(it.findtext("pubDate")),
                "author": clean(it.findtext("{http://purl.org/dc/elements/1.1/}creator")),
                "source": "theblock.co",
            }
        )
        if limit and len(items) >= limit:
            break
    return items


# ------------------------------------------------------------------ main
def load_existing(path):
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            return {i["id"]: i for i in json.load(f)}
    return {}


def save(path, items):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0, help="sirf itni news (0 = sab)")
    ap.add_argument("--delay", type=float, default=2.0)
    ap.add_argument("--out", default="theblock_news.json")
    ap.add_argument("--rss", action="store_true", help="HTML ki jagah RSS feed use karo")
    ap.add_argument("--debug", action="store_true")
    args = ap.parse_args()

    if args.rss:
        news = parse_rss(args.limit)
        save(args.out, news)
        print(f"RSS se {len(news)} news saved in {args.out}")
        return

    done = load_existing(args.out)
    news = parse_latest_news()
    if args.limit:
        news = news[: args.limit]
    print(f'"Latest news" section se {len(news)} news mili.\n')

    for n, item in enumerate(news, 1):
        if item["id"] in done and done[item["id"]].get("description"):
            print(f"[{n}/{len(news)}] skip (already done): {item['title'][:55]}")
            continue
        try:
            print(f"[{n}/{len(news)}] {item['title'][:70]}")
            item.update(parse_detail(item["url"], "debug" if args.debug else None, item["id"]))
        except Exception as e:
            print(f"   !! error: {e}")
            item["error"] = str(e)
        done[item["id"]] = item
        save(args.out, list(done.values()))
        time.sleep(args.delay)

    print(f"\nDone. {len(done)} news saved in {args.out}")


if __name__ == "__main__":
    main()