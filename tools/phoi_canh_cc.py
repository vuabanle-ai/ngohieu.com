#!/usr/bin/env python3
"""Phối cảnh (sa bàn) từng dự án chung cư ốp lên mặt bằng Vin 2, Vin 3 ở chế độ xem cả khu (vinhomes-ocean-park-2/quanh/nen-cc.js).
Mỗi lớp: ảnh phối cảnh chủ đầu tư đã có sẵn trên web + phép đặt điểm ảnh (u, v) -> web mercator X = a·u + b·v + c, Y = d·u + e·v + f
+ vùng cắt (mercator) để không đè lên khu xung quanh (ảnh có nền trong suốt thì không cần cắt).
Nguồn phép đặt (đã khớp ảnh vệ tinh ở từng trang dự án):
 - The CityOn: góc kinh/vĩ độ ảnh nền phối cảnh (Imperia-The-Cityon/mat-bang.json `canh.ground`)
 - The Parkland: hinh-3d.json `nen` (ảnh -> mét quanh `tam`), vùng cắt `nen.cat`
 - Masteri Grand Coast: VT trong Masteri-Grand-Coast/sa-ban-3d.js, cắt theo khối tòa (giữa dãy shophouse và đường ven hồ)
 - Lumière SpringBay, Lumière Ocean Crest: Masteri-Grand-Coast/quanh/quanh.json `m` (ảnh đã tách nền)
 - Masteri Era Landmark: mặt bằng tổng thể chủ đầu tư lấy thẳng từ mel-ldp.masterisehomes.com (cho phép CORS, không lưu bản sao),
   phép đặt khớp tâm 10 tòa trên ảnh với 10 tòa của toan-khu-3d.json (lệch 0,6 – 7 m), cắt theo 3 ô đất The Spark, The Vision, The Flow
Ghi du-an/vinhomes-ocean-park-2/quanh/phoi-canh-cc.json.  Chạy: python3 tools/phoi_canh_cc.py"""
import json, math, os
G = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')) + '/du-an/'
RR = 20037508.342789244
merc = lambda lon, lat: [lon * RR / 180, math.log(math.tan((90 + lat) * math.pi / 360)) * RR / math.pi]
lop = []

def them(ten, url, w, h, A, cat=None):
    q = lambda u, v: [A[0] * u + A[1] * v + A[2], A[3] * u + A[4] * v + A[5]]
    lop.append({'ten': ten, 'url': url, 'w': w, 'h': h, 'A': [round(x, 9) for x in A],
                'cat': [[round(x, 2) for x in p] for p in (cat or [q(0, 0), q(w, 0), q(w, h), q(0, h)])]})
    return q

# The CityOn: 4 góc kinh/vĩ độ của ảnh (trên trái, trên phải, dưới phải, dưới trái)
MB = json.load(open(G + 'Imperia-The-Cityon/mat-bang.json'))
for i, gr in enumerate(MB['canh']['ground'][:1]):
    from PIL import Image
    w, h = Image.open(G + 'Imperia-The-Cityon/' + gr['img']).size
    c = [merc(*p) for p in gr['corners']]
    A = [(c[1][0] - c[0][0]) / w, (c[3][0] - c[0][0]) / h, c[0][0], (c[1][1] - c[0][1]) / w, (c[3][1] - c[0][1]) / h, c[0][1]]
    RANH = json.load(open(G + 'Imperia-The-Cityon/ranh.json'))['ranh']   # cắt sát ranh lô đất, phần ảnh ngoài ranh che mặt bằng Vin 3
    them('The CityOn', '/du-an/Imperia-The-Cityon/' + gr['img'], w, h, A, [merc(*p) for p in RANH])

# The Parkland: ảnh -> mét (x Đông, z Nam) quanh tam -> mercator
H = json.load(open(G + 'The-Parkland/hinh-3d.json')); K = 1 / math.cos(math.radians(H['lat'])); T0, T1 = H['tam']; n = H['nen']; m = n['m']
A = [K * m[0], K * m[1], T0 + K * m[2], -K * m[3], -K * m[4], T1 - K * m[5]]
them('The Parkland', '/du-an/The-Parkland/' + n['anh'].split('?')[0], n['w'], n['h'], A, [[T0 + K * x, T1 - K * z] for x, z in n['cat']])

