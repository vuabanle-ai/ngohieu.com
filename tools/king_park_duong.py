"""Đường màu kem và kích thước lô (mặt tiền x sâu) cho mặt bằng King Park (anh Hiếu yêu cầu 27/12/2026). tools/king_park_net.py gọi.

Đường: vùng giữa các dãy lô (khép kín 25 m) + tim đường chính `TIM` dò tay, tự bám lòng đường trên phối cảnh CĐT.
Kích thước: đo trên viền lô vector của CĐT, CHỈ ghi khi mặt tiền x sâu (trừ phần vát góc) ra đúng diện tích đất CĐT in; không khớp thì bỏ trống.
"""
import json, os, numpy as np, cv2
DA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'du-an', 'Vinhomes-King-Park')
D = json.load(open(os.path.join(DA, 'lots-king-park.json'))); W, H = D['meta']['w'], D['meta']['h']; LO = D['lots']
# Cát Tường phía bắc, phía đông: PDF CĐT chưa có, dựng lại từ ảnh sơ đồ anh Hiếu gửi (28/12/2026): lô, nhãn kích thước, mã đọc được
CT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'king_park_cat_tuong.json')))
# Văn Hiến: cùng cách, có thêm tim đường, tên đường (tools/king_park_van_hien.json)
VHI = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'king_park_van_hien.json')))
CT['lo'] += [dict(l, z='VH') for l in VHI['lo']]; CT['nhan'] += VHI['nhan']
_moi = set(D['meta'].get('anh', [])); LO_CU = [l for l in LO if l[0] not in _moi]; LO = LO_CU + [[l['m'], l['t'], l['p'], l.get('z', 'CT'), l['d']] for l in CT['lo']]
TEN = [("CÁT TƯỜNG 18 - 13m", 2433, 870, -60, 4.2), ("CÁT TƯỜNG 18 - 13m", 2383, 968, -60, 4.2), ("CÁT TƯỜNG 17 - 13m", 2466.5, 899, -60, 4.2), ("CÁT TƯỜNG 16 - 13m", 2500.2, 920.2, -60, 4.2), ("CÁT TƯỜNG 15 - 13m", 2538, 942, -60, 4.2),
 ("CÁT TƯỜNG 21 - 13m", 2502, 872, 30, 4.2), ("CÁT TƯỜNG 20 - 15m", 2462, 949, 30, 4.2), ("CÁT TƯỜNG 19 - 13m", 2386, 1035, 15, 4.2),
 ("CÁT TƯỜNG 5 - 15m", 3046, 1902, -36, 4.2), ("CÁT TƯỜNG 6 - 13m", 3021, 1986, 54, 4.2), ("CÁT TƯỜNG 7 - 13m", 3060.4, 1959, 54, 4.2), ("CÁT TƯỜNG 8 - 15m", 3097, 1932, 54, 4.2), ("CÁT TƯỜNG 9 - 13m", 3136.6, 1903, 54, 4.2),
 ("CÁT TƯỜNG 1 - 13m", 3158, 2068, -35.5, 4.2), ("CÁT TƯỜNG 1 - 13m", 3238, 2010, -35.5, 4.2), ("CÁT TƯỜNG 2 - 13m", 3105, 2106, 54, 4.2), ("CÁT TƯỜNG 3 - 15m", 3202, 2038, 38, 4.2), ("CÁT TƯỜNG 4 - 13m", 3274, 1980, 54, 4.2),
 ("CÁT TƯỜNG - 22m", 3199, 2106, -35.5, 4.2), ("CÁT TƯỜNG - 15m", 3279, 2046, -35.5, 4.2),
 ("ĐẠI LỘ THỊNH VƯỢNG - 35m", 2362, 846, -58.5, 9), ("ĐẠI LỘ CÁT TƯỜNG - 48,5m", 3152, 1990, -35.5, 9)]
TEN += [tuple(t) for t in VHI['ten']]
BIEN_CU = [[(950, 1172), (1128, 1112), (1148, 1180), (974, 1238)], [(2366, 806), (2404, 750), (2556, 834), (2524, 894)], [(3124, 2126), (3302, 2003), (3348, 2084), (3174, 2204)],
 [(2316, 1008), (2326, 1042), (2440, 1070), (2482, 1012), (2535, 1050), (2700, 845), (2660, 838), (2585, 928), (2520, 1022), (2470, 988), (2420, 1040), (2350, 1010)]]   # biển "Phân khu CÁT TƯỜNG" in trong PDF đè lên lô: gỡ, vẽ lại chỗ khác
