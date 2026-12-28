"""Nền mặt bằng, mặt tiền, ảnh phối cảnh Eco Retreat. Chạy: python3 anh.py <thư mục ảnh nguồn>  (ảnh nguồn không lưu trong kho; danh sách ở nguon.json)
Nguồn: Drive dự án (9. RỪNG HỒNG / 2. HÌNH PHỐI CẢNH), tổng mặt bằng Rừng Hồng chủ đầu tư."""
import sys, os, glob, json, cv2, numpy as np
from PIL import Image
N = sys.argv[1]; G = os.path.dirname(os.path.abspath(__file__)); RA = os.path.join(G, '..', '..', 'du-an', 'Eco-Retreat-Long-An'); os.makedirs(RA + '/pc', exist_ok=True)
tim = lambda k: glob.glob(f'{N}/*{k}*')[0]
doc = lambda k: cv2.imread(tim(k))
luu = lambda im, f, q=82: Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA if im.shape[2] == 4 else cv2.COLOR_BGR2RGB)).save(f, quality=q, method=6)
# nền: cắt logo, bảng chú thích, la bàn
t = cv2.imread(sys.argv[2]); h, w = t.shape[:2]; S = 1527/1920; q = lambda x, y: [(x/S-460)*w/1000, y/S*h/992]
m = np.zeros((h, w), 'uint8'); cv2.fillPoly(m, [np.array([q(366,0), q(1012,0), q(1026,92), q(1161,92), q(1161,597), q(366,597)], 'int32')], 255); m[:4] = 0; m[:, :4] = 0; m[:, -4:] = 0
m = cv2.GaussianBlur(m, (0, 0), 3); luu(np.dstack([t, m]), RA + '/nen-tmb.webp', 86); luu(cv2.resize(np.dstack([t, m]), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), RA + '/nen-tmb-nho.webp', 78)
# mặt tiền: 8 × 2 ô 256 × 384
W, H = 256, 384; at = np.zeros((2*H, 8*W, 3), 'uint8')
def o(i, im, p):
    if len(p) == 4 and not isinstance(p[0], tuple): x0, y0, x1, y1 = p; p = [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
    M = cv2.getPerspectiveTransform(np.float32(p), np.float32([(0,0),(W,0),(W,H),(0,H)])); at[i//8*H:(i//8+1)*H, i%8*W:(i%8+1)*W] = cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_AREA if False else cv2.INTER_CUBIC)
tn, hh, np_, bt, dl = doc('2bihmt'), doc('xmgxkb'), doc('0kqc9g'), doc('djurhv'), doc('qeq6dp'); hh = cv2.resize(hh, (2574, 1449), interpolation=cv2.INTER_AREA)
tn = cv2.resize(tn, (2576, 1449), interpolation=cv2.INTER_AREA)
for i, x in enumerate((732, 1011, 1290, 1569)): o(i, tn, (x, 446, x+279, 872))
for i, x in enumerate((508, 669, 831, 992)): o(4+i, np_, (x, 274, x+161, 547))
o(8, hh, [(1160,722),(1361,722),(1361,1142),(1148,1142)]); o(9, hh, [(1361,722),(1562,722),(1574,1142),(1361,1142)])
o(10, bt, (322, 203, 533, 505)); o(11, bt, (533, 203, 746, 505)); o(12, bt, (868, 203, 1118, 505))
o(13, dl, [(372,262),(560,290),(560,598),(372,618)]); o(14, dl, [(560,290),(690,318),(690,588),(560,598)])
s = np.full((H, W, 3), (228, 232, 234), 'uint8'); s[256:] = (92, 98, 100)      # tường hông: sơn trắng, chân gạch xám, cửa sổ nhỏ
for y in (40, 160, 285): cv2.rectangle(s, (105, y), (151, y+62), (70, 78, 84), -1); cv2.rectangle(s, (110, y+5), (146, y+57), (150, 176, 190), -1)
at[H:, 7*W:] = s; luu(at, RA + '/mat-tien.webp', 86); cv2.imwrite('/tmp/at.jpg', at)
luu(tn[8:212, 1190:1532], RA + '/mat-tien-thap.webp', 85); cv2.imwrite('/tmp/th.jpg', tn[0:230, 1150:1560])
# ảnh phối cảnh
PC = [('12e7gz','toan-canh-rung-hong'),('bxj84h','rung-hong-va-ho-thien-nga'),('8cnp7e','quang-truong-sang-tao'),('exiu5z','quang-truong-le-hoi'),('o0fc9o','biet-thu-quang-truong-tren-cao'),('2bihmt','nha-pho-trung-tam-dai-lo'),('vo62s8','nha-pho-trung-tam-goc'),('3pg6rr','pho-di-bo-forest-onsen'),('uw6ogt','nha-pho-trung-tam-ho-thien-nga-3'),('8556y0','nha-pho-trung-tam-goc-2'),('xmgxkb','biet-thu-pho'),('w6dks7','ban-cong-hoa-hong')]
for k, n in PC:
    im = doc(k); a = cv2.resize(im, (2400, round(im.shape[0]*2400/im.shape[1])), interpolation=cv2.INTER_AREA); luu(a, f'{RA}/pc/{n}.webp', 80); luu(cv2.resize(a, (760, round(a.shape[0]*760/2400)), interpolation=cv2.INTER_AREA), f'{RA}/pc/{n}-nho.webp', 76)
for k, n, x0, x1 in [('qeq6dp','nha-pho-dai-lo',65,1463),('djurhv','biet-thu-quang-truong',64,1464),('0kqc9g','nha-pho-vuon',64,1464)]:
    im = doc(k)[:, x0:x1]; luu(im, f'{RA}/pc/{n}.webp', 86); luu(cv2.resize(im, (760, round(im.shape[0]*760/im.shape[1])), interpolation=cv2.INTER_AREA), f'{RA}/pc/{n}-nho.webp', 78)
a = doc('o0fc9o'); a = cv2.resize(a, (1600, 900), interpolation=cv2.INTER_AREA); cv2.imwrite(RA + '/anh-eco-retreat.jpg', a, [1, 84])
