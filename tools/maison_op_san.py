#!/usr/bin/env python3
"""Maison Privée: tách nền trắng của bản vẽ mặt bằng tầng CĐT (mb/<k>.webp) để ốp lên sàn tòa trong sa bàn 3D.
Ra mb/op-<k>.webp, cắt theo khung KHUNG (điểm ảnh bản vẽ gốc 1800 × 1271), ngoài tòa trong suốt. 
Nguồn nét: 9 trang mặt bằng tầng trong Drive dự án, 3. LAYOUT / Floor & Unitlayout / tòa M (Artboard 1–4), tòa P (1–5), lưu thành <k>.jpg.
Chạy: python3 tools/maison_op_san.py <thư mục ảnh gốc>"""
import cv2, numpy as np, glob, os, sys
from PIL import Image
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'du-an/Maison-Privee/mb')
KHUNG = {'m': (230, 262, 1372, 832), 'p': (430, 246, 1372, 876)}
# vườn nối hai tòa ở tầng 35 nằm ngoài thân tòa: bỏ (vị trí trên hai tờ bản vẽ không khớp nền tổng mặt bằng)
BO = {'m-tang-35': [(1112, 262, 1158, 449)], 'p-tang-35': [(1112, 676, 1168, 876)]}
for f in sorted(glob.glob(sys.argv[1] + '/[mp]-tang-*.jpg')):
    k = os.path.basename(f)[:-4]; K = KHUNG[k[0]]
    im = np.array(Image.open(f).convert('RGB'))
    W = im.shape[1]; S = 3000 / 1800   # điểm ảnh ra trên một điểm bản 1800 px
    im = cv2.resize(im, (3000, round(im.shape[0] * 3000 / W)), interpolation=cv2.INTER_AREA if W > 3000 else cv2.INTER_CUBIC); print(k, 'gốc', W, end=' ')
    x0, y0, x1, y1 = [round(v * S) for v in K]
    for a in BO.get(k, []): a = [round(v * S) for v in a]; im[a[1]:a[3], a[0]:a[2]] = 255
    im = im[y0:y1, x0:x1].copy(); h, w = im.shape[:2]
    # nền = vùng trắng nối với mép ảnh; nét mảnh được nối kín trước khi loang
    net = (im.min(2) < 236).astype(np.uint8); net = cv2.morphologyEx(net, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    m = np.zeros((h + 2, w + 2), np.uint8); a = np.pad(net, 1); b = np.zeros((h + 4, w + 4), np.uint8)
    cv2.floodFill(a, b, (0, 0), 2); trong = (a[1:-1, 1:-1] != 2).astype(np.uint8)
    mo = cv2.morphologyEx(trong, cv2.MORPH_OPEN, np.ones((13, 13), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(mo, np.ones((13, 13), np.uint8)))
    giu = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 11000]).astype(np.uint8) & trong
    al = cv2.GaussianBlur(giu * 255, (3, 3), 0)
    Image.fromarray(np.dstack([im, al])).save(f'{D}/op-{k}.webp', quality=86, method=6); print(k, giu.mean().round(3))
