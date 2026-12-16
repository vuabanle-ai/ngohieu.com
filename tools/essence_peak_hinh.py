#!/usr/bin/env python3
"""Hình từng căn Lumière Essence Peak (Y2 = Peak I, Y3 = Peak II) -> du-an/Lumiere-Essence-Peak/hinh-3d.json và mb/*.webp.
Toạ độ dò trên mặt bằng tầng của chủ đầu tư (các tầng đã chồng khớp vào một khung). Đơn vị ra: mét, gốc ở giữa lô, x sang phải, z xuống dưới theo mặt bằng tổng thể (Bắc chếch 45 độ về bên trái).
Dùng: python3 tools/essence_peak_hinh.py <thư mục ảnh F_p1_*.png, F_p2_*.png, tong.png>"""
import json, os, sys
import cv2, numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union, polylabel
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'du-an/Lumiere-Essence-Peak'); G = sys.argv[1]
gop = lambda *p: max(getattr(u := unary_union([x.buffer(3, join_style=2) for x in p]).buffer(-3, join_style=2), 'geoms', [u]), key=lambda q: q.area)
guong = lambda p, x: Polygon([(x - a, b) for a, b in p.exterior.coords])
# ---------- Peak I: trục đối xứng x = 1014 ----------
A = {k: Polygon(v) for k, v in {
'05A': [(289,487),(430,525),(386,723),(196,673),(239,508),(283,520)], '03': [(430,525),(552,557),(514,723),(395,691)], '02': [(552,557),(747,609),(703,774),(570,738),(577,711),(520,696)],
'01': [(747,609),(876,644),(833,806),(703,774)], '05': [(335,256),(488,296),(478,338),(591,369),(554,518),(322,457),(331,425),(291,415)], '06': [(598,339),(780,388),(749,504),(655,478),(640,541),(554,518)],
'08A': [(780,388),(898,419),(851,599),(790,583),(807,518),(749,504)], '08': [(892,440),(1014,440),(1014,538),(900,538),(900,611),(851,599)], '12': [(1438,367),(1572,332),(1610,484),(1473,518)],
'12A': [(1572,332),(1742,286),(1783,437),(1610,484)], '18A': [(1155,645),(1360,590),(1393,722),(1336,738),(1341,766),(1198,804)], '16': [(1360,590),(1472,560),(1513,718),(1400,748)],
'15': [(1472,560),(1650,512),(1685,646),(1630,661),(1637,686),(1513,718)], '15A': [(1652,510),(1795,473),(1803,505),(1843,495),(1886,658),(1697,709)],
'21': [(816,862),(996,862),(996,1011),(937,1011),(937,1022),(902,1022),(902,1046),(816,1046)], '20': [(816,1046),(902,1046),(902,1022),(937,1022),(937,1062),(996,1062),(996,1243),(751,1243),(751,1107),(816,1107)]}.items()}
for a, b in (('08', '09'), ('08A', '10'), ('06', '11'), ('21', '18'), ('20', '19')): A[b] = guong(A[a], 2028)
A21, A20 = Polygon([(816,862),(996,862),(996,1011),(937,1011),(937,1048),(816,1048)]), Polygon([(816,1048),(937,1048),(937,1062),(996,1062),(996,1243),(751,1243),(751,1107),(816,1107)])
T1 = '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16 18A 18 19 20 21'.split()
cao = {**A, '21': A21, '20': A20, '18': guong(A21, 2028), '19': guong(A20, 2028)}
def doi(P, ten, ma): return [(c, P[k]) for k, c in zip(ten.split(), ma.split())]
tt = ' '.join(T1)
N1 = [([2], '2', doi(A, '01 02 03 05A 05 06 08A 10 11 12 12A 15A 15 16 18A 18 19 20 21', '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16 18A 18 19')),
 ([*range(3, 13)], '3', doi(A, tt, tt)), ([*range(14, 27)], '14', doi(A, tt, tt)),
 ([27], '27', doi(A, '06 08A 08 09 10 11 12 12A 15A 15 16 18A 18 19 20 21', '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16')),
 ([*range(28, 35)], '28', doi(A, tt, tt)), ([35, 37, 39, 41], '35', doi(cao, tt, tt)),
 ([36, 38, 40, 42], '36', doi(cao, tt, '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16 18A 18 - - 19')),
 ([43], '43', doi(A, ' '.join(T1[:17]), ' '.join(T1[:17])) + [('18', gop(cao['18'], cao['19'])), ('19', gop(cao['21'], cao['20']))])]
