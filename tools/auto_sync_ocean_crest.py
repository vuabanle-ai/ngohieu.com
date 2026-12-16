#!/usr/bin/env python3
"""Cập nhật quỹ căn sa bàn Lumière Ocean Crest (chạy trên GitHub Actions).

Nguồn: bảng hàng Google Sheets công khai của dự án.
  Tab "BTH THE RISE": Mã căn (R1-04-05) | Giá bán thuần | Giá gồm VAT và KPBT | Giá rút gọn | Tình trạng.
  Tab "Quỹ ĐQ": căn độc quyền, cột Mã căn hộ.
Có mã + giá từ 1 tỷ trở lên = còn hàng. Có mã, ô giá trống = đã bán. Số mẫu của bảng (12.345, 1.234.567) bị bỏ qua.
Mã căn không có trong mat-bang.json cũng bị bỏ qua và báo ra log.
Dùng: python3 tools/auto_sync_ocean_crest.py [thư_mục_html_thử]
"""
import datetime, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import auto_sync_parkland as P
D = os.path.join(P.ROOT, 'du-an', 'Lumiere-Ocean-Crest'); OUT = os.path.join(D, 'quy-hang.json')
P.SHEET = '19C269GsDeKeY4L-UP58hXySedpcel5qe7dHU6NYSnBM'; P.TABS = {'BTH': 2023114707, 'DQ': 0}
MA = re.compile(r'^(R[12])[-. ]?(\d{1,2})[-. ]?(\d{2}A?)$')


def can():
    out = {}
    for k, v in json.load(open(os.path.join(D, 'mat-bang.json'), encoding='utf-8')).items():
        for n in v['nhom']:
            for t in n['t']:
                for u in n['o']:
                    if u['c']: out[f'{k}-{t}-{u["c"]}'] = u
    return out


def chuan(s):
    m = MA.match(str(s).strip().upper().replace('CH', ''))
    return f'{m[1]}-{int(m[2]):02d}-{m[3]}' if m else None


def gia(s):
    n = re.sub(r'\D', '', re.sub(r'[,.]\d{1,2}$', '', str(s).strip())); v = int(n) if n else 0
    return v if 1_000_000_000 <= v <= 60_000_000_000 else 0


def cot(rows, *nhan):
    """Tìm dòng tiêu đề có 'Mã căn' và vị trí các cột cần đọc."""
    for i, r in enumerate(rows):
        t = [re.sub(r'\s+', ' ', c[0]).strip().lower() for c in r]
        if any(x.startswith('mã căn') for x in t):
            return i, [next((j for j, x in enumerate(t) if re.search(p, x)), None) for p in nhan]
    raise ValueError('không thấy dòng tiêu đề Mã căn')


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    C = can(); av, sold, la = {}, {}, []
    rows = P.bang(P.tai('BTH', thu)); i0, (cm, cg) = cot(rows, r'^mã căn', r'gồm vat')
    if cm is None or cg is None: raise ValueError('bảng hàng đổi cột, cần xem lại')
    o = lambda r, j: r[j][0] if j < len(r) else ''
    for r in rows[i0 + 1:]:
        if not o(r, cm): continue
        ma = chuan(o(r, cm))
        if ma not in C: la.append(o(r, cm)); continue
        g, u = gia(o(r, cg)), C[ma]
        if g: av[ma] = {'loai': u['l'], 'dt': u['tt'], 'gia': g, 'huong': u['h'], 'view': u['v'], 'tang': ma.split('-')[1]}
        elif not o(r, cg).strip(): sold[ma] = {}
    for m in av: sold.pop(m, None)
    try:
        rows = P.bang(P.tai('DQ', thu)); i0, (cm,) = cot(rows, r'^mã căn')
        for r in rows[i0 + 1:]:
            ma = chuan(o(r, cm))
            if ma in av: av[ma]['dq'] = 1
    except Exception as e: print('Tab độc quyền chưa đọc được:', e)
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    out = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'nguon': 'Bảng hàng Lumière Ocean Crest, giá gồm VAT và KPBT', 'available': av, 'check': {}, 'sold': sold}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'Còn {len(av)} căn, đã bán {len(sold)} căn' + (f', mã lạ bỏ qua: {la[:10]}' if la else ''))


if __name__ == '__main__':
    main()
