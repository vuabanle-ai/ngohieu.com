#!/usr/bin/env python3
"""Nền phối cảnh Vinhomes Ocean Park 1 và khối mọi tòa chung cư trong khu, cho sa bàn The Senique (du-an/The-Senique/vin1/).
- Phép đặt M (mét cảnh The-Senique -> điểm ảnh nen-ocp1-hd.webp) khớp hình kênh, hồ trung tâm trên tổng mặt bằng với viền hồ dò trên ảnh Esri (assets/mat-nuoc.js, mục senique); ranh lô B6-CT02 trùng ô đất 3 tòa trên tổng mặt bằng.
- Tòa: mỗi cánh là một nét (x0, y0, x1, y1, bề dày) theo điểm ảnh nen-ocp1-hd.webp, dò theo tổng mặt bằng chủ đầu tư. Chiều cao là minh họa.
- Lumière Orient Pearl lấy viền thật từ hinh-3d.json của trang đó. Masteri Lakeside đặt khối minh họa trong lô B6-CT01.
Chạy: python3 tools/senique_vin1.py (cần Pillow, numpy, shapely)"""
import json, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
Image.MAX_IMAGE_PIXELS = None
G = os.path.join(os.path.dirname(__file__), '..', 'du-an'); RA = os.path.join(G, 'The-Senique', 'vin1'); os.makedirs(RA, exist_ok=True)
M = np.array([[1.5500955567896322, .01949461718683581, 3346.2065204858736], [-.06191131383889587, 1.5600791495837705, 724.9809720086171]])
Ji = np.linalg.inv(M[:, :2]); met = lambda p: (np.asarray(p, float) - M[:, 2]) @ Ji.T
S1, S2, R1, R2 = 'Sapphire S1', 'Sapphire S2', 'Ruby R1', 'Ruby R2'
OCP = '/du-an/vinhomes-ocean-park/'
NET = {
 R1: (90, {'R1.01': [(2145,815,2245,960,34)], 'R1.02': [(2050,712,2112,795,30),(2058,708,2140,662,34)], 'R1.03': [(2185,640,2232,700,30),(2160,752,2232,712,28)], 'R1.05': [(2232,752,2340,880,32)],
   'R1.06': [(2482,550,2590,655,36)], 'R1.07': [(2452,520,2535,468,44)], 'R1.08': [(2560,405,2670,540,34)], 'R1.09': [(2625,575,2655,615,34),(2615,642,2710,598,36)], 'R1.10': [(2710,450,2775,540,36)], 'R1.11': [(2645,385,2785,300,38)], 'R1.12': [(2820,250,2950,350,40)]}),
 S1: (84, {'S1.01': [(2170,2025,2140,2095,34),(2070,2050,2145,2095,32)], 'S1.02': [(2020,1940,1980,2005,34),(1980,2000,2040,2030,30)], 'S1.03': [(2065,1920,2150,1985,32)], 'S1.05': [(1840,1825,1805,1895,34),(1745,1850,1815,1895,32)],
   'S1.06': [(1690,1730,1645,1800,34),(1640,1795,1700,1830,32)], 'S1.07': [(1730,1720,1820,1790,34)], 'S1.08': [(2205,1830,2160,1895,36),(2160,1890,2225,1925,28)], 'S1.09': [(2225,1775,2305,1820,34),(2300,1815,2260,1885,32)],
   'S1.10': [(2285,1715,2360,1760,32),(2380,1705,2345,1765,34)], 'S1.11': [(2350,1600,2285,1670,36)], 'S1.12': [(2380,1560,2460,1600,32),(2455,1600,2415,1655,30)]}),
 S2: (84, {'S2.01': [(1865,2535,1790,2630,42)], 'S2.02': [(1770,2435,1820,2505,36),(1815,2505,1755,2555,34)], 'S2.03': [(1590,2395,1710,2550,40)], 'S2.05': [(1640,2285,1580,2350,36),(1645,2290,1695,2350,36)], 'S2.06': [(1800,2155,1965,2255,38)],
   'S2.07': [(1850,2015,1770,2155,46)], 'S2.08': [(1875,2050,2035,2145,34)], 'S2.09': [(2080,2135,2000,2290,44)], 'S2.10': [(2160,2205,2105,2275,38),(2130,2245,2185,2280,30)], 'S2.11': [(2250,2250,2310,2290,30),(2240,2255,2205,2335,36)],
   'S2.12': [(2340,2325,2305,2400,38),(2240,2350,2310,2395,30)], 'S2.15': [(2215,2430,2285,2460,30),(2290,2435,2235,2515,38)], 'S2.16': [(2180,2420,2095,2560,44)], 'S2.17': [(2195,2560,2160,2660,38),(2125,2590,2175,2640,32)],
   'S2.18': [(2130,2725,2095,2795,38),(2025,2740,2100,2785,32)], 'S2.19': [(2020,2650,2085,2690,30),(2010,2650,1975,2730,36)]}),
 R2: (84, {'R2.07': [(1312,1125,1358,1205,40)], 'R2.08': [(1385,1075,1420,1140,42),(1365,1125,1415,1095,34)], 'R2.09': [(1455,1040,1545,1155,42)], 'R2.10': [(1580,1200,1675,1325,42)], 'R2.11': [(1690,1365,1760,1435,44)], 'R2.12': [(1640,1440,1720,1500,38)], 'R2.15': [(1600,1475,1655,1535,44)]}),
 'The River': (84, {'': [(790,1430,820,1480,42),(785,1415,835,1375,40)], ' 2': [(880,1365,912,1420,42),(870,1455,930,1405,40)], ' 3': [(960,1340,1055,1475,42)], ' 4': [(860,1510,915,1595,42)], ' 5': [(945,1630,1030,1580,40)], ' 6': [(1010,1685,1060,1760,44)], ' 7': [(1105,1790,1160,1730,46)], ' 8': [(1195,1780,1240,1730,40)]}),
 'Masteri Waterfront': (92, {'': [(2490,1700,2620,1815,42)], ' 2': [(2435,1745,2405,1800,44),(2410,1795,2470,1830,40)], ' 3': [(2560,1890,2620,1935,36),(2650,1860,2615,1930,36)], ' 4': [(2225,2070,2195,2130,46),(2200,2130,2260,2165,40)], ' 5': [(2325,2085,2395,2140,44)], ' 6': [(2350,2210,2420,2255,40),(2435,2185,2405,2250,40)]}),
 'Masteri Lakeside': (118, {'': [(2850,630,2960,560,36)], ' 2': [(2985,575,3035,650,36),(3035,650,2990,680,32)], ' 3': [(2905,690,2950,735,36),(2950,735,3000,710,32)]}),
}
LINK = {'Masteri Lakeside': '/du-an/Masteri-Lakeside/', 'Lumière Orient Pearl': '/du-an/Lumiere-Orient-Pearl/'}

