#!/usr/bin/env python3
"""Dựng du-an/Masteri-Lakeside/mat-bang.json: mặt bằng tầng chủ đầu tư (masterisehomes.com/masteri-lakeside,
mục "Mặt bằng tầng") + khung từng căn để bấm, tô trạng thái.

Khung căn đo tay trên bản vẽ gốc (toạ độ pixel ảnh gốc): L2 đo trên ảnh tầng 5-19 (L2-R5-19.png), L1 trên ảnh tầng
5-19 & 21-24 (05-19-21-24-1.png); ảnh các khoảng tầng khác cùng bố cục, chỉ lệch khung/tỉ lệ (dx, dy, s bên dưới),
đã chồng thử từng ảnh để kiểm tra. Diện tích thông thủy chép đúng nhãn "DT TT" in trên từng ảnh.
Chủ đầu tư dùng chung mặt bằng tòa L2 cho tòa L3 (The Majesty). Tầng 20 không có ảnh riêng: hiện ảnh tầng 5-19/5-24.
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = 'https://masterisehomes.com/masteri-lakeside/wp-content/uploads/2025/02/'

R2 = {'01':[677,433,904,623],'02':[904,433,1000,623],'03':[1000,433,1205,623],'05A':[1205,433,1410,623],'05':[1410,433,1613,623],'06':[1613,433,1710,623],'08A':[1710,433,1938,623],
      '08':[1938,624,2132,840],'09':[2132,624,2301,840],'10':[2301,624,2542,840],'11':[2338,878,2525,1094],'12':[2136,878,2338,1068],'12A':[1933,878,2136,1068],'15A':[1796,878,1933,1068],'15':[1604,878,1796,1068],
      '16':[1476,661,1612,839],'17':[1307,661,1476,860],'18':[1142,661,1307,860],'19':[1007,661,1142,839],'20':[821,878,1011,1068],'21':[682,878,821,1068],'22':[480,878,682,1068],'23':[278,878,480,1068],'24':[90,878,278,1094],
      '25':[73,624,314,840],'26':[314,624,411,840],'27':[411,624,677,840]}
R1 = {'10':[721,1161,908,1401],'11':[721,1401,908,1507],'12':[721,1507,908,1817],'15':[463,1202,680,1356],'16':[463,1046,680,1202],'17':[487,802,680,1046],'05A':[725,37,914,284],'03':[725,284,914,390],
      '02':[721,463,914,629],'01':[721,629,914,802],'05':[958,24,1172,248],'06':[958,248,1172,471],'08A':[958,471,1172,694],'08':[958,694,1172,918],'09':[958,918,1147,1157],'15A':[463,1356,680,1513],'12A':[483,1513,680,1817]}

def t2(r, L, T, s): return {k: [round(L + (a - 73) * s), round(T + (b - 433) * s), round(L + (c - 73) * s), round(T + (d - 433) * s)] for k, (a, b, c, d) in r.items()}
def t1(r, dx, dy, s): return {k: [round(461 + dx + (a - 461) * s), round(21 + dy + (b - 21) * s), round(461 + dx + (c - 461) * s), round(21 + dy + (d - 21) * s)] for k, (a, b, c, d) in r.items()}
def gop(r, ks): x = [r[k] for k in ks]; return [min(a[0] for a in x), min(a[1] for a in x), max(a[2] for a in x), max(a[3] for a in x)]
def dt(s, ks): return dict(zip(ks, [float(v) for v in s.split()]))

K2 = ['01','02','03','05A','05','06','08A','08','09','10','11','12','12A','15A','15','16','17','18','19','20','21','22','23','24','25','26','27']
K1 = ['01','02','03','05A','05','06','08A','08','09','10','11','12','12A','15A','15','16','17']
r38 = t2(R2, 51, 421, 1)
m38 = {'08': gop(r38, ['08','09','10']), '09': gop(r38, ['11','12']), '10': gop(r38, ['12A','15A','15'])}
for a, b in zip(['11','12','12A','15A','15','16','17','18','19','20','21','22'], ['16','17','18','19','20','21','22','23','24','25','26','27']): m38[a] = r38[b]
for k in ['01','02','03','05A','05','06','08A']: m38[k] = r38[k]

ANH = {
 'L2-02-04': dict(url=U + 'L2-T02-04.png', w=2560, h=1413, ten='Tầng 2 – 4', khung=t2(R2, 59, 411, (2543 - 59) / (2543 - 73)),
   dt=dt('82.3 29.4 64.9 63.6 64.9 30.0 82.1 66.1 30.9 86.4 69.2 66.1 66.1 44.6 62.4 40.4 44.8 44.8 40.4 62.4 44.6 66.1 66.1 69.2 86.4 30.9 66.1', K2)),
 'L2-05-19': dict(url=U + 'L2-R5-19.png', w=2560, h=1439, ten='Tầng 5 – 19', khung=t2(R2, 73, 433, 1),
   dt=dt('82.3 29.4 65.0 63.7 65.0 30.1 82.1 66.1 30.9 86.4 69.2 66.4 66.1 44.6 62.4 40.5 44.8 44.8 40.5 62.4 44.6 66.1 66.4 69.2 86.4 30.9 66.1', K2)),
 'L2-21-37': dict(url=U + '21-37-1.png', w=2457, h=1355, ten='Tầng 21 – 37', khung=t2(R2, 60, 396, (2436 - 60) / (2543 - 73)),
   dt=dt('83.0 29.7 65.6 64.2 65.6 30.3 82.9 66.7 31.0 87.1 69.9 67.0 66.8 45.0 63.0 40.5 45.2 45.2 40.5 63.0 45.0 66.8 67.0 69.9 87.1 31.0 66.7', K2)),
 'L2-38': dict(url=U + 'L2-38.png', w=2560, h=1441, ten='Tầng 38', khung=m38,
   dt=dt('83.0 29.7 65.6 64.2 65.6 30.3 82.9 190.0 162.0 157.4 40.5 45.2 45.2 40.5 63.0 45.0 66.8 67.0 69.9 87.1 31.0 66.7', ['01','02','03','05A','05','06','08A','08','09','10','11','12','12A','15A','15','16','17','18','19','20','21','22'])),
 'L1-02-04': dict(url=U + '02-04-2.png', w=1526, h=1856, ten='Tầng 2 – 4', khung=t1(R1, -20, 8, .995),
   dt=dt('47.0 47.0 26.5 66.6 66.1 64.0 61.5 61.5 63.8 62.8 25.6 82.4 82.0 45.5 45.5 45.7 66.8', K1)),
 'L1-05-24': dict(url=U + '05-19-21-24-1.png', w=1538, h=1844, ten='Tầng 5 – 19 và 21 – 24', khung=t1(R1, 0, 0, 1),
   dt=dt('47.1 47.1 26.6 66.6 66.1 64.0 61.5 61.5 63.8 62.8 25.7 82.4 82.0 45.6 45.6 45.7 66.9', K1)),
 'L1-25-33': dict(url=U + '25-33-1.png', w=1627, h=1862, ten='Tầng 25 – 33', khung=t1(R1, 61, -15, 1.024),
   dt=dt('47.3 47.3 26.7 67.1 66.6 64.5 62.0 62.0 64.1 63.0 25.8 83.0 82.7 46.0 46.0 46.1 67.3', K1)),
}
# Loại căn in trên từng ảnh (CH-xx …): khác bảng hàng ở L1 căn 01, 02, 15, 15A, 16 (sơ đồ ghi 1PN, bảng ghi 1PN+) và tầng 38 căn 15 (sơ đồ 2PN+).
L1L = dict(zip(K1, '1PN 1PN Studio 2PN+ 2PN+ 2PN 2PN 2PN 2PN+ 2PN Studio 3PN 3PN 1PN 1PN 1PN 2PN+'.split()))
L2L = dict(zip(K2, '3PN Studio 2PN 2PN 2PN Studio 3PN 2PN Studio 3PN 2PN+ 2PN 2PN 1PN 2PN+ 1PN 1PN 1PN 1PN 2PN+ 1PN 2PN 2PN 2PN+ 3PN Studio 2PN'.split()))
L38 = dict(zip(['01','02','03','05A','05','06','08A','08','09','10','11','12','12A','15A','15','16','17','18','19','20','21','22'], '3PN Studio 2PN 2PN 2PN Studio 3PN Penthouse Penthouse Penthouse 1PN 1PN 1PN 1PN 2PN+ 1PN 2PN 2PN 2PN+ 3PN Studio 2PN'.split()))
for k, a in ANH.items(): a['loai'] = L38 if k == 'L2-38' else L1L if k.startswith('L1') else L2L
def tang(toa, f):
    if toa == 'L1': return 'L1-02-04' if f <= 4 else 'L1-25-33' if f >= 25 else 'L1-05-24'
    return 'L2-02-04' if f <= 4 else 'L2-05-19' if f <= 20 else 'L2-38' if f == 38 else 'L2-21-37'
TANG = {t: {str(f): tang(t, f) for f in range(2, 34 if t == 'L1' else 39)} for t in ('L1', 'L2', 'L3')}
out = {'nguon': 'Mặt bằng tầng chủ đầu tư Masterise Homes (masterisehomes.com/masteri-lakeside). Tòa L3 dùng chung mặt bằng tòa L2 theo trang chủ đầu tư.',
       'anh': ANH, 'tang': TANG, 'khong_anh_rieng': ['20']}
json.dump(out, open(os.path.join(ROOT, 'du-an', 'Masteri-Lakeside', 'mat-bang.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v['khung']) for k, v in ANH.items()})