BIEN = [(2512, 806, 30, 'CÁT TƯỜNG'), (3262, 2110, -35.5, 'CÁT TƯỜNG'), (1062, 1206, -16, 'VĂN HIẾN')]
S = 4   # px/m của mặt nạ
NEN, LE, VIEN, CHU, XANH, DO = (247, 230, 214), (252, 243, 234), (178, 160, 146), (70, 58, 54), (0, 110, 200), (205, 22, 28)   # RGB: lòng đường, vỉa hè, bó vỉa, chữ tên đường, nhãn kích thước
# tim đường (toạ độ - (1250, 1000) m, rộng m, có bám ảnh không)
TIM = [
 ([(508, 392), (504, 700), (504, 1000), (502, 1400), (501, 1652)], 40, 0),
 ([(158, 440), (176, 540), (183, 700), (183, 1200)], 22, 0),
 ([(185, 553), (480, 551), (530, 553), (600, 545), (680, 512), (745, 455), (800, 385), (850, 320), (888, 238), (930, 165), (1012, 5)], 30, 1),
 ([(150, 452), (205, 462), (290, 476), (480, 476)], 13, 1),
 ([(528, 398), (565, 382), (600, 362), (645, 345), (720, 333), (770, 345), (800, 378)], 12, 1),
 ([(700, 505), (745, 545), (790, 625), (850, 695), (905, 755), (960, 815), (1040, 870), (1120, 932), (1200, 985), (1260, 1040), (1312, 1110)], 20, 1),
 ([(580, 705), (640, 705), (735, 700), (790, 668)], 16, 1),
 ([(835, 392), (880, 430), (925, 500), (965, 570), (990, 650), (1012, 715), (1022, 755), (1070, 815), (1115, 852), (1170, 888), (1240, 893), (1320, 898), (1395, 935), (1420, 1000), (1408, 1060)], 13, 1),
 ([(900, 760), (985, 765), (1040, 715), (1080, 698), (1150, 662), (1250, 632), (1345, 612), (1390, 600)], 18, 1),
 ([(890, 235), (960, 258), (1050, 312), (1130, 375), (1210, 445), (1275, 500), (1340, 560), (1392, 612), (1450, 690), (1520, 790), (1590, 885), (1650, 975), (1700, 1052), (1748, 1118)], 30, 1),
 ([(1000, 365), (1040, 450), (1085, 575)], 12, 1),
 ([(1178, 700), (1230, 745), (1300, 785), (1420, 797), (1470, 775)], 12, 1),
 ([(1300, 1130), (1420, 1058), (1500, 985), (1592, 930)], 20, 1),
 ([(868, 1652), (1330, 1390), (1500, 1290), (1700, 1140), (1860, 1030), (2000, 955), (2110, 875), (2250, 745)], 44, 1),
 ([(183, 1191), (530, 1191), (965, 1191)], 17, 0),
 ([(183, 708), (300, 708), (425, 706), (580, 705)], 14, 0),
 ([(420, 1045), (590, 1045)], 14, 0),
 ([(290, 705), (290, 868)], 9, 0), ([(387, 565), (387, 870)], 13, 0), ([(427, 565), (427, 870)], 11, 0),
 ([(580, 565), (580, 870)], 11, 0), ([(623, 565), (623, 870)], 13, 0), ([(725, 700), (727, 865)], 11, 0),
 ([(738, 752), (780, 786), (822, 814), (852, 842), (890, 872), (940, 925), (1010, 978), (1032, 998)], 11, 0),
 ([(1238, 1172), (1316, 1108)], 16, 0),
 ([(640, 545), (690, 522), (758, 468), (800, 420), (825, 375)], 26, 0),
 ([(948, 819), (887, 853)], 20, 0),
 ([(857, 605), (891, 652), (921, 693)], 13, 0),
 ([(952, 795), (1016, 741)], 20, 0),
 ([(921, 300), (960, 330), (1000, 362)], 13, 0),
 ([(1002, 364), (1094, 427), (1160, 472), (1230, 520)], 12, 0),
 ([(1067, 558), (1083, 605)], 11, 0),
 ([(1152, 700), (1233, 690), (1300, 673), (1369, 649)], 12, 0),
 ([(1348, 686), (1382, 734), (1423, 778)], 12, 0),
 ([(1450, 802), (1497, 869), (1548, 941)], 12, 0),
 ([(1175, 714), (1213, 747), (1260, 771), (1328, 788), (1416, 795)], 11, 0),
 ([(1436, 608), (1484, 656), (1626, 849), (1691, 964)], 13, 0),
 ([(1030, 751), (1084, 805), (1131, 849), (1186, 876)], 12, 0),
 ([(850, 880), (862, 925)], 12, 0),
 ([(1008, 985), (1025, 1012)], 14, 0),
 ([(1012, 5), (1069, -85), (1140, -201), (1186, -276)], 34, 0),
 ([(1164, -174), (1250, -124), (1350, -73)], 13, 0), ([(1412, -130), (1352, -73), (1281, 31), (1219, -2)], 13, 0), ([(1219, -2), (1177, 48), (1081, 21)], 13, 0),
 ([(1709, 953), (1888, 832)], 15, 0), ([(1722, 960), (1795, 1060)], 13, 0), ([(1828, 1078), (1880, 1147), (1997, 1074), (2060, 1026), (2058, 1005), (2005, 950)], 14, 0), ([(1715, 940), (1735, 960)], 14, 0),
 ([(1156, -73), (1102, 22)], 15, 0), ([(1745, 950), (1793, 1030)], 17, 0), ([(1148, -88), (1297, -9), (1345, 20)], 15.5, 0), ([(1159, -189), (1088, -73), (1045, -5)], 18, 0), ([(1925, 1012), (1990, 1062)], 24, 0), ([(2003, 962), (2052, 1025)], 24, 0), ([(1960, 1087), (2015, 1050)], 22, 0),
 ([(1800, 1035), (1870, 990), (1945, 935), (2010, 893)], 28, 0), ([(1740, 938), (1790, 905), (1880, 845)], 16, 0),
]
TIM += [([(x - 1250, y - 1000) for x, y in p], w, k) for p, w, k in VHI['tim']]
# meta.roads mang cờ `tim` là chính các tim này (chép sang cho cây, xe 3D), không vẽ hai lần
def nen_xam(im):   # phối cảnh BGR -> độ "nhựa đường"
    b = cv2.blur(im, (5, 5)).astype(np.int16); B, G, R = b[..., 0], b[..., 1], b[..., 2]; v = b.max(2)
    return cv2.GaussianBlur(((B - G > 0) & (R >= G - 8) & (v < 170) & (v - b.min(2) < 60)).astype(np.float32), (0, 0), 3)
