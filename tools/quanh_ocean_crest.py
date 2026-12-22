"""Phối cảnh các tòa quanh Lumière Ocean Crest trên sa bàn 3D của trang đó (anh Hiếu yêu cầu 22/12/2026: "phối cảnh các toà vào nhé"):
Masteri Grand Coast (tong-the.webp của trang Grand Coast) và Lumière SpringBay (quanh/springbay.webp, tools/quanh_grand_coast.py), đặt theo
toạ độ mét chung Ocean-City/lots-ocean-city.json, cùng phép đặt với PC, QH trong du-an/Masteri-Grand-Coast/khu/khu.js.
Ảnh Grand Coast lấy cả dải bãi cát ven hồ để che nhãn in "Công viên Royal Wave Park" của mặt bằng OCP2, mép hồ mờ dần.
Chạy: python3 tools/quanh_ocean_crest.py -> du-an/Lumiere-Ocean-Crest/quanh.json, 3d/grand-coast.webp
"""
import json, os
from PIL import Image, ImageFilter
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); G = f'{R}/du-an/Masteri-Grand-Coast'; OC = f'{R}/du-an/Lumiere-Ocean-Crest'
PC = [0.069169, 0.16479, -0.149912, 0.049798, 2596.221, 3222.453]; SB = [0.106515, -0.045061, 0.045061, 0.106515, 2088.778586, 3289.194163]
C = (600, 0, 4120, 1500)
im = Image.open(f'{G}/tong-the.webp').convert('RGB').crop(C); w, h = im.size
m = np.ones((h, w), np.float32); x = np.arange(w, dtype=np.float32); y = np.arange(h, dtype=np.float32)[:, None]
m *= np.clip(x / 30, 0, 1) * np.clip((w - 1 - x) / 30, 0, 1); m *= np.clip(y / 24, 0, 1) * np.clip((h - 1 - y) / 130, 0, 1)
im.putalpha(Image.fromarray((m * 255).astype(np.uint8)))
im.save(f'{OC}/3d/grand-coast.webp', quality=82, method=5)
dv = lambda p: [[round(a - C[0], 1), round(b - C[1], 1)] for a, b in p]
hg = json.load(open(f'{G}/hinh-3d.json')); q = json.load(open(f'{G}/quanh/quanh.json'))[0]
ds = [
    {'ten': 'Masteri Grand Coast', 'ma': 'gc', 'url': '/du-an/Masteri-Grand-Coast/', 'anh': '3d/grand-coast.webp', 'w': w, 'h': h, 'm': PC,
     'toa': [{'ten': k, 'p': dv(t['bao']), 'ngoi': [dv(n) for n in t['ngoi']]} for k, t in hg['toa'].items()], 'thap': [{'cao': t['cao'], 'p': dv(t['p'])} for t in hg['thap']]},
    {'ten': 'Lumière SpringBay', 'ma': 'sb', 'anh': '/du-an/Masteri-Grand-Coast/quanh/springbay.webp', 'w': q['w'], 'h': q['h'], 'm': SB, 'toa': q['toa'], 'thap': []}]
json.dump(ds, open(f'{OC}/quanh.json', 'w'), ensure_ascii=False, separators=(',', ':'))
