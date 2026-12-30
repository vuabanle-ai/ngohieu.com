#!/usr/bin/env python3
"""Dựng du-an/Lumiere-Spring-Bay/{hinh-3d.json,can.json,mb/*.webp} cho assets/sa-ban-cc.js (mẫu Lumière).

* Nguồn: 4 tệp PDF "MB Tang Can Ho" tòa L1, L2, Z1, Z2 của Masterise Homes (Drive dự án, thư mục 1. LAYOUT). Mã căn, loại, DT tim tường,
  DT thông thủy đọc thẳng từ chữ trong PDF, không gõ tay. Ô duplex không ghi mã ở tầng 22, 24, 26 là tầng trên của căn duplex ngay dưới.
* Khung căn đo theo tường trên bản vẽ L1, Z1 (đơn vị điểm PDF); L2, Z2 là bản lật gương của L1, Z1 (khớp viền tường đậm).
* Đặt tòa: khớp viền tòa với tổng mặt bằng chủ đầu tư (khối 4 tòa trong vinhomes-ocean-park-2/quanh/toan-khu-3d.json); vị trí, chiều cao tầng minh họa.
Chạy: python3 tools/springbay_hinh_3d.py <thư mục chứa L1.pdf L2.pdf Z1.pdf Z2.pdf> [--xem thư-mục-ảnh-kiểm-tra]
"""
import sys, os, json, math, re, itertools
import numpy as np, pymupdf
from PIL import Image, ImageDraw
from shapely.geometry import Polygon, Point, MultiPolygon
from shapely.ops import unary_union
from scipy.optimize import minimize
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = f'{R}/du-an/Lumiere-Spring-Bay'; PDF = sys.argv[1]
XEM = sys.argv[3] if len(sys.argv) > 3 else None
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
# ---- tòa Z1 (điểm PDF) ----
T, B = 164.8, 236.4; ST = 285.8
ZG = {'A': box(344.8, T, 415, B), 'B': box(415, T, 486.4, B), 'C': [(486.4, T), (541, T), (541, 210.3), (507.3, 210.3), (507.3, B), (486.4, B)],
 'D': [(541, T), (595.5, T), (595.5, B), (575.5, B), (575.5, 210.3), (541, 210.3)], 'E': box(595.5, T, 628, B), 'F': box(628, T, 701.5, B),
 'G': [(623.6, 252.4), (642.4, 252.4), (642.4, B), (701.5, B), (701.5, 324), (623.6, 324)], 'H': box(551.5, 252.4, 623.6, 324), 'I': box(503, 252.4, 551.5, 324), 'J': box(444.8, 252.4, 503, 311.8),
 'K': [(398, 327.9), (456.4, 327.9), (456.4, 343.6), (468.2, 343.6), (468.2, 399.6), (398, 399.6)], 'L': box(349, 327.9, 398, 399.6), 'M': box(300.6, 327.9, 349, 399.6), 'N': box(229.7, 327.9, 300.6, 399.6), 'O': box(197.9, 327.9, 229.7, 399.6),
 'P': [(119, 311.8), (178.2, 311.8), (178.2, 327.9), (197.9, 327.9), (197.9, 399.6), (119, 399.6)], 'Q': box(119, 240.3, 193.3, 311.8), 'R': box(193.3, 240.3, 224.5, 311.8),
 'S': [(224.5, 240.3), (289.4, 240.3), (289.4, ST), (251.8, ST), (251.8, 311.8), (224.5, 311.8)], 'T': [(289.4, 252.4), (363.3, 252.4), (363.3, 311.8), (319.4, 311.8), (319.4, ST), (289.4, ST)]}
