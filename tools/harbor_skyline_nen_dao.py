#!/usr/bin/env python3
"""Nền mặt bằng toàn đảo Vũ Yên cho sa bàn The Harbor Skyline (thay ảnh vệ tinh, anh Hiếu yêu cầu 28/12/2026).
  nen-dao.webp       cả đảo + sông + bờ quanh, vẽ từ lo.json (mặt bằng Vinhomes Royal Island của chủ đầu tư đã vector hoá, có toạ độ),
                     sân golf lấy từ tong-mat-bang-net.webp; mép sông theo Esri World Street Map (duong.jpg)
  nen-phoi-canh.webp phối cảnh nhìn từ trên của chủ đầu tư (VinWonders, bến du thuyền, khu biệt thự phía nam, cầu Ngô Quyền), xoá số, chữ
  nen-dao.json       phép đặt hai lớp. Chạy sau harbor_skyline_hinh_3d.py:
  python3 tools/harbor_skyline_nen_dao.py <thư mục có ph.png, src/duong.jpg, A.npy>"""
import json, math, os, sys, cv2, numpy as np
W = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/du-an/The-Harbor-Skyline-Vu-Yen/'; V = R + '/du-an/Vinhomes-Royal-Island-Vu-Yen/'
H = json.load(open(D + 'hinh-3d.json')); TAM = H['tam']; KM = 1 / math.cos(math.radians(H['lat'])); rng = np.random.default_rng(7)
# ---- 1. phối cảnh: xoá số, chữ ----
P = cv2.imread(W + '/ph.png'); h, w = P.shape[:2]; f = 1.1755
m = np.zeros((h, w), np.uint8)
for x, y in ((499, 280), (806, 279), (2212, 853), (447, 1017)): cv2.circle(m, (round(x * f), round(y * f)), 26, 255, -1)
x0, y0, x1, y1 = [round(v * f) for v in (1690, 960, 2500, 1046)]; g = P[y0:y1, x0:x1].astype(int); ch = ((g.min(2) > 150) & (g.max(2) - g.min(2) < 45)).astype(np.uint8) * 255; m[y0:y1, x0:x1] |= cv2.dilate(ch, np.ones((5, 5), np.uint8))
x0, y0, x1, y1 = [round(v * f) for v in (2400, 74, 2500, 154)]; m[y0:y1, x0:x1] = 255
P = cv2.inpaint(P, m, 5, cv2.INPAINT_TELEA)
def va(x, y, dx, dy, r=30):   # chép mảng cỏ bên cạnh
    x, y = round(x * f), round(y * f); k = np.zeros((2 * r, 2 * r), np.float32); cv2.circle(k, (r, r), r - 4, 1, -1); k = cv2.GaussianBlur(k, (7, 7), 2)[..., None]; q = P[y+dy-r:y+dy+r, x+dx-r:x+dx+r].astype(np.float32); P[y-r:y+r, x-r:x+r] = (q * k + P[y-r:y+r, x-r:x+r] * (1 - k)).astype(np.uint8)
