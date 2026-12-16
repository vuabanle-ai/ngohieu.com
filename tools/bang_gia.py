# Tổng hợp bảng giá theo loại hình từ quy-hang.json để đưa vào bài tổng quan (tong-quan).
# Chỉ lấy loại, diện tích, giá. KHÔNG đọc/in tên đại lý (src, offers[].src, why, nguon).
import json, os, re, statistics as st
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(R, 'du-an', p), encoding='utf-8'))

def loai_chuan(s):
    s = str(s or '').strip().lower()
    if re.search(r'studio', s): return 'Studio'
    m = re.match(r'([1-5])\s*(?:pn|br)\s*(\+?)', s)
    if m: return f'{m[1]}PN{m[2]}'
    if 'tmdv' in s: return 'Shophouse TMDV'
    if re.search(r'đơn lập|^đl\b', s): return 'Biệt thự đơn lập'
    if re.search(r'song lập|btsl|bt sl|^sl\b', s): return 'Biệt thự song lập'
    if re.search(r'tứ lập|^tl\b', s): return 'Biệt thự tứ lập'
    if re.search(r'li[êề]n k[ềê]|^lk\b', s): return 'Liền kề'
    if re.search(r'shophouse|^sh\b', s): return 'Shophouse'
    if 'nhà phố' in s: return 'Nhà phố'
    if s == 'masteri waterfront': return 'Căn hộ Masteri Waterfront'
    if 'elton' in s: return 'The Elton Series'
    return None

def so(x):
    try: return float(str(x).replace(',', '.'))
    except ValueError: return None

THU_TU = ['Studio','1PN','1PN+','2PN','2PN+','3PN','3PN+','4PN','4PN+','Nhà phố','Liền kề','Shophouse','Shophouse TMDV','The Elton Series','Biệt thự tứ lập','Biệt thự song lập','Biệt thự đơn lập']

TOI_THIEU = {'Biệt thự song lập': 100, 'Biệt thự tứ lập': 90, 'Biệt thự đơn lập': 150}

def tinh(rows):
    """rows: [(loại, dt, giá)] -> [(loại, số căn, dt min, dt max, giá min, giá max)], bỏ dòng nhập sai."""
    g = {}
    for l, dt, gia in rows:
        l, dt = loai_chuan(l), so(dt)
        if dt and not 20 <= dt <= 1500: dt = None
        if l and gia and 1e9 <= gia <= 4e11: g.setdefault(l, []).append((dt, gia))
    out = []
    for l, v in g.items():
        if l == 'Studio' or 'PN' in l:   # căn hộ: so giá và diện tích với mức giữa của cùng loại
            mp = st.median(p for _, p in v); ds = [d for d, _ in v if d]
            if not ds: continue
            md = st.median(ds)
            v = [(d, p) for d, p in v if .6 <= p / mp <= 1.6 and (not d or .75 <= d / md <= 1.3)]
        else:                            # nhà đất: so đơn giá/m² đất, lệch quá xa là dòng bảng hàng gõ sai
            v = [(d, p) for d, p in v if d and d >= TOI_THIEU.get(l, 30)]
            if not v: continue
            md = st.median(p / d for d, p in v)
            v = [(d, p) for d, p in v if .5 <= p / d / md <= 2]
        ds = sorted(d for d, _ in v if d); ps = sorted(p for _, p in v)
        c = lambda a: (a[int(len(a) * .05)], a[int((len(a) - 1) * .95)]) if len(a) >= 20 else (a[0], a[-1])   # nhóm đông: lấy khoảng phổ biến 5–95%
        if len(v) >= 3 and ds: out.append((l, len(v), *c(ds), *c(ps)))
    return sorted(out, key=lambda x: THU_TU.index(x[0]) if x[0] in THU_TU else 99)

def _rows(q, loc=None, dt={}): return [(x.get('loai'), so(x.get('dt')) or dt.get(m), x.get('gia')) for m, x in q['available'].items() if isinstance(x, dict) and not x.get('gc') and (not loc or m in loc)]

def lay(d):
    """Trả về (ngày dd/mm/yyyy, các dòng) hoặc None nếu dự án chưa có quỹ căn đủ dữ liệu."""
    try:
        if d in ('vinhomes-ocean-park-2', 'vinhomes-ocean-park-3'):
            n = d[-1]; q = J('Ocean-City/quy-hang.json'); ma = {x[0] for x in J(f'{d}/lots-ocean-park-{n}.json')['lots']}
            r = _rows(q, ma)
        elif d == 'Vinhomes-Hai-Van-Bay':
            q = J(d + '/quy-hang.json'); r = _rows(q)
            for f in ('quy-hang-vinh-may.json', 'quy-hang-bach-van.json'): r += _rows(J(f'{d}/{f}'))
        elif d == 'Vinhomes-Global-Gate-Ha-Long':
            q = J(d + '/quy-hang.json'); r = _rows(q, dt={x[0]: x[4] for x in J(d + '/lots-ha-long-xanh.json')['lots']})
        elif d == 'vinhomes-ocean-park':
            q = J(d + '/quy-hang.json'); r = [('Masteri Waterfront', x.get('dt'), x.get('gia')) for x in q['available'].values() if x.get('du_an') == 'MWF']
        elif d == 'Alumi': q = J('Alluvia-City/quy-hang-alumi.json'); r = _rows(q)
        else: q = J(d + '/quy-hang.json'); r = _rows(q)
    except (OSError, KeyError, ValueError): return None
    ng = re.search(r'\d\d/\d\d/\d{4}', str(q.get('updated', '')))
    t = tinh(r)
    return (ng[0], t) if ng and t else None

def ty(x): return f'{x/1e9:.1f}'.replace('.', ',').replace(',0', '')
def m2(x): return f'{x:.1f}'.replace('.', ',').replace(',0', '')
def khoang(a, b, f): return f(a) if f(a) == f(b) else f'{f(a)} – {f(b)}'

if __name__ == '__main__':
    for d in sorted(os.listdir(os.path.join(R, 'du-an'))):
        if os.path.isdir(os.path.join(R, 'du-an', d)) and (x := lay(d)):
            print(d, x[0]); [print('   ', l, n, khoang(a, b, m2), 'm²', khoang(p, q, ty), 'tỷ') for l, n, a, b, p, q in x[1]]
