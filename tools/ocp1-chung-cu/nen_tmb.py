# Nền của sa bàn chung cư Ocean Park 1 (2D và 3D): lấy ảnh "Tổng mặt bằng tiện ích điểm nhấn Vinhomes Ocean Park" (anh Hiếu gửi 31/12/2026)
# khớp SIFT + homography với du-an/The-Senique/vin1/nen.webp chỉ để mượn đường RANH khu của ảnh đó,
# cắt sát ranh khu (ngoài ranh trong suốt để lộ ảnh vệ tinh), che ô tên đơn vị phân phối in trên ảnh.
# Chạy: python3 tools/ocp1-chung-cu/nen_tmb.py <ảnh gốc 2576×1875>   -> du-an/vinhomes-ocean-park/chung-cu/tmb.webp + tools/ocp1-chung-cu/tmb.json
import sys, os, json, math, numpy as np, cv2
from PIL import Image
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, '..', '..'); V1 = os.path.join(R, 'du-an', 'The-Senique', 'vin1')
RA = os.path.join(R, 'du-an', 'vinhomes-ocean-park', 'chung-cu', 'tmb.webp')
RR = 6378137.0; TAM = [11794351, 2392034]; KS = 1 / math.cos(math.radians(21.0013))
KX = math.cos(math.radians(21)) * 111320 / 1e6; KY = 110574 / 1e6
def canh2svg(x, z):   # mét cảnh The Senique -> toạ độ SVG sa bàn 2D (mét, gốc 20,986 / 105,930, y xuống)
    X = TAM[0] + x * KS; Y = TAM[1] - z * KS
    return [(math.degrees(X / RR) - 105.930) * 1e6 * KX, -(math.degrees(2 * math.atan(math.exp(Y / RR)) - math.pi / 2) - 20.986) * 1e6 * KY]
a = cv2.imread(sys.argv[1]); assert a is not None and a.shape[1] == 2576, 'cần ảnh gốc 2576 px'
# che ô tên đơn vị phân phối (không để tên đại lý trên web): tô bằng màu nền quanh ô
CHE = json.load(open(os.path.join(G, 'che.json')))   # [x0, y0, x1, y1] điểm ảnh gốc
mk0 = np.zeros(a.shape[:2], np.uint8)
for x0, y0, x1, y1 in CHE: mk0[y0:y1, x0:x1] = 255
a = cv2.inpaint(a, mk0, 6, cv2.INPAINT_TELEA)
n = np.asarray(Image.open(os.path.join(V1, 'nen.webp'))); al = n[..., 3]; b = cv2.cvtColor(n[..., :3], cv2.COLOR_RGB2BGR).copy(); b[al < 128] = 255
s = cv2.SIFT_create(nfeatures=40000, contrastThreshold=0.02)
ka, da = s.detectAndCompute(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), None); kb, db = s.detectAndCompute(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), None)
m = cv2.FlannBasedMatcher(dict(algorithm=1, trees=6), dict(checks=80)).knnMatch(da, db, k=2); g = [x for x, y in m if x.distance < .78 * y.distance]
pa = np.float32([ka[x.queryIdx].pt for x in g]); pb = np.float32([kb[x.trainIdx].pt for x in g])
H, mk = cv2.findHomography(pa, pb, cv2.RANSAC, 12); mk = mk.ravel().astype(bool)
e = np.hypot(*(cv2.perspectiveTransform(pa[mk][None], H)[0] - pb[mk]).T); print('điểm khớp', mk.sum(), 'lệch tb %.1f px, p90 %.1f px (khung nen.webp, 1 px ≈ 0,96 m)' % (e.mean(), np.percentile(e, 90)))
W, Hh = 2400, round(2400 * b.shape[0] / b.shape[1]); k = W / b.shape[1]
out = cv2.warpPerspective(a, np.diag([k, k, 1]) @ H, (W, Hh), flags=cv2.INTER_LANCZOS4, borderValue=(255, 255, 255))
mat = np.where(cv2.resize(al, (W, Hh), interpolation=cv2.INTER_AREA) > 128, 255, 0).astype(np.uint8)
# bỏ lề giấy trắng dính mép ngoài (ảnh quảng cáo để trắng ngoài đường bao) và các mảnh chú thích rời, để lộ ảnh vệ tinh
trang = ((out.min(2) > 236) & (mat > 0)).astype(np.uint8); nn, lab = cv2.connectedComponents(trang, connectivity=4)
ngoai = cv2.dilate((mat == 0).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; dinh = np.unique(lab[ngoai & (lab > 0)]); mat[np.isin(lab, dinh)] = 0
mat = cv2.morphologyEx(mat, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
nn, lab, st, _ = cv2.connectedComponentsWithStats((mat > 0).astype(np.uint8), connectivity=8); giu = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); mat[lab != giu] = 0
# Mặt nạ ranh đưa ngược về khung ảnh gốc. Ảnh gốc đặt lên sa bàn bằng phép affine PX (điểm ảnh gốc -> mét SVG) đã khớp mặt hồ, kênh OpenStreetMap
# (Ngọc Trai, San Hô, hồ VinUni, kênh phía tây; tâm 56 khối tòa OSM rơi đúng tòa vẽ trên ảnh). KHÔNG dùng phép đặt của vin1/nen.webp cho trang này:
# phép đó khớp quanh The Senique, xuống phía nam (Sapphire 2, Zurich, Paris) lệch 40 – 60 m so với OpenStreetMap, ảnh vệ tinh.
PX = np.array([[1.30911, -0.0106, -44.37624], [-0.02224, 1.31269, -2257.24116]])
m0 = cv2.warpPerspective(mat, np.linalg.inv(np.diag([k, k, 1]) @ H), (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR)
m0 = np.where(m0 > 128, 255, 0).astype(np.uint8); ys, xs = np.nonzero(m0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
c, _ = cv2.findContours(m0, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c = cv2.approxPolyDP(max(c, key=cv2.contourArea), 2, True)[:, 0, :]
ranh = [[round(float(PX[0] @ [x, y, 1]), 1), round(float(PX[1] @ [x, y, 1]), 1)] for x, y in c]
rgba = np.dstack([cv2.cvtColor(a, cv2.COLOR_BGR2RGB), cv2.GaussianBlur(m0, (0, 0), 1.1)])[y0:y1, x0:x1]
Image.fromarray(rgba).save(RA, quality=84, method=6)
t = PX @ [x0, y0, 1]
json.dump({'mat': [round(float(v), 5) for v in (PX[0, 0], PX[1, 0], PX[0, 1], PX[1, 1], t[0], t[1])], 'w': int(x1 - x0), 'h': int(y1 - y0), 'ranh': ranh, 'anh': 'tmb.webp?v=2'}, open(os.path.join(G, 'tmb.json'), 'w'))
print('đã ghi', os.path.normpath(RA), os.path.getsize(RA) // 1024, 'KB', rgba.shape, len(ranh), 'đỉnh ranh')
