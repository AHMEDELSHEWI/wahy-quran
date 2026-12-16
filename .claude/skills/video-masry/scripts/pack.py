#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""video-masry: باقة نشر فيديو يوتيوب بالمصري.

  python pack.py scan     [DIR]                         يلاقي الترانسكريبتات واللي لسه ما اتجهزش
  python pack.py timeline TRANSCRIPT [--track N]        يطبع الكلام بتوقيتاته الحقيقية
  python pack.py check    pack.json [--transcript F]    يفحص الباقة (0 تمام، 1 فيه أخطاء، 2 مشكلة في المدخلات)
  python pack.py build    pack.json [--out DIR]         يفحص، ولو عدّى يطلّع الملفات والغلاف

Standard library only. Python 3.8+.
"""
import argparse
import base64
import glob
import html
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

VERSION = '1.0.0'
HERE = Path(__file__).resolve().parent
SKILL = HERE.parent

# ---------------------------------------------------------------------------
# Limits. Every number here is sourced in references/youtube.md.
# ---------------------------------------------------------------------------
TITLE_MAX = 100          # YouTube: "maximum length of 100 characters"
TITLE_SOFT = 70          # rule of thumb, not a YouTube number: YouTube only says viewers "may only see part of your title"
DESC_MAX = 5000          # YouTube Help and the API reference say characters; the API's RMF page says bytes. Both are checked.
TAGS_MAX = 500           # counted the YouTube way, see tags_length()
TAG_MAX_ONE = 100        # a longer tag is dropped silently
HASHTAGS_MAX = 60        # above this YouTube ignores every hashtag
HASHTAGS_GOOD = 3        # at most three are shown by the title, and YouTube picks which
CH_MIN_COUNT = 3         # fewer and YouTube shows no chapters
CH_MIN_SEC = 10          # shorter and YouTube shows no chapters
HOOK_SOFT = 160          # rule of thumb for what shows before "...more"; YouTube gives no number
COVER_W, COVER_H = 1280, 720     # the design canvas, in CSS pixels
COVER_SCALE = 3                  # rendered x3 = 3840x2160, the resolution YouTube Help recommends (minimum width 640)
COVER_SCALES = {1280: 1, 2560: 2, 3840: 3}
COVER_SOFT_BYTES = 2 * 1024 * 1024   # older upload paths (mobile) still stop at 2 MB; the current limit is 50 MB
COVER_WORDS_GOOD = 5     # YouTube's own guide: "a few words of text (3-5 is ideal)"
COVER_WORDS_MAX = 7
COVER_SMALL_W = 160      # the smallest size a cover is commonly shown at (lists, "up next")
COVER_FONT_MIN = 130     # px on the 1280 canvas = about 16px at COVER_SMALL_W; below it the text is not read at a glance

LEVELS = {'error': 'خطأ', 'warn': 'تنبيه', 'info': 'ملحوظة'}

# ---------------------------------------------------------------------------
# Text helpers
# ---------------------------------------------------------------------------
_MARKS = re.compile('[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]')
_DIGITS = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')
_ALEF = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي'})
_HAMZA = str.maketrans({'ؤ': 'و', 'ئ': 'ي', 'ء': None})
AR_WORD = re.compile('[\u0621-\u064A\u066E-\u06D3]+')
LATIN_WORD = re.compile('[A-Za-z]+')
AYAH = re.compile('﴿([^﴾]+)﴾')
URL = re.compile(r'https?://[^\s<>"\'\u060C\u061B)\]]+')
EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]')
RE_EPISODE_FIRST = re.compile(r'^\s*(?:#\s*\d|(?:الحلقة|الحلقه|حلقة|حلقه|الجزء|جزء|episode|ep\.?|part)\s*#?\s*[\d٠-٩])', re.I)
# Spans the dialect check must leave alone: Qur'an, quoted speech, links, hashtags.
PROTECTED = re.compile('﴿[^﴾]*﴾|«[^»]*»|“[^”]*”|"[^"\n]*"|https?://\\S+|#[^\\s#]+')


def strip_marks(s):
    """Remove Arabic diacritics, Qur'anic marks and tatweel."""
    return _MARKS.sub('', s)


def norm_word(w):
    """Normalise one Arabic word for lookups (how people actually type online)."""
    w = strip_marks(w).translate(_ALEF)
    if w.endswith('ة'):
        w = w[:-1] + 'ه'
    return w


def norm_loose(s):
    """Heavier normalisation, used only to compare quoted text with a transcript."""
    words = []
    for w in AR_WORD.findall(strip_marks(s)):
        words.append(norm_word(w).translate(_HAMZA))
    return [w for w in words if len(w) > 1]


def utf16_len(s):
    """YouTube counts characters the way browsers do: UTF-16 units (an emoji is 2)."""
    return len(s.encode('utf-16-le')) // 2


def read_text(path):
    data = Path(path).read_bytes()
    if data[:2] in (b'\xff\xfe', b'\xfe\xff'):
        return data.decode('utf-16')
    for enc in ('utf-8-sig', 'cp1256'):
        try:
            return data.decode(enc)
        except UnicodeError:
            pass
    return data.decode('latin-1')


def as_text(x):
    if isinstance(x, dict):
        x = x.get('text', '')
    return x.strip() if isinstance(x, str) else ''


# ---------------------------------------------------------------------------
# Timestamps and transcript parsing
# ---------------------------------------------------------------------------
_TS = r'(\d{1,3}):(\d{2})(?::(\d{2}))?(?:[.,](\d{1,3}))?'
RE_ARROW = re.compile(r'^\s*(\[)?\s*' + _TS + r'\s*-{1,2}>\s*' + _TS + r'\s*\]?\s*(.*)$')
RE_SBV = re.compile(r'^\s*' + _TS + r'\s*,\s*' + _TS + r'\s*$')
RE_LEAD = re.compile(r'^\s*[\[\(]?\s*' + _TS + r'(?![\d:])\s*[\]\)]?\s*(?:[-\u2013\u2014|:\u060C,]\s*)?(.*)$')
RE_MID = re.compile(r'(?<![\d:.])(\d{1,2}):(\d{2}):(\d{2})[.,](\d{3})(?![\d:])')
RE_ONLY_TS = re.compile(r'^\s*' + _TS + r'\s*$')
# Caption markup only: VTT/SRT styling, the HTML some subtitle editors leave behind, karaoke timestamps, ASS overrides.
# Other text in <...> is left alone.
RE_TAG = re.compile(r'</?(?:c|v|i|b|u|s|em|strong|span|div|p|a|font|ruby|rt|lang|small|big|sub|sup)(?:[.\s][^<>]*)?/?>|<br\s*/?>'
                    r'|<\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3}>|\{\\[^{}]*\}', re.I)
RE_BR = re.compile(r'<br\s*/?>|\\[Nn]', re.I)                          # a line break inside a cue is a space, not nothing
RE_SKIP = re.compile(r'^(WEBVTT\b|NOTE(\s|$)|STYLE\s*$|REGION\s*$|Kind:\s|Language:\s)')


def _secs(a, b, c, frac=None):
    a, b = int(a), int(b)
    if c is None:
        h, m, s = 0, a, b
    else:
        h, m, s = a, b, int(c)
    if s > 59 or (c is not None and m > 59):
        return None
    return h * 3600 + m * 60 + s + (float('0.' + frac) if frac else 0.0)


def parse_ts(value):
    """'04:05', '4:05', '1:02:03' (Arabic digits too) -> whole seconds, or None."""
    m = RE_ONLY_TS.match(str(value).translate(_DIGITS))
    if not m:
        return None
    s = _secs(m.group(1), m.group(2), m.group(3))
    return None if s is None else int(s)


def fmt_ts(sec):
    """Chapter format YouTube reads: MM:SS, and H:MM:SS from the first hour on."""
    sec = int(sec)
    h, r = divmod(sec, 3600)
    m, s = divmod(r, 60)
    return '%d:%02d:%02d' % (h, m, s) if h else '%02d:%02d' % (m, s)


def _is_arrow(line):
    t = line.strip().translate(_DIGITS)
    return bool(RE_ARROW.match(t) or RE_SBV.match(t))


def _next_is_arrow(lines, i):
    while i < len(lines):
        if lines[i].strip():
            return _is_arrow(lines[i])
        i += 1
    return False


