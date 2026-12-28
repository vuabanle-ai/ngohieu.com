"""Eco Retreat (Bến Lức): dựng dữ liệu sa bàn phân khu Rừng Hồng.
python3 tools/eco-retreat/dung.py <tmb.png> <ve-tinh.jpg>   (hai ảnh chỉ cần khi dựng lại nền; bỏ trống thì chỉ dựng dữ liệu lô)
Mã căn, diện tích chép đúng số in trên tổng mặt bằng Rừng Hồng của chủ đầu tư (bản 26/10/2026), KHÔNG làm tròn.
Toạ độ hàng lô: đơn vị u, ảnh tổng mặt bằng 2047 × 2031 px hiện ở cỡ 1000 × 992, gốc trái trên, x cộng 460.
Phép đặt lên ảnh vệ tinh Esri (SIM): khớp quảng trường Sự Kiện, cầu trên hồ Thiên Nga, quảng trường Sáng Tạo, Đại lộ Hồ Thiên Nga, đường ranh phía đông.
"""
import json, os, sys, math
import numpy as np
G = os.path.dirname(os.path.abspath(__file__)); RA = os.path.join(G, '..', '..', 'du-an', 'Eco-Retreat-Long-An')
R = 6378137; S = 1527 / 1920
# cặp điểm: (ảnh mặt bằng) -> (ảnh vệ tinh khung bbox 11855800,1194000,11856900,1195100, 990 px, lề trái 465)
T = np.array([(450,55),(812,150),(655,225),(964,282),(395,122),(712,282)], float) / S
P = np.array([(620,375),(655,148),(705,232),(722,38),(655,405),(736.4,188.9)], float) / S
T = np.vstack([T, np.array([(712,588),(555,588),(966,587)]) / S]); P = np.vstack([P, [(1177.5,227.5),(1191.5,345),(1150,37.5)]])
A, B = [], []
for (x, y), (u, v) in zip(T, P): A += [[x, -y, 1, 0], [y, x, 0, 1]]; B += [u, v]
SIM = np.linalg.lstsq(np.array(A), np.array(B), rcond=None)[0]; a, b, c, d = SIM
KE = 1100 / 990; merc = lambda p: (11855800 + (a*p[0] - b*p[1] + c - 465) * KE, 1195100 - (b*p[0] + a*p[1] + d - 1) * KE)
TAM = [round(v, 1) for v in merc((925, 560))]; LAT = math.degrees(2 * math.atan(math.exp(TAM[1] / R)) - math.pi / 2); KM = 1 / math.cos(math.radians(LAT))
met = lambda p: ((merc(p)[0] - TAM[0]) / KM, (TAM[1] - merc(p)[1]) / KM)
MU = math.hypot(a, b) * KE / KM     # mét mỗi u

