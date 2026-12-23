import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:wahy_quran/screens/search_screen.dart';

import '../support/fake_repository.dart';

void main() {
  testWidgets('search says how many ayat it found', (tester) async {
    final repo = FakeQuranRepository(searchResultCount: 6);
    await tester.pumpWidget(MaterialApp(home: SearchScreen(repository: repo)));

    await tester.enterText(find.byType(TextField), 'الرحمن الرحيم');
    await tester.pump(const Duration(milliseconds: 300)); // debounce
    await tester.pumpAndSettle();

    expect(find.text('عدد النتائج: 6'), findsOneWidget);
  });

  test('the count admits when results were cut off at 200', () {
    expect(resultCountLabel(6), 'عدد النتائج: 6');
    expect(resultCountLabel(200), 'عدد النتائج: أول 200 آية');
  });
}