def bam(p, w, xam, f):
    q = [np.array(p[0], float)]
    for a, b in zip(p, p[1:]):
        a, b = np.array(a, float), np.array(b, float); n = max(1, int(np.hypot(*(b - a)) / 10)); q += [a + (b - a) * k / n for k in range(1, n + 1)]
    q = np.array(q); t = np.gradient(q, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = np.c_[-t[:, 1], t[:, 0]]
    off = np.arange(-14, 14.1, 1.); hw = np.linspace(-w * .3, w * .3, 7)
    diem = np.array([[np.mean([xam[tuple(np.clip(f(*(q[i] + n[i] * (o + h)))[::-1], 0, np.array(xam.shape) - 1))] for h in hw]) - abs(o) * .012 for o in off] for i in range(len(q))])
    diem = cv2.GaussianBlur(diem, (1, 0) if 0 else (1, 9), 0, sigmaY=3) if len(q) > 9 else diem   # trơn dọc tim
    o = off[diem.argmax(1)]; o = np.convolve(np.pad(o, 4, 'edge'), np.ones(9) / 9, 'valid')
    return q + n * o[:, None]
def mat_na(xam, f):
    a = np.zeros((int(H * S), int(W * S)), np.uint8); lo = a.copy()
    for l in LO: cv2.fillPoly(lo, [np.int32(np.array(l[2]) * S * 16)], 255, cv2.LINE_8, 4)
    lo = cv2.morphologyEx(lo, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))   # lấp khe 0,5 m giữa hai lô
    d1 = cv2.distanceTransform(255 - lo, cv2.DIST_L2, 5)
    gan = (d1 <= 12.5 * S).astype(np.uint8); d2 = cv2.distanceTransform(gan, cv2.DIST_L2, 5)
    kin = (d2 > 12.5 * S - 1).astype(np.uint8) * 255                           # khép kín giữa các dãy
    a = np.maximum(kin, (d1 <= 4.2 * S).astype(np.uint8) * 255)
    def ve(q, w): cv2.polylines(a, [np.int32(np.array(q) * S * 16)], False, 255, int(w * S), cv2.LINE_8, 4)
    tim = []
    for r in D['meta']['roads']:
        if not r.get('tim'): ve(r['p'], r['w'])
    for p, w, k in TIM:
        q = np.array(p, float) + [1250, 1000]
        if k: q = bam(q, w, xam, f)
        tim.append(q); ve(q, w)
    n, nh, st, _ = cv2.connectedComponentsWithStats(255 - a, connectivity=4)  # lấp hốc cây nhỏ ở ngã tư, giữ vườn trong dãy
    a[np.isin(nh, np.where(st[:, 4] < 420 * S * S)[0])] = 255
    # bo tròn, trơn mép
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    a = cv2.GaussianBlur(a, (0, 0), 7); a = np.clip((a.astype(np.float32) - 127) * 5 + 127, 0, 255).astype(np.uint8)
    via = np.clip((3.2 * S - d1) * 90 + 127, 0, 255).astype(np.uint8)          # vỉa hè 3,2 m quanh dãy lô
    via = np.minimum(via, a)
    ria = cv2.GaussianBlur(cv2.max(cv2.morphologyEx(via, cv2.MORPH_GRADIENT, np.ones((2, 2), np.uint8)), 0), (0, 0), .5)
    return a, via, ria, lo, tim

cheo = lambda a, b: a[0] * b[1] - a[1] * b[0]
# ranh dự án (nét đứt trắng CĐT in) + sân golf + biển tên phân khu, điểm ảnh trên bản xem 2.250 px; ngoài ranh trong suốt để hiện bản đồ đường phố (anh Hiếu yêu cầu 28/12/2026)
RANH = [
 [(176,1280),(178,1180),(190,1080),(210,990),(235,900),(268,820),(310,730),(365,660),(440,605),(490,545),(530,480),(545,445),(570,400),(640,325),(700,265),(755,210),(810,168),(860,152),(900,148),(955,155),(1030,185),(1090,230),(1150,278),(1205,307),(1260,330),(1340,355),(1400,385),(1480,430),(1560,480),(1601,508),(1518,613),(1490,600),(1455,626),(1376,604),(1303,738),(1420,815),(1530,905),(1560,932),(1680,890),(1768,1085),(1867,1035),(1950,1115),(2021,1185),(1820,1338),(1778,1272),(1705,1158),(1675,1180),(1690,1240),(1695,1315),(1632,1361),(1597,1290),(1602,1228),(1535,1280),(1568,1325),(1510,1366),(1415,1441),(1325,1319),(855,1321),(855,940),(835,850),(845,775),(815,800),(725,680),(697,691),(680,672),(575,700),(480,750),(430,800),(405,800),(370,860),(335,930),(305,1000),(284,1045),(320,1051),(377,1035),(389,1066),(345,1086),(355,1106),(300,1145),(250,1190),(225,1240),(218,1281)],
 [(1385,612),(1392,628),(1459,632),(1484,602),(1518,622),(1606,506),(1590,500),(1510,600),(1482,585),(1450,612)],
 [(870,1310),(969,1310),(969,1356),(870,1356)], [(1177,1310),(1304,1310),(1304,1355),(1177,1355)],
 [(1431,788),(1540,866),(1516,908),(1405,838)]]
RANH_THEM = [   # khu Nhà hát Dân ca Quan họ, công viên giữa Văn Hiến và Vinh Hoa (mét mặt bằng; anh Hiếu gửi ảnh 28/12/2026), lấy từ phối cảnh CĐT
 [(938, 1668), (1000, 1650), (1060, 1626), (1130, 1596), (1250, 1540), (1372, 1472), (1398, 1488), (1424, 1535), (1330, 1580), (1240, 1628), (1165, 1682), (1124, 1732), (1104, 1800), (1098, 1866), (958, 1866), (948, 1700)],
 [(800, 1745), (860, 1722), (932, 1696), (938, 1780), (940, 1866), (900, 1864), (858, 1826)],
 [(600, 1740), (650, 1727), (745, 1687), (772, 1722), (690, 1762), (600, 1792)]]
