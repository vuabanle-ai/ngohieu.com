#!/usr/bin/env python3
"""Dựng tmdv.json cho sa bàn Vinhomes Ocean Park 1 (du-an/vinhomes-ocean-park):
hai khu TMDV thấp tầng anh Hiếu gửi ngày 02/01/2027.
- HD09-SP (Tổng mặt bằng TMDV CCKO-02, giữa đường Biển Hồ và Hải Đăng 09): 61 căn,
  mã, mẫu nhà, DT đất tầng 1, DT thửa đất, tổng DTXD chép đúng số in trên ảnh. Ảnh không ghi mặt tiền.
- Malibu Walk (ô đất B3-CC01): 60 căn, DT đất / DT xây dựng chép đúng vòng tròn trên ảnh,
  mặt tiền chép từ chuỗi kích thước in dọc hai cạnh ngoài (căn 1-20, 41-60). Căn 21-40 bản vẽ không ghi kích thước.
Hình lô dựng lại theo ảnh (minh họa); vị trí khớp mặt bằng tổng thể: HD09 theo 4 tủ điện + 2 đầu dãy,
Malibu theo khối dãy nhà trên nen-ocp1-hd.webp (nền bản mới 02/01/2027, đặt cùng khung ảnh cũ bằng khớp SIFT). Toạ độ ra là toạ độ ảnh nền 2576×1814."""
import json, numpy as np, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'vinhomes-ocean-park', 'tmdv.json')

def fit(src, dst):
    A = np.array([[x, y, 1] for x, y in src]); B = np.array(dst)
    M, *_ = np.linalg.lstsq(A, B, rcond=None); return M.T  # 2x3
def tf(M, p): return [round(float(M[0][0]*p[0]+M[0][1]*p[1]+M[0][2]) / 2, 2), round(float(M[1][0]*p[0]+M[1][1]*p[1]+M[1][2]) / 2, 2)]

# ---------------- HD09-SP ----------------
# (mã, mẫu, DT tầng 1, DT thửa, tổng DTXD); None = ảnh không ghi / không đọc chắc
TOP = [('BH-02','SP2.02.01',None,None,None),('BH-06','SP1.04.03','65,7','127',None),('BH-08','SP1.04.01M','65,8','125,6','308'),
 ('BH-10','SP1.04.01','65,8','124,2','308'),('BH-12','SP1.04.01M','65,8','122,8','308'),('BH-16','SP1.04.01','65,8','121,4','308'),
 ('BH-18','SP1.04.01M','65,8','120','308'),('BH-20','SP1.04.01','65,8','118,6','308'),('BH-22','SP1.04.02M','65,8','117,1','311,6'),
 ('BH-24','SP1.03.03','65,5','163,5','311,3'),
 ('BH-26','SP1.03.03M','65,5','160,7','311,3'),('BH-28','SP1.04.02','65,8','111,7','311,6'),('BH-30','SP1.04.01M','65,8','110,3','308'),
 ('BH-32','SP1.04.01','65,8','108,9','308'),('BH-34','SP1.04.01M','65,8','107,5','308'),('BH-36','SP1.04.01','65,8','106,1','308'),
 ('BH-38','SP1.04.01M','65,8','104,7','308'),('BH-40','SP1.04.01','65,8','103,3','308'),('BH-42','SP1.04.02M','65,8','101,9','311,6'),
 ('BH-46','SP1.03.02','78,6','141,9','376,4'),
 ('BH-48','SP1.03.01M','76','139,1','365,1'),('BH-50','SP1.02.02','75,1','96,5','359'),('BH-52','SP1.01.06M','73,7','95,1','349,2'),
 ('BH-54','SP1.01.05','72,3','93,7','342,5'),('BH-56','SP1.01.04M','70,9','92,3','336,4'),('BH-58','SP1.01.03','69,5','90,9','329,7'),
 ('BH-60','SP1.01.02M','68,1','89,4','323,5'),('BH-62','SP1.01.01','66,6','88','316,8'),('BH-64','SP1.02.01M','65,2','86,6','309,5'),
 ('BH-66','SP2.01.01','76,4','154,7','366')]
