#!/usr/bin/env python3
"""Khối 3D các tòa cao tầng trong Vinhomes Global Gate Cổ Loa -> du-an/Vinhomes-Global-Gate-Co-Loa/quanh/ (quanh.json + mt-*.webp).

Toạ độ: mét trên bản đồ toàn khu (nen-co-loa, 3975,4 x 3180,3 m, gốc giữa), dùng chung cho khu.js của mọi dự án trong khu.
* Viền tòa lấy từ dữ liệu từng dự án: Lumière Prime Hills (toa.json), Imperia Signature (toa.json), Masteri Grand Avenue (hinh-3d.json).
  Imperia Signature đặt theo hình tòa in trên bản đồ khu (DAT). Prime Hills dùng MET trong khu.js của dự án; Grand Avenue đổi từ web mercator bằng GEO.
* Khách sạn 42 tầng (baodautu.vn), văn phòng 24 tầng (vec.global): chưa có mặt bằng công bố, khối dựng theo phối cảnh nhìn từ hồ, vị trí minh họa.
* Mặt tiền mt-*.webp cắt từ phối cảnh chủ đầu tư, nắn phẳng, phủ trọn chiều cao tòa.
* Ảnh tải từ web (đặt trong thư mục ANH): mga-kv.png (KV The Sunrise, masterisehomes.com), khach-san-can.png (cận cảnh sky lounge khách sạn, phối cảnh chủ đầu tư đăng trên duanvinhomecoloa.com).
  Thiếu ANH thì giữ nguyên các mt-mga, mt-ks, mt-ks-vang đã có.
Chạy: ANH=<thư mục> python3 tools/co_loa_quanh.py [--xem anh.png]"""
import json, math, os, sys
import cv2, numpy as np
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R0 + '/du-an/'; RA = D + 'Vinhomes-Global-Gate-Co-Loa/quanh/'
WK, HK = 3975.4, 3180.3
doc = lambda f: json.load(open(D + f, encoding='utf-8'))
TOA = []
def them(ma, da, ten, tang, h, p, mt, **k): TOA.append(dict(ma=ma, da=da, ten=ten, tang=tang, h=round(h, 1), p=[[round(x, 2), round(z, 2)] for x, z in p], mt=mt, **k))

# Lumière Prime Hills
P = doc('Lumiere-Prime-Hills/toa.json'); a, b, c, d, e, f = -.00375, -1.03929, 1.04099, -.00387, 153.49, -1242.57
ph = lambda x, z: (a * x + b * z + e, c * x + d * z + f)
for ma, t in P['toa'].items():
    g = t['mat']; them(ma, 'ph', t['ten'], 45, 5.4 + 44 * 3.35, [ph(x / g['ppm'] + g['x'], z / g['ppm'] + g['z']) for x, z in g['vien']], 'prime')
them('VP', 'ph', 'Văn phòng', 45, 45 * 4.1, [ph(*q) for q in P['vp']], 'prime-vp')

# Imperia Signature: x cảnh -> dọc bản đồ, z cảnh -> ngang bản đồ
S = doc('Imperia-Signature-Co-Loa/toa.json')
DAT = {'A': (335, -531), 'P': (335, -531), 'M1': (330, -554.5), 'M2': (330, -554.5), 'M3': (330, -554.5)}
for ma, t in S['toa'].items():
    q = [(x / S['ppm'] + t['x0'], z / S['ppm'] + t['y0']) for x, z in t['vien']]
    if t['goc'] == -90: q = [(-z, x) for x, z in q]
    ex, ez = DAT[ma]; C = t['kh'] == 'C'; n = t['ten'].split(' (')
    them(ma, 'conti' if C else 'cosmo', n[0], 45, 45 * 3.3 + 5, [(-1.04 * (z + t['z']) + ex, 1.04 * (x + t['x']) + ez) for x, z in q], 'conti' if C else 'cosmo')

# Masteri Grand Avenue: mét quanh tâm web mercator -> bản đồ khu
G = doc('Masteri-Grand-Avenue/hinh-3d.json'); km = 1 / math.cos(math.radians(G['lat'])); RR = 20037508.342789244; N = 256 * 2 ** 15
A = np.array([[.169670588, .14496093], [-.14496093, .169670588]]); I = np.linalg.inv(A); B = np.array([132.871, 114.0515]) + np.array([26017, 14419]) * 256
def mga(x, z):
    mx, my = G['tam'][0] + x * km, G['tam'][1] - z * km
    u = I @ (np.array([(mx + RR) / (2 * RR) * N, (RR - my) / (2 * RR) * N]) - B); return u[0] - WK / 2, u[1] - HK / 2
