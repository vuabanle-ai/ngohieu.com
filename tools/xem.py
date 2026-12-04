# Tải từng file Drive, ghi kích thước + ảnh xem trước 3000px vào xem/
import os, subprocess, json
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
os.makedirs('xem', exist_ok=True); os.makedirs('/tmp/g', exist_ok=True)
info = {}
for line in open('nguon.txt', encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'): continue
    fid, ten = line.split('|')
    p = f'/tmp/g/{ten}'
    subprocess.run(['curl', '-sSL', '--retry', '3', '-o', p,
        f'https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t'])
    sz = os.path.getsize(p) if os.path.exists(p) else 0
    d = {'bytes': sz}
    try:
        if ten.endswith('.pdf'):
            import fitz
            doc = fitz.open(p); d['pages'] = []
            for i, pg in enumerate(doc):
                d['pages'].append([round(pg.rect.width), round(pg.rect.height)])
                if i < 6:
                    z = 3000 / max(pg.rect.width, pg.rect.height)
                    pg.get_pixmap(matrix=fitz.Matrix(z, z)).save(f'xem/{ten}-p{i}.jpg')
        else:
            im = Image.open(p); d['size'] = im.size
            im.thumbnail((3000, 3000)); im.convert('RGB').save(f'xem/{ten}.jpg', quality=85)
    except Exception as e:
        d['err'] = str(e)[:300]
        d['head'] = open(p, 'rb').read(200).decode('latin1') if sz else ''
    info[ten] = d; print(ten, d, flush=True)
json.dump(info, open('xem/info.json', 'w'), ensure_ascii=False, indent=1)
