import unittest
from unittest.mock import Mock, call

from sources import comics


EPISODE_ID = "12207421984673939271"
RSS_URL = "https://www.sunday-webry.com/episode/" + EPISODE_ID
ITEM = f"""<item>
  <title>25th page：例①</title><link>{RSS_URL}</link>
  <guid>sunday_webry:episode:{EPISODE_ID}</guid>
  <pubDate>Fri, 18 Dec 2026 15:00:00 +0000</pubDate>
  <description>本文</description>
  <enclosure url="https://example.com/image"/>
</item>"""
RSS = f"<rss><channel><title>サンデーうぇぶり（事務的光空記録）</title>{ITEM}</channel></rss>"
WALKER_PATH = "/detail/KC_005662_S/episodes/KC_0056620004100041_E?co=true&episodeType=latest"
CARD = f"""<a href="{WALKER_PATH.replace('&', '&amp;')}">
  <div><img src="https://example.com/cover"></div>
  <time dateTime="2026-12-29">2026年12月29日</time>
  <div class="EpisodeThumbnail_title__a1b2">#30 試験【後編】　</div>
</a>"""


class TestComics(unittest.TestCase):
    def test_feeds_use_only_the_two_fixed_urls_and_return_metadata(self):
        fetch = Mock(side_effect=[RSS.encode(), CARD.encode()])
        self.assertEqual(comics.serials(fetch), [
            {"title": "コヒーレントライト 第30話 試験【後編】", "date": "2026-12-29",
             "url": "https://comic-walker.com" + WALKER_PATH},
            {"title": "事務的光空記録 第25話 例①", "date": "2026-12-19", "url": RSS_URL},
        ])
        self.assertEqual(fetch.call_args_list, [call(comics.SUNDAY_URL), call(comics.WALKER_URL)])

    def test_extra_and_split_episodes(self):
        for raw, expected in [("16.5th page : 試験 (前編)", "第16.5話 試験 (前編)"),
                              ("Extra page #6", "Extra page #6")]:
            page = RSS.replace("25th page：例①", raw)
            self.assertEqual(comics.sunday(lambda _: page.encode())[0]["title"], "事務的光空記録 " + expected)
        page = CARD.replace("#30 試験【後編】", "記念イラスト")
        self.assertEqual(comics.walker(lambda _: page.encode())[0]["title"], "コヒーレントライト 記念イラスト")

    def test_fail_closed_for_wrong_series_ambiguous_or_malformed_rss(self):
        for xml in ("", "<rss/>", RSS[:-3], RSS.replace(ITEM, ""), RSS.replace(ITEM, ITEM * 2),
                    RSS.replace("事務的光空記録", "別作品"), RSS.replace("www.sunday-webry.com", "example.com"),
                    RSS.replace("episode/" + EPISODE_ID, "episode/12345678901234567890"),
                    RSS.replace("25th page：例①", "&lt;script&gt;"), RSS.replace("+0000", ""),
                    "<!DOCTYPE rss>" + RSS):
            with self.subTest(xml=xml[:75]), self.assertRaises(ValueError):
                comics.sunday(lambda _: xml.encode())

    def test_fail_closed_for_incomplete_or_untrusted_comicwalker_cards(self):
        for html in ("", "<html>blocked</html>", CARD * 2, CARD + CARD[:-4],
                     CARD.replace("2026-12-29", "2026-02-30"), CARD.replace("dateTime", "data-date"),
                     CARD.replace("title__", "new__"), CARD.replace("KC_005662_S", "KC_000000_S"),
                     CARD.replace("co=true", "co=https://example.com"), CARD.replace("試験", "&lt;br&gt;"),
                     CARD.replace("試験", "https://example.com")):
            with self.subTest(html=html[:90]), self.assertRaises(ValueError):
                comics.walker(lambda _: html.encode())

    def test_failed_requests_propagate(self):
        for read in (comics.sunday, comics.walker):
            with self.assertRaises(TimeoutError):
                read(Mock(side_effect=TimeoutError))


if __name__ == "__main__":
    unittest.main()
