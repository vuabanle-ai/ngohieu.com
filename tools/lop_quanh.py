#!/usr/bin/env python3
"""Khối mọi tòa chung cư khác của Vinhomes Ocean Park 1 cho sa bàn 3D Lumière Orient Pearl (du-an/Lumiere-Orient-Pearl/quanh.json).
- Lấy viền tòa, số tầng, kiểu mặt tiền từ du-an/The-Senique/vin1/vin1.json (dựng bằng tools/senique_vin1.py), bỏ các tòa Lumière Orient Pearl.
- Ba tòa The Senique lấy viền từ du-an/The-Senique/toa.json (37 tầng theo trang dự án).
- Đổi toạ độ: mét cảnh Senique -> điểm ảnh nen-ocp1-hd.webp (phép M của senique_vin1.py) -> mét cảnh Lumière (H.ocp trong hinh-3d.json, điểm ảnh -> mét).
Chạy lại sau mỗi lần chạy tools/senique_vin1.py. Mặt tiền dùng chung ảnh du-an/The-Senique/vin1/mt-<kiểu>.webp.
Chạy: python3 tools/lop_quanh.py"""
import json, math, os
import numpy as np
G = os.path.join(os.path.dirname(__file__), '..', 'du-an')
M = np.array([[1.5500955567896322, .01949461718683581, 3346.2065204858736], [-.06191131383889587, 1.5600791495837705, 724.9809720086171]])
V = json.load(open(os.path.join(G, 'The-Senique/vin1/vin1.json')))
A = np.array(json.load(open(os.path.join(G, 'Lumiere-Orient-Pearl/hinh-3d.json')))['ocp'])
doi = lambda p: ((np.asarray(p, float) @ M[:, :2].T + M[:, 2]) @ A[:, :2].T + A[:, 2])
tron = lambda p: [[round(float(a), 1), round(float(b), 1)] for a, b in p]
cao = lambda n: round(5.5 + (n - 1) * 3.3, 1)
LINK = {'Masteri Lakeside': '/du-an/Masteri-Lakeside/', 'The Senique': '/du-an/The-Senique/'}
toa = [{'ma': u['ma'], 'k': u['k'], 't': u['t'], 'm': u['m'], 'h': u['h'], 'p': tron(doi(u['p']))} for u in V['toa'] if u['k'] != 'Lumière Orient Pearl']
K = json.load(open(os.path.join(G, 'The-Senique/toa.json'))); P = K['ppm']
for ma, k in K['toa'].items():
    g = math.radians(k['goc']); c, s = math.cos(g), math.sin(g)
    q = [[x / P + k['x0'], z / P + k['y0']] for x, z in k['vien']]
    q = [[k['x'] + x * c + z * s, k['z'] - x * s + z * c] for x, z in q]          # THREE rotation.y
    toa.append({'ma': k['ten'], 'k': 'The Senique', 't': 37, 'm': 'senique', 'h': cao(37), 'p': tron(doi(q))})
MT = dict(V['mt'])
json.dump({'toa': toa, 'mt': MT, 'link': LINK, 'anh': '/du-an/The-Senique/vin1/'}, open(os.path.join(G, 'Lumiere-Orient-Pearl/quanh.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(toa), 'tòa;', ', '.join(sorted({u['k'] for u in toa})))
# kiểm: viền Palma trong vin1 đổi về phải trùng hinh-3d.json
L = [u for u in V['toa'] if u['ma'] == 'Palma 1'][0]; b = np.array(json.load(open(os.path.join(G, 'Lumiere-Orient-Pearl/hinh-3d.json')))['toa']['L31-1']['bao'])
print('Palma 1 tâm', doi(L['p']).mean(0).round(1), 'so với', b.mean(0).round(1))
