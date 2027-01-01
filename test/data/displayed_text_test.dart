// What the reader actually sees: these tests go through QuranDatabase, the
// same class the screens use, on top of the real bundled database.
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:wahy_quran/db/quran_database.dart';

import '../support/bundled_db.dart';

void main() {
  late Database db;
  late QuranDatabase repo;

  setUpAll(() async {
    db = await openBundledDb();
    repo = QuranDatabase.withDatabase(db);
  });
  tearDownAll(() => db.close());

  test('Hafs is shown from the documented source (Tanzil), verbatim', () async {
    for (final surah in [1, 2, 9, 114]) {
      final shown = await repo.getAyatBySurahAndQiraat(surah, 'hafs');
      final tanzil = await db.query('ayat',
          where: 'surah_id = ?', whereArgs: [surah], orderBy: 'ayah_number');

      expect(shown.map((a) => a.textUthmani).toList(),
          tanzil.map((r) => r['text_uthmani']).toList(),
          reason: 'surah $surah');
      expect(shown.map((a) => a.sourcePrimary).toSet(), {'tanzil_uthmani'});
    }
  });

  test('no riwayah shows the ayah number twice', () async {
    // The UI draws its own ayah-number badge, so the text itself must not end
    // in a number.
    final endsWithNumber = RegExp(r'[\u0660-\u0669]\s*$');
    for (final riwayah in ['hafs', 'warsh', 'qaloon', 'doori', 'shouba']) {
      for (final surah in [1, 2, 112]) {
        final ayat = await repo.getAyatBySurahAndQiraat(surah, riwayah);
        expect(ayat, isNotEmpty, reason: '$riwayah $surah');
        for (final ayah in ayat) {
          expect(endsWithNumber.hasMatch(ayah.textUthmani), isFalse,
              reason: '$riwayah ${ayah.surahId}:${ayah.ayahNumber} '
                  '"${ayah.textUthmani}"');
        }
      }
    }
  });

  test('an ayah never claims a source or rasm reference it did not come from',
      () async {
    final warsh = await repo.getAyatBySurahAndQiraat(1, 'warsh');
    expect(warsh, isNotEmpty);
    for (final ayah in warsh) {
      expect(ayah.riwayah, 'warsh');
      expect(ayah.sourcePrimary, isNot('tanzil_uthmani'));
      expect(ayah.sourceRasmReference, isNot('madinah_mushaf_1405h'));
    }
  });

  test('only riwayat with a documented source are offered by default',
      () async {
    final offered = await repo.getAvailableQiraat();
    expect(offered.map((q) => q['id']).toList(), ['hafs']);
  });
}