def tron(p): return [[round(float(a), 1), round(float(b), 1)] for a, b in p]
toa = []
for khu, (cao, ds) in NET.items():
    for ma, net in ds.items():
        h = unary_union([LineString([(a, b), (c, d)]).buffer(w / 2, cap_style='flat') for a, b, c, d, w in net]).buffer(3, join_style='mitre').buffer(-3, join_style='mitre').simplify(1.5)
        h = max(getattr(h, 'geoms', [h]), key=lambda q: q.area)
        toa.append({'ma': ma if ma[:1] in 'RS' and ma[:1] else '', 'k': khu, 'h': cao, 'p': tron(met(list(h.exterior.coords)[:-1]))})
L = json.load(open(os.path.join(G, 'Lumiere-Orient-Pearl/hinh-3d.json'))); A = np.array(L['ocp']); Ai = np.linalg.inv(A[:, :2])
lop = lambda p: met((np.asarray(p, float) - A[:, 2]) @ Ai.T)
for t, ten in (('L31-1', 'Palma 1'), ('L31M-1', 'Palma 2')): toa.append({'ma': ten, 'k': 'Lumière Orient Pearl', 'h': 101, 'p': tron(lop(Polygon(L['toa'][t]['bao']).simplify(.4).exterior.coords[:-1]))})
for q in L['mo']: toa.append({'ma': '', 'k': 'Lumière Orient Pearl', 'h': 101, 'p': tron(lop(q))})
# biệt thự, liền kề đảo Ngọc Trai: cùng khối minh họa với sa bàn Lumière Orient Pearl
B = Ji @ Ai; goc = math.degrees(math.atan2(B[1, 0] - B[0, 1], B[0, 0] + B[1, 1])); s = math.sqrt(abs(np.linalg.det(B)))
nha = [[*map(lambda v: round(float(v), 1), lop([[b[0], b[1]]])[0]), round(b[2] * s, 1), round(b[3] * s, 1), round(b[4], 1) if len(b) > 4 else 7.2] for b in L['bt'] + L['sh']]

