/// Lets a reader type ordinary Arabic (with or without tashkeel) and still
/// find ayat written in the Uthmani rasm.
///
/// The rasm spells many words differently from everyday writing:
/// ٱلۡكِتَٰبُ (الكتاب), ٱلرَّحۡمَٰنِ (الرحمن), ٱلصَّلَوٰةَ (الصلاة),
/// مُوسَىٰ (موسى), إِبۡرَٰهِـۧمَ (إبراهيم), يَٰٓأَيُّهَا (يا أيها).
/// Each ayah is therefore indexed in two forms, one with the superscript
/// (dagger) alef written as a full alef and one with it dropped, because
/// everyday spelling writes it in الكتاب but not in الرحمن. Spaces are
/// removed from both the index and the query, since the rasm joins some
/// words that everyday writing separates (يَٰٓأَيُّهَا).
///
/// Known gaps, kept on purpose rather than papered over with word lists:
/// one query cannot mix the two dagger-alef treatments (الكتاب الرحمن),
/// السموات does not match the rasm ٱلسَّمَٰوَٰتِ (only السماوات does), and a
/// hamza written over a tatweel seat in the rasm (ٱلۡأَفۡـِٔدَةَ) does not
/// match its everyday spelling (الأفئدة).
class ArabicSearchNormalizer {
  ArabicSearchNormalizer._();

  static const _daggerAlef = '\u0670';

  /// Tashkeel, Quranic annotation signs, waqf marks, ۞ and ۩.
  /// The dagger alef (U+0670) is handled separately.
  static final _marks =
      RegExp('[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u08D3-\u08FF]');

  static final _whitespace = RegExp(r'[\s\u00A0\u2009\u200B-\u200F]+');

  /// Index forms of an ayah: [IndexForms.daggerAsAlef] and
  /// [IndexForms.daggerDropped].
  static IndexForms indexForms(String uthmani) {
    final base = _rasmToEveryday(uthmani);
    return IndexForms(
      daggerAsAlef: _finish(base.replaceAll(_daggerAlef, 'ا')),
      daggerDropped: _finish(base.replaceAll(_daggerAlef, '')),
    );
  }

  /// Normalised form of what the reader typed.
  static String normalizeQuery(String query) =>
      _finish(_rasmToEveryday(query).replaceAll(_daggerAlef, 'ا'));

  /// True when [normalizedQuery] occurs in either form of the ayah.
  static bool matches(IndexForms forms, String normalizedQuery) =>
      normalizedQuery.isNotEmpty &&
      (forms.daggerAsAlef.contains(normalizedQuery) ||
          forms.daggerDropped.contains(normalizedQuery));

  /// Spellings that only occur in the rasm, rewritten before marks are
  /// removed (the rules depend on which mark follows which letter).
  static String _rasmToEveryday(String text) => text
      .replaceAll('\u0640', '') // tatweel
      // waw + dagger alef + alef: ٱلرِّبَوٰاْ → الربا
      .replaceAll('و$_daggerAlef' 'ا', 'ا')
      // waw directly carrying a dagger alef: ٱلصَّلَوٰةَ → الصلاة.
      // A voweled waw (ٱلسَّمَٰوَٰتِ) has a fatha in between and is kept.
      .replaceAll('و$_daggerAlef', 'ا')
      // alef maqsura carrying a dagger alef: مُوسَىٰ → موسى
      .replaceAll('ى$_daggerAlef', 'ى')
      .replaceAll('\u06E7', 'ي') // small high yeh: إِبۡرَٰهِـۧمَ
      .replaceAll('\u06E8', 'ن'); // small high noon: نُـۨجِي

  static String _finish(String text) => text
      .replaceAll(_marks, '')
      .replaceAll(RegExp('[أإآٱ]'), 'ا')
      .replaceAll('ى', 'ي')
      .replaceAll('ة', 'ه')
      .replaceAll('ؤ', 'و')
      .replaceAll('ئ', 'ي')
      .replaceAll('ء', '')
      .replaceAll(_whitespace, '');
}

/// The two searchable forms of one ayah.
class IndexForms {
  const IndexForms({required this.daggerAsAlef, required this.daggerDropped});

  final String daggerAsAlef;
  final String daggerDropped;
}