gop = lambda G, a: [tuple(map(float, p)) for p in list(unary_union([Polygon(G[k]).buffer(.01) for k in a]).simplify(.3).exterior.coords)[:-1]]
Z26 = {k: ZG[k] for k in 'ABCDGHIJMPQRST'}; Z26['EF'] = gop(ZG, 'EF'); Z26['NO'] = gop(ZG, 'NO'); Z26['KL'] = gop(ZG, 'KL')
# ---- tòa L1 (điểm PDF); cánh chéo dùng hệ s (dọc hành lang), t (ngang) ----
st = lambda *q: [(367.9 - .5 * s + .866 * t, 231.6 + .866 * s + .5 * t) for s, t in q]
LG = {'01': [(369.5, 251.4), (391.2, 261.9), (402.1, 277.7), (406, 284), (404.4, 290.9), (395.8, 304.9), (353.3, 280.5)],
 '02': st((49.6, 11.6), (49.6, 61.5), (80.3, 63.6), (80.3, 11.6)), '03': st((80.3, 11.6), (80.3, 64), (114.8, 64), (114.8, 46), (122.6, 46), (122.6, 11.6)),
 '05A': st((122.6, 11.6), (122.6, 46), (131.3, 46), (131.3, 64), (166.8, 64), (166.8, 11.6)), '05': st((166.8, 11.7), (166.8, 64), (213, 64), (226, 63), (235, 57), (240, 47.6), (240.3, 11.7)),
 '06': st((191.2, -52.7), (191.2, 0), (240.5, 0), (240.5, -35), (238, -45), (230, -51), (220, -52.7)), '08A': st((161.4, -52.6), (161.4, 0), (191.2, 0), (191.2, -52.6)),
 '08': st((121.8, -52.6), (121.8, -17.5), (149.3, -17.5), (149.3, 0), (161.4, 0), (161.4, -52.6)), '09': st((85.7, -52.6), (85.7, 0), (106, 0), (106, -17.5), (121.8, -17.5), (121.8, -52.6)),
 '10': st((50.5, -52.5), (50.5, -33.5), (42.4, -33.5), (42.4, 0), (85.7, 0), (85.7, -52.5)), '11': st((0, -52.5), (0, 0), (42.4, 0), (42.4, -33.5), (34.6, -33.5), (34.6, -52.5)),
 '12': [(343.5, 176.5), (354, 182.8), (367.9, 173.5), (393.5, 216.5), (367.9, 231.6), (327, 207.7)], '12A': [(383.3, 154), (417.7, 154), (417.7, 202.3), (393.5, 216.5), (367.9, 173.5), (383.3, 164.9)],
 '15A': [(426, 150), (460.9, 150), (460.9, 202.3), (417.7, 202.3), (417.7, 168.8), (426, 168.8)], '15': [(460.9, 150), (498.6, 150), (498.6, 185.3), (476, 185.3), (476, 202.3), (460.9, 202.3)],
 '16': [(498.6, 150), (536.5, 150), (536.5, 202.3), (521.9, 202.3), (521.9, 185.3), (498.6, 185.3)], '18A': box(536.5, 150, 557.8, 202.3), '18': [(557.8, 150), (594, 150), (602, 153.5), (605.8, 162), (605, 170), (602.5, 202.3), (557.8, 202.3)],
 '19': [(533.3, 213.7), (601.2, 213.7), (597.4, 250.2), (591.6, 261.9), (582.3, 266.3), (533.3, 266.3)], '20': box(511.6, 213.7, 533.3, 266.3),
 '21': [(468.6, 213.7), (511.6, 213.7), (511.6, 247.2), (503.7, 247.2), (503.7, 266.3), (468.6, 266.3)], '22': [(435, 213.7), (468.6, 213.7), (468.6, 262.3), (446.3, 262), (440.5, 254.9), (427, 233.3), (435, 230.5)]}
L21 = {k: v for k, v in LG.items() if k not in ('02', '03')}; L21['0203'] = gop(LG, ('02', '03'))
# ---- thứ tự mã theo chiều đi quanh tòa ----
Zv = list('ABCDEFGHIJKLMNOPQRST'); Zv26 = ['A', 'B', 'C', 'D', 'EF', 'G', 'H', 'I', 'J', 'KL', 'M', 'NO', 'P', 'Q', 'R', 'S', 'T']
Lv = ['01', '02', '03', '05A', '05', '06', '08A', '08', '09', '10', '11', '12', '12A', '15A', '15', '16', '18A', '18', '19', '20', '21', '22']; Lv21 = ['01', '0203'] + Lv[3:]
KH = [('L1', 1, LG, Lv, range(3, 21)), ('L1', 2, L21, Lv21, (21, 23, 25)), ('L1', 3, L21, Lv21, (22, 24, 26)), ('L2', 1, LG, Lv[::-1], range(3, 21)), ('L2', 2, L21, Lv21[::-1], (21, 23, 25)), ('L2', 3, L21, Lv21[::-1], (22, 24, 26)),
 ('Z1', 1, ZG, Zv, range(4, 26)), ('Z1', 2, Z26, Zv26, (26,)), ('Z2', 1, ZG, Zv[::-1], range(3, 25)), ('Z2', 2, Z26, Zv26[::-1], (25,))]
