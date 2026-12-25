"""Nối cầu đại lộ Hưng Đông giữa Ocean Park 3 và The Fullton (25/12/2026, anh Hiếu: "chỉnh lại nối vào").

Mặt bằng CĐT vẽ rút gần chỗ cầu nên nhánh bắc phải đặt riêng (quanh/nhanh-bac.js), hai nửa cầu bị lệch nhau.
Công cụ này (1) xoá đoạn cầu gãy phía nam trong nen-ocp3 và ô nét, (2) vẽ đoạn đường cong nối liền -> quanh/cau-hung-dong.webp.
Đoạn nối là minh hoạ. Chạy lại an toàn (xoá lần hai không đổi gì).  python3 tools/noi_cau_fullton.py [--xem anh.png]
"""
import json, os, sys
import cv2, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/du-an/'
D = json.load(open(R + 'vinhomes-ocean-park-2/quanh/nen-cc.json')); T = D['t3']; G3 = np.array(D['g3'], float)
BAC = np.array([[11795601.89, 2389557.71], [11798355.73, 2389557.71], [11798355.83, 2386028.06], [11795602.0, 2386027.95]])
TS, W, H, HANG = T['ts'], T['w'], T['h'], 16
X0, Y0, S = 11797349.01110871, 2388295.68715631, .2 * 2000 / 1932          # khung vẽ: điểm k -> mét web mercator
met = lambda p: np.array([X0 + p[0] * S, Y0 - p[1] * S])
def P(g, u, v): return g[0]*(1-u)*(1-v) + g[1]*u*(1-v) + g[2]*u*v + g[3]*(1-u)*v
def uv(g, m):
    p = np.array([.5, .5])
    for _ in range(15):
        J = np.array([P(g, p[0]+1e-4, p[1]) - P(g, *p), P(g, p[0], p[1]+1e-4) - P(g, *p)]).T / 1e-4
        p = p - np.linalg.solve(J, P(g, *p) - m)
    return p
def bz(p, n=80):
    t = np.linspace(0, 1, n)[:, None]; p = np.array(p, float)
    return (1-t)**3*p[0] + 3*t*(1-t)**2*p[1] + 3*t*t*(1-t)*p[2] + t**3*p[3]
TRAI = np.vstack([[[905, 795]], bz([[848, 935], [796, 1054], [902, 1326], [850, 1445]])])
PHAI = np.vstack([[[1092, 795]], bz([[1032, 935], [950, 1118], [925, 1422], [843, 1610]])])
XOA = np.vstack([PHAI[PHAI[:, 1] > 1340], [[1400, 1610], [1400, 980], [700, 980], [700, 1300], [828, 1352]]])   # phần cầu gãy phía nam

def xoa(path, goc, u0, v0, u1, v1):
    i = cv2.imread(path, -1); 
    if i is None: return
    h, w = i.shape[:2]
    if i.shape[2] == 3: i = np.dstack([i, np.full((h, w), 255, np.uint8)])
    q = np.array([[(a - u0) / (u1 - u0) * w, (b - v0) / (v1 - v0) * h] for a, b in (uv(goc, met(p)) for p in XOA)])
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round(q * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    if v0 == 0: m[:int(HANG * TS / H * h) - 2] = 0         # ảnh cả khu: phần trên thuộc nhánh bắc, giữ nguyên
    if not (m & (i[..., 3] > 0) * np.uint8(255)).any(): return
    i[..., 3] = (i[..., 3].astype(int) * (255 - m) // 255).astype(np.uint8); cv2.imwrite(path, i, [cv2.IMWRITE_WEBP_QUALITY, 90]); print('xoá', os.path.basename(path))

def ve():
    K = 6; a, b = 720, 780; w, h = 420, 860                      # khung ảnh theo điểm k
    f = lambda pts: np.round((np.array(pts, float) - [a, b]) * K * 16).astype(np.int32)
    im = np.zeros((h * K, w * K, 3), np.uint8) + 255; al = np.zeros((h * K, w * K), np.uint8)
    cv2.fillPoly(al, [f(np.vstack([TRAI, PHAI[::-1]]))], 255, cv2.LINE_AA, 4)
    BO = bz([[868, 1235], [856, 1300], [838, 1340], [796, 1392]])   # vai đường nối vào mũi ô TMDV
    cv2.fillPoly(al, [f(np.vstack([BO, [[815, 1378], [850, 1400], [900, 1400], [900, 1235]]]))], 255, cv2.LINE_AA, 4)
    al = cv2.GaussianBlur(al, (0, 0), 3 * K / 2)
    y = np.arange(h * K) / K + b; al = (al * np.clip((y - 800) / 12, 0, 1)[:, None]).astype(np.uint8)       # mờ dần vào phần cầu có sẵn
    def net(pts, day, mau, lan=None):
        pts = np.array(pts, float)
        doan = [pts] if lan is None else []
        if lan:
            d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
            for s in np.arange(lan[2], d[-1] - lan[0], lan[1]): doan.append(np.array([[np.interp(x, d, pts[:, j]) for j in (0, 1)] for x in np.linspace(s, s + lan[0], 5)]))
        for q in doan:
            cv2.polylines(im, [f(q)], False, mau, int(day * K), cv2.LINE_AA, 4); cv2.polylines(al, [f(q)], False, 255, int(day * K), cv2.LINE_AA, 4)
    den = (4, 5, 7); do = (39, 34, 237)
    net([[899, 800], [842, 951], [788, 975]], 25, den); net([[1100, 800], [1032, 960], [1062, 1012]], 25, den)      # lan can hai đầu cầu
    def le(E, dx): 
        n = np.gradient(E, axis=0); n = np.c_[-n[:, 1], n[:, 0]] / np.hypot(*n.T)[:, None]; return E + n * dx
    t = le(TRAI[2:], -22); t = np.vstack([[[924, 822]], t[t[:, 1] < 1250], BO[BO[:, 1] > 1275]])
    ph = le(PHAI[2:], 9); ph = np.vstack([[[1077, 818]], ph[(ph[:, 1] > 960) & (ph[:, 1] < 1585)]])
    net(t, 12, do, (12, 46.5, 0)); net(ph, 12, do, (12, 46.5, 0))
    out = cv2.resize(np.dstack([im, al]), (w * 3, h * 3), interpolation=cv2.INTER_AREA)
    cv2.imwrite(R + 'vinhomes-ocean-park-2/quanh/cau-hung-dong.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 92])
    return [[round(float(v), 2) for v in met(p)] for p in ([a, b], [a + w, b], [a + w, b + h], [a, b + h])]

if __name__ == '__main__':
    O3 = R + 'vinhomes-ocean-park-3/'
    for n in ('nen-ocp3', 'nen-ocp3-nho'): xoa(O3 + n + '.webp', G3, 0, 0, 1, 1)
    for r in (16, 17):
        for q in range(18, 25):
            p = f'{O3}tiles/nen-ocp3/{r}_{q}.webp'
            if os.path.exists(p): xoa(p, G3, q * TS / W, r * TS / H, min(1, (q + 1) * TS / W), min(1, (r + 1) * TS / H))
    print('goc:', json.dumps(ve()))
