#!/usr/bin/env python3
"""Dựng du-an/Imperia-Sky-Park/hinh-3d.json cho assets/sa-ban-cc.js (sa bàn chung cư dùng chung, mẫu Lumière).

* Khung từng căn: mb/mb.json (đo trên mặt bằng tầng chủ đầu tư, toạ độ % của ảnh mb/tang/<khoá>.webp rộng 1700 px).
  Tỉ lệ mét / điểm ảnh lấy từ diện tích thông thủy trong bảng hàng (quy-hang.json, khoi[].x[].tt): trung vị
  sqrt(DT thông thủy / DT khung), nhân 1,03 vì khung căn vẽ theo mép tường ngoài.
* Ranh dự án: vùng "Imperia Sky Park" (landuse=construction, way 1503809106) của OpenStreetMap, khớp khu đất trống trên ảnh Esri.
* Đặt tòa: tổng mặt bằng chủ đầu tư (mat-bang-imperia-sky-park.jpg, 1380 × 1205, bắc ở trên, khung tòa ở mb.json tmb.b)
  khớp đồng dạng với ranh OSM qua 2 góc khu đất (mép đường Đại lộ Thăng Long với mép hai đường bên). Mỗi tòa: khung căn
  theo đúng tỉ lệ bản vẽ, tâm đặt vào tâm khung tòa trên tổng mặt bằng; Sky 1 xoay 90° (bản vẽ nằm ngang, tòa dọc).
  Vị trí minh họa, lệch vài mét.
* Chiều cao: Sky 1 35 tầng, Sky 2, Sky 3 31 tầng, Sky Elite 1 40 tầng (chủ đầu tư); cao tầng minh họa.
Chạy: python3 tools/isp_hinh_3d.py
"""
import json, math, os, statistics
from shapely.geometry import Polygon
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'du-an', 'Imperia-Sky-Park')
MB = json.load(open(os.path.join(D, 'mb', 'mb.json'), encoding='utf-8'))
Q = json.load(open(os.path.join(D, 'quy-hang.json'), encoding='utf-8'))
RR = 20037508.342789244
LOT = [[105.7227874, 21.0103856], [105.7226654, 21.008803], [105.724564, 21.0085753], [105.7247592, 21.0087043], [105.7248649, 21.0102566]]
# góc khu đất trên tổng mặt bằng (điểm ảnh) <-> góc ranh OSM
MOC = [((105, 275), LOT[0]), ((1240, 275), LOT[4])]
TOA = {'S1': ('SKY 1', 35, 4, 1j), 'S2': ('SKY 2', 31, 4, 1), 'S3': ('SKY 3', 31, 4, 1), 'E1': ('SKY ELITE 1', 40, 3, 1)}   # tên, số tầng, tầng căn hộ đầu, xoay bản vẽ
NET = 5200
# nhà xe nổi 7 tầng ở giữa dự án (vùng vườn, bể bơi trên tổng mặt bằng; điểm ảnh); 7 tầng theo chủ đầu tư, cao tầng 3,0 m minh họa
XE = [(343, 610), (378, 573), (965, 573), (1000, 610), (1000, 950), (965, 985), (378, 985), (343, 950)]
# tòa chưa mở bán: khối kính, số tầng minh họa theo tòa cùng loại (Sky 2, 3: 31; Sky Elite 1: 40)
KINH = [('S5', 'SKY 5', 31), ('E2', 'SKY ELITE 2', 40)]   # ảnh ốp: mb/tang/<khoá>-net.webp


def merc(lo, la):
    return lo * math.pi / 180 * 6378137, math.log(math.tan(math.pi / 4 + la * math.pi / 360)) * 6378137


