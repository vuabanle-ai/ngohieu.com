#!/usr/bin/env python3
"""Dựng du-an/Masteri-Grand-Avenue/hinh-3d.json cho assets/sa-ban-cc.js (sa bàn chung cư dùng chung, mẫu Lumière).

* Khung từng căn: mat-bang.json (tools/build_grand_avenue.py, vẽ theo mặt bằng tầng điển hình tòa S2 của chủ đầu tư, S1 lật đối xứng).
* Đặt tòa: tổng mặt bằng Masteri Grand Avenue in trên bản đồ toàn khu Vinhomes Global Gate Cổ Loa (nen-co-loa-a/b.jpg) có ghi
  số từng căn hai tòa (khớp đúng cách đánh số trong mat-bang.json). Đo góc tòa trên bản đồ đó (MOC, điểm ảnh của ô cắt
  3 lần quanh dự án, gốc GOC_CAT trên ảnh 8192 px ghép a+b), khớp đồng dạng (xoay, tỉ lệ, dời) cho từng tòa,
  rồi đổi sang ảnh vệ tinh bằng GEO của sa bàn Cổ Loa. Vị trí minh họa, lệch vài mét.
* Chiều cao: 45 tầng (cafeland); tầng 1, 2 khối đế, tầng căn hộ 3,3 m là minh họa.
Chạy: python3 tools/mga_hinh_3d.py
"""
import json, math, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'du-an', 'Masteri-Grand-Avenue')
MB = json.load(open(os.path.join(D, 'mat-bang.json'), encoding='utf-8'))
WK, HK, SPX = 3975.4, 3180.3, 8192 / 3975.4          # bản đồ khu Cổ Loa: mét, điểm ảnh / mét
GEO = {'A': [[.169670588, .14496093], [-.14496093, .169670588]], 'b': [132.871, 114.0515], 'X0': 26017, 'Y0': 14419}
GOC_CAT = (4687.05, 530.79)                          # ô cắt quanh dự án trên ảnh 8192 px, phóng 3 lần
RR = 20037508.342789244
GIUA = MB['h'] / 2
# điểm trùng: toạ độ mặt bằng (mat-bang.json) -> điểm ảnh trên ô cắt
MOC = {
    'A2': [((42, 55), (225, 165)), ((42, 445), (215, 282.5)), ((730, 1215), (400, 532.5)), ((1120, 285), (532.5, 257.5)),
           ((1155, 55), (552.5, 187.5)), ((1070, 1200), (500, 530))],
    'B2': [((730, 2 * GIUA - 1215), (377.5, 745)), ((1070, 2 * GIUA - 1200), (475, 752.5)), ((42, 2 * GIUA - 445), (155, 955)),
           ((42, 2 * GIUA - 55), (150, 1075)), ((1155, 2 * GIUA - 55), (475, 1100))],
}


def dong_dang(cap):
    """Khớp đồng dạng z' = a·z + b (số phức), không lật."""
    P = np.array([complex(*p) for p, _ in cap]); Q = np.array([complex(*q) for _, q in cap])
    pm, qm = P.mean(), Q.mean(); a = ((Q - qm) * np.conj(P - pm)).sum() / (abs(P - pm) ** 2).sum(); b = qm - a * pm
    sai = abs(a * P + b - Q)
    return a, b, sai


def cat_sang_mercator(u, v):
    kx, ky = GOC_CAT[0] + u / 3, GOC_CAT[1] + v / 3
    x, z = kx / SPX, ky / SPX                         # mét trên bản đồ khu, gốc góc trên trái
    (ga, gb), (gc, gd) = GEO['A']
    px = ga * x + gb * z + GEO['b'][0] + GEO['X0'] * 256
    py = gc * x + gd * z + GEO['b'][1] + GEO['Y0'] * 256
    n = 256 * 2 ** 15
    return px / n * 2 * RR - RR, RR - py / n * 2 * RR


