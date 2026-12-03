#!/usr/bin/env python3
"""Verify docs/mushaf-pages/index.json against the page images and assets/db/quran.db.

Checks (run from the repository root):
  1. Files: assets/mushaf_pages holds exactly 1.jpg .. 604.jpg, each a readable JPEG,
     and no two files are byte-identical.
  2. Index: one entry per file, in page order; the ayah ranges run without gap or
     overlap from 1:1 to 114:6; every surah's total equals surahs.total_ayat in
     quran.db; each title starts with its page number; juz follows the page header.
  3. Pixels: on pages 3-604 the number of ayah-end markers found in the image equals
     the entry's ayah_count. Since every page of this mushaf ends at the end of an
     ayah, these counts alone fix every page's range. Pages 1-2 use a larger
     ornamental layout and were checked by eye (7 and 5 markers).
  4. Information only: pages whose range differs from the `page` column of
     quran.db ayat_multi (qiraat_id = 'hafs').

Usage:  python3 tool/verify_mushaf_pages.py [--skip-images] [--jobs N]
Needs numpy and Pillow. Exit status is 0 only when checks 1-3 pass.
"""
import argparse
import hashlib
import json
import sqlite3
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PAGES_DIR = ROOT / 'assets' / 'mushaf_pages'
INDEX = ROOT / 'docs' / 'mushaf-pages' / 'index.json'
DB = ROOT / 'assets' / 'db' / 'quran.db'
TOTAL_PAGES = 604

# Ayah-end marker template: the marker that ends page 3 (2:16), digits masked out.
TEMPLATE_PAGE, TEMPLATE_BOX = 3, (26, 871, 67, 924)
TEMPLATE_CENTRE, DIGIT_RADIUS = (20.0, 26.0), 12.5
SCALES_Y = (0.82, 0.88, 0.94, 1.00, 1.06, 1.12)
SCALES_X = (0.88, 0.94, 1.00, 1.06, 1.12)
THRESHOLD = 0.55        # true markers score >= 0.60, everything else < 0.45
UNCERTAIN = (0.45, 0.60)
TEXT_BLOCK = (24, 22, 621, 925)   # x0, y0, x1, y1: inside the frame, above the tajweed legend


