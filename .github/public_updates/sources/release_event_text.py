"""Extract scheduled show metadata from a single official Lantis event announcement."""
from datetime import date
from html.parser import HTMLParser
import re

from .live_metadata import _norm, _require, _roster


_URL = re.compile(r"https://shinycolors\.lantis\.jp/event/([0-9]{6})_[0-9]+/")
_UPDATE = r"(?:\s*※20[0-9]{2}/[0-9]{1,2}/[0-9]{1,2}更新)?"
_TITLE = re.compile(r"「THE IDOLM@STER SHINY COLORS ([^<>「」※]{1,160})」発売記念イベントの開催が決定[！!]" + _UPDATE)
_CLOCK = r"([01][0-9]:[0-5][0-9]|2[0-3]:[0-5][0-9])"
_TIMES = re.compile("開場/開演時間:【第一回】" + _CLOCK + "/" + _CLOCK + "【第二回】" + _CLOCK + "/" + _CLOCK)
_CHANGE = re.compile(r"見合わ|辞退|変更のお知らせ|出演者変更|出演者の変更|欠席|休演|振替|不参加|"
                     r"開催中止|開催延期|出演中止|公演中止|公演延期|中止|延期|キャンセル|取りやめ")


class _Article(HTMLParser):
    """Keep the date, heading and only the single programme paragraph."""
    def __init__(self):
        super().__init__()
        self.depth = self.boxes = 0
        self.field = None
        self.parts = []
        self.values = {}

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        classes = (props.get("class") or "").split()
        if tag == "div" and "event_box" in classes:
            self.boxes += 1
            self.depth = 1
            return
        if not self.depth:
            return
        _require(tag not in ("s", "del", "strike") and "line-through" not in (props.get("style") or ""),
                 "公演の訂正あり")
        if tag == "div":
            self.depth += 1
        if tag in ("h2", "p") or (tag == "div" and "date" in classes):
            _require(self.field is None, "公演情報の入れ子")
            self.field, self.parts = tag, []
        elif tag == "br" and self.field:
            self.parts.append("\n")

    def handle_data(self, value):
        if not self.depth:
            return
        if self.field:
            self.parts.append(value)
        else:
            self.guard(value)

    @staticmethod
    def guard(value):
        # General contingencies do not announce an actual cancellation.
        for line in value.splitlines():
            line = "".join(line.split())
            if "場合がございます" not in line:
                _require(not _CHANGE.search(line), "開催・出演の変更を要確認")

    def handle_endtag(self, tag):
        if not self.depth:
            return
        if tag == self.field:
            value = "".join(self.parts).strip()
            self.field, self.parts = None, []
            self.guard(value)
            if tag == "p" and not value.startswith("■イベント概要"):
                return
            _require(tag not in self.values, "複数のイベント概要")
            self.values[tag] = value
        if tag == "div":
            self.depth -= 1


def parse(item: dict, raw: bytes) -> list[dict]:
    """Return the two scheduled sessions. Do not infer venue, actual attendance or performance history."""
    _require(isinstance(item, dict) and all(isinstance(item.get(k), str) for k in ("title","date","url")),
             "記事情報が不完全")
    url = _URL.fullmatch(item["url"])
    _require(url and isinstance(raw, bytes) and 0 < len(raw) <= 2_000_000 and b"</html>" in raw.lower(),
             "公式イベント記事を特定できません")
    listing = " ".join(item["title"].split())
    title = _TITLE.fullmatch(listing)
    _require(title and not re.search(r"https?://|応募|購入|抽選|予約|販売|チケット|非公開|限定公開|[\u202a-\u202e\u2066-\u2069]",
                                     listing, re.I), "発売記念イベントの開催告知を特定できません")
    article = _Article()
    article.feed(raw.decode("utf-8-sig"))
    article.close()
    fields = article.values
    _require(article.boxes == 1 and not article.depth and not article.field and set(fields) == {"p","h2","div"},
             "イベント概要を特定できません")
    published = date.fromisoformat(item["date"])
    _require(published.isoformat() == item["date"] and published.strftime("%y%m%d") == url[1]
             and fields["div"] == published.strftime("%Y/%m/%d update")
             and " ".join(fields["h2"].split()) == listing, "記事の日付・タイトルに差異")
    rows = [_norm(v) for v in fields["p"].splitlines() if v.strip()]
    _require(len(rows) == 6 and rows[0] == "■イベント概要" and rows[3] == "イベント内容:トーク&ミニライブ",
             "対象外のイベント構成")
    day = re.fullmatch(r"日程:(20[0-9]{2})年([0-9]{1,2})月([0-9]{1,2})日\(([月火水木金土日])(?:・祝)?\)", rows[1])
    place = re.fullmatch(r"場所:([一-龯ぁ-んァ-ヶー・a-zA-Z0-9 .-]{2,60})(?: ※.*)?", rows[2])
    times = _TIMES.fullmatch(rows[4].replace(" ", ""))
    actors = re.fullmatch(r"出演者:([^※]+?)" + _UPDATE, rows[5])
    _require(day and place and times and actors and not re.search(r"未定|応募|抽選|購入|販売|予約",place[1]),
             "日程・会場・予定者を要確認")
    event = date(*map(int, day.groups()[:3]))
    _require("月火水木金土日"[event.weekday()] == day[4] and 0 <= (event-published).days <= 730
             and times[1] < times[2] < times[3] < times[4], "曜日・時刻または開催日に差異")
    cast, idols = _roster([(None,actors[1].split("、"))])
    return [dict(title=title[1].strip()+" 発売記念イベント", slot=slot, date=event.isoformat(),
                 venue=place[1].strip(), start=start, cast=cast.copy(), idols=idols.copy(), url=item["url"])
            for slot,start in (("第一回",times[2]), ("第二回",times[4]))]
