#!/usr/bin/env python3
"""Dựng du-an/The-Parkland/hinh-3d.json cho assets/sa-ban-cc.js (sa bàn chung cư dùng chung, mẫu Lumière).

* Khung từng căn: mb/mb.json (đo trên mặt bằng tầng chủ đầu tư mb/tang/*.webp, toạ độ % của ảnh).
  Tỉ lệ mét / điểm ảnh = trung vị sqrt(DT thông thủy / DT khung) × 1,03 (khung vẽ theo mép tường ngoài).
* Tổng mặt bằng chủ đầu tư (nen-phoi-canh.webp, cùng khung với mb/tong-the.webp, hệ 3600 px) đặt lên ảnh vệ tinh Esri
  bằng phép đồng dạng khớp 7 ngã tư (MOC): góc đường Đảo Dừa 9, đường giữa dự án, đường phía nam, các đường cắt Chà Là 15.
  Sai số trung bình khoảng 7 m, vị trí minh họa.
* Đặt tòa: tâm và góc xoay theo khung tòa trên tổng mặt bằng (mb.json mp.zones); hướng bản vẽ (XOAY) theo mặt bằng tiện ích
  Spring Garden và hướng ban công trong bảng hàng.
* P6, P8 giật cấp từ tầng 28, 32, 35: vienT theo khối căn từng nhóm tầng. M2 chưa mở bán: khối kính 34 tầng.
Chạy: python3 tools/parkland_hinh_3d.py
"""
import cmath, json, math, os, re, statistics
from PIL import Image
from shapely.geometry import Polygon
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'du-an', 'The-Parkland')
MB = json.load(open(os.path.join(D, 'mb', 'mb.json'), encoding='utf-8'))
# (điểm trên tổng mặt bằng rộng 1500 px, điểm trên ảnh Esri bbox 11797000,2383700,11798400,2385100: 0,6521 px/m mercator, gốc 196, 5)
MOC = [((355, 1175), (530, 810)), ((300, 867), (442, 680)), ((850, 860), (695, 572)), ((850, 1180), (762, 712)),
       ((970, 740), (722, 490)), ((1155, 525), (778, 346)), ((1333, 345), (818, 228))]
XOAY = {'P1': 0, 'P2': 90, 'P3': 90, 'P5': 0, 'P6': 0, 'P8': 0, 'M1': -90, 'M3': 90, 'M2': 0}   # bản vẽ -> tổng mặt bằng (độ, thuận kim đồng hồ)
# đúng tên tệp mặt bằng chủ đầu tư: tầng 28 & 30 là tầng dưới Duplex, 29 & 31 tầng trên, 32–35 mỗi tầng một kiểu
RIENG = {'P6': {28: 'p6-t28', 29: 'p6-t29-31', 30: 'p6-t30', 31: 'p6-t29-31', 32: 'p6-t32', 33: 'p6-t33', 34: 'p6-t34', 35: 'p6-t35'},
         'P8': {28: 'p8-t28', 29: 'p8-t29-31', 30: 'p8-t30', 31: 'p8-t29-31', 32: 'p8-t32', 33: 'p8-t33', 34: 'p8-t34', 35: 'p8-t35'}}
LOAI = {'studio': 'Studio', '1br1': '1PN+', '2br': '2PN', '2br1': '2PN+', '3br': '3PN', 'duplex': 'Duplex', 'penthouse': 'Penthouse'}
# ranh giai đoạn 1 (đường viền sáng) và ranh toàn The Parkland (tim đường bao), hệ 1500 px
RANH = [(927, 40), (945, 31), (1085, 45), (1165, 71), (1187, 95), (1184, 132), (1162, 170), (1077, 310), (1139, 315), (1211, 452), (1158, 509), (590, 459), (588, 389), (672, 382), (692, 291), (875, 301)]
CAT = [(927, 40), (945, 31), (1085, 45), (1165, 71), (1187, 95), (1184, 132), (1162, 170), (1077, 310), (1139, 315), (1211, 452), (1168, 500), (1178, 525), (985, 742), (1046, 850), (965, 940), (1228, 1172), (1222, 1196), (340, 1196),
       (256, 640), (266, 575), (300, 446), (590, 459), (588, 389), (672, 382), (692, 291), (875, 301)]


