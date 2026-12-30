import unittest

from sources import track_metadata as tm


ITEM = dict(title='Test / Album', url=tm.LIST+'lacz-12345_6/', date='2026-12-22')
META = '<p>アーティスト：Team<br>仮名（CV.架空）</p><p>発売日：2026/12/22<br>品番：LACZ-12345〜6</p>'


def page(body, label='INDEX'):
    return (f'<html><meta property="og:url" content="{ITEM["url"]}"><h2>{ITEM["title"]}</h2>'
            f'{META}<h3>{label}</h3><p>{body}</p><h3>INFO</h3>4. ignore</html>').encode()


class TextTracks(unittest.TestCase):
    def test_titles_and_credits(self):
        raw = page('1. A / B<br>作詞：Writer<br>歌：Singer<br>02 Track / Artist (CV.Actor)<br>'
                   '3．Answer / Team<br>4. No Credit<br>5. No Credit (Off Vocal)')
        product = tm.parse(ITEM, raw)
        self.assertEqual(product['code'], 'LACZ-12345〜6')
        self.assertEqual(product['artist'], 'Team')
        self.assertEqual(product['tracks'][0]['title'], 'A / B')
        self.assertEqual([row['singer'] for row in product['tracks']], ['Singer', 'Artist (CV.Actor)', 'Team', '', ''])

    def test_no_image_dependency_and_solo_label(self):
        body = '[Disc1]<br>01.曲 (仮名Ver.)<br>[Disc2]<br>01 曲 (別人Ver.)'
        base = tm.parse(ITEM, page(body, ''))
        self.assertEqual(base, tm.parse(ITEM, page(body, '<img alt="インデックス" src="https://example.invalid/">')))
        self.assertEqual([(r['disc'], r['track'], r['singer'], r['solo_label']) for r in base['tracks']],
                         [(1,1,'','仮名'), (2,1,'','')])

    def test_ambiguous_index(self):
        for body in ('', '1. A<br>3. B', '1. A<br>1. B', '1. A<br>歌：AA<br>歌：BB', '1. A<br>歌：AA<br>BB',
                     '1. A<br>[Disc3]<br>1. B', '1. A<br>[Disc2]', '1. https://other.invalid/'):
            with self.subTest(body=body), self.assertRaises(ValueError):
                tm.parse(ITEM, page(body))

    def test_metadata_mismatch(self):
        raw = page('1. Artist')
        for item in [dict(ITEM, title='Different'), dict(ITEM, date='2026-02-28'),
                     dict(ITEM, code='LACZ-12346'), dict(ITEM, url=ITEM['url']+'?x=y')]:
            with self.subTest(item=item), self.assertRaises(ValueError):
                tm.parse(item, raw)
        for bad in [raw.replace(b'2026/12/22',b'2026/13/22'), raw.replace(b'og:url',b'og:image'), raw[:-8],
                    page('1. Artist', 'Other')]:
            with self.assertRaises(ValueError):
                tm.parse(ITEM, bad)
