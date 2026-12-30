#!/usr/bin/env python3
"""Cắt ô nét (tiles) cho sa bàn Vinhomes King Park từ PDF vector của chủ đầu tư.

  python3 tools/king_park_net.py <pk.pdf> <TMB_VHKP_261212.pdf> [--chi-tmb] [--bu]
pk.pdf  = "2. Mặt bằng PK Thời Đại & Hưng Thịnh_Vinhomes King Park.pdf" (Drive MIK KING PARK / 1. MẶT BẰNG + LAY OUT / 1. TMB)
tmb.pdf = "TMB_VHKP_261212.pdf" (tổng mặt bằng bản 12/12/2026, đủ lô 6 phân khu, anh Hiếu gửi 25/12/2026).
Cũng vẽ lại nen-king-park.webp / -nho.webp (ảnh nền toàn dự án) từ bản 12/12.
Ra: du-an/Vinhomes-King-Park/net/<lớp>/<cột>_<hàng>.webp + net/net.json (sa-ban.js nạp ô khi phóng to).
Phép đặt: mét sa bàn -> điểm PDF. mb: mét -> điểm ảnh nen-mo-ban (khung mbc) -> điểm pk.pdf (khớp ORB, lệch < 1 px);
tmb: xem R bên dưới.
"""
import json, os, re, sys, numpy as np, cv2, pymupdf as fitz
def mo(pdf):
    """Mở PDF, bỏ đường ranh phân khu màu cam (liền và đứt) cho đỡ rối (anh Hiếu yêu cầu 26/12/2026); biển tên phân khu cùng màu
    (hình chữ nhật bo góc, ít nét) giữ nguyên. Đường ranh là vùng tô màu cam: đổi lệnh tô thành bỏ qua."""
    d = fitz.open(pdf); n = 0
    for x in range(1, d.xref_length()):
        if not d.xref_is_stream(x) or d.xref_get_key(x, 'Subtype')[1] != '/Form': continue
        s = d.xref_stream(x); ra, cu = [], 0
        for m in re.finditer(rb'0\.866667 0\.309804 0\.156863 scn\n', s):
            k = re.compile(rb'\n(f\*?|B\*?|b\*?)(?=\s)').search(s, m.end())
            if k and len(re.findall(rb' [lc]\n', s[m.end():k.start() + 1])) > 12 and b'BT' not in s[m.end():k.start()]:
                ra.append(s[cu:k.start()] + b'\nn'); cu = k.end(); n += 1
        if ra: d.update_stream(x, b''.join(ra) + s[cu:])
    # tổng mặt bằng TMB: bỏ ô tròn đánh số tiện ích 01 – 08 và bảng chú thích số (anh Hiếu yêu cầu 26/12/2026), tên tiện ích do sa-ban.js ghi
    so = 0; TO = rb'\n(?:f\*?|B\*?|b\*?)(?=\s)'
    for x in range(1, d.xref_length()):
        if not d.xref_is_stream(x) or d.xref_get_key(x, 'Subtype')[1] != '/Form': continue
        s = d.xref_stream(x); c = s.find(b'5486.000000 1582.171875 cm'); bo = []
        mau = [m for m in re.finditer(rb'[\d.]+ [\d.]+ [\d.]+ scn\n', s)]
        for i, m in enumerate(mau):
            xanh = lambda q: q.group().startswith(b'0.247059 0.470588 0.333333')
            k = re.compile(TO).search(s, m.end())
            if not k: continue
            v = s[m.end():k.start()]
            tron = m.group().startswith(b'1.000000 1.000000 1.000000') and i + 1 < len(mau) and xanh(mau[i + 1]) and v.count(b' c\n') == 4 and b' l\n' not in v
            if 0 <= c < m.start() or xanh(m) or tron: bo.append(k.span())
        if bo:
            ra, cu = [], 0
            for a, b in bo: ra.append(s[cu:a] + b'\nn'); cu = b
            d.update_stream(x, b''.join(ra) + s[cu:]); so += len(bo)
    # chữ "PHÚ QUÝ 9 - 22m" CĐT in hai lần lệch nhau trong TMB (anh Hiếu báo 28/12/2026): bỏ một bản
    for x in range(1, d.xref_length()):
        if not d.xref_is_stream(x): continue
        s = d.xref_stream(x); c = s.find(b'0.751202 0.660072 -0.660072 0.751202 4519.762695 1158.801514 cm')
        k = c >= 0 and re.compile(TO).search(s, c)
        if k: d.update_stream(x, s[:k.start()] + b'\nn' + s[k.end():]); print('bỏ chữ PHÚ QUÝ 9 in trùng'); break
    print(os.path.basename(pdf), 'bỏ', so, 'nét ô số, chú thích')
    print(os.path.basename(pdf), 'bỏ', n, 'đường ranh'); return d
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import king_park_duong as KD
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DA = os.path.join(ROOT, 'du-an', 'Vinhomes-King-Park')
meta = json.load(open(os.path.join(DA, 'lots-king-park.json')))['meta']
W, H = meta['w'], meta['h']
TS = 1024
# mb: mét -> px nen-mo-ban (4097 x 2045) -> px ảnh pk render (zoom z0, gốc x0-200, y0-200) -> pt
MBC = meta['grounds'][1]['corners']; X0, Z0 = MBC[0]; MW, MH = MBC[1][0] - X0, MBC[2][1] - Z0
A_MB = np.array([[1.00060849, -2.94192555e-03, 220.521746], [2.47952477e-03, 1.00071426, 213.884692]])
x0p, y0p, x1p = 2365.5, 1093.4, 6123.7; z0 = 4097 / (x1p - x0p)
def mb_pt(X, Y):
    u, v = (X - X0) / MW * 4097, (Y - Z0) / MH * 2045
    a = A_MB @ np.array([u, v, 1.0])
    return x0p - 200 + a[0] / z0, y0p - 200 + a[1] / z0
