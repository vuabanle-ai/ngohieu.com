#!/usr/bin/env python3
"""Cập nhật quỹ căn hộ phân khu Alumi (Alluvia City) từ bảng hàng tổng hợp JH (link công khai, chạy trên GitHub Actions).

Nguồn: sheet "BẢNG HÀNG ALUMI - JH" (bom.so/FjIBCw), các tab "Tòa A1".."Tòa A4".
Mỗi tab là lưới tầng × căn: dòng đầu là số căn + loại (01 3PN, 02 1PN+...), các dòng "DT tim (m2)", "Hướng BC", "VIEW",
rồi mỗi dòng một tầng (05, 5A, 8A, 12A, 12B...). Ô có giá (VD "8.327.") = căn còn hàng, giá full niêm yết gồm VAT,
chưa KPBT, đơn vị tỷ. Ô trống = không còn trên bảng hàng.
Căn lần trước còn hàng, nay không còn trên bảng hàng -> chuyển sang đã bán (giữ 30 ngày).
Ghi du-an/Alluvia-City/quy-hang-alumi.json. Dùng: python3 tools/auto_sync_alumi.py
"""
import csv, io, json, os, re, sys, datetime, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Alluvia-City', 'quy-hang-alumi.json')
SHEET = '1TRAcztwjYGAzQ03-WgAXAwVIUzd0-sMjdHUYQZleBV8'
TABS = ['Tòa A1', 'Tòa A2', 'Tòa A3', 'Tòa A4']
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
LOAI = {'STU': 'Studio', '1PN+': '1PN+1', '2PN': '2PN', '3PN': '3PN'}


def fetch(tab):
    url = f'https://docs.google.com/spreadsheets/d/{SHEET}/gviz/tq?tqx=out:csv&sheet=' + urllib.parse.quote(tab)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return list(csv.reader(io.StringIO(r.read().decode('utf-8'))))


def gia(cell):
    s = (cell or '').strip().rstrip('.').strip()
    m = re.fullmatch(r'(\d{1,2})[.,](\d{1,3})', s)
    if not m:
        return None
    return round(float(m.group(1) + '.' + m.group(2).ljust(3, '0')) * 1e9)


def parse(tab, rows):
    toa = tab.split()[-1]
    head = rows[0]
    cols = {}
    for j, h in enumerate(head[1:-1], 1):
        m = re.search(r'(\d{2}A?)\s+(STU|1PN\+|2PN|3PN)\s*$', h.replace('\n', ' ').strip())
        if m:
            cols[j] = (m.group(1), LOAI[m.group(2)])
    meta = {}
    for r in rows[1:6]:
        k = (r[0] or '').strip().upper()
        if k.startswith('DT'):
            meta['dt'] = r
        elif k.startswith('HƯỚNG'):
            meta['huong'] = r
        elif k.startswith('VIEW'):
            meta['view'] = r
    out = {}
    for r in rows:
        t = (r[0] or '').strip()
        if not re.fullmatch(r'\d{1,2}[AB]?', t):
            continue
        tang = t.zfill(2) if t.isdigit() else t.zfill(3)
        for j, (can, loai) in cols.items():
            if j >= len(r):
                continue
            g = gia(r[j])
            if not g:
                continue
            code = f'{toa}-{tang}.{can}'
            o = {'toa': toa, 'tang': tang, 'loai': loai, 'gia': g, 'src': ['Zen Homes']}
            if 'dt' in meta and j < len(meta['dt']) and meta['dt'][j].strip():
                o['dt'] = meta['dt'][j].strip().replace('.', ',')
            if 'huong' in meta and j < len(meta['huong']) and meta['huong'][j].strip():
                o['huong'] = meta['huong'][j].strip()
            if 'view' in meta and j < len(meta['view']) and meta['view'][j].strip():
                o['view'] = meta['view'][j].strip()
            out[code] = o
    return out


def main():
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    avl, ok = {}, True
    for tab in TABS:
        try:
            avl.update(parse(tab, fetch(tab)))
        except Exception as e:
            ok = False
            print('LỖI', tab, e, file=sys.stderr)
    old = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    sold = dict(old.get('sold', {}))
    today = now.strftime('%d/%m/%Y')
    if ok:
        for c, q in old.get('available', {}).items():
            if c not in avl:
                sold[c] = {**q, 'why': 'không còn trên bảng hàng ' + today, 'ngay': today}
    for c in list(sold):
        if c in avl:
            del sold[c]
        else:
            try:
                d = datetime.datetime.strptime(sold[c].get('ngay', today), '%d/%m/%Y')
                if (now.replace(tzinfo=None) - d).days > 30:
                    del sold[c]
            except ValueError:
                pass
    data = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'nguon': 'Bảng hàng tổng hợp Alumi (tòa A1–A4)',
            'available': dict(sorted(avl.items())), 'sold': dict(sorted(sold.items())), 'check': {}}
    changed = json.dumps({k: data[k] for k in ('available', 'sold')}, sort_keys=True) != json.dumps({k: old.get(k, {}) for k in ('available', 'sold')}, sort_keys=True)
    if changed or not old:
        json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('THAY ĐỔI' if changed else 'KHÔNG ĐỔI', len(avl), 'căn còn,', len(sold), 'đã bán')


if __name__ == '__main__':
    main()
