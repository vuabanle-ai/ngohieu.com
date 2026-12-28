# Thêm lô của các phân khu chưa có PDF vector vào sa bàn Eco Retreat, dựng từ LỚP CHỮ của mặt bằng chủ đầu tư.
#   python3 tools/eco-retreat/lo_tu_chu.py            (chạy SAU toan_du_an.py, TRƯỚC trang.py)
# Nguồn: các PDF mặt bằng trên Drive đều trên 10 MB, connector không tải được, nên mã căn + diện tích + vị trí nhãn
# được đọc từ lớp chữ của trình xem Drive (mở tệp trong trình duyệt trên máy anh Hiếu). Mỗi tệp tools/eco-retreat/<nguồn>-lo.txt:
#   TIỀN TỐ:số,diện tích,2y,2x;...   (2y, 2x = hai lần toạ độ điểm trang PDF của điểm giữa nhãn mã và nhãn diện tích)
# Mã căn, diện tích chép đúng chữ in. HÌNH LÔ LÀ DỰNG LẠI (minh hoạ): tâm = vị trí nhãn, hướng dãy = láng giềng,
# bề rộng = bước giữa hai tim lô, chiều sâu = diện tích / bề rộng. Đã soát bằng cách vẽ chồng lên ảnh xem trước của trang:
# lệch khoảng 1 - 2 m. Có PDF vector thì đọc lô thật như toan_du_an.py rồi bỏ nguồn tương ứng ở đây.
import json, math, re, sys, collections
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import Polygon
from shapely.strtree import STRtree
D = 'du-an/Eco-Retreat-Long-An/'; T = 'tools/eco-retreat/'
K = json.load(open(T + 'khop-rf.json')); M = np.array(K['M']); bb = K['bbox']; ppm = K['rong'] / (bb[2] - bb[0])
V = json.load(open(D + 'vt.json')); DL = json.load(open(D + 'du-lieu.json'))
TAM = V['tam']; KM = 1 / math.cos(math.radians(V['lat']))
# khung ảnh nền 5000 x 2808 trên trang PDF "TMB Rừng Thông + Rừng Bách" (toan_du_an.py: R, PT2PX)
R0 = (-1155.97, -499.27); PT2PX = 5000 / (2230.74 + 1155.97)


def met(pt):                                               # điểm trang PDF RT+RB -> mét quanh TAM (x đông, z nam)
    a = np.atleast_2d(np.array(pt, float)); px = (a - R0) * PT2PX; s = px @ M[:, :2].T + M[:, 2]
    E = bb[0] + s[:, 0] / ppm; N = bb[3] - s[:, 1] / ppm; return np.c_[(E - TAM[0]) / KM, (TAM[1] - N) / KM]


cr = lambda a, b: a[0] * b[1] - a[1] * b[0]


