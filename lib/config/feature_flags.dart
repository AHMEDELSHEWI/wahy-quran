/// Shows the riwayat other than Hafs (Warsh, Qalun, al-Duri, Shu'ba).
///
/// Their texts sit in the bundled database without any record of where they
/// came from (see DATA_PROVENANCE.md, D3–D6), so they are not offered to
/// readers. Turn them on for internal review only:
///
///     flutter run --dart-define=WAHY_UNVERIFIED_QIRAAT=true
const bool kShowUnverifiedQiraat =
    bool.fromEnvironment('WAHY_UNVERIFIED_QIRAAT');
