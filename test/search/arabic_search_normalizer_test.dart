import 'package:flutter_test/flutter_test.dart';
import 'package:wahy_quran/search/arabic_search_normalizer.dart';

bool finds(String query, String uthmani) => ArabicSearchNormalizer.matches(
      ArabicSearchNormalizer.indexForms(uthmani),
      ArabicSearchNormalizer.normalizeQuery(query),
    );

void main() {
  group('rasm spellings found by everyday spelling', () {
    test('a voweled waw stays a waw: السماوات', () {
      expect(finds('السماوات', 'ٱلسَّمَٰوَٰتِ'), isTrue);
    });

    test('a waw carrying the dagger alef reads as alef: الحياة', () {
      expect(finds('الحياة', 'ٱلۡحَيَوٰةِ'), isTrue);
    });

    test('hamza on its own and on a seat: آمنوا, شيء', () {
      expect(finds('آمنوا', 'ءَامَنُواْ'), isTrue);
      expect(finds('شيء', 'شَيۡءٖ'), isTrue);
    });
  });

  // Known gaps. They are documented in ArabicSearchNormalizer; if one gets
  // fixed, flip the expectation and update the documentation with it.
  group('known gaps', () {
    test('السموات does not match ٱلسَّمَٰوَٰتِ (only السماوات does)', () {
      expect(finds('السموات', 'ٱلسَّمَٰوَٰتِ'), isFalse);
    });

    test('one query cannot mix both dagger-alef treatments', () {
      expect(finds('الكتاب الرحمن', 'ٱلۡكِتَٰبُ ٱلرَّحۡمَٰنِ'), isFalse);
    });
  });
}
