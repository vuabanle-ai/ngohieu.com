#!/usr/bin/env python3
"""Viền sàn tòa Lumière Spring Bay lấy đúng theo nét bản vẽ mặt bằng (anh Hiếu báo 31/12/2026: sàn thừa ở hốc lõm giữa hai căn, dải trước ban công).
Chạy SAU tools/springbay_hinh_3d.py: đọc mb/*.webp + op trong hinh-3d.json, tách khối nhà khỏi nền trắng, ghi lại vien, vienT, op.le (nới viền ảnh ốp, mét) và gọt khung căn tràn ra ngoài.
Chạy: python3 tools/springbay_vien.py [--xem thư-mục]
"""
import json, os, sys, cv2, numpy as np
from PIL import Image
from shapely.geometry import Polygon
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'du-an/Lumiere-Spring-Bay'); XEM = sys.argv[2] if len(sys.argv) > 2 else None
H = json.load(open(f'{D}/hinh-3d.json')); el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
for ma, t in H['toa'].items():
    V = []
    for g in t['nhom']:
        a = np.array(Image.open(f'{D}/mb/{g["mb"]}.webp').convert('RGB')).astype(int); m = (a.min(2) < 249).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, el(2))   # nét mảnh (lan can, hộp máy lạnh, dấu X khoảng trống) không phải khối nhà
        cs, hr = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); f = np.zeros_like(m); cv2.drawContours(f, cs, -1, 1, -1)   # lấp đồ nội thất trắng
        f = cv2.morphologyEx(f, cv2.MORPH_OPEN, el(7))   # bỏ đường gióng, ký hiệu mảnh ngoài nhà
        n, lb, st, _ = cv2.connectedComponentsWithStats(f); f = (lb == 1 + st[1:, 4].argmax()).astype(np.uint8)
        f &= cv2.dilate(cv2.morphologyEx(f, cv2.MORPH_OPEN, el(17)), el(8))   # bỏ hộp kỹ thuật nhỏ nhô ra ngoài tường
        c = max(cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); q = cv2.approxPolyDP(c, 2.2, True)[:, 0]
        A = g['op']['m']; P = Polygon([(A[0] * u + A[1] * v + A[2], A[3] * u + A[4] * v + A[5]) for u, v in q + .5]).buffer(0); V.append(P); g['op']['le'] = .3
        for o in g['o']:
            p = Polygon(o['p']).buffer(0); k = p.intersection(P); k = k if k.geom_type == 'Polygon' else max(k.geoms, key=lambda z: z.area); bo = 1 - k.area / p.area
            if bo > .15: print('  CHÚ Ý', ma, g['mb'], o['c'], 'gọt', round(bo, 3))
            o['p'] = [[round(x, 2), round(z, 2)] for x, z in list(k.simplify(.06).exterior.coords)[:-1]]
        cu = Polygon(t['vien']); print(ma, g['mb'], 'đỉnh', len(q), 'DT viền', round(P.area, 1), '(cũ', round(cu.area, 1), ')')
        if XEM: b = a.astype(np.uint8).copy(); cv2.polylines(b, [q.reshape(-1, 1, 2)], True, (255, 0, 0), 4); Image.fromarray(b).save(f'{XEM}/v-{g["mb"]}.png')
    r = lambda P: [[round(x, 2), round(z, 2)] for x, z in list(P.exterior.coords)[:-1]]
    t['vien'] = r(V[0]); t.pop('vienT', None); k = [{'t': g['t'], 'p': r(P)} for g, P in list(zip(t['nhom'], V))[1:] if P.symmetric_difference(V[0]).area > 3]
    if k: t['vienT'] = k; print('  viền riêng tầng', [x['t'] for x in k])
json.dump(H, open(f'{D}/hinh-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