# ---------- Peak II ----------
B = {k: Polygon(v) for k, v in {
'12': [(690,481),(886,481),(886,714),(721,714),(721,598),(690,598)], '12A': [(923,481),(1120,481),(1120,598),(1089,598),(1089,714),(923,714)], '11': [(706,714),(886,714),(886,853),(706,853)], '15A': [(923,714),(1104,714),(1104,853),(923,853)],
'10': [(595,930),(720,898),(767,1071),(640,1105)], '09': [(379,956),(586,900),(640,1105),(589,1119),(573,1058),(417,1098)], '08': [(183,1009),(379,956),(434,1160),(279,1203),(271,1171),(230,1182)],
'08A': [(250,1250),(462,1194),(507,1366),(450,1381),(458,1410),(265,1462),(220,1292),(260,1281)], '06': [(462,1194),(664,1141),(711,1312),(507,1366)],
'05': [(664,1141),(757,1114),(795,1103),(850,1103),(850,1176),(904,1176),(904,1305),(846,1305),(788,1314),(782,1293),(711,1312)], '05A': [(904,1176),(960,1176),(960,1103),(1015,1103),(1163,1142),(1120,1317),(1029,1293),(1024,1314),(972,1305),(904,1305)],
'01': [(1087,898),(1443,992),(1412,1094),(1260,1049),(1242,1125),(1039,1071)], '02': [(1443,992),(1519,1012),(1526,993),(1617,1016),(1628,978),(1765,1014),(1740,1122),(1766,1129),(1737,1244),(1704,1248),(1394,1166)],
'03': [(1163,1142),(1235,1162),(1218,1226),(1329,1254),(1342,1190),(1615,1263),(1644,1284),(1617,1391),(1584,1385),(1555,1497),(1415,1460),(1430,1400),(1120,1317)],
'a01': [(1087,898),(1347,966),(1320,1067),(1260,1049),(1242,1125),(1039,1071)], 'a02': [(1347,966),(1522,1012),(1480,1187),(1392,1165),(1417,1090),(1320,1067)],
'a03': [(1522,1012),(1526,993),(1617,1016),(1628,978),(1765,1014),(1740,1122),(1766,1129),(1737,1244),(1704,1248),(1480,1187)], 'a05': [(1163,1142),(1235,1162),(1212,1228),(1329,1258),(1342,1190),(1382,1202),(1340,1377),(1120,1317)],
'a05A': [(1382,1202),(1615,1263),(1644,1284),(1617,1391),(1584,1385),(1555,1497),(1415,1460),(1430,1400),(1340,1377)]}.items()}
t2 = '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A'
N2 = [([2], '2', doi(B, 'a01 a02 a03 a05A a05 05A 05 06 08A 08 09 10 12 12A 15A', '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15')),
 ([*range(3, 13)], '3', doi(B, 'a01 a02 a03 a05A a05 05A 05 06 08A 08 09 10 11 12 12A 15A', '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16')), ([*range(14, 27)], '14', doi(B, t2, t2)),
 ([27], '27', doi(B, '01 02 03 05A 05 06 08A 12A 15A', '01 02 03 05A 05 06 08A 08 09')), ([*range(28, 35)], '28', doi(B, t2, t2)), ([35, 37, 39, 41], '35', doi(B, t2, t2)),
 ([36, 38, 40, 42], '36', doi(B, t2, '01 - - 02 03 05A 05 06 08A 08 09 10 11 12'))]