_RM = {}
def ranh(mx, mz, ex, ez, pw, ph):
    if not _RM:
        k = 2.; a = np.zeros((int(H * k), int(W * k)), np.uint8); f = W / 2250 * k
        for i, p in enumerate(RANH): cv2.fillPoly(a, [np.int32(np.array(p) * f * 16)], 255, cv2.LINE_8, 4)
        _RM['a'] = cv2.GaussianBlur(cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))), (0, 0), 3); a = _RM['a']
        t = VHI['tim']; LANG = [   # phía làng: bỏ phối cảnh rừng tối lọt ra ngoài đường, chỉ giữ đường và lô (anh Hiếu báo 28/12/2026)
            [p for p in t[2][0] if p[1] < 1700] + [(492, 1712), (640, 1690), (800, 1640), (1100, 1450), (1125, 1200), (1150, 1118)],
            t[25][0][::-1][:-1] + t[26][0] + [(380, 2140), (700, 2140), (700, 1845), (610, 1840), (590, 1872), (560, 1842)]]
        for p in LANG: cv2.fillPoly(a, [np.int32(np.array(p) * k * 16)], 0, cv2.LINE_8, 4)
        for p in RANH_THEM: cv2.fillPoly(a, [np.int32(np.array(p) * k * 16)], 255, cv2.LINE_8, 4)
        for l in CT['lo']:   # lô và đường sát lô Văn Hiến luôn giữ
            if l.get('z') == 'VH':
                p = [np.int32(np.array(l['p']) * k * 16)]; cv2.fillPoly(a, p, 255, cv2.LINE_8, 4)
                if l['m']: cv2.polylines(a, p, True, 255, int(6.8 * k), cv2.LINE_8, 4)
        for p, w, _ in VHI['tim']: cv2.polylines(a, [np.int32(np.array(p) * k * 16)], False, 255, int((w - 2) * k), cv2.LINE_8, 4)
        for x, y, g, _ in BIEN:
            c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); cv2.fillPoly(a, [np.int32((np.array([(-46, -15), (46, -15), (46, 15), (-46, 15)]) @ np.array([[c, s], [-s, c]]) + [x, y]) * k * 16)], 255, cv2.LINE_8, 4)
        n, nh, st, _ = cv2.connectedComponentsWithStats(255 - a, connectivity=4)   # lấp kẽ nhỏ giữa lô và đường
        a[np.isin(nh, np.where(st[:, 4] < 1500 * k * k)[0])] = 255; _RM['a'] = cv2.GaussianBlur(a, (0, 0), 1.2)
        _RM['k'] = k
    k = _RM['k']; M = np.float32([[pw / ex / k, 0, -mx * pw / ex], [0, ph / ez / k, -mz * ph / ez]])
    return cv2.warpAffine(_RM['a'], M, (pw, ph), flags=cv2.INTER_AREA if pw / ex < k else cv2.INTER_LINEAR)
def goc_lo(p):
    """bỏ điểm thừa nằm trên cạnh thẳng"""
    q = [p[i] for i in range(len(p)) if np.hypot(*(p[i] - p[i - 1])) > .25]
    while True:
        n = len(q); k = [i for i in range(n) if n > 4 and abs(cheo(q[i] - q[i - 1], q[(i + 1) % n] - q[i])) < .07 * np.hypot(*(q[i] - q[i - 1])) * np.hypot(*(q[(i + 1) % n] - q[i]))]
        if not k: return np.array(q)
        q.pop(k[0])
