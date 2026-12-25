#!/usr/bin/env python3
"""Cắt ô nét (tiles) cho sa bàn Vinhomes King Park từ PDF vector của chủ đầu tư.

  python3 tools/king_park_net.py <pk.pdf> <TMB_VHKP_261212.pdf> [--chi-tmb]
pk.pdf  = "2. Mặt bằng PK Thời Đại & Hưng Thịnh_Vinhomes King Park.pdf" (Drive MIK KING PARK / 1. MẶT BẰNG + LAY OUT / 1. TMB)
tmb.pdf = "TMB_VHKP_261212.pdf" (tổng mặt bằng bản 12/12/2026, đủ lô 6 phân khu, anh Hiếu gửi 25/12/2026).
Cũng vẽ lại nen-king-park.webp / -nho.webp (ảnh nền toàn dự án) từ bản 12/12.
Ra: du-an/Vinhomes-King-Park/net/<lớp>/<cột>_<hàng>.webp + net/net.json (sa-ban.js nạp ô khi phóng to).
Phép đặt: mét sa bàn -> điểm PDF. mb: mét -> điểm ảnh nen-mo-ban (khung mbc) -> điểm pk.pdf (khớp ORB, lệch < 1 px);
tmb: xem R bên dưới.
"""
import json, os, sys, numpy as np, cv2, pymupdf as fitz
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DA = os.path.join(ROOT, 'du-an', 'Vinhomes-King-Park')
meta = json.load(open(os.path.join(DA, 'lots-king-park.json')))['meta']
W, H = meta['w'], meta['h']
TS = 1024
# mb: mét -> px nen-mo-ban (4097 x 2045) -> px ảnh pk render (zoom z0, gốc x0-200, y0-200) -> pt
MBC = meta['grounds'][1]['corners']; X0, Z0 = MBC[0]; MW, MH = MBC[1][0] - X0, MBC[2][1] - Z0
A_MB = np.array([[1.00060849, -2.94192555e-03, 220.521746], [2.47952477e-03, 1.00071426, 213.884692]])
x0p, y0p, x1p = 2365.5, 1093.4, 6123.7; z0 = 4097 / (x1p - x0p)
def mb_pt(X, Y):
    u, v = (X - X0) / MW * 4097, (Y - Z0) / MH * 2045
    a = A_MB @ np.array([u, v, 1.0])
    return x0p - 200 + a[0] / z0, y0p - 200 + a[1] / z0
# tmb (bản 12/12): trang PDF có khung bản đồ (1903, 173, 4524 x 3254,14 pt). R: mét sa bàn -> mét TMB, khớp viền lô vector
# của 4 phân khu Vinh Hoa, Phú Quý, Lam Viên, Cát Tường (99,8% diện tích lô trùng); Thời Đại, Hưng Thịnh đã có lớp mb phủ.
R = np.array([[1.0028775930, 0.0022266130, -11.4687653], [0.0025152785, 0.9985703230, 2.9226265]])
FX, FY, FW = 1903, 173, 4524
def tmb_pt(X, Y):
    a = R @ [X, Y, 1.0]; return FX + a[0] / W * FW, FY + a[1] / W * FW
LOP = [  # tên, pdf, hàm, px/m, khung mét [x0, z0, x1, z1]
    ('mb', sys.argv[1], mb_pt, 16, [X0, Z0, X0 + MW, Z0 + MH]),
    ('tmb', sys.argv[2], tmb_pt, 10, [0, 0, W, H]),
]
CHI = '--chi-tmb' in sys.argv
out = json.load(open(os.path.join(DA, 'net', 'net.json'))) if CHI else []
if CHI: out = [o for o in out if o['n'] != 'tmb']; LOP = LOP[1:]
# ảnh nền toàn dự án (khung [0, 0, W, H] mét)
pg = fitz.open(sys.argv[2])[0].get_displaylist()
for ten, rw in (('nen-king-park', 6145), ('nen-king-park-nho', 2560)):
    rh = int(round(rw * H / W)); P = np.array([tmb_pt(0, 0), tmb_pt(W, 0), tmb_pt(0, H)]); zz = rw * 1.25 / np.hypot(*(P[1] - P[0]))
    lo = P.min(0) - 4; hi = np.maximum(P.max(0), tmb_pt(W, H)) + 4
    pix = pg.get_pixmap(matrix=fitz.Matrix(zz, zz), clip=fitz.Rect(*lo, *hi), alpha=False)
    img = np.frombuffer(pix.samples, np.uint8).reshape(pix.h, pix.w, pix.n)[..., :3]
    M = cv2.getAffineTransform(np.float32([(p - lo) * zz for p in P]), np.float32([[0, 0], [rw, 0], [0, rh]]))
    t = cv2.warpAffine(img, M, (rw, rh), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(os.path.join(DA, ten + '.webp'), cv2.cvtColor(t, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 85]); print(ten, rw, rh)
for ten, pdf, f, ppm, (bx0, bz0, bx1, bz1) in LOP:
    page = fitz.open(pdf)[0].get_displaylist(); tm = TS / ppm
    nx, ny = int(np.ceil((bx1 - bx0) / tm)), int(np.ceil((bz1 - bz0) / tm))
    d = os.path.join(DA, 'net', ten); os.makedirs(d, exist_ok=True); bo = []
    for j in range(ny):
        for i in range(nx):
            mx, mz = bx0 + i * tm, bz0 + j * tm
            ex, ez = min(tm, bx1 - mx), min(tm, bz1 - mz)   # ô rìa ngắn hơn
            if ten == 'tmb' and mx >= X0 and mz >= Z0 and mx + ex <= X0 + MW and mz + ez <= Z0 + MH: bo.append([i, j]); continue  # lớp mb phủ kín
            pw, ph = int(round(ex * ppm)), int(round(ez * ppm))
            P = np.array([f(mx, mz), f(mx + ex, mz), f(mx, mz + ez)])
            lo, hi = P.min(0) - 4, P.max(0) + 4
            for q in [f(mx + ex, mz + ez)]: lo, hi = np.minimum(lo, np.array(q) - 4), np.maximum(hi, np.array(q) + 4)
            zz = ppm * np.hypot(*(P[1] - P[0])) / ex   # px ảnh / pt
            zz = pw / np.hypot(*(P[1] - P[0]))
            pix = page.get_pixmap(matrix=fitz.Matrix(zz, zz), clip=fitz.Rect(*lo, *hi), alpha=False)
            img = np.frombuffer(pix.samples, np.uint8).reshape(pix.h, pix.w, pix.n)[..., :3]
            src = np.float32([(p - lo) * zz for p in P]); dst = np.float32([[0, 0], [pw, 0], [0, ph]])
            t = cv2.warpAffine(img, cv2.getAffineTransform(src, dst), (pw, ph), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
            if t.std() < 1.5: bo.append([i, j]); continue   # ô trơn một màu
            cv2.imwrite(os.path.join(d, f'{i}_{j}.webp'), cv2.cvtColor(t, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 80])
        print(ten, j + 1, '/', ny, flush=True)
    out.append(dict(n=ten, ppm=ppm, tm=tm, x0=bx0, z0=bz0, x1=bx1, z1=bz1, nx=nx, ny=ny, bo=bo))
out.sort(key=lambda o: o['n'] != 'mb')
json.dump(out, open(os.path.join(DA, 'net', 'net.json'), 'w'), separators=(',', ':'))