def hang(s): return [(x.split(':')[0], x.split(':')[1]) for x in s.split()]
def ds(tt, ma, dt): return [(f'{tt}-{m}', t) for m, t in zip(ma.split(), dt.split())]
# (dòng, gốc mặt tiền trái, mặt tiền phải, véc tơ từ mặt tiền vào sau, sâu m, vát góc trước đầu/cuối, vát sau đầu/cuối, đường, lô)
H = []
def ngang(l, x0, x1, tr, sau, sm, v, duong, lo): H.append((l, (x0, tr), (x1, tr), (0, sau - tr), sm, v, duong, lo))
def doc(l, y0, y1, tr, sau, sm, v, duong, lo): H.append((l, (tr, y0), (tr, y1), (sau - tr, 0), sm, v, duong, lo))
HTN, HTN3, HTN5, HH1, HH2, HH3, HH6, QTR, QT1, QT2 = 'Đại lộ Hồ Thiên Nga', 'Hồ Thiên Nga 3', 'Hồ Thiên Nga 5', 'Hoa Hồng 1', 'Hoa Hồng 2', 'Hoa Hồng 3', 'Hoa Hồng 6', 'Đại lộ Quảng Trường', 'Quảng Trường 1', 'Quảng Trường 2'
ngang('tt', 905.5, 972.3, 377, 404.3, 20, '1000', HTN, ds('TN', '40 42 46A 46 48 50', '179,4 144,0 144,0 144,0 144,0 192,0'))
ngang('tt', 978.5, 1045.5, 377, 404.3, 20, '0100', HTN, ds('TN', '52 54 56 58 60 62', '192,0 144,0 144,0 144,0 144,0 179,6'))
ngang('tt', 1065.5, 1132.8, 375.5, 403, 20, '1000', HTN, ds('TN', '64 66 68 70 72 76A', '179,4 144,0 144,0 144,0 144,0 192,0'))
ngang('tt', 1136.3, 1203.5, 375.5, 403, 20, '0100', HTN, ds('TN', '76 80A 80 82 84 86', '192,0 144,0 144,0 144,0 144,0 179,6'))
ngang('tt', 1223.3, 1269, 375.5, 402.5, 20, '1000', HTN, ds('TN', '88 90 92 94', '170,8 144,0 144,0 184,0'))
ngang('tt', 1275.8, 1322, 375.5, 402.5, 20, '0000', HTN, ds('TN', '96 98 100 102', '184,0 144,0 144,0 184,0'))
ngang('tt', 905.5, 972.3, 432.3, 407, 18, '1000', HTN3, ds('TN3', '01 03 05 09A 09 11', '164,8 129,6 129,6 129,6 129,6 172,8'))
ngang('tt', 978.5, 1045.5, 432.3, 407, 18, '0100', HTN3, ds('TN3', '15A 15 19A 19 21 23', '172,8 129,6 129,6 129,6 129,6 164,9'))
ngang('tt', 1065.5, 1132.8, 431.3, 406.3, 18, '1000', HTN3, ds('TN3', '25 27 29 31 33 35', '164,8 129,6 129,6 129,6 129,6 172,8'))
ngang('tt', 1136.3, 1203.5, 431.3, 406.3, 18, '0100', HTN3, ds('TN3', '37 39 41 43 45 47', '172,8 129,6 129,6 129,6 129,6 164,9'))
ngang('tt', 1223.3, 1269, 430, 405.8, 18, '1000', HTN3, ds('TN3', '51A 51 55A 55', '157,0 129,6 129,6 165,6'))
ngang('tt', 1275.8, 1322, 430, 405.8, 18, '0000', HTN3, ds('TN3', '57 59 61 63', '165,6 129,6 129,6 165,6'))
doc('tt', 375, 430, 1355.5, 1327, 20, '1100', HTN5, ds('TN5', '02 06A 06 08 10', '171,5 144,0 144,0 144,0 171,5'))
doc('tt', 455.5, 511.3, 1355.5, 1327, 20, '0000', HTN5, ds('TN5', '12 16A 16 18 20', '180,0 144,0 144,0 144,0 180,0'))
doc('tt', 518, 583, 1355.5, 1327.3, 20, '0100', HTN5, ds('TN5', '22 24 26 28 30 32', '180,0 144,0 144,0 144,0 144,0 167,5'))
doc('tt', 376, 443.8, 883.8, 855.5, 20, '1000', HH2, ds('HH2', '02 06A 06 08 10 12', '175,20 144,0 144,0 144,0 144,0 180,0'))
doc('tt', 453.8, 519.3, 883.8, 855.5, 20, '0000', HH2, ds('HH2', '16A 16 18 20 22 24', '180,0 144,0 144,0 144,0 144,0 180,0'))
doc('tt', 460, 535.5, 905.3, 934, 20, '0000', HH2, ds('HH2', '01 03 05 09A 09 11 15A', '180,0 144,0 144,0 144,0 144,0 144,0 180,0'))
H.append(('tt', (784.4-22.5, 358-16.6), (744.2-22.5, 414-16.6), (22.5, 16.6), 20, '1000', HH6, ds('HH6', '01 03 05 09A 09 11', '183,1 144,0 144,0 144,0 144,0 180,0')))
H.append(('tt', (740.1-22.5, 420.4-16.6), (700.2-22.5, 473.2-16.6), (22.5, 16.6), 20, '0000', HH6, ds('HH6', '15A 15 19A 19 21 23', '180,0 144,0 144,0 144,0 144,0 180,0')))
H.append(('tt', (655-17.5, 492.5+22.5), (703-17.5, 523.8+22.5), (17.5, -22.5), 20, '1000', QTR, ds('QT', '73 75 79A 79 81', '167,5 144,0 144,0 144,0 180,1')))
ngang('tt', 814.5, 880.8, 586.3, 560.8, 20, '0100', QTR, ds('QT', '83 85 87 89 91 93', '180,1 144,0 144,0 144,0 144,0 167,5'))
ngang('tt', 906, 934.7, 585.8, 561.5, 20, '1000', QTR, ds('QT', '95 97', '207,5 180,0'))
ngang('tt', 946.8, 1031, 585.6, 561.5, 20, '0000', QTR, ds('QT', '99 101 103 105 109A 109 111 115A', '172,0 144,0 144,0 144,0 144,0 144,0 144,0 164,0'))
ngang('tt', 1060, 1116.3, 585.6, 561, 20, '0000', QTR, ds('QT', '115 119A 119 121 123', '181,0 144,0 144,0 144,0 181,0'))
ngang('tt', 1142.5, 1209.3, 585, 560, 20, '0000', QTR, ds('QT', '125 127 129 131 133 135', '172,0 144,0 144,0 144,0 144,0 172,0'))
ngang('tt', 1229.3, 1314.5, 584.5, 559.5, 20, '0000', QTR, ds('QT', '137 139 141 143 145 147 151A 151', '164,0 144,0 144,0 144,0 144,0 144,0 144,0 172,0'))
ngang('dl', 905.5, 959, 643.3, 670.8, 20, '1100', QTR, ds('QT', '116A 116 118 120', '223,5 144,0 144,0 223,5'))
ngang('dl', 977.8, 1045.8, 642.7, 670.3, 20, '1111', QTR, ds('QT', '122 124 126 128 130 132', '179,5 144,0 144,0 144,0 144,0 183,5'))
ngang('dl', 1065.3, 1133, 642.5, 670, 20, '1010', QTR, ds('QT', '134 136 138 140 142 146A', '183,5 144,0 144,0 144,0 144,0 180,0'))
ngang('dl', 1138, 1205.5, 641.8, 668.5, 20, '0101', QTR, ds('QT', '146 148 150 152 154 156', '180,0 144,0 144,0 144,0 144,0 183,5'))
ngang('dl', 1225, 1294, 641.8, 668.5, 20, '1010', QTR, ds('QT', '158 160 162 164 166 168', '203,5 144,0 144,0 144,0 144,0 180,0'))
ngang('dl', 1299.5, 1368, 641.8, 668.5, 20, '0101', QTR, ds('QT', '170 172 176A 176 180A 180', '180,0 144,0 144,0 144,0 144,0 203,5'))
bp = lambda t, k: ' '.join([t[0]] + [t[1]] * 4 + [t[2]] if k == 1 else [t[2]] + [t[1]] * 4 + [t[0]])
A1, A2 = ('155,2', '122,4', '163,2'), ('157,6', '124,2', '165,6')
ngang('bp', 511.3, 595.3, 692.5, 711.8, 13.5, '1000', HH1, ds('HH1', '42 46A 46 48 50 52', bp(A1, 1)))
ngang('bp', 601, 685.5, 692.5, 711.8, 13.5, '0100', HH1, ds('HH1', '54 56 58 60 62 64', bp(A1, 2)))
ngang('bp', 511.3, 595.3, 730.5, 711.8, 13.5, '1000', HH3, ds('HH3', '25 27 29 31 33 35', bp(A1, 1)))
ngang('bp', 601, 685.5, 730.5, 711.8, 13.5, '0100', HH3, ds('HH3', '37 39 41 43 45 47', bp(A1, 2)))
ngang('bp', 705.8, 790, 691.3, 710.3, 13.5, '1000', HH1, ds('HH1', '66 68 70 72 76A 76', bp(A2, 1)))
ngang('bp', 799.5, 883.3, 691.3, 710.3, 13.5, '0100', HH1, ds('HH1', '80A 80 82 84 86 88', bp(A2, 2)))
ngang('bp', 705.8, 790, 729.3, 710.3, 13.5, '1000', HH3, ds('HH3', '51A 51 55A 55 57 59', bp(A2, 1)))
ngang('bp', 799.5, 883.3, 729.3, 710.3, 13.5, '0100', HH3, ds('HH3', '61 63 65 67 69 71', bp(A2, 2)))
ngang('v', 975.8, 1044.5, 690, 710.3, 14.5, '1100', QT1, ds('QT1', '02 06A 06 08 10 12 16A', '134,5 90,0 90,0 90,0 90,0 90,0 134,5'))
ngang('v', 975.8, 1044.5, 729, 710.3, 13.5, '1100', QT2, ds('QT2', '01 03 05 09A 09 11 15A', '121,4 81,7 81,7 81,7 81,7 81,7 121,4'))
ngang('v', 1065.8, 1132.3, 689.3, 709.3, 14.5, '1000', QT1, ds('QT1', '16 18 20 22 24 26 28', '100,8 87,0 87,0 87,0 87,0 87,0 108,8'))
ngang('v', 1132.8, 1204.3, 687.5, 708.3, 14.5, '0100', QT1, ds('QT1', '30 32 34 36 38 40 42 46A', '108,8 87,0 87,0 87,0 87,0 87,0 87,0 100,8'))
ngang('v', 1132.8, 1204.3, 728.3, 708.3, 14.5, '0100', QT2, ds('QT2', '15 19A 19 21 23 25 27 29', '108,8 87,0 87,0 87,0 87,0 87,0 87,0 100,8'))
ngang('v', 1225.8, 1297.5, 687, 707.5, 13.5, '1000', QT1, ds('QT1', '46 48 50 52 54 56 58 60', '100,0 81,0 81,0 81,0 81,0 81,0 81,0 101,3'))
ngang('v', 1302.5, 1367.5, 687, 707.5, 13.5, '0100', QT1, ds('QT1', '62 64 66 68 70 72 76A', '101,3 81,0 81,0 81,0 81,0 81,0 113,5'))
# biệt thự quảng trường: đường cong, đo từng vách ngăn lô (trước, sau)
q = lambda ox, oy, p: [((ox + x0/4, oy + y0/4), (ox + x1/4, oy + y1/4)) for x0, y0, x1, y1 in p]
CONG = [(q(580, 555, [(62,35,12,112),(137,80,90,163),(188,110,138,196),(235,138,187,226),(283,168,236,255),(332,190,287,283),(382,212,338,308),(430,232,390,330),(505,262,482,370)]),
         ds('QT', '76 80A 80 82 84 86 88 90', '314,9 197,0 197,0 197,0 197,0 197,0 197,0 320,6'), 'd......d', '1100'),
        (q(710, 620, [(68,38,33,132),(137,50,113,160),(188,62,169,174),(242,73,225,186),(295,82,281,195),(350,90,338,203),(415,93,412,207),(469,97,467,210),(524,98,523,212),(577,98,577,212),(630,97,630,208),(710,97,710,208)]),
         ds('QT', '92 94 96 98 100 102 106A 106 108 110 112', '277,0 197,0 197,0 197,0 197,0 248,9 197,0 194,4 190,0 190,0 255,5'), 'd....d....d', '1100')]

