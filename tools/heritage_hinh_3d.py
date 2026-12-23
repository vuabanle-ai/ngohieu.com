"""Dựng du-an/Heritage-West-Lake/hinh-3d.json cho bộ dựng assets/sa-ban-cc.js.
Khung căn (tools/heritage-mb/*.json) tách theo màu tô căn trên mặt bằng tầng chủ đầu tư (toạ độ điểm ảnh gốc).
Tỉ lệ: px²/m² lấy trung vị (diện tích khung / DTXD in trên sơ đồ). Đặt tòa (23/12/2026): theo TỔNG MẶT BẰNG chủ đầu tư (mt/site-plan.webp, anh Hiếu gửi): tòa T1 = khối chữ C dọc Lạc Long Quân,
SOHO = khối T2 phía bắc, văn phòng = khối T3 tây nam. Tổng mặt bằng đặt lên ảnh vệ tinh bằng phép đồng dạng `SITE` (khớp khối T3 với mái tòa văn phòng dò trên ảnh Esri, IoU 0,89);
khung căn mỗi tòa co giãn vào đúng đường bao tòa trên tổng mặt bằng (minh họa, số diện tích vẫn theo sơ đồ chủ đầu tư).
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
# tổng mặt bằng (điểm ảnh 686 x 697) -> mét: đồng dạng, khớp khối T3 với mái tòa văn phòng trên ảnh Esri (/home/claude/hwl2/dat.py)
SITE = (0.186, 15.0, -53.01, -64.56)
FP = {'T1': [(423, 258), (578, 258), (578, 552), (400, 552), (400, 430), (515, 430), (515, 328), (423, 328)],
      'SOHO': [(128, 100), (387, 100), (387, 205), (190, 205), (190, 250), (128, 250)],
      'VP': [(113, 340), (228, 340), (228, 445), (363, 445), (363, 555), (113, 555)]}
LO_DAT = [(80, 22), (410, 40), (500, 50), (620, 72), (640, 95), (642, 590), (625, 612), (60, 605), (42, 580), (40, 110), (60, 40)]
def ma_site():
    sc, th, tx, tz = SITE; c, si = math.cos(math.radians(th)), math.sin(math.radians(th))
    return [sc * c, -sc * si, sc * si, sc * c, tx, tz]          # [a, b, d, e, xoff, yoff]
def nhan(M, N):   # M ∘ N (cùng dạng [a, b, d, e, xo, yo])
    a, b, d, e, xo, yo = M; a2, b2, d2, e2, xo2, yo2 = N
    return [a * a2 + b * d2, a * b2 + b * e2, d * a2 + e * d2, d * b2 + e * e2, a * xo2 + b * yo2 + xo, d * xo2 + e * yo2 + yo]
def ve_site(pts): return affinity.affine_transform(Polygon(pts), ma_site())
MAT = {}
for t, mau in [('T1', ['t1-b']), ('SOHO', ['soho-a'])]:
    g = vien(mau); x0, y0, x1, y1 = g.bounds; X0, Y0, X1, Y1 = Polygon(FP[t]).bounds
    kx, ky = (X1 - X0) / (x1 - x0), (Y1 - Y0) / (y1 - y0)
    MAT[t] = nhan(ma_site(), [kx, 0, 0, ky, X0 - kx * x0, Y0 - ky * y0]); print(t, 'co giãn', round(kx / 5.376, 2), round(ky / 5.376, 2))
def dat(g, t): return affinity.affine_transform(g, MAT[t])
r2 = lambda g: [[round(x, 2), round(y, 2)] for x, y in list(g.exterior.coords)[:-1]]
def nhom(k, t):
    o = []
    for m, p in sorted(L[k].items(), key=lambda a: str(a[0]).zfill(2)):
        c = str(m).zfill(2); o.append({'c': c, 'l': LO[k][c] if isinstance(LO[k], dict) else LO[k][int(m) - 1], 'p': r2(dat(p, t).simplify(.15))})
    s, ax, ay, w, h = A[k]; a, b, d, e, xo, yo = MAT[t]
    op = {'w': w, 'h': h, 'm': [round(a / s, 6), round(b / s, 6), round(xo - a * ax - b * ay, 3), round(d / s, 6), round(e / s, 6), round(yo - d * ax - e * ay, 3)]}   # ảnh -> mét
    return {'t': TANG[k], 'mb': k, 'o': o, 'op': op}
K = json.load(open(os.path.join(D, 'toa.json')))          # khối dò trên ảnh vệ tinh (đã bù nghiêng)
PT, PS, VP = ve_site(FP['T1']), ve_site(FP['SOHO']), ve_site(FP['VP'])     # khối tòa đúng đường bao trên tổng mặt bằng
RANH = ve_site(LO_DAT)
H = {'nguon': 'Vị trí, đường bao 3 tòa theo tổng mặt bằng chủ đầu tư, đặt lên ảnh vệ tinh Esri (sai lệch vài mét). Khung căn tách theo màu tô trên mặt bằng tầng chủ đầu tư, co giãn vào đường bao tòa (minh họa).',
     'tam': K['tam'], 'lat': K['lat'], 'ranh': r2(RANH), 'duong': K['duong'], 'tang': {'h1': 5.4, 'h': 3.3, 'n': 25},
     'toa': {'T1': {'ten': ['TÒA T1 · CĂN HỘ', '25 tầng · sở hữu lâu dài'], 'vien': r2(PT.simplify(.2)), 'nhom': [nhom(k, 'T1') for k in ['t1-a', 't1-b', 't1-c']]},
             'SOHO': {'ten': ['TÒA SOHO', 'Văn phòng lưu trú'], 'vien': r2(PS.simplify(.2)), 'nhom': [nhom(k, 'SOHO') for k in ['soho-a', 'soho-b', 'soho-c']]},
             'VP': {'ten': ['TÒA VĂN PHÒNG', 'Cho thuê'], 'vien': r2(VP), 'nhom': []}}}
# mặt đứng theo ảnh chụp, phối cảnh chủ đầu tư (ảnh tự vẽ: tools/heritage_mat_tien.py); khối đế 4 tầng kính tối, 2 tầng đỉnh kính sáng, giàn mái nan vàng
U0 = '/du-an/Heritage-West-Lake/mt/'
MT = {'T1': 't1', 'SOHO': 'soho', 'VP': 'vp'}
for k, t in H['toa'].items():
    t['mt'] = {'url': U0 + MT[k] + '.webp?v=2', 'rong': {'T1': 12, 'SOHO': 15, 'VP': 9}[k]}
    t['mtDe'] = {'url': U0 + 'de.webp?v=2', 'rong': 9}
    t['mtDinh'] = {'url': U0 + 'dinh.webp?v=2', 'rong': 9, 'n': 2}
    t['lanCan'] = {'url': U0 + 'gian.png?v=1', 'h': 3.2, 'rong': 4}
H['tang']['de'] = 4
sc, th, tx, tz = SITE
H['nen'] = {'anh': U0 + 'site-plan.webp?v=1', 'w': 686, 'h': 697, 'm': [round(x, 6) for x in [ma_site()[0], ma_site()[1], ma_site()[4], ma_site()[2], ma_site()[3], ma_site()[5]]], 'cat': r2(RANH)}
json.dump(H, open(os.path.join(D, 'hinh-3d.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('T1', round(PT.area), 'SOHO', round(PS.area), 'VP', round(VP.area))
