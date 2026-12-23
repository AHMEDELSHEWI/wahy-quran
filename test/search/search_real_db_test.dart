// Search behaviour on the real bundled text. The expected result sets come
// from an independent search engine (the Shamela library's Quran index, run
// on 2026-12-02), not from this code.
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:wahy_quran/db/quran_database.dart';

import '../support/bundled_db.dart';

/// Shamela: «الرحمن الرحيم» → 6 hits.
const rahmanRahim = {'1:1', '1:3', '2:163', '27:30', '41:2', '59:22'};

/// Shamela: «ياأيها الذين آمنوا» → 90 hits for the three words anywhere in the
/// ayah. 4:47 has them apart («يا أيها الذين أوتوا الكتاب آمنوا»), so the
/// contiguous phrase occurs in the other 89.
const yaAyyuhaAllathinaAmanu = {
  '2:104',
  '2:153',
  '2:172',
  '2:178',
  '2:183',
  '2:208',
  '2:254',
  '2:264',
  '2:267',
  '2:278',
  '2:282',
  '3:100',
  '3:102',
  '3:118',
  '3:130',
  '3:149',
  '3:156',
  '3:200',
  '4:19',
  '4:29',
  '4:43',
  '4:59',
  '4:71',
  '4:94',
  '4:135',
  '4:136',
  '4:144',
  '5:1',
  '5:2',
  '5:6',
  '5:8',
  '5:11',
  '5:35',
  '5:51',
  '5:54',
  '5:57',
  '5:87',
  '5:90',
  '5:94',
  '5:95',
  '5:101',
  '5:105',
  '5:106',
  '8:15',
  '8:20',
  '8:24',
  '8:27',
  '8:29',
  '8:45',
  '9:23',
  '9:28',
  '9:34',
  '9:38',
  '9:119',
  '9:123',
  '22:77',
  '24:21',
  '24:27',
  '24:58',
  '33:9',
  '33:41',
  '33:49',
  '33:53',
  '33:56',
  '33:69',
  '33:70',
  '47:7',
  '47:33',
  '49:1',
  '49:2',
  '49:6',
  '49:11',
  '49:12',
  '57:28',
  '58:9',
  '58:11',
  '58:12',
  '59:18',
  '60:1',
  '60:10',
  '60:13',
  '61:2',
  '61:10',
  '61:14',
  '62:9',
  '63:9',
  '64:14',
  '66:6',
  '66:8',
};

void main() {
  late Database db;
  late QuranDatabase repo;

  setUpAll(() async {
    db = await openBundledDb();
    repo = QuranDatabase.withDatabase(db);
  });
  tearDownAll(() => db.close());

  Future<Set<String>> search(String query) async => {
        for (final a in await repo.searchAyat(query))
          ayahKey(a.surahId, a.ayahNumber),
      };

  test('the expected sets are what Shamela reported', () {
    expect(rahmanRahim, hasLength(6));
    expect(yaAyyuhaAllathinaAmanu, hasLength(89));
  });

  test('«الرحمن الرحيم» typed without tashkeel finds exactly the 6 ayat',
      () async {
    expect(await search('الرحمن الرحيم'), rahmanRahim);
  });

  test('«يا أيها الذين آمنوا» finds exactly the 89 ayat', () async {
    expect(await search('يا أيها الذين آمنوا'), yaAyyuhaAllathinaAmanu);
  });

  test('everyday spelling finds words written differently in the rasm',
      () async {
    expect(await search('الكتاب'), contains('2:2')); // ٱلۡكِتَٰبُ
    expect(await search('الصلاة'), contains('2:3')); // ٱلصَّلَوٰةَ
    expect(await search('إبراهيم'), contains('2:124')); // إِبۡرَٰهِـۧمَ
    expect(await search('موسى'), contains('2:51')); // مُوسَىٰٓ
    expect(await search('الربا'), contains('2:275')); // ٱلرِّبَوٰاْ
    expect(await search('القرآن'), contains('2:185')); // ٱلۡقُرۡءَانُ
  });

  test('a query with tashkeel is matched like one without', () async {
    expect(await search('الرَّحْمَنِ الرَّحِيمِ'), rahmanRahim);
  });

  test('blank or diacritics-only queries return nothing', () async {
    expect(await search('   '), isEmpty);
    expect(await search('\u064E\u064F\u0650'), isEmpty); // fatha, damma, kasra
  });
}
