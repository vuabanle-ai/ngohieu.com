#!/usr/bin/env python3
"""Dựng du-an/Masteri-Grand-Coast/hinh-3d.json cho sa bàn 3D (toạ độ điểm ảnh của tong-the.webp):
  toa: {L1: {bao: viền nhà, ngoi: [các mảng giàn mái đỏ trên sân thượng]}}, thap: [nhà thấp tầng xung quanh].
Viền nhà = hợp các căn, hành lang, lõi thang trong mat-bang.json. Mảng giàn mái nhận theo màu đỏ gạch trên ảnh tổng mặt bằng.
Cần: pip install shapely opencv-python-headless numpy. Dùng: python3 tools/build_grand_coast_3d.py"""
import json, os, re
import cv2, numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'du-an', 'Masteri-Grand-Coast')
MB = json.load(open(D + '/mat-bang.json', encoding='utf-8'))
DAT = {k: json.loads('[' + re.sub(r'(?<![\d])\.', '0.', v) + ']') for k, v in re.findall(r'(\w\d): \[([\d., ]+)\]', re.search(r'const DAT = \{(.*?)\};', open(D + '/sa-ban.js', encoding='utf-8').read())[1])}
im = cv2.imread(D + '/tong-the.webp'); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
do = cv2.inRange(hsv, (0, 60, 70), (12, 190, 210))
r1 = lambda ps: [[round(float(x), 1), round(float(y), 1)] for x, y in ps]
toa = {}
for k, (s, tx, ty) in DAT.items():
    t = MB[k]; n = t['nhom'][1 if k[0] == 'L' else 0]
    g = [Polygon(o['s']) for o in n['o']] + [Polygon(t['nen'])] + [Polygon(x) for x in t['loi']]
    u = unary_union([p.buffer(6, join_style=2) for p in g]).buffer(-6, join_style=2)
    if u.geom_type != 'Polygon': u = max(u.geoms, key=lambda a: a.area)
    b = [(x * s + tx, y * s + ty) for x, y in list(Polygon(u.exterior).simplify(3).exterior.coords)[:-1]]
    m = np.zeros(do.shape, np.uint8); cv2.fillPoly(m, [np.int32(b)], 255); m = cv2.erode(m, np.ones((5, 5)))
    m = cv2.morphologyEx(cv2.bitwise_and(m, do), cv2.MORPH_OPEN, np.ones((7, 7))); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5)))
    ng = [cv2.boxPoints(cv2.minAreaRect(c)) for c in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0] if cv2.contourArea(c) > 350]
    toa[k] = {'bao': r1(b), 'ngoi': [r1(x) for x in ng]}; print(k, len(b), len(ng))
hang = [[[880, 95], [1135, 95], [1135, 165], [910, 165], [883, 130]]] + [[[a, 95], [a + 326, 95], [a + 326, 165], [a, 165]] for a in (1160 + 353.5 * i for i in range(6))] + [[[3286, 95], [3540, 95], [3538, 130], [3512, 165], [3286, 165]]]
thap = [{'cao': 17, 'p': p} for p in hang] + [{'cao': 15, 'p': [[275, 690], [440, 540], [490, 590], [350, 715], [590, 830], [560, 870], [290, 765]]},
        {'cao': 15, 'p': [[483, 515], [585, 418], [630, 430], [645, 455], [525, 568]]}, {'cao': 18, 'p': [[335, 120], [455, 4], [490, 4], [585, 95], [450, 245], [350, 165]]}]
json.dump({'ty_le': .18, 'anh': [im.shape[1], im.shape[0]], 'toa': toa, 'thap': thap}, open(D + '/hinh-3d.json', 'w'), separators=(',', ':'))