so = lambda t: float(t.replace(',', '.')); VAT = 4.0
def quay(p0, p1): return math.hypot(p1[0]-p0[0], p1[1]-p0[1])
def tron(p): return [round(p[0], 2), round(p[1], 2)]
def lerp(p, r, k): return (p[0]+(r[0]-p[0])*k, p[1]+(r[1]-p[1])*k)
lo, HANG = [], []
def them(l, ma, dt, F0, F1, S1, S0, vat, duong, goc, sm, w):
    """F0,F1 mặt tiền; S1,S0 phía sau (đơn vị u)"""
    f0, f1, s1, s0 = map(met, (F0, F1, S1, S0)); bx = quay(f0, f1); by = quay(f0, s0); k = VAT / bx; kd = VAT / by; p = []
    p += [lerp(f0, s0, kd), lerp(f0, f1, k)] if vat[0] == '1' else [f0]
    p += [lerp(f1, f0, k), lerp(f1, s1, kd)] if vat[1] == '1' else [f1]
    p += [lerp(s1, f1, kd), lerp(s1, s0, k)] if vat[3] == '1' else [s1]
    p += [lerp(s0, s1, k), lerp(s0, f0, kd)] if vat[2] == '1' else [s0]
    # nền nhà: lùi trước, lùi sau, hở hông theo dòng nhà
    tr, sa, h0, h1 = {'tt': (3, 2, 0, 0), 'dl': (3, 2.5, 0, 0), 'v': (2.6, 1.2, 0, 0), 'bp': (2, 0, 0, 0), 'sl': (3, 3, 0, 0), 'dn': (3, 3, 2.6, 2.6)}[l]
    if goc in ('dau', 'cuoi') and l in ('tt', 'dl', 'v'):       # căn góc, căn xẻ khe: hở hông phía ngoài
        if goc == 'dau': h0 = 1.6 if w > 8 else .8
        else: h1 = 1.6 if w > 8 else .8
    if l == 'bp': h0, h1 = (1.5, 0) if goc == 'trai' else (0, 1.5)
    if l == 'sl': h0, h1 = (1.8, 0) if goc == 'trai' else (0, 1.8)
    def d(u, v): return tron(lerp(lerp(f0, f1, u), lerp(s0, s1, u), v))
    u0, u1, v0, v1 = h0/bx, 1-h1/bx, tr/by, 1-sa/by
    n = [d(u0, v0), d(u1, v0), d(u1, v1), d(u0, v1)]
    c = [sum(x[0] for x in p)/len(p), sum(x[1] for x in p)/len(p)]
    # hướng mặt tiền theo ảnh vệ tinh (bắc = -z)
    hx, hz = (f0[0]+f1[0]-s0[0]-s1[0]), (f0[1]+f1[1]-s0[1]-s1[1]); g = math.degrees(math.atan2(hx, -hz)) % 360
    huong = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'][int((g + 22.5) // 45) % 8]
    # viền lô trên ảnh mặt bằng (đơn vị u)
    uf0, uf1, us1, us0 = F0, F1, S1, S0; ku, kv = VAT/bx, VAT/by; P2 = []
    P2 += [lerp(uf0, us0, kv), lerp(uf0, uf1, ku)] if vat[0] == '1' else [uf0]
    P2 += [lerp(uf1, uf0, ku), lerp(uf1, us1, kv)] if vat[1] == '1' else [uf1]
    P2 += [lerp(us1, uf1, kv), lerp(us1, us0, ku)] if vat[3] == '1' else [us1]
    P2 += [lerp(us0, us1, ku), lerp(us0, uf0, kv)] if vat[2] == '1' else [us0]
    lo.append(dict(m=ma, l=l, d=dt, h=huong, r=duong, p=[tron(x) for x in p], n=n, c=tron(c), u=[tron((x-460, y)) for x, y in P2]))
