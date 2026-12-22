"""Dữ liệu sa bàn 3D Lumière Ocean Crest, đặt trong toàn khu Vinhomes Ocean Park 2 và Ocean Park 3.
Toạ độ mét chung của du-an/Ocean-City/lots-ocean-city.json (cùng khung với nút "Vin 2 & Vin 3" của Masteri Grand Coast).

Phép đặt phối cảnh chủ đầu tư (tong-the-net.webp, 6000 x 3610) lên mặt bằng OCP2 (nen-ocp2.webp, 3585 x 2661):
khớp viền 4 tòa vẽ trên mặt bằng OCP2 với viền tòa The Rise 1, The Rise 2 và hai tòa phía tây (đối xứng) trên phối cảnh, sai lệch dưới 2,5 px ảnh OCP2.
Các tòa chung cư khác trong Vin 2, Vin 3 (Masteri Grand Coast và các dải tòa vẽ màu be trên mặt bằng OCP2) được dò tự động theo màu khối nhà
trên ô nét của mặt bằng, lưu vào "khac" (viền tòa, mét). Chiều cao lấy 27 tầng như Masteri Grand Coast, các tòa khác chỉ là minh họa.
Chạy: python3 tools/build_ocean_crest_3d.py
  -> du-an/Lumiere-Ocean-Crest/hinh-3d.json, 3d/nen-gan.webp (mặt bằng OCP2, OCP3 quanh dự án, lấy từ ô nét), 3d/phoi-canh.webp
"""
import json, os
import numpy as np
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OC = f'{R}/du-an/Lumiere-Ocean-Crest'
Image.MAX_IMAGE_PIXELS = None

# điểm khớp: phối cảnh (px) -> mặt bằng OCP2 (px)
KHOP = [((1000, 800), (2601, 1106)), ((5000, 800), (2928, 974)), ((5000, 2800), (2996, 1140)), ((1000, 2800), (2671, 1271))]
A, b = [], []
for (x, y), (u, v) in KHOP: A += [[x, -y, 1, 0], [y, x, 0, 1]]; b += [u, v]
s = np.linalg.lstsq(np.array(A, float), np.array(b, float), rcond=None)[0]

d = json.load(open(f'{R}/du-an/Ocean-City/lots-ocean-city.json'))
G = {g['img']: g for g in d['meta']['grounds']}
FW, FH = d['meta']['w'], d['meta']['h']


def aff(g, w, h):  # px ảnh nền -> mét
    c = g['corners']
    return np.array([[(c[1][0] - c[0][0]) / w, (c[3][0] - c[0][0]) / h, c[0][0]], [(c[1][1] - c[0][1]) / w, (c[3][1] - c[0][1]) / h, c[0][1]], [0, 0, 1]])


O2 = aff(G['nen-ocp2'], 3585, 2661)
P = np.array([[s[0], -s[1], s[2]], [s[1], s[0], s[3]], [0, 0, 1]])
M = O2 @ P  # phối cảnh px -> mét
m = lambda x, y: tuple((M @ [x, y, 1])[:2])

MB = json.load(open(f'{OC}/mat-bang.json'))
DAT = {'R1': [1.26192, .0058, 3395.34, 724.73], 'R2': [1.00693, -.01428, 2919.19, 1985.82]}
toa = {}
for k, (a, bb, tx, ty) in DAT.items():
    p = [(a * x - bb * y + tx, bb * x + a * y + ty) for x, y in MB[k]['de']]
    toa[k] = [[round(x, 1), round(y, 1)] for x, y in p]
    toa['T' + k[1]] = [[round(6000 - x, 1), round(y, 1)] for x, y in p][::-1]  # hai tòa phía tây, chưa mở bán (đối xứng trên phối cảnh)

# nhãn khu vực, toạ độ mét (đọc trên mặt bằng OCP2, OCP3)
NHAN = [['Vinhomes Ocean Park 2', 1300, 4200, 1], ['Vinhomes Ocean Park 3', 1500, 2300, 1], ['Hồ Wonder Wave Park', 2420, 3720, 0], ['Hồ bán đảo Ngọc Trai', 2850, 4170, 0],
        ['Vincom Mega Mall', 1490, 3420, 0], ['Masteri Grand Coast', 2621, 3546, 0], ['Vành đai 3,5', 2000, 3205, 0], ['Công viên Empire Park', 1250, 3880, 0], ['Công viên trung tâm Vin 3', 1580, 2620, 0]]

cx, cy = m(3000, 1805)


