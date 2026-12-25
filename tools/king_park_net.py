#!/usr/bin/env python3
"""Cắt ô nét (tiles) cho sa bàn Vinhomes King Park từ PDF vector của chủ đầu tư.

  python3 tools/king_park_net.py <pk.pdf> <tmb.pdf>
pk.pdf  = "2. Mặt bằng PK Thời Đại & Hưng Thịnh_Vinhomes King Park.pdf" (Drive MIK KING PARK / 1. MẶT BẰNG + LAY OUT / 1. TMB)
tmb.pdf = tổng mặt bằng dự án bản 11/2026 (cùng khung nen-king-park.webp)
Ra: du-an/Vinhomes-King-Park/net/<lớp>/<cột>_<hàng>.webp + net/net.json (sa-ban.js nạp ô khi phóng to).
Phép đặt: mét sa bàn -> điểm PDF. mb: mét -> điểm ảnh nen-mo-ban (khung mbc) -> điểm pk.pdf (khớp ORB, lệch < 1 px);
tmb: nen-king-park = tmb.pdf khung (1940, 173, 4524 x 3254,14 pt).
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
FX, FY, FW = 1940, 173, 4524
def tmb_pt(X, Y): return FX + X / W * FW, FY + Y / W * FW
LOP = [  # tên, pdf, hàm, px/m, khung mét [x0, z0, x1, z1]
    ('mb', sys.argv[1], mb_pt, 16, [X0, Z0, X0 + MW, Z0 + MH]),
    ('tmb', sys.argv[2], tmb_pt, 5, [0, 0, W, H]),
]
out = []
for ten, pdf, f, ppm, (bx0, bz0, bx1, bz1) in LOP:
    page = fitz.open(pdf)[0]; tm = TS / ppm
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
json.dump(out, open(os.path.join(DA, 'net', 'net.json'), 'w'), separators=(',', ':'))
