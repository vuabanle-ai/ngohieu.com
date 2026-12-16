#!/usr/bin/env python3
"""Cập nhật quỹ căn sa bàn Imperia Holiday Hạ Long – The Bayside (GitHub Actions mỗi 5 phút).

Nguồn: Google Sheet bảng hàng (xem công khai), tab "BẢNG HÀNG ĐỘC QUYỀN". Đọc bản xlsx để giữ màu ô và dòng ẩn.
Luật trạng thái (đúng theo bảng hàng, không suy đoán giá / diện tích):
  - dòng tô đỏ                               -> ĐÃ BÁN
  - dòng đang hiện, không tô đỏ              -> CÒN HÀNG
  - dòng bị ẩn nhưng không tô đỏ             -> CHECK ADMIN (chưa báo bán, cần hỏi lại)
  - căn từng có trên quỹ, nay mất khỏi bảng  -> ĐÃ BÁN
Căn không có trên bảng hàng: sa bàn ghi "Chưa có trong quỹ", không ghi đã bán.
Ghi du-an/Imperia-Holiday-Ha-Long/quy-hang.json: available / check / sold = {mã: {loai, dt, view, tang, gia_cv, gia, gia_kp}}
  gia_cv = chưa VAT, gia = gồm VAT, gia_kp = gồm VAT và KPBT (đồng).
Dùng:  python3 tools/auto_sync_imperia_holiday.py [file.xlsx để thử]
"""
import datetime, io, json, os, re, sys, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Imperia-Holiday-Ha-Long', 'quy-hang.json')
SHEET = '17QruvlGVU_K17mMng8wiB5IbNgnmQjiwp470pm0MtjQ'
TAB = 'BẢNG HÀNG ĐỘC QUYỀN'
MA = re.compile(r'^(A1|A2|B1|B2)\.(\d{2}A?)(\d{2}A?)$')
VIEW = re.compile(r'^\s*view\s+(.+)$', re.I)


def tai():
    u = f'https://docs.google.com/spreadsheets/d/{SHEET}/export?format=xlsx'
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 ngohieu-sync'}), timeout=90).read()


def la_do(c):
    f = c.fill
    if not f or f.fill_type != 'solid' or f.fgColor.type != 'rgb': return False
    h = str(f.fgColor.rgb)[-6:]
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return r > 200 and g < 170 and b < 170 and r - max(g, b) > 60


def loai(s):
    s = re.sub(r'\s+', '', str(s or '').upper()).replace('BR', 'PN')
    if s.startswith('ST'): return 'Studio'
    m = re.match(r'^([1-5]PN)(\+?)', s)
    return m[1] + m[2] if m else None


def so(v):
    if isinstance(v, (int, float)): return round(float(v), 2)
    try: return float(str(v).strip().replace(',', '.'))
    except ValueError: return None


def tien(v):
    """'3,113,802,270' / '3.113.802.270' / '5,849,116,420.00' / số -> đồng."""
    if isinstance(v, (int, float)): return int(round(v)) if v >= 1e8 else None
    s = re.sub(r'[.,]00$', '', str(v or '').strip()); n = re.sub(r'\D', '', s)
    return int(n) if n and int(n) >= 1e8 else None


def doc(data):
    ws = openpyxl.load_workbook(io.BytesIO(data), data_only=True)[TAB]
    co, an, ban, bo = {}, {}, {}, []
    for row in ws.iter_rows(max_col=16):
        i = next((k for k, c in enumerate(row[:8]) if isinstance(c.value, str) and MA.match(re.sub(r'\s+', '', c.value.upper()))), None)
        if i is None: continue
        ma = re.sub(r'\s+', '', row[i].value.upper())
        v = [c.value for c in row]
        il = next((k for k in range(i + 1, i + 4) if loai(v[k])), None)      # khối cũ có thêm cột "Mã căn x"
        if il is None: bo.append(ma); continue
        e = {'loai': loai(v[il]), 'tang': MA.match(ma)[2]}
        m = VIEW.match(str(v[il + 1] or ''))
        if m: e['view'] = m[1].strip()
        d = so(v[il + 2])
        if d and 20 <= d <= 300: e['dt'] = d
        for k, j in (('gia_cv', 3), ('gia', 4), ('gia_kp', 5)):
            x = tien(v[il + j])
            if x: e[k] = x
        if la_do(row[i]): ban[ma] = e
        elif ws.row_dimensions[row[0].row].hidden: an[ma] = e
        else: co[ma] = e
    for m in co: an.pop(m, None); ban.pop(m, None)
    for m in ban: an.pop(m, None)
    return co, an, ban, bo


def main():
    data = open(sys.argv[1], 'rb').read() if len(sys.argv) > 1 else tai()
    co, an, ban, bo = doc(data)
    if bo: print('Không đọc được loại căn, bỏ qua:', ', '.join(bo))
    if len(co) + len(an) + len(ban) < 20: raise SystemExit('Bảng hàng đọc ra quá ít căn – giữ nguyên quỹ cũ')
    old = {}
    if os.path.exists(OUT):
        try: old = json.load(open(OUT, encoding='utf-8'))
        except ValueError: pass
    for k in ('sold', 'check', 'available'):            # mất khỏi bảng hàng = đã bán
        for m, e in (old.get(k) or {}).items():
            if m not in co and m not in an and m not in ban: ban[m] = e
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    s = lambda d: dict(sorted(d.items()))
    out = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'available': s(co), 'check': s(an), 'sold': s(ban)}
    same = all(old.get(k) == out[k] for k in ('available', 'check', 'sold'))
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(('KHÔNG ĐỔI' if same else 'THAY ĐỔI') + f': còn {len(co)} căn, check {len(an)}, đã bán {len(ban)}')


if __name__ == '__main__':
    main()