def hinh(P, A, S):
    """P: tâm nhãn (điểm trang), A: diện tích m², S: mét thật trên một điểm trang (theo kích thước in trên bản vẽ). Trả về 4 góc từng lô (điểm trang) và trục dãy."""
    N = len(P); tr = cKDTree(P); nb = [[] for _ in range(N)]; U = np.zeros((N, 2))
    for i in range(N):
        d, j = tr.query(P[i], k=min(7, N)); j = [b for a, b in zip(d[1:], j[1:]) if a < 15]
        if not j: u = P[tr.query(P[i], k=2)[1][1]] - P[i]; U[i] = u / np.linalg.norm(u); continue
        n1 = j[0]; u = P[n1] - P[i]; u /= np.linalg.norm(u)
        n2 = [b for b in j[1:] if np.dot(P[b] - P[i], u) < 0 and abs(cr(u, (P[b] - P[i]) / np.linalg.norm(P[b] - P[i]))) < .5]
        nb[i] = [n1] + n2[:1]
        if n2: u = P[n1] - P[n2[0]]; u /= np.linalg.norm(u)
        U[i] = u
    dn = [[np.linalg.norm(P[i] - P[j]) for j in nb[i]] for i in range(N)]
    W = np.array([min(d) if d else math.sqrt(A[i] / 1.6) / S for i, d in enumerate(dn)])     # bước giữa hai tim = nửa tổng hai bề rộng
    for _ in range(6):
        W2 = W.copy()
        for i in range(N):
            if nb[i]: W2[i] = min(2 * d - W[j] for d, j in zip(dn[i], nb[i]))
        W = np.clip(W2, 3.5, None)
    Dp = A / (W * S * S)
    for i in range(N):                                     # lô lạ (góc, rẻ quạt): lấy chiều sâu của láng giềng
        if not (8 < Dp[i] * S < 45 and 4 < W[i] * S < 32):
            g = [Dp[j] for j in nb[i] if 8 < Dp[j] * S < 45]; Dp[i] = np.median(g) if g else math.sqrt(A[i] * 1.6) / S; W[i] = A[i] / (Dp[i] * S * S)
    C = P.copy()
    def goc(i):
        u = U[i]; v = np.array([-u[1], u[0]]); c = C[i]; return np.array([c - u * W[i] / 2 - v * Dp[i] / 2, c + u * W[i] / 2 - v * Dp[i] / 2, c + u * W[i] / 2 + v * Dp[i] / 2, c - u * W[i] / 2 + v * Dp[i] / 2])
    for _ in range(4):                                     # hai dãy đấu lưng lấn nhau: cắt bớt phần lấn ở lưng mỗi lô
        G = [Polygon(goc(i)) for i in range(N)]; t = STRtree(G); doi = False
        for i in range(N):
            for j in t.query(G[i]):
                if j <= i or j in nb[i] or i in nb[j]: continue
                x = G[i].intersection(G[j])
                if x.area < .04 * min(G[i].area, G[j].area): continue
                for a, b in ((i, j), (j, i)):
                    v = np.array([-U[a][1], U[a][0]]); pr = [np.dot(np.array(q) - C[a], v) for q in x.exterior.coords]; e = (max(pr) - min(pr)) / 2 + .15
                    if e >= Dp[a] * .45: continue
                    s = 1 if np.mean(pr) > 0 else -1; Dp[a] -= e; C[a] = C[a] - s * v * e / 2; doi = True
        if not doi: break
    return np.array([goc(i) for i in range(N)]), U


def doc(ten):
    L = []
    for l in open(T + ten, encoding='utf8'):
        if ':' not in l or l.startswith('#'): continue
        p, r = l.strip().split(':')
        for t in r.split(';'):
            f = t.split(','); L.append((p + '-' + f[0], f[1], float(f[3]) / 2, float(f[2]) / 2, f[4] if len(f) > 4 else ''))
    return L


def them(ten, s, ra_met, khu, loai, duong, ghi):
    """s: mét thật / điểm trang; ra_met(điểm trang) -> mét trên sa bàn; khu(mã, x, y) -> id phân khu; loai(mã, khu, cột 5 của tệp) -> mã dòng sản phẩm."""
    L = doc(ten); P = np.array([(x[2], x[3]) for x in L]); A = np.array([float(x[1]) for x in L])
    G, U = hinh(P, A, s); lo = []
    for (m, a, x, y, lt), g, u in zip(L, G, U):
        k = khu(m, x, y); pm = ra_met(g); c = pm.mean(0); w = np.linalg.norm(pm[1] - pm[0]); kw = .84 if w < 9 else .72; kd = .56
        n = [c + (q - c) * [1, 1] for q in pm]; ux = (pm[1] - pm[0]) / 2; vx = (pm[3] - pm[0]) / 2
        n = [c - ux * kw - vx * kd, c + ux * kw - vx * kd, c + ux * kw + vx * kd, c - ux * kw + vx * kd]
        r2 = lambda q: [round(float(q[0]), 2), round(float(q[1]), 2)]
        d = a.replace('.', ',')
        lv = loai(m, k, lt); dl = dict(m=m, l=lv[:3] if lv[3:] else lv, k=k, d=d, r=duong(m), g=ghi)
        if lv[3:]: dl['x'] = 1                                   # căn góc hoặc cạnh xẻ khe (màu XK/GÓC trên chú thích)
        lo.append((dict(m=m, l=dl['l'], k=k, p=[r2(q) for q in pm], n=[r2(q) for q in n], c=r2(c)), dl))
    return lo


