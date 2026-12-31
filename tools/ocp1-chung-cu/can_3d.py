# Sa bàn chung cư Ocean Park 1: 8 toà đã có sa bàn riêng (Lumière Orient Pearl: Palma 1, 2; Masteri Lakeside: L1, L2, L3;
# The Senique: Senique 1, 2, Premier) cũng chọn tầng NGAY trên trang này, mặt bằng ốp sàn, từng căn có mã, loại, diện tích,
# tô màu theo quỹ hàng của chính dự án đó (anh Hiếu yêu cầu 31/12/2026: "kích vào toà là phải ra mặt bằng và quỹ hàng giống
# trang Lumière Orient Pearl").
#
# Chạy SAU dung.py (đọc hình toà từ trang đã dựng), rồi chạy lại dung.py:
#   python3 tools/ocp1-chung-cu/can_3d.py [--xem <thư mục>]
# Ghi du-an/vinhomes-ocean-park/chung-cu/can-3d.json và ảnh mặt bằng The Senique bản nhẹ (mb/sen-*.webp, nửa cỡ ảnh gốc).
#
# KHÔNG gõ lại số liệu: khung căn, mã căn, loại, diện tích đọc thẳng từ dữ liệu của từng trang dự án
#   Lumière Orient Pearl: hinh-3d.json (khung căn, khung ảnh) + quy-hang.json (mục `tang`: mã, loại, DT từng căn)
#   Masteri Lakeside:     hinh-3d.json (khung căn, phép ốp ảnh) + toa.json (bảng tầng) + mat-bang.json (DT, loại theo nhãn bản vẽ)
#   The Senique:          toa.json (khung căn, mẫu tầng, loại căn) + mat-bang/<toà>-<mẫu>.webp
# Đổi dữ liệu ở trang dự án thì chạy lại tool này. Vị trí: khung căn của dự án khớp vào hình toà trên trang này (tịnh tiến,
# xoay nhỏ) bằng cách tìm độ trùng lớn nhất; in độ trùng ra để soát.
import json, re, os, sys, math
import numpy as np, cv2
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__)); KHO = os.path.dirname(os.path.dirname(G))
DA = os.path.join(KHO, 'du-an'); RA = os.path.join(DA, 'vinhomes-ocean-park', 'chung-cu')
doc = lambda *p: json.load(open(os.path.join(DA, *p), encoding='utf8'))
D = json.loads(re.search(r'const D=(\{.*?\});\n', open(os.path.join(RA, 'index.html'), encoding='utf8').read(), re.S).group(1))
TW = {t['c']: t for t in D['towers']}
# hình 8 toà trên trang TRƯỚC khi thay bằng viền của dự án (dung.py thay sau): mốc đặt vị trí, không đổi
NEO = json.load(open(os.path.join(G, 'can-3d-neo.json'), encoding='utf8'))
RAD = math.pi / 180; RR = 20037508.342789244

def dt_(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
def tam_(p):
    s = x = y = 0
    for a, b in zip(p, p[1:] + p[:1]):
        c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c
    return [x / s / 3, y / s / 3]
def ap(A, p): return [[A[0] * x + A[1] * y + A[2], A[3] * x + A[4] * y + A[5]] for x, y in p]
def noi(A, B):   # A sau B
    return [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2],
            A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]]

PX = 4   # điểm ảnh mỗi mét khi so độ trùng
def khop(src, dst, goc0=(0,), rong=10):
    """Tìm MỘT phép xoay + tịnh tiến đưa các đa giác src trùng nhất với các đa giác dst (cả cụm toà của một dự án cùng lúc).
    Trả (ma trận 2x3, độ trùng IoU, góc)."""
    S = [np.array(s, float) for s in src]; Dd = [np.array(d, float) for d in dst]
    d = np.vstack(Dd); lo = d.min(0) - 40; kt = np.ceil((d.max(0) + 40 - lo) * PX).astype(int)
    md = np.zeros((kt[1], kt[0]), np.uint8)
    for q in Dd: cv2.fillPoly(md, [np.round((q - lo) * PX).astype(np.int32)], 1)
    sd = md.sum(); tb = lambda ds: np.mean([tam_(q.tolist()) for q in ds], 0); cs = tb(S); cd = tb(Dd)
    def diem(g, dx, dy):
        c, s = math.cos(g * RAD), math.sin(g * RAD); R = np.array([[c, -s], [s, c]])
        m = np.zeros_like(md)
        for q in S: cv2.fillPoly(m, [np.round(((q - cs) @ R.T + cd + [dx, dy] - lo) * PX).astype(np.int32)], 1)
        giao = (m & md).sum(); return giao / (m.sum() + sd - giao + 1e-9)
    tot = (-1, 0, 0, 0)
    for g in goc0:
        for dx in np.arange(-rong, rong + .1, 2):
            for dy in np.arange(-rong, rong + .1, 2):
                v = diem(g, dx, dy)
                if v > tot[0]: tot = (v, g, dx, dy)
    for buoc, bg in ((1, 1), (.5, .5), (.25, .25), (.1, .1), (.05, .05)):
        _, g0, x0, y0 = tot
        for g in np.arange(g0 - 2 * bg, g0 + 2 * bg + 1e-6, bg):
            for dx in np.arange(x0 - 2 * buoc, x0 + 2 * buoc + 1e-6, buoc):
                for dy in np.arange(y0 - 2 * buoc, y0 + 2 * buoc + 1e-6, buoc):
                    v = diem(g, dx, dy)
                    if v > tot[0]: tot = (v, g, dx, dy)
    v, g, dx, dy = tot; c, s = math.cos(g * RAD), math.sin(g * RAD); t = cd + [dx, dy] - np.array([[c, -s], [s, c]]) @ cs
    return [c, -s, t[0], s, c, t[1]], v, g

