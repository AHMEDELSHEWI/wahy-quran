# -*- coding: utf-8 -*-
"""Tests for the three scripts of video-to-skill. Run from the skill folder:

    python3 -m unittest discover -s tests -v

Standard library only. Every test builds its own skill in a temporary folder.
"""
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
SKILL = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SKILL / 'scripts'))

import mirror  # noqa: E402
import skillcheck  # noqa: E402
import transcript  # noqa: E402

DESC = ('Sales price objection replies prepared before a call, in Egyptian Arabic. Use when the user wants help '
        'answering a customer who says the price is too high. Not for writing ad copy.')

BODY = '''
# تحضير رد على اعتراض العميل

شغلتك هنا إنك تساعد البايع يحضّر رده قبل ما يكلّم العميل. اسأل الأول عن المنتج والسعر، عشان الرد كله بيتبني عليهم.
وبعدين اكتب تلات أسئلة يسألهم للعميل، وكل سؤال معاه السبب. لو العميل قال إن السعر غالي، ما تردّش بخصم على طول:
اسأل هو بيقارن بإيه. ما تكتبش وعد المنتج مش بيعمله، ولو مش عارف معلومة قول إنك مش عارف.

## الخطوات

1. **اسأل.** المنتج إيه، وسعره كام، والعميل قال إيه بالظبط.
2. **اكتب.** تلات أسئلة بكلام البايع نفسه، مش كلام محفوظ.
3. **راجع.** الرد فيه حاجة العميل ما قالهاش؟ لو آه شيلها.
'''

SOURCE = '''# المصدر

- **الفيديو:** Handling price objections — https://example.com/watch?v=abc
- **القناة:** Example Channel
- **المدة:** 02:00 · **لغة الكلام:** إنجليزي
- **المادة الخام:** ترانسكريبت بتوقيتات

## القواعد ومكانها في الفيديو

| # | القاعدة في الـ Skill | التوقيت | كلام الفيديو | الحالة |
|---|---|---|---|---|
| 1 | اسأل عن المنتج والسعر الأول | 00:10 | «always ask about the product and the price first» | من الفيديو |
| 2 | ما تردّش بخصم على طول | 00:40 | «never answer a price objection with a discount» | من الفيديو |
| 3 | اسأل بيقارن بإيه | 01:10 | «ask what they are comparing you to» | اتأكدت: كتاب البيع |
| 4 | ما تكتبش وعد المنتج مش بيعمله | — | — | إضافة: أمانة مع العميل |
'''

SRT = '''1
00:00:00,000 --> 00:00:09,000
Welcome back. Today we talk about price objections.

2
00:00:10,000 --> 00:00:19,000
Before anything, always ask about the product and the price first.

3
00:00:20,000 --> 00:00:39,000
Most sellers panic when a customer says it is too expensive.

4
00:00:40,000 --> 00:00:59,000
Rule two: never answer a price objection with a discount.

5
00:01:00,000 --> 00:01:09,000
A discount tells the customer your first price was a lie.

6
00:01:10,000 --> 00:01:29,000
Instead, ask what they are comparing you to.

7
00:01:30,000 --> 00:02:00,000
That one question changes the whole conversation. See you next week.
'''


def header(name='reply-prep', desc=DESC, extra=''):
    return '---\nname: %s\ndescription: "%s"\n%smetadata:\n  version: "1.0.0"\n---\n' % (name, desc, extra)


class Case(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix='v2s-test-'))
        self.addCleanup(shutil.rmtree, str(self.tmp), True)

    def make(self, name='reply-prep', head=None, body=BODY, source=SOURCE, installed=True, mirrored=True):
        d = (self.tmp / 'proj' / '.claude' / 'skills' / name) if installed else (self.tmp / 'loose' / name)
        d.mkdir(parents=True)
        (d / 'SKILL.md').write_text((header(name) if head is None else head) + body, encoding='utf-8')
        if source is not None:
            (d / 'SOURCE.md').write_text(source, encoding='utf-8')
        if installed and mirrored:
            mirror.sync(d, mirror.sibling(d))
        return d

    def srt(self, text=SRT, name='captions.srt'):
        p = self.tmp / 'video-sources' / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding='utf-8')
        return p

    def check(self, d, **kw):
        return skillcheck.check_skill(d, **kw)

    def codes(self, rep, level=None):
        return [i['code'] for i in rep.issues if level is None or i['level'] == level]

    def run_main(self, module, argv):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            rc = module.main(argv)
        return rc, out.getvalue(), err.getvalue()


