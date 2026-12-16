#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يقرا ترانسكريبت أي فيديو ويطبعه بتوقيتاته في شكل يتقري، ويدوّر فيه على جملة.

  python3 scripts/transcript.py FILE                         الكلام كله في فقرات، كل فقرة بتوقيت بدايتها
  python3 scripts/transcript.py FILE --from 10:00 --to 20:00   حتة من فيديو طويل
  python3 scripts/transcript.py FILE --track 2               لو الملف فيه أكتر من مسار (نفس الفيديو بلغتين)
  python3 scripts/transcript.py FILE --raw                   سطر لكل كابشن بتوقيته بالظبط
  python3 scripts/transcript.py FILE --find "the exact words"   الجملة دي اتقالت إمتى

Reads SRT, VTT, SBV, Whisper output, YouTube's "Show transcript" copy-paste and tactiq-style "00:01 text" lines.
YouTube auto-captions repeat every line two or three times; the repeats are dropped.
Exit codes: 0 ok, 1 --find did not find the words, 2 bad input. Standard library only. Python 3.8+.
"""
import argparse
import html
import re
import sys
from collections import Counter
from pathlib import Path

# ---------------------------------------------------------------------------
# Text helpers
# ---------------------------------------------------------------------------
_MARKS = re.compile('[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]')
_DIGITS = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')
_ALEF = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي', 'ء': None})
_APOS = str.maketrans({"'": None, '’': None, '‘': None, 'ʼ': None})
RE_TOKEN = re.compile(r'[^\W_]+', re.UNICODE)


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


def tokens(s):
    """Words reduced to what survives a retyping: no case, no punctuation, no Arabic marks, one spelling of alef and ya."""
    s = _MARKS.sub('', html.unescape(s)).translate(_DIGITS).translate(_APOS).lower()
    out = []
    for w in RE_TOKEN.findall(s):
        w = w.translate(_ALEF)
        if w.endswith('ة'):
            w = w[:-1] + 'ه'
        if w:
            out.append(w)
    return out


# ---------------------------------------------------------------------------
# Timestamps and parsing
# ---------------------------------------------------------------------------
_TS = r'(\d{1,3}):(\d{2})(?::(\d{2}))?(?:[.,](\d{1,3}))?'
RE_ARROW = re.compile(r'^\s*(\[)?\s*' + _TS + r'\s*-{1,2}>\s*' + _TS + r'\s*\]?\s*(.*)$')
RE_SBV = re.compile(r'^\s*' + _TS + r'\s*,\s*' + _TS + r'\s*$')
RE_LEAD = re.compile(r'^\s*[\[\(]?\s*' + _TS + r'(?![\d:])\s*[\]\)]?\s*(?:[-–—|:،,]\s*)?(.*)$')
RE_MID = re.compile(r'(?<![\d:.])(\d{1,2}):(\d{2}):(\d{2})[.,](\d{3})(?![\d:])')
RE_ONLY_TS = re.compile(r'^\s*' + _TS + r'\s*$')
# Caption markup only: VTT/SRT styling, the HTML some subtitle editors leave behind, karaoke timestamps, ASS overrides.
RE_TAG = re.compile(r'</?(?:c|v|i|b|u|s|em|strong|span|div|p|a|font|ruby|rt|lang|small|big|sub|sup)(?:[.\s][^<>]*)?/?>|<br\s*/?>'
                    r'|<\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3}>|\{\\[^{}]*\}', re.I)
RE_BR = re.compile(r'<br\s*/?>|\\[Nn]', re.I)                          # a line break inside a cue is a space, not nothing
RE_SKIP = re.compile(r'^(WEBVTT\b|NOTE(\s|$)|STYLE\s*$|REGION\s*$|Kind:\s|Language:\s)')
MIN_CUES = 3                                                           # fewer timed lines than this is prose that mentions a time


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
    """Returns {'tracks': [[{'start','end','text'}, ...], ...], 'meta': [...], 'loose': str}.

    A file that restarts at 00:00 (the same video pasted in two languages) comes back as two tracks.
    """
    lines = text.replace('\r\n', '\n').replace('\r', '\n').split('\n')
    cues, meta, loose = [], [], []
    is_vtt = text.lstrip('﻿ \t\n').startswith('WEBVTT')
    # A subtitle file times every cue with "a --> b"; a clock time inside its text is just text.
    arrow_mode = sum(1 for x in lines if _is_arrow(x)) >= 2
    cur = None
    prev_blank = True
    i = 0
    while i < len(lines):
        s = re.sub(r'\s{2,}', ' ', RE_TAG.sub('', RE_BR.sub(' ', lines[i].strip().lstrip('﻿')))).strip()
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
            continue                                              # VTT header block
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
    """(seconds, exact?) - exact only when the file carries end times."""
    last = track[-1]['start']
    ends = [c['end'] for c in track if c['end']]
    if ends:
        return max(max(ends), last), True
    gaps = sorted(b['start'] - a['start'] for a, b in zip(track, track[1:]) if b['start'] > a['start'])
    return last + (min(gaps[len(gaps) // 2], 15) if gaps else 0), False


def guess_script(text):
    ar = len(re.findall('[؀-ۿ]', text))
    la = len(re.findall('[A-Za-z]', text))
    if ar + la == 0:
        return '?'
    return 'عربي' if ar >= la else 'لاتيني'


def to_blocks(track, step):
    """Group caption lines into paragraphs of about `step` seconds.

    A paragraph is closed where a sentence ends (so the next one starts a new thought),
    or after 2 x step when the captions carry no punctuation.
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