def tang_chu(t):   # "Mặt bằng tầng 5–19, 21–24"; dãy cách đều 2 tầng ghi "tầng chẵn 2–18"
    t = sorted(t)
    if len(t) > 2 and all(b - a == 2 for a, b in zip(t, t[1:])): return 'Mặt bằng tầng %s %d–%d' % ('chẵn' if t[0] % 2 == 0 else 'lẻ', t[0], t[-1])
    ds = []; a = b = t[0]
    for x in t[1:] + [None]:
        if x is not None and x == b + 1: b = x; continue
        ds.append(str(a) if a == b else '%d–%d' % (a, b)); a = b = x
    return 'Mặt bằng tầng ' + ', '.join(ds)

def gom(theo_tang):
    """theo_tang: {tầng: (ảnh, w, h, m, [căn…])} -> nhóm các tầng giống hệt nhau."""
    nh = {}
    for f in sorted(theo_tang):
        k = json.dumps(theo_tang[f], ensure_ascii=False, sort_keys=True); nh.setdefault(k, []).append(f)
    ra = []
    for k, fs in nh.items():
        a, w, h, m, o = json.loads(k); ra.append(dict(t=fs, a=a, w=w, h=h, m=[round(x, 5) for x in m], c=tang_chu(fs), o=o))
    return sorted(ra, key=lambda g: g['t'][0])

class Hinh:   # bảng hình khung căn dùng chung trong một toà
    def __init__(s): s.ds = []; s.k = {}
    def them(s, p):
        p = [[round(x, 2), round(y, 2)] for x, y in p]; k = json.dumps(p)
        if k not in s.k: s.k[k] = len(s.ds); s.ds.append(p)
        return s.k[k]

RAQ = {}; BAO = {}
def xong(ma, cfg, A, vien, tang, hinh, iou, goc):
    g = gom(tang); n = sum(len(x['o']) * len(x['t']) for x in g)
    RAQ[ma] = dict(cfg, v=[[round(x, 1), round(y, 1)] for x, y in ap(A, vien)], h=hinh.ds, g=g)
    print('%-16s trùng hình toà %.3f · xoay %6.2f° · %d nhóm tầng · %d căn' % (ma, iou, goc, len(g), n)); BAO[ma] = (iou, n)

# ---------------- Lumière Orient Pearl: Palma 1, Palma 2 ----------------
def lumiere():
    H = doc('Lumiere-Orient-Pearl', 'hinh-3d.json'); Q = doc('Lumiere-Orient-Pearl', 'quy-hang.json')
    lat = lambda p: [[x, -z] for x, z in p]   # hệ của dự án: x sang phải, z xuống dưới; Bắc lệch khoảng 30° nên dò góc xoay cả vòng
    TEN = (('L31-1', 'Palma 1'), ('L31M-1', 'Palma 2'))
    A0, iou, goc = khop([lat(H['toa'][k]['bao']) for k, _ in TEN], [NEO[t] for _, t in TEN], goc0=range(0, 360, 2), rong=8)
    A = noi(A0, [1, 0, 0, 0, -1, 0])
    for k, ten in TEN:
        t = H['toa'][k]; hinh = Hinh(); tang = {}
        k0, k1, _, k3 = t['khung']
        for nh, q in zip(t['nhom'], Q['tang'][k]):
            assert nh['t'] == q['t'], (k, nh['t'], q['t'])
            W, Hh = Image.open(os.path.join(DA, 'Lumiere-Orient-Pearl', 'mb', nh['mb'] + '.webp')).size
            m = noi(A, [(k1[0] - k0[0]) / W, (k3[0] - k0[0]) / Hh, k0[0], (k1[1] - k0[1]) / W, (k3[1] - k0[1]) / Hh, k0[1]])
            o = []
            for b, c in zip(nh['o'], q['c']):
                if not b or not c or c[0] == '-': continue
                o.append([c[0], c[1], c[2], hinh.them(ap(A, b['p']))])
            for f in nh['t']: tang[f] = ('/du-an/Lumiere-Orient-Pearl/mb/%s.webp?v=1' % nh['mb'], W, Hh, m, o)
        xong(ten, dict(k='lum', p=k, s='-', le=1.2), A, t['bao'], tang, hinh, iou, goc)