class Header(Case):
    def test_a_well_formed_skill_has_no_errors_and_no_warnings(self):
        rep = self.check(self.make(), transcript_path=str(self.srt()))
        self.assertEqual(self.codes(rep, 'error'), [])
        self.assertEqual(self.codes(rep, 'warn'), [])
        self.assertIn('TRACE_OK', self.codes(rep, 'info'))

    def test_missing_and_wrongly_cased_skill_md(self):
        d = self.make()
        (d / 'SKILL.md').rename(d / 'notes.md')
        self.assertEqual(self.codes(self.check(d), 'error'), ['NO_SKILL_MD'])
        (d / 'notes.md').rename(d / 'skill.md')
        rep = self.check(d)
        self.assertEqual(self.codes(rep, 'error'), ['NO_SKILL_MD'])
        self.assertIn('skill.md', rep.issues[0]['msg'])

    def test_file_must_open_with_three_dashes(self):
        for head in ('﻿' + header(), 'intro line\n' + header(), '---\nname: reply-prep\ndescription: "x"\n', '---\n---\n'):
            rep = self.check(self.make(name='reply-prep', head=head))
            self.assertIn('NO_FRONTMATTER', self.codes(rep, 'error'), repr(head[:20]))
            shutil.rmtree(str(self.tmp / 'proj'))

    def test_keys_outside_the_standard(self):
        rep = self.check(self.make(head=header(extra='version: 1\nargument-hint: "[url]"\n')))
        self.assertEqual(self.codes(rep, 'error').count('UNKNOWN_KEY'), 2)
        shutil.rmtree(str(self.tmp / 'proj'))
        rep = self.check(self.make(head=header(extra='compatibility: "Python 3"\n')))
        self.assertEqual(self.codes(rep, 'error'), [])
        self.assertIn('KEY_NOT_PORTABLE', self.codes(rep, 'warn'))

    def test_name_rules(self):
        for bad in ('Reply-Prep', 'reply_prep', 'reply--prep', '-reply', 'reply-', 'رد-العميل', 'a' * 65):
            d = self.make(name='reply-prep', head=header(name=bad))
            self.assertIn('NAME_BAD', self.codes(self.check(d), 'error'), bad)
            shutil.rmtree(str(self.tmp / 'proj'))
        d = self.make(name='reply-prep', head=header(name='other-name'))
        self.assertIn('NAME_NOT_FOLDER', self.codes(self.check(d), 'error'))
        shutil.rmtree(str(self.tmp / 'proj'))
        d = self.make(head='---\ndescription: "%s"\n---\n' % DESC)
        self.assertIn('NAME_MISSING', self.codes(self.check(d), 'error'))

    def test_description_rules(self):
        cases = [
            ('---\nname: reply-prep\n---\n', 'DESC_MISSING', 'error'),
            (header(desc='x' * 1025), 'DESC_TOO_LONG', 'error'),
            (header(desc=DESC + ' Uses <b>tags</b>.'), 'DESC_ANGLE', 'error'),
            (header(desc=DESC + ' [TODO: finish]'), 'DESC_TODO', 'error'),
            (header(desc='Sales replies.'), 'DESC_SHORT', 'warn'),
            (header(desc='Use this skill to prepare a reply to a customer who says the price is too high, before the call.'), 'DESC_START', 'warn'),
        ]
        for head, code, level in cases:
            rep = self.check(self.make(head=head))
            self.assertIn(code, self.codes(rep, level), code)
            shutil.rmtree(str(self.tmp / 'proj'))
        rep = self.check(self.make(head=header(desc='x' * 1024)))
        self.assertNotIn('DESC_TOO_LONG', self.codes(rep))

    def test_unquoted_colon_space_is_broken_yaml(self):
        head = '---\nname: reply-prep\ndescription: Use this when: the price is high\n---\n'
        self.assertIn('BAD_YAML', self.codes(self.check(self.make(head=head)), 'error'))

    def test_block_scalar_and_single_quotes_are_read(self):
        head = "---\nname: reply-prep\ndescription: >\n  Sales price objection replies,\n  prepared before a call: quickly.\nlicense: 'MIT'\n---\n"
        fields, problems = skillcheck.parse_header(head.split('\n')[1:-2])
        self.assertEqual(problems, [])
        self.assertEqual(fields['description'], 'Sales price objection replies, prepared before a call: quickly.')
        self.assertEqual(fields['license'], 'MIT')

    def test_metadata_must_be_a_map(self):
        rep = self.check(self.make(head='---\nname: reply-prep\ndescription: "%s"\nmetadata: "1.0"\n---\n' % DESC))
        self.assertIn('META_BAD', self.codes(rep, 'error'))

    def test_symlinked_skill_md_is_rejected(self):
        d = self.make()
        real = d / 'real.md'
        (d / 'SKILL.md').rename(real)
        try:
            os.symlink(str(real), str(d / 'SKILL.md'))
        except (OSError, NotImplementedError, AttributeError):
            self.skipTest('no symlinks here')
        self.assertIn('SKILL_MD_SYMLINK', self.codes(self.check(d), 'error'))

    def test_header_reader_agrees_with_pyyaml(self):
        try:
            import yaml
        except ImportError:
            self.skipTest('PyYAML not installed')
        heads = [
            header(),
            "---\nname: a-b\ndescription: >-\n  one\n  two\nlicense: 'It''s free'\nmetadata:\n  version: \"2.0.0\"\n  source: \"https://example.com/x\"\n---\n",
            '---\nname: a-b\ndescription: "quoted: with colon and \\"quotes\\""\nallowed-tools: Read Grep\n---\n',
        ]
        for head in heads:
            inner = head.split('\n')[1:-2]
            fields, problems = skillcheck.parse_header(inner)
            self.assertEqual(problems, [])
            self.assertEqual(fields, yaml.safe_load('\n'.join(inner)))


