#!/usr/bin/env python3
"""Cắt phần giấy trắng ngoài ranh khu trên mặt bằng Vinhomes Ocean Park 2, Ocean Park 3 (anh Hiếu yêu cầu 23/12/2026: "cắt các phần thừa đi, gắn với ảnh vệ tinh").
Ranh RANH vẽ theo đường ranh dự án in trên mặt bằng (chấm tím Vin 2, nét đứt đỏ Vin 3), toạ độ điểm ảnh của nen-ocp2.webp (3585 × 2661), nen-ocp3.webp (3197 × 4097).
Ghi độ trong suốt thẳng vào nen-ocp*.webp, nen-ocp*-nho.webp và ô nét tiles/: ô ngoài ranh xoá, bỏ khỏi chuỗi `b` trong các tệp json. Bản chưa cắt nằm trong lịch sử git trước 23/12/2026.
Chạy: python3 tools/cat_ranh_vin23.py --xem thu-muc   (chỉ vẽ ranh lên ảnh để soi)
      python3 tools/cat_ranh_vin23.py --cat   rồi python3 tools/nen_khu_grand_coast.py"""
import json, os, sys, glob
import numpy as np, cv2
from PIL import Image
G = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')) + '/du-an/'
RANH = {
 '2': [(62,520),(200,498),(370,470),(560,420),(740,392),(1050,302),(1335,245),(1600,212),(1690,190),(1850,155),(2165,60),(2345,10),(2570,8),(2612,98),(2895,82),(2925,190),(2965,300),(3010,460),(3065,700),(3095,850),(3140,1000),(3172,1105),(3255,1440),(3378,1410),(3405,1560),(3470,1610),(3530,1985),(3584,2005),(3584,2262),(3180,2425),(2735,2618),(2412,2495),(2425,2395),(2330,2352),(1760,2352),(1706,2340),(1722,2480),(1835,2660),(1738,2660),(1692,2572),(1594,2426),(1300,2446),(866,2464),(728,2130),(180,845),(95,625)],
 '3': [(2640,38),(2798,175),(2806,115),(2862,150),(2832,190),(2920,240),(2850,388),(2915,430),(2800,905),(2618,905),(2608,968),(2658,970),(2662,1042),(2635,1052),(2632,1130),(2608,1142),(2628,1238),(2558,1272),(2572,1432),(2412,1602),(2330,1585),(2275,1720),(2210,1775),(2130,2010),(2012,2338),(2765,2492),(3196,2948),(3196,2965),(2700,3452),(2450,3602),(1800,3835),(1434,3928),(1372,3700),(1055,3770),(900,3345),(632,3365),(680,3092),(522,3046),(548,2862),(312,2818),(312,2672),(302,2360),(328,2300),(386,2036),(786,2140),(846,1882),(910,1846),(1010,1868),(1660,1992),(1990,1930),(2185,1770),(2275,1575),(2125,1592),(2050,1558),(1918,1405),(1918,1238),(2300,935),(2345,912),(2408,905),(2392,840),(2382,780),(2415,560),(2495,350),(2572,185),(2560,170),(2625,90),(2600,85)],
}
# biển tên phân khu nằm lấn ra ngoài ranh, giữ lại
THEM = {'2': [], '3': [[(2598,890),(2756,890),(2756,952),(2598,952)], [(1138,3738),(1290,3702),(1304,3762),(1150,3800)]]}
KT = {'2': (3585, 2661), '3': (3197, 4097)}
def mat_na(n, w, h, x0=0, y0=0, W=None, H=None, mo=1.2):
    """mặt nạ 0-255 của khung (x0, y0, w, h) trong ảnh cỡ W × H"""
    W = W or w; H = H or h; m = np.zeros((h, w), np.uint8)
    for q in [RANH[n]] + THEM[n]: cv2.fillPoly(m, [np.round(np.array([[(x + .5) * W / KT[n][0] - x0, (y + .5) * H / KT[n][1] - y0] for x, y in q]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    s = mo * W / KT[n][0]; return cv2.GaussianBlur(m, (0, 0), s) if s > .4 else m
def ghi(p, m, q):
    i = Image.open(p).convert('RGBA'); a = np.array(i); a[..., 3] = (a[..., 3].astype(np.uint16) * m // 255).astype(np.uint8); Image.fromarray(a).save(p, 'WEBP', quality=q, method=5)
if '--xem' in sys.argv:
    for n in '23':
        a = np.array(Image.open(f'{G}vinhomes-ocean-park-{n}/nen-ocp{n}.webp').convert('RGB')); m = mat_na(n, *KT[n])[..., None] / 255
        Image.fromarray((a * m + (a * .35 + np.array([60, 90, 40])) * (1 - m)).clip(0, 255).astype(np.uint8)).save(f'{sys.argv[-1]}/ranh{n}.png')
def cat_gan():
    """nền nét quanh Lumière Ocean Crest (3d/nen-gan.webp, khung mét Ocean City `gan`): chạy lại sau tools/build_ocean_crest_3d.py"""
    O = G + 'Lumiere-Ocean-Crest/'; x0, y0, x1, y1 = json.load(open(O + 'hinh-3d.json'))['gan']; p = O + '3d/nen-gan.webp'; w, h = Image.open(p).size; m = np.zeros((h, w), np.uint8)
    for g in json.load(open(G + 'Ocean-City/lots-ocean-city.json'))['meta']['grounds']:
        n = g['img'][-1]; c = np.array(g['corners'])
        for q in [RANH[n]] + THEM[n]:
            v = np.array([c[0] + (c[1] - c[0]) * x / KT[n][0] + (c[3] - c[0]) * y / KT[n][1] for x, y in q]); v = (v - [x0, y0]) * [w / (x1 - x0), h / (y1 - y0)]; cv2.fillPoly(m, [np.round(v * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    ghi(p, cv2.GaussianBlur(m, (0, 0), 2), 88)
if '--gan' in sys.argv: cat_gan()
if '--cat' in sys.argv:
    cat_gan(); doi = {}
    for n in '23':
        D = f'{G}vinhomes-ocean-park-{n}/'; T = next(g['tiles'] for g in json.load(open(G + 'Ocean-City/lots-ocean-city.json'))['meta']['grounds'] if g['img'] == 'nen-ocp' + n); b = list(T['b']); cu = T['b']; xoa = sua = 0
        for r in range(T['ny']):
            for q in range(T['nx']):
                k = r * T['nx'] + q
                if b[k] != '1': continue
                p = f'{D}tiles/nen-ocp{n}/{r}_{q}.webp'
                if not os.path.exists(p): b[k] = '0'; continue
                w, h = Image.open(p).size; m = mat_na(n, w, h, q * T['ts'], r * T['ts'], T['w'], T['h'])
                if m.max() == 0: os.remove(p); b[k] = '0'; xoa += 1
                elif m.min() < 255: ghi(p, m, 90); sua += 1
        doi[cu] = ''.join(b); print(n, 'ô xoá', xoa, 'ô cắt', sua)
        for f, q in ((f'nen-ocp{n}.webp', 90), (f'nen-ocp{n}-nho.webp', 86)): ghi(D + f, mat_na(n, *Image.open(D + f).size), q)
    for f in [G + 'Ocean-City/lots-ocean-city.json', G + 'vinhomes-ocean-park-2/lots-ocean-park-2.json', G + 'vinhomes-ocean-park-3/lots-ocean-park-3.json', G + 'vinhomes-ocean-park-2/quanh/nen-cc.json']:
        s = open(f, encoding='utf-8').read(); t = s
        for a, c in doi.items(): t = t.replace('"' + a + '"', '"' + c + '"')
        if t != s: open(f, 'w', encoding='utf-8').write(t); print('sửa', os.path.basename(f))