def main():
    ms = [merc(*p) for p in LOT]
    tam = (sum(m[0] for m in ms) / len(ms), sum(m[1] for m in ms) / len(ms))
    lat = math.degrees(math.atan(math.sinh(tam[1] / 6378137)))
    KM = 1 / math.cos(math.radians(lat))
    met = lambda lo, la: (lambda m: complex((m[0] - tam[0]) / KM, -(m[1] - tam[1]) / KM))(merc(lo, la))
    # tổng mặt bằng -> mét
    (p1, g1), (p2, g2) = MOC
    P1, P2, W1, W2 = complex(*p1), complex(*p2), met(*g1), met(*g2)
    A = (W2 - W1) / (P2 - P1); B = W1 - A * P1
    print('tổng mặt bằng: m/px', round(abs(A), 4), 'xoay', round(math.degrees(math.atan2(A.imag, A.real)), 2))
    xoayL = A / abs(A)
    sw = (met(*LOT[1]) - B) / A
    print('góc tây nam ranh OSM trên tổng mặt bằng (px):', round(sw.real), round(sw.imag))

    def poly_pc(s, w, h):
        return [complex(float(a) * w / 100, float(b) * h / 100) for a, b in (q.split(',') for q in s.split())]

    def dt(p):
        return abs(sum((p[i].real * p[i - 1].imag - p[i - 1].real * p[i].imag) for i in range(len(p)))) / 2

    def tron(p):
        o = []
        for q in p:
            if not o or abs(o[-1][0] - q[0]) + abs(o[-1][1] - q[1]) > .02: o.append(q)
        return o

    toa, kiem = {}, []
    for t, (ten, n, dau, xoayT) in TOA.items():
        qt = Q['toa'][t]
        # tỉ lệ m/px theo từng bản vẽ
        nhom_ve = {}
        for f_i, code in enumerate(qt['tang']):
            if all(x is None for x in qt['o'][f_i]): continue
            g = qt['k'][f_i]; nhom_ve.setdefault(g, []).append(dau + f_i)
        # khung tòa: bản vẽ tầng điển hình (nhóm 0)
        key0 = MB['k'][t][0]; P0 = MB[key0]
        def ti_le(g):
            key = MB['k'][t][g]; P = MB[key]; x = qt['khoi'][g]['x']
            return statistics.median((x[c]['tt'] / dt(poly_pc(s, P['w'], P['h']))) ** .5 for c, s in P['u'].items() if c in x) * 1.03
        s0 = ti_le(0)
        u0 = unary_union([Polygon([(z.real, z.imag) for z in poly_pc(s, P0['w'], P0['h'])]).buffer(0) for s in P0['u'].values()])
        khoi_ve = u0.buffer(160, join_style=2).buffer(-160, join_style=2)       # lấp hành lang, lõi thang (điểm ảnh bản vẽ)
        cv = complex(khoi_ve.centroid.x, khoi_ve.centroid.y)
        bt = Polygon([tuple(map(float, q.split(','))) for q in MB['tmb']['b'][t].split()])
        Wc = A * complex(bt.centroid.x, bt.centroid.y) + B
        R = xoayL * xoayT
        def the_gioi(z, s):  # điểm ảnh bản vẽ (1700 px) -> mét
            return R * s * (z - cv) + Wc
        vien = [the_gioi(complex(x, y), s0) for x, y in list(khoi_ve.simplify(6).exterior.coords)[:-1]]
        nhom = []
        for g, fs in sorted(nhom_ve.items(), key=lambda a: min(a[1])):
            key = MB['k'][t][g]; P = MB[key]; x = qt['khoi'][g]['x']; s = s0   # cùng tỉ lệ tầng điển hình để các tầng xếp thẳng
            o = []
            for c, sv in P['u'].items():
                l = (x.get(c) or {}).get('l') or ('Duplex' if key == 's2-31' and c == '06' else '')
                o.append({'c': c, 'l': l, 'p': tron([[round(w.real, 2), round(w.imag, 2)] for w in (the_gioi(z, s) for z in poly_pc(sv, P['w'], P['h']))])})
            k = R * s * 1700 / NET      # điểm ảnh ảnh nét -> mét
            T = Wc - R * s * cv
            hh = round(P['h'] * NET / P['w'])
            nhom.append({'t': sorted(fs), 'mb': key, 'o': o, 'op': {'w': NET, 'h': hh, 'm': [round(k.real, 6), round(-k.imag, 6), round(T.real, 3), round(k.imag, 6), round(k.real, 6), round(T.imag, 3)]}})
        toa[t] = {'ten': [ten, f'{n} tầng'], 'vien': [[round(w.real, 2), round(w.imag, 2)] for w in vien], 'n': n, 'dau': dau, 'tg': qt['tang'], 'nhom': nhom}
        kiem.append((t, Polygon([(w.real, w.imag) for w in vien])))
        print(t, 'm/px', round(s0, 4), 'dài × rộng (m)', [round(v, 1) for v in (khoi_ve.bounds[2] - khoi_ve.bounds[0], khoi_ve.bounds[3] - khoi_ve.bounds[1])], 'x', round(s0, 4))
    for i in range(len(kiem)):
        for j in range(i + 1, len(kiem)):
            a, b = kiem[i][1], kiem[j][1]
            print('khoảng cách', kiem[i][0], kiem[j][0], round(a.distance(b), 1), 'm', 'CHỒNG' if a.intersects(b) else '')
    lot = Polygon([(w.real, w.imag) for w in (met(*p) for p in LOT)])
    for t, p in kiem: print(t, 'trong ranh' if lot.contains(p) else 'RA NGOÀI RANH', round(p.difference(lot).area, 1))
    xe = Polygon([((A * complex(u, v) + B).real, (A * complex(u, v) + B).imag) for u, v in XE])
    print('nhà xe m²', round(xe.area), [(t, round(p.distance(xe), 1)) for t, p in kiem])

    def px(u, v):
        z = A * complex(u, v) + B; return [round(z.real, 2), round(z.imag, 2)]

    def diem(lo, la):
        z = met(lo, la); return [round(z.real, 1), round(z.imag, 1)]
    g_dl = (lambda a, b: round(math.degrees(math.atan2((b - a).imag, (b - a).real)), 1))(met(105.72265, 21.010558), met(105.72503, 21.010407))
    g_at = (lambda a, b: round(math.degrees(math.atan2((b - a).imag, (b - a).real)), 1))(met(105.722629, 21.008161), met(105.724101, 21.008075))
    out = {'nguon': 'Khung căn theo mặt bằng tầng chủ đầu tư; ranh dự án theo OpenStreetMap; vị trí tòa theo tổng mặt bằng chủ đầu tư ghép lên ảnh vệ tinh Esri, lệch vài mét. '
                    'Chiều cao tầng minh họa.',
           'tam': [round(tam[0], 2), round(tam[1], 2)], 'lat': round(lat, 6), 'ranh': [diem(*p) for p in LOT],
           'duong': [{'ten': 'Đại lộ Thăng Long', 'p': diem(105.7238, 21.010482), 'g': g_dl},
                     {'ten': 'Đường An Thọ 1', 'p': diem(105.7235, 21.008092), 'g': g_at}],
           'tang': {'cao': [5.4, 4.5, 4.5] + [3.3] * 40, 'de': 3}, 'toa': toa,
           # tổng mặt bằng chủ đầu tư (đã xoá các biển tên tòa) trải lên nền trong ranh và lên mái nhà xe
           'nen': {'anh': 'nen-tien-ich.webp?v=1', 'w': 1380, 'h': 1205, 'm': [round(A.real, 6), round(-A.imag, 6), round(B.real, 3), round(A.imag, 6), round(A.real, 6), round(B.imag, 3)]},
           'khoi': [{'kieu': 'xe', 'n': 7, 'h': 3.0, 'mai': True, 'ten': ['NHÀ XE NỔI 7 TẦNG', 'Bể bơi, vườn trên mái'], 'vien': [px(*q) for q in XE]}] +
                   [{'kieu': 'kinh', 'n': n, 'h': 3.3, 'ten': [ten, 'Chưa mở bán'], 'vien': [px(*map(float, q.split(','))) for q in MB['tmb']['b'][k].split()]} for k, ten, n in KINH]}
    json.dump(out, open(os.path.join(D, 'hinh-3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('tam', out['tam'], 'lat', out['lat'])


if __name__ == '__main__':
    main()
