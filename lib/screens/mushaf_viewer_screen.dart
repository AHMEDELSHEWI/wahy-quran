import 'package:flutter/material.dart';

/// Displays the mushaf as page images (604 pages).
///
/// The images are for display only: their source and edition are not
/// documented yet (DATA_PROVENANCE.md, D8), so nothing in the app relies on
/// them for text, page numbers or tajweed colouring.
///
/// Navigation follows a printed mushaf, which opens on the right: the next
/// page lies to the left and is reached by swiping with the finger moving
/// right. Or jump directly via the page number in the app bar.
/// Surah/Juz/Hizb quick-jump is not implemented yet — accurate start-page
/// data for every surah still needs verification against a trusted source.
class MushafViewerScreen extends StatefulWidget {
  final int initialPage;
  const MushafViewerScreen({super.key, this.initialPage = 1});

  static const int totalPages = 604;

  @override
  State<MushafViewerScreen> createState() => _MushafViewerScreenState();
}

class _MushafViewerScreenState extends State<MushafViewerScreen> {
  late PageController _controller;
  late int _currentPage;

  @override
  void initState() {
    super.initState();
    _currentPage = widget.initialPage.clamp(1, MushafViewerScreen.totalPages);
    // The PageView sits inside a right-to-left Directionality, which already
    // places page index i + 1 to the left of index i, as in a printed
    // mushaf. So the mapping is direct: index = page - 1.
    _controller =
        PageController(initialPage: _indexForPageNumber(_currentPage));
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  int _pageNumberForIndex(int index) => index + 1;

  int _indexForPageNumber(int pageNumber) => pageNumber - 1;

  void _jumpToPage(int pageNumber) {
    final clamped = pageNumber.clamp(1, MushafViewerScreen.totalPages);
    _controller.jumpToPage(_indexForPageNumber(clamped));
    setState(() => _currentPage = clamped);
  }

  Future<void> _showJumpDialog() async {
    final textController = TextEditingController(text: '$_currentPage');
    final result = await showDialog<int>(
      context: context,
      builder: (context) => Directionality(
        textDirection: TextDirection.rtl,
        child: AlertDialog(
          title: const Text('انتقال إلى صفحة'),
          content: TextField(
            controller: textController,
            keyboardType: TextInputType.number,
            autofocus: true,
            decoration: const InputDecoration(
              hintText: 'رقم الصفحة (١ - ${MushafViewerScreen.totalPages})',
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('إلغاء'),
            ),
            TextButton(
              onPressed: () {
                final n = int.tryParse(textController.text.trim());
                Navigator.pop(context, n);
              },
              child: const Text('انتقال'),
            ),
          ],
        ),
      ),
    );
    if (result != null) _jumpToPage(result);
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Colors.black,
        appBar: AppBar(
          backgroundColor: Colors.black,
          foregroundColor: Colors.white,
          title: GestureDetector(
            onTap: _showJumpDialog,
            child: Text(
              'صفحة $_currentPage من ${MushafViewerScreen.totalPages}',
            ),
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.pageview_outlined),
              tooltip: 'انتقال إلى صفحة',
              onPressed: _showJumpDialog,
            ),
          ],
        ),
        body: PageView.builder(
          controller: _controller,
          itemCount: MushafViewerScreen.totalPages,
          onPageChanged: (index) {
            setState(() => _currentPage = _pageNumberForIndex(index));
          },
          itemBuilder: (context, index) {
            final pageNumber = _pageNumberForIndex(index);
            return InteractiveViewer(
              minScale: 1,
              maxScale: 4,
              child: Center(
                child: Image.asset(
                  'assets/mushaf_pages/$pageNumber.jpg',
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) => Padding(
                    padding: const EdgeInsets.all(24),
                    child: Text(
                      'تعذر تحميل صورة الصفحة $pageNumber',
                      style: const TextStyle(color: Colors.white),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