class Body(Case):
    def test_empty_body(self):
        self.assertIn('BODY_EMPTY', self.codes(self.check(self.make(body='\n\n')), 'error'))

    def test_what_claude_code_replaces_is_an_error(self):
        for line in ('شغّل الأمر على $ARGUMENTS', 'السعر $500 بس', 'أول كلمة هي $0', 'المسار ${CLAUDE_SKILL_DIR}/scripts/x.py', 'خد $ARGUMENTS[1]'):
            rep = self.check(self.make(body=BODY + '\n' + line + '\n'))
            self.assertIn('BODY_DOLLAR', self.codes(rep, 'error'), line)
            shutil.rmtree(str(self.tmp / 'proj'))

    def test_other_dollar_signs_are_left_alone(self):
        body = BODY + '\nفي Codex اكتب `$reply-prep`، والمتغير `$HOME` و`${HOME}` و`$ARGUMENTSX` عادي، والسعر 500 دولار.\n'
        self.assertNotIn('BODY_DOLLAR', self.codes(self.check(self.make(body=body))))

    def test_shell_injection_marks(self):
        for extra in ('النتيجة: !`ls -la`', '!`date`', '```!\nls\n```'):
            rep = self.check(self.make(body=BODY + '\n' + extra + '\n'))
            self.assertIn('BODY_SHELL', self.codes(rep, 'error'), extra)
            shutil.rmtree(str(self.tmp / 'proj'))
        rep = self.check(self.make(body=BODY + '\nKEY=!`date` وكلمة مهم! بعدها `code`\n'))
        self.assertNotIn('BODY_SHELL', self.codes(rep))

    def test_named_files_must_exist(self):
        d = self.make(body=BODY + '\nشغّل `python3 scripts/prep.py` واقرا references/guide.md، وشوف https://example.com/scripts/remote.py\n')
        rep = self.check(d)
        self.assertEqual(sorted(i['msg'].split('«')[1].split('»')[0] for i in rep.issues if i['code'] == 'MISSING_FILE'),
                         ['references/guide.md', 'scripts/prep.py'])
        (d / 'scripts').mkdir()
        (d / 'scripts' / 'prep.py').write_text('print(1)\n', encoding='utf-8')
        (d / 'references').mkdir()
        (d / 'references' / 'guide.md').write_text('x\n', encoding='utf-8')
        self.assertNotIn('MISSING_FILE', self.codes(self.check(d)))

    def test_machine_paths_are_flagged(self):
        rep = self.check(self.make(body=BODY + '\nالملف في /home/ahmed/skills/x.py\n'))
        self.assertIn('ABS_PATH', self.codes(rep, 'warn'))

    def test_words_from_other_dialects_and_formal_arabic(self):
        rep = self.check(self.make(body=BODY + '\nاسأل العميل ليش رفض، وقوله وين المشكلة.\n'))
        self.assertEqual(self.codes(rep, 'error').count('NOT_MASRY'), 2)
        shutil.rmtree(str(self.tmp / 'proj'))
        rep = self.check(self.make(body=BODY + '\nيجب أن تسأل العميل، وسوف يرد.\n'))
        self.assertEqual(self.codes(rep, 'error'), [])
        self.assertGreaterEqual(self.codes(rep, 'warn').count('FUSHA'), 2)

    def test_quoted_examples_code_and_comments_are_not_scanned(self):
        body = BODY + '\nبلاش «ليش» ولا `وين`.\n\n```\nليش وين شلون\n```\n<!-- ليش -->\n\nالعميل قال: "ليش السعر عالي؟"\n'
        rep = self.check(self.make(body=body))
        self.assertNotIn('NOT_MASRY', self.codes(rep))

    def test_body_that_is_not_egyptian_at_all(self):
        rep = self.check(self.make(body='\n# Reply prep\n\nAsk about the product first, then write three questions.\n'))
        self.assertIn('NOT_ARABIC', self.codes(rep, 'warn'))
        shutil.rmtree(str(self.tmp / 'proj'))
        msa = '\n# إعداد الرد\n\n' + ' '.join(['يقوم المساعد بإعداد رد مناسب للعميل قبل المكالمة ثم يعرض النتيجة النهائية بوضوح تام'] * 5) + '\n'
        self.assertIn('NO_MASRY', self.codes(self.check(self.make(body=msa)), 'warn'))

    def test_size_limits_are_warnings(self):
        rep = self.check(self.make(body=BODY + '\n'.join('- سطر %d' % i for i in range(520)) + '\n'))
        self.assertIn('BODY_LONG', self.codes(rep, 'warn'))
        shutil.rmtree(str(self.tmp / 'proj'))
        rep = self.check(self.make(body=BODY + ('كلام كتير مش لازم يتكتب هنا خالص. ' * 400) + '\n'))
        self.assertIn('BODY_BIG', self.codes(rep, 'warn'))


