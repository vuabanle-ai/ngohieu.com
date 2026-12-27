"""Đường màu kem và kích thước lô (mặt tiền x sâu) cho mặt bằng King Park (anh Hiếu yêu cầu 27/12/2026). tools/king_park_net.py gọi.

Đường: vùng giữa các dãy lô (khép kín 25 m) + tim đường chính `TIM` dò tay, tự bám lòng đường trên phối cảnh CĐT.
Kích thước: đo trên viền lô vector của CĐT, CHỈ ghi khi mặt tiền x sâu (trừ phần vát góc) ra đúng diện tích đất CĐT in; không khớp thì bỏ trống.
"""
import json, os, numpy as np, cv2
DA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'du-an', 'Vinhomes-King-Park')
D = json.load(open(os.path.join(DA, 'lots-king-park.json'))); W, H = D['meta']['w'], D['meta']['h']; LO = D['lots']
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
]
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
 [(575,694),(674,668),(684,712),(586,738)], [(870,1310),(969,1310),(969,1356),(870,1356)], [(1177,1310),(1304,1310),(1304,1355),(1177,1355)],
 [(1431,788),(1540,866),(1516,908),(1405,838)], [(1885,1268),(1976,1210),(1998,1250),(1907,1312)]]
_RM = {}
def ranh(mx, mz, ex, ez, pw, ph):
    if not _RM:
        k = 2.; a = np.zeros((int(H * k), int(W * k)), np.uint8); f = W / 2250 * k
        for i, p in enumerate(RANH): cv2.fillPoly(a, [np.int32(np.array(p) * f * 16)], 255, cv2.LINE_8, 4)
        _RM['a'] = cv2.GaussianBlur(cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))), (0, 0), 3); _RM['k'] = k
    k = _RM['k']; M = np.float32([[pw / ex / k, 0, -mx * pw / ex], [0, ph / ez / k, -mz * ph / ez]])
    return cv2.warpAffine(_RM['a'], M, (pw, ph), flags=cv2.INTER_AREA if pw / ex < k else cv2.INTER_LINEAR)
def goc_lo(p):
    """bỏ điểm thừa nằm trên cạnh thẳng"""
    q = [p[i] for i in range(len(p)) if np.hypot(*(p[i] - p[i - 1])) > .25]
    while True:
        n = len(q); k = [i for i in range(n) if n > 4 and abs(cheo(q[i] - q[i - 1], q[(i + 1) % n] - q[i])) < .07 * np.hypot(*(q[i] - q[i - 1])) * np.hypot(*(q[(i + 1) % n] - q[i]))]
        if not k: return np.array(q)
        q.pop(k[0])
def kich_thuoc(a, lo):
    """[(chữ, x, y, góc độ)], số lô khớp, danh sách không khớp"""
    TRU = {'TD', 'HT'}; P = [np.array(l[2]) for l in LO]; tam = np.array([p.mean(0) for p in P]); ra, hut = [], []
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
        if not best or not ho: hut.append((l[0], l[4], round(ngan, 2), round(dai, 2), round(cat, 2), len(ho))); continue
        so = lambda q: ('%.2f' % q).rstrip('0').rstrip('.').replace('.', ',')
        ten = f'{so(best[1])}x{so(best[2])}m' if best[2] else f'MT {so(best[1])}m'
        goc4 = cat > 3 and len(ho) > 1
        ho.sort(key=lambda q: (-q[2] if goc4 else abs(q[2] - ngan)) - (.6 if co(a, c + q[0] * (q[1] / 2 + 9)) else 0)); n, ng, r = ho[0]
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
class Ve:
    """Ghép đường kem + kích thước lô dưới lớp nét vẽ của CĐT. to_px: mét -> px phối cảnh để bám lòng đường."""
    def __init__(self, phoi_canh, to_px, dai_lo=None):
        self.a, self.via, self.ria, self.lo, self.tim = mat_na(nen_xam(phoi_canh), to_px)
        self.nhan, self.khop, self.hut = kich_thuoc(self.a, self.lo)
        from PIL import ImageFont; self.dai_lo = dai_lo or []
        self.f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 72); self.the = {}
    def pill(self, t):
        from PIL import Image, ImageDraw
        if t not in self.the:
            b = self.f.getbbox(t); w = b[2] - b[0] + 40; im = Image.new('RGBA', (w, 86), (*XANH, 0)); g = ImageDraw.Draw(im)
            g.rounded_rectangle((0, 0, w - 1, 85), 16, (*XANH, 255)); g.text((20 - b[0], 43 - (b[1] + b[3]) / 2), t, (255, 255, 255, 255), self.f); self.the[t] = np.array(im).astype(np.float32)
        return self.the[t]
    def lay(self, m, mx, mz, ex, ez, pw, ph):
        M = np.float32([[pw / ex / S, 0, -mx * pw / ex], [0, ph / ez / S, -mz * ph / ez]])
        return cv2.warpAffine(m, M, (pw, ph), flags=cv2.INTER_AREA if pw / ex < S else cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255
    def ghep(self, N, A, B, mx, mz, ex, ez):
        """N ảnh thường, A nền phối cảnh đen, B nền trắng (RGB, cùng khung)"""
        ph, pw = N.shape[:2]; q = lambda m: self.lay(m, mx, mz, ex, ez, pw, ph); a = q(self.a)
        if a.max() == 0: return N
        A = A.astype(np.float32); tr = (B.astype(np.float32) - A).mean(2, keepdims=True).clip(0, 255) / 255; al = 1 - tr   # al: độ phủ nét vẽ CĐT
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
