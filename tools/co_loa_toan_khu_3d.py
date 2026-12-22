#!/usr/bin/env python3
"""Khối các tòa cao tầng Vinhomes Global Gate Cổ Loa cho sa bàn chung (assets/sa-ban-cc.js, tuỳ chọn `canh`).

Đổi du-an/Vinhomes-Global-Gate-Co-Loa/quanh/quanh.json (mét trên bản đồ khu, do tools/co_loa_quanh.py dựng) và
khối 2 tòa Lumière Essence Peak (hinh-3d.json của dự án, phép MET trong khu.js) sang mét quanh tâm web mercator,
cùng định dạng du-an/Ecopark-Hung-Yen/toan-khu-3d.json:
  {tam, lat, tang{h1,h}, toa{'da·TOA':{ten,vien,n,mt?}}, kt{'da·TOA':{d3,khu}}}
Bản đồ khu -> ảnh vệ tinh bằng GEO của sa bàn Cổ Loa (kiểm với khung tòa OpenStreetMap: Sunset, Sunrise, Skyline,
Cityline lệch 5 – 20 m). Số tầng `n` quy từ chiều cao khối của quanh.json (tầng 3,3 m), chỉ để dựng chiều cao.
Chạy: python3 tools/co_loa_toan_khu_3d.py  -> du-an/Vinhomes-Global-Gate-Co-Loa/quanh/toan-khu-3d.json, mt-kinh.webp"""
import json, math, os
import cv2, numpy as np
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R0 + '/du-an/'; RA = D + 'Vinhomes-Global-Gate-Co-Loa/quanh/'
WK, HK = 3975.4, 3180.3; RR = 20037508.342789244; N = 256 * 2 ** 15
A = np.array([[.169670588, .14496093], [-.14496093, .169670588]]); B = np.array([132.871, 114.0515]) + np.array([26017, 14419]) * 256
G = json.load(open(D + 'Masteri-Grand-Avenue/hinh-3d.json')); TAM = G['tam']; LAT = G['lat']; KC = 1 / math.cos(math.radians(LAT))
def met(x, z):  # bản đồ khu -> mét quanh tâm
    px = A @ np.array([x + WK / 2, z + HK / 2]) + B
    mx, my = px[0] / N * 2 * RR - RR, RR - px[1] / N * 2 * RR
    return [round((mx - TAM[0]) / KC, 2), round((TAM[1] - my) / KC, 2)]
Q = json.load(open(RA + 'quanh.json', encoding='utf-8'))
H1, HT = 4.5, 3.3; V = 'v=2'
TOA, KT = {}, {}
MT = {k: {'url': f'/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/mt-{k}.webp?{V}', 'rong': w} for k, w in Q['rong'].items()}
MT['kinh'] = {'url': f'/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/mt-kinh.webp?{V}', 'rong': 12, 'tang': 7}
for t in Q['toa']:
    da = Q['da'][t['da']]; n = max(1, round((t['h'] - H1) / HT) + 1); k = f"{t['da']}·{t['ma']}"
    o = {'ten': [da[0], t['ten']] if t['ten'] else [da[0]], 'vien': [met(*p) for p in t['p']], 'n': n}
    if t['mt'] in MT: o['mt'] = dict(MT[t['mt']], **({} if t['mt'] == 'kinh' else {'tang': n}))
    if t['mt'] == 'de': o['ten'] = []
    TOA[k] = o; KT[k] = {'d3': da[1].replace('/du-an/', ''), 'khu': da[0], 'ghi': da[2]}
# Lumière Essence Peak: cảnh của dự án -> bản đồ khu theo MET trong khu.js
E = json.load(open(D + 'Lumiere-Essence-Peak/hinh-3d.json')); a, b, c, d, e, f = 0, -1.04, 1.04, 0, 121.9, -530.2
for ma, t in E['toa'].items():
    k = 'ep·' + ma; TOA[k] = {'ten': ['Lumière Essence Peak', 'Peak I' if ma == 'Y2' else 'Peak II'], 'n': 45,
                             'vien': [met(a * x + b * z + e, c * x + d * z + f) for x, z in t['bao']]}
    KT[k] = {'d3': 'Lumiere-Essence-Peak/', 'khu': 'Lumière Essence Peak', 'ghi': '2 tòa 45 tầng: Peak I (Y2), Peak II (Y3)'}
json.dump({'nguon': 'Khối tòa theo dữ liệu từng dự án và bản đồ toàn khu Cổ Loa; khách sạn, văn phòng minh họa; chiều cao minh họa.',
           'tam': TAM, 'lat': LAT, 'tang': {'h1': H1, 'h': HT}, 'toa': TOA, 'kt': KT},
          open(RA + 'toan-khu-3d.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# mặt kính khách sạn, văn phòng: 12 m x 7 tầng (giống mẫu `kinh` trong quanh.js)
W, Hh = 384, 768; im = np.zeros((Hh, W, 3), np.uint8); row = Hh // 7; mau = ['#a9c3d2', '#9bb8c9', '#b6ccd8', '#8fafc2', '#a2bfce', '#c3d3da', '#97b4c4']
bgr = lambda h: tuple(int(h[i:i + 2], 16) for i in (5, 3, 1))
for j in range(7):
    for i in range(8):
        c0 = np.array(bgr(mau[(i * 5 + j * 3) % 7]), float); c1 = np.array(bgr('#5f8197'), float)
        for y in range(row): im[j * row + y, i * 48:(i + 1) * 48] = c0 + (c1 - c0) * y / row
        if (i * 3 + j * 5) % 11 == 0: im[j * row + 14:j * row + row - 14, i * 48:(i + 1) * 48] = (im[j * row + 14:j * row + row - 14, i * 48:(i + 1) * 48] * .6 + np.array(bgr('#f3d79a')) * .4)
    im[j * row + row - 12:j * row + row] = bgr('#4e6675')
for i in range(8): im[:, i * 48:i * 48 + (5 if i % 2 else 8)] = bgr('#e8dfca' if i % 2 else '#c9a873')
cv2.imwrite(RA + 'mt-kinh.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 85])
print(len(TOA), 'khối', os.path.getsize(RA + 'toan-khu-3d.json'))