def main():
    F = {}
    for t, cap in MOC.items():
        a, b, sai = dong_dang(cap)
        F[t] = (a, b)
        print(t, 'tỉ lệ m/đơn vị', round(abs(a) / 3 / SPX, 4), 'góc', round(math.degrees(math.atan2(a.imag, a.real)), 1), 'sai lệch điểm (m)', [round(s / 3 / SPX, 1) for s in sai])
    allp = [q for u in MB['can'].values() for q in u['p']]
    cx = sum(p[0] for p in allp) / len(allp); cz = sum(p[1] for p in allp) / len(allp)
    # tâm: tâm hai tòa
    tm = [cat_sang_mercator(*(lambda w: (w.real, w.imag))(F['A2' if cz2 < GIUA else 'B2'][0] * complex(cx, cz2) + F['A2' if cz2 < GIUA else 'B2'][1])) for cz2 in (GIUA - 600, GIUA + 600)]
    tam = [(tm[0][0] + tm[1][0]) / 2, (tm[0][1] + tm[1][1]) / 2]
    lat = math.degrees(math.atan(math.sinh(tam[1] / 6378137)))
    KM = 1 / math.cos(math.radians(lat))

    def met(t, p):
        a, b = F[t]; w = a * complex(*p) + b; mx, my = cat_sang_mercator(w.real, w.imag)
        return [round((mx - tam[0]) / KM, 2), round(-(my - tam[1]) / KM, 2)]

    def tron(p):  # bỏ điểm trùng liền nhau
        o = []
        for q in p:
            if not o or abs(o[-1][0] - q[0]) + abs(o[-1][1] - q[1]) > .01: o.append(q)
        return o

    toa = {}
    T27 = MB['t27']
    tang_cc = [f for f in range(3, 44) if f != 13 and f != 27]
    for t in ('A2', 'B2'):
        o23 = [{'c': k.split('.')[1], 'l': MB['thong_so'][t]['03'][k.split('.')[1]]['l'], 'p': tron([met(t, q) for q in u['p']])}
               for k, u in sorted(MB['can'].items()) if k.startswith(t)]
        trucs = {u['c']: u for u in o23}
        o27 = [{'c': so, 'l': MB['thong_so'][t]['27'].get(so, {}).get('l', ''), 'p': trucs[truc]['p']} for so, truc in sorted(T27[t].items())]
        # viền khối tòa = các căn + hành lang, lõi của tòa (nửa đầu MB['loi'] là S2)
        nua = len(MB['loi']) // 2
        loi = MB['loi'][:nua] if t == 'A2' else MB['loi'][nua:]
        from shapely.geometry import Polygon
        from shapely.ops import unary_union
        u = unary_union([Polygon(c['p']).buffer(.6, join_style=2) for c in o23] +
                        [Polygon([met(t, q) for q in p]).buffer(.6, join_style=2) for p in loi]).buffer(-.6, join_style=2)
        if u.geom_type == 'MultiPolygon': u = max(u.geoms, key=lambda g: g.area)
        vien = [[round(x, 2), round(z, 2)] for x, z in list(u.simplify(.3).exterior.coords)[:-1]]
        toa[t] = {'ten': [('THE SUNSET · TÒA S2' if t == 'A2' else 'THE SUNRISE · TÒA S1'), '45 tầng · 820 căn'], 'vien': vien, 'n': 45,
                  'nhom': [{'t': tang_cc, 'mb': 'dh', 'o': o23}, {'t': [27], 'mb': 't27', 'o': o27}]}
    # đường quanh dự án, ranh dự án (đo trên ô cắt)
    def diem(u, v):
        mx, my = cat_sang_mercator(u, v); return [round((mx - tam[0]) / KM, 1), round(-(my - tam[1]) / KM, 1)]
    a1, a2 = diem(200, 40), diem(600, 40)
    goc_tp1 = round(math.degrees(math.atan2(a2[1] - a1[1], a2[0] - a1[0])), 1)
    b1, b2 = diem(670, 500), diem(670, 900)
    goc_ns = round(math.degrees(math.atan2(b2[1] - b1[1], b2[0] - b1[0])), 1)
    ranh = [diem(*p) for p in [(75, 60), (625, 60), (640, 110), (640, 1190), (610, 1210), (70, 1210), (55, 1180), (60, 85)]]
    out = {'nguon': 'Khung căn theo mặt bằng tầng điển hình tòa S2 chủ đầu tư (S1 đối xứng); vị trí hai tòa theo tổng mặt bằng dự án in trên bản đồ '
                    'toàn khu Vinhomes Global Gate Cổ Loa, ghép lên ảnh vệ tinh Esri; lệch vài mét. Chiều cao tầng minh họa.',
           'tam': [round(tam[0], 2), round(tam[1], 2)], 'lat': round(lat, 6), 'ranh': ranh,
           'duong': [{'ten': 'Đường Thành Phố TP1', 'p': diem(400, 25), 'g': goc_tp1}, {'ten': 'Đường Ngôi Sao', 'p': diem(675, 700), 'g': goc_ns}],
           'tang': {'cao': [5.4, 4.5] + [3.3] * 43, 'de': 2}, 'toa': toa}
    json.dump(out, open(os.path.join(D, 'hinh-3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('tam', out['tam'], 'lat', out['lat'], 'lon', round(math.degrees(tam[0] / 6378137), 6))


if __name__ == '__main__':
    main()
