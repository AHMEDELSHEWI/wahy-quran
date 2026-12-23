import 'dart:async';

import 'package:flutter/services.dart' show rootBundle;
import 'package:path_provider/path_provider.dart';
import 'package:sqflite/sqflite.dart';

import '../config/feature_flags.dart';
import '../models/ayah.dart';
import '../models/surah.dart';
import '../search/arabic_search_normalizer.dart';
import 'bundled_db_installer.dart';
import 'quran_repository.dart';

/// Access point to the offline Quran database.
///
/// The database ships inside the app bundle (assets/db/quran.db), so the app
/// works offline from the first launch. It is copied once per bundled
/// version into the app's documents directory (see [BundledDbInstaller]) and
/// opened read-only: the app never writes to the Quran text.
class QuranDatabase implements QuranRepository {
  QuranDatabase._internal() : _injected = null;
  static final QuranDatabase instance = QuranDatabase._internal();

  /// Wraps an already-open database. Used by tests, which open the real
  /// bundled `assets/db/quran.db` through sqflite_common_ffi.
  QuranDatabase.withDatabase(Database db) : _injected = db;

  /// Version of the bundled database. Bump it whenever assets/db/quran.db
  /// changes, and update [bundledDbSha256] to match:
  /// test/data/bundled_db_version_test.dart fails until both agree with the
  /// file, so a changed database cannot ship under an old version number
  /// (installed users would never receive it).
  static const int bundledDbVersion = 2;

  /// SHA-256 of assets/db/quran.db for [bundledDbVersion].
  static const String bundledDbSha256 =
      '3afad63e5bb23a75102275ec4f933578758a0f560af5f1b54613c4c084a1accd';

  static const String _dbAssetPath = 'assets/db/quran.db';
  static const String _hafs = 'hafs';

  final Database? _injected;
  static Future<Database>? _opening;

  /// Search index per riwayah, built on first search.
  final Map<String, Future<List<_IndexedAyah>>> _searchIndex = {};

  Future<Database> get database {
    final injected = _injected;
    if (injected != null) return Future.value(injected);
    // One shared future, so screens that ask at the same time at startup do
    // not race to copy and open the file twice. A failed attempt is not
    // cached, so the next call tries again.
    return _opening ??= _open().catchError((Object error, StackTrace stack) {
      _opening = null;
      Error.throwWithStackTrace(error, stack);
    });
  }

