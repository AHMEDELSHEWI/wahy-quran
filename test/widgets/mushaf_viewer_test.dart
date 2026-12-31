// A printed mushaf opens on the right: the next page lies to the LEFT, and
// you turn to it by moving your hand from left to right. On a phone that is
// a swipe with the finger moving right.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:wahy_quran/screens/mushaf_viewer_screen.dart';

void main() {
  Future<void> open(WidgetTester tester, {int page = 1}) async {
    await tester.pumpWidget(
      MaterialApp(home: MushafViewerScreen(initialPage: page)),
    );
    await tester.pumpAndSettle();
  }

  Future<void> swipe(WidgetTester tester, double dx) async {
    await tester.fling(find.byType(PageView), Offset(dx, 0), 1500);
    await tester.pumpAndSettle();
  }

  testWidgets('finger moving right turns to the next page', (tester) async {
    await open(tester);
    expect(find.text('صفحة 1 من 604'), findsOneWidget);

    await swipe(tester, 400);

    expect(find.text('صفحة 2 من 604'), findsOneWidget);
  });

  testWidgets('finger moving left turns back a page', (tester) async {
    await open(tester, page: 3);

    await swipe(tester, -400);

    expect(find.text('صفحة 2 من 604'), findsOneWidget);
  });

  testWidgets('jumping to a page shows that page', (tester) async {
    await open(tester, page: 300);
    expect(find.text('صفحة 300 من 604'), findsOneWidget);
  });
}