KT = 3
def tuong(p):   # điểm ảnh màu tường đậm trên bản vẽ
    pm = p.get_pixmap(matrix=pymupdf.Matrix(KT, KT)); a = np.frombuffer(pm.samples, np.uint8).reshape(pm.height, pm.width, pm.n)[:, :, :3].astype(int); return (abs(a - 84) < 16).all(2).astype(float)
def nhan(p):    # ô nhãn: mã, loại, DT tim, DT thông thủy theo vị trí chữ
    W = [(w[0], w[1], w[2], w[3], w[4]) for w in p.get_text('words')]; ds = []
    L = [(b[0], b[1], b[2], b[3], b[4]) for b in ((l['bbox'] + (''.join(s['text'] for s in l['spans']),)) for bl in p.get_text('dict')['blocks'] for l in bl.get('lines', []))]
    so = lambda t: re.search(r'([\d.]+)\s*m', t)
    for x0, y0, x1, y1, t in L:
        if not re.search(r'DT\s*Tim', t): continue
        m = so(t) or next((so(u) for a, b, c, d, u in L if abs(b - y0) < 3 and 0 <= a - x0 < 60 and so(u)), None)
        tt = next((so(u) for a, b, c, d, u in sorted(L, key=lambda q: abs(q[1] - y1)) if 3 < b - y0 < 11 and -4 < a - x0 < 60 and so(u)), None)
        ma = [u for a, b, c, d, u in L if u.strip().startswith('CH.') and -16 < b - y0 < -3 and abs(a - x0) < 14]
        lo = [u for a, b, c, d, u in L if re.search(r'BR|STUDIO|DUPLEX', u) and -20 < b - y0 < -5 and 0 < a - x0 < 45]
        ds.append((ma[0].strip()[3:] if ma else '', lo[0].strip() if lo else '?', float(m[1]) if m else None, float(tt[1]) if tt else None))
    return ds
def bien(p, f, i):
    if f in ('L1', 'Z1'): return lambda q: q
    g = tuong(pymupdf.open(f'{PDF}/{"L1" if f == "L2" else "Z1"}.pdf')[i])[:, ::-1]; a = tuong(p); W = g.shape[1] / KT
    cc = np.fft.irfft2(np.fft.rfft2(a) * np.conj(np.fft.rfft2(g)), a.shape); y, x = np.unravel_index(np.argmax(cc), cc.shape); y -= a.shape[0] * (y > a.shape[0] / 2); x -= a.shape[1] * (x > a.shape[1] / 2)
    print('  lật gương', f, i, 'khớp tường', round(cc.max() / g.sum(), 2), 'dời', round(x / KT, 1), round(y / KT, 1)); return lambda q: [(W - u + x / KT, v + y / KT) for u, v in q]
C = json.load(open(f'{R}/du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json')); K = math.cos(math.radians(C['lat'])); TAM = [11797855.0, 2386232.0]; DX, DZ = (TAM[0] - C['tam'][0]) * K, -(TAM[1] - C['tam'][1]) * K
V = {k: Polygon([(x - DX, z - DZ) for x, z in v['vien']]) for k, v in ((re.search(r'\((\w\d)\)', k)[1], v) for k, v in C['toa'].items() if 'SpringBay' in k)}
HD = {**{k: 'E' for k in ('01', '02', '03', '05A', '0203')}, '05': 'ES', '06': 'WS', **{k: 'W' for k in ('08A', '08', '09', '10', '11')}, **{k: 'n' for k in ('15A', '15', '16', '18A')}, '18': 'nr', '19': 'dr', '20': 'd', '21': 'd', '22': 'd',
 **{k: 'n' for k in 'BCDERST'}, 'A': 'nl', 'F': 'nr', 'EF': 'nr', 'G': 'dr', **{k: 'd' for k in 'HIJLMNO'}, 'NO': 'd', 'K': 'dr', 'KL': 'dr', 'P': 'dl', 'Q': 'nl'}   # hướng mặt ban công, cửa sổ trên bản vẽ (12, 12A hai mặt chéo: không ghi)
