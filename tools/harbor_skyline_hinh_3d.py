#!/usr/bin/env python3
"""Dựng du-an/The-Harbor-Skyline-Vu-Yen: hinh-3d.json, toan-khu-3d.json, nen-tmb.webp cho trang-cc.js + sa-ban-cc.js.

* Khung 21 căn đo trên mặt bằng tầng 4-28 tòa L1 của chủ đầu tư (ảnh 1920 px); tỉ lệ m/px = trung vị căn(DT tim tường in / DT khung), 21 căn lệch nhau dưới 2%.
* Tổng mặt bằng tiện ích chủ đầu tư (plan.png 1920 x 768, phần bản đồ) đặt lên bản đồ bằng phép đồng dạng khớp 5 mốc khu biệt thự
  đã có toạ độ trong Vinhomes-Royal-Island-Vu-Yen/lo.json (sai số tại mốc 6-25 m); mũi đảo, bờ nam trùng ảnh Esri.
* Vị trí L1, L2 và 2 tòa còn lại của The Lagoon: sơ đồ "vị trí tòa L1, L2" khớp SIFT với tổng mặt bằng.
* 28 tòa khác: viền mái dò trên tổng mặt bằng (26 tòa 30 tầng + 6 tòa 8 tầng = 32, đúng số công bố). Mái trên phối cảnh vẽ to hơn
  tòa thật (tòa L1 dài 79,5 m) nên thu 0,82 × 0,94. Chiều cao tầng minh họa.
Chạy: python3 tools/harbor_skyline_hinh_3d.py <thư mục có plan2x.png, src/im-00x.png>
"""
import cv2, json, math, os, sys, numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
W = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'du-an', 'The-Harbor-Skyline-Vu-Yen')
sys.path.insert(0, W)
from can import U, TT
RR = 20037508.342789244
M = np.array([[4.20058626e-01, -9.03317206e-01, 7.58575449e+02], [9.03317206e-01, 4.20058626e-01, -5.92198118e+02]])  # plan px -> lưới 1,8 m mercator, gốc (11882000, 2376300)
V = np.array([[4.61558108e-01, 0, 6.22841246e+02], [0, 4.61558108e-01, 2.96058789e+01]])   # sơ đồ vị trí tòa -> plan px
def pm(x, y): u = M @ [x, y, 1]; return 11882000 + u[0] * 1.8, 2376300 - u[1] * 1.8
def vp(x, y): return tuple(V @ [x, y, 1])
TAM = pm(*vp(894, 465)); LAT = math.degrees(math.atan(math.sinh(TAM[1] / 6378137))); KM = 1 / math.cos(math.radians(LAT))
def met(x, y): a = pm(x, y); return (a[0] - TAM[0]) / KM, -(a[1] - TAM[1]) / KM
o0, ox, oy = map(np.array, (met(0, 0), met(1, 0), met(0, 1))); EX = ox - o0; EY = oy - o0; MPX = np.hypot(*EX); EX /= MPX; EY /= MPX
met0 = met; KY = .9; CP = vp(894, 465)   # phối cảnh toàn khu giãn khoảng 11% theo chiều đường - sông so với sơ đồ The Lagoon (đúng tỉ lệ tòa L1), co lại quanh tâm The Lagoon
def met(x, y): return tuple(EX * (x - CP[0]) * MPX + EY * (y - CP[1]) * MPX * KY)
S = float(np.median([(TT[k] / Polygon(p).area) ** .5 for k, p in U.items()])); CX, CY = (232 + 1690) / 2, (318 + 852) / 2
r2 = lambda p: [round(float(p[0]), 2), round(float(p[1]), 2)]
def dat(tamPx, su=1, sv=1):   # bản vẽ (phải, xuống) -> plan (lên, phải); su, sv = -1 lật gương
    c = np.array(tamPx); return lambda x, y: c - EY * (x - CX) * S * su + EX * (y - CY) * S * sv
