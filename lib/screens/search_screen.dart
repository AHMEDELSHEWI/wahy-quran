import 'dart:async';
import 'package:flutter/material.dart';

import '../db/quran_database.dart';
import '../db/quran_repository.dart';
import '../models/ayah.dart';
import 'surah_screen.dart';

class SearchScreen extends StatefulWidget {
  final QuranRepository? repository;

  const SearchScreen({super.key, this.repository});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final TextEditingController _controller = TextEditingController();
  List<Ayah> _results = [];
  bool _loading = false;
  Timer? _debounce;

  QuranRepository get _repo => widget.repository ?? QuranDatabase.instance;

  void _onChanged(String value) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () async {
      setState(() => _loading = true);
      final results = await _repo.searchAyat(value);
      if (!mounted) return;
      setState(() {
        _results = results;
        _loading = false;
      });
    });
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(
          title: TextField(
            controller: _controller,
            autofocus: true,
            textDirection: TextDirection.rtl,
            decoration: const InputDecoration(
              hintText: 'ابحث في آيات القرآن الكريم...',
              border: InputBorder.none,
            ),
            onChanged: _onChanged,
          ),
        ),
        body: _loading
            ? const Center(child: CircularProgressIndicator())
            : _results.isEmpty
                ? Center(
                    child: Text(
                      _controller.text.isEmpty
                          ? 'اكتب كلمة للبحث عنها في القرآن الكريم'
                          : 'لا توجد نتائج',
                    ),
                  )
                : Column(
                    children: [
                      Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                        child: Align(
                          alignment: AlignmentDirectional.centerStart,
                          child: Text(resultCountLabel(_results.length)),
                        ),
                      ),
                      Expanded(
                        child: ListView.separated(
                          itemCount: _results.length,
                          separatorBuilder: (_, __) => const Divider(height: 1),
                          itemBuilder: (context, index) {
                            final ayah = _results[index];
                            return ListTile(
                              title: Text(
                                ayah.textUthmani,
                                textDirection: TextDirection.rtl,
                                style: const TextStyle(fontSize: 18),
                              ),
                              subtitle: Text(
                                'سورة رقم ${ayah.surahId} - الآية ${ayah.ayahNumber}',
                              ),
                              onTap: () {
                                Navigator.of(context).push(
                                  MaterialPageRoute(
                                    builder: (_) => SurahScreen(
                                      surahId: ayah.surahId,
                                      repository: widget.repository,
                                    ),
                                  ),
                                );
                              },
                            );
                          },
                        ),
                      ),
                    ],
                  ),
      ),
    );
  }
}

/// How many ayat matched. The repository returns at most 200.
String resultCountLabel(int count) =>
    count >= 200 ? 'عدد النتائج: أول 200 آية' : 'عدد النتائج: $count';