BOT = [('09-01','SP2.03.01','145,3','283,6','660,5'),('09-03','SP1.05.01','106,9','128,4','496,9'),('09-05','SP1.04.03M','65,7','127',None),
 ('09-09','SP1.04.01','65,8','125,6','308'),('09-11','SP1.04.01M','65,8','124,2','308'),('09-15','SP1.04.01','65,8','122,8','308'),
 ('09-17','SP1.04.01M','65,8','121,4','308'),('09-19','SP1.04.01','65,8','120','308'),('09-21','SP1.04.01M','65,8','118,6','308'),
 ('09-23','SP1.04.02','65,8','117,1','311,6'),('09-25','SP1.03.03M','65,5','163,5','311,3'),
 ('09-27','SP1.03.03',None,None,None),('09-29','SP1.04.02M','65,8','111,7','311,6'),('09-31','SP1.04.01','65,8','110,3','308'),
 ('09-33','SP1.04.01M','65,8','108,9','308'),('09-35','SP1.04.01','65,8','107,5','308'),('09-37','SP1.04.01M','65,8','106,1','308'),
 ('09-39','SP1.04.01','65,8','104,7','308'),('09-41','SP1.04.01M','65,8','103,3','308'),('09-45','SP1.04.02','65,8','101,9','311,6'),
 ('09-55','SP1.03.02M','78,6','141,9','376,4'),
 ('09-57','SP1.03.01','76','139,1','365,1'),('09-59','SP1.02.02M','75,1','96,5','359'),('09-61','SP1.01.06','73,7','95,1','349,2'),
 ('09-63','SP1.01.05M','72,3','93,7','342,5'),('09-65','SP1.01.04','70,9','92,3','336,4'),('09-67','SP1.01.03M','69,5','90,9','329,7'),
 ('09-69','SP1.01.02','68,1','89,4','323,5'),('09-71','SP1.01.01M','66,6','88','316,8'),('09-73','SP1.02.01','65,2','86,6','309,5'),
 ('09-75','SP2.01.01M','76,4','148','366')]
assert len(TOP) == 30 and len(BOT) == 31
ln = lambda x0, y0, x1, y1: (lambda x: y0 + (x - x0) * (y1 - y0) / (x1 - x0))
t1, b1 = ln(275, 292, 640, 317), ln(275, 364, 640, 390)
t2, b2 = ln(684, 322, 1089, 350), ln(684, 396, 1049, 421)
t3, d3 = ln(1127.5, 357.5, 1542.5, 382.5), ln(1127.5, 442.5, 1542.5, 457.5)
def even(a, b, n): return [a + (b - a) * i / n for i in range(n + 1)]
def quad(xa, xb, top, bot):
    return [[xa, top(xa) if callable(top) else top], [xb, top(xb) if callable(top) else top],
            [xb, bot(xb) if callable(bot) else bot], [xa, bot(xa) if callable(bot) else bot]]
hp = {}
hp['BH-02'] = [[225, 292], [275, 292], [275, 407], [197, 407], [197, 312]]
hp['09-01'] = [[197, 407], [230, 407], [230, 528.5], [181, 528.5], [166, 500]]
hp['09-03'] = [[230, 407], [271, 407], [271, 528.5], [230, 528.5]]
X1 = [275, 317.5, 358.5, 400, 441, 482.5, 524, 564, 604, 644]
for i, r in enumerate(TOP[1:10]): hp[r[0]] = quad(X1[i], X1[i+1], t1, b1)
XB1 = [271, 312.5, 353.5, 395, 436, 477.5, 519, 560, 600, 639]
for i, r in enumerate(BOT[2:11]): hp[r[0]] = quad(XB1[i], XB1[i+1], 456, 528.5)
X2 = even(684, 1089, 10)
for i, r in enumerate(TOP[10:20]): hp[r[0]] = quad(X2[i], X2[i+1], t2, (lambda x: 440) if i == 9 else b2)
XB2 = even(676, 1085, 10)
for i, r in enumerate(BOT[11:21]): hp[r[0]] = quad(XB2[i], XB2[i+1], 440 if i == 9 else 456, 528.5)
X3 = [1127.5, 1167.5, 1207.5, 1247.5, 1287.5, 1327.5, 1367.5, 1409, 1450, 1492.5, 1542.5]
for i, r in enumerate(TOP[20:30]): hp[r[0]] = quad(X3[i], X3[i+1], t3, d3)
for i, r in enumerate(BOT[21:31]): hp[r[0]] = quad(X3[i], X3[i+1], d3, 528.5)
# ảnh HD09 (1600 px) -> nen-ocp1-hd.webp (5152 px): 4 góc dãy nhà khớp dải nhà trên mặt bằng tổng thể
MH = fit([(197, 292), (1545, 382), (1545, 528.5), (166, 528.5)],
         [(1933, 696), (2202, 980), (2184, 1032), (1892.5, 740)])
