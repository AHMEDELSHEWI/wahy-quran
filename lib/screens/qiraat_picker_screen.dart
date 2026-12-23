import 'package:flutter/material.dart';

import '../db/quran_database.dart';
import '../db/quran_repository.dart';

/// اختيار الرواية. لا تُعرض إلا الروايات الموثّق مصدرها (حفص حاليًا)؛ بقية
/// الروايات لا تظهر إلا في بناء داخلي بـ WAHY_UNVERIFIED_QIRAAT
/// (انظر lib/config/feature_flags.dart)، وتظهر حينها بتحذير صريح.
class QiraatPickerScreen extends StatefulWidget {
  final String initialQiraat;
  final Function(String selectedQiraat) onQiraatSelected;
  final QuranRepository? repository;

  const QiraatPickerScreen({
    super.key,
    this.initialQiraat = 'hafs',
    required this.onQiraatSelected,
    this.repository,
  });

  @override
  State<QiraatPickerScreen> createState() => _QiraatPickerScreenState();
}

class _QiraatPickerScreenState extends State<QiraatPickerScreen> {
  late Future<List<Map<String, dynamic>>> _qiraatFuture;
  late String _selectedQiraat;

  @override
  void initState() {
    super.initState();
    _selectedQiraat = widget.initialQiraat;
    _qiraatFuture =
        (widget.repository ?? QuranDatabase.instance).getAvailableQiraat();
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(title: const Text('اختيار القراءة')),
        body: FutureBuilder<List<Map<String, dynamic>>>(
          future: _qiraatFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const Center(child: CircularProgressIndicator());
            }
            if (snapshot.hasError) {
              return Center(
                child: Text('خطأ في تحميل الروايات: ${snapshot.error}'),
              );
            }
            final qiraatList = snapshot.data ?? [];
            return ListView.separated(
              itemCount: qiraatList.length,
              separatorBuilder: (_, __) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final qiraat = qiraatList[index];
                final qiraatId = qiraat['id'] as String;
                final nameAr = qiraat['name_ar'] as String? ?? qiraatId;
                final documented =
                    qiraat['provenance_documented'] as bool? ?? false;
                final description = documented
                    ? 'المصدر موثّق: Tanzil — بانتظار المراجعة العلمية'
                    : 'مصدر النص غير موثّق — للمراجعة الداخلية فقط';

                return RadioListTile<String>(
                  title: Text(
                    nameAr,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  subtitle: Text(
                    description,
                    style: documented
                        ? null
                        : TextStyle(color: Colors.red.shade800),
                  ),
                  value: qiraatId,
                  groupValue: _selectedQiraat,
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _selectedQiraat = value);
                    }
                  },
                );
              },
            );
          },
        ),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: () {
            widget.onQiraatSelected(_selectedQiraat);
            Navigator.pop(context, _selectedQiraat);
          },
          icon: const Icon(Icons.check),
          label: const Text('تأكيد'),
        ),
      ),
    );
  }
}