for l, f0, f1, v, sm, vt, duong, L in H:
    w = [(so(t) + VAT*VAT/2 * ((vt[0] == '1') + (vt[2] == '1') if i == 0 else (vt[1] == '1') + (vt[3] == '1') if i == len(L)-1 else 0)) / sm for i, (_, t) in enumerate(L)]
    tong = sum(w); do = quay(met(f0), met(f1)); print(f'{L[0][0]:>8} → {L[-1][0]:<8} rộng tính {tong:5.1f} m, đo {do:5.1f} m, sâu đo {quay(met(f0), met((f0[0]+v[0], f0[1]+v[1]))):4.1f}/{sm}')
    k = 0
    for i, (ma, t) in enumerate(L):
        e, g = k/tong, (k+w[i])/tong; k += w[i]
        F0, F1 = lerp(f0, f1, e), lerp(f0, f1, g); ad = lambda p: (p[0]+v[0], p[1]+v[1])
        va = (vt[0] if i == 0 else '0') + (vt[1] if i == len(L)-1 else '0') + (vt[2] if i == 0 else '0') + (vt[3] if i == len(L)-1 else '0')
        goc = ('trai' if i % 2 == 0 else 'phai') if l == 'bp' else 'dau' if i == 0 else 'cuoi' if i == len(L)-1 else ''
        them(l, ma, t, F0, F1, ad(F1), ad(F0), va, duong, goc, sm, w[i])
    HANG.append([tron(met(f0)), tron(met(f1)), l])
