#!/usr/bin/env python3
"""Capital Square Đà Nẵng: nắn phối cảnh tổng mặt bằng chủ đầu tư (tong-mat-bang.jpg) về toạ độ mét của canh.json
để trải lên nền sa bàn 3D (chân các tòa), cắt sát ranh dự án, ngoài ranh trong suốt để lộ ảnh vệ tinh.
Phép đặt: homography khớp tâm 14 tòa + TTTM trên ảnh (TAM, điểm ảnh, đo tay) với tâm khối trong canh.json (lệch trung bình khoảng 2,5 m).
Chữ tên đường nằm vắt qua ranh (Ngô Quyền, Nguyễn Công Trứ, Đường giao thông 15 mét) được xoá khỏi mặt đường trước khi cắt.
Chạy: python3 tools/capital_square_phoi_canh.py  ->  du-an/Capital-Square-Da-Nang/phoi-canh.webp + khoá `pc` trong canh.json
Cần: numpy, opencv, Pillow."""
import json, os, numpy as np, cv2
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'Capital-Square-Da-Nang') + '/'
TAM = {'C2': (548, 503), 'C1': (727, 515), 'C3': (577, 690), 'C4': (937, 420), 'C5': (1120, 385), 'C6': (1035, 640), 'C7': (1210, 590),
       'S3': (977, 855), 'S4': (990, 1015), 'S1': (577, 858), 'S2': (577, 1022), 'S5': (1245, 840), 'S6': (1300, 985), 'S7': (1365, 1135), 'T': (780, 670)}
# vùng có chữ tên đường vắt qua ranh (điểm ảnh): chỉ xoá điểm sáng, ít màu (chữ trắng trên mặt đường)
CHU = [[(1255, 380), (1330, 360), (1500, 800), (1420, 840)],                       # Đại lộ Ngô Quyền
       [(990, 1170), (1060, 1150), (1470, 1330), (1420, 1380)], [(1008, 1176), (1058, 1176), (1058, 1222), (1008, 1222)],   # Đ.Nguyễn Công Trứ
       [(430, 335), (830, 335), (830, 378), (430, 378)],                           # Đường giao thông 15 mét
       [(1500, 1040), (1700, 1040), (1700, 1360), (1500, 1360)]]                   # mũi tên "30 phút Hội An"
SO = [(530, 490), (727, 517), (592, 690), (937, 407), (1120, 353), (1037, 640), (1210, 585), (587, 858), (590, 1023), (1270, 828), (1320, 985), (1385, 1135)]   # ô số tòa trên mái
PXM, LE, MO = 4, 3, 5          # điểm ảnh mỗi mét, lề quanh ranh (m), độ mờ mép (điểm ảnh)

K = json.load(open(D + 'canh.json'))
ids = list(TAM)
M = np.array([np.mean(K['tttm'] if i == 'T' else K['vien'][i], 0) for i in ids], np.float32)
P = np.array([TAM[i] for i in ids], np.float32)
H, _ = cv2.findHomography(M, P, 0)                                   # mét -> điểm ảnh
e = cv2.perspectiveTransform(M[None], H)[0] - P
print('lệch tâm tòa (điểm ảnh):', round(float(np.sqrt((e ** 2).sum(1).mean())), 1))

im = cv2.imread(D + 'tong-mat-bang.jpg')
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
vung = np.zeros(im.shape[:2], np.uint8)
for p in CHU: cv2.fillPoly(vung, [np.array(p, np.int32)], 255)
chu = ((hsv[..., 2] > 150) & (hsv[..., 1] < 90) & (vung > 0)).astype(np.uint8) * 255
chu = cv2.dilate(chu, np.ones((7, 7), np.uint8))
im = cv2.inpaint(im, chu, 6, cv2.INPAINT_TELEA)
# số thứ tự tòa 1 – 14 của bản vẽ (ô tròn màu kem trên mái): xoá, vì web gọi tòa theo mã C1 … S7, để hai kiểu số cạnh nhau dễ nhầm
so = np.zeros(im.shape[:2], np.uint8); xam = cv2.medianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 5)
for x, y in SO:
    c = cv2.HoughCircles(xam[y - 50:y + 50, x - 50:x + 50], cv2.HOUGH_GRADIENT, 1, 100, param1=80, param2=14, minRadius=14, maxRadius=24)
    cx, cy, cr = (x - 50 + c[0][0][0], y - 50 + c[0][0][1], c[0][0][2]) if c is not None else (x, y, 21)
    if np.hypot(cx - x, cy - y) > 14: cx, cy, cr = x, y, 21      # dò lệch sang vật khác thì lấy vị trí đo tay
    cv2.circle(so, (int(round(cx)), int(round(cy))), int(cr) + 5, 255, -1)
im = cv2.inpaint(im, so, 5, cv2.INPAINT_TELEA)

r = np.array(K['ranh'], np.float32)
x0, z0 = r.min(0) - LE; x1, z1 = r.max(0) + LE
W, Hh = int(round((x1 - x0) * PXM)), int(round((z1 - z0) * PXM))
A = np.array([[1 / PXM, 0, x0], [0, 1 / PXM, z0], [0, 0, 1]])        # điểm ảnh ra -> mét
ra = cv2.warpPerspective(im, np.linalg.inv(H @ A), (W, Hh), flags=cv2.INTER_CUBIC)
mat = np.zeros((Hh, W), np.uint8)
cv2.fillPoly(mat, [np.round((r - [x0, z0]) * PXM).astype(np.int32)], 255)
mat = cv2.GaussianBlur(cv2.erode(mat, np.ones((MO, MO), np.uint8)), (0, 0), MO / 2)
Image.fromarray(np.dstack([cv2.cvtColor(ra, cv2.COLOR_BGR2RGB), mat])).save(D + 'phoi-canh.webp', quality=88, method=6)
K['pc'] = {'anh': 'phoi-canh.webp', 'k': [round(float(v), 2) for v in (x0, z0, x1, z1)]}
s = json.dumps(K, ensure_ascii=False, separators=(',', ':'))
open(D + 'canh.json', 'w').write(s)
print('phoi-canh.webp', W, Hh, os.path.getsize(D + 'phoi-canh.webp') // 1024, 'KB')
