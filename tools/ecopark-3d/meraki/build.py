# Meraki Residences Ecopark (2 tháp M1, M2, 30 tầng): dựng du-an/Ecopark-Hung-Yen/meraki/hinh-3d.json cho vung-3d.js.
# Nguồn: 4 tờ "Mặt bằng điển hình Meraki Residences V2" 1A, 1B, 2A, 2B (1800×1329) và tờ "Phân bổ căn hộ" (xem tools/meraki-nguon.json).
# Các tờ này có in chìm tên web đăng lại nên KHÔNG đưa ảnh lên trang, chỉ chép mã căn, loại, diện tích đúng như in.
# Khung căn đo trên ảnh 1A (kiểu DH1: tờ 1A, 1B cùng bố trí căn, chỉ khác lô gia) và 2B (kiểu DH2: tờ 2A, 2B), đơn vị điểm ảnh
# màn hình 1211 px (= ảnh gốc × 0,6728). Tỉ lệ mét lấy theo diện tích in trên sơ đồ; hướng bản vẽ: mũi tên Bắc chỉ góc trên phải (45°).
# Vị trí 2 tháp: lô đất trống cạnh Đại học Y khoa Tokyo, phía tây sân golf (bản đồ tổng thể chủ đầu tư) – minh họa.
import json, math
DA = '/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/'
TAM_LL = (20.96506, 105.93465)
R = 6378137
def merc(lat, lng): return R * math.radians(lng), R * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))

# bảng in trên sơ đồ: mã: (loại, số thứ nhất, số thứ hai) – sơ đồ không ghi tên 2 cột diện tích
B1 = {'S01': ('3PN 3WC', '125.3', '18.5'), 'S02': ('2PN 2WC', '83.1', '17.5'), 'S03': ('2PN 2WC', '87.5', '17.8'), 'S05A': ('2PN 2WC', '90.5', '17.9'),
      'S05': ('2PN 2WC', '81.6', '17.8'), '06': ('STUDIO', '34.8', '3.5'), '08A': ('STUDIO', '34.8', '3.5'), '08B': ('1PN 1WC', '39.4', '3.5'),
      '08': ('2PN 2WC', '71.3', '5.8'), '09': ('3PN 2WC', '112.9', '5.9')}
B2 = {'S01': ('2PN 2WC', '85.0', '17.8'), 'S02': ('2PN 2WC', '83.9', '17.5'), 'S03': ('3PN 3WC', '125.6', '18.5'), 'S05A': ('3PN 2WC', '121.9', '17.9'),
      'S05': ('2PN 2WC', '82.6', '17.8'), '06': ('1PN 1WC', '39.9', '3.5'), '08A': ('2PN 2WC', '70.1', '5.6'), '08': ('2PN 2WC', '71.3', '5.8'),
      '09': ('2PN 2WC', '77.5', '5.9')}
# khung căn [u0, v0, u1, v1] (màn hình 1211 px)
G1 = {'M1': {'S05': [735, 133, 830, 236], '06': [830, 133, 877, 236], '08A': [877, 133, 925, 236], '08B': [925, 133, 978, 236], '08': [978, 133, 1074, 236],
             'S05A': [735, 254, 818, 374], '09': [960, 254, 1074, 374], 'S03': [735, 394, 828, 492], 'S02': [828, 394, 924, 492], 'S01': [924, 394, 1074, 492]},
      'M2': {'S05': [280, 535, 375, 628], '06': [280, 628, 375, 675], '08A': [280, 675, 375, 725], '08B': [280, 725, 375, 775], '08': [280, 775, 375, 870],
             'S05A': [395, 535, 518, 612], '09': [395, 757, 518, 870], 'S03': [538, 535, 632, 630], 'S02': [538, 630, 632, 722], 'S01': [538, 722, 632, 870]}}
G2 = {'M1': {'S05': [735, 133, 830, 236], '06': [830, 133, 882, 236], '08A': [882, 133, 978, 236], '08': [978, 133, 1074, 236],
             'S05A': [735, 254, 848, 374], '09': [990, 254, 1074, 374], 'S03': [735, 394, 885, 492], 'S02': [885, 394, 978, 492], 'S01': [978, 394, 1074, 492]},
      'M2': {'S05': [280, 535, 375, 628], '06': [280, 628, 375, 683], '08A': [280, 683, 375, 775], '08': [280, 775, 375, 870],
             'S05A': [395, 535, 518, 645], '09': [395, 790, 518, 870], 'S03': [538, 535, 632, 680], 'S02': [538, 680, 632, 775], 'S01': [538, 775, 632, 870]}}
VIEN = {'M1': [735, 133, 1074, 492], 'M2': [280, 535, 632, 870]}
# tỉ lệ: khớp diện tích khung với số thứ nhất in trên sơ đồ (cả 2 kiểu, 2 tháp)
num = den = 0
for G, B in ((G1, B1), (G2, B2)):
    for tw in G:
        for c, (a, b, x, y) in G[tw].items():
            A = (x - a) * (y - b); num += float(B[c][1]) * A; den += A * A
S = math.sqrt(num / den)   # m / px
uc = (sum(VIEN['M1'][::2]) / 2 + sum(VIEN['M2'][::2]) / 2) / 2; vc = (sum(VIEN['M1'][1::2]) / 2 + sum(VIEN['M2'][1::2]) / 2) / 2
r2 = 1 / math.sqrt(2)
def m(u, v):   # điểm bản vẽ -> (x đông, z nam) mét
    du, dv = u - uc, v - vc
    E = S * (du + dv) * r2; N = S * (du - dv) * r2
    return [round(E, 2), round(-N, 2)]
