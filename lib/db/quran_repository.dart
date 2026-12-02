import '../models/ayah.dart';
import '../models/surah.dart';

/// Read-only access to Quran data, as the screens need it.
///
/// [QuranDatabase] is the production implementation. Screens take an
/// optional repository so widget tests can supply a fake one.
abstract class QuranRepository {
  Future<List<Surah>> getAllSurahs();
  Future<Surah?> getSurahById(int id);
  Future<List<Ayah>> getAyatBySurahAndQiraat(int surahId, String qiraah);
  Future<List<Ayah>> searchAyat(String query, {String qiraah = 'hafs'});
  Future<List<Map<String, dynamic>>> getAvailableQiraat();
  Future<List<Map<String, dynamic>>> getProvenanceInfo();
}
