import unittest

from sources import music


def page(*blocks):
    return ("<html>" + "".join(blocks) + "</html>").encode()


def product(code="test-1", title="Example"):
    url = music.RELEASES + code + "/"
    return f"""
        <div class="release_box info">
          <div><a href="{url}"><img></a>
            <div><a href="https://example.org/share">Share</a></div>
          </div>
          <div class="titles">
            <div class="date">2026.09.06</div>
            <h2>{title}</h2>
          </div>
          <div class="release_contents">
            <p>アーティスト：Example</p>
            <p>発売日：2026/9/6<br>品番：{code}</p>
            <p><a href="{url}">詳細</a></p>
          </div>
        </div>"""


def article(path="event/260622_1/", title="開催決定"):
    return f"""<dt>2026.06.22 update</dt>
        <dd><a href="{music.HOME}{path}">{title}<span><img></span></a></dd></dd>"""


class MusicTests(unittest.TestCase):
    def test_fixed_sources_and_same_day_releases(self):
        calls = []
        data = {
            music.RELEASES: page(product("test-1_2", "A<br>B &amp; C"), product("test-3")),
            music.HOME: page(article()),
        }

        def fetch(url):
            calls.append(url)
            return data[url]

        rows = music.releases(fetch)
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0], {"title": "A B & C", "date": "2026-09-06",
                                  "url": music.RELEASES + "test-1_2/"})
        self.assertEqual(rows[1]["date"], rows[0]["date"])
        self.assertEqual(music.news(fetch)[0]["title"], "開催決定")
        self.assertEqual(calls, [music.RELEASES, music.HOME])

    def test_news_and_release_dates_are_distinct(self):
        raw = page('<dt>2026.06.22</dt><dd><a href="/releaseinfo/test-1/">盤</a></dd>',
                   article("event/260622_1/", "9月公演 ※7/1更新"), article("goods/260622_2/"),
                   article("extra/260622_3/"))
        rows = music.news(lambda _: raw)
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0]["date"], "2026-06-22")
        self.assertEqual(rows[0]["title"], "9月公演 ※7/1更新")
        self.assertEqual(rows[0]["url"], music.HOME + "event/260622_1/")

    def test_bad_response_fails_closed(self):
        def fail_fetch(_):
            raise TimeoutError

        for parse, block in ((music.releases, product()), (music.news, article())):
            for raw in (page(), page(block)[:-7], page(block, block),
                        page(block.replace(music.HOME, music.HOME[:-1] + ".example.org/")),
                        page(block.replace('1/"', '1/?open=1"'))):
                with self.subTest(parse=parse.__name__, raw=raw[:80]), self.assertRaises(ValueError):
                    parse(lambda _: raw)
            with self.assertRaises(TimeoutError):
                parse(fail_fetch)

    def test_reject_inconsistent_or_partial_releases(self):
        for bad in (product().replace("9/6", "9/7"), product().replace("9/6", "9/31"),
                    product().replace("test-1/", "test-2/", 1),
                    product().replace("発売日", "更新日"), product().rstrip()[:-6],
                    product(title="&lt;script&gt;")):
            with self.subTest(bad=bad[:90]), self.assertRaises(ValueError):
                music.releases(lambda _: page(product("ok"), bad))

    def test_reject_unpaired_announcement(self):
        for bad in (article("event/260623_1/"), article("other/260622_1/"),
                    article(title=" "), article().split("<dd>")[0]):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                music.news(lambda _: page(article("goods/260622_1/"), bad))


if __name__ == "__main__":
    unittest.main()
