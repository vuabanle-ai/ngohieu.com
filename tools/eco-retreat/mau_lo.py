# Đọc dòng sản phẩm của từng lô theo MÀU trên ảnh trang mặt bằng (ảnh ghép từ ảnh chụp trình xem Drive), ghi vào cột 5 của tệp <nguồn>-lo.txt.
#   python3 tools/eco-retreat/mau_lo.py <nguồn>-lo.txt <ảnh trang.png> <rộng trang pt> <cao trang pt> <mét/pt> "<mã>=<x>,<y>;..."   (toạ độ ô màu chú thích, điểm trang)
#   tham số thứ 7 (tuỳ chọn): "<mã căn>=<mã loại>;..." cho căn đã soát bằng mắt.
# Chỉ gán khi màu lô gần hẳn một ô chú thích (khoảng cách Lab tới ô gần nhất không quá 0,7 lần khoảng cách tới ô thứ hai); còn lại để trống và in ra để soát tay.
# Rừng Phượng 28/12/2026: 324/325 lô tự rõ; HP6-16A soát tay (lô giữa dãy, màu điển hình). Diện tích trung vị từng nhóm khớp chú thích (vườn 81 m², đại lộ 7,2 x 20 = 144 m², 6 x 30 = 180 m²).
import sys, re, numpy as np, cv2
sys.path.insert(0, 'tools/eco-retreat')
ten, anh, pw, ph, s, chu = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
F = cv2.imread(anh); sx = F.shape[1] / pw; sy = F.shape[0] / ph; lab = lambda bgr: cv2.cvtColor(np.uint8([[bgr]]), cv2.COLOR_BGR2LAB)[0, 0].astype(float)
def mau(poly, k=.62):
    c = poly.mean(0); q = (c + (poly - c) * k) * [sx, sy]; x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int) + 1
    m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.int32(np.round(q - [x0, y0]))], 1); px = F[y0:y1, x0:x1][m > 0].astype(float)
    if len(px) < 6: return None
    v = px.max(1); px = px[v >= np.percentile(v, 60)]        # 40% điểm sáng nhất = nền lô (bỏ chữ, viền)
    return lab(np.median(px, 0))
CH = {}
for it in chu.split(';'):
    k, v = it.split('='); x, y = map(float, v.split(',')); p = F[int(y * sy) - 2:int(y * sy) + 3, int(x * sx) - 3:int(x * sx) + 4].reshape(-1, 3); CH[k] = lab(np.median(p, 0)); print('ô chú thích', k, np.median(p, 0)[::-1])
import importlib.util
src = open('tools/eco-retreat/lo_tu_chu.py').read(); src = src[:src.index('# ---------- Home Retreat')]; g = {}; exec(compile(src, 'lo_tu_chu', 'exec'), g)
L = g['doc'](ten.split('/')[-1]); P = np.array([(x[2], x[3]) for x in L]); A = np.array([float(x[1]) for x in L]); G, U = g['hinh'](P, A, s)
kq = {}; mo = []
for x, r in zip(L, G):
    c = mau(r)
    if c is None: mo.append(x[0]); continue
    d = sorted((np.linalg.norm(c - v), k) for k, v in CH.items())
    if d[0][0] <= .7 * d[1][0] or d[0][1][:3] == d[1][1][:3]: kq[x[0]] = d[0][1]      # hai ô gần nhất cùng một dòng (điển hình / XK-góc): lấy ô gần hơn
    else: mo.append((x[0], d[0][1], round(d[0][0], 1), d[1][1], round(d[1][0], 1)))
for it in (sys.argv[7].split(';') if len(sys.argv) > 7 else []):      # căn chưa rõ, đã soát bằng mắt trên ảnh trang
    k, v = it.split('='); kq[k] = v; mo = [x for x in mo if (x[0] if isinstance(x, tuple) else x) != k]
import collections; print(collections.Counter(kq.values())); print('chưa rõ', len(mo), mo[:40])
DT = collections.defaultdict(list)
for x in L: DT[kq.get(x[0], '?')].append(float(x[1]))
print('DT trung vị từng nhóm', {k: float(np.median(v)) for k, v in DT.items()})
out = []
for l in open(ten, encoding='utf8'):
    if ':' not in l or l.startswith('#'): out.append(l.rstrip('\n')); continue
    p, r = l.strip().split(':'); it = []
    for t in r.split(';'):
        f = t.split(',')[:4]; f.append(kq.get(p + '-' + f[0], '')); it.append(','.join(f))
    out.append(p + ':' + ';'.join(it))
open(ten, 'w', encoding='utf8').write('\n'.join(out) + '\n')
