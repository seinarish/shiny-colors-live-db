"""Public episode listings only. Each source is callable independently."""

from datetime import date, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import re
from xml.etree import ElementTree as ET

SUNDAY_URL = "https://www.sunday-webry.com/rss/series/14079602755326184133"
WALKER_URL = "https://comic-walker.com/detail/KC_005662_S?episodeType=latest"
SUNDAY_EPISODE = re.compile(r"https://www\.sunday-webry\.com/episode/([0-9]{18,20})")
WALKER_EPISODE = re.compile(
    r"https://comic-walker\.com/detail/KC_005662_S/episodes/"
    r"KC_005662[0-9]{10}_E\?co=true&episodeType=latest"
)
JST = timezone(timedelta(hours=9))


def _text(body):
    if not isinstance(body, bytes) or not 0 < len(body) <= 2_000_000:
        raise ValueError("Invalid episode listing size")
    return body.decode("utf-8-sig")


def _title(series, subtitle):
    subtitle = " ".join(subtitle.split())
    if (not subtitle or len(subtitle) > 140 or
            re.search(r"[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?://", subtitle, re.I)):
        raise ValueError("Invalid episode title")
    return f"{series} {subtitle}"


def _checked(rows):
    if not rows or len({row["url"] for row in rows}) != len(rows):
        raise ValueError("Empty or duplicate episode listing")
    return sorted(rows, key=lambda row: row["date"], reverse=True)


def _field(item, name):
    nodes = item.findall(name)
    if len(nodes) != 1 or len(nodes[0]) or not (nodes[0].text or "").strip():
        raise ValueError(f"Missing or ambiguous RSS field: {name}")
    return nodes[0].text.strip()


def sunday(fetch):
    """Sunday Webry RSS publication date in Japan, not the free-reading window."""
    xml = _text(fetch(SUNDAY_URL))
    if re.search(r"<!\s*(?:DOCTYPE|ENTITY)\b", xml, re.I):
        raise ValueError("Unexpected RSS declaration")
    try:
        root = ET.fromstring(xml)
    except ET.ParseError as exc:
        raise ValueError("Invalid RSS") from exc
    if root.tag != "rss" or len(root.findall("channel")) != 1:
        raise ValueError("Invalid RSS channel")
    channel = root.find("channel")
    if "事務的光空記録" not in _field(channel, "title"):
        raise ValueError("Unexpected Sunday Webry series")
    rows = []
    for item in channel.findall("item"):
        url = _field(item, "link")
        match = SUNDAY_EPISODE.fullmatch(url)
        if not match or _field(item, "guid") != "sunday_webry:episode:" + match[1]:
            raise ValueError("Unexpected Sunday Webry episode link")
        published = parsedate_to_datetime(_field(item, "pubDate"))
        if published.tzinfo is None:
            raise ValueError("RSS publication time has no time zone")
        title = re.sub(r"^([0-9]+(?:\.[0-9]+)?)(?:st|nd|rd|th)\s+page\s*[:：]\s*",
                       r"第\1話 ", _field(item, "title"), flags=re.I)
        rows.append({"title": _title("事務的光空記録", title),
                     "date": published.astimezone(JST).date().isoformat(), "url": url})
    return _checked(rows)


class _Walker(HTMLParser):
    """Only use the dated episode cards shown in the series listing."""

    def __init__(self):
        super().__init__()
        self.rows = []
        self.url = None
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a":
            if self.url:
                raise ValueError("Nested episode links")
            href = attrs.get("href") or ""
            if not href.startswith("/detail/KC_005662_S/episodes/"):
                return
            self.url = "https://comic-walker.com" + href
            if not WALKER_EPISODE.fullmatch(self.url):
                raise ValueError("Unexpected ComicWalker episode link")
            self.day = None
            self.title = None
        if not self.url:
            return
        if tag == "time":
            stamp = attrs.get("datetime") or ""
            if self.day or date.fromisoformat(stamp).isoformat() != stamp:
                raise ValueError("Ambiguous ComicWalker date")
            self.day = stamp
        if tag == "div" and any(c.startswith("EpisodeThumbnail_title__")
                                for c in (attrs.get("class") or "").split()):
            if self.title is not None:
                raise ValueError("Ambiguous ComicWalker title")
            self.in_title = True
            self.title = ""

    def handle_data(self, data):
        if self.in_title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == "div":
            self.in_title = False
        if tag == "a" and self.url:
            if not self.day or not self.title or self.in_title:
                raise ValueError("Incomplete ComicWalker episode")
            title = re.sub(r"^#([0-9]+(?:\.[0-9]+)?)\s+", r"第\1話 ", self.title.strip())
            self.rows.append({"title": _title("コヒーレントライト", title),
                              "date": self.day, "url": self.url})
            self.url = None


def walker(fetch):
    """ComicWalker listing update dates. These need not be original release dates."""
    parser = _Walker()
    parser.feed(_text(fetch(WALKER_URL)))
    parser.close()
    if parser.url:
        raise ValueError("Truncated ComicWalker listing")
    return _checked(parser.rows)


def serials(fetch):
    """Both publishers. Call sunday and walker separately for independent retries."""
    return _checked(sunday(fetch) + walker(fetch))