VT = {'n': (0, -1), 'd': (0, 1), 'l': (-1, 0), 'r': (1, 0), 'E': (.866, .5), 'W': (-.866, -.5), 'S': (-.5, .866)}
def huong(k, f):   # quy theo góc đặt tòa trên tổng mặt bằng (khớp mũi tên Bắc in trên bản vẽ)
    a = dat[f][0]; g = -1 if f in ('L2', 'Z2') else 1; T8 = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc']; r = []
    for h in HD.get(k, ''): x, y = VT[h][0] * g, VT[h][1]; X, Z = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a); r.append(T8[round(math.degrees(math.atan2(X, -Z)) / 45) % 8])
    return ' – '.join(dict.fromkeys(r))
LOAI = {'STUDIO': 'Studio', '1 BR': '1PN', '1 BR+': '1PN+', '2 BR': '2PN', '2 BR+': '2PN+', '3 BR': '3PN', '3BR': '3PN', 'DUPLEX': 'Duplex'}
toa, can, dat = {}, {}, {}
for f, i, G, thu, tang in KH:
    p = pymupdf.open(f'{PDF}/{f}.pdf')[i]; b = bien(p, f, i); ds = {}; N = nhan(p); coma = {n[0]: n for n in N if n[0]}; dup = [n for n in N if not n[0]]
    so_ = lambda c: (int(re.match(r'\d+', c)[0]) - (.5 if c.endswith('A') and c not in ('12A',) else -.5 if c == '12A' else 0)); ma = sorted(coma, key=so_)
    thuG = [k for k in thu]; P = {k: Polygon(b(G[k])) for k in thu}
    if dup:   # tầng trên duplex: hai ô không mã, ở vị trí căn 05 và 19 của L1
        du = [k for k in thu if k in ('05', '19')]; thuG = [k for k in thu if k not in du]
    print(f, i, len(N), 'nhãn', len(coma), 'mã', len(thuG), 'khung', ma)
    assert len(ma) == len(thuG), (len(ma), len(thuG))
    gan = {k: coma[c] for k, c in zip(thuG, ma)}
    if not dup: duoi = {k: gan[k][0] for k in thu}
    else:
        dup.sort(key=lambda n: -n[2]); gan['05'], gan['19'] = dup
    ti = np.median([gan[k][2] / P[k].area for k in thu]); lech = {gan[k][0] or k: round(P[k].area * ti / gan[k][2] - 1, 3) for k in thu}; print('  m/pt', round(math.sqrt(ti), 4), 'lệch DT', {k: v for k, v in lech.items() if abs(v) > .06})
    if f not in dat:   # khớp viền tòa (đồng dạng, giữ chiều) lên tổng mặt bằng
        loi = [Polygon(b([(417.7, 202.3), (435, 213.7), (440.5, 254.9), (402.1, 277.7), (369.5, 251.4), (367.9, 231.6), (393.5, 216.5)]))] if f[0] == 'L' else []
        out = unary_union([q.buffer(9) for q in list(P.values()) + loi]).buffer(-8.6); out = Polygon(out.exterior if out.geom_type == 'Polygon' else max(out.geoms, key=lambda g: g.area).exterior).simplify(.4)
        s0 = math.sqrt(ti); c0 = np.array(out.centroid.coords[0]); vc = np.array(V[f].centroid.coords[0]); E = np.array(out.exterior.coords) - c0
        def pg(v): a, x, y = v; c, s = math.cos(a), math.sin(a); return Polygon(E @ np.array([[c, s], [-s, c]]) * s0 + vc + [x, y])
        cost = lambda v: pg(v).symmetric_difference(V[f]).area
        best = min((minimize(cost, [math.radians(g), 0, 0], method='Nelder-Mead', options={'maxiter': 600, 'initial_simplex': [[math.radians(g) + a, x, y] for a, x, y in ((0, 0, 0), (.25, 0, 0), (0, 6, 0), (0, 0, 6))]}) for g in ({'L1': (-60, -45), 'L2': (0, 10)}.get(f, (-35, -20)))), key=lambda q: q.fun); a, x, y = best.x
        dat[f] = (a, x, y, s0, c0, vc, out); print('  đặt', f, 'xoay', round(math.degrees(a), 1), 'dời', round(x, 1), round(y, 1), 'lệch diện tích', round(best.fun / V[f].area, 3))
        toa[f] = {'ten': [{'L1': 'AMOR', 'Z1': 'FIRA', 'Z2': 'FELIZ', 'L2': 'VIDA'}[f], f'Tòa {f} · 27 tầng'], 'n': 27, 'vien': None, 'lanCan': {'url': 'gian-mai.png?v=1', 'rong': 8, 'h': 5.5}, 'mtDe': {'url': 'mat-de.webp?v=1', 'rong': 41}, 'nhom': []}
    a, x, y, s0, c0, vc, out = dat[f]; c, s = math.cos(a), math.sin(a); A = [c * s0, -s * s0, vc[0] + x - s0 * (c * c0[0] - s * c0[1]), s * s0, c * s0, vc[1] + y - s0 * (s * c0[0] + c * c0[1])]
    m = lambda q: [[round(A[0] * u + A[1] * v + A[2], 2), round(A[3] * u + A[4] * v + A[5], 2)] for u, v in q]
    if not toa[f]['vien']: toa[f]['vien'] = m(list(out.exterior.coords)[:-1])
    x0, y0, x1, y1 = out.bounds; x0, y0, x1, y1 = x0 - 8, y0 - 8, x1 + 8, y1 + 8; S = 4.4
    pm = p.get_pixmap(matrix=pymupdf.Matrix(S, S), clip=pymupdf.Rect(x0, y0, x1, y1)); ten = f'{f.lower()}-{list(tang)[0]}'
    im = Image.frombytes('RGB', (pm.width, pm.height), pm.samples); im.save(f'{D}/mb/{ten}.webp', quality=86, method=6); w, h = im.size
    op = [A[0] / S, A[1] / S, A[0] * x0 + A[1] * y0 + A[2], A[3] / S, A[4] / S, A[3] * x0 + A[4] * y0 + A[5]]
    o = []
    for k in thu:
        n = gan[k]; ma_ = n[0] or '^' + duoi[k]; o.append({'c': ma_, 'p': m(b(G[k]))}); can.setdefault(ten, {})[ma_] = [LOAI[n[1]], n[2], n[3], huong(k, f)]
    toa[f]['nhom'].append({'t': list(tang), 'mb': ten, 'op': {'w': w, 'h': h, 'm': [round(v, 6) for v in op]}, 'o': o})
    if XEM:
        d = ImageDraw.Draw(im)
        for k in thu: q = [((u - x0) * S, (v - y0) * S) for u, v in b(G[k])]; d.polygon(q, outline=(255, 0, 0), width=4); cx, cy = P[k].centroid.coords[0]; d.text(((cx - x0) * S - 20, (cy - y0) * S), (gan[k][0] or 'DUP') + ' ' + gan[k][1], fill=(255, 0, 0), font_size=28, stroke_width=3, stroke_fill=(255, 255, 255))
        im.save(f'{XEM}/k-{ten}.png')