def header_juz(page):
    """Juz printed in the page header: it changes every 20 pages (22, 42, ..., 582)."""
    return 1 if page < 22 else min(30, 1 + (page - 2) // 20)


def _templates():
    base = Image.open(PAGES_DIR / f'{TEMPLATE_PAGE}.jpg').convert('L').crop(TEMPLATE_BOX)
    w0, h0 = base.size
    out = []
    for sy in SCALES_Y:
        for sx in SCALES_X:
            w, h = round(w0 * sx), round(h0 * sy)
            t = np.asarray(base.resize((w, h), Image.BILINEAR), dtype=np.float64)
            yy, xx = np.mgrid[0:h, 0:w]
            cx, cy = TEMPLATE_CENTRE[0] * w / w0, TEMPLATE_CENTRE[1] * h / h0
            mask = (((yy - cy) / (DIGIT_RADIUS * sy)) ** 2
                    + ((xx - cx) / (DIGIT_RADIUS * sx)) ** 2 >= 1).astype(np.float64)
            n = mask.sum()
            tz = (t - (t * mask).sum() / n) * mask
            out.append((h, w, tz, mask, n, np.sqrt((tz * tz).sum())))
    return out


_TEMPLATES = None


def count_markers(page):
    """Masked normalised cross-correlation over several marker sizes; returns
    (page, markers found, scores in the uncertain band)."""
    global _TEMPLATES
    if _TEMPLATES is None:
        _TEMPLATES = _templates()
    img = np.asarray(Image.open(PAGES_DIR / f'{page}.jpg').convert('L'), dtype=np.float64)
    H, W = img.shape
    shape = (H + 60, W + 50)
    f_img = np.fft.rfft2(img, shape)
    f_img2 = np.fft.rfft2(img * img, shape)
    best = np.full((H, W), -1.0)
    for h, w, tz, mask, n, tnorm in _TEMPLATES:
        def xcorr(f, k):
            return np.fft.irfft2(f * np.conj(np.fft.rfft2(k, shape)), shape)[:H - h + 1, :W - w + 1]
        s1, s2 = xcorr(f_img, mask), xcorr(f_img2, mask)
        score = xcorr(f_img, tz) / (tnorm * np.sqrt(np.maximum(s2 - s1 * s1 / n, 1e-6)))
        view = best[h // 2:h // 2 + score.shape[0], w // 2:w // 2 + score.shape[1]]
        np.maximum(view, score, out=view)
    x0, y0, x1, y1 = TEXT_BLOCK
    region = np.full_like(best, -1.0)
    region[y0:y1, x0:x1] = best[y0:y1, x0:x1]
    ys, xs = np.where(region >= UNCERTAIN[0])
    kept = []
    for i in np.argsort(-region[ys, xs]):
        y, x = int(ys[i]), int(xs[i])
        if all((y - a) ** 2 + (x - b) ** 2 > 400 for a, b, _ in kept):
            kept.append((y, x, float(region[y, x])))
    found = sum(1 for *_, s in kept if s >= THRESHOLD)
    unsure = [round(s, 3) for *_, s in kept if UNCERTAIN[0] <= s < UNCERTAIN[1]]
    return page, found, unsure


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--skip-images', action='store_true', help='skip check 3 (the slow one)')
    ap.add_argument('--jobs', type=int, default=4, help='worker processes for check 3')
    args = ap.parse_args()
    failures = []

    def fail(msg):
        failures.append(msg)
        print('  FAIL', msg)

    # 1. files
    print('1. files in assets/mushaf_pages')
    names = sorted(p.name for p in PAGES_DIR.iterdir() if p.is_file())
    expected = {f'{n}.jpg' for n in range(1, TOTAL_PAGES + 1)}
    for extra in sorted(set(names) - expected):
        fail(f'unexpected file {extra}')
    for missing in sorted(expected - set(names), key=lambda s: int(s.split('.')[0])):
        fail(f'missing {missing}')
    seen = {}
    for n in range(1, TOTAL_PAGES + 1):
        path = PAGES_DIR / f'{n}.jpg'
        if not path.exists():
            continue
        data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        if digest in seen:
            fail(f'{n}.jpg is identical to {seen[digest]}.jpg')
        seen[digest] = n
        try:
            with Image.open(path) as im:
                if im.format != 'JPEG':
                    fail(f'{n}.jpg is {im.format}, not JPEG')
                im.verify()
        except Exception as e:  # noqa: BLE001 - report any unreadable image
            fail(f'{n}.jpg unreadable: {e}')
    print(f'  {len(seen)} distinct readable images')

    # 2. index
    print('2. docs/mushaf-pages/index.json')
    doc = json.loads(INDEX.read_text(encoding='utf-8'))
    pages = doc['pages']
    con = sqlite3.connect(f'file:{DB}?mode=ro', uri=True)
    totals = dict(con.execute('select id, total_ayat from surahs'))
    if [p['page'] for p in pages] != list(range(1, TOTAL_PAGES + 1)):
        fail('entries are not pages 1..604 in order')
    cursor = (1, 1)            # next ayah expected, as (surah, ayah)
    per_surah = {}
    for p in pages:
        n = p['page']
        if p['file'] != f'{n}.jpg':
            fail(f'page {n}: file is {p["file"]}')
        if not p['title'].startswith(f'صفحة {n} '):
            fail(f'page {n}: title does not start with its page number')
        if p['juz'] != header_juz(n):
            fail(f'page {n}: juz {p["juz"]} but the header shows {header_juz(n)}')
        count = 0
        for r in p['ranges']:
            s, lo, hi = r['surah'], r['from_ayah'], r['to_ayah']
            if (s, lo) != cursor:
                fail(f'page {n}: range starts at {s}:{lo}, expected {cursor[0]}:{cursor[1]}')
            per_surah[s] = per_surah.get(s, 0) + hi - lo + 1
            count += hi - lo + 1
            cursor = (s + 1, 1) if hi == totals.get(s) else (s, hi + 1)
        if count != p['ayah_count']:
            fail(f'page {n}: ranges hold {count} ayat, ayah_count says {p["ayah_count"]}')
        first, last = p['ranges'][0], p['ranges'][-1]
        if p['first'] != f'{first["surah"]}:{first["from_ayah"]}' or p['last'] != f'{last["surah"]}:{last["to_ayah"]}':
            fail(f'page {n}: first/last do not match its ranges')
    if cursor != (115, 1):
        fail(f'ranges end before 114:6 (next expected {cursor})')
    for s, total in totals.items():
        if per_surah.get(s) != total:
            fail(f'surah {s}: index covers {per_surah.get(s)} ayat, quran.db says {total}')
    print(f'  {len(pages)} entries, {sum(p["ayah_count"] for p in pages)} ayat covered')

    # 3. pixels
    if args.skip_images:
        print('3. ayah-end markers in the images: skipped (--skip-images)')
    else:
        print(f'3. ayah-end markers in the images (pages 3-604, {args.jobs} jobs; a few minutes)')
        want = {p['page']: p['ayah_count'] for p in pages}
        with Pool(args.jobs) as pool:
            results = pool.map(count_markers, range(3, TOTAL_PAGES + 1), chunksize=8)
        ok = 0
        for page, found, unsure in results:
            if found == want[page]:
                ok += 1
            else:
                fail(f'page {page}: {found} markers in the image, index says {want[page]} ayat')
            if unsure:
                print(f'  note: page {page} has matches in the uncertain band {unsure}')
        print(f'  {ok}/{len(results)} pages: marker count equals ayah_count')

    # 4. information: quran.db ayat_multi.page
    print("4. compare with quran.db ayat_multi.page (hafs) -- information only")
    by_page = {}
    for gid, page in con.execute("select ayah_global_id, page from ayat_multi where qiraat_id = 'hafs'"):
        by_page.setdefault(page, []).append(gid)
    differ, total = [], 0
    for p in pages:
        g = sorted(by_page.get(p['page'], []))
        span = (total + 1, total + p['ayah_count'])
        total += p['ayah_count']
        if not g or (g[0], g[-1]) != span or len(g) != span[1] - span[0] + 1:
            differ.append(p['page'])
    print(f'  {len(differ)} pages differ from ayat_multi.page: {differ}')

    print('RESULT:', 'OK' if not failures else f'{len(failures)} failure(s)')
    return 0 if not failures else 1


if __name__ == '__main__':
    sys.exit(main())