def ghep_vung(X0, Y0, X1, Y1, PPM, imgs=('nen-ocp3', 'nen-ocp2')):  # mặt bằng OCP3 rồi OCP2 từ ô nét, trục mét
    out = Image.new('RGB', (round((X1 - X0) * PPM), round((Y1 - Y0) * PPM)), (255, 255, 255))
    for img in imgs:
        g = G[img]; T = g['tiles']; F = aff(g, T['w'], T['h']); Fi = np.linalg.inv(F)
        q = [Fi @ [x, y, 1] for x in (X0, X1) for y in (Y0, Y1)]
        u0, u1 = max(0, min(p[0] for p in q)), min(T['w'], max(p[0] for p in q)); v0, v1 = max(0, min(p[1] for p in q)), min(T['h'], max(p[1] for p in q))
        if u0 >= u1 or v0 >= v1: continue
        ts = T['ts']; q0, q1, r0, r1 = int(u0 // ts), int((u1 - 1) // ts), int(v0 // ts), int((v1 - 1) // ts)
        ghep = Image.new('RGBA', ((q1 - q0 + 1) * ts, (r1 - r0 + 1) * ts), (0, 0, 0, 0))
        for r in range(r0, r1 + 1):
            for c in range(q0, q1 + 1):
                f = f"{R}{g['dir']}tiles/{img}/{r}_{c}.webp"
                if os.path.exists(f): ghep.paste(Image.open(f).convert('RGBA'), ((c - q0) * ts, (r - r0) * ts))
        D2M = np.array([[1 / PPM, 0, X0], [0, 1 / PPM, Y0], [0, 0, 1]]); K = np.array([[1, 0, -q0 * ts], [0, 1, -r0 * ts], [0, 0, 1]]) @ Fi @ D2M
        lop = ghep.transform(out.size, Image.AFFINE, tuple(K[:2].ravel()), resample=Image.BICUBIC)
        out.paste(lop, (0, 0), lop)
    return out


def do_toa(P=1.5, B=1300, OV=150):  # khối nhà màu be (230,187,160) trên mặt bằng, 250 đến 6000 m², bỏ 4 tòa của Ocean Crest
    import cv2
    ra = []
    for y0 in range(0, int(FH), B):
        Y0, Y1 = max(0, y0 - OV), min(FH, y0 + B + OV)
        a = np.array(ghep_vung(0, Y0, FW, Y1, P)).astype(np.int16)
        mk = ((np.abs(a[..., 0] - 230) < 12) & (np.abs(a[..., 1] - 187) < 12) & (np.abs(a[..., 2] - 160) < 12)).astype(np.uint8) * 255; del a
        mk = cv2.morphologyEx(mk, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n, lab, st, ce = cv2.connectedComponentsWithStats(mk, 8)
        for i in range(1, n):
            A, x0, y0c = st[i, 4] / P / P, ce[i][0] / P, ce[i][1] / P + Y0
            if not (250 <= A <= 6000 and y0 <= y0c < y0 + B) or np.hypot(x0 - cx, y0c - cy) < 230: continue
            x, y, w, h = st[i, :4]; cs, _ = cv2.findContours((lab[y:y + h, x:x + w] == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            p = (cv2.approxPolyDP(max(cs, key=cv2.contourArea), 1.5, True)[:, 0] + [x, y]) / P + [0, Y0]
            ra.append({'p': [[round(float(u), 1), round(float(v), 1)] for u, v in p], 'ten': 'Masteri Grand Coast' if x0 > 2500 and y0c < 3850 else ''})
        del lab, mk
    return ra
os.makedirs(f'{OC}/3d', exist_ok=True)

# nền gần: mặt bằng OCP3 rồi OCP2 từ ô nét, trục mét, 2,6 px mỗi mét
PPM, X0, Y0, X1, Y1 = 2.6, cx - 620, cy - 470, cx + 540, cy + 430  # phía đông hơn là bảng chú thích của mặt bằng OCP2
out = ghep_vung(X0, Y0, X1, Y1, PPM)
out.save(f'{OC}/3d/nen-gan.webp', quality=80, method=5)

# phối cảnh chủ đầu tư thu về 4096 px cho vừa giới hạn ảnh của điện thoại
pc = Image.open(f'{OC}/tong-the-net.webp').convert('RGB'); pc.resize((4096, round(4096 * pc.height / pc.width)), Image.LANCZOS).save(f'{OC}/3d/phoi-canh.webp', quality=74, method=5)

json.dump({'A': [round(v, 9) for v in M[:2].ravel()], 'anh': [6000, 3610], 'tam': [round(cx, 2), round(cy, 2)], 'khung': [FW, FH],
           'gan': [round(X0, 2), round(Y0, 2), round(X1, 2), round(Y1, 2)], 'toa': toa, 'khac': do_toa(), 'nhan': NHAN}, open(f'{OC}/hinh-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('tâm', round(cx), round(cy), 'mét/px phối cảnh', round(float(np.hypot(M[0, 0], M[1, 0])), 4), 'nền gần', out.size)
