#!/usr/bin/env python3
"""Vinhomes Ocean Park 1 cho bộ sa bàn chung cư (assets/trang-cc.js + sa-ban-cc.js).

Dựng hai tệp từ dữ liệu sẵn có của sa bàn The Senique (du-an/The-Senique/vin1/vin1.json, tools/senique_vin1.py):
1. du-an/The-Senique/vin1/toan-khu-3d.json: khối MỌI tòa chung cư trong Ocean Park 1 (định dạng `canh` của sa-ban-cc.js),
   toạ độ mét quanh tâm cảnh The Senique (TAM, web mercator). Ba tòa Senique lấy từ toa.json của trang đó.
2. du-an/Masteri-Lakeside/hinh-3d.json: 3 tòa L1 The Liberty, L2 The Harmony, L3 The Majesty dựng từng căn từng tầng.
   Khung căn = khung đo trên ảnh mặt bằng tầng chủ đầu tư (mat-bang.json). Ảnh mỗi nhóm tầng được khớp với ảnh tham chiếu của tòa
   (phép đồng dạng qua tâm các căn cùng số), rồi đặt vào khu như senique_vin1.py (MLS: tâm, hướng, điểm ảnh / mét).
Chạy: python3 tools/ocp1_cc.py"""
import json, math, os
import numpy as np
from shapely.geometry import box, Polygon, MultiPoint
from shapely.ops import unary_union
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R0 + '/du-an/'
RR = 20037508.342789244
TAM_S, LAT_S = [11794351, 2392034], 21.0013            # tâm cảnh The Senique (du-an/The-Senique/canh-3d.js)
KS = 1 / math.cos(math.radians(LAT_S))
M = np.array([[1.5500955567896322, .01949461718683581, 3346.2065204858736], [-.06191131383889587, 1.5600791495837705, 724.9809720086171]])   # tools/senique_vin1.py
Ji = np.linalg.inv(M[:, :2]); met = lambda p: (np.asarray(p, float) - M[:, 2]) @ Ji.T
PM = math.sqrt(abs(np.linalg.det(M[:, :2])))
MLS = {'L1': (34, 'L1-05-24', 25.9, (2742, 495), (90, -65)), 'L2': (38, 'L2-05-19', 23.3, (2715, 342), (140, -85)), 'L3': (38, 'L2-05-19', 23.3, (2885, 300), (130, 100))}   # như senique_vin1.py
V1 = json.load(open(D + 'The-Senique/vin1/vin1.json', encoding='utf-8'))
tron = lambda p: [[round(float(a), 2), round(float(b), 2)] for a, b in p]

# ---------- 1. toan-khu-3d.json ----------
LINK = {'Masteri Lakeside': 'Masteri-Lakeside/', 'Lumière Orient Pearl': 'Lumiere-Orient-Pearl/', 'The Senique': 'The-Senique/'}
GHI = {'Masteri Lakeside': '3 tòa: The Liberty, The Harmony, The Majesty', 'Lumière Orient Pearl': '2 tòa Palma 1, Palma 2', 'The Senique': '3 tòa: Senique I, Senique II, Senique Premier'}
toa, kt = {}, {}
def them(khu, ma, ten, n, p, mt):
    k = f'{khu}·{ma or len(toa)}'; o = {'ten': [khu, ten] if ten else [], 'vien': tron(p), 'n': n}
    if mt in V1['mt']: o['mt'] = {'url': f'/du-an/The-Senique/vin1/mt-{mt}.webp?v=1', 'rong': V1['mt'][mt][1], 'tang': V1['mt'][mt][0]}
    toa[k] = o; kt[k] = {'d3': LINK.get(khu, ''), 'khu': khu, 'ghi': GHI.get(khu, f'Khu {khu}, Vinhomes Ocean Park 1. Khối, chiều cao minh họa theo số tầng công bố')}
