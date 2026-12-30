"""Read-only adapters for three public concert information pages. No fetch or persistence.

Each row describes a scheduled performance, never actual attendance. A missing
cast list means only fictional idols were named, not that nobody will appear.
An incomplete or changed page raises ValueError for that URL only.
"""
from datetime import date
from html.parser import HTMLParser
import re
import unicodedata


ROOT = "https://idolmaster-official.jp/live_event/"
NINTH, ORCHESTRA, NOCTCHILL = URLS = tuple(
    ROOT + name + "/" for name in ("shinycolors_9th", "shinycolors_orchestra_RC", "283_noctchill")
)
_SHOWS = {
    NINTH: ("THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場", "東京体育館"),
    ORCHESTRA: ("THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord-", "パシフィコ横浜 国立大ホール"),
    NOCTCHILL: ("283 Production LIVE Performance noctchill", "ゼビオアリーナ仙台"),
}
# Lookup only validates an explicit credit. Never fill absent names from this list.
_CREDITS = {
    "イルミネーションスターズ": "関根瞳:櫻木真乃 近藤玲奈:風野灯織 峯田茉優:八宮めぐる",
    "アンティーカ": "礒部花凜:月岡恋鐘 菅沼千紗:田中摩美々 八巻アンナ:白瀬咲耶 希水しお:三峰結華 結名美月:幽谷霧子",
    "放課後クライマックスガールズ": "河野ひより:小宮果穂 白石晴香:園田智代子 永井真里子:西城樹里 丸岡和佳奈:杜野凛世 涼本あきほ:有栖川夏葉",
    "アルストロメリア": "黒木ほの香:大崎甘奈 前川涼子:大崎甜花 芝崎典子:桑山千雪",
    "ストレイライト": "田中有紀:芹沢あさひ 幸村恵理:黛冬優子 北原沙弥香:和泉愛依",
    "ノクチル": "和久井優:浅倉透 土屋李央:樋口円香 田嶌紗蘭:福丸小糸 岡咲美保:市川雛菜",
    "シーズ": "紫月杏朱彩:七草にちか 山根綺:緋田美琴",
    "コメティック": "川口莉奈:斑鳩ルカ 三川華月:鈴木羽那 小澤麗那:郁田はるき",
}
_UNITS = {unit: dict(pair.split(":") for pair in pairs.split()) for unit, pairs in _CREDITS.items()}
_ROLES = {name: part for unit in _UNITS.values() for name, part in unit.items()}
_NOTICE = re.compile(r"出演(?:を|の)?(?:辞退|取りやめ|見合わ|中止|中断|見送)|出演(?:者|キャスト)(?:の)?変更|"
                     r"出演キャンセル|出演取り消し|休演|欠席|不参加|公演(?:を)?(?:中止|延期)|振替公演|開催延期|"
                     r"公演の(?:中止|延期)のお知らせ|出演の取り止め|出演追加|追加出演|降板")
_DATE = r"(20[0-9]{2})年([0-9]{1,2})月([0-9]{1,2})日\(([月火水木金土日])(?:・祝)?\)"
_CLOCK = r"([01][0-9]:[0-5][0-9]|2[0-3]:[0-5][0-9])"


def _require(condition, reason):
    if not condition:
        raise ValueError(reason)


def _norm(s):
    return " ".join(unicodedata.normalize("NFKC", s).split())


class _Information(HTMLParser):
    """Read logical lines in the unique information panel, ignoring decorative content."""
    _breaks = {"div", "ul", "li", "dl", "dt", "dd", "p", "h2", "h3", "h4", "h5", "br"}

    def __init__(self):
        super().__init__()
        self.lines, self.words, self.page = [], [], []
        self.root = self.skip = None
        self.depth = 0
        self.date_heading = False

    def flush(self):
        value = _norm("".join(self.words))
        if value:
            self.lines.append(value)
        self.words.clear()

    def handle_starttag(self, tag, attrs):
        attrs = {key: value or "" for key, value in attrs}
        if self.skip:
            return
        if tag in ("script", "style", "template") or (self.depth and tag == "a"):
            self.skip = tag
            return
        if attrs.get("id") == "informationCol":
            _require(not self.root and tag in ("section", "div"), "公演概要の重複または形式変更")
            self.root = tag
            self.depth = 1
        elif self.depth and tag == self.root:
            self.depth += 1
        if not self.depth:
            return
        _require(tag not in ("del", "s", "strike") and "line-through" not in attrs.get("style", "").lower(),
                 "取消線のある公演概要")
        if tag == "h4":
            self.date_heading = "date" in attrs.get("class", "").split()
        if tag == "img" and self.date_heading:
            # Read the text label only. No src or other media URL is used.
            self.words.append(attrs.get("alt", ""))
        elif tag == "br" and attrs.get("class") in ("sp", "pc"):
            self.words.append(" ")
        elif tag in self._breaks:
            self.flush()

    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip:
                self.skip = None
            return
        if not self.depth:
            return
        if tag in self._breaks or tag == self.root:
            self.flush()
        if tag == "h4":
            self.date_heading = False
        if tag == self.root:
            self.depth -= 1

    def handle_data(self, data):
        if not self.skip:
            self.page.append(data)
            if self.depth:
                self.words.append(data)


def _after(lines, label):
    _require(lines.count(label) == 1, "項目の欠落または重複: " + label)
    rows = lines[lines.index(label)+1:]
    _require(rows, "項目が空です: " + label)
    return rows