for ma, t in G['toa'].items(): them(ma, 'mga', 'The Sunset' if ma == 'A2' else 'The Sunrise', 45, sum(G['tang']['cao']), [mga(*q) for q in t['vien']], 'mga')

# Lumière Essence Peak: hinh-3d.json của dự án, cảnh -> bản đồ khu theo MET trong khu.js; 45 tầng (chủ đầu tư), mặt tiền minh họa
E = doc('Lumiere-Essence-Peak/hinh-3d.json'); ea, eb, ec, ed, ee, ef = 0, -1.04, 1.04, 0, 121.9, -530.2
for ma, t in E['toa'].items(): them(ma, 'ep', 'Peak I' if ma == 'Y2' else 'Peak II', 45, 5.4 + 44 * 3.35, [(ea * x + eb * z + ee, ec * x + ed * z + ef) for x, z in t['bao']], 'mga')

# Tổ hợp khách sạn, văn phòng (minh họa theo phối cảnh in trên lô đất của bản đồ khu)
hop = lambda x, z, w, s: [(x - w / 2, z - s / 2), (x + w / 2, z - s / 2), (x + w / 2, z + s / 2), (x - w / 2, z + s / 2)]
# Phối cảnh chủ đầu tư nhìn từ hồ trung tâm: văn phòng sát đường Trường Sa (X lớn), khách sạn phía trong; mặt kính quay ra hồ (-Z), hông vàng quay về phía -X.
# mỗi tòa gồm 3 phiến lệch nhau; dai: cao độ (tỉ lệ) tầng sky lounge có mái loe; de: chân loe
KS = lambda ma, ten, tang, h, x, w, zt, d, **k: them(ma, 'ks', ten, tang, h, hop(x, zt + d / 2, w, d), 'ks', **k)
KS('VP1', '', 24, 107, 128, 25, -34, 32, dai=[.64], de=1)
KS('VP2', 'Văn phòng 24 tầng', 24, 118, 102, 26, -41, 36, de=1)
KS('VP3', '', 24, 112, 91, 20, -5, 20)
KS('KS1', '', 42, 157, 35, 13, -31, 28, dai=[.46], de=1)
KS('KS2', 'Khách sạn 5 sao 42 tầng', 42, 165, 19, 20, -39, 32, dai=[.85], de=1)
KS('KS3', '', 42, 145, 9, 18, -7, 22)
for i, (x, zt, d, h) in enumerate([(115.3, -39, 40, 121), (28.8, -37, 36, 169)]): them(f'BT{i}', 'ks', '', 0, h, hop(x, zt + d / 2, 1.4, d), 'be')
them('DE1', 'ks', '', 2, 9, hop(61, -10, 44, 40), 'de'); them('DE2', 'ks', '', 3, 14, hop(66, 2, 38, 34), 'de')

# mặt tiền: (ảnh, [(tứ giác TL TR BR BL, rộng mét)...])
o3 = lambda p: [(1150 + (x - 1435) / .5895, 300 + y / .5895) for x, y in p]; o1 = lambda p: [(740 + x, 130 + y) for x, y in p]; o2 = lambda p: [(400 + x, 120 + y) for x, y in p]
MT = {
 'conti': ('Imperia-Signature-Co-Loa/pc/tu-duong-truong-sa.jpg', [(o1([(170, 112), (238, 176), (238, 965), (170, 962)]), 13), (o1([(320, 236), (432, 250), (432, 985), (320, 975)]), 19)]),
 'cosmo': ('Imperia-Signature-Co-Loa/pc/toan-canh.jpg', [(o2([(46, 86), (238, 52), (238, 748), (46, 740)]), 30), (o2([(249, 46), (317, 62), (317, 752), (249, 748)]), 12)]),
 'prime': ('Lumiere-Prime-Hills/pc/toan-canh.jpg', [(o3([(1822, 125), (1860, 112), (1868, 684), (1826, 645)]), 11), (o3([(1890, 128), (1973, 132), (1984, 640), (1888, 688)]), 24)]),
 'prime-vp': ('Lumiere-Prime-Hills/pc/toan-canh.jpg', [(o3([(1549, 58), (1658, 34), (1655, 618), (1547, 583)]), 34), (o3([(1674, 32), (1734, 34), (1734, 606), (1674, 622)]), 20)]),
}
os.makedirs(RA, exist_ok=True); RONG = {}
ANH = os.environ.get('ANH', '')     # thư mục ảnh tải từ web, không lưu trong kho
MT['mga'] = (ANH + '/mga-kv.png', [([(77, 243), (240, 270), (240, 1074), (78, 1082)], 26), ([(292, 270), (400, 250), (400, 1074), (292, 1077)], 18), ([(441, 246), (474, 246), (474, 1084), (441, 1078)], 9)])   # masterisehomes.com/masteri-grand-avenue, KV The Sunrise, tòa bên trái
O = {'ks': [8.5, 11.4], 'ks-vang': [8.5, 11.4]}              # ô lặp: mét ngang x mét cao (3 tầng)
if ANH:
    k = cv2.imread(ANH + '/khach-san-can.png')[665:1175, 465:845].astype(np.float32); m = k.mean((0, 1)); k = (k - m) * 1.7 + m * [.98, .84, .72]; k[[0, 1, 2, 3, 168, 169, 170, 171, 172, 338, 339, 340, 341, 342, 507, 508, 509]] *= .5; k = np.clip(k, 0, 255)      # cận cảnh khách sạn: 1 nan vàng + 2 ô kính, 3 tầng
    cv2.imwrite(RA + 'mt-ks.webp', cv2.resize(k.astype(np.uint8), (256, 384), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 86])
    g = cv2.cvtColor(k.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None] / 255; v = np.clip((g * 1.15 + .2) * np.float32([112, 178, 226]), 0, 255)      # hông tòa nhuộm nắng vàng như phối cảnh
    cv2.imwrite(RA + 'mt-ks-vang.webp', cv2.resize(v.astype(np.uint8), (256, 384), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 86])
