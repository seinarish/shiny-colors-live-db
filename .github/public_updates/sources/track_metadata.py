"""Text-only read-only check of Lantis CD tracks. No posting, images or writes."""
from datetime import date
from html.parser import HTMLParser
import re
import unicodedata


LIST = 'https://shinycolors.lantis.jp/releaseinfo/'
PRODUCT = re.compile(re.escape(LIST) + r'lac[amzx]-[0-9]{4,6}(?:_[0-9]{1,6})?/')
NUMBER = re.compile(r'(?:M)?([0-9０-９]{1,3})(?:\s*[.．:：、)]\s*|\s+)(.+)')
ROLE = re.compile(r'^(?:作詞|作曲|編曲|編作曲|作編曲|演奏|コーラス|Lyrics|Music|Arrangement)\b|^(?:作詞|作曲|編曲)[：:・]')
UNSAFE = re.compile(r'[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?://|非公開|限定公開', re.I)


def _one(seq):
    if len(seq) != 1:
        raise ValueError('Missing or ambiguous release metadata')
    return seq[0]


def _code(s):
    return unicodedata.normalize('NFKC', s).strip().lower().replace('〜', '_').replace('~', '_')


def _key(s):
    return ' '.join(unicodedata.normalize('NFKC', s).split())


def _plain(s):
    s = ' '.join(s.split())
    if not 1 <= len(s) <= 500 or UNSAFE.search(s):
        raise ValueError('Invalid credit or title')
    return s


class _Detail(HTMLParser):
    """Limit metadata to a single heading and the first numbered INDEX section."""
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.fields = {'title': [], 'meta': [], 'tracks': []}
        self.mode = None
        self.headings = 0
        self.index_label = []
        self.finished = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'meta' and attrs.get('property') == 'og:url':
            self.canonical.append(attrs.get('content'))
        if tag == 'h2':
            self.headings += 1
            self.mode = 'title'
        if self.mode is None or self.finished:
            return
        if tag == 'h3':
            if self.mode == 'meta':
                self.mode = 'label'
            elif self.mode == 'tracks':
                self.finished = True
            else:
                raise ValueError('Unclosed heading')
        elif self.mode == 'label' and tag == 'img':
            self.index_label.append(attrs.get('alt') or '')
        elif self.mode == 'tracks' and tag in ('script', 'style', 'iframe'):
            raise ValueError('Unexpected INDEX content')
        elif tag in ('br', 'p', 'div', 'li'):
            self.handle_data('\n')

    def handle_endtag(self, tag):
        if self.mode is None or self.finished:
            return
        if tag == 'h2' and self.mode == 'title':
            self.mode = 'meta'
        elif tag == 'h3' and self.mode == 'label':
            label = ''.join(self.index_label).strip().lower()
            if label not in ('', 'インデックス', 'index', '収録曲'):
                raise ValueError('First section is not a track index')
            self.mode = 'tracks'
        elif tag in ('p', 'div', 'li'):
            self.handle_data('\n')

    def handle_data(self, data):
        if self.mode and not self.finished:
            if self.mode == 'label':
                self.index_label.append(data)
            else:
                self.fields[self.mode].append(data)


def _tracks(lines, artist, roster):
    disc = number = 0
    rows = []
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        mark = re.fullmatch(r'[\[【]?(?:DISC|CD)\s*([1-9][0-9]?)[\]】]?', _key(line), re.I)
        if mark:
            if int(mark[1]) != disc+1 or (disc and not number):
                raise ValueError('Repeated, empty or missing disc')
            disc, number = disc+1, 0
            continue
        pos = NUMBER.fullmatch(line)
        if pos:
            if int(pos[1]) != number+1 or len(rows) >= 200:
                raise ValueError('Repeated, missing or unexpected track number')
            disc, number = disc or 1, number+1
            title, singer = _plain(pos[2]), ''
            if ' / ' in title:
                name, credit = title.rsplit(' / ', 1)
                if re.search(r'\(CV[.:]', _key(credit), re.I) or _key(credit) == _key(artist):
                    title, singer = _plain(name), _plain(credit)
            solo = re.search(r'\(([^()]{2,24}?)\s*Ver\.\)$', _key(title))
            version = solo[1].strip() if solo and solo[1].strip() in roster else ''
            rows.append(dict(disc=disc, track=number, title=title, singer=singer,
                             solo_label=version))
            continue
        voice = re.fullmatch(r'(?:歌唱|歌|Vo\.?)\s*[：:]\s*(.+)', line)
        if rows and voice and not rows[-1]['singer']:
            rows[-1]['singer'] = _plain(voice[1])
        elif not rows or not ROLE.match(line):
            # Unknown lines could be part of a credit, a track or a second disc.
            raise ValueError('Unrecognized INDEX line')
    if not rows or not number:
        raise ValueError('Empty track listing')
    return rows


def parse(item, raw):
    """Read one verified CD. The product artist is never copied into a track credit."""
    url = item['url']
    if not PRODUCT.fullmatch(url) or not isinstance(raw, bytes) or not 0 < len(raw) <= 2_000_000:
        raise ValueError('Invalid CD detail request')
    decoded = raw.decode('utf-8-sig')
    page = _Detail()
    page.feed(decoded)
    page.close()
    if (not page.finished or page.headings != 1 or page.canonical != [url]
            or '</html>' not in decoded.lower()):
        raise ValueError('Unverified product or incomplete INDEX')
    title = _plain(''.join(page.fields['title']))
    meta = ''.join(page.fields['meta'])

    def field(label):
        return _plain(_one(re.findall(r'^[ \t　]*' + label + r'[ \t　]*[：:]([^\r\n]+)', meta, re.M)))

    code = field('品番')
    artist = field('アーティスト')
    day = date(*map(int, re.split(r'[/.-]', field('発売日')))).isoformat()
    if (_key(title) != _key(item['title']) or day != item['date'] or url != LIST+_code(code)+'/'
            or _code(item.get('code', code)) != _code(code) or re.search('Blu[ -]?ray|DVD', title, re.I)):
        raise ValueError('Inconsistent release URL, date, product number or title')
    roster = {s.strip() for s in re.findall(r'([^、\n:()]+?)\s*\(CV[.:][^()]+\)', unicodedata.normalize('NFKC', meta))}
    tracks = _tracks(''.join(page.fields['tracks']).splitlines(), artist, roster)
    return dict(title=title, date=day, url=url, code=code, artist=artist, tracks=tracks)