def load(path, track_no=1):
    """A transcript ready to print or to search. Raises ValueError with a message for the user."""
    p = Path(path)
    if not p.is_file():
        raise ValueError('مش لاقي ملف الترانسكريبت: %s' % p)
    raw = read_text(p)
    if not raw.strip():
        raise ValueError('ملف الترانسكريبت فاضي: %s' % p)
    parsed = parse_transcript(raw)
    tracks = parsed['tracks']
    tr = {'path': p, 'tracks': tracks, 'meta': parsed['meta'], 'cues': [], 'duration': None, 'exact': False,
          'timed': False, 'track': track_no, 'text': raw}
    if tracks and len(tracks[0]) >= MIN_CUES:
        if not 1 <= track_no <= len(tracks):
            raise ValueError('المسار %d مش موجود؛ الملف فيه %d مسار.' % (track_no, len(tracks)))
        cues = tracks[track_no - 1]
        tr['cues'] = cues
        tr['duration'], tr['exact'] = track_duration(cues)
        tr['timed'] = True
        tr['text'] = '\n'.join(c['text'] for c in cues)
    tr['stream'] = word_stream(tr)
    return tr


# ---------------------------------------------------------------------------
# Finding quoted words in the transcript
# ---------------------------------------------------------------------------
MATCH_OK = 0.8          # share of the quote's words found in order, in one place
NEAR_BEFORE = 20        # seconds before the cited time that still count as "at that time"
NEAR_AFTER = 75         # seconds after it: a paragraph of the printed transcript is 20 to 40 seconds long


def word_stream(tr):
    """[(word, start seconds or None)] for the whole chosen track, or for the plain text of an untimed file."""
    if tr['timed']:
        return [(w, c['start']) for c in tr['cues'] for w in tokens(c['text'])]
    return [(w, None) for w in tokens(tr['text'])]


def _lcs_first(a, b):
    """(length of the longest common subsequence, index in b where it starts)."""
    n, m = len(a), len(b)
    if not n or not m:
        return 0, None
    best = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        row, nxt = best[i], best[i + 1]
        for j in range(m - 1, -1, -1):
            row[j] = nxt[j + 1] + 1 if a[i] == b[j] else max(nxt[j], row[j + 1])
    i = j = 0
    first = None
    while i < n and j < m:
        if a[i] == b[j]:
            if first is None:
                first = j
            i += 1
            j += 1
        elif best[i + 1][j] >= best[i][j + 1]:
            i += 1
        else:
            j += 1
    return best[0][0], first


