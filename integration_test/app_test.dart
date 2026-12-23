// Runs the real app on an Android device or emulator: real sqflite, real
// path_provider, the real bundled database, nothing faked. CI runs it on an
// emulator with Wi-Fi and mobile data switched off.
//
//   flutter test integration_test/app_test.dart -d <device>
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:wahy_quran/main.dart';

/// Pumps real frames until [finder] matches. pumpAndSettle() would wait
/// forever while a progress indicator spins, e.g. during the first-launch
/// database copy.
Future<void> pumpUntilFound(
  WidgetTester tester,
  Finder finder, {
  Duration timeout = const Duration(seconds: 90),
}) async {
  final deadline = DateTime.now().add(timeout);
  while (finder.evaluate().isEmpty) {
    if (DateTime.now().isAfter(deadline)) {
      throw TestFailure('Timed out after $timeout waiting for $finder');
    }
    await tester.pump(const Duration(milliseconds: 200));
  }
}

/// The app runs in Arabic, so the back button's tooltip is not "Back" and
/// tester.pageBack() cannot find it.
Future<void> goBack(WidgetTester tester) async {
  await tester.tap(find.byType(BackButton));
  await tester.pumpAndSettle();
}

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets(
    'a reader can open the app, read a whole surah, search and turn pages',
    (tester) async {
      final launch = Stopwatch()..start();
      await tester.pumpWidget(const WahyQuranApp());

      // First launch installs the bundled database, then lists the surahs.
      await pumpUntilFound(tester, find.text('البقرة'));
      debugPrint(
          'first launch to surah list: ${launch.elapsedMilliseconds} ms');
      expect(find.text('الفاتحة'), findsOneWidget);

      // Al-Baqarah can be read down to its last ayah, 286.
      await tester.tap(find.text('البقرة'));
      await pumpUntilFound(tester, find.text('١'));
      await tester.pumpAndSettle();
      final lastAyah = find.text('٢٨٦');
      await tester.scrollUntilVisible(
        lastAyah,
        600,
        scrollable: find
            .descendant(
              of: find.byType(SingleChildScrollView),
              matching: find.byType(Scrollable),
            )
            .first,
        maxScrolls: 400,
      );
      await tester.pumpAndSettle();
      final screen = tester.getRect(find.byType(Scaffold).last);
      expect(screen.contains(tester.getCenter(lastAyah)), isTrue,
          reason: 'ayah 286 must be on screen');
      await goBack(tester);

      // Search without tashkeel: the 6 ayat the Shamela index finds.
      await tester.tap(find.byTooltip('بحث'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextField), 'الرحمن الرحيم');
      await pumpUntilFound(tester, find.text('عدد النتائج: 6'));
      await goBack(tester);

      // Only the riwayah with a documented source is offered.
      await tester.tap(find.byTooltip('القراءة'));
      await pumpUntilFound(tester, find.text('حفص عن عاصم'));
      expect(find.text('ورش عن نافع'), findsNothing);
      await tester.tap(find.text('تأكيد'));
      await tester.pumpAndSettle();

      // Pages turn like a printed mushaf: finger moving right = next page.
      await tester.tap(find.text('فتح المصحف'));
      await pumpUntilFound(tester, find.text('صفحة 1 من 604'));
      await tester.pumpAndSettle();
      await tester.fling(find.byType(PageView), const Offset(300, 0), 1500);
      await tester.pumpAndSettle();
      expect(find.text('صفحة 2 من 604'), findsOneWidget);
    },
    timeout: const Timeout(Duration(minutes: 10)),
  );
}
