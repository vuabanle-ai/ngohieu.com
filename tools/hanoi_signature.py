#!/usr/bin/env python3
"""Dựng du-an/Hanoi-Signature: hinh-3d.json, thong-so.json, quy-hang.json, mt/*.webp cho trang-cc.js + sa-ban-cc.js.

* Khung căn đo trên 7 tờ mặt bằng tầng điển hình của chủ đầu tư (2000 x 2410 px, hanoi-signature.com.vn, lấy thẳng, không lưu bản sao). Tòa đối xứng
  hai trục nên đo một góc rồi lật; tọa độ ảnh đo (u phải = nam, v xuống = tây, đường Nguyễn Văn Huyên), gốc ở tâm giếng trời in trên bản vẽ.
* Vị trí, hướng: khối nhà OpenStreetMap (relation 16294565) 53,9 x 51,9 m có giếng trời, trùng tỉ lệ bản vẽ (lệch dưới 1 m). Ranh: OSM way 332627437.
* Diện tích, số phòng ngủ chép đúng số in trên mặt bằng. Bảng hàng: tools/hanoi-signature/bang-hang.txt (sửa tệp rồi chạy lại).
* Chiều cao: tòa cao 120 m theo tài liệu dự án, chia tầng minh họa. Mặt đứng tự vẽ theo ảnh chụp thực tế.
Chạy: python3 tools/hanoi_signature.py"""
import json, math, os, re, statistics as st
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'du-an', 'Hanoi-Signature')
os.makedirs(os.path.join(D, 'mt'), exist_ok=True)
RR = 6378137; merc = lambda lo, la: (RR * math.radians(lo), RR * math.log(math.tan(math.pi / 4 + math.radians(la) / 2)))
LAT = (21.0416986 + 21.0418763) / 2; LON = (105.7980981 + 105.7982921) / 2; TAM = merc(LON, LAT); KM = 1 / math.cos(math.radians(LAT))
def met(lo, la): a = merc(lo, la); return [round((a[0] - TAM[0]) / KM, 2), round((TAM[1] - a[1]) / KM, 2)]
K = 52.95 / 729                      # m / điểm ảnh đo: DT khung căn trung bình bằng DT tim tường in trên bản vẽ (khối OSM 53,9 m)
r2 = lambda p: [round(-p[1] * K, 2), round(p[0] * K, 2)]    # (u, v) -> (x đông, z nam)
A, B = 364, 347                      # nửa cạnh tường ngoài: bắc - nam, đông - tây
# ---- khung căn một góc (bắc, đông): 03A, 03 nửa trên, 05 ----
g3A = [(-A,-B),(-198,-B),(-198,-164),(-213,-164),(-213,-112),(-252,-112),(-252,-137),(-A,-137),(-A,-139),(-382,-139),(-382,-261),(-A,-261)]
g3 = [(-A,-137),(-252,-137),(-252,-112),(-213,-112),(-213,-60),(-254,-60),(-254,63),(-213,63),(-213,112),(-252,112),(-252,137),(-A,137),(-A,60),(-382,60),(-382,-61),(-A,-61)]
g5r = [(-198,-B),(-135,-B),(-135,-367),(-42,-367),(-42,-B),(0,-B),(0,-136),(-137,-136),(-137,-166),(-198,-166)]
g5h = [(-198,-B),(-138,-B),(-138,-363),(-39,-363),(-39,-B),(-27,-B),(-27,-134),(-137,-134),(-137,-166),(-198,-166)]
# tầng 23 - 28
c3A = [(-A,-B),(-198,-B),(-198,-164),(-213,-164),(-213,-121),(-253,-121),(-253,-182),(-A,-182),(-A,-139),(-382,-139),(-382,-261),(-A,-261)]
c3 = [(-A,-182),(-253,-182),(-253,-121),(-213,-121),(-213,-60),(-255,-60),(-255,0),(-A,0)]
c2 = [(-A,0),(-255,0),(-255,63),(-213,63),(-213,165),(-228,165),(-228,248),(-255,248),(-255,B),(-A,B),(-A,261),(-382,261),(-382,139),(-A,139)]
c1 = [(-255,B),(-255,248),(-228,248),(-228,165),(-137,165),(-137,136),(0,136),(0,B),(-42,B),(-42,367),(-135,367),(-135,B)]
fv = lambda p: [(u, -v) for u, v in p]; fu = lambda p: [(-u, v) for u, v in p]
def bo(n, d):   # n: khung 03A, 03, 02, 05, 01 bên bắc -> đủ 10 căn
    o = {'03A': n[0], '03': n[1], '02': n[2], '05': n[3], '01': n[4]}
    o.update({'06A': fu(n[0]), '08': fu(n[1]), '09': fu(n[2]), '06': fu(n[3]), '10': fu(n[4])}); return o
