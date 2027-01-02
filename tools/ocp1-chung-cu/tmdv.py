#!/usr/bin/env python3
"""Sơ đồ các khu shop thương mại dịch vụ (TMDV) cho sa bàn chung cư Ocean Park 1 (anh Hiếu khoanh 8 khu trên ảnh chụp iPad 02/01/2027).
Ghi tmdv.json (dung.py đọc vào D.tm). Toạ độ mét của sa bàn (x sang đông, y lên bắc, gốc 105.930 / 20.986).
- Hình từng DÃY nhà: OpenStreetMap (tmdv-osm.txt, lấy 02/01/2027).
- HD09-SP (61 căn): từng căn có mã, diện tích lấy từ du-an/vinhomes-ocean-park/tmdv.json
  (tools/ocp1_tmdv.py, chép từ sơ đồ anh Hiếu gửi); hình lô đặt vào dãy OSM bằng phép đồng dạng cho trùng nhiều nhất.
- Khu khác CHƯA có sơ đồ từng căn của chủ đầu tư: chỉ vẽ dãy nhà, không đặt mã, không điền diện tích.
- Nền từng khu: ô hồng "TMDV" trên tổng mặt bằng (tmb.webp) nếu có, không thì bao quanh các dãy.
Chạy: python3 tools/ocp1-chung-cu/tmdv.py [--xem <thư mục>]  rồi dung.py."""
import json, math, os, sys, numpy as np, cv2
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from shapely import affinity
from scipy.optimize import minimize
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, '..', '..'); CC = os.path.join(R, 'du-an', 'vinhomes-ocean-park')
KX = math.cos(math.radians(21)) * 111320 / 1e6; KY = 110574 / 1e6
T = json.load(open(os.path.join(G, 'tmb.json'))); m = T['mat']
A = np.array([[m[0], m[2], m[4]], [m[1], m[3], m[5]], [0, 0, 1]]); Ai = np.linalg.inv(A)
def px2m(u, v): q = A @ [u, v, 1]; return [float(q[0]), float(-q[1])]
def m2px(x, y): q = Ai @ [x, -y, 1]; return [float(q[0]), float(q[1])]
def ok(g): return g if g.is_valid else g.buffer(0)

# ---- dãy nhà OSM
ROWS = {}; cur = None
for l in open(os.path.join(G, 'tmdv-osm.txt'), encoding='utf8'):
    l = l.strip()
    if l.startswith('#'): cur = l[1:] if ' ' not in l else cur; continue
    if l: ROWS.setdefault(cur, []).append([[int(a) * KX, int(b) * KY] for a, b in (p.split(',') for p in l.split())])

