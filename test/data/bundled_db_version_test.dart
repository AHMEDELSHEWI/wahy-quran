// Release 0.1.0 copied the bundled database once and never again, so a
// corrected database in a later release never reached existing users.
// These tests pin the fix.
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:wahy_quran/db/bundled_db_installer.dart';
import 'package:wahy_quran/db/quran_database.dart';

import '../support/bundled_db.dart';

void main() {
  test('the bundled database is the one its version number promises', () {
    final digest =
        sha256.convert(File(bundledDbPath).readAsBytesSync()).toString();
    expect(digest, QuranDatabase.bundledDbSha256,
        reason: 'assets/db/quran.db changed. Bump '
            'QuranDatabase.bundledDbVersion and set bundledDbSha256 to '
            '$digest, or installed users will keep the old database.');
  });

  group('BundledDbInstaller', () {
    late Directory dir;

    setUp(() async => dir = await Directory.systemTemp.createTemp('wahy_db_'));
    tearDown(() => dir.delete(recursive: true));

    BundledDbInstaller installer(int version, List<int> bytes,
            {void Function()? onLoad}) =>
        BundledDbInstaller(
          directory: dir,
          version: version,
          loadBundledBytes: () async {
            onLoad?.call();
            return Uint8List.fromList(bytes);
          },
        );

    File file(String name) => File('${dir.path}/$name');

    test('first launch copies the bundled database', () async {
      final path = await installer(2, [1, 2, 3]).ensureInstalled();

      expect(path, endsWith('quran_v2.db'));
      expect(File(path).readAsBytesSync(), [1, 2, 3]);
    });

    test('an update replaces the copy left behind by release 0.1.0', () async {
      file('quran.db').writeAsBytesSync([9, 9, 9]);

      final path = await installer(2, [1, 2, 3]).ensureInstalled();

      expect(File(path).readAsBytesSync(), [1, 2, 3]);
      expect(file('quran.db').existsSync(), isFalse);
    });

    test('a newer bundled version reaches installed users', () async {
      await installer(2, [1]).ensureInstalled();

      final path = await installer(3, [2]).ensureInstalled();

      expect(File(path).readAsBytesSync(), [2]);
      expect(file('quran_v2.db').existsSync(), isFalse);
    });

    test('the same version is not copied twice', () async {
      var loads = 0;
      await installer(2, [1], onLoad: () => loads++).ensureInstalled();
      await installer(2, [1], onLoad: () => loads++).ensureInstalled();

      expect(loads, 1);
    });

    test('a copy interrupted mid-write is redone, not trusted', () async {
      file('quran_v2.db.tmp').writeAsBytesSync([7]);

      final path = await installer(2, [1, 2, 3]).ensureInstalled();

      expect(File(path).readAsBytesSync(), [1, 2, 3]);
      expect(file('quran_v2.db.tmp').existsSync(), isFalse);
    });

    test('files that are not ours are left alone', () async {
      file('bookmarks.json').writeAsStringSync('{}');
      file('quran_notes.txt').writeAsStringSync('');

      await installer(2, [1]).ensureInstalled();

      expect(file('bookmarks.json').existsSync(), isTrue);
      expect(file('quran_notes.txt').existsSync(), isTrue);
    });
  });
}
