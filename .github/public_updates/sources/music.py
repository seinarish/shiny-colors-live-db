"""Public listing metadata from Lantis. Fetch only the two fixed listing URLs."""
from collections import defaultdict
from datetime import date
from html.parser import HTMLParser
import re


HOME = "https://shinycolors.lantis.jp/"
RELEASES = HOME + "releaseinfo/"
_PRODUCT = re.compile(re.escape(RELEASES) + r"[A-Za-z0-9_-]+/")
_ARTICLE = re.compile(re.escape(HOME) + r"(event|extra|goods)/([0-9]{6})_[0-9]+/")


def _day(text):
    match = re.fullmatch(r"(20[0-9]{2})[./-]([0-9]{1,2})[./-]([0-9]{1,2})", text.strip())
    if not match:
        raise ValueError("Missing or invalid Lantis date")
    return date(*map(int, match.groups())).isoformat()


class _Listing(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = {}

    def add(self, title, day, url):
        title = " ".join(title.split())
        if not 1 <= len(title) <= 300 or re.search(r"[<>\x00-\x1f\x7f]", title):
            raise ValueError("Invalid Lantis title")
        if url in self.items:
            raise ValueError("Repeated Lantis entry")
        self.items[url] = {"title": title, "date": day, "url": url}

    def parse(self, raw):
        if not isinstance(raw, bytes) or len(raw) > 2_000_000 or b"</html>" not in raw.lower():
            raise ValueError("Incomplete Lantis response")
        self.feed(raw.decode("utf-8-sig"))
        self.close()
        if not self.items or self.incomplete():
            raise ValueError("Empty or incomplete Lantis listing")
        return sorted(self.items.values(), key=lambda row: row["date"], reverse=True)


class _Releases(_Listing):
    """Keep image links, heading, display date and labelled date in one box."""
    def __init__(self):
        super().__init__()
        self.stack = []

    def incomplete(self):
        return bool(self.stack)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "div":
            classes = (attrs.get("class") or "").split()
            if "release_box" in classes:
                if self.stack:
                    raise ValueError("Nested Lantis releases")
                self.stack.append("box")
                self.parts = defaultdict(list)
                self.links = set()
                self.heading = False
            elif self.stack:
                field = next((k for k in ("date", "release_contents") if k in classes), self.stack[-1])
                self.stack.append(field)
        if not self.stack:
            return
        if tag == "h2":
            if self.heading or self.parts["title"]:
                raise ValueError("Ambiguous Lantis release title")
            self.heading = True
        elif tag in ("br", "p"):
            self.handle_data("\n")
        elif tag == "a":
            url = attrs.get("href") or ""
            # The other anchors include third-party share buttons.
            if _PRODUCT.fullmatch(url):
                self.links.add(url)

    def handle_data(self, data):
        if self.stack:
            self.parts["title" if self.heading else self.stack[-1]].append(data)

    def handle_endtag(self, tag):
        if not self.stack:
            return
        if tag == "h2":
            self.heading = False
        if tag != "div":
            return
        self.stack.pop()
        if self.stack:
            return
        if self.heading or len(self.links) != 1:
            raise ValueError("Missing or ambiguous Lantis release URL")
        day = _day("".join(self.parts["date"]))
        body = "".join(self.parts["release_contents"])
        dates = re.findall(r"^[ \t　]*発売日[ \t　]*[:：]([^\r\n]*)", body, re.M)
        if len(dates) != 1 or _day(dates[0]) != day:
            raise ValueError("Inconsistent Lantis release dates")
        self.add("".join(self.parts["title"]), day, self.links.pop())


class _News(_Listing):
    """The home page uses dt/dd pairs. Release dates have no 'update' marker."""
    def __init__(self):
        super().__init__()
        self.stamp = self.day = self.link = None

    def incomplete(self):
        return self.stamp is not None or self.day is not None or self.link is not None

    def handle_starttag(self, tag, attrs):
        if tag == "dt":
            if self.incomplete():
                raise ValueError("Unpaired Lantis announcement")
            self.stamp = []
        elif tag == "dd" and self.day:
            if self.link is not None:
                raise ValueError("Nested Lantis announcement")
            self.link = ""
            self.in_link = False
            self.title = []
        elif tag == "a" and self.link is not None:
            url = dict(attrs).get("href") or ""
            match = _ARTICLE.fullmatch(url)
            if self.link or not match or match[2] != self.day[2:].replace("-", ""):
                raise ValueError("Invalid Lantis announcement link or date")
            self.link = url
            self.in_link = True
        elif tag == "br":
            self.handle_data(" ")

    def handle_data(self, data):
        if self.stamp is not None:
            self.stamp.append(data)
        if self.link is not None and self.in_link:
            self.title.append(data)

    def handle_endtag(self, tag):
        if tag == "dt" and self.stamp is not None:
            stamp = "".join(self.stamp).strip()
            if stamp.lower().endswith("update"):
                self.day = _day(stamp[:-6])
            self.stamp = None
        elif tag == "a" and self.link is not None:
            self.in_link = False
        elif tag == "dd" and self.link is not None:
            if not self.link or self.in_link:
                raise ValueError("Incomplete Lantis announcement link")
            self.add("".join(self.title), self.day, self.link)
            self.link = self.day = None


def releases(fetch):
    """Release dates, including announced future releases."""
    return _Releases().parse(fetch(RELEASES))


def news(fetch):
    """Dates displayed in the official announcement list, not dates of events."""
    return _News().parse(fetch(HOME))
