#!/usr/bin/env python3
"""Khối các tòa cao tầng Vinhomes Global Gate Cổ Loa cho sa bàn chung (assets/sa-ban-cc.js, tuỳ chọn `canh`).

Đổi du-an/Vinhomes-Global-Gate-Co-Loa/quanh/quanh.json (mét trên bản đồ khu, do tools/co_loa_quanh.py dựng) sang mét quanh tâm web mercator,
cùng định dạng du-an/Ecopark-Hung-Yen/toan-khu-3d.json:
  {tam, lat, tang{h1,h}, toa{'da·TOA':{ten,vien,n,mt?}}, kt{'da·TOA':{d3,khu}}}
Bản đồ khu -> ảnh vệ tinh bằng GEO của sa bàn Cổ Loa (kiểm với khung tòa OpenStreetMap: Sunset, Sunrise, Skyline,
Cityline lệch 5 – 20 m). Số tầng `n` quy từ chiều cao khối của quanh.json (tầng 3,3 m), chỉ để dựng chiều cao.
Chạy: python3 tools/co_loa_toan_khu_3d.py  -> du-an/Vinhomes-Global-Gate-Co-Loa/quanh/toan-khu-3d.json"""
import json, math, os
import numpy as np
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R0 + '/du-an/'; RA = D + 'Vinhomes-Global-Gate-Co-Loa/quanh/'
WK, HK = 3975.4, 3180.3; RR = 20037508.342789244; N = 256 * 2 ** 15
A = np.array([[.169670588, .14496093], [-.14496093, .169670588]]); B = np.array([132.871, 114.0515]) + np.array([26017, 14419]) * 256
G = json.load(open(D + 'Masteri-Grand-Avenue/hinh-3d.json')); TAM = G['tam']; LAT = G['lat']; KC = 1 / math.cos(math.radians(LAT))
def met(x, z):  # bản đồ khu -> mét quanh tâm
    px = A @ np.array([x + WK / 2, z + HK / 2]) + B
    mx, my = px[0] / N * 2 * RR - RR, RR - px[1] / N * 2 * RR
    return [round((mx - TAM[0]) / KC, 2), round((TAM[1] - my) / KC, 2)]
Q = json.load(open(RA + 'quanh.json', encoding='utf-8'))
H1, HT = 4.5, 3.3; V = 'v=3'
TOA, KT = {}, {}
MT = {k: {'url': f'/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/mt-{k}.webp?{V}', 'rong': w} for k, w in Q['rong'].items()}
MT['ks'] = {'url': f'/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/mt-ks.webp?{V}', 'rong': 8.5, 'tang': 11.4 / HT}
for t in Q['toa']:
    if t['mt'] == 'ep': t['mt'] = 'mga'     # mặt đứng ep vẽ bằng canvas trong quanh.js, ở đây chỉ là bản dự phòng
    da = Q['da'][t['da']]; n = max(1, round((t['h'] - H1) / HT) + 1); k = f"{t['da']}·{t['ma']}"
    o = {'ten': [da[0], t['ten']] if t['ten'] else [da[0]], 'vien': [met(*p) for p in t['p']], 'n': n}
    if t['mt'] in MT: o['mt'] = dict(MT[t['mt']], **({} if t['mt'] == 'ks' else {'tang': n}))
    if t['da'] == 'ks' and not t['ten']: o['ten'] = []     # phiến phụ, khối đế: không ghi nhãn
    TOA[k] = o; KT[k] = {'d3': da[1].replace('/du-an/', ''), 'khu': da[0], 'ghi': da[2]}
json.dump({'nguon': 'Khối tòa theo dữ liệu từng dự án và bản đồ toàn khu Cổ Loa; khách sạn, văn phòng minh họa; chiều cao minh họa.',
           'tam': TAM, 'lat': LAT, 'tang': {'h1': H1, 'h': HT}, 'toa': TOA, 'kt': KT},
          open(RA + 'toan-khu-3d.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(TOA), 'khối', os.path.getsize(RA + 'toan-khu-3d.json'))
