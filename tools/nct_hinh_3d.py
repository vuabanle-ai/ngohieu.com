#!/usr/bin/env python3
"""Dựng du-an/Noble-Crystal-Tay-Ho/hinh-3d.json cho sa bàn chung cư dùng chung (assets/sa-ban-cc.js).

Nguồn:
- Ranh khu đất: 4 góc dò trên ảnh vệ tinh Esri z18 (VIEN, cùng ranh với lớp Vệ tinh cũ).
- Nền: tổng mặt bằng kiến trúc cảnh quan chủ đầu tư (crystaltayho.noblex.vn ground1new.png 4961×2312), cắt vùng
  x 300–4900, y 420–2080 thu về 3000 px (nen-tong-mat-bang.webp). 4 góc khu đất trên ảnh gốc OP ↔ 4 góc VIEN.
- Tòa S5: khung căn đo tay trên mặt bằng tầng tòa S5 (noblecrystaltayhociputra.com, ảnh 1530×1077):
  tầng 6–7, 8–28 (nửa trái = tầng dưới căn thông tầng, nửa phải = tầng trên, lệch 777 px), 29–36 cùng khung 8–28.
  Khung căn đặt vào khối S5 trên tổng mặt bằng (hộp bao S5_NEN) nên hình căn là minh họa; diện tích lấy từ bảng thông số căn.
- Tòa S1–S4 chưa mở bán: khối kính 40 tầng, viền dò trên ảnh vệ tinh z19 (minh họa).
- Chiều cao tầng minh họa: tầng 1–5 thương mại 5,0 m, tầng 6–40 3,9 m (chủ đầu tư chưa công bố cao độ từng tầng).
Chạy: python3 tools/nct_hinh_3d.py
"""
import json, math, os

R = 20037508.342789244
VIEN = [[21.0852929, 105.8011445], [21.0849137, 105.8051511], [21.0836856, 105.8051269], [21.0838571, 105.8011445]]  # TB, ĐB, ĐN, TN


def merc(lat, lon):
    return lon / 180 * R, math.log(math.tan((90 + lat) / 360 * math.pi)) / math.pi * R


MV = [merc(*p) for p in VIEN]
TAM = [round(sum(p[0] for p in MV) / 4, 1), round(sum(p[1] for p in MV) / 4, 1)]
LAT = sum(p[0] for p in VIEN) / 4
KM = 1 / math.cos(math.radians(LAT))
met = lambda m: [round((m[0] - TAM[0]) / KM, 2), round(-(m[1] - TAM[1]) / KM, 2)]
RANH = [met(m) for m in MV]


def affine(src, dst):
    """x = a·u + b·v + c, z = d·u + e·v + f, bình phương tối thiểu."""
    import numpy as np
    A = np.array([[u, v, 1] for u, v in src], float)
    X = np.linalg.lstsq(A, np.array([p[0] for p in dst], float), rcond=None)[0]
    Z = np.linalg.lstsq(A, np.array([p[1] for p in dst], float), rcond=None)[0]
    return [round(float(t), 6) for t in (*X, *Z)]


ap = lambda m, u, v: [round(m[0] * u + m[1] * v + m[2], 2), round(m[3] * u + m[4] * v + m[5], 2)]

# ---- nền tổng mặt bằng ----
GOC = [[446, 558], [4754, 558], [4754, 1943], [446, 1943]]          # 4 góc khu đất trên ảnh gốc
CAT = (300, 420, 4900, 2080); NW, NH = 3000, 1083; K = NW / (CAT[2] - CAT[0])
nenpx = lambda u, v: ((u - CAT[0]) * K, (v - CAT[1]) * K)
MNEN = affine([nenpx(*g) for g in GOC], RANH)

# ---- khối S5 trên tổng mặt bằng (điểm ảnh nền 3000 px): mép tây, bắc, đông cánh bắc, nam cánh tây ----
S5_NEN = (105, 195, 490, 590)


def khop(bb):
    """điểm ảnh mặt bằng tầng (hộp bao bb) -> điểm ảnh nền -> mét."""
    x0, y0, x1, y1 = bb; X0, Y0, X1, Y1 = S5_NEN
    sx, sy = (X1 - X0) / (x1 - x0), (Y1 - Y0) / (y1 - y0)
    a, b, c, d, e, f = MNEN
    # u' = X0 + (u - x0)·sx ; v' = Y0 + (v - y0)·sy
    return [round(t, 6) for t in (a * sx, b * sy, a * (X0 - x0 * sx) + b * (Y0 - y0 * sy) + c,
                                   d * sx, e * sy, d * (X0 - x0 * sx) + e * (Y0 - y0 * sy) + f)]


