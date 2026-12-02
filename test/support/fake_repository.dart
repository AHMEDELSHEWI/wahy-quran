import 'package:wahy_quran/db/quran_repository.dart';
import 'package:wahy_quran/models/ayah.dart';
import 'package:wahy_quran/models/surah.dart';

/// In-memory repository for widget tests.
class FakeQuranRepository implements QuranRepository {
  FakeQuranRepository({
    this.ayahCount = 7,
    this.firstAyahText,
    this.searchResultCount = 0,
  });

  final int ayahCount;

  /// How many ayat [searchAyat] returns for any query.
  final int searchResultCount;

  /// Text of ayah 1; defaults to the same filler as the other ayat.
  final String? firstAyahText;

  static const filler = 'نص تجريبي طويل يملأ السطر لاختبار التمرير في الشاشة';

  @override
  Future<List<Surah>> getAllSurahs() async => [
        Surah(
          id: 2,
          nameAr: 'البقرة',
          nameTransliteration: 'Al-Baqarah',
          revelationType: 'medinan',
          totalAyat: ayahCount,
        ),
      ];

  @override
  Future<Surah?> getSurahById(int id) async => Surah(
        id: id,
        nameAr: 'سورة',
        nameTransliteration: '',
        revelationType: 'meccan',
        totalAyat: ayahCount,
      );

  @override
  Future<List<Ayah>> getAyatBySurahAndQiraat(
          int surahId, String qiraah) async =>
      [
        for (var n = 1; n <= ayahCount || n <= searchResultCount; n++)
          Ayah(
            id: n,
            surahId: surahId,
            ayahNumber: n,
            textUthmani:
                n == 1 && firstAyahText != null ? firstAyahText! : filler,
            riwayah: qiraah,
            sourcePrimary: 'test',
            sourceRasmReference: 'test',
            verificationStatus: 'test',
          ),
      ];

  @override
  Future<List<Ayah>> searchAyat(String query, {String qiraah = 'hafs'}) async =>
      (await getAyatBySurahAndQiraat(1, qiraah))
          .take(searchResultCount)
          .toList();

  @override
  Future<List<Map<String, dynamic>>> getAvailableQiraat() async => [
        {'id': 'hafs', 'name_ar': 'حفص عن عاصم', 'name_en': 'Hafs'},
      ];

  @override
  Future<List<Map<String, dynamic>>> getProvenanceInfo() async => [];
}