lots = []
for r in TOP + BOT:
    ma, mau, t1_, th, xd = r
    lots.append({'k': 'hd09', 'ma': 'HD09-SP ' + ma, 'n': ma, 'mau': mau, 'dt1': t1_, 'dt': th, 'xd': xd,
                 'p': [tf(MH, q) for q in hp[ma]]})

# ---------------- Malibu Walk B3-CC01 ----------------
DT = {1: '203,3', 20: '203,3', 10: '182,8', 11: '182,8', 21: '191,2', 40: '191,2', 30: '172,5', 31: '172,5',
      41: '198,1', 60: '198,1', 42: '153,3', 59: '153,3', 50: '210', 51: '210'}
for i in range(2, 10): DT[i] = '134,1'
for i in range(12, 20): DT[i] = '134'
for i in list(range(22, 30)) + list(range(32, 40)): DT[i] = '126,5'
for i in list(range(43, 50)) + list(range(52, 59)): DT[i] = '154'
XD = {i: ('65' if i in (1, 20, 21, 40) else '66') for i in range(1, 41)}
XD.update({i: ('79' if i in (41, 60) else '79,2') for i in range(41, 61)})
W = [8.8] + [5.5] * 8 + [7.5, 7.5] + [5.5] * 8 + [8.8]   # từ dưới lên, như chuỗi kích thước
K = 10.13   # px ảnh 2560 / m (chuỗi 120,7 m cạnh ngoài căn 1-20)
def khoi(A, B, C, dsau, tu=0.0):
    A, B, C = map(np.array, (A, B, C)); u = (B - A) / np.linalg.norm(B - A); v = (C - A) / np.linalg.norm(C - A)
    L = np.linalg.norm(B - A); o = (L - sum(W) * K) / 2; res = []; x = o
    for w in W:
        a, b = x, x + w * K
        res.append([(A + u*a + v*tu*K).tolist(), (A + u*b + v*tu*K).tolist(), (A + u*b + v*(tu+dsau)*K).tolist(), (A + u*a + v*(tu+dsau)*K).tolist()])
        x = b
    return res
# ô trái (căn 1-20): cạnh ngoài phía tây; ô phải: cạnh ngoài phía đông (41-60), dãy trong 21-40
trai = khoi((623, 1178), (1259, 131), (928, 1363), 24.4)
ngoai = khoi((1391, 1643), (2025, 595), (932, 1366), 28)
trong = khoi((1391, 1643), (2025, 595), (932, 1366), 23, 28)
# ảnh Malibu (2560 px) -> nen-ocp1-hd.webp: khối dãy 21-60 khớp khối xanh trên mặt bằng tổng thể
MM = fit([(1391, 1643), (2025, 595), (932, 1366)], [(2509, 2133), (2607, 1976), (2440.7, 2090.6)])
# 02/01/2027 nền đổi sang tổng mặt bằng bản mới (MICC): khối Malibu vẽ gọn hơn, dời về đúng khối nhà trên nền mới
KM = fit([(2492.5, 1905), (2607.5, 1972.5), (2505, 2130), (2395, 2062.5)], [(2470, 1915), (2572.5, 1972.5), (2487.5, 2110), (2397.5, 2055)])
MM = np.vstack([MM, [0, 0, 1]]); MM = (np.vstack([KM, [0, 0, 1]]) @ MM)[:2]
for i in range(1, 61):
    p = trai[i-1] if i <= 20 else trong[i-21] if i <= 40 else ngoai[i-41]
    mt = None if 21 <= i <= 40 else (str(W[(i-1) % 20]).replace('.', ',') + ' m')
    lots.append({'k': 'malibu', 'ma': 'B3-CC01-%02d' % i, 'n': '%02d' % i, 'dt': DT[i], 'xd': XD[i], 'mt': mt,
                 'p': [tf(MM, q) for q in p]})
json.dump({'nguon': 'Tổng mặt bằng TMDV CCKO-02 (HD09-SP), mặt bằng B3-CC01 (Malibu Walk) anh Hiếu gửi 02/01/2027', 'lo': lots},
          open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(lots), 'lô ->', OUT)
