"""Shiny Colors music, live shows and broadcasts in the official channel's Atom feed."""
import re
import unicodedata
from datetime import datetime, timedelta, timezone
from xml.etree import ElementTree as ET


_CHANNEL = "UCe3uJZIjfYwNNR0S6W3GvEA"
_HOST = "https://www.youtube.com/"
URL = _HOST + "feeds/videos.xml?channel_id=" + _CHANNEL
_PLAYLIST = "PLVWdhK_WANzc"
RADIO_URL = _HOST + "feeds/videos.xml?playlist_id=" + _PLAYLIST
MAIN = re.compile(r"【シャニラジHBTK】はばたきラジオステーション\s*#([1-9][0-9]{0,5})【アイドルマスター】")
VIDEO_URL = re.compile(r"https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}")
_ATOM = "{http://www.w3.org/2005/Atom}"
_YT = "{http://www.youtube.com/xml/schemas/2015}"
_JST = timezone(timedelta(hours=9))
_BRAND = re.compile(r"シャニ(?:マス|ソン|アニ)|シャイニーカラーズ|shiny\s*colors|283(?:プロ|production)|refrac7ions", re.I)
_RADIO = re.compile(r"シャニラジ|はばたきラジオ|HBTK", re.I)
_PROGRAM = re.compile(r"ライブ|公演|演奏|生配信|生放送|番組|ラジオ|楽曲|試聴|歌唱|ミュージック|ダイジェスト|LIVE|concert|MV|music video", re.I)
_EXCLUDE = re.compile(
    r"ガ[シチ]ャ|課金|ジュエル|有償|無料\d+連|抽選|くじ|福袋|販売|物販|通販|グッズ|購入|予約|"
    r"特典|受注|チケット|キャンペーン|プレゼント|限定公開|非公開|メンバーシップ|gacha|lottery|merchandise",
    re.I,
)


def _field(node, tag):
    fields = node.findall(tag)
    if len(fields) != 1 or len(fields[0]) or not (fields[0].text or "").strip():
        raise ValueError("Invalid official video field")
    return fields[0].text.strip()


def _link(node):
    links = node.findall(_ATOM + "link[@rel='alternate']")
    if len(links) != 1:
        raise ValueError("Expected exactly one alternate link")
    return links[0].get("href")


def _read(raw, playlist):
    if not isinstance(raw, bytes) or not 1 <= len(raw) <= 4_000_000:
        raise ValueError("Invalid official video feed size")
    xml = raw.decode("utf-8-sig")
    if "<!DOCTYPE" in xml or "<!ENTITY" in xml or "\x00" in xml:
        raise ValueError("Unsupported XML declaration")
    try:
        root = ET.fromstring(xml)
    except ET.ParseError as exc:
        raise ValueError("Invalid official video XML") from exc
    if root.tag != _ATOM + "feed":
        raise ValueError("Unexpected feed")
    if playlist:
        if (_field(root, _YT + "channelId") != _CHANNEL or
                _field(root, _YT + "playlistId") != _PLAYLIST or
                _field(root, _ATOM + "id") != "yt:playlist:" + _PLAYLIST):
            raise ValueError("Unexpected radio playlist")
    # YouTube sometimes omits the UC prefix on the channel feed, but not on entries.
    elif (_link(root) != _HOST + "channel/" + _CHANNEL
          or _field(root, _YT + "channelId") not in {_CHANNEL, _CHANNEL[2:]}):
        raise ValueError("Unexpected official channel")
    entries = root.findall(_ATOM + "entry")
    if not 1 <= len(entries) <= 100:
        raise ValueError("Unexpected official channel listing size")
    seen = set()
    numbers = set()
    rows = []
    for entry in entries:
        title = _field(entry, _ATOM + "title")
        if playlist:
            match = MAIN.fullmatch(title)
            if not match:
                continue
            if match[1] in numbers:
                raise ValueError("Ambiguous radio episode")
            numbers.add(match[1])
        video = _field(entry, _YT + "videoId")
        url = _HOST + "watch?v=" + video
        allowed = {url} if playlist else {url, _HOST + "shorts/" + video, _HOST + "live/" + video}
        if (not VIDEO_URL.fullmatch(url) or video in seen
                or _field(entry, _YT + "channelId") != _CHANNEL
                or _field(entry, _ATOM + "id") != "yt:video:" + video
                or _link(entry) not in allowed):
            raise ValueError("Unexpected official video link")
        seen.add(video)
        published = _field(entry, _ATOM + "published")
        if not re.fullmatch(r"20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:Z|\+00:00)", published):
            raise ValueError("Invalid official video timestamp")
        day = datetime.fromisoformat(published).astimezone(_JST).date().isoformat()
        norm = unicodedata.normalize("NFKC", title)
        if _EXCLUDE.search(norm) or not (_RADIO.search(norm) or (_BRAND.search(norm) and _PROGRAM.search(norm))):
            continue
        if len(title) > 300 or re.search(r"[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?://", norm, re.I):
            raise ValueError("Invalid official video title")
        rows.append({"title": title, "date": day, "url": url})
    if not rows:
        raise ValueError("No matching broadcasts in the current window")
    return sorted(rows, key=lambda row: row["date"], reverse=True)


def news(fetch):
    return _read(fetch(URL), False)


def radio(fetch):
    # An image, description or start time is never required for a public listing.
    return _read(fetch(RADIO_URL), True)