for t in V1['toa']: them(t['k'], t['ma'], t['ma'], t['t'], t['p'], t['m'])
S = json.load(open(D + 'The-Senique/toa.json', encoding='utf-8')); P = float(S['ppm'])
for ma, k in S['toa'].items():
    a = math.radians(k['goc']); q = [(x / P + k['x0'], z / P + k['y0']) for x, z in k['vien']]
    p = [(x * math.cos(a) + z * math.sin(a) + k['x'], -x * math.sin(a) + z * math.cos(a) + k['z']) for x, z in q]   # three.js rotation.y
    them('The Senique', ma, k['ten'], len(k['tang']) + 1, p, 'senique')
json.dump({'nguon': 'Khối tòa theo tổng mặt bằng Vinhomes Ocean Park 1 (tools/senique_vin1.py); chiều cao theo số tầng công bố, minh họa.',
           'tam': TAM_S, 'lat': LAT_S, 'tang': {'h1': 5.5, 'h': 3.3}, 'toa': toa, 'kt': kt},
          open(D + 'The-Senique/vin1/toan-khu-3d.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# ---------- 2. Masteri Lakeside hinh-3d.json ----------
VIEN = json.load(open(R0 + '/tools/masteri-lakeside-vien.json', encoding='utf-8'))['vien']
MB = json.load(open(D + 'Masteri-Lakeside/mat-bang.json', encoding='utf-8')); TO = json.load(open(D + 'Masteri-Lakeside/toa.json', encoding='utf-8'))
tamK = lambda k: np.array([(k[0] + k[2]) / 2, (k[1] + k[3]) / 2], float)
def dongDang(A, B):   # B ≈ s·R·A + t (bình phương nhỏ nhất), trả ma trận 2x3
    A, B = np.asarray(A, float), np.asarray(B, float); ca, cb = A.mean(0), B.mean(0); a, b = A - ca, B - cb
    U, s, Vt = np.linalg.svd(b.T @ a); R = U @ Vt
    if np.linalg.det(R) < 0: U[:, -1] *= -1; R = U @ Vt
    sc = s.sum() / (a ** 2).sum(); L = sc * R; return np.hstack([L, (cb - L @ ca)[:, None]])
# điểm ảnh tham chiếu -> mét cảnh Senique, như senique_vin1.py
def datToa(ma):
    _, anh, ppm, tam, phai = MLS[ma]; kh = MB['anh'][anh]['khung']
    h = unary_union([box(*k) for k in kh.values()]).buffer(5 * ppm, join_style='mitre').buffer(-5 * ppm, join_style='mitre')
    x0, y0, x1, y1 = h.bounds; c = np.array([(x0 + x1) / 2, (y0 + y1) / 2]); r = np.array(phai, float) / math.hypot(*phai); Rm = np.array([[r[0], r[1]], [-r[1], r[0]]])
    return lambda pts: met((np.asarray(pts, float) - c) / ppm * PM @ Rm + tam)
# Tầng 38 tòa L2, L3 đánh số lại căn: căn 11…22 nằm đúng chỗ căn 16…27 tầng điển hình; 08, 09, 10 là Penthouse gộp nhiều căn (bỏ khi khớp ảnh)
DOI = {'L2-38': dict(zip(['11','12','12A','15A','15','16','17','18','19','20','21','22'], ['16','17','18','19','20','21','22','23','24','25','26','27']))}
BO_38 = {'08', '09', '10'}
moi = {}   # điểm ảnh của ảnh bất kỳ -> mét cảnh Senique
for ma in MLS:
    ref = MLS[ma][1]; f = datToa(ma)
    for anh in set(MB['tang'][ma].values()):
        A = MB['anh'][anh]['khung']; R = MB['anh'][ref]['khung']
        doi = DOI.get(anh, {}); cap = [(c, doi.get(c, c)) for c in A if doi.get(c, c) in R and not (anh in DOI and c in BO_38)]
        T = dongDang([tamK(A[a]) for a, _ in cap], [tamK(R[b]) for _, b in cap])
        moi[(ma, anh)] = (lambda T, f: lambda pts: f(np.asarray(pts, float) @ T[:, :2].T + T[:, 2]))(T, f)
# toạ độ cảnh Senique -> mercator -> mét quanh tâm mới (giữa 3 tòa)
mer = lambda p: np.array([TAM_S[0] + p[0] * KS, TAM_S[1] - p[1] * KS])
allp = []; ds = {}
for t in TO['toa']:
    ma = t['id']; can = {c['so']: c for c in t['can']}; nh = {}
    for f in t['tang']:
        anh = MB['tang'][ma].get(str(f))
        if not anh: continue
        nh.setdefault(anh, []).append(f)
    ds[ma] = (t, can, nh)
    for anh in nh: allp += list(moi[(ma, anh)]([tamK(k) for k in MB['anh'][anh]['khung'].values()]))
c0 = np.mean(allp, 0); TAM = mer(c0); LAT = math.degrees(2 * math.atan(math.exp(TAM[1] / 6378137)) - math.pi / 2); KM = 1 / math.cos(math.radians(LAT))
loc = lambda pts: [[round(float((mer(p)[0] - TAM[0]) / KM), 2), round(float((TAM[1] - mer(p)[1]) / KM), 2)] for p in pts]
TEN = {'L1': 'The Liberty · L1', 'L2': 'The Harmony · L2', 'L3': 'The Majesty · L3'}
H = {'tam': [round(float(TAM[0]), 2), round(float(TAM[1]), 2)], 'lat': round(LAT, 6), 'tang': {'h1': 5.5, 'h': 3.3}, 'toa': {}}
vienAll = []
for ma, (t, can, nh) in ds.items():
    nhom = []; khoi = []
    for anh, fs in nh.items():
        a = MB['anh'][anh]; f = moi[(ma, anh)]; dac = t['dac'].get(str(fs[0])) if len(fs) == 1 else None
        o = []
        for so, k in a['khung'].items():
            x0, y0, x1, y1 = k; p = loc(f([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))
            if Polygon(p).area < 0: p = p[::-1]
            c = next((d for d in (dac or []) if d['so'] == so), None) if dac else can.get(so)
            o.append({'c': so, 'l': (c or {}).get('loai', ''), 'p': p}); khoi.append(Polygon(p))
        # ốp ảnh mặt bằng: điểm ảnh gốc -> mét địa phương (affine)
        g = np.array([[0, 0], [a['w'], 0], [0, a['h']]], float); m3 = np.array(loc(f(g)))
        aa, dd = (m3[1] - m3[0]) / a['w'], (m3[2] - m3[0]) / a['h']
        nhom.append({'t': fs, 'mb': anh, 'o': o, 'op': {'w': a['w'], 'h': a['h'], 'm': [round(aa[0], 6), round(dd[0], 6), round(m3[0][0], 3), round(aa[1], 6), round(dd[1], 6), round(m3[0][1], 3)]}})
    v = unary_union([q.buffer(.4, join_style=2) for q in khoi]).buffer(1.5, join_style=2).buffer(-1.9, join_style=2)
    ref = MLS[ma][1]
    if ref in VIEN:   # viền sàn đủ hành lang, lõi thang theo nét vẽ ảnh mặt bằng chủ đầu tư (tools/masteri-lakeside-vien.json)
        san = Polygon(loc(moi[(ma, ref)](VIEN[ref])))
        if not san.is_valid: san = san.buffer(0)
        v = unary_union([v, san]).buffer(.3, join_style=2).buffer(-.3, join_style=2)
    v = max(getattr(v, 'geoms', [v]), key=lambda q: q.area).simplify(.3); vienAll.append(v)
    H['toa'][ma] = {'ten': [TEN[ma], f'{MLS[ma][0]} tầng'], 'n': MLS[ma][0], 'vien': tron(v.exterior.coords[:-1]), 'nhom': nhom}
r = MultiPoint([p for v in vienAll for p in v.exterior.coords]).convex_hull.buffer(16, join_style=2)
H['ranh'] = tron(r.exterior.coords[:-1]); H['duong'] = []
json.dump(H, open(D + 'Masteri-Lakeside/hinh-3d.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('toàn khu', len(toa), 'khối; Masteri Lakeside tâm', H['tam'], {k: (len(v['nhom']), sum(len(n['o']) for n in v['nhom'])) for k, v in H['toa'].items()})
