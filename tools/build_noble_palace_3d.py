#!/usr/bin/env python3
"""Đặt 172 lô Noble Palace Long Biên lên ảnh vệ tinh Esri cho sa bàn 3D.

Đọc du-an/Noble-Palace-Long-Bien/du-lieu.json (viền lô dò từ mặt bằng phân khu Venus, Artemis của chủ đầu tư,
toạ độ điểm ảnh bản vẽ) và ghi vt.json: toạ độ mét quanh tâm TAM (web mercator, x đông, z nam, đã chia 1/cos(vĩ độ)).

Phép đặt mỗi phân khu (tịnh tiến, xoay, tỉ lệ) khớp bằng mắt trên ảnh Esri tháng chụp có móng, khung các căn đang xây
(19/12/2026): mép dãy nhà, hàng rào công trường và đường Đào Hinh, Việt Hưng, Đào Đình Luyện. Tỉ lệ lấy từ diện tích
đất in trên sơ đồ (Venus 0,1485 m/điểm ảnh, Artemis 0,199 m/điểm ảnh). Sai lệch còn lại khoảng 2 – 3 m.
Đổi phép đặt thì sửa DAT rồi chạy lại: python3 tools/build_noble_palace_3d.py
"""
import json, math, os

GOC = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'Noble-Palace-Long-Bien')
# điểm bản vẽ (u0, v0) -> web mercator (X, Y); s mét mercator trên 1 điểm ảnh; th độ, ngược chiều kim đồng hồ
DAT = {
    'v': dict(u0=825, v0=545, s=0.16, th=20, X=11788616.8, Y=2397949.7),
    'a': dict(u0=2720, v0=530, s=0.213, th=0, X=11788899.0, Y=2397916.0),
}
TAM = (11788760.0, 2397930.0)
LAT = 21.0503
KM = 1 / math.cos(math.radians(LAT))


def merc(pk, u, v):
    P = DAT[pk]; r = math.radians(P['th']); co, si = math.cos(r), math.sin(r)
    x, y = (u - P['u0']) * P['s'], -(v - P['v0']) * P['s']
    return P['X'] + co * x - si * y, P['Y'] + si * x + co * y


def tq(pk, p):
    X, Y = merc(pk, *p)
    return [round((X - TAM[0]) / KM, 2), round((TAM[1] - Y) / KM, 2)]


def pk_cua(p):  # Artemis nằm bên phải bản vẽ (đã dời 1800)
    return 'a' if p[0] > 1750 else 'v'


def giua(p):
    s = x = y = 0
    for i, a in enumerate(p):
        b = p[(i + 1) % len(p)]; c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c
    return [x / s / 3, y / s / 3]


def nha(p, goc):
    """Khối nhà minh họa: co viền lô quanh tâm, theo trục dài 0,6, trục ngang 0,88 (sân trước, sân sau)."""
    c = giua(p); r = math.radians(goc); ux, uy = math.cos(r), math.sin(r)
    out = []
    for x, y in p:
        dx, dy = x - c[0], y - c[1]; a = dx * ux + dy * uy; b = -dx * uy + dy * ux
        a *= .6; b *= .88
        out.append([round(c[0] + a * ux - b * uy, 2), round(c[1] + a * uy + b * ux, 2)])
    return out


def main():
    D = json.load(open(os.path.join(GOC, 'du-lieu.json')))
    lo = []
    for c in D['can']:
        pk = c['pk']; p3 = [tq(pk, q) for q in c['p']]
        # góc trục dài trên mặt đất (độ, theo màn hình x đông z nam)
        a0, a1 = tq(pk, c['c']), tq(pk, [c['c'][0] + math.cos(math.radians(c['t'][0])) * 10, c['c'][1] + math.sin(math.radians(c['t'][0])) * 10])
        goc = math.degrees(math.atan2(a1[1] - a0[1], a1[0] - a0[0]))
        lo.append({'m': c['m'], 'p': p3, 'n': nha(p3, goc), 'c': [round(v, 2) for v in giua(p3)]})
    lop = {}
    for k in ('khoi', 'xanh', 'nuoc'):
        lop[k] = [[tq(pk_cua(p[0]), q) for q in p] for _, p in D[k]]
    duong = []
    for n in D['nhan']:
        if n.get('k') == 1: continue
        pk = pk_cua(n['p']); a = tq(pk, n['p'])
        g = n['g'] - DAT[pk]['th']  # xoay theo phân khu (màn hình: chiều kim đồng hồ dương)
        duong.append({'t': n['t'], 'p': a, 'g': round(g, 1), 'k': n.get('k', 0)})
    kh = {}
    for pk in 'va':
        xs = [q[0] for l, c in zip(lo, D['can']) if c['pk'] == pk for q in l['p']]
        zs = [q[1] for l, c in zip(lo, D['can']) if c['pk'] == pk for q in l['p']]
        kh[pk] = [round(min(xs), 1), round(min(zs), 1), round(max(xs), 1), round(max(zs), 1)]
    out = {'tam': TAM, 'lat': LAT, 'khung': kh, 'lo': lo, **lop, 'duong': duong}
    json.dump(out, open(os.path.join(GOC, 'vt.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('vt.json:', len(lo), 'lô', kh)


if __name__ == '__main__':
    main()
