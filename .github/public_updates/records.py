"""Append verified text records to an independent public data file."""
import argparse
from datetime import datetime, timedelta
import json
from pathlib import Path
import re
import tempfile
import time
import unicodedata
from urllib.request import Request, build_opener
from xml.etree import ElementTree as ET

from refresh import JST, Direct, day, FORBIDDEN
from sources import brand, music, live_metadata as live, track_metadata as discs, release_event_text as shows

TYPES = ('albums', 'concerts', 'radio')
LIMIT = 950_000


def require(condition):
    if not condition:
        raise ValueError('Invalid public record')


def fetch(url):
    require(url in (*live.URLS, music.RELEASES, music.HOME, brand.RADIO_URL) or
            discs.PRODUCT.fullmatch(url) or shows._URL.fullmatch(url))
    req = Request(url, headers={'User-Agent':'ShinyColorsPublicNews/1.0 (public metadata)'})
    with build_opener(Direct()).open(req, timeout=10) as response:
        require(response.status == 200 and response.headers.get_content_type() in
                ('text/html', 'text/xml', 'application/atom+xml', 'application/xml'))
        raw = response.read(2_000_001)
        require(0 < len(raw) <= 2_000_000)
        return raw


def hosts(text):
    text = ''.join(unicodedata.normalize('NFKC', text).split())
    info = re.match(r'(?:🎙\ufe0f?)?出演MC:(.{1,300}?)でお届け', text)
    if not info:
        return []
    names = []
    for credit in info[1].split('、'):
        m = re.fullmatch(r'([^()]{2,24}?)(?:さん)?\(([^()]{1,32})役\)', credit)
        if not m or live._ROLES.get(m[1]) != m[2] or m[1] in names:
            return []
        names.append(m[1])
    return names


def episodes(raw):
    rows = brand.radio(lambda _:raw)  # Validates playlist, IDs and exact show titles before parsing credits.
    by_video = {item['url'].split('=')[-1]:item for item in rows}
    for node in ET.fromstring(raw.decode('utf-8-sig')).findall(brand._ATOM+'entry'):
        uid = node.findtext(brand._YT+'videoId','')
        if uid not in by_video:
            continue
        row = by_video[uid]
        row['number'] = int(brand.MAIN.fullmatch(row['title'])[1])
        descriptions = node.findall('{http://search.yahoo.com/mrss/}group/{http://search.yahoo.com/mrss/}description')
        row['mc'] = hosts(descriptions[0].text or '') if len(descriptions)==1 else []
    return rows


def identity(kind, row):
    if kind=='radio':
        return row['number']
    if kind=='concerts':
        return (row['url'],row['slot'])
    return row['url']


def clean(value):
    require(type(value) is str and 0<len(value)<=500 and value.strip()==value and not FORBIDDEN.search(value))