# ---------- Home Retreat (TMB ECO RETREAT FINAL.pdf, Drive "9. HOME RETREAT"): 1.200 lô Mùa Xuân, Mùa Hạ, Mùa Thu
# Trang này cùng tỉ lệ với PDF RT+RB, chỉ lệch gốc: khớp mép đầu các nhãn tên đường in ở cả hai bản (Mùa Thu 1 - 10, Đại lộ Mùa Thu), sai khoảng 1 pt.
# Lớp chữ ghép sai hộp 2 nhãn (MH1-19 / MH-46A, đã gỡ tay theo vị trí các lô cùng dãy); MT3-174 in "131.3" và "m2" rời nhau; MT-46A bản vẽ in "180.m2".
HR_DOI = (-886.4, -398.5); HR_S = 1.0163       # 1 pt = 1,0163 m theo kích thước in (lô 5 m cách nhau 4,92 pt; DT lô vector Retreat Forest); sa bàn đặt theo vệ tinh ra 0,99 m/pt
def hr_khu(m, x, y):
    p = re.match(r'[A-Z]+', m).group()
    if p == 'MX': return 'xuan'
    if p == 'MH': return 'ha'
    if p == 'MT': return 'thu'
    return 'xuan' if y > 1000 else ('ha' if x < 965 else 'thu')          # VD: Đại lộ Vịnh Đảo, hai bên đường thuộc khu kề bên
HR_LOAI = {'xuan': 'hx', 'ha': 'hh', 'thu': 'ht'}
def hr_duong(m):
    a, n = re.match(r'([A-Z]+)(\d*)', m).groups(); t = {'MX': 'Mùa Xuân', 'MH': 'Mùa Hạ', 'MT': 'Mùa Thu'}.get(a)
    return 'Đại lộ Vịnh Đảo' if a == 'VD' else ('Đường ' + t + ' ' + n if n else 'Đại lộ ' + t)
# ---------- Rừng Phượng (260910 - TMB Rừng Phượng_1.pdf): 325 lô. Trang 1155 x 700 pt, 1 pt = 0,83 m theo kích thước in (lô 9,0 m cách nhau 10,8 pt, lô 6 m cách 7,25 pt).
# Phép đặt: ảnh trang (chụp trình xem Drive ở 200%) khớp SIFT với mặt bằng Rừng Hồng đã có toạ độ (tmb.png của dung.py), 56 điểm, lệch dưới 1 px; lô Rừng Hồng vẽ ngược lên ảnh trang trùng nhà trong phối cảnh.
# Cột 5 của tệp = dòng sản phẩm đọc theo MÀU lô trên ảnh trang, so với ô màu chú thích (tools/eco-retreat/mau_lo.py); thêm "x" = màu XK/GÓC.
RP_T = np.array(json.load(open(T + 'khop-rung-phuong.json'))['T'])
def rp_duong(m):
    a, n = re.match(r'([A-Z]+)(\d*)', m).groups()
    return {'HP': 'Hoa Phượng ' + n, 'TN': 'Hồ Thiên Nga ' + n, 'QT': 'Quảng Trường ' + n if n else 'Đại lộ Quảng Trường'}[a]
# ---------- Retreat Island (TMB RETREAT ISLAND FINAL.pdf): 483 lô. Cùng tỉ lệ với trang Home Retreat, lệch gốc (63,5; 523,7) pt: 9 nhãn tiện ích in ở cả hai bản khớp nhau trong 0,5 pt.
# Trình xem chỉ có ảnh xem trước 1.024 px nên chưa đọc được màu dòng sản phẩm: loại "rix". Tên đường theo chú thích mặt cắt đường: R = Đường Retreat Island, R1 ... R16 = Đường River 1 - 16.
RI_DOI = (HR_DOI[0] + 63.5, HR_DOI[1] + 523.7)
def ri_duong(m):
    a, n = re.match(r'([A-Z]+)(\d*)', m).groups()
    return {'VD': 'Đại lộ Vịnh Đảo', 'MX': 'Đại lộ Mùa Xuân', 'MH': 'Đại lộ Mùa Hạ', 'R': 'Đường River ' + n if n else 'Đường Retreat Island'}[a]