KH = {'a': bo((g3A, g3, fv(g3A), g5h, fv(g5h)), 0), 'b': bo((g3A, g3, fv(g3A), g5h, fv(g5r)), 0), 'c': bo((g3A, g3, fv(g3A), g5r, fv(g5r)), 0), 'd': bo((c3A, c3, c2, g5r, c1), 0)}
# ---- 7 tờ mặt bằng: tầng (chỉ số từ dưới lên), khung, tâm giếng trời trên ảnh đo, tên ảnh, bàn giao, DT (thông thủy, tim tường) ----
G4 = ('01', '05', '06', '10'); GG = ('02', '03A', '06A', '09'); GB = ('03', '08')
def ts(x4, xg, xb, h01=None): return {**{c: ['3PN', *x4] for c in G4}, **{c: ['3PN', *xg] for c in GG}, **{c: ['3PN', *xb] for c in GB}, **({c: ['3PN', *h01] for c in ('01', '10')} if h01 else {})}
NHOM = [
 ('t5', [5], 'a', (589, 437), 'Tang-5-tai-du-an-Hanoi-Signature.jpg', 'Thô', 'tầng 5', ts(('167,78', 189.27), ('179,14', 197.08), ('181,27', 196.28))),
 ('t6', [6, 7, 8, 9], 'b', (582, 509), 'Mat-bang-dien-hinh-Tang-Ha-Noi-Signature.jpg', 'Cơ bản', 'tầng 6, 6A, 8, 9', ts(('169,28', 189.27), ('180,45', 197.08), ('182,27', 196.28), ('201,86', 220.72))),
 ('t10', [10, 13, 17], 'c', (582, 509), 'Mat-bang-dien-hinh-Tang-can-ho-duoc-Ban-Giao-Co-Ban-Tang-10-Tang-12A-va-Tang-17-Ha-Noi-Signature.jpg', 'Cơ bản', 'tầng 10, 12A, 17', ts(('201,86 – 203,09', 220.72), ('180,45 – 181,60', 197.08), ('182,27 – 182,60', 196.28))),
 ('t12', [12, 14], 'c', (588, 436), '12-va-Tang-12B-tai-du-an-Hanoi-Signature.jpg', 'Thô', 'tầng 12, 12B', ts(('202,44', 220.72), ('181,23', 197.08), ('182,60', 196.28))),
 ('t11', [11, 15, 19, 21], 'c', (594, 436), 'Mat-bang-dien-hinh-Tang-can-ho-duoc-Ban-Giao-Hoan-Thien-Tang-11-Tang-15-Tang-19-va-Tang-21-Ha-Noi-Signature.jpg', 'Hoàn thiện', 'tầng 11, 15, 19, 21', ts(('202,44 – 203,51', 220.72), ('181,23 – 181,85', 197.08), ('182,60', 196.28))),
 ('t16', [16, 18, 20, 22], 'c', (573, 439), 'Mat-bang-dien-hinh-Tang-can-ho-duoc-Ban-Giao-Hoan-Thien-Tang-16-Tang-18-Tang-20-va-Tang-22-Ha-Noi-Signature.jpg', 'Hoàn thiện', 'tầng 16, 18, 20, 22', ts(('203,09 – 203,51', 220.72), ('181,60 – 181,85', 197.08), ('182,60', 196.28))),
 ('t23', list(range(23, 29)), 'd', (598, 504), 'Tang-23-den-Tang-28-tai-du-an-Ha-Noi-Signature.jpg', 'Hoàn thiện', 'tầng 23 – 28', {**{c: ['3PN', '202,88', 220.72] for c in ('05', '06')}, **{c: ['3PN', '151,65', 166.6] for c in ('03A', '06A')}, **{c: ['2PN', '113,24', 125.78] for c in GB}, **{c: ['3PN', '232,28', 251.53] for c in ('02', '09')}, **{c: ['3PN', '239,13', 258.91] for c in ('01', '10')}})]