for k, (f, q) in MT.items():
    RONG[k] = sum(w for _, w in q)
    if f[0] == '/' and not ANH: continue
    im = cv2.imread(f if ANH and f.startswith(ANH) else D + f); L = []
    for p, w in q:
        W, H = w * 12, 1536; L.append(cv2.warpPerspective(im, cv2.getPerspectiveTransform(np.float32(p), np.float32([(0, 0), (W, 0), (W, H), (0, H)])), (W, H), flags=cv2.INTER_CUBIC))
    cv2.imwrite(RA + f'mt-{k}.webp', np.hstack(L), [cv2.IMWRITE_WEBP_QUALITY, 82])
DA = {
 'ph': ['Lumière Prime Hills', '/du-an/Lumiere-Prime-Hills/', '2 tòa căn hộ và 1 tòa văn phòng 45 tầng'],
 'conti': ['The Continental', '/du-an/The-Continental/', 'Imperia Signature Cổ Loa, 2 tòa 45 tầng: Atlantic, Pacific'],
 'cosmo': ['The Cosmopolitan', '/du-an/The-Cosmopolitan/', 'Imperia Signature Cổ Loa, 3 tòa 45 tầng: Mayfair, Monaco, Madison'],
 'ep': ['Lumière Essence Peak', '/du-an/Lumiere-Essence-Peak/', '2 tòa 45 tầng: Peak I (Y2), Peak II (Y3)'],
 'mga': ['Masteri Grand Avenue', '/du-an/Masteri-Grand-Avenue/', '2 tòa 45 tầng: The Sunset, The Sunrise'],
 'ks': ['Khách sạn 5 sao và văn phòng hạng A', '', 'Khách sạn 42 tầng, văn phòng 24 tầng. Khối dựng theo phối cảnh, vị trí minh họa'],
}
json.dump({'da': DA, 'rong': RONG, 'o': O, 'san': [-45, -94, 170, 101], 'toa': TOA}, open(RA + 'quanh.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(TOA), 'khối', os.path.getsize(RA + 'quanh.json'))
if '--xem' in sys.argv:
    im = np.hstack([cv2.imread(D + f'Vinhomes-Global-Gate-Co-Loa/nen-co-loa-{x}.jpg') for x in 'ab']); s = 8192 / WK
    out = []
    for da in ('ph', 'mga', 'ep', 'conti', 'cosmo', 'ks'):
        T = [t for t in TOA if t['da'] == da]; al = np.array([q for t in T for q in t['p']]); x0, z0 = al.min(0) - 25; x1, z1 = al.max(0) + 25
        px = lambda x, z: ((x + WK / 2) * s, (z + HK / 2) * s); u0, v0 = map(int, px(x0, z0)); u1, v1 = map(int, px(x1, z1)); c = cv2.resize(im[v0:v1, u0:u1], None, fx=2.4, fy=2.4, interpolation=cv2.INTER_CUBIC)
        for t in T: cv2.polylines(c, [np.int32([((px(*q)[0] - u0) * 2.4, (px(*q)[1] - v0) * 2.4) for q in t['p']])], True, (0, 0, 255), 2)
        out.append(c)
    H = max(c.shape[0] for c in out); cv2.imwrite(sys.argv[-1], np.hstack([cv2.copyMakeBorder(c, 0, H - c.shape[0], 0, 12, cv2.BORDER_CONSTANT) for c in out]))
