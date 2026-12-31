#!/usr/bin/env python3
"""Viền tòa A2 trên từng ảnh mặt bằng tầng The CityOn (đơn vị % ảnh như khung căn trong mat-bang.json).
Hợp các khung căn rồi đóng kín hành lang, lõi thang (phép đóng hình thái), lấy đường bao ngoài.
Trang dùng viền này để cắt bản vẽ ốp lên sàn tầng đang chọn: bỏ chữ chú thích ngoài tòa, phủ đủ mọi căn.
Chạy lại sau tools/tai_mat_bang_cityon.py."""
import json, re, os, cv2, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'du-an', 'Imperia-The-Cityon') + '/'
M = json.load(open(D + 'mat-bang.json'))
S = 20   # điểm ảnh mỗi 1%
out = {}
for k, p in M['plans'].items():
    W, H = 100 * S, int(100 * S)
    m = np.zeros((H, W), np.uint8)
    us = list(p['units']) + [u for q in M['plans'].values() if q.get('upper', {}).get('plan') == k for u in q['upper']['units']]
    for u in us:
        if not u.get('s'): continue
        n = np.array([float(v) for v in re.findall(r'-?[\d.]+', u['s'])]).reshape(-1, 2)
        cv2.fillPoly(m, [np.int32(n * S)], 255)
    cv2.rectangle(m, (43 * S, 40 * S), (53 * S, 62 * S), 255, -1)   # lõi thang, sảnh thang máy (cùng khung trang dùng dựng lõi)
    r = int(3.0 * S)   # đóng kín khe hành lang
    k1 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    m2 = cv2.morphologyEx(cv2.copyMakeBorder(m, r, r, r, r, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, k1)[r:-r, r:-r]
    m2 = cv2.bitwise_or(m2, m)
    cs, _ = cv2.findContours(m2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 0.15 * S, True).reshape(-1, 2) / S
    out[k] = [[round(float(x), 3), round(float(y), 3)] for x, y in c]
    print(k, len(out[k]), 'đỉnh')
json.dump(out, open(D + 'vien-mb.json', 'w'), separators=(',', ':'))
