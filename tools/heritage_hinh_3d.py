"""Dựng du-an/Heritage-West-Lake/hinh-3d.json cho bộ dựng assets/sa-ban-cc.js.
Khung căn (tools/heritage-mb/*.json) tách theo màu tô căn trên mặt bằng tầng chủ đầu tư (toạ độ điểm ảnh gốc).
Tỉ lệ: px²/m² lấy trung vị (diện tích khung / DTXD in trên sơ đồ). Đặt tòa: xoay + dời theo hình mái trên ảnh Esri z19 đã bù nghiêng (xem CLAUDE.md).
Chạy: python3 tools/heritage_hinh_3d.py   (cần shapely)"""
import json, math, os
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import affinity
G = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(G, '..', 'du-an', 'Heritage-West-Lake')
SC = {'t1-a': 91.5, 't1-b': 91.5, 't1-c': 98.0, 'soho-a': 835, 'soho-b': 835, 'soho-c': 835}     # px² / m²
ANC = {'t1-a': ['04', '05'], 't1-b': ['04', '05'], 't1-c': ['03', '04'], 'soho-a': [10, 11, 12], 'soho-b': [7, 8, 9], 'soho-c': [9, 10, 11]}   # căn chung để chồng các kiểu tầng
DAT = {'T1': (11, 19.04 - 2.0, 31.77 + 8.0), 'SOHO': (21, -0.63 + 1.0, 0.60 - 6.0)}   # góc xoay (độ), dời x, z (m)
TANG = {'t1-a': [2, 3], 't1-b': list(range(4, 13)), 't1-c': [13], 'soho-a': list(range(7, 13)), 'soho-b': [13], 'soho-c': list(range(14, 25))}
LO = {'t1-a': {'01': '2PN+/A2', '02': '2PN+/A', '03': '3PN+/A', '04': '3PN+/B', '05': '3PN+/B', '06': '4PN', '07': '2PN+/B'},
      't1-b': {'01': '2PN+/A1', '02': '2PN+/A', '03': '3PN+/A', '04': '3PN+/B', '05': '3PN+/B', '06': '4PN', '07': '2PN+/B', '08': '2PN+/C'},
      't1-c': {'01': '2PN+/A', '02': '4PN+ (Duplex)', '03': '3PN+/B', '04': '3PN+/B', '05': '4PN', '06': '2PN+/B'},
      'soho-a': ['2BR/A', '1BR/A', '1BR/B', '2BR/B', 'Studio/A', 'Studio/B', '1BR/C', '1BR/D', '2BR/D', 'Studio/C', 'Studio/D', 'Studio/E'],
      'soho-b': ['1BR/Ba', '2BR/B', '2BR/C', '1BR/C', '1BR/D', '2BR/D', 'Studio/C', 'Studio/D', 'Studio/E'],
      'soho-c': ['2BR/A', '1BR/A', '1BR/B', '2BR/B', '2BR/C', '1BR/C', '1BR/D', '2BR/D', 'Studio/C', 'Studio/D', 'Studio/E']}
def load(k):
    d = json.load(open(os.path.join(G, 'heritage-mb', k + '.json'))); s = math.sqrt(SC[k]); U = {}
    for m, cl, t in d['u']:
        v = list(map(float, t.split(','))); U[m] = Polygon([(x / s, y / s) for x, y in zip(v[::2], v[1::2])]).buffer(0)
    a = unary_union([U[m] for m in ANC[k]]).centroid; A[k] = (s, a.x, a.y, d['W'], d['H'])
    return {m: affinity.translate(p, -a.x, -a.y) for m, p in U.items()}
A = {}
L = {k: load(k) for k in SC}
def vien(keys):
    u = unary_union([p for k in keys for p in L[k].values()]).buffer(3.5, join_style=2).buffer(-3.5, join_style=2)
    if u.geom_type == 'MultiPolygon': u = max(u.geoms, key=lambda g: g.area)
    return Polygon(u.exterior)
