"""Dựng du-an/Sunshine-Green-Iconic/hinh-3d.json cho assets/sa-ban-cc.js.
Khung căn đo trên mặt bằng tầng điển hình chủ đầu tư (thap-b-05 cho tầng 4–13, thap-b-02 cho tầng 14–15), toạ độ điểm ảnh khi ảnh 1150px hiện rộng 1211px.
Mặt bằng tòa là hình chữ nhật 40..1172 × 118..788 px; ốp khít vào khối tòa OpenStreetMap (hình chữ nhật nhỏ nhất bao khối), chiều dài theo cạnh dài.
Ba tòa B, C, D cùng mặt bằng; hướng mặt trước/sau của mặt bằng trên thực địa chưa đối chiếu được (minh họa). Tòa A chưa có mặt bằng: dựng khối."""
import json, math, os
from shapely.geometry import Polygon
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'du-an', 'Sunshine-Green-Iconic')
K = json.load(open(os.path.join(D, 'toa.json')))
M = lambda p: [[1212 - x, y] for x, y in p]
DL1 = [(40,120),(248,120),(248,320),(280,320),(280,395),(88,395),(88,205),(40,205)]
DL10 = [(88,510),(280,510),(280,588),(248,588),(248,788),(40,788),(40,703),(88,703)]
LE = {'DL-01': DL1, 'CH-02': [(248,120),(487,120),(487,320),(248,320)], 'CH-03': [(487,120),(727,120),(727,320),(487,320)], 'CH-04': [(727,120),(965,120),(965,320),(727,320)],
      'DL-05': M(DL1), 'DL-10': DL10, 'CH-09': [(248,588),(405,588),(405,788),(248,788)], 'CH-08': [(405,588),(725,588),(725,788),(405,788)],
      'CH-08A': [(725,588),(965,588),(965,788),(725,788)], 'DL-06': M(DL10)}
SK1 = [(40,118),(405,118),(405,318),(280,318),(280,395),(40,395)]; SK6 = [(40,505),(280,505),(280,585),(405,585),(405,785),(40,785)]
SK = {'SK-01': SK1, 'SK-02': [(405,118),(805,118),(805,318),(405,318)], 'SK-03': M(SK1), 'SK-06': SK6, 'SK-05': [(405,585),(805,585),(805,785),(405,785)], 'SK-04': M(SK6)}
X0, X1, Y0, Y1 = 40, 1172, 118, 788
def khung(vien):
    P = Polygon(vien); r = list(P.minimum_rotated_rectangle.exterior.coords)[:4]
    e = [math.dist(r[i], r[(i + 1) % 4]) for i in range(4)]; i = 0 if e[0] >= e[1] else 1
    a, b, d = r[i], r[(i + 1) % 4], r[(i + 3) % 4]          # a→b cạnh dài, a→d cạnh ngắn
    return a, [(b[0] - a[0]) / (X1 - X0), (b[1] - a[1]) / (X1 - X0)], [(d[0] - a[0]) / (Y1 - Y0), (d[1] - a[1]) / (Y1 - Y0)]
# Ảnh gốc 1150×838 (cả 15 ảnh thap-b/c/d cùng khổ, cùng khung bản vẽ, lệch ±3 px): hiện rộng 1211 px nên tỉ lệ S, lề trên OY.
S, OY, WI, HI = 1211 / 1150, (908 - 838 * 1211 / 1150) / 2, 1150, 838
def op(k):   # phép biến đổi điểm ảnh gốc -> mét cho assets/sa-ban-cc.js (ốp ảnh mặt bằng lên sàn tầng)
    a, u, v = k
    return {'w': WI, 'h': HI, 'm': [round(S * u[0], 6), round(S * v[0], 6), round(a[0] - X0 * u[0] + (OY - Y0) * v[0], 3),
                                    round(S * u[1], 6), round(S * v[1], 6), round(a[1] - X0 * u[1] + (OY - Y0) * v[1], 3)]}
def dat(p, k):
    a, u, v = k; return [[round(a[0] + (x - X0) * u[0] + (y - Y0) * v[0], 2), round(a[1] + (x - X0) * u[1] + (y - Y0) * v[1], 2)] for x, y in p]
toa = {'A': {'ten': ['TÒA A', '15 tầng'], 'vien': K['toa']['A']['vien'], 'nhom': []}}
for t in 'BCD':
    k = khung(K['toa'][t]['vien'])
    toa[t] = {'ten': [f'TÒA {t}', '15 tầng · căn hộ, Duplex, Sky Villa'], 'vien': K['toa'][t]['vien'], 'nhom': [
        {'t': [4], 'mb': '4', 'o': [{'c': c, 'p': dat(p, k)} for c, p in LE.items()], 'op': op(k)},
        {'t': [5, 7, 9, 11, 13], 'mb': 'le', 'o': [{'c': c, 'p': dat(p, k)} for c, p in LE.items()], 'op': op(k)},
        {'t': [6, 8, 10, 12], 'mb': 'chan', 'o': [{'c': c, 'p': dat(p, k)} for c, p in LE.items()], 'op': op(k)},
        {'t': [14], 'mb': '14', 'o': [{'c': c, 'p': dat(p, k)} for c, p in SK.items()], 'op': op(k)},
        {'t': [15], 'mb': '15', 'o': [{'c': c, 'p': dat(p, k)} for c, p in SK.items()], 'op': op(k)}]}
H = {'nguon': K['nguon'] + '; khung căn đo trên mặt bằng tầng điển hình chủ đầu tư, ốp vào khối tòa (minh họa).', 'tam': K['tam'], 'lat': K['lat'], 'ranh': K['ranh'], 'duong': K['duong'],
     'tang': {'cao': [4.5, 4.5, 4.5] + [3.3] * 12, 'de': 3}, 'toa': toa}
json.dump(H, open(os.path.join(D, 'hinh-3d.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', os.path.getsize(os.path.join(D, 'hinh-3d.json')))