# tmb (bản 12/12): trang PDF có khung bản đồ (1903, 173, 4524 x 3254,14 pt). R: mét sa bàn -> mét TMB, khớp viền lô vector
# của 4 phân khu Vinh Hoa, Phú Quý, Lam Viên, Cát Tường (99,8% diện tích lô trùng); Thời Đại, Hưng Thịnh đã có lớp mb phủ.
R = np.array([[1.0028775930, 0.0022266130, -11.4687653], [0.0025152785, 0.9985703230, 2.9226265]])
FX, FY, FW = 1903, 173, 4524
def kep(lo, hi):   # chỉ lấy trong khung bản đồ của trang TMB, không lấy lề giấy màu cam
    return np.maximum(lo, [FX + 3, FY + 3]), np.minimum(hi, [FX + FW - 3, FY + 3254 - 3])
def tmb_pt(X, Y):
    a = R @ [X, Y, 1.0]; return FX + a[0] / W * FW, FY + a[1] / W * FW
class Trang:
    """3 bản cùng trang: thường, phối cảnh thay bằng đen, thay bằng trắng (tách nét vẽ CĐT khỏi ảnh nền)"""
    def __init__(self, pdf):
        self.p = []; self.d = []
        for mau in (None, 0, 255):
            d = mo(pdf); pg = d[0]; self.d.append(d)
            if mau is not None:
                x = max(pg.get_image_info(xrefs=True), key=lambda i: i['width'] * i['height'])['xref']
                q = fitz.Pixmap(fitz.csRGB, fitz.IRect(0, 0, 8, 8), False); q.clear_with(mau); pg.replace_image(x, pixmap=q)
            self.p.append(pg.get_displaylist())
    def anh(self, zz, lo, hi, M, cd, *k): return VE.cat_tuong(self.anh0(zz, lo, hi, M, cd, *k), *k)
    def anh0(self, zz, lo, hi, M, cd, mx, mz, ex, ez):
        ra = []
        for p in self.p:
            if ra and VE.lay(VE.a, mx, mz, ex, ez, *cd).max() == 0: return ra[0]   # ô không có đường
            x = p.get_pixmap(matrix=fitz.Matrix(zz, zz), clip=fitz.Rect(*lo, *hi), alpha=False); im = np.frombuffer(x.samples, np.uint8).reshape(x.h, x.w, x.n)[..., :3]
            ra.append(cv2.warpAffine(im, M, cd, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE))
        return VE.ghep(*ra, mx, mz, ex, ez)