def _until_note(lines):
    for n, text in enumerate(lines):
        if text.startswith("※"):
            return lines[:n]
    raise ValueError("公演概要の注記を識別できません")


def _when(text, *, prefix=False):
    clocks = ("開場" + _CLOCK + "/開演" + _CLOCK if prefix else _CLOCK + "開場/" + _CLOCK + "開演")
    match = re.fullmatch(_DATE + clocks, text.replace(" ", ""))
    _require(match, "公演日または開演時刻が不明")
    day = date(*map(int, match.groups()[:3]))
    _require(day.year == 2027 and "月火水木金土日"[day.weekday()] == match[4] and match[5] < match[6],
             "曜日・年または開場順が不一致")
    return day, match[6]


def _roster(groups):
    cast, idols = [], []
    for unit, credits in groups:
        for credit in credits:
            pair = re.fullmatch(r"([^()]+)\(([^()]+)役\)", credit.replace(" ", ""))
            lookup = _UNITS[unit] if unit else _ROLES
            _require(pair and lookup.get(pair[1]) == pair[2] and pair[1] not in cast,
                     "出演者の重複・役名の不一致または未確認の表記")
            cast.append(pair[1])
            idols.append(pair[2])
    _require(cast, "出演予定の記載なし")
    return cast, idols


def _ninth(lines):
    dates = _until_note(_after(lines, "開催日時"))
    credits = _until_note(_after(lines, "出演者"))
    width = 1 + len(_UNITS)*2
    _require(len(dates) == 2 and len(credits) == 2*width, "日数またはユニットの欠落")
    for i, text in enumerate(dates):
        day, start = _when(text)
        block = credits[i*width:(i+1)*width]
        slot = "DAY" + str(i+1)
        weekday = ("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN")[day.weekday()]
        _require(block[0] == f"{slot} {day.year}.{day.month}.{day.day} {weekday}", "公演日と出演欄が不一致")
        _require(block[1::2] == list(_UNITS), "出演ユニット名が不一致")
        cast, idols = _roster((unit, names.split("/")) for unit, names in zip(block[1::2], block[2::2]))
        _require(len(cast) == (26, 27)[i], "発表人数の変動を要確認")
        yield day, slot, start, cast, idols


def _orchestra(lines):
    dates = _until_note(_after(lines, "日程"))
    credits = _until_note(_after(_after(lines, "出演者"), "歌唱"))
    _require(len(dates) == 3 and len(credits) == 10, "昼夜の予定または歌唱者の記載を要確認")
    for i, slot in enumerate(("昼公演", "夜公演")):
        _require(dates[i+1].startswith(slot) and credits[i*5] == slot, "昼夜の区分が不一致")
        day, start = _when(dates[0] + dates[i+1][len(slot):])
        cast, idols = _roster([(None, credits[i*5+1:i*5+5])])
        yield day, slot, start, cast, idols


def _noctchill(lines):
    schedule = _until_note(_after(lines, "開催日時"))
    idols = _after(lines, "出演アイドル")[0].replace(" ", "").split("/")
    _require(len(schedule) == 8 and len(idols) == 4 and set(idols) == set(_UNITS["ノクチル"].values()),
             "公演数または出演アイドルを要確認")
    _require("出演者" not in lines, "キャストの発表を要確認")
    for i, number in enumerate("一二三四"):
        slot = schedule[i*2]
        _require(re.fullmatch("第" + number + r"公演「[ぁ-んァ-ヶ一-龯々ー]{1,32}」", slot), "公演区分が不一致")
        day, start = _when(schedule[i*2+1], prefix=True)
        yield day, slot, start, [], idols.copy()


def parse(url: str, raw: bytes) -> list[dict]:
    """Return announced schedules in JST, not registration instructions or attendance history."""
    _require(url in URLS and isinstance(raw, bytes) and 0 < len(raw) <= 2_000_000, "対象外のURLまたはデータ")
    doc = _Information()
    doc.feed(raw.decode("utf-8-sig"))
    doc.close()
    _require(doc.root and doc.depth == 0 and not doc.skip, "公演概要を読み取れません")
    _require(not _NOTICE.search(_norm("".join(doc.page)).replace(" ", "")), "出演・開催の変更を要確認")
    title, venue = _SHOWS[url]
    listed_title = _after(doc.lines, "公演タイトル" if url == ORCHESTRA else "公演名")[0]
    listed_place = _after(doc.lines, "会場" if url == ORCHESTRA else "開催場所")[0]
    _require((listed_title, listed_place) == (title, venue), "公演名または会場を要確認")
    adapter = {NINTH: _ninth, ORCHESTRA: _orchestra, NOCTCHILL: _noctchill}[url]
    rows = [dict(title=listed_title, slot=slot, date=day.isoformat(), venue=listed_place,
                 start=start, cast=cast, idols=idols, url=url)
            for day, slot, start, cast, idols in adapter(doc.lines)]
    times = [(r["date"], r["start"]) for r in rows]
    _require(times == sorted(set(times)), "日程の順番または重複を確認")
    if url == NINTH:
        _require(times[0][0] != times[1][0], "両日が同じ日付です")
    if url == NOCTCHILL:
        _require(times[0][0] == times[1][0] < times[2][0] == times[3][0], "公演日と各回を要確認")
    return rows
