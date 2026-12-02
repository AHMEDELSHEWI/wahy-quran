# CLAUDE.md — وحي (wahy-quran)

تطبيق مصحف بـ Flutter يعمل دون إنترنت. طريقة العمل في `docs/MASTER_PROMPT.md`، وما هو مُتحقَّق منه فعلًا في `docs/VERIFICATION_PHASE1.md`.

## الأوامر

```bash
flutter pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed lib test
flutter analyze
flutter test                # يفتح assets/db/quran.db الحقيقية عبر SQLite FFI (يحتاج libsqlite3.so)
flutter build apk --release # يحتاج JDK 17؛ Gradle 8.3 لا يعمل على JDK 21 أو 25
flutter test integration_test/app_test.dart -d <device>   # التطبيق الحقيقي على جهاز أو محاكٍ
```

إصدار Flutter مثبّت على 3.24.0. الـ CI (`.github/workflows/flutter-ci.yml`) يشغّل كل ما سبق على كل فرع، ويرفع الـ APK مع بصمته.

## مصادر الحقيقة

- **نص حفص المعروض:** جدول `ayat` (Tanzil Uthmani)، ومصدره ورخصته في جدول `data_provenance`.
- **`ayat_multi`:** حفص بصيغة مجمع الملك فهد، ومعه ورش وقالون والدوري وشعبة، **بلا أي سجل مصدر**. نسخة حفص منه للتحقق المتقاطع فقط. الروايات الأخرى مخفية إلا في بناء داخلي بـ `--dart-define=WAHY_UNVERIFIED_QIRAAT=true`.
- **عدد الآيات:** العد الكوفي، مكتوب مستقلًا عن القاعدة في `test/data/quran_text_integrity_test.dart`.

## قواعد لا تُكسر

1. **لا تعديل لأي نص قرآني في القاعدة**، ولا «تصحيح» بالتخمين. شروط Tanzil تمنع التعديل، والاعتماد قرار مُراجِع مختص. الاختلافان المعروفان (2:72 و11:41) في `knownEncodingVariants`، ولا يُضاف إليهما شيء قبل معرفة أي المصدرين تغيّر ولماذا.
2. **أي تغيير في `assets/db/quran.db`** يلزمه رفع `QuranDatabase.bundledDbVersion` وتحديث `bundledDbSha256`. الاختبار يفشل حتى تفعل، وإلا فلن يصل التحديث لمن ثبّت التطبيق.
3. **كل آية تحمل مصدرها.** ما لا مصدر له يُبنى بـ `Ayah.fromUnverifiedVariantRow` ويُعرض «غير موثّق»، ولا يرث مصدر Tanzil.
4. **صور `assets/mushaf_pages/` للعرض فقط.** مصدرها وطبعتها غير موثّقين، فلا تُستخدم مرجعًا لنص أو ترقيم أو تجويد.
5. **لا LLM ولا ASR** لإنتاج نص قرآني أو أحكام تجويد.
6. **كل إصلاح يأتي باختبار يفشل قبله.** النتيجة المتوقعة من مصدر مستقل (الشاملة، مرجع منشور)، لا من الكود.
7. **لا PASS ولا «مكتمل» بلا دليل:** الأمر، ونتيجته، ورابط تشغيل CI.

## ملاحظات تقنية

- **عارض المصحف:** الـ `PageView` داخل `Directionality(rtl)`، فالفهرس = رقم الصفحة − 1. تحريك الإصبع يمينًا يفتح الصفحة التالية، كالمصحف الورقي.
- **البحث:** `ArabicSearchNormalizer` يفهرس كل آية بصيغتين: الألف الخنجرية ألفًا، ومحذوفة. الفجوات المعروفة موثّقة في الكود ومختبرة.
- **إذن الإنترنت:** نسختا debug وprofile فقط تحملان `INTERNET` (`android/app/src/{debug,profile}/AndroidManifest.xml`)، لأن أداة Flutter تتصل بالتطبيق عبر socket محلي. بدونه يعلق اختبار الجهاز عند «loading» دون رسالة. النسخة النهائية بلا إذن إنترنت، والـ CI يفشل إن طلبته.
- **الكتابة بالأدوات:** تسلسلات الهروب من نوع backslash-u في محتوى أداة الكتابة قد تُفك إلى حروف غير مرئية. بعد الكتابة افحص الملف بحثًا عن علامات تشكيل أو مسافات خفية داخل التعابير النمطية.

## موانع قائمة

- **لا Android SDK في بيئة Claude السحابية** (`dl.google.com` محجوب)، فالـ APK يُبنى في CI فقط، ولم يُشغَّل على جهاز بعد.
- **`tanzil.net` و`qurancomplex.gov.sa` محجوبان**، فلم يُثبَّت إصدار Tanzil ولا بصمة الملف الأصلي.