# ---------- Rừng Mai (TMB Rừng Mai.pdf): 285 lô. Trang 1920 x 1080 pt, 1 pt = 0,526 m (lô 7,2 m cách nhau 13,75 pt). Trình xem hiện nét nên dòng sản phẩm đọc theo màu (mau_lo.py):
# msh = shophouse, mth = townhouse (thêm x = XK/GÓC), msd / mss = shop villa đơn lập / song lập, mpd / mps = park villa đơn lập / song lập.
# Phép đặt: ảnh trang khớp SIFT với ảnh nền tổng thể (1.402 điểm), quy về điểm trang Home Retreat (khop-rung-mai.json) rồi đi tiếp như Home Retreat.
RM_T = np.array(json.load(open(T + 'khop-rung-mai.json'))['T'])
def rm_duong(m):
    a, n = re.match(r'([A-Z]+)(\d*)', m).groups()
    return 'Đại lộ Vịnh Đảo' if a == 'VD' else ('Công Viên ' + n if n else 'Đại lộ Công Viên')
NGUON = [('home-retreat-lo.txt', HR_S, lambda g: met(g + HR_DOI), hr_khu, lambda m, k, lt: HR_LOAI[k], hr_duong, 'hr'),
         ('rung-phuong-lo.txt', .83, lambda g: np.c_[g, np.ones(len(g))] @ RP_T.T, lambda m, x, y: 'rp', lambda m, k, lt: lt or 'rpx', rp_duong, 'rp'),
         ('retreat-island-lo.txt', HR_S, lambda g: met(g + RI_DOI), lambda m, x, y: 'ri', lambda m, k, lt: lt or 'rix', ri_duong, 'ri'),
         ('rung-mai-lo.txt', .526, lambda g: met(np.c_[g, np.ones(len(g))] @ RM_T.T + HR_DOI), lambda m, x, y: 'rm', lambda m, k, lt: lt or 'rmx', rm_duong, 'rm')]

moi = []
for ng in NGUON: moi += them(*ng)
ks = {x[0]['k'] for x in moi}
cu = {x['m'] for x in V['lo'] if x.get('k') not in ks}; assert not cu & {x[0]['m'] for x in moi}, 'trùng mã'
assert len({x[0]['m'] for x in moi}) == len(moi)
V['lo'] = [x for x in V['lo'] if x.get('k') not in ks] + [x[0] for x in moi]
DL['can'] = [x for x in DL['can'] if x.get('k') not in ks] + [x[1] for x in moi]
# lô mới không được đè lô đã có (Rừng Hồng, Retreat Forest đọc từ PDF vector)
G0 = [Polygon(x['p']) for x in V['lo'] if x.get('k') not in ks]; t = STRtree(G0); de = 0
for x in moi:
    g = Polygon(x[0]['p'])
    if any(g.intersection(G0[j]).area > 4 for j in t.query(g)): de += 1
print('lô mới', len(moi), collections.Counter(x[0]['k'] for x in moi), '· đè lô vector:', de)
for k in V['khu']:
    ds = [x for x in V['lo'] if x.get('k') == k['id']]
    if k['id'] in ks and ds:
        a = np.array([q for x in ds for q in x['p']]); k['c'] = [round(float((a[:, 0].min() + a[:, 0].max()) / 2)), round(float((a[:, 1].min() + a[:, 1].max()) / 2))]
        k['r'] = round(float(max(np.ptp(a[:, 0]), np.ptp(a[:, 1]) * 1.25) / 2 + 40)); k['n'] = len(ds); k['lo'] = 1
json.dump(V, open(D + 'vt.json', 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(DL, open(D + 'du-lieu.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('khu', [(k['id'], k['c'], k['r'], k.get('n')) for k in V['khu']], '· tổng lô', len(V['lo']))
