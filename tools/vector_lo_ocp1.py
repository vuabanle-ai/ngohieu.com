"""Dò ô lô biệt thự / liền kề trên ảnh x4 (Real-ESRGAN) của tổng mặt bằng OCP1 -> đa giác vector.
Chỉ để VẼ LẠI nét viền cho sắc khi phóng to; vị trí, hình dạng lấy đúng theo ảnh CĐT (không thêm, không bớt lô)."""
import cv2, numpy as np, json, sys
im = cv2.imread('/tmp/tm/base_x4.png')
H, W = im.shape[:2]
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
h, s, v = hsv[..., 0].astype(np.int16), hsv[..., 1].astype(np.int16), hsv[..., 2].astype(np.int16)
CL = {
    'tim': ((h >= 122) & (h <= 152) & (s >= 35) & (s <= 140) & (v >= 140)),
    'xanh': ((h >= 24) & (h <= 44) & (s >= 85) & (v >= 190)),
}
# vùng loại trừ (toạ độ ảnh gốc 2576x1814): khung chú thích trái dưới, bản đồ nhỏ góc phải trên, khối thông tin trái trên
EX = [(0, 1260, 660, 1814), (2060, 0, 2576, 480), (0, 0, 760, 470), (2200, 1590, 2576, 1814), (620, 1380, 800, 1560)]
ex = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in EX: ex[y0 * 4:y1 * 4, x0 * 4:x1 * 4] = 1
COL = {'tim': '#b48fd6', 'xanh': '#d8ee7a'}
out = {}
k3 = np.ones((3, 3), np.uint8)
vb = cv2.blur(v.astype(np.uint8), (21, 21)).astype(np.int16)
line = (v < vb - 14) | (v < 120)          # nét chia lô: tối hơn nền xung quanh
for name, m in CL.items():
    m = (m & (ex == 0) & ~line).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k3)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    polys = []
    for i in range(1, n):
        x, y, w, hh, a = st[i]
        if a < 250 or a > 70000: continue
        if a / (w * hh) < 0.35: continue
        cm = (lab[y:y + hh, x:x + w] == i).astype(np.uint8)
        cm = cv2.copyMakeBorder(cm, 4, 4, 4, 4, cv2.BORDER_CONSTANT, 0)
        cm = cv2.dilate(cm, k3, iterations=2)          # phủ kín nét chia lô
        cs, _ = cv2.findContours(cm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        c = max(cs, key=cv2.contourArea)
        hull = cv2.convexHull(c)
        if cv2.contourArea(c) / max(1, cv2.contourArea(hull)) < 0.78: continue   # cây, vết loang: không phải lô
        (_, _), (rw, rh), _ = cv2.minAreaRect(hull)
        if cv2.contourArea(hull) / max(1, rw * rh) < 0.8: continue          # tán cây tròn: bỏ
        if max(rw, rh) / max(1, min(rw, rh)) > 3.2: continue                 # dải nhiều lô dính nhau: giữ ảnh gốc, không vẽ gộp
        p = cv2.approxPolyDP(hull, 2.0, True)[:, 0, :]
        if len(p) < 3: continue
        polys.append([[round((px + x - 4) / 4, 2), round((py + y - 4) / 4, 2)] for px, py in p])
    # bỏ mảnh vụn nằm lọt trong lô khác (do ký hiệu nhà chia cắt)
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    G = [Polygon(p).buffer(0) for p in polys]
    tree = STRtree(G); keep = []
    for i, g in enumerate(G):
        bad = False
        for j in tree.query(g):
            if j != i and G[j].area > g.area and g.intersection(G[j]).area > 0.5 * g.area: bad = True; break
        if not bad: keep.append(polys[i])
    out[name] = keep
    print(name, len(polys), file=sys.stderr)
json.dump({'col': COL, 'lo': out}, open('/tmp/sr/lo.json', 'w'), separators=(',', ':'))
