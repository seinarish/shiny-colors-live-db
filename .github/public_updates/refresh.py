"""Build the public news feed from fixed public listings. No account or database."""
import argparse
import json
import re
import tempfile
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from http.client import HTTPException

from sources import brand, comics, music

JST = timezone(timedelta(hours=9))
SOURCES = {
    "releases": (music.RELEASES, music.releases, music._PRODUCT),
    "music": (music.HOME, music.news, music._ARTICLE),
    "sunday": (comics.SUNDAY_URL, comics.sunday, comics.SUNDAY_EPISODE),
    "walker": (comics.WALKER_URL, comics.walker, comics.WALKER_EPISODE),
    "video": (brand.URL, brand.news, brand.VIDEO_URL),
    "radio": (brand.RADIO_URL, brand.radio, brand.VIDEO_URL),
}
MAX_ITEMS = 40
MAX_BYTES = 500_000
FORBIDDEN = re.compile(r"[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?://|限定公開|非公開", re.I)


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("Unexpected redirect")


def fetch(url):
    if url not in {source[0] for source in SOURCES.values()}:
        raise ValueError("Unknown source")
    req = Request(url, headers={"User-Agent": "ShinyColorsPublicNews/1.0 (official listings only)"})
    for attempt in range(2):
        try:
            with build_opener(Direct()).open(req, timeout=18) as res:
                if res.status != 200 or res.headers.get_content_type() not in {
                    "text/html", "text/xml", "application/rss+xml", "application/xml", "application/atom+xml"
                }:
                    raise ValueError("Unexpected response")
                data = res.read(4_000_001)
                if not 1 <= len(data) <= 4_000_000:
                    raise ValueError("Unexpected response size")
                return data
        except (OSError, HTTPException) as exc:
            if attempt or (isinstance(exc, HTTPError) and exc.code < 500):
                raise
            time.sleep(3)


def day(value):
    parsed = date.fromisoformat(value)
    if parsed.isoformat() != value or parsed.year < 2017:
        raise ValueError("Invalid date")
    return parsed


def validate_rows(key, rows, today, *, saved=False):
    if type(rows) is not list or not 1 <= len(rows) <= (MAX_ITEMS if saved else 500):
        raise ValueError("Empty or unexpected number of items")
    urls = set()
    numbers = set()
    for row in rows:
        if type(row) is not dict or set(row) != {"title", "date", "url"}:
            raise ValueError("Unexpected fields")
        title, url = row["title"], row["url"]
        if not 1 <= len(title.strip()) <= 300 or FORBIDDEN.search(title):
            raise ValueError("Invalid title")
        if not SOURCES[key][2].fullmatch(url) or url in urls or len(url) > 250:
            raise ValueError("Invalid or duplicate link")
        urls.add(url)
        if key == "radio":
            show = brand.MAIN.fullmatch(title)
            if not show or show[1] in numbers:
                raise ValueError("Unverified or duplicate radio episode")
            numbers.add(show[1])
        if day(row["date"]) > today + timedelta(days=730 if key == "releases" else 2):
            raise ValueError("Unexpected date")


def validate(feed, today):
    if type(feed) is not dict or set(feed) != {"version", "sources"} or feed["version"] != 1:
        raise ValueError("Incompatible feed")
    if not feed["sources"] or not set(feed["sources"]) <= SOURCES.keys():
        raise ValueError("Invalid sources")
    for key, source in feed["sources"].items():
        if set(source) != {"checked", "items"} or day(source["checked"]) > today + timedelta(days=1):
            raise ValueError("Invalid check date")
        validate_rows(key, source["items"], today, saved=True)


def refresh(old, today, get=fetch):
    if old is not None:
        validate(old, today)
    out = {"version": 1, "sources": dict(old["sources"]) if old else {}}
    failures = []
    for key, (url, parse, _) in SOURCES.items():
        try:
            incoming = parse(get)
            validate_rows(key, incoming, today)
            previous = out["sources"].get(key, {}).get("items", [])
            if key == "radio":
                # A re-upload with an official replacement URL supersedes the
                # previous video of the same episode, independent of list order.
                numbers = {brand.MAIN.fullmatch(row["title"])[1] for row in incoming}
                previous = [row for row in previous if brand.MAIN.fullmatch(row["title"])[1] not in numbers]
            by_url = {row["url"]: row for row in previous}
            # Keep a rolling history when issues leave the front page. A
            # correction at the same canonical URL replaces just that item.
            by_url.update((r["url"], r) for r in incoming)
            items = sorted(by_url.values(), key=lambda r: (r["date"], r["url"]), reverse=True)[:MAX_ITEMS]
            out["sources"][key] = {"checked": today.isoformat(), "items": items}
            print(key, "received", len(incoming), "retained", len(items))
        except Exception as exc:
            # Third-party text must never be evaluated as workflow commands.
            failures.append(key)
            detail = str(exc.code) if isinstance(exc, HTTPError) else type(exc).__name__
            print("::warning::" + key + " unavailable (" + detail + "), retaining the previous listing")
    if len(failures) == len(SOURCES):
        raise RuntimeError("No official source responded successfully. Existing feed unchanged.")
    validate(out, today)
    return out, failures


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("path", type=Path)
    cli.add_argument("--initial", action="store_true")
    args = cli.parse_args()
    path = args.path
    if args.initial:
        if path.exists():
            raise ValueError("Initial output must not exist")
        old = None
    else:
        if path.is_symlink() or not 0 < path.stat().st_size <= MAX_BYTES:
            raise ValueError("Invalid input file")
        old = json.loads(path.read_bytes())
    result, missing = refresh(old, datetime.now(JST).date())
    data = (json.dumps(result, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode()
    if len(data) > MAX_BYTES:
        raise ValueError("Unexpected feed size")
    if old != result:
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
            f.write(data)
        Path(f.name).replace(path)
    if missing:
        print("Retained prior results for:", ", ".join(missing))


if __name__ == "__main__":
    main()
