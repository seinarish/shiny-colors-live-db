import unittest
from unittest.mock import Mock
from xml.sax.saxutils import escape

from sources import brand


CHANNEL = "UCe3uJZIjfYwNNR0S6W3GvEA"
VIDEO = "AbC-dEf_123"
LINK = "https://www.youtube.com/watch?v=" + VIDEO


def entry(title="【まったりHBTK】放送回より", video=VIDEO, path="shorts/", stamp="2026-04-30T15:00:00+00:00"):
    return f"""<entry>
        <id>yt:video:{video}</id><yt:videoId>{video}</yt:videoId>
        <yt:channelId>{CHANNEL}</yt:channelId>
        <title>{escape(title)}</title>
        <link rel="alternate" href="https://www.youtube.com/{path}{video}"/>
        <published>{stamp}</published>
        <updated>2026-07-03T11:00:00Z</updated>
        <summary>別の作品や広告の説明は利用しない</summary>
        </entry>"""


def feed(*entries):
    return f"""<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015"
             xmlns="http://www.w3.org/2005/Atom">
        <yt:channelId>{CHANNEL[2:]}</yt:channelId>
        <link rel="alternate" href="https://www.youtube.com/channel/{CHANNEL}"/>
        {''.join(entries)}
        </feed>""".encode()


class BrandNewsTest(unittest.TestCase):
    def test_radio_uses_no_image_and_only_numbered_show(self):
        title = "【シャニラジHBTK】はばたきラジオステーション #401【アイドルマスター】"
        raw = feed(entry(title, path="watch?v="), entry(title + " 切り抜き", "X0123456789"),
                   entry("【まったりHBTK】#400 より", "Y0123456789"))
        raw = raw.replace(CHANNEL[2:].encode()+b"</yt:channelId>", CHANNEL.encode()+b"</yt:channelId>", 1)
        raw = raw.replace(b"<entry>", b"<id>yt:playlist:PLVWdhK_WANzc</id><yt:playlistId>PLVWdhK_WANzc</yt:playlistId><entry>", 1)
        get = Mock(return_value=raw)
        self.assertEqual(brand.radio(get), [{"title":title,"date":"2026-05-01","url":LINK}])
        get.assert_called_once_with(brand.RADIO_URL)
        for bad in [raw.replace(b"PLVWdhK_WANzc", b"other"), raw.replace(CHANNEL.encode(), b"another"),
                    raw.replace(b"watch?v=", b"shorts/"), raw.replace(b"#401",b"#0"),
                    raw.replace(b"</feed>",entry(title,video="Z0123456789",path="watch?v=").encode()+b"</feed>")]:
            with self.assertRaises(ValueError):
                brand.radio(lambda _: bad)

    def test_jst_and_canonical_links(self):
        request = Mock(return_value=feed(
            entry("【シャニマス】生配信 & ライブ", "X0123456789", "watch?v=", "2026-04-30T14:59:59Z"),
            entry(),
        ))
        self.assertEqual(brand.news(request), [
            {"title": "【まったりHBTK】放送回より", "date": "2026-05-01", "url": LINK},
            {"title": "【シャニマス】生配信 & ライブ", "date": "2026-04-30",
             "url": "https://www.youtube.com/watch?v=X0123456789"},
        ])
        request.assert_called_once_with("https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL)

    def test_topic_and_brand(self):
        excluded = ["別ブランドのライブ", "【シャニマス】衣装紹介", "シャニマス生配信 ガシャ",
                    "シャニソン ライブ 有償", "シャニラジ グッズ", "【シャニマス】非公開MV"]
        raw = feed(entry("SHINY COLORS 楽曲MV"), *[entry(t, f"{i:011d}") for i, t in enumerate(excluded)])
        self.assertEqual([r["url"] for r in brand.news(lambda _: raw)], [LINK])

    def test_invalid_feed_is_never_published(self):
        valid = feed(entry())
        for raw in (b"", b"<html/>", valid[:-18], b"<!DOCTYPE feed>" + valid, feed(), feed(entry("別作品")),
                    feed(entry(), entry()), feed(entry(video="bad")), feed(entry(stamp="2026-02-30T00:00:00Z")),
                    feed(entry("シャニラジ <script>")), feed(entry(path="redirect/")),
                    valid.replace(b"youtube.com/shorts", b"youtube.com.example/shorts"),
                    valid.replace(CHANNEL.encode(), b"untrusted-channel"),
                    valid.replace(b"yt:video:AbC", b"yt:video:ABC")):
            with self.subTest(raw=raw[:60]), self.assertRaises(ValueError):
                brand.news(lambda _: raw)

    def test_public_matcher(self):
        self.assertTrue(brand.VIDEO_URL.fullmatch(LINK))
        for url in (LINK[:-1], LINK + "&t=1", LINK + "#extra", LINK.replace("https:", "http:"),
                    LINK.replace("youtube.com", "youtube.com.example")):
            self.assertIsNone(brand.VIDEO_URL.fullmatch(url))