# mặt tiền x sâu đọc trên ảnh sơ đồ anh Hiếu gửi 28/12/2026 (lô cong, lô góc Lam Viên không suy ra được từ viền)
DOC = {"LV17-24": "15,5x21,4", "LV17-22": "15,5x20,5", "LV17-20": "15,5x22,4", "LV17-18": "15,5x21,4", "LV17-16": "15,5x20,5", "LV17-14": "15,5x21,1", "LV17-12": "15,5x20,2", "LV17-10": "15,5x20,6", "LV17-08": "15,5x21,5", "LV17-06": "15,5x20,5", "LV17-04": "15,5x20,5", "LV6-43": "12,2x16", "LV6-41": "9x16,4", "LV6-27": "9x16,4", "LV6-25": "10,3x16", "LV20-48": "10,6x16", "LV20-46": "9x16,4", "LV20-32": "9x16,4", "LV20-30": "9,7x16", "DLLV-01": "18,2x19,7", "LV21-02": "18,3x19,5", "LV21-20": "19x24,1", "DLLV-21": "21x22", "LV21-04": "15,5x19", "LV21-34": "15,5x21", "DLLV-29": "15,5x21", "LV16-05": "18x19", "LV16-07": "18x19,2", "PQ-16": "18x23,8", "PQ-20": "22x25,8", "CT11-01": "11,5x16", "CT11-119": "9,3x16", "DLLV-16": "9,3x16", "CT11-13": "9,4x16", "CT11-29": "9,4x16", "CT11-77": "9,4x16", "CT11-91": "9,4x16", "CT11-103": "9,4x16", "DLLV-78": "9,4x16", "DLLV-92": "9,4x16", "DLLV-104": "9,4x16", "DLLV-120": "9,4x16", "CT11-43": "9,5x16", "CT11-63": "9,5x16", "DLLV-44": "9,5x16", "DLLV-64": "9,5x16"}
def kich_thuoc(a, lo):
    """[(chữ, x, y, góc độ)], số lô khớp, danh sách không khớp"""
    TRU = {'TD', 'HT'}; LO = LO_CU; P = [np.array(l[2]) for l in LO]; tam = np.array([p.mean(0) for p in P]); ra, hut = [], []
    co = lambda m, q: 0 <= int(q[1] * S) < m.shape[0] and 0 <= int(q[0] * S) < m.shape[1] and m[int(q[1] * S), int(q[0] * S)] > 127
    for i, l in enumerate(LO):
        (cx, cy), (w, h), g = cv2.minAreaRect(np.float32(P[i] - tam[i])); c = tam[i] + [cx, cy]; g = np.radians(g)
        # hướng theo cạnh dài nhất của viền (minAreaRect lệch ở lô vát góc)
        e = np.roll(P[i], -1, 0) - P[i]; k = np.hypot(*e.T).argmax(); u = e[k] / np.hypot(*e[k]); v = np.array([-u[1], u[0]])
        A, B = (P[i] - tam[i]) @ u, (P[i] - tam[i]) @ v; c = tam[i] + u * (A.max() + A.min()) / 2 + v * (B.max() + B.min()) / 2
        du, dv = np.ptp(A), np.ptp(B); x, y = P[i].T; dtv = abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2
        cat = du * dv - dtv; tl = dtv / (du * dv)
        ho = [(u, du, dv), (-u, du, dv), (v, dv, du), (-v, dv, du)]
        ho = [(n, ng, r) for n, ng, r in ho if not any(co(lo, c + n * (ng / 2 + t)) for t in (.9, 1.6, 2.4)) and co(a, c + n * (ng / 2 + 3))]
        ngan, dai = min(du, dv), max(du, dv); best = None
        for t in np.arange(4, 30.1, .5):
            if abs(t - ngan - (0 if l[3] in TRU else .5)) > .4: continue
            for s in range(8, 41):   # chiều sâu chẵn mét; lô cong, lô lẻ không suy ra được thì bỏ trống
                if abs(s - dai) > .6: continue
                for ct in (0, 2, 3.125, 4.5, 8, 12.5, 16):
                    if abs(ct - cat) > (4.3 if ct == 0 else 1.3): continue
                    if abs(t * s - ct - l[4]) > .12: continue
                    d = abs(s - dai) + abs(t - ngan) + abs(ct - cat) * .05
                    if best is None or d < best[0]: best = (d, t, s)
        lech = 0
        if not best and ho:   # vòng 2 (27/12/2026): lô lẻ, lô cong, lô góc. Lấy số đo trên viền CĐT tới 0,1 m, vẫn phải ra đúng DT đất in
            pv = goc_lo(P[i]); bu = 0 if l[3] in TRU else .5; g2 = None
            if len(pv) == 4:   # tứ giác: bề ngang trung bình của hai cạnh ngắn, sâu = khoảng cách vuông góc
                e4 = np.roll(pv, -1, 0) - pv; d4 = np.hypot(*e4.T); k4 = 0 if d4[0] + d4[2] < d4[1] + d4[3] else 1
                m = (d4[k4] + d4[k4 + 2]) / 2; f4 = e4[k4] / d4[k4]; h4 = -e4[k4 + 2] / d4[k4 + 2]
                if f4 @ h4 > .97: g2 = (m + bu, dtv / m, 0)
            else:              # lô vát góc: khung chữ nhật trừ phần vát
                e5 = np.roll(pv, -1, 0) - pv; d5 = np.hypot(*e5.T); th = np.abs(e5 @ u) / d5; xien = (th > .08) & (th < .992)
                if not (xien & (d5 > 7) & ~((th > .55) & (th < .85) & (d5 < 10.5))).any(): g2 = (ngan + bu, dai, cat)
            if g2:
                n5 = lambda q, b: abs(q / b - round(q / b)) < .01
                for t in np.arange(np.ceil((g2[0] - .45) * 2) / 2, g2[0] + .46, .5):      # mặt tiền tròn nửa mét, chiều sâu suy từ đúng DT in
                    s = (l[4] + g2[2]) / t; s0 = round(s) if abs(t * round(s) - g2[2] - l[4]) <= (.9 if g2[2] else .35) else round(s * 2) / 2 if abs(t * round(s * 2) / 2 - g2[2] - l[4]) <= (.6 if g2[2] else .2) else round(s, 2) if not g2[2] and n5(s, .05) and abs(s * 20 - round(s * 20)) < 1e-6 else round(s, 1)
                    if g2[2] and not n5(s0, .5) or abs(s0 - g2[1]) > (.3 if g2[2] else .55) or (g2[2] and abs(t - g2[0]) > .2): continue
                    d = abs(t - g2[0]) + abs(s0 - g2[1]) * .5 + (0 if n5(s0, 1) else .05 if n5(s0, .5) else .12)
                    if best is None or d < best[0]: best = (d, t, s0); lech = 1
                if not best and abs(g2[0] * g2[1] - g2[2] * 1.0 - l[4]) < .05 * l[4]: best = (9, round(g2[0], 1), 0); lech = 1                     # chỉ chắc mặt tiền: ghi "MT 9,3m"
        if l[0] in DOC:
            best = (0, *[float(z.replace(',', '.')) for z in DOC[l[0]].split('x')]); lech = 0; ho = ho or [(u, du, dv), (-u, du, dv), (v, dv, du), (-v, dv, du)]
        if not best or not ho: hut.append((l[0], l[4], round(ngan, 2), round(dai, 2), round(cat, 2), len(ho))); continue
        so = lambda q: ('%.2f' % q).rstrip('0').rstrip('.').replace('.', ',')
        ten = f'{so(best[1])}x{so(best[2])}m' if best[2] else f'MT {so(best[1])}m'
        goc4 = cat > 3 and len(ho) > 1
        ho.sort(key=lambda q: (abs(q[2] - best[1]) if l[0] in DOC else -q[2] if goc4 else abs(q[2] - ngan)) - (.6 if co(a, c + q[0] * (q[1] / 2 + 9)) else 0)); n, ng, r = ho[0]
        ra.append([ten, c + n * ng / 2, n, r, l[0].rsplit('-', 1)[0], l[0], best[1], best[2], lech])
    # gộp các lô liền nhau cùng kích thước, cùng mép đường
    dung, nhom = set(), []
    for i, q in enumerate(ra):
        if i in dung: continue
        dung.add(i); g = [i]; hang = [i]
        while hang:
            j = hang.pop()
            for k, t in enumerate(ra):
                if k in dung or not (t[0] == q[0] or (t[8] and q[8] and abs(t[6] - q[6]) < .05 and abs(t[7] - ra[j][7]) < .6)) or t[2] @ ra[j][2] < .97: continue
                e = t[1] - ra[j][1]
                if np.hypot(*e) < (t[3] + ra[j][3]) / 2 + 1.6 and abs(e @ ra[j][2]) < 2.2: dung.add(k); g.append(k); hang.append(k)
        nhom.append(g)
    nh = []
    for g in nhom:
        q = np.array([ra[i][1] for i in g]); n0 = ra[g[0]][2]; t = np.array([-n0[1], n0[0]]); o = np.argsort(q @ t); dai = sum(ra[i][3] for i in g)
        m = max(1, int(round(dai / 62)))
        for k in range(m):
            f = (k + .5) / m * (len(g) - 1); a0 = o[int(np.floor(f))]; a1 = o[int(np.ceil(f))]; p = (q[a0] + q[a1]) / 2; n = ra[g[a0]][2]
            goc = np.degrees(np.arctan2(n[0], -n[1])); goc = (goc + 90) % 180 - 90
            if goc <= -89: goc += 180
            nh.append((ra[g[a0]][0], *((q[a0] if ra[g[0]][8] else p) + n * 1.75), goc))
    return nh, len(ra), hut
