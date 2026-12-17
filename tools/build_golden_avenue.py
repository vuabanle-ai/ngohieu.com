"""Dựng du-lieu.json và nen-mat-bang.json cho sa bàn Vinhomes Golden Avenue Móng Cái (phân khu Asia Vibe). Chạy: python3 tools/build_golden_avenue.py   (cần shapely)
Nguồn: "Mặt bằng chi tiết phân khu Asia Vibe" trên goldenavenue.vinhomes.vn, hình lô và số in nằm ở tools/golden-avenue-lo.json.
Mã căn, diện tích đất chép đúng số in trên sơ đồ, KHÔNG làm tròn, KHÔNG tự tính. Sơ đồ in nhầm 14 nhãn, đã sửa theo thứ tự dãy:
  TĐ2-63 -> TĐ2-62; TĐ4-52 -> TĐ3-52; mười hai căn TĐ2-24…02 ở dãy dưới (mặt Thời Đại 3) -> TĐ3-24…02.
Loại hình theo màu trên tổng mặt bằng có chú giải của dự án. M: px sơ đồ -> web mercator, căn theo mái nhà trên ảnh Esri (lệch trung bình dưới 2 m)."""
import json, math, os
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(R, 'du-an/Vinhomes-Golden-Avenue')
S = json.load(open(os.path.join(R, 'tools/golden-avenue-lo.json'), encoding='utf-8'))
A, B, TX, TY = 1.39640262e-01, 1.62927434e-04, 1.20216733e+07, -2.45540201e+06
def merc(p): return A * p[0] + B * p[1] + TX, -(A * p[1] - B * p[0] + TY)
R0 = 20037508.342789244
def ll(p):
    x, y = merc(p); return [round(math.degrees(2 * math.atan(math.exp(y * math.pi / R0)) - math.pi / 2), 7), round(x / R0 * 180, 7)]
MET = 1 / math.sqrt(59.05)   # m thật trên 1 px sơ đồ
V = 5384 / 1800
v = lambda *p: [(x * V, y * V) for x, y in p]
TEN_DUONG = {'ĐLTC': 'Đại lộ Thương Cảng (33,5 m)', 'TP3': 'TP3 (20,5 m)', 'TĐ': 'Thời Đại', 'TC': 'Thương Cảng'}
def duong(ma):
    a = ma.rsplit('-', 1)[0]
    return TEN_DUONG.get(a) or ('Thời Đại ' if a[0] == 'T' and a[1] == 'Đ' else 'Thương Cảng ') + a[2:]
CAN = []
for m, d, k, u, ax, p in S['can']:
    P = Polygon(p); c = P.representative_point() if ax == 2 else P.centroid; K = Polygon(S['vien'][k]).bounds
    tren = c.y < (K[1] + K[3]) / 2; a = m.rsplit('-', 1)[0]
    loai = ('sh' if k[0] == 'W' or k in ('E4', 'E5') or (k == 'E3' and (ax == 1 or not tren)) or (k in ('M3', 'M6', 'E7') and not tren)
            else 'sl' if k == 'M2' or (k == 'M1' and not tren) or k == 'M3' else 'sv' if k == 'M4' else 'dl' if k == 'M5' else 'lk')
    # hướng mặt tiền: theo con phố trong mã căn (phố dọc: TĐ, TĐ4, TĐ5, TC, TC4, TC5, TC7)
    if a in ('TĐ', 'TĐ4', 'TC', 'TC4') or (a == 'TC5' and k[0] == 'M'): h = 270
    elif a in ('TĐ5', 'TC5', 'TC7'): h = 90
    elif k == 'M4': h = 0
    elif k == 'M5': h = 180
    else: h = 0 if tren else 180
    x0, y0, x1, y1 = P.bounds; w, ht = (x1 - x0) * MET, (y1 - y0) * MET
    CAN.append(dict(m=m, u=u, k=loai, d=d, r=duong(m), h=h, p=[ll(q) for q in p], c=ll((c.x, c.y)), t=[-90, round(ht, 1), round(w, 1)] if ax == 0 else [0, round(w, 1), round(ht, 1)]))
assert len(CAN) == 746 == len({c['m'] for c in CAN})

# ---- nền vẽ lại
K = {k: Polygon(p) for k, p in S['vien'].items()}
cv = Polygon(v((926, 498), (1295, 498), (1295, 838), (926, 838)))
san = Polygon(v((926, 199), (1285, 199), (1295, 209), (1295, 267), (1285, 277), (926, 277)))
truong = Polygon(v((1590, 760), (1715, 760), (1715, 960), (1590, 960)))
he = [K[k].buffer(36) for k in K if k not in ('M2', 'M4', 'M5', 'E6', 'E7')]
he += [unary_union([K['M2'], san]).buffer(36), unary_union([K['M4'], K['M5'], cv]).buffer(36)]
he.append(unary_union([K['E6'].buffer(36), Polygon(v((1560, 748), (1727, 748), (1727, 972), (1580, 972), (1580, 850), (1560, 848))), K['E7'].buffer(36)]).buffer(6).buffer(-6))
xanh = [Polygon(v(*p)).buffer(-18).buffer(18) for p in [
    [(82, 44), (133, 44), (156, 250), (108, 268)], [(219, 44), (270, 44), (292, 250), (240, 243)],
    [(82, 667), (115, 688), (150, 702), (198, 708), (229, 998), (168, 1002), (145, 762), (82, 733)],
    [(500, 500), (470, 500), (447, 505), (428, 560), (412, 595), (385, 638), (345, 675), (286, 706), (314, 998), (364, 998), (342, 755), (345, 725), (378, 690), (420, 650), (456, 610), (480, 560)]]]