  Future<Database> _open() async {
    final installer = BundledDbInstaller(
      directory: await getApplicationDocumentsDirectory(),
      version: bundledDbVersion,
      loadBundledBytes: () async {
        final data = await rootBundle.load(_dbAssetPath);
        return data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes);
      },
    );
    return openReadOnlyDatabase(await installer.ensureInstalled());
  }

  static bool _isHafs(String qiraah) =>
      qiraah == _hafs || qiraah == 'hafs_an_asim';

  // ---------- Surah queries ----------

  @override
  Future<List<Surah>> getAllSurahs() async {
    final db = await database;
    final maps = await db.query('surahs', orderBy: 'id ASC');
    return maps.map((m) => Surah.fromMap(m)).toList();
  }

  @override
  Future<Surah?> getSurahById(int id) async {
    final db = await database;
    final maps = await db.query('surahs', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Surah.fromMap(maps.first);
  }

  // ---------- Ayah queries ----------

  /// Hafs ayat of a surah from the `ayat` table: the Tanzil Uthmani text,
  /// whose source and licence are recorded in `data_provenance`.
  Future<List<Ayah>> getAyatBySurah(int surahId) async {
    final db = await database;
    final maps = await db.query(
      'ayat',
      where: 'surah_id = ?',
      whereArgs: [surahId],
      orderBy: 'ayah_number ASC',
    );
    return maps.map((m) => Ayah.fromMap(m)).toList();
  }

  Future<Ayah?> getAyah(int surahId, int ayahNumber) async {
    final db = await database;
    final maps = await db.query(
      'ayat',
      where: 'surah_id = ? AND ayah_number = ?',
      whereArgs: [surahId, ayahNumber],
    );
    if (maps.isEmpty) return null;
    return Ayah.fromMap(maps.first);
  }

  /// Ayat of a surah in the given riwayah.
  ///
  /// Hafs always comes from `ayat` (documented source). The other riwayat
  /// come from `ayat_multi`, whose source is not recorded; each ayah says so
  /// in its provenance fields, and the riwayah number system is kept (Warsh
  /// and Qalun count 6214 ayat, not 6236).
  @override
  Future<List<Ayah>> getAyatBySurahAndQiraat(int surahId, String qiraah) async {
    if (_isHafs(qiraah)) return getAyatBySurah(surahId);
    final db = await database;
    final maps = await db.query(
      'ayat_multi',
      columns: ['id', 'surah_id', 'ayah_number', 'qiraat_id', 'text'],
      where: 'surah_id = ? AND qiraat_id = ?',
      whereArgs: [surahId, qiraah],
      orderBy: 'ayah_number ASC',
    );
    return maps.map((m) => Ayah.fromUnverifiedVariantRow(m)).toList();
  }

  /// Finds ayat containing [query], ignoring tashkeel and the spelling
  /// differences between the Uthmani rasm and everyday writing
  /// (see [ArabicSearchNormalizer]). Returns at most 200 ayat, in mushaf
  /// order.
  @override
  Future<List<Ayah>> searchAyat(String query, {String qiraah = _hafs}) async {
    final normalized = ArabicSearchNormalizer.normalizeQuery(query);
    if (normalized.isEmpty) return [];
    final key = _isHafs(qiraah) ? _hafs : qiraah;
    final index = await (_searchIndex[key] ??= _buildSearchIndex(key));
    return [
      for (final entry in index)
        if (ArabicSearchNormalizer.matches(entry.forms, normalized)) entry.ayah,
    ].take(200).toList();
  }

  Future<List<_IndexedAyah>> _buildSearchIndex(String qiraah) async {
    final List<Ayah> ayat;
    if (qiraah == _hafs) {
      final db = await database;
      final maps =
          await db.query('ayat', orderBy: 'surah_id ASC, ayah_number ASC');
      ayat = maps.map((m) => Ayah.fromMap(m)).toList();
    } else {
      final db = await database;
      final maps = await db.query(
        'ayat_multi',
        columns: ['id', 'surah_id', 'ayah_number', 'qiraat_id', 'text'],
        where: 'qiraat_id = ?',
        whereArgs: [qiraah],
        orderBy: 'surah_id ASC, ayah_number ASC',
      );
      ayat = maps.map((m) => Ayah.fromUnverifiedVariantRow(m)).toList();
    }
    return [
      for (final ayah in ayat)
        _IndexedAyah(ayah, ArabicSearchNormalizer.indexForms(ayah.textUthmani)),
    ];
  }

  // ---------- Riwayat ----------

  /// Riwayat the reader may choose from.
  ///
  /// Only Hafs has a documented source. The others are offered only when
  /// the app is built with [kShowUnverifiedQiraat], and are then marked
  /// `provenance_documented: false` so the picker can say so.
  @override
  Future<List<Map<String, dynamic>>> getAvailableQiraat() async {
    final db = await database;
    List<Map<String, dynamic>> rows;
    try {
      rows = await db.query('qiraat');
    } on DatabaseException {
      rows = [
        {'id': _hafs, 'name_en': 'Hafs an Asim'},
      ];
    }
    final offered = [
      for (final row in rows)
        if (row['id'] == _hafs || kShowUnverifiedQiraat)
          {
            ...row,
            'name_ar': Ayah.riwayahLabelAr(row['id'] as String),
            'provenance_documented': row['id'] == _hafs,
          },
    ];
    // Hafs first, then the others in a stable order.
    offered.sort((a, b) {
      if (a['id'] == _hafs) return -1;
      if (b['id'] == _hafs) return 1;
      return (a['id'] as String).compareTo(b['id'] as String);
    });
    return offered;
  }

  // ---------- Provenance ----------

  @override
  Future<List<Map<String, dynamic>>> getProvenanceInfo() async {
    final db = await database;
    return db.query('data_provenance');
  }
}

class _IndexedAyah {
  const _IndexedAyah(this.ayah, this.forms);

  final Ayah ayah;
  final IndexForms forms;
}