def loc_trung(nhan, tranh=()):
    """Mỗi đoạn dãy (các lô liền nhau, cùng đường) mỗi kích thước chỉ ghi MỘT ô (anh Hiếu yêu cầu 30/12/2026); dãy có hai mặt đường chỉ ghi một mặt;
    chiều sâu lệch dưới 0,6 m coi như cùng kích thước. Dãy dài thì nhắc lại cách khoảng 170 m. tranh: điểm (mét) không được đè (số vỉa hè CĐT in)."""
    from shapely.geometry import Polygon, Point
    from shapely.strtree import STRtree
    LL = [l for l in LO if l[0]]; Q = [Polygon(l[2]).buffer(0) for l in LL]; T = STRtree(Q); cha = list(range(len(LL)))
    def tim(i):
        while cha[i] != i: cha[i] = cha[cha[i]]; i = cha[i]
        return i
    for i, q in enumerate(Q):
        for j in T.query(q.buffer(1.8)):
            if j > i and Q[j].distance(q) < 1.8: cha[tim(j)] = tim(i)
    def sat(x, y): j = T.nearest(Point(x, y)); return int(j)
    def rong(t, g):   # bề rộng ô (m): khoảng 1,15 m mỗi chữ
        return .6 + 1.13 * len(t)
    def dung(x, y, t, g):
        c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); w = rong(t, g) / 2
        for a, b, r in [(*p[:2], p[2] if len(p) > 2 else 1.2) for p in tranh]:
            u, v = (a - x) * c + (b - y) * s, -(a - x) * s + (b - y) * c
            if abs(u) < w + r and abs(v) < 1.1 + 1.2: return True
        return False
    hang = {}
    for t, x, y, g in nhan:
        j = sat(x, y); l = LL[j]; e = np.array([x, y]) - np.array(Q[j].centroid.coords[0]); so = t.replace('MT ', '').rstrip('m').replace(',', '.').split('x'); so = [float(v) for v in so] + [0] * (2 - len(so))
        hang.setdefault((tim(j), l[0].rsplit('-', 1)[0]), []).append(dict(t=t, x=x, y=y, g=g, j=j, e=e / np.hypot(*e), r=so[0], s=so[1]))
    ra = []; giong = lambda a, b: abs(a['r'] - b['r']) < (.06 if a['s'] and b['s'] else .16 if a['s'] or b['s'] else .25) and (not a['s'] or not b['s'] or abs(a['s'] - b['s']) < .6)
    lo_hang = {}
    for i, l in enumerate(LL): lo_hang.setdefault((tim(i), l[0].rsplit('-', 1)[0]), []).append(Q[i].centroid.coords[0])
    for k0, ds in hang.items():
        C = np.array(lo_hang[k0]); e0 = np.linalg.svd(C - C.mean(0))[2][1] if len(C) > 2 else ds[0]['e']; mat = [[q for q in ds if q['e'] @ e0 >= 0], [q for q in ds if q['e'] @ e0 < 0]]
        if not mat[0]: mat.reverse()
        def loai(m):
            k = []
            for q in m:
                if not any(giong(q, z) for z in k): k.append(q)
            return len(k)
        def thoang(m):   # đường càng hẹp càng ưu tiên: mặt sau, tránh ô giá dán ở mặt trước
            return np.median([min([d for d in range(8, 60, 2) if any(Q[i].contains(Point(q['x'] + q['e'][0] * d, q['y'] + q['e'][1] * d)) for i in T.query(Point(q['x'] + q['e'][0] * d, q['y'] + q['e'][1] * d)))] or [60]) for q in m])
        if mat[1]: mat.sort(key=lambda m: (-loai(m), thoang(m)))
        nhom = []
        for k, m in enumerate(mat):
            for q in sorted(m, key=lambda q: -q['s']):
                n = next((n for n in nhom if giong(q, n[0])), None)
                if n is None: nhom.append([q]); q['mat'] = k
                elif n[0]['mat'] == k: q['mat'] = k; n.append(q)
        P = np.array([[q['x'], q['y']] for q in ds]); tam = P.mean(0); u = np.linalg.svd(P - tam)[2][0] if len(P) > 1 else np.array([1., 0])
        for n in nhom:
            f = np.array([(np.array([q['x'], q['y']]) - tam) @ u for q in n]); m = max(1, int(round(np.ptp(f) / 170))); lay = set()
            for k in range(m):
                dich = f.min() + np.ptp(f) * (k + .5) / m; lay.add(min(range(len(n)), key=lambda i: abs(f[i] - dich) + 30 * dung(n[i]['x'], n[i]['y'], n[i]['t'], n[i]['g']) + 60 * any(np.hypot(z[1] - n[i]['x'], z[2] - n[i]['y']) < (rong(z[0], 0) + rong(n[i]['t'], 0)) / 2 + .3 for z in ra)))
            cach = []   # cùng kích thước thì cách nhau ít nhất 110 m
            for i in sorted(lay, key=lambda i: f[i]):
                if not cach or f[i] - cach[-1] > 110: cach.append(f[i])
            for i in [i for i in lay if f[i] in cach]:
                q = n[i]; x, y = q['x'], q['y']
                de = lambda a: any(np.hypot(z[1] - a[0], z[2] - a[1]) < (rong(z[0], 0) + rong(q['t'], 0)) / 2 + .2 and abs((z[3] - q['g'] + 90) % 180 - 90) < 40 for z in ra)
                if de((x, y)) or dung(x, y, q['t'], q['g']):
                    b = np.array([-q['e'][1], q['e'][0]]); c = np.radians(q['g']); b = max((np.array([np.cos(c), np.sin(c)]), np.array([-np.sin(c), np.cos(c)])), key=lambda v: abs(v @ b))
                    for z in (v * s for v in np.arange(.5, 14, .5) for s in (1, -1)):
                        a = b * z + [x, y]; j = sat(*a)
                        if tim(j) == tim(q['j']) and abs((LL[j][4] or 0) - (LL[q['j']][4] or 0)) < 1 and LL[j][0].rsplit('-', 1)[0] == LL[q['j']][0].rsplit('-', 1)[0] and not de(a) and not dung(*a, q['t'], q['g']): x, y = a; break
                ra.append((q['t'], float(x), float(y), q['g']))
    return ra