assert sorted(f for n in NHOM for f in n[1]) == list(range(5, 29))
CAN = ['01', '02', '03', '03A', '05', '06', '06A', '08', '09', '10']; HUONG = dict(zip(CAN, 'Tây Bắc Bắc Bắc Đông Đông Nam Nam Nam Tây'.split()))
TEN = lambda f: {7: '6A', 13: '12A', 14: '12B'}.get(f, str(f)); MA = lambda f, c: f'HS-{TEN(f).zfill(2)}-{c}'
S0, OX = 992 / 2410, (1920 - 2000 * 992 / 2410) / 2; MS = 1167 / 680      # ảnh gốc -> khung trình duyệt -> ảnh đo
def op(t):   # điểm ảnh gốc -> mét
    f = lambda px, py: (((px * S0 + OX) - 620) * MS - t[0], ((py * S0) - 250) * MS - t[1])
    z = [(-f(*q)[1] * K, f(*q)[0] * K) for q in ((0, 0), (1, 0), (0, 1))]
    return {'w': 2000, 'h': 2410, 'm': [round(v, 6) for v in (z[1][0] - z[0][0], z[2][0] - z[0][0], z[0][0], z[1][1] - z[0][1], z[2][1] - z[0][1], z[0][1])]}
nhom, tst = [], {}
sh = lambda p: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2 * K * K
for k, fs, kh, t, anh, bg, ap, d in NHOM:
    nhom.append({'t': fs, 'mb': k, 'op': op(t), 'o': [{'c': c, 'l': d[c][0], 'p': [r2(p) for p in KH[kh][c]]} for c in CAN]})
    tst[k] = {'anh': anh, 'bg': bg, 'ap': ap, 'can': {c: d[c] for c in CAN}}
    print(k, 'DT khung / tim tường in:', ' '.join(f'{c} {sh(KH[kh][c]) / d[c][2]:.3f}' for c in CAN[:5]))
# ---- viền tòa: tường ngoài + ô ban công, khoét giếng trời bằng một khe nối (đa giác một nét) ----
def canh(ban, dai, sau): o = []; [o.extend([(a, 0), (a, sau), (b, sau), (b, 0)]) for a, b in ban]; return o
BT, BB = [(-135, -42), (42, 135)], [(-261, -139), (-61, 61), (139, 261)]
def vien(a, b, bc=True):
    p = [(-a, b)] + ([(s, b + h) for s, h in canh(BT, a, 20)] if bc else []) + [(a, b)] + ([(a + h, -s) for s, h in canh(BB, b, 18)] if bc else [])
    p += [(a, -b)] + ([(-s, -b - h) for s, h in canh(BT, a, 20)] if bc else []) + [(-a, -b)] + ([(-a - h, s) for s, h in canh(BB, b, 18)] if bc else [])
    return p
GT = [(-137, 136), (-137, -136), (137, -136), (137, 136), (-137, 136)]
ho = lambda p: [r2(q) for q in p + [p[0]] + GT]
NG = vien(A, B); chu_vi = sum(math.dist(a, b) for a, b in zip(NG, NG[1:] + NG[:1])) * K
CAO = [6.2, 4.6, 4.6, 4.6] + [3.6] * 26 + [3.4, 3.4]; n = len(CAO); TONG = sum(CAO); assert n == 32; print('cao', round(TONG, 1), 'chu vi', round(chu_vi, 2))
ranh = [[105.7978585,21.0421566],[105.7978742,21.0413193],[105.7983621,21.0413211],[105.7989747,21.0413188],[105.7989772,21.0416123],[105.7989714,21.0421441],[105.7989008,21.0421429]]
H = {'nguon': 'Khung căn theo mặt bằng tầng chủ đầu tư; vị trí tòa, ranh theo OpenStreetMap (© OpenStreetMap contributors); chiều cao từng tầng minh họa.',
 'tam': [round(TAM[0], 2), round(TAM[1], 2)], 'lat': round(LAT, 6), 'ranh': [met(*q) for q in ranh], 'tang': {'cao': CAO, 'h': 3.6, 'de': 1},
 'duong': [{'ten': 'Đường Nguyễn Văn Huyên', 'p': met(105.797717, 21.0410), 'g': 90}, {'ten': 'Đường Nguyễn Văn Huyên', 'p': met(105.797717, 21.0426), 'g': 90}, {'ten': 'Hồ Nghĩa Tân', 'p': met(105.7958, 21.0407), 'g': 90}, {'ten': 'Công viên Nghĩa Đô', 'p': met(105.7970, 21.0402), 'g': 90}, {'ten': 'Bảo tàng Dân tộc học', 'p': met(105.79884, 21.04045), 'g': 90}],
 'toa': {'HS': {'ten': ['HANOI SIGNATURE', '32 tầng'], 'vien': ho(vien(A - 62, B - 62, False)), 'vienT': [{'t': list(range(1, 31)), 'p': ho(NG)}], 'n': n, 'dau': 5, 'nhom': nhom,
  'mtDe': {'url': '/du-an/Hanoi-Signature/mt/de.webp?v=1', 'rong': 5.4, 'cao': 6.2}, 'mtDinh': {'url': '/du-an/Hanoi-Signature/mt/dinh.webp?v=1', 'rong': 3.2, 'cao': 3.4, 'n': 2}}},
 'nhin': {'tam': [-8, 0], 'r': 52}, 'rongMt': round(chu_vi, 3)}