# ---------------- Masteri Lakeside: L1, L2, L3 ----------------
def lakeside():
    H = doc('Masteri-Lakeside', 'hinh-3d.json'); T = {t['id']: t for t in doc('Masteri-Lakeside', 'toa.json')['toa']}; MB = doc('Masteri-Lakeside', 'mat-bang.json')
    KL = 1 / math.cos(H['lat'] * RAD); KO = 1 / math.cos(D['h3']['lat'] * RAD); cx, cy = D['h3']['c']; t0 = D['h3']['tam']
    # mét của dự án (x đông, z nam, quanh `tam` web mercator) -> mét bản đồ trang này
    B = [KL / KO, 0, cx + (H['tam'][0] - t0[0]) / KO, 0, -KL / KO, cy + (H['tam'][1] - t0[1]) / KO]
    # hình L1 trên trang (lấy từ khối 3D cũ) chỉ là một khối tạm ở giữa toà: đặt cả dự án theo L2, L3
    A, iou, goc = khop([ap(B, H['toa'][k]['vien']) for k in ('L2', 'L3')], [NEO['L2'], NEO['L3']], goc0=(0,), rong=12); A = noi(A, B)
    for k in ('L1', 'L2', 'L3'):
        t = H['toa'][k]
        o_ = T[k]; hinh = Hinh(); tang = {}
        for nh in t['nhom']:
            op = nh['op']; m = noi(A, op['m'])
            for f in nh['t']:
                a = MB['anh'].get(MB['tang'][k].get(str(f)) or '') or {}; rieng = str(f) not in MB['khong_anh_rieng']; o = []
                for u in nh['o']:
                    c = next((x for x in (o_.get('dac') or {}).get(str(f)) or o_['can'] if x['so'] == u['c']), None)
                    if not c: continue
                    d = a['dt'][u['c']] if rieng and a.get('dt') and a['dt'].get(u['c']) is not None else c.get('dt')
                    l = (rieng and a.get('loai') and a['loai'].get(u['c'])) or c.get('loai') or u.get('l') or ''
                    e = ([['Hướng ban công', c['huong']]] if c.get('huong') else []) + ([['View', c['view']]] if c.get('view') else [])
                    o.append([u['c'], l, d, hinh.them(ap(A, u['p']))] + ([e] if e else []))
                url = (MB['anh'].get(nh['mb']) or {}).get('url')
                if o: tang[f] = (url, op['w'], op['h'], m, o)
        xong(k, dict(k='lake', p=o_['ma'], s='-', le=.8), A, t['vien'], tang, hinh, iou, goc)

# ---------------- The Senique: Senique 1, Senique 2, Senique Premier ----------------
def senique(xem=None):
    K = doc('The-Senique', 'toa.json'); P = K['ppm']
    for k, ten in (('S1', 'Senique 1'), ('S2', 'Senique 2'), ('SP', 'Senique Premier')):
        t = K['toa'][k]; g = t['goc'] * RAD; c, s = math.cos(g), math.sin(g)
        # điểm bản vẽ (k.w × k.h) -> mét trong toà -> xoay quanh trục đứng (three.js rotation.y) + dời -> (x đông, y bắc = -z)
        L = [1 / P, 0, t['x0'], 0, 1 / P, t['y0']]
        Rm = [c, s, t['x'], s, -c, -t['z']]          # x' = x·cos + z·sin + X;  y' = -( -x·sin + z·cos + Z )
        B = noi(Rm, L); A, iou, goc = khop([ap(B, t['vien'])], [NEO[ten]], goc0=(0,), rong=12); A = noi(A, B)
        hinh = Hinh(); tang = {}; mau = t['mau']; F = dict(t['tang'])
        for f, tep in t['tang']:
            ng = os.path.join(DA, 'The-Senique', 'mat-bang', '%s-%s.webp' % (k, tep)); dich = os.path.join(RA, 'mb', 'sen-%s-%s.webp' % (k, tep))
            if not os.path.exists(dich) or os.path.getmtime(dich) < os.path.getmtime(ng):
                im = Image.open(ng).convert('RGB'); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS); im.save(dich, quality=88, method=6)
            W, Hh = Image.open(dich).size; m = noi(A, [t['w'] / W, 0, 0, 0, t['h'] / Hh, 0]); o = []
            def them(cn, hi, tren):
                lo = K['loai'].get(cn[2]) or {}; e = []
                if lo.get('gfa') is not None: e.append(['DT xây dựng (tim tường)', lo['gfa']])
                if lo.get('l1') is not None: e.append(['Tầng dưới / tầng trên', '%s / %s m²' % (str(lo['l1']).replace('.', ','), str(lo['l2']).replace('.', ','))])
                e.append(['Mẫu căn', cn[2]])
                o.append([('^' if tren else '') + cn[0], lo.get('nhom') or '', lo.get('nfa'), hinh.them(ap(A, t['hinh'][hi])), e])
            for cn in mau.get(tep) or []: them(cn, cn[1], 0)
            for cn in mau.get(F.get(f - 1) or '') or []:      # phần tầng trên của căn duplex, penthouse ở tầng dưới
                if len(cn) > 4 and cn[4] is not None: them(cn, cn[4], 1)
            if o: tang[f] = ('mb/sen-%s-%s.webp?v=1' % (k, tep), W, Hh, m, o)
        xong(ten, dict(k='sen', p=k, s='.', le=.6), A, t['vien'], tang, hinh, iou, goc)

