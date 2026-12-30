"""Offline tests with synthetic HTML; no network, images or application data required."""
from unittest import TestCase

from sources import live_metadata as live


def document(url, schedule, roster):
    title, venue = live._SHOWS[url]
    orchestra = url == live.ORCHESTRA
    first, second, third = (("公演タイトル", "会場", "日程") if orchestra else
                            ("公演名", "開催場所", "開催日時"))
    return f"""<section id="informationCol">
        <dt>{first}</dt><dd>{title}</dd>
        <dt>{second}</dt><dd>{venue} <a href="/map">MAP</a></dd>
        <dt>{third}</dt><dd>{schedule}<ul><li>※時間は予定です</li></ul></dd>
        {roster}<ul><li>※出演者は予告なく変更となる場合がございます。</li></ul>
        </section>"""


def ninth():
    days = "<p>2027年4月17日(土) 17:00開場 / 18:00開演</p><p>2027年4月18日(日) 16:00開場 / 17:00開演</p>"
    roster = "<h3>出演者</h3>"
    for i, day in enumerate(("2027.4.17 SAT", "2027.4.18 SUN"), 1):
        # The dates are provided as text in alt attributes, without src.
        roster += f'<h4 class="date"><img alt="DAY{i} {day}"></h4>'
        for label, unit in live._UNITS.items():
            names = "／".join(f"<span>{name}({role}役)</span>" for name, role in unit.items()
                             if name != "白石晴香" and not (i == 1 and name == "和久井優"))
            roster += f"<dt>{label}</dt><dd>{names}</dd>"
    return document(live.NINTH, days, roster)


def orchestra():
    days = "2027年3月22日(月・祝)<br>昼公演　12:00開場／13:00開演<br>夜公演　17:00開場／18:00開演"
    roster = """<dt>出演者</dt><dd><h4>指揮 ／ 他の方</h4>
    <p>他の方（指揮）</p><h4>歌唱</h4>
    <h5>昼公演</h5>礒部 花凜（月岡 恋鐘役）<br>幸村 恵理（黛 冬優子役）<br>
    和久井 優（浅倉 透役）<br>山根 綺（緋田 美琴役）
    <h5>夜公演</h5>関根 瞳（櫻木 真乃役）<br>涼本 あきほ（有栖川 夏葉役）<br>
    前川 涼子（大崎 甜花役）<br>川口 莉奈（斑鳩 ルカ役）</dd>"""
    return document(live.ORCHESTRA, days, roster)


def noctchill():
    days = "".join(f"<dt>第{number}公演「試験」</dt>"
                   f"<dd>2027年3月{day} 開場{hour}:00 / 開演{hour+1}:00</dd>"
                   for number, day, hour in zip("一二三四", ("27日(土)", "27日(土)", "28日(日)", "28日(日)"),
                                                (12, 16, 12, 16)))
    return document(live.NOCTCHILL, days, "<dt>出演アイドル</dt><dd>浅倉 透 / 樋口 円香 / 福丸 小糸 / 市川 雛菜</dd>")


class LiveMetadataTest(TestCase):
    def test_day_specific_cast(self):
        days = live.parse(live.NINTH, ninth().encode())
        self.assertEqual([(x["slot"],x["date"],x["start"],len(x["cast"])) for x in days],
                         [("DAY1","2027-04-17","18:00",26),("DAY2","2027-04-18","17:00",27)])
        self.assertNotIn("和久井優", days[0]["cast"])
        self.assertIn("和久井優", days[1]["cast"])
        self.assertIn("希水しお", days[0]["cast"])
        self.assertEqual(set(days[0]), {"title","venue","date","slot","start","cast","idols","url"})

    def test_orchestra_only_singers(self):
        noon, night = live.parse(live.ORCHESTRA, orchestra().encode())
        self.assertEqual(noon["date"], night["date"])
        self.assertEqual([noon["start"],night["start"]], ["13:00","18:00"])
        self.assertEqual(noon["cast"], ["礒部花凜","幸村恵理","和久井優","山根綺"])
        self.assertEqual(night["cast"], ["関根瞳","涼本あきほ","前川涼子","川口莉奈"])

    def test_noctchill_only_idol_names(self):
        rows = live.parse(live.NOCTCHILL, noctchill().encode())
        self.assertEqual(len({(x["slot"],x["date"]) for x in rows}), 4)
        self.assertTrue(all(not x["cast"] and len(x["idols"]) == 4 for x in rows))

    def test_reject_invalid_source_and_changed_page(self):
        for url, body in ((live.NINTH+"?x", ninth()), (live.NINTH, orchestra()),
                          (live.NINTH, ninth()*2), (live.ORCHESTRA, orchestra()[:-11]),
                          (live.NOCTCHILL, noctchill().replace("開演13", "開演25"))):
            with self.subTest(url=url), self.assertRaises(ValueError):
                live.parse(url, body.encode())

    def test_reject_cancelled_and_ambiguous_credits(self):
        for notice in ("出演見合わせのお知らせ", "公演中止のお知らせ", "出演者変更のお知らせ", "休演"):
            with self.assertRaises(ValueError):
                live.parse(live.ORCHESTRA, (f"<p>{notice}</p>" + orchestra()).encode())
        for before, after in [("関根 瞳","礒部 花凜"), ("花凜", "花凛"),
                              ("山根 綺（緋田 美琴役）","<del>山根 綺（緋田 美琴役）</del>"),
                              ("月・祝","日"), ("国立大ホール", "別会場"), ("夜公演", "昼公演")]:
            with self.subTest(before=before), self.assertRaises(ValueError):
                live.parse(live.ORCHESTRA, orchestra().replace(before,after).encode())

    def test_reject_missing_date_and_unverified_idol(self):
        for before, after in (("DAY1","DAY2"), ("2027.4.17 SAT","2027.4.18 SUN"), ("SAT",""),
                              ("希水しお", "成海瑠奈"), ("<span>関根瞳(櫻木真乃役)</span>／", "")):
            with self.subTest(before=before), self.assertRaises(ValueError):
                live.parse(live.NINTH, ninth().replace(before,after).encode())
        with self.assertRaises(ValueError):
            live.parse(live.NOCTCHILL, noctchill().replace("浅倉 透", "和久井 優").encode())
