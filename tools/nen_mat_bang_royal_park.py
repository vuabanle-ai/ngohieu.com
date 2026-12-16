"""Nền "Mặt bằng" Royal Park theo ảnh tổng mặt bằng anh Hiếu gửi (17/12/2026). Chạy: python3 tools/nen_mat_bang_royal_park.py <ảnh gốc>
- Đường, vỉa hè, ô dân cư, sân nhà: dò viền trên ảnh rồi chuyển thành vector (nen-mat-bang.json), phóng hết cỡ vẫn nét.
- Công viên, hồ, sân thể thao, bãi xe: cắt từ ảnh, xoay về khung bản đồ (nen-cong-vien.webp, nền trong suốt).
- Logo đại lý, chữ nhoè trên ảnh không đưa vào. Lô, mã căn, tên đường do sa-ban.js vẽ."""
import sys, os, json, math, cv2, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_royal_park as B
# phép đặt: (px bản đồ z18 - O) -> px ảnh rộng 2.576, dò tự động theo màu lô trên ảnh
O = ((107.108 + 180) / 360 * B.S18, (.5 - math.asinh(math.tan(math.radians(16.8))) / (2 * math.pi)) * B.S18)
A = np.array([[1.72455668, .0119728112, -203.208016], [-.0223395864, 1.72185017, -165.055581]])
im = cv2.imread(sys.argv[1]); s = im.shape[1] / 2576; A = A * s; H, W = im.shape[:2]; u = W / 2296
I = np.linalg.inv(np.vstack([A, [0, 0, 1]]))
z18 = lambda p: np.array([(p[1] + 180) / 360 * B.S18 - O[0], (.5 - math.asinh(math.tan(math.radians(p[0]))) / (2 * math.pi)) * B.S18 - O[1]])
anh = lambda p: A[:, :2] @ z18(p) + A[:, 2]
def nguoc(x, y): X, Y = (x + O[0]) / B.S18, (y + O[1]) / B.S18; return [round(math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y)))), 6), round(X * 360 - 180, 6)]
tu = lambda x, y: nguoc(*(I @ np.array([x, y, 1]))[:2])
def ve(m, ps):
    for p in ps: cv2.fillPoly(m, [np.int32(np.round(np.array([anh(q) for q in p]) * 16))], 1, cv2.LINE_8, 4)
    return m
kk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * max(1, round(r * s)) + 1,) * 2); Z = lambda: np.zeros((H, W), np.uint8)
def lap(m):   # lấp lỗ
    c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); o = np.zeros_like(m); cv2.drawContours(o, c, -1, 1, -1); return o
def vien(m, nho, eps=.75, mem=2.2):   # mặt nạ -> đa giác trơn
    P = 3; f = cv2.GaussianBlur(cv2.copyMakeBorder(m * TR, 8, 8, 8, 8, cv2.BORDER_REPLICATE).astype(np.float32), (0, 0), mem * s); f = cv2.resize(f, None, fx=P, fy=P, interpolation=cv2.INTER_CUBIC); f = (f > .5).astype(np.uint8)
    f[:8 * P] = f[-8 * P:] = 0; f[:, :8 * P] = f[:, -8 * P:] = 0; c, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return [[tu((q[0][0] + .5) / P - 8.5, (q[0][1] + .5) / P - 8.5) for q in cv2.approxPolyDP(k, eps * P * s, True)] for k in c if cv2.contourArea(k) > nho * s * s * P * P]
