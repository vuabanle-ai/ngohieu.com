#!/usr/bin/env python3
"""Dựng du-an/Hanoi-Signature: hinh-3d.json, thong-so.json, quy-hang.json, mt/*.webp cho trang-cc.js + sa-ban-cc.js.

* Khung căn đo trên 7 tờ mặt bằng tầng điển hình của chủ đầu tư (2000 x 2410 px, hanoi-signature.com.vn, lấy thẳng, không lưu bản sao). Tòa đối xứng
  hai trục nên đo một góc rồi lật; tọa độ ảnh đo (u phải = nam, v xuống = tây, đường Nguyễn Văn Huyên), gốc ở tâm giếng trời in trên bản vẽ.
* Vị trí, hướng: khối nhà OpenStreetMap (relation 16294565) 53,9 x 51,9 m có giếng trời, trùng tỉ lệ bản vẽ (lệch dưới 1 m). Ranh: OSM way 332627437.
* Diện tích, số phòng ngủ chép đúng số in trên mặt bằng. Bảng hàng: tools/hanoi-signature/bang-hang.txt (sửa tệp rồi chạy lại).
* Chiều cao: tòa cao 120 m theo tài liệu dự án, chia tầng minh họa. Mặt đứng thân tòa cắt từ ảnh chụp thực tế.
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
def vien(a, b, kieu='bc'):   # 'bc' đủ ô ban công; 'tren' (tầng 23 - 30): ô giữa mặt bắc, nam phẳng như ảnh chụp; 'phang': tường phẳng. Khe gấp giữ nguyên chu vi để ảnh mặt đứng không lệch
    cT = lambda: canh(BT, a, 20) if kieu != 'phang' else gap(BT, 20); cB = lambda: canh(BB, b, 18) if kieu == 'bc' else gap(BB, 18) if kieu == 'phang' else canh(BB[:1], b, 18) + gap(BB[1:2], 18) + canh(BB[2:], b, 18)
    p = [(-a, b)] + [(s, b + h) for s, h in cT()] + [(a, b)] + [(a + h, -s) for s, h in cB()]
    return p + [(a, -b)] + [(-s, -b - h) for s, h in cT()] + [(-a, -b)] + [(-a - h, s) for s, h in cB()]
def gap(ban, sau): o = []; [o.extend([(a, 0), (a, -sau), (a + .1, 0), (b, 0)]) for a, b in ban]; return o
def dinh_vien(t=135, l=262, e=0): t += e; l += e; a, b = A + e, B + e; return [(-l, l), (-t, l), (-t, b), (t, b), (t, l), (l, l), (l, t), (a, t), (a, -t), (l, -t), (l, -l), (t, -l), (t, -b), (-t, -b), (-t, -l), (-l, -l), (-l, -t), (-a, -t), (-a, t), (-l, t)]
GT = [(-137, 136), (-137, -136), (137, -136), (137, 136), (-137, 136)]
ho = lambda p: [r2(q) for q in p + [p[0]] + GT]
NG = vien(A, B); chu_vi = sum(math.dist(a, b) for a, b in zip(NG, NG[1:] + NG[:1])) * K
CAO = [6.4, 4.2, 4.2, 4.2] + [3.4] * 26 + [3.4, 6.0]; n = len(CAO); TONG = sum(CAO); assert n == 32; print('cao', round(TONG, 1), 'chu vi', round(chu_vi, 2))
ranh = [[105.7978585,21.0421566],[105.7978742,21.0413193],[105.7983621,21.0413211],[105.7989747,21.0413188],[105.7989772,21.0416123],[105.7989714,21.0421441],[105.7989008,21.0421429]]
H = {'nguon': 'Khung căn theo mặt bằng tầng chủ đầu tư; vị trí tòa, ranh theo OpenStreetMap (© OpenStreetMap contributors); chiều cao từng tầng minh họa.',
 'tam': [round(TAM[0], 2), round(TAM[1], 2)], 'lat': round(LAT, 6), 'ranh': [met(*q) for q in ranh], 'tang': {'cao': CAO, 'h': 3.4, 'de': .5},
 'duong': [{'ten': 'Đường Nguyễn Văn Huyên', 'p': met(105.797717, 21.0410), 'g': 90}, {'ten': 'Đường Nguyễn Văn Huyên', 'p': met(105.797717, 21.0426), 'g': 90}, {'ten': 'Hồ Nghĩa Tân', 'p': met(105.7958, 21.0407), 'g': 90}, {'ten': 'Công viên Nghĩa Đô', 'p': met(105.7970, 21.0402), 'g': 90}, {'ten': 'Bảo tàng Dân tộc học', 'p': met(105.79884, 21.04045), 'g': 90}],
 'toa': {'HS': {'ten': ['HANOI SIGNATURE', '32 tầng'], 'vien': ho(dinh_vien()), 'vienT': [{'t': [1, 2, 3, 4, 31], 'p': ho(vien(A, B, 'phang'))}, {'t': list(range(5, 23)), 'p': ho(NG)}, {'t': list(range(23, 31)), 'p': ho(vien(A, B, 'tren'))}], 'n': n, 'dau': 5, 'nhom': nhom,
  'mtDinh': {'url': '/du-an/Hanoi-Signature/mt/dinh.webp?v=2', 'rong': 3.27, 'cao': 6.0, 'n': 1}}},
 'dinh': {'gon': [r2(p) for p in dinh_vien(e=16)], 'gt': [r2(p) for p in GT[:4]], 'y': round(TONG, 2), 'ys': round(TONG - CAO[-1], 2), 'arm': round(135 * K, 2), 'x': round(B * K, 2), 'z': round(A * K, 2), 'san': 20.0},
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
# ---- mặt đứng cắt từ ảnh chụp thực tế anh Hiếu gửi 28/12/2026 (2200 x 1334 px, nhìn từ hồ Nghĩa Tân) ----
# tools/hanoi-signature/mat-truoc-nan.webp: mặt tây đã nắn phẳng (phép chiếu theo 8 phào ngang), 20 px/m, 68 px/tầng; hàng i = tầng 32 - i (hàng 1: dải chữ, hàng 2: tầng 30).
# Mỗi tầng = trung vị các tầng giống nhau chồng khít (nét hơn ảnh gốc) trộn với chính tầng đó trên ảnh. Mặt đông dùng lại mặt tây, mặt bắc, nam ghép từ ô cửa, ban công mặt tây
# theo đúng nhịp mặt bằng (ảnh chụp mặt nam quá xiên). Khối đế 4 tầng, vòm đỉnh vẽ lại theo ảnh vì ảnh quá nhỏ. Mái tam giác, cột sảnh: du-an/Hanoi-Signature/dinh.js.
import cv2, numpy as np
S, P = 20, 68; AN = cv2.imread(os.path.join(R, 'tools', 'hanoi-signature', 'mat-truoc-nan.webp')).astype(np.float32); WA = AN.shape[1]
hang = lambda i: AN[i * P - 8:(i + 1) * P + 8]
def chong(ds):
    ref = np.mean([hang(i) for i in ds], 0); o = []; g = lambda z: cv2.cvtColor(z, cv2.COLOR_BGR2GRAY)
    for i in ds:
        t = np.zeros_like(ref)
        for a, b in ((0, 315), (315, 470), (470, 585), (585, 730), (730, WA)):
            (dx, dy), _ = cv2.phaseCorrelate(g(ref[:, a:b]), g(hang(i)[:, a:b]), cv2.createHanningWindow((b - a, ref.shape[0]), cv2.CV_32F))
            if abs(dx) > 5 or abs(dy) > 4: dx = dy = 0
            t[:, a:b] = cv2.warpAffine(hang(i), np.float32([[1, 0, dx], [0, 1, dy]]), (WA, ref.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)[:, a:b]
        o.append(t)
    return np.median(o, 0).astype(np.float32)
net = lambda m, k: np.clip(m + k * (m - cv2.GaussianBlur(m, (0, 0), 2.2)), 0, 255)
CH, LE, TREN = chong(range(8, 23, 2)), chong(range(9, 22, 2)), chong(range(3, 8))
def tang_anh(f):
    i = 32 - f
    if f >= 30: a = net(hang(i), .8)
    else:
        c = net(TREN if f >= 25 else CH if f % 2 == 0 else LE, .9); a = c if f < 10 else c * .6 + net(hang(i), .7) * .4
    a = a[8:-8]; x = a.mean(2, keepdims=True); return np.clip((x + (a - x) * .82) * np.float32([.93, .955, .97]), 0, 255)
def lay(a, x0, x1, w):    # cắt x0..x1 (mét tính từ giữa mặt tây) co về w điểm ảnh
    q = np.float32([[1, 0, 0], [0, 1, 0]]); q[0, 0] = (x1 - x0) * S / w; q[0, 2] = (x0 + WA / S / 2) * S
    return cv2.warpAffine(a, q, (w, P), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
BC, TUONG, GIUA_ = (-10.7, -3.45), (11.1, 25.9), (-3.4, 2.35)
def ghep(a, muc):         # muc: [(rộng m, đoạn ảnh)] từ trái sang phải -> một dải; làm tròn theo vị trí cộng dồn
    o, s = [], 0
    for w, (x0, x1) in muc: b = round((s + w) * S) - round(s * S); s += w; o.append(lay(a, x0, x1, b)) if b > 0 else None
    return np.hstack(o)
hb, hn = 20 * K, 18 * K; bT, bB = 93 * K, 122 * K; gT, gB = 84 * K, 78 * K; cT, cB = (A - 135) * K, (B - 261) * K
CANH = (-10.75, -10.2)    # mép bên ô ban công
def mat_tay(): return [(cT, (-26.2, -10.8)), (hb, CANH), (bT, BC), (hb, CANH), (gT, GIUA_), (hb, CANH), (bT, (2.4, 9.6)), (hb, CANH), (cT, (9.9, 26.2))]
def mat_nam(f):
    giua = [(hn * 2, (21.0, 21.6)), (bB, (11.4, 22.2))] if f > 22 else [(hn, CANH), (bB, BC), (hn, CANH)]
    return [(cB, (18.2, 26.2)), (hn, CANH), (bB, BC), (hn, CANH), (gB, GIUA_), *giua, (gB, GIUA_), (hn, CANH), (bB, (2.4, 9.6)), (hn, CANH), (cB, (18.2, 26.2))]
def chen(t, ban, nua, sau):   # chèn dải trống dài 2 x sau (m) vào trước mỗi ô ban công: chỗ nếp gấp giữ chu vi trong vien()
    o, s = [], 0
    for x, _ in ban: c = round((x + nua) * K * S); o += [t[:, s:c], np.repeat(t[:, max(c - 1, 0):c], round(2 * sau * S), 1)]; s = c
    return np.hstack(o + [t[:, s:]])
WT = round(chu_vi * S); HT = round(TONG * S); Y = [0]; [Y.append(Y[-1] + h) for h in CAO]; T = np.full((HT, WT, 3), (188, 196, 202), np.float32)
for f in range(5, 32):
    a = tang_anh(f)
    if f == 31:             # tường phẳng: vẽ đúng phần nhìn thấy rồi chèn nếp gấp
        b = a.copy(); b[:, 300:740] = lay(a, 11, 26, 440); w1, w2 = 2 * A * K, 2 * B * K; t = ghep(a, [(w1, (-26.3, 26.3))]); p = ghep(b, [(w2, (-26.2, 26.2))]); q_ = ghep(b, [(w1, (-26.2, 26.2))])
        dai = [chen(t, BT, A, hb), chen(p, BB, B, hn), chen(q_, BT, A, hb), chen(p, BB, B, hn)]
    else: dai = [ghep(a, mat_tay()), ghep(a, mat_nam(f)), ghep(a, mat_tay()), ghep(a, mat_nam(f))]
    d_ = np.hstack(dai); d_ = cv2.resize(d_, (WT, P)) if d_.shape[1] != WT else d_; y1 = HT - round(Y[f - 1] * S); T[y1 - P:y1] = d_
# khối đế: vẽ theo ảnh (đá trắng ngà, cửa vòm lớn tầng 1 - 2, cửa sổ nhỏ tầng 3 - 4, sảnh lùi sau hàng cột ở mặt tây)
Q = 4; HD = Y[4]; im = Image.new('RGB', (WT, round(HD * S)), (201, 197, 190)); im = im.resize((WT * Q // 2, im.size[1] * Q // 2)); PX = S * Q / 2; d = ImageDraw.Draw(im); HH = im.size[1]
DA, DAT, PHAO, KINH, TOI, SAT = (201, 197, 190), (178, 172, 163), (216, 212, 205), (62, 104, 122), (44, 48, 52), (128, 92, 62)
def o(x0, y0, x1, y1, c): d.rectangle([round(x0 * PX), HH - round(y1 * PX), max(round(x0 * PX), round(x1 * PX) - 1), HH - round(y0 * PX) - 1], fill=c)
def vom(c, r, y0, y1, mau): o(c - r, y0, c + r, y1, mau); d.pieslice([(c - r) * PX, HH - (y1 + r) * PX, (c + r) * PX, HH - (y1 - r) * PX], 180, 360, fill=mau)
def de_dai(s, L, sanh=None):
    for i in range(1, 14): o(s, i * .95, s + L, i * .95 + .06, DAT)
    o(s, 0, s + L, .9, DAT)
    def cua(a, b):
        m = max(1, round((b - a) / 8)); w = (b - a) / m
        for i in range(m): c = a + (i + .5) * w; vom(c, 1.75, .9, 4.6, PHAO); vom(c, 1.4, .9, 4.6, KINH); o(c - .07, .9, c + .07, 5.9, PHAO); o(c - 1.4, 3.4, c + 1.4, 3.55, PHAO); o(c - 1.4, 4.55, c + 1.4, 4.7, PHAO)
        m = max(2, round((b - a) / 4.1)); w = (b - a) / m
        for i in range(m): c = a + (i + .5) * w; o(c - .95, 9.3, c + .95, 12.1, PHAO); o(c - .72, 9.5, c + .72, 11.9, KINH); o(c - .04, 9.5, c + .04, 11.9, PHAO)
        for i in range(m): c = a + (i + .5) * w; o(c - .95, 15.2, c + .95, 17.4, PHAO); o(c - .72, 15.35, c + .72, 17.25, KINH); o(c - .04, 15.35, c + .04, 17.25, PHAO)
    if sanh:
        a, b = s + sanh[0], s + sanh[1]; cua(s, a); cua(b, s + L); o(a, 0, b, 13.2, TOI); n_ = 3; w = (b - a) / n_
        for i in range(n_): c = a + (i + .5) * w; vom(c, 1.9, 0, 7.6, SAT); vom(c, 1.65, 0, 7.6, (74, 70, 64)); o(c - .06, 0, c + .06, 9, SAT); o(c - 1.65, 4.2, c + 1.65, 4.35, SAT)
        o(a, 13.2, b, 19, DA); o(a, 13.2, b, 14.2, PHAO)
    else: cua(s, s + L)
    o(s, 13.3, s + L, 14, PHAO); o(s, 13.2, s + L, 13.3, DAT); o(s, 18.3, s + L, 19, PHAO); o(s, 18.2, s + L, 18.3, DAT)
s1, s2 = 2 * A * K, 2 * B * K
de_dai(0, s1, (cT, s1 - cT)); de_dai(s1, s2); de_dai(s1 + s2, s1); de_dai(2 * s1 + s2, s2)
im = np.asarray(im.resize((WT, round(HD * S)), Image.LANCZOS))[:, :, ::-1]; x = [round(v * S) for v in (0, s1, s1 + s2, 2 * s1 + s2, 2 * s1 + 2 * s2)]
dv = np.hstack([chen(im[:, p:q_], *z) for p, q_, z in zip(x, x[1:], [(BT, A, hb), (BB, B, hn)] * 2)]); T[HT - im.shape[0]:] = cv2.resize(dv, (WT, im.shape[0]))
Image.fromarray(T.clip(0, 255).astype(np.uint8)[:, :, ::-1]).save(os.path.join(D, 'mt', 'than.webp'), quality=88, method=6)
def dinh():
    vom(1.635, 1.08, .55, 3.6, PHAO); vom(1.635, .84, .55, 3.6, (104, 150, 168)); o(1.6, .55, 1.67, 4.4, PHAO); o(.8, 2.5, 2.47, 2.58, PHAO); o(0, 0, 3.27, .3, PHAO)
    o(0, 0, .3, 5.2, PHAO); o(2.97, 0, 3.27, 5.2, PHAO); o(.3, .3, .36, 5.2, DAT); o(2.91, .3, 2.97, 5.2, DAT); o(0, 5.2, 3.27, 5.3, DAT); o(0, 5.3, 3.27, 6, PHAO)
PX = 64; im = Image.new('RGB', (round(3.27 * 64), 384), DA); d = ImageDraw.Draw(im); HH = 384; dinh(); im.save(os.path.join(D, 'mt', 'dinh.webp'), quality=90)
