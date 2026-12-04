# Xem PDF có chữ/nét vẽ dạng vector không (để dựng nét tuỳ ý), ra ảnh thử phóng lớn.
import os, sys, json, fitz
sys.path.insert(0, 'tools'); import nguon
os.makedirs('ra/pdf', exist_ok=True)
for ten in sys.argv[1:]:
    doc = fitz.open(nguon.path(ten)); pg = doc[0]; r = pg.rect
    imgs = [(x[2], x[3]) for x in pg.get_images(full=True)]
    words = pg.get_text('words')
    try: nd = len(pg.get_drawings())
    except Exception as e: nd = str(e)
    print(ten, 'trang', len(doc), 'khổ', r, 'ảnh nhúng', sorted(imgs, reverse=True)[:5], 'số chữ', len(words), 'nét vẽ', nd, flush=True)
    print('  chữ mẫu:', [w[4] for w in words[:40]], flush=True)
    # ảnh toàn trang nhỏ + 3 ô phóng 12x ở chỗ có nhiều chữ
    pg.get_pixmap(matrix=fitz.Matrix(2000 / r.width, 2000 / r.width)).save(f'ra/pdf/{ten}-toan.jpg')
    import random; random.seed(1)
    pts = [((w[0] + w[2]) / 2, (w[1] + w[3]) / 2) for w in words] or [(r.width / 2, r.height / 2)]
    for i, (x, y) in enumerate(random.sample(pts, min(3, len(pts)))):
        clip = fitz.Rect(x - 40, y - 40, x + 40, y + 40)
        pg.get_pixmap(matrix=fitz.Matrix(12, 12), clip=clip).save(f'ra/pdf/{ten}-o{i}.jpg')