xanh.append(Point(219 * V, 474 * V).buffer(54 * V))
giai = [Polygon(v(*p)).buffer(-5).buffer(5) for p in [[(172, 44), (181, 44), (201, 240), (191, 243)], [(238, 711), (247, 711), (267, 998), (257, 998)]]]
DUONG = Polygon(v((82, 44), (299, 44), (324, 272), (340, 312), (377, 340), (398, 372), (408, 398), (432, 428), (880, 428), (880, 44), (1752, 44), (1752, 1004), (168, 1004), (145, 762), (82, 733))).buffer(-12).buffer(12)
def vong(P, dg=1.2):
    P = P.simplify(dg); gs = P.geoms if hasattr(P, 'geoms') else [P]
    return [[[ll(q) for q in r.coords[:-1]] for r in [g.exterior, *g.interiors]] for g in gs]
N = dict(duong=vong(DUONG), he=sum([vong(p) for p in he], []), loi=[[[ll(q) for q in p]] for _, p in S['loi']], xanh=sum([vong(p) for p in xanh], []), giai=sum([vong(p) for p in giai], []), truong=vong(truong))
# ảnh công viên cắt từ sơ đồ: khung px [x0, y0, x1, y1] khớp tools/golden-avenue (xem tep cv-*.webp)
ANH = {'cv-trung-tam.webp': (2770, 1638, 3872, 2361), 'cv-mission.webp': (3279, 597, 3872, 828)}
N['anh'] = [[t, [ll((b[0], b[3])), ll((b[2], b[1]))]] for t, b in ANH.items()]
L = lambda t, x, y, g=0: dict(t=t, p=ll((x * V, y * V)), g=g)
DUONG_CHU = [L('Đại lộ Thương Cảng – 33,5 m', x, 457) for x in (650, 1111, 1527)] + [L('Thời Đại 1', x, 57) for x in (1106, 1527)] + [L('Thời Đại 2', x, 178) for x in (1106, 1527)] + [L('Thời Đại 3', x, 299) for x in (1106, 1527)]
DUONG_CHU += [L('Thương Cảng 1', 629, 616), L('Thương Cảng 2', 629, 738), L('Thương Cảng 3', 629, 859), L('Thương Cảng 3', 1108, 859), L('Thương Cảng 3', 1448, 859), L('Thương Cảng 6', 1533, 616), L('Thương Cảng 8', 1533, 737)]
DUONG_CHU += [L('TP3 – 20,5 m', x, 985) for x in (626, 1111, 1450)]
DUONG_CHU += [L('Thời Đại 4', 903, 235, -90), L('Thời Đại', 1317, 118, -90), L('Thời Đại', 1317, 240, -90), L('Thời Đại', 1317, 368, -90), L('Thời Đại 5', 1737, 128, -90), L('Thương Cảng 4', 368, 860, -90), L('Thương Cảng 5', 900, 690, -90), L('Thương Cảng 5', 900, 860, -90), L('Thương Cảng', 1317, 690, -90), L('Thương Cảng', 1317, 920, -90), L('Thương Cảng 7', 1737, 546, -90)]
TI = [dict(n=1, t='Công viên trung tâm', p=ll((1010 * V, 600 * V))), dict(n=2, t='Bể bơi ngoài trời', p=ll((1130 * V, 690 * V))), dict(n=3, t='Sân bóng rổ, cầu lông', p=ll((1245 * V, 755 * V))), dict(n=4, t='Mission Park', p=ll((1250 * V, 222 * V))), dict(n=5, t='Sân tennis', p=ll((1160 * V, 258 * V))), dict(n=6, t='Đất trường học', p=ll((1652 * V, 860 * V)))]
NH = [dict(t='Đất dự phòng quản lý cửa khẩu', p=ll((650 * V, 250 * V))), dict(t='Hướng đi cửa khẩu Bắc Luân II ↑', p=ll((186 * V, 150 * V)))]
pts = [q for c in CAN for q in c['p']]
khung = [[min(p[0] for p in pts) - .00016, min(p[1] for p in pts)], [max(p[0] for p in pts) + .00014, max(p[1] for p in pts)]]
W = lambda t, o: json.dump(o, open(os.path.join(DIR, t), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
W('du-lieu.json', dict(khung=khung, can=CAN, duong=DUONG_CHU, tienIch=TI, nhan=NH)); W('nen-mat-bang.json', N)
from collections import Counter
print(len(CAN), 'căn', Counter(c['k'] for c in CAN), Counter(c['u'] for c in CAN), Counter(c['h'] for c in CAN))
for k in ('lk', 'sh', 'sl', 'dl', 'sv'): ds = [c['d'] for c in CAN if c['k'] == k]; print(k, min(ds), max(ds))
