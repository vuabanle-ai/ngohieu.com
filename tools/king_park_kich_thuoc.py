#!/usr/bin/env python3
"""Ghi vị trí các ô kích thước mặt tiền (xanh, in sẵn trong ảnh nền) ra du-an/Vinhomes-King-Park/kich-thuoc.json để sa-ban.js dời ô nào bị ô giá đè.
Dùng: python3 tools/king_park_kich_thuoc.py <pk.pdf> <tmb.pdf>   (chạy lại mỗi khi chạy king_park_net.py)
[chữ, x, z, góc độ, bề rộng m], cao 2,2 m."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); s = open(os.path.join(D, 'king_park_net.py'), encoding='utf-8').read()
g = {'__file__': os.path.join(D, 'king_park_net.py'), '__name__': 'net'}; exec(s[:s.index('\nLOP = [')], g)
V = g['VE']; r = lambda v: round(float(v), 2)
ds = [[t, r(x), r(y), round(float(a), 1), r(V.pill(t).shape[1] / 86 * 2.2)] for t, x, y, a in V.nhan]
json.dump(ds, open(os.path.join(D, '..', 'du-an', 'Vinhomes-King-Park', 'kich-thuoc.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print(len(ds), ds[:3])