# Masteri Grand Coast: phối cảnh tổng thể, chỉ lấy khối 7 tòa giữa dãy shophouse phía trên và đường ven hồ phía dưới
VT = [0.0737185, -0.1817855, 11798185.16, -0.1727414, -0.0657494, 2386389.99]
q = lambda u, v: [VT[0] * u + VT[1] * v + VT[2], VT[3] * u + VT[4] * v + VT[5]]
them('Masteri Grand Coast', '/du-an/Masteri-Grand-Coast/tong-the.webp', 4289, 1528, VT, [q(u, v) for u, v in [(690, 250), (4140, 250), (4140, 1030), (690, 1030)]])

# Lumière SpringBay, Lumière Ocean Crest: ảnh đã tách nền
for x in json.load(open(G + 'Masteri-Grand-Coast/quanh/quanh.json')):
    them(x['ten'], '/du-an/Masteri-Grand-Coast/quanh/' + x['anh'], x['w'], x['h'], x['m'])

# Masteri Era Landmark (ảnh 1808 x 598)
EL = [0.20196275597288416, -0.48856871950556524, 11796433.53108116, -0.48379196745676456, -0.20803115647504455, 2387272.243867916]
q = lambda u, v: [EL[0] * u + EL[1] * v + EL[2], EL[3] * u + EL[4] * v + EL[5]]
them('Masteri Era Landmark', 'https://mel-ldp.masterisehomes.com/uploads/img_floor_1a3dc30db3.webp', 1808, 598, EL,
     [q(u, v) for u, v in [(102, 51), (1702, 51), (1702, 352), (1164, 352), (1164, 534), (648, 534), (648, 343), (102, 343)]])

# The Fullton Regal: tổng mặt bằng 4096 px, phép đặt và ranh lấy từ quanh/nhanh-bac.js (tính từ GEO, RANH trong The-Fullton-Regal/sa-ban.js)
import re
_f = open(G + 'vinhomes-ocean-park-2/quanh/nhanh-bac.js', encoding='utf-8').read()
_e = _f[_f.index('export const EDITION'):]; _w = int(re.search(r"w: (\d+)", _e)[1]); _h = int(re.search(r"h: (\d+)", _e)[1]); _k = _w / 2048; _a = json.loads(re.search(r"A: (\[.*?\])", _e)[1])
them('The Fullton Edition', '/du-an/The-Fullton-Regal/edition/nen-edition.webp', 2048, round(_h / _k), [_a[0] * _k, _a[1] * _k, _a[2], _a[3] * _k, _a[4] * _k, _a[5]], json.loads(re.search(r"ranh: (\[\[.*?\]\])", _e)[1]))
lop[-1]['o'] = -.05   # nằm dưới Fullton Regal
them('The Fullton Regal', '/du-an/The-Fullton-Regal/nen-fullton-nho.jpg', 4096, 2371, json.loads(re.search(r"A: (\[.*?\])", _f)[1]), json.loads(re.search(r"ranh: (\[\[.*?\]\])", _f)[1]))

# Masteri Trinity Square: tổng mặt bằng nhìn thẳng từ trên của chủ đầu tư, phép đặt trong hinh-3d.json (tools/mts_hinh_3d.py)
H = json.load(open(G + 'Masteri-Trinity-Square/hinh-3d.json')); K = 1 / math.cos(math.radians(H['lat'])); T0, T1 = H['tam']; n = H['nen']; m = n['m']
them('Masteri Trinity Square', n['anh'].split('?')[0], n['w'], n['h'], [K * m[0], K * m[1], T0 + K * m[2], -K * m[3], -K * m[4], T1 - K * m[5]], [[T0 + K * x, T1 - K * z] for x, z in n['cat']])

json.dump({'nguon': 'Phối cảnh tổng mặt bằng chủ đầu tư của từng dự án chung cư, đặt theo phép khớp ảnh vệ tinh ở trang dự án (tools/phoi_canh_cc.py).', 'lop': lop},
          open(G + 'vinhomes-ocean-park-2/quanh/phoi-canh-cc.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('\n'.join(f"{l['ten']}: {l['url']} {l['w']}x{l['h']}" for l in lop))
