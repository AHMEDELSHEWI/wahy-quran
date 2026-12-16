#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يفحص فولدر Skill قبل ما تتسلّم: الشكل اللي Claude Code و Codex بيحمّلوه، المصري، المصدر، والنسخة التانية.

  python3 scripts/skillcheck.py SKILL_DIR                         فحص
  python3 scripts/skillcheck.py SKILL_DIR --transcript FILE       ويراجع كل اقتباس في SOURCE.md على الترانسكريبت نفسه
  python3 scripts/skillcheck.py SKILL_DIR --strict                التنبيه يبقى خطأ
  python3 scripts/skillcheck.py SKILL_DIR --json                  النتيجة JSON
  python3 scripts/skillcheck.py SKILL_DIR --no-source             Skill مكتوبة بالإيد، مش من فيديو

The format rules are the ones the Agent Skills reference validator (skills-ref), the Codex loader and
Codex's bundled validator all accept, plus what Claude Code does to a skill body before the model reads it.
See references/skill-format.md for the source of each rule.

Exit codes: 0 no errors, 1 errors, 2 bad input. Standard library only. Python 3.8+.
"""
import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import mirror  # noqa: E402
import transcript  # noqa: E402

VERSION = '1.0.0'

ALLOWED_KEYS = ('name', 'description', 'license', 'allowed-tools', 'metadata')
SPEC_ONLY_KEYS = ('compatibility',)          # skills-ref takes it; Codex's bundled validator rejects it
NAME_RE = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
NAME_MAX = 64
DESC_MAX = 1024
DESC_SHORT = 80
BODY_LINES_MAX = 500
BODY_CHARS_SOFT = 12000                      # about 5,000 tokens of Arabic: what Claude Code keeps of a skill after compaction
QUOTE_WORDS_MAX = 25                         # a longer quotation in SOURCE.md is the transcript, not a pointer to it
QUOTE_WORDS_MIN = 3                          # one or two words prove nothing: they are said all over a video
COPY_NGRAM = 8                               # words in a row shared with the transcript ...
COPY_RUN = 30                                # ... for this many words on end: the video's own script, pasted
TIME_SLACK = 5                               # seconds a cited time may sit past the last caption
# What Claude Code replaces inside a skill's text before the model reads it: $ARGUMENTS, $ARGUMENTS[N], $0 $1 ...,
# and the ${CLAUDE_*} variables. ($name is replaced only for names listed under "arguments", a key a portable skill cannot have.)
RE_SUBST = re.compile(r'\$(?:\d|ARGUMENTS(?![A-Za-z0-9_])|\{CLAUDE_)')
GENERIC_FIRST = set('use uses using this that a an the turn turns helps help skill tool when whenever for to it'.split())
BUNDLED = ('scripts', 'references', 'assets', 'agents')
LEVELS = {'error': 'خطأ', 'warn': 'تنبيه', 'info': 'ملحوظة'}

# ---------------------------------------------------------------------------
# Egyptian-dialect scan (same rules and lexicon format as the checker in video-masry)
# ---------------------------------------------------------------------------
_MARKS = re.compile('[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]')
_ALEF = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي'})
AR_WORD = re.compile('[ء-يٮ-ۓ]+')
# Spans the dialect scan leaves alone: Qur'an, quoted speech, inline code, links, hashtags.
PROTECTED = re.compile('﴿[^﴾]*﴾|«[^»]*»|“[^”]*”|"[^"\n]*"|`[^`\n]*`|https?://\\S+|#[^\\s#]+')
TS = re.compile(r'(?<![\d:])\d{1,2}:\d{2}(?::\d{2})?(?![\d:])')


def norm_word(w):
    w = _MARKS.sub('', w).translate(_ALEF)
    if w.endswith('ة'):
        w = w[:-1] + 'ه'
    return w


def load_lexicon(path=None):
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
    return {'bad': bad,
            'good': set(norm_word(w) for w in data.get('egyptian', [])),
            'safe': set(norm_word(w) for w in data.get('safe', []))}


def _lookup(lex, n):
    if n in lex['safe']:
        return None
    table = lex['bad']
    if n in table:
        return table[n]
    if len(n) >= 4 and n[0] in 'وف' and n[1:] in table:      # "و" / "ف" stuck to the word
        return table[n[1:]]
    return None


def scan_line(line, lex):
    """([(word, entry)], egyptian markers, arabic words) for one line of prose."""
    clean = _MARKS.sub('', PROTECTED.sub(' ', line))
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


def prose_lines(text, first_line=1):
    """(line number, line) for every line outside fenced code blocks and HTML comments."""
    out, fenced, comment = [], False, False
    for i, line in enumerate(text.split('\n')):
        s = line.strip()
        if s.startswith('```') or s.startswith('~~~'):
            fenced = not fenced
            continue
        if fenced:
            continue
        if comment:
            if '-->' in line:
                comment = False
            continue
        if '<!--' in line and '-->' not in line:
            comment = True
            continue
        out.append((first_line + i, re.sub(r'<!--.*?-->', ' ', line)))
    return out


def masry_alt(entry):
    m = entry.get('masry')
    if isinstance(m, list):
        m = ' أو '.join(m)
    return m or ''


# ---------------------------------------------------------------------------
# SKILL.md header
# ---------------------------------------------------------------------------
def read_text(path):
    return Path(path).read_bytes().decode('utf-8', 'replace')


def split_skill_md(text):
    """(header lines, body, first body line number) or (None, reason, 0)."""
    if text.startswith('﻿'):
        return None, 'الملف بادئ بـ BOM؛ أول حرف في الملف لازم يبقى أول شرطة في ---', 0
    lines = text.split('\n')
    if not lines or lines[0].strip() != '---':
        return None, 'أول سطر لازم يبقى --- (الهيدر). من غيره Codex بيرفض الملف و Claude Code بيعتبر الملف كله كلام.', 0
    for i in range(1, len(lines)):
        if lines[i].strip() == '---':
            if i == 1:
                return None, 'الهيدر فاضي: لازم name و description بين السطرين ---', 0
            return lines[1:i], '\n'.join(lines[i + 1:]), i + 2
    return None, 'الهيدر مش مقفول: ناقص سطر --- تاني', 0


def _unquote(val, problems, n):
    if val.startswith('"'):
        if len(val) < 2 or not val.endswith('"'):
            problems.append((n, 'علامة التنصيص مش مقفولة'))
            return val.strip('"')
        try:
            return json.loads(val)
        except ValueError:
            return val[1:-1]
    if val.startswith("'"):
        if len(val) < 2 or not val.endswith("'"):
            problems.append((n, 'علامة التنصيص مش مقفولة'))
            return val.strip("'")
        return val[1:-1].replace("''", "'")
    if re.search(r':(\s|$)', val) or re.search(r'\s#', val) or (val and val[0] in '[{@`*&!|>%'):
        problems.append((n, 'القيمة فيها «: » أو بادئة بحرف له معنى في YAML. حطها بين علامتين تنصيص "…"'))
    return val


def parse_header(lines):
    """Read the small YAML subset a SKILL.md header uses. Returns (fields, [(line index, problem)])."""
    fields, problems, i = {}, [], 0
    while i < len(lines):
        line = lines[i]
        if not line.strip() or line.lstrip().startswith('#'):
            i += 1
            continue
        m = re.match(r'^([A-Za-z0-9_-]+):(?:[ \t]+(.*))?$', line.rstrip())
        if not m:
            problems.append((i, 'سطر مش مفهوم في الهيدر: %s' % line.strip()[:60]))
            i += 1
            continue
        key, val = m.group(1), (m.group(2) or '').strip()
        if key in fields:
            problems.append((i, 'المفتاح «%s» مكتوب مرتين' % key))
        if val in ('>', '>-', '>+', '|', '|-', '|+'):
            block = []
            i += 1
            while i < len(lines) and (not lines[i].strip() or lines[i][0] in ' \t'):
                block.append(lines[i].strip())
                i += 1
            fields[key] = (' ' if val[0] == '>' else '\n').join(b for b in block if b)
            continue
        if not val:
            sub = {}
            i += 1
            while i < len(lines) and (not lines[i].strip() or lines[i][0] in ' \t'):
                s = lines[i].strip()
                if s and not s.startswith('#'):
                    m2 = re.match(r'^([^:#]+):(?:[ \t]+(.*))?$', s)
                    if m2:
                        sub[m2.group(1).strip().strip('"\'')] = _unquote((m2.group(2) or '').strip(), problems, i)
                    else:
                        problems.append((i, 'سطر مش مفهوم جوه «%s»: %s' % (key, s[:60])))
                i += 1
            fields[key] = sub
            continue
        fields[key] = _unquote(val, problems, i)
        i += 1
    return fields, problems


# ---------------------------------------------------------------------------
# The check
# ---------------------------------------------------------------------------
class Report(object):
    def __init__(self):
        self.issues = []

    def add(self, level, code, where, msg):
        self.issues.append({'level': level, 'code': code, 'where': where, 'msg': msg})

    def count(self, level):
        return sum(1 for i in self.issues if i['level'] == level)


def check_header(skill, text, rep):
    head, body, first = split_skill_md(text)
    if head is None:
        rep.add('error', 'NO_FRONTMATTER', 'SKILL.md:1', body)
        return None, '', 0
    fields, problems = parse_header(head)
    for n, msg in problems:
        rep.add('error', 'BAD_YAML', 'SKILL.md:%d' % (n + 2), msg)

    for key in fields:
        if key in SPEC_ONLY_KEYS:
            rep.add('warn', 'KEY_NOT_PORTABLE', 'SKILL.md',
                    '«%s» مقبول في المعيار، بس الفاحص اللي مع Codex بيرفضه. اكتب المتطلبات في جسم الـ Skill.' % key)
        elif key not in ALLOWED_KEYS:
            rep.add('error', 'UNKNOWN_KEY', 'SKILL.md',
                    '«%s» مش من مفاتيح المعيار (%s). فاحص المعيار بيرفض الملف بسببه، ورفع الـ Skill على claude.ai كمان.'
                    % (key, '، '.join(ALLOWED_KEYS)))

    name = fields.get('name')
    if not isinstance(name, str) or not name.strip():
        rep.add('error', 'NAME_MISSING', 'SKILL.md', 'ناقص name في الهيدر.')
    else:
        if not NAME_RE.match(name):
            rep.add('error', 'NAME_BAD', 'SKILL.md',
                    'الاسم «%s» لازم يبقى حروف إنجليزي صغيرة وأرقام وشرطة بس، من غير شرطة في الأول أو الآخر أو شرطتين ورا بعض. '
                    'Codex بينادي الـ Skill بـ $name، وده ما بيقراش غير الحروف دي.' % name)
        if len(name) > NAME_MAX:
            rep.add('error', 'NAME_BAD', 'SKILL.md', 'الاسم %d حرف والحد %d.' % (len(name), NAME_MAX))
        if name != skill.name:
            rep.add('error', 'NAME_NOT_FOLDER', 'SKILL.md',
                    'الاسم «%s» لازم يبقى هو اسم الفولدر «%s».' % (name, skill.name))

    desc = fields.get('description')
    if not isinstance(desc, str) or not desc.strip():
        rep.add('error', 'DESC_MISSING', 'SKILL.md', 'ناقص description. Codex بيرفض الـ Skill من غيره، والأداتين بيختاروا الـ Skill منه.')
    else:
        if len(desc) > DESC_MAX:
            rep.add('error', 'DESC_TOO_LONG', 'SKILL.md', 'الوصف %d حرف والحد %d.' % (len(desc), DESC_MAX))
        if '<' in desc or '>' in desc:
            rep.add('error', 'DESC_ANGLE', 'SKILL.md', 'الوصف فيه < أو >. فاحص Codex بيرفضهم.')
        if '[TODO' in desc.upper():
            rep.add('error', 'DESC_TODO', 'SKILL.md', 'الوصف لسه فيه [TODO].')
        if len(desc) < DESC_SHORT:
            rep.add('warn', 'DESC_SHORT', 'SKILL.md',
                    'الوصف %d حرف بس. قول فيه الـ Skill بتعمل إيه وإمتى تتستخدم، وبكلام المستخدم نفسه.' % len(desc))
        first_word = re.sub(r'[^A-Za-zء-ي]', '', desc.split()[0]).lower() if desc.split() else ''
        if first_word in GENERIC_FIRST:
            rep.add('warn', 'DESC_START', 'SKILL.md',
                    'الوصف بادئ بـ «%s». لما الـ skills تكتر Claude Code بيعرض أول كام حرف بس من الوصف، فابدأ بالكلمة اللي بتقول الموضوع.'
                    % desc.split()[0])

    meta = fields.get('metadata')
    if meta is not None:
        if not isinstance(meta, dict):
            rep.add('error', 'META_BAD', 'SKILL.md', 'metadata لازم تبقى مفاتيح تحتها قيم نصية.')
        else:
            for k, v in meta.items():
                if not isinstance(v, str):
                    rep.add('error', 'META_BAD', 'SKILL.md', 'metadata.%s لازم تبقى نص.' % k)
    return fields, body, first


def check_body(skill, body, first, rep, lex):
    lines = body.split('\n')
    if not body.strip():
        rep.add('error', 'BODY_EMPTY', 'SKILL.md', 'جسم الـ Skill فاضي: مفيش تعليمات.')
        return
    if len(lines) >= BODY_LINES_MAX:
        rep.add('warn', 'BODY_LONG', 'SKILL.md', 'الجسم %d سطر. خلّيه تحت %d وانقل التفاصيل لـ references/.' % (len(lines), BODY_LINES_MAX))
    if len(body) > BODY_CHARS_SOFT:
        rep.add('warn', 'BODY_BIG', 'SKILL.md',
                'الجسم %d حرف (حوالي 5000 token أو أكتر). بعد ما المحادثة تتلخّص Claude Code بيرجّع أول 5000 token بس من الـ Skill.' % len(body))

    for i, line in enumerate(lines):
        n = first + i
        if RE_SUBST.search(line):
            rep.add('error', 'BODY_DOLLAR', 'SKILL.md:%d' % n,
                    'علامة $ وبعدها رقم أو ARGUMENTS أو {CLAUDE_: دي Claude Code بيبدّلها قبل ما الموديل يقرا، و Codex بيسيبها زي ما هي، '
                    'فكل أداة هتقرا كلام غير التانية. اكتب المبلغ «500 دولار» واللي المستخدم كتبه «الكلام اللي بعد اسم الـ Skill».')
        if re.search(r'(^|\s)!`', line) or re.match(r'^\s*```!', line):
            rep.add('error', 'BODY_SHELL', 'SKILL.md:%d' % n,
                    'علامة ! قبل backtick: Claude Code بينفّذ اللي بعدها كأمر shell قبل ما الموديل يقرا. شيل علامة التعجب.')
        if re.search(r'(?<![\w.])(/home/|/Users/|/tmp/|[A-Za-z]:\\\\)', line):
            rep.add('warn', 'ABS_PATH', 'SKILL.md:%d' % n, 'مسار من جهاز معيّن. جوه الـ Skill اكتب المسارات نسبةً لفولدرها.')

    plain = re.sub(r'https?://\S+', ' ', body)
    for rel in sorted(set(re.findall(r'(?<![\w/.-])((?:%s)/[\w./-]*\w)' % '|'.join(BUNDLED), plain))):
        if '.' in rel.rsplit('/', 1)[-1] and not (skill / rel).is_file():
            rep.add('error', 'MISSING_FILE', 'SKILL.md', 'الـ Skill بتقول افتح «%s» والملف مش موجود في الفولدر.' % rel)

    seen, good, total = set(), 0, 0
    for n, line in prose_lines(body, first):
        hits, g, t = scan_line(line, lex)
        good += g
        total += t
        for word, e in hits:
            strong = e.get('strength', 'strong') == 'strong'
            if e['kind'] == 'dialect':
                level, code = ('error' if strong else 'warn'), 'NOT_MASRY'
            elif strong:
                level, code = 'warn', 'FUSHA'
            else:
                continue
            key = (code, norm_word(word))
            if key in seen:
                continue
            seen.add(key)
            alt = masry_alt(e)
            rep.add(level, code, 'SKILL.md:%d' % n,
                    '«%s» %s%s. لو الكلمة مثال مقصود حطها بين « » أو بين backticks.'
                    % (word, ('(%s)' % e['from']) if e.get('from') else 'مش مصري', (' ← ' + alt) if alt else ''))
    if total < 40:
        rep.add('warn', 'NOT_ARABIC', 'SKILL.md', 'جسم الـ Skill فيه %d كلمة عربي بس. المطلوب إن التعليمات تتكتب بالمصري.' % total)
    elif good * 100 < total * 3:
        rep.add('warn', 'NO_MASRY', 'SKILL.md',
                'الجسم عربي بس مفيهوش تراكيب مصرية تقريبًا (%d من %d كلمة). راجع references/masry.md.' % (good, total))


def check_files(skill, fields, rep):
    for p in sorted((skill / 'scripts').glob('*.py')) if (skill / 'scripts').is_dir() else []:
        try:
            compile(p.read_bytes(), str(p), 'exec')
        except SyntaxError as e:
            rep.add('error', 'PY_SYNTAX', 'scripts/%s:%s' % (p.name, e.lineno), 'السكربت فيه غلطة syntax: %s' % e.msg)
        except ValueError as e:
            rep.add('error', 'PY_SYNTAX', 'scripts/%s' % p.name, 'السكربت مش بيتقري: %s' % e)

    yaml_path = skill / 'agents' / 'openai.yaml'
    name = fields.get('name') if fields else None
    if yaml_path.is_file() and isinstance(name, str):
        y = read_text(yaml_path)
        m = re.search(r'^\s*default_prompt:\s*(.+)$', y, re.M)
        if m and ('$' + name) not in m.group(1):
            rep.add('warn', 'OPENAI_YAML', 'agents/openai.yaml', 'default_prompt لازم يذكر $%s عشان Codex يشغّل الـ Skill منه.' % name)
        m = re.search(r'^\s*display_name:\s*["\']?(.+?)["\']?\s*$', y, re.M)
        if m and len(m.group(1)) > 64:
            rep.add('warn', 'OPENAI_YAML', 'agents/openai.yaml', 'display_name أطول من 64 حرف.')

    for p in sorted(skill.rglob('*')):
        if not p.is_file() or any(part in mirror.SKIP_DIRS for part in p.relative_to(skill).parts):
            continue
        rel = p.relative_to(skill).as_posix()
        if p.suffix.lower() in ('.srt', '.vtt', '.sbv'):
            rep.add('warn', 'TRANSCRIPT_INSIDE', rel, 'ملف ترانسكريبت جوه الـ Skill. ده كلام صاحب الفيديو: سيبه برّه الفولدر.')
        elif p.suffix.lower() in ('.txt', '.md') and p.name != 'SOURCE.md' and p.stat().st_size < 2000000:
            if len(TS.findall(read_text(p))) > 60:
                rep.add('warn', 'TRANSCRIPT_INSIDE', rel, 'الملف ده شكله ترانسكريبت كامل (توقيتات كتير). سيبه برّه فولدر الـ Skill.')


RE_MATERIAL = re.compile(r'^\s*[-*]?\s*\**\s*المادة الخام\s*:?\**\s*:?\s*(.+)$', re.M)
RE_SEP = re.compile(r'^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$')


def source_material(text):
    """'summary', 'untimed', 'timed' or None, from the «المادة الخام» line of SOURCE.md."""
    m = RE_MATERIAL.search(text)
    if not m:
        return None
    v = m.group(1)
    if 'ملخص' in v or 'ملخّص' in v:
        return 'summary'
    if 'من غير توقيتات' in v or 'بدون توقيتات' in v:
        return 'untimed'
    if 'ترانسكريبت' in v or 'كابشن' in v or 'ترجمة' in v:
        return 'timed'
    return None


def _cells(line):
    t = line.strip()
    if t.startswith('|'):
        t = t[1:]
    if t.endswith('|'):
        t = t[:-1]
    return [c.strip() for c in re.split(r'(?<!\\)\|', t)]


def source_rows(text):
    """Rows of every table in SOURCE.md that has a «التوقيت» column and a «كلام الفيديو» column.

    Each row: {'line', 'rule', 'time' (text or None), 'quote' (text or None), 'status'}.
    """
    rows, cols = [], None
    for n, line in enumerate(text.split('\n'), 1):
        if not line.strip().startswith('|'):
            cols = None
            continue
        cells = _cells(line)
        if RE_SEP.match(line):
            continue
        t_col = [i for i, c in enumerate(cells) if 'التوقيت' in c]
        q_col = [i for i, c in enumerate(cells) if 'كلام الفيديو' in c]
        if t_col and q_col:
            s_col = [i for i, c in enumerate(cells) if 'الحالة' in c]
            r_col = [i for i, c in enumerate(cells) if 'القاعدة' in c]
            cols = {'time': t_col[0], 'quote': q_col[0], 'status': s_col[0] if s_col else None,
                    'rule': r_col[0] if r_col else None, 'n': len(cells)}
            continue
        if cols is None or len(cells) < max(cols['time'], cols['quote']) + 1:
            continue
        get = lambda k: cells[cols[k]] if cols[k] is not None and cols[k] < len(cells) else ''
        tm = TS.search(get('time').translate(transcript._DIGITS))
        q = get('quote').strip()
        q = re.sub(r'^[«"“\'`]+|[»"”\'`]+$', '', q).strip()
        if q in ('', '-', '—', '–', '...', '…'):
            q = None
        rows.append({'line': n, 'rule': get('rule'), 'time': tm.group(0) if tm else None, 'quote': q, 'status': get('status')})
    return rows


def check_source(skill, rep):
    """Returns (SOURCE.md text or None, material)."""
    src = skill / 'SOURCE.md'
    if not src.is_file():
        rep.add('error', 'NO_SOURCE', 'SOURCE.md',
                'مفيش SOURCE.md: الفيديو إيه، وكل قاعدة جاية من أنهي دقيقة. من غيره محدش يعرف يراجع الـ Skill على الفيديو.')
        return None, None
    text = read_text(src)
    material = source_material(text)
    if not re.search(r'https?://\S+', text):
        rep.add('warn', 'SOURCE_NO_LINK', 'SOURCE.md', 'مفيش لينك للفيديو. لو المصدر ملف ترانسكريبت بس، اكتب اسم الفيديو واسم الملف.')
    if material is None:
        rep.add('warn', 'SOURCE_NO_MATERIAL', 'SOURCE.md',
                'ناقص سطر «المادة الخام» وقيمته: ترانسكريبت بتوقيتات، أو ترانسكريبت من غير توقيتات، أو ملخص. ده اللي بيقول الـ Skill اتبنت على إيه.')
    elif material == 'summary':
        rep.add('info', 'FROM_SUMMARY', 'SOURCE.md',
                'الـ Skill دي مبنية من ملخص مش من كلام الفيديو نفسه، فمفيش اقتباس اتراجع. قول ده للمستخدم بوضوح، وإن النسخة الكاملة محتاجة الترانسكريبت.')
    rows = source_rows(text)
    if material == 'timed' and sum(1 for r in rows if r['time']) < 3:
        rep.add('warn', 'SOURCE_NO_TIMES', 'SOURCE.md',
                'أقل من 3 قواعد قدامها توقيت. كل قاعدة أساسية في الـ Skill يتكتب قدامها الدقيقة اللي اتقالت فيها، في جدول فيه عمود «التوقيت» وعمود «كلام الفيديو».')
    for n, line in enumerate(text.split('\n'), 1):
        for q in re.findall('«([^»]*)»|"([^"\n]*)"|“([^”]*)”', line):
            quote = next((x for x in q if x), '')
            if len(quote.split()) > QUOTE_WORDS_MAX:
                rep.add('warn', 'SOURCE_LONG_QUOTE', 'SOURCE.md:%d' % n,
                        'اقتباس %d كلمة. المصدر بيشاور على الفيديو بجملة قصيرة (%d كلمة بالكتير)، مش بينقل كلامه.'
                        % (len(quote.split()), QUOTE_WORDS_MAX))
    if len(text) > 20000:
        rep.add('warn', 'SOURCE_LONG_QUOTE', 'SOURCE.md', 'SOURCE.md كبير (%d حرف). ده فهرس للمصدر مش نسخة منه.' % len(text))
    return text, material


def longest_shared_run(doc_words, grams, n=COPY_NGRAM):
    """Length in words of the longest stretch of doc_words that also runs, word for word, in the transcript."""
    best = run = 0
    for i in range(len(doc_words) - n + 1):
        if tuple(doc_words[i:i + n]) in grams:
            run += 1
            best = max(best, run + n - 1)
        else:
            run = 0
    return best


def check_trace(skill, source_text, material, tr, rep):
    """Hold SOURCE.md and SKILL.md against the transcript itself."""
    rows = source_rows(source_text) if source_text else []
    if not rows:
        rep.add('warn', 'TRACE_NO_TABLE', 'SOURCE.md',
                'مش لاقي جدول فيه عمود «التوقيت» وعمود «كلام الفيديو»، فمفيش اقتباس أراجعه. استخدم assets/SOURCE.template.md.')
    good = added = 0
    for r in rows:
        where = 'SOURCE.md:%d' % r['line']
        at = transcript.parse_ts(r['time']) if r['time'] else None
        if 'إضافة' in r['status'] or 'اضافة' in r['status']:
            added += 1
            continue
        if at is not None and tr['timed'] and at > tr['duration'] + TIME_SLACK:
            rep.add('error', 'TRACE_TIME', where, 'التوقيت %s بعد آخر الفيديو (%s). التوقيتات تتاخد من ناتج transcript.py بس.'
                    % (r['time'], transcript.fmt_ts(tr['duration'])))
            continue
        if not r['quote']:
            rep.add('warn', 'TRACE_NO_QUOTE', where,
                    'القاعدة دي من غير اقتباس من الفيديو. يا تحط جملة قصيرة من كلام الفيديو بلغته، يا تخلّي حالتها «إضافة» وتقول جاية منين.')
            continue
        got = transcript.locate(tr, r['quote'], at)
        if got['words'] < QUOTE_WORDS_MIN:
            rep.add('warn', 'TRACE_SHORT', where, 'اقتباس من %d كلمة ما يثبتش حاجة. خد من 4 لـ 15 كلمة من كلام الفيديو.' % got['words'])
            continue
        if not got['found']:
            rep.add('error', 'TRACE_QUOTE', where,
                    'الاقتباس «%s» مش موجود في الترانسكريبت (أقرب تطابق %d%%). الاقتباس كلام الفيديو بلغته وبحروفه، مش ترجمة ولا تلخيص ولا من الذاكرة.'
                    % (r['quote'][:60], round(got['score'] * 100)))
        elif not got['near']:
            rep.add('error', 'TRACE_ELSEWHERE', where,
                    'الاقتباس «%s» اتقال عند %s مش عند %s. صحّح التوقيت.' % (r['quote'][:40], transcript.fmt_ts(got['at']), r['time']))
        elif tr['timed'] and at is None:
            rep.add('warn', 'TRACE_NO_TIME', where,
                    'الاقتباس موجود (عند %s) بس القاعدة من غير توقيت. اكتبه.' % transcript.fmt_ts(got['at']))
            good += 1
        else:
            good += 1
    if rows:
        rep.add('info', 'TRACE_OK', 'SOURCE.md', '%d اقتباس اتلاقى في الترانسكريبت في مكانه، و%d قاعدة متعلّم عليها «إضافة» (مش من الفيديو).' % (good, added))
        if good < 3:
            rep.add('warn', 'TRACE_FEW', 'SOURCE.md',
                    'أقل من 3 قواعد ليها اقتباس اتأكد منه. Skill جاية من فيديو لازم أغلب قواعدها يترجع لها في الفيديو.')

    words = [w for w, _ in tr['stream']]
    grams = set(tuple(words[i:i + COPY_NGRAM]) for i in range(len(words) - COPY_NGRAM + 1))
    for name in ('SKILL.md', 'SOURCE.md'):
        p = skill / name
        if not p.is_file() or not grams:
            continue
        run = longest_shared_run(transcript.tokens(read_text(p)), grams)
        if run >= COPY_RUN:
            rep.add('warn', 'COPIED', name,
                    'فيه %d كلمة ورا بعض منقولة من الترانسكريبت بالحرف. الـ Skill تعليمات بكلامك إنت؛ كلام صاحب الفيديو مكانه اقتباس قصير في SOURCE.md.' % run)


def template_lines():
    """Lines of the bundled templates that still hold a [placeholder]."""
    out = set()
    for name in ('SKILL.template.md', 'SOURCE.template.md'):
        p = HERE.parent / 'assets' / name
        if p.is_file():
            for line in read_text(p).split('\n'):
                t = line.strip()
                if '[' in t and ']' in t and len(t) > 8:
                    out.add(t)
    return out


def check_open_items(skill, rep):
    left = template_lines()
    for name in ('SKILL.md', 'SOURCE.md'):
        p = skill / name
        if not p.is_file() or not left:
            continue
        for n, line in enumerate(read_text(p).split('\n'), 1):
            if line.strip() in left:
                rep.add('warn', 'TEMPLATE_LEFT', '%s:%d' % (name, n), 'سطر من القالب لسه ما اتمليش: %s' % line.strip()[:70])
    for name in ('SKILL.md', 'SOURCE.md'):
        p = skill / name
        if not p.is_file():
            continue
        for n, line in enumerate(read_text(p).split('\n'), 1):
            for item in re.findall(r'\[(اتأكد[^\]]*|ناقص[^\]]*)\]', line):
                rep.add('info', 'OPEN_ITEM', '%s:%d' % (name, n), 'لسه مفتوح: [%s]' % item.strip())


def check_mirror(skill, rep):
    other = mirror.sibling(skill)
    if other is None:
        rep.add('info', 'NOT_INSTALLED', '', 'الفولدر مش جوه .claude/skills ولا .agents/skills، فالأداتين مش هيشوفوه من مكانه ده.')
        return
    who = 'Codex' if other.parent.parent.name == '.agents' else 'Claude Code'
    if not other.is_dir():
        rep.add('warn', 'MIRROR_MISSING', str(other), '%s مش هيشوف الـ Skill: مفيش نسخة في %s. شغّل mirror.py على الفولدر.' % (who, other))
        return
    missing, different, extra = mirror.compare(skill, other)
    if missing or different or extra:
        rows = ['ناقص ' + r.as_posix() for r in missing] + ['مختلف ' + r.as_posix() for r in different] + ['زيادة ' + r.as_posix() for r in extra]
        rep.add('error', 'MIRROR_DIFF', str(other), 'نسخة %s مش زي الأصل (%s). شغّل mirror.py على الفولدر.' % (who, '، '.join(rows[:6])))


def check_skill(skill, want_source=True, lexicon=None, transcript_path=None, track=1):
    skill = Path(skill).resolve()
    rep = Report()
    lex = load_lexicon(lexicon)
    md = skill / 'SKILL.md'
    names = [p.name for p in skill.iterdir()] if skill.is_dir() else []
    if 'SKILL.md' not in names:
        wrong = [n for n in names if n.lower() == 'skill.md']
        rep.add('error', 'NO_SKILL_MD', str(skill),
                ('الملف اسمه «%s». لازم SKILL.md بالحروف الكبيرة بالظبط؛ Codex ما بيشوفش غير كده.' % wrong[0]) if wrong
                else 'مفيش SKILL.md في الفولدر.')
        return rep
    if md.is_symlink():
        rep.add('error', 'SKILL_MD_SYMLINK', 'SKILL.md', 'SKILL.md نفسه symlink. Codex بيتجاهله؛ لازم يبقى ملف حقيقي.')
    fields, body, first = check_header(skill, read_text(md), rep)
    if fields is not None:
        check_body(skill, body, first, rep, lex)
    check_files(skill, fields, rep)
    source_text = material = None
    if want_source:
        source_text, material = check_source(skill, rep)
    if transcript_path:
        check_trace(skill, source_text, material, transcript.load(transcript_path, track), rep)
    elif want_source and source_text is not None and material != 'summary':
        rep.add('info', 'TRACE_SKIPPED', 'SOURCE.md',
                'الاقتباسات ما اتراجعتش على كلام الفيديو. شغّل الفحص ومعاه --transcript ومسار ملف الترانسكريبت.')
    check_open_items(skill, rep)
    check_mirror(skill, rep)
    return rep


def print_report(rep, skill, stream=None):
    stream = stream or sys.stdout
    order = {'error': 0, 'warn': 1, 'info': 2}
    for i in sorted(rep.issues, key=lambda x: order[x['level']]):
        where = (' ' + i['where']) if i['where'] else ''
        print('[%s] %s%s: %s' % (LEVELS[i['level']], i['code'], where, i['msg']), file=stream)
    e, w = rep.count('error'), rep.count('warn')
    if e:
        print('❌ %s: %d خطأ، %d تنبيه. صلّح الأخطاء وافحص تاني.' % (skill.name, e, w), file=stream)
    elif w:
        print('✅ %s عدّت من غير أخطاء، وفيه %d تنبيه: كل واحد يا يتصلّح يا تقول للمستخدم سايبه ليه.' % (skill.name, w), file=stream)
    else:
        print('✅ %s عدّت الفحص: 0 أخطاء، 0 تنبيهات.' % skill.name, file=stream)


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(prog='skillcheck.py', description=__doc__.split('\n')[0])
    ap.add_argument('skill', help='the skill folder (the one that holds SKILL.md)')
    ap.add_argument('--strict', action='store_true', help='warnings fail too')
    ap.add_argument('--json', action='store_true', help='print the issues as JSON')
    ap.add_argument('--no-source', action='store_true', help='do not require SOURCE.md (a skill that did not come from a video)')
    ap.add_argument('--transcript', metavar='FILE', help='the raw transcript: every quotation in SOURCE.md is looked up in it')
    ap.add_argument('--track', type=int, default=1, help='which track of the transcript file (default 1)')
    ap.add_argument('--lexicon', help='another lexicon.json')
    args = ap.parse_args(argv)

    skill = Path(args.skill).expanduser()
    if not skill.is_dir():
        print('❌ %s مش فولدر.' % skill, file=sys.stderr)
        return 2
    try:
        rep = check_skill(skill, want_source=not args.no_source, lexicon=args.lexicon,
                          transcript_path=args.transcript, track=args.track)
    except ValueError as e:
        print('❌ %s' % e, file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps({'skill': skill.resolve().name, 'errors': rep.count('error'), 'warnings': rep.count('warn'),
                          'issues': rep.issues}, ensure_ascii=False, indent=1))
    else:
        print_report(rep, skill.resolve())
    if rep.count('error') or (args.strict and rep.count('warn')):
        return 1
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except BrokenPipeError:
        sys.exit(0)