def validate(kind, row, today):
    keys={'title','url','date','checked'}
    require(type(row) is dict and set(row)==keys | {
        'radio':{'number','mc'}, 'albums':{'code','artist','tracks'},
        'concerts':{'slot','start','venue','cast','idols'}}[kind])
    clean(row['title'])
    require(day(row['checked']) <= today+timedelta(days=1))
    require(day(row['date']) <= today+timedelta(days=2 if kind=='radio' else 1000))
    if kind=='albums':
        require(discs.PRODUCT.fullmatch(row['url']) and row['url']==discs.LIST+discs._code(row['code'])+'/')
        clean(row['code'])
        clean(row['artist'])
        require(type(row['tracks']) is list and 1<=len(row['tracks'])<=200)
        disc, pos=1,0
        for tr in row['tracks']:
            require(set(tr)=={'disc','track','title','singer','solo_label'})
            require(type(tr['disc']) is int and type(tr['track']) is int)
            if tr['disc']==disc+1 and pos:
                disc,pos=disc+1,0
            pos+=1
            require((tr['disc'],tr['track'])==(disc,pos))
            clean(tr['title'])
            for k in ('singer','solo_label'):
                if tr[k]!='':
                    clean(tr[k])
    elif kind=='radio':
        m=brand.MAIN.fullmatch(row['title'])
        require(m and type(row['number']) is int and int(m[1])==row['number'] and brand.VIDEO_URL.fullmatch(row['url']))
        require(type(row['mc']) is list and len(set(row['mc']))==len(row['mc']) and set(row['mc'])<=live._ROLES.keys())
    else:
        if shows._URL.fullmatch(row['url']):
            require(row['slot'] in ('第一回','第二回') and row['title'].endswith(' 発売記念イベント') and row['cast'])
            clean(row['venue'])
        else:
            require(row['url'] in live.URLS and live._SHOWS[row['url']]==(row['title'],row['venue']))
        clean(row['slot'])
        require(re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',row['start']))
        require(type(row['cast']) is list and type(row['idols']) is list and row['idols'])
        require(len(set(row['idols']))==len(row['idols']) and set(row['idols'])<=set(live._ROLES.values()))
        if row['cast']:
            require([live._ROLES[x] for x in row['cast']]==row['idols'])
        else:
            require(row['url']==live.NOCTCHILL)


def collect(old,today,get=fetch):
    require(set(old)=={'version',*TYPES} and old['version']==1)
    table={k:{} for k in TYPES}
    for kind in TYPES:
        require(type(old[kind]) is list)
        for row in old[kind]:
            validate(kind,row,today)
            uid=identity(kind,row)
            require(uid not in table[kind])
            table[kind][uid]=row
    seen=0
    def merge(kind,rows):
        nonlocal seen
        updates={}
        require(rows)
        for item in rows:
            row=dict(item,checked=today.isoformat())
            validate(kind,row,today)
            uid=identity(kind,row)
            require(uid not in updates)
            prior=table[kind].get(uid)
            if prior:
                if kind=='albums':
                    require(len(row['tracks'])>=len(prior['tracks']) and row['code']==prior['code'])
                if kind=='radio' and prior['mc'] and not row['mc']:
                    continue
            updates[uid]=row
        if kind=='radio':
            by_url={v['url']:k for k,v in table[kind].items()}
            require(all(by_url.get(r['url'],k)==k for k,r in updates.items()))
        table[kind].update(updates)
        seen+=len(updates)
    def warn(area,exc):
        print('::warning::'+area+' metadata unavailable ('+type(exc).__name__+'), keeping previous records')
    try:
        merge('radio',episodes(get(brand.RADIO_URL)))
    except Exception as exc:
        warn('radio',exc)
    for url in live.URLS:
        try:
            rows=live.parse(url,get(url))
            require({k[1] for k in table['concerts'] if k[0]==url}<={r['slot'] for r in rows})
            merge('concerts',rows)
        except Exception as exc:
            warn('concert '+url.split('/')[-2],exc)
    try:
        notices=[x for x in music.news(get) if shows._URL.fullmatch(x['url']) and shows._TITLE.fullmatch(x['title'])]
    except Exception as exc:
        warn('event announcements',exc)
        notices=[]
    for i,item in enumerate(notices[:10]):
        try:
            if get is fetch:
                time.sleep(.35)
            merge('concerts',shows.parse(item,get(item['url'])))
        except Exception as exc:
            warn('event '+str(i+1),exc)
    try:
        releases=music.releases(get)
    except Exception as exc:
        warn('products',exc)
        releases=[]
    for i,item in enumerate(releases[:15]):
        if not discs.PRODUCT.fullmatch(item['url']):
            continue
        try:
            if get is fetch:
                time.sleep(.35)
            product=discs.parse(item,get(item['url']))
            merge('albums',[product])
        except Exception as exc:
            warn('CD '+str(i+1),exc)
    if not seen:
        raise RuntimeError('No confirmed records. Previous file preserved.')
    result={'version':1}
    for k in TYPES:
        result[k]=sorted(table[k].values(),key=lambda v:(v['date'],v.get('start',''),v['url']))
    print('checked',seen,'retained',{k:len(result[k]) for k in TYPES},
          'tracks',sum(len(r['tracks']) for r in result['albums']),
          'MC',sum(bool(r['mc']) for r in result['radio']))
    return result


def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('path',type=Path)
    cli.add_argument('--initial',action='store_true')
    args=cli.parse_args()
    path=args.path
    require(not path.is_symlink() and args.initial!=path.exists())
    if args.initial:
        old={'version':1,**{k:[] for k in TYPES}}
    else:
        require(0<path.stat().st_size<=LIMIT)
        old=json.loads(path.read_bytes())
    result=collect(old,datetime.now(JST).date())
    if args.initial:
        require(all(result[k] for k in TYPES))
    encoded=(json.dumps(result,ensure_ascii=False,separators=(',',':'),sort_keys=True)+'\n').encode()
    require(len(encoded)<=LIMIT)
    if result!=old:
        with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
            f.write(encoded)
        Path(f.name).replace(path)


if __name__=='__main__':
    main()
