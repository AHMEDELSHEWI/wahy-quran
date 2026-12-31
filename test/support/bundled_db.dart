import 'dart:io';

import 'package:sqflite_common_ffi/sqflite_ffi.dart';

/// Path of the database exactly as it ships inside the app bundle.
const bundledDbPath = 'assets/db/quran.db';

/// Opens the shipped database read-only through SQLite FFI, so tests run the
/// app's real queries against the real data instead of a hand-made fixture.
Future<Database> openBundledDb() {
  sqfliteFfiInit();
  return databaseFactoryFfi.openDatabase(
    File(bundledDbPath).absolute.path,
    options: OpenDatabaseOptions(readOnly: true, singleInstance: false),
  );
}

/// "surah:ayah" key used by tests to compare sets of ayat.
String ayahKey(int surah, int ayah) => '$surah:$ayah';
