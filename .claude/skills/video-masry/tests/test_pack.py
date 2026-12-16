#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""اختبارات pack.py. شغّلها بـ:  python3 tests/test_pack.py

Standard library only. Every YouTube rule the script enforces has a test here that
breaks one thing in a good package and expects the matching error code.
"""
import copy
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

sys.dont_write_bytecode = True          # running the tests leaves no __pycache__ inside the skill folder
SKILL = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SKILL / 'scripts'))
import pack  # noqa: E402
import mirror  # noqa: E402

LEX = pack.load_lexicon()


def srt(n=60, step=5, text=None):
    """An SRT with n cues, one every `step` seconds, each 4 seconds long."""
    words = text or ['ده كلام الفيديو رقم %d'] * n
    out = []
    for i in range(n):
        a, b = i * step, i * step + 4
        out.append('%d\n%s --> %s\n%s\n' % (i + 1, _srt_ts(a), _srt_ts(b), words[i] % (i + 1) if '%d' in words[i] else words[i]))
    return '\n'.join(out)


def _srt_ts(sec):
    h, r = divmod(sec, 3600)
    m, s = divmod(r, 60)
    return '%02d:%02d:%02d,000' % (h, m, s)


SPOKEN = ['أهلًا بيكم في فيديو جديد', 'النهارده هنتكلم عن three حاجات مهمة', 'أول حاجة هي التنظيم',
          'قال تعالى إن مع العسر يسرا', 'اللينك https://example.com/guide موجود تحت', 'وفيه 1,300 أداة تقدر تستخدمها']

GOOD = {
    'video': {'transcript': 'talk.srt'},
    'goal': 'حد لسه بيبدأ قناة يفهم يرتّب شغله في خمس دقايق.',
    'test': 'نسبة الضغط في أول 48 ساعة أعلى من متوسط القناة.',
    'titles': [
        {'text': 'إزاي ترتّب شغل قناتك في 3 خطوات', 'why': 'وعد واضح بعدد.'},
        {'text': 'ليه قناتك مش بتكبر؟ السبب أبسط من كده'},
        {'text': 'اللي محدش قالهولك عن تنظيم القناة'},
    ],
    'description': {
        'hook': 'لسه بتشتغل على قناتك من غير نظام؟ في الفيديو ده هتعرف 3 خطوات ترتّب بيهم شغلك.',
        'body': 'هتطلع من الفيديو ده عارف تبدأ منين وتعمل إيه كل يوم.',
        'links': ['الدليل: https://example.com/guide'],
        'hashtags': ['#يوتيوب', '#صناعة_محتوى'],
    },
    'chapters': [
        {'t': '00:00', 'title': 'الموضوع في دقيقة'},
        {'t': '01:00', 'title': 'الخطوة الأولى: التنظيم'},
        {'t': '02:30', 'title': 'الخطوة التانية: الجدول'},
        {'t': '04:00', 'title': 'تبدأ منين النهارده'},
    ],
    'tags': ['يوتيوب', 'صناعة محتوى', 'تنظيم القناة'],
    'cover': {'text': 'رتّب قناتك', 'highlight': ['قناتك']},
}


class Base(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp(prefix='vm-test-'))
        self.addCleanup(shutil.rmtree, str(self.dir), True)
        words = [SPOKEN[i % len(SPOKEN)] for i in range(60)]
        (self.dir / 'talk.srt').write_text(srt(60, 5, words), encoding='utf-8')     # 00:00 .. 04:59
        self.tr = pack.load_transcript(self.dir / 'talk.srt')

    def issues(self, change=None, tr='default'):
        p = copy.deepcopy(GOOD)
        if change:
            change(p)
        return pack.check(p, self.dir, self.tr if tr == 'default' else tr, LEX)

    def codes(self, change=None, level=None, tr='default'):
        return [i['code'] for i in self.issues(change, tr) if level is None or i['level'] == level]

    def assertCode(self, code, change, level='error', tr='default'):
        self.assertIn(code, self.codes(change, level, tr), 'expected %s (%s)' % (code, level))


class Parsing(unittest.TestCase):
    def parse(self, text):
        return pack.parse_transcript(text)['tracks']

    def test_srt(self):
        t = self.parse('1\n00:00:01,000 --> 00:00:04,000\nأهلًا بيكم\nفي القناة\n\n2\n00:00:05,500 --> 00:00:08,000\nالنهارده\n')
        self.assertEqual(len(t), 1)
        self.assertEqual([c['start'] for c in t[0]], [1.0, 5.5])
        self.assertEqual(t[0][0]['text'], 'أهلًا بيكم في القناة')
        self.assertEqual(t[0][1]['end'], 8.0)

    def test_vtt_auto_captions_roll(self):
        vtt = ('WEBVTT\nKind: captions\nLanguage: ar\n\n'
               '00:00:00.160 --> 00:00:02.389 align:start position:0%\n \nاكتب<00:00:00.480><c> كلمة</c><00:00:00.880><c> واحدة</c>\n\n'
               '00:00:02.389 --> 00:00:02.399 align:start position:0%\nاكتب كلمة واحدة\n \n\n'
               '00:00:02.399 --> 00:00:04.900 align:start position:0%\nاكتب كلمة واحدة\nوالشغل<00:00:02.800><c> كله</c><00:00:03.200><c> يطلع</c>\n\n'
               '00:00:04.900 --> 00:00:07.000 align:start position:0%\nوالشغل كله يطلع\nجاهز<00:00:05.200><c> في</c><00:00:05.500><c> الفولدر</c>\n')
        t = self.parse(vtt)[0]
        joined = ' '.join(c['text'] for c in t)
        self.assertEqual(joined, 'اكتب كلمة واحدة والشغل كله يطلع جاهز في الفولدر')
        self.assertNotIn('<', joined)

    def test_vtt_header_identifiers_and_voice_tags(self):
        vtt = ('WEBVTT\nKind: captions\nLanguage: ar\nStyle:\n::cue(c.colorCCCCCC) { color: rgb(204,204,204);\n }\n##\n\n'
               'intro\n00:00:01.000 --> 00:00:04.000\n<v Ahmed>أهلًا بيكم</v>\n\n'
               'NOTE this is a comment\n\n'
               '2\n00:00:04.000 --> 00:00:08.000\nNote that <i>this</i> line is spoken\n\n'
               'outro\n00:00:08.000 --> 00:00:12.000\n{\\an8}مع السلامة\n')
        parsed = pack.parse_transcript(vtt)
        self.assertEqual([c['text'] for c in parsed['tracks'][0]], ['أهلًا بيكم', 'Note that this line is spoken', 'مع السلامة'])
        self.assertEqual(parsed['meta'], [])
        self.assertEqual(parsed['loose'], '')

    def test_a_clock_time_inside_subtitle_text_is_text(self):
        t = self.parse('1\n00:00:01,000 --> 00:00:04,000\n10:30 الصبح هنبدأ\n\n2\n00:00:05,000 --> 00:00:08,000\nوالنتيجة 3:1 في الآخر\n')[0]
        self.assertEqual([c['start'] for c in t], [1.0, 5.0])
        self.assertEqual(t[0]['text'], '10:30 الصبح هنبدأ')

    def test_html_and_ass_markup_left_by_subtitle_editors_is_dropped(self):
        raw = ('1\n00:00:00,000 --> 00:00:07,000\n<span>حمى الضنك مرض استوائي</span>\n\n'
               '2\n00:00:07,000 --> 00:00:16,000\n<font color="#ffff00">تبدأ <b>الأعراض</b></font><br/>بعد أيام\n\n'
               '3\n00:00:16,000 --> 00:00:27,000\n{\\an8}{\\i1}سطر فوق{\\i0}\n')
        self.assertEqual([c['text'] for c in self.parse(raw)[0]],
                         ['حمى الضنك مرض استوائي', 'تبدأ الأعراض بعد أيام', 'سطر فوق'])

    def test_text_in_angle_brackets_that_is_not_markup_stays(self):
        t = self.parse('1\n00:00:01,000 --> 00:00:04,000\nلو a < b و c > d\n\n2\n00:00:05,000 --> 00:00:08,000\nتمام\n')[0]
        self.assertEqual(t[0]['text'], 'لو a < b و c > d')

    def test_cue_numbers_and_timestamps_are_not_spoken_numbers(self):
        d = Path(tempfile.mkdtemp(prefix='vm-test-'))
        self.addCleanup(shutil.rmtree, str(d), True)
        (d / 'a.srt').write_text(srt(30, 5), encoding='utf-8')
        tr = pack.load_transcript(d / 'a.srt')
        self.assertEqual(tr['numbers'], set(str(n) for n in range(1, 31)))          # only the "رقم N" inside the text
        (d / 'b.srt').write_text(srt(30, 5, ['كلام من غير أرقام'] * 30), encoding='utf-8')
        self.assertEqual(pack.load_transcript(d / 'b.srt')['numbers'], set())

    def test_windows_line_endings_and_bom(self):
        raw = '\ufeff1\r\n00:00:01,000 --> 00:00:04,000\r\nأهلًا\r\n\r\n2\r\n00:00:05,000 --> 00:00:08,000\r\nبيكم\r\n'
        self.assertEqual([c['text'] for c in self.parse(raw)[0]], ['أهلًا', 'بيكم'])

    def test_sbv(self):
        t = self.parse('0:00:00.599,0:00:04.160\nأول سطر\n\n0:00:04.160,0:00:09.000\nتاني سطر\n')[0]
        self.assertEqual([round(c['start'], 3) for c in t], [0.599, 4.16])
        self.assertEqual(t[1]['text'], 'تاني سطر')

    def test_whisper(self):
        t = self.parse('[00:00.000 --> 00:04.000]  hello there\n[00:04.000 --> 00:09.500]  second line\n')[0]
        self.assertEqual(t[0]['text'], 'hello there')
        self.assertEqual(t[1]['end'], 9.5)

    def test_youtube_copy_paste(self):
        t = self.parse('0:00\nأهلًا بيكم\n0:07\nفي فيديو جديد\n1:02:03\nبعد ساعة\n')[0]
        self.assertEqual([c['start'] for c in t], [0, 7, 3723])
        self.assertEqual(t[2]['text'], 'بعد ساعة')

    def test_tactiq_and_entities(self):
        t = self.parse('# tactiq.io free youtube transcript\n# My title\n00:00:00.143 Type &quot;one&quot; word\n00:00:02.460 ready in your folder\n')
        self.assertEqual(t[0][0]['text'], 'Type "one" word')

    def test_timestamp_in_the_middle_of_a_line(self):
        t = self.parse('00:00:01.000 أول\nتم تفعيل 00:01:53.650 بأمر واحد\n00:01:55.692 على سبيل المثال\n')[0]
        self.assertEqual([round(c['start']) for c in t], [1, 114, 116])
        self.assertIn('تم تفعيل', t[0]['text'])
        self.assertEqual(t[1]['text'], 'بأمر واحد')

    def test_arabic_digits(self):
        t = self.parse('٠٠:٠٥ خمسة\n٠٠:١٠ عشرة\n٠٠:٢٠ عشرين\n')[0]
        self.assertEqual([c['start'] for c in t], [5, 10, 20])

    def test_two_languages_in_one_file_are_two_tracks(self):
        """A transcript pasted twice (the original, then a translation) restarts at 00:00: that is a second track."""
        english = ['Type one word and all the work appears', 'the title and the description are written for you',
                   'and the chapters land in the folder of the video']
        arabic = ['اكتب كلمة واحدة وكل الشغل يظهر', 'العنوان والوصف بيتكتبوا لوحدهم', 'والفصول بتنزل في فولدر الفيديو']
        def lines(words):
            return ''.join('00:%02d:%02d.143 %s\n' % (i * 6 // 60, i * 6 % 60, words[i % 3]) for i in range(60))
        t = self.parse('# tactiq.io free youtube transcript\n# a video\n# https://www.youtube.com/watch/xxxxxxxxxxx\n\n'
                       + lines(english) + '\n' + lines(arabic))
        self.assertEqual(len(t), 2)
        self.assertEqual(pack.guess_lang(' '.join(c['text'] for c in t[0][:40])), 'إنجليزي')
        self.assertEqual(pack.guess_lang(' '.join(c['text'] for c in t[1][:40])), 'عربي')
        self.assertTrue(350 <= pack.track_duration(t[0])[0] <= 365)

    def test_no_timestamps(self):
        self.assertEqual(self.parse('ده كلام من غير توقيتات خالص.\nوده سطر تاني.\n'), [])

    def test_a_time_inside_a_sentence_is_not_a_cue(self):
        self.assertEqual(self.parse('الاجتماع الساعة 10:30 في المكتب\n'), [])

    def test_ts_helpers(self):
        self.assertEqual(pack.parse_ts('04:05'), 245)
        self.assertEqual(pack.parse_ts('1:02:03'), 3723)
        self.assertEqual(pack.parse_ts('٠٤:٠٥'), 245)
        self.assertIsNone(pack.parse_ts('4.05'))
        self.assertIsNone(pack.parse_ts('00:75'))
        self.assertEqual(pack.fmt_ts(245), '04:05')
        self.assertEqual(pack.fmt_ts(3723), '1:02:03')

    def test_counting(self):
        self.assertEqual(pack.utf16_len('اهلا'), 4)
        self.assertEqual(pack.utf16_len('🙂'), 2)
        self.assertEqual(pack.tags_length(['abc', 'de f']), 3 + 1 + 4 + 2)


class Rules(Base):
    def test_good_package_is_clean(self):
        bad = [i for i in self.issues() if i['level'] in ('error', 'warn')]
        self.assertEqual(bad, [])

    # -- chapters: the three rules YouTube states, plus what follows from them ----
    def test_first_chapter_must_be_zero(self):
        self.assertCode('CHAPTER_FIRST_NOT_ZERO', lambda p: p['chapters'][0].update(t='00:05'))

    def test_at_least_three_chapters(self):
        self.assertCode('CHAPTER_TOO_FEW', lambda p: p.update(chapters=p['chapters'][:2]))

    def test_chapter_shorter_than_ten_seconds(self):
        self.assertCode('CHAPTER_TOO_SHORT', lambda p: p['chapters'][2].update(t='01:05'))

    def test_exactly_ten_seconds_is_allowed(self):
        self.assertNotIn('CHAPTER_TOO_SHORT', self.codes(lambda p: p['chapters'][2].update(t='01:10')))

    def test_chapters_must_ascend(self):
        self.assertCode('CHAPTER_ORDER', lambda p: p['chapters'][2].update(t='00:30'))

    def test_chapter_after_the_end(self):
        self.assertCode('CHAPTER_PAST_END', lambda p: p['chapters'][3].update(t='07:00'))

    def test_last_chapter_needs_ten_seconds_too(self):
        self.assertCode('CHAPTER_TOO_SHORT', lambda p: p['chapters'][3].update(t='04:55'))

    def test_unreadable_time(self):
        self.assertCode('CHAPTER_BAD_TIME', lambda p: p['chapters'][1].update(t='1.30'))

    def test_chapter_off_any_spoken_line(self):
        (self.dir / 'gap.srt').write_text(srt(6, 60), encoding='utf-8')            # a line every minute
        tr = pack.load_transcript(self.dir / 'gap.srt')

        def change(p):
            p['chapters'] = [{'t': '00:00', 'title': 'أ'}, {'t': '01:30', 'title': 'ب'}, {'t': '03:00', 'title': 'ج'}]
        self.assertCode('CHAPTER_OFF_CUE', change, 'warn', tr)

    def test_chapters_need_a_timed_transcript(self):
        (self.dir / 'plain.txt').write_text('كلام كتير من غير توقيتات. ' * 30, encoding='utf-8')
        self.assertCode('CHAPTERS_WITHOUT_TIMES', None, 'error', pack.load_transcript(self.dir / 'plain.txt'))

    def test_long_video_without_chapters_needs_a_reason(self):
        self.assertCode('NO_CHAPTERS', lambda p: p.update(chapters=[]), 'warn')
        self.assertCode('NO_CHAPTERS', lambda p: p.update(chapters=[], chapters_note='حلقة حوار واحدة متصلة'), 'info')

    def test_duplicate_and_noisy_chapter_titles(self):
        self.assertCode('CHAPTER_DUPLICATE', lambda p: p['chapters'][2].update(title=p['chapters'][1]['title']))
        self.assertCode('CHAPTER_TITLE_NOISE', lambda p: p['chapters'][1].update(title='شوف 02:10 هنا'))

    # -- limits -------------------------------------------------------------------
    def test_title_limit(self):
        self.assertCode('TITLE_TOO_LONG', lambda p: p['titles'][0].update(text='ع' * 101))
        self.assertNotIn('TITLE_TOO_LONG', self.codes(lambda p: p['titles'][0].update(text='ع' * 100)))

    def test_title_that_shouts_or_opens_with_the_episode_number(self):
        self.assertCode('TITLE_LOUD', lambda p: p['titles'][0].update(text='إزاي ترتّب شغل قناتك في 3 خطوات؟!!'), 'warn')
        self.assertCode('TITLE_LOUD', lambda p: p['titles'][0].update(text='ترتيب القناة في 3 خطوات WATCH THIS'), 'warn')
        self.assertNotIn('TITLE_LOUD', self.codes(lambda p: p['titles'][0].update(text='إزاي تستخدم API و PDF في 3 خطوات؟')))
        self.assertCode('TITLE_EPISODE_FIRST', lambda p: p['titles'][0].update(text='الحلقة 3: ترتيب شغل القناة'), 'warn')
        self.assertNotIn('TITLE_EPISODE_FIRST', self.codes(lambda p: p['titles'][0].update(text='ترتيب شغل القناة في 3 خطوات | الحلقة 3')))

    def test_description_limit(self):
        self.assertCode('DESC_TOO_LONG', lambda p: p['description'].update(body='كلمة ' * 1100))

    def test_tags_limit(self):
        self.assertCode('TAGS_TOO_LONG', lambda p: p.update(tags=['تاج رقم %d' % i for i in range(60)]))

    def test_tags_youtube_drops_silently(self):
        self.assertCode('TAG_DROPPED', lambda p: p.update(tags=['يوتيوب', 'x']), 'warn')
        self.assertCode('TAG_DROPPED', lambda p: p.update(tags=['يوتيوب', 'ك' * 101]), 'warn')
        self.assertCode('TAG_DUPLICATE', lambda p: p.update(tags=['يوتيوب', 'يوتيوب']), 'warn')
        self.assertNotIn('TAG_DROPPED', self.codes(lambda p: p.update(tags=['يوتيوب', 'و'])))   # one Arabic letter is not Latin-1

    def test_angle_brackets(self):
        self.assertCode('ANGLE_BRACKETS', lambda p: p['titles'][0].update(text='إزاي تكسب <أكتر> من قناتك'))

    def test_hashtags(self):
        self.assertCode('BAD_HASHTAG', lambda p: p['description'].update(hashtags=['#صناعة محتوى']))
        self.assertCode('TOO_MANY_HASHTAGS', lambda p: p['description'].update(hashtags=['#h%d' % i for i in range(61)]))

    def test_cover_words(self):
        self.assertCode('COVER_TOO_WORDY', lambda p: p['cover'].update(text='واحد اتنين تلاتة أربعة خمسة ستة سبعة تمانية', highlight=[]))
        self.assertCode('NO_COVER_TEXT', lambda p: p['cover'].update(text=''))
        self.assertCode('COVER_REPEATS_TITLE', lambda p: p['cover'].update(text=p['titles'][0]['text'], highlight=[]), 'warn')

    def test_missing_pieces(self):
        self.assertCode('NO_TITLE', lambda p: p.update(titles=[]))
        self.assertCode('NO_HOOK', lambda p: p['description'].update(hook=''))
        self.assertCode('TITLE_DUPLICATE', lambda p: p['titles'][1].update(text=p['titles'][0]['text']))
        self.assertEqual([i['code'] for i in pack.check([], self.dir, None, LEX)], ['BAD_SHAPE'])

    # -- nothing invented -----------------------------------------------------------
    def test_number_nobody_said(self):
        self.assertCode('NUMBER_NOT_IN_TRANSCRIPT', lambda p: p['titles'][0].update(text='إزاي ترتّب شغل قناتك في 7 خطوات'), 'warn')

    def test_number_written_as_a_word_or_with_a_comma_is_found(self):
        self.assertNotIn('NUMBER_NOT_IN_TRANSCRIPT', self.codes())                    # "three" backs the 3
        self.assertNotIn('NUMBER_NOT_IN_TRANSCRIPT', self.codes(lambda p: p['cover'].update(text='1300 أداة', highlight=[])))

    def test_link_nobody_gave(self):
        self.assertCode('LINK_NOT_GIVEN', lambda p: p['description'].update(links=['القناة: https://t.me/somechannel']))

    def test_link_from_the_user_or_channel_file_is_fine(self):
        def change(p):
            p['description']['links'] = ['القناة: https://t.me/mychannel']
            p['video']['links'] = ['https://t.me/mychannel']
        self.assertNotIn('LINK_NOT_GIVEN', self.codes(change))
        (self.dir / 'channel.md').write_text('تليجرام: https://t.me/fromfile\n', encoding='utf-8')
        self.assertNotIn('LINK_NOT_GIVEN', self.codes(lambda p: p['description'].update(links=['https://t.me/fromfile'])))

    # -- sacred text ------------------------------------------------------------------
    def test_ayah_needs_a_reference(self):
        self.assertCode('AYAH_NO_REF', lambda p: p['description'].update(body='﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾'))

    def test_ayah_with_reference_is_fine(self):
        def change(p):
            p['description']['body'] = 'ربنا بيقول: ﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾'
            p['quotes'] = [{'text': 'إن مع العسر يسرا', 'ref': 'الشرح: 6'}]
        codes = self.codes(change)
        self.assertNotIn('AYAH_NO_REF', codes)
        self.assertNotIn('AYAH_NOT_HEARD', codes)

    def test_ayah_the_video_never_said(self):
        def change(p):
            p['description']['body'] = '﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾'
            p['quotes'] = [{'text': 'وقل رب زدني علما', 'ref': 'طه: 114'}]
        self.assertCode('AYAH_NOT_HEARD', change, 'warn')

    def test_text_inside_an_ayah_is_never_linted(self):
        def change(p):
            p['titles'][0]['text'] = 'تدبّر: ﴿الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ﴾'
            p['quotes'] = [{'text': 'الذي خلق الموت والحياة', 'ref': 'الملك: 2'}]
        self.assertNotIn('FUSHA', self.codes(change))


class Dialect(Base):
    """The lexicon must catch other dialects and formal Arabic without punishing real Egyptian."""

    EGYPTIAN = [
        'ازاي تكسب أول 1000 جنيه من النت وانت في البيت', 'ليه محدش قالي الكلام ده قبل ما أشتري عربية؟',
        'جربت أصحى 5 الفجر لمدة شهر وده اللي حصل', 'طريقة عمل المكرونة بالبشاميل زي المطاعم بالظبط',
        'متشتريش موبايل جديد قبل ما تشوف الفيديو ده', 'أحسن 5 تطبيقات هتغيّر شغلك السنة دي',
        'اللي محدش بيقولهولك عن الشغل من البيت', 'شرح Claude Code للمبتدئين من الصفر لحد ما تبني أول مشروع',
        'إيه الفرق بين ChatGPT و Claude؟ وأنهي واحد تستخدمه؟', 'عملت قناة يوتيوب من غير ما أظهر وكسبت منها',
        'سيبك من الكلام ده وركّز في اللي جاي', 'هتندم لو مذاكرتش بالطريقة دي', 'بص على وشك في المراية وقول الكلام ده',
        'يا عم سيبك، الموضوع أبسط من كده', 'راح فين الدعم؟ القصة كلها في 10 دقايق', 'كذا طريقة تخلّيك تحفظ القرآن أسرع',
        'مرة واحدة وهتفهم النحو كله', 'قد إيه محتاج فلوس عشان تفتح مشروع؟', 'ودّي الورق ده للمحاسب قبل آخر الشهر',
        'حيل بسيطة هتوفرلك نص فاتورة الكهربا', 'النبي كان بيعمل إيه أول ما يصحى؟', 'هادي وبسيطة: أسهل أكلة للغدا',
        'دول أهم 3 حاجات لازم تعرفهم قبل ما تسافر', 'ماشي يا عم، بس خد بالك من الحتة دي', 'لسه بتذاكر بالطريقة القديمة؟',
        'أنا مش فاهم ليه الناس بتعمل كده', 'فيلم السهرة: ليه لازم تتفرج عليه؟', 'ونعم بالله.. قصة هتغيّر نظرتك للرزق',
        'ولدي اتغيّر بعد ما عملت معاه كده', 'وراني حاجة غيّرت تفكيري', 'أول مرة أجرب الأكل الكوري وده رأيي بصراحة',
        'بكرة تعرف إن كلامي صح', 'إمتى تبيع وإمتى تشتري؟ أبسط شرح للبورصة', 'منين أجيب أفكار لفيديوهاتي كل يوم؟',
        'اديني دقيقة وهقولك تبدأ منين', 'خلّي بالك: الغلطة دي بتبوّظ الموبايل', 'عايز تتعلم إنجليزي؟ ابدأ من هنا',
        'مفيش وقت؟ ذاكر كده في نص ساعة', 'أهو ده الكلام: مراجعة ليلة الامتحان', 'برضه هتقولي مش قادر؟ اتفرج للآخر',
        'جوه مطبخي: تنظيم التلاجة في 15 دقيقة', 'اتعلم Excel في ساعة واحدة بس', 'هو ده الدعاء اللي بيفك الكرب؟',
        'بلاش تعمل كده وانت بتشحن موبايلك', 'ثانية واحدة.. قبل ما تقفل الفيديو', 'يوم الاثنين الجاي هننزل أهم فيديو في القناة',
        'مثلًا لو معاك 5000 جنيه تعمل بيهم إيه؟', 'الفرق بين اللي بيذاكر واللي بيحفظ', 'يمكن دي أهم نصيحة هتسمعها النهارده',
        'يا ويلي من اللي حصل في الماتش ده', 'اديني 10 دقايق وهخلّي Claude بتاعك أقوى 10 مرات',
        'واحد صاحبي سألني: أبدأ منين؟', 'فلوسك بتروح فين كل شهر؟', 'والله العظيم الطريقة دي فرقت معايا',
    ]
    # Egyptian too, but with a word that also exists elsewhere: a warning is fine, an error is not.
    EGYPTIAN_WARN_OK = ['حقك عليا لو الفيديو طوّل شوية', 'تسوى كام العربية دي دلوقتي؟', 'توك شو ولا بودكاست؟ أنهي أحسن لقناتك',
                        'على كيفك: اختار الخطة اللي تناسبك', 'لمّ حاجتك ويلا: رحلة دهب بأقل تكلفة', 'وش الخير عليك يا صاحبي']
    OTHER = {
        'خليجي': ['عطني 10 دقايق وأخلي Claude حقك أقوى 10 مرات', 'وش أفضل جوال تشتريه الحين؟', 'ليش ما تبغى تشتغل من البيت؟',
                  'هذي الطريقة وايد سهلة', 'شلون تربح من الانترنت وانت في بيتك', 'لا تنسون تشتركون في القناة',
                  'مافي أحد يدري عن هالشي', 'ابغى اعلمكم طريقة جديدة'],
        'شامي': ['شو بدك تعمل هلق؟', 'ليش هيك صار معي؟', 'هاد أحسن تطبيق منيح كتير', 'وين بدنا نروح بكرا؟', 'مشان هيك لازم تتعلم لحالك'],
        'عراقي': ['شلونكم؟ اليوم اكو موضوع كلش مهم', 'ماكو وقت، هسه نبدي'],
        'مغاربي': ['كيفاش تربح الفلوس بزاف؟', 'علاش ماكاينش الخدمة دابا؟', 'واش كاين حل؟'],
        'سوداني': ['يا زول هسي الموضوع بسيط'],
        'فصحى': ['كيف تتعلم البرمجة في هذا العام؟', 'لماذا يجب عليك أن تبدأ فورًا؟', 'ماذا سوف يحدث لو توقفت عن السكر؟',
                 'الطريقة التي يمكنك بها زيادة دخلك', 'نحن لدينا خطة ليست معقدة', 'عندما تريد أن تنجح', 'أين تذهب أموالك؟'],
    }

    def title_levels(self, text):
        hits, _good, _total = pack.scan_dialect(text, LEX)
        return [(tok, pack.dialect_level(e, 'titles[1]')) for tok, e in hits]

    def test_real_egyptian_is_not_flagged_at_all(self):
        for s in self.EGYPTIAN:
            self.assertEqual(self.title_levels(s), [], s)

    def test_ambiguous_egyptian_only_warns(self):
        for s in self.EGYPTIAN_WARN_OK:
            levels = [lv for _t, lv in self.title_levels(s)]
            self.assertTrue(levels and 'error' not in levels, '%s -> %s' % (s, self.title_levels(s)))

    def test_other_dialects_and_formal_arabic_are_rejected_in_a_title(self):
        for name, sentences in self.OTHER.items():
            for s in sentences:
                self.assertIn('error', [lv for _t, lv in self.title_levels(s)], '%s: %s' % (name, s))

    def test_the_original_gulf_title(self):
        issues = self.issues(lambda p: p['titles'][0].update(text='عطني 10 دقايق وأخلي Claude حقك أقوى 10 مرات'))
        levels = [i['level'] for i in issues if i['where'] == 'titles[1]' and i['code'] == 'NOT_MASRY']
        self.assertIn('error', levels)                                               # عطني
        self.assertIn('warn', levels)                                                # حقك: could also mean "your right"
        self.assertIn('اديني', ' '.join(i['msg'] for i in issues if i['code'] == 'NOT_MASRY'))
        self.assertIn('بتاعك', ' '.join(i['msg'] for i in issues if i['code'] == 'NOT_MASRY'))

    def test_formal_arabic_is_softer_in_the_body(self):
        self.assertCode('FUSHA', lambda p: p['titles'][0].update(text='كيف ترتّب شغل قناتك'), 'error')
        self.assertCode('FUSHA', lambda p: p['description'].update(body='في هذا الفيديو خطوات بسيطة ومش هتاخد وقت.'), 'warn')
        self.assertNotIn('FUSHA', self.codes(lambda p: p['description'].update(body='الخطوات بسيطة فقط ومش هتاخد وقت.')))

    def test_other_dialects_are_rejected_in_the_body_too(self):
        self.assertCode('NOT_MASRY', lambda p: p['description'].update(body='الحين نبدأ الشرح ومش هنطوّل.'), 'error')

    def test_quoted_speech_links_and_hashtags_are_left_alone(self):
        def change(p):
            p['titles'][0]['text'] = 'لما قالي «وش تبي؟» رديت بإيه'
            p['description']['hashtags'] = ['#ليش', '#يوتيوب']
        self.assertEqual([c for c in self.codes(change) if c in ('NOT_MASRY', 'FUSHA')], [])

    def test_allow_is_the_conscious_way_out(self):
        change = lambda p: p['titles'][0].update(text='مو صلاح عمل إيه في الماتش ده؟')
        self.assertCode('NOT_MASRY', change, 'error')

        def allowed(p):
            change(p)
            p['allow'] = [{'word': 'مو', 'why': 'اسم اللاعب مو صلاح'}]
        self.assertNotIn('NOT_MASRY', self.codes(allowed))
        self.assertCode('ALLOWED', allowed, 'info')

    def test_allow_without_a_reason_does_not_count(self):
        def change(p):
            p['titles'][0]['text'] = 'مو صلاح عمل إيه في الماتش ده؟'
            p['allow'] = [{'word': 'مو', 'why': ''}]
        self.assertCode('NOT_MASRY', change, 'error')

    def test_neutral_formal_text_with_no_egyptian_marker(self):
        def change(p):
            p['titles'] = [{'text': 'طريقة تنظيم العمل على القناة'}, {'text': 'خطوات تنظيم القناة'}, {'text': 'تنظيم القناة بالتفصيل'}]
            p['description']['hook'] = 'شرح تفصيلي لطريقة تنظيم العمل على القناة وترتيب الأولويات اليومية والأسبوعية.'
            p['description']['body'] = 'يتناول الفيديو طريقة ترتيب العمل وتقسيم المهام وتحديد الأولويات ومتابعة النتائج بشكل دوري.'
            p['chapters'] = [{'t': '00:00', 'title': 'المقدمة'}, {'t': '01:00', 'title': 'التنظيم'}, {'t': '02:30', 'title': 'الجدول'}, {'t': '04:00', 'title': 'الخاتمة'}]
        self.assertCode('NO_MASRY_MARKERS', change, 'warn')

    def test_lexicon_file_is_well_formed(self):
        data = json.loads((SKILL / 'scripts' / 'lexicon.json').read_text(encoding='utf-8'))
        seen = {}
        for group in ('non_egyptian', 'fusha'):
            for e in data[group]:
                self.assertTrue(e.get('from'), e)
                self.assertIn(e.get('strength', 'strong'), ('strong', 'weak'))
                forms = list(e.get('forms', [])) + list((e.get('map') or {}).keys())
                self.assertTrue(forms, e)
                if e.get('forms'):
                    self.assertTrue(e.get('masry'), 'no Egyptian replacement: %s' % e)
                for f in forms:
                    n = pack.norm_word(f)
                    self.assertTrue(pack.AR_WORD.fullmatch(n), 'not one Arabic word: %r' % f)
                    self.assertNotIn(n, seen, 'listed twice: %s' % f)
                    seen[n] = group
        good = set(pack.norm_word(w) for w in data['egyptian'])
        self.assertFalse(good & set(seen), 'word is both Egyptian and rejected')
        for w in data['safe']:
            self.assertIsNone(pack._lookup(LEX, pack.norm_word(w)))


class Outputs(Base):
    def write_pack(self, change=None):
        p = copy.deepcopy(GOOD)
        if change:
            change(p)
        (self.dir / 'pack.json').write_text(json.dumps(p, ensure_ascii=False), encoding='utf-8')
        return self.dir / 'pack.json'

    def run_cli(self, *args):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = pack.main([str(a) for a in args])
        return code, out.getvalue(), err.getvalue()

    def test_description_is_assembled_in_youtube_order(self):
        text = pack.assemble_description(GOOD)
        lines = text.split('\n')
        self.assertTrue(lines[0].startswith('لسه بتشتغل'))
        self.assertIn('00:00 الموضوع في دقيقة', lines)
        self.assertIn('02:30 الخطوة التانية: الجدول', lines)
        self.assertLess(text.index('00:00 '), text.index('https://example.com/guide'))
        self.assertTrue(text.endswith('#يوتيوب #صناعة_محتوى'))

    def test_chapter_lines_start_with_the_time(self):
        for line in pack.assemble_description(GOOD).split('\n'):
            if 'الخطوة' in line:
                self.assertRegex(line, r'^\d\d:\d\d ')

    def test_hours_format(self):
        p = copy.deepcopy(GOOD)
        p['chapters'] = [{'t': '00:00', 'title': 'أ'}, {'t': '59:30', 'title': 'ب'}, {'t': '1:02:03', 'title': 'ج'}]
        self.assertIn('1:02:03 ج', pack.assemble_description(p))

    def test_check_exit_codes(self):
        self.assertEqual(self.run_cli('check', self.write_pack())[0], 0)
        self.assertEqual(self.run_cli('check', self.write_pack(lambda p: p['chapters'][0].update(t='00:03')))[0], 1)
        self.assertEqual(self.run_cli('check', self.dir / 'nothing.json')[0], 2)
        (self.dir / 'broken.json').write_text('{not json', encoding='utf-8')
        self.assertEqual(self.run_cli('check', self.dir / 'broken.json')[0], 2)

    def test_strict_fails_on_warnings(self):
        path = self.write_pack(lambda p: p.update(goal=''))
        self.assertEqual(self.run_cli('check', path)[0], 0)
        self.assertEqual(self.run_cli('check', path, '--strict')[0], 1)

    def test_check_json_output(self):
        code, out, _ = self.run_cli('check', self.write_pack(lambda p: p['chapters'][0].update(t='00:03')), '--json')
        data = json.loads(out)
        self.assertEqual(code, 1)
        self.assertEqual(data['errors'], 1)
        self.assertEqual(data['issues'][0]['code'], 'CHAPTER_FIRST_NOT_ZERO')

    def test_build_refuses_to_write_a_broken_package(self):
        code, out, _ = self.run_cli('build', self.write_pack(lambda p: p['chapters'][0].update(t='00:03')), '--no-cover')
        self.assertEqual(code, 1)
        self.assertFalse((self.dir / 'youtube.md').exists())
        self.assertFalse((self.dir / 'description.txt').exists())

    def test_build_writes_the_files(self):
        code, out, _ = self.run_cli('build', self.write_pack(), '--no-cover')
        self.assertEqual(code, 0, out)
        desc = (self.dir / 'description.txt').read_text(encoding='utf-8')
        self.assertEqual(desc, pack.assemble_description(GOOD) + '\n')
        md = (self.dir / 'youtube.md').read_text(encoding='utf-8')
        self.assertIn('| 01:00 | الخطوة الأولى: التنظيم |', md)
        self.assertIn('إزاي ترتّب شغل قناتك في 3 خطوات', md)
        self.assertFalse((self.dir / 'cover.html').exists())

    def test_placeholders_are_listed_for_the_owner(self):
        def change(p):
            p['description']['links'] = ['قناة التليجرام: [لينك التليجرام]']
        self.run_cli('build', self.write_pack(change), '--no-cover')
        self.assertIn('[لينك التليجرام]', (self.dir / 'youtube.md').read_text(encoding='utf-8').split('محتاج تكمّله')[1])

    def test_cover_html_is_self_contained(self):
        html = pack.build_cover_html(GOOD, self.dir)
        self.assertIn('data:font/ttf;base64,', html)
        self.assertIn('رتّب قناتك', html)
        self.assertNotIn('/*__DATA__*/{}', html)
        self.assertNotIn('/*__FONT__*/', html)
        self.assertNotRegex(html, r'(src|href)="https?://')

    def test_cover_text_cannot_break_out_of_the_page(self):
        p = copy.deepcopy(GOOD)
        p['cover']['text'] = '</script><script>alert(1)</script>'
        self.assertNotIn('</script><script>alert(1)', pack.build_cover_html(p, self.dir))

    @unittest.skipUnless(pack.find_browser(), 'no Chromium-family browser on this machine')
    def test_cover_is_rendered_at_the_exact_size(self):
        code, out, _ = self.run_cli('build', self.write_pack())
        self.assertEqual(code, 0, out)
        self.assertEqual(pack.png_size(self.dir / 'cover.png'), (3840, 2160))       # what YouTube Help recommends
        self.assertEqual(pack.png_size(self.dir / 'cover-check.png'), (1280, 720))
        self.assertGreater((self.dir / 'cover.png').stat().st_size, 20000)
        self.assertLess((self.dir / 'cover.png').stat().st_size, 2 * 1024 * 1024)
        self.assertRegex(out, r'مقاس الخط المتقاس: \d+px')
        code, out, _ = self.run_cli('build', self.write_pack(), '--cover-width', '1280')
        self.assertEqual(code, 0, out)
        self.assertEqual(pack.png_size(self.dir / 'cover.png'), (1280, 720))

    @unittest.skipUnless(pack.find_browser(), 'no Chromium-family browser on this machine')
    def test_a_paragraph_on_the_cover_is_measured_as_too_small(self):
        path = self.write_pack(lambda p: p['cover'].update(text='نص طويل قوي على الغلاف مش هيتقري', highlight=[], sub='وكمان سطر تاني صغير تحت النص الكبير عشان يزحم الغلاف'))
        code, out, _ = self.run_cli('build', path)
        self.assertEqual(code, 0, out)
        self.assertIn('COVER_TEXT_SMALL', out)

    def test_timeline(self):
        code, out, _ = self.run_cli('timeline', self.dir / 'talk.srt')
        self.assertEqual(code, 0)
        self.assertIn('00:05 النهارده هنتكلم عن three حاجات مهمة', out)
        self.assertIn('04:55', out)
        (self.dir / 'plain.txt').write_text('كلام من غير توقيتات. ' * 30, encoding='utf-8')
        code, out, _ = self.run_cli('timeline', self.dir / 'plain.txt')
        self.assertIn('مفيش توقيتات', out)

    def test_long_video_is_printed_in_blocks(self):
        (self.dir / 'long.srt').write_text(srt(900, 4), encoding='utf-8')            # one hour
        code, out, _ = self.run_cli('timeline', self.dir / 'long.srt')
        body = out.split('---\n', 1)[1].strip().split('\n')
        self.assertLess(len(body), 400)
        self.assertTrue(body[-1].startswith(('59:', '58:', '57:')), body[-1][:20])

    def test_scan_one_folder_per_video(self):
        root = self.dir / 'channel'
        for name in ('ep1', 'ep2'):
            (root / name).mkdir(parents=True)
            (root / name / 'captions.srt').write_text(srt(20, 5), encoding='utf-8')
        (root / '.claude' / 'skills' / 'x').mkdir(parents=True)
        (root / '.claude' / 'skills' / 'x' / 'notes.srt').write_text(srt(20, 5), encoding='utf-8')
        found = pack.scan(root)
        self.assertEqual([f['out'].name for f in found], ['ep1', 'ep2'])
        self.assertEqual([f['done'] for f in found], [False, False])
        (root / 'ep1' / 'pack.json').write_text(json.dumps({'video': {'transcript': 'captions.srt'}}), encoding='utf-8')
        (root / 'ep1' / 'youtube.md').write_text('x', encoding='utf-8')
        self.assertEqual([f['done'] for f in pack.scan(root)], [True, False])

    def test_scan_many_transcripts_in_one_folder(self):
        root = self.dir / 'flat'
        root.mkdir()
        for name in ('a.srt', 'b.vtt'):
            (root / name).write_text(srt(20, 5), encoding='utf-8')
        (root / 'notes.txt').write_text('شوية ملاحظات مش ترانسكريبت خالص. ' * 20, encoding='utf-8')
        found = pack.scan(root)
        self.assertEqual(sorted(f['out'].name for f in found), ['a', 'b'])

    def test_scan_keeps_a_finished_video_finished_when_a_second_one_arrives(self):
        root = self.dir / 'grow'
        root.mkdir()
        (root / 'first.srt').write_text(srt(20, 5), encoding='utf-8')
        (root / 'pack.json').write_text(json.dumps({'video': {'transcript': 'first.srt'}}), encoding='utf-8')
        (root / 'youtube.md').write_text('x', encoding='utf-8')
        (root / 'second.srt').write_text(srt(20, 5), encoding='utf-8')
        state = dict((f['path'].name, f['done']) for f in pack.scan(root))
        self.assertEqual(state, {'first.srt': True, 'second.srt': False})

    def test_scan_skips_a_skill_folder(self):
        root = self.dir / 'proj'
        (root / 'tools' / 'some-skill' / 'evals' / 'files').mkdir(parents=True)
        (root / 'tools' / 'some-skill' / 'SKILL.md').write_text('---\nname: some-skill\n---\n', encoding='utf-8')
        (root / 'tools' / 'some-skill' / 'evals' / 'files' / 'sample.srt').write_text(srt(20, 5), encoding='utf-8')
        (root / 'videos').mkdir()
        (root / 'videos' / 'real.srt').write_text(srt(20, 5), encoding='utf-8')
        self.assertEqual([f['path'].name for f in pack.scan(root)], ['real.srt'])


class Shipping(unittest.TestCase):
    """What both agents need from the folder itself, whatever the scripts do."""

    def front_matter(self):
        text = (SKILL / 'SKILL.md').read_text(encoding='utf-8')
        self.assertTrue(text.startswith('---\n'), 'SKILL.md has to open with --- on its first line')
        head, body = text[4:].split('\n---\n', 1)
        return head, body

    def test_skill_md_is_one_both_agents_load(self):
        head, body = self.front_matter()
        keys = [line.split(':', 1)[0] for line in head.splitlines() if line and not line.startswith((' ', '#'))]
        self.assertEqual(keys[:2], ['name', 'description'])
        self.assertLessEqual(set(keys), set(['name', 'description', 'license', 'allowed-tools', 'metadata']))
        name = [line for line in head.splitlines() if line.startswith('name:')][0].split(':', 1)[1].strip()
        self.assertEqual(name, SKILL.name, 'the name has to equal the folder name')
        self.assertRegex(name, r'^[a-z0-9]+(-[a-z0-9]+)*$')
        desc = json.loads([line for line in head.splitlines() if line.startswith('description:')][0].split(':', 1)[1].strip())
        self.assertTrue(0 < len(desc) <= 1024, len(desc))
        self.assertNotRegex(desc, r'[<>]')
        self.assertLess(len(body.splitlines()), 500)

    def test_skill_md_body_triggers_no_substitution(self):
        """Claude Code replaces $NAME and runs !`cmd` inside a skill body before the model reads it."""
        body = self.front_matter()[1]
        self.assertNotIn('$', body)
        self.assertNotIn('!`', body)
        self.assertNotIn('```!', body)

    def test_every_file_the_skill_names_exists(self):
        body = self.front_matter()[1]
        named = set(pack.re.findall(r'\b((?:scripts|references|assets|agents)/[\w./-]+\.\w+)', body))
        self.assertTrue(named)
        for rel in sorted(named):
            self.assertTrue((SKILL / rel).is_file(), rel)

    def test_mirror_copies_exactly_the_skill(self):
        with tempfile.TemporaryDirectory() as tmp:
            dst = Path(tmp) / SKILL.name
            copied, removed = mirror.sync(SKILL, dst)
            self.assertTrue(copied)
            self.assertEqual(mirror.compare(SKILL, dst), ([], [], []))
            self.assertFalse((dst / 'evals').exists())
            self.assertFalse(list(dst.rglob('__pycache__')))
            (dst / 'SKILL.md').write_text('x', encoding='utf-8')
            (dst / 'stray.txt').write_text('x', encoding='utf-8')
            missing, different, extra = mirror.compare(SKILL, dst)
            self.assertEqual(([str(r) for r in different], [str(r) for r in extra]), (['SKILL.md'], ['stray.txt']))
            mirror.sync(SKILL, dst)
            self.assertEqual(mirror.compare(SKILL, dst), ([], [], []))

    def test_the_other_agents_copy_is_up_to_date(self):
        other = mirror.sibling(SKILL)
        if other is None or not other.is_dir():
            self.skipTest('this copy has no sibling folder for the other agent')
        missing, different, extra = mirror.compare(SKILL, other)
        self.assertEqual(([r.as_posix() for r in missing], [r.as_posix() for r in different], [r.as_posix() for r in extra]),
                         ([], [], []), 'run: python3 scripts/mirror.py')


if __name__ == '__main__':
    unittest.main(verbosity=1)
