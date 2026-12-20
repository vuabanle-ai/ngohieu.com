"""Phối cảnh Masteri Grand Coast đặt lên bản đồ toàn khu Vin 2 & Vin 3 (nút "Vin 2 & Vin 3").
Cắt tong-the.webp (phối cảnh chủ đầu tư nhìn từ trên cao) phần khu đất 7 tòa + dãy shophouse phía đông,
bỏ phần hồ, làm mờ mép, rồi tính phép đặt (affine) sang toạ độ mét của Ocean-City/lots-ocean-city.json.
Phép đặt khớp tâm 7 tòa trên phối cảnh (DAT + khung trong mat-bang.json) với 7 hình tòa in trên mặt bằng OCP2,
sai lệch dưới 5 m.
Chạy: python3 tools/phoi_canh_khu_grand_coast.py -> du-an/Masteri-Grand-Coast/khu/phoi-canh.webp, in ra ma trận
để dán vào PC trong khu/khu.js.
"""
import os, numpy as np
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'Masteri-Grand-Coast')
# tâm khung 7 tòa trên tong-the.webp (px) và trên mặt bằng OCP2 (mét)
SRC = [(960, 443), (1406, 719), (1855, 443), (2454, 719), (3091, 443), (3415, 719), (3806, 443)]  # L1 Z1 L2 Z2 L3 Z3 L4
DST = [(2552, 3304), (2547, 3388), (2620, 3455), (2615, 3566), (2698, 3650), (2682, 3723), (2755, 3774)]
CAT = (600, 0, 4120, 1010)  # x0 y0 x1 y1: từ đường đầu bắc đến đường cuối nam, tới hết đường ven hồ
X = np.hstack([np.array(SRC, float), np.ones((7, 1))])
A, *_ = np.linalg.lstsq(X, np.array(DST, float), rcond=None); A = A.T
print('sai lệch (m):', np.round(np.abs(X @ A.T - DST).max(), 1))
im = Image.open(f'{R}/tong-the.webp').convert('RGB').crop(CAT)
w, h = im.size; m = Image.new('L', (w, h), 0); f = 22
m.paste(255, (f, f, w - f, h - f)); m = m.filter(ImageFilter.GaussianBlur(f / 2))
im.putalpha(m)
im.save(f'{R}/khu/phoi-canh.webp', quality=84, method=5)
x0, y0 = CAT[:2]
e, g = A[0, 2] + A[0, 0] * x0 + A[0, 1] * y0, A[1, 2] + A[1, 0] * x0 + A[1, 1] * y0
print('PC =', [round(v, 6) for v in (A[0, 0], A[1, 0], A[0, 1], A[1, 1], e, g)], 'w,h =', w, h)