def vien(f):
    u = unary_union([Polygon(p).buffer(.6, join_style=2) for p in U.values()]).buffer(34, join_style=2).buffer(-34, join_style=2)
    if u.geom_type != 'Polygon': u = max(u.geoms, key=lambda g: g.area)
    return [r2(f(x, y)) for x, y in list(u.simplify(3).exterior.coords)[:-1]]
# tâm 4 tòa trên sơ đồ tiện ích The Lagoon của chủ đầu tư (nen-lagoon.webp, 1 px = G mét: tòa L1 dài 573 px = 79,5 m); hướng ảnh: phải = ra sông (-EY), xuống = EX
G = S * (1690 - 232) / 573; TL4 = [(548, 228), (1595, 228), (547, 805), (1512, 805)]; UC, VC = np.mean(TL4, axis=0)
lg = lambda u, v: -EY * (u - UC) * G + EX * (v - VC) * G
L1, L2, LA, LB = (lg(*q) for q in TL4)
f1 = dat(L1)
DUP, PH = ('01', '04', '18', '21'), ('10', '11')
LOAI = {**{c: '2PN+' for c in DUP}, **{c: '3PN' for c in PH}, **{c: 'Studio' for c in ('05', '09', '13', '16')}, **{c: '1PN+' for c in ('08', '12', '17', '19', '20')}}
def o(f): return [{'c': c, 'l': ('Duplex' if c in DUP else 'Penthouse' if c in PH else LOAI.get(c, '2PN')) if f >= 29 else LOAI.get(c, '2PN'), 'p': [r2(f1(x, y)) for x, y in U[c]]} for c in sorted(U)]
# ảnh mặt bằng: cắt từ ảnh 4961 px trong PDF chủ đầu tư. K: px ảnh PDF / px khung đo; DY từng tầng do bản vẽ đặt lệch nhau
K = 4961 / 1920; CAT = (520, 830, 4430, 2360)
def ref(i): return cv2.imread(f'{W}/src/im-{i:03d}.png')
nhom = []; goc = None; ims = {'t3': 0, 't4-28': 2, 't29': 4, 't30': 6}
g28 = cv2.cvtColor(ref(2), cv2.COLOR_BGR2GRAY); mau = g28[1330:1660, 2650:3400]   # lõi thang: giống nhau mọi tầng
pos0 = cv2.minMaxLoc(cv2.matchTemplate(g28, mau, cv2.TM_CCOEFF_NORMED))[3]
# khung đo (ảnh 1920, có lề) -> ảnh PDF tầng 4-28: đo góc trái dưới tường ngoài
t28 = cv2.resize(cv2.imread('/mnt/user-data/uploads/ab8fb8b6-image.jpg', 0)[480:640, 1025:1300], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
_, sc, _, p = cv2.minMaxLoc(cv2.matchTemplate(g28, t28, cv2.TM_CCOEFF_NORMED)); OX, OY = p[0] - 1025 * K, p[1] - 480 * K; print('khớp ảnh PDF', round(sc, 3), 'lệch', round(OX, 1), round(OY, 1))
for ten, i in ims.items():
    im = ref(i); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); _, sc, _, q = cv2.minMaxLoc(cv2.matchTemplate(g, mau, cv2.TM_CCOEFF_NORMED)); dx, dy = q[0] - pos0[0], q[1] - pos0[1]
    x0, y0, x1, y1 = CAT[0] + dx, CAT[1] + dy, CAT[2] + dx, CAT[3] + dy; c = im[y0:y1, x0:x1].copy()
    h, w = c.shape[:2]; print(ten, round(sc, 3), dx, dy, w, h)
    z = np.array([f1((u + CAT[0] - OX) / K, (v + CAT[1] - OY) / K) for u, v in ((0, 0), (1, 0), (0, 1))]); a, b, t = z[1] - z[0], z[2] - z[0], z[0]
    cv2.imwrite(f'{D}/mb/{ten}.webp', c, [cv2.IMWRITE_WEBP_QUALITY, 86])
    fs = {'t3': [3], 't4-28': list(range(4, 29)), 't29': [29], 't30': [30]}[ten]
    nhom.append({'t': fs, 'mb': ten, 'op': {'w': w, 'h': h, 'm': [round(float(v), 6) for v in (a[0], b[0], t[0], a[1], b[1], t[1])]}, 'o': o(fs[0])})
