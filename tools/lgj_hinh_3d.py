"""Dựng du-an/Le-Grand-Jardin-Sai-Dong/hinh-3d.json cho assets/sa-ban-cc.js.
Khung căn (tools/lgj-mb/*.json, toạ độ ô 3px của ảnh gốc 2482px) tách theo màu tô căn trên mặt bằng tầng điển hình chủ đầu tư
bằng tools/tach-can-mau.js. Tỉ lệ px²/m² = trung vị (diện tích khung / DT tim tường in trên sơ đồ, tools/lgj-mb/can.json).
G2 dùng chung bản vẽ G1 (G3 trùng G1), L2 chung bản vẽ L1, L4 chung bản vẽ L3: chỉ đổi số căn theo vị trí trên sơ đồ.
Đặt tòa: xoay + dời để hình mặt bằng trùng khối nhà OpenStreetMap trong toa.json nhiều nhất (minh họa, lệch vài mét).
Chạy: python3 tools/lgj_hinh_3d.py   (cần shapely)"""
import json, math, os
from statistics import median
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import affinity
G = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(G, '..', 'du-an', 'Le-Grand-Jardin-Sai-Dong')
CAN = json.load(open(os.path.join(G, 'lgj-mb', 'can.json')))
K = json.load(open(os.path.join(D, 'toa.json')))
DOI = {'G2': dict(zip(['05', '06', '07', '08', '09', '10', '01', '02', '03', '04'], ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'])),
       'L2': dict(zip(['07', '08', '09', '10', '01', '02', '03', '04', '05', '06'], ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'])),
       'L4': dict(zip(['09', '08', '07', '06', '05', '04', '03', '02', '01'], ['01', '02', '03', '04', '05', '06', '07', '08', '09']))}
# Mũi tên Bắc trên từng sơ đồ: góc (độ, theo chiều kim đồng hồ) từ phía trên sơ đồ tới hướng Bắc. Chỉ tìm góc xoay trong ±25° quanh hướng này.
BAC = {'G1': 10, 'G2': -55, 'G3': -10, 'G45': 53, 'L1': 14, 'L2': 80, 'L3': 50, 'L4': 50}
LAT = {'L4'}   # L4 là bản vẽ L3 lật trái phải (đối chiếu sơ đồ L4 trên chungcusaidong.net)
BV = {'G1': 'G1', 'G2': 'G1', 'G3': 'G1', 'L1': 'L1', 'L2': 'L1', 'L3': 'L3', 'L4': 'L3', 'G4': 'G45', 'G5': 'G45'}

def doc(ten):
    d = json.load(open(os.path.join(G, 'lgj-mb', ten + '.json'))); U = {}
    for c, ds in d.items():
        ps = [Polygon([(v[i] * 3, v[i + 1] * 3) for i in range(0, len(v), 2)]).buffer(0) for v in (list(map(int, t.split(','))) for t in ds)]
        u = unary_union([p.buffer(14, join_style=2) for p in ps]).buffer(-14, join_style=2)
        o = u.buffer(-10, join_style=2).buffer(10, join_style=2)          # bỏ gai hành lang
        o = o if not o.is_empty else u
        if o.geom_type == 'MultiPolygon': o = max(o.geoms, key=lambda g: g.area)
        U[c] = Polygon(o.exterior)
    return U

def dt(t, c): return next(r[2] for r in CAN[t] if r[0] == c)
BAN = {k: doc(k) for k in ('G1', 'G45', 'L1', 'L3')}
# tỉ lệ
SC = {}
for k, U in BAN.items():
    r = []
    for c, p in U.items():
        t, m = (c.split('-') if '-' in c else ({'G1': 'G1', 'L1': 'L1', 'L3': 'L3'}[k], c))
        r.append(p.area / dt(t, m))
    SC[k] = median(r); print(k, 'px²/m²', round(SC[k]), 'lệch', round(min(r) / SC[k], 2), round(max(r) / SC[k], 2))

def can_toa(t):
    k = BV[t]; s = math.sqrt(SC[k]); U = BAN[k]; o = {}
    for c, p in U.items():
        if k == 'G45':
            if not c.startswith(t): continue
            m = c.split('-')[1]
        else:
            m = DOI.get(t, {}).get(c, c)
        o[m] = affinity.scale(p, (-1 if t in LAT else 1) / s, 1 / s, origin=(0, 0))
    return o

def vo(ps, R=3):
    u = unary_union([p.buffer(R, join_style=2) for p in ps]).buffer(-R, join_style=2)
    if u.geom_type == 'MultiPolygon': u = max(u.geoms, key=lambda g: g.area)
    return Polygon(u.exterior)

def khop(nhom, dich, bac):
    """nhom: {toa: {căn: Polygon m}} (chung một bản vẽ), dich: Polygon OSM. Trả {toa: {căn: Polygon đã đặt}}."""
    tat = vo([p for U in nhom.values() for p in U.values()], 6); c0 = tat.centroid
    best = None
    for gi in range(-bac - 25, -bac + 26, 1):
        g = affinity.rotate(affinity.translate(tat, -c0.x, -c0.y), gi, origin=(0, 0))
        g = affinity.translate(g, dich.centroid.x - g.centroid.x, dich.centroid.y - g.centroid.y)
        v = g.intersection(dich).area / g.union(dich).area
        if not best or v > best[0]: best = (v, gi, 0, 0)
    v, gi = best[:2]
    for gg in [gi + d / 2 for d in range(-4, 5)]:
        g = affinity.rotate(affinity.translate(tat, -c0.x, -c0.y), gg, origin=(0, 0)); g = affinity.translate(g, dich.centroid.x - g.centroid.x, dich.centroid.y - g.centroid.y)
        for dx in range(-6, 7):
            for dz in range(-6, 7):
                h = affinity.translate(g, dx / 2, dz / 2); w = h.intersection(dich).area / h.union(dich).area
                if w > best[0]: best = (w, gg, dx / 2, dz / 2)
    _, gi, dx, dz = best
    g = affinity.rotate(affinity.translate(tat, -c0.x, -c0.y), gi, origin=(0, 0)); tx = dich.centroid.x - g.centroid.x + dx; tz = dich.centroid.y - g.centroid.y + dz
    f = lambda p: affinity.translate(affinity.rotate(affinity.translate(p, -c0.x, -c0.y), gi, origin=(0, 0)), tx, tz)
    THAM[tuple(nhom)] = (gi, c0.x, c0.y, tx, tz)
    print('  xoay', gi, 'IoU', round(best[0], 2), 'DT', round(tat.area), 'OSM', round(dich.area))
    return {t: {m: f(p) for m, p in U.items()} for t, U in nhom.items()}

r2 = lambda g: [[round(x, 2), round(y, 2)] for x, y in list(g.exterior.coords)[:-1]]
DAT = {}; THAM = {}
for t in ['G1', 'G2', 'G3', 'L1', 'L2', 'L3', 'L4']:
    print(t); DAT.update(khop({t: can_toa(t)}, Polygon(K['toa'][t]['vien']), BAC[t]))
print('G4+G5'); DAT.update(khop({'G4': can_toa('G4'), 'G5': can_toa('G5')}, unary_union([Polygon(K['toa']['G4']['vien']), Polygon(K['toa']['G5']['vien'])]).convex_hull, BAC['G45']))
TANG = list(range(2, 16))
# G4 và G5 là MỘT khối nhà (mặt bằng chủ đầu tư vẽ chung): dựng một tòa "G45", mã căn vẫn G4-…, G5-… (anh Hiếu thấy cắt tầng chỉ hiện nửa khối, 28/12/2026)
DAT['G45'] = {f'{t}-{m}': p for t in ('G4', 'G5') for m, p in DAT[t].items()}
THAM[('G45',)] = THAM[('G4', 'G5')]; BV['G45'] = 'G45'
# L4: ảnh riêng 1214 × 818 px (chungcusaidong.net) là bản L3 lật trái phải, khác tỉ lệ. Đổi điểm ảnh L4 -> điểm ảnh L3: X3 = A0 - KX·x4, Y3 = B0 + KY·y4,
# đo theo khung ngoài tòa trên hai ảnh (L3: x 147,6 – 2227,9, y 280,8 – 1135,5; L4: x 224,6 – 1120,8, y 175,4 – 543,3; tỉ lệ hai chiều 2,321 / 2,323).
KX, KY, A0, B0 = 2.3213, 2.3232, 2749.3, -126.7
VIEN = json.load(open(os.path.join(G, 'lgj-mb', 'vien.json')))
toa = {}
for t in ['G1', 'G2', 'G3', 'G45', 'L1', 'L2', 'L3', 'L4']:
    U = DAT[t]; pk = 'Garden View' if t[0] == 'G' else 'Lake View'
    nh = {'t': TANG, 'mb': t, 'o': [{'c': m, 'p': r2(U[m].simplify(.15))} for m in sorted(U)]}
    gi, cx, cy, tx, tz = next(v for k, v in THAM.items() if t in k); s = math.sqrt(SC[BV[t]]); co, si = math.cos(math.radians(gi)), math.sin(math.radians(gi))
    if t not in LAT:   # ốp ảnh mặt bằng: ảnh gốc 2482 × 1755 px
        nh['op'] = {'w': 2482, 'h': 1755, 'm': [round(co / s, 6), round(-si / s, 6), round(-(co * cx - si * cy) + tx, 3), round(si / s, 6), round(co / s, 6), round(-(si * cx + co * cy) + tz, 3)]}
    else:              # L4: u = -X3/s, v = Y3/s rồi xoay, dời như khi đặt tòa
        a1, a2, a3 = KX / s, -A0 / s, KY / s; b3 = B0 / s
        nh['op'] = {'w': 1214, 'h': 818, 'm': [round(co * a1, 6), round(-si * a3, 6), round(co * (a2 - cx) - si * (b3 - cy) + tx, 3), round(si * a1, 6), round(co * a3, 6), round(si * (a2 - cx) + co * (b3 - cy) + tz, 3)]}
    # khối tòa: viền các căn + khối nhà OSM (L3, L4, G4, G5), để lõi thang, hành lang giữa tòa không bị khuyết thành vết chéo (anh Hiếu nhắc 20/12/2026)
    # viền khối tòa = viền tòa dò trên mặt bằng chủ đầu tư (tools/lgj-mb/vien.json), đặt bằng đúng phép xoay, dời của các căn:
    # khe lõm giữa các căn, hai đầu hồi, ô ghi diện tích in quanh sơ đồ nằm NGOÀI tòa (anh Hiếu: "cắt cả tòa cho chuẩn", 31/12/2026)
    v = [int(x) for x in VIEN[BV[t]].split(',')]; P = Polygon([(v[i], v[i + 1]) for i in range(0, len(v), 2)]).buffer(0)
    P = affinity.scale(P, (-1 if t in LAT else 1) / s, 1 / s, origin=(0, 0))
    P = affinity.translate(affinity.rotate(affinity.translate(P, -cx, -cy), gi, origin=(0, 0)), tx, tz)
    ngoai = sum(max(0, u.difference(P).area) for u in U.values()) / sum(u.area for u in U.values())
    print(f'  {t}: viền {P.area:.0f} m², căn lọt ngoài viền {ngoai:.1%}')
    toa[t] = {'ten': ['TÒA G4 – G5' if t == 'G45' else f'TÒA {t}', f'15 tầng · {pk}'], 'vien': r2(P.simplify(.08)), 'nhom': [nh]}
    for k in ({'G45': ('G4', 'G5')}.get(t, (t,))):
        thieu = {r[0] for r in CAN[k]} - {m.split('-')[-1] for m in U if t != 'G45' or m.startswith(k)}
        if thieu: print('THIẾU', k, thieu)
H = {'nguon': K['nguon'] + ' Khung căn tách theo màu tô trên mặt bằng tầng điển hình chủ đầu tư, tỉ lệ theo DT tim tường in trên sơ đồ; đặt khớp khối nhà OpenStreetMap (minh họa, lệch vài mét).',
     'tam': K['tam'], 'lat': K['lat'], 'ranh': K['ranh'], 'duong': K['duong'], 'tang': {'cao': [4.5] + [3.3] * 14, 'de': 1}, 'toa': toa}
json.dump(H, open(os.path.join(D, 'hinh-3d.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', os.path.getsize(os.path.join(D, 'hinh-3d.json')))
