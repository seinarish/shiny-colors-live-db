from datetime import date
from contextlib import redirect_stdout
from io import StringIO
from unittest import TestCase
from unittest.mock import patch
import refresh

DAY = date(2026, 12, 25)


def entry(i):
    return {"title": f"CD {i}", "date": "2026-12-10", "url": f"https://shinycolors.lantis.jp/releaseinfo/lacm-{i}/"}


class Feed(TestCase):
    def setUp(self):
        self.sources = {key: (url, lambda f: f(), guard)
                        for key, (url, _, guard) in refresh.SOURCES.items() if key == "releases"}
        self.old = {"version": 1, "sources": {"releases": {"checked":"2026-12-24", "items":[entry(1)]}}}

    def run_once(self, old, rows):
        with patch.object(refresh, "SOURCES", self.sources), redirect_stdout(StringIO()):
            return refresh.refresh(old, DAY, lambda: rows)[0]

    def test_latest_and_idempotent(self):
        fixed = dict(entry(1), title="Corrected")
        result = self.run_once(self.old, [entry(2), fixed])
        self.assertEqual(result["sources"]["releases"]["items"], [entry(2), fixed])
        self.assertEqual(self.old["sources"]["releases"]["items"], [entry(1)])
        self.assertEqual(self.run_once(result, [fixed]), result)

    def test_invalid_incoming_fails_closed(self):
        for rows in [[], [entry(1),entry(1)], [dict(entry(1), url="https://example.org")],
                     [dict(entry(1), date="2027-02-29")], [dict(entry(1), extra=1)],
                     [dict(entry(1), title="<img>")], [dict(entry(1),title="非公開")]]:
            with self.assertRaises(RuntimeError):
                self.run_once(self.old, rows)

    def test_invalid_previous_stops_write(self):
        with self.assertRaises(ValueError):
            self.run_once({"version": 2, "sources": {}}, [entry(2)])

    def test_partial_failure_keeps_last_check(self):
        self.sources["music"] = ("",lambda f: [],refresh.music._ARTICLE)
        previous = {"checked":"2026-12-23", "items":[dict(entry(3),url="https://shinycolors.lantis.jp/event/261210_01/")]}
        self.old["sources"]["music"] = previous
        result = self.run_once(self.old, [entry(2)])
        self.assertEqual(result["sources"]["music"], previous)
        self.assertEqual(result["sources"]["releases"]["checked"], DAY.isoformat())

    def test_only_fixed_sources(self):
        with self.assertRaises(ValueError):
            refresh.fetch("https://example.org/")

    def test_radio_with_channel_down_and_replaced_recording(self):
        title="【シャニラジHBTK】はばたきラジオステーション #414【アイドルマスター】"
        old=dict(entry(1),title=title,url="https://www.youtube.com/watch?v=aaaaaaaaaaa")
        new=dict(old,url="https://www.youtube.com/watch?v=bbbbbbbbbbb")
        previous={"checked":"2026-12-24","items":[old]}
        self.old["sources"].update(radio=previous,video=previous)
        self.sources["video"]=("",lambda f: [],refresh.brand.VIDEO_URL)
        self.sources["radio"]=("",lambda f: [new],refresh.brand.VIDEO_URL)
        result=self.run_once(self.old,[entry(1)])
        self.assertEqual(result["sources"]["video"],previous)
        self.assertEqual(result["sources"]["radio"]["items"],[new])
        self.sources["radio"]=("",lambda f: [new,old],refresh.brand.VIDEO_URL)
        self.assertEqual(self.run_once(self.old,[entry(2)])["sources"]["radio"],previous)

    def test_migrate_five_sources_no_radio_does_not_erase_other_rows(self):
        self.sources["radio"]=("",lambda f: [],refresh.brand.VIDEO_URL)
        result=self.run_once(self.old,[entry(2)])
        self.assertNotIn("radio",result["sources"])
        self.assertEqual(result["sources"]["releases"]["items"],[entry(2),entry(1)])