def ro(r): a, b, x, y = r; return [m(a, b), m(x, b), m(x, y), m(a, y)]
HUONG = ['B', 'ĐB', 'Đ', 'ĐN', 'N', 'TN', 'T', 'TB']
def huong(r, tw):
    a, b, x, y = r; A, B_, X, Y = VIEN[tw]
    ex = []
    if a <= A + 2: ex.append((-1, 0))
    if x >= X - 2: ex.append((1, 0))
    if b <= B_ + 2: ex.append((0, -1))
    if y >= Y - 2: ex.append((0, 1))
    out = []
    for du, dv in ex:
        E = (du + dv) * r2; N = (du - dv) * r2
        out.append(HUONG[round(math.degrees(math.atan2(E, N)) % 360 / 45) % 8])
    return '-'.join(out)

TANG = ['01', '02', '03', '05', '05A', '06', '08', '08A', '09', '10', '11', '12A', '15', '15A', '16', '18', '18A', '19', '20', '22', '23', '24', '25', '26', '27', '28', '29', '30']
CAO = {'01': 5.0, '02': 5.0, '20': 7.5, '30': 4.5}
K1A = ['05A', '06', '08', '10', '24', '26', '28']; K1B = ['03', '05', '08A', '09', '11', '23', '25', '27']
K2A = ['15A', '16', '18']; K2B = ['12A', '15', '18A', '19']
idx = {t: i + 1 for i, t in enumerate(TANG)}
NHOM = [('DH1 (tờ 1A)', K1A, G1, B1), ('DH1 (tờ 1B)', K1B, G1, B1), ('DH2 (tờ 2A)', K2A, G2, B2), ('DH2 (tờ 2B)', K2B, G2, B2)]
toa = {}
for tw in ('M1', 'M2'):
    nh = []
    for ten, ks, G, B in NHOM:
        o = []
        for c, r in G[tw].items():
            l, d, d2 = B[c]
            o.append({'c': c, 'l': l, 'd': d, 'd2': d2, 'h': huong(r, tw), 'p': ro(r)})
        nh.append({'t': [idx[k] for k in ks], 'ap': 'tầng ' + ', '.join(ks), 'ghi': 'Mặt bằng điển hình ' + ten, 'o': o})
    toa[tw] = {'ten': ['THÁP ' + tw, '30 tầng'], 'vien': ro(VIEN[tw]), 'n': len(TANG), 'nhom': nh, 'cao': [CAO.get(t, 3.3) for t in TANG]}
tx, ty = merc(*TAM_LL)
KHAC = {'01': 'Tầng 1 – 2 là trung tâm thương mại (sơ đồ phân bổ căn hộ), chưa có mặt bằng.', '02': 'Tầng 1 – 2 là trung tâm thương mại (sơ đồ phân bổ căn hộ), chưa có mặt bằng.',
        '20': 'Tầng 20 Mezza, 6 căn, trần cao 7,2 m: chủ đầu tư chưa công bố mặt bằng tầng.',
        '22': 'Sơ đồ phân bổ ghi tầng 22 – 29 theo layout DH1, nhưng các tờ mặt bằng điển hình chỉ ghi tầng 23 – 28: tầng 22 chưa có mặt bằng.',
        '29': 'Sơ đồ phân bổ ghi tầng 22 – 29 theo layout DH1, nhưng các tờ mặt bằng điển hình chỉ ghi tầng 23 – 28: tầng 29 chưa có mặt bằng.',
        '30': 'Tầng 30 Sky Villas, 2 căn, có bể bơi trong nhà: chủ đầu tư chưa công bố mặt bằng tầng.'}
H = {'nguon': 'Mặt bằng điển hình Meraki Residences V2 (tờ 1A, 1B, 2A, 2B) và sơ đồ phân bổ căn hộ; tên tầng theo đúng các tờ mặt bằng. Vị trí 2 tháp và chiều cao tầng là minh họa.',
     'tam': [round(tx, 2), round(ty, 2)], 'lat': TAM_LL[0], 'duong': [],
     'tang': {'h1': 5.0, 'h': 3.3, 'de': 2, 'caoT': {t: toa[t]['cao'] for t in toa}},
     'toa': toa, 'vung': {'toa': {t: {'tang': TANG} for t in toa}, 'khac': KHAC}}
json.dump(H, open(DA + 'meraki/hinh-3d.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# khối tòa cho sa bàn chính Ecopark (du-lieu.json toa[].h) và cảnh quanh
lat = lambda y: math.degrees(math.atan(math.sinh(y / R))); lng = lambda x: math.degrees(x / R); KM = 1 / math.cos(math.radians(TAM_LL[0]))
D = json.load(open(DA + 'du-lieu.json'))
D['toa'] = [t for t in D['toa'] if t.get('id') != 'meraki']
D['toa'].append({'t': 'Meraki Residences', 'c': list(TAM_LL), 'x': None, 'vt': [], 'id': 'meraki', 'd3': 'meraki/', 'mb': [],
                 'g': '2 tháp M1, M2 cao 30 tầng cạnh Đại học Y khoa Tokyo và sân golf, tầng 1 – 2 thương mại, 9 – 10 căn mỗi tầng điển hình.',
                 'h': [[tw, round(sum(toa[tw]['cao']), 1), [[round(lat(ty - z * KM), 7), round(lng(tx + x * KM), 7)] for x, z in toa[tw]['vien']]] for tw in toa]})
json.dump(D, open(DA + 'du-lieu.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('S', round(S, 4), 'm/px; M1', toa['M1']['vien'], 'cao', sum(toa['M1']['cao']))
for tw in toa:
    for c, r in G1[tw].items():
        a, b, x, y = r; print(tw, c, round((x - a) * (y - b) * S * S, 1), B1[c][1], huong(r, tw))
