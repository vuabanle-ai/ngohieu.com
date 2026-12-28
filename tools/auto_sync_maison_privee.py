#!/usr/bin/env python3
"""Quỹ hàng Maison Privée từ bảng tầng đại lý (cột "maison" ở tab Phố Hiến của CHECK ĐL HUONG), GitHub Actions 5 phút/lần.
Tab TOÀ M, TOÀ P: mỗi hàng một tầng ("05-"), hàng "Tầng | Căn | 01 | 02 …" phía trên cho biết cột nào là căn nào (tầng 13, 20, tầng thông tầng có hàng tiêu đề riêng).
Ô có giá niêm yết (17.044 = 17,044 tỷ) = còn hàng; ô vàng = đang lock -> check; ô đỏ hoặc trống = đã bán. Tab GHC: dòng đỏ / "Đã bán" / "CDT thu hồi" -> đã bán.
Loại căn, diện tích lấy từ can-ho.json. Đọc lỗi hoặc quá ít căn thì giữ nguyên tệp cũ."""
import datetime as dt, io, json, os, re, sys, urllib.request
import openpyxl
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DA = os.path.join(ROOT, 'du-an', 'Maison-Privee'); OUT = os.path.join(DA, 'quy-hang.json')
ID = '1tsx8bW6wwda-UTKOkbH3cS7elli-tG8gMuCZXoX9L-c'
CAN = {u['ma']: u for u in json.load(open(os.path.join(DA, 'can-ho.json'), encoding='utf-8'))['can']}


def mau(c):
    f = c.fill
    if f is None or f.fill_type != 'solid' or f.fgColor.type != 'rgb': return ''
    r, g, b = (int(f.fgColor.rgb[i:i + 2], 16) for i in (2, 4, 6))
    return 'do' if r > 200 and g < 90 and b < 90 else 'vang' if r > 230 and g > 225 and b < 110 else ''


def gia(v):
    try: x = float(str(v).replace(',', '.')) if not isinstance(v, (int, float)) else float(v)
    except ValueError: return None
    if x < 1000: x *= 1e9
    elif x < 1e6: x *= 1e6
    return round(x) if 8e9 <= x <= 3e11 else None


def doc(data):
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True); av, ck, la = {}, {}, []
    for ws in wb.worksheets:
        m = re.fullmatch(r'TO[ÀA] ([MP])', ws.title.strip().upper())
        if not m: continue
        cot = {}
        for row in ws.iter_rows():
            t = str(row[0].value or '').strip()
            if t.startswith('Tầng'): cot = {i: str(c.value).strip().zfill(2) for i, c in enumerate(row) if re.fullmatch(r'\d{1,2}|DP\d', str(c.value or '').strip())}; continue
            k = re.fullmatch(r'(\d{1,2})\s*-', t)
            if not k: continue
            for i, so in cot.items():
                g = gia(row[i].value) if row[i].value is not None else None; mc = mau(row[i])
                if not g or mc == 'do': continue
                ma = f'{m.group(1)}.{k.group(1).zfill(2)}-{so}'
                if ma not in CAN: la.append(ma); continue
                (ck if mc == 'vang' or ws.row_dimensions[row[i].row].hidden else av)[ma] = g
    if 'GHC' in wb.sheetnames:
        for row in wb['GHC'].iter_rows():
            t = ' '.join(str(c.value or '') for c in row).upper(); m = re.search(r'\b([MP]\.\d{2}-\w{2,3})\b', t)
            if m and (re.search(r'ĐÃ BÁN|THU HỒI', t) or mau(row[1]) == 'do'): av.pop(m.group(1), None); ck.pop(m.group(1), None)
    return av, ck, la


def main():
    if len(sys.argv) > 1: data = open(sys.argv[1], 'rb').read()
    else:
        try: data = urllib.request.urlopen(urllib.request.Request(f'https://docs.google.com/spreadsheets/d/{ID}/export?format=xlsx', headers={'User-Agent': 'Mozilla/5.0 choduan-sync'}), timeout=90).read()
        except Exception as e: print('KHÔNG ĐỔI: lỗi tải', e); return
    av, ck, la = doc(data)
    if la: print('mã không có trong can-ho.json:', la)
    if len(av) < 20: print('KHÔNG ĐỔI: chỉ đọc được', len(av), 'căn, giữ quỹ cũ'); return
    o = lambda d: {k: {'gia': g, 'loai': CAN[k].get('l'), 'dt': CAN[k].get('nfa')} for k, g in sorted(d.items())}
    q = {'available': o(av), 'sold': {}, 'check': o(ck)}
    cu = json.load(open(OUT, encoding='utf-8'))
    if all(cu.get(k) == q[k] for k in q): print('KHÔNG ĐỔI còn', len(av), 'check', len(ck)); return
    json.dump({'ver': 2, 'updated': dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).strftime('%H:%M %d/%m/%Y'), 'nguon': 'Bảng hàng các đại lý phân phối, giá niêm yết', **q}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    print('THAY ĐỔI còn', len(av), 'check', len(ck), 'trên', len(CAN), 'căn')


if __name__ == '__main__': main()