KM, KT = 20.9, .505          # điểm ảnh / mét trên mặt bằng tầng; tỷ lệ mặt bằng tổng thể / mặt bằng tầng
TONG = {'Y2': (1014, 750, 1103, 800), 'Y3': (975, 989, 2296, 790)}   # (x, y) tâm tòa trên mặt bằng tầng -> trên mặt bằng tổng thể
GOC = (1700, 690); VUNG = (0, 100, 3426, 1290)      # gốc toạ độ và vùng dùng của mặt bằng tổng thể
kt = KM * KT
def main():
    q = json.load(open(os.path.join(D, 'quy-hang.json'), encoding='utf-8')); os.makedirs(os.path.join(D, 'mb'), exist_ok=True)
    tim = {t: {(f, c[0]): c for n in q['tang'][t] for f in n['t'] for c in n['c']} for t in q['tang']}
    ra = {'kt': round(kt, 4), 'nen': [round((VUNG[0] - GOC[0]) / kt, 2), round((VUNG[1] - GOC[1]) / kt, 2), round((VUNG[2] - GOC[0]) / kt, 2), round((VUNG[3] - GOC[1]) / kt, 2)], 'km': KM, 'toa': {}}
    for t, NH, f0 in (('Y2', N1, 'p1'), ('Y3', N2, 'p2')):
        ax, ay, bx, by = TONG[t]; m = lambda x, y: [round((x - ax) / KM + (bx - GOC[0]) / kt, 2), round((y - ay) / KM + (by - GOC[1]) / kt, 2)]
        het = unary_union([p for _, _, o in NH for _, p in o]); bao = Polygon(unary_union([het]).buffer(60, join_style=2).buffer(-60, join_style=2).buffer(3, join_style=2).exterior).simplify(2)
        x0, y0, x1, y1 = [int(v) for v in (bao.bounds[0] - 6, bao.bounds[1] - 6, bao.bounds[2] + 6, bao.bounds[3] + 6)]
        nhom = []
        for fs, mb, o in NH:
            im = cv2.imread(os.path.join(G, f'F_{f0}_{mb}.png'))[y0:y1, x0:x1]; mk = np.zeros(im.shape[:2], np.uint8)
            cv2.fillPoly(mk, [np.array([(x - x0, y - y0) for x, y in bao.exterior.coords], np.int32)], 255, cv2.LINE_AA)
            cv2.imwrite(os.path.join(D, 'mb', f'{f0}-{mb}.webp'), np.dstack([im, mk]), [cv2.IMWRITE_WEBP_QUALITY, 88])
            ds = []
            for c, p in o:
                z = polylabel(p, 2); ds.append({'c': c, 'p': [m(x, y) for x, y in list(p.exterior.coords)[:-1]], 'x': m(z.x, z.y)})
                if c != '-' and (fs[0], c) not in tim[t]: print('!! thiếu trong bảng hàng', t, fs, c)
                elif c != '-':
                    k = p.area / KM ** 2 / tim[t][fs[0], c][2]
                    if not .9 < k < 1.1: print('  lệch diện tích', t, fs[0], c, round(k, 2))
            thua = {c for f, c in tim[t] if f == fs[0]} - {c for c, _ in o}
            if thua: print('!! bảng hàng có mà hình không có', t, fs, thua)
            nhom.append({'t': fs, 'mb': f'{f0}-{mb}', 'o': ds})
        ra['toa'][t] = {'bao': [m(x, y) for x, y in list(bao.exterior.coords)[:-1]], 'khung': [m(x0, y0), m(x1, y0), m(x1, y1), m(x0, y1)], 'nhom': nhom}
        ks = sorted(p.area / tim[t][fs[0], c][2] for fs, _, o in NH for c, p in o if c != '-' and (fs[0], c) in tim[t]); print(t, 'điểm ảnh/m giữa', round(ks[len(ks) // 2] ** .5, 2), 'bao', len(bao.exterior.coords))
    json.dump(ra, open(os.path.join(D, 'hinh-3d.json'), 'w'), separators=(',', ':'))
    a = cv2.imread(os.path.join(G, 'tong.png')); o = a[135:345, 3040:3320]; mk = (o.min(2) > 150).astype(np.uint8) * 255; mk = cv2.dilate(mk, np.ones((9, 9), np.uint8)); a[135:345, 3040:3320] = cv2.inpaint(o, mk, 7, cv2.INPAINT_TELEA)      # bỏ logo đại lý trên mặt đường
    x0, y0, x1, y1 = VUNG; cv2.imwrite(os.path.join(D, 'nen.webp'), a[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 86])
if __name__ == '__main__': main()
