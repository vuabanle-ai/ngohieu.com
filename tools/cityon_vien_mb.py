#!/usr/bin/env python3
"""Viền tòa A2 trên từng ảnh mặt bằng tầng The CityOn (đơn vị % ảnh như khung căn trong mat-bang.json).
Lấy đúng nét tường ngoài trên bản vẽ chủ đầu tư (anh Hiếu 31/12/2026: "cắt cho chuẩn các đường lẹm"):
điểm ảnh là tường (xanh than đậm) hoặc nền màu của căn, gộp với khung căn và lõi thang,
đóng khe hẹp bằng khối vuông (hành lang, đầu hành lang hở được bịt thẳng theo mép tường; giếng trời rộng hơn thì giữ),
lấy đường bao ngoài, đỉnh nắn về góc vuông.
Trang dùng viền này để cắt bản vẽ ốp lên sàn tầng đang chọn. Chạy lại sau tools/tai_mat_bang_cityon.py.
Thêm --xem: ghi ảnh soát /tmp/vien-<khoá>.jpg."""
import json, re, os, sys, cv2, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'du-an', 'Imperia-The-Cityon') + '/'
M = json.load(open(D + 'mat-bang.json'))
XEM = '--xem' in sys.argv
out = {}
for k, p in M['plans'].items():
    im = cv2.imread(D + p['img'].split('?')[0])
    H, W = im.shape[:2]; sx, sy = W / 100, H / 100
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    v, s = hsv[..., 2].astype(int), hsv[..., 1].astype(int)
    toi = ((v < 120) & (im[..., 0] > im[..., 2])).astype(np.uint8) * 255       # tường xanh than (B > R), bỏ chữ đen xám
    toi = cv2.morphologyEx(toi, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))     # bỏ nét gióng 1 px
    mau = ((s > 22) & (v > 140)).astype(np.uint8) * 255                        # nền màu các căn
    can = np.zeros((H, W), np.uint8)
    us = list(p['units']) + [u for q in M['plans'].values() if q.get('upper', {}).get('plan') == k for u in q['upper']['units']]
    for u in us:
        if not u.get('s'): continue
        n = np.array([float(t) for t in re.findall(r'-?[\d.]+', u['s'])]).reshape(-1, 2)
        cv2.fillPoly(can, [np.int32(n * [sx, sy])], 255)
    vung = cv2.dilate(can, np.ones((int(4 * sx), int(4 * sx)), np.uint8))   # chỉ xét quanh tòa, bỏ ô chữ chú thích
    m = cv2.bitwise_and(cv2.bitwise_or(toi, mau), vung)
    m = cv2.bitwise_or(m, can)
    cv2.rectangle(m, (int(43 * sx), int(40 * sy)), (int(53 * sx), int(62 * sy)), 255, -1)   # lõi thang, sảnh thang máy
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)          # bỏ đốm lẻ
    m = np.zeros_like(m); cv2.drawContours(m, [c for c in cs if cv2.contourArea(c) > 400], -1, 255, -1)
    r = int(1.3 * sx)   # khối vuông ~31 px: đóng hành lang, khe giữa hai căn; giếng trời rộng hơn giữ nguyên
    m2 = cv2.morphologyEx(cv2.copyMakeBorder(m, r, r, r, r, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, np.ones((2 * r + 1, 2 * r + 1), np.uint8))[r:-r, r:-r]
    cs, _ = cv2.findContours(m2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)   # lấp lỗ kín (cầu thang, sảnh) trước khi gọt gai
    m2 = np.zeros_like(m2); cv2.drawContours(m2, cs, -1, 255, -1)
    m2 = cv2.morphologyEx(m2, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    cs, _ = cv2.findContours(m2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 2.0, True).reshape(-1, 2).astype(float)
    # nắn cạnh gần ngang / dọc cho thẳng
    n = len(c)
    for i in range(n):
        a, b = c[i], c[(i + 1) % n]
        if abs(a[1] - b[1]) < 4 and abs(a[0] - b[0]) > 8: y = (a[1] + b[1]) / 2; a[1] = b[1] = y
        elif abs(a[0] - b[0]) < 4 and abs(a[1] - b[1]) > 8: x = (a[0] + b[0]) / 2; a[0] = b[0] = x
    out[k] = [[round(x / sx, 3), round(y / sy, 3)] for x, y in c]
    print(k, len(out[k]), 'đỉnh')
    if XEM:
        q = np.zeros_like(m2); cv2.fillPoly(q, [np.int32(c)], 255); o = im.copy(); o[q == 0] = (o[q == 0] * .35).astype(np.uint8)
        cv2.polylines(o, [np.int32(c)], True, (0, 0, 255), 2); cv2.imwrite(f'/tmp/vien-{k}.jpg', o)
json.dump(out, open(D + 'vien-mb.json', 'w'), separators=(',', ':'))