class Files(Case):
    def test_script_with_a_syntax_error(self):
        d = self.make()
        (d / 'scripts').mkdir()
        (d / 'scripts' / 'bad.py').write_text('def broken(:\n    pass\n', encoding='utf-8')
        self.assertIn('PY_SYNTAX', self.codes(self.check(d), 'error'))

    def test_codex_default_prompt_must_name_the_skill(self):
        d = self.make()
        (d / 'agents').mkdir()
        y = d / 'agents' / 'openai.yaml'
        y.write_text('interface:\n  display_name: "رد"\n  default_prompt: "جهّز الرد"\n', encoding='utf-8')
        self.assertIn('OPENAI_YAML', self.codes(self.check(d), 'warn'))
        y.write_text('interface:\n  display_name: "رد"\n  default_prompt: "استخدم $reply-prep وجهّز الرد"\n', encoding='utf-8')
        self.assertNotIn('OPENAI_YAML', self.codes(self.check(d)))

    def test_a_transcript_inside_the_skill_is_flagged(self):
        d = self.make()
        (d / 'captions.srt').write_text(SRT, encoding='utf-8')
        (d / 'references').mkdir()
        (d / 'references' / 'talk.md').write_text('\n'.join('%02d:%02d some words' % (i // 60, i % 60) for i in range(0, 700, 10)), encoding='utf-8')
        rep = self.check(d)
        self.assertEqual(sorted(i['where'] for i in rep.issues if i['code'] == 'TRANSCRIPT_INSIDE'), ['captions.srt', 'references/talk.md'])


class Source(Case):
    def test_source_file_is_required_unless_told_otherwise(self):
        d = self.make(source=None)
        self.assertIn('NO_SOURCE', self.codes(self.check(d), 'error'))
        self.assertNotIn('NO_SOURCE', self.codes(self.check(d, want_source=False)))

    def test_link_material_and_times(self):
        d = self.make(source=SOURCE.replace('https://example.com/watch?v=abc', 'من غير لينك'))
        self.assertIn('SOURCE_NO_LINK', self.codes(self.check(d), 'warn'))
        shutil.rmtree(str(self.tmp / 'proj'))
        d = self.make(source=SOURCE.replace('- **المادة الخام:** ترانسكريبت بتوقيتات\n', ''))
        self.assertIn('SOURCE_NO_MATERIAL', self.codes(self.check(d), 'warn'))
        shutil.rmtree(str(self.tmp / 'proj'))
        few = '\n'.join(l for l in SOURCE.split('\n') if not l.startswith('| 2 ') and not l.startswith('| 3 '))
        self.assertIn('SOURCE_NO_TIMES', self.codes(self.check(self.make(source=few)), 'warn'))

    def test_material_line_values(self):
        self.assertEqual(skillcheck.source_material('- **المادة الخام:** ترانسكريبت بتوقيتات'), 'timed')
        self.assertEqual(skillcheck.source_material('- **المادة الخام:** ترانسكريبت من غير توقيتات'), 'untimed')
        self.assertEqual(skillcheck.source_material('المادة الخام: ملخص من أداة تلخيص'), 'summary')
        self.assertIsNone(skillcheck.source_material('- **المادة الخام:** حاجة تانية'))
        self.assertIsNone(skillcheck.source_material('<!-- «المادة الخام» واحدة من تلاتة: ملخص -->'))

    def test_a_skill_built_from_a_summary_says_so(self):
        text = SOURCE.replace('ترانسكريبت بتوقيتات', 'ملخص').replace('| 1 ', '| 1x ').split('| 2 ')[0]
        rep = self.check(self.make(source=text))
        self.assertIn('FROM_SUMMARY', self.codes(rep, 'info'))
        self.assertNotIn('SOURCE_NO_TIMES', self.codes(rep))
        self.assertNotIn('TRACE_SKIPPED', self.codes(rep))

    def test_without_a_transcript_the_quotes_are_reported_unchecked(self):
        self.assertIn('TRACE_SKIPPED', self.codes(self.check(self.make()), 'info'))

    def test_long_quotation(self):
        long_q = ' '.join(['word'] * 26)
        rep = self.check(self.make(source=SOURCE + '\nقال: «%s»\n' % long_q))
        self.assertIn('SOURCE_LONG_QUOTE', self.codes(rep, 'warn'))

    def test_template_lines_left_in_place(self):
        tpl = (SKILL / 'assets' / 'SOURCE.template.md').read_text(encoding='utf-8')
        rep = self.check(self.make(source=tpl))
        self.assertGreaterEqual(self.codes(rep, 'warn').count('TEMPLATE_LEFT'), 4)

    def test_open_items_are_listed(self):
        rep = self.check(self.make(body=BODY + '\nالسعر [اتأكد من السعر الحالي] واللينك [ناقص: لينك الكتالوج].\n'))
        self.assertEqual(self.codes(rep, 'info').count('OPEN_ITEM'), 2)


class Trace(Case):
    def trace(self, source, srt_text=SRT, body=BODY):
        return self.check(self.make(source=source, body=body), transcript_path=str(self.srt(srt_text)))

    def test_quotes_found_at_their_times(self):
        rep = self.trace(SOURCE)
        self.assertEqual(self.codes(rep, 'error'), [])
        ok = [i for i in rep.issues if i['code'] == 'TRACE_OK'][0]['msg']
        self.assertTrue(ok.startswith('3 اقتباس'), ok)
        self.assertIn('1 قاعدة', ok)

    def test_wrong_time_names_the_right_one(self):
        rep = self.trace(SOURCE.replace('| 00:10 |', '| 01:40 |'))
        hit = [i for i in rep.issues if i['code'] == 'TRACE_ELSEWHERE']
        self.assertEqual(len(hit), 1)
        self.assertIn('00:10', hit[0]['msg'])

    def test_invented_quote(self):
        rep = self.trace(SOURCE.replace('never answer a price objection with a discount', 'offer a payment plan before the customer asks for one'))
        self.assertIn('TRACE_QUOTE', self.codes(rep, 'error'))

    def test_time_after_the_end_of_the_video(self):
        rep = self.trace(SOURCE.replace('| 01:10 |', '| 07:30 |'))
        self.assertIn('TRACE_TIME', self.codes(rep, 'error'))

    def test_rule_without_a_quote_must_be_marked_as_an_addition(self):
        rep = self.trace(SOURCE.replace('إضافة: أمانة مع العميل', 'من الفيديو'))
        self.assertIn('TRACE_NO_QUOTE', self.codes(rep, 'warn'))

    def test_two_word_quote_proves_nothing(self):
        rep = self.trace(SOURCE.replace('ask what they are comparing you to', 'ask what'))
        self.assertIn('TRACE_SHORT', self.codes(rep, 'warn'))

    def test_small_differences_in_spelling_still_match(self):
        rep = self.trace(SOURCE.replace('always ask about the product and the price first', 'Always ask about the product, and the price, FIRST!')
                               .replace('never answer a price objection with a discount', 'never answer the price objection with a discount'))
        self.assertEqual(self.codes(rep, 'error'), [])

    def test_translated_quote_is_not_a_quote(self):
        rep = self.trace(SOURCE.replace('ask what they are comparing you to', 'اسأل العميل هو بيقارنك بمين'))
        self.assertIn('TRACE_QUOTE', self.codes(rep, 'error'))

    def test_arabic_quote_matches_despite_diacritics(self):
        srt = SRT.replace('Instead, ask what they are comparing you to.', 'وَلَقَدْ يَسَّرْنَا ٱلْقُرْءَانَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ')
        src = SOURCE.replace('ask what they are comparing you to', 'ولقد يسرنا القرآن للذكر فهل من مدكر')
        self.assertEqual(self.codes(self.trace(src, srt), 'error'), [])

    def test_untimed_transcript(self):
        plain = 'Always ask about the product and the price first. Never answer a price objection with a discount. Ask what they are comparing you to.'
        src = SOURCE.replace('ترانسكريبت بتوقيتات', 'ترانسكريبت من غير توقيتات').replace('| 00:10 |', '| — |').replace('| 00:40 |', '| — |').replace('| 01:10 |', '| — |')
        d = self.make(source=src)
        p = self.tmp / 'talk.txt'
        p.write_text(plain, encoding='utf-8')
        rep = self.check(d, transcript_path=str(p))
        self.assertEqual(self.codes(rep, 'error'), [])
        self.assertEqual(self.codes(rep, 'warn'), [])

    def test_missing_table_and_too_few_checked_quotes(self):
        rep = self.trace('# المصدر\n\n- **الفيديو:** x — https://example.com/v\n- **المادة الخام:** ترانسكريبت بتوقيتات\n')
        self.assertIn('TRACE_NO_TABLE', self.codes(rep, 'warn'))
        shutil.rmtree(str(self.tmp / 'proj'))
        few = '\n'.join(l for l in SOURCE.split('\n') if not l.startswith('| 2 ') and not l.startswith('| 3 '))
        self.assertIn('TRACE_FEW', self.codes(self.trace(few), 'warn'))

    def test_the_videos_script_pasted_into_the_skill(self):
        talk = ('so the first thing I do every single morning before I open my inbox is write down the three calls '
                'that would make this week a good week even if nothing else gets done and then I block them in my calendar')
        srt = SRT.replace('That one question changes the whole conversation. See you next week.', talk)
        rep = self.trace(SOURCE, srt, body=BODY + '\n' + talk + '\n')
        self.assertEqual([i['where'] for i in rep.issues if i['code'] == 'COPIED'], ['SKILL.md'])
        shutil.rmtree(str(self.tmp / 'proj'))
        self.assertNotIn('COPIED', self.codes(self.trace(SOURCE, srt)))


class Mirror(Case):
    def test_missing_then_synced_then_changed(self):
        d = self.make(mirrored=False)
        self.assertIn('MIRROR_MISSING', self.codes(self.check(d), 'warn'))
        rc, out, _ = self.run_main(mirror, [str(d)])
        self.assertEqual(rc, 0)
        other = self.tmp / 'proj' / '.agents' / 'skills' / 'reply-prep'
        self.assertTrue((other / 'SKILL.md').is_file() and (other / 'SOURCE.md').is_file())
        self.assertNotIn('MIRROR_MISSING', self.codes(self.check(d)))
        (other / 'SKILL.md').write_text('changed', encoding='utf-8')
        (other / 'extra.txt').write_text('x', encoding='utf-8')
        self.assertIn('MIRROR_DIFF', self.codes(self.check(d), 'error'))
        self.assertEqual(self.run_main(mirror, [str(d), '--check'])[0], 1)
        self.assertEqual(self.run_main(mirror, [str(d)])[0], 0)
        self.assertFalse((other / 'extra.txt').exists())
        self.assertEqual(self.run_main(mirror, [str(d), '--check'])[0], 0)

    def test_it_works_from_the_codex_side_too(self):
        d = self.make(mirrored=False)
        self.run_main(mirror, [str(d)])
        other = self.tmp / 'proj' / '.agents' / 'skills' / 'reply-prep'
        self.assertEqual(mirror.sibling(other), d)
        self.assertEqual(self.codes(self.check(other), 'error'), [])

    def test_folder_outside_a_skills_directory(self):
        d = self.make(installed=False)
        self.assertIn('NOT_INSTALLED', self.codes(self.check(d), 'info'))
        self.assertEqual(self.run_main(mirror, [str(d)])[0], 2)
        dest = self.tmp / 'home' / '.claude' / 'skills'
        self.assertEqual(self.run_main(mirror, [str(d), '--to', str(dest)])[0], 0)
        self.assertTrue((dest / 'reply-prep' / 'SKILL.md').is_file())

    def test_not_a_skill_folder(self):
        (self.tmp / 'empty').mkdir()
        self.assertEqual(self.run_main(mirror, [str(self.tmp / 'empty')])[0], 2)

    def test_a_same_named_folder_it_did_not_make_is_left_alone(self):
        d = self.make(mirrored=False)
        other = self.tmp / 'proj' / '.agents' / 'skills' / 'reply-prep'
        other.mkdir(parents=True)
        (other / 'SKILL.md').write_text('---\nname: reply-prep\ndescription: someone else\n---\nother skill\n', encoding='utf-8')
        (other / 'notes.md').write_text('mine', encoding='utf-8')
        rc, _, err = self.run_main(mirror, [str(d)])
        self.assertEqual(rc, 3)
        self.assertIn('notes.md', err)
        self.assertEqual((other / 'notes.md').read_text(encoding='utf-8'), 'mine')
        self.assertIn('other skill', (other / 'SKILL.md').read_text(encoding='utf-8'))
        self.assertEqual(self.run_main(mirror, [str(d), '--force'])[0], 0)
        self.assertFalse((other / 'notes.md').exists())
        (d / 'SKILL.md').write_text(header() + BODY + '\nسطر جديد.\n', encoding='utf-8')
        self.assertEqual(self.run_main(mirror, [str(d)])[0], 0)               # its own copy now: no question the second time
        self.assertIn('سطر جديد', (other / 'SKILL.md').read_text(encoding='utf-8'))

    def test_the_copy_says_what_it_is_a_copy_of(self):
        d = self.make()
        other = mirror.sibling(d)
        note = (other / mirror.MARK).read_text(encoding='utf-8')
        self.assertIn('../../../.claude/skills/reply-prep', note)
        self.assertFalse((d / mirror.MARK).exists())
        self.assertEqual(mirror.compare(d, other), ([], [], []))               # the marker is not part of the skill
        self.assertNotIn('MIRROR_DIFF', self.codes(self.check(d)))

    def test_copying_from_the_copy_back_onto_the_original_needs_a_decision(self):
        d = self.make()
        other = mirror.sibling(d)
        (d / 'SKILL.md').write_text(header() + BODY + '\nتعديل في الأصل.\n', encoding='utf-8')
        rc, _, err = self.run_main(mirror, [str(other)])                        # wrong direction: would undo the edit
        self.assertEqual(rc, 3)
        self.assertIn('تعديل في الأصل', (d / 'SKILL.md').read_text(encoding='utf-8'))
        self.assertEqual(self.run_main(mirror, [str(other), '--check'])[0], 1)  # looking is always allowed
        home = self.tmp / 'home' / '.agents' / 'skills'
        self.assertEqual(self.run_main(mirror, [str(other), '--to', str(home)])[0], 0)   # a third place is harmless
        self.assertEqual(self.run_main(mirror, [str(other), '--force'])[0], 0)  # the user chose this side as the original
        self.assertFalse((other / mirror.MARK).exists())
        self.assertTrue((d / mirror.MARK).is_file())
        self.assertNotIn('تعديل في الأصل', (d / 'SKILL.md').read_text(encoding='utf-8'))

    def test_test_inputs_and_caches_are_not_copied(self):
        d = self.make(mirrored=False)
        for sub in ('evals', '__pycache__'):
            (d / sub).mkdir()
            (d / sub / 'x.txt').write_text('x', encoding='utf-8')
        self.run_main(mirror, [str(d)])
        other = mirror.sibling(d)
        self.assertFalse((other / 'evals').exists() or (other / '__pycache__').exists())


class Transcript(Case):
    def load(self, text, name='t.txt', track=1):
        p = self.tmp / name
        p.write_text(text, encoding='utf-8')
        return transcript.load(str(p), track)

    def test_srt(self):
        tr = self.load(SRT, 't.srt')
        self.assertTrue(tr['timed'])
        self.assertEqual(len(tr['cues']), 7)
        self.assertEqual((tr['cues'][1]['start'], tr['duration'], tr['exact']), (10.0, 120.0, True))
        self.assertNotIn('1', [c['text'] for c in tr['cues']])

    def test_vtt_rolling_captions_are_not_repeated(self):
        vtt = ('WEBVTT\nKind: captions\nLanguage: en\n\n'
               '00:00:00.000 --> 00:00:02.000 align:start position:0%\n \nhello<00:00:00.500><c> and</c><c> welcome</c>\n\n'
               '00:00:02.000 --> 00:00:02.010 align:start position:0%\nhello and welcome\n \n\n'
               '00:00:02.010 --> 00:00:04.000 align:start position:0%\nhello and welcome\nto<00:00:02.500><c> the</c><c> channel</c>\n\n'
               '00:00:04.000 --> 00:00:04.010 align:start position:0%\nto the channel\n \n\n'
               '00:00:04.010 --> 00:00:06.000 align:start position:0%\nto the channel\ntoday<c> we</c><c> start</c>\n')
        tr = self.load(vtt, 't.vtt')
        self.assertEqual(' '.join(c['text'] for c in tr['cues']), 'hello and welcome to the channel today we start')

    def test_pasted_lines_and_youtube_copy(self):
        tactiq = '# tactiq.io free youtube transcript\n# The title\n00:00:01.000 first line\n00:00:05.500 second line\n00:01:10.000 third line\n'
        tr = self.load(tactiq)
        self.assertEqual([int(c['start']) for c in tr['cues']], [1, 5, 70])
        self.assertEqual(tr['meta'][1], 'The title')
        yt = '0:00\nfirst line\n0:05\nsecond line\n1:10\nthird line\n'
        tr = self.load(yt, 'yt.txt')
        self.assertEqual([(int(c['start']), c['text']) for c in tr['cues']], [(0, 'first line'), (5, 'second line'), (70, 'third line')])

    def test_two_languages_in_one_file_are_two_tracks(self):
        both = ''.join('00:%02d:%02d.000 english line %d\n' % (i // 60, i % 60, i) for i in range(0, 300, 20))
        both += ''.join('00:%02d:%02d.000 سطر عربي رقم %d\n' % (i // 60, i % 60, i) for i in range(0, 300, 20))
        tr = self.load(both)
        self.assertEqual(len(tr['tracks']), 2)
        self.assertEqual(transcript.guess_script(tr['tracks'][0][0]['text']), 'لاتيني')
        self.assertEqual(transcript.guess_script(tr['tracks'][1][0]['text']), 'عربي')
        self.assertIn('عربي', self.load(both, 'b.txt', track=2)['cues'][0]['text'])
        with self.assertRaises(ValueError):
            self.load(both, 'c.txt', track=3)

    def test_plain_text_has_no_times(self):
        tr = self.load('A talk with no times at all. It mentions 10:30 once, as a clock time.\n')
        self.assertFalse(tr['timed'])
        self.assertTrue(transcript.locate(tr, 'a talk with no times')['found'])

    def test_missing_and_empty_files(self):
        with self.assertRaises(ValueError):
            transcript.load(str(self.tmp / 'nope.srt'))
        with self.assertRaises(ValueError):
            self.load('   \n', 'empty.txt')

    def test_timestamps(self):
        self.assertEqual(transcript.parse_ts('04:05'), 245)
        self.assertEqual(transcript.parse_ts('1:02:03'), 3723)
        self.assertEqual(transcript.parse_ts('٠٤:٠٥'), 245)
        self.assertIsNone(transcript.parse_ts('4:75'))
        self.assertIsNone(transcript.parse_ts('soon'))
        self.assertEqual((transcript.fmt_ts(245), transcript.fmt_ts(3723)), ('04:05', '1:02:03'))

    def test_words_are_compared_the_way_people_retype_them(self):
        self.assertEqual(transcript.tokens("Don’t STOP, it's 10% done!"), ['dont', 'stop', 'its', '10', 'done'])
        self.assertEqual(transcript.tokens('ٱلْقُرْءَانَ'), transcript.tokens('القران'))
        self.assertEqual(transcript.tokens('إلى المدرسة'), transcript.tokens('الي المدرسه'))

    def test_locate_prefers_the_cited_time_when_words_repeat(self):
        rep = ''.join('00:%02d:%02d.000 %s\n' % (i // 60, i % 60, 'remember to write it down every day' if i in (20, 200) else 'filler words number %d here' % i)
                      for i in range(0, 300, 20))
        tr = self.load(rep)
        self.assertEqual(transcript.locate(tr, 'remember to write it down every day', at=200)['at'], 200.0)
        self.assertEqual(transcript.locate(tr, 'remember to write it down every day', at=20)['at'], 20.0)
        far = transcript.locate(tr, 'remember to write it down every day', at=100)
        self.assertTrue(far['found'] and not far['near'])

    def test_command_line(self):
        p = self.srt()
        rc, out, _ = self.run_main(transcript, [str(p)])
        self.assertEqual(rc, 0)
        self.assertIn('المدة 02:00', out)
        self.assertIn('[00:00] Welcome back.', out)
        rc, out, _ = self.run_main(transcript, [str(p), '--from', '00:40', '--to', '01:10', '--raw'])
        self.assertEqual([l[:7] for l in out.split('---\n')[1].strip().split('\n')], ['[00:40]', '[01:00]', '[01:10]'])
        rc, out, _ = self.run_main(transcript, [str(p), '--find', 'never answer a price objection'])
        self.assertEqual(rc, 0)
        self.assertIn('00:40', out)
        self.assertEqual(self.run_main(transcript, [str(p), '--find', 'nothing like this is ever said here'])[0], 1)
        self.assertEqual(self.run_main(transcript, [str(p), '--from', 'later'])[0], 2)
        self.assertEqual(self.run_main(transcript, [str(self.tmp / 'nope.srt')])[0], 2)


class CommandLine(Case):
    def test_exit_codes_and_json(self):
        d = self.make()
        srt = self.srt()
        self.assertEqual(self.run_main(skillcheck, [str(d), '--transcript', str(srt)])[0], 0)
        rc, out, _ = self.run_main(skillcheck, [str(d), '--transcript', str(srt), '--json'])
        data = json.loads(out)
        self.assertEqual((rc, data['skill'], data['errors'], data['warnings']), (0, 'reply-prep', 0, 0))
        (d / 'SOURCE.md').unlink()
        self.assertEqual(self.run_main(skillcheck, [str(d)])[0], 1)
        self.assertEqual(self.run_main(skillcheck, [str(d), '--no-source'])[0], 1)      # the mirror still holds SOURCE.md
        mirror.sync(d, mirror.sibling(d))
        self.assertEqual(self.run_main(skillcheck, [str(d), '--no-source'])[0], 0)

    def test_strict_turns_warnings_into_failure(self):
        d = self.make(body=BODY + '\nالملف في /home/ahmed/x.py\n')
        self.assertEqual(self.run_main(skillcheck, [str(d)])[0], 0)
        self.assertEqual(self.run_main(skillcheck, [str(d), '--strict'])[0], 1)

    def test_bad_input(self):
        self.assertEqual(self.run_main(skillcheck, [str(self.tmp / 'nope')])[0], 2)
        d = self.make()
        self.assertEqual(self.run_main(skillcheck, [str(d), '--transcript', str(self.tmp / 'nope.srt')])[0], 2)
        self.assertEqual(self.run_main(skillcheck, [str(d), '--lexicon', str(self.tmp / 'nope.json')])[0], 2)


class Shipping(unittest.TestCase):
    """The skill as it ships."""

    def test_this_skill_passes_its_own_check(self):
        rep = skillcheck.check_skill(SKILL, want_source=False)
        problems = [i for i in rep.issues if i['level'] in ('error', 'warn') and not i['code'].startswith('MIRROR')]
        self.assertEqual(problems, [])

    def test_the_other_agents_copy_is_up_to_date(self):
        other = mirror.sibling(SKILL)
        if other is None or not other.is_dir():
            self.skipTest('this copy has no sibling')
        self.assertEqual(mirror.compare(SKILL, other), ([], [], []))

    def test_every_file_the_docs_name_exists(self):
        import re
        for doc in [SKILL / 'SKILL.md', SKILL / 'README.md'] + sorted((SKILL / 'references').glob('*.md')):
            text = re.sub(r'https?://\S+', ' ', doc.read_text(encoding='utf-8'))
            for rel in set(re.findall(r'(?<![\w/.<-])((?:scripts|references|assets|agents|tests)/[\w./-]*\.\w+)', text)):
                if rel in ('scripts/check.py', 'references/guide.md', 'scripts/x.py', 'references/y.md'):
                    continue                                    # made-up names used as examples in the format guide
                self.assertTrue((SKILL / rel).is_file(), '%s names %s' % (doc.name, rel))

    def test_templates_agree_with_the_checker(self):
        tpl = (SKILL / 'assets' / 'SKILL.template.md').read_text(encoding='utf-8')
        head, body, _ = skillcheck.split_skill_md(tpl)
        fields, problems = skillcheck.parse_header(head)
        self.assertTrue(set(fields) <= set(skillcheck.ALLOWED_KEYS), fields.keys())
        self.assertFalse(skillcheck.RE_SUBST.search(body))
        src = (SKILL / 'assets' / 'SOURCE.template.md').read_text(encoding='utf-8')
        self.assertEqual(skillcheck.source_material(src), 'timed')
        rows = skillcheck.source_rows(src)
        self.assertEqual(len(rows), 4)
        self.assertEqual([r['time'] for r in rows], ['01:02', '03:05', '05:49', None])
        self.assertIn('إضافة', rows[3]['status'])

    def test_lexicon_loads(self):
        lex = skillcheck.load_lexicon()
        self.assertGreater(len(lex['bad']), 50)
        self.assertGreater(len(lex['good']), 50)
        hits, good, total = skillcheck.scan_line('ليش مش عايز تروح دلوقتي', lex)
        self.assertEqual([w for w, _ in hits], ['ليش'])
        self.assertGreaterEqual(good, 2)

    def test_scripts_do_not_ask_questions(self):
        for p in (SKILL / 'scripts').glob('*.py'):
            self.assertNotIn('input(', p.read_text(encoding='utf-8'), p.name)


if __name__ == '__main__':
    unittest.main()