for V, L, kieu, vt in CONG:
    dem = 0
    for i, (ma, t) in enumerate(L):
        (F0, S0), (F1, S1) = V[i], V[i+1]; don = kieu[i] == 'd'; va = (vt[0] if i == 0 else '0') + (vt[1] if i == len(L)-1 else '0') + '00'
        if don: them('dn', ma, t, F0, F1, S1, S0, va, QTR, '', 20, 12)
        else: them('sl', ma, t, F0, F1, S1, S0, va, QTR, 'trai' if dem % 2 == 0 else 'phai', 20, 9.5); dem += 1
    for i in range(len(L)): HANG.append([tron(met(V[i][0])), tron(met(V[i+1][0])), 'sl'])
from collections import Counter
dem = Counter(x['l'] for x in lo); print(dem, len(lo), 'trùng mã:', [m for m, n in Counter(x['m'] for x in lo).items() if n > 1]); assert dem == dict(tt=151, dl=34, v=52, bp=48, sl=14, dn=5) and len(lo) == 304
s2 = lambda x, y: (x/S, y/S); mm = lambda *p: [tron(met(s2(*x))) for x in p]
tdc = lambda x0, x1, y0, y1: [tron(met(p)) for p in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
# tháp: 4 tòa Forest Onsen và 2 tòa phía nam (khối minh họa, 41 tầng theo quy hoạch tầng cao tối đa)
def thap(x, y, w, g):
    o = []
    for i, j in ((-1,-1),(1,-1),(1,1),(-1,1)):
        X, Y = i*w/2, j*w/2; r = math.radians(g); o.append((x + X*math.cos(r) - Y*math.sin(r), y + X*math.sin(r) + Y*math.cos(r)))
    return mm(*o)
DUONG = [('Đại lộ Hồ Thiên Nga', (840,281), 0), ('Đại lộ Hồ Thiên Nga', (500,180), 33), ('Hồ Thiên Nga 3', (905,351), 0), ('Hồ Thiên Nga 5', (1093,370), 90), ('Đại lộ Mùa Thu', (1093,170), 88), ('Hoa Hồng 2', (712,378), 90), ('Hoa Hồng 6', (535,352), -53), ('Đại lộ Quảng Trường', (935,487), 0), ('Đại lộ Quảng Trường', (585,472), 17), ('Hoa Hồng 1', (482,542), 0), ('Hoa Hồng 1', (632,542), 0), ('Hoa Hồng 3', (560,587), 0), ('Quảng Trường 1', (905,540), 0), ('Quảng Trường 2', (905,587), 0)]
gsim = math.degrees(math.atan2(b, a))
K = dict(tam=TAM, lat=round(LAT, 5), xoay=round(gsim, 3), lo=[{k: x[k] for k in 'm l p n c'.split()} for x in lo], hang=HANG,
  tdc=[tdc(1065.8, 1132.3, 710, 729), tdc(1225.8, 1297.5, 708, 727), tdc(1302.5, 1367.5, 708, 727)],
  thap=[dict(t=t, p=thap(*v), n=41, k=k) for t, v, k in (('Forest Onsen', (787,402,40,24), 'fo'), ('Forest Onsen', (865,402,38,14), 'fo'), ('Forest Onsen', (940,401,38,-17), 'fo'), ('Forest Onsen', (1019,401,39,-24), 'fo'), ('Căn hộ phía nam', (399,249,42,8), 'x'), ('Căn hộ phía nam', (479,312,42,8), 'x'))],
  duong=[dict(t=t, p=mm(p)[0], g=round(g + gsim, 1)) for t, p, g in DUONG],
  diem=[dict(t=t, p=mm(p)[0]) for t, p in (('Hồ Thiên Nga', (650,100)), ('Quảng trường Lễ Hội 16.700 m²', (638,360)), ('Quảng trường Sáng Tạo 3.500 m²', (655,222)), ('Quảng trường Sự Kiện 8.500 m²', (450,55)), ('Trường mầm non Hoa Hồng', (480,516)), ('Phòng khám gia đình', (744,556)), ('Nông trại', (1028,203)))],
  khung=[[round(min(x['c'][i] for x in lo)-14, 1) for i in (0, 1)], [round(max(x['c'][i] for x in lo)+14, 1) for i in (0, 1)]],
  nen=[tron(met(p)) for p in ((460, 0), (1460, 0), (1460, 992), (460, 992))])
json.dump(K, open(os.path.join(RA, 'vt.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(dict(can=[{k: x[k] for k in 'm l d h r u'.split()} for x in lo]), open(os.path.join(RA, 'du-lieu.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('sai lệch phép đặt (m):', [round(float(np.hypot(*(np.array([a*x-b*y+c, b*x+a*y+d])-p)))*KE/KM, 1) for (x, y), p in zip(T, P)], 'mét/u', round(MU, 4), 'xoay', round(gsim, 2), 'tâm', TAM, LAT)
np.save('/tmp/sim.npy', SIM)