# ---- nền tổng mặt bằng: xoá số tiện ích, xoá mái các tòa (đã dựng 3D) ----
X0, Y0, X1, Y1 = 600, 40, 1920, 640
P = cv2.imread(f'{W}/plan2x.png')   # tổng mặt bằng bản nét, đã nắn về khung plan.png x 2, cắt [X0:X1, Y0:Y1]
q2 = lambda p: [((x - X0) * 2, (y - Y0) * 2) for x, y in p]
KH = {'A1': [(730,126),(743,126),(743,129),(763,129),(763,146),(743,146),(743,160),(730,160)], 'A2': [(790,149),(803,149),(803,214),(790,214)], 'A3': [(730,208),(743,208),(743,219),(763,219),(763,236),(743,236),(743,243),(730,243)],
 'B1': [(819,262),(846,262),(846,255),(871,255),(871,267),(855,267),(855,275),(819,275)], 'B2': [(870,304),(901,304),(901,296),(920,296),(920,316),(870,316)],
 'C1': [(1203,194),(1215,194),(1215,231),(1208,231),(1208,246),(1197,246),(1197,220),(1203,220)], 'C2': [(1262,202),(1274,202),(1274,229),(1280,229),(1280,254),(1269,254),(1269,240),(1262,240)],
 'C3': [(1197,269),(1208,269),(1208,292),(1225,292),(1225,303),(1208,303),(1208,311),(1197,311)], 'C4': [(1266,269),(1277,269),(1277,311),(1266,311),(1266,304),(1247,304),(1247,293),(1266,293)],
 'D1': [(1336,213),(1348,213),(1348,279),(1336,279)], 'D2': [(1408,219),(1420,219),(1420,284),(1408,284)], 'D3': [(1346,299),(1410,299),(1410,311),(1346,311)],
 'E1': [(1504,228),(1555,228),(1555,240),(1523,240),(1523,263),(1511,263),(1511,240),(1504,240)], 'E2': [(1511,281),(1523,281),(1523,301),(1555,301),(1555,313),(1504,313),(1504,301),(1511,301)],
 'E3': [(1576,230),(1594,230),(1594,252),(1576,252)], 'E4': [(1575,288),(1595,288),(1595,309),(1575,309)],
 'F1': [(1365,355),(1388,355),(1388,361),(1415,361),(1415,373),(1378,373),(1378,366),(1365,366)], 'F2': [(1342,373),(1355,373),(1355,409),(1348,409),(1348,426),(1336,426),(1336,391),(1342,391)], 'F3': [(1343,440),(1374,447),(1373,454),(1387,459),(1384,471),(1367,465),(1338,450)],
 'G1': [(1637,388),(1645,397),(1642,401),(1653,415),(1644,422),(1630,407),(1622,415),(1614,408)], 'G2': [(1594,431),(1603,437),(1558,481),(1550,475)], 'G3': [(1525,488),(1535,497),(1526,506),(1538,519),(1530,529),(1516,516),(1508,516),(1502,510)]}