def dat(g, t): th, dx, dz = DAT[t]; return affinity.translate(affinity.rotate(g, th, origin=(0, 0)), dx, dz)
r2 = lambda g: [[round(x, 2), round(y, 2)] for x, y in list(g.exterior.coords)[:-1]]
def nhom(k, t):
    o = []
    for m, p in sorted(L[k].items(), key=lambda a: str(a[0]).zfill(2)):
        c = str(m).zfill(2); o.append({'c': c, 'l': LO[k][c] if isinstance(LO[k], dict) else LO[k][int(m) - 1], 'p': r2(dat(p, t).simplify(.15))})
    s, ax, ay, w, h = A[k]; th, dx, dz = DAT[t]; co, si = math.cos(math.radians(th)), math.sin(math.radians(th))
    op = {'w': w, 'h': h, 'm': [round(co / s, 6), round(-si / s, 6), round(-(co * ax - si * ay) + dx, 3), round(si / s, 6), round(co / s, 6), round(-(si * ax + co * ay) + dz, 3)]}   # ảnh -> mét
    return {'t': TANG[k], 'mb': k, 'o': o, 'op': op}
K = json.load(open(os.path.join(D, 'toa.json')))          # khối dò trên ảnh vệ tinh (đã bù nghiêng)
PT, PS = dat(vien(['t1-a', 't1-b', 't1-c']), 'T1'), dat(vien(['soho-a', 'soho-b', 'soho-c']), 'SOHO')
VP = Polygon(K['toa']['SOHO']['vien']).difference(PT.buffer(1.5)).difference(PS.buffer(1.5))   # khối chữ L phía tây (trong toa.json ghi nhầm là SOHO)
if VP.geom_type != 'Polygon': VP = max(VP.geoms, key=lambda g: g.area)
VP = VP.buffer(-1.5, join_style=2).buffer(1.5, join_style=2).simplify(.3)
U = unary_union([PT, PS, VP]).convex_hull; b = 0
while U.buffer(b, join_style=2).area < 8971: b += .25
H = {'nguon': 'Khung căn tách theo màu tô trên mặt bằng tầng chủ đầu tư (tỉ lệ từ DTXD in trên sơ đồ), đặt lên ảnh vệ tinh Esri theo hình mái tòa đã bù độ nghiêng ảnh; vị trí minh họa, sai lệch vài mét. Ranh đất minh họa.',
     'tam': K['tam'], 'lat': K['lat'], 'ranh': r2(U.buffer(b, join_style=2).simplify(.5)), 'duong': K['duong'], 'tang': {'h1': 5.4, 'h': 3.3, 'n': 25},
     'toa': {'T1': {'ten': ['TÒA T1 · CĂN HỘ', '25 tầng · sở hữu lâu dài'], 'vien': r2(PT.simplify(.2)), 'nhom': [nhom(k, 'T1') for k in ['t1-a', 't1-b', 't1-c']]},
             'SOHO': {'ten': ['TÒA SOHO', 'Văn phòng lưu trú'], 'vien': r2(PS.simplify(.2)), 'nhom': [nhom(k, 'SOHO') for k in ['soho-a', 'soho-b', 'soho-c']]},
             'VP': {'ten': ['TÒA VĂN PHÒNG', 'Cho thuê'], 'vien': r2(VP), 'nhom': []}}}
# mặt đứng theo ảnh chụp, phối cảnh chủ đầu tư (ảnh tự vẽ: tools/heritage_mat_tien.py); khối đế 4 tầng kính tối, 2 tầng đỉnh kính sáng, giàn mái nan vàng
U0 = '/du-an/Heritage-West-Lake/mt/'
MT = {'T1': 't1', 'SOHO': 'soho', 'VP': 'vp'}
for k, t in H['toa'].items():
    t['mt'] = {'url': U0 + MT[k] + '.webp?v=1', 'rong': {'T1': 12, 'SOHO': 15, 'VP': 9}[k]}
    t['mtDe'] = {'url': U0 + 'de.webp?v=1', 'rong': 9}
    t['mtDinh'] = {'url': U0 + 'dinh.webp?v=1', 'rong': 9, 'n': 2}
    t['lanCan'] = {'url': U0 + 'gian.png?v=1', 'h': 3.2, 'rong': 4}
H['tang']['de'] = 4
DE = unary_union([PT, PS, VP]).buffer(8, join_style=2).buffer(-8.3, join_style=2)
if DE.geom_type == 'MultiPolygon': DE = max(DE.geoms, key=lambda g: g.area)
H['khoi'] = [{'kieu': 'de', 'vien': r2(Polygon(DE.exterior).simplify(.3)), 'n': 2, 'h': 4.5, 'mt': {'url': U0 + 'de.webp?v=1', 'rong': 9, 'cao': 4.5}, 'mauMai': 0x7f9070}]
print('khối đế', round(DE.area))
json.dump(H, open(os.path.join(D, 'hinh-3d.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('T1', round(PT.area), 'SOHO', round(PS.area), 'VP', round(VP.area))