class Ve:
    """Ghép đường kem + kích thước lô dưới lớp nét vẽ của CĐT. to_px: mét -> px phối cảnh để bám lòng đường."""
    def __init__(self, phoi_canh, to_px, dai_lo=None):
        self.a, self.via, self.ria, self.lo, self.tim = mat_na(nen_xam(phoi_canh), to_px)
        m = np.zeros_like(self.lo)
        for l in CT['lo']: cv2.polylines(m, [np.int32(np.array(l['p']) * S * 16)], True, 255, int(64 * S), cv2.LINE_8, 4)
        for p, w, _ in VHI['tim']: cv2.polylines(m, [np.int32(np.array(p) * S * 16)], False, 255, int(60 * S), cv2.LINE_8, 4)
        for l in LO_CU: cv2.polylines(m, [np.int32(np.array(l[2]) * S * 16)], True, 0, int(50 * S), cv2.LINE_8, 4)
        self.tron = m
        self.nhan, self.khop, self.hut = kich_thuoc(self.a, self.lo); self.nhan += [tuple(n) for n in CT['nhan']]; self.pc = phoi_canh; self.to_px = to_px; self.chu = {}
        from PIL import ImageFont; self.dai_lo = dai_lo or []
        self.f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 72); self.the = {}
    def pill(self, t):
        from PIL import Image, ImageDraw
        if t not in self.the:
            b = self.f.getbbox(t); w = b[2] - b[0] + 40; im = Image.new('RGBA', (w, 86), (*XANH, 0)); g = ImageDraw.Draw(im)
            g.rounded_rectangle((0, 0, w - 1, 85), 16, (*XANH, 255)); g.text((20 - b[0], 43 - (b[1] + b[3]) / 2), t, (255, 255, 255, 255), self.f); self.the[t] = np.array(im).astype(np.float32)
        return self.the[t]
    def tam_chu(self, t, mau, dam=0):
        from PIL import Image, ImageDraw, ImageFont
        if (t, mau) not in self.chu:
            f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % ('Bold' if dam else 'Medium'), 72); b = f.getbbox(t); im = Image.new('RGBA', (b[2] - b[0] + 8, 86), (*mau, 0)); ImageDraw.Draw(im).text((4 - b[0], 43 - (b[1] + b[3]) / 2), t, (*mau, 255), f); self.chu[t, mau] = np.array(im).astype(np.float32)
        return self.chu[t, mau]
    def dan(self, ra, p, x, y, g, cao, mx, mz, s):   # dán ảnh chữ p cao `cao` mét, tâm (x, y), xoay g độ
        ph, pw = ra.shape[:2]; u, w = (x - mx) * s, (y - mz) * s; kk = cao * s / p.shape[0]; r = np.hypot(*p.shape[:2]) / 2 * kk + 2
        if u < -r or w < -r or u > pw + r or w > ph + r: return
        while kk < .5: p = cv2.resize(p, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); kk = cao * s / p.shape[0]
        co, si = np.cos(np.radians(g)) * kk, np.sin(np.radians(g)) * kk; hw, hh = p.shape[1] / 2, p.shape[0] / 2; r = int(r) + 1
        X0, Y0, X1, Y1 = max(0, int(u) - r), max(0, int(w) - r), min(pw, int(u) + r), min(ph, int(w) + r)
        if X0 >= X1 or Y0 >= Y1: return
        o = cv2.warpAffine(p, np.float32([[co, -si, u - X0 - co * hw + si * hh], [si, co, w - Y0 - si * hw - co * hh]]), (X1 - X0, Y1 - Y0), flags=cv2.INTER_LINEAR, borderValue=(*p[0, 0, :3].tolist(), 0)); h = o[..., 3:] / 255
        ra[Y0:Y1, X0:X1] = ra[Y0:Y1, X0:X1] * (1 - h) + o[..., :3] * h
    def cat_tuong(self, ra, mx, mz, ex, ez):
        """vẽ hai cụm Cát Tường (lô, mã, DT, tên đường) và biển phân khu lên ảnh đã ghép"""
        ph, pw = ra.shape[:2]; s = pw / ex; q = lambda P: np.int32((np.array(P) - [mx, mz]) * s * 16)
        ra = ra.astype(np.float32)
        for P in BIEN_CU:
            m = np.zeros((ph, pw), np.uint8); cv2.fillPoly(m, [q(P)], 255, cv2.LINE_AA, 4)
            if not m.max(): continue
            o = np.array([self.to_px(2000, 1500), self.to_px(3000, 1500), self.to_px(2000, 2500)], float); A = np.c_[(o[1] - o[0]) / 1000, (o[2] - o[0]) / 1000]; t = o[0] - A @ [2000, 1500]
            nen = cv2.warpAffine(self.pc, np.float32(np.c_[A / s, A @ [mx, mz] + t]), (pw, ph), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)[..., ::-1].astype(np.float32)
            l = lambda k: self.lay(k, mx, mz, ex, ez, pw, ph); a, v, r = l(self.a), l(self.via), l(self.ria)
            d = np.float32(NEN) * (1 - v) + np.float32(LE) * v; d = d * (1 - r) + np.float32(VIEN) * r; nen = nen * (1 - a) + d * a; m = m[..., None] / 255.; ra = ra * (1 - m) + nen * m
        MAU = {'S': (88, 124, 206), 'Y': (254, 224, 118), 'X': (190, 226, 176)}
        for l in CT['lo']:
            P = q(l['p'])
            if P[:, 0].max() < 0 or P[:, 1].max() < 0 or P[:, 0].min() > pw * 16 or P[:, 1].min() > ph * 16: continue
            im = ra.clip(0, 255).astype(np.uint8).copy() if 0 else ra; cv2.fillPoly(im, [P], MAU[l['t']], cv2.LINE_AA, 4); cv2.polylines(im, [P], True, (96, 88, 70), max(1, int(round(.12 * s))), cv2.LINE_AA, 4)
        for l in CT['lo']:
            if not l['m']: continue
            c = np.array(l['p']); v = np.roll(c, -1, 0); k = (c[:, 0] * v[:, 1] - v[:, 0] * c[:, 1]); x, y = ((c + v) * k[:, None]).sum(0) / 3 / k.sum(); g = np.radians(l['g']); n = np.array([-np.sin(g), np.cos(g)])
            k = .95 if l['d'] else 0; self.dan(ra, self.tam_chu(l['m'], (30, 40, 190), 1), *(np.array([x, y]) - n * k), l['g'], 2., mx, mz, s)
            if l['d']: self.dan(ra, self.tam_chu(f"{l['d']:.1f}m²", (40, 36, 34)), *(np.array([x, y]) + n * k), l['g'], 1.8, mx, mz, s)
        for t, x, y, g, cao in TEN: self.dan(ra, self.tam_chu(t, DO if cao > 6 else CHU), x, y, g, cao, mx, mz, s)
        for t, x, y, g in self.nhan: self.dan(ra, self.pill(t), x, y, g, 2.2, mx, mz, s)
        for x, y, g, chu in BIEN:
            co, si = np.cos(np.radians(g)), np.sin(np.radians(g)); R = np.array([[co, -si], [si, co]])
            cv2.fillPoly(ra, [q(np.array([(-46, -15), (46, -15), (46, 15), (-46, 15)]) @ R.T + [x, y])], (221, 79, 40), cv2.LINE_AA, 4)
            self.dan(ra, self.tam_chu('Phân khu', (255, 255, 255)), *(R @ [0, -7.5] + [x, y]), g, 7, mx, mz, s); self.dan(ra, self.tam_chu(chu, (255, 255, 255), 1), *(R @ [0, 4] + [x, y]), g, 14, mx, mz, s)
        return ra.clip(0, 255).astype(np.uint8)
    def lay(self, m, mx, mz, ex, ez, pw, ph):
        M = np.float32([[pw / ex / S, 0, -mx * pw / ex], [0, ph / ez / S, -mz * ph / ez]])
        return cv2.warpAffine(m, M, (pw, ph), flags=cv2.INTER_AREA if pw / ex < S else cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255
    def ghep(self, N, A, B, mx, mz, ex, ez):
        """N ảnh thường, A nền phối cảnh đen, B nền trắng (RGB, cùng khung)"""
        ph, pw = N.shape[:2]; q = lambda m: self.lay(m, mx, mz, ex, ez, pw, ph); a = q(self.a)
        if a.max() == 0: return N
        A = A.astype(np.float32); tr = (B.astype(np.float32) - A).mean(2, keepdims=True).clip(0, 255) / 255
        kv = q(self.tron); A = A * (1 - kv); tr = tr * (1 - kv) + kv; al = 1 - tr   # quanh Văn Hiến, Cát Tường mới: bỏ nét ranh CĐT in đè lên đường   # al: độ phủ nét vẽ CĐT
        nen = np.float32(NEN) * np.ones_like(A); v = q(self.via); nen = nen * (1 - v) + np.float32(LE) * v; r = q(self.ria); nen = nen * (1 - r) + np.float32(VIEN) * r
        c = A / np.maximum(al, .02); trang = ((c.min(2) > 205) & (al[..., 0] > .04))
        k = max(3, int(9 * pw / ex) | 1); bien = ((c[..., 0] > 190) & (c[..., 1] > 60) & (c[..., 1] < 100) & (c[..., 2] < 65) & (al[..., 0] > .9)) | ((c[..., 1] > c[..., 0] + 40) & (c[..., 0] < 90) & (al[..., 0] > .9))
        bien = cv2.morphologyEx(cv2.copyMakeBorder(bien.astype(np.uint8), k, k, k, k, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, np.ones((k, k), np.uint8))[k:-k, k:-k] > 0
        trang = (trang & ~bien & (q(self.lo)[..., 0] < .5))[..., None]
        A = np.where(trang, np.float32(CHU) * al, A)
        # chữ đại lộ (nét chữ to) màu đỏ cho dễ nhìn
        dl = np.zeros((ph, pw), np.uint8)
        for q4 in self.dai_lo: cv2.fillPoly(dl, [np.int32((np.array(q4) - [mx, mz]) * [pw / ex, ph / ez])], 1)
        A = np.where(trang & (dl[..., None] > 0), np.float32(DO) * al, A)
        ra = N * (1 - a) + (A + nen * tr) * a
        s = pw / ex
        for t, x, y, g in self.nhan:   # nhãn cao 2,2 m trên vỉa hè
            u, w = (x - mx) * s, (y - mz) * s
            if not (-60 < u + 0 < pw + 60 or 1) or u < -12 * s or w < -12 * s or u > pw + 12 * s or w > ph + 12 * s: continue
            p = self.pill(t); kk = 2.2 * s / 86; n = 1
            while kk * n < .5: p = cv2.resize(p, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); n *= 2
            kk *= n; co, si = np.cos(np.radians(g)) * kk, np.sin(np.radians(g)) * kk; hw, hh = p.shape[1] / 2, p.shape[0] / 2
            r = int(np.ceil(np.hypot(hw, hh) * kk)) + 2; x0, y0 = int(u) - r, int(w) - r; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(pw, x0 + 2 * r), min(ph, y0 + 2 * r)
            if X0 >= X1 or Y0 >= Y1: continue
            M = np.float32([[co, -si, u - X0 - co * hw + si * hh], [si, co, w - Y0 - si * hw - co * hh]])
            o = cv2.warpAffine(p, M, (X1 - X0, Y1 - Y0), flags=cv2.INTER_LINEAR, borderValue=(*XANH, 0)); h = o[..., 3:] / 255
            ra[Y0:Y1, X0:X1] = ra[Y0:Y1, X0:X1] * (1 - h) + o[..., :3] * h
        return ra.clip(0, 255).astype(np.uint8)
