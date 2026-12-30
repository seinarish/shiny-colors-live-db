from contextlib import redirect_stdout
from datetime import date
from io import StringIO
from unittest import TestCase
from unittest.mock import patch

import records

TODAY=date(2026,12,30)
URL='https://www.youtube.com/watch?v=abcdefghijk'
R=dict(number=414,date='2026-12-22',url=URL,mc=['前川涼子'],title='【シャニラジHBTK】はばたきラジオステーション #414【アイドルマスター】')
A=dict(title='Album',date='2026-12-12',url=records.discs.LIST+'laca-12345/',artist='Team',code='LACA-12345',
       tracks=[dict(disc=1,track=i,title='Title',singer='',solo_label='') for i in [1,2]])
OLD={'version':1,'albums':[dict(A,checked='2026-12-28')],'radio':[dict(R,checked='2026-12-29')],'concerts':[]}


class Tests(TestCase):
    def run_once(self,shows,album=A,old=OLD):
        with patch.object(records,'episodes',return_value=shows), patch.object(records.music,'releases',return_value=[album]),\
             patch.object(records.discs,'parse',return_value=album),redirect_stdout(StringIO()):
            return records.collect(old,TODAY,lambda _:b'no concert data')

    def test_invalid_credit_does_not_overwrite(self):
        for r in (dict(R,mc=[]),dict(R,mc=['Unknown']),dict(R,url='https://example.org/'),dict(R,number=415),
                  dict(R,note='private'),dict(R,date='2026-02-29')):
            out=self.run_once([r])
            self.assertEqual(out['radio'],OLD['radio'])
            self.assertEqual(out['albums'][0]['checked'],'2026-12-30')

    def test_replay_and_correction(self):
        more=dict(R,number=415,title=R['title'].replace('#414','#415'),url=URL[:-1]+'9')
        updated=dict(R,url=URL[:-1]+'0')
        doc=self.run_once([updated,more])
        self.assertEqual(self.run_once([updated,more],old=doc),doc)
        self.assertEqual(len(doc['radio']),2)
        self.assertEqual({r['url'] for r in doc['radio']},{more['url'],updated['url']})
        self.assertEqual(self.run_once([dict(more,url=URL)])['radio'],OLD['radio'])

    def test_incomplete_or_unsafe_album(self):
        for album in (dict(A,tracks=A['tracks'][:1]),dict(A,tracks=A['tracks'][::-1]),
                      dict(A,tracks=[dict(A['tracks'][0],singer='<a>'),A['tracks'][1]]),
                      dict(A,artist='https://example.org/'),dict(A,title='不可',extra='url')):
            doc=self.run_once([R],album)
            self.assertEqual(doc['albums'],OLD['albums'])
            self.assertEqual(doc['radio'][0]['checked'],TODAY.isoformat())

    def test_hosts_have_to_match_announced_roles(self):
        self.assertEqual(records.hosts('出演MC：前川涼子さん（大崎甜花役）でお届け'),['前川涼子'])
        for value in ('ゲスト：前川涼子（大崎甜花役）でお届け','出演MC：前川涼子（大崎甘奈役）でお届け','出演MC：Xでお届け'):
            self.assertEqual(records.hosts(value),[])

    def test_no_images_or_unapproved_addresses(self):
        for u in ('https://example.com/','https://shinycolors.lantis.jp/releaseinfo/laca-11111/?x',
                  records.live.NINTH+'cover.png', 'http://idolmaster-official.jp/'):
            with self.assertRaises(ValueError):
                records.fetch(u)

    def test_no_records_no_write(self):
        with self.assertRaises(RuntimeError),redirect_stdout(StringIO()):
            records.collect(OLD,TODAY,lambda _:b'')