# ---- ô hồng TMDV trên tổng mặt bằng
im = cv2.imread(os.path.join(CC, 'chung-cu', 'tmb.webp'), cv2.IMREAD_UNCHANGED); bgr = im[..., :3].astype(int)
b, g, r = bgr[..., 0], bgr[..., 1], bgr[..., 2]
hong = ((r > 225) & (g > 135) & (g < 185) & (b > 140) & (b < 195) & (r - g > 55)).astype(np.uint8)
hong = cv2.morphologyEx(hong, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); nn, lab, st, _ = cv2.connectedComponentsWithStats(hong, connectivity=8)
def o_hong(x, y):   # ô hồng chứa (hoặc gần nhất, trong 25 px) điểm mét (x, y)
    u, v = m2px(x, y); u, v = int(round(u)), int(round(v)); best = 0
    for dv in range(-25, 26, 5):
        for du in range(-25, 26, 5):
            if 0 <= v + dv < lab.shape[0] and 0 <= u + du < lab.shape[1] and lab[v + dv, u + du] and st[lab[v + dv, u + du], cv2.CC_STAT_AREA] > 800:
                if not best or abs(du) + abs(dv) < best[0]: best = (abs(du) + abs(dv), lab[v + dv, u + du])
    if not best: return None
    c, _ = cv2.findContours((lab == best[1]).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = cv2.approxPolyDP(max(c, key=cv2.contourArea), 1.6, True)[:, 0, :]
    return ok(Polygon([px2m(*q) for q in c]))

# ---- thông tin từng khu. vt = số vị trí trên sơ đồ 18 vị trí shop TMDV của dự án; mô tả vị trí theo sơ đồ và tên đường in trên tổng mặt bằng
KHU = [
 dict(id='hd09', ten='Shop TMDV Hải Đăng 09 (HD09-SP)', ngan='TMDV Hải Đăng 09', cum='Hải Đăng', vt='1', mau='#b4530f',
      mo='Dải shop giữa đường Biển Hồ và Hải Đăng 09, sát The Zenpark', lo='hd09', hang=[0, 1, 2], them=[3],
      facts=[['Ký hiệu', 'TMDV CCKO-02 (HD09-SP)'], ['Số căn', '61'], ['Mặt tiền', 'Sơ đồ không ghi']]),
 dict(id='bh2', ten='Shop TMDV Biển Hồ phía bắc', ngan='TMDV Biển Hồ (bắc)', cum='Biển Hồ', vt='2', mau='#1f5f9e', osm='p2',
      mo='Ô shop ở mũi bắc khu đô thị, giữa trường học và Masteri Lakeside'),
 dict(id='bh4', ten='Shop TMDV Biển Hồ cạnh vòng xuyến', ngan='TMDV Biển Hồ', cum='Biển Hồ', vt='4', mau='#1f5f9e', osm='p4',
      mo='Cụm shop tại vòng xuyến đường Đại Tây Dương, phía bắc hồ Ngọc Trai'),
 dict(id='sb5', ten='Shop TMDV Sao Biển', ngan='TMDV Sao Biển', cum='Sao Biển', vt='5', mau='#cf3f77', osm='p5', hong=1,
      mo='Ô TMDV đầu tiểu khu Sao Biển, cạnh vòng xuyến đường Đại Tây Dương'),
 dict(id='sb8', ten='Shop TMDV Sao Biển ven biển hồ', ngan='TMDV Sao Biển ven biển hồ', cum='Sao Biển', vt='8', mau='#cf3f77', osm='p8', hong=1,
      mo='Dải shop chạy dọc bờ tây biển hồ nước mặn 6,1 ha'),
 dict(id='ha10', ten='Shop TMDV Hải Âu cạnh biển hồ', ngan='TMDV cạnh biển hồ', cum='Hải Âu', vt='10', mau='#d97a00', hong=1, diem=(1988, 1005),
      mo='Ô tam giác giữa biển hồ nước mặn và Vincom Mega Mall'),
 dict(id='ha13', ten='Shop TMDV Hải Âu', ngan='TMDV Hải Âu', cum='Hải Âu', vt='13 – 14', mau='#d97a00', osm='p13', hong=1,
      mo='Ô TMDV phía nam tiểu khu Hải Âu, cạnh trường học'),
 dict(id='sh16', ten='Shop TMDV San Hô', ngan='TMDV San Hô', cum='San Hô', vt='16', mau='#7a4fc4', osm='p16', hong=1,
      mo='Ô TMDV giữa tiểu khu San Hô, cạnh bể bơi và vườn trung tâm'),
]

# ---- lô HD09: toạ độ ảnh nền sa bàn Ocean Park 1 (2576 px, bắc ở trên) -> mét, khớp vào dãy OSM
LO = json.load(open(os.path.join(CC, 'tmdv.json'), encoding='utf8'))['lo']
def khop(lots, rows, s1=None, a1=None):
    tgt = ok(unary_union([ok(Polygon(r)) for r in rows])); src = ok(unary_union([ok(Polygon(l['p'])) for l in lots]))
    rs = cv2.minAreaRect(np.float32([q for l in lots for q in l['p']])); rt = cv2.minAreaRect(np.float32([q for r in rows for q in r]))
    s0 = max(rt[1]) / max(rs[1]); cs, ct = src.centroid, tgt.centroid
    def bien(v, geom):   # ảnh (y xuống) -> mét (y lên): lật y, co giãn, xoay quanh tâm, dời
        s, a, tx, ty = v; c, si = math.cos(a), math.sin(a)
        return affinity.affine_transform(geom, [s * c, s * si, s * si, -s * c, ct.x + tx - s * (c * cs.x + si * cs.y), ct.y + ty - s * (si * cs.x - c * cs.y)])
    def f(v): g = bien(v, src); return -g.intersection(tgt).area / g.union(tgt).area
    best = None
    # hai sơ đồ cùng nằm trên một ảnh nền nên cùng tỉ lệ, cùng góc: khu sau lấy tỉ lệ, góc của khu trước làm mốc, chỉ dò quanh đó
    thu = [(s1, a1, dx, dy) for dx in (-25, 0, 25) for dy in (-25, 0, 25)] if s1 else [(s0 * k, a0, 0, 0) for a0 in np.radians(np.arange(-40, 41, 5)) for k in (.9, 1, 1.1)]
    for v0 in thu:
        o = minimize(f, list(v0), method='Nelder-Mead', options=dict(xatol=1e-3, fatol=1e-5, maxiter=900))
        if s1 and (abs(o.x[0] / s1 - 1) > .08 or abs(o.x[1] - a1) > math.radians(6)): continue
        if best is None or o.fun < best.fun: best = o
    s, a, tx, ty = best.x; c, si = math.cos(a), math.sin(a)
    def P(q): return [round(ct.x + tx + s * (c * (q[0] - cs.x) + si * (q[1] - cs.y)), 2), round(ct.y + ty + s * (si * (q[0] - cs.x) - c * (q[1] - cs.y)), 2)]
    return P, -best.fun, s, a

def vao_o(rows, o):
    """Dãy nhà OSM (vị trí thật) lệch ô hồng trên tổng mặt bằng vài mét, có dãy tràn sang lô biệt thự bên cạnh
    (anh Hiếu báo 02/01/2027). Dời, xoay nhẹ, co giãn cả cụm dãy cho nằm gọn trong ô, rồi cắt phần còn lòi ra ngoài ô."""
    U = ok(unary_union([ok(Polygon(r)) for r in rows])); c = U.centroid
    def bien(v, g): return affinity.translate(affinity.rotate(affinity.scale(g, v[3], v[3], origin=c), v[2], origin=c), v[0], v[1])
    def f(v): g = bien(v, U); return -(g.intersection(o).area / g.area) + .002 * (abs(v[0]) + abs(v[1])) + 2 * abs(v[3] - 1)
    best = min((minimize(f, [dx, dy, 0, 1], method='Nelder-Mead', options=dict(maxiter=600)) for dx in (-6, 0, 6) for dy in (-6, 0, 6)), key=lambda r: r.fun)
    v = best.x; v[3] = min(1.05, max(.9, v[3])); v[2] = max(-6, min(6, v[2])); ra = []
    for r in rows:
        g = ok(bien(v, ok(Polygon(r)))).intersection(o.buffer(-.5))
        for h in (g.geoms if hasattr(g, 'geoms') else [g]):
            if h.geom_type == 'Polygon' and h.area > 25: ra.append([list(q) for q in list(h.simplify(.3).exterior.coords)[:-1]])
    print('   dãy OSM dời %.1f, %.1f m, xoay %.1f°, co %.2f; nằm trong ô %.0f%%' % (v[0], v[1], v[2], v[3], -f(v) * 100 if False else bien(v, U).intersection(o).area / bien(v, U).area * 100))
    return ra

out = []; moc = None; xem = sys.argv[sys.argv.index('--xem') + 1] if '--xem' in sys.argv else None
for k in KHU:
    rows = ROWS.get(k.get('osm') or k['id'], []); them = [rows[i] for i in k.get('them', [])]
    if 'hang' in k: rows = [rows[i] for i in k['hang']]
    vung = None
    if k.get('hong'):
        c = unary_union([Polygon(r) for r in rows]).centroid if rows else Point(*px2m(*k['diem']))
        vung = o_hong(c.x, c.y); assert vung is not None, k['id']
        rows = [r for r in rows if vung.buffer(15).contains(Polygon(r).centroid)]   # chỉ dãy nằm trong ô hồng; dãy ngoài ô đã có trên nền
        if rows: rows = vao_o(rows, vung)
    d = dict(id=k['id'], ten=k['ten'], ngan=k['ngan'], cum=k['cum'], vt=k['vt'], mau=k['mau'], mo=k['mo'], facts=k.get('facts', []))
    if k.get('lo'):
        lots = [l for l in LO if l['k'] == k['lo']]; P, iou, s, a = khop(lots, rows, *(moc or ())); moc = moc or (s, a); a = math.degrees(a)
        print('%-7s %d lô khớp dãy OSM: trùng %.0f%%, %.3f m/px, xoay %.1f°' % (k['id'], len(lots), iou * 100, s, a))
        d['lo'] = [dict({kk: l[kk] for kk in ('ma', 'n', 'mau', 'dt1', 'dt', 'xd', 'mt') if l.get(kk)}, p=[P(q) for q in l['p']]) for l in lots]
        rows2 = [l['p'] for l in d['lo']]
    else: rows2 = rows
    if vung is None: vung = ok(unary_union([ok(Polygon(r)) for r in rows2]).buffer(9, join_style=2).buffer(-3, join_style=2)) if rows2 else None
    else: vung = ok(vung.union(unary_union([ok(Polygon(r)) for r in rows]).buffer(2))) if rows else vung
    if isinstance(vung, MultiPolygon): vung = ok(unary_union([g.buffer(8) for g in vung.geoms]).buffer(-8)); vung = max(vung.geoms, key=lambda g: g.area) if isinstance(vung, MultiPolygon) else vung
    vung = vung.simplify(.8)
    d['v'] = [[round(x, 1), round(y, 1)] for x, y in list(vung.exterior.coords)[:-1]]
    d['day'] = [[[round(x, 1), round(y, 1)] for x, y in r] for r in (them if k.get('lo') else rows)]
    c = vung.representative_point(); cc = vung.centroid; c = cc if vung.contains(cc) else c
    d['c'] = [round(c.x, 1), round(c.y, 1)]; bb = vung.bounds; d['bb'] = [round(v, 1) for v in bb]
    rt = cv2.minAreaRect(np.float32(d['v'])); (w, h), ang = rt[1], rt[2]
    if w < h: ang += 90
    d['goc'] = round(((ang + 90) % 180) - 90, 1)   # hướng cạnh dài (độ, hệ y lên)… dùng cho chữ tên khu
    if not k.get('lo'):
        d['facts'] = [['Số dãy nhà', str(len(rows))] if rows else ['Hình dãy nhà', 'Chưa có'], ['Mã căn, diện tích từng căn', 'Chưa có sơ đồ chủ đầu tư']]
    print('%-7s vùng %.0f m², %d dãy%s' % (k['id'], vung.area, len(rows), ', %d lô' % len(d['lo']) if d.get('lo') else ''))
    out.append(d)
json.dump(out, open(os.path.join(G, 'tmdv.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('đã ghi tmdv.json', os.path.getsize(os.path.join(G, 'tmdv.json')) // 1024, 'KB')
if xem:
    os.makedirs(xem, exist_ok=True); S = 4; big = cv2.resize(im[..., :3], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
    P = lambda p: (np.array([m2px(*q) for q in p]) * S).astype(np.int32)
    for d in out:
        cv2.polylines(big, [P(d['v'])], True, (255, 0, 0), 2)
        for r in d['day']: cv2.polylines(big, [P(r)], True, (0, 0, 255), 2)
        for l in d.get('lo', []): cv2.polylines(big, [P(l['p'])], True, (0, 140, 0), 1)
        for r in ROWS.get(d['id'], []) if d.get('lo') else []: cv2.polylines(big, [P(r)], True, (0, 0, 255), 1)
        q = P(d['v']); x0, y0 = q.min(0) - 120; x1, y1 = q.max(0) + 120
        cv2.imwrite(os.path.join(xem, d['id'] + '.jpg'), big[max(0, y0):y1, max(0, x0):x1])
