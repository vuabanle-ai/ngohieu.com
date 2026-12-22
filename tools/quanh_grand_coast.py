"""8 tòa cao tầng còn lại quanh hồ Wonder Wave Park trên sa bàn Masteri Grand Coast (anh Hiếu yêu cầu 22/12/2026):
Lumière SpringBay (4 tòa, phía bắc hồ) và Lumière Ocean Crest (4 tòa, phía nam hồ), cộng 7 tòa Masteri Grand Coast = 15 tòa.
- SpringBay: tools/quanh-grand-coast/springbay.jpg là phần khu đất của tổng mặt bằng chủ đầu tư (masterisevietnam.com,
  tong-mat-bang-lumiere-springbay-dot-1.jpg), 2 px mỗi px màn. Bản gốc in mã căn, tên đè lên mái Feliz, Vida: thay bằng mái Fira, Amor lật gương
  (hai bên đối xứng). Phép đặt AN khớp với khối nhà đang xây trên ảnh Esri, lệch khoảng 2 m.
- Ocean Crest: du-an/Lumiere-Ocean-Crest/tong-the-net.webp, viền tòa lấy từ hinh-3d.json của trang đó. Phép đặt AS khớp các vạch sang đường
  ở 4 góc khu đất trên ảnh Esri, lệch khoảng 2 - 3 m.
Chạy: python3 tools/quanh_grand_coast.py -> du-an/Masteri-Grand-Coast/quanh/{springbay,ocean-crest}.webp, quanh.json; in ma trận cho khu/khu.js.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
Image.MAX_IMAGE_PIXELS = None
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MGC, OC = f'{R}/du-an/Masteri-Grand-Coast', f'{R}/du-an/Lumiere-Ocean-Crest'
# ảnh px -> web mercator (hàng 1: X, hàng 2: Y)
AN = np.array([[0.10917032, 0.04920626, 11797670.04398924], [0.05077961, -0.11176409, 2386221.43628797]])
AS = np.array([[0.07090114, 0.03223517, 11797925.61457173], [0.03177949, -0.07102287, 2385481.74947318]])

def mo(size, poly, f):  # mặt nạ mờ mép
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=255); return m.filter(ImageFilter.GaussianBlur(f))

# ---- SpringBay
sb = Image.open(f'{R}/tools/quanh-grand-coast/springbay.jpg').convert('RGB'); W, H = sb.size; G = 2797
FELIZ = [[1492, 217], [1900, 217], [1900, 305], [2138, 305], [2138, 490], [1745, 490], [1745, 405], [1492, 405]]
VIDA = [[2245, 500], [2293, 362], [2316, 350], [2590, 490], [2645, 535], [2678, 605], [2680, 1026], [2655, 1046], [2510, 1046], [2487, 1015], [2487, 690], [2505, 668], [2425, 618], [2322, 565], [2249, 520]]
lat = lambda p, dy=0: [[G - x, y + dy] for x, y in p][::-1]
AMOR, FIRA = lat(VIDA, -16), lat(FELIZ)
g = ImageOps.mirror(sb)                      # x -> W-1-x
def dan(poly, dy, f):                        # dán phần lật gương (dời dy) vào poly
    l = Image.new('RGB', sb.size); l.paste(g, (G - (W - 1), dy)); sb.paste(l, (0, 0), mo(sb.size, poly, f))
dan([[1476, 200], [2215, 200], [2215, 312], [2158, 312], [2158, 510], [1728, 510], [1728, 424], [1476, 424]], 0, 3)
dan([[2225, 505], [2280, 345], [2310, 332], [2385, 340], [2420, 300], [2690, 440], [2690, 1050], [2660, 1066], [2500, 1064], [2466, 1020], [2466, 690], [2400, 625]], 16, 5)
SB_CAT = [[24, 60], [2010, 60], [2420, 80], [2856, 330], [2856, 850], [2700, 1190], [24, 1190]]
sb.putalpha(mo(sb.size, SB_CAT, 11)); sb.save(f'{MGC}/quanh/springbay.webp', quality=84, method=5)

# ---- Ocean Crest: cắt quanh khu đất tới hết đường bao
C = (480, 420, 5400, 3180); K = 2400 / (C[2] - C[0])
oc = Image.open(f'{OC}/tong-the-net.webp').convert('RGB').crop(C); oc = oc.resize((2400, round((C[3] - C[1]) * K)), Image.LANCZOS)
w, h = oc.size; f = 26; oc.putalpha(mo(oc.size, [[f, f], [w - f, f], [w - f, h - f], [f, h - f]], 12)); oc.save(f'{MGC}/quanh/ocean-crest.webp', quality=82, method=5)
T = json.load(open(f'{OC}/hinh-3d.json')); ve = lambda p: [[round((x - C[0]) * K, 1), round((y - C[1]) * K, 1)] for x, y in p]
B = np.array([[1 / K, 0, C[0]], [0, 1 / K, C[1]], [0, 0, 1]])
AS2 = AS @ B
ds = [
    {'ten': 'Lumière SpringBay', 'ma': 'sb', 'anh': 'springbay.webp', 'w': W, 'h': H, 'm': AN.ravel().round(8).tolist(), 'toa': [
        {'ten': 'Amor (L1)', 'p': AMOR}, {'ten': 'Fira (Z1)', 'p': FIRA}, {'ten': 'Feliz (Z2)', 'p': FELIZ}, {'ten': 'Vida (L2)', 'p': VIDA}]},
    {'ten': 'Lumière Ocean Crest', 'ma': 'oc', 'url': '/du-an/Lumiere-Ocean-Crest/', 'anh': 'ocean-crest.webp', 'w': w, 'h': h, 'm': AS2.ravel().round(8).tolist(), 'toa': [
        {'ten': 'The Rise 1', 'p': ve(T['toa']['R1'])}, {'ten': 'The Rise 2', 'p': ve(T['toa']['R2'])}, {'ten': 'Chưa mở bán', 'p': ve(T['toa']['T1'])}, {'ten': 'Chưa mở bán', 'p': ve(T['toa']['T2'])}]}]
json.dump(ds, open(f'{MGC}/quanh/quanh.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---- bản đồ "Vin 2 & Vin 3": px -> mét của Ocean-City/lots-ocean-city.json
S = np.array([[*np.mean([np.min(p, 0), np.max(p, 0)], 0), 1] for p in (AMOR, FIRA, FELIZ, VIDA)]); D = np.array([[2155, 3347], [2209, 3282], [2299, 3246], [2382, 3252]], float)
q = np.linalg.lstsq(np.vstack([[[x, -y, 1, 0], [y, x, 0, 1]] for x, y, _ in S]).astype(float), D.ravel(), rcond=None)[0]
M1 = np.array([[q[0], -q[1], q[2]], [q[1], q[0], q[3]]]); print('SpringBay lệch (m)', np.hypot(*(S @ M1.T - D).T).round(1))
M2 = np.array(T['A']).reshape(2, 3) @ B
for n, M, a, b in (('springbay', M1, W, H), ('ocean-crest', M2, w, h)): print(n, a, b, [round(float(v), 6) for v in M.T.ravel()])
