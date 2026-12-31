// Integrity of the Hafs text that ships in assets/db/quran.db.
//
// Nothing here compares the database with itself. Each expectation comes
// from somewhere else:
//   * the Kufan ayah count of every surah, written out independently and
//     cross-checked against ayah ids reported by the Shamela library;
//   * a second, independent digitisation of the same mushaf that already
//     sits in the database (ayat_multi, KFGQPC format), compared letter by
//     letter with the Tanzil text the app displays.
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

import '../support/bundled_db.dart';

/// Ayah count of each surah in the Kufan count ('adad al-Kufi), which the
/// Hafs 'an 'Asim mushaf follows. Index 0 is al-Fatiha.
const kufiAyahCounts = <int>[
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, //  1-10
  123, 111, 43, 52, 99, 128, 111, 110, 98, 135, // 11-20
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60, //    21-30
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85, //      31-40
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45, //       41-50
  60, 49, 62, 55, 78, 96, 29, 22, 24, 13, //       51-60
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44, //       61-70
  28, 28, 20, 56, 40, 31, 50, 40, 46, 42, //       71-80
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20, //       81-90
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11, //            91-100
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3, //               101-110
  5, 4, 5, 6, //                                  111-114
];

/// The only ayat where the two digitisations still differ once rendering
/// characters are removed. Both differences are two encodings of the same
/// written mark; the Shamela library's KFGQPC rendering sides with the
/// KFGQPC form in both. The displayed (Tanzil) text is deliberately left
/// unchanged: Tanzil's terms of use forbid editing the text, and settling
/// which encoding to show needs a qualified reviewer.
const knownEncodingVariants = <String, String>{
  '2:72': 'فادّارأتم: Tanzil writes dagger alef + HAMZA ABOVE without a sukun '
      '(and a THIN SPACE); KFGQPC writes HAMZA + sukun.',
  '11:41': 'مجراها, imala mark: Tanzil U+065C VOWEL SIGN DOT BELOW; '
      'KFGQPC U+06EA EMPTY CENTRE LOW STOP.',
};

/// Removes characters that only affect rendering, not the text: tatweel,
/// no-break space, thin space and ordinary spaces.
String withoutRenderingCharacters(String text) =>
    text.replaceAll(RegExp(r'[\u0640\u00A0\u2009\s]'), '');

/// KFGQPC-format rows end with the ayah number, which their font draws as
/// the end-of-ayah ornament.
String withoutTrailingAyahNumber(String text) =>
    text.replaceFirst(RegExp(r'[\u00A0\s]*[\u0660-\u0669]+\s*$'), '');

void main() {
  late Database db;

  setUpAll(() async => db = await openBundledDb());
  tearDownAll(() => db.close());

  test('the independent count table is itself consistent', () {
    int ayahId(int surah, int ayah) =>
        kufiAyahCounts.take(surah - 1).fold(0, (a, b) => a + b) + ayah;

    expect(kufiAyahCounts, hasLength(114));
    expect(kufiAyahCounts.fold(0, (a, b) => a + b), 6236);
    // Cumulative ayah ids reported by the Shamela library (shamela_get_aya).
    expect(ayahId(2, 72), 79);
    expect(ayahId(11, 41), 1514);
    expect(ayahId(37, 164), 3952);
    expect(ayahId(41, 47), 4265);
  });

  test('every surah has its Kufan ayah count, numbered 1..n without gaps',
      () async {
    final rows = await db.rawQuery('''
      SELECT surah_id, COUNT(*) AS n, MIN(ayah_number) AS lo,
             MAX(ayah_number) AS hi, COUNT(DISTINCT ayah_number) AS distinct_n
      FROM ayat GROUP BY surah_id ORDER BY surah_id''');

    expect(rows, hasLength(114));
    for (final row in rows) {
      final surah = row['surah_id'] as int;
      final expected = kufiAyahCounts[surah - 1];
      expect(row['n'], expected, reason: 'ayah count of surah $surah');
      expect(row['distinct_n'], expected, reason: 'duplicates in $surah');
      expect(row['lo'], 1, reason: 'first ayah of surah $surah');
      expect(row['hi'], expected, reason: 'last ayah of surah $surah');
    }
  });

  test('surah metadata agrees with the Kufan count', () async {
    final rows = await db.query('surahs', orderBy: 'id');
    expect(rows, hasLength(114));
    for (final row in rows) {
      final surah = row['id'] as int;
      expect(row['total_ayat'], kufiAyahCounts[surah - 1],
          reason: 'surahs.total_ayat for surah $surah');
    }
  });

  test('no ayah text is empty or carries a baked-in ayah number', () async {
    final rows = await db
        .query('ayat', columns: ['surah_id', 'ayah_number', 'text_uthmani']);
    for (final row in rows) {
      final text = row['text_uthmani'] as String;
      final key = ayahKey(row['surah_id'] as int, row['ayah_number'] as int);
      expect(text.trim(), isNotEmpty, reason: key);
      expect(RegExp(r'[0-9\u0660-\u0669\u06F0-\u06F9]').hasMatch(text), isFalse,
          reason: '$key contains digits');
    }
  });

  test(
      'two independent digitisations of the Hafs text agree letter for '
      'letter, except two documented encoding variants', () async {
    final tanzil = {
      for (final r in await db.query('ayat'))
        ayahKey(r['surah_id'] as int, r['ayah_number'] as int):
            r['text_uthmani'] as String,
    };
    final kfgqpc = {
      for (final r in await db
          .query('ayat_multi', where: 'qiraat_id = ?', whereArgs: ['hafs']))
        ayahKey(r['surah_id'] as int, r['ayah_number'] as int):
            withoutTrailingAyahNumber(r['text'] as String),
    };

    expect(kfgqpc.keys.toSet(), tanzil.keys.toSet());

    final differing = <String>{
      for (final key in tanzil.keys)
        if (withoutRenderingCharacters(tanzil[key]!) !=
            withoutRenderingCharacters(kfgqpc[key]!))
          key,
    };
    expect(differing, knownEncodingVariants.keys.toSet(),
        reason: 'A new difference means one of the two texts changed. Do not '
            'add it to the list without finding out which one, and why.');
  });
}
