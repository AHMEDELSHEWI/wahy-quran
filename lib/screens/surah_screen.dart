import 'package:flutter/material.dart';

import '../db/quran_database.dart';
import '../db/quran_repository.dart';
import '../models/ayah.dart';
import '../models/surah.dart';
import '../widgets/ayah_tile.dart';

class SurahScreen extends StatefulWidget {
  final int surahId;
  final String qiraat;
  final QuranRepository? repository;

  const SurahScreen({
    super.key,
    required this.surahId,
    this.qiraat = 'hafs',
    this.repository,
  });

  @override
  State<SurahScreen> createState() => _SurahScreenState();
}

class _SurahScreenState extends State<SurahScreen> {
  late Future<_SurahData> _dataFuture;

  /// The basmalah exactly as al-Fatiha 1:1 in the Tanzil Uthmani text.
  static const _basmalah = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';

  QuranRepository get _repo => widget.repository ?? QuranDatabase.instance;

  @override
  void initState() {
    super.initState();
    _dataFuture = _load();
  }

  Future<_SurahData> _load() async {
    final surah = await _repo.getSurahById(widget.surahId);
    final ayat = await _repo.getAyatBySurahAndQiraat(
      widget.surahId,
      widget.qiraat,
    );
    return _SurahData(surah: surah, ayat: ayat);
  }

  /// Every surah but at-Tawba opens with the basmalah. Whether it is a
  /// numbered ayah depends on the counting system: in Hafs (Kufan count) it
  /// is ayah 1 of al-Fatiha, in the Madani and Basri counts it is not. So the
  /// header is shown unless the surah's first ayah already is the basmalah.
  bool _showBasmalahHeader(List<Ayah> ayat) {
    if (widget.surahId == 9) return false;
    if (ayat.isEmpty) return true;
    return !ayat.first.textUthmani.trimLeft().startsWith('بِسۡمِ');
  }

  void _showAyahDetails(Ayah ayah) {
    showModalBottomSheet(
      context: context,
      builder: (context) => Directionality(
        textDirection: TextDirection.rtl,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'الآية ${ayah.ayahNumber}',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              Text('الرواية: ${ayah.riwayahAr}'),
              Text('مرجع الرسم: ${ayah.sourceRasmReferenceAr}'),
              const SizedBox(height: 4),
              Text(
                'حالة التحقق: ${ayah.verificationStatusAr}',
                style: TextStyle(
                  color: ayah.hasDocumentedSource
                      ? Colors.orange.shade800
                      : Colors.red.shade800,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(
          title: FutureBuilder<_SurahData>(
            future: _dataFuture,
            builder: (context, snapshot) {
              final name = snapshot.data?.surah?.nameAr ?? '...';
              return Text(name);
            },
          ),
        ),
        body: FutureBuilder<_SurahData>(
          future: _dataFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const Center(child: CircularProgressIndicator());
            }
            if (snapshot.hasError) {
              return Center(child: Text('خطأ: ${snapshot.error}'));
            }
            final ayat = snapshot.data!.ayat;
            return SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_showBasmalahHeader(ayat))
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Text(
                        _basmalah,
                        textAlign: TextAlign.center,
                        style: Theme.of(context)
                            .textTheme
                            .headlineSmall
                            ?.copyWith(fontFamily: 'AmiriQuran'),
                      ),
                    ),
                  Wrap(
                    textDirection: TextDirection.rtl,
                    children: [
                      for (final ayah in ayat)
                        AyahTile(
                          ayah: ayah,
                          onLongPress: () => _showAyahDetails(ayah),
                        ),
                    ],
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _SurahData {
  final Surah? surah;
  final List<Ayah> ayat;
  _SurahData({required this.surah, required this.ayat});
}