THAP = {'V1': [(908,120),(979,129),(977,138),(915,131)], 'V2': [(1087,142),(1158,151),(1156,160),(1094,151)], 'V3': [(1262,163),(1328,172),(1326,183),(1268,174)], 'V4': [(1412,182),(1480,190),(1479,199),(1414,190)], 'V5': [(1607,192),(1678,197),(1677,207),(1610,202)], 'V6': [(1715,402),(1727,408),(1694,438),(1687,433)]}
assert len(KH) + 4 == 26 and len(THAP) == 6
SO = [(673,186),(820,111),(766,195),(1015,140),(1061,150),(1193,165),(1365,186),(1538,201),(1238,261),(1303,251),(1380,275),(1463,261),(1538,265),(1649,261),(891,285),(834,313),(973,304),(1380,404),(1467,366),(1450,431),(1534,402),(1619,488),(600,210)]
rng = np.random.default_rng(3); lagoon = [[tuple(vp(*q)) for q in z] for z in ([(815,508),(846,508),(846,540),(862,540),(862,628),(832,628),(832,563),(815,563)], [(828,299),(861,299),(861,388),(846,388),(846,419),(815,419),(815,363),(828,363)], [(942,510),(972,510),(972,567),(957,567),(957,626),(928,626),(928,543),(942,543)], [(928,320),(957,320),(957,377),(972,377),(972,435),(942,435),(942,403),(928,403)])]
# vá số tiện ích bằng mảng cây lấy ngay cạnh cho khỏi nhoè
for x, y in q2(SO[:-1]):
    r = 36; x = min(max(int(x), r), P.shape[1] - r); y = min(max(int(y), r), P.shape[0] - r); m = np.zeros((2*r, 2*r), np.float32); cv2.circle(m, (r, r), 31, 1, -1); m = cv2.GaussianBlur(m, (9, 9), 2)[..., None]
    sang = 1 if x + 3*r + 2 < P.shape[1] else -1; q = P[y-r:y+r, x-r+sang*70:x+r+sang*70].astype(np.float32)
    P[y-r:y+r, x-r:x+r] = (q * m + P[y-r:y+r, x-r:x+r] * (1 - m)).astype(np.uint8)
mk = np.zeros(P.shape[:2], np.uint8)
for p in list(KH.values()) + list(THAP.values()) + lagoon: cv2.fillPoly(mk, [np.int32(np.round(q2(p)))], 255)
mk = cv2.dilate(mk, np.ones((5, 5), np.uint8)); a = cv2.GaussianBlur(mk, (5, 5), 0)[..., None] / 255.; P = (P * (1 - a) + np.array([176, 192, 200]) * a).astype(np.uint8)
c = cv2.convertScaleAbs(P, alpha=1.08, beta=8)
cv2.imwrite(f'{D}/nen-tmb.webp', c, [cv2.IMWRITE_WEBP_QUALITY, 84])
t = np.array(met(X0, Y0)); a = EX * MPX / 2; b = EY * MPX * KY / 2
# vùng hiện tổng mặt bằng (khoảng 95 ha, gồm dải ven sông, mũi đảo), KHÔNG phải ranh 47,3 ha: chủ đầu tư chưa công bố toạ độ ranh nên không vẽ ranh đỏ
RANH = [(643,66),(760,76),(900,96),(1040,116),(1180,136),(1330,156),(1500,172),(1640,182),(1800,188),(1912,204),(1914,238),(1860,300),(1780,385),(1700,470),(1625,545),(1588,568),(1540,545),(1440,500),(1330,455),(1220,410),(1120,378),(1000,352),(900,342),(780,340),(645,338)]
rm = [r2(met(*q)) for q in RANH]; print('ranh', round(Polygon(rm).area / 1e4, 1), 'ha', 'm/px', round(MPX, 3))
cr = lambda n: [5.4, 4.5] + [3.3] * n
hien = {'nguon': 'Khung căn theo mặt bằng tầng tòa L1 của chủ đầu tư; vị trí tòa theo tổng mặt bằng tiện ích chủ đầu tư đặt lên ảnh vệ tinh Esri, lệch khoảng 10 - 40 m. Chiều cao tầng minh họa.',
 'tam': [round(TAM[0], 2), round(TAM[1], 2)], 'lat': round(LAT, 6), 'tang': {'cao': cr(28), 'de': 2},
 'nen': {'cat': rm, 'anh': 'nen-tmb.webp?v=1', 'w': c.shape[1], 'h': c.shape[0], 'm': [round(float(v), 6) for v in (a[0], b[0], t[0], a[1], b[1], t[1])]},
 'lagoon': {'w': 2380, 'h': 1200, 'm': (lambda z: [round(float(v), 6) for v in (z[1][0] - z[0][0], z[2][0] - z[0][0], z[0][0], z[1][1] - z[0][1], z[2][1] - z[0][1], z[0][1])])([lg(0, 0), lg(1, 0), lg(0, 1)])},
 'nhin': {'tam': r2(EY * 6), 'r': 185},
 'duong': [{'ten': n, 'p': r2(met(*p)), 'g': round(math.degrees(math.atan2(EX[1], EX[0])) + g, 1)} for n, p, g in (('Sông Bạch Đằng', (1090, 70), 7),)] + [{'ten': n, 'p': r2(lg(*p)), 'g': round(math.degrees(math.atan2(-EY[1], -EY[0])), 1)} for n, p in (('Bể bơi The Lagoon', (1090, 560)), ('Sân thể thao', (1050, 960)), ('Trạm trà viên', (1084, 260)), ('Vườn nướng BBQ', (1780, 600)), ('Sân chơi trẻ em', (600, 640)))],
 'toa': {'L1': {'ten': ['TÒA L1', '30 tầng · đang bán'], 'vien': vien(f1), 'n': 30, 'dau': 3, 'nhom': nhom}}}