def _best(stream, q, lo, hi):
    """Best place for the words q inside stream[lo:hi]: (score 0..1, index of its first word)."""
    n = len(q)
    if n == 0 or hi <= lo:
        return 0.0, None
    width = n + max(3, n // 3)
    need = Counter(q)
    words = [w for w, _ in stream[lo:hi]]
    if len(words) <= width:
        got, first = _lcs_first(q, words)
        return got / float(n), (lo + first if first is not None else None)
    have, overlap, cands = Counter(), 0, []
    for i, w in enumerate(words):
        if w in need:
            have[w] += 1
            if have[w] <= need[w]:
                overlap += 1
        if i >= width:
            old = words[i - width]
            if old in need:
                if have[old] <= need[old]:
                    overlap -= 1
                have[old] -= 1
        if i >= width - 1:
            cands.append((overlap, i - width + 1))
    cands.sort(key=lambda x: (-x[0], x[1]))
    best_score, best_at, seen = 0.0, None, []
    for ov, start in cands:
        if ov / float(n) < best_score or len(seen) >= 8:
            break
        if any(abs(start - s) < width // 2 for s in seen):
            continue
        seen.append(start)
        got, first = _lcs_first(q, words[start:start + width])
        score = got / float(n)
        if score > best_score:
            best_score, best_at = score, lo + start + (first or 0)
    return best_score, best_at


def locate(tr, quote, at=None):
    """Where the quoted words are said.

    Returns {'found', 'score', 'at' (seconds; None in a file without times), 'near', 'words'}.
    'near' is True when the words are said around the cited time `at` (or when no time was cited).
    Short quotes must match word for word; longer ones may differ in a fifth of their words,
    because automatic captions and a careful quoter do not spell everything the same way.
    """
    q = tokens(quote)
    stream = tr['stream']
    res = {'found': False, 'score': 0.0, 'at': None, 'near': False, 'words': len(q)}
    if not q or not stream:
        return res
    ok = 1.0 if len(q) <= 3 else MATCH_OK
    if at is not None and tr['timed']:
        idx = [i for i, (_, t) in enumerate(stream) if at - NEAR_BEFORE <= t <= at + NEAR_AFTER]
        if idx:
            score, pos = _best(stream, q, idx[0], idx[-1] + 1)
            if score >= ok and pos is not None:
                return {'found': True, 'score': score, 'at': stream[pos][1], 'near': True, 'words': len(q)}
    score, pos = _best(stream, q, 0, len(stream))
    res['score'] = score
    if pos is not None and score >= ok:
        res['found'] = True
        res['at'] = stream[pos][1]
        res['near'] = at is None or not tr['timed']
    return res


# ---------------------------------------------------------------------------
# Command line
# ---------------------------------------------------------------------------
def describe(tr):
    lines = ['الملف: %s' % tr['path'].name]
    for m in tr['meta'][:6]:
        lines.append('معلومة من الملف: %s' % m)
    if not tr['timed']:
        n = len(tokens(tr['text']))
        lines.append('الملف من غير توقيتات (%d كلمة). هتشتغل عليه كنص، وفي SOURCE.md اكتب «من غير توقيتات».' % n)
        return lines
    for i, t in enumerate(tr['tracks'], 1):
        dur, exact = track_duration(t)
        mark = '  ← ده اللي معروض' if i == tr['track'] else ''
        lines.append('مسار %d: حروف %s، %d سطر، المدة %s%s%s' % (
            i, guess_script(' '.join(c['text'] for c in t[:80])), len(t), '' if exact else 'حوالي ', fmt_ts(dur), mark))
    if len(tr['tracks']) > 1:
        lines.append('الملف فيه أكتر من مسار (غالبًا نفس الفيديو بلغتين). اشتغل على لغة الفيديو الأصلية، واستخدم --track N للتاني.')
    return lines


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(prog='transcript.py', description=__doc__.split('\n')[0])
    ap.add_argument('file', help='the transcript file')
    ap.add_argument('--track', type=int, default=1, help='which track, when the file holds more than one (default 1)')
    ap.add_argument('--from', dest='start', help='print from this time (MM:SS or H:MM:SS)')
    ap.add_argument('--to', dest='end', help='print up to this time')
    ap.add_argument('--block', type=int, default=20, help='seconds per paragraph (default 20)')
    ap.add_argument('--raw', action='store_true', help='one line per caption, exact times')
    ap.add_argument('--find', metavar='WORDS', help='say when these words are spoken')
    args = ap.parse_args(argv)

    try:
        tr = load(args.file, args.track)
    except ValueError as e:
        print('❌ %s' % e, file=sys.stderr)
        return 2
    lo = hi = None
    for name, val in (('--from', args.start), ('--to', args.end)):
        if val is not None:
            sec = parse_ts(val)
            if sec is None:
                print('❌ %s لازم يبقى توقيت زي 04:05 أو 1:02:03، مش «%s».' % (name, val), file=sys.stderr)
                return 2
            if name == '--from':
                lo = sec
            else:
                hi = sec

    if args.find is not None:
        got = locate(tr, args.find)
        if got['words'] == 0:
            print('❌ مفيش كلام أدوّر عليه.', file=sys.stderr)
            return 2
        if not got['found']:
            print('❌ الكلام ده مش موجود في الترانسكريبت (أقرب تطابق %d%%).' % round(got['score'] * 100))
            return 1
        if tr['timed']:
            print('✅ اتقال عند %s (تطابق %d%%).' % (fmt_ts(got['at']), round(got['score'] * 100)))
        else:
            print('✅ الكلام موجود في الملف (الملف من غير توقيتات).')
        return 0

    print('\n'.join(describe(tr)))
    print('---')
    if not tr['timed']:
        print(tr['text'].strip())
        return 0
    cues = [c for c in tr['cues'] if (lo is None or c['start'] >= lo) and (hi is None or c['start'] <= hi)]
    rows = cues if args.raw else to_blocks(cues, max(5, args.block))
    for c in rows:
        print('[%s] %s' % (fmt_ts(c['start']), c['text']))
    if not rows:
        print('مفيش كلام في المدة دي.')
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except BrokenPipeError:
        sys.exit(0)