Z67 = lambda a: [[round((x + 380) * 1.2634), round((y + 90) * 1.2634)] for x, y in a]
Z828 = lambda a: [[round(x * 1.2634), round((y + 100) * 1.2634)] for x, y in a]
P67 = {
    'vien': Z67([[130, 95], [205, 40], [625, 40], [625, 150], [595, 150], [595, 268], [285, 268], [285, 590], [55, 590], [55, 150]]),
    'CH11': Z67([[130, 95], [205, 40], [318, 40], [318, 140], [225, 140], [185, 152]]), 'CH08': Z67([[55, 150], [130, 95], [185, 152], [165, 178], [165, 295], [55, 295]]),
    'CH12': Z67([[318, 40], [410, 40], [410, 140], [318, 140]]), 'CH12A': Z67([[410, 40], [495, 40], [495, 140], [410, 140]]), 'CH15A': Z67([[495, 40], [625, 40], [625, 140], [495, 140]]),
    'CH01': Z67([[280, 160], [415, 160], [415, 265], [280, 265]]), 'CH15': Z67([[450, 160], [595, 160], [595, 265], [450, 265]]),
    'CH08A': Z67([[55, 295], [165, 295], [165, 385], [55, 385]]), 'CH06': Z67([[55, 385], [165, 385], [165, 470], [55, 470]]), 'CH05': Z67([[55, 470], [130, 470], [130, 590], [55, 590]]),
    'CH02': Z67([[178, 320], [285, 320], [285, 405], [178, 405]]), 'CH03': Z67([[178, 405], [285, 405], [285, 480], [178, 480]]), 'CH05A': Z67([[178, 480], [285, 480], [285, 590], [178, 590]])}
P828 = {
    'vien': Z828([[150, 150], [200, 100], [495, 95], [495, 165], [470, 165], [470, 235], [300, 235], [300, 465], [133, 465], [133, 205]]),
    'DL10': Z828([[150, 150], [200, 100], [250, 100], [250, 160], [215, 160], [190, 185]]), 'DL09': Z828([[133, 205], [150, 150], [190, 185], [213, 205]]),
    'DL11': Z828([[250, 100], [305, 100], [305, 160], [250, 160]]), 'DL12': Z828([[305, 98], [362, 98], [362, 160], [305, 160]]), 'DL12A': Z828([[362, 97], [420, 97], [420, 160], [362, 160]]),
    'DL15A': Z828([[420, 96], [495, 95], [495, 160], [420, 160]]), 'DL01': Z828([[285, 172], [345, 172], [345, 235], [285, 235]]), 'DL15': Z828([[400, 170], [470, 170], [470, 235], [400, 235]]),
    'DL08': Z828([[133, 205], [213, 205], [213, 262], [133, 262]]), 'DL08A': Z828([[133, 262], [213, 262], [213, 318], [133, 318]]), 'DL06': Z828([[133, 318], [213, 318], [213, 375], [133, 375]]),
    'DL05': Z828([[133, 375], [213, 375], [213, 465], [133, 465]]), 'DL02': Z828([[218, 280], [300, 280], [300, 335], [218, 335]]), 'DL03': Z828([[218, 335], [300, 335], [300, 385], [218, 385]]),
    'DL05A': Z828([[218, 385], [300, 385], [300, 465], [218, 465]])}
DX = 777   # nửa phải (tầng trên căn thông tầng) lệch sang phải so với nửa trái


def bb(p):
    return (min(q[0] for q in p), min(q[1] for q in p), max(q[0] for q in p), max(q[1] for q in p))


M67 = khop(bb(P67['vien'])); M828 = khop(bb(P828['vien']))
M828b = M828[:2] + [round(M828[2] - M828[0] * DX, 6)] + M828[3:5] + [round(M828[5] - M828[3] * DX, 6)]
LOAI = {'CH02': '1PN', 'CH03': '1PN', 'CH06': '1PN', 'CH08A': '1PN', 'CH12': '1PN', 'CH12A': '1PN', 'CH01': '2PN', 'CH05': '2PN', 'CH05A': '2PN',
        'CH08': '3PN', 'CH11': '3PN', 'CH15': '3PN', 'CH15A': '3PN'}
dat = lambda P, m: {k: [ap(m, *q) for q in p] for k, p in P.items()}
U67, U828a = dat(P67, M67), dat(P828, M828); U828b = U828a   # tầng trên căn thông tầng: cùng vị trí, chỉ ảnh lệch DX (M828b)
o67 = [{'c': k, 'l': LOAI[k], 'p': p} for k, p in U67.items() if k != 'vien']
oDL = lambda U, ch=None: [{'c': k, 'l': 'Duplex', 'p': p} for k, p in U.items() if k != 'vien' and (ch is None or k in ch)]
op = lambda m: {'w': 1530, 'h': 1077, 'm': m}
DUOI1 = [8, 10, 12, 14, 16, 18, 21, 23, 25, 27]; DUOI2 = [29, 31, 33, 35]
nhom = [
    {'t': [6, 7], 'mb': '67', 'o': o67, 'op': op(M67)},
    {'t': DUOI1, 'mb': '828a', 'o': oDL(U828a), 'op': op(M828)},
    {'t': [f + 1 for f in DUOI1], 'mb': '828b', 'o': oDL(U828b), 'op': op(M828b)},
    {'t': DUOI2, 'mb': '2936a', 'o': oDL(U828a), 'op': op(M828)},
    {'t': [f + 1 for f in DUOI2], 'mb': '2936b', 'o': oDL(U828b), 'op': op(M828b)},
    {'t': [37], 'mb': '3738a', 'o': [{'c': 'DL15', 'l': 'Penthouse', 'p': U828a['DL15']}], 'op': op(M828)},
    {'t': [38], 'mb': '3738b', 'o': [{'c': 'DL15', 'l': 'Penthouse', 'p': U828b['DL15']}], 'op': op(M828b)}]

