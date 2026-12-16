#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ينسخ فولدر Skill لفولدر الأداة التانية، عشان نسخة واحدة تخدم Claude Code و Codex.

  python3 scripts/mirror.py SKILL_DIR            ينسخ للفولدر الأخ (.claude/skills <-> .agents/skills)
  python3 scripts/mirror.py SKILL_DIR --check    يرجّع 1 لو النسخة ناقصة أو مختلفة، من غير ما يغيّر حاجة
  python3 scripts/mirror.py SKILL_DIR --to DIR   ينسخ لـ DIR/<اسم الـ skill>
  python3 scripts/mirror.py SKILL_DIR --force    يكتب فوق فولدر بنفس الاسم حتى لو مش معمول بالسكربت ده
  python3 scripts/mirror.py                      من غير SKILL_DIR: الـ skill اللي السكربت ده جواها

بيرجّع: 0 تمام · 1 (مع --check) النسخة مختلفة · 2 مدخل غلط · 3 فيه فولدر بنفس الاسم مش بتاعه، ومحتاج قرار.
النسخة بيتحط فيها ملف صغير اسمه .mirror-of بيقول هي نسخة من إيه؛ بيه السكربت يعرف إن الفولدر بتاعه فيكتب فوقه ويشيل الزيادة.

Claude Code reads <project or home>/.claude/skills/<name>/ and Codex reads <project or home>/.agents/skills/<name>/.
Real copies are used instead of a symlink because a git symlink is checked out as a text file on Windows.
Standard library only. Python 3.8+.
"""
import argparse
import filecmp
import os
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
PAIRS = {'.claude': '.agents', '.agents': '.claude'}
SKIP_DIRS = set(['evals', '__pycache__', 'node_modules', '.git'])      # evals: test inputs, kept in one place only
MARK = '.mirror-of'                                                     # written into every copy this script makes
SKIP_FILES = set(['.DS_Store', 'Thumbs.db', MARK])


def sibling(skill=SKILL):
    """Where the other agent looks for this skill, or None when this copy is not in a skills folder."""
    skill = Path(skill)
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


def is_ours(src, dst):
    """May dst be overwritten without asking? Yes when it is missing, empty, an earlier copy made by this
    script (it carries the marker), or holds nothing that differs from the skill. A folder that fails all four
    may be someone's other skill with the same name: syncing would replace its files and delete the rest."""
    dst = Path(dst)
    if not dst.exists() or not files(dst) or (dst / MARK).is_file():
        return True
    _missing, different, extra = compare(src, dst)
    return not (different or extra)


def sync(src, dst):
    """Make dst hold exactly the skill's files. Returns (copied, removed)."""
    src, dst = Path(src), Path(dst)
    missing, different, extra = compare(src, dst)
    for rel in missing + different:
        (dst / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(str(src / rel), str(dst / rel))
    for rel in extra:
        (dst / rel).unlink()
    dst.mkdir(parents=True, exist_ok=True)
    try:
        origin = Path(os.path.relpath(str(src), str(dst))).as_posix()
    except ValueError:                                                  # another drive on Windows
        origin = str(src)
    (dst / MARK).write_text('نسخة معمولة بـ mirror.py من: %s\nعدّل الأصل وشغّل mirror.py تاني؛ اللي يتعدّل هنا بيتكتب فوقه.\n' % origin,
                            encoding='utf-8')
    return missing + different, extra


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(prog='mirror.py', description=__doc__.split('\n')[0])
    ap.add_argument('skill', nargs='?', help='the skill folder to copy (default: the skill this script lives in)')
    ap.add_argument('--check', action='store_true', help='compare only; exit 1 on any difference')
    ap.add_argument('--to', help='a skills folder to copy into (the skill goes in DIR/<skill name>)')
    ap.add_argument('--force', action='store_true', help='overwrite a same-named folder that this script did not create')
    args = ap.parse_args(argv)

    skill = Path(args.skill).expanduser().resolve() if args.skill else SKILL
    if not (skill / 'SKILL.md').is_file():
        print('❌ %s مش فولدر skill: مفيش فيه SKILL.md.' % skill, file=sys.stderr)
        return 2
    dst = (Path(args.to).expanduser() / skill.name) if args.to else sibling(skill)
    if dst is None:
        print('❌ %s مش جوه .claude/skills ولا .agents/skills، فمش عارف أنسخ فين. استخدم --to مع فولدر الـ skills.' % skill,
              file=sys.stderr)
        return 2
    if dst.exists() and dst.resolve() == skill.resolve():
        print('✅ %s هو نفس الفولدر (symlink). مفيش حاجة تتنسخ.' % dst)
        return 0
    if skill.resolve() in dst.resolve().parents or dst.resolve() in skill.resolve().parents:
        print('❌ الفولدرين جوه بعض: %s' % dst, file=sys.stderr)
        return 2

    if args.check:
        missing, different, extra = compare(skill, dst)
        if not (missing or different or extra):
            print('✅ النسختين زي بعض: %s' % dst)
            return 0
        for label, rows in (('ناقص', missing), ('مختلف', different), ('زيادة', extra)):
            for rel in rows:
                print('[%s] %s' % (label, rel.as_posix()))
        print('❌ النسخة في %s مش زي الأصل. شغّل mirror.py من غير --check.' % dst)
        return 1

    src_is_copy = (skill / MARK).is_file() and not args.to
    if src_is_copy and not args.force:
        print('❌ %s نفسه نسخة مش الأصل (فيه ملف %s). عدّل الأصل في %s وشغّل mirror.py عليه، وإلا تعديلاته هتتكتب فوقها.' % (skill, MARK, dst),
              file=sys.stderr)
        print('   لو قصدك تخلّي الفولدر ده هو الأصل من دلوقتي، شغّل تاني بـ --force.', file=sys.stderr)
        return 3
    if not args.force and not is_ours(skill, dst):
        _missing, different, extra = compare(skill, dst)
        print('❌ فيه فولدر بنفس الاسم في %s ومش معمول بالسكربت ده: %d ملف فيه هيتكتب فوقه و%d هيتمسح.' % (dst, len(different), len(extra)),
              file=sys.stderr)
        for label, rows in (('هيتكتب فوقه', different), ('هيتمسح', extra)):
            for rel in rows[:8]:
                print('   [%s] %s' % (label, rel.as_posix()), file=sys.stderr)
        print('   لو ده نسخة قديمة من نفس الـ Skill شغّل تاني بـ --force. لو Skill تانية بنفس الاسم، اسأل صاحبها أو غيّر اسم الجديدة.',
              file=sys.stderr)
        return 3

    copied, removed = sync(skill, dst)
    if src_is_copy:
        (skill / MARK).unlink()                                         # forced: this folder is the original from now on
    print('✅ %s: اتنسخ %d ملف، اتشال %d.' % (dst, len(copied), len(removed)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