def parse_transcript(text):
    """Parse tactiq / SRT / VTT / SBV / Whisper / YouTube copy-paste transcripts.

    Returns {'tracks': [[{'start','end','text'}, ...], ...], 'meta': [...], 'loose': str}.
    A file that restarts at 00:00 (two languages pasted one after the other)
    comes back as two tracks.
    """
    lines = text.replace('\r\n', '\n').replace('\r', '\n').split('\n')
    cues, meta, loose = [], [], []
    is_vtt = text.lstrip('\ufeff \t\n').startswith('WEBVTT')
    # A subtitle file (SRT/VTT/SBV/Whisper) times every cue with "a --> b"; a clock time inside its text is just text.
    arrow_mode = sum(1 for x in lines if _is_arrow(x)) >= 2
    cur = None
    prev_blank = True
    i = 0
    while i < len(lines):
        s = re.sub(r'\s{2,}', ' ', RE_TAG.sub('', RE_BR.sub(' ', lines[i].strip().lstrip('\ufeff')))).strip()
        i += 1
        if not s:
            prev_blank = True
            continue
        was_blank, prev_blank = prev_blank, False
        t = s.translate(_DIGITS)
        m = RE_ARROW.match(t)
        if m:
            st = _secs(m.group(2), m.group(3), m.group(4), m.group(5))
            en = _secs(m.group(6), m.group(7), m.group(8), m.group(9))
            if st is not None:
                rest = m.group(10).strip() if m.group(1) else ''   # "[a --> b] text"
                cur = {'start': st, 'end': en, 'lines': [rest] if rest else []}
                cues.append(cur)
                continue
        m = RE_SBV.match(t)
        if m:
            st = _secs(m.group(1), m.group(2), m.group(3), m.group(4))
            en = _secs(m.group(5), m.group(6), m.group(7), m.group(8))
            if st is not None:
                cur = {'start': st, 'end': en, 'lines': []}
                cues.append(cur)
                continue
        if t.isdigit() and _next_is_arrow(lines, i):
            continue                                              # SRT counter line
        if arrow_mode and was_blank and i < len(lines) and _is_arrow(lines[i]):
            continue                                              # VTT cue identifier
        if is_vtt and cur is None:
            continue                                              # VTT header block (Kind:, Style:, ::cue ...)
        if t.startswith('#'):
            if t.lstrip('#').strip():
                meta.append(s.lstrip('#').strip())
            continue
        if RE_SKIP.match(t):
            continue
        if not arrow_mode:
            m = RE_LEAD.match(t)
            if m:
                st = _secs(m.group(1), m.group(2), m.group(3), m.group(4))
                if st is not None:
                    rest = m.group(5).strip()
                    cur = {'start': st, 'end': None, 'lines': [rest] if rest else []}
                    cues.append(cur)
                    continue
            m = RE_MID.search(t)
            if m:
                st = _secs(m.group(1), m.group(2), m.group(3), m.group(4))
                if st is not None:
                    pre = t[:m.start()].strip(' ،,')
                    post = t[m.end():].strip(' ،,')
                    if pre:
                        (cur['lines'] if cur is not None else loose).append(pre)
                    cur = {'start': st, 'end': None, 'lines': [post] if post else []}
                    cues.append(cur)
                    continue
        (cur['lines'] if cur is not None else loose).append(s)

    raw_tracks, track, last = [], [], 0.0
    for c in cues:
        if track and c['start'] < last - 30 and c['start'] < 30:
            raw_tracks.append(track)
            track, last = [], 0.0
        track.append(c)
        last = max(last, c['start'])
    if track:
        raw_tracks.append(track)

    tracks = []
    for tr in raw_tracks:
        out, prev = [], []
        for c in sorted(tr, key=lambda c: c['start']):
            cl = [re.sub(r'\s+', ' ', html.unescape(x)).strip() for x in c['lines']]
            cl = [x for x in cl if x]
            # YouTube's auto-captions "roll": each cue repeats the previous line above the new one,
            # with a 10 ms cue in between that only repeats. Drop those repeats, keep a speaker who really repeats.
            span = (c['end'] - c['start']) if c['end'] is not None else None
            rolling = len(cl) > 1 or (span is not None and span < 0.1)
            fresh = [x for x in cl if not (rolling and x in prev)]
            prev = cl
            txt = re.sub(r'\s+', ' ', ' '.join(fresh)).strip()
            if txt:
                out.append({'start': c['start'], 'end': c['end'], 'text': txt})
        if out:
            tracks.append(out)
    return {'tracks': tracks, 'meta': meta, 'loose': '\n'.join(loose).strip()}


