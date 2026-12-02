import 'dart:io';
import 'dart:typed_data';

import 'package:path/path.dart' as p;

/// Copies the Quran database that ships inside the app bundle into a
/// directory SQLite can open, once per bundled [version].
///
/// Release 0.1.0 copied the database to `quran.db` only when that file did
/// not exist yet, so a corrected database in a later release never reached
/// anyone who had already opened the app. Each bundled version now gets its
/// own file; a new version is copied in and the older files are deleted.
///
/// The copy is written to a temporary file and renamed into place, so an app
/// killed mid-copy leaves no half-written database behind that would be
/// mistaken for a complete one on the next launch.
class BundledDbInstaller {
  BundledDbInstaller({
    required this.directory,
    required this.version,
    required this.loadBundledBytes,
    this.baseName = 'quran',
  });

  final Directory directory;
  final int version;
  final Future<Uint8List> Function() loadBundledBytes;
  final String baseName;

  String get installedPath =>
      p.join(directory.path, '${baseName}_v$version.db');

  /// Returns the path of the installed database, copying it first if needed.
  Future<String> ensureInstalled() async {
    final target = File(installedPath);
    if (!await target.exists()) {
      final temp = File('$installedPath.tmp');
      await temp.writeAsBytes(await loadBundledBytes(), flush: true);
      await temp.rename(target.path);
    }
    await _deleteOtherVersions();
    return target.path;
  }

  Future<void> _deleteOtherVersions() async {
    final keep = p.basename(installedPath);
    final ours = RegExp(
      '^${RegExp.escape(baseName)}(_v\\d+)?\\.db(\\.tmp|-journal|-wal|-shm)?\$',
    );
    await for (final entity in directory.list()) {
      if (entity is! File) continue;
      final name = p.basename(entity.path);
      if (name == keep || !ours.hasMatch(name)) continue;
      if (name.startsWith('$keep-')) continue; // SQLite side files of ours
      try {
        await entity.delete();
      } on FileSystemException {
        // A leftover we cannot delete is harmless: it is never opened.
      }
    }
  }
}