json.dump(hien, open(f'{D}/hinh-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
MT = {'url': '/du-an/The-Harbor-Skyline-Vu-Yen/mat-tien-quanh.webp?v=1', 'rong': 45, 'tang': 31}
toa, kt = {}, {}
def them(k, ten, v, n, cao, ghi): toa[k] = {'ten': ten, 'vien': v, 'n': n, 'cao': cao, 'mt': MT}; kt[k] = {'khu': ghi[0], 'ghi': ghi[1]}
CO = 5.4 + 4.5 + 3.3 * 28; TL = 'Phân khu The Lagoon, đợt mở bán đầu của The Harbor Skyline. Tòa này chưa có bảng hàng.'
them('THS·L2', ['TÒA L2', 'Sắp mở bán'], vien(dat(L2, su=-1)), 30, CO, ('The Lagoon · Tòa L2', TL))
them('THS·LA', [], vien(dat(LA, sv=-1)), 30, CO, ('The Lagoon · tòa sắp mở bán', TL)); them('THS·LB', [], vien(dat(LB, su=-1, sv=-1)), 30, CO, ('The Lagoon · tòa sắp mở bán', TL))
def thu(p): c = Polygon(p).centroid; return [r2(met(c.x + (x - c.x) * .82, c.y + (y - c.y) * .94)) for x, y in p]
for k, p in KH.items(): them('THS·' + k, [], thu(p), 30, CO, ('The Harbor Skyline · tòa 30 tầng', 'Tòa thuộc các giai đoạn sau, chưa mở bán. Hình khối minh họa theo tổng mặt bằng chủ đầu tư.'))
for k, p in THAP.items(): them('THS·' + k, [], thu(p), 8, 29, ('The Harbor Skyline · tòa 8 tầng ven sông', 'Tòa thuộc các giai đoạn sau, chưa mở bán. Hình khối minh họa theo tổng mặt bằng chủ đầu tư.'))
json.dump({'tam': hien['tam'], 'lat': hien['lat'], 'tang': {'h1': 5.4, 'h': 3.3}, 'toa': toa, 'kt': kt}, open(f'{D}/toan-khu-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('tòa quanh', len(toa), 'viền L1', len(hien['toa']['L1']['vien']), 'DT sàn', round(Polygon(hien['toa']['L1']['vien']).area))