def track_duration(track):
    """(seconds, exact?) — exact only when the file carries end times."""
    last = track[-1]['start']
    ends = [c['end'] for c in track if c['end']]
    if ends:
        return max(max(ends), last), True
    gaps = sorted(b['start'] - a['start'] for a, b in zip(track, track[1:]) if b['start'] > a['start'])
    return last + (min(gaps[len(gaps) // 2], 15) if gaps else 0), False


def guess_lang(text):
    ar = len(re.findall('[\u0600-\u06FF]', text))
    la = len(re.findall('[A-Za-z]', text))
    if ar + la == 0:
        return '?'
    return 'عربي' if ar >= la else 'إنجليزي'


def to_blocks(track, step):
    """Group caption lines into blocks of about `step` seconds for long videos.

    A block is closed at the first line where a sentence ends (so the next block
    starts with a new thought), or after 2 x step when the captions carry no punctuation.
    """
    ends = re.compile(r'[.?!؟…]["”»\']?(\s|$)')
    out, cur, prev = [], None, ''
    for c in track:
        if cur is None:
            cur = {'start': c['start'], 'text': c['text']}
            prev = c['text']
            continue
        age = c['start'] - cur['start']
        boundary = prev.rstrip().endswith(('.', '?', '!', '؟', '…', '"', '”', '»')) or bool(ends.search(c['text'][:-1]))
        if (age >= step and boundary) or age >= 2 * step:
            out.append(cur)
            cur = {'start': c['start'], 'text': c['text']}
        else:
            cur['text'] += ' ' + c['text']
        prev = c['text']
    if cur:
        out.append(cur)
    return out


def load_transcript(path, track_no=1):
    """Return a transcript dict ready for checks, or raise ValueError with an Egyptian message."""
    p = Path(path)
    if not p.is_file():
        raise ValueError('مش لاقي ملف الترانسكريبت: %s' % p)
    raw = read_text(p)
    parsed = parse_transcript(raw)
    tracks = parsed['tracks']
    tr = {'path': p, 'raw': raw, 'tracks': tracks, 'meta': parsed['meta'], 'cues': [],
          'duration': None, 'exact': False, 'timed': False, 'track': track_no}
    if tracks and len(tracks[0]) >= 3:
        if not 1 <= track_no <= len(tracks):
            raise ValueError('المسار %d مش موجود؛ الملف فيه %d مسار.' % (track_no, len(tracks)))
        cues = tracks[track_no - 1]
        tr['cues'] = cues
        tr['duration'], tr['exact'] = track_duration(cues)
        tr['timed'] = True
    # What was actually said: caption text only, so cue numbers and timestamps cannot "back" a number in a title.
    if tr['timed']:
        said = '\n'.join([c['text'] for t in tracks for c in t] + parsed['meta'] + [parsed['loose']])
    else:
        said = raw
    tr['said'] = said
    low = said.translate(_DIGITS).lower()
    tr['words'] = set(norm_word(w) for w in AR_WORD.findall(strip_marks(low))) | set(LATIN_WORD.findall(low))
    tr['loose_words'] = set(norm_loose(said))
    tr['numbers'] = set(n.replace(',', '') for n in re.findall(r'\d+(?:[.,]\d+)*', low))
    tr['urls'] = set(norm_url(u) for u in URL.findall(raw))
    return tr


# ---------------------------------------------------------------------------
# Dialect lexicon
# ---------------------------------------------------------------------------
def load_lexicon(path=None):
    """lexicon.json -> {'bad': {word: entry}, 'good': set, 'safe': set}. See the file's _about."""
    p = Path(path) if path else HERE / 'lexicon.json'
    try:
        data = json.loads(p.read_text(encoding='utf-8'))
    except (OSError, ValueError) as e:
        raise ValueError('مش قادر أقرا قاموس اللهجة %s: %s' % (p, e))
    bad = {}
    for group, kind in (('non_egyptian', 'dialect'), ('fusha', 'fusha')):
        for e in data.get(group, []):
            base = {'kind': kind, 'from': e.get('from', ''), 'strength': e.get('strength', 'strong'), 'note': e.get('note', '')}
            pairs = [(f, e.get('masry')) for f in e.get('forms', [])] + list((e.get('map') or {}).items())
            for form, masry in pairs:
                ent = dict(base)
                ent['masry'] = masry
                bad.setdefault(norm_word(form), ent)
    good = set(norm_word(w) for w in data.get('egyptian', []))
    safe = set(norm_word(w) for w in data.get('safe', []))
    return {'bad': bad, 'good': good, 'safe': safe}


def _lookup(lex, n):
    if n in lex['safe']:
        return None
    table = lex['bad']
    if n in table:
        return table[n]
    if len(n) >= 4 and n[0] in 'وف' and n[1:] in table:      # "و" / "ف" stuck to the word
        return table[n[1:]]
    return None


def scan_dialect(text, lex):
    """Return ([(word, entry), ...], number_of_egyptian_markers, number_of_arabic_words)."""
    clean = strip_marks(PROTECTED.sub(' ', text))
    hits, good, total = [], 0, 0
    for tok in AR_WORD.findall(clean):
        n = norm_word(tok)
        total += 1
        e = _lookup(lex, n)
        if e is not None:
            hits.append((tok, e))
        elif n in lex['good'] or (len(n) >= 4 and n[0] in 'وف' and n[1:] in lex['good']):
            good += 1
    return hits, good, total


def dialect_level(entry, where):
    short = where.startswith(('titles', 'cover', 'chapters')) or where == 'description.hook'
    strong = entry.get('strength', 'strong') == 'strong'
    if entry['kind'] == 'dialect':
        return 'error' if strong else 'warn'
    if strong:
        return 'error' if short else 'warn'
    return 'warn' if short else None


# Number words, so "three steps" in the transcript backs "3 خطوات" in the title.
_NUM_WORDS = {
    '1': 'one first واحد واحدة أول اول الأولى اولى', '2': 'two second twice اتنين اثنين اثنان تاني ثاني مرتين',
    '3': 'three third تلاتة ثلاثة ثلاث تلات تالت ثالث', '4': 'four fourth اربعة أربعة أربع رابع',
    '5': 'five fifth خمسة خمس خامس', '6': 'six sixth ستة ست سادس', '7': 'seven seventh سبعة سبع سابع',
    '8': 'eight eighth تمانية ثمانية ثمان تمن ثامن تامن', '9': 'nine ninth تسعة تسع تاسع',
    '10': 'ten tenth عشرة عشر عاشر', '11': 'eleven حداشر', '12': 'twelve dozen اتناشر',
    '13': 'thirteen تلتاشر', '14': 'fourteen اربعتاشر', '15': 'fifteen خمستاشر', '20': 'twenty عشرين عشرون',
    '30': 'thirty تلاتين ثلاثين ثلاثون', '40': 'forty اربعين أربعين', '50': 'fifty خمسين خمسون',
    '60': 'sixty ستين', '70': 'seventy سبعين', '80': 'eighty تمانين ثمانين', '90': 'ninety تسعين',
    '100': 'hundred مية مئة مائة', '1000': 'thousand ألف الف',
}
NUM_WORDS = dict((k, set(norm_word(w) for w in v.split())) for k, v in _NUM_WORDS.items())


def norm_url(u):
    return u.rstrip('.,;:!?،').rstrip('/').lower()


def find_channel_file(base):
    """channel.md beside the video or up to four folders above it (stops at a repo root)."""
    d = Path(base).resolve()
    for _ in range(5):
        f = d / 'channel.md'
        if f.is_file():
            return f
        if (d / '.git').exists() or d.parent == d:
            break
        d = d.parent
    return None


# ---------------------------------------------------------------------------
# The package
# ---------------------------------------------------------------------------
def chapter_rows(pack):
    rows = []
    for i, c in enumerate(pack.get('chapters') or []):
        if not isinstance(c, dict):
            rows.append({'i': i + 1, 't': None, 'raw': c, 'title': ''})
            continue
        rows.append({'i': i + 1, 't': parse_ts(c.get('t', '')), 'raw': c.get('t', ''), 'title': as_text(c.get('title', ''))})
    return rows


def link_lines(desc):
    out = []
    for item in desc.get('links') or []:
        if isinstance(item, dict):
            label, url = as_text(item.get('label', '')), as_text(item.get('url', ''))
            out.append(('%s: %s' % (label, url)) if label and url else (label or url))
        elif isinstance(item, str) and item.strip():
            out.append(item.strip())
    return [x for x in out if x]


def assemble_description(pack):
    """The exact text to paste into YouTube's description box."""
    d = pack.get('description') or {}
    parts = [as_text(d.get('hook', '')), as_text(d.get('body', ''))]
    rows = [r for r in chapter_rows(pack) if r['t'] is not None and r['title']]
    if rows:
        label = d.get('chapters_label', 'فصول الفيديو:')
        lines = ['%s %s' % (fmt_ts(r['t']), r['title']) for r in rows]
        parts.append('\n'.join(([label] if label else []) + lines))
    links = link_lines(d)
    if links:
        parts.append('\n'.join(links))
    tags = [h for h in (d.get('hashtags') or []) if isinstance(h, str) and h.strip()]
    if tags:
        parts.append(' '.join(h.strip() for h in tags))
    return '\n\n'.join(p for p in parts if p)


def tags_length(tags):
    """YouTube's count: commas between tags count, and a tag with a space costs two extra (quotes)."""
    return sum(len(t) + (2 if ' ' in t else 0) for t in tags) + max(0, len(tags) - 1)


def published_fields(pack):
    out = []
    for i, t in enumerate(pack.get('titles') or []):
        out.append(('titles[%d]' % (i + 1), as_text(t)))
    d = pack.get('description') or {}
    out.append(('description.hook', as_text(d.get('hook', ''))))
    out.append(('description.body', as_text(d.get('body', ''))))
    for r in chapter_rows(pack):
        out.append(('chapters[%d]' % r['i'], r['title']))
    cv = pack.get('cover') or {}
    out.append(('cover.text', as_text(cv.get('text', ''))))
    out.append(('cover.sub', as_text(cv.get('sub', ''))))
    out.append(('cover.badge', as_text(cv.get('badge', ''))))
    return [(w, s) for w, s in out if s]


def check(pack, base, tr, lex):
    """Return a list of issues: {'level','code','where','msg'}."""
    issues = []

    def add(level, code, where, msg):
        issues.append({'level': level, 'code': code, 'where': where, 'msg': msg})

    if not isinstance(pack, dict):
        add('error', 'BAD_SHAPE', 'pack.json', 'الملف لازم يبقى object واحد. شوف الشكل في SKILL.md.')
        return issues
    base = Path(base)
    video = pack.get('video') if isinstance(pack.get('video'), dict) else {}
    desc = pack.get('description') if isinstance(pack.get('description'), dict) else {}
    cover = pack.get('cover') if isinstance(pack.get('cover'), dict) else {}
    allow = {}
    for a in pack.get('allow') or []:
        if isinstance(a, dict) and as_text(a.get('word', '')) and len(as_text(a.get('why', ''))) >= 3:
            allow[norm_word(as_text(a['word']))] = as_text(a['why'])
    fields = published_fields(pack)

    # -- goal and test (the "ask for more" part) ---------------------------
    if len(as_text(pack.get('goal', ''))) < 10:
        add('warn', 'NO_GOAL', 'goal', 'اكتب الهدف في سطر: مين المشاهد وهياخد إيه من الفيديو. من غيره العنوان بيبقى وصف مش وعد.')
    if len(as_text(pack.get('test', ''))) < 10:
        add('warn', 'NO_TEST', 'test', 'اكتب إزاي هنعرف بعد النشر إن الباقة نجحت (رقم من YouTube Studio).')

    # -- titles -----------------------------------------------------------
    titles = [as_text(t) for t in (pack.get('titles') or [])]
    titles = [t for t in titles if t]
    if not titles:
        add('error', 'NO_TITLE', 'titles', 'مفيش ولا عنوان. اكتب 3 اختيارات، وأولهم هو المقترح.')
    elif len(titles) < 3:
        add('warn', 'FEW_TITLES', 'titles', 'اكتب 3 عناوين بزوايا مختلفة عشان صاحب القناة يختار أو يعمل Test & Compare.')
    seen = set()
    for i, t in enumerate(titles):
        w = 'titles[%d]' % (i + 1)
        n = utf16_len(t)
        if n > TITLE_MAX:
            add('error', 'TITLE_TOO_LONG', w, 'العنوان %d حرف ويوتيوب آخره %d. قصّره.' % (n, TITLE_MAX))
        elif n > TITLE_SOFT:
            add('warn', 'TITLE_LONG', w, 'العنوان %d حرف. يوتيوب بيقول إن المشاهد ممكن يشوف جزء منه بس، فخلّي أهم كلام في أول %d حرف أو قصّره.' % (n, TITLE_SOFT))
        k = ' '.join(norm_word(x) for x in AR_WORD.findall(strip_marks(t))) + '|' + ' '.join(LATIN_WORD.findall(t.lower()))
        if k in seen:
            add('error', 'TITLE_DUPLICATE', w, 'العنوان ده مكرر. كل اختيار لازم يبقى زاوية مختلفة.')
        seen.add(k)
        if t.endswith('.'):
            add('warn', 'TITLE_PERIOD', w, 'شيل النقطة من آخر العنوان.')
        caps = [x for x in re.findall(r'[A-Z]{4,}', t)]
        if re.search(r'[!?؟]\s*[!?؟]', t) or len(caps) >= 2 or any(len(x) >= 8 for x in caps) or len(EMOJI.findall(t)) > 2:
            add('warn', 'TITLE_LOUD', w, 'العنوان بيزعّق (علامات متكررة، حروف كابيتال كتير، أو إيموجي كتير). يوتيوب بيقول ده بيبعد المشاهد الجديد؛ خلّي الكلام هو اللي يشد.')
        if RE_EPISODE_FIRST.match(t):
            add('warn', 'TITLE_EPISODE_FIRST', w, 'رقم الحلقة أو اسم البرنامج مكانه آخر العنوان؛ أول العنوان للكلام اللي يخلّي المشاهد يدوس.')

    # -- description ------------------------------------------------------
    hook = as_text(desc.get('hook', ''))
    if not hook:
        add('error', 'NO_HOOK', 'description.hook', 'أول سطرين في الوصف هم اللي بيظهروا قبل "المزيد" وفي البحث. اكتبهم.')
    elif utf16_len(hook) > HOOK_SOFT:
        add('warn', 'HOOK_LONG', 'description.hook', 'بداية الوصف %d حرف. اللي بيظهر قبل "المزيد" أول كام سطر بس (تقريبًا %d حرف)، فخلّي المهم في الأول.' % (utf16_len(hook), HOOK_SOFT))
    if URL.search(hook):
        add('warn', 'HOOK_HAS_LINK', 'description.hook', 'بلاش لينك في أول سطرين؛ دول مكان الوعد والكلمة اللي الناس بتدوّر بيها.')
    full = assemble_description(pack)
    n = utf16_len(full)
    if n > DESC_MAX:
        add('error', 'DESC_TOO_LONG', 'description', 'الوصف كله %d حرف ويوتيوب آخره %d.' % (n, DESC_MAX))
    else:
        b = len(full.encode('utf-8'))
        if b > DESC_MAX:
            add('warn', 'DESC_BYTES', 'description', 'الوصف %d حرف بس %d بايت. YouTube API حدّه %d بايت والحرف العربي ببايتين، فلو هترفع بأداة مش من Studio قصّره.' % (n, b, DESC_MAX))
    hashtags = [h.strip() for h in (desc.get('hashtags') or []) if isinstance(h, str) and h.strip()]
    for h in hashtags:
        if not re.match(r'^#[^\s#]+$', h):
            add('error', 'BAD_HASHTAG', 'description.hashtags', 'الهاشتاج «%s» غلط: لازم يبدأ بـ # ومن غير مسافات (استخدم _ ).' % h)
    total_tags = len(re.findall(r'(?<!\S)#[^\s#]+', full)) + sum(len(re.findall(r'(?<!\S)#[^\s#]+', t)) for t in titles[:1])
    if total_tags > HASHTAGS_MAX:
        add('error', 'TOO_MANY_HASHTAGS', 'description.hashtags', '%d هاشتاج. بعد %d يوتيوب بيتجاهلهم كلهم.' % (total_tags, HASHTAGS_MAX))
    elif len(hashtags) > 5:
        add('warn', 'MANY_HASHTAGS', 'description.hashtags', 'يوتيوب بيعرض %d هاشتاجات بالكتير جنب العنوان وهو اللي بيختارهم. الباقي حشو، والكتير ممكن يتحسب over-tagging.' % HASHTAGS_GOOD)

    # -- chapters ---------------------------------------------------------
    rows = chapter_rows(pack)
    dur = parse_ts(video.get('duration', '')) if video.get('duration') else None
    dur_exact = dur is not None
    if dur is None and tr and tr['timed']:
        dur, dur_exact = tr['duration'], tr['exact']
    if rows:
        for r in rows:
            w = 'chapters[%d]' % r['i']
            if r['t'] is None:
                add('error', 'CHAPTER_BAD_TIME', w, 'التوقيت «%s» مش مفهوم. اكتبه MM:SS أو H:MM:SS.' % r['raw'])
            if not r['title']:
                add('error', 'CHAPTER_NO_TITLE', w, 'الفصل من غير اسم.')
            elif utf16_len(r['title']) > 60:
                add('warn', 'CHAPTER_TITLE_LONG', w, 'اسم الفصل طويل (%d حرف). على شريط الفيديو مش هيبان منه غير أول كلمتين.' % utf16_len(r['title']))
            if URL.search(r['title']) or re.search(r'\d{1,2}:\d{2}', r['title'].translate(_DIGITS)):
                add('error', 'CHAPTER_TITLE_NOISE', w, 'اسم الفصل فيه لينك أو توقيت. يوتيوب هيقراه غلط.')
        good = [r for r in rows if r['t'] is not None]
        if len(good) == len(rows):
            if len(rows) < CH_MIN_COUNT:
                add('error', 'CHAPTER_TOO_FEW', 'chapters', 'يوتيوب مش بيظهّر الفصول إلا لو %d على الأقل. عندك %d.' % (CH_MIN_COUNT, len(rows)))
            if rows[0]['t'] != 0:
                add('error', 'CHAPTER_FIRST_NOT_ZERO', 'chapters[1]', 'أول فصل لازم يبدأ 00:00، وإلا يوتيوب مش هيظهّر ولا فصل.')
            for a, b in zip(rows, rows[1:]):
                w = 'chapters[%d]' % b['i']
                if b['t'] <= a['t']:
                    add('error', 'CHAPTER_ORDER', w, 'التوقيتات لازم تبقى تصاعدية. %s جاي بعد %s.' % (fmt_ts(b['t']), fmt_ts(a['t'])))
                elif b['t'] - a['t'] < CH_MIN_SEC:
                    add('error', 'CHAPTER_TOO_SHORT', 'chapters[%d]' % a['i'], 'الفصل ده %d ثانية بس، ويوتيوب عايز %d على الأقل. ادمجه مع اللي جنبه.' % (b['t'] - a['t'], CH_MIN_SEC))
            if dur is not None:
                last = rows[-1]
                for r in rows:
                    if r['t'] > dur:
                        add('error', 'CHAPTER_PAST_END', 'chapters[%d]' % r['i'], 'التوقيت %s بعد آخر الفيديو (%s). ده توقيت متألّف.' % (fmt_ts(r['t']), fmt_ts(dur)))
                if last['t'] <= dur and dur - last['t'] < CH_MIN_SEC:
                    add('error' if dur_exact else 'warn', 'CHAPTER_TOO_SHORT', 'chapters[%d]' % last['i'], 'آخر فصل باقي له %d ثانية بس من الفيديو، ويوتيوب عايز %d.' % (dur - last['t'], CH_MIN_SEC))
                if len(rows) >= CH_MIN_COUNT and dur / len(rows) < 30:
                    add('warn', 'CHAPTER_TOO_MANY', 'chapters', 'متوسط الفصل أقل من 30 ثانية. الفصول الكتير بتبقى فتافيت على الشريط.')
            else:
                add('warn', 'NO_DURATION', 'chapters', 'مش عارف طول الفيديو، فمش قادر أتأكد إن آخر فصل 10 ثواني على الأقل. حط video.duration.')
            if tr and tr['timed']:
                starts = [c['start'] for c in tr['cues']]
                for r in rows[1:]:
                    near = min(starts, key=lambda s: abs(s - r['t']))
                    if r['t'] <= dur and abs(near - r['t']) > 4:
                        add('warn', 'CHAPTER_OFF_CUE', 'chapters[%d]' % r['i'], 'مفيش جملة بتبدأ عند %s. أقرب بداية كلام %s. الفصل لازم يبدأ مع بداية جملة.' % (fmt_ts(r['t']), fmt_ts(near)))
        ctitles = [norm_word(r['title']) for r in rows if r['title']]
        if len(set(ctitles)) < len(ctitles):
            add('error', 'CHAPTER_DUPLICATE', 'chapters', 'فيه فصلين بنفس الاسم.')
        if tr and not tr['timed']:
            add('error', 'CHAPTERS_WITHOUT_TIMES', 'chapters', 'الترانسكريبت مفيهوش توقيتات، فأي توقيت هنا تأليف. شيل الفصول واطلب ترانسكريبت بتوقيتات.')
    elif tr and tr['timed'] and dur and dur >= 120:
        note = as_text(pack.get('chapters_note', ''))
        if note:
            add('info', 'NO_CHAPTERS', 'chapters', 'مفيش فصول بقرارك: %s' % note)
        else:
            add('warn', 'NO_CHAPTERS', 'chapters', 'الفيديو %s ومفيش فصول. لو مقصود اكتب السبب في chapters_note.' % fmt_ts(dur))

    # -- tags -------------------------------------------------------------
    tags = [t.strip() for t in (pack.get('tags') or []) if isinstance(t, str) and t.strip()]
    if tags:
        tl = tags_length(tags)
        if tl > TAGS_MAX:
            add('error', 'TAGS_TOO_LONG', 'tags', 'التاجز %d حرف بحساب يوتيوب (الفواصل محسوبة والتاج اللي فيه مسافة بيزيد 2) وآخره %d.' % (tl, TAGS_MAX))
        if len(set(t.lower() for t in tags)) < len(tags):
            add('warn', 'TAG_DUPLICATE', 'tags', 'فيه تاج مكرر. يوتيوب بيشيل المكرر من غير ما يقول.')
        for t in tags:
            if utf16_len(t) > TAG_MAX_ONE:
                add('warn', 'TAG_DROPPED', 'tags', 'التاج «%s…» أطول من %d حرف، ويوتيوب بيشيله من غير ما يقول.' % (t[:30], TAG_MAX_ONE))
            elif len(t) == 1 and ord(t) < 256:
                add('warn', 'TAG_DROPPED', 'tags', 'التاج «%s» حرف واحد، ويوتيوب بيشيله من غير ما يقول.' % t)

    # -- cover ------------------------------------------------------------
    ctext = as_text(cover.get('text', ''))
    if not ctext:
        add('error', 'NO_COVER_TEXT', 'cover.text', 'اكتب نص الغلاف: من كلمتين لخمسة بيكمّلوا العنوان مش بيكرروه.')
    else:
        words = len(ctext.split())
        if words > COVER_WORDS_MAX:
            add('error', 'COVER_TOO_WORDY', 'cover.text', 'نص الغلاف %d كلمة. على الموبايل مش هيتقري. خلّيه %d أو أقل.' % (words, COVER_WORDS_GOOD))
        elif words > COVER_WORDS_GOOD:
            add('warn', 'COVER_WORDY', 'cover.text', 'نص الغلاف %d كلمة. الأحسن من 3 لـ %d، وبص على cover-check.png.' % (words, COVER_WORDS_GOOD))
        nc = ' '.join(norm_word(x) for x in AR_WORD.findall(strip_marks(ctext)))
        for i, t in enumerate(titles):
            nt = ' '.join(norm_word(x) for x in AR_WORD.findall(strip_marks(t)))
            if nc and len(nc) > 5 and (nc == nt or (nc in nt and len(nc) > 0.6 * len(nt))):
                add('warn', 'COVER_REPEATS_TITLE', 'cover.text', 'نص الغلاف بيكرر العنوان %d. الغلاف والعنوان بيتقروا مع بعض، فخلّي كل واحد يقول حاجة.' % (i + 1))
                break
    hl = cover.get('highlight')
    for h in ([hl] if isinstance(hl, str) else (hl or [])):
        if isinstance(h, str) and h.strip() and h.strip() not in ctext:
            add('warn', 'COVER_HIGHLIGHT_MISSING', 'cover.highlight', 'الكلمة «%s» مش موجودة في نص الغلاف، فمش هتتلوّن.' % h.strip())
    img = as_text(cover.get('image', ''))
    if img and not (base / img).is_file():
        add('error', 'COVER_IMAGE_MISSING', 'cover.image', 'مش لاقي الصورة: %s' % img)

    # -- characters YouTube rejects ----------------------------------------
    for w, s in fields:
        if '<' in s or '>' in s:
            add('error', 'ANGLE_BRACKETS', w, 'يوتيوب بيرفض < و > في العنوان والوصف. شيلهم.')
    for t in tags:
        if '<' in t or '>' in t:
            add('error', 'ANGLE_BRACKETS', 'tags', 'يوتيوب بيرفض < و > في التاجز.')

    # -- Egyptian dialect ---------------------------------------------------
    good_total = word_total = 0
    reported = set()
    for w, s in fields:
        hits, good, total = scan_dialect(s, lex)
        good_total += good
        word_total += total
        for tok, e in hits:
            level = dialect_level(e, w)
            if level is None or (w, norm_word(tok)) in reported:
                continue
            reported.add((w, norm_word(tok)))
            masry = e.get('masry')
            masry = '، '.join(masry) if isinstance(masry, list) else (masry or '')
            why = allow.get(norm_word(tok)) or allow.get(norm_word(tok)[1:] if len(tok) > 3 else '')
            if why:
                add('info', 'ALLOWED', w, '«%s» (%s) متسابة بقرارك: %s' % (tok, e.get('from', ''), why))
                continue
            msg = '«%s» %s مش مصري.' % (tok, e.get('from', ''))
            if masry:
                msg += ' بالمصري: %s.' % masry
            if e.get('note'):
                msg += ' ' + e['note']
            if level == 'warn':
                msg += ' لو مقصودة حطها في allow مع السبب.'
            add(level, 'NOT_MASRY' if e['kind'] == 'dialect' else 'FUSHA', w, msg)
    if word_total >= 25 and good_total == 0:
        add('warn', 'NO_MASRY_MARKERS', 'pack', 'في %d كلمة عربي مفيش ولا كلمة مصرية صريحة (ده، إزاي، عشان، مش...). النص طالع فصحى محايدة.' % word_total)

    # -- numbers nobody said ------------------------------------------------
    if tr:
        claim_fields = [(w, s) for w, s in fields if w.startswith(('titles', 'cover')) or w == 'description.hook']
        flagged = set()
        for w, s in claim_fields:
            for num in re.findall(r'(?<![\w.:])\d+(?:[.,]\d+)*(?![\w:])', PROTECTED.sub(' ', s).translate(_DIGITS)):
                key = num.replace(',', '')
                if key in flagged or key in tr['numbers']:
                    continue
                if key.isdigit() and 1900 <= int(key) <= 2100:
                    continue
                if NUM_WORDS.get(key, set()) & tr['words']:
                    continue
                if norm_word(key) in allow:
                    continue
                flagged.add(key)
                add('warn', 'NUMBER_NOT_IN_TRANSCRIPT', w, 'الرقم %s مش لاقيه في الترانسكريبت. لو الفيديو ما قالوش يبقى وعد من عندك؛ شيله أو حطه في allow مع مصدره.' % num)

    # -- Qur'an quotes ------------------------------------------------------
    quotes = [q for q in (pack.get('quotes') or []) if isinstance(q, dict)]
    for w, s in fields:
        for m in AYAH.finditer(s):
            ay = norm_loose(m.group(1))
            ref = ''
            for q in quotes:
                qt = norm_loose(as_text(q.get('text', '')))
                if ay and qt and (' '.join(ay) in ' '.join(qt) or ' '.join(qt) in ' '.join(ay)):
                    ref = as_text(q.get('ref', ''))
                    break
            if not ref:
                add('error', 'AYAH_NO_REF', w, 'آية من غير مرجع. حطها في quotes مع ref (اسم السورة: رقم الآية) بعد ما تراجع نصها من المصحف.')
            if tr and ay:
                heard = sum(1 for x in ay if x in tr['loose_words']) / float(len(ay))
                if heard < 0.5:
                    add('warn', 'AYAH_NOT_HEARD', w, 'كلمات الآية مش ظاهرة في الترانسكريبت (%d%%). اتأكد إن الفيديو فعلًا قالها وإن النص منقول من المصحف مش من الذاكرة.' % round(heard * 100))

    # -- links nobody gave --------------------------------------------------
    used = set()
    for s in [hook, as_text(desc.get('body', ''))] + link_lines(desc):
        used |= set(norm_url(u) for u in URL.findall(s))
    if used:
        given = set(norm_url(u) for u in (video.get('links') or []) if isinstance(u, str))
        if tr:
            given |= tr['urls']
        ch = find_channel_file(base)
        if ch:
            given |= set(norm_url(u) for u in URL.findall(read_text(ch)))
        for u in sorted(used - given):
            add('error', 'LINK_NOT_GIVEN', 'description', 'اللينك %s مش من المستخدم ولا من channel.md ولا من الترانسكريبت. ما تألّفش لينكات؛ حط مكانه [اسم اللينك] وقول للمستخدم يكمّله.' % u)
    return issues


def summarize(issues):
    return (sum(1 for i in issues if i['level'] == 'error'), sum(1 for i in issues if i['level'] == 'warn'))


def print_issues(issues, stream=None):
    stream = stream or sys.stdout
    errors, warns = summarize(issues)
    if not errors and not warns:
        print('✅ الباقة عدّت الفحص: 0 أخطاء، 0 تنبيهات.', file=stream)
    else:
        print('%s %d خطأ | %d تنبيه' % ('❌' if errors else '✅', errors, warns), file=stream)
    for level in ('error', 'warn', 'info'):
        for i in issues:
            if i['level'] == level:
                print('[%s] %s %s: %s' % (LEVELS[level], i['code'], i['where'], i['msg']), file=stream)


# ---------------------------------------------------------------------------
# Output files
# ---------------------------------------------------------------------------
def said_at(tr, t, width=90):
    """What the transcript says right at chapter time t (so a human can check alignment)."""
    if not tr or not tr['timed']:
        return ''
    cues = tr['cues']
    idx = 0
    for k, c in enumerate(cues):
        if c['start'] >= t - 1.5:
            idx = k
            break
    else:
        idx = len(cues) - 1
    text = ''
    while idx < len(cues) and len(text) < width:
        text += (' ' if text else '') + cues[idx]['text']
        idx += 1
    return (text[:width].rstrip() + '…') if len(text) > width else text


def render_markdown(pack, tr, issues, files):
    titles = pack.get('titles') or []
    desc = pack.get('description') or {}
    cover = pack.get('cover') or {}
    out = []
    first = as_text(titles[0]) if titles else ''
    out.append('# باقة الفيديو: %s' % first)
    out.append('')
    if as_text(pack.get('goal', '')):
        out.append('**الهدف:** %s' % as_text(pack['goal']))
    if as_text(pack.get('test', '')):
        out.append('')
        out.append('**هنعرف إنها نجحت لما:** %s' % as_text(pack['test']))
    out.append('')
    out.append('## العنوان')
    out.append('')
    for i, t in enumerate(titles):
        txt = as_text(t)
        why = as_text(t.get('why', '')) if isinstance(t, dict) else ''
        line = '%d. **%s** (%d حرف)%s' % (i + 1, txt, utf16_len(txt), ' ← المقترح' if i == 0 else '')
        out.append(line)
        if why:
            out.append('   ليه: %s' % why)
    if len(titles) > 1:
        out.append('')
        out.append('محتار بينهم؟ YouTube Studio فيه A/B Testing بيجرّب لحد 3 عناوين ويثبّت اللي جاب وقت مشاهدة أعلى. ارفع المقترح الأول؛ لو مفيش فايز واضح هو اللي بيفضل.')
    out.append('')
    out.append('## الوصف')
    out.append('')
    full = assemble_description(pack)
    out.append('انسخه من `description.txt` (%d حرف من %d). ده نفس النص:' % (utf16_len(full), DESC_MAX))
    out.append('')
    out.append('```text')
    out.append(full)
    out.append('```')
    rows = [r for r in chapter_rows(pack) if r['t'] is not None]
    if rows:
        out.append('')
        out.append('## الفصول قصاد الكلام')
        out.append('')
        out.append('العمود التالت هو اللي بيتقال في الفيديو عند التوقيت ده. لو مش راكب على اسم الفصل، التوقيت غلط.')
        out.append('')
        out.append('| التوقيت | الفصل | اللي بيتقال عنده |')
        out.append('|---|---|---|')
        for r in rows:
            out.append('| %s | %s | %s |' % (fmt_ts(r['t']), r['title'].replace('|', '/'), said_at(tr, r['t']).replace('|', '/')))
    elif as_text(pack.get('chapters_note', '')):
        out.append('')
        out.append('## الفصول')
        out.append('')
        out.append(as_text(pack['chapters_note']))
    tags = [t.strip() for t in (pack.get('tags') or []) if isinstance(t, str) and t.strip()]
    if tags:
        out.append('')
        out.append('## التاجز')
        out.append('')
        out.append('%s' % ', '.join(tags))
        out.append('')
        out.append('(%d من %d حرف بحساب يوتيوب)' % (tags_length(tags), TAGS_MAX))
    out.append('')
    out.append('## الغلاف')
    out.append('')
    out.append('- النص: **%s**' % as_text(cover.get('text', '')))
    if as_text(cover.get('sub', '')):
        out.append('- السطر الصغير: %s' % as_text(cover['sub']))
    if as_text(cover.get('badge', '')):
        out.append('- الرقم الكبير: %s' % as_text(cover['badge']))
    if as_text(cover.get('idea', '')):
        out.append('- الفكرة: %s' % as_text(cover['idea']))
    for f in files:
        out.append('- %s' % f)
    out.append('')
    out.append('## نتيجة الفحص')
    out.append('')
    errors, warns = summarize(issues)
    out.append('%d خطأ، %d تنبيه.' % (errors, warns))
    for level in ('warn', 'info'):
        for i in issues:
            if i['level'] == level:
                out.append('- [%s] `%s` %s: %s' % (LEVELS[level], i['code'], i['where'], i['msg']))
    todo = sorted(set(re.findall(r'\[[^\]\n]{2,40}\]', full)))
    if todo:
        out.append('')
        out.append('**محتاج تكمّله بإيدك قبل النشر:** %s' % '، '.join(todo))
    out.append('')
    return '\n'.join(out)


def fmt_bytes(n):
    return ('%.1fMB' % (n / 1048576.0)) if n >= 1048576 else ('%dKB' % max(1, round(n / 1024.0)))


def png_size(path):
    try:
        with open(str(path), 'rb') as f:
            head = f.read(24)
    except OSError:
        return None
    if len(head) < 24 or head[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return struct.unpack('>II', head[16:24])


def find_browser():
    """A Chromium-family browser that can take a headless screenshot, or None."""
    for key in ('VIDEO_MASRY_BROWSER', 'CHROME_PATH', 'CHROME_BIN'):
        v = os.environ.get(key)
        if v and Path(v).is_file():
            return v
    for name in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome',
                 'microsoft-edge', 'microsoft-edge-stable', 'msedge', 'brave-browser'):
        v = shutil.which(name)
        if v:
            return v
    home = str(Path.home())
    pats = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
        home + '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/opt/pw-browsers/chromium',
        '/opt/pw-browsers/chromium-*/chrome-linux*/chrome',
        home + '/.cache/ms-playwright/chromium-*/chrome-linux*/chrome',
        home + '/Library/Caches/ms-playwright/chromium-*/chrome-mac*/Chromium.app/Contents/MacOS/Chromium',
    ]
    for env in ('PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'):
        root = os.environ.get(env)
        if root:
            pats += [root + r'\Google\Chrome\Application\chrome.exe',
                     root + r'\Microsoft\Edge\Application\msedge.exe',
                     root + r'\BraveSoftware\Brave-Browser\Application\brave.exe',
                     root + r'\ms-playwright\chromium-*\chrome-win*\chrome.exe']
    for pat in pats:
        for hit in sorted(glob.glob(pat), reverse=True):
            if Path(hit).is_file():
                return hit
    return None


def _chrome(browser, mode, args, timeout=120, scale=1):
    """Run a headless browser once on a throwaway profile, with its own networking switched off."""
    profile = tempfile.mkdtemp(prefix='video-masry-')
    cmd = [browser, mode, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-gpu',
           '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps',
           '--no-pings', '--hide-scrollbars', '--force-device-scale-factor=%d' % scale, '--user-data-dir=' + profile,
           '--virtual-time-budget=6000'] + args
    if (hasattr(os, 'geteuid') and os.geteuid() == 0) or os.environ.get('VIDEO_MASRY_NO_SANDBOX'):
        cmd.insert(1, '--no-sandbox')            # Chrome refuses to start as root otherwise
    try:
        return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
    finally:
        shutil.rmtree(profile, ignore_errors=True)


def screenshot(browser, html_path, png_path, query='', scale=1):
    """Headless screenshot of the 1280x720 canvas at `scale` (3 -> exactly 3840x2160). Returns (ok, message)."""
    url = Path(html_path).resolve().as_uri() + query
    png_path = Path(png_path)
    want = (COVER_W * scale, COVER_H * scale)
    last = 'المتصفح ما طلّعش صورة'
    for mode in ('--headless=new', '--headless'):
        extra = 0
        for _ in range(3):
            if png_path.exists():
                png_path.unlink()
            try:
                _chrome(browser, mode, ['--window-size=%d,%d' % (COVER_W, COVER_H + extra), '--screenshot=' + str(png_path), url], scale=scale)
            except (OSError, subprocess.SubprocessError) as e:
                last = str(e)
                break
            size = png_size(png_path)
            if size == want:
                return True, ''
            if size and size[0] == want[0] and size[1] != want[1]:
                extra += -(-(want[1] - size[1]) // scale)       # the browser kept some height for itself
                last = 'المقاس طلع %dx%d' % size
                continue
            last = ('المقاس طلع %dx%d' % size) if size else 'المتصفح ما طلّعش صورة'
            break
    if png_path.exists():
        png_path.unlink()
    return False, last


def measure_cover(browser, html_path):
    """Font size (px, on the 1280x720 canvas) the template settled on. 0 = the text does not fit. None = unknown."""
    url = Path(html_path).resolve().as_uri()
    for mode in ('--headless=new', '--headless'):
        try:
            r = _chrome(browser, mode, ['--window-size=%d,%d' % (COVER_W, COVER_H), '--dump-dom', url], timeout=60)
        except (OSError, subprocess.SubprocessError):
            continue
        m = re.search(r'data-font-px="(\d+)"', r.stdout.decode('utf-8', 'replace'))
        if m:
            return int(m.group(1))
    return None


def _data_uri(path):
    ext = Path(path).suffix.lower().lstrip('.')
    mime = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'webp': 'image/webp',
            'gif': 'image/gif', 'ttf': 'font/ttf', 'otf': 'font/otf', 'woff2': 'font/woff2'}.get(ext, 'application/octet-stream')
    return 'data:%s;base64,%s' % (mime, base64.b64encode(Path(path).read_bytes()).decode('ascii'))


def build_cover_html(pack, base):
    cover = dict(pack.get('cover') or {})
    titles = pack.get('titles') or []
    hl = cover.get('highlight')
    data = {
        'text': as_text(cover.get('text', '')),
        'sub': as_text(cover.get('sub', '')),
        'badge': as_text(cover.get('badge', '')),
        'highlight': [hl] if isinstance(hl, str) else [h for h in (hl or []) if isinstance(h, str)],
        'accent': as_text(cover.get('accent', '')),
        'bg': as_text(cover.get('bg', '')),
        'fg': as_text(cover.get('fg', '')),
        'side': as_text(cover.get('side', '')),
        'title': as_text(titles[0]) if titles else '',
        'image': '',
    }
    img = as_text(cover.get('image', ''))
    if img and (Path(base) / img).is_file():
        data['image'] = _data_uri(Path(base) / img)
    font = as_text(cover.get('font', ''))
    font_path = (Path(base) / font) if font and (Path(base) / font).is_file() else SKILL / 'assets' / 'fonts' / 'Cairo-Black.ttf'
    font_css = ''
    if font_path.is_file():
        font_css = "@font-face{font-family:'MasryCover';src:url(%s);font-weight:100 900;}" % _data_uri(font_path)
    tpl = (SKILL / 'assets' / 'cover.html').read_text(encoding='utf-8')
    blob = json.dumps(data, ensure_ascii=False).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    return tpl.replace('/*__FONT__*/', font_css).replace('/*__DATA__*/{}', blob)


def build(pack, base, out, tr, issues, want_cover=True, scale=COVER_SCALE):
    """Write the deliverables. Returns the list of lines describing the cover files."""
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    (out / 'description.txt').write_text(assemble_description(pack) + '\n', encoding='utf-8', newline='\n')
    files, notes = [], []
    if want_cover and as_text((pack.get('cover') or {}).get('text', '')):
        html_path = out / 'cover.html'
        html_path.write_text(build_cover_html(pack, base), encoding='utf-8', newline='\n')
        browser = find_browser()
        if not browser:
            notes.append('مش لاقي Chrome ولا Edge على الجهاز، فالغلاف طالع `cover.html` بس. افتحه في أي متصفح وخد سكرين شوت للمستطيل 16:9.')
        else:
            ok, why = screenshot(browser, html_path, out / 'cover.png', scale=scale)
            if ok:
                size = (out / 'cover.png').stat().st_size
                files.append('`cover.png` (%d×%d، %s)' % (COVER_W * scale, COVER_H * scale, fmt_bytes(size)))
                if size > COVER_SOFT_BYTES:
                    notes.append('الغلاف %s. يوتيوب على الكمبيوتر بيقبل لحد 50MB، بس الرفع من الموبايل ممكن يقف عند 2MB؛ لو هترفع من الموبايل شغّل build بـ --cover-width 1280.' % fmt_bytes(size))
                ok2, _ = screenshot(browser, html_path, out / 'cover-check.png', '?check=1')
                if ok2:
                    files.append('`cover-check.png`: الغلاف بتلات مقاسات جنب العنوان. بص عليه وشوف النص مقري في أصغر مقاس ولا لأ.')
                px = measure_cover(browser, html_path)
                if px == 0:
                    issues.append({'level': 'warn', 'code': 'COVER_TEXT_OVERFLOW', 'where': 'cover.text',
                                   'msg': 'نص الغلاف مش داخل في الغلاف حتى بأصغر خط. قصّره أو قسّمه سطور بـ \\n.'})
                elif px is not None:
                    small = px * COVER_SMALL_W / float(COVER_W)
                    if px < COVER_FONT_MIN:
                        issues.append({'level': 'warn', 'code': 'COVER_TEXT_SMALL', 'where': 'cover.text',
                                       'msg': 'خط الغلاف طلع %dpx، يعني %dpx بس لما الغلاف يتعرض بعرض %d. مش هيتقري من أول نظرة؛ قلّل الكلام.' % (px, round(small), COVER_SMALL_W)})
                    else:
                        files.append('مقاس الخط المتقاس: %dpx على الغلاف = %dpx لما يتعرض بعرض %d (الحد الأدنى %dpx).' % (px, round(small), COVER_SMALL_W, round(COVER_FONT_MIN * COVER_SMALL_W / float(COVER_W))))
            else:
                notes.append('المتصفح (%s) ما عرفش يصوّر الغلاف: %s. افتح `cover.html` وخد سكرين شوت.' % (Path(browser).name, why))
        files.append('`cover.html`: التصميم نفسه، تقدر تفتحه في المتصفح')
    files += notes
    (out / 'youtube.md').write_text(render_markdown(pack, tr, issues, files), encoding='utf-8', newline='\n')
    return files


# ---------------------------------------------------------------------------
# scan
# ---------------------------------------------------------------------------
SCAN_EXT = ('.srt', '.vtt', '.sbv', '.txt', '.md')
SCAN_SKIP_DIRS = set(['node_modules', '__pycache__', 'venv', 'env', 'build', 'dist'])
SCAN_SKIP_NAMES = set(['description.txt', 'youtube.md', 'readme.md', 'channel.md', 'claude.md', 'agents.md',
                       'skill.md', 'license.txt', 'license.md', 'ofl.txt', 'requirements.txt', 'changelog.md'])
RE_NAMED = re.compile(r'transcript|caption|subtitle|script|ترانسكريبت|تفريغ|كابشن|سكريبت|اسكريبت', re.I)


def _pack_transcript_name(folder):
    """Name of the transcript the pack.json in `folder` was written for, or ''."""
    try:
        pack = json.loads(read_text(Path(folder) / 'pack.json'))
        return Path(str(pack['video']['transcript'])).name
    except (OSError, ValueError, KeyError, TypeError):
        return ''


def scan(root, max_depth=4):
    """Find transcripts under `root` and say where each one's package goes and whether it is already there.

    One transcript alone in a folder is packaged in that folder; several in one folder
    each get a sub-folder named after the file, so nothing is overwritten.
    """
    root = Path(root).resolve()
    found = []
    for dirpath, dirnames, filenames in os.walk(str(root)):
        here = Path(dirpath)
        depth = len(here.relative_to(root).parts)
        keep = []
        for d in sorted(dirnames):
            if depth >= max_depth or d.startswith('.') or d in SCAN_SKIP_DIRS:
                continue
            if (here / d / 'SKILL.md').is_file():          # a skill folder, ours included
                continue
            keep.append(d)
        dirnames[:] = keep
        for name in sorted(filenames):
            p = here / name
            if p.suffix.lower() not in SCAN_EXT or name.lower() in SCAN_SKIP_NAMES:
                continue
            try:
                if p.stat().st_size > 8 * 1024 * 1024 or p.stat().st_size < 40:
                    continue
                text = read_text(p)
            except OSError:
                continue
            tracks = parse_transcript(text)['tracks']
            timed = bool(tracks) and len(tracks[0]) >= 5 and tracks[0][-1]['start'] - tracks[0][0]['start'] >= 20
            if not timed and not (RE_NAMED.search(p.stem) and len(text) > 300):
                continue
            found.append({'path': p, 'timed': timed, 'tracks': len(tracks),
                          'duration': track_duration(tracks[0])[0] if timed else None})
    by_dir = {}
    for f in found:
        by_dir.setdefault(f['path'].parent, []).append(f)
    for f in found:
        parent, name = f['path'].parent, f['path'].name
        own = parent / f['path'].stem
        if _pack_transcript_name(parent) == name:          # packaged beside the transcript
            f['out'] = parent
        elif (own / 'pack.json').is_file() or len(by_dir[parent]) > 1:
            f['out'] = own
        else:
            f['out'] = parent
        f['done'] = (f['out'] / 'youtube.md').is_file() and (f['out'] / 'pack.json').is_file()
    return found


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
def _load_pack(path):
    p = Path(path)
    if not p.is_file():
        raise ValueError('مش لاقي %s' % p)
    try:
        return json.loads(read_text(p))
    except ValueError as e:
        raise ValueError('pack.json مش JSON سليم: %s' % e)


def _resolve_transcript(args, pack, base):
    video = pack.get('video') if isinstance(pack, dict) and isinstance(pack.get('video'), dict) else {}
    path = args.transcript or video.get('transcript')
    if not path:
        return None
    p = Path(path)
    if not p.is_absolute() and not args.transcript:
        p = Path(base) / p
    track = args.track or video.get('track') or 1
    return load_transcript(p, int(track))


def cmd_timeline(args):
    tr = load_transcript(args.transcript, args.track or 1)
    name = Path(args.transcript).name
    if not tr['timed']:
        print('الملف: %s' % name)
        print('مفيش توقيتات في الملف ده. يعني مفيش فصول: أي توقيت هتكتبه يبقى تأليف.')
        print('اطلب من المستخدم ترانسكريبت بتوقيتات (SRT، VTT، أو نسخ من "Show transcript" في يوتيوب).')
        print('---')
        print(tr['raw'].strip())
        return 0
    print('الملف: %s' % name)
    for m in tr['meta'][:6]:
        print('معلومة من الملف: %s' % m)
    for k, t in enumerate(tr['tracks']):
        d, exact = track_duration(t)
        mark = '  ← ده اللي معروض' if k + 1 == tr['track'] else ''
        print('مسار %d: %s، %d سطر، المدة %s%s%s' % (k + 1, guess_lang(' '.join(c['text'] for c in t[:60])), len(t),
                                                   '' if exact else 'حوالي ', fmt_ts(d), mark))
    if len(tr['tracks']) > 1:
        print('الملف فيه أكتر من مسار (غالبًا نفس الفيديو بلغتين). اشتغل على الأصلي، واستخدم --track N للتاني.')
    cues = tr['cues']
    step = args.step if args.step is not None else (0 if len(cues) <= 400 else max(15, int(tr['duration'] / 300)))
    rows = cues if step == 0 else to_blocks(cues, step)
    print('آخر كلام بيبدأ عند %s. أي فصل لازم يبدأ قبل كده بـ %d ثواني على الأقل.' % (fmt_ts(cues[-1]['start']), CH_MIN_SEC))
    print('---')
    for r in rows:
        print('%s %s' % (fmt_ts(r['start']), r['text']))
    return 0


def cmd_check(args):
    pack_path = Path(args.pack)
    pack = _load_pack(pack_path)
    base = pack_path.resolve().parent
    tr = _resolve_transcript(args, pack, base)
    issues = check(pack, base, tr, load_lexicon(args.lexicon))
    if tr is None:
        issues.append({'level': 'warn', 'code': 'NO_TRANSCRIPT', 'where': 'video.transcript',
                       'msg': 'من غير الترانسكريبت مش قادر أراجع التوقيتات ولا الأرقام ولا اللينكات. حط video.transcript.'})
    if args.json:
        print(json.dumps({'errors': summarize(issues)[0], 'warnings': summarize(issues)[1], 'issues': issues}, ensure_ascii=False, indent=1))
    else:
        print_issues(issues)
    errors, warns = summarize(issues)
    return 1 if errors or (args.strict and warns) else 0


def cmd_build(args):
    pack_path = Path(args.pack)
    pack = _load_pack(pack_path)
    base = pack_path.resolve().parent
    out = Path(args.out) if args.out else base
    tr = _resolve_transcript(args, pack, base)
    issues = check(pack, base, tr, load_lexicon(args.lexicon))
    if tr is None:
        issues.append({'level': 'warn', 'code': 'NO_TRANSCRIPT', 'where': 'video.transcript',
                       'msg': 'من غير الترانسكريبت مش قادر أراجع التوقيتات ولا الأرقام ولا اللينكات. حط video.transcript.'})
    errors, warns = summarize(issues)
    if errors or (args.strict and warns):
        print_issues(issues)
        print('')
        print('ما طلّعتش ملفات. صلّح pack.json وشغّل build تاني.')
        return 1
    files = build(pack, base, out, tr, issues, want_cover=not args.no_cover,
                  scale=COVER_SCALES[args.cover_width])                    # may add cover warnings
    print_issues(issues)
    print('')
    print('الملفات في %s:' % out)
    print('- youtube.md (كل حاجة في صفحة واحدة)')
    print('- description.txt (الوصف جاهز للّزق، %d حرف)' % utf16_len(assemble_description(pack)))
    for f in files:
        print('- %s' % f.replace('`', ''))
    return 1 if args.strict and summarize(issues)[1] else 0


def cmd_scan(args):
    found = scan(args.dir or '.')
    if not found:
        print('مش لاقي ترانسكريبت في %s. حط ملف .srt أو .vtt أو .txt فيه توقيتات جنب الفيديو.' % Path(args.dir or '.').resolve())
        return 0
    root = Path(args.dir or '.').resolve()
    pending = [f for f in found if not f['done']]
    print('لقيت %d ترانسكريبت، %d لسه ما اتجهزش:' % (len(found), len(pending)))
    for f in found:
        rel = f['path'].relative_to(root)
        out = f['out'].relative_to(root)
        state = 'جاهز' if f['done'] else 'لسه'
        dur = fmt_ts(f['duration']) if f['timed'] else 'من غير توقيتات'
        print('[%s] %s | %s | الناتج في: %s' % (state, rel, dur, out if str(out) != '.' else './'))
    return 0


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(prog='pack.py', description='video-masry %s' % VERSION)
    sub = ap.add_subparsers(dest='cmd')
    p = sub.add_parser('scan', help='find transcripts and which ones are not packaged yet')
    p.add_argument('dir', nargs='?')
    p = sub.add_parser('timeline', help='print the transcript with its real timestamps')
    p.add_argument('transcript')
    p.add_argument('--track', type=int)
    p.add_argument('--step', type=int, help='seconds per block; 0 prints every caption line')
    for name in ('check', 'build'):
        p = sub.add_parser(name)
        p.add_argument('pack')
        p.add_argument('--transcript')
        p.add_argument('--track', type=int)
        p.add_argument('--strict', action='store_true', help='warnings fail too')
        p.add_argument('--lexicon')
        if name == 'check':
            p.add_argument('--json', action='store_true')
        else:
            p.add_argument('--out')
            p.add_argument('--no-cover', action='store_true')
            p.add_argument('--cover-width', type=int, choices=sorted(COVER_SCALES), default=COVER_W * COVER_SCALE,
                           help='cover.png width in pixels (16:9); default %d' % (COVER_W * COVER_SCALE))
    args = ap.parse_args(argv)
    if not args.cmd:
        ap.print_help()
        return 2
    try:
        code = {'scan': cmd_scan, 'timeline': cmd_timeline, 'check': cmd_check, 'build': cmd_build}[args.cmd](args)
        sys.stdout.flush()
        return code
    except ValueError as e:
        print('❌ %s' % e, file=sys.stderr)
        return 2
    except BrokenPipeError:                      # e.g. `pack.py timeline f | head`
        try:
            sys.stdout = open(os.devnull, 'w')
        except OSError:
            pass
        return 0


if __name__ == '__main__':
    sys.exit(main())