g = im.astype(int); TB = g.mean(2); lech = np.ptp(g, 2); sang = (TB > 224) & (lech < 14); duong = (lech < 16) & (TB > 100) & (TB < 150)
o = lambda m, x0, y0, x1, y1, v: m.__setitem__((slice(int(y0 * u), int(y1 * u)), slice(int(x0 * u), int(x1 * u))), v)
# chỉ lấy phần trong khung KH, bỏ dải tiêu đề và viền ảnh
KH = ((6, 96), (2290, 96), (2290, 1600), (6, 1600)); TR = Z(); TR[int(96 * u):int(1600 * u), int(6 * u):int(2290 * u)] = 1
# ô dân cư: nền sáng, lấp chữ; bỏ tiêu đề, logo, chú giải, la bàn
dc = sang.astype(np.uint8); o(dc, 0, 0, 2296, 84, 0); o(dc, 0, 84, 284, 314, 1); o(dc, 1560, 1325, 2296, 1612, 1); o(dc, 2120, 90, 2275, 245, 1)
cv2.fillPoly(dc, [np.int32(np.array([(655, 374), (725, 341), (725, 440), (655, 440)]) * s)], 1)   # ghim bản đồ ở khối Tòa án, cắt đúng theo mép vỉa hè
for t in ((66, 360, 152, 422), (0, 955, 62, 1038), (150, 1312, 212, 1390)): o(dc, *t, 1)   # ghim bản đồ, mũi tên
dc = cv2.morphologyEx(dc, cv2.MORPH_OPEN, kk(5)); dc = lap(dc)
# khối có vỉa hè: mọi thứ không phải mặt đường
kh = (~duong).astype(np.uint8); o(kh, 0, 0, 284, 314, 1); o(kh, 1560, 1325, 2296, 1612, 1); o(kh, 2120, 90, 2275, 245, 1); kh = lap(kh); kh = cv2.morphologyEx(kh, cv2.MORPH_OPEN, kk(9))
# sân nhà: lô và dải xanh quanh lô
lo = ve(Z(), [c['p'] for c in B.CAN]); gan = cv2.dilate(lo, kk(26)) > 0; b_, g_, r_ = g[..., 0], g[..., 1], g[..., 2]
xanh = gan & (g_ > 222) & (r_ > 180) & (r_ < 226) & (b_ > 180) & (b_ < 226) & (g_ - r_ > 10); mau = gan & (((r_ > 225) & (g_ > 90) & (g_ < 165) & (abs(b_ - g_) < 30)) | ((r_ > 225) & (g_ > 215) & (b_ < 185)) | ((r_ < 200) & (g_ > 225) & (b_ > 225)))
san = lap(cv2.morphologyEx((lo > 0).astype(np.uint8) | xanh | mau, cv2.MORPH_CLOSE, kk(6))); san = cv2.morphologyEx(san, cv2.MORPH_OPEN, kk(6))
# công viên và bãi xe: giữ ảnh
cv = cv2.dilate(ve(Z(), B.NEN['cay'][:1]), kk(16)) | cv2.dilate(ve(Z(), B.NEN['cay'][1:]), kk(5)); cv2.fillPoly(cv, [np.int32(np.array([(528, 772), (570, 700), (665, 715), (668, 815), (600, 845), (570, 840)]) * u)], 1); cv2.fillPoly(cv, [np.int32(np.array([(1560, 1005), (1585, 993), (1625, 1055), (1600, 1070)]) * u)], 1)
trang = cv2.morphologyEx(((TB > 192) & (lech < 24)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(trang)
cho = np.zeros(n, bool); goc = ve(Z(), B.NEN['cay'])
cho[1:] = [st[i, 4] < 1300 * s * s and max(st[i, 2:4]) < 60 * s for i in range(1, n)]; chu = cho[lab] & (cv2.erode(goc, kk(6)) == 0) & (cv2.dilate(duong.astype(np.uint8), kk(4)) > 0)
anhcv = im.copy(); so = Z(); [cv2.circle(so, (int(x * u), int(y * u)), int(17 * u), 1, -1) for x, y in ((713, 1008), (1271, 355), (853, 707), (580, 797))]; anhcv = cv2.inpaint(anhcv, so, 6, cv2.INPAINT_TELEA); anhcv[cv2.dilate(chu.astype(np.uint8), kk(2)) > 0] = (122, 122, 122)
cv[(cv2.dilate(san, kk(2)) > 0)] = 0
# xoay về khung bản đồ
bb = cv2.boundingRect(cv); gs = [(I @ np.array([x, y, 1]))[:2] for x in (bb[0], bb[0] + bb[2]) for y in (bb[1], bb[1] + bb[3])]; x0, y0 = np.min(gs, 0) - 3; x1, y1 = np.max(gs, 0) + 3
K = 4000 / (x1 - x0); cw, ch = 4000, round((y1 - y0) * K); T = np.vstack([A, [0, 0, 1]]) @ np.array([[1 / K, 0, x0], [0, 1 / K, y0], [0, 0, 1]])
ra = cv2.warpAffine(cv2.bilateralFilter(anhcv, 5, 16, 3), T[:2], (cw, ch), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP); ra = cv2.addWeighted(ra, 1.9, cv2.GaussianBlur(ra, (0, 0), 2.2), -.9, 0)
al = cv2.warpAffine(cv2.GaussianBlur(cv.astype(np.float32), (0, 0), .8 * s), T[:2], (cw, ch), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP); al = np.clip((al - .5) * 4 + .5, 0, 1)
ra[al == 0] = 122; cv2.imwrite(B.DIR + '/nen-cong-vien.webp', np.dstack([ra, (al * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 86]); a, b = nguoc(x0, y0), nguoc(x1, y1)
T2 = lambda x, y: tu(x * u, y * u)
nhan = [('Tòa án nhân dân tỉnh', 640, 372, -24), ('Bệnh viện Mắt Quảng Trị', 497, 1372, -31)] + [('Khu dân cư', *t) for t in ((336, 750, -24), (954, 233, -24), (1195, 130, -24), (1602, 199, -14), (1605, 455, -30), (1737, 387, -30), (1737, 629, -30), (1392, 839, -31), (1082, 1196, -31), (868, 1307, -31), (717, 1368, -31), (1165, 1332, -31))]
day = dict(khung=[T2(*t) for t in KH], he=vien(kh, 1500), nha=vien(dc, 1500), san=vien(san, 700), tttm=B.NEN['tttm'], dv=B.NEN['dv'], anh=[[b[0], a[1]], [a[0], b[1]]],
           nhan=[{'t': t, 'p': T2(x, y), 'g': k + .7} for t, x, y, k in nhan])
json.dump(day, open(B.DIR + '/nen-mat-bang.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: (len(v), sum(map(len, v))) for k, v in day.items() if k in ('he', 'nha', 'san')}, ra.shape, [os.path.getsize(B.DIR + f) >> 10 for f in ('/nen-cong-vien.webp', '/nen-mat-bang.json')], {n: T2(x, y) for n, x, y in (('1', 413, 1167), ('2', 713, 1008), ('3', 1271, 355), ('4', 853, 707), ('5', 580, 797))})