# ---- S1–S4 theo tổng mặt bằng chủ đầu tư (điểm ảnh nền 3000 px; anh Hiếu 24/12/2026: "các tòa liền nhau") ----
# Tổng mặt bằng: S4 Stella, S3 Aura, S2 Lumina là một dải nhà liền dọc Đại lộ 40m (mép bắc y 200, mép nam y 355, x 640 – 2290);
# S1 Luna chữ L đối xứng S5 (x' = 2915 − x); giữa S5 – S4 và S2 – S1 là sân vườn trên mái khối đế 5 tầng (bể bơi nhỏ).
a_, b_, c_, d_, e_, f_ = MNEN; DET = a_ * e_ - b_ * d_
veNen = lambda x, z: ((e_ * (x - c_) - b_ * (z - f_)) / DET, (-d_ * (x - c_) + a_ * (z - f_)) / DET)
S1V = [ap(MNEN, 2915 - u, v) for u, v in (veNen(x, z) for x, z in reversed(U67['vien']))]
CAO = 5 * 5 + 35 * 3.9; MT = {'url': 'mat-tien.webp', 'rong': 21.5, 'cao': 6 * CAO / 40}
hcn = lambda x0, x1, y0=200, y1=355: [ap(MNEN, x0, y0), ap(MNEN, x1, y0), ap(MNEN, x1, y1), ap(MNEN, x0, y1)]
khoi = [{'kieu': 'de', 'mt': MT, 'mauMai': 0xd9d4ca, 'vien': v, 'n': 40, 'h': round(CAO / 40, 4), 'ten': [f'TÒA {ma} · {ten}', '40 tầng · chưa mở bán']}
        for ma, ten, v in (('S4', 'STELLA', hcn(640, 1143)), ('S3', 'AURA', hcn(1143, 1773)), ('S2', 'LUMINA', hcn(1773, 2290)), ('S1', 'LUNA', S1V))]
khoi += [{'kieu': 'xe', 'mai': True, 'vien': hcn(x0, x1), 'n': 5, 'h': 5.0} for x0, x1 in ((490, 640), (2290, 2425))]

_x = [q[0] for k in khoi for q in k['vien']] + [q[0] for q in U67['vien']]; _z = [q[1] for k in khoi for q in k['vien']] + [q[1] for q in U67['vien']]
NHIN = {'tam': [round((min(_x) + max(_x)) / 2 - 12, 1), round((min(_z) + max(_z)) / 2, 1)], 'r': round(max(max(_x) - min(_x), max(_z) - min(_z)) / 2 * 1.7, 1)}   # nới khung để thấy trọn 5 tòa trên màn ngang
H = {'tam': TAM, 'lat': round(LAT, 6), 'ranh': RANH,
     'duong': [{'ten': 'Đại lộ 40m', 'p': ap(MNEN, 1500, 40), 'g': 87}, {'ten': 'Nguyễn Văn Huyên kéo dài', 'p': ap(MNEN, 30, 600), 'g': 0}],
     'tang': {'cao': [5.0] * 5 + [3.9] * 35, 'de': 5},
     'nen': {'anh': 'nen-tong-mat-bang.webp', 'w': NW, 'h': NH, 'm': MNEN},
     'toa': {'S5': {'ten': ['TÒA S5 · SOL CRYSTAL', '40 tầng · đang mở bán'], 'n': 40, 'vien': U67['vien'], 'nhom': nhom}},
     'khoi': khoi, 'nhin': NHIN}
ra = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'Noble-Crystal-Tay-Ho', 'hinh-3d.json')
json.dump(H, open(ra, 'w'), ensure_ascii=False, separators=(',', ':'))
xs = [p[0] for p in U67['vien']]; zs = [p[1] for p in U67['vien']]
print('tam', TAM, 'S5 rộng', round(max(xs) - min(xs), 1), 'm, sâu', round(max(zs) - min(zs), 1), 'm')
for k in ('CH12', 'CH01'):
    p = U67[k]; a = sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2
    print(k, 'khung', round(abs(a), 1), 'm²')
