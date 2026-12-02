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
TYPE = re.compile(r'^(STU|STUDIO|[123](?:PN|BR|N)\+?)$', re.I)


def loai(t):
    t = t.upper().replace('STUDIO', 'STU')
    if t == 'STU':
        return 'Studio'
    n = t[0]
    return f'{n}PN+1' if t.endswith('+') else f'{n}PN'


def fetch(tab):
    url = f'https://docs.google.com/spreadsheets/d/{SHEET}/gviz/tq?tqx=out:csv&sheet=' + urllib.parse.quote(tab)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return list(csv.reader(io.StringIO(r.read().decode('utf-8'))))


def gia(cell):
    s = (cell or '').strip().lstrip('*').rstrip('.').strip()
    m = re.fullmatch(r'(\d{1,2})[.,](\d{1,3})', s)
    if not m:
        return None
    return round(float(m.group(1) + '.' + m.group(2).ljust(3, '0')) * 1e9)


CAN = re.compile(r'^(\d{1,2}A?)(?:\s+(\S+))?$')
TANG = re.compile(r'^\d{1,2}[AB]?$')


def parse(tab, rows):
    """Lưới tầng × căn, có thể nhiều khối (mỗi khối một dòng tiêu đề số căn, rồi dòng loại / DT / hướng / view)."""
    toa = tab.split()[-1]
    cols, meta, out = {}, {}, {}
    for r in rows:
        cells = [c.replace('\n', ' ').strip() for c in r]
        inner = cells[1:-1] if len(cells) > 2 else cells
        # dòng tiêu đề số căn: >= 5 ô dạng "01", "12A" hoặc "01 3PN"
        hm = {}
        for j, c in enumerate(cells):
            m = re.search(r'(?:^|\s)(\d{1,2}A?)(?:\s+(STU|STUDIO|[123](?:PN|BR|N)\+?))?$', c, re.I)
            if m and 0 < j < len(cells) - 1 and (m.group(2) or re.fullmatch(r'\d{1,2}A?', c)):
                hm[j] = m
        if len(hm) >= 5 and not any(gia(c) for c in inner):
            cols = {j: [m.group(1).zfill(2), loai(m.group(2)) if m.group(2) else None] for j, m in hm.items()}
            meta = {}
            continue
        if not cols:
            continue
        vals = [cells[j] for j in cols if j < len(cells)]
        if sum(1 for v in vals if TYPE.match(v)) >= 3:
            for j in cols:
                if j < len(cells) and TYPE.match(cells[j]):
                    cols[j][1] = loai(cells[j])
            continue
        key = (cells[0] or cells[-1] or '').upper()
        if key.startswith('DT') or sum(1 for v in vals if re.fullmatch(r'\d{2,3}([.,]\d+)?', v)) >= 3 and not any(gia(v) for v in vals):
            meta['dt'] = cells; continue
        if key.startswith('HƯỚNG') or sum(1 for v in vals if re.fullmatch(r'(Đông|Tây|Nam|Bắc)(-(Đông|Tây|Nam|Bắc))?', v)) >= 3:
            meta['huong'] = cells; continue
        if key.startswith('VIEW'):
            meta['view'] = cells; continue
        t = cells[0] if TANG.fullmatch(cells[0] or '') else cells[-1] if TANG.fullmatch(cells[-1] or '') else ''
        if not t:
            continue
        tang = t.zfill(2) if t.isdigit() else t.zfill(3)
        for j, (can, lo) in cols.items():
            g = gia(cells[j]) if j < len(cells) else None
            if not g:
                continue
            o = {'toa': toa, 'tang': tang, 'loai': lo or '', 'gia': g, 'src': ['Zen Homes']}
            for k in ('dt', 'huong', 'view'):
                v = meta.get(k, [])
                if j < len(v) and v[j]:
                    o[k] = v[j].replace('.', ',') if k == 'dt' else v[j]
            out[f'{toa}-{tang}.{can}'] = o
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