# ---- nền ----
hd = Image.open(os.path.join(G, 'vinhomes-ocean-park/nen-ocp1-hd.webp')).convert('RGB'); W, H = hd.size
k = W / 1500; vien = [(250,337),(560,163),(797,20),(868,44),(1052,240),(1141,291),(1201,331),(1291,387),(1400,466),(1500,532),(1500,880),(1240,886),(1125,890),(1095,985),(1060,1034),(850,1034),(815,962),(770,942),(632,942),(590,905),(520,850),(205,440),(222,425),(222,360)]
mn = Image.new('L', (W, H), 0); ImageDraw.Draw(mn).polygon([(x * k, y * k) for x, y in vien], fill=255); mn = mn.filter(ImageFilter.GaussianBlur(6))
hop = (690, 60, W, 3560); n = hd.crop(hop); n.putalpha(mn.crop(hop)); n = n.resize((n.width * 3000 // n.width, n.height * 3000 // n.width), Image.LANCZOS); n.save(os.path.join(RA, 'nen.webp'), quality=80, alpha_quality=70, method=6)
XS, YS = [0,1288,2576,3864,5152,6440,7728,9016,10304], [0,1209,2419,3628,4837,6047,7256]
to = Image.new('RGB', (10304, 7256))
for j in range(6):
    for i in range(8): to.paste(Image.open(os.path.join(G, f'vinhomes-ocean-park/hd4/{j}-{i}.webp')).convert('RGB').resize((XS[i+1]-XS[i], YS[j+1]-YS[j])), (XS[i], YS[j]))
gan = (2700, 240, 4000, 1540); g = to.crop([v * 2 for v in gan]).resize((2048, 2048), Image.LANCZOS)
ma = mn.crop(gan).resize((2048, 2048)); r = Image.new('L', (2048, 2048), 0); ImageDraw.Draw(r).rectangle((40, 40, 2008, 2008), fill=255); r = r.filter(ImageFilter.GaussianBlur(16)); g.putalpha(Image.fromarray(np.minimum(np.array(ma), np.array(r)))); g.save(os.path.join(RA, 'gan.webp'), quality=84, alpha_quality=70, method=6)
goc4 = lambda h: tron(met([(h[0], h[1]), (h[2], h[1]), (h[2], h[3]), (h[0], h[3])]))
json.dump({'nen': [{'u': 'nen.webp', 'g': goc4(hop)}, {'u': 'gan.webp', 'g': goc4(gan)}], 'goc': round(goc, 2), 'toa': toa, 'nha': nha, 'link': LINK, 'ocp': OCP}, open(os.path.join(RA, 'vin1.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(toa), 'tòa', len(nha), 'nhà thấp tầng, góc', round(goc, 2), 'tỉ lệ', round(s, 3))
if os.environ.get('KT'):
    o = hd.copy(); d = ImageDraw.Draw(o, 'RGBA'); px = lambda p: [tuple(v) for v in np.asarray(p) @ M[:, :2].T + M[:, 2]]
    for t in toa: d.polygon(px(t['p']), fill=(255, 0, 0, 90), outline=(255, 0, 0, 255), width=3)
    for x, z, *_ in nha: a, b = px([[x, z]])[0]; d.ellipse((a-4, b-4, a+4, b+4), fill=(0, 0, 255, 255))
    o.crop((700, 150, 3900, 2900)).resize((2000, 1719)).save(os.environ['KT'])
