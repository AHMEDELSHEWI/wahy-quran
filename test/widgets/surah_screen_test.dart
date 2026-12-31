import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:wahy_quran/screens/surah_screen.dart';

import '../support/fake_repository.dart';

void main() {
  testWidgets('a long surah can be scrolled to its last ayah', (tester) async {
    final repo = FakeQuranRepository(ayahCount: 286);
    await tester.pumpWidget(
      MaterialApp(home: SurahScreen(surahId: 2, repository: repo)),
    );
    await tester.pumpAndSettle();

    final lastAyahBadge = find.text('٢٨٦');
    await tester.scrollUntilVisible(
      lastAyahBadge,
      500,
      scrollable: find.byType(Scrollable).first,
    );

    expect(lastAyahBadge, findsOneWidget);
    final screen = tester.getRect(find.byType(Scaffold));
    expect(screen.contains(tester.getCenter(lastAyahBadge)), isTrue,
        reason: 'the last ayah must be on screen, not painted off it');
  });

  testWidgets('al-Fatiha shows the basmalah header when it is not ayah 1',
      (tester) async {
    // In the Madani and Basri counts the basmalah of al-Fatiha is not a
    // numbered ayah, so ayah 1 is «الحمد لله رب العالمين».
    final repo = FakeQuranRepository(
      ayahCount: 7,
      firstAyahText: 'اِ۬لْحَمْدُ لِلهِ رَبِّ اِ۬لْعَٰلَمِينَ',
    );
    await tester.pumpWidget(
      MaterialApp(
        home: SurahScreen(surahId: 1, qiraat: 'warsh', repository: repo),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.textContaining('بِسۡمِ ٱللَّهِ'), findsOneWidget);
  });

  testWidgets('al-Fatiha in Hafs does not repeat the basmalah', (tester) async {
    // In the Kufan count the basmalah is ayah 1 itself.
    final repo = FakeQuranRepository(
      ayahCount: 7,
      firstAyahText: 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ',
    );
    await tester.pumpWidget(
      MaterialApp(home: SurahScreen(surahId: 1, repository: repo)),
    );
    await tester.pumpAndSettle();

    // Only the ayah itself; no separate header.
    expect(find.textContaining('بِسۡمِ ٱللَّهِ', findRichText: true),
        findsOneWidget);
  });
}