va(105, 280, -6, 62)
P = cv2.convertScaleAbs(P, alpha=1.08, beta=8); u, v = np.meshgrid(np.arange(w), np.arange(h))
s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
tg = s((v * 1920 / w - 415) / 60)[..., None]; P = np.clip(P * (1 + .2 * tg) + 9 * tg, 0, 255).astype(np.uint8)   # khu biệt thự trong phối cảnh tối hơn dải dự án: nâng sáng
a = s(u / 150) * s((w - u) / 260) * s(v / 90) * s((h - v) / 150)
cv2.imwrite(D + 'nen-phoi-canh.webp', np.dstack([P, (a * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 80])
# plan px -> mét cảnh. Dải dự án co 0,9 theo chiều đường - sông (như nen-tmb), qua cao tốc thì trả dần về phép khớp khu biệt thự
M = np.array([[4.20058626e-01, -9.03317206e-01, 7.58575449e+02], [9.03317206e-01, 4.20058626e-01, -5.92198118e+02]]); CY = 465 * .461558108 + 29.6058789; k = 1920 / w
def cho(y): return CY + (y - CY) * .9 if y <= 345 else np.interp(y, [345, 430], [CY + (345 - CY) * .9, 430]) if y < 430 else y
def met(x, y): q = M @ [x, cho(y), 1]; return [round((11882000 + q[0] * 1.8 - TAM[0]) / KM, 2), round(-(2376300 - q[1] * 1.8 - TAM[1]) / KM, 2)]
hang = [[round(y / (h * k), 5), met(0, y), met(1920, y)] for y in (0, 345, 430, h * k)]
# ---- 2. cả đảo ----
S = 2.5; X0, Y1, X1, Y0 = 11877000, 2380300, 11887000, 2371800; GW, GH = int((X1 - X0) / S), int((Y1 - Y0) / S)
nuocM = np.float32(cv2.mean(P[60:200, 1900:2300])[:3]) + np.float32([14, 14, 4])
def nhieu(c, r, n): z = cv2.GaussianBlur(rng.normal(0, 1, (GH // c + 2, GW // c + 2)).astype(np.float32), (0, 0), r); z = cv2.resize(z / z.std(), (GW, GH), interpolation=cv2.INTER_CUBIC); return (z * n)[..., None]
# bờ quanh đảo: ruộng, cây minh họa
hx = rng.uniform(0, 1, (9000, 2)) * [GW, GH]; z = np.full((GH, GW), 255, np.uint8); z[np.int32(hx[:, 1]), np.int32(hx[:, 0])] = 0
_, lb = cv2.distanceTransformWithLabels(z, cv2.DIST_L1, 5, labelType=cv2.DIST_LABEL_PIXEL); bm = np.float32([(108, 152, 132), (112, 157, 137), (104, 149, 126), (114, 157, 141), (108, 155, 129), (118, 162, 145)])[rng.integers(0, 6, lb.max() + 1)]
o = bm[lb]; bo = (cv2.morphologyEx(lb.astype(np.float32), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0).astype(np.float32); bo = cv2.GaussianBlur(bo, (0, 0), .8)[..., None] * .3; o = o * (1 - bo) + np.float32([84, 122, 98]) * bo
o = cv2.GaussianBlur(o, (0, 0), 1) + nhieu(2, 1, 5) + nhieu(30, 2, 4)
d = cv2.imread(W + '/src/duong.jpg'); b = d.astype(int); mk = ((b[..., 0] > 215) & (b[..., 0] - b[..., 2] > 22)).astype(np.uint8) * 255; mk = cv2.morphologyEx(mk, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); mk = cv2.morphologyEx(mk, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
q = 12000 / 1211; A = np.float32([[q / S, 0, (11875800 - X0) / S], [0, q / S, (Y1 - 2380500) / S]]); mk = cv2.warpAffine(mk, A, (GW, GH), flags=cv2.INTER_CUBIC).astype(np.float32) / 255; mk = s((cv2.GaussianBlur(mk, (0, 0), 7) - .5) * 5 + .5)[..., None]
nong = np.clip(cv2.GaussianBlur(mk, (0, 0), 14), 0, 1)[..., None]; nc = nuocM * (.86 + .14 * nong) + (1 - nong) * np.float32([44, 46, 20]) + nhieu(2, 1.1, 1.6)
o = o * (1 - mk) + nc * mk
g = json.load(open(V + 'lo.json')); la0, lo0 = g['g']
def px(v):
    y = x = 0; r = []
    for i in range(0, len(v), 2):
        y += v[i]; x += v[i + 1]; aa, bb = la0 + y / 1e6, lo0 + x / 1e6; r.append(((bb * 20037508.342789 / 180 - X0) / S, (Y1 - math.log(math.tan((90 + aa) * math.pi / 360)) / math.pi * 20037508.342789) / S))
    return np.array(r)
def mat(ds, mo=0):
    z = np.zeros((GH, GW), np.uint8)
    for p in ds: cv2.fillPoly(z, [np.int32(np.round(p * 16))], 255, cv2.LINE_AA, 4)
    return (cv2.GaussianBlur(z, (0, 0), mo) if mo else z).astype(np.float32)[..., None] / 255
def son(z, c): global o; o = o * (1 - z) + c * z
cay = np.float32([66, 122, 98]) + nhieu(1, 1.1, 13) + nhieu(6, 1.5, 6); co = np.float32([78, 148, 120]) + nhieu(2, 1, 7)
u8 = (mat([px(g['u'])])[..., 0] * 255).astype(np.uint8); son(cv2.GaussianBlur(cv2.dilate(u8, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (47, 47))), (0, 0), 2).astype(np.float32)[..., None] / 255 * (1 - mk), cay)   # dải ven sông
son(mat([px(g['u'])], .8), np.float32([172, 178, 180]) + nhieu(2, 1, 2))
diem = np.zeros((GH, GW), np.uint8); yy, xx = np.where(u8 > 200); i = rng.integers(0, len(yy), 26000)
for x, y, c in zip(xx[i], yy[i], rng.uniform(1.2, 2.6, len(i))): cv2.circle(diem, (int(x), int(y)), int(round(c)), 255, -1, cv2.LINE_AA)
loai = lambda t: [px(v) for n in g['nen'] if n[0] == t for v in n[1:]]
son(mat(loai('nuoc'), .6), nuocM + np.float32([14, 12, 2]) + nhieu(3, 1, 2)); son(mat(loai('xanh'), .6), cay); son(mat(loai('co'), .6), co)
for t, c in (('hoc', (196, 200, 196)), ('tm', (186, 200, 214)), ('vh', (205, 214, 222))): son(mat(loai(t), .5), np.float32(c) + nhieu(2, 1, 3))
nha = [px(v) for n in g['day'] for v in n[2:]]; son(diem.astype(np.float32)[..., None] / 255 * .8 * (1 - mat(loai('nuoc'))), cay)
lo = [px(l[4]) for l in g['lo']]; mai = []; son(mat([c + (p - c) * 1.12 for p in lo for c in [p.mean(0)]], .7), cay + 8)
for p in lo: c = p.mean(0); mai.append(c + (p - c) * .62)
son(mat([p + [1.2, 1.2] for p in mai], .7) * .45, np.float32([40, 52, 46])); son(mat(mai), np.float32([176, 188, 200]) + nhieu(2, 1, 6))
# sân golf: phần ảnh trong tổng mặt bằng chủ đầu tư
t = cv2.imread(V + 'tong-mat-bang-net.webp'); gb = [(840,380),(905,388),(985,378),(1100,392),(1190,418),(1322,452),(1345,500),(1385,560),(1440,592),(1525,600),(1580,640),(1592,690),(1590,742),(1545,770),(1470,790),(1415,825),(1380,872),(1330,858),(1265,815),(1170,752),(1085,662),(1072,640),(1000,590),(985,545),(935,522),(892,490),(850,420)]
z = np.zeros(t.shape[:2], np.uint8); cv2.rectangle(z, (1158, 676), (1277, 716), 255, -1); cv2.line(z, (1165, 710), (1148, 724), 255, 5); t = cv2.inpaint(t, z, 7, cv2.INPAINT_TELEA); cot = t[560:600, 1300:1420]
t[670:722, 1140:1284] = t[670:722, 1300:1444][:, ::-1]
z = np.zeros(t.shape[:2], np.uint8); cv2.fillPoly(z, [np.int32(gb)], 255); z = cv2.GaussianBlur(z, (0, 0), 2.5)
hs = cv2.cvtColor(t, cv2.COLOR_BGR2HSV); wt = cv2.GaussianBlur(cv2.inRange(hs, (100, 90, 150), (120, 255, 255)), (0, 0), .8)[..., None] / 255.; tr = cv2.dilate(cv2.morphologyEx(cv2.inRange(hs, (0, 0, 222), (180, 26, 255)), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), np.ones((7, 7), np.uint8)); t[tr > 0] = (176, 182, 184); t = t.astype(np.float32); xam = t.mean(2, keepdims=True); t = xam + (t - xam) * .62 + [10, 2, -10]; t = (t * 1.02 + 8) * (1 - wt) + (nuocM + [14, 12, 2]) * wt
B = np.load(W + '/A.npy').copy(); B = np.vstack([B, [0, 0, 1]]); B = np.array([[3 / S, 0, (11877800 - X0) / S], [0, 3 / S, (Y1 - 2379300) / S]]) @ np.vstack([B[:2], [0, 0, 1]])
son(cv2.warpAffine(z, B, (GW, GH), flags=cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255, cv2.warpAffine(t.astype(np.float32), B, (GW, GH), flags=cv2.INTER_CUBIC))
o = np.clip(o, 0, 255).astype(np.uint8); cv2.imwrite(D + 'nen-dao.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 80])
json.dump({'dao': [round((X0 - TAM[0]) / KM, 2), round((TAM[1] - Y1) / KM, 2), round((X1 - TAM[0]) / KM, 2), round((TAM[1] - Y0) / KM, 2)], 'pc': hang}, open(D + 'nen-dao.json', 'w'), separators=(',', ':'))
# tên tiện ích của đại đô thị, đặt trên phối cảnh
gx = math.degrees(math.atan2(met(100, 200)[1] - met(0, 200)[1], met(100, 200)[0] - met(0, 200)[0])); TEN = [('Công viên VinWonders', 372, 150), ('Bến du thuyền Royal Marina', 592, 262), ('Học viện cưỡi ngựa Hoàng Gia', 150, 330), ('Cầu Ngô Quyền', 1500, 575), ('Sông Cấm', 1560, 700)]
H['duong'] = [d for d in H['duong'] if d['ten'] not in {t[0] for t in TEN}] + [{'ten': t, 'p': met(x, y), 'g': round(gx + (24 if t.startswith('Cầu') else -38 if t.startswith('Sông') else 0), 1)} for t, x, y in TEN]
json.dump(H, open(D + 'hinh-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
if '--xem' in sys.argv:
    e = o.copy(); K = lambda p: [(p[0] * KM + TAM[0] - X0) / S, (Y1 - TAM[1] + p[1] * KM) / S]
    for i in range(3):
        yy = [hang[i][0] * h, hang[i + 1][0] * h]; T = cv2.getPerspectiveTransform(np.float32([[0, yy[0]], [w, yy[0]], [w, yy[1]], [0, yy[1]]]), np.float32([K(hang[i][1]), K(hang[i][2]), K(hang[i + 1][2]), K(hang[i + 1][1])])); z = np.zeros((h, w), np.float32); z[int(yy[0]):int(np.ceil(yy[1]))] = a[int(yy[0]):int(np.ceil(yy[1]))]
        al = cv2.warpPerspective(z, T, (GW, GH))[..., None]; e = (e * (1 - al) + cv2.warpPerspective(P, T, (GW, GH)) * al).astype(np.uint8)
    cv2.imwrite(W + '/xem.jpg', e[500:3000, 300:3500])