def so(s): return [complex(*map(float, q.split(','))) for q in s.split()]
def duong(s):   # path "M22.57 46.34L14.47 …Z" (%), chỉ có M, L
    v = [float(x) for x in re.findall(r'-?[\d.]+', s)]; return [complex(a, b) for a, b in zip(v[::2], v[1::2])]
def P(ds): return Polygon([(z.real, z.imag) for z in ds]).buffer(0)
def lam(z, n=2): return [round(z.real, n), round(z.imag, n)]


def dong_dang(S, W):
    ms, mw = sum(S) / len(S), sum(W) / len(W)
    a = sum((s - ms).conjugate() * (w - mw) for s, w in zip(S, W)) / sum(abs(s - ms) ** 2 for s in S)
    return a, mw - a * ms


def main():
    K = 2.4   # 1500 px -> 3600 px
    S = [complex(*s) * K for s, _ in MOC]
    mer = [(11797000 + (x - 196) * 1.5334, 2385100 - (y - 5) * 1.5334) for _, (x, y) in MOC]
    a, b = dong_dang(S, [complex(X, -Y) for X, Y in mer])
    c0 = complex(960, 275) * K                      # tâm giai đoạn 1
    tam = a * c0 + b; tam = (tam.real, -tam.imag); lat = math.degrees(math.atan(math.sinh(tam[1] / 6378137))); KM = 1 / math.cos(math.radians(lat))
    A = a / KM; B = (b - complex(tam[0], -tam[1])) / KM      # điểm ảnh 3600 -> mét
    print('m/px', round(abs(A), 4), 'xoay', round(math.degrees(cmath.phase(A)), 2), 'lệch mốc (m)', [round(abs(a * s + b - complex(X, -Y)) / KM, 1) for s, (X, Y) in zip(S, mer)])
    khoi_tmb = {q['k']: so(q['s']) for z in MB['mp']['zones'] for q in z['b']}
    toa, khoi, kiem = {}, [], {}
    for k in ['P1', 'P2', 'P3', 'P5', 'P6', 'P8', 'M1', 'M3', 'M2']:
        t = MB['towers'][k]; n = t['floors']; quad = khoi_tmb[k]
        theo = {}
        for f in range(1, n + 1):
            key = RIENG.get(k, {}).get(f) or next((g[2] for g in t['groups'] if g[0] <= f <= g[1]), None)
            if key: theo.setdefault(key, []).append(f)
        kichco = {}
        for key in theo:
            im = Image.open(os.path.join(D, MB['plans'][key]['image'])); kichco[key] = im.size
        hinh = lambda key: {u['a']: [complex(z.real * kichco[key][0] / 100, z.imag * kichco[key][1] / 100) for z in duong(u['s'])] for u in MB['plans'][key]['units'] if not u.get('up')}
        chinh = max(theo, key=lambda q: len(theo[q])); h0 = hinh(chinh)
        s0 = statistics.median((MB['catalog'][f'{chinh}-{c}']['n'] / P(p).area) ** .5 for c, p in h0.items() if (MB['catalog'].get(f'{chinh}-{c}') or {}).get('n')) * 1.03
        # viền khối: gộp căn, lấp hành lang và lõi thang
        def vien(key, them=()):
            u = unary_union([P(p) for p in hinh(key).values()] + list(them)); d = 7 / s0
            v = u.buffer(d, join_style=2).buffer(-d, join_style=2)
            if v.geom_type != 'Polygon': v = max(v.geoms, key=lambda g: g.area)
            return Polygon(v.exterior).simplify(.25 / s0)
        v0 = vien(chinh); hop = v0.minimum_rotated_rectangle.centroid; cv = complex((v0.bounds[0] + v0.bounds[2]) / 2, (v0.bounds[1] + v0.bounds[3]) / 2)
        # góc trục dài khung tòa trên tổng mặt bằng
        e = [quad[(i + 1) % 4] - quad[i] for i in range(4)]; L = max(e, key=abs); th = math.degrees(cmath.phase(L)); w = XOAY[k]
        while th - w > 90: th -= 180
        while th - w < -90: th += 180
        R = cmath.rect(1, math.radians(th)) * A / abs(A); Wc = A * (sum(quad) / 4) + B
        tg = lambda z: R * s0 * (z - cv) + Wc
        pts = lambda pg: [lam(tg(complex(x, y))) for x, y in list(pg.exterior.coords)[:-1]]
        print(k, 'm/px', round(s0, 4), 'dài×rộng', round((v0.bounds[2] - v0.bounds[0]) * s0, 1), round((v0.bounds[3] - v0.bounds[1]) * s0, 1), '| trên TMB', round(abs(L) * abs(A), 1), round(min(map(abs, e)) * abs(A), 1), '| góc', round(th, 1), theo)
        kiem[k] = P([complex(*q) for q in pts(v0)])
        de = [lam(A * (sum(quad) / 4 + (q - sum(quad) / 4) * 1.03) + B) for q in quad]
        if k == 'M2':
            khoi.append({'kieu': 'kinh', 'n': n, 'h': 3.3, 'ten': ['TÒA M2', 'Chưa mở bán'], 'vien': pts(v0)}); continue
        nhom, vt = [], [{'t': [1], 'p': de}]
        for key, fs in sorted(theo.items(), key=lambda q: q[1][0]):
            W, H = kichco[key]; m = R * s0; T = Wc - m * cv; o = []
            loai = {u['a']: LOAI.get(u['t'], '') for u in MB['plans'][key]['units']}
            for c, p in hinh(key).items(): o.append({'c': c, 'l': loai[c], 'p': [lam(tg(z)) for z in p]})
            nhom.append({'t': fs, 'mb': key, 'o': o, 'op': {'w': W, 'h': H, 'm': [round(m.real, 6), round(-m.imag, 6), round(T.real, 3), round(m.imag, 6), round(m.real, 6), round(T.imag, 3)]}})
            if k in RIENG: vt.append({'t': fs, 'p': pts(vien(key))})
        dinh = next(key for key, fs in theo.items() if n in fs)
        toa[k] = {'ten': [f'TÒA {k}', f'{n} tầng'], 'vien': pts(vien(dinh)), 'vienT': vt, 'n': n, 'nhom': nhom}
    for i in kiem:
        for j in kiem:
            if i < j and kiem[i].distance(kiem[j]) < 12: print('GẦN', i, j, round(kiem[i].distance(kiem[j]), 1))
    met = lambda ds: [lam(A * complex(*q) * K + B, 1) for q in ds]
    def nhan(ten, p, q):   # tên đường: đặt tại p, chạy theo p -> q
        z, z2 = A * complex(*p) * K + B, A * complex(*q) * K + B; return {'ten': ten, 'p': lam(z, 1), 'g': round(math.degrees(cmath.phase(z2 - z)), 1)}
    W0 = 3600
    out = {'nguon': 'Khung căn theo mặt bằng tầng chủ đầu tư; vị trí tòa, cảnh quan theo tổng mặt bằng chủ đầu tư ghép lên ảnh vệ tinh Esri, lệch vài mét. Chiều cao tầng minh họa.',
           'tam': [round(tam[0], 2), round(tam[1], 2)], 'lat': round(lat, 6), 'ranh': met(RANH),
           'duong': [nhan('Đường Đảo Dừa 9', (283, 520), (300, 446)), nhan('Đường Chà Là 15', (1285, 395), (1335, 338)), nhan('Công viên trung tâm 3,6 ha', (735, 640), (835, 640)), nhan('Đại lộ Ngọc Trai', (1440, 62), (1500, 105))],
           'tang': {'cao': [5.4] + [3.3] * 40, 'de': 1}, 'toa': toa,
           'nen': {'anh': 'nen-phoi-canh.webp?v=1', 'w': W0, 'h': 3000, 'm': [round(A.real, 6), round(-A.imag, 6), round(B.real, 3), round(A.imag, 6), round(A.real, 6), round(B.imag, 3)], 'cat': met(CAT)},
           'khoi': khoi}
    json.dump(out, open(os.path.join(D, 'hinh-3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('tam', out['tam'], out['lat'], os.path.getsize(os.path.join(D, 'hinh-3d.json')) // 1024, 'KB')


if __name__ == '__main__':
    main()