P0 = json.load(open(f'{R}/du-an/vinhomes-ocean-park-2/quanh/phoi-canh-cc.json')); cat = next(l for l in P0['lop'] if 'SpringBay' in l['ten'])['cat']
SBA = next(l for l in P0['lop'] if 'SpringBay' in l['ten'])['A']   # điểm ảnh tổng mặt bằng (2880 × 1280) -> web mercator
MN = [SBA[0] * K, SBA[1] * K, (SBA[2] - TAM[0]) * K, -SBA[3] * K, -SBA[4] * K, -(SBA[5] - TAM[1]) * K]; mn = lambda q: [[round(MN[0] * u + MN[1] * v + MN[2], 2), round(MN[3] * u + MN[4] * v + MN[5], 2)] for u, v in q]
ranh = mn([(44, 160), (2360, 146), (2870, 330), (2870, 960), (2690, 1144), (80, 1144), (44, 1080)])   # mép vỉa hè quanh khu đất trên tổng mặt bằng
nen = {'anh': '/du-an/Masteri-Grand-Coast/quanh/springbay.webp', 'w': 2880, 'h': 1280, 'm': [round(v, 6) for v in MN], 'cat': mn([(24, 60), (2010, 60), (2420, 80), (2856, 330), (2856, 850), (2700, 1190), (24, 1190)])}; print('ranh', round(Polygon(ranh).area), 'm2')
json.dump({'nguon': __doc__.split('\n')[2].strip(' *'), 'tam': TAM, 'lat': C['lat'], 'ranh': ranh, 'nen': nen, 'tang': {'h1': 5.5, 'h': 3.3, 'n': 27, 'de': 2}, 'toa': {k: toa[k] for k in ('L1', 'Z1', 'Z2', 'L2')}}, open(f'{D}/hinh-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(can, open(f'{D}/can.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(sum(len(g['t']) * len(g['o']) for t in toa.values() for g in t['nhom']), 'ô căn-tầng')
