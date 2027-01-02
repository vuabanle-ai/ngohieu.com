"""Phần gộp từ sa bàn Vinhomes Ocean Park 1 cũ (du-an/vinhomes-ocean-park/, gộp vào trang chung-cu 02/01/2027):
4 phân khu thấp tầng, các tiện ích lớn và dãy shop Malibu Walk. Ghi khu-them.json, dung.py nối vào D.tm.

Toạ độ nguồn là ĐIỂM ẢNH của nền cũ nen-ocp1.webp (2576×1814). Nền cũ và tmb.webp của trang này là cùng một tờ
"Tổng mặt bằng tiện ích điểm nhấn", chỉ lệch khung: PX = phép đổi điểm ảnh nền cũ -> mét sa bàn (y lên bắc), tính bằng
khớp SIFT nen-ocp1.webp với tmb.webp (1.128 điểm, lệch trung bình 0,7 px ≈ 1 m) rồi nhân phép đặt `mat` của tmb.json.
Đổi tmb.webp / tmb.json thì tính lại PX.  Chạy: python3 tools/ocp1-chung-cu/khu_them.py [--xem anh.png]  rồi dung.py."""
import json, os, sys, math
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, '..', '..')
PX = [[1.308688, -0.010753, -57.002827], [0.021933, -1.304984, 2154.53384]]
def m(p): return [round(PX[0][0] * p[0] + PX[0][1] * p[1] + PX[0][2], 1), round(PX[1][0] * p[0] + PX[1][1] * p[1] + PX[1][2], 1)]
_T = json.load(open(os.path.join(G, 'tmb.json')))['mat']
def tm(p): return [round(_T[0] * p[0] + _T[2] * p[1] + _T[4], 1), round(-(_T[1] * p[0] + _T[3] * p[1] + _T[5]), 1)]   # điểm ảnh tmb.webp -> mét
def bb(ps): return [min(p[0] for p in ps), min(p[1] for p in ps), max(p[0] for p in ps), max(p[1] for p in ps)]
XANH, LA = '#1f5f9e', '#2f7d32'
# ranh phân khu thấp tầng: vẽ theo viền xanh trên tổng mặt bằng chủ đầu tư (minh hoạ); số cuối = chỗ đặt nhãn, ĐIỂM ẢNH tmb.webp,
# đặt đè lên biển tên vàng in sẵn trên nền để không thành hai nhãn cạnh nhau
TT = [
 ('ngoc-trai', 'Ngọc Trai', 'Biệt thự đảo', 'Đảo biệt thự giữa hồ trung tâm 24,5 ha', 'Biệt thự đơn lập, song lập, liền kề',
  [[1244,510],[1300,464],[1400,456],[1470,500],[1580,600],[1660,660],[1710,760],[1720,880],[1690,960],[1620,1010],[1540,1040],[1480,1030],[1400,940],[1320,860],[1290,800],[1260,660]], [1060, 686]),
 ('san-ho', 'San Hô', 'Thấp tầng', 'Bờ Nam hồ trung tâm, cạnh Đại học VinUni', 'Biệt thự, liền kề, shophouse',
  [[1305,1045],[1345,1040],[1680,1262],[1650,1323],[1300,1095]], [1144, 1066]),
 ('sao-bien', 'Sao Biển', 'Thấp tầng', 'Bờ Đông Bắc hồ trung tâm, dọc đại lộ Đại Tây Dương', 'Biệt thự, liền kề, shophouse',
  [[1712,705],[1838,522],[2385,880],[2310,975],[2120,855],[2010,955],[1905,870],[1735,760]], [1660, 704]),
 ('hai-au', 'Hải Âu', 'Thấp tầng', 'Phía Nam biển hồ nước mặn, gần Bệnh viện Vinmec', 'Biệt thự, liền kề, shophouse',
  [[1680,1460],[1700,1330],[1790,1170],[1880,1100],[2000,1085],[2440,1080],[2440,1390],[2100,1385],[1960,1330],[1860,1360],[1760,1450],[1710,1480]], [1760, 1140]),
]
# hồ trung tâm 24,5 ha và biển hồ nước mặn 6,1 ha đã in tên sẵn trên nền, số liệu có trong bảng Thông tin dự án: không đặt nhãn trùng
TI = [
 ('vinuni', 'Đại học VinUni', 'Đại học VinUni', 'Giáo dục', 'Trường đại học tư thục của Vingroup', [1310, 1330]),
 ('vinmec', 'Bệnh viện Vinmec', 'Bệnh viện Vinmec', 'Y tế', 'Phòng khám, bệnh viện quốc tế Vinmec Ocean Park', [1740, 1530]),
 ('vincom', 'Vincom Mega Mall', 'Vincom Mega Mall', 'Thương mại', 'Trung tâm thương mại Vincom Mega Mall Ocean Park', [2420, 940]),
]
ra = []
# Malibu Walk (ô B3-CC01, 60 căn): mã, diện tích chép đúng mặt bằng chủ đầu tư anh Hiếu gửi 02/01/2027 (du-an/vinhomes-ocean-park/tmdv.json, tools/ocp1_tmdv.py).
# Hình lô là MINH HOẠ: dãy vẽ theo khối in trên tổng mặt bằng nên ngắn hơn kích thước ghi trên sơ đồ (khoảng 97 m so với 120,7 m).
lo = [l for l in json.load(open(os.path.join(R, 'du-an', 'vinhomes-ocean-park', 'tmdv.json'), encoding='utf8'))['lo'] if l['k'] == 'malibu']
assert len(lo) == 60
ml = [dict(ma=l['ma'], n=l['n'], dt=l['dt'], xd=l['xd'], mt=l.get('mt'), p=[m(q) for q in l['p']]) for l in lo]
tat = [q for l in ml for q in l['p']]; b = bb(tat)
# nền khu = bao lồi các lô, nới 4 m
def loi(ps):
    ps = sorted(set(map(tuple, ps)))
    def nua(ps):
        h = []
        for p in ps:
            while len(h) > 1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1]) - (h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 0: h.pop()
            h.append(p)
        return h[:-1]
    return nua(ps) + nua(ps[::-1])
h = loi(tat); cx = sum(p[0] for p in h) / len(h); cy = sum(p[1] for p in h) / len(h)
v = [[round(x + 4 * (x - cx) / math.hypot(x - cx, y - cy), 1), round(y + 4 * (y - cy) / math.hypot(x - cx, y - cy), 1)] for x, y in h]
ra.append(dict(id='malibu', ten='Shophouse Malibu Walk', ngan='Malibu Walk', cum='Masteri Waterfront', mau='#b4530f',
  mo='Ô đất B3-CC01, giữa các tòa Masteri Waterfront', facts=[['Ký hiệu ô đất', 'B3-CC01'], ['Số căn', '60']], lo=ml, v=v, day=[],
  c=[round((b[0]+b[2])/2, 1), round((b[1]+b[3])/2, 1)], bb=[b[0]-6, b[1]-6, b[2]+6, b[3]+6], goc=0, mh=1))
for id, ten, tag, mo, loai, poly, at in TT:
    v = [m(p) for p in poly]; b = bb(v)
    ra.append(dict(id=id, kieu='tt', ten='Phân khu ' + ten, ngan=ten, cum=tag, mau=XANH, mo=mo,
      facts=[['Loại hình', loai], ['Quỹ căn', 'Hàng chuyển nhượng'], ['Mã căn, diện tích từng căn', 'Chưa có sơ đồ phân lô của chủ đầu tư']], v=v, day=[], c=tm(at), bb=b, goc=0))
for id, ten, ngan, tag, mo, at in TI:
    c = m(at); w = max(150, len(ngan) * 15); v = [[c[0]-w/2, c[1]-24], [c[0]+w/2, c[1]-24], [c[0]+w/2, c[1]+24], [c[0]-w/2, c[1]+24]]
    ra.append(dict(id=id, kieu='ti', ten=ten, ngan=ngan, cum=tag, mau=LA, mo=mo, facts=[], v=v, day=[], c=c, bb=[c[0]-170, c[1]-130, c[0]+170, c[1]+130], goc=0))
json.dump(ra, open(os.path.join(G, 'khu-them.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('đã ghi khu-them.json:', len(ra), 'khu; Malibu Walk', len(ml), 'căn')
if '--xem' in sys.argv:   # vẽ kiểm tra lên tmb.webp
    from PIL import Image, ImageDraw
    T = json.load(open(os.path.join(G, 'tmb.json'))); a, bq, c_, d, e, f = T['mat']; det = a * d - bq * c_
    def px(p): x, y = p[0] - e, -p[1] - f; return ((d * x - c_ * y) / det, (-bq * x + a * y) / det)
    im = Image.open(os.path.join(R, 'du-an', 'vinhomes-ocean-park', 'chung-cu', 'tmb.webp')).convert('RGB'); dr = ImageDraw.Draw(im)
    for k in ra:
        dr.line([px(p) for p in k['v'] + k['v'][:1]], fill=k['mau'], width=3)
        for l in k.get('lo', []): dr.polygon([px(p) for p in l['p']], outline='#d00')
    im.save(sys.argv[sys.argv.index('--xem') + 1])
