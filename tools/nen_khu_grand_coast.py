"""Ảnh nền toàn khu Ocean Park 2 & 3 cho sa bàn Masteri Grand Coast (nút "Vin 2 & Vin 3").
Ghép nen-ocp3.webp và nen-ocp2.webp theo toạ độ mét chung trong Ocean-City/lots-ocean-city.json.
Chạy: python3 tools/nen_khu_grand_coast.py  ->  du-an/Masteri-Grand-Coast/khu/nen-khu.webp
"""
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
PPM = 0.6  # px trên mét của ảnh nền; phóng to thì khu.js tự lấy ảnh mặt bằng gốc và ô nét
d = json.load(open(f'{R}/du-an/Ocean-City/lots-ocean-city.json'))
W, H = d['meta']['w'], d['meta']['h']
out = Image.new('RGBA', (round(W * PPM), round(H * PPM)), (255, 255, 255, 255))
for g in d['meta']['grounds']:
    im = Image.open(f"{R}{g['dir']}{g['img']}.webp").convert('RGBA')
    w, h = im.size; c = g['corners']
    ax, ay = (c[1][0] - c[0][0]) / w, (c[1][1] - c[0][1]) / w
    bx, by = (c[3][0] - c[0][0]) / h, (c[3][1] - c[0][1]) / h
    det = ax * by - bx * ay
    # ảnh đích (px) -> mét -> ảnh nguồn (px)
    ia, ib, ic, idd = by / det, -bx / det, -ay / det, ax / det
    s = 1 / PPM
    A = (ia * s, ib * s, -(ia * c[0][0] + ib * c[0][1]), ic * s, idd * s, -(ic * c[0][0] + idd * c[0][1]))
    lay = im.transform(out.size, Image.AFFINE, A, resample=Image.BICUBIC)
    out.alpha_composite(lay)
os.makedirs(f'{R}/du-an/Masteri-Grand-Coast/khu', exist_ok=True)
out.convert('RGB').save(f'{R}/du-an/Masteri-Grand-Coast/khu/nen-khu.webp', quality=82, method=5)
print(out.size)