W = lambda f, o: json.dump(o, open(os.path.join(D, f), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
W('hinh-3d.json', H); W('thong-so.json', {'nguon': 'Số phòng ngủ, diện tích chép đúng số in trên mặt bằng tầng của chủ đầu tư (thông thủy, tim tường, m²)', 'huong': HUONG, 'nhom': tst})
# ---- bảng hàng ----
txt = open(os.path.join(R, 'tools', 'hanoi-signature', 'bang-hang.txt'), encoding='utf-8').read(); ng = re.search(r'chép (\d\d/\d\d/\d{4}) (\d\d:\d\d)', txt); gia, tt = {}, {}
for ln in txt.splitlines():
    if m := re.match(r'(\d\d): (.+)', ln):
        x = m[2].split(); assert len(x) == 10, ln
        for c, v in zip(CAN, x):
            if v != '-': gia[int(m[1]), c] = float(v)
    if m := re.match(r'tt (\d+)-(\d+): (.+)', ln):
        x = m[3].split(); assert len(x) == 10
        for f in range(int(m[1]), int(m[2]) + 1): tt.update({(f, c): float(v) for c, v in zip(CAN, x)})
W('tt-bang-hang.json', {MA(f, c): v for (f, c), v in sorted(tt.items())})
q = {'updated': f'{ng[2]} {ng[1]}', 'available': {}, 'check': {}, 'sold': {}}; nhf = {f: n_ for n_ in NHOM for f in n_[1]}
for (f, c), v in sorted(gia.items()):
    dg = [w / tt[g, c] for (g, k), w in gia.items() if k == c and (g > 22) == (f > 22)]; ma = MA(f, c)
    x = {'tang': TEN(f), 'loai': nhf[f][7][c][0], 'dt': tt[f, c], 'toa': 'HS', 'huong': HUONG[c], 'gia': round(v * 1e9), 'gia_tron': True, 'src': ['Nguồn 1']}
    if abs(v / tt[f, c] / st.median(dg) - 1) > .2: x.pop('gia'); x.pop('gia_tron'); q['check'][ma] = x; print('nghi sai giá, để check:', ma, v)
    else: q['available'][ma] = x
W('quy-hang.json', q); ds = list(q['available'].values())
print('còn', len(ds), 'check', len(q['check']), 'giá', min(x['gia'] for x in ds) / 1e9, max(x['gia'] for x in ds) / 1e9, 'tr/m2', round(min(x['gia'] / x['dt'] for x in ds) / 1e6, 1), round(max(x['gia'] / x['dt'] for x in ds) / 1e6, 1))
# ---- mặt đứng tự vẽ theo ảnh chụp: đá trắng kem, cửa sổ kính xanh xám, hai dãy ban công lan can sắt, phào ngang ----
DA, DAT, PHAO, KINH, KINH2, TOI = (214, 209, 198), (196, 190, 178), (232, 228, 219), (70, 98, 116), (104, 136, 154), (52, 56, 60)
PX = 4096 / chu_vi; im = Image.new('RGB', (4096, round(TONG * PX)), DA); d = ImageDraw.Draw(im); HH = im.size[1]
def o(x0, y0, x1, y1, c): d.rectangle([round(x0 * PX), HH - round(y1 * PX), max(round(x0 * PX), round(x1 * PX) - 1), HH - round(y0 * PX) - 1], fill=c)
Y = [0]; [Y.append(Y[-1] + h) for h in CAO]; s = 0; p = NG + [NG[0]]
for a, b in zip(p, p[1:]):
    L = math.dist(a, b) * K; ngoai = abs(a[0]) > A + 5 and abs(b[0]) > A + 5 or abs(a[1]) > B + 5 and abs(b[1]) > B + 5
    for f in range(2, 31):
        y, h = Y[f - 1], CAO[f - 1]
        if L < 2: o(s, y, s + L, y + h, DAT)
        elif f <= 4:                       # khối đế đá: rãnh ngang, cửa cao
            for i in range(6): o(s, y + i * h / 6, s + L, y + i * h / 6 + .07, DAT)
            m = max(1, round(L / 3.2)); w = L / m
            for i in range(m): c = s + (i + .5) * w; o(c - .75, y + .7, c + .75, y + h - .7, PHAO); o(c - .6, y + .8, c + .6, y + h - .85, KINH)
            o(s, y + h - .3, s + L, y + h, PHAO)
        elif ngoai:                        # ô ban công: kính lùi tối, lan can sắt, trụ đá hai bên
            o(s, y, s + L, y + h, TOI); o(s + .7, y + .3, s + L - .7, y + h - .6, KINH); o(s + L / 2 - .12, y, s + L / 2 + .12, y + h, DAT)
            o(s, y, s + .55, y + h, DA); o(s + L - .55, y, s + L, y + h, DA); o(s, y + h - .35, s + L, y + h, PHAO)
            o(s + .5, y, s + L - .5, y + .2, PHAO); o(s + .5, y + 1.15, s + L - .5, y + 1.27, (120, 96, 66)); i = s + .6
            while i < s + L - .6: o(i, y + .2, i + .06, y + 1.2, (120, 96, 66)); i += .32
        else:
            m = max(1, round(L / 2.9)); w = L / m
            for i in range(m): c = s + (i + .5) * w; o(c - .92, y + .55, c + .92, y + h - .6, PHAO); o(c - .78, y + .7, c + .78, y + h - .75, KINH); o(c - .78, y + 1.9, c + .78, y + h - .75, KINH2); o(c - .04, y + .7, c + .04, y + h - .75, PHAO); o(c - .78, y + 1.85, c + .78, y + 1.95, PHAO)
            o(s, y + h - .16, s + L, y + h, DAT)
        if f in (4, 9, 14, 22, 28, 30): o(s, y + h - .45, s + L, y + h, PHAO); o(s, y + h - .52, s + L, y + h - .45, (168, 160, 146))
    s += L
im.save(os.path.join(D, 'mt', 'than.webp'), quality=86, method=6)
def tile(ten, w, h, ve): 
    global im, d, PX, HH
    PX = 48; im = Image.new('RGB', (round(w * 48), round(h * 48)), DA); d = ImageDraw.Draw(im); HH = im.size[1]; ve(); im.save(os.path.join(D, 'mt', ten), quality=88)
def vom(c, r, y0, y1, mau): o(c - r, y0, c + r, y1, mau); d.pieslice([(c - r) * PX, HH - (y1 + r) * PX, (c + r) * PX, HH - (y1 - r) * PX], 180, 360, fill=mau)
def de():
    for i in range(9): o(0, i * .7, 5.4, i * .7 + .08, DAT)
    vom(2.7, 1.25, .3, 3.7, PHAO); vom(2.7, 1.0, .3, 3.7, (58, 74, 84)); o(2.66, .3, 2.74, 4.7, (150, 116, 70)); o(1.7, 3.3, 3.7, 3.42, (150, 116, 70)); o(0, 5.7, 5.4, 6.2, PHAO)
def dinh(): vom(1.6, .95, .3, 2.0, PHAO); vom(1.6, .78, .3, 2.0, (88, 132, 158)); o(0, 0, .28, 3.4, PHAO); o(2.92, 0, 3.2, 3.4, PHAO); o(0, 3.1, 3.2, 3.4, PHAO)
tile('de.webp', 5.4, 6.2, de); tile('dinh.webp', 3.2, 3.4, dinh)
