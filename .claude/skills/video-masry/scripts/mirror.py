#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ينسخ الـ skill لفولدر الأداة التانية، عشان نسخة واحدة تخدم Claude Code و Codex.

  python3 scripts/mirror.py            ينسخ للفولدر الأخ (.claude/skills <-> .agents/skills)
  python3 scripts/mirror.py --check    يرجّع 1 لو النسخة ناقصة أو مختلفة، من غير ما يغيّر حاجة
  python3 scripts/mirror.py --to DIR   ينسخ لـ DIR/video-masry

Claude Code reads <project or home>/.claude/skills/<name>/ and Codex reads <project or home>/.agents/skills/<name>/.
Real copies are used instead of a symlink because a git symlink is checked out as a text file on Windows.
Standard library only. Python 3.8+.
"""
import argparse
import filecmp
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
PAIRS = {'.claude': '.agents', '.agents': '.claude'}
SKIP_DIRS = set(['evals', '__pycache__', 'node_modules', '.git'])      # evals: test inputs, kept in one place only
SKIP_FILES = set(['.DS_Store', 'Thumbs.db'])


def sibling(skill=SKILL):
    """Where the other agent looks for this skill, or None when this copy is not in a skills folder."""
    skills_dir, agent_dir = skill.parent, skill.parent.parent
    if skills_dir.name != 'skills' or agent_dir.name not in PAIRS:
        return None
    return agent_dir.parent / PAIRS[agent_dir.name] / 'skills' / skill.name


def files(root):
    out = []
    root = Path(root)
    if not root.is_dir():
        return out
    for p in sorted(root.rglob('*')):
        rel = p.relative_to(root)
        if any(part in SKIP_DIRS for part in rel.parts[:-1]) or rel.parts[0] in SKIP_DIRS:
            continue
        if p.is_file() and p.name not in SKIP_FILES and p.suffix != '.pyc':
            out.append(rel)
    return out


def compare(src, dst):
    """(missing, different, extra) as lists of relative paths."""
    a, b = files(src), set(files(dst))
    missing = [r for r in a if r not in b]
    different = [r for r in a if r in b and not filecmp.cmp(str(Path(src) / r), str(Path(dst) / r), shallow=False)]
    extra = sorted(b - set(a))
    return missing, different, extra


def sync(src, dst):
    """Make dst hold exactly the skill's files. Returns (copied, removed)."""
    src, dst = Path(src), Path(dst)
    missing, different, extra = compare(src, dst)
    for rel in missing + different:
        (dst / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(str(src / rel), str(dst / rel))
    for rel in extra:
        (dst / rel).unlink()
    return missing + different, extra


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(prog='mirror.py', description=__doc__.split('\n')[0])
    ap.add_argument('--check', action='store_true', help='compare only; exit 1 on any difference')
    ap.add_argument('--to', help='a skills folder to copy into (the skill goes in DIR/%s)' % SKILL.name)
    args = ap.parse_args(argv)

    dst = (Path(args.to).expanduser() / SKILL.name) if args.to else sibling()
    if dst is None:
        print('❌ النسخة دي مش جوه .claude/skills ولا .agents/skills، فمش عارف أنسخ فين. استخدم --to مع فولدر الـ skills.', file=sys.stderr)
        return 2
    if dst.exists() and dst.resolve() == SKILL.resolve():
        print('✅ %s هو نفس الفولدر (symlink). مفيش حاجة تتنسخ.' % dst)
        return 0
    if SKILL.resolve() in dst.resolve().parents or dst.resolve() in SKILL.resolve().parents:
        print('❌ الفولدرين جوه بعض: %s' % dst, file=sys.stderr)
        return 2

    if args.check:
        missing, different, extra = compare(SKILL, dst)
        if not (missing or different or extra):
            print('✅ النسختين زي بعض: %s' % dst)
            return 0
        for label, rows in (('ناقص', missing), ('مختلف', different), ('زيادة', extra)):
            for rel in rows:
                print('[%s] %s' % (label, rel.as_posix()))
        print('❌ النسخة في %s مش زي الأصل. شغّل: python3 scripts/mirror.py' % dst)
        return 1

    copied, removed = sync(SKILL, dst)
    print('✅ %s: اتنسخ %d ملف، اتشال %d.' % (dst, len(copied), len(removed)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
