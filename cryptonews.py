"""
cryptonews.net scraper -> news.json

Flow:
  1. Listing page se saari news ke links collect karta hai (news 1, 2, 3 ...)
  2. Har news ka link kholta hai -> description, date, source, image copy karta hai
  3. Phir agli news par jata hai. Har news ke baad JSON save hota hai,
     is liye script beech mein ruk jaye to dobara chalane par wahin se resume hoti hai.

Install:  pip install requests beautifulsoup4
Run:      python scrape_cryptonews.py --pages 3
Debug:    python scrape_cryptonews.py --pages 1 --limit 1 --debug
"""
import argparse
import json
import os
import re
import time
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup

BASE = "https://cryptonews.net"
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}
NEWS_URL_RE = re.compile(r"^(?:https://cryptonews\.net)?/news/([a-z0-9-]+)/(\d+)/?$")
DOMAIN_RE = re.compile(r"\b([a-z0-9-]+(?:\.[a-z0-9-]+)+)\b", re.I)
TIME_RE = re.compile(
    r"(\d+\s*(?:m|h|d)\s+ago|\d{1,2}\s+[A-Za-z]+\s+\d{4}\s+\d{1,2}:\d{2},?\s*UTC)"
)
DATE_TEXT_RE = re.compile(r"\d{1,2}\s+[A-Za-z]+\s+\d{4}\s+\d{1,2}:\d{2},?\s*UTC")

session = requests.Session()
session.headers.update(HEADERS)


def get_soup(url, retries=3):
    for attempt in range(1, retries + 1):
        try:
            r = session.get(url, timeout=20)
            r.raise_for_status()
            return BeautifulSoup(r.text, "html.parser"), r.text
        except requests.RequestException as e:
            if attempt == retries:
                raise
            time.sleep(2 * attempt)


# ---------------------------------------------------------------- listing
def parse_listing(url):
    soup, _ = get_soup(url)
    items, seen = [], set()
    for a in soup.find_all("a", href=True):
        m = NEWS_URL_RE.match(a["href"])
        title = a.get_text(" ", strip=True).lstrip("🔥⚡ ").strip()
        if not m or not title or m.group(2) in seen:
            continue
        seen.add(m.group(2))

        block = a.find_parent(["div", "li", "article"])
        text = block.get_text(" ", strip=True).replace(title, " ") if block else ""
        time_m = TIME_RE.search(text)
        src_text = text.replace(time_m.group(0), " ") if time_m else text
        src_m = DOMAIN_RE.search(src_text)

        items.append(
            {
                "id": m.group(2),
                "category": m.group(1),
                "title": title,
                "url": urljoin(BASE, a["href"]),
                "source": src_m.group(1) if src_m else None,
                "published_listing": time_m.group(1) if time_m else None,
            }
        )
    return items


# ----------------------------------------------------------------- detail
def clean(text):
    return re.sub(r"\s+", " ", text or "").strip() or None


def parse_detail(url, debug_dir=None, tag=""):
    soup, raw_html = get_soup(url)
    if debug_dir:
        os.makedirs(debug_dir, exist_ok=True)
        with open(os.path.join(debug_dir, f"article_{tag}.html"), "w", encoding="utf-8") as f:
            f.write(raw_html)

    def meta(*names):
        for n in names:
            tag_ = soup.find("meta", attrs={"property": n}) or soup.find(
                "meta", attrs={"name": n}
            )
            if tag_ and tag_.get("content"):
                return clean(tag_["content"])
        return None

    # ---- description: meta -> article paragraphs
    description = meta("og:description", "twitter:description", "description")
    body_text = None
    container = (
        soup.find("article")
        or soup.find(class_=re.compile(r"(news|article|post).*(body|text|content|detail)", re.I))
        or soup.find("main")
    )
    if container:
        paras = [clean(p.get_text(" ")) for p in container.find_all("p")]
        paras = [p for p in paras if p and len(p) > 40]
        if paras:
            body_text = " ".join(paras)
    if not description and body_text:
        description = body_text[:400]

    # ---- date: meta -> <time> -> text on page
    time_tag = soup.find("time")
    published = (
        meta("article:published_time", "og:article:published_time", "date")
        or (time_tag.get("datetime") if time_tag else None)
        or (clean(time_tag.get_text()) if time_tag else None)
    )
    if not published:
        m = DATE_TEXT_RE.search(soup.get_text(" ", strip=True))
        published = m.group(0) if m else None
    modified = meta("article:modified_time", "og:updated_time")

    # ---- original source link (dusri site ka link)
    source_url = None
    for a in soup.find_all("a", href=True):
        href = a["href"]
        host = urlparse(href).netloc
        if host and "cryptonews.net" not in host and href.startswith("http"):
            label = (a.get_text(" ", strip=True) or "").lower()
            if any(k in label for k in ("read", "source", "original", "more")) or a.get("rel"):
                source_url = href
                break

    return {
        "description": description,
        "full_text": body_text,
        "published_at": published,
        "modified_at": modified,
        "source_url": source_url,
        "image": meta("og:image"),
    }


# ------------------------------------------------------------------- main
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
    ap.add_argument("--pages", type=int, default=1, help="kitne listing pages")
    ap.add_argument("--limit", type=int, default=0, help="sirf itni news (0 = sab)")
    ap.add_argument("--delay", type=float, default=1.5, help="requests ke beech seconds")
    ap.add_argument("--out", default="news.json")
    ap.add_argument("--debug", action="store_true", help="article HTML debug/ folder mein save karo")
    args = ap.parse_args()

    done = load_existing(args.out)  # resume support

    # 1) listing se links
    links = {}
    for page in range(1, args.pages + 1):
        url = BASE + "/" if page == 1 else f"{BASE}/?page={page}"
        print(f"[list] page {page}: {url}")
        for item in parse_listing(url):
            links.setdefault(item["id"], item)
        time.sleep(args.delay)

    news = list(links.values())
    if args.limit:
        news = news[: args.limit]
    print(f"Total {len(news)} news mili.\n")

    # 2) ek ek news ka link kholo -> data lo -> agli news
    for n, item in enumerate(news, 1):
        if item["id"] in done and done[item["id"]].get("description"):
            print(f"[{n}/{len(news)}] skip (already done): {item['title'][:55]}")
            continue
        try:
            print(f"[{n}/{len(news)}] {item['title'][:70]}")
            item.update(
                parse_detail(item["url"], "debug" if args.debug else None, item["id"])
            )
        except Exception as e:
            print(f"   !! error: {e}")
            item["error"] = str(e)
        done[item["id"]] = item
        save(args.out, list(done.values()))  # har news ke baad save
        time.sleep(args.delay)

    print(f"\nDone. {len(done)} news saved in {args.out}")


if __name__ == "__main__":
    main()