class Ayah {
  final int id;
  final int surahId;
  final int ayahNumber;
  final String textUthmani;
  final String riwayah;
  final String sourcePrimary;
  final String sourceRasmReference;
  final String verificationStatus;

  /// Provenance values of an ayah whose source is not recorded anywhere.
  static const String undocumentedSource = 'undocumented_source';
  static const String undocumentedRasmReference = 'undocumented';
  static const String notVerified = 'not_verified_source_undocumented';

  Ayah({
    required this.id,
    required this.surahId,
    required this.ayahNumber,
    required this.textUthmani,
    required this.riwayah,
    required this.sourcePrimary,
    required this.sourceRasmReference,
    required this.verificationStatus,
  });

  /// A row of the `ayat` table (Hafs, Tanzil), which stores its provenance.
  factory Ayah.fromMap(Map<String, dynamic> map) {
    return Ayah(
      id: map['id'] as int,
      surahId: map['surah_id'] as int,
      ayahNumber: map['ayah_number'] as int,
      textUthmani: map['text_uthmani'] as String,
      riwayah: map['riwayah'] as String? ?? 'hafs_an_asim',
      sourcePrimary: map['source_primary'] as String? ?? 'tanzil_uthmani',
      sourceRasmReference:
          map['source_rasm_reference'] as String? ?? 'madinah_mushaf_1405h',
      verificationStatus: map['verification_status'] as String? ??
          'auto_imported_pending_scholar_review',
    );
  }

  /// A row of `ayat_multi`. Nothing records where these texts came from, so
  /// the ayah says exactly that instead of inheriting Tanzil's provenance.
  factory Ayah.fromUnverifiedVariantRow(Map<String, dynamic> map) {
    return Ayah(
      id: map['id'] as int,
      surahId: map['surah_id'] as int,
      ayahNumber: map['ayah_number'] as int,
      textUthmani: stripTrailingAyahNumber(map['text'] as String),
      riwayah: map['qiraat_id'] as String,
      sourcePrimary: undocumentedSource,
      sourceRasmReference: undocumentedRasmReference,
      verificationStatus: notVerified,
    );
  }

  /// `ayat_multi` texts end with the ayah number (a no-break space and
  /// Arabic-Indic digits), which their original font draws as the end-of-ayah
  /// ornament. The app draws its own badge, so the number is removed here.
  static String stripTrailingAyahNumber(String text) =>
      text.replaceFirst(RegExp(r'[\u00A0\s]*[\u0660-\u0669]+\s*$'), '');

  /// Arabic name of a riwayah id as stored in the database.
  static String riwayahLabelAr(String id) {
    switch (id) {
      case 'hafs':
      case 'hafs_an_asim':
        return 'حفص عن عاصم';
      case 'shouba':
        return 'شعبة عن عاصم';
      case 'warsh':
        return 'ورش عن نافع';
      case 'qaloon':
        return 'قالون عن نافع';
      case 'doori':
        return 'الدوري عن أبي عمرو';
      default:
        return id;
    }
  }

  String get riwayahAr => riwayahLabelAr(riwayah);

  /// Whether the source of this text is recorded.
  bool get hasDocumentedSource => sourcePrimary != undocumentedSource;

  String get sourceRasmReferenceAr {
    switch (sourceRasmReference) {
      case 'madinah_mushaf_1405h':
        return 'مصحف المدينة النبوية (طبعة 1405هـ)';
      case undocumentedRasmReference:
        return 'غير موثّق';
      default:
        return sourceRasmReference;
    }
  }

  String get verificationStatusAr {
    switch (verificationStatus) {
      case 'auto_imported_pending_scholar_review':
        return 'مستوردة آليًا — بانتظار مراجعة علمية نهائية';
      case notVerified:
        return 'مصدر النص غير موثّق — لم يُراجَع';
      default:
        return verificationStatus;
    }
  }
}
