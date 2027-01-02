"""Lớp nền NÉT của sa bàn Ocean Park 1 (anh Hiếu báo 02/01/2027: phóng gần vào khu thấp tầng "mờ quá").
tmb.webp chỉ 2.221 px (1 điểm ảnh ≈ 1,3 m). Sa bàn tổng cũ có sẵn lớp phóng 4 lần du-an/vinhomes-ocean-park/hd4/ (48 mảnh,
10.304 × 7.254 px, Real-ESRGAN, cùng khung nen-ocp1.webp). Script này ghép 48 mảnh, cắt sát ranh khu theo đúng mặt nạ của tmb.webp
(ngoài ranh trong suốt để lộ ảnh vệ tinh) rồi cắt ô 1.024 px ở hai mức: 2 (0,65 m/điểm) và 4 (0,33 m/điểm).
Ghi du-an/vinhomes-ocean-park/chung-cu/net/<mức>-<hàng>-<cột>.webp + tools/ocp1-chung-cu/net.json (4 góc từng ô, mét sa bàn).
Trang chỉ nạp các ô quanh chỗ đang nhìn khi phóng gần (net2, netVe trong template.html).

LƯU Ý: đây là ảnh phóng bằng máy, chỉ làm sắc nét viền lô, đường, cây; chữ nhỏ trên tổng mặt bằng (biển tên đường) vẫn không đọc được.
Có tổng mặt bằng gốc nét hơn của chủ đầu tư thì thay nguồn. Đổi tmb.webp, nen-ocp1*.webp hay hd4/ thì chạy lại, tăng V.
Chạy: python3 tools/ocp1-chung-cu/nen_net.py  rồi dung.py.  Cần numpy, opencv, Pillow."""
import os, json, glob, shutil, numpy as np, cv2
from PIL import Image
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, '..', '..'); CU = os.path.join(R, 'du-an', 'vinhomes-ocean-park'); RA = os.path.join(CU, 'chung-cu', 'net')
V = 1; O = 1024
# 1) khung nền cũ (2576×1814) -> điểm ảnh tmb.webp: khớp SIFT, hai ảnh là cùng một tờ nên chỉ lệch khung
a = cv2.imread(os.path.join(CU, 'nen-ocp1.webp')); n = np.asarray(Image.open(os.path.join(CU, 'chung-cu', 'tmb.webp')).convert('RGBA'))
b = cv2.cvtColor(n[..., :3], cv2.COLOR_RGB2BGR).copy(); b[n[..., 3] < 128] = 255
s = cv2.SIFT_create(nfeatures=30000, contrastThreshold=0.02)
ka, da = s.detectAndCompute(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), None); kb, db = s.detectAndCompute(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), None)
m = cv2.FlannBasedMatcher(dict(algorithm=1, trees=6), dict(checks=80)).knnMatch(da, db, k=2); g = [x for x, y in m if x.distance < .75 * y.distance]
pa = np.float32([ka[x.queryIdx].pt for x in g]); pb = np.float32([kb[x.trainIdx].pt for x in g])
A, mk = cv2.estimateAffine2D(pa, pb, ransacReprojThreshold=3); mk = mk.ravel().astype(bool); e = np.hypot(*((pa[mk] @ A[:, :2].T + A[:, 2]) - pb[mk]).T)
print('khớp nền cũ với tmb.webp: %d điểm, lệch tb %.2f px' % (mk.sum(), e.mean())); assert mk.sum() > 2000 and e.mean() < 1, 'nền cũ và tmb.webp không còn là cùng một tờ: xem lại'
A3 = np.vstack([A, [0, 0, 1]]); T = json.load(open(os.path.join(G, 'tmb.json')))['mat']; M3 = np.array([[T[0], T[2], T[4]], [T[1], T[3], T[5]], [0, 0, 1]]) @ A3   # điểm ảnh nền cũ -> SVG (y xuống)
def met(x, y): q = M3 @ [x, y, 1]; return [round(float(q[0]), 2), round(float(-q[1]), 2)]
# 2) ghép 48 mảnh phóng 4 lần
ms = sorted(glob.glob(os.path.join(CU, 'hd4', '*.webp'))); assert len(ms) == 48
cs = {tuple(map(int, os.path.basename(f)[:-5].split('-'))): Image.open(f).size for f in ms}   # mảnh cao 1.209 hoặc 1.210: cộng dồn theo hàng, cột
xs = [0]; ys = [0]
for c in range(8): xs.append(xs[-1] + cs[0, c][0])
for r in range(6): ys.append(ys[-1] + cs[r, 0][1])
big = np.zeros((ys[-1], xs[-1], 3), np.uint8)
for f in ms:
    r, c = map(int, os.path.basename(f)[:-5].split('-')); big[ys[r]:ys[r + 1], xs[c]:xs[c + 1]] = np.asarray(Image.open(f).convert('RGB'))
K = big.shape[1] / a.shape[1]; KY = big.shape[0] / a.shape[0]; print('ảnh ghép', big.shape[1], '×', big.shape[0], 'gấp', K, round(KY, 4)); assert K == 4 and abs(KY - 4) < .01
# 3) mặt nạ ranh của tmb.webp đưa sang khung ảnh ghép
S = np.diag([K, KY, 1.0]) @ np.linalg.inv(A3)   # điểm ảnh tmb -> điểm ảnh ghép
al = cv2.warpAffine(n[..., 3], S[:2], (big.shape[1], big.shape[0]), flags=cv2.INTER_LINEAR, borderValue=0)
al = cv2.GaussianBlur(al, (0, 0), 1.5)
if os.path.isdir(RA): shutil.rmtree(RA)
os.makedirs(RA); ra = {}; tong = 0
for muc in (2, 4):
    k = muc / K; W, H = round(big.shape[1] * k), round(big.shape[0] * k)
    im = big if muc == K else cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA); am = al if muc == K else cv2.resize(al, (W, H), interpolation=cv2.INTER_AREA)
    ds = []
    for r in range(0, H, O):
        for c in range(0, W, O):
            x1, y1 = min(W, c + O), min(H, r + O); q = am[r:y1, c:x1]
            if (q > 24).mean() < .004: continue
            f = '%d-%d-%d.webp' % (muc, r // O, c // O)
            Image.fromarray(np.dstack([im[r:y1, c:x1], q])).save(os.path.join(RA, f), quality=86, method=6); tong += os.path.getsize(os.path.join(RA, f))
            ky = muc * KY / K; p = [met(c / muc, r / ky), met(x1 / muc, r / ky), met(x1 / muc, y1 / ky), met(c / muc, y1 / ky)]
            ds.append(dict(f=f, p=p, c=[round(sum(z[0] for z in p) / 4, 1), round(sum(z[1] for z in p) / 4, 1)]))
    ra[str(muc)] = ds; print('mức', muc, ':', len(ds), 'ô')
json.dump(dict(v=V, o=ra), open(os.path.join(G, 'net.json'), 'w'), separators=(',', ':'))
print('đã ghi', len(ra['2']) + len(ra['4']), 'ô, %.1f MB' % (tong / 1e6))