_d = fitz.open(sys.argv[2]); _q = fitz.Pixmap(_d, 40); _q = np.frombuffer(_q.samples, np.uint8).reshape(_q.h, _q.w, _q.n)[..., 2::-1].copy()   # phối cảnh gốc 4096 px
def _tp(X, Y): x, y = tmb_pt(X, Y); return np.array([int((x - 1045) / 6004 * 4096), int((y + 132) / 4287 * 2925)])
# khung 4 góc chữ "ĐẠI LỘ …" trong PDF, đổi ra mét
_R2 = np.array([tmb_pt(0, 0), tmb_pt(W, 0), tmb_pt(0, H)]); _dl = []
_iv = np.linalg.inv(np.array([(_R2[1] - _R2[0]) / W, (_R2[2] - _R2[0]) / H]).T)
for _b in _d[0].get_text('dict')['blocks']:
    for _l in _b.get('lines', []):
        _t = ''.join(s['text'] for s in _l['spans'])
        if _l['spans'][0]['size'] < 16 or _l['spans'][0]['size'] > 20: continue
        u = np.array(_l['dir']); v = np.array([-u[1], u[0]]); r = _l['bbox']; g4 = np.array([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); m = g4.mean(0); hs = _l['spans'][0]['size'] * .95
        L4 = (max((g4 - m) @ u) - hs * abs(u[0] * u[1])) * 1.06; _dl.append([(_iv @ (m + u * a * L4 + v * b * hs - _R2[0])).tolist() for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
# số bề rộng vỉa hè (xanh lá) CĐT in trong bản vẽ Thời Đại, Hưng Thịnh: ô kích thước không được đè lên
_g = np.array([mb_pt(0, 0), mb_pt(1000, 0), mb_pt(0, 1000)]); _iw = np.linalg.inv(np.array([_g[1] - _g[0], _g[2] - _g[0]]).T / 1000); _xh = []
for _b in fitz.open(sys.argv[1])[0].get_drawings():
    if _b.get('fill') and tuple(round(v, 2) for v in _b['fill']) == (.35, 1, 0): _c = _b['rect']; _xh.append((*(_iw @ (np.array([(_c.x0 + _c.x1) / 2, (_c.y0 + _c.y1) / 2]) - _g[0])).tolist(), float(max(_c.width, _c.height) * abs(_iw[0, 0]) / 2)))
VE = KD.Ve(_q, _tp, _dl); _n0 = len(VE.nhan); VE.nhan = KD.loc_trung(VE.nhan, _xh); print('ô kích thước:', _n0, '->', len(VE.nhan)); print('đại lộ', len(_dl)); print('kích thước lô: khớp', VE.khop, 'lô,', len(VE.nhan), 'nhãn, bỏ trống', len(VE.hut)); del _d, _q
LOP = [  # tên, pdf, hàm, px/m, khung mét [x0, z0, x1, z1]
    ('mb', sys.argv[1], mb_pt, 16, [X0, Z0, X0 + MW, Z0 + MH]),
    ('tmb', sys.argv[2], tmb_pt, 10, [0, 0, W, H]),
]
CHI = '--chi-tmb' in sys.argv; BU = '--bu' in sys.argv; THU = sys.argv[sys.argv.index('--thu') + 1:][:3] if '--thu' in sys.argv else None   # --bu: chỉ vẽ ô còn thiếu
# lớp mb (bản vẽ Thời Đại, Hưng Thịnh) chỉ giữ trong hai phân khu đó; phía lô phân khu khác để trong suốt cho lớp tmb hiện
# (anh Hiếu 25/12/2026: vùng Phú Quý, Lam Viên trong khung mb hiện phối cảnh cũ không mã căn). MS px/m.
MS = 4; LO = json.load(open(os.path.join(DA, 'lots-king-park.json')))['lots']
def _xa(f):
    a = np.full((int(H * MS), int(W * MS)), 255, np.uint8)
    for l in LO:
        if f(l[3]): cv2.fillPoly(a, [np.int32(np.array(l[2]) * MS)], 0)
    return cv2.distanceTransform(a, cv2.DIST_L2, 5) / MS
_k, _h = _xa(lambda z: z not in ('TD', 'HT')), _xa(lambda z: z in ('TD', 'HT'))
GIU = np.where((_h > 2) & ((_k <= 4) | (_k < _h - 20)), 0, 255).astype(np.uint8)
_r = np.s_[int(2110 * MS):, int(2370 * MS):]   # đoạn Đại lộ Tinh Hoa cạnh Hưng Thịnh 10 – 16: lòng đường lấy trọn theo lớp tmb để chữ tên đường không bị cắt
GIU[_r][(_h[_r] > 5) & (_k[_r] < _h[_r] + 45)] = 0; del _k, _h
def _o(x0, z0, x1, z1, v): GIU[int(z0 * MS):int(z1 * MS), int(x0 * MS):int(x1 * MS)] = v
_o(2211, 2065, 2296, 2085, 255)                      # giữ trọn biển "Vườn Tân Hội"
_o(X0 - 5, 2273, 1722, Z0 + MH + 5, 0)               # bỏ la bàn, sơ đồ vị trí in ở góc dưới bản vẽ
def giu(mx, mz, ex, ez, pw, ph):
    m = np.float32([[pw / ex / MS, 0, -mx * pw / ex], [0, ph / ez / MS, -mz * ph / ez]])
    return cv2.warpAffine(GIU, m, (pw, ph), flags=cv2.INTER_LINEAR)
def luu(f, rgb, al, q):
    b = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR); cv2.imwrite(f, b if al is None or al.min() == 255 else np.dstack([b, al]), [cv2.IMWRITE_WEBP_QUALITY, q])
out = json.load(open(os.path.join(DA, 'net', 'net.json'))) if CHI else []
if CHI: out = [o for o in out if o['n'] != 'tmb']; LOP = LOP[1:]
# ảnh nền toàn dự án (khung [0, 0, W, H] mét)
pg = None if THU else Trang(sys.argv[2])
for ten, rw in () if THU else (('nen-king-park', 6145), ('nen-king-park-nho', 2560)):
    rh = int(round(rw * H / W)); P = np.array([tmb_pt(0, 0), tmb_pt(W, 0), tmb_pt(0, H)]); zz = rw * 1.25 / np.hypot(*(P[1] - P[0]))
    lo = P.min(0) - 4; hi = np.maximum(P.max(0), tmb_pt(W, H)) + 4; lo, hi = kep(lo, hi)
    M = cv2.getAffineTransform(np.float32([(p - lo) * zz for p in P]), np.float32([[0, 0], [rw, 0], [0, rh]]))
    t = pg.anh(zz, lo, hi, M, (rw, rh), 0, 0, W, H)
    luu(os.path.join(DA, ten + '.webp'), t, KD.ranh(0, 0, W, H, rw, rh), 85); print(ten, rw, rh)
if not CHI and not THU:   # nền nhẹ của lớp mb, vẽ lại từ PDF, cùng mặt nạ
    pg = Trang(sys.argv[1])
    for ten in ('nen-mo-ban', 'nen-mo-ban-nho'):
        rh, rw = cv2.imread(os.path.join(DA, ten + '.webp')).shape[:2]
        P = np.array([mb_pt(X0, Z0), mb_pt(X0 + MW, Z0), mb_pt(X0, Z0 + MH)]); zz = rw * 1.25 / np.hypot(*(P[1] - P[0]))
        lo = P.min(0) - 4; hi = np.maximum(P.max(0), mb_pt(X0 + MW, Z0 + MH)) + 4
        M = cv2.getAffineTransform(np.float32([(p - lo) * zz for p in P]), np.float32([[0, 0], [rw, 0], [0, rh]]))
        t = pg.anh(zz, lo, hi, M, (rw, rh), X0, Z0, MW, MH)
        luu(os.path.join(DA, ten + '.webp'), t, np.minimum(giu(X0, Z0, MW, MH, rw, rh), KD.ranh(X0, Z0, MW, MH, rw, rh)), 88)
for ten, pdf, f, ppm, (bx0, bz0, bx1, bz1) in LOP:
    if THU and ten != THU[0]: continue
    page = Trang(pdf); tm = TS / ppm
    nx, ny = int(np.ceil((bx1 - bx0) / tm)), int(np.ceil((bz1 - bz0) / tm))
    d = os.path.join(DA, 'net', ten); os.makedirs(d, exist_ok=True); bo = []
    for j in range(ny):
        if THU and ten != THU[0]: break
        for i in range(nx):
            if THU and (str(i), str(j)) != tuple(THU[1:3]): continue
            mx, mz = bx0 + i * tm, bz0 + j * tm
            ex, ez = min(tm, bx1 - mx), min(tm, bz1 - mz)   # ô rìa ngắn hơn
            pw, ph = int(round(ex * ppm)), int(round(ez * ppm)); al = KD.ranh(mx, mz, ex, ez, pw, ph)
            if ten == 'mb': al = np.minimum(al, giu(mx, mz, ex, ez, pw, ph))
            if al is not None and al.max() == 0: bo.append([i, j]); continue
            if BU and os.path.exists(os.path.join(d, f'{i}_{j}.webp')): continue
            P = np.array([f(mx, mz), f(mx + ex, mz), f(mx, mz + ez)])
            lo, hi = P.min(0) - 4, P.max(0) + 4
            for q in [f(mx + ex, mz + ez)]: lo, hi = np.minimum(lo, np.array(q) - 4), np.maximum(hi, np.array(q) + 4)
            if ten == 'tmb': lo, hi = kep(lo, hi)
            zz = ppm * np.hypot(*(P[1] - P[0])) / ex   # px ảnh / pt
            zz = pw / np.hypot(*(P[1] - P[0]))
            src = np.float32([(p - lo) * zz for p in P]); dst = np.float32([[0, 0], [pw, 0], [0, ph]])
            t = page.anh(zz, lo, hi, cv2.getAffineTransform(src, dst), (pw, ph), mx, mz, ex, ez)
            if t.std() < 1.5: bo.append([i, j]); continue   # ô trơn một màu
            luu(f'/tmp/thu_{ten}_{i}_{j}.png' if THU else os.path.join(d, f'{i}_{j}.webp'), t, al, 80)
        print(ten, j + 1, '/', ny, flush=True)
    out.append(dict(n=ten, ppm=ppm, tm=tm, x0=bx0, z0=bz0, x1=bx1, z1=bz1, nx=nx, ny=ny, bo=bo))
if THU: sys.exit()
out.sort(key=lambda o: o['n'] != 'mb')
json.dump(out, open(os.path.join(DA, 'net', 'net.json'), 'w'), separators=(',', ':'))