if __name__ == '__main__':
    lumiere(); lakeside(); senique()
    QUY = dict(lum=dict(u='/du-an/Lumiere-Orient-Pearl/quy-hang.json', bo='', link='/du-an/Lumiere-Orient-Pearl/', ten='Lumière Orient Pearl'),
               lake=dict(u='/du-an/vinhomes-ocean-park/quy-hang.json', bo='MLS:', link='/du-an/Masteri-Lakeside/', ten='Masteri Lakeside'),
               sen=dict(u='/du-an/The-Senique/quy-hang.json', bo='', link='/du-an/The-Senique/', ten='The Senique'))
    p = os.path.join(RA, 'can-3d.json'); json.dump(dict(quy=QUY, toa=RAQ), open(p, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('đã ghi', p, os.path.getsize(p), 'byte')
    if '--xem' in sys.argv:   # vẽ kiểm tra: hình toà trên trang (đỏ), khung căn (xanh), khung ảnh mặt bằng (vàng)
        thu = sys.argv[sys.argv.index('--xem') + 1]; os.makedirs(thu, exist_ok=True)
        for ma, t in RAQ.items():
            d = np.array(NEO[ma] + RAQ[ma]['v']); lo = d.min(0) - 25; hi = d.max(0) + 25; k = 8; kt = ((hi - lo) * k).astype(int)
            for gi, g in enumerate(t['g'][:3]):
                u = g['a'] if g['a'].startswith('/') or g['a'].startswith('http') else '/du-an/vinhomes-ocean-park/chung-cu/' + g['a']
                tep = os.path.join(KHO, u.split('?')[0].lstrip('/'))
                anh = np.full((kt[1], kt[0], 3), 235, np.uint8)
                if os.path.exists(tep):
                    im = cv2.imread(tep); im = cv2.resize(im, (g['w'], g['h'])); m = g['m']
                    # điểm ảnh -> bản đồ -> ảnh kiểm tra (y lật)
                    M = np.array([[m[0] * k, m[1] * k, (m[2] - lo[0]) * k], [-m[3] * k, -m[4] * k, (hi[1] - m[5]) * k]])
                    anh = cv2.warpAffine(im, M, (kt[0], kt[1]), borderValue=(235, 235, 235))
                ve = lambda p, mau, day: cv2.polylines(anh, [np.round(np.c_[(np.array(p)[:, 0] - lo[0]) * k, (hi[1] - np.array(p)[:, 1]) * k]).astype(np.int32)], True, mau, day)
                ve(NEO[ma], (0, 0, 255), 3); ve(t['v'], (0, 160, 0), 2)
                for o in g['o']:
                    ve(t['h'][o[3]], (200, 90, 0), 1); cxy = tam_(t['h'][o[3]])
                    cv2.putText(anh, o[0], (int((cxy[0] - lo[0]) * k) - 10, int((hi[1] - cxy[1]) * k)), cv2.FONT_HERSHEY_SIMPLEX, .45, (0, 0, 0), 1)
                cv2.imwrite(os.path.join(thu, '%s-%d.jpg' % (ma.replace(' ', '_'), gi)), anh)
    if min(v[0] for v in BAO.values()) < .8: print('!! có toà trùng hình dưới 0,8: soát lại'); sys.exit(1)
