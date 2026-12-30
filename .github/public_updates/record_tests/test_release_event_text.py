"""Offline parser tests; no network or real article fixtures."""
from unittest import TestCase

from sources.release_event_text import parse


ITEM = dict(title="「THE IDOLM@STER SHINY COLORS Song for Prism Test / Demo」発売記念イベントの開催が決定！ ※2026/8/31更新",
            date="2026-06-23", url="https://shinycolors.lantis.jp/event/260623_1/")
HTML = f"""<html><div class="event_box info">
<div class="date">2026/06/23 update</div><h2>{ITEM["title"]}</h2>
<p>■イベント概要<br />日程：2026年11月22日(日)<br />
場所：都内某所 ※備考<br />イベント内容：トーク&#038;ミニライブ<br />
開場/開演時間：【第一回】14:15/15:00　【第二回】16:45/17:30<br />
出演者：丸岡 和佳奈 (杜野 凛世役)、希水しお（三峰 結華役）　※2026/8/31更新</p>
<p>※中止となる場合がございます。</p>
</div></html>"""


class EventTextTest(TestCase):
    def test_event_not_posting_and_only_metadata(self):
        rows = parse(ITEM,HTML.encode())
        self.assertEqual([(r["slot"],r["date"],r["start"]) for r in rows],
                         [("第一回","2026-11-22","15:00"),("第二回","2026-11-22","17:30")])
        self.assertEqual(rows[0],dict(title="Song for Prism Test / Demo 発売記念イベント",
            slot="第一回",date="2026-11-22",start="15:00",venue="都内某所",
            cast=["丸岡和佳奈","希水しお"],idols=["杜野凛世","三峰結華"],url=ITEM["url"]))

    def test_wrong_page(self):
        for item in ({}, dict(ITEM,date="2026-06-22"), dict(ITEM,url=ITEM["url"]+"?bad"),
                     dict(ITEM,title=ITEM["title"].replace("Demo","Other"))):
            with self.assertRaises(ValueError):
                parse(item,HTML.encode())
        for bad in [HTML+HTML, HTML[:-8], "<html></html>"]:
            with self.assertRaises(ValueError):
                parse(ITEM,bad.encode())

    def test_changed_event(self):
        for old,new in [("都内某所","未定"), ("凛世","凜世"), ("希水しお","別名"), ("第二回","第三回"),
                        ("14:15","15:30"),("11月22日(日)","11月22日(土)"),("丸岡 和佳奈","<del>丸岡 和佳奈</del>"),
                        ("■イベント概要","詳細未定"), ("<p>※","<p>開催中止のお知らせ</p><p>※"),
                        ("<p>※","<p>出演者の変更</p><p>※")]:
            with self.subTest(old=old), self.assertRaises(ValueError):
                parse(ITEM,HTML.replace(old,new).encode())
